import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { TaskError, type State, type Task, type TaskChanges, type TaskRecord, type TaskSessionBinding } from '../src/types.js';
import type { SessionCapability, TaskPort } from '../src/ui/port.js';
import { TaskmdApp, TaskmdDetailPanel, TaskmdSidebar } from '../src/ui/taskmd-app.js';
import { ComposerTaskPill } from '../src/ui/composer-task-pill.js';
import { MainSessionDrafts } from '../src/ui/main-session-draft.js';
import { TaskmdLeftSidebar } from '../src/ui/left-sidebar.js';
import { outlineRows, movedOrder } from '../src/ui/outline-model.js';
import { MarkdownPreview } from '../src/ui/markdown-preview.js';
import { HomeConfiguration } from '../src/ui/settings.js';
import { TaskProperties } from '../src/ui/task-properties.js';
import { clearLocal } from '../src/ui/task-editing.js';

let serial = 0;
function record(code: string, changes: Partial<Task> = {}, path = `/home/test-${++serial}/tasks/${code}`): TaskRecord {
  return { task: { code, title: `Task ${code}`, parent: null, order: 0, archived: false, body: '# Saved body', ...changes }, version: 'v1', path };
}
function fixture(records = [record('a')]) {
  let state: State = { settings: { homeDirectory: '/home', homeWorkspaceId: 'home', tasksDirectory: 'tasks' }, tasks: records, diagnostics: [] };
  const listeners = new Set<() => void>();
  const updates: { code: string; changes: TaskChanges; version: string }[] = [];
  const emit = () => { for (const fn of listeners) fn(); };
  const port: TaskPort = {
    getState: async () => state,
    configure: async settings => { state = { ...state, settings }; emit(); return state; },
    readTask: async code => { const value = state.tasks.find(item => item.task.code === code); if (!value) throw new TaskError('not_found', 'missing'); return value; },
    createTask: async input => { const value = record(`new-${serial}`, { title: input.title, parent: input.parent ?? null, body: input.body ?? '' }); state = { ...state, tasks: [...state.tasks, value] }; emit(); return value; },
    updateTask: async (code, changes, version) => {
      updates.push({ code, changes, version });
      const previous = await port.readTask(code);
      if (previous.version !== version) throw new TaskError('version_conflict', '文件已变化');
      const next = { ...previous, version: `v${Number(previous.version.slice(1)) + 1}`, task: { ...previous.task, ...changes } };
      if (changes.archived) { await port.deleteTask(code, version); return next; }
      state = { ...state, tasks: state.tasks.map(item => item.task.code === code ? next : item) }; emit(); return next;
    },
    deleteTask: async (code, _version) => {
      const doomed = new Set([code]);
      for (let growing = true; growing;) {
        growing = false;
        for (const item of state.tasks) if (item.task.parent && doomed.has(item.task.parent) && !doomed.has(item.task.code)) { doomed.add(item.task.code); growing = true; }
      }
      const removed = [...doomed];
      state = { ...state, tasks: state.tasks.filter(item => !doomed.has(item.task.code)) }; emit(); return removed;
    },
    readAttachment: async () => ({ path: '/home/image.png', mime: 'image/png', dataUrl: 'data:image/png;base64,YQ==' }),
    subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
  return { port, updates, state: () => state, external(code: string, changes: TaskChanges) {
    state = { ...state, tasks: state.tasks.map(item => item.task.code === code ? { ...item, version: `v${Number(item.version.slice(1)) + 1}`, task: { ...item.task, ...changes } } : item) }; emit();
  } };
}
function sessions(overrides: Partial<SessionCapability> = {}): SessionCapability {
  return { mainSessionOnly: true, list: async () => [], open: async () => {}, bind: async () => {}, unbind: async () => {}, workspaces: async () => [{ workspaceId: 'home', path: '/home', title: 'Home repo' }, { workspaceId: 'other', path: '/other', title: 'Other repo' }], ...overrides };
}
function owner(code: string, sessionId: string, overrides: Partial<TaskSessionBinding> = {}): TaskSessionBinding {
  return { taskId: code, sessionId, runtime: 'dsh', profile: 'lab', local: true, ...overrides };
}
beforeEach(() => clearLocal());
async function mount(t: { after(fn: () => void): void }, element: React.ReactElement) {
  let view!: ReactTestRenderer;
  await act(async () => { view = create(element); });
  t.after(() => { act(() => view.unmount()); });
  return view;
}
const text = (node: ReactTestInstance | string): string => typeof node === 'string' ? node : node.children.map(text).join('');
async function click(view: ReactTestRenderer, label: string) {
  const button = view.root.findAllByType('button').find(node => text(node) === label);
  assert.ok(button, `missing button: ${label}`);
  await act(async () => { await button.props.onClick(); });
}
async function body(view: ReactTestRenderer, value: string) {
  const field = view.root.findByProps({ 'aria-label': 'Markdown 正文' });
  await act(async () => { field.props.onChange({ target: { value } }); });
}

test('outline hides archived subtrees and preserves ancestors in search', () => {
  const records = [record('p'), record('c', { parent: 'p' }), record('hidden', { archived: true }), record('hc', { parent: 'hidden' })];
  assert.deepEqual(outlineRows(records).map(row => row.task.code), ['p', 'c']);
  assert.deepEqual(outlineRows(records, new Set(), false, 'Task c').map(row => row.task.code), ['p', 'c']);
  assert.equal(outlineRows(records, new Set(), true).length, 4);
  assert.deepEqual(outlineRows(records, new Set(['p'])).map(row => row.task.code), ['p']);
});
test('archived task rows are visually marked as archived', async t => {
  const f = fixture([record('live'), record('old', { archived: true })]);
  const view = await mount(t, createElement(TaskmdLeftSidebar, { port: f.port, sessions: sessions(), wide: true, expandSidebar() {}, showSessions() {}, onOpenTask() {} }));
  const rowClass = (node: ReactTestInstance) => typeof node.props.className === 'string' ? node.props.className : '';
  assert.equal(view.root.findAllByType('div').filter(node => rowClass(node).includes('is-archived')).length, 0);
  const toggle = view.root.findAllByType('input').find(node => node.props.type === 'checkbox')!;
  await act(async () => toggle.props.onChange({ target: { checked: true } }));
  const archived = view.root.findAllByType('div').filter(node => rowClass(node).includes('taskmd-nav-row') && rowClass(node).includes('is-archived'));
  assert.equal(archived.length, 1);
  assert.match(text(archived[0]!), /Task old/);
  await act(async () => f.external('old', { archived: false }));
  assert.equal(view.root.findAllByProps({ type: 'checkbox' }).length, 0);
});
test('sibling order moves use a single numeric update', () => {
  const tasks = [record('a', { order: 0 }).task, record('b', { order: 10 }).task, record('c', { order: 20 }).task];
  assert.equal(movedOrder(tasks, 'a', 1), 15);
  assert.equal(movedOrder(tasks, 'c', -1), 5);
  assert.equal(movedOrder(tasks, 'a', -1), undefined);
});
test('an archived main session remains visible with an explicit replacement affordance', async t => {
  const f = fixture([record('a')]);
  const capability = sessions({
    list: async () => [owner('a', 'archived-session')],
    statuses: () => ({
      get: () => new Map([['archived-session', { sessionId: 'archived-session', running: false, archived: true }]]),
      subscribe: () => () => {},
    }),
  });
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, sessions: capability, taskCode: 'a' }));
  assert.match(text(view.root), /archived-session/);
  assert.match(text(view.root), /已归档/);
  assert.match(text(view.root), /重新指定主会话/);
  assert.equal(view.root.findAllByProps({ className: 'taskmd-main-link' }).length, 0);
});
test('detail distinguishes an unavailable catalog and a known deleted owner', async t => {
  const f = fixture([record('a')]);
  let ready = false;
  let refresh!: () => void;
  const capability = sessions({
    list: async () => [owner('a', 'deleted-session')],
    statuses: () => ({
      get: bindings => ready && bindings?.some(binding => binding.sessionId === 'deleted-session')
        ? new Map([['deleted-session', { sessionId: 'deleted-session', running: false, missing: true }]]) : new Map(),
      subscribe: fn => { refresh = fn; return () => {}; },
    }),
  });
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, sessions: capability, taskCode: 'a' }));
  assert.match(text(view.root), /不可达/);
  ready = true;
  await act(async () => refresh());
  assert.match(text(view.root), /已失效/);
  assert.match(text(view.root), /deleted-session/);
  assert.equal(view.root.findAllByProps({ className: 'taskmd-main-link' }).length, 0);
});
test('left sidebar rechecks the stored code for local navigation and opens materials by code', async t => {
  const f = fixture([record('a'), record('b'), record('c'), record('d')]);
  const openedTasks: string[] = []; const openedSessions: string[] = [];
  const local = owner('a', 's1');
  const owners = [local, owner('c', 's1', { local: false, profile: 'prod' }), owner('unrelated', 'a'), owner('T1', 'b')];
  const checked: string[] = [];
  const capability = sessions({
    list: async code => { if (code) checked.push(code); return code ? owners.filter(item => item.taskId === code) : owners; },
    statuses: () => ({ get: () => new Map(['s1', 'a', 'b'].map(sessionId => [sessionId, { sessionId, running: true }])), subscribe: () => () => {} }),
    open: async id => { openedSessions.push(id); },
  });
  const view = await mount(t, createElement(TaskmdLeftSidebar, { port: f.port, sessions: capability, wide: true, expandSidebar() {}, showSessions() {}, onOpenTask: id => openedTasks.push(id) }));
  const row = (id: string) => view.root.findAllByProps({ className: 'taskmd-nav-hit' }).find(node => node.props['aria-label'].includes(`Task ${id}`))!;
  await act(async () => row('a').props.onClick());
  assert.deepEqual(openedSessions, ['s1']);
  assert.deepEqual(openedTasks, []);
  assert.deepEqual(checked, ['a']);
  assert.doesNotMatch(row('b').props['aria-label'], /T1|DSH/);
  assert.match(row('c').props['aria-label'], /DSH · prod，其他端/);
  const codeButton = view.root.findByProps({ 'aria-label': 'a 查看和编辑 Task a 的正文' });
  assert.equal(text(codeButton), 'a');
  assert.match(row('a').props.title, /DSH · lab · 运行中/);
  await act(async () => codeButton.props.onClick());
  for (const id of ['b', 'c', 'd']) await act(async () => row(id).props.onClick());
  owners[0] = { ...local, sessionId: 'replacement' };
  await act(async () => row('a').props.onClick());
  assert.deepEqual(openedTasks, ['a', 'b', 'c', 'd', 'a']);
  assert.deepEqual(openedSessions, ['s1']);
  assert.match(text(view.root), /主会话关联已变化/);
});
test('AGY takeover replaces the local task light even while the original conversation stays active', async t => {
  const f = fixture([record('T8')]);
  let binding = owner('T8', 's');
  const capability = sessions({
    list: async () => [binding],
    statuses: () => ({ get: () => new Map([['s', { sessionId: 's', running: true }]]), subscribe: () => () => {} }),
  });
  const view = await mount(t, createElement(TaskmdLeftSidebar, { port: f.port, sessions: capability, wide: true,
    activeSessionId: 's', expandSidebar() {}, showSessions() {}, onOpenTask() {} }));
  const nav = view.root.findByProps({ 'aria-label': '任务导航' });
  const row = () => nav.findByProps({ className: 'taskmd-nav-hit' });
  assert.equal(row().props['aria-current'], 'true');
  assert.equal(nav.findAllByProps({ className: 'taskmd-session-dot is-running' }).length, 1);
  binding = owner('T8', 's', { runtime: 'agy', profile: undefined, local: false });
  await act(async () => f.external('T8', {}));
  assert.equal(row().props['aria-current'], undefined);
  assert.equal(text(nav.findByProps({ className: 'taskmd-remote-host' })), 'AGY');
  assert.equal(nav.findAll(node => node.props.className?.startsWith('taskmd-session-dot')).length, 0);
  assert.equal(view.root.findByProps({ 'aria-label': '最近会话' }).findAllByProps({ className: 'taskmd-session-dot is-running' }).length, 1);
  binding = owner('T8', 's');
  await act(async () => f.external('T8', {}));
  assert.equal(nav.findAllByProps({ className: 'taskmd-remote-host' }).length, 0);
  assert.equal(nav.findAllByProps({ className: 'taskmd-session-dot is-running' }).length, 1);
});
test('outline navigation does not inherit a child owner or local status from a different profile', async t => {
  const f = fixture([record('parent'), record('child', { parent: 'parent' }), record('other')]);
  const opened: string[] = [];
  let cancelled = 0;
  const capability = sessions({
    list: async () => [owner('child', 'fork'), owner('other', 'fork', { local: false, profile: 'prod' })],
    statuses: () => ({ get: () => new Map([['fork', { sessionId: 'fork', running: true, child: true }]]), subscribe: () => () => {} }),
    open: async id => { opened.push(id); },
  });
  const view = await mount(t, createElement(TaskmdApp, { port: f.port, sessions: capability, onShowMaterials: () => { ++cancelled; } }));
  const row = (id: string) => view.root.findAllByProps({ className: 'taskmd-outline-label' }).find(node => text(node).includes(`Task ${id}`))!;
  assert.doesNotMatch(text(row('parent')), /运行中/);
  assert.match(text(row('child')), /DSH · lab运行中/);
  assert.equal(text(row('other').findByProps({ className: 'taskmd-remote-host' })), 'DSH · prod');
  await act(async () => row('parent').props.onClick());
  await act(async () => row('other').props.onClick());
  assert.deepEqual(opened, []);
  await act(async () => row('child').props.onClick());
  assert.deepEqual(opened, ['fork']);
  assert.equal(row('child').props['data-single-line'], true);
  assert.equal(row('parent').props['data-single-line'], true);
  await act(async () => view.root.findByProps({ 'aria-label': 'child 查看和编辑 Task child 的正文' }).props.onClick());
  assert.equal(cancelled, 3);
  assert.equal(text(view.root.findByProps({ className: 'taskmd-detail-title' })), 'Task child');
  assert.deepEqual(opened, ['fork']);
});
test('left sidebar shows the five most recently updated Sessions, including unbound ones', async t => {
  const f = fixture([record('a')]);
  const statuses = new Map([
    ['s1', { sessionId: 's1', running: true, updatedAt: 10 }],
    ['s2', { sessionId: 's2', running: false, pending: 'approval' as const, updatedAt: 20 }],
    ['s3', { sessionId: 's3', running: false, fresh: true, title: '不在任务里的会话', updatedAt: 30 }],
  ]);
  const opened: string[] = [];
  const capability = sessions({
    list: async () => [owner('a', 's2')],
    statuses: () => ({ get: () => statuses, subscribe: () => () => {} }),
    open: async id => { opened.push(id); },
  });
  const view = await mount(t, createElement(TaskmdLeftSidebar, { port: f.port, sessions: capability, wide: true, expandSidebar() {}, showSessions() {}, onOpenTask() {} }));
  // The cross-task block lists all three Sessions, including the one no Task binds.
  assert.match(text(view.root), /最近会话/);
  assert.match(text(view.root), /不在任务里的会话/);
  assert.ok(view.root.findAllByProps({ className: 'taskmd-session-dot is-attention' }).length > 0);
  assert.ok(view.root.findAllByProps({ className: 'taskmd-session-dot is-running' }).length > 0);
  assert.ok(view.root.findAllByProps({ className: 'taskmd-session-dot is-fresh' }).length > 0);
  const unbound = view.root.findAllByType('button').find(node => text(node).includes('不在任务里的会话'))!;
  await act(async () => { await unbound.props.onClick(); });
  assert.deepEqual(opened, ['s3']);
  assert.equal(text(view.root.findByProps({ className: 'taskmd-main-badge' })), 'DSH · lab等你处理');
});
test('recent Sessions exclude child Sessions', async t => {
  const f = fixture([record('a')]);
  const statuses = new Map([
    ['root', { sessionId: 'root', running: false, title: '顶层会话', updatedAt: 10 }],
    ['child', { sessionId: 'child', running: false, title: '子会话', child: true, updatedAt: 20 }],
  ]);
  const capability = sessions({ statuses: () => ({ get: () => statuses, subscribe: () => () => {} }) });
  const view = await mount(t, createElement(TaskmdLeftSidebar, { port: f.port, sessions: capability, wide: true, expandSidebar() {}, showSessions() {}, onOpenTask() {} }));
  const copy = text(view.root);
  assert.match(copy, /顶层会话/);
  assert.doesNotMatch(copy, /子会话/);
});
test('recent Sessions are capped at five rows sorted by latest update', async t => {
  const f = fixture([record('a')]);
  const statuses = new Map([
    ['s1', { sessionId: 's1', running: false, title: '最旧会话', updatedAt: 100 }],
    ['s2', { sessionId: 's2', running: false, title: '第五近会话', updatedAt: 200 }],
    ['s3', { sessionId: 's3', running: false, title: '第四近会话', updatedAt: 300 }],
    ['s4', { sessionId: 's4', running: false, title: '第三近会话', updatedAt: 400 }],
    ['s5', { sessionId: 's5', running: false, title: '次近会话', updatedAt: 500 }],
    ['s6', { sessionId: 's6', running: false, title: '最近会话', updatedAt: 600 }],
  ]);
  const capability = sessions({ statuses: () => ({ get: () => statuses, subscribe: () => () => {} }) });
  const view = await mount(t, createElement(TaskmdLeftSidebar, { port: f.port, sessions: capability, wide: true, expandSidebar() {}, showSessions() {}, onOpenTask() {} }));
  const copy = text(view.root);
  assert.match(copy, /最近会话/); assert.match(copy, /最近会话/); assert.match(copy, /次近会话/); assert.match(copy, /第三近会话/); assert.match(copy, /第四近会话/); assert.match(copy, /第五近会话/);
  assert.doesNotMatch(copy, /最旧会话/);
});
test('entering a Session highlights its bound task row; an unbound Session selects nothing', async t => {
  const f = fixture([record('a'), record('b')]);
  const capability = sessions({ list: async () => [owner('b', 's-live')] });
  const props = { port: f.port, sessions: capability, wide: true, expandSidebar() {}, showSessions() {}, onOpenTask() {} };
  const view = await mount(t, createElement(TaskmdLeftSidebar, props));
  // A manual pick highlights its own row while no Session is active.
  const rowA = view.root.findAllByProps({ className: 'taskmd-nav-hit' }).find(node => node.props['aria-label'].includes('Task a'))!;
  await act(async () => { rowA.props.onClick(); });
  assert.equal(view.root.findAllByProps({ className: 'taskmd-nav-hit' }).find(node => node.props['aria-label'].includes('Task a'))!.props['aria-current'], 'true');
  // Entering a bound Session moves the highlight to its Task.
  await act(async () => view.update(createElement(TaskmdLeftSidebar, { ...props, activeSessionId: 's-live' })));
  assert.equal(view.root.findAllByProps({ className: 'taskmd-nav-hit' }).find(node => node.props['aria-label'].includes('Task b'))!.props['aria-current'], 'true');
  assert.equal(view.root.findAllByProps({ className: 'taskmd-nav-hit' }).find(node => node.props['aria-label'].includes('Task a'))!.props['aria-current'], undefined);
  // An active Session with no bound Task clears the highlight instead of keeping the stale pick.
  await act(async () => view.update(createElement(TaskmdLeftSidebar, { ...props, activeSessionId: 's-unbound' })));
  assert.ok(view.root.findAllByProps({ 'aria-current': 'true' }).length === 0);
});
test('body draft survives navigation and external conflict', async t => {
  const f = fixture([record('a'), record('b')]);
  const props = { port: f.port, sessions: sessions(), taskCode: 'a' };
  const view = await mount(t, createElement(TaskmdDetailPanel, props));
  await click(view, '编辑正文'); await body(view, 'my draft');
  await act(async () => view.update(createElement(TaskmdDetailPanel, { ...props, taskCode: 'b' })));
  await act(async () => view.update(createElement(TaskmdDetailPanel, props)));
  assert.equal(view.root.findByProps({ 'aria-label': 'Markdown 正文' }).props.value, 'my draft');
  await act(async () => f.external('a', { body: 'external body' }));
  assert.match(text(view.root), /文件正文已变化/);
  assert.equal(view.root.findByProps({ 'aria-label': 'Markdown 正文' }).props.value, 'my draft');
  await click(view, '已核对，以最新版本为基础保留草稿'); await click(view, '保存正文');
  assert.equal(f.state().tasks[0]!.task.body, 'my draft');
});
test('identical codes in different Homes have separate drafts and editor state', async t => {
  const f = fixture();
  const home = f.state().settings;
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, taskCode: 'A' }));
  await click(view, '编辑正文'); await body(view, 'Home A');
  await act(async () => { await f.port.configure({ ...home, homeDirectory: '/other' }); });
  assert.doesNotMatch(text(view.root), /草稿未保存/);
  await click(view, '编辑正文'); await body(view, 'Home B');
  await act(async () => { await f.port.configure(home); });
  assert.equal(view.root.findByProps({ 'aria-label': 'Markdown 正文' }).props.value, 'Home A');
  assert.deepEqual(f.updates, []);
});
test('main panel follows the saved code and preserves a body draft through a rename', async t => {
  const f = fixture();
  const view = await mount(t, createElement(TaskmdApp, { port: f.port, initialTaskCode: 'A' }));
  await click(view, '编辑正文'); await body(view, 'before rename');
  const settings = view.root.findByType(TaskProperties);
  await act(async () => settings.findAllByType('input')[1]!.props.onChange({ target: { value: 'Next' } }));
  await act(async () => settings.findByType('form').props.onSubmit({ preventDefault() {} }));
  assert.equal(view.root.findByProps({ 'aria-label': 'Markdown 正文' }).props.value, 'before rename');
  await click(view, '保存正文');
  assert.equal(f.updates[1]?.code, 'Next');
});
test('new edits made during save survive completion as a new draft', async t => {
  const f = fixture(); const update = f.port.updateTask; let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  f.port.updateTask = async (...args) => { await gate; return update(...args); };
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, taskCode: 'a' }));
  await click(view, '编辑正文'); await body(view, 'first snapshot');
  const save = view.root.findAllByType('button').find(node => text(node) === '保存正文')!;
  await act(async () => { save.props.onClick(); });
  await body(view, 'later draft');
  await body(view, '# Saved body');
  await act(async () => { release(); });
  assert.equal(f.state().tasks[0]!.task.body, 'first snapshot');
  assert.equal(view.root.findByProps({ 'aria-label': 'Markdown 正文' }).props.value, '# Saved body');
});
test('save completion after navigation preserves a newer draft reverted to original text', async t => {
  const f = fixture([record('a'), record('b')]); const update = f.port.updateTask; let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  f.port.updateTask = async (...args) => { await gate; return update(...args); };
  const props = { port: f.port, taskCode: 'a' };
  const view = await mount(t, createElement(TaskmdDetailPanel, props));
  await click(view, '编辑正文'); await body(view, 'submitted snapshot');
  await click(view, '保存正文');
  await act(async () => view.update(createElement(TaskmdDetailPanel, { ...props, taskCode: 'b' })));
  await act(async () => view.update(createElement(TaskmdDetailPanel, props)));
  await body(view, 'newer draft after navigation');
  await act(async () => { release(); });
  assert.equal(view.root.findByProps({ 'aria-label': 'Markdown 正文' }).props.value, 'newer draft after navigation');
  assert.doesNotMatch(text(view.root), /文件正文已变化/);
  await body(view, '# Saved body');
  await click(view, '保存正文');
  assert.equal(f.state().tasks[0]!.task.body, '# Saved body');
});

