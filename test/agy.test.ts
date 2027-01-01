import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { createElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { createAgyAdapters, uriToWorkspacePath, type DshCapability, type WindowSidecar } from '../src/agy/adapter.js';
import { handleBridgeRequest, isMainAntigravityPage } from '../src/agy/cdp-composer.js';
import { buildComposerInjectionScript } from '../src/agy/composer-script.js';
import { buildCollabPrompt, COLLAB_ACTIONS } from '../src/agy/collab-prompts.js';
import { createDshControlClient, discoverDshSockets } from '../src/agy/dsh-control.js';
import { splitRecapFilePath } from '../src/agy/dsh-recap.js';
import {
  buildDshSessionRecap,
  dshSessionKey,
  formatDshSessionReference,
  normalizeDshPendingKind,
  parseDshSessionKey,
  type DshSessionRecap,
  type DshSnapshot,
} from '../src/agy/dsh-ref.js';
import { createConversationServiceClient, mapConversationToStatus, type ConversationServiceClient } from '../src/agy/ls.js';
import { AgyOutlinePane, pickPreferredSessionId } from '../src/agy/outline-pane.js';
import { createAgyPrefsStore } from '../src/agy/prefs.js';
import { registerTaskmdSidecar, type SidecarAppLike } from '../src/agy/sidecar.js';
import { startControlServer } from '../src/dsh/control-server.js';
import { TaskFiles } from '../src/core/files.js';
import { mainSessionPrompt } from '../src/dsh/main-session-prompt.js';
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
    const createdTask = await fake.invokeApi<{ task: { code: string }; path: string }>('/api/tasks/create', {
      title: 'Migrate taskmd',
      sessionId: 'conv-existing',
    });

    // The sidecar inherits the nested layout: a child task folder lives inside its parent.
    const childTask = await fake.invokeApi<{ task: { code: string }; path: string }>('/api/tasks/create', {
      title: 'Sidecar child',
      parent: createdTask.task.code,
    });
    assert.equal(childTask.path, join(createdTask.path, 'Sidecar child'));
    const nested = await fake.invokeApi<{ tasks: Array<{ task: { code: string; parent: string | null } }> }>('/api/state', {}, 'GET');
    assert.equal(nested.tasks.find(item => item.task.code === childTask.task.code)?.task.parent, createdTask.task.code);

    const initialBindings = await fake.invokeApi<{ bindings: Array<{ taskId: string; sessionId: string }> }>('/api/bindings', {
      taskId: createdTask.task.code,
    });
    assert.equal(initialBindings.bindings.length, 1);
    assert.equal(initialBindings.bindings[0].sessionId, 'conv-existing');

    // Renaming a task code migrates local AGY session bindings to the new code.
    const currentRecord = await fake.invokeApi<{ version: string }>('/api/tasks/read', { id: createdTask.task.code });
    await fake.invokeApi('/api/tasks/update', {
      id: createdTask.task.code,
      changes: { code: 'MIG1' },
      expectedVersion: currentRecord.version,
    });
    const migratedBindings = await fake.invokeApi<{ bindings: Array<{ taskId: string; sessionId: string }> }>('/api/bindings', {
      taskId: 'mig1',
    });
    assert.deepEqual(migratedBindings.bindings.map(item => ({ taskId: item.taskId, sessionId: item.sessionId })), [
      { taskId: 'MIG1', sessionId: 'conv-existing' },
    ]);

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
    await files.create({ title: 'Hidden Child', parent: archivedParent.task.code });
    await files.update(archivedParent.task.code, { archived: true }, archivedParent.version);

    const promptRes = (await handleBridgeRequest(files, 'getPrompt', { taskId: created.task.code })) as {
      marker: string;
      taskId: string;
      prompt: string;
    };
    assert.equal(promptRes.taskId, created.task.code);
    assert.equal(promptRes.marker, created.path);
    assert.equal(promptRes.prompt, mainSessionPrompt(created));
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

    await handleBridgeRequest(files, 'bind', { taskId: created.task.code, sessionId: 'conv-cdp' }, () => { mutations += 1; });
    const state = (await handleBridgeRequest(files, 'getState', {})) as {
      tasks: Array<{ id: string; title: string; depth?: number }>;
      bindings: Array<{ taskId: string; sessionId: string }>;
    };
    assert.deepEqual(state.tasks.map(item => item.title), ['CDP Task']);
    assert.deepEqual(state.bindings, [{ taskId: created.task.code, sessionId: 'conv-cdp' }]);

    const otherTask = await files.create({ title: 'Other Task' });
    const skippedBound = await handleBridgeRequest(files, 'autoBind', {
      taskId: otherTask.task.code,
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
      taskId: otherTask.task.code,
      sessionId: 'conv-old',
      armedAt,
    }, () => { mutations += 1; }, undefined, ls);
    assert.deepEqual(skippedOld, { bound: false, skipped: 'existing_session' });

    const boundNew = await handleBridgeRequest(files, 'autoBind', {
      taskId: otherTask.task.code,
      sessionId: 'conv-new',
      armedAt,
    }, () => { mutations += 1; }, undefined, ls);
    assert.deepEqual(boundNew, { bound: true });

    await handleBridgeRequest(files, 'unbind', { taskId: created.task.code, sessionId: 'conv-cdp' }, () => { mutations += 1; });
    await handleBridgeRequest(files, 'unbind', { taskId: otherTask.task.code, sessionId: 'conv-new' }, () => { mutations += 1; });
    const afterUnbind = (await handleBridgeRequest(files, 'getState', {})) as { bindings: unknown[] };
    assert.equal(afterUnbind.bindings.length, 0);
    assert.equal(mutations, 4);
  } finally {
    files.close();
    await rm(root, { recursive: true, force: true });
  }
});

test('AGY shared main-session bindings overwrite DSH main session and surface taskOwners', async () => {
  const root = await mkdtemp(join(tmpdir(), 'taskmd-agy-shared-'));
  const homeDir = join(root, 'home');
  const agyDataDir = join(root, 'agy-data');
  const dshDataDir = join(root, 'dsh-data');
  const sharedDir = join(root, 'shared-bindings');
  await mkdir(join(homeDir, 'tasks'), { recursive: true });
  const dshFiles = new TaskFiles({
    localDirectory: dshDataDir,
    bindingsDirectory: sharedDir,
    runtime: 'dsh',
    profile: 'web',
  });
  const agyFiles = new TaskFiles({
    localDirectory: agyDataDir,
    bindingsDirectory: sharedDir,
    runtime: 'agy',
  });
  await Promise.all([dshFiles.init(), agyFiles.init()]);
  try {
    await dshFiles.configure({ homeDirectory: homeDir, homeWorkspaceId: null, tasksDirectory: 'tasks' });
    await agyFiles.configure({ homeDirectory: homeDir, homeWorkspaceId: null, tasksDirectory: 'tasks' });
    const created = await dshFiles.create({ title: 'Shared Main Session Task', code: 'T8' });

    // DSH binds T8 first.
    await dshFiles.bindMain('T8', 'dsh-ses-1');
    const before = (await handleBridgeRequest(agyFiles, 'getState', {})) as {
      bindings: Array<{ taskId: string; sessionId: string }>;
      taskOwners: Record<string, string>;
    };
    assert.deepEqual(before.bindings, []);
    assert.equal(before.taskOwners['T8'], 'DSH · web');

    // AGY binds T8 via CDP bridge -> overwrites DSH's main session in shared store.
    await handleBridgeRequest(agyFiles, 'bind', { taskId: 'T8', sessionId: 'agy-conv-1' });
    const dshView = await dshFiles.mainSessions('T8');
    assert.deepEqual(dshView, [{ code: 'T8', runtime: 'agy', sessionId: 'agy-conv-1', local: false }]);

    const agyView = await agyFiles.mainSessions('T8');
    assert.deepEqual(agyView, [{ code: 'T8', runtime: 'agy', sessionId: 'agy-conv-1', local: true }]);

    const after = (await handleBridgeRequest(agyFiles, 'getState', {})) as {
      bindings: Array<{ taskId: string; sessionId: string }>;
      taskOwners: Record<string, string>;
    };
    assert.deepEqual(after.bindings, [{ taskId: 'T8', sessionId: 'agy-conv-1' }]);
    assert.equal(after.taskOwners['T8'], 'AGY');

    // Sidecar /api/bind and /api/bindings also operate on the shared store.
    const fake = createFakeSidecarApp();
    const inserts: string[] = [];
    const reg = registerTaskmdSidecar(fake.app, {
      files: agyFiles,
      async insertIntoComposer(text) { inserts.push(text); return { inserted: true }; },
      ls: { async listConversations() { return []; }, async getConversation() { return undefined; } },
    });
    try {
      await fake.invokeApi('/api/bind', { taskId: created.task.code, sessionId: 'agy-conv-2' });
      const listed = await fake.invokeApi<{ bindings: Array<{ taskId: string; runtime?: string; sessionId: string; local?: boolean }> }>('/api/bindings', {
        taskId: 'T8',
      });
      assert.deepEqual(listed.bindings, [{ taskId: 'T8', runtime: 'agy', sessionId: 'agy-conv-2', local: true }]);
      assert.deepEqual(await dshFiles.mainSessions('T8'), [{ code: 'T8', runtime: 'agy', sessionId: 'agy-conv-2', local: false }]);
      const path = join(root, 'custom.md');
      await writeFile(join(sharedDir, 'config.json'), JSON.stringify({ mainSessionPromptFile: path }));
      await writeFile(path, '开始 {{code}}');
      assert.equal(await dshFiles.promptTemplate(), '开始 {{code}}');
      assert.equal((await handleBridgeRequest(agyFiles, 'getPrompt', { taskId: 'T8', sessionId: 'agy-conv-2' }) as { prompt: string }).prompt, '开始 T8');
      await assert.rejects(handleBridgeRequest(agyFiles, 'getPrompt', { taskId: 'T8', sessionId: 'agy-conv-1' }), /关联已变化/);
      const insert = () => fake.invokeApi('/api/agy/composer/insert', { taskId: 'T8', conversationId: 'agy-conv-2' });
      await writeFile(path, '接手 {{title}}');
      assert.deepEqual(await insert(), { inserted: true });
      await writeFile(path, '');
      await assert.rejects(handleBridgeRequest(agyFiles, 'getPrompt', { taskId: 'T8' }), /模板为空/);
      assert.match((await insert() as { body: string }).body, /模板为空/);
      assert.deepEqual(inserts, ['接手 Shared Main Session Task']);
      assert.equal(await agyFiles.mainTaskCode('agy-conv-2'), 'T8');
    } finally {
      reg.dispose();
    }
  } finally {
    dshFiles.close();
    agyFiles.close();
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
    const created = await fake.invokeApi<{ task: { code: string } }>('/api/tasks/create', {
      title: 'Bound older',
      sessionId: 'c-older',
    });
    assert.ok(created.task.code);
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
  const makeRecord = (code: string, title: string, extra: Partial<Task> = {}): TaskRecord => ({
    task: { code, title, parent: null, order: 0, archived: false, body: '# Notes', ...extra },
    version: 'v1',
    path: `/home/tasks/${title}`,
  });
  let state: State = {
    settings: { homeDirectory: '/home', homeWorkspaceId: '/home', tasksDirectory: 'tasks' },
    tasks: [
      makeRecord('T1', 'Sessionless Task'),
      makeRecord('T2', 'Session Task'),
      makeRecord('T3', 'Archived Task', { archived: true }),
    ],
    diagnostics: [],
  };
  const listeners = new Set<() => void>();
  const emit = () => { for (const listener of listeners) listener(); };
  const port: TaskPort = {
    getState: async () => state,
    configure: async settings => { state = { ...state, settings }; emit(); return state; },
    readTask: async code => {
      const found = state.tasks.find(item => item.task.code === code);
      if (!found) throw new TaskError('not_found', 'missing');
      return found;
    },
    createTask: async input => {
      const created = makeRecord(input.code ?? 'T4', input.title, { parent: input.parent ?? null });
      state = { ...state, tasks: [...state.tasks, created] };
      emit();
      return created;
    },
    updateTask: async (code, changes: TaskChanges) => {
      const prev = await port.readTask(code);
      const next = { ...prev, version: `${prev.version}+`, task: { ...prev.task, ...changes } };
      if (changes.archived) { await port.deleteTask(code, prev.version); return next; }
      state = { ...state, tasks: state.tasks.map(item => item.task.code === code ? next : item) };
      emit();
      return next;
    },
    deleteTask: async code => {
      state = { ...state, tasks: state.tasks.filter(item => item.task.code !== code) };
      emit();
      return [code];
    },
    readAttachment: async () => ({ path: '/home/a.txt', mime: 'text/plain', content: 'ok' }),
    subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener); },
  };
  const opened: string[] = [];
  const statuses = new Map([['s-live', { sessionId: 's-live', running: false, title: 'Live session', updatedAt: 100 }]]);
  const sessions: SessionCapability = {
    list: async () => [{ taskId: 'T2', sessionId: 's-live', createdAt: '2026-12-05T00:00:00Z' }],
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
  assert.doesNotMatch(textOf(view.root), /Sessionless Task|恢复任务/);
  assert.equal(textOf(view.root.findByProps({ className: 'taskmd-count' })), '1');
});

