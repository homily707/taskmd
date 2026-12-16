import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createDshAdapters, unwrap, type DshAdapterScope, type TaskmdRemote } from '../src/adapters/dsh.js';
import { TaskError } from '../src/types.js';
import { TaskFiles } from '../src/core/files.js';
import { taskTool } from '../src/dsh/tools.js';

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
  const files = new TaskFiles({ localDirectory: join(root, 'local') });
  try {
    await files.init();
    await files.configure({ homeDirectory: home, homeWorkspaceId: 'home', tasksDirectory: 'tasks' });
    const api = {
      state: () => files.state(), read: (id: string) => files.read(id), create: (input: Parameters<TaskFiles['create']>[0]) => files.create(input),
      configure: (settings: Parameters<TaskFiles['configure']>[0]) => files.configure(settings),
      update: (...args: Parameters<TaskFiles['update']>) => files.update(...args), removeTask: (...args: Parameters<TaskFiles['remove']>) => files.remove(...args),
      attachment: (...args: Parameters<TaskFiles['attachment']>) => files.attachment(...args), bindings: (id?: string) => files.bindings(id),
      bind: (...args: Parameters<TaskFiles['bind']>) => files.bind(...args), unbind: (...args: Parameters<TaskFiles['unbind']>) => files.unbind(...args), touch: (id: string) => files.touch(id),
    };
    const tool = taskTool(api);
    const execute = (args: Record<string, unknown>) => tool.execute(args as never, { signal: new AbortController().signal } as never);
    const record = await execute({ action: 'create', title: 'Agent-created', body: 'Context' }) as any;
    assert.equal((await files.read(record.task.id)).task.body, 'Context');
    // read/update/list are removed from the Agent tool surface; the Agent edits files directly.
    const actions = ((tool.parameters as any).properties.action as { enum: string[] }).enum;
    assert.deepEqual([...actions].sort(), ['attachment', 'bind', 'bindings', 'configure', 'create', 'delete', 'unbind']);
    await assert.rejects(execute({ action: 'read', taskId: record.task.id }), /invalid arguments/i);
    await assert.rejects(execute({ action: 'update', taskId: record.task.id, changes: { body: 'x' } }), /invalid arguments/i);
    await assert.rejects(execute({ action: 'list' }), /invalid arguments/i);
    // Delete works without expectedVersion by using the current content hash.
    const deleted = await execute({ action: 'delete', taskId: record.task.id }) as any;
    assert.deepEqual(deleted.deleted, [record.task.id]);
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
