function scriptDigest(source: string): string {
  let hash = 2166136261;
  for (let i = 0; i < source.length; i += 1) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

/**
 * Self-contained browser script injected into Antigravity's main page via CDP.
 * Mounts a compact "Task" selector pill next to the composer model selector.
 */
export function buildComposerInjectionScript(): string {
  const body = `(function () {
  var SCRIPT_VERSION = '__TASKMD_SCRIPT_VERSION__';
  if (window.__taskmdComposerVersion === SCRIPT_VERSION && window.__taskmdComposerMounted) {
    if (typeof window.__taskmdRefresh === 'function') window.__taskmdRefresh();
    return;
  }
  if (typeof window.__taskmdCleanup === 'function') {
    try { window.__taskmdCleanup(); } catch (_) {}
  } else if (window.__taskmdComposerMounted) {
    try {
      document.querySelectorAll('[data-taskmd-composer-mount="1"], .taskmd-cp-menu').forEach(function (n) {
        if (n.parentNode) n.parentNode.removeChild(n);
      });
    } catch (_) {}
  }
  window.__taskmdComposerVersion = SCRIPT_VERSION;
  window.__taskmdComposerMounted = true;

  var PENDING_KEY = 'taskmd:pendingTaskId';
  var PENDING_ARMED_KEY = 'taskmd:pendingArmedAt';
  var TRIGGER_SELECTOR = '[data-testid="model-selector-trigger"], button[aria-label^="Select model"]';
  var TASKMD_TAB_ID = 'sidecar__taskmd/taskmd__/';
  var seq = 0;
  var pendingCalls = new Map();
  var cachedState = { tasks: [], bindings: [] };
  var cachedPrefs = { autoOpenSidePanel: false };
  var autoOpenedCids = new Set();
  var sidePanelTimer = null;
  var openMenu = null;
  var bindingInFlight = false;
  var disposed = false;
  var fillQueue = Promise.resolve();
  var latestFillSeq = 0;

  function visibleEl(el) {
    return Boolean(
      el &&
      el.isConnected &&
      !el.closest('[hidden],[inert]') &&
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== 'hidden'
    );
  }

  function currentConversationId(anchor) {
    if (anchor && anchor.isConnected) {
      for (var el = anchor, hops = 0; el && el !== document.body && hops < 32; el = el.parentElement, hops++) {
        var cid = el.getAttribute && el.getAttribute('data-cascade-id');
        if (cid && cid.trim()) return cid.trim();
      }
    }
    var m = location.pathname.match(/^\\/c\\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : '';
  }

  function callBridge(action, payload) {
    return new Promise(function (resolve, reject) {
      if (typeof window.__taskmdBridge !== 'function') {
        reject(new Error('Taskmd bridge unavailable'));
        return;
      }
      var id = ++seq;
      var timer = setTimeout(function () {
        pendingCalls.delete(id);
        reject(new Error('Taskmd bridge timeout'));
      }, 6000);
      pendingCalls.set(id, { resolve: resolve, reject: reject, timer: timer });
      try {
        window.__taskmdBridge(JSON.stringify({ id: id, action: action, payload: payload || {} }));
      } catch (err) {
        clearTimeout(timer);
        pendingCalls.delete(id);
        reject(err);
      }
    });
  }

  window.__taskmdResolve = function (id, ok, result) {
    var entry = pendingCalls.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    pendingCalls.delete(id);
    if (ok) entry.resolve(result);
    else entry.reject(new Error((result && result.error) || 'Taskmd bridge error'));
  };

  function getPendingTaskId() {
    try { return sessionStorage.getItem(PENDING_KEY) || ''; } catch (_) { return ''; }
  }
  function getPendingArmedAt() {
    try {
      var raw = sessionStorage.getItem(PENDING_ARMED_KEY);
      var n = raw ? Number(raw) : NaN;
      return Number.isFinite(n) ? n : undefined;
    } catch (_) { return undefined; }
  }
  function setPendingTaskId(taskId) {
    try {
      if (taskId) {
        sessionStorage.setItem(PENDING_KEY, taskId);
        sessionStorage.setItem(PENDING_ARMED_KEY, String(Date.now()));
      } else {
        sessionStorage.removeItem(PENDING_KEY);
        sessionStorage.removeItem(PENDING_ARMED_KEY);
      }
    } catch (_) {}
  }

  function activeTaskForCurrentView(cid) {
    if (cid) {
      var binding = (cachedState.bindings || []).find(function (b) { return b.sessionId === cid; });
      if (!binding) return null;
      return (cachedState.tasks || []).find(function (t) { return t.id === binding.taskId; }) || { id: binding.taskId, title: binding.taskId.slice(0, 8) };
    }
    var pendingId = getPendingTaskId();
    if (!pendingId) return null;
    return (cachedState.tasks || []).find(function (t) { return t.id === pendingId; }) || null;
  }

  async function maybeAutoBindDraft() {
    var cid = currentConversationId();
    var pendingId = getPendingTaskId();
    if (!cid || !pendingId || bindingInFlight) return;
    bindingInFlight = true;
    try {
      var armedAt = getPendingArmedAt();
      var res = await callBridge('autoBind', armedAt !== undefined ? { taskId: pendingId, sessionId: cid, armedAt: armedAt } : { taskId: pendingId, sessionId: cid });
      if (res && (res.bound || res.skipped)) {
        setPendingTaskId('');
      }
      await refreshState();
    } catch (_) {
    } finally {
      bindingInFlight = false;
    }
  }

  function isTaskmdTabActive() {
    try {
      return new URLSearchParams(location.search).get('tab') === TASKMD_TAB_ID;
    } catch (_) {
      return false;
    }
  }

  function clickTaskmdTabIfPresent() {
    var tabBtn = document.querySelector('button[data-tab-id="' + TASKMD_TAB_ID + '"]');
    if (!tabBtn) return false;
    tabBtn.click();
    return true;
  }

  function stopSidePanelTimer() {
    if (sidePanelTimer !== null) {
      clearInterval(sidePanelTimer);
      sidePanelTimer = null;
    }
  }

  function maybeAutoOpenSidePanel() {
    if (disposed || document.hidden || !cachedPrefs.autoOpenSidePanel) return;
    var cid = currentConversationId();
    if (!cid || autoOpenedCids.has(cid)) return;
    var toggleBtn = document.querySelector('button[data-testid="toggle-aux-sidebar"]');
    if (!toggleBtn) return;
    autoOpenedCids.add(cid);
    if (toggleBtn.getAttribute('aria-expanded') === 'false') {
      toggleBtn.click();
    }
    if (isTaskmdTabActive() || clickTaskmdTabIfPresent()) return;
    stopSidePanelTimer();
    var attempts = 0;
    sidePanelTimer = setInterval(function () {
      attempts += 1;
      if (disposed || document.hidden || currentConversationId() !== cid || !cachedPrefs.autoOpenSidePanel) {
        stopSidePanelTimer();
        return;
      }
      if (isTaskmdTabActive() || clickTaskmdTabIfPresent() || attempts >= 20) {
        stopSidePanelTimer();
      }
    }, 80);
  }

  async function refreshPrefs() {
    try {
      var next = await callBridge('getPrefs', {});
      if (next && typeof next === 'object') {
        cachedPrefs = { autoOpenSidePanel: Boolean(next.autoOpenSidePanel) };
        maybeAutoOpenSidePanel();
      }
    } catch (_) {}
  }

  async function refreshState() {
    try {
      var next = await callBridge('getState', {});
      if (next && Array.isArray(next.tasks)) {
        cachedState = next;
        updateAllPills();
      }
    } catch (_) {}
  }

  window.__taskmdRefresh = function () {
    void refreshState();
    void refreshPrefs();
  };
  window.__taskmdNotify = function () {
    void refreshState();
  };
  window.__taskmdSetPrefs = function (prefs) {
    if (prefs && typeof prefs === 'object') {
      cachedPrefs = { autoOpenSidePanel: Boolean(prefs.autoOpenSidePanel) };
      if (!cachedPrefs.autoOpenSidePanel) stopSidePanelTimer();
      else maybeAutoOpenSidePanel();
    }
  };

  function ensureStyles() {
    if (document.getElementById('taskmd-composer-style')) return;
    var style = document.createElement('style');
    style.id = 'taskmd-composer-style';
    style.textContent = [
      '.taskmd-cp-wrap{position:relative;display:inline-flex;align-items:center;margin-inline-start:4px;font-family:inherit}',
      '.taskmd-cp-btn{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:999px;border:1px solid var(--border,rgba(128,128,128,.28));background:transparent;color:var(--muted-foreground,inherit);font-size:12px;line-height:1;cursor:pointer;max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.taskmd-cp-btn:hover{background:var(--accent,rgba(128,128,128,.12));color:var(--foreground,inherit)}',
      '.taskmd-cp-btn.is-active{border-color:var(--primary,#557ee8);color:var(--foreground,inherit);background:color-mix(in srgb,var(--primary,#557ee8) 12%,transparent)}',
      '.taskmd-cp-label{overflow:hidden;text-overflow:ellipsis}',
      '.taskmd-cp-menu{position:fixed;z-index:99999;min-width:240px;max-width:300px;max-height:300px;display:flex;flex-direction:column;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,.3));background:var(--popover,var(--background,#1e1e1e));color:var(--popover-foreground,var(--foreground,#eee));box-shadow:0 10px 28px rgba(0,0,0,.28);padding:6px;gap:4px}',
      '.taskmd-cp-search{width:100%;box-sizing:border-box;padding:5px 8px;border-radius:6px;border:1px solid var(--border,rgba(128,128,128,.28));background:transparent;color:inherit;font-size:12px;outline:none}',
      '.taskmd-cp-list{overflow:auto;max-height:210px;display:flex;flex-direction:column;gap:2px}',
      '.taskmd-cp-item{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;text-align:left;padding:5px 8px;border:0;border-radius:6px;background:transparent;color:inherit;font-size:12px;cursor:pointer}',
      '.taskmd-cp-item:hover{background:var(--accent,rgba(128,128,128,.15))}',
      '.taskmd-cp-item.is-selected{background:color-mix(in srgb,var(--primary,#557ee8) 18%,transparent);font-weight:600}',
      '.taskmd-cp-item-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.taskmd-cp-empty{padding:8px;font-size:12px;opacity:.65;text-align:center}',
      '.taskmd-cp-clear{border-top:1px solid var(--border,rgba(128,128,128,.2));margin-top:2px;padding-top:4px}'
    ].join('');
    document.head.appendChild(style);
  }

  function closeMenu() {
    if (openMenu && openMenu.parentNode) openMenu.parentNode.removeChild(openMenu);
    openMenu = null;
  }

  function findComposerInput(anchor) {
    var card = anchor && anchor.closest ? anchor.closest('[data-testid="agent-input-box"], .surface-composer-card') : null;
    var root = card || document;
    var candidates = root.querySelectorAll('[contenteditable="true"], [contenteditable=""], [role="textbox"][contenteditable], textarea');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.closest && el.closest('.taskmd-cp-menu')) continue;
      if (!visibleEl(el)) continue;
      if (el.disabled || el.readOnly) continue;
      return el;
    }
    return null;
  }

  function readComposerText(el) {
    if (!el) return '';
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return el.value || '';
    return el.innerText || el.textContent || '';
  }

  function placeCaretAtEnd(el) {
    el.focus();
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      var len = (el.value || '').length;
      if (typeof el.setSelectionRange === 'function') el.setSelectionRange(len, len);
      return;
    }
    var sel = window.getSelection && window.getSelection();
    if (!sel) return;
    var range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function waitForDomSettle(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms || 50);
    });
  }

  async function insertTextIntoComposer(el, text, marker) {
    if (!el || !text) return false;
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      var proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, 'value');
      var setter = desc && desc.set;
      var nextVal = (el.value || '') + text;
      if (setter) setter.call(el, nextVal);
      else el.value = nextVal;
      placeCaretAtEnd(el);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }

    var before = readComposerText(el).trim();
    var didInsert = function () {
      var after = readComposerText(el).trim();
      if (marker && after.indexOf(marker) !== -1) return true;
      return after !== before && after.length > before.length;
    };

    try {
      placeCaretAtEnd(el);
      if (typeof DataTransfer === 'function' && typeof ClipboardEvent === 'function') {
        var dt = new DataTransfer();
        dt.setData('text/plain', text);
        var pasteEv = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt });
        el.dispatchEvent(pasteEv);
        if (didInsert()) return true;
        await waitForDomSettle(50);
        if (disposed || didInsert()) return !disposed;
        if (pasteEv.defaultPrevented) {
          await waitForDomSettle(60);
          if (disposed || didInsert()) return !disposed;
        }
      }
    } catch (_) {}

    if (disposed || didInsert()) return !disposed;

    try {
      placeCaretAtEnd(el);
      if (typeof document.execCommand === 'function') {
        document.execCommand('insertText', false, text);
        if (didInsert()) return true;
        await waitForDomSettle(50);
        if (disposed || didInsert()) return !disposed;
      }
    } catch (_) {}

    if (disposed || didInsert()) return !disposed;

    try {
      placeCaretAtEnd(el);
      await callBridge('insertText', { text: text });
      if (didInsert()) return true;
      await waitForDomSettle(50);
      return didInsert();
    } catch (_) {
      return false;
    }
  }

  function autoFillPrompt(anchor, taskId) {
    var mySeq = ++latestFillSeq;
    fillQueue = fillQueue.then(async function () {
      try {
        if (disposed || mySeq !== latestFillSeq) return;
        var res = await callBridge('getPrompt', { taskId: taskId });
        if (disposed || mySeq !== latestFillSeq) return;
        if (!res || typeof res.prompt !== 'string' || !res.prompt) return;
        if (currentConversationId(anchor) || getPendingTaskId() !== taskId) return;
        var input = findComposerInput(anchor);
        if (!input) return;
        var current = readComposerText(input);
        if (res.marker && current.indexOf(res.marker) !== -1) return;
        var toInsert = current.trim() ? ('\\n\\n' + res.prompt) : res.prompt;
        await insertTextIntoComposer(input, toInsert, res.marker);
      } catch (_) {}
    });
    return fillQueue;
  }

  function renderMenu(anchor) {
    closeMenu();
    var cid = currentConversationId(anchor);
    var active = activeTaskForCurrentView(cid);
    var rect = anchor.getBoundingClientRect();
    var menu = document.createElement('div');
    menu.className = 'taskmd-cp-menu';
    menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - 260)) + 'px';
    menu.style.bottom = Math.max(12, window.innerHeight - rect.top + 6) + 'px';

    var search = document.createElement('input');
    search.className = 'taskmd-cp-search';
    search.type = 'search';
    search.placeholder = cid ? '关联当前会话到任务…' : '选择发送后自动绑定的任务…';
    menu.appendChild(search);

    var list = document.createElement('div');
    list.className = 'taskmd-cp-list';
    menu.appendChild(list);

    function drawList(filter) {
      list.innerHTML = '';
      var raw = (filter || '').trim();
      var q = raw.toLowerCase();
      var allTasks = cachedState.tasks || [];
      var tasks = allTasks.filter(function (t) {
        return !q || t.title.toLowerCase().indexOf(q) !== -1;
      });
      var hasExact = raw && allTasks.some(function (t) { return t.title.toLowerCase() === q; });
      if (raw && !hasExact) {
        var createBtn = document.createElement('button');
        createBtn.type = 'button';
        createBtn.className = 'taskmd-cp-item';
        var createSpan = document.createElement('span');
        createSpan.className = 'taskmd-cp-item-title';
        createSpan.textContent = '+ 新建任务文件夹「' + raw + '」并关联';
        createBtn.appendChild(createSpan);
        createBtn.addEventListener('click', async function (e) {
          e.stopPropagation();
          closeMenu();
          try {
            var res = await callBridge('create', cid ? { title: raw, sessionId: cid } : { title: raw });
            if (!cid && res && res.task && res.task.id) {
              setPendingTaskId(res.task.id);
              updateAllPills();
              void autoFillPrompt(anchor, res.task.id);
            }
            await refreshState();
          } catch (_) {}
        });
        list.appendChild(createBtn);
      }
      if (!tasks.length && !raw) {
        var empty = document.createElement('div');
        empty.className = 'taskmd-cp-empty';
        empty.textContent = allTasks.length ? '无匹配任务' : '尚未配置 Home 或暂无任务';
        list.appendChild(empty);
        return;
      }
      tasks.forEach(function (task) {
        var btn = document.createElement('button');
        btn.type = 'button';
        var selected = Boolean(active && active.id === task.id);
        btn.className = 'taskmd-cp-item' + (selected ? ' is-selected' : '');
        if (!raw && typeof task.depth === 'number' && task.depth > 0) {
          btn.style.paddingLeft = (8 + Math.min(task.depth, 4) * 12) + 'px';
        }
        if (task.path) {
          btn.title = (cid && active && !selected) ? ('点击改绑到此任务\\n' + task.path) : task.path;
        }
        var span = document.createElement('span');
        span.className = 'taskmd-cp-item-title';
        span.textContent = task.title;
        btn.appendChild(span);
        btn.addEventListener('click', async function (e) {
          e.stopPropagation();
          closeMenu();
          if (cid) {
            await callBridge('bind', { taskId: task.id, sessionId: cid }).catch(function () {});
            await refreshState();
          } else {
            setPendingTaskId(task.id);
            updateAllPills();
            void autoFillPrompt(anchor, task.id);
          }
        });
        list.appendChild(btn);
      });
    }

    search.addEventListener('input', function () { drawList(search.value); });
    drawList('');

    if (active) {
      var clearWrap = document.createElement('div');
      clearWrap.className = 'taskmd-cp-clear';
      var clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'taskmd-cp-item';
      clearBtn.textContent = cid ? '解除当前任务关联' : '取消待绑定任务';
      clearBtn.addEventListener('click', async function (e) {
        e.stopPropagation();
        closeMenu();
        if (cid) {
          await callBridge('unbind', { taskId: active.id, sessionId: cid }).catch(function () {});
          await refreshState();
        } else {
          setPendingTaskId('');
          updateAllPills();
        }
      });
      clearWrap.appendChild(clearBtn);
      menu.appendChild(clearWrap);
    }

    menu.addEventListener('click', function (e) { e.stopPropagation(); });
    document.body.appendChild(menu);
    openMenu = menu;
    setTimeout(function () { search.focus(); }, 0);
  }

  function updatePillElement(wrap) {
    var btn = wrap.querySelector('.taskmd-cp-btn');
    var label = wrap.querySelector('.taskmd-cp-label');
    if (!btn || !label) return;
    var cid = currentConversationId(wrap);
    var active = activeTaskForCurrentView(cid);
    if (active) {
      btn.classList.add('is-active');
      label.textContent = cid ? active.title : (active.title + ' (待绑定)');
      var pathSuffix = active.path ? ('\\n目录：' + active.path) : '';
      btn.title = (cid ? ('当前已关联任务：' + active.title) : ('发送消息后自动绑定到：' + active.title)) + pathSuffix;
    } else {
      btn.classList.remove('is-active');
      label.textContent = '关联任务';
      btn.title = cid ? '将当前会话关联到 Taskmd 任务' : '选择任务（发送消息后自动绑定）';
    }
  }

  function updateAllPills() {
    document.querySelectorAll('[data-taskmd-composer-mount="1"]').forEach(updatePillElement);
  }

  function mountPills() {
    ensureStyles();
    var triggers = document.querySelectorAll(TRIGGER_SELECTOR);
    triggers.forEach(function (model) {
      if (!visibleEl(model) || (model.closest && model.closest('.taskmd-cp-menu'))) return;
      var card = model.closest('[data-testid="agent-input-box"], .surface-composer-card');
      var anchor = model;
      while (
        anchor.parentElement &&
        anchor.parentElement !== card &&
        anchor.parentElement !== document.body &&
        getComputedStyle(anchor.parentElement).display !== 'flex'
      ) {
        anchor = anchor.parentElement;
      }
      var parent = anchor.parentElement;
      if (!parent || parent === document.body) return;
      if (parent.querySelector('[data-taskmd-composer-mount="1"]')) return;

      var wrap = document.createElement('span');
      wrap.setAttribute('data-taskmd-composer-mount', '1');
      wrap.className = 'taskmd-cp-wrap';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'taskmd-cp-btn';
      var icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '📌';
      var label = document.createElement('span');
      label.className = 'taskmd-cp-label';
      btn.appendChild(icon);
      btn.appendChild(label);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (openMenu) closeMenu();
        else {
          void refreshState();
          renderMenu(btn);
        }
      });
      wrap.appendChild(btn);
      parent.insertBefore(wrap, anchor.nextSibling);
      updatePillElement(wrap);
    });
  }

  var onDocClick = function () { closeMenu(); };
  document.addEventListener('click', onDocClick);

  var lastPath = location.pathname;
  var mountTimer = null;
  function scheduleMountPills(delay) {
    if (disposed || document.hidden || mountTimer !== null) return;
    mountTimer = setTimeout(function () {
      mountTimer = null;
      if (!disposed && !document.hidden) {
        mountPills();
        maybeAutoOpenSidePanel();
      }
    }, delay == null ? 300 : delay);
  }
  function tickRoute() {
    if (disposed || document.hidden) return;
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      closeMenu();
      void maybeAutoBindDraft();
      updateAllPills();
    }
    mountPills();
    maybeAutoOpenSidePanel();
  }
  function onVisibilityChange() {
    if (!disposed && !document.hidden) tickRoute();
  }

  var observer = new MutationObserver(function () { scheduleMountPills(300); });
  observer.observe(document.body, { childList: true, subtree: true });
  var timerId = setInterval(tickRoute, 3000);
  window.addEventListener('popstate', tickRoute);
  document.addEventListener('visibilitychange', onVisibilityChange);

  window.__taskmdCleanup = function () {
    disposed = true;
    closeMenu();
    observer.disconnect();
    clearInterval(timerId);
    stopSidePanelTimer();
    if (mountTimer !== null) {
      clearTimeout(mountTimer);
      mountTimer = null;
    }
    document.removeEventListener('click', onDocClick);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('popstate', tickRoute);
    pendingCalls.forEach(function (entry) {
      clearTimeout(entry.timer);
      entry.reject(new Error('Taskmd script replaced'));
    });
    pendingCalls.clear();
    document.querySelectorAll('[data-taskmd-composer-mount="1"]').forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    window.__taskmdComposerMounted = false;
  };

  mountPills();
  void maybeAutoBindDraft();
  void refreshState();
  void refreshPrefs();
})();`;
  return body.replace('__TASKMD_SCRIPT_VERSION__', scriptDigest(body));
}
