import {
  TaskError,
  type Attachment,
  type CreateTaskInput,
  type HomeSettings,
  type State,
  type TaskChanges,
  type TaskRecord,
  type TaskSessionBinding,
} from '../types.js';
import type { AgyPrefs } from './prefs.js';
import { EMPTY_DSH_SNAPSHOT, type DshSessionRecap, type DshSnapshot } from './dsh-ref.js';
import type {
  SessionCapability,
  SessionStatus,
  SessionStatusSource,
  TaskPort,
  WorkspaceSummary,
} from '../ui/port.js';

export interface WindowSidecar {
  conversationId?: string | null;
  fetch(url: string, options?: RequestInit): Promise<Response>;
  getWorkspaceUris(): Promise<string[]>;
  onWorkspaceChange?(listener: (uris: string[]) => void): () => void;
  ui?: {
    toggleAuxPane?(request: unknown): void;
    toggleConversation?(conversationId: string, options?: Record<string, unknown>): void;
  };
}

export function getWindowSidecar(): WindowSidecar | undefined {
  return (globalThis as { window?: { sidecar?: WindowSidecar } }).window?.sidecar;
}

export function uriToWorkspacePath(uri: string): string {
  if (!uri.startsWith('file://')) return uri;
  try {
    return decodeURIComponent(new URL(uri).pathname);
  } catch {
    return uri.replace(/^file:\/\//, '');
  }
}

export function workspaceTitleFromPath(path: string): string {
  const parts = path.replace(/\/+$/, '').split('/').filter(Boolean);
  return parts.at(-1) || path;
}

async function requestJson<T>(
  fetcher: (url: string, options?: RequestInit) => Promise<Response>,
  url: string,
  options?: { method?: string; body?: unknown; signal?: AbortSignal },
): Promise<T> {
  const response = await fetcher(url, {
    method: options?.method ?? 'POST',
    ...(options?.signal ? { signal: options.signal } : {}),
    ...(options?.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });
  const text = await response.text();
  let parsed: unknown = {};
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      if (!response.ok) throw new Error(text);
      throw new Error(`Invalid JSON response from ${url}`);
    }
  }
  if (!response.ok) {
    const err = parsed as { error?: string; code?: string; details?: unknown };
    if (err.code) {
      throw new TaskError(err.code, err.error || response.statusText, err.details);
    }
    throw new Error(err.error || response.statusText || `HTTP ${response.status}`);
  }
  return parsed as T;
}

export interface DshCapability {
  get(): DshSnapshot;
  subscribe(listener: () => void): () => void;
  refresh(): Promise<void>;
  open(profile: string, sessionId: string): Promise<{ opened: boolean; app?: string; message?: string }>;
  preview?(profile: string, sessionId: string, turns?: number): Promise<DshSessionRecap>;
  insertReference(text: string): Promise<{ inserted: boolean; alreadyPresent?: boolean; reason?: string }>;
}

export interface AgyAdapters {
  port: TaskPort;
  sessions: SessionCapability;
  dsh: DshCapability;
  sessionId?: string;
  revealTask?(id: string): Promise<{ revealed: boolean; path?: string }>;
  getPrefs(): Promise<AgyPrefs>;
  updatePrefs(patch: Partial<AgyPrefs>): Promise<AgyPrefs>;
  dispose(): void;
}

const ACTIVE_STATUS_POLL_MS = 4000;
const IDLE_STATUS_POLL_MS = 15000;

function normalizeDshSnapshot(raw: unknown): DshSnapshot {
  if (!raw || typeof raw !== 'object') return EMPTY_DSH_SNAPSHOT;
  const candidate = raw as Partial<DshSnapshot>;
  if (!Array.isArray(candidate.sessions) || !Array.isArray(candidate.profiles)) {
    return EMPTY_DSH_SNAPSHOT;
  }
  return {
    online: Boolean(candidate.online),
    profiles: candidate.profiles,
    sessions: candidate.sessions,
    checkedAt: typeof candidate.checkedAt === 'number' ? candidate.checkedAt : Date.now(),
  };
}