test('composer injection script inserts prompt once even when editor commits asynchronously', async t => {
  type Listener = (event: Record<string, unknown>) => void | Promise<void>;
  class FakeEl {
    tagName: string;
    className = '';
    type = '';
    placeholder = '';
    title = '';
    value = '';
    textContent = '';
    disabled = false;
    readOnly = false;
    style: Record<string, string> = {};
    attrs = new Map<string, string>();
    children: FakeEl[] = [];
    parentNode: FakeEl | null = null;
    listeners = new Map<string, Listener[]>();
    id = '';
    classList = {
      set: new Set<string>(),
      add: (c: string) => { this.classList.set.add(c); },
      remove: (c: string) => { this.classList.set.delete(c); },
    };

    constructor(tagName: string) {
      this.tagName = tagName.toUpperCase();
    }

    get parentElement(): FakeEl | null { return this.parentNode; }
    get isConnected() { return true; }
    get innerText() { return this.textContent; }
    set innerText(v: string) { this.textContent = v; }
    set innerHTML(_: string) { this.children = []; }
    setAttribute(k: string, v: string) {
      this.attrs.set(k, v);
      if (k === 'id') this.id = v;
    }
    getAttribute(k: string) { return this.attrs.get(k) ?? null; }
    appendChild(child: FakeEl) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    removeChild(child: FakeEl) {
      this.children = this.children.filter(c => c !== child);
      child.parentNode = null;
      return child;
    }
    insertBefore(child: FakeEl, ref: FakeEl | null) {
      child.parentNode = this;
      const idx = ref ? this.children.indexOf(ref) : -1;
      if (idx >= 0) this.children.splice(idx, 0, child);
      else this.children.push(child);
      return child;
    }
    get nextSibling(): FakeEl | null {
      if (!this.parentNode) return null;
      const idx = this.parentNode.children.indexOf(this);
      return idx >= 0 && idx + 1 < this.parentNode.children.length ? this.parentNode.children[idx + 1] : null;
    }
    addEventListener(type: string, fn: Listener) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type)!.push(fn);
    }
    removeEventListener(type: string, fn: Listener) {
      this.listeners.set(type, (this.listeners.get(type) ?? []).filter(item => item !== fn));
    }
    dispatchEvent(event: Record<string, unknown>) {
      for (const fn of this.listeners.get(String(event.type)) ?? []) {
        void fn(event);
      }
      return !event.defaultPrevented;
    }
    focus() {}
    getClientRects() { return [{ left: 10, top: 10, width: 80, height: 24 }]; }
    getBoundingClientRect() { return { left: 10, top: 10, width: 80, height: 24 }; }
    closest(selector: string): FakeEl | null {
      const selectors = selector.split(',').map(s => s.trim());
      for (let cur: FakeEl | null = this; cur; cur = cur.parentNode) {
        if (selectors.some(sel => cur!.matches(sel))) return cur;
      }
      return null;
    }
    matches(sel: string): boolean {
      if (sel.startsWith('.')) return this.className.split(/\s+/).includes(sel.slice(1)) || this.classList.set.has(sel.slice(1));
      const attrMatch = sel.match(/^\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]$/);
      if (attrMatch) {
        const val = this.attrs.get(attrMatch[1]);
        return attrMatch[2] !== undefined ? val === attrMatch[2] : val !== undefined;
      }
      if (sel === 'textarea') return this.tagName === 'TEXTAREA';
      return false;
    }
    querySelectorAll(selector: string): FakeEl[] {
      const selectors = selector.split(',').map(s => s.trim());
      const hits: FakeEl[] = [];
      const walk = (node: FakeEl) => {
        for (const child of node.children) {
          if (selectors.some(sel => child.matches(sel))) hits.push(child);
          walk(child);
        }
      };
      walk(this);
      return hits;
    }
    querySelector(selector: string): FakeEl | null {
      return this.querySelectorAll(selector)[0] ?? null;
    }
  }

  const runScenario = async (mode: 'async-paste' | 'async-exec' | 'cdp-fallback' | 'double-click-paste' | 'retry-file') => {
    const body = new FakeEl('body');
    const head = new FakeEl('head');
    const card = new FakeEl('div');
    card.setAttribute('data-testid', 'agent-input-box');
    const row = new FakeEl('div');
    const modelTrigger = new FakeEl('button');
    modelTrigger.setAttribute('data-testid', 'model-selector-trigger');
    const editor = new FakeEl('div');
    editor.setAttribute('contenteditable', 'true');

    let execCount = 0;
    let bridgeInsertCount = 0;
    let promptReads = 0;
    const promptText = '任务：Demo\n任务目录：/home/tasks/Demo\n请先阅读该目录下的 README.md 与其中的材料。';

    editor.addEventListener('paste', event => {
      if (mode !== 'async-paste' && mode !== 'double-click-paste' && mode !== 'retry-file') return;
      event.defaultPrevented = true;
      const dt = event.clipboardData as { getData: (t: string) => string };
      const pasted = dt.getData('text/plain');
      setTimeout(() => { editor.textContent += pasted; }, 15);
    });

    row.appendChild(modelTrigger);
    card.appendChild(editor);
    card.appendChild(row);
    body.appendChild(card);

    const store = new Map<string, string>();
    const docListeners = new Map<string, Listener[]>();
    const doc = {
      head,
      body,
      createElement: (tag: string) => new FakeEl(tag),
      getElementById: (id: string) => (head.children.find(c => c.id === id) ?? null),
      querySelectorAll: (sel: string) => body.querySelectorAll(sel),
      querySelector: (sel: string) => body.querySelector(sel),
      addEventListener: (type: string, fn: Listener) => {
        if (!docListeners.has(type)) docListeners.set(type, []);
        docListeners.get(type)!.push(fn);
      },
      removeEventListener: (type: string, fn: Listener) => {
        docListeners.set(type, (docListeners.get(type) ?? []).filter(item => item !== fn));
      },
      createRange: () => ({ selectNodeContents() {}, collapse() {} }),
      execCommand: (_cmd: string, _ui: boolean, val: string) => {
        execCount += 1;
        if (mode === 'async-exec') {
          setTimeout(() => { editor.textContent += val; }, 15);
          return true;
        }
        return false;
      },
    };

    const windowObj: Record<string, unknown> = {
      innerWidth: 1200,
      innerHeight: 800,
      addEventListener() {},
      removeEventListener() {},
      getSelection: () => ({ removeAllRanges() {}, addRange() {} }),
    };

    const context: Record<string, unknown> = {
      window: windowObj,
      document: doc,
      location: { pathname: mode === 'retry-file' ? '/c/demo' : '/' },
      sessionStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => { store.set(k, v); },
        removeItem: (k: string) => { store.delete(k); },
      },
      MutationObserver: class { observe() {} disconnect() {} },
      getComputedStyle: () => ({ display: 'flex', visibility: 'visible' }),
      DataTransfer: class {
        data = new Map<string, string>();
        setData(k: string, v: string) { this.data.set(k, v); }
        getData(k: string) { return this.data.get(k) ?? ''; }
      },
      ClipboardEvent: class {
        type: string;
        clipboardData: unknown;
        defaultPrevented = false;
        constructor(type: string, init: { clipboardData?: unknown }) {
          this.type = type;
          this.clipboardData = init.clipboardData;
        }
      },
      Event: class {
        type: string;
        constructor(type: string) { this.type = type; }
      },
      setTimeout,
      clearTimeout,
      setInterval,
      clearInterval,
    };
    windowObj.window = windowObj;
    windowObj.__taskmdBridge = (raw: string) => {
      const msg = JSON.parse(raw) as { id: number; action: string; payload: { text?: string } };
      const resolve = windowObj.__taskmdResolve as (id: number, ok: boolean, res: unknown) => void;
      queueMicrotask(() => {
        if (msg.action === 'getState') {
          resolve(msg.id, true, { tasks: [{ id: 'task-1', title: 'Demo', path: '/home/tasks/Demo' }], bindings: [] });
        } else if (msg.action === 'getPrompt') {
          if (mode === 'retry-file' && !promptReads++) return resolve(msg.id, false, { error: '模板为空' });
          resolve(msg.id, true, { taskId: 'task-1', prompt: promptText, marker: '/home/tasks/Demo' });
        } else if (msg.action === 'insertText') {
          bridgeInsertCount += 1;
          editor.textContent += msg.payload.text ?? '';
          resolve(msg.id, true, { inserted: true });
        } else {
          resolve(msg.id, true, {});
        }
      });
    };

    const script = buildComposerInjectionScript();
    vm.runInNewContext(script, context);
    await new Promise(r => setTimeout(r, 20));

    const pillBtn = row.querySelector('.taskmd-cp-btn')!;
    const selectDemo = async () => {
      pillBtn.dispatchEvent({ type: 'click', stopPropagation() {} });
      await new Promise(r => setTimeout(r, 10));
      const menu = body.querySelector('.taskmd-cp-menu')!;
      const itemBtn = menu.querySelectorAll('.taskmd-cp-item')[0]!;
      itemBtn.dispatchEvent({ type: 'click', stopPropagation() {} });
    };

    await selectDemo();
    if (mode === 'retry-file') {
      await new Promise(r => setTimeout(r, 15));
      const menu = body.querySelector('.taskmd-cp-menu')!;
      assert.match(menu.querySelector('[role="alert"]')!.textContent, /模板为空/);
      assert.equal(editor.textContent, '');
      menu.querySelectorAll('.taskmd-cp-item').find(b => b.textContent === '填入主会话 Prompt')!.dispatchEvent({ type: 'click', stopPropagation() {} });
    }
    if (mode === 'double-click-paste') {
      await selectDemo();
    }
    await new Promise(r => setTimeout(r, 260));

    if (mode === 'retry-file') {
      assert.equal(editor.textContent, promptText);
      const edited = editor.textContent.replace('任务：Demo', '我的说明');
      editor.textContent = edited;
      const insert = windowObj.__taskmdInsertText as (text: string, cid: string, focus: boolean, path: string) => Promise<{ reason?: string }>;
      assert.equal((await insert(promptText, 'demo', false, '/home/tasks/Demo')).reason, 'conflict');
      assert.equal(editor.textContent, edited);
    }

    // Re-injecting with a changed version replaces old pill cleanly via __taskmdCleanup
    windowObj.__taskmdComposerVersion = 'stale-version';
    vm.runInNewContext(script, context);
    assert.equal(row.querySelectorAll('[data-taskmd-composer-mount="1"]').length, 1);

    (windowObj.__taskmdCleanup as (() => void) | undefined)?.();
    return { text: editor.textContent, execCount, bridgeInsertCount, promptText };
  };

  await runScenario('retry-file');
  const pasteRes = await runScenario('async-paste');
  assert.equal(pasteRes.text, pasteRes.promptText);
  assert.equal(pasteRes.execCount, 0);
  assert.equal(pasteRes.bridgeInsertCount, 0);

  const execRes = await runScenario('async-exec');
  assert.equal(execRes.text, execRes.promptText);
  assert.equal(execRes.execCount, 1);
  assert.equal(execRes.bridgeInsertCount, 0);

  const cdpRes = await runScenario('cdp-fallback');
  assert.equal(cdpRes.text, cdpRes.promptText);
  assert.equal(cdpRes.execCount, 1);
  assert.equal(cdpRes.bridgeInsertCount, 1);

  const dblRes = await runScenario('double-click-paste');
  assert.equal(dblRes.text, dblRes.promptText);
  assert.equal(dblRes.execCount, 0);
  assert.equal(dblRes.bridgeInsertCount, 0);
  t.diagnostic('verified async paste, async execCommand, CDP fallback, and double-click dedupe');
});

