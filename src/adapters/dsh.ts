import { createSnapshotStore } from '@deepseek-ai/dsh-client-store';
import type {
  SessionCapability, SessionStatus, SessionStatusSource, TaskPort, WorkspaceSummary,
} from '../ui/port.js';
import { TaskError, type State, type TaskRecord, type TaskSessionBinding } from '../types.js';
import { assertSessionReachable } from './session-nav.js';
import { MainSessionDrafts } from '../ui/main-session-draft.js';
import type { TYPERT_REMOTE } from '../dsh/remote.js';

export type Dispose = () => void;
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };
type Value<T extends (...args: never[]) => unknown> = Awaited<ReturnType<T>>;

// Narrow structural faces of the shipped DSH 0.2.1-rc.2 Client APIs.
// No Host services enter the browser bundle.
export type TaskmdRemote = {
  [K in keyof import('../dsh/remote.js').TaskmdRemote]: K extends 'watch'
    ? (signal: AbortSignal) => AsyncIterable<Result<{ revision: string }>>
    : import('../dsh/remote.js').TaskmdRemote[K] extends (...args: infer A) => Promise<infer R>
      ? (...args: A) => Promise<Result<R>> : never
};

/** The subset of the DSH Client context the data adapters need. */
export interface DshAdapterScope {
  /** Injection-free service read; `remote.taskmd` only exists after $mount. */
  get(name: string): unknown;
  remote: {
    $mount(contribution: typeof TYPERT_REMOTE): Promise<Dispose>;
    $stream<T>(options: {
      name: string;
      open(signal: AbortSignal): AsyncIterable<Result<T>>;
      ended(): Error;
    }): AsyncIterable<{ value: T; accept(): void }> & { dispose(): Promise<void> };
  };
  uiWorkspace: { openSession(sessionId: string): void };
}

/** The `workspaces` Client service's snapshot list, as this adapter reads it. */
interface WorkspaceService {
  list: {
    getSnapshot(): { items: WorkspaceSummary[]; archivedSessionIds: readonly string[] };
    subscribe(listener: () => void): () => void;
  };
}

/** One row of the session controller's `sessions.list` snapshot. */
interface SessionListEntry {
  cwd?: string;
  parentId?: string;
  origin?: 'subagent' | 'side';
  retainedBy?: { mainView?: number };
  running?: boolean;
  blank?: boolean;
  updatedAt?: number;
  displayTitle?: string;
  projectionValues?: {
    workingDirectory?: string | null;
    agentPreset?: string;
  };
}

/** The session controller's catalog service, extended with live projections. */
interface SessionCatalogService {
  list: {
    getSnapshot(): {
      phase: string;
      byId: Record<string, SessionListEntry>;
      projectionsBySession?: Record<string, { values?: { subagentCatalog?: { id: string; mode?: string }[] } }>;
    };
    subscribe(listener: () => void): () => void;
  };
}

/** The `uiSession` service: running, pending interaction and fresh completion. */
interface UiSessionService {
  sessionStatus: {
    getSnapshot(): Map<string, {
      running?: boolean;
      pendingInteraction?: { kind?: string };
      completionUnread?: boolean;
    }>;
    subscribe(listener: () => void): () => void;
  };
}

/** Only these pending kinds are user-visible, mirroring the workspace sidebar. */
function visiblePending(kind: string | undefined): SessionStatus['pending'] {
  return kind === 'approval' || kind === 'plan-review' || kind === 'question' ? kind : undefined;
}

function countRunningSubagents(
  snapshot: ReturnType<SessionCatalogService['list']['getSnapshot']>,
  status: ReturnType<UiSessionService['sessionStatus']['getSnapshot']>,
  sessionId: string,
): number | undefined {
  const children = snapshot.projectionsBySession?.[sessionId]?.values?.subagentCatalog;
  if (!children?.length) return undefined;
  let count = 0;
  for (const child of children) {
    if (child.mode === 'external') continue;
    if ((status.get(child.id)?.running ?? snapshot.byId[child.id]?.running) === true) count += 1;
  }
  return count;
}

/**
 * DSH 0.3 exposes session status as its own `uiSession.sessionStatus` service.
 * Reading `.sessionStatus` off the `uiSession` service facade is redirected to
 * that service and throws "cannot get property ... without inject" unless the
 * plugin declared it. Read the dotted service by name (an injection-free
 * lookup) and keep the 0.2.x property as a guarded fallback.
 */
function sessionStatusFace(scope: DshAdapterScope): UiSessionService['sessionStatus'] | undefined {
  const direct = scope.get('uiSession.sessionStatus') as UiSessionService['sessionStatus'] | undefined;
  if (direct && typeof direct.getSnapshot === 'function' && typeof direct.subscribe === 'function') return direct;
  try {
    return (scope.get('uiSession') as UiSessionService | undefined)?.sessionStatus;
  } catch {
    return undefined;
  }
}

