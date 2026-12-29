import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { TaskFiles } from '../core/files.js';
import { resolveTaskCodes, taskCodeKey } from '../core/codes.js';
import { mainSessionPrompt } from '../dsh/main-session-prompt.js';
import { bindingHost } from '../ui/main-session.js';
import { outlineRows } from '../ui/outline-model.js';
import { buildComposerInjectionScript } from './composer-script.js';
import type { ConversationServiceClient } from './ls.js';
import { DEFAULT_AGY_PREFS, type AgyPrefs } from './prefs.js';

export interface ComposerInsertResult {
  inserted: boolean;
  alreadyPresent?: boolean;
  reason?: string;
}

export type ComposerInserter = (
  text: string,
  options?: { conversationId?: string; promptPath?: string },
) => Promise<ComposerInsertResult>;

interface CdpTarget {
  id: string;
  type: string;
  title?: string;
  url?: string;
  webSocketDebuggerUrl?: string;
}

interface CdpClient {
  send(method: string, params?: Record<string, unknown>): Promise<unknown>;
  onEvent(listener: (msg: { method?: string; params?: Record<string, unknown> }) => void): void;
  onClose(listener: () => void): void;
  close(): void;
}

export function resolveDevToolsPortFile(env: NodeJS.ProcessEnv = process.env): string {
  if (env.ANTIGRAVITY_CDP_PORT_FILE) return env.ANTIGRAVITY_CDP_PORT_FILE;
  const userDataDir = env.ANTIGRAVITY_USER_DATA_DIR || (
    process.platform === 'darwin'
      ? join(homedir(), 'Library', 'Application Support', 'Antigravity')
      : process.platform === 'win32'
        ? join(env.APPDATA || join(homedir(), 'AppData', 'Roaming'), 'Antigravity')
        : join(env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'Antigravity')
  );
  return join(userDataDir, 'DevToolsActivePort');
}

export function readDevToolsPort(portFile = resolveDevToolsPortFile()): number | undefined {
  try {
    if (!existsSync(portFile)) return undefined;
    const firstLine = readFileSync(portFile, 'utf8').split(/\r?\n/)[0]?.trim();
    const port = Number(firstLine);
    return Number.isInteger(port) && port > 0 && port <= 65535 ? port : undefined;
  } catch {
    return undefined;
  }
}

export function isMainAntigravityPage(target: CdpTarget): boolean {
  if (target.type !== 'page' || !target.webSocketDebuggerUrl || !target.url) return false;
  try {
    const url = new URL(target.url);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return false;
    const title = target.title || '';
    return title.includes('Antigravity') || /^\/(?:c\/|$)/.test(url.pathname);
  } catch {
    return false;
  }
}

function connectCdp(wsUrl: string): Promise<CdpClient> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>();
    const eventListeners = new Set<(msg: { method?: string; params?: Record<string, unknown> }) => void>();
    const closeListeners = new Set<() => void>();

    const timer = setTimeout(() => {
      ws.close();
      reject(new Error('CDP connect timeout'));
    }, 4000);

    ws.addEventListener('error', () => {
      clearTimeout(timer);
      reject(new Error('CDP connect error'));
    });

    ws.addEventListener('close', () => {
      for (const entry of pending.values()) {
        clearTimeout(entry.timer);
        entry.reject(new Error('CDP closed'));
      }
      pending.clear();
      for (const listener of closeListeners) listener();
    });

    ws.addEventListener('message', event => {
      let msg: { id?: number; method?: string; params?: Record<string, unknown>; result?: unknown; error?: { message?: string } };
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (typeof msg.id === 'number') {
        const entry = pending.get(msg.id);
        if (!entry) return;
        clearTimeout(entry.timer);
        pending.delete(msg.id);
        if (msg.error) entry.reject(new Error(msg.error.message || 'CDP error'));
        else entry.resolve(msg.result);
      } else {
        for (const listener of eventListeners) listener(msg);
      }
    });

    ws.addEventListener('open', () => {
      clearTimeout(timer);
      resolve({
        send(method, params = {}) {
          if (ws.readyState !== WebSocket.OPEN) return Promise.reject(new Error('CDP not open'));
          return new Promise((res, rej) => {
            const id = ++seq;
            const callTimer = setTimeout(() => {
              pending.delete(id);
              rej(new Error(`${method} timeout`));
            }, 6000);
            pending.set(id, { resolve: res, reject: rej, timer: callTimer });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        onEvent: listener => eventListeners.add(listener),
        onClose: listener => closeListeners.add(listener),
        close: () => ws.close(),
      });
    });
  });
}