test('agy prefs store persists autoOpenSidePanel and exposes API + bridge actions', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'taskmd-agy-prefs-'));
  try {
    const prefs = createAgyPrefsStore(dir);
    assert.deepEqual(prefs.get(), { autoOpenSidePanel: false });

    const files = new TaskFiles({ localDirectory: dir });
    await files.init();
    const fake = createFakeSidecarApp();
    let notified: boolean | undefined;
    const reg = registerTaskmdSidecar(fake.app, {
      files,
      ls: {
        async listConversations() { return []; },
        async getConversation() { return undefined; },
      },
      prefs,
      onPrefsChanged: next => { notified = next.autoOpenSidePanel; },
    });

    assert.deepEqual(await fake.invokeApi('/api/agy/prefs', undefined, 'GET'), { autoOpenSidePanel: false });
    assert.deepEqual(await fake.invokeApi('/api/agy/prefs', { autoOpenSidePanel: true }), { autoOpenSidePanel: true });
    assert.equal(notified, true);

    const reloaded = createAgyPrefsStore(dir);
    assert.deepEqual(reloaded.get(), { autoOpenSidePanel: true });
    assert.deepEqual(
      await handleBridgeRequest(files, 'getPrefs', {}, undefined, undefined, undefined, () => reloaded.get()),
      { autoOpenSidePanel: true },
    );

    reg.dispose();
    files.close();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('CDP bridge returns resolved task codes and session titles, and script renders bordered sidebar badges', async () => {
  const root = await mkdtemp(join(tmpdir(), 'taskmd-sidebar-badge-'));
  const homeDir = join(root, 'home');
  const dataDir = join(root, 'data');
  await mkdir(join(homeDir, 'tasks'), { recursive: true });
  const files = new TaskFiles({ localDirectory: dataDir });
  await files.init();
  try {
    await files.configure({ homeDirectory: homeDir, homeWorkspaceId: null, tasksDirectory: 'tasks' });
    const parent = await files.create({ title: 'Agentic Observability', code: 'AM0' });
    const child1 = await files.create({ title: 'Phase 1', parent: parent.task.code });
    const child2 = await files.create({ title: 'Phase 2', parent: parent.task.code });
    await files.bind(child1.task.code, 'conv-id-match');
    await files.bind(child2.task.code, 'conv-title-match');

    const ls: ConversationServiceClient = {
      async listConversations() {
        return [
          { sessionId: 'conv-id-match', running: false, archived: false, child: false, title: 'GLM Agentic 可观测性任务' },
          { sessionId: 'conv-title-match', running: false, archived: false, child: false, title: 'macOS 用 pmset 关闭休眠' },
        ];
      },
      async getConversation() { return undefined; },
    };

    const bridgeState = (await handleBridgeRequest(files, 'getState', {}, undefined, undefined, ls)) as {
      tasks: Array<{ id: string; title: string; code: string }>;
      taskCodes: Record<string, string>;
      taskTitles: Record<string, string>;
      bindings: Array<{ taskId: string; sessionId: string }>;
      sessionTitles: Record<string, string>;
    };
    assert.equal(bridgeState.taskCodes[parent.task.code], 'AM0');
    assert.equal(bridgeState.taskCodes[child1.task.code], 'AM0.1');
    assert.equal(bridgeState.taskCodes[child2.task.code], 'AM0.2');
    assert.equal(bridgeState.sessionTitles['conv-id-match'], 'GLM Agentic 可观测性任务');
    assert.equal(bridgeState.sessionTitles['conv-title-match'], 'macOS 用 pmset 关闭休眠');

    // Verify injected script renders bordered `.taskmd-sb-code` badges for both
    // ID-attributed rows (Stage 1) and title-only rows (Stage 2), and removes them on unbind/cleanup.
    type Listener = (ev: Record<string, unknown>) => void;
    class SidebarEl {
      tagName: string;
      id = '';
      className = '';
      attrs = new Map<string, string>();
      children: SidebarEl[] = [];
      parentElement: SidebarEl | null = null;
      textContent = '';
      title = '';
      rect: { left: number; top: number; right: number; bottom: number; width: number; height: number } | null = null;
      listeners = new Map<string, Listener[]>();
      constructor(tag: string) { this.tagName = tag.toUpperCase(); }
      get parentNode() { return this.parentElement; }
      get isConnected() { return true; }
      get firstChild() { return this.children[0] ?? null; }
      setAttribute(k: string, v: string) { this.attrs.set(k, v); }
      getAttribute(k: string) { return this.attrs.get(k) ?? null; }
      getClientRects() { return [this.getBoundingClientRect()]; }
      getBoundingClientRect(): { left: number; top: number; right: number; bottom: number; width: number; height: number } {
        return this.rect ?? this.parentElement?.getBoundingClientRect() ?? { left: 10, top: 80, right: 260, bottom: 110, width: 250, height: 30 };
      }
      classList = {
        add: (c: string) => { if (!this.className.split(/\s+/).includes(c)) this.className = `${this.className} ${c}`.trim(); },
        remove: (c: string) => { this.className = this.className.split(/\s+/).filter(x => x && x !== c).join(' '); },
        contains: (c: string) => this.className.split(/\s+/).includes(c),
      };
      appendChild(child: SidebarEl) {
        if (child.parentElement) child.parentElement.removeChild(child);
        child.parentElement = this;
        this.children.push(child);
        return child;
      }
      insertBefore(child: SidebarEl, ref: SidebarEl | null) {
        if (child.parentElement) child.parentElement.removeChild(child);
        child.parentElement = this;
        const idx = ref ? this.children.indexOf(ref) : -1;
        if (idx >= 0) this.children.splice(idx, 0, child);
        else this.children.push(child);
        return child;
      }
      removeChild(child: SidebarEl) {
        const idx = this.children.indexOf(child);
        if (idx >= 0) { this.children.splice(idx, 1); child.parentElement = null; }
        return child;
      }
      addEventListener(type: string, fn: Listener) {
        if (!this.listeners.has(type)) this.listeners.set(type, []);
        this.listeners.get(type)!.push(fn);
      }
      matches(selector: string): boolean {
        return selector.split(',').map(s => s.trim()).some(part => {
          if (part.startsWith('.')) return this.classList.contains(part.slice(1));
          const attrVal = part.match(/^([a-z0-9_-]*)\[([^\]=]+)="([^"]+)"\]$/i);
          if (attrVal) {
            return (!attrVal[1] || this.tagName === attrVal[1].toUpperCase()) && this.getAttribute(attrVal[2]!) === attrVal[3];
          }
          const attrSub = part.match(/^([a-z0-9_-]*)\[([^\]*=]+)\*="([^"]+)"\]$/i);
          if (attrSub) {
            const val = this.getAttribute(attrSub[2]!) ?? '';
            return (!attrSub[1] || this.tagName === attrSub[1].toUpperCase()) && val.includes(attrSub[3]!);
          }
          const attrHas = part.match(/^\[([^\]=]+)\]$/);
          if (attrHas) return this.attrs.has(attrHas[1]!);
          return this.tagName === part.toUpperCase();
        });
      }
      closest(selector: string): SidebarEl | null {
        let cur: SidebarEl | null = this;
        while (cur) {
          if (cur.matches(selector)) return cur;
          cur = cur.parentElement;
        }
        return null;
      }
      querySelectorAll(selector: string): SidebarEl[] {
        const hits: SidebarEl[] = [];
        const walk = (node: SidebarEl) => {
          for (const ch of node.children) {
            if (ch.matches(selector)) hits.push(ch);
            walk(ch);
          }
        };
        walk(this);
        return hits;
      }
      querySelector(selector: string): SidebarEl | null { return this.querySelectorAll(selector)[0] ?? null; }
    }

    const head = new SidebarEl('head');
    const body = new SidebarEl('body');
    const sidebar = new SidebarEl('aside');
    sidebar.rect = { left: 0, top: 0, right: 280, bottom: 800, width: 280, height: 800 };
    const heading = new SidebarEl('div');
    heading.textContent = 'Conversations';
    heading.rect = { left: 12, top: 16, right: 200, bottom: 36, width: 188, height: 20 };

    const row1 = new SidebarEl('a');
    row1.setAttribute('href', '/c/conv-id-match');
    row1.rect = { left: 10, top: 60, right: 260, bottom: 90, width: 250, height: 30 };
    const row1Title = new SidebarEl('span');
    row1Title.textContent = 'GLM Agentic 可观测性任务';
    row1Title.rect = { left: 16, top: 65, right: 220, bottom: 85, width: 204, height: 20 };
    row1.appendChild(row1Title);

    const row2 = new SidebarEl('div');
    row2.setAttribute('title', 'macOS 用 pmset 关闭休眠');
    row2.rect = { left: 10, top: 100, right: 260, bottom: 130, width: 250, height: 30 };
    const row2Prefix = new SidebarEl('span');
    row2Prefix.textContent = '•';
    row2Prefix.rect = { left: 14, top: 105, right: 24, bottom: 125, width: 10, height: 20 };
    const row2Btn = new SidebarEl('button');
    row2Btn.rect = { left: 26, top: 102, right: 220, bottom: 128, width: 194, height: 26 };
    const row2Inner = new SidebarEl('div');
    row2Inner.rect = { left: 26, top: 104, right: 218, bottom: 126, width: 192, height: 22 };
    const row2Title = new SidebarEl('span');
    row2Title.textContent = 'macOS 用 pmset 关闭...';
    row2Title.rect = { left: 28, top: 105, right: 215, bottom: 125, width: 187, height: 20 };
    const row2Time = new SidebarEl('span');
    row2Time.textContent = '23m';
    row2Time.rect = { left: 225, top: 105, right: 255, bottom: 125, width: 30, height: 20 };
    row2Inner.appendChild(row2Title);
    row2Btn.appendChild(row2Inner);
    row2.appendChild(row2Prefix);
    row2.appendChild(row2Btn);
    row2.appendChild(row2Time);

    sidebar.appendChild(heading);
    sidebar.appendChild(row1);
    sidebar.appendChild(row2);
    body.appendChild(sidebar);

    let currentState = bridgeState;
    const windowObj: Record<string, unknown> = {
      innerWidth: 1200,
      innerHeight: 800,
      addEventListener() {},
      removeEventListener() {},
    };
    windowObj.window = windowObj;
    windowObj.__taskmdBridge = (raw: string) => {
      const msg = JSON.parse(raw) as { id: number; action: string };
      const resolve = windowObj.__taskmdResolve as (id: number, ok: boolean, res: unknown) => void;
      queueMicrotask(() => {
        if (msg.action === 'getState') resolve(msg.id, true, currentState);
        else resolve(msg.id, true, {});
      });
    };

    const doc = {
      head,
      body,
      createElement: (tag: string) => new SidebarEl(tag),
      getElementById: (id: string) => head.children.find(c => c.id === id) ?? null,
      querySelectorAll: (sel: string) => body.querySelectorAll(sel),
      querySelector: (sel: string) => body.querySelector(sel),
      addEventListener() {},
      removeEventListener() {},
    };

    const script = buildComposerInjectionScript();
    assert.match(script, /\.taskmd-sb-code\{[^}]*border:1px solid/);
    vm.runInNewContext(script, {
      window: windowObj,
      document: doc,
      location: { pathname: '/' },
      sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      MutationObserver: class { observe() {} disconnect() {} },
      getComputedStyle: () => ({ display: 'flex', flexDirection: 'row', visibility: 'visible' }),
      setTimeout,
      clearTimeout,
      setInterval,
      clearInterval,
    });
    await new Promise(r => setTimeout(r, 25));

    // Both rows received bordered badges right before their title spans
    assert.equal(row1.children.length, 2);
    assert.equal(row1.children[0]!.className, 'taskmd-sb-code');
    assert.equal(row1.children[0]!.textContent, 'AM0.1');
    assert.equal(row1.children[1], row1Title);

    assert.equal(row2Inner.children.length, 2);
    assert.equal(row2Inner.children[0]!.className, 'taskmd-sb-code');
    assert.equal(row2Inner.children[0]!.textContent, 'AM0.2');
    assert.equal(row2Inner.children[1], row2Title);
    assert.equal(row2.querySelectorAll('[data-taskmd-sidebar-badge="1"]').length, 1);

    // Triggering notify again does not duplicate badges
    (windowObj.__taskmdNotify as () => void)();
    await new Promise(r => setTimeout(r, 25));
    assert.equal(body.querySelectorAll('[data-taskmd-sidebar-badge="1"]').length, 2);

    // Unbinding row2 removes its badge cleanly
    currentState = { ...bridgeState, bindings: [bridgeState.bindings[0]!] };
    (windowObj.__taskmdNotify as () => void)();
    await new Promise(r => setTimeout(r, 25));
    assert.equal(row1.children.length, 2);
    assert.equal(row2.querySelectorAll('[data-taskmd-sidebar-badge="1"]').length, 0);

    // Cleanup removes remaining badges
    (windowObj.__taskmdCleanup as () => void)();
    assert.equal(body.querySelectorAll('[data-taskmd-sidebar-badge="1"]').length, 0);

    // Reload safety: running before document.body exists (Page.addScriptToEvaluateOnNewDocument)
    // must not throw or permanently wedge __taskmdComposerMounted, and should boot on DOMContentLoaded.
    const docListeners = new Map<string, Array<() => void>>();
    const reloadWin: Record<string, unknown> = {
      innerWidth: 1200,
      innerHeight: 800,
      addEventListener() {},
      removeEventListener() {},
    };
    reloadWin.window = reloadWin;
    reloadWin.__taskmdBridge = (raw: string) => {
      const msg = JSON.parse(raw) as { id: number; action: string };
      const resolve = reloadWin.__taskmdResolve as (id: number, ok: boolean, res: unknown) => void;
      queueMicrotask(() => {
        if (msg.action === 'getState') resolve(msg.id, true, bridgeState);
        else resolve(msg.id, true, {});
      });
    };
    const reloadDoc: {
      head: SidebarEl | null;
      body: SidebarEl | null;
      createElement: (tag: string) => SidebarEl;
      getElementById: (id: string) => SidebarEl | null;
      querySelectorAll: (sel: string) => SidebarEl[];
      querySelector: (sel: string) => SidebarEl | null;
      addEventListener: (type: string, fn: () => void) => void;
      removeEventListener: (type: string, fn: () => void) => void;
    } = {
      head: null,
      body: null,
      createElement: (tag: string) => new SidebarEl(tag),
      getElementById: (id: string) => reloadDoc.head?.children.find(c => c.id === id) ?? null,
      querySelectorAll: (sel: string) => reloadDoc.body?.querySelectorAll(sel) ?? [],
      querySelector: (sel: string) => reloadDoc.body?.querySelector(sel) ?? null,
      addEventListener: (type: string, fn: () => void) => {
        if (!docListeners.has(type)) docListeners.set(type, []);
        docListeners.get(type)!.push(fn);
      },
      removeEventListener: (type: string, fn: () => void) => {
        docListeners.set(type, (docListeners.get(type) ?? []).filter(item => item !== fn));
      },
    };
    vm.runInNewContext(script, {
      window: reloadWin,
      document: reloadDoc,
      location: { pathname: '/' },
      sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      MutationObserver: class { observe() {} disconnect() {} },
      getComputedStyle: () => ({ display: 'flex', flexDirection: 'row', visibility: 'visible' }),
      setTimeout,
      clearTimeout,
      setInterval,
      clearInterval,
    });
    assert.equal(reloadWin.__taskmdComposerMounted, undefined);
    reloadDoc.head = head;
    reloadDoc.body = body;
    for (const fn of [...(docListeners.get('DOMContentLoaded') ?? [])]) fn();
    await new Promise(r => setTimeout(r, 25));
    assert.equal(reloadWin.__taskmdComposerMounted, true);
    assert.equal(body.querySelectorAll('[data-taskmd-sidebar-badge="1"]').length, 2);
    (reloadWin.__taskmdCleanup as () => void)();
  } finally {
    files.close();
    await rm(root, { recursive: true, force: true });
  }
});

