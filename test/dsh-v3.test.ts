import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createDshAdapters, unwrap, type DshAdapterScope, type TaskmdRemote } from '../src/adapters/dsh.js';
import { TaskError, type TaskSessionBinding } from '../src/types.js';
import { TaskFiles } from '../src/core/files.js';
import { TYPERT_REMOTE } from '../src/dsh/remote.js';
import { taskTool } from '../src/dsh/tools.js';

test('compiled Host parameter names match the client gateway fields', async () => {
  // DSH reflects the shipped JavaScript. esbuild can rename a parameter even with keepNames.
  const { default: Host } = await import(new URL('../lib/index.js', import.meta.url).href);
  for (const descriptor of TYPERT_REMOTE.descriptors) {
    const method = Host.prototype[descriptor.method];
    const params = Function.prototype.toString.call(method).match(/\(([^)]*)\)/)?.[1];
    const expected = descriptor.parameters.map(p => p.wire);
    if (['read', 'update', 'removeTask', 'attachment', 'bind', 'unbind', 'bindings'].includes(descriptor.method)) {
      assert.equal(expected[0], 'code', descriptor.id);
    }
    if (descriptor.cancellation) expected.push('signal');
    assert.deepEqual(params?.split(',').map(name => name.trim()).filter(Boolean), expected, descriptor.id);
  }
});

test('status source marks forks and subagents as child sessions', async () => {
  const remote = {
    bind: async () => ({ ok: true, value: undefined }),
    bindings: async () => ({ ok: true, value: [] }),
  } as unknown as TaskmdRemote;
  const scope: DshAdapterScope = {
    get: name => {
      if (name === 'remote.taskmd') return remote;
      if (name === 'sessions') return {
        list: {
          getSnapshot: () => ({
            phase: 'ready',
            byId: {
              root: { displayTitle: 'Root' },
              fork: { displayTitle: 'Fork', parentId: 'root' },
              sub: { displayTitle: 'Sub', origin: 'subagent' },
              side: { displayTitle: 'Side', origin: 'side' },
            },
          }),
          subscribe: () => () => {},
        },
      };
      return undefined;
    },
    uiWorkspace: { openSession() {} },
    remote: {} as DshAdapterScope['remote'],
  };
  const adapters = createDshAdapters(scope, new AbortController());
  try {
    const statuses = adapters.sessions.statuses!().get();
    assert.equal(statuses.get('root')?.child, undefined);
    assert.equal(statuses.get('fork')?.child, true);
    assert.equal(statuses.get('sub')?.child, true);
    assert.equal(statuses.get('side')?.child, true);
  } finally {
    adapters.clear();
  }
});

test('DSH distinguishes an unreachable catalog, deleted owner, archived owner and a different profile', () => {
  let phase = 'loading';
  const list = { getSnapshot: () => ({ phase, byId: {} }), subscribe: () => () => {} };
  const services: Record<string, unknown> = {
    'remote.taskmd': {}, sessions: { list },
    'uiSession.sessionStatus': { getSnapshot: () => new Map([['old', { running: true }]]), subscribe: () => () => {} },
    workspaces: { list: { getSnapshot: () => ({ archivedSessionIds: ['archived'] }), subscribe: () => () => {} } },
  };
  const adapters = createDshAdapters({
    get: key => services[key], uiWorkspace: { openSession() {} }, remote: {} as DshAdapterScope['remote'],
  }, new AbortController());
  const rows = ['old', 'gone', 'archived', 'foreign'].map((id): TaskSessionBinding => ({
    taskId: id, sessionId: id, runtime: 'dsh',
    profile: id === 'foreign' ? 'desktop' : 'web', local: id !== 'foreign',
  }));
  const source = adapters.sessions.statuses!();
  assert.deepEqual([...source.get(rows).keys()], ['archived']);
  phase = 'ready';
  const known = source.get(rows);
  assert.equal(known.get('archived')?.archived, true);
  assert.equal(known.get('old')?.missing, true);
  assert.equal(known.get('gone')?.missing, true);
  assert.equal(known.has('foreign'), false);
  adapters.clear();
});

test('DSH writes the code and session directly and opens without any timestamp write', async () => {
  const calls: unknown[][] = [];
  const remote = {
    async bind(...args: unknown[]) {
      calls.push(args);
      return { ok: true };
    },
    async bindings() { return { ok: true, value: [{ code: 'T7', sessionId: 'target', runtime: 'dsh', profile: 'web', local: true }] }; },
  };
  const adapters = createDshAdapters({
    get: key => key === 'remote.taskmd' ? remote : undefined,
    uiWorkspace: { openSession(id) { calls.push(['open', id]); } }, remote: {} as DshAdapterScope['remote'],
  }, new AbortController());
  const before = adapters.store.getSnapshot();
  await adapters.sessions.bind('T7', 'target');
  assert.deepEqual(calls, [['T7', 'target']]);
  assert.equal((await adapters.sessions.list())[0].taskId, 'T7');
  assert.ok(adapters.store.getSnapshot() > before);
  const revision = adapters.store.getSnapshot();
  await adapters.sessions.open('target');
  assert.deepEqual(calls.at(-1), ['open', 'target']);
  assert.equal(adapters.store.getSnapshot(), revision);
  adapters.clear();
});

test('file conflicts retain business error code and latest version', async () => {
  await assert.rejects(unwrap(Promise.resolve({ ok: false, error: Object.assign(new Error('conflict'), { code: 'taskmd/file-error', details: { code: 'version_conflict', details: { latestVersion: 'new' } } }) })), error => {
    assert.ok(error instanceof TaskError);
    assert.equal(error.code, 'version_conflict');
    assert.deepEqual(error.details, { latestVersion: 'new' });
    return true;
  });
});