export async function handleBridgeRequest(
  files: TaskFiles,
  action: string,
  payload: Record<string, unknown>,
  onMutated?: () => void,
  insertText?: (text: string) => Promise<void>,
  ls?: ConversationServiceClient,
  getPrefs?: () => AgyPrefs,
): Promise<unknown> {
  if (action === 'getPrefs') {
    return getPrefs ? getPrefs() : { ...DEFAULT_AGY_PREFS };
  }
  if (action === 'getState') {
    const [state, rawBindings] = await Promise.all([
      files.state(),
      files.isShared
        ? files.mainSessions().then(rows => rows.map(({ code, ...session }) => ({ taskId: code, ...session })))
        : files.bindings(),
    ]);
    const localBindings = rawBindings.filter(item => item.local !== false);
    const taskOwners: Record<string, string> = {};
    for (const item of rawBindings) {
      if (item.runtime) taskOwners[item.taskId] = bindingHost(item);
    }
    const byCode = new Map(state.tasks.map(item => [item.task.code, item]));
    const resolvedCodes = resolveTaskCodes(state.tasks.map(item => item.task));
    const taskCodes: Record<string, string> = {};
    const taskTitles: Record<string, string> = {};
    for (const record of state.tasks) {
      const code = resolvedCodes.get(record.task.code) ?? record.task.code;
      taskCodes[record.task.code] = code;
      taskTitles[record.task.code] = record.task.title;
    }
    const sessionTitles: Record<string, string> = {};
    if (ls && localBindings.length > 0) {
      const boundIds = new Set(localBindings.map(item => item.sessionId));
      const statuses = await ls.listConversations({ includeArchived: true, pageSize: 100 }).catch(() => []);
      for (const status of statuses) {
        if (boundIds.has(status.sessionId) && status.title) {
          sessionTitles[status.sessionId] = status.title;
        }
      }
      const missing = [...boundIds].filter(id => !sessionTitles[id]);
      if (missing.length > 0) {
        const resolved = await Promise.all(
          missing.map(async id => ({ id, status: await ls.getConversation(id).catch(() => undefined) })),
        );
        for (const { id, status } of resolved) {
          if (status?.title) sessionTitles[id] = status.title;
        }
      }
    }
    return {
      tasks: outlineRows(state.tasks).map(row => ({
        id: row.task.code,
        title: row.task.title,
        code: row.code,
        depth: row.depth,
        path: byCode.get(row.task.code)?.path ?? '',
      })),
      taskCodes,
      taskTitles,
      taskOwners,
      bindings: localBindings.map(item => ({ taskId: item.taskId, sessionId: item.sessionId })),
      sessionTitles,
    };
  }
  if (action === 'getPrompt') {
    const taskId = typeof payload.taskId === 'string' ? payload.taskId.trim() : '';
    if (!taskId) throw new Error('taskId is required');
    const record = await files.read(taskId);
    const prompt = mainSessionPrompt(record, await files.promptTemplate());
    const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
    if (sessionId && files.isShared && await files.mainTaskCode(sessionId) !== record.task.code) {
      throw new Error('主会话关联已变化，请重新打开任务菜单。');
    }
    return {
      taskId: record.task.code,
      prompt, marker: record.path,
    };
  }
  if (action === 'insertText') {
    const text = typeof payload.text === 'string' ? payload.text : '';
    if (!text) return { inserted: false };
    if (!insertText) throw new Error('insertText unavailable');
    await insertText(text);
    return { inserted: true };
  }
  if (action === 'create') {
    const title = typeof payload.title === 'string' ? payload.title.trim() : '';
    const code = typeof payload.code === 'string' ? payload.code.trim() : '';
    const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
    if (!title) throw new Error('title is required');
    const record = await files.create({ title, ...(code ? { code } : {}) });
    if (sessionId) {
      if (files.isShared) await files.bindMain(record.task.code, sessionId);
      else await files.bind(record.task.code, sessionId);
    }
    onMutated?.();
    return {
      task: { id: record.task.code, title: record.task.title, code: record.task.code, path: record.path },
    };
  }
  if (action === 'autoBind') {
    const taskId = typeof payload.taskId === 'string' ? payload.taskId.trim() : '';
    const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
    const armedAt = typeof payload.armedAt === 'number' && Number.isFinite(payload.armedAt) ? payload.armedAt : undefined;
    if (!taskId || !sessionId) throw new Error('taskId and sessionId are required');
    const existing = files.isShared ? await files.mainTaskCode(sessionId) : await files.taskForSession(sessionId);
    if (existing) {
      const same = taskCodeKey(existing) === taskCodeKey(taskId);
      return { bound: same, skipped: same ? undefined : 'already_bound' };
    }
    if (ls && armedAt !== undefined) {
      const conv = await ls.getConversation(sessionId).catch(() => undefined);
      if (conv?.createdAt !== undefined && conv.createdAt < armedAt - 10_000) {
        return { bound: false, skipped: 'existing_session' };
      }
    }
    if (files.isShared) await files.bindMain(taskId, sessionId);
    else await files.bind(taskId, sessionId);
    onMutated?.();
    return { bound: true };
  }
  if (action === 'bind') {
    const taskId = typeof payload.taskId === 'string' ? payload.taskId.trim() : '';
    const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
    if (!taskId || !sessionId) throw new Error('taskId and sessionId are required');
    if (files.isShared) await files.bindMain(taskId, sessionId);
    else await files.bind(taskId, sessionId);
    onMutated?.();
    return { bound: true };
  }
  if (action === 'unbind') {
    const taskId = typeof payload.taskId === 'string' ? payload.taskId.trim() : '';
    const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
    if (!taskId || !sessionId) throw new Error('taskId and sessionId are required');
    if (files.isShared) await files.unbindMain(taskId, sessionId);
    else await files.unbind(taskId, sessionId);
    onMutated?.();
    return { unbound: true };
  }
  throw new Error(`Unknown bridge action: ${action}`);
}