test('DSH reference formatting, key parsing, and pending kind normalization', () => {
  assert.equal(
    formatDshSessionReference({ profile: 'desktop', sessionId: 'ses_123', title: '兼容性分析' }),
    '@dsh-session(desktop, ses_123, "兼容性分析")',
  );
  assert.equal(
    formatDshSessionReference({ profile: 'web', sessionId: 'ses_456', title: '  "quoted"\nline  ' }),
    '@dsh-session(web, ses_456, "quoted line")',
  );
  assert.equal(
    formatDshSessionReference({ profile: 'web', sessionId: 'ses_789' }),
    '@dsh-session(web, ses_789)',
  );

  const key = dshSessionKey('desktop', 'ses:abc');
  assert.equal(key, 'dsh:desktop:ses:abc');
  assert.deepEqual(parseDshSessionKey(key), { profile: 'desktop', sessionId: 'ses:abc' });
  assert.equal(parseDshSessionKey('agy-conv-1'), undefined);

  assert.equal(normalizeDshPendingKind('approval'), 'approval');
  assert.equal(normalizeDshPendingKind('plan_review'), 'plan-review');
  assert.equal(normalizeDshPendingKind('question'), 'question');
  assert.equal(normalizeDshPendingKind(''), undefined);

  // pickPreferredSessionId skips DSH sessions so clicking a task row only opens AGY sessions
  const bindingsByTask = new Map([
    ['t1', [{ sessionId: 'dsh:desktop:ses-1' }, { sessionId: 'agy-1' }]],
    ['t2', [{ sessionId: 'dsh:desktop:ses-2' }]],
  ]);
  const statuses = new Map<string, { archived?: boolean; updatedAt?: number; source?: 'agy' | 'dsh' }>([
    ['dsh:desktop:ses-1', { source: 'dsh', updatedAt: 999 }],
    ['agy-1', { source: 'agy', updatedAt: 100 }],
    ['dsh:desktop:ses-2', { source: 'dsh', updatedAt: 500 }],
  ]);
  assert.equal(pickPreferredSessionId('t1', bindingsByTask, statuses), 'agy-1');
  assert.equal(pickPreferredSessionId('t2', bindingsByTask, statuses), undefined);
});

