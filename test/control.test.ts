import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { lstat, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { request } from 'node:http';
import { TaskFiles } from '../src/core/files.js';
import { controlHandler, type Controller, type Services } from '../src/dsh/control.js';
import { startControlServer } from '../src/dsh/control-server.js';

async function fixture(t: TestContext) {
  const root = await mkdtemp('/tmp/taskmd-control-');
  const home = join(root, 'home');
  const directory = join(root, 'data');
  await mkdir(home);
  const files = new TaskFiles({ localDirectory: directory, bindingsDirectory: directory, runtime: 'dsh', profile: 'web' });
  t.after(async () => {
    files.close();
    assert.match(resolve(root), /^\/tmp\/taskmd-control-[\w-]+$/);
    await rm(root, { recursive: true, force: true });
  });
  await files.init();
  await files.configure({ homeDirectory: home, homeWorkspaceId: null, tasksDirectory: 'tasks' });
  const task = await files.create({ title: '测试 task', code: 'T7' });
  const actions: string[] = [];
  const state = { cursor: -1, running: false, active: true, pendingInput: [] as string[] };
  const controller: Controller = {
    async list() { return { items: [{ sessionId: 's', running: true, agentAvailable: true, updatedAt: 12, cwd: home,
      projections: { asOfSeq: 5, values: { title: 'example', modelSelection: { next: { provider: 'p', model: 'm' } } } } }] }; },
    async state() { return { ...state }; },
    async create() { actions.push('create'); return { sessionId: 's' }; },
    async resolveAgent() { return { agent: { model: { select(m) { actions.push(`select ${m.model}`); } } } }; },
    async prompt(req) { actions.push(`${req.mode} ${req.content[0].text} ${req.requestId}`); state.cursor += 5; state.running = true; },
    async wait(req) {
      actions.push(`wait ${req.timeoutMs} ${req.afterSeq}`);
      return { reason: state.pendingInput.length ? 'input-required' : state.running ? 'timeout' : 'idle', state, output: { records: [] } };
    },
    async events() { return { cursor: 4, hasMore: false, records: [{ event: { time: 1, type: 'user/message', seq: 4, data: { content: [{ type: 'text', text: 'hello' }] } } }] }; },
    async fork() { return { sessionId: 'child' }; },
    cancel() { actions.push('cancel'); return { accepted: true }; },
  };
  const services: Services = {
    controller, profile: 'web', models: async () => [{ provider: 'p', model: 'm', efforts: ['high'] }],
    validateModel: async () => {}, workspaces: () => [{ id: 'w', cwd: home, title: 'test' }],
    changes: () => undefined, interaction: () => undefined,
  };
  const handler = controlHandler(files, services);
  const call = (method: string, path: string, body: unknown = {}) => handler(method, new URL(`/v1/${path}`, 'http://localhost'), body, new AbortController().signal);
  return { files, task, actions, state, call, controller, services, home, directory, handler };
}

test('meta reports the saved Home workspace ID without inferring it from the directory', async t => {
  const { files, call, home } = await fixture(t);
  for (const homeWorkspaceId of [null, 'w', 'stale']) {
    await files.configure({ homeDirectory: home, homeWorkspaceId, tasksDirectory: 'tasks' });
    assert.equal((await call('GET', 'meta') as { homeWorkspaceId: string | null }).homeWorkspaceId, homeWorkspaceId);
  }
});

test('create validates inputs before side effects, binds before admission and keeps the original cursor for retries', async t => {
  const { actions, call, home, files } = await fixture(t);
  const model = { provider: 'p', model: 'm', reasoningEffort: 'high' };
  const input = { cwd: home, task: 't7', prompt: 'hello', model, idempotencyKey: 'k' };
  for (const change of [{ task: 'missing' }, { model: { ...model, reasoningEffort: 'bad' } }, { workspaceId: 'ws' }, { prompt: '' }, { title: 'no' }]) {
    await assert.rejects(call('POST', 'sessions', { ...input, ...change }));
  }
  assert.deepEqual(actions, []);
  const [first, second] = await Promise.all([call('POST', 'sessions', input), call('POST', 'sessions', input)]);
  assert.deepEqual(first, second);
  assert.deepEqual(first, { sessionId: 's', requestId: 'k', baseSeq: -1, state: 'accepted', taskCode: 'T7', bound: true });
  assert.equal(await files.mainTaskCode('s'), 'T7');
  await assert.rejects(call('POST', 'sessions', { ...input, prompt: 'different' }), { code: 'request_conflict' });
  for (let i = 0; i < 2; i++) assert.deepEqual(await call('POST', 'sessions/s/messages', { prompt: 'go', idempotencyKey: 'next' }),
    { sessionId: 's', requestId: 'next', baseSeq: 4, state: 'accepted' });
  assert.deepEqual(actions, ['create', 'select m', 'queue hello k', 'queue go next']);
});

test('a partially created session survives a failed prompt without repeating creation on retry', async t => {
  const { controller, call, actions } = await fixture(t);
  controller.prompt = async () => { throw new Error('failed'); };
  for (let i = 0; i < 2; i++) await assert.rejects(call('POST', 'sessions', { workspaceId: 'w', prompt: 'test', idempotencyKey: 'one' }),
    { code: 'partially_applied', details: { sessionId: 's', taskCode: undefined, bound: false } });
  assert.deepEqual(actions, ['create']);
});

test('only explicitly stored codes match, ignoring case, and forks start unbound', async t => {
  const { task, call, files } = await fixture(t);
  for (const ref of ['00000000-0000-4000-8000-000000000001', task.path]) {
    await assert.rejects(call('POST', 'bindings', { task: ref, sessionId: 's' }), { code: 'invalid_request' });
    await assert.rejects(call('GET', `sessions?task=${encodeURIComponent(ref)}`), { code: 'invalid_request' });
  }
  const noCode = await files.create({ title: 'No stored code', code: 'OLD' });
  const metadata = join(noCode.path, '.task.json');
  const raw = JSON.parse(await readFile(metadata, 'utf8'));
  delete raw.code;
  await writeFile(metadata, JSON.stringify(raw));
  await assert.rejects(call('GET', 'sessions?task=T1'), { code: 'task_not_found' });
  assert.deepEqual(await call('POST', 'bindings', { task: 't7', sessionId: 's' }), { sessionId: 's', taskCode: 'T7', bound: true });
  const filter = await call('GET', 'sessions?task=t7') as { task: object; sessions: { sessionId: string; taskCode: string }[] };
  assert.deepEqual(filter.task, { code: 'T7', title: task.task.title, path: task.path });
  assert.deepEqual(filter.sessions.map(s => [s.sessionId, s.taskCode]), [['s', 'T7']]);
  assert.deepEqual(await call('POST', 'sessions/s/fork'), { parentSessionId: 's', sessionId: 'child' });
  assert.equal(await files.mainTaskCode('s'), 'T7');
  assert.equal(await files.mainTaskCode('child'), undefined);
  const compact = await call('GET', 'sessions/s/messages?view=compact') as { taskCode: string; model: string; records: unknown[] };
  assert.equal(compact.taskCode, 'T7');
  assert.equal(compact.model, 'p/m');
  assert.deepEqual(compact.records, [{ seq: 4, role: 'user', text: 'hello' }]);
  assert.deepEqual(await call('DELETE', 'bindings', { task: 'T7', sessionId: 's' }), { sessionId: 's', taskCode: 'T7', unbound: true });
  assert.deepEqual(await files.mainSessions(), []);
});

test('ambiguous task codes fail lookup, bind and launch before session creation', async t => {
  const { call, files, home, actions } = await fixture(t);
  const copy = await files.create({ title: 'Copy', code: 'Other' });
  await writeFile(join(copy.path, '.task.json'), JSON.stringify({ code: 't7', order: 1, archived: false }));
  await assert.rejects(call('GET', 'sessions?task=T7'), { code: 'duplicate_code' });
  await assert.rejects(call('POST', 'bindings', { task: 't7', sessionId: 's' }), { code: 'duplicate_code' });
  await assert.rejects(call('POST', 'sessions', { task: 'T7', cwd: home }), { code: 'duplicate_code' });
  assert.deepEqual(actions, []);
});

test('a bind replaces both previous links while namesake sessions in another profile stay distinct', async t => {
  const { call, files, home, directory } = await fixture(t);
  const foreign = new TaskFiles({ localDirectory: join(directory, 'desktop'), runtime: 'dsh', profile: 'desktop', bindingsDirectory: directory });
  t.after(() => foreign.close());
  await foreign.init();
  await foreign.configure({ homeDirectory: home, homeWorkspaceId: null, tasksDirectory: 'tasks' });
  await foreign.bindMain('T7', 's');
  const local = await call('GET', 'sessions') as { sessions: { sessionId: string; taskCode?: string }[] };
  assert.deepEqual(local.sessions.map(s => [s.sessionId, s.taskCode]), [['s', undefined]]);
  assert.deepEqual((await call('GET', 'sessions?task=T7') as { sessions: unknown[] }).sessions, []);
  await files.create({ title: 'Other task', code: 'T8' });
  await call('POST', 'bindings', { task: 'T8', sessionId: 's' });
  assert.equal(await foreign.mainTaskCode('s'), 'T7');
  await call('POST', 'bindings', { task: 't7', sessionId: 's' });
  assert.equal(await files.mainTaskCode('s'), 'T7');
  assert.equal(await foreign.mainTaskCode('s'), undefined);
  assert.deepEqual(await files.mainSessions('T8'), []);
});

test('binding fails closed for unavailable, archived or unverified local targets', async t => {
  const { call, files, controller, services } = await fixture(t);
  await files.bindMain('T7', 'existing');
  services.archivedSessionIds = () => ['archived'];
  await assert.rejects(call('POST', 'bindings', { task: 'T7', sessionId: 'archived' }), { code: 'session_archived' });
  controller.state = async () => { throw new Error('session not found'); };
  await assert.rejects(call('POST', 'bindings', { task: 'T7', sessionId: 'missing' }), { code: 'session_unavailable' });
  await assert.rejects(call('POST', 'bindings', { task: 'T7', sessionId: 's', replace: ['owner'] }), { code: 'invalid_request' });
  assert.equal(await files.mainTaskCode('existing'), 'T7');
});

test('create replaces an existing owner once and an idempotent retry never reclaims it', async t => {
  const { call, files, actions, home } = await fixture(t);
  await files.bindMain('T7', 'previous');
  const launch = () => call('POST', 'sessions', { cwd: home, task: 'T7', prompt: 'hello', idempotencyKey: 'race' });
  const first = await launch();
  assert.equal(await files.mainTaskCode('previous'), undefined);
  assert.equal(await files.mainTaskCode('s'), 'T7');
  await files.bindMain('T7', 'next');
  assert.deepEqual(await launch(), first);
  assert.equal(await files.mainTaskCode('next'), 'T7');
  assert.deepEqual(actions, ['create', 'queue hello race']);
});

test('sessions hides archived, side, subagent and unbound blank sessions without reporting archived bindings as unavailable', async t => {
  const { call, controller, files, services } = await fixture(t);
  await files.create({ title: '已归档会话', code: 'T91' });
  await files.create({ title: '不存在的会话', code: 'T92' });
  await files.bindMain('T91', 's-archived');
  await files.bindMain('T92', 's-deleted');
  await files.bindMain('T7', 's-bound-blank');
  controller.list = async () => ({
    items: [
      { sessionId: 's', running: false, agentAvailable: true, updatedAt: 50, cwd: '/tmp', projections: { asOfSeq: 3, values: { title: 'Active' } } },
      { sessionId: 's-archived', running: false, agentAvailable: false, updatedAt: 40, cwd: '/tmp', projections: { asOfSeq: 2, values: { title: 'Archived' } } },
      { sessionId: 's-side', origin: 'side', running: false, agentAvailable: true, updatedAt: 30, cwd: '/tmp' },
      { sessionId: 's-sub', origin: 'subagent', running: true, agentAvailable: true, updatedAt: 25, cwd: '/tmp' },
      { sessionId: 's-unbound-blank', blank: true, running: false, agentAvailable: false, updatedAt: 20, cwd: '/tmp' },
      { sessionId: 's-bound-blank', blank: true, running: false, agentAvailable: true, updatedAt: 15, cwd: '/tmp', projections: { asOfSeq: 0, values: {} } },
    ],
  });
  services.archivedSessionIds = () => ['s-archived'];

  const all = await call('GET', 'sessions') as { sessions: { sessionId: string; blank?: boolean }[] };
  assert.deepEqual(all.sessions.map(s => [s.sessionId, s.blank]), [['s', undefined], ['s-bound-blank', true]]);

  const forTask = async (code: string) => {
    const result = await call('GET', `sessions?task=${code}`) as { sessions: { sessionId: string; state: string; blank?: boolean }[] };
    return result.sessions.map(s => [s.sessionId, s.state, s.blank]);
  };
  assert.deepEqual(await forTask('t7'), [['s-bound-blank', 'idle', true]]);
  assert.deepEqual(await forTask('T91'), []);
  assert.deepEqual(await forTask('T92'), [['s-deleted', 'unavailable', undefined]]);
});

test('wait forwards the cursor, distinguishes plan reviews and never cancels on timeout', async t => {
  const { call, actions, state, services } = await fixture(t);
  state.running = true;
  for (const kind of ['approval', 'question', 'plan-review', 'other', '']) {
    state.pendingInput = kind ? [kind === 'plan-review' ? 'question' : kind] : [];
    services.interaction = () => kind === 'plan-review' ? { kind, summary: 'Review plan' } : undefined;
    const value = await call('GET', 'sessions/s/wait?timeoutMs=20&afterSeq=3') as { state: string; reason: string };
    assert.equal(value.state, kind ? `needs_${kind.replace('-', '_')}` : 'running');
    assert.equal(value.reason, kind ? 'input-required' : 'timeout');
  }
  assert.deepEqual(actions, Array(5).fill('wait 20 3'));
  await call('POST', 'sessions/s/cancel');
  assert.equal(actions.at(-1), 'cancel');
});

test('owner-only local HTTP server rejects malformed bodies, protects active sockets and closes on unload', async t => {
  const { directory, handler } = await fixture(t);
  const socketPath = join(directory, 'control.sock');
  const stop = await startControlServer(directory, handler);
  try {
    assert.equal((await lstat(socketPath)).mode & 0o777, 0o600);
    await assert.rejects(startControlServer(directory, handler), /in use/);
    function invoke(method: string, path: string, body = '') {
      return new Promise<number>((done, fail) => {
        const req = request({ method, socketPath, path, agent: false }, res => { res.resume(); done(res.statusCode!); });
        req.on('error', fail);
        req.end(body);
      });
    }
    assert.equal(await invoke('GET', '/v1/meta'), 200);
    assert.equal(await invoke('POST', '/v1/sessions', '{'), 400);
    assert.equal(await invoke('POST', '/v1/sessions', 'a'.repeat(1024 * 1024 + 1)), 413);
    assert.equal(await invoke('GET', '/v1/sessions/s/cancel'), 400);
  } finally { await stop(); }
  await assert.rejects(lstat(socketPath), { code: 'ENOENT' });
  await writeFile(socketPath, 'do not remove');
  await assert.rejects(startControlServer(directory, handler), /Refusing/);
  assert.equal(await readFile(socketPath, 'utf8'), 'do not remove');
});