test('Sidebar restores a legacy task and confirms cascade delete', async t => {
  const f = fixture([record('a'), record('child', { parent: 'a' })]);
  const capability = sessions({ list: async () => [owner('a', 'current')] });
  const view = await mount(t, createElement(TaskmdSidebar, { port: f.port, sessions: capability, sessionId: 'current', onOpenTask() {} }));
  assert.match(text(view.root), /Task a/);
  await act(async () => f.external('a', { archived: true }));
  await click(view, '恢复任务');
  assert.equal(f.state().tasks.find(item => item.task.code === 'a')!.task.archived, false);
  await click(view, '删除（含 1 个子任务）');
  assert.equal(f.state().tasks.length, 2);
  await click(view, '确认删除');
  assert.equal(f.state().tasks.length, 0);
});
test('relative Markdown image uses attachment port and executable links stay inert', async t => {
  const f = fixture(); const reads: string[] = []; const read = f.port.readAttachment;
  f.port.readAttachment = async (id, href) => { reads.push(`${id}:${href}`); return read(id, href); };
  const view = await mount(t, createElement(MarkdownPreview, { text: '![diagram](../assets/a.png) [unsafe](javascript:alert) [web](https://example.com)', port: f.port, taskCode: 'a' }));
  assert.deepEqual(reads, ['a:../assets/a.png']); assert.equal(view.root.findByType('img').props.alt, 'diagram');
  assert.deepEqual(view.root.findAllByType('a').map(node => node.props.href), ['https://example.com']);
});
test('App has no graph or repository task fields and creates task through port', async t => {
  const f = fixture(); const view = await mount(t, createElement(TaskmdApp, { port: f.port, sessions: sessions() }));
  assert.doesNotMatch(text(view.root), /Task Graph|blocked_by|Asset/);
  const input = view.root.findByProps({ 'aria-label': '任务标题' });
  await act(async () => input.props.onChange({ target: { value: 'Created from UI' } }));
  const form = view.root.findAllByType('form')[0]!;
  await act(async () => form.props.onSubmit({ preventDefault() {} }));
  assert.ok(f.state().tasks.some(item => item.task.title === 'Created from UI'));
});

