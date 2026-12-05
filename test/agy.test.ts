import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { createAgyAdapters, uriToWorkspacePath, type WindowSidecar } from '../src/agy/adapter.js';
import { handleBridgeRequest, isMainAntigravityPage } from '../src/agy/cdp-composer.js';
import { buildComposerInjectionScript } from '../src/agy/composer-script.js';
import { createConversationServiceClient, mapConversationToStatus, type ConversationServiceClient } from '../src/agy/ls.js';
import { AgyOutlinePane, pickPreferredSessionId } from '../src/agy/outline-pane.js';
import { registerTaskmdSidecar, type SidecarAppLike } from '../src/agy/sidecar.js';
import { TaskFiles } from '../src/core/files.js';
import { TaskError, type State, type Task, type TaskChanges, type TaskRecord } from '../src/types.js';
import type { SessionCapability, TaskPort } from '../src/ui/port.js';
import { clearLocal } from '../src/ui/task-editing.js';

function createFakeSidecarApp() {
  const pages = new Map<string, () => unknown>();
  const apis = new Map<string, Map<string, (data: Record<string, unknown>) => unknown>>();
  const app: SidecarAppLike = {
    page(path, handler) {
      pages.set(path, handler);
    },
    api(path, handler, method = 'POST') {
      if (!apis.has(path)) apis.set(path, new Map());
      apis.get(path)!.set(method.toUpperCase(), handler);
    },
    async run() {},
    async close() {},
  };
  return {
    app,
    pages,
    async invokeApi<T = unknown>(path: string, data: Record<string, unknown> = {}, method = 'POST'): Promise<T> {
      const handler = apis.get(path)?.get(method.toUpperCase());
      assert.ok(handler, `Missing handler for ${method} ${path}`);
      return (await handler(data)) as T;
    },
  };
}

test('mapConversationToStatus maps Antigravity conversation states and flags', () => {
  const running = mapConversationToStatus({
    id: 'conv-1',
    annotations: { title: 'Fix auth', archived: false },
    state: { runState: 'RUN_STATE_RUNNING', updateTime: '2026-11-26T10:00:00Z' },
  });
  assert.deepEqual(running, {
    sessionId: 'conv-1',
    running: true,
    archived: false,
    child: false,
    title: 'Fix auth',
    updatedAt: Date.parse('2026-11-26T10:00:00Z'),
  });

  const childArchived = mapConversationToStatus({
    id: 'conv-2',
    metadata: { parentConversationId: 'conv-1' },
    annotations: { archived: true },
    state: { summary: 'Subagent summary', runState: 'RUN_STATE_IDLE' },
  });
  assert.deepEqual(childArchived, {
    sessionId: 'conv-2',
    running: false,
    archived: true,
    child: true,
    title: 'Subagent summary',
  });
});

test('registerTaskmdSidecar creates tasks, binds sessions, and reports statuses', async () => {
  const root = await mkdtemp(join(tmpdir(), 'taskmd-agy-'));
  const homeDir = join(root, 'home');
  const dataDir = join(root, 'data');
  await mkdir(join(homeDir, 'tasks'), { recursive: true });
  const files = new TaskFiles({ localDirectory: dataDir });
  await files.init();

  const ls: ConversationServiceClient = {
    async listConversations() {
      return [{ sessionId: 'conv-existing', running: false, archived: false, child: false, title: 'Existing' }];
    },
    async getConversation() {
      return undefined;
    },
  };

  const fake = createFakeSidecarApp();
  const reg = registerTaskmdSidecar(fake.app, { files, ls, projectId: 'proj-1' });
  try {
    await fake.invokeApi('/api/configure', { homeDirectory: homeDir, tasksDirectory: 'tasks' });
    const createdTask = await fake.invokeApi<{ task: { id: string } }>('/api/tasks/create', {
      title: 'Migrate taskmd',
      sessionId: 'conv-existing',
    });

    const initialBindings = await fake.invokeApi<{ bindings: Array<{ taskId: string; sessionId: string }> }>('/api/bindings', {
      taskId: createdTask.task.id,
    });
    assert.equal(initialBindings.bindings.length, 1);
    assert.equal(initialBindings.bindings[0].sessionId, 'conv-existing');

    const statuses = await fake.invokeApi<{ statuses: Array<{ sessionId: string }> }>('/api/sessions/statuses', {}, 'GET');
    assert.equal(statuses.statuses[0].sessionId, 'conv-existing');
  } finally {
    reg.dispose();
    files.close();
    await rm(root, { recursive: true, force: true });
  }
});