export function createAgyAdapters(sidecar: WindowSidecar | undefined = getWindowSidecar()): AgyAdapters {
  const fetcher: (url: string, options?: RequestInit) => Promise<Response> =
    sidecar?.fetch ? sidecar.fetch.bind(sidecar) : fetch.bind(globalThis);

  const taskListeners = new Set<() => void>();
  const statusListeners = new Set<() => void>();
  const dshListeners = new Set<() => void>();
  let statusMap = new Map<string, SessionStatus>();
  let dshSnapshot: DshSnapshot = EMPTY_DSH_SNAPSHOT;
  let lastRevision = '';
  let disposed = false;

  const notifyTasks = () => {
    for (const listener of taskListeners) listener();
  };
  const notifyStatuses = () => {
    for (const listener of statusListeners) listener();
  };
  const notifyDsh = () => {
    for (const listener of dshListeners) listener();
  };

  const hasActiveSessions = () => {
    for (const status of statusMap.values()) {
      if (status.running || status.pending) return true;
    }
    return dshSnapshot.sessions.some(session => session.running || session.pending);
  };

  const pollRevision = async () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    try {
      const { revision } = await requestJson<{ revision: string }>(fetcher, '/api/revision', { method: 'GET' });
      if (lastRevision && revision !== lastRevision) {
        notifyTasks();
      }
      lastRevision = revision;
    } catch {
      // Ignore transient poll errors; active operations surface their own errors.
    }
  };

  const refreshStatuses = async () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    try {
      const { statuses } = await requestJson<{ statuses: SessionStatus[] }>(fetcher, '/api/sessions/statuses', { method: 'GET' });
      const next = new Map<string, SessionStatus>();
      if (Array.isArray(statuses)) {
        for (const item of statuses) next.set(item.sessionId, item);
      }
      statusMap = next;
      notifyStatuses();
    } catch {
      // Keep last known statuses if language server is temporarily unreachable.
    }
  };

  const refreshDsh = async () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    try {
      const raw = await requestJson<unknown>(fetcher, '/api/dsh/sessions', { method: 'GET' });
      dshSnapshot = normalizeDshSnapshot(raw);
      notifyDsh();
    } catch {
      // Keep last known DSH snapshot on transient errors.
    }
  };

  let revisionTimer: ReturnType<typeof setInterval> | undefined;
  let statusTimer: ReturnType<typeof setTimeout> | undefined;

  const stopStatusTimer = () => {
    if (statusTimer) {
      clearTimeout(statusTimer);
      statusTimer = undefined;
    }
  };

  const scheduleNextStatusPoll = () => {
    stopStatusTimer();
    if (disposed || (statusListeners.size === 0 && dshListeners.size === 0)) return;
    const delay = hasActiveSessions() ? ACTIVE_STATUS_POLL_MS : IDLE_STATUS_POLL_MS;
    statusTimer = setTimeout(() => {
      statusTimer = undefined;
      void pollAllStatuses();
    }, delay);
  };

  const pollAllStatuses = async () => {
    const work: Promise<void>[] = [];
    if (statusListeners.size > 0) work.push(refreshStatuses());
    if (dshListeners.size > 0) work.push(refreshDsh());
    if (work.length > 0) await Promise.all(work);
    scheduleNextStatusPoll();
  };

  const onVisibilityChange = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    if (taskListeners.size > 0) void pollRevision();
    if (statusListeners.size > 0 || dshListeners.size > 0) void pollAllStatuses();
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  const ensureRevisionTimer = () => {
    if (revisionTimer || taskListeners.size === 0) return;
    void pollRevision();
    revisionTimer = setInterval(() => { void pollRevision(); }, 10000);
  };
  const maybeStopRevisionTimer = () => {
    if (taskListeners.size === 0 && revisionTimer) {
      clearInterval(revisionTimer);
      revisionTimer = undefined;
    }
  };

  const ensureStatusTimer = (triggerStatuses: boolean, triggerDsh: boolean) => {
    if (triggerStatuses) void refreshStatuses().then(() => scheduleNextStatusPoll());
    if (triggerDsh) void refreshDsh().then(() => scheduleNextStatusPoll());
  };
  const maybeStopStatusTimer = () => {
    if (statusListeners.size === 0 && dshListeners.size === 0) {
      stopStatusTimer();
    }
  };

  const port: TaskPort = {
    getState: signal => requestJson<State>(fetcher, '/api/state', { method: 'GET', signal }),
    configure: async settings => {
      const state = await requestJson<State>(fetcher, '/api/configure', { body: settings });
      notifyTasks();
      return state;
    },
    readTask: (id, signal) => requestJson<TaskRecord>(fetcher, '/api/tasks/read', { body: { id }, signal }),
    createTask: async (input: CreateTaskInput) => {
      const record = await requestJson<TaskRecord>(fetcher, '/api/tasks/create', { body: input });
      notifyTasks();
      return record;
    },
    updateTask: async (id: string, changes: TaskChanges, expectedVersion: string) => {
      const record = await requestJson<TaskRecord>(fetcher, '/api/tasks/update', { body: { id, changes, expectedVersion } });
      notifyTasks();
      return record;
    },
    deleteTask: async (id: string, expectedVersion: string) => {
      const { deleted } = await requestJson<{ deleted: string[] }>(fetcher, '/api/tasks/delete', { body: { id, expectedVersion } });
      notifyTasks();
      return deleted;
    },
    readAttachment: (id: string, href: string) =>
      requestJson<Attachment>(fetcher, '/api/tasks/attachment', { body: { id, href } }),
    subscribe: listener => {
      taskListeners.add(listener);
      ensureRevisionTimer();
      return () => {
        taskListeners.delete(listener);
        maybeStopRevisionTimer();
      };
    },
  };

  const statusSource: SessionStatusSource = {
    get: () => statusMap,
    subscribe: listener => {
      const had = statusListeners.size > 0;
      statusListeners.add(listener);
      if (!had) ensureStatusTimer(true, false);
      return () => {
        statusListeners.delete(listener);
        maybeStopStatusTimer();
      };
    },
  };

  const sessionId = sidecar?.conversationId?.trim() || undefined;

  const dsh: DshCapability = {
    get: () => dshSnapshot,
    subscribe: listener => {
      const had = dshListeners.size > 0;
      dshListeners.add(listener);
      if (!had) ensureStatusTimer(false, true);
      return () => {
        dshListeners.delete(listener);
        maybeStopStatusTimer();
      };
    },
    refresh: async () => {
      await refreshDsh();
      scheduleNextStatusPoll();
    },
    open: (profile, targetSessionId) =>
      requestJson<{ opened: boolean; app?: string; message?: string }>(fetcher, '/api/dsh/open', {
        body: { profile, sessionId: targetSessionId },
      }),
    preview: (profile, targetSessionId, turns) =>
      requestJson<DshSessionRecap>(fetcher, '/api/dsh/preview', {
        body: { profile, sessionId: targetSessionId, ...(turns !== undefined ? { turns } : {}) },
      }),
    insertReference: text =>
      requestJson<{ inserted: boolean; alreadyPresent?: boolean; reason?: string }>(fetcher, '/api/agy/composer/insert', {
        body: { text, ...(sessionId ? { conversationId: sessionId } : {}) },
      }),
  };

  const sessions: SessionCapability = {
    mainSessionOnly: true,
    list: async (taskId, signal) => {
      const { bindings } = await requestJson<{ bindings: TaskSessionBinding[] }>(fetcher, '/api/bindings', {
        body: taskId ? { taskId } : {},
        signal,
      });
      return bindings;
    },
    statuses: () => statusSource,
    title: sessionId => statusMap.get(sessionId)?.title,
    open: async sessionId => {
      if (statusMap.get(sessionId)?.archived) {
        throw new Error('该 Session 已归档，请先在会话列表中恢复。');
      }
      if (!sidecar?.ui?.toggleConversation) {
        throw new Error('当前环境不支持跳转到会话（缺少 window.sidecar.ui.toggleConversation）。');
      }
      sidecar.ui.toggleConversation(sessionId);
      void requestJson(fetcher, '/api/touch', { body: { sessionId } }).then(() => notifyTasks()).catch(() => {});
    },
    bind: async (taskId, targetSessionId) => {
      await requestJson(fetcher, '/api/bind', { body: { taskId, sessionId: targetSessionId } });
      notifyTasks();
      if (sessionId && targetSessionId === sessionId) {
        try {
          const result = await requestJson<{ inserted: boolean; reason?: string }>(fetcher, '/api/agy/composer/insert', {
            body: { taskId, conversationId: sessionId },
          });
          if (!result.inserted) throw new Error(result.reason === 'conflict' ? '请先整理草稿中的旧模板。' : '目标输入框暂不可用。');
        } catch (cause) {
          throw new Error(`关联已保存，未填入主会话 Prompt。${cause instanceof Error ? cause.message : String(cause)}\n请检查后点任务代号重新填入。`);
        }
      }
    },
    unbind: async (taskId, sessionId) => {
      await requestJson(fetcher, '/api/unbind', { body: { taskId, sessionId } });
      notifyTasks();
    },
    subscribeTargets: listener => sidecar?.onWorkspaceChange ? sidecar.onWorkspaceChange(() => listener()) : () => {},
    workspaces: async () => {
      const uris = await sidecar?.getWorkspaceUris?.().catch(() => []) ?? [];
      const seen = new Set<string>();
      const items: WorkspaceSummary[] = [];
      for (const uri of uris) {
        const path = uriToWorkspacePath(uri);
        if (!path || seen.has(path)) continue;
        seen.add(path);
        items.push({ workspaceId: path, path, title: workspaceTitleFromPath(path) });
      }
      return items;
    },
  };

  return {
    port,
    sessions,
    dsh,
    sessionId,
    revealTask: id => requestJson<{ revealed: boolean; path?: string }>(fetcher, '/api/tasks/reveal', { body: { id } }),
    getPrefs: () => requestJson<AgyPrefs>(fetcher, '/api/agy/prefs', { method: 'GET' }),
    updatePrefs: patch => requestJson<AgyPrefs>(fetcher, '/api/agy/prefs', { body: patch }),
    dispose() {
      disposed = true;
      if (revisionTimer) clearInterval(revisionTimer);
      stopStatusTimer();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      taskListeners.clear();
      statusListeners.clear();
      dshListeners.clear();
    },
  };
}
