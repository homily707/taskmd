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
  function boot() {
    if (window.__taskmdComposerVersion === SCRIPT_VERSION && window.__taskmdComposerMounted) {
      if (typeof window.__taskmdRefresh === 'function') window.__taskmdRefresh();
      return;
    }
    if (!document.body) return;
    if (typeof window.__taskmdCleanup === 'function') {
      try { window.__taskmdCleanup(); } catch (_) {}
    } else if (window.__taskmdComposerMounted) {
      try {
        document.querySelectorAll('[data-taskmd-composer-mount="1"], [data-taskmd-sidebar-badge="1"], .taskmd-cp-menu').forEach(function (n) {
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
  var cachedState = { tasks: [], taskCodes: {}, taskTitles: {}, taskOwners: {}, bindings: [], sessionTitles: {} };
  var cachedPrefs = { autoOpenSidePanel: false };
  var autoOpenedCids = new Set();
  var draftAutoOpened = false;
  var sidePanelTimer = null;
  var openMenu = null;
  var bindingInFlight = false;
  var disposed = false;
  var fillQueue = Promise.resolve();
  var latestFillSeq = 0;
  var sidebarPass = 0;
  var lastStateRefreshAt = 0;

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

  function isDraftConversationView() {
    return !currentConversationId() && Boolean(findComposerInput() || document.querySelector(TRIGGER_SELECTOR));
  }

  function maybeAutoOpenSidePanel() {
    if (disposed || document.hidden) return;
    var cid = currentConversationId();
    if (cid) draftAutoOpened = false;
    if (!cachedPrefs.autoOpenSidePanel) return;
    if (cid) {
      if (autoOpenedCids.has(cid)) return;
    } else {
      if (draftAutoOpened || !isDraftConversationView()) return;
    }
    var toggleBtn = document.querySelector('button[data-testid="toggle-aux-sidebar"]');
    if (!toggleBtn) return;
    if (cid) autoOpenedCids.add(cid);
    else draftAutoOpened = true;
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
    lastStateRefreshAt = Date.now();
    try {
      var next = await callBridge('getState', {});
      if (next && Array.isArray(next.tasks)) {
        cachedState = next;
        updateAllPills();
        syncSidebarBadges();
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
  var previousPrompts = new WeakMap();
  async function insertMainPrompt(input, text, path) {
    var current = readComposerText(input).trim();
    var block = '\\n' + current + '\\n';
    if (block.includes('\\n' + text + '\\n')) return { inserted: true, matched: true, alreadyPresent: true };
    var old = previousPrompts.get(input);
    if ((old && (block.includes('\\n' + old.text + '\\n') || (old.path && current.includes(old.path)))) ||
        (path && text.includes(path) && current.includes(path)) || /^你是任务「.+」的(?:主会话|长期负责人)/m.test(current)) {
      return { inserted: false, matched: true, reason: 'conflict' };
    }
    var inserted = await insertTextIntoComposer(input, current ? '\\n\\n' + text : text, text);
    if (inserted) previousPrompts.set(input, { text: text, path: path });
    return { inserted: inserted, matched: true };
  }
  window.__taskmdInsertText = async function (text, expectedCid, requireFocus, promptPath) {
    if (disposed || typeof text !== 'string' || !text.trim()) {
      return { inserted: false, matched: false, reason: 'invalid_text' };
    }
    var targetCid = typeof expectedCid === 'string' ? expectedCid.trim() : '';
    var anchor = null;
    if (targetCid) {
      var panes = document.querySelectorAll('[data-cascade-id]');
      for (var i = 0; i < panes.length; i++) {
        var cid = (panes[i].getAttribute('data-cascade-id') || '').trim();
        if (cid === targetCid && visibleEl(panes[i])) {
          anchor = panes[i];
          break;
        }
      }
      if (!anchor && currentConversationId() !== targetCid) {
        return { inserted: false, matched: false, reason: 'conversation_mismatch' };
      }
    } else if (requireFocus && !document.hasFocus()) {
      return { inserted: false, matched: false, reason: 'not_focused' };
    }
    var input = findComposerInput(anchor);
    if (!input) {
      return { inserted: false, matched: true, reason: 'no_composer' };
    }
    if (promptPath) return insertMainPrompt(input, text, promptPath);
    var current = readComposerText(input);
    if (current.indexOf(text) !== -1) {
      placeCaretAtEnd(input);
      return { inserted: true, matched: true, alreadyPresent: true };
    }
    var prefix = current.length > 0 && !/\\s$/.test(current) ? ' ' : '';
    var inserted = await insertTextIntoComposer(input, prefix + text + ' ', text);
    return inserted
      ? { inserted: true, matched: true }
      : { inserted: false, matched: true, reason: 'insert_failed' };
  };

  function ensureStyles() {
    if (!document.head) return;
    var existing = document.getElementById('taskmd-composer-style');
    if (existing) {
      if (existing.textContent && existing.textContent.indexOf('.taskmd-sb-code') !== -1) return;
      if (existing.parentNode) existing.parentNode.removeChild(existing);
    }
    var style = document.createElement('style');
    style.id = 'taskmd-composer-style';
    style.textContent = [
      '.taskmd-cp-wrap{position:relative;display:inline-flex;align-items:center;margin-inline-start:4px;font-family:inherit}',
      '.taskmd-cp-btn{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:999px;border:1px solid var(--border,rgba(128,128,128,.28));background:transparent;color:var(--muted-foreground,inherit);font-size:12px;line-height:1;cursor:pointer;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.taskmd-cp-btn:hover{background:var(--accent,rgba(128,128,128,.12));color:var(--foreground,inherit)}',
      '.taskmd-cp-btn.is-active{border-color:var(--primary,#557ee8);color:var(--foreground,inherit);background:color-mix(in srgb,var(--primary,#557ee8) 12%,transparent)}',
      '.taskmd-cp-code{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;height:16px;padding:0 4px;border:1px solid color-mix(in srgb,var(--primary,#557ee8) 45%,var(--border,rgba(128,128,128,.45)));border-radius:4px;background:color-mix(in srgb,var(--primary,#557ee8) 10%,transparent);color:var(--foreground,inherit);font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:10px;font-weight:600;line-height:1;white-space:nowrap}',
      '.taskmd-cp-label{overflow:hidden;text-overflow:ellipsis}',
      '.taskmd-cp-menu{position:fixed;z-index:99999;min-width:240px;max-width:320px;max-height:300px;display:flex;flex-direction:column;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,.3));background:var(--popover,var(--background,#1e1e1e));color:var(--popover-foreground,var(--foreground,#eee));box-shadow:0 10px 28px rgba(0,0,0,.28);padding:6px;gap:4px}',
      '.taskmd-cp-search{width:100%;box-sizing:border-box;padding:5px 8px;border-radius:6px;border:1px solid var(--border,rgba(128,128,128,.28));background:transparent;color:inherit;font-size:12px;outline:none}',
      '.taskmd-cp-list{overflow:auto;max-height:210px;display:flex;flex-direction:column;gap:2px}',
      '.taskmd-cp-item{display:flex;align-items:center;justify-content:flex-start;gap:6px;width:100%;text-align:left;padding:5px 8px;border:0;border-radius:6px;background:transparent;color:inherit;font-size:12px;cursor:pointer}',
      '.taskmd-cp-item:hover{background:var(--accent,rgba(128,128,128,.15))}',
      '.taskmd-cp-item.is-selected{background:color-mix(in srgb,var(--primary,#557ee8) 18%,transparent);font-weight:600}',
      '.taskmd-cp-item-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.taskmd-cp-empty{padding:8px;font-size:12px;opacity:.65;text-align:center}',
      '.taskmd-cp-clear{border-top:1px solid var(--border,rgba(128,128,128,.2));margin-top:2px;padding-top:4px}',
      '.taskmd-sb-code{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;box-sizing:border-box;height:18px;padding:0 5px;margin-inline-end:6px;border:1px solid color-mix(in srgb,var(--primary,#557ee8) 45%,var(--border,rgba(128,128,128,.45)));border-radius:4px;background:color-mix(in srgb,var(--primary,#557ee8) 10%,transparent);color:var(--foreground,inherit);font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:10.5px;font-weight:600;line-height:1;letter-spacing:.01em;white-space:nowrap;vertical-align:middle;pointer-events:none;user-select:none}'
    ].join('');
    document.head.appendChild(style);
  }

  function closeMenu() {
    if (openMenu && openMenu.parentNode) openMenu.parentNode.removeChild(openMenu);
    openMenu = null;
  }

  function findComposerInput(anchor) {
    var card = anchor && anchor.closest ? anchor.closest('[data-testid="agent-input-box"], .surface-composer-card') : null;
    var root = card || (anchor && typeof anchor.querySelectorAll === 'function' ? anchor : document);
    var candidates = root.querySelectorAll('[contenteditable="true"], [contenteditable=""], [role="textbox"][contenteditable], textarea');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.closest && el.closest('.taskmd-cp-menu')) continue;
      if (!visibleEl(el)) continue;
      if (el.disabled || el.readOnly) continue;
      return el;
    }
    if (root !== document) {
      return findComposerInput(null);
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

  function autoFillPrompt(anchor, taskId, expectCid) {
    var mySeq = ++latestFillSeq;
    var original = findComposerInput(anchor);
    var draft = original && readComposerText(original);
    fillQueue = fillQueue.then(async function () {
      try {
        if (disposed || mySeq !== latestFillSeq) return;
        var res = await callBridge('getPrompt', { taskId: taskId, sessionId: expectCid });
        if (disposed || mySeq !== latestFillSeq) return;
        if (!res || typeof res.prompt !== 'string' || !res.prompt) throw new Error('模板为空。');
        var liveCid = currentConversationId(anchor);
        if (expectCid) {
          if (liveCid !== expectCid) return;
        } else if (liveCid || getPendingTaskId() !== taskId) {
          return;
        }
        var input = findComposerInput(anchor);
        if (!input || input !== original || readComposerText(input) !== draft) throw new Error('输入框已变化。');
        var result = await insertMainPrompt(input, res.prompt, res.marker);
        if (!result.inserted) throw new Error(result.reason === 'conflict' ? '请先整理草稿中的旧模板。' : '输入框暂不可用。');
      } catch (err) {
        if (!disposed && mySeq === latestFillSeq && (currentConversationId(anchor) || '') === expectCid && (expectCid || getPendingTaskId() === taskId)) {
          renderMenu(anchor, '未填入主会话 Prompt。' + err.message + ' 请检查后重新填入。', taskId);
        }
      }
    });
    return fillQueue;
  }

  function renderMenu(anchor, error, retryTaskId) {
    closeMenu();
    var cid = currentConversationId(anchor);
    var active = retryTaskId ? { id: retryTaskId } : activeTaskForCurrentView(cid);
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
    if (error) {
      var notice = document.createElement('div');
      notice.setAttribute('role', 'alert');
      notice.style.cssText = 'padding:4px;font-size:12px;overflow-wrap:anywhere;overflow:auto';
      notice.textContent = error;
      menu.appendChild(notice);
    }

    var list = document.createElement('div');
    list.className = 'taskmd-cp-list';
    menu.appendChild(list);

    function drawList(filter) {
      list.innerHTML = '';
      var raw = (filter || '').trim();
      var q = raw.toLowerCase();
      var allTasks = cachedState.tasks || [];
      var tasks = allTasks.filter(function (t) {
        if (!q) return true;
        var haystack = ((t.code || '') + ' ' + (t.title || '')).toLowerCase();
        return haystack.indexOf(q) !== -1;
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
            if (res && res.task && res.task.id) {
              if (!cid) {
                setPendingTaskId(res.task.id);
                updateAllPills();
              }
              void autoFillPrompt(anchor, res.task.id, cid || '');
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
        var owner = cachedState.taskOwners && cachedState.taskOwners[task.id];
        if (task.path || owner) {
          var tipParts = [];
          if (owner && !selected) tipParts.push('当前主会话：' + owner + '（点击覆盖）');
          else if (cid && active && !selected) tipParts.push('点击改绑到此任务');
          if (task.path) tipParts.push(task.path);
          btn.title = tipParts.join('\\n');
        }
        if (task.code) {
          var codeSpan = document.createElement('span');
          codeSpan.className = 'taskmd-cp-code';
          codeSpan.textContent = task.code;
          btn.appendChild(codeSpan);
        }
        var span = document.createElement('span');
        span.className = 'taskmd-cp-item-title';
        span.textContent = task.title;
        btn.appendChild(span);
        btn.addEventListener('click', async function (e) {
          e.stopPropagation();
          closeMenu();
          if (cid) {
            try { await callBridge('bind', { taskId: task.id, sessionId: cid }); }
            catch (err) { renderMenu(anchor, '关联失败。' + err.message); return; }
            if (!selected) void autoFillPrompt(anchor, task.id, cid);
            await refreshState();
          } else {
            setPendingTaskId(task.id);
            updateAllPills();
            void autoFillPrompt(anchor, task.id, '');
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
      var fillBtn = document.createElement('button');
      fillBtn.type = 'button';
      fillBtn.className = 'taskmd-cp-item';
      fillBtn.textContent = '填入主会话 Prompt';
      fillBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeMenu();
        void autoFillPrompt(anchor, active.id, cid || '');
      });
      clearWrap.appendChild(fillBtn);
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
    if (!error) setTimeout(function () { search.focus(); }, 0);
  }

  function updatePillElement(wrap) {
    var btn = wrap.querySelector('.taskmd-cp-btn');
    var label = wrap.querySelector('.taskmd-cp-label');
    if (!btn || !label) return;
    var cid = currentConversationId(wrap);
    var active = activeTaskForCurrentView(cid);
    var codeEl = wrap.querySelector('.taskmd-cp-code');
    if (active) {
      var codeText = active.code || (cachedState.taskCodes && cachedState.taskCodes[active.id]) || '';
      btn.classList.add('is-active');
      if (codeText) {
        if (!codeEl) {
          codeEl = document.createElement('span');
          codeEl.className = 'taskmd-cp-code';
          btn.insertBefore(codeEl, label);
        }
        codeEl.textContent = codeText;
      } else if (codeEl && codeEl.parentNode) {
        codeEl.parentNode.removeChild(codeEl);
      }
      label.textContent = cid ? active.title : (active.title + ' (待绑定)');
      var codePrefix = codeText ? ('[' + codeText + '] ') : '';
      var pathSuffix = active.path ? ('\\n目录：' + active.path) : '';
      btn.title = (cid ? ('当前已关联任务：' + codePrefix + active.title) : ('发送消息后自动绑定到：' + codePrefix + active.title)) + pathSuffix;
    } else {
      btn.classList.remove('is-active');
      if (codeEl && codeEl.parentNode) codeEl.parentNode.removeChild(codeEl);
      label.textContent = '关联任务';
      btn.title = cid ? '将当前会话关联到 Taskmd 任务' : '选择任务（发送消息后自动绑定）';
    }
  }

  function buildBindingCodeMap() {
    var codeByTask = Object.create(null);
    var titleByTask = Object.create(null);
    var taskCodes = cachedState.taskCodes || {};
    var taskTitles = cachedState.taskTitles || {};
    Object.keys(taskCodes).forEach(function (id) {
      if (taskCodes[id]) codeByTask[id] = String(taskCodes[id]);
    });
    Object.keys(taskTitles).forEach(function (id) {
      if (taskTitles[id]) titleByTask[id] = String(taskTitles[id]);
    });
    (cachedState.tasks || []).forEach(function (t) {
      if (t && t.id) {
        if (t.code && !codeByTask[t.id]) codeByTask[t.id] = String(t.code);
        if (t.title && !titleByTask[t.id]) titleByTask[t.id] = String(t.title);
      }
    });
    var bySession = new Map();
    (cachedState.bindings || []).forEach(function (b) {
      if (!b || !b.sessionId || !b.taskId) return;
      var code = codeByTask[b.taskId];
      if (!code) return;
      bySession.set(b.sessionId, {
        sessionId: b.sessionId,
        taskId: b.taskId,
        code: code,
        taskTitle: titleByTask[b.taskId] || ''
      });
    });
    return bySession;
  }

  function isTaskmdOwnedNode(node) {
    if (!node || node.nodeType !== 1) return false;
    if (node.getAttribute) {
      if (node.getAttribute('data-taskmd-sidebar-badge') === '1') return true;
      if (node.getAttribute('data-taskmd-composer-mount') === '1') return true;
    }
    return Boolean(node.classList && node.classList.contains('taskmd-cp-menu'));
  }

  function isIgnoredSidebarTarget(el) {
    if (!el || !el.closest) return false;
    return Boolean(
      el.closest('[data-taskmd-sidebar-badge="1"], [data-taskmd-composer-mount="1"], .taskmd-cp-menu, [data-testid="agent-input-box"], .surface-composer-card, input, textarea, select, [contenteditable="true"], [contenteditable=""]')
    );
  }

  function safeRect(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return null;
    try { return el.getBoundingClientRect(); } catch (_) { return null; }
  }

  function isSidebarGeometry(el, inExplicitSidebar) {
    var rect = safeRect(el);
    if (!rect) return true;
    if (rect.width === 0 && rect.height === 0) return false;
    if (rect.height < 12 || rect.height > 64) return false;
    if (inExplicitSidebar) return true;
    return rect.left >= -4 && rect.left < 460 && rect.right <= 560;
  }

  function readOwnText(el) {
    if (!el) return '';
    if (el.getAttribute && el.getAttribute('data-taskmd-sidebar-badge') === '1') return '';
    if (el.childNodes && el.childNodes.length) {
      var out = '';
      for (var i = 0; i < el.childNodes.length; i++) {
        var child = el.childNodes[i];
        if (child.nodeType === 3) out += child.nodeValue || '';
        else if (child.nodeType === 1) out += readOwnText(child);
      }
      return out.replace(/\\s+/g, ' ').trim();
    }
    var raw = String(el.textContent || '').replace(/\\s+/g, ' ').trim();
    if (el.querySelectorAll) {
      var badges = el.querySelectorAll('[data-taskmd-sidebar-badge="1"]');
      for (var j = 0; j < badges.length; j++) {
        var bText = String(badges[j].textContent || '').trim();
        if (bText && raw.indexOf(bText) === 0) raw = raw.slice(bText.length).trim();
      }
    }
    return raw;
  }

  function findSidebarRoot() {
    var headings = document.querySelectorAll('h1, h2, h3, div, span, p, header');
    for (var i = 0; i < headings.length; i++) {
      var h = headings[i];
      if (!visibleEl(h) || isIgnoredSidebarTarget(h)) continue;
      var txt = readOwnText(h);
      if (txt !== 'Conversations' && txt !== 'All Conversations') continue;
      var hRect = safeRect(h);
      if (hRect && (hRect.left > 420 || hRect.top > 300 || hRect.height > 48)) continue;
      var cur = h.parentElement;
      var best = cur;
      for (var hops = 0; cur && cur !== document.body && hops < 12; cur = cur.parentElement, hops++) {
        var tag = (cur.tagName || '').toUpperCase();
        var r = safeRect(cur);
        if (r && r.width > 560) break;
        if (tag === 'ASIDE' || tag === 'NAV' || (cur.getAttribute && cur.getAttribute('role') === 'navigation')) {
          return cur;
        }
        if (!r || r.height >= 160) best = cur;
      }
      if (best) return best;
    }
    var landmarks = document.querySelectorAll('aside, nav, [role="navigation"]');
    for (var k = 0; k < landmarks.length; k++) {
      var lm = landmarks[k];
      if (!visibleEl(lm)) continue;
      var lmRect = safeRect(lm);
      if (!lmRect || (lmRect.left < 160 && lmRect.width >= 140 && lmRect.width <= 560 && lmRect.height >= 160)) {
        return lm;
      }
    }
    return document.body;
  }

  function extractSessionIdFromEl(el, bindingBySession) {
    if (!el || !el.getAttribute) return '';
    var href = el.getAttribute('href');
    if (href) {
      var m = String(href).match(/\\/c\\/([a-zA-Z0-9_-]+)/);
      if (m && bindingBySession.has(m[1])) return m[1];
    }
    var directAttrs = ['data-cascade-id', 'data-conversation-id', 'data-session-id', 'data-id'];
    for (var i = 0; i < directAttrs.length; i++) {
      var val = el.getAttribute(directAttrs[i]);
      if (val && bindingBySession.has(String(val).trim())) return String(val).trim();
    }
    if (el.attributes && el.attributes.length) {
      for (var j = 0; j < el.attributes.length; j++) {
        var attr = el.attributes[j];
        if (!attr || !attr.name || attr.name.indexOf('data-') !== 0) continue;
        var v = String(attr.value || '').trim();
        if (v && bindingBySession.has(v)) return v;
      }
    }
    return '';
  }

  function isLikelyTimestampText(txt) {
    return /^(\\d+\\s*[smhdwy]|now|just now)$/i.test(txt);
  }

  function findTitleTargetInRow(row, expectedTitle) {
    var descendants = row.querySelectorAll ? row.querySelectorAll('span, div, p, a') : [];
    var expected = String(expectedTitle || '').replace(/\\s+/g, ' ').trim();
    if (expected) {
      var exact = null;
      for (var i = 0; i < descendants.length; i++) {
        var d = descendants[i];
        if (!visibleEl(d) || isIgnoredSidebarTarget(d)) continue;
        if (readOwnText(d) === expected) exact = d;
      }
      if (exact) return exact;
    }
    var fallback = null;
    for (var j = 0; j < descendants.length; j++) {
      var node = descendants[j];
      if (!visibleEl(node) || isIgnoredSidebarTarget(node)) continue;
      var txt = readOwnText(node);
      if (!txt || isLikelyTimestampText(txt)) continue;
      if (node.querySelector && node.querySelector('svg') && txt.length < 3) continue;
      fallback = node;
      if (!node.children || !node.children.length) return node;
    }
    return fallback || row;
  }

  function findDirectBadgeSibling(parent, titleEl) {
    if (!parent || !parent.children) return null;
    for (var i = 0; i < parent.children.length; i++) {
      if (parent.children[i] === titleEl) {
        var prev = i > 0 ? parent.children[i - 1] : null;
        if (prev && prev.getAttribute && prev.getAttribute('data-taskmd-sidebar-badge') === '1') return prev;
        return null;
      }
    }
    return null;
  }

  function mountSidebarBadge(titleEl, info, passId) {
    if (!titleEl || !info || !info.code) return;
    var parent = titleEl.parentElement;
    var useSibling = false;
    if (parent && parent !== document.body) {
      try {
        var pStyle = getComputedStyle(parent);
        var pDisp = pStyle && pStyle.display ? String(pStyle.display) : '';
        var pDir = pStyle && pStyle.flexDirection ? String(pStyle.flexDirection) : '';
        if ((pDisp === 'flex' || pDisp === 'inline-flex') && pDir !== 'column' && pDir !== 'column-reverse') {
          useSibling = true;
        }
      } catch (_) {}
    }
    var badge = useSibling
      ? findDirectBadgeSibling(parent, titleEl)
      : (titleEl.children && titleEl.children[0] && titleEl.children[0].getAttribute && titleEl.children[0].getAttribute('data-taskmd-sidebar-badge') === '1'
          ? titleEl.children[0]
          : null);
    var tooltip = info.taskTitle ? ('任务：[' + info.code + '] ' + info.taskTitle) : ('任务代号：' + info.code);
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'taskmd-sb-code';
      badge.setAttribute('data-taskmd-sidebar-badge', '1');
      if (useSibling) {
        parent.insertBefore(badge, titleEl);
      } else {
        titleEl.insertBefore(badge, (titleEl.firstChild || (titleEl.children && titleEl.children[0]) || null));
      }
    }
    badge.setAttribute('data-taskmd-pass', String(passId));
    if (badge.getAttribute('data-taskmd-session-id') !== info.sessionId) {
      badge.setAttribute('data-taskmd-session-id', info.sessionId);
    }
    if (badge.textContent !== info.code) badge.textContent = info.code;
    if (badge.title !== tooltip) badge.title = tooltip;
  }

  function isElementInside(ancestor, descendant) {
    if (!ancestor || !descendant) return false;
    if (typeof ancestor.contains === 'function') return ancestor.contains(descendant);
    for (var cur = descendant; cur; cur = cur.parentElement) {
      if (cur === ancestor) return true;
    }
    return false;
  }

  function findRowContainer(el, root) {
    var best = el;
    for (var cur = el, hops = 0; cur && cur !== root && cur !== document.body && hops < 10; cur = cur.parentElement, hops++) {
      var tag = (cur.tagName || '').toUpperCase();
      var role = cur.getAttribute ? (cur.getAttribute('role') || '') : '';
      if (tag === 'A' || tag === 'BUTTON' || tag === 'LI' || role === 'listitem' || role === 'treeitem') {
        return cur;
      }
      var r = safeRect(cur);
      if (r && r.height > 0 && r.height <= 64) {
        best = cur;
      } else if (r && r.height > 64) {
        break;
      }
    }
    return best;
  }

  function hasTouchedOverlap(el, touchedTargets) {
    if (!el) return false;
    var conflict = false;
    touchedTargets.forEach(function (existing) {
      if (conflict) return;
      if (isElementInside(existing, el) || isElementInside(el, existing)) conflict = true;
    });
    return conflict;
  }

  function hasRowBandOverlap(el, claimedBands) {
    var r = safeRect(el);
    if (!r || (r.width === 0 && r.height === 0)) return false;
    var midY = r.top + r.height / 2;
    for (var i = 0; i < claimedBands.length; i++) {
      if (Math.abs(midY - claimedBands[i]) < 14) return true;
    }
    return false;
  }

  function claimTarget(target, root, claimedRows, touchedTargets, claimedBands) {
    if (!target || touchedTargets.has(target)) return false;
    var rowEl = findRowContainer(target, root);
    if (claimedRows.has(rowEl)) return false;
    if (hasTouchedOverlap(target, touchedTargets) || hasTouchedOverlap(rowEl, touchedTargets)) return false;
    if (hasRowBandOverlap(target, claimedBands)) return false;
    claimedRows.add(rowEl);
    touchedTargets.add(target);
    var r = safeRect(target);
    if (r && (r.width > 0 || r.height > 0)) {
      claimedBands.push(r.top + r.height / 2);
    }
    return true;
  }

  function syncSidebarBadges() {
    ensureStyles();
    sidebarPass += 1;
    var passId = sidebarPass;
    var bindingBySession = buildBindingCodeMap();
    if (bindingBySession.size > 0) {
      var root = findSidebarRoot();
      var inExplicitSidebar = root !== document.body;
      var matchedSessions = new Set();
      var claimedRows = new Set();
      var touchedTargets = new Set();
      var claimedBands = [];
      var sessionTitles = cachedState.sessionTitles || {};

      var idCandidates = root.querySelectorAll('a[href*="/c/"], [data-cascade-id], [data-conversation-id], [data-session-id], [role="listitem"], [role="treeitem"], li, button');
      for (var i = 0; i < idCandidates.length; i++) {
        var row = idCandidates[i];
        if (!visibleEl(row) || isIgnoredSidebarTarget(row) || !isSidebarGeometry(row, inExplicitSidebar)) continue;
        if (hasTouchedOverlap(row, touchedTargets)) continue;
        var sid = extractSessionIdFromEl(row, bindingBySession);
        if (!sid) continue;
        var info = bindingBySession.get(sid);
        if (!info) continue;
        var target = findTitleTargetInRow(row, sessionTitles[sid] || '');
        if (!claimTarget(target, root, claimedRows, touchedTargets, claimedBands)) continue;
        matchedSessions.add(sid);
        mountSidebarBadge(target, info, passId);
      }

      var titleToInfo = new Map();
      var prefixEntries = [];
      bindingBySession.forEach(function (entry, sessionId) {
        if (matchedSessions.has(sessionId)) return;
        var title = String(sessionTitles[sessionId] || '').replace(/\\s+/g, ' ').trim();
        if (!title) return;
        if (titleToInfo.has(title)) {
          var prev = titleToInfo.get(title);
          if (prev && prev.code !== entry.code) titleToInfo.set(title, null);
        } else {
          titleToInfo.set(title, entry);
        }
      });
      titleToInfo.forEach(function (entry, title) {
        if (entry) prefixEntries.push({ title: title, entry: entry });
      });

      if (titleToInfo.size > 0) {
        var textNodes = root.querySelectorAll('a, button, span, div, p, li');
        for (var j = textNodes.length - 1; j >= 0; j--) {
          var el = textNodes[j];
          if (touchedTargets.has(el) || !visibleEl(el) || isIgnoredSidebarTarget(el) || !isSidebarGeometry(el, inExplicitSidebar)) continue;
          if (hasTouchedOverlap(el, touchedTargets) || hasRowBandOverlap(el, claimedBands)) continue;
          var txt = readOwnText(el);
          if (!txt) continue;
          var matchedInfo = titleToInfo.get(txt);
          var attrTitle = el.getAttribute ? String(el.getAttribute('title') || '').replace(/\\s+/g, ' ').trim() : '';
          var matchedByAttr = false;
          if (matchedInfo === undefined && attrTitle && titleToInfo.has(attrTitle)) {
            matchedInfo = titleToInfo.get(attrTitle);
            matchedByAttr = true;
          }
          if (matchedInfo === undefined && txt.length >= 8 && /(?:\\.\\.\\.|…)$/.test(txt)) {
            var prefix = txt.replace(/(?:\\.\\.\\.|…)$/, '').trim();
            if (prefix.length >= 6) {
              var hits = prefixEntries.filter(function (item) { return item.title.indexOf(prefix) === 0; });
              if (hits.length === 1) matchedInfo = hits[0].entry;
            }
          }
          if (!matchedInfo) continue;
          var mountTarget = matchedByAttr ? findTitleTargetInRow(el, attrTitle) : el;
          if (!claimTarget(mountTarget, root, claimedRows, touchedTargets, claimedBands)) continue;
          mountSidebarBadge(mountTarget, matchedInfo, passId);
        }
      }
    }

    var allBadges = document.querySelectorAll('[data-taskmd-sidebar-badge="1"]');
    var keptBands = [];
    for (var b = 0; b < allBadges.length; b++) {
      var node = allBadges[b];
      if (node.getAttribute('data-taskmd-pass') !== String(passId)) {
        if (node.parentNode) node.parentNode.removeChild(node);
        continue;
      }
      var br = safeRect(node);
      if (br && (br.width > 0 || br.height > 0)) {
        var mid = br.top + br.height / 2;
        var dup = false;
        for (var kb = 0; kb < keptBands.length; kb++) {
          if (Math.abs(mid - keptBands[kb]) < 14) {
            dup = true;
            break;
          }
        }
        if (dup) {
          if (node.parentNode) node.parentNode.removeChild(node);
          continue;
        }
        keptBands.push(mid);
      }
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
        syncSidebarBadges();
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
      void refreshState();
    } else if (Date.now() - lastStateRefreshAt >= 15000) {
      void refreshState();
    }
    mountPills();
    syncSidebarBadges();
    maybeAutoOpenSidePanel();
  }
  function onVisibilityChange() {
    if (!disposed && !document.hidden) tickRoute();
  }

  function isOnlyTaskmdMutation(records) {
    if (!records || !records.length) return false;
    for (var i = 0; i < records.length; i++) {
      var rec = records[i];
      var added = rec.addedNodes || [];
      var removed = rec.removedNodes || [];
      if (!added.length && !removed.length) return false;
      for (var a = 0; a < added.length; a++) {
        if (!isTaskmdOwnedNode(added[a])) return false;
      }
      for (var r = 0; r < removed.length; r++) {
        if (!isTaskmdOwnedNode(removed[r])) return false;
      }
    }
    return true;
  }

  var observer = new MutationObserver(function (records) {
    if (isOnlyTaskmdMutation(records)) return;
    scheduleMountPills(250);
  });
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
    document.querySelectorAll('[data-taskmd-composer-mount="1"], [data-taskmd-sidebar-badge="1"]').forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    window.__taskmdComposerMounted = false;
  };

  mountPills();
  syncSidebarBadges();
  void maybeAutoBindDraft();
  void refreshState();
  void refreshPrefs();
  }
  if (document.body) {
    boot();
  } else if (window.__taskmdWaitingDom !== SCRIPT_VERSION) {
    window.__taskmdWaitingDom = SCRIPT_VERSION;
    document.addEventListener('DOMContentLoaded', function onReady() {
      document.removeEventListener('DOMContentLoaded', onReady);
      if (window.__taskmdWaitingDom === SCRIPT_VERSION) {
        window.__taskmdWaitingDom = '';
        boot();
      }
    });
  }
})();`;
  return body.replace('__TASKMD_SCRIPT_VERSION__', scriptDigest(body));
}