test('Home configuration selects a DSH workspace and configurable relative task directory', async t => {
  const f = fixture();
  const view = await mount(t, createElement(HomeConfiguration, { settings: f.state().settings, port: f.port, sessions: sessions(), onChanged: async () => {} }));
  await act(async () => view.root.findByType('select').props.onChange({ target: { value: 'other' } }));
  await act(async () => view.root.findByType('input').props.onChange({ target: { value: 'notes/tasks' } }));
  await act(async () => view.root.findByType('form').props.onSubmit({ preventDefault() {} }));
  assert.deepEqual(f.state().settings, { homeDirectory: '/other', homeWorkspaceId: 'other', tasksDirectory: 'notes/tasks' });
});
test('parent selection excludes descendants and metadata edits apply', async t => {
  const f = fixture([record('a'), record('child', { parent: 'a' }), record('other', { order: 10 })]);
  const props = () => ({ record: f.state().tasks[0]!, state: f.state(), port: f.port, onChanged: async () => {} });
  const view = await mount(t, createElement(TaskProperties, props()));
  assert.deepEqual(view.root.findByType('select').findAllByType('option').map(node => node.props.value), ['', 'other']);
  await act(async () => view.root.findByType('select').props.onChange({ target: { value: 'other' } }));
  await act(async () => view.root.findAllByType('input')[0]!.props.onChange({ target: { value: 'Edited task' } }));
  await act(async () => view.root.findByType('form').props.onSubmit({ preventDefault() {} }));
  assert.equal(f.state().tasks[0]!.task.parent, 'other'); assert.equal(f.state().tasks[0]!.task.title, 'Edited task');
});
test('repeated sidebar request reselects the same task after panel navigation', async t => {
  const f = fixture([record('a'), record('b')]);
  const props = { port: f.port, initialTaskCode: 'a', selectionToken: 1 };
  const view = await mount(t, createElement(TaskmdApp, props));
  const b = view.root.findAllByType('button').find(node => node.props.className === 'taskmd-outline-label' && text(node).startsWith('Task b'))!;
  await act(async () => b.props.onClick());
  assert.equal(text(view.root.findAllByType('article')[0]!.findByType('h2')), 'Task b');
  await act(async () => view.update(createElement(TaskmdApp, { ...props, selectionToken: 2 })));
  assert.equal(text(view.root.findAllByType('article')[0]!.findByType('h2')), 'Task a');
});