test('createAgyAdapters wires toggleConversation and workspace URIs', async () => {
  const toggled: string[] = [];
  const fakeSidecar: WindowSidecar = {
    conversationId: 'conv-current',
    async fetch() {
      return new Response(JSON.stringify({}), { status: 200 });
    },
    async getWorkspaceUris() {
      return ['file:///Users/demo/agent-home'];
    },
    ui: {
      toggleConversation(conversationId) {
        toggled.push(conversationId);
      },
    },
  };

  assert.equal(uriToWorkspacePath('file:///Users/demo/agent%20home'), '/Users/demo/agent home');

  const adapters = createAgyAdapters(fakeSidecar);
  try {
    assert.equal(adapters.sessionId, 'conv-current');
    await adapters.sessions.open('conv-target');
    assert.deepEqual(toggled, ['conv-target']);

    const workspaces = await adapters.sessions.workspaces();
    assert.deepEqual(workspaces, [
      { workspaceId: '/Users/demo/agent-home', path: '/Users/demo/agent-home', title: 'agent-home' },
    ]);
  } finally {
    adapters.dispose();
  }
});

test('pickPreferredSessionId prefers latest non-archived session', () => {
  const bindingsByTask = new Map([
    ['t1', [{ sessionId: 's-archived' }, { sessionId: 's-old' }, { sessionId: 's-new' }]],
  ]);
  const statuses = new Map([
    ['s-archived', { archived: true, updatedAt: 999 }],
    ['s-old', { archived: false, updatedAt: 100 }],
    ['s-new', { archived: false, updatedAt: 200 }],
  ]);
  assert.equal(pickPreferredSessionId('t1', bindingsByTask, statuses), 's-new');
  assert.equal(pickPreferredSessionId('t-missing', bindingsByTask, statuses), undefined);
});

test('CDP bridge handles getState, getPrompt, insertText, autoBind, bind, unbind and injection script parses cleanly', async () => {
  const script = buildComposerInjectionScript();
  assert.doesNotThrow(() => new Function(script));
  assert.match(script, /window\.__taskmdRefresh/);
  assert.match(script, /\[data-testid="agent-input-box"\]/);
  assert.match(script, /data-cascade-id/);
  assert.match(script, /autoBind/);
  assert.match(script, /getPrompt/);
  assert.equal(isMainAntigravityPage({
    id: 'p1',
    type: 'page',
    title: 'Antigravity',
    url: 'https://127.0.0.1:5387/c/abc',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/p1',
  }), true);
  assert.equal(isMainAntigravityPage({
    id: 'p2',
    type: 'iframe',
    title: 'Taskmd',
    url: 'plugin://taskmd--taskmd/',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/p2',
  }), false);

  const root = await mkdtemp(join(tmpdir(), 'taskmd-cdp-'));
  const homeDir = join(root, 'home');
  const dataDir = join(root, 'data');
  await mkdir(join(homeDir, 'tasks'), { recursive: true });
  const files = new TaskFiles({ localDirectory: dataDir });
  await files.init();
  let mutations = 0;
  try {
    await files.configure({ homeDirectory: homeDir, homeWorkspaceId: null, tasksDirectory: 'tasks' });
    const created = await files.create({ title: 'CDP Task' });
    const archivedParent = await files.create({ title: 'Archived Parent' });
    await files.create({ title: 'Hidden Child', parent: archivedParent.task.id });
    await files.update(archivedParent.task.id, { archived: true }, archivedParent.version);

    const promptRes = (await handleBridgeRequest(files, 'getPrompt', { taskId: created.task.id })) as {
      taskId: string;
      prompt: string;
      marker: string;
    };
    assert.equal(promptRes.taskId, created.task.id);
    assert.equal(promptRes.marker, created.path);
    assert.equal(promptRes.prompt, [
      '任务：CDP Task',
      `任务目录：${created.path}`,
      '请先阅读该目录下的 README.md 与其中的材料。',
    ].join('\n'));
    await assert.rejects(() => handleBridgeRequest(files, 'getPrompt', {}), /taskId is required/);

    const insertedTexts: string[] = [];
    const insertRes = (await handleBridgeRequest(
      files,
      'insertText',
      { text: promptRes.prompt },
      undefined,
      async text => { insertedTexts.push(text); },
    )) as { inserted: boolean };
    assert.equal(insertRes.inserted, true);
    assert.deepEqual(insertedTexts, [promptRes.prompt]);
    assert.deepEqual(await handleBridgeRequest(files, 'insertText', { text: '' }), { inserted: false });

    await handleBridgeRequest(files, 'bind', { taskId: created.task.id, sessionId: 'conv-cdp' }, () => { mutations += 1; });
    const state = (await handleBridgeRequest(files, 'getState', {})) as {
      tasks: Array<{ id: string; title: string; depth?: number }>;
      bindings: Array<{ taskId: string; sessionId: string }>;
    };
    assert.deepEqual(state.tasks.map(item => item.title), ['CDP Task']);
    assert.deepEqual(state.bindings, [{ taskId: created.task.id, sessionId: 'conv-cdp' }]);

    const otherTask = await files.create({ title: 'Other Task' });
    const skippedBound = await handleBridgeRequest(files, 'autoBind', {
      taskId: otherTask.task.id,
      sessionId: 'conv-cdp',
    });
    assert.deepEqual(skippedBound, { bound: false, skipped: 'already_bound' });

    const armedAt = Date.parse('2026-12-05T10:00:00Z');
    const ls: ConversationServiceClient = {
      async listConversations() { return []; },
      async getConversation(id) {
        if (id === 'conv-old') {
          return { sessionId: 'conv-old', running: false, createdAt: Date.parse('2026-12-05T09:00:00Z') };
        }
        return { sessionId: id, running: false, createdAt: Date.parse('2026-12-05T10:00:02Z') };
      },
    };
    const skippedOld = await handleBridgeRequest(files, 'autoBind', {
      taskId: otherTask.task.id,
      sessionId: 'conv-old',
      armedAt,
    }, () => { mutations += 1; }, undefined, ls);
    assert.deepEqual(skippedOld, { bound: false, skipped: 'existing_session' });

    const boundNew = await handleBridgeRequest(files, 'autoBind', {
      taskId: otherTask.task.id,
      sessionId: 'conv-new',
      armedAt,
    }, () => { mutations += 1; }, undefined, ls);
    assert.deepEqual(boundNew, { bound: true });

    await handleBridgeRequest(files, 'unbind', { taskId: created.task.id, sessionId: 'conv-cdp' }, () => { mutations += 1; });
    await handleBridgeRequest(files, 'unbind', { taskId: otherTask.task.id, sessionId: 'conv-new' }, () => { mutations += 1; });
    const afterUnbind = (await handleBridgeRequest(files, 'getState', {})) as { bindings: unknown[] };
    assert.equal(afterUnbind.bindings.length, 0);
    assert.equal(mutations, 4);
  } finally {
    files.close();
    await rm(root, { recursive: true, force: true });
  }
});