test('Agent tool exposes create/delete/bindings while read/update/list stay file-based', async () => {
  const root = await mkdtemp(join(tmpdir(), 'taskmd-tool-'));
  const home = join(root, 'home');
  await mkdir(home);
  const files = new TaskFiles({ localDirectory: join(root, 'local'), bindingsDirectory: join(root, 'machine'), runtime: 'dsh', profile: 'web' });
  try {
    await files.init();
    await files.configure({ homeDirectory: home, homeWorkspaceId: 'home', tasksDirectory: 'tasks' });
    const api = {
      state: () => files.state(), read: (code: string) => files.read(code), create: (input: Parameters<TaskFiles['create']>[0]) => files.create(input),
      configure: (settings: Parameters<TaskFiles['configure']>[0]) => files.configure(settings),
      update: (...args: Parameters<TaskFiles['update']>) => files.update(...args), removeTask: (...args: Parameters<TaskFiles['remove']>) => files.remove(...args),
      attachment: files.attachment.bind(files), bindings: files.mainSessions.bind(files),
      bind: files.bindMain.bind(files), unbind: files.unbindMain.bind(files),
    };
    const tool = taskTool(api);
    const execute = (args: Record<string, unknown>) => tool.execute(args as never, { signal: new AbortController().signal } as never);
    const record = await execute({ action: 'create', title: 'Agent-created', body: 'Context', summary: '摘要' }) as any;
    assert.equal((await files.state()).tasks[0].task.body, 'Context');
    assert.equal('id' in record.task, false);
    assert.equal(record.task.summary, '摘要');
    assert.ok(record.task.code);
    assert.deepEqual(await files.mainSessions(), []);
    // read/update/list are removed from the Agent tool surface; the Agent edits files directly.
    const actions = ((tool.parameters as any).properties.action as { enum: string[] }).enum;
    assert.deepEqual([...actions].sort(), ['attachment', 'bind', 'bindings', 'configure', 'create', 'delete', 'unbind']);
    await assert.rejects(execute({ action: 'read', code: record.task.code }), /invalid arguments/i);
    await assert.rejects(execute({ action: 'update', code: record.task.code, changes: { body: 'x' } }), /invalid arguments/i);
    await assert.rejects(execute({ action: 'list' }), /invalid arguments/i);
    assert.equal('taskId' in (tool.parameters as any).properties, false);
    await assert.rejects(execute({ action: 'bind', sessionId: 'owner' }), /code/i);
    await execute({ action: 'bind', code: record.task.code, sessionId: 'owner' });
    await execute({ action: 'bind', code: record.task.code, sessionId: 'other' });
    const owners = await execute({ action: 'bindings', code: record.task.code }) as any;
    assert.deepEqual(owners, [{ code: record.task.code, sessionId: 'other', local: true, runtime: 'dsh', profile: 'web' }]);
    const child = await execute({ action: 'create', title: 'Subtask', parent: record.task.code }) as any;
    assert.equal(child.task.parent, record.task.code);
    assert.equal(child.task.code, `${record.task.code}.1`);
    const attachment = await execute({ action: 'attachment', code: record.task.code, href: 'README.md' }) as any;
    assert.equal(attachment.content, 'Context');
    assert.deepEqual(await files.mainSessions(), owners);
    await execute({ action: 'delete', code: child.task.code });
    // Delete works without expectedVersion by using the current content hash.
    const deleted = await execute({ action: 'delete', code: record.task.code }) as any;
    assert.deepEqual(deleted.deleted, [record.task.code]);
    assert.equal((await files.state()).tasks.length, 0);
  } finally {
    files.close();
    assert.ok(root.startsWith(join(tmpdir(), 'taskmd-tool-')));
    await rm(root, { recursive: true, force: true });
  }
});

test('session status reads the 0.3 uiSession.sessionStatus service by name', () => {
  const remote = { bindings: async () => ({ ok: true, value: [] }) } as unknown as TaskmdRemote;
  const status = new Map([['root', { running: true, completionUnread: true }]]);
  const statusStore = { getSnapshot: () => status, subscribe: () => () => {} };
  const list = { getSnapshot: () => ({ phase: 'ready', byId: { root: { displayTitle: 'Root' } }, projectionsBySession: {} }), subscribe: () => () => {} };
  const scope: DshAdapterScope = {
    get: name => {
      if (name === 'remote.taskmd') return remote;
      if (name === 'sessions') return { list };
      if (name === 'uiSession.sessionStatus') return statusStore;
      if (name === 'uiSession') {
        // DSH 0.3's context guard: reading the dotted service off the facade
        // throws unless the plugin declared it in inject.
        return { get sessionStatus(): never { throw new Error('cannot get property "uiSession.sessionStatus" without inject'); } };
      }
      if (name === 'workspaces') return { list: { getSnapshot: () => ({ items: [], archivedSessionIds: [] }), subscribe: () => () => {} } };
      return undefined;
    },
    uiWorkspace: { openSession() {} },
    remote: {} as DshAdapterScope['remote'],
  };
  const adapters = createDshAdapters(scope, new AbortController());
  try {
    const source = adapters.sessions.statuses!();
    const result = source.get();
    assert.equal(result.get('root')?.running, true);
    assert.equal(result.get('root')?.fresh, true);
    assert.equal(result.get('root')?.title, 'Root');
    assert.equal(typeof source.subscribe(() => {}), 'function');
  } finally {
    adapters.clear();
  }
});