test('unavailable Home leaves explicit configuration controls accessible', async t => {
  const f = fixture();
  f.port.getState = async () => { throw new Error('Home unavailable'); };
  const view = await mount(t, createElement(TaskmdApp, { port: f.port, sessions: sessions() }));
  assert.match(text(view.root), /Home unavailable/);
  assert.equal(view.root.findAllByType(HomeConfiguration).length, 1);
  assert.equal(f.updates.length, 0);
});


test('right sidebar opens by code and directly replaces both owners by code', async t => {
  const f = fixture([record('a'), record('b')]);
  const writes: unknown[] = [];
  const capability = sessions({
    list: async () => [owner('a', 'current', { local: false, profile: 'other' }), owner('b', 'current')],
    bind: async (...args) => { writes.push(args); },
  });
  const opened: string[] = [];
  const view = await mount(t, createElement(TaskmdSidebar, { port: f.port, sessions: capability, sessionId: 'current', onOpenTask: id => opened.push(id) }));
  assert.equal(view.root.findAllByProps({ className: 'taskmd-detail-title' }).length, 1);
  assert.equal(text(view.root.findByProps({ className: 'taskmd-detail-title' })), 'Task b');
  await click(view, '打开完整任务 ↗');
  assert.deepEqual(opened, ['b']);
  await act(async () => view.root.findByProps({ 'aria-label': '关联任务' }).props.onChange({ target: { value: 'a' } }));
  await click(view, '改绑当前会话');
  assert.deepEqual(writes, [['a', 'current']]);
  assert.equal(view.root.findAllByType('dialog').length, 0);
});