test('createDshControlClient discovers profiles over real Unix sockets and exposes sidecar DSH + composer insert APIs', async () => {
  const root = await mkdtemp(join(process.platform === 'darwin' ? '/tmp' : tmpdir(), 'tm-dsh-'));
  const homeDir = join(root, 'home');
  const dataDir = join(root, 'data');
  const dshHome = join(root, 'dsh');
  const desktopData = join(dshHome, 'profiles', 'desktop', 'data', 'taskmd');
  const webData = join(dshHome, 'profiles', 'web', 'data', 'taskmd');
  await mkdir(join(homeDir, 'tasks'), { recursive: true });
  await mkdir(desktopData, { recursive: true });
  await mkdir(webData, { recursive: true });

  const stopDesktop = await startControlServer(desktopData, async (method, url) => {
    assert.equal(method, 'GET');
    assert.equal(url.pathname, '/v1/sessions');
    return {
      sessions: [
        {
          sessionId: 'ses-approve',
          taskCode: 'T1',
          title: '数据迁移方案',
          updatedAt: 2000,
          live: true,
          state: 'needs_approval',
          pendingKind: 'approval',
          interaction: { kind: 'approval', summary: '是否允许移动 37 个归档任务？' },
          model: 'deepseek/r1',
        },
      ],
    };
  });
  const stopWeb = await startControlServer(webData, async () => ({
    sessions: [
      {
        sessionId: 'ses-archived',
        taskCode: 'T1',
        title: '已归档会话',
        updatedAt: 1800,
        live: false,
        state: 'idle',
        archived: true,
      },
      {
        sessionId: 'ses-run',
        title: '后台兼容性扫描',
        updatedAt: 1500,
        live: true,
        blank: true,
        state: 'running',
      },
    ],
  }));

  const files = new TaskFiles({ localDirectory: dataDir });
  await files.init();
  const insertedCalls: Array<{ text: string; conversationId?: string }> = [];
  const openCalls: Array<{ profile: string; sessionId: string }> = [];

  try {
    const sockets = discoverDshSockets({ dshHome, env: {} });
    assert.deepEqual(sockets.map(s => s.profile), ['web', 'desktop']);

    const dshClient = createDshControlClient({
      dshHome,
      env: {},
      openApp: async (profile, sessionId) => {
        openCalls.push({ profile, sessionId });
        return { opened: profile === 'desktop', app: profile === 'desktop' ? 'DeepSeek Harness' : undefined };
      },
    });
    const snapshot = await dshClient.snapshot();
    assert.equal(snapshot.online, true);
    assert.deepEqual(snapshot.profiles.map(p => p.profile), ['web', 'desktop']);
    assert.equal(snapshot.sessions.length, 2);
    assert.equal(snapshot.sessions[0]!.key, 'dsh:web:ses-run');
    assert.equal(snapshot.sessions[0]!.running, true);
    assert.equal(snapshot.sessions[0]!.blank, true);
    assert.equal(snapshot.sessions[1]!.key, 'dsh:desktop:ses-approve');
    assert.equal(snapshot.sessions[1]!.pending, 'approval');
    assert.equal(snapshot.sessions[1]!.interaction?.summary, '是否允许移动 37 个归档任务？');

    const ls: ConversationServiceClient = {
      async listConversations() { return []; },
      async getConversation() { return undefined; },
    };
    const fake = createFakeSidecarApp();
    const reg = registerTaskmdSidecar(fake.app, {
      files,
      ls,
      dsh: dshClient,
      insertIntoComposer: async (text, opts) => {
        insertedCalls.push({ text, conversationId: opts?.conversationId });
        return { inserted: true };
      },
    });
    try {
      const apiSnapshot = await fake.invokeApi<DshSnapshot>('/api/dsh/sessions', {}, 'GET');
      assert.equal(apiSnapshot.online, true);
      assert.equal(apiSnapshot.sessions.length, 2);

      const openRes = await fake.invokeApi<{ opened: boolean; app?: string }>('/api/dsh/open', {
        profile: 'desktop',
        sessionId: 'ses-approve',
      });
      assert.equal(openRes.opened, true);
      assert.deepEqual(openCalls, [{ profile: 'desktop', sessionId: 'ses-approve' }]);

      const insertRes = await fake.invokeApi<{ inserted: boolean }>('/api/agy/composer/insert', {
        text: '@dsh-session(desktop, ses-approve, "数据迁移方案")',
        conversationId: 'conv-current',
      });
      assert.equal(insertRes.inserted, true);
      assert.deepEqual(insertedCalls, [{
        text: '@dsh-session(desktop, ses-approve, "数据迁移方案")',
        conversationId: 'conv-current',
      }]);
    } finally {
      reg.dispose();
    }
  } finally {
    await stopDesktop();
    await stopWeb();
    files.close();
    await rm(root, { recursive: true, force: true });
  }
});