test('createConversationServiceClient paginates and registerTaskmdSidecar resolves missing bound statuses & touch', async () => {
  const pages: string[] = [];
  const lsClient = createConversationServiceClient({
    lsAddress: '127.0.0.1:5387',
    csrfToken: 'tok',
    fetchImpl: (async (_url, init) => {
      const body = JSON.parse(String(init?.body ?? '{}')) as { pageToken?: string };
      pages.push(body.pageToken ?? 'page-1');
      if (!body.pageToken) {
        return new Response(JSON.stringify({
          conversations: [{ id: 'c1', metadata: { createTime: '2026-12-05T10:00:00Z' } }],
          nextPageToken: 'tok-2',
        }), { status: 200 });
      }
      return new Response(JSON.stringify({
        conversations: [{ id: 'c2', annotations: { title: 'Second' } }],
      }), { status: 200 });
    }) as typeof fetch,
  });
  const listed = await lsClient.listConversations();
  assert.deepEqual(pages, ['page-1', 'tok-2']);
  assert.deepEqual(listed.map(item => item.sessionId), ['c1', 'c2']);
  assert.equal(listed[0]?.createdAt, Date.parse('2026-12-05T10:00:00Z'));

  const root = await mkdtemp(join(tmpdir(), 'taskmd-sidecar-extra-'));
  const homeDir = join(root, 'home');
  const dataDir = join(root, 'data');
  await mkdir(join(homeDir, 'tasks'), { recursive: true });
  const files = new TaskFiles({ localDirectory: dataDir });
  await files.init();
  const fake = createFakeSidecarApp();
  const reg = registerTaskmdSidecar(fake.app, {
    files,
    ls: {
      async listConversations() {
        return [{ sessionId: 'c1', running: false }];
      },
      async getConversation(id) {
        if (id === 'c-older') return { sessionId: 'c-older', running: false, archived: false, title: 'Older bound' };
        return undefined;
      },
    },
  });
  try {
    await fake.invokeApi('/api/configure', { homeDirectory: homeDir, tasksDirectory: 'tasks' });
    const created = await fake.invokeApi<{ task: { id: string } }>('/api/tasks/create', {
      title: 'Bound older',
      sessionId: 'c-older',
    });
    assert.ok(created.task.id);
    const touchRes = await fake.invokeApi<{ touched: boolean }>('/api/touch', { sessionId: 'c-older' });
    assert.deepEqual(touchRes, { touched: true });
    const statuses = await fake.invokeApi<{ statuses: Array<{ sessionId: string; title?: string }> }>('/api/sessions/statuses', {}, 'GET');
    assert.deepEqual(statuses.statuses.map(item => item.sessionId), ['c1', 'c-older']);
  } finally {
    reg.dispose();
    files.close();
    await rm(root, { recursive: true, force: true });
  }
});