test('sidebar and detail promotion reach the mounted composer in a nonblank session', async t => {
  const f = fixture([record('a'), record('b')]);
  const calls: string[] = [];
  const capability = sessions({
    drafts: new MainSessionDrafts(async () => '接手 {{code}}'),
    bind: async (code, id) => { calls.push(`bind ${code} ${id}`); },
    statuses: () => ({ get: () => new Map([['current', { sessionId: 'current', running: false, blank: false }]]), subscribe: () => () => {} }),
  });
  const props = { port: f.port, sessions: capability, sessionId: 'current' };
  await mount(t, createElement(ComposerTaskPill, {
    ...props, useInput: select => select({ draft: '', phase: 'plain' }),
    inputActions: {
      captureInsertion: () => ({ start: 0, end: 0, draftRev: 0 }),
      insertText(text) { calls.push(text); return true; }, persistDraft() { calls.push('persist'); },
    },
  }));
  const sidebar = await mount(t, createElement(TaskmdSidebar, { ...props, onOpenTask() {} }));
  await act(async () => sidebar.root.findByProps({ 'aria-label': '关联任务' }).props.onChange({ target: { value: 'a' } }));
  await click(sidebar, '设当前会话为主会话');
  const detail = await mount(t, createElement(TaskmdDetailPanel, { ...props, taskCode: 'b' }));
  await click(detail, '设当前会话为主会话');
  assert.deepEqual(calls, ['bind a current', '接手 a', 'persist', 'bind b current', '接手 b', 'persist']);
});