/** Merges the Client's session stores into one display-only status snapshot. */
function collectSessionStatuses(scope: DshAdapterScope, bindings: readonly TaskSessionBinding[] = []): Map<string, SessionStatus> {
  const catalog = (scope.get('sessions') as SessionCatalogService | undefined)?.list.getSnapshot();
  const status = sessionStatusFace(scope)?.getSnapshot();
  const archived = new Set((scope.get('workspaces') as WorkspaceService | undefined)
    ?.list.getSnapshot().archivedSessionIds ?? []);
  const result = new Map<string, SessionStatus>();
  // Keep the reason for an unavailable owner, even once the catalog drops it.
  const ids = new Set<string>([...Object.keys(catalog?.byId ?? {}), ...(status?.keys() ?? []), ...archived]);
  for (const binding of bindings) {
    if (!binding.local || archived.has(binding.sessionId)) continue;
    if (catalog?.phase === 'ready') ids.add(binding.sessionId);
    else ids.delete(binding.sessionId); // Stale event data alone cannot authorize a jump.
  }
  for (const id of ids) {
    const entry = catalog?.byId[id];
    const live = status?.get(id);
    const pending = visiblePending(live?.pendingInteraction?.kind);
    const subagents = catalog ? countRunningSubagents(catalog, status ?? new Map(), id) : undefined;
    result.set(id, {
      sessionId: id,
      running: live?.running ?? entry?.running ?? false,
      ...(pending ? { pending } : {}),
      ...(live?.completionUnread ? { fresh: true } : {}),
      ...(entry?.blank ? { blank: true } : {}),
      ...(entry?.parentId !== undefined || entry?.origin === 'subagent' || entry?.origin === 'side' ? { child: true } : {}),
      ...(archived.has(id) ? { archived: true } : {}),
      // Only a ready catalog may claim absence; an unready one "cannot tell".
      ...(catalog?.phase === 'ready' && !entry && !archived.has(id) ? { missing: true } : {}),
      ...(entry?.displayTitle ? { title: entry.displayTitle } : {}),
      ...(entry?.projectionValues?.agentPreset ? { agentPreset: entry.projectionValues.agentPreset } : {}),
      ...(subagents !== undefined ? { runningSubagents: subagents } : {}),
      ...(typeof entry?.updatedAt === 'number' && entry.updatedAt > 0 ? { updatedAt: entry.updatedAt } : {}),
    });
  }
  return result;
}

/**
 * One shared status source: `get` recomputes from whatever services exist, and
 * `subscribe` fans their store notifications out. Every service is optional —
 * a Client without `uiSession` still reports running/idle from the catalog.
 */
