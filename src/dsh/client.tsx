import { useCallback, useEffect, useState, useSyncExternalStore, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { TaskmdApp, TaskmdDetailPanel, TaskmdSidebar } from '../ui/taskmd-app.js';
import { TaskmdLeftSidebar } from '../ui/left-sidebar.js';
import { checkMainSession } from '../ui/main-session.js';
import { ComposerTaskPill, type ComposerTaskProps } from '../ui/composer-task-pill.js';
import { TaskmdErrorBoundary } from '../ui/error-boundary.js';
import type { TaskRecord } from '../types.js';
import { asError, createDshAdapters, watchChanges } from '../adapters/dsh.js';
import { TYPERT_REMOTE } from './remote.js';

type Dispose = () => void;
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };

interface TabProps {
  sessionId: string;
  useTabInfo(): {
    tab: {
      contentId: string;
      signal: AbortSignal;
      actions: { openResource(address: string, options?: { replaceTab?: boolean; revealIfOpened?: boolean }): void };
    };
  };
}

/** The per-session right-sidebar surface used to keep the left sidebar highlight in sync. */
interface SidebarRightMounted {
  mounted: {
    getSnapshot(): string | undefined;
    subscribe(listener: () => void): () => void;
  };
}

interface ContextMenuService {
  open(target: { kind: 'session'; value: { sessionId: string; displayTitle: string } }, point: { x: number; y: number }): void;
  registeredKinds?: { getSnapshot(): readonly string[] };
}

interface LayoutService {
  selectPanel(panelId: string | null): void;
}

/** One physical chord as `@deepseek-ai/dsh-client-shortcuts` stores it. */
interface ShortcutBinding {
  code: string;
  modifiers: string[];
}

/** What a command owner reports when the live target is resolved. */
type ShortcutResolution =
  | { status: 'handled'; run(): void }
  | { status: 'pass' }
  | { status: 'blocked'; reason: string };

interface ShortcutCommand {
  id: string;
  label(): string;
  aliases?: string[];
  /** Keyed by `${runtime}:${platform}`; an omitted profile stays unbound. */
  defaults: Record<string, ShortcutBinding>;
  regions: string[];
  modals: string[];
  resolve(context: { target: Element | null }): ShortcutResolution;
}

interface ClientContext {
  effect(setup: () => Dispose | (() => Promise<void>), label?: string): Dispose;
  /** Injection-free service read; `remote.taskmd` only exists after $mount. */
  get(name: string): unknown;
  /** Mounts a child fiber once the named services exist. */
  inject?(names: string[], setup: (ctx: ClientContext) => Dispose): { dispose(): void };
  slots: {
    inject(name: string, setup: () => Dispose): Dispose;
    register<P>(options: { name: string; key?: string; id?: string; order?: number; label?: string; priority?: number }, component: ComponentType<P>): Dispose;
  };
  remote: {
    $mount(contribution: typeof TYPERT_REMOTE): Promise<Dispose>;
    $stream<T>(options: {
      name: string;
      open(signal: AbortSignal): AsyncIterable<Result<T>>;
      ended(): Error;
    }): AsyncIterable<{ value: T; accept(): void }> & { dispose(): Promise<void> };
  };
  resources: {
    register(provider: { protocol: string; open(address: string, options: { signal: AbortSignal }): AsyncIterable<Result<TaskRecord>> }): Dispose;
  };
  sidebarRightTabs: {
    register(definition: {
      id: string;
      kind: string;
      title(address: string): string;
      patterns?: string[];
      canOpen?(address: string): boolean;
      guide?: { id: string; order: number; title(): string; description(): string; icon: ComponentType }[];
    }): Dispose;
  };
  uiWorkspace: { openSession(sessionId: string): void };
  /** Global main-panel selection; `null` selects the Conversation. */
  layout: { selectPanel(panelId: string | null): void };
  shortcuts: { register(command: ShortcutCommand): Dispose };
}

const PANEL = 'taskmd';
const SESSION_TAB = 'taskmd/session';
const DETAIL_TAB = 'taskmd/task';
const DETAIL_KIND = 'taskmdTask';
const addressOf = (code: string) => `dsh-resource://taskmd/${encodeURIComponent(code)}`;