test('task panel directly replaces an external owner with a user-selected fork', async t => {
  const f = fixture([record('a')]);
  const writes: unknown[] = [];
  const capability = sessions({
    list: async () => [owner('a', 'remote', { local: false, profile: 'work' })],
    statuses: () => ({ get: () => new Map([['fork', { sessionId: 'fork', running: false, child: true }]]), subscribe: () => () => {} }),
    bind: async (...args) => { writes.push(args); },
  });
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, sessions: capability, taskCode: 'a' }));
  const section = view.root.findByProps({ 'aria-label': '主会话' });
  assert.equal(section.findAllByProps({ className: 'taskmd-main-link' }).length, 0);
  assert.doesNotMatch(text(section), /解除关联/);
  assert.deepEqual(section.findByType('select').findAllByType('option').map(node => node.props.value), ['', 'fork']);
  await act(async () => section.findByType('select').props.onChange({ target: { value: 'fork' } }));
  await act(async () => section.findByType('form').props.onSubmit({ preventDefault() {} }));
  assert.deepEqual(writes, [['a', 'fork']]);
  assert.equal(view.root.findAllByType('dialog').length, 0);
});

test('detail unbinds by code, then follows a change of code', async t => {
  const f = fixture();
  const unbound: unknown[] = [];
  const reads: (string | undefined)[] = [];
  const capability = sessions({
    list: async key => { reads.push(key); return [owner('a', 'local'), owner('unused', 'wrong'), owner('T1', 'invented')]; },
    unbind: async (...args) => { unbound.push(args); },
  });
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, sessions: capability, taskCode: 'a' }));
  await click(view, '解除关联');
  assert.deepEqual(unbound, [['a', 'local']]);
  const settings = view.root.findByType(TaskProperties);
  await act(async () => settings.findAllByType('input')[1]!.props.onChange({ target: { value: 'MiX.2' } }));
  await act(async () => settings.findByType('form').props.onSubmit({ preventDefault() {} }));
  assert.deepEqual(f.updates, [{ code: 'a', changes: { code: 'MiX.2' }, version: 'v1' }]);
  assert.deepEqual(reads, ['a', 'MiX.2']);
  assert.equal(text(view.root.findByProps({ className: 'taskmd-code-badge' })), 'MiX.2');
  assert.match(text(view.root.findByProps({ 'aria-label': '主会话' })), /尚未指定主会话/);
});