export function startCdpComposerBridge(options: {
  files: TaskFiles;
  ls?: ConversationServiceClient;
  onMutated?: () => void;
  portFile?: string;
  getPrefs?: () => AgyPrefs;
  registerPrefsNotifier?: (notify: (prefs: AgyPrefs) => void) => void;
  registerComposerInserter?: (inserter: ComposerInserter) => void;
}): () => void {
  const { files, ls, onMutated, portFile, getPrefs, registerPrefsNotifier, registerComposerInserter } = options;
  const connected = new Map<string, CdpClient>();
  let stopped = false;
  let scanning = false;
  const script = buildComposerInjectionScript();

  const attachTarget = async (target: CdpTarget) => {
    if (!target.webSocketDebuggerUrl || connected.has(target.id)) return;
    let client: CdpClient;
    try {
      client = await connectCdp(target.webSocketDebuggerUrl);
    } catch {
      return;
    }
    if (stopped) {
      client.close();
      return;
    }
    connected.set(target.id, client);
    client.onClose(() => {
      connected.delete(target.id);
      if (!stopped) setTimeout(() => { void scan(); }, 1000);
    });

    client.onEvent(msg => {
      if (
        (msg.method === 'Page.frameNavigated' && !(msg.params?.frame as { parentId?: string } | undefined)?.parentId) ||
        msg.method === 'Page.domContentEventFired' ||
        msg.method === 'Page.loadEventFired'
      ) {
        void client.send('Runtime.evaluate', { expression: script }).catch(() => {});
        return;
      }
      if (msg.method !== 'Runtime.bindingCalled' || msg.params?.name !== '__taskmdBridge') return;
      const raw = typeof msg.params.payload === 'string' ? msg.params.payload : '';
      let parsed: { id?: number; action?: string; payload?: Record<string, unknown> };
      try {
        parsed = JSON.parse(raw);
      } catch {
        return;
      }
      if (typeof parsed.id !== 'number' || typeof parsed.action !== 'string') return;
      void handleBridgeRequest(
        files,
        parsed.action,
        parsed.payload ?? {},
        onMutated,
        async text => { await client.send('Input.insertText', { text }); },
        ls,
        getPrefs,
      )
        .then(result => client.send('Runtime.evaluate', {
          expression: `window.__taskmdResolve?.(${parsed.id}, true, ${JSON.stringify(result)})`,
        }))
        .catch(error => client.send('Runtime.evaluate', {
          expression: `window.__taskmdResolve?.(${parsed.id}, false, ${JSON.stringify({ error: error instanceof Error ? error.message : String(error) })})`,
        }))
        .catch(() => {});
    });

    try {
      await client.send('Page.enable');
      await client.send('Runtime.enable');
      await client.send('Runtime.addBinding', { name: '__taskmdBridge' });
      await client.send('Page.addScriptToEvaluateOnNewDocument', { source: script });
      await client.send('Runtime.evaluate', { expression: script });
    } catch {
      client.close();
      connected.delete(target.id);
    }
  };

  const scan = async () => {
    if (stopped || scanning) return;
    scanning = true;
    try {
      const port = readDevToolsPort(portFile);
      if (!port) return;
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (!res.ok) return;
      const targets = (await res.json()) as CdpTarget[];
      for (const target of targets) {
        if (isMainAntigravityPage(target) && !connected.has(target.id)) {
          await attachTarget(target);
        }
      }
    } catch {
      // Silently ignore when debug port is absent or restarting.
    } finally {
      scanning = false;
    }
  };

  const unsubscribe = files.subscribe(() => {
    for (const client of connected.values()) {
      void client.send('Runtime.evaluate', { expression: 'window.__taskmdNotify?.()' }).catch(() => {});
    }
  });

  registerPrefsNotifier?.(prefs => {
    const expr = `window.__taskmdSetPrefs?.(${JSON.stringify(prefs)})`;
    for (const client of connected.values()) {
      void client.send('Runtime.evaluate', { expression: expr }).catch(() => {});
    }
  });

  const evalInsert = async (
    client: CdpClient,
    text: string,
    conversationId: string,
    requireFocus: boolean,
    promptPath?: string,
  ): Promise<{ inserted: boolean; matched?: boolean; alreadyPresent?: boolean; reason?: string }> => {
    const expression = `typeof window.__taskmdInsertText === "function" ? window.__taskmdInsertText(${JSON.stringify(text)}, ${JSON.stringify(conversationId)}, ${requireFocus}, ${JSON.stringify(promptPath)}) : { inserted: false, matched: false, reason: "bridge_unavailable" }`;
    try {
      const response = await client.send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      }) as { result?: { value?: unknown }; exceptionDetails?: unknown } | undefined;
      const value = response?.result?.value;
      if (value && typeof value === 'object') {
        const obj = value as { inserted?: unknown; matched?: unknown; alreadyPresent?: unknown; reason?: unknown };
        return {
          inserted: Boolean(obj.inserted),
          matched: Boolean(obj.matched),
          ...(obj.alreadyPresent ? { alreadyPresent: true } : {}),
          ...(typeof obj.reason === 'string' ? { reason: obj.reason } : {}),
        };
      }
      return { inserted: false, matched: false, reason: 'invalid_response' };
    } catch {
      return { inserted: false, matched: false, reason: 'evaluate_failed' };
    }
  };

  registerComposerInserter?.(async (text, insertOpts) => {
    if (!connected.size) await scan();
    if (!connected.size) return { inserted: false, reason: 'no_cdp_target' };
    const clients = [...connected.values()];
    const cid = insertOpts?.conversationId?.trim() || '';

    if (cid) {
      for (const client of clients) {
        const res = await evalInsert(client, text, cid, false, insertOpts?.promptPath);
        if (res.matched) {
          return {
            inserted: res.inserted,
            ...(res.alreadyPresent ? { alreadyPresent: true } : {}),
            ...(res.reason ? { reason: res.reason } : {}),
          };
        }
      }
    }

    if (insertOpts?.promptPath) return { inserted: false, reason: 'conversation_mismatch' };
    for (const client of clients) {
      const res = await evalInsert(client, text, '', true);
      if (res.matched) {
        return {
          inserted: res.inserted,
          ...(res.alreadyPresent ? { alreadyPresent: true } : {}),
          ...(res.reason ? { reason: res.reason } : {}),
        };
      }
    }

    if (clients.length === 1) {
      const res = await evalInsert(clients[0]!, text, '', false);
      return {
        inserted: res.inserted,
        ...(res.alreadyPresent ? { alreadyPresent: true } : {}),
        ...(res.reason ? { reason: res.reason } : {}),
      };
    }

    return { inserted: false, reason: 'ambiguous_window' };
  });

  void scan();
  const timer = setInterval(() => { void scan(); }, 15000);

  return () => {
    stopped = true;
    clearInterval(timer);
    unsubscribe();
    for (const client of connected.values()) {
      void client.send('Runtime.evaluate', { expression: 'window.__taskmdCleanup?.()' }).catch(() => {});
      client.close();
    }
    connected.clear();
  };
}