function taskCodeOf(address: string): string | undefined {
  try {
    const url = new URL(address);
    if (url.protocol !== 'dsh-resource:' || url.hostname !== 'taskmd' || url.search || url.hash) return;
    const code = decodeURIComponent(url.pathname.slice(1));
    return code && !code.includes('/') ? code : undefined;
  } catch {
    return;
  }
}

function TasksIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <path d="m3 6 2 2 3-4M11 6h10M3 13h4M11 13h10M3 20h4M11 20h10" />
  </svg>;
}

// `remote.session` carries the model catalog and per-Session selection. The
// Workspace list is read injection-free from `workspaces` (owned by a package
// this plugin does not depend on directly), so a Client without it degrades to
// a plain `cwd` instead of parking the whole plugin.
export const inject = ['slots', 'remote', 'resources', 'sidebarRightTabs', 'uiWorkspace'];

export async function apply(ctx: ClientContext): Promise<void> {
  try {
    await setup(ctx);
  } catch (error) {
    // Boot reports only "<id>: failed" and discards the cause, so retain it for
    // post-mortem inspection from the page console.
    (globalThis as { __taskmdBootError?: unknown }).__taskmdBootError = error;
    throw error;
  }
}

async function setup(ctx: ClientContext): Promise<void> {
  const lifetime = new AbortController();
  ctx.effect(() => () => lifetime.abort(), 'taskmd: Client lifetime');
  const unmount = await ctx.remote.$mount(TYPERT_REMOTE);
  if (lifetime.signal.aborted) { unmount(); return; }
  ctx.effect(() => unmount, 'taskmd: Remote namespace');

  // One store and one supervised Host stream serve the root, session tabs and resources.
  const { port, sessions, store, invalidate, clear, remote, signalFor } = createDshAdapters(ctx, lifetime);

  // Plugin-lifetime hand-off: a click can unmount the sidebar's task panel
  // before the keyed main panel exists.
  type TaskOpen = { taskCode: string; nonce: number };
  let taskOpen: TaskOpen | undefined;
  let taskOpenNonce = 0;
  const taskOpenListeners = new Set<() => void>();
  const getTaskOpen = () => taskOpen;
  const subscribeTaskOpen = (listener: () => void) => {
    taskOpenListeners.add(listener);
    return () => { taskOpenListeners.delete(listener); };
  };
  const setTaskOpen = (next: TaskOpen | undefined) => {
    taskOpen = next;
    for (const listener of [...taskOpenListeners]) listener();
  };
  // One sequence makes the latest click win even when two opens resolve out of
  // order; a session click also retires a queued task-panel request.
  let activationToken = 0;

  // The session whose surface is on screen, fanned out to the left sidebar so
  // its row highlight follows the conversation instead of the last manual pick.
  const mountedListeners = new Set<() => void>();
  let mountedSessionId: string | undefined;
  const getMountedSessionId = () => mountedSessionId;
  const subscribeMountedSessionId = (listener: () => void) => {
    mountedListeners.add(listener);
    return () => { mountedListeners.delete(listener); };
  };
  const setMountedSessionId = (next: string | undefined) => {
    if (mountedSessionId === next) return;
    mountedSessionId = next;
    for (const notify of [...mountedListeners]) notify();
  };

  ctx.effect(() => {
    const running = watchChanges(ctx, remote, lifetime, invalidate);
    return async () => {
      lifetime.abort();
      await running;
      clear();
    };
  }, 'taskmd: shared change stream');

  ctx.effect(() => ctx.resources.register({
    protocol: 'taskmd',
    async *open(address, { signal }) {
      const code = taskCodeOf(address);
      if (!code) { yield { ok: false, error: new Error('Invalid taskmd resource address') }; return; }
      const stopped = signalFor(signal);
      let wake: (() => void) | undefined;
      const changed = () => wake?.();
      const unsubscribe = store.subscribe(changed);
      stopped.addEventListener('abort', changed, { once: true });
      try {
        while (!stopped.aborted) {
          const generation = store.getSnapshot();
          try {
            const value = await port.readTask(code, stopped);
            if (stopped.aborted) return;
            if (generation !== store.getSnapshot()) continue;
            yield { ok: true, value };
          } catch (error) {
            if (stopped.aborted) return;
            if (generation !== store.getSnapshot()) continue;
            yield { ok: false, error: asError(error) };
          }
          await new Promise<void>((resolve) => {
            wake = resolve;
            if (stopped.aborted || generation !== store.getSnapshot()) resolve();
          });
          wake = undefined;
        }
      } finally {
        unsubscribe();
        stopped.removeEventListener('abort', changed);
      }
    },
  }), 'taskmd: task resources');

  function Root() {
    const request = useSyncExternalStore(subscribeTaskOpen, getTaskOpen, getTaskOpen);
    const sessionId = useSyncExternalStore(subscribeMountedSessionId, getMountedSessionId, getMountedSessionId);
    return <TaskmdErrorBoundary label="主面板">
      <TaskmdApp port={port} sessions={sessions} initialTaskCode={request?.taskCode} selectionToken={request?.nonce}
        sessionId={sessionId} onShowMaterials={() => { ++activationToken; }} />
    </TaskmdErrorBoundary>;
  }
  function SessionTasks({ sessionId, useTabInfo }: TabProps) {
    const { tab } = useTabInfo();
    const open = useCallback((code: string) => {
      ++activationToken;
      tab.actions.openResource(addressOf(code));
    }, [tab.actions]);
    return <TaskmdErrorBoundary label="任务会话侧栏">
      <TaskmdSidebar port={port} sessions={sessions} sessionId={sessionId} onOpenTask={open} />
    </TaskmdErrorBoundary>;
  }
  function TaskDetail({ sessionId, useTabInfo }: TabProps) {
    const { tab } = useTabInfo();
    const code = taskCodeOf(tab.contentId);
    return code ? <TaskmdErrorBoundary label="任务详情">
      <TaskmdDetailPanel key={code} port={port} sessions={sessions} sessionId={sessionId} taskCode={code}
        onCodeChanged={code => { if (!tab.signal.aborted) tab.actions.openResource(addressOf(code), { replaceTab: true, revealIfOpened: false }); }} />
    </TaskmdErrorBoundary> : <p role="alert">Invalid task address.</p>;
  }
  function TaskTitle({ useTabInfo }: TabProps) {
    const { tab } = useTabInfo();
    const code = taskCodeOf(tab.contentId);
    const [title, setTitle] = useState('任务资料');
    useEffect(() => {
      const controller = new AbortController();
      const signal = AbortSignal.any([controller.signal, tab.signal]);
      let request = 0;
      const refresh = () => {
        const current = ++request;
        if (!code) return;
        void port.readTask(code, signal).then((record) => {
          if (!signal.aborted && current === request) setTitle([record.task.code, record.task.title].filter(Boolean).join(' · '));
        }, () => {
          if (!signal.aborted && current === request) setTitle('任务资料');
        });
      };
      const unsubscribe = port.subscribe(refresh);
      refresh();
      return () => { controller.abort(); unsubscribe(); };
    }, [code, tab.signal]);
    return <span>{title}</span>;
  }

  /** Feeds the mounted right-sidebar Session into the left sidebar highlight. */
  function MountedSessionBridge({ service }: { service: SidebarRightMounted }) {
    const mounted = useSyncExternalStore(
      useCallback((listener: () => void) => service.mounted.subscribe(listener), [service]),
      () => service.mounted.getSnapshot(),
      () => service.mounted.getSnapshot(),
    );
    useEffect(() => { setMountedSessionId(mounted); }, [mounted]);
    return null;
  }

  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: SESSION_TAB,
    kind: 'taskmdSession',
    title: () => 'This session tasks',
    guide: [{ id: 'tasks', order: 30, title: () => 'This session tasks', description: () => 'Tasks linked to this session', icon: TasksIcon }],
  }), 'taskmd: session tab type');
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: DETAIL_TAB,
    kind: DETAIL_KIND,
    title: () => '任务资料',
    patterns: ['dsh-resource://taskmd/*'],
    canOpen: (address) => taskCodeOf(address) !== undefined,
  }), 'taskmd: detail tab type');

  // Replace only the Workspace/Session browser, never the DSH sidebar shell.
  // The footer toggle lives outside this single Slot, so switching back always works.
  // The native WorkspaceBrowser remains registered behind our priority -1 occupant.
  // A click in another profile may arrive before our change stream. Validate
  // the exact hand-off, then open only if this is still the latest navigation.
  const open = sessions.open;
  sessions.openMain = async binding => {
    const token = ++activationToken;
    try {
      await checkMainSession(sessions, binding);
      if (token !== activationToken || lifetime.signal.aborted) return;
      setTaskOpen(undefined);
      await open(binding.sessionId);
    } catch (error) {
      if (token === activationToken && !lifetime.signal.aborted) {
        invalidate();
        throw error;
      }
    }
  };
  sessions.open = sessionId => {
    ++activationToken;
    setTaskOpen(undefined);
    return open(sessionId);
  };

  /** Opens the taskmd main panel with a one-shot request to select and unfold a Task. */
  function openTaskPanel(taskCode: string): void {
    activationToken += 1;
    setTaskOpen({ taskCode, nonce: ++taskOpenNonce });
    (ctx.get('layout') as LayoutService | undefined)?.selectPanel(PANEL);
  }

  type SidebarMode = 'sessions' | 'tasks';
  const modeKey = 'taskmd.sidebar.mode.v1';
  let sidebarMode: SidebarMode = 'sessions';
  try { if (localStorage.getItem(modeKey) === 'tasks') sidebarMode = 'tasks'; } catch { /* storage is optional */ }
  const listeners = new Set<() => void>();
  let sidebarSlotMounted = false;
  let disposeTaskSidebar: Dispose | undefined;
  function openSessionMenu(sessionId: string, displayTitle: string, point: { x: number; y: number }): boolean {
    const menus = ctx.get('contextMenus') as ContextMenuService | undefined;
    if (!menus || (menus.registeredKinds && !menus.registeredKinds.getSnapshot().includes('session'))) return false;
    menus.open({ kind: 'session', value: { sessionId, displayTitle } }, point);
    return true;
  }
  function TaskBrowser({ wide, expandSidebar }: { wide: boolean; expandSidebar(): void }) {
    const activeSessionId = useSyncExternalStore(subscribeMountedSessionId, getMountedSessionId, getMountedSessionId);
    return <TaskmdErrorBoundary label="任务大纲侧栏">
      <TaskmdLeftSidebar port={port} sessions={sessions} wide={wide} activeSessionId={activeSessionId}
        expandSidebar={expandSidebar} showSessions={() => setSidebarMode('sessions')}
        onOpenTask={openTaskPanel} onSessionMenu={openSessionMenu} />
    </TaskmdErrorBoundary>;
  }
  const installTaskSidebar = () => {
    if (sidebarSlotMounted && sidebarMode === 'tasks' && !disposeTaskSidebar) {
      disposeTaskSidebar = ctx.slots.register({ name: 'sidebar.workspaces', priority: -1 }, TaskBrowser);
    }
  };
  const setSidebarMode = (next: SidebarMode) => {
    if (sidebarMode === next) return;
    sidebarMode = next;
    try { localStorage.setItem(modeKey, next); } catch { /* storage is optional */ }
    if (next === 'tasks') installTaskSidebar();
    else { disposeTaskSidebar?.(); disposeTaskSidebar = undefined; }
    for (const notify of [...listeners]) notify();
  };
  const switchStyle = (compact: boolean, active: boolean) => ({
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    padding: compact ? 0 : '8px 10px', width: compact ? 26 : 40, height: compact ? 26 : 36,
    minHeight: compact ? 26 : 36, flex: 'none',
    border: 'none', borderRadius: 7,
    background: active ? 'color-mix(in srgb,currentColor 9%,transparent)' : 'transparent',
    color: 'inherit', cursor: 'pointer', font: 'inherit',
  });
  function SidebarSwitch({ wide }: { wide: boolean }) {
    const [mode, setMode] = useState<SidebarMode>(() => sidebarMode);
    const [header, setHeader] = useState<HTMLElement>();
    useEffect(() => {
      const notify = () => setMode(sidebarMode);
      listeners.add(notify);
      return () => { listeners.delete(notify); };
    }, []);
    // The native workspace browser owns the row just above the session list.
    // Its `data-sidebar-workspace-header` marker lets the task outline switch
    // sit left of the workspace search instead of in the footer.
    useEffect(() => {
      if (!wide) { setHeader(undefined); return; }
      let current: HTMLElement | null = null;
      const find = () => document.querySelector<HTMLElement>('[data-sidebar-workspace-header]');
      const sync = () => {
        const next = find();
        if (next === current) return;
        current = next;
        setHeader(next ?? undefined);
      };
      sync();
      const observer = new MutationObserver(sync);
      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }, [wide]);
    const tasks = mode === 'tasks';
    const label = tasks ? '切换到 DSH 会话列表' : '切换到 taskmd 任务大纲';
    const button = <button type="button" data-taskmd-sidebar-switch onClick={() => setSidebarMode(tasks ? 'sessions' : 'tasks')}
      title={label} aria-label={label} aria-pressed={tasks} style={switchStyle(!!header, tasks)}>
      <TasksIcon size={header ? 16 : 18} />
    </button>;
    if (header) return <>
      <style>{`
        [data-sidebar-workspace-header]>:first-child{order:-2}
        [data-sidebar-workspace-header]>[data-taskmd-sidebar-switch]{order:-1;margin-left:auto}
        [data-sidebar-workspace-header] [class*="searchSlot"]{margin-left:0!important}
        [data-sidebar-workspace-header]:has([class*="searchExpanded"])>[data-taskmd-sidebar-switch]{display:none}
      `}</style>
      {createPortal(button, header)}
    </>;
    if (wide) return null;
    return button;
  }
  ctx.effect(() => ctx.slots.inject('sidebar.workspaces', () => {
    sidebarSlotMounted = true;
    installTaskSidebar();
    return () => { sidebarSlotMounted = false; disposeTaskSidebar?.(); disposeTaskSidebar = undefined; };
  }), 'taskmd: switchable native/task sidebar');
  ctx.effect(() => ctx.slots.inject('sidebar.footer.action', () =>
    ctx.slots.register({ name: 'sidebar.footer.action', id: 'taskmd.sidebar-switch', order: 60 }, SidebarSwitch)
  ), 'taskmd: persistent sidebar switch');

  // Optional: the right Sidebar reports which Session is mounted so the left
  // sidebar highlight can follow the conversation. The nested inject keeps that
  // dependency out of the static list so the plugin still boots without it.
  ctx.inject?.(['sidebarRight'], (scope) => scope.effect(() => {
    const service = scope.get('sidebarRight') as SidebarRightMounted | undefined;
    if (!service) return () => {};
    return scope.slots.inject('shell.overlay', () => scope.slots.register(
      { name: 'shell.overlay', id: 'taskmd.mounted-session' },
      () => <MountedSessionBridge service={service} />,
    ));
  }, 'taskmd: mounted session highlight'));

  // The composer stays mounted for the whole conversation, so the task picker
  // lives in its tool row (right of the permission control) rather than on the
  // New Session hero: binding, rebinding and unbinding remain reachable after
  // the first message. The slot contract requires fixed overlays to portal to
  // the document body, which the picker's popover does.
  function ComposerTask(props: Omit<ComposerTaskProps, 'port' | 'sessions'>) {
    return <ComposerTaskPill {...props} port={port} sessions={sessions} />;
  }
  ctx.effect(() => ctx.slots.inject('conversation.input.left', () =>
    ctx.slots.register({ name: 'conversation.input.left', id: 'taskmd.composer-task', order: 60 }, ComposerTask)
  ), 'taskmd: composer task picker');

  ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL }, Root)), 'taskmd: main panel');
  ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL, order: 20, label: 'Tasks' }, TasksIcon)), 'taskmd: sidebar entry');
  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({ name: 'sidebar.right.pane.tab', key: SESSION_TAB }, SessionTasks)), 'taskmd: session tab body');
  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: SESSION_TAB }, () => <span>This session tasks</span>)), 'taskmd: session tab title');
  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({ name: 'sidebar.right.pane.tab', key: DETAIL_TAB }, TaskDetail)), 'taskmd: detail tab body');
  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: DETAIL_TAB }, TaskTitle)), 'taskmd: detail tab title');

  // A nested inject keeps the command optional: a Client that mounts no
  // shortcuts service (or no layout) loses only the chord, never the panel. The
  // child fiber is owned by this one, so it unloads with the plugin.
  // `inject` is optional on the type because the panel must still mount when a
  // host composes a root without the shortcuts/layout layers.
  ctx.inject?.(['shortcuts', 'layout'], (inner) => inner.effect(
    () => inner.shortcuts.register({
      id: 'taskmd.open',
      label: () => '打开任务面板',
      aliases: ['taskmd', 'tasks', 'tasks panel'],
      // Users bind this command in DSH shortcut settings.
      defaults: {},
      // The panel is global, so the chord works from the editor and terminal
      // too; both keep their own bindings for every other command.
      regions: ['page', 'editable', 'terminal'],
      modals: [],
      resolve: () => ({
        status: 'handled',
        run: () => inner.layout.selectPanel(PANEL),
      }),
    }),
    'taskmd: open shortcut',
  ));
}