test('AgyOutlinePane renders cross-agent DSH attention cards, running rows, and reference/open actions', async () => {
  const taskId = 'T8';
  const task: Task = {
    title: '任务物理归档与编号稳定性',
    code: taskId,
    parent: null,
    order: 0,
    archived: false,
    body: '设计文档',
  };
  const record: TaskRecord = { task, version: 'v1', path: '/tmp/tasks/T8' };
  const state: State = {
    settings: { homeDirectory: '/tmp', homeWorkspaceId: null, tasksDirectory: 'tasks' },
    tasks: [record],
    diagnostics: [],
  };
  const port: TaskPort = {
    async getState() { return state; },
    async configure() { return state; },
    async readTask() { return record; },
    async createTask() { return record; },
    async updateTask() { return record; },
    async deleteTask() { return []; },
    async readAttachment() { throw new TaskError('not_found', 'missing'); },
    subscribe() { return () => {}; },
  };
  const openedAgy: string[] = [];
  const agyStatuses = new Map([
    ['conv-agy-1', { sessionId: 'conv-agy-1', running: true, title: '归档方案设计', updatedAt: Date.now() - 120_000 }],
  ]);
  const sessions: SessionCapability = {
    async list() {
      return [{ taskId, sessionId: 'conv-agy-1', createdAt: new Date().toISOString() }];
    },
    statuses() {
      return { get: () => agyStatuses, subscribe: () => () => {} };
    },
    async open(id) { openedAgy.push(id); },
    async bind() {},
    async unbind() {},
    async workspaces() { return []; },
  };

  const insertedRefs: string[] = [];
  const openedDsh: Array<{ profile: string; sessionId: string }> = [];
  const snapshot: DshSnapshot = {
    online: true,
    profiles: [{ profile: 'desktop', online: true }, { profile: 'web', online: true }],
    checkedAt: Date.now(),
    sessions: [
      {
        key: 'dsh:desktop:ses-mig',
        profile: 'desktop',
        sessionId: 'ses-mig',
        taskId,
        title: '数据迁移方案',
        live: true,
        running: false,
        pending: 'approval',
        pendingKind: 'approval',
        interaction: { kind: 'approval', summary: '是否允许将 37 个已归档任务移动到新目录？' },
        state: 'needs_approval',
        updatedAt: Date.now() - 30_000,
      },
      {
        key: 'dsh:web:ses-unbound',
        profile: 'web',
        sessionId: 'ses-unbound',
        title: '临时分析会话',
        live: true,
        running: true,
        state: 'running',
        updatedAt: Date.now() - 60_000,
      },
    ],
  };
  const dsh: DshCapability = {
    get: () => snapshot,
    subscribe: () => () => {},
    async refresh() {},
    async open(profile, sessionId) {
      openedDsh.push({ profile, sessionId });
      return { opened: true, app: 'DeepSeek Harness' };
    },
    async insertReference(text) {
      insertedRefs.push(text);
      return { inserted: true };
    },
  };

  let renderer: ReactTestRenderer | undefined;
  try {
    await act(async () => {
      renderer = create(createElement(AgyOutlinePane, { port, sessions, dsh, sessionId: 'conv-agy-1' }));
      await new Promise(resolve => setTimeout(resolve, 10));
    });

    const text = (node: ReactTestInstance): string =>
      node.children.map(child => (typeof child === 'string' ? child : text(child))).join('');
    const fullText = text(renderer!.root);

    assert.match(fullText, /等你处理/);
    assert.match(fullText, /数据迁移方案/);
    assert.match(fullText, /等待审批/);
    assert.match(fullText, /是否允许将 37 个已归档任务移动到新目录？/);
    assert.match(fullText, /正在运行/);
    assert.match(fullText, /归档方案设计/);
    assert.match(fullText, /临时分析会话/);
    assert.match(fullText, /DSH · desktop/);
    assert.match(fullText, /DSH · web/);

    const buttons = renderer!.root.findAllByType('button');
    const refButtons = buttons.filter(btn => text(btn).trim() === '引用');
    assert.ok(refButtons.length >= 2, 'Expected reference buttons on both attention card and running DSH row');

    await act(async () => {
      refButtons[0]!.props.onClick();
      await new Promise(resolve => setTimeout(resolve, 10));
    });
    assert.deepEqual(insertedRefs, ['@dsh-session(desktop, ses-mig, "数据迁移方案")']);
    assert.equal(renderer!.root.findAll(node => node.props.role === 'status').length, 0);

    const openDshBtn = buttons.find(btn => text(btn).includes('前往 DSH 处理'));
    assert.ok(openDshBtn);
    await act(async () => {
      openDshBtn!.props.onClick();
      await new Promise(resolve => setTimeout(resolve, 10));
    });
    assert.deepEqual(openedDsh, [{ profile: 'desktop', sessionId: 'ses-mig' }]);
    assert.equal(renderer!.root.findAll(node => node.props.role === 'status').length, 0);

    const agyRunningBtn = buttons.find(btn => text(btn).includes('归档方案设计'));
    assert.ok(agyRunningBtn);
    await act(async () => {
      agyRunningBtn!.props.onClick();
      await new Promise(resolve => setTimeout(resolve, 10));
    });
    assert.deepEqual(openedAgy, ['conv-agy-1']);
  } finally {
    renderer?.unmount();
  }
});

test('composer injection script exposes __taskmdInsertText with conversation scoping and deduplication', async () => {
  const script = buildComposerInjectionScript();
  assert.doesNotThrow(() => new Function(script));
  assert.match(script, /window\.__taskmdInsertText/);

  let inputValue = '请对比';
  const fakeInput = {
    tagName: 'TEXTAREA',
    isConnected: true,
    disabled: false,
    readOnly: false,
    get value() { return inputValue; },
    set value(v: string) { inputValue = v; },
    closest: () => null,
    getClientRects: () => [{ width: 200, height: 40 }],
    focus() {},
    setSelectionRange() {},
    dispatchEvent() {},
  };
  const fakePane = {
    isConnected: true,
    getAttribute: (name: string) => (name === 'data-cascade-id' ? 'conv-target' : null),
    closest: () => null,
    getClientRects: () => [{ width: 600, height: 600 }],
    querySelectorAll: () => [fakeInput],
  };

  const win: Record<string, unknown> = {
    innerWidth: 1200,
    innerHeight: 800,
    HTMLTextAreaElement: { prototype: {} },
    HTMLInputElement: { prototype: {} },
    addEventListener() {},
    removeEventListener() {},
  };
  win.window = win;
  win.__taskmdBridge = (raw: string) => {
    const msg = JSON.parse(raw) as { id: number };
    const resolve = win.__taskmdResolve as (id: number, ok: boolean, res: unknown) => void;
    queueMicrotask(() => resolve(msg.id, true, {}));
  };

  const doc = {
    head: { appendChild() {} },
    body: {
      querySelectorAll: () => [],
      querySelector: () => null,
      addEventListener() {},
      removeEventListener() {},
    },
    hidden: false,
    hasFocus: () => false,
    createElement: () => ({ id: '', textContent: '' }),
    getElementById: () => null,
    querySelectorAll: (sel: string) => (
      sel === '[data-cascade-id]'
        ? [fakePane]
        : sel.includes('textarea')
          ? [fakeInput]
          : []
    ),
    querySelector: () => null,
    addEventListener() {},
    removeEventListener() {},
  };

  const intervals = new Set<ReturnType<typeof setInterval>>();
  const trackInterval: typeof setInterval = ((fn: () => void, ms?: number) => {
    const id = setInterval(fn, ms);
    intervals.add(id);
    return id;
  }) as typeof setInterval;
  const untrackInterval: typeof clearInterval = ((id: ReturnType<typeof setInterval>) => {
    intervals.delete(id);
    clearInterval(id);
  }) as typeof clearInterval;

  try {
    vm.runInNewContext(script, {
      window: win,
      document: doc,
      Event: class { constructor(public type: string) {} },
      location: { pathname: '/c/conv-target', search: '' },
      sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      MutationObserver: class { observe() {} disconnect() {} },
      getComputedStyle: () => ({ visibility: 'visible' }),
      setTimeout,
      clearTimeout,
      setInterval: trackInterval,
      clearInterval: untrackInterval,
    });

    const insertFn = win.__taskmdInsertText as (
      text: string,
      expectedCid: string,
      requireFocus: boolean,
    ) => Promise<{ inserted: boolean; matched?: boolean; alreadyPresent?: boolean; reason?: string }>;

    const mismatch = await insertFn('@dsh-session(desktop, ses-1)', 'conv-other', false);
    assert.deepEqual({ ...mismatch }, { inserted: false, matched: false, reason: 'conversation_mismatch' });

    const notFocused = await insertFn('@dsh-session(desktop, ses-1)', '', true);
    assert.deepEqual({ ...notFocused }, { inserted: false, matched: false, reason: 'not_focused' });

    const ok = await insertFn('@dsh-session(desktop, ses-1, "测试")', 'conv-target', false);
    assert.deepEqual({ ...ok }, { inserted: true, matched: true });
    assert.equal(inputValue, '请对比 @dsh-session(desktop, ses-1, "测试") ');

    const dedup = await insertFn('@dsh-session(desktop, ses-1, "测试")', 'conv-target', false);
    assert.deepEqual({ ...dedup }, { inserted: true, matched: true, alreadyPresent: true });
    assert.equal(inputValue, '请对比 @dsh-session(desktop, ses-1, "测试") ');
  } finally {
    if (typeof win.__taskmdCleanup === 'function') (win.__taskmdCleanup as () => void)();
    for (const id of intervals) clearInterval(id);
  }
});

