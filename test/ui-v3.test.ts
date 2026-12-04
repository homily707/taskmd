import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { TaskError, type State, type Task, type TaskChanges, type TaskRecord } from '../src/types.js';
import type { SessionCapability, TaskPort } from '../src/ui/port.js';
import { TaskmdApp, TaskmdDetailPanel, TaskmdSidebar } from '../src/ui/taskmd-app.js';
import { TaskmdLeftSidebar } from '../src/ui/left-sidebar.js';
import { outlineRows, movedOrder } from '../src/ui/outline-model.js';
import { MarkdownPreview } from '../src/ui/markdown-preview.js';
import { HomeConfiguration } from '../src/ui/settings.js';
import { TaskProperties } from '../src/ui/task-properties.js';
import { clearLocal } from '../src/ui/task-editing.js';

let serial = 0;
function record(id: string, changes: Partial<Task> = {}, path = `/home/test-${++serial}/tasks/${id}`): TaskRecord {
  return { task: { id, title: `Task ${id}`, parent: null, order: 0, archived: false, body: '# Saved body', ...changes }, version: 'v1', path };
}
function fixture(records = [record('a')]) {
  let state: State = { settings: { homeDirectory: '/home', homeWorkspaceId: 'home', tasksDirectory: 'tasks' }, tasks: records, diagnostics: [], inbox: { directory: 'inbox', pending: 0, diagnostics: [] } };
  const listeners = new Set<() => void>();
  const updates: { id: string; changes: TaskChanges; version: string }[] = [];
  const emit = () => { for (const fn of listeners) fn(); };
  const port: TaskPort = {
    getState: async () => state,
    configure: async settings => { state = { ...state, settings }; emit(); return state; },
    readTask: async id => { const value = state.tasks.find(item => item.task.id === id); if (!value) throw new TaskError('not_found', 'missing'); return value; },
    createTask: async input => { const value = record(`new-${serial}`, { title: input.title, parent: input.parent ?? null, body: input.body ?? '' }); state = { ...state, tasks: [...state.tasks, value] }; emit(); return value; },
    updateTask: async (id, changes, version) => {
      updates.push({ id, changes, version });
      const previous = await port.readTask(id);
      if (previous.version !== version) throw new TaskError('version_conflict', '文件已变化');
      const next = { ...previous, version: `v${Number(previous.version.slice(1)) + 1}`, task: { ...previous.task, ...changes } };
      state = { ...state, tasks: state.tasks.map(item => item.task.id === id ? next : item) }; emit(); return next;
    },
    deleteTask: async (id, _version) => {
      const doomed = new Set([id]);
      for (let growing = true; growing;) {
        growing = false;
        for (const item of state.tasks) if (item.task.parent && doomed.has(item.task.parent) && !doomed.has(item.task.id)) { doomed.add(item.task.id); growing = true; }
      }
      const removed = [...doomed];
      state = { ...state, tasks: state.tasks.filter(item => !doomed.has(item.task.id)) }; emit(); return removed;
    },
    readAttachment: async () => ({ path: '/home/image.png', mime: 'image/png', dataUrl: 'data:image/png;base64,YQ==' }),
    subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
  return { port, updates, state: () => state, external(id: string, changes: TaskChanges) {
    state = { ...state, tasks: state.tasks.map(item => item.task.id === id ? { ...item, version: `v${Number(item.version.slice(1)) + 1}`, task: { ...item.task, ...changes } } : item) }; emit();
  } };
}
function sessions(overrides: Partial<SessionCapability> = {}): SessionCapability {
  return { list: async () => [], open: async () => {}, bind: async () => {}, unbind: async () => {}, workspaces: async () => [{ workspaceId: 'home', path: '/home', title: 'Home repo' }, { workspaceId: 'other', path: '/other', title: 'Other repo' }], ...overrides };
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
  assert.deepEqual(outlineRows(records).map(row => row.task.id), ['p', 'c']);
  assert.deepEqual(outlineRows(records, new Set(), false, 'Task c').map(row => row.task.id), ['p', 'c']);
  assert.equal(outlineRows(records, new Set(), true).length, 4);
  assert.deepEqual(outlineRows(records, new Set(['p'])).map(row => row.task.id), ['p']);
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
});
test('sibling order moves use a single numeric update', () => {
  const tasks = [record('a', { order: 0 }).task, record('b', { order: 10 }).task, record('c', { order: 20 }).task];
  assert.equal(movedOrder(tasks, 'a', 1), 15);
  assert.equal(movedOrder(tasks, 'c', -1), 5);
  assert.equal(movedOrder(tasks, 'a', -1), undefined);
});
test('archived Session bindings are hidden from task detail', async t => {
  const f = fixture([record('a')]);
  const capability = sessions({
    list: async () => [{ taskId: 'a', sessionId: 'archived-session', createdAt: '2026-01-01T00:00:00Z' }],
    statuses: () => ({
      get: () => new Map([['archived-session', { sessionId: 'archived-session', running: false, archived: true }]]),
      subscribe: () => () => {},
    }),
  });
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, sessions: capability, taskId: 'a' }));
  assert.doesNotMatch(text(view.root), /archived-session/);
  assert.match(text(view.root), /尚未关联 Session/);
});
test('Session bindings without a live status are hidden from task detail', async t => {
  const f = fixture([record('a')]);
  const capability = sessions({
    list: async () => [{ taskId: 'a', sessionId: 'deleted-session', createdAt: '2026-01-01T00:00:00Z' }],
    statuses: () => ({
      get: () => new Map(),
      subscribe: () => () => {},
    }),
  });
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, sessions: capability, taskId: 'a' }));
  assert.doesNotMatch(text(view.root), /deleted-session/);
  assert.match(text(view.root), /尚未关联 Session/);
});
test('task row enters its first Session; a sessionless task opens Markdown', async t => {
  const f = fixture([record('a'), record('b')]);
  const openedTasks: string[] = []; const openedSessions: string[] = [];
  const capability = sessions({
    list: async () => [
      { taskId: 'a', sessionId: 's1', createdAt: '2026-01-01T00:00:00Z' },
      { taskId: 'a', sessionId: 's2', createdAt: '2026-01-02T00:00:00Z' },
    ],
    open: async id => { openedSessions.push(id); },
  });
  const view = await mount(t, createElement(TaskmdLeftSidebar, { port: f.port, sessions: capability, wide: true, expandSidebar() {}, showSessions() {}, onOpenTask: id => openedTasks.push(id) }));
  // The whole row is one hit target; the latest binding is entered first.
  const row = view.root.findAllByType('button').find(node => node.props.className === 'taskmd-nav-hit' && node.props['aria-label'].includes('Task a'))!;
  await act(async () => { await row.props.onClick(); });
  assert.deepEqual(openedSessions, ['s2']);
  assert.deepEqual(openedTasks, []);
  assert.doesNotMatch(text(view.root), /s1/);
  const badge = view.root.findAllByType('button').find(node => node.props.className?.includes('taskmd-session-badge') && text(node) === '2')!;
  assert.ok(badge);
  const rowB = view.root.findAllByType('button').find(node => node.props.className === 'taskmd-nav-hit' && node.props['aria-label'].includes('Task b'))!;
  await act(async () => { await rowB.props.onClick(); });
  assert.deepEqual(openedTasks, ['b']);
  assert.deepEqual(openedSessions, ['s2']);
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
    list: async () => [
      { taskId: 'a', sessionId: 's1', createdAt: '2026-01-01T00:00:00Z' },
      { taskId: 'a', sessionId: 's2', createdAt: '2026-01-02T00:00:00Z' },
    ],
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
  // The Task row carries one compact, warning-tinted count instead of inline session rows.
  const badge = view.root.findAllByType('button').find(node => node.props.className === 'taskmd-session-badge is-attention')!;
  assert.equal(text(badge), '⚠ 2');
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
  const capability = sessions({ list: async () => [{ taskId: 'b', sessionId: 's-live', createdAt: '2026-01-01T00:00:00Z' }] });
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
  const props = { port: f.port, sessions: sessions(), taskId: 'a' };
  const view = await mount(t, createElement(TaskmdDetailPanel, props));
  await click(view, '编辑正文'); await body(view, 'my draft');
  await act(async () => view.update(createElement(TaskmdDetailPanel, { ...props, taskId: 'b' })));
  await act(async () => view.update(createElement(TaskmdDetailPanel, props)));
  assert.equal(view.root.findByProps({ 'aria-label': 'Markdown 正文' }).props.value, 'my draft');
  await act(async () => f.external('a', { body: 'external body' }));
  assert.match(text(view.root), /文件正文已变化/);
  assert.equal(view.root.findByProps({ 'aria-label': 'Markdown 正文' }).props.value, 'my draft');
  await click(view, '已核对，以最新版本为基础保留草稿'); await click(view, '保存正文');
  assert.equal(f.state().tasks[0]!.task.body, 'my draft');
});
test('new edits made during save survive completion as a new draft', async t => {
  const f = fixture(); const update = f.port.updateTask; let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  f.port.updateTask = async (...args) => { await gate; return update(...args); };
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, taskId: 'a' }));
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
  const props = { port: f.port, taskId: 'a' };
  const view = await mount(t, createElement(TaskmdDetailPanel, props));
  await click(view, '编辑正文'); await body(view, 'submitted snapshot');
  await click(view, '保存正文');
  await act(async () => view.update(createElement(TaskmdDetailPanel, { ...props, taskId: 'b' })));
  await act(async () => view.update(createElement(TaskmdDetailPanel, props)));
  await body(view, 'newer draft after navigation');
  await act(async () => { release(); });
  assert.equal(view.root.findByProps({ 'aria-label': 'Markdown 正文' }).props.value, 'newer draft after navigation');
  assert.doesNotMatch(text(view.root), /文件正文已变化/);
  await body(view, '# Saved body');
  await click(view, '保存正文');
  assert.equal(f.state().tasks[0]!.task.body, '# Saved body');
});