test('AgyOutlinePane opens detail view for sessionless tasks, archives/deletes, and hides inbox hint', async t => {
  clearLocal();
  const makeRecord = (id: string, title: string, extra: Partial<Task> = {}): TaskRecord => ({
    task: { id, title, parent: null, order: 0, archived: false, body: '# Notes', ...extra },
    version: 'v1',
    path: `/home/tasks/${title}`,
  });
  let state: State = {
    settings: { homeDirectory: '/home', homeWorkspaceId: '/home', tasksDirectory: 'tasks' },
    tasks: [
      makeRecord('11111111-1111-4111-8111-111111111111', 'Sessionless Task'),
      makeRecord('22222222-2222-4222-8222-222222222222', 'Session Task'),
      makeRecord('33333333-3333-4333-8333-333333333333', 'Archived Task', { archived: true }),
    ],
    diagnostics: [],
    inbox: { directory: 'inbox', pending: 0, diagnostics: [] },
  };
  const listeners = new Set<() => void>();
  const emit = () => { for (const listener of listeners) listener(); };
  const port: TaskPort = {
    getState: async () => state,
    configure: async settings => { state = { ...state, settings }; emit(); return state; },
    readTask: async id => {
      const found = state.tasks.find(item => item.task.id === id);
      if (!found) throw new TaskError('not_found', 'missing');
      return found;
    },
    createTask: async input => {
      const created = makeRecord('44444444-4444-4444-8444-444444444444', input.title, { parent: input.parent ?? null });
      state = { ...state, tasks: [...state.tasks, created] };
      emit();
      return created;
    },
    updateTask: async (id, changes: TaskChanges) => {
      const prev = await port.readTask(id);
      const next = { ...prev, version: `${prev.version}+`, task: { ...prev.task, ...changes } };
      state = { ...state, tasks: state.tasks.map(item => item.task.id === id ? next : item) };
      emit();
      return next;
    },
    deleteTask: async id => {
      state = { ...state, tasks: state.tasks.filter(item => item.task.id !== id) };
      emit();
      return [id];
    },
    readAttachment: async () => ({ path: '/home/a.txt', mime: 'text/plain', content: 'ok' }),
    subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener); },
  };
  const opened: string[] = [];
  const statuses = new Map([['s-live', { sessionId: 's-live', running: false, title: 'Live session', updatedAt: 100 }]]);
  const sessions: SessionCapability = {
    list: async () => [{ taskId: '22222222-2222-4222-8222-222222222222', sessionId: 's-live', createdAt: '2026-12-05T00:00:00Z' }],
    statuses: () => ({ get: () => statuses, subscribe: () => () => {} }),
    open: async id => { opened.push(id); },
    bind: async () => {},
    unbind: async () => {},
    workspaces: async () => [{ workspaceId: '/other', path: '/other', title: 'other' }],
  };

  let view!: ReactTestRenderer;
  await act(async () => {
    view = create(createElement(AgyOutlinePane, { port, sessions, sessionId: 's-current' }));
  });
  t.after(() => { act(() => view.unmount()); });

  const textOf = (node: ReactTestInstance | string): string =>
    typeof node === 'string' ? node : node.children.map(textOf).join('');
  assert.doesNotMatch(textOf(view.root), /inbox\//);
  assert.equal(textOf(view.root.findByProps({ className: 'taskmd-count' })), '2');
  const homeSelect = view.root.findAllByType('select').find(node => node.props.value === '/home');
  assert.ok(homeSelect, 'configured Home stays available when another workspace is active');

  // Task with session navigates to its preferred session and exposes detail button
  const sessionTaskBtn = view.root.findAllByType('button').find(node => textOf(node).includes('Session Task'))!;
  await act(async () => { sessionTaskBtn.props.onClick(); });
  assert.deepEqual(opened, ['s-live']);
  const detailBtn = view.root.findAllByType('button').find(node => textOf(node) === '正文与设置')!;
  await act(async () => { detailBtn.props.onClick(); });
  assert.match(textOf(view.root), /TASK DETAIL/);
  const backBtn = view.root.findAllByType('button').find(node => textOf(node) === '← 返回任务大纲')!;
  await act(async () => { backBtn.props.onClick(); });

  // Sessionless task opens TaskDetail directly and supports archive/delete
  const sessionlessBtn = view.root.findAllByType('button').find(node => textOf(node).includes('Sessionless Task'))!;
  await act(async () => { sessionlessBtn.props.onClick(); });
  assert.match(textOf(view.root), /Sessionless Task/);
  const archiveBtn = view.root.findAllByType('button').find(node => textOf(node) === '归档任务')!;
  await act(async () => { archiveBtn.props.onClick(); });
  assert.equal(state.tasks[0]?.task.archived, true);
});