test('buildDshSessionRecap groups turns, detects hasMore, deduplicates files, and collab prompts include task code', () => {
  const recap = buildDshSessionRecap('web', 'ses-42', {
    title: '兼容性分析',
    model: 'openai/gpt-6.3-astra',
    reasoningEffort: 'high',
    lastSeq: 12,
    touchedFiles: ['src/files.ts', 'src/codes.ts', 'src/files.ts', ''],
    records: [
      { seq: 1, role: 'user', text: '第 1 轮提问' },
      { seq: 2, role: 'assistant', text: '第 1 轮回答' },
      { seq: 3, role: 'user', text: '第 2 轮提问' },
      { seq: 4, role: 'tool', tool: 'Read', text: '{"path":"src/files.ts"}' },
      { seq: 5, role: 'tool', tool: 'Read', text: 'ok line 1' },
      { seq: 6, role: 'assistant', text: '第 2 轮回答' },
      { seq: 7, role: 'user', text: '第 3 轮提问' },
      { seq: 8, role: 'tool', tool: 'Bash', text: '{"cmd":"npm test"}' },
      { seq: 9, role: 'tool', tool: 'Bash', text: 'ok 116 passed' },
      { seq: 10, role: 'assistant', text: '阶段分析' },
      { seq: 11, role: 'assistant', text: '最终结论：已完成验证。' },
    ],
  }, 2);

  assert.equal(recap.hasMore, true);
  assert.equal(recap.turns.length, 2);
  assert.deepEqual(recap.touchedFiles, ['src/files.ts', 'src/codes.ts']);
  assert.equal(recap.turns[0]?.userText, '第 2 轮提问');
  assert.equal(recap.turns[0]?.toolCount, 1);
  assert.equal(recap.turns[1]?.userText, '第 3 轮提问');
  assert.equal(recap.turns[1]?.toolCount, 1);
  assert.equal(recap.turns[1]?.assistantText, '阶段分析\n\n最终结论：已完成验证。');

  assert.equal(COLLAB_ACTIONS.length, 5);
  for (const action of COLLAB_ACTIONS) {
    const prompt = buildCollabPrompt(action.id, { code: 'T8', title: '任务物理归档' });
    assert.match(prompt, /dsh-collab/);
    assert.match(prompt, /T8（任务物理归档）/);
  }

  assert.deepEqual(
    splitRecapFilePath('/Users/lmh/Library/CloudStorage/GoogleDrive/tasks/dsh-collab/SKILL.md'),
    { head: '/Users/lmh/Library/CloudStorage/GoogleDrive/tasks', tail: '/dsh-collab/SKILL.md' },
  );
  assert.deepEqual(
    splitRecapFilePath('/Users/lmh/repo/src/agy/dsh-recap.tsx', '/Users/lmh/repo'),
    { head: 'src', tail: '/agy/dsh-recap.tsx' },
  );
  assert.deepEqual(
    splitRecapFilePath('/a/b/very-long-folder-name-exceeding-limit/target.ts'),
    { head: '/a/b/very-long-folder-name-exceeding-limit', tail: '/target.ts' },
  );
});

test('sidecar exposes /api/dsh/preview over Unix socket and /api/tasks/reveal with trusted path', async () => {
  const root = await mkdtemp(join(process.platform === 'darwin' ? '/tmp' : tmpdir(), 'tm-recap-'));
  const home = join(root, 'home');
  const local = join(root, 'local');
  const dshHome = join(root, 'dsh');
  const webSockDir = join(dshHome, 'profiles', 'web', 'data', 'taskmd');
  await mkdir(home, { recursive: true });
  await mkdir(local, { recursive: true });
  await mkdir(webSockDir, { recursive: true });

  const requestedPaths: string[] = [];
  const stopWeb = await startControlServer(webSockDir, async (method, url) => {
    requestedPaths.push(`${method} ${url.pathname}${url.search}`);
    if (method === 'GET' && url.pathname === '/v1/sessions/ses-9/messages') {
      return {
        profile: 'web',
        sessionId: 'ses-9',
        title: '归档方案评估',
        model: 'openai/gpt-6.3-astra',
        lastSeq: 8,
        touchedFiles: ['src/core/files.ts'],
        records: [
          { seq: 1, role: 'user', text: '检查编号复用逻辑' },
          { seq: 2, role: 'assistant', text: '已核实编号扫描范围。' },
        ],
      };
    }
    return { sessions: [] };
  });

  const files = new TaskFiles({ localDirectory: local, pollIntervalMs: 60_000 });
  const revealedPaths: string[] = [];
  let registration: { bumpRevision(): void; dispose(): void } | undefined;
  try {
    await files.init();
    await files.configure({ homeDirectory: home, homeWorkspaceId: null, tasksDirectory: 'tasks' });
    const created = await files.create({ title: '归档验证', code: 'T12' });

    const dshClient = createDshControlClient({ dshHome, env: {} });
    const fake = createFakeSidecarApp();
    registration = registerTaskmdSidecar(fake.app, {
      files,
      ls: { async listConversations() { return []; }, async getConversation() { return undefined; } },
      dsh: dshClient,
      revealPath: async targetPath => { revealedPaths.push(targetPath); },
    });

    const recap = await fake.invokeApi<DshSessionRecap>('/api/dsh/preview', {
      profile: 'web',
      sessionId: 'ses-9',
      turns: 3,
    }, 'POST');

    assert.equal(recap.title, '归档方案评估');
    assert.deepEqual(recap.touchedFiles, ['src/core/files.ts']);
    assert.equal(recap.turns.length, 1);
    assert.equal(recap.turns[0]?.assistantText, '已核实编号扫描范围。');
    assert.equal(recap.hasMore, false);
    assert.ok(requestedPaths.some(p => p.includes('/v1/sessions/ses-9/messages') && p.includes('n=4') && p.includes('view=compact')));

    const revealed = await fake.invokeApi<{ revealed: boolean; path: string }>(
      '/api/tasks/reveal',
      { id: created.task.code },
      'POST',
    );
    assert.equal(revealed.revealed, true);
    assert.equal(revealed.path, created.path);
    assert.deepEqual(revealedPaths, [created.path]);
  } finally {
    registration?.dispose();
    files.close();
    await stopWeb();
    await rm(root, { recursive: true, force: true });
  }
});