export function createSessionStatusSource(scope: DshAdapterScope): SessionStatusSource {
  const listeners = new Set<() => void>();
  const wired = new Set<string>();
  const emit = () => { for (const listener of [...listeners]) listener(); };
  const wire = (name: string, store: { subscribe(listener: () => void): (() => void) | void } | undefined) => {
    if (!store || wired.has(name)) return;
    wired.add(name);
    // A store's own dispose is dropped: this source lives for the plugin's
    // Client lifetime, shorter than every service it reads.
    store.subscribe(emit);
  };
  const ensure = () => {
    wire('sessions', (scope.get('sessions') as SessionCatalogService | undefined)?.list);
    wire('uiSession', sessionStatusFace(scope));
    wire('workspaces', (scope.get('workspaces') as WorkspaceService | undefined)?.list);
  };
  return {
    get(bindings) { ensure(); return collectSessionStatuses(scope, bindings); },
    subscribe(listener) {
      ensure();
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}

export async function unwrap<T>(pending: Promise<Result<T>>): Promise<T> {
  const result = await pending;
  if (!result.ok) {
    const error = result.error;
    if ('code' in error && error.code === 'taskmd/file-error' && 'details' in error) {
      const details = error.details;
      if (details && typeof details === 'object' && 'code' in details && typeof details.code === 'string') {
        const hint = 'hint' in details && typeof details.hint === 'string' ? details.hint : '';
        throw new TaskError(details.code, hint ? `${error.message} ${hint}` : error.message, 'details' in details ? details.details : undefined);
      }
    }
    throw error;
  }
  return result.value;
}

export function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

// One caller can stop observing a shared read without canceling another tab's read.
export function observe<T>(pending: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return pending;
  return new Promise<T>((resolve, reject) => {
    const abort = () => reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
    const cleanup = () => signal.removeEventListener('abort', abort);
    pending.then(value => { cleanup(); resolve(value); }, error => { cleanup(); reject(error); });
    if (signal.aborted) { abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
  });
}

/**
 * Builds the DSH-backed {@link TaskPort} and {@link SessionCapability}.
 *
 * The Remote namespace must already be mounted, since `remote.taskmd` is read
 * through `ctx.get` (it cannot appear in the static inject list). Returns the
 * shared change bus so callers can invalidate it from their own streams.
 */
export function createDshAdapters(scope: DshAdapterScope, lifetime: AbortController) {
  // One store and one supervised Host stream serve the root, session tabs and resources.
  const store = createSnapshotStore(0);
  let stateRead: Promise<State> | undefined;
  const taskReads = new Map<string, Promise<TaskRecord>>();
  const invalidate = () => {
    if (lifetime.signal.aborted) return;
    stateRead = undefined;
    taskReads.clear();
    store.set(store.getSnapshot() + 1);
  };
  const remote = scope.get('remote.taskmd') as TaskmdRemote | undefined;
  if (!remote) throw new Error('taskmd: the Remote namespace did not mount');
  const statusSource = createSessionStatusSource(scope);
  const signalFor = (signal?: AbortSignal) => signal ? AbortSignal.any([signal, lifetime.signal]) : lifetime.signal;
  const port: TaskPort = {
    getState(signal) {
      lifetime.signal.throwIfAborted();
      if (!stateRead) {
        const pending = unwrap(remote.state());
        stateRead = pending;
        const settled = () => { if (stateRead === pending) stateRead = undefined; };
        void pending.then(settled, settled);
      }
      return observe(stateRead, signalFor(signal));
    },
    readTask(code, signal) {
      lifetime.signal.throwIfAborted();
      let pending = taskReads.get(code);
      if (!pending) {
        pending = unwrap(remote.read(code));
        taskReads.set(code, pending);
        const current = pending;
        const settled = () => { if (taskReads.get(code) === current) taskReads.delete(code); };
        void pending.then(settled, settled);
      }
      return observe(pending, signalFor(signal));
    },
    configure: (settings) => unwrap(remote.configure(settings)).finally(invalidate),
    createTask: (input) => unwrap(remote.create(input)).finally(invalidate),
    updateTask: (code, changes, version) => unwrap(remote.update(code, changes, version)).finally(invalidate),
    deleteTask: (code, version) => unwrap(remote.removeTask(code, version)).finally(invalidate),
    readAttachment: (code, href) => unwrap(remote.attachment(code, href)),
    subscribe: (listener) => store.subscribe(listener),
  };
  const sessions: SessionCapability = {
    mainSessionOnly: true,
    drafts: new MainSessionDrafts((code, id) => observe(unwrap(remote.promptTemplate(code, id)), lifetime.signal)),
    async list(code, signal) {
      signalFor(signal).throwIfAborted();
      const rows = await observe(unwrap(remote.bindings(code)), signalFor(signal));
      return rows.map(({ code: taskId, ...session }) => ({ taskId, ...session }));
    },
    statuses: () => statusSource,
    title(sessionId) {
      return (scope.get('sessions') as SessionCatalogService | undefined)?.list.getSnapshot().byId[sessionId]?.displayTitle;
    },
    async open(sessionId) {
      lifetime.signal.throwIfAborted();
      // Refuse the three unreachable cases before the layout navigates, so the
      // UI reports why instead of showing an empty conversation.
      assertSessionReachable(scope, sessionId);
      scope.uiWorkspace.openSession(sessionId);
    },
    subscribeTargets(listener) {
      const stops = [
        (scope.get('sessions') as SessionCatalogService | undefined)?.list.subscribe(listener),
        (scope.get('workspaces') as WorkspaceService | undefined)?.list.subscribe(listener),
      ];
      return () => { for (const stop of stops) stop?.(); };
    },
    async workspaces(signal) {
      signalFor(signal).throwIfAborted();
      const service = scope.get('workspaces') as WorkspaceService | undefined;
      if (!service) return [];
      const snapshot = service.list.getSnapshot();
      return snapshot.items.map(item => ({ workspaceId: item.workspaceId, path: item.path, title: item.title }));
    },
    async bind(code, sessionId) {
      lifetime.signal.throwIfAborted();
      await unwrap(remote.bind(code, sessionId)).finally(invalidate);
    },
    async unbind(code, sessionId) {
      lifetime.signal.throwIfAborted();
      await unwrap(remote.unbind(code, sessionId)).finally(invalidate);
      sessions.drafts?.forget(sessionId, code);
    },
  };
  /** Drops memoized reads on lifetime end. */
  const clear = () => { stateRead = undefined; taskReads.clear(); };
  return { port, sessions, store, invalidate, clear, remote, signalFor };
}

/** Consumes the Host change stream and invalidates the shared snapshot bus. */
export async function watchChanges(
  scope: DshAdapterScope,
  remote: TaskmdRemote,
  lifetime: AbortController,
  invalidate: () => void,
): Promise<void> {
  const stream = scope.remote.$stream({
    name: 'taskmd changes',
    open: (signal) => remote.watch(signal),
    ended: () => new Error('Taskmd change stream ended'),
  });
  const stopped = () => { void stream.dispose(); };
  lifetime.signal.addEventListener('abort', stopped, { once: true });
  try {
    for await (const frame of stream) {
      if (lifetime.signal.aborted) break;
      frame.accept();
      invalidate();
    }
  } catch (error) {
    if (!lifetime.signal.aborted) {
      invalidate();
      console.error('Taskmd change stream failed', error);
    }
  } finally {
    lifetime.signal.removeEventListener('abort', stopped);
    await stream.dispose();
  }
}