test('Sidebar archives, restores and confirms cascade delete', async t => {
  const f = fixture([record('a'), record('child', { parent: 'a' })]);
  const capability = sessions({ list: async () => [{ taskId: 'a', sessionId: 'current', createdAt: '' }] });
  const view = await mount(t, createElement(TaskmdSidebar, { port: f.port, sessions: capability, sessionId: 'current', onOpenTask() {} }));
  assert.match(text(view.root), /Task a/);
  await click(view, '归档任务');
  assert.equal(f.state().tasks.find(item => item.task.id === 'a')!.task.archived, true);
  await click(view, '恢复任务');
  assert.equal(f.state().tasks.find(item => item.task.id === 'a')!.task.archived, false);
  await click(view, '删除（含 1 个子任务）');
  assert.equal(f.state().tasks.length, 2);
  await click(view, '确认删除');
  assert.equal(f.state().tasks.length, 0);
});
test('relative Markdown image uses attachment port and executable links stay inert', async t => {
  const f = fixture(); const reads: string[] = []; const read = f.port.readAttachment;
  f.port.readAttachment = async (id, href) => { reads.push(`${id}:${href}`); return read(id, href); };
  const view = await mount(t, createElement(MarkdownPreview, { text: '![diagram](../assets/a.png) [unsafe](javascript:alert) [web](https://example.com)', port: f.port, taskId: 'a' }));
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
  const props = { port: f.port, initialTaskId: 'a', selectionToken: 1 };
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


test('right sidebar displays one selected task with a clear task switcher', async t => {
  const f = fixture([record('a'), record('b')]);
  const capability = sessions({ list: async () => [
    { taskId: 'a', sessionId: 'current', createdAt: '' },
    { taskId: 'b', sessionId: 'current', createdAt: '' },
  ] });
  const opened: string[] = [];
  const view = await mount(t, createElement(TaskmdSidebar, { port: f.port, sessions: capability, sessionId: 'current', onOpenTask: id => opened.push(id) }));
  assert.equal(view.root.findAllByProps({ className: 'taskmd-detail-title' }).length, 1);
  assert.equal(text(view.root.findByProps({ className: 'taskmd-detail-title' })), 'Task a');
  const switches = view.root.findAllByType('button').filter(node => node.props.className?.includes('taskmd-session-switch'));
  assert.equal(switches.length, 2);
  await act(async () => { switches[1]!.props.onClick(); });
  assert.equal(text(view.root.findByProps({ className: 'taskmd-detail-title' })), 'Task b');
  await click(view, '打开完整任务 ↗');
  assert.deepEqual(opened, ['b']);
});

test('right detail offers archive and a single Session entry', async t => {
  const f = fixture();
  const view = await mount(t, createElement(TaskmdDetailPanel, { port: f.port, sessions: sessions(), taskId: 'a' }));
  assert.equal(view.root.findAllByType('button').filter(node => text(node) === '＋ 新建 Session').length, 0);
  await click(view, '归档任务');
  assert.equal(f.state().tasks[0]!.task.archived, true);
  assert.match(text(view.root), /ARCHIVED TASK/);
  assert.ok(view.root.findAllByProps({ className: 'taskmd-editor-tabs' }).length);
  await click(view, '编辑正文');
  await body(view, 'updated body');
  assert.ok(view.root.findAllByProps({ className: 'taskmd-save-indicator is-dirty' }).length);
  await click(view, '保存正文');
  assert.equal(f.state().tasks[0]!.task.body, 'updated body');
});

test('unbound session promotes the binding form without changing the bound layout', async t => {
  const f = fixture();
  const unbound = await mount(t, createElement(TaskmdSidebar, { port: f.port, sessions: sessions(), sessionId: 'none', onOpenTask() {} }));
  const form = unbound.root.findAllByType('details').find(node => String(node.props.className).includes('taskmd-bind-panel'))!;
  assert.match(form.props.className, /is-unbound/);
  assert.equal(form.props.open, true);
  const bound = await mount(t, createElement(TaskmdSidebar, {
    port: f.port,
    sessions: sessions({ list: async () => [{ taskId: 'a', sessionId: 'bound', createdAt: '' }] }),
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