test('AgyOutlinePane supports task right-click collab menu and restrained DSH session recap', async () => {
  const taskId = 'T8';
  const task: Task = {
    title: '任务物理归档与编号稳定性',
    code: taskId,
    parent: null,
    order: 0,
    archived: false,
    body: '正文内容',
  };
  const record: TaskRecord = { task, version: 'v1', path: '/tmp/tasks/T8' };
  const state: State = {
    settings: { homeDirectory: '/tmp', homeWorkspaceId: null, tasksDirectory: 'tasks' },
    tasks: [record],
    diagnostics: [],
  };

  const archivedCalls: Array<{ id: string; changes: TaskChanges }> = [];
  const revealedIds: string[] = [];
  const port: TaskPort = {
    async getState() { return state; },
    async configure() { return state; },
    async readTask() { return record; },
    async createTask() { return record; },
    async updateTask(id, changes) {
      archivedCalls.push({ id, changes });
      return { ...record, task: { ...record.task, ...changes } };
    },
    async deleteTask() { return [taskId]; },
    async readAttachment() { throw new Error('unused'); },
    subscribe() { return () => {}; },
  };
  const sessions: SessionCapability = {
    async list() { return []; },
    statuses() { return { get: () => new Map(), subscribe: () => () => {} }; },
    async open() {},
    async bind() {},
    async unbind() {},
    async workspaces() { return []; },
  };

  const insertedTexts: string[] = [];
  const previewCalls: Array<{ profile: string; sessionId: string; turns?: number }> = [];
  const snapshot: DshSnapshot = {
    online: true,
    profiles: [{ profile: 'web', online: true }],
    checkedAt: Date.now(),
    sessions: [
      {
        key: 'dsh:web:ses-done',
        profile: 'web',
        sessionId: 'ses-done',
        taskId,
        title: '兼容性分析',
        model: 'openai/gpt-6.3-astra',
        live: true,
        running: true,
        state: 'running',
        updatedAt: Date.now() - 45_000,
      },
    ],
  };

  const dsh: DshCapability = {
    get: () => snapshot,
    subscribe: () => () => {},
    async refresh() {},
    async open() { return { opened: false, message: '请切到 DSH Web' }; },
    async preview(profile, sessionId, turns) {
      previewCalls.push({ profile, sessionId, turns });
      return {
        profile,
        sessionId,
        title: '兼容性分析',
        model: 'openai/gpt-6.3-astra',
        touchedFiles: ['src/core/files.ts', 'src/core/codes.ts'],
        turns: [
          { userText: '先看下扫描边界', assistantText: '旧目录扫描会跳过普通归档。', toolCount: 2, lastSeq: 4 },
          { userText: '给出最终迁移结论', assistantText: '结论：保留 `.task.json` UUID，并在 `codes.ts` 保留已归档代号。', toolCount: 3, lastSeq: 9 },
        ],
        requestedTurns: turns ?? 3,
        hasMore: (turns ?? 3) <= 3,
      };
    },
    async insertReference(text) {
      insertedTexts.push(text);
      return { inserted: true };
    },
  };

  let renderer: ReactTestRenderer | undefined;
  try {
    await act(async () => {
      renderer = create(createElement(AgyOutlinePane, {
        port,
        sessions,
        dsh,
        revealTask: async id => {
          revealedIds.push(id);
          return { revealed: true, path: record.path };
        },
      }));
      await new Promise(resolve => setTimeout(resolve, 10));
    });

    const textOf = (node: ReactTestInstance): string =>
      node.children.map(child => (typeof child === 'string' ? child : textOf(child))).join('');

    // 1. Trigger right-click context menu on the task row.
    const row = renderer!.root.find(node =>
      node.type === 'div' && typeof node.props.className === 'string' && node.props.className.includes('taskmd-outline-row'),
    );
    await act(async () => {
      row.props.onContextMenu({ preventDefault() {}, clientX: 40, clientY: 60 });
    });

    const menuText = textOf(renderer!.root);
    assert.match(menuText, /与 DSH 协作/);
    assert.match(menuText, /双方独立出方案/);
    assert.match(menuText, /委派 DSH 实现/);

    const dualDesignBtn = renderer!.root.findAllByType('button').find(btn => textOf(btn).trim() === '双方独立出方案');
    assert.ok(dualDesignBtn);
    await act(async () => {
      dualDesignBtn!.props.onClick();
      await new Promise(resolve => setTimeout(resolve, 10));
    });
    assert.equal(insertedTexts.length, 1);
    assert.match(insertedTexts[0]!, /使用 dsh-collab 技能.*T8（任务物理归档与编号稳定性）/);
    assert.equal(renderer!.root.findAll(node => node.props.role === 'status').length, 0);

    // Re-open menu and test Finder reveal + Archive.
    await act(async () => {
      row.props.onContextMenu({ preventDefault() {}, clientX: 40, clientY: 60 });
    });
    const revealBtn = renderer!.root.findAllByType('button').find(btn => textOf(btn).includes('显示'));
    assert.ok(revealBtn);
    await act(async () => {
      revealBtn!.props.onClick();
      await new Promise(resolve => setTimeout(resolve, 10));
    });
    assert.deepEqual(revealedIds, [taskId]);

    await act(async () => {
      row.props.onContextMenu({ preventDefault() {}, clientX: 40, clientY: 60 });
    });
    const archiveBtn = renderer!.root.findAllByType('button').find(btn => textOf(btn).trim() === '归档');
    assert.ok(archiveBtn);
    await act(async () => {
      archiveBtn!.props.onClick();
      await new Promise(resolve => setTimeout(resolve, 10));
    });
    assert.deepEqual(archivedCalls, [{ id: taskId, changes: { archived: true } }]);
    assert.equal(renderer!.root.findAll(node => node.props.role === 'status').length, 0);

    // 2. Click the DSH session row to open the restrained recap panel.
    const dshSessionBtn = renderer!.root.findAllByType('button').find(btn => textOf(btn).includes('兼容性分析'));
    assert.ok(dshSessionBtn);
    await act(async () => {
      dshSessionBtn!.props.onClick();
      await new Promise(resolve => setTimeout(resolve, 10));
    });

    assert.equal(previewCalls.length, 1);
    assert.deepEqual(previewCalls[0], { profile: 'web', sessionId: 'ses-done', turns: 3 });

    const recapText = textOf(renderer!.root);
    assert.match(recapText, /改动文件 · 2/);
    assert.match(recapText, /保留.*UUID/);
    assert.match(recapText, /更早对话 · 1 轮/);
    assert.match(recapText, /加载更早对话/);

    // Verify scroll container exists with recap-open layout.
    const recapShell = renderer!.root.find(node =>
      node.type === 'div' && typeof node.props.className === 'string' && node.props.className.includes('is-recap-open'),
    );
    assert.ok(recapShell);
    const scrollArea = renderer!.root.find(node =>
      node.type === 'div' && typeof node.props.className === 'string' && node.props.className.includes('taskmd-recap-scroll'),
    );
    assert.ok(scrollArea);

    // Load more turns & reference session from recap footer.
    const loadMoreBtn = renderer!.root.findAllByType('button').find(btn => textOf(btn).trim() === '加载更早对话');
    assert.ok(loadMoreBtn);
    await act(async () => {
      loadMoreBtn!.props.onClick();
      await new Promise(resolve => setTimeout(resolve, 10));
    });
    assert.equal(previewCalls.length, 2);
    assert.equal(previewCalls[1]?.turns, 8);

    const refSessionBtn = renderer!.root.findAllByType('button').find(btn => textOf(btn).trim() === '引用会话');
    assert.ok(refSessionBtn);
    await act(async () => {
      refSessionBtn!.props.onClick();
      await new Promise(resolve => setTimeout(resolve, 10));
    });
    assert.equal(insertedTexts.at(-1), '@dsh-session(web, ses-done, "兼容性分析")');

    // Return to outline.
    const backBtn = renderer!.root.findAllByType('button').find(btn => textOf(btn).includes('← 返回'));
    assert.ok(backBtn);
    await act(async () => {
      backBtn!.props.onClick();
    });
    assert.match(textOf(renderer!.root), /任务物理归档与编号稳定性/);
  } finally {
    renderer?.unmount();
  }
});

test('composer injection script auto-opens Taskmd side panel on new draft conversations and resets across navigation', async () => {
  const winListeners = new Map<string, Array<() => void>>();
  const location = { pathname: '/', search: '' };
  let toggleClicks = 0;
  let tabClicks = 0;
  let expanded = false;
  let hasComposer = true;

  const toggleBtn = {
    getAttribute(name: string) {
      return name === 'aria-expanded' ? String(expanded) : null;
    },
    click() {
      toggleClicks += 1;
      expanded = !expanded;
    },
  };

  const tabBtn = {
    click() {
      tabClicks += 1;
      location.search = '?tab=sidecar__taskmd%2Ftaskmd__%2F';
    },
  };

  const editor = {
    isConnected: true,
    closest: () => null,
    getClientRects: () => [{ width: 100, height: 24 }],
    getAttribute: (name: string) => (name === 'contenteditable' ? 'true' : null),
  };

  const doc = {
    hidden: false,
    head: { appendChild() {} },
    body: {
      querySelectorAll: () => [],
      querySelector: () => null,
    },
    createElement: () => ({ id: '', textContent: '', setAttribute() {}, appendChild() {}, style: {} }),
    getElementById: () => null,
    querySelectorAll: (sel: string) => {
      if (hasComposer && sel.includes('[contenteditable="true"]')) return [editor];
      return [];
    },
    querySelector: (sel: string) => {
      if (sel === 'button[data-testid="toggle-aux-sidebar"]') return toggleBtn;
      if (sel === 'button[data-tab-id="sidecar__taskmd/taskmd__/"]') return expanded ? tabBtn : null;
      if (hasComposer && sel.includes('model-selector-trigger')) return editor;
      return null;
    },
    addEventListener() {},
    removeEventListener() {},
  };

  const windowObj: Record<string, unknown> = {
    innerWidth: 1200,
    innerHeight: 800,
    addEventListener(type: string, fn: () => void) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type)!.push(fn);
    },
    removeEventListener(type: string, fn: () => void) {
      winListeners.set(type, (winListeners.get(type) ?? []).filter(item => item !== fn));
    },
  };
  windowObj.window = windowObj;
  windowObj.__taskmdBridge = (raw: string) => {
    const msg = JSON.parse(raw) as { id: number; action: string };
    const resolve = windowObj.__taskmdResolve as (id: number, ok: boolean, res: unknown) => void;
    queueMicrotask(() => {
      if (msg.action === 'getPrefs') resolve(msg.id, true, { autoOpenSidePanel: true });
      else if (msg.action === 'getState') resolve(msg.id, true, { tasks: [], bindings: [] });
      else resolve(msg.id, true, {});
    });
  };

  const context: Record<string, unknown> = {
    window: windowObj,
    document: doc,
    location,
    URLSearchParams,
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    MutationObserver: class { observe() {} disconnect() {} },
    getComputedStyle: () => ({ display: 'flex', visibility: 'visible' }),
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  };

  const script = buildComposerInjectionScript();
  vm.runInNewContext(script, context);
  try {
    await new Promise(r => setTimeout(r, 30));

    // Initial draft view opens sidebar and clicks Taskmd tab once.
    assert.equal(toggleClicks, 1);
    assert.equal(tabClicks, 1);
    assert.equal(expanded, true);

    // Manually collapsing on the same draft view does not get overridden on popstate/refresh.
    expanded = false;
    location.search = '';
    for (const fn of winListeners.get('popstate') ?? []) fn();
    await new Promise(r => setTimeout(r, 20));
    assert.equal(toggleClicks, 1);
    assert.equal(tabClicks, 1);

    // Navigating to an existing conversation opens for that cid and resets the draft guard.
    location.pathname = '/c/conv-1';
    for (const fn of winListeners.get('popstate') ?? []) fn();
    await new Promise(r => setTimeout(r, 20));
    assert.equal(toggleClicks, 2);
    assert.equal(tabClicks, 2);

    // Navigating back to a new draft conversation opens again.
    expanded = false;
    location.search = '';
    location.pathname = '/';
    for (const fn of winListeners.get('popstate') ?? []) fn();
    await new Promise(r => setTimeout(r, 20));
    assert.equal(toggleClicks, 3);
    assert.equal(tabClicks, 3);

    // Non-conversation page without composer does not auto-open even after resetting via another cid.
    location.pathname = '/c/conv-2';
    for (const fn of winListeners.get('popstate') ?? []) fn();
    expanded = false;
    location.search = '';
    hasComposer = false;
    location.pathname = '/settings';
    for (const fn of winListeners.get('popstate') ?? []) fn();
    await new Promise(r => setTimeout(r, 20));
    assert.equal(toggleClicks, 3);
    assert.equal(tabClicks, 3);
  } finally {
    (windowObj.__taskmdCleanup as (() => void) | undefined)?.();
  }
});