test('right detail offers archive and a single Session entry', async t => {
  const f = fixture();
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, sessions: sessions(), taskCode: 'a' }));
  assert.equal(view.root.findAllByType('button').filter(node => text(node) === '＋ 新建 Session').length, 0);
  assert.ok(view.root.findAllByProps({ className: 'taskmd-editor-tabs' }).length);
  await click(view, '编辑正文');
  await body(view, 'updated body');
  assert.ok(view.root.findAllByProps({ className: 'taskmd-save-indicator is-dirty' }).length);
  await click(view, '保存正文');
  assert.equal(f.state().tasks[0]!.task.body, 'updated body');
  await click(view, '归档任务');
  assert.equal(f.state().tasks.length, 0);
  assert.match(text(view.root), /archived\//);
  assert.doesNotMatch(text(view.root), /恢复任务/);
});

test('unbound session promotes the binding form without changing the bound layout', async t => {
  const f = fixture();
  const unbound = await mount(t, createElement(TaskmdSidebar, { port: f.port, sessions: sessions(), sessionId: 'none', onOpenTask() {} }));
  const form = unbound.root.findAllByType('details').find(node => String(node.props.className).includes('taskmd-bind-panel'))!;
  assert.match(form.props.className, /is-unbound/);
  assert.equal(form.props.open, true);
  const bound = await mount(t, createElement(TaskmdSidebar, {
    port: f.port,
    sessions: sessions({ list: async () => [owner('a', 'bound')] }),
    sessionId: 'bound', onOpenTask() {},
  }));
  const boundForm = bound.root.findAllByType('details').find(node => String(node.props.className).includes('taskmd-bind-panel'))!;
  assert.doesNotMatch(boundForm.props.className, /is-unbound/);
});

test('recent Session rows delegate right-click and keyboard menus to DSH', async t => {
  const f = fixture();
  const entries = new Map([['s1', { sessionId: 's1', title: 'Recent session', running: false, updatedAt: 123 }]]);
  const menu: unknown[] = [];
  const capability = sessions({ statuses: () => ({ get: () => entries, subscribe: () => () => {} }) });
  const view = await mount(t, createElement(TaskmdLeftSidebar, {
    port: f.port, sessions: capability, wide: true, expandSidebar() {}, showSessions() {}, onOpenTask() {},
    onSessionMenu: (id, title, point) => { menu.push({ id, title, point }); return true; },
  }));
  const row = view.root.findByProps({ className: 'taskmd-active-session' });
  let prevented = false;
  await act(async () => row.props.onContextMenu({ clientX: 18, clientY: 27, preventDefault() { prevented = true; } }));
  assert.equal(prevented, true);
  assert.deepEqual(menu[0], { id: 's1', title: 'Recent session', point: { x: 18, y: 27 } });
  await act(async () => row.props.onKeyDown({
    key: 'F10', shiftKey: true,
    currentTarget: { getBoundingClientRect: () => ({ left: 3, bottom: 60 }) },
    preventDefault() { prevented = true; },
  }));
  assert.deepEqual(menu[1], { id: 's1', title: 'Recent session', point: { x: 19, y: 60 } });
});
