import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { controlWorkspaces } from '../src/dsh/workspaces.js';

const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url));
interface Call { method: string; path: string; query: Record<string, string>; body?: unknown }

async function fixture(t: TestContext) {
  // Leave room for the profile name on macOS (104 byte sockaddr_un.sun_path).
  const root = await mkdtemp('/tmp/dshctl-');
  const calls: Call[] = [];
  const servers: ReturnType<typeof createServer>[] = [];
  t.after(async () => {
    await Promise.all(servers.map(server => new Promise<void>(done => server.close(() => done()))));
    assert.match(resolve(root), /^\/tmp\/dshctl-[\w-]+$/);
    await rm(root, { recursive: true, force: true });
  });
  async function listen(profile: string, reply: (call: Call) => unknown) {
    const dir = join(root, 'profiles', profile, 'data/taskmd');
    await mkdir(dir, { recursive: true });
    const server = createServer(async (req, res) => {
      let data = '';
      req.setEncoding('utf8');
      for await (const chunk of req) data += chunk;
      const url = new URL(req.url!, 'http://localhost');
      const call: Call = { method: req.method!, path: url.pathname, query: Object.fromEntries(url.searchParams), body: data ? JSON.parse(data) : undefined };
      calls.push(call);
      const result = await reply(call);
      if (result === undefined) return res.destroy();
      res.writeHead(result && typeof result === 'object' && 'error' in result ? 400 : 200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(result));
    });
    servers.push(server);
    await new Promise<void>((done, fail) => server.once('error', fail).listen(join(dir, 'control.sock'), done));
  }
  function run(args: string[], profile = '', stdin = '') {
    return new Promise<{ code: number; out: string; err: string }>((done, fail) => {
      const env = { ...process.env, DSH_HOME: root, DSH_PROFILE: profile, DSH_PROFILE_DIR: '' };
      const proc = execFile(process.execPath, ['--import', 'tsx', cli, ...args], { env, timeout: 10_000 }, (error, out, err) => {
        if (error && typeof error.code !== 'number') return fail(error);
        done({ code: Number(error?.code ?? 0), out: out.trim(), err: err.trim() });
      });
      proc.stdin!.end(stdin);
    });
  }
  return { root, calls, listen, run };
}

test('profile discovery prefers web, falls back to desktop and honors explicit selection', async t => {
  const { listen, run } = await fixture(t);
  const missing = await run(['meta', '--json']);
  assert.equal(missing.code, 1);
  assert.equal(JSON.parse(missing.err).error.code, 'dsh_not_running');
  const meta = (profile: string) => ({ profile, pid: 1, workspaces: [{ id: 'ws' }], models: [{ provider: 'p', model: 'm', efforts: ['low'] }] });
  await listen('desktop', () => meta('desktop'));
  assert.deepEqual(JSON.parse((await run(['--json', 'meta'])).out), meta('desktop'));
  assert.equal((await run(['meta', '--profile', 'web'])).code, 1);
  await listen('web', () => meta('web'));
  assert.match((await run(['meta'])).out, /profile=web[\s\S]+p\/m  low/);
  assert.match((await run(['meta'], 'desktop')).out, /profile=desktop/);
  assert.match((await run(['--profile', 'desktop', 'meta'], 'web')).out, /profile=desktop/);
  assert.equal((await run(['meta', '--profile', 'missing'])).code, 1);
});

test('create and send preserve prompts, cwd, model, task and request keys', async t => {
  const { root, calls, listen, run } = await fixture(t);
  await listen('desktop', () => ({ sessionId: 's', baseSeq: -1 }));
  const created = await run(['create', '--json', '--cwd', '..', '--task', 'Task-A', '--model', 'p/org/m', '--reasoning-effort', 'high',
    '--request-id', 'once', '--agent-preset', 'agent', '--prompt-file', '-'], '', '你好\nline two\n');
  assert.equal(created.code, 0, created.err);
  assert.deepEqual(JSON.parse(created.out), { sessionId: 's', baseSeq: -1 });
  assert.deepEqual(calls[0], { method: 'POST', path: '/v1/sessions', query: {}, body: {
    task: 'Task-A', cwd: resolve('..'), model: { provider: 'p', model: 'org/m', reasoningEffort: 'high' },
    idempotencyKey: 'once', agentPreset: 'agent', prompt: '你好\nline two\n',
  } });
  const file = join(root, 'prompt');
  await writeFile(file, 'follow up');
  assert.equal((await run(['send', 's', '--prompt-file', file, '--request-id', 'twice', '--mode', 'queue'])).code, 0);
  assert.deepEqual(calls[1], { method: 'POST', path: '/v1/sessions/s/messages', query: {}, body: { prompt: 'follow up', idempotencyKey: 'twice', mode: 'queue' } });
  assert.equal((await run(['create', '--workspace-id', 'ws', '--task', 'T7.1'])).code, 0);
  assert.deepEqual(calls[2].body, { workspaceId: 'ws', task: 'T7.1' });
});

test('create and ask default to the Home workspace and pin the profile before posting', async t => {
  const { root, calls, listen, run } = await fixture(t);
  const homeDirectory = join(root, 'Home link');
  await symlink(root, homeDirectory);
  const home = await realpath(root);
  const workspaces = controlWorkspaces({
    list: () => [{ id: 'unrelated', title: 'Other', defaultEnvironmentId: 'e1' }, { id: 'home', title: 'Home', defaultEnvironmentId: 'e2' }],
    environments: { mainDirectory: id => id === 'e2' ? home : resolve('.') },
  });
  let first = true;
  await listen('desktop', async ({ path, method }) => {
    if (path === '/v1/meta') {
      if (first) {
        first = false;
        await listen('web', () => assert.fail('changed profile after Home lookup'));
      }
      return { profile: 'desktop', homeDirectory, workspaces };
    }
    if (method === 'POST') return { state: 'accepted', requestId: 'r', sessionId: 's', baseSeq: -1 };
    if (path.endsWith('/wait')) return { state: 'idle', lastSeq: 3 };
    return { records: turn('r'), lastSeq: 3 };
  });
  const result = await run(['ask', '--prompt', 'hello', '--request-id', 'r', '--json']);
  assert.equal(result.code, 0, result.err);
  assert.equal(JSON.parse(result.out).profile, 'desktop');
  assert.equal((await run(['create', '--profile', 'desktop'])).code, 0);
  assert.deepEqual(calls.map(c => c.path), ['/v1/meta', '/v1/sessions', '/v1/sessions/s/wait', '/v1/sessions/s/messages', '/v1/meta', '/v1/sessions']);
  assert.deepEqual(calls[1].body, { workspaceId: 'home', prompt: 'hello', idempotencyKey: 'r' });
  assert.deepEqual(calls[5].body, { workspaceId: 'home' });
});

test('saved Home ID disambiguates shared directories for create and ask', async t => {
  const { root, calls, listen, run } = await fixture(t);
  const cwd = await realpath(root);
  const workspaces = [{ id: 'other', cwd }, { id: 'home', cwd }];
  await listen('web', ({ method }) => method === 'GET'
    ? { profile: 'web', homeDirectory: root, homeWorkspaceId: 'home', workspaces }
    : { sessionId: 's', state: 'accepted', baseSeq: -1, requestId: 'r' });
  assert.equal((await run(['create'])).code, 0);
  assert.equal((await run(['ask', '--request-id', 'r', '--prompt', 'go', '--timeout', '0'])).code, 124);
  assert.deepEqual(calls.filter(c => c.method === 'POST').map(c => c.body),
    [{ workspaceId: 'home' }, { workspaceId: 'home', prompt: 'go', idempotencyKey: 'r' }]);
});

test('stale or conflicting Home ID never falls back to a unique path match', async t => {
  const { root, calls, listen, run } = await fixture(t);
  const cwd = await realpath(root);
  const workspaces = [{ id: 'other', cwd }, { id: 'moved', cwd: resolve('.') }];
  const ids = ['deleted', 'moved', null];
  await listen('web', ({ method }) => method === 'GET'
    ? { profile: 'web', homeDirectory: cwd, homeWorkspaceId: ids.shift(), workspaces }
    : { sessionId: 's' });
  for (const args of [['create'], ['ask', '--prompt', 'go']]) {
    const result = await run([...args, '--json']);
    assert.equal(result.code, 1);
    assert.equal(JSON.parse(result.err).error.code, 'home_workspace_unresolved');
  }
  assert.deepEqual(calls.map(c => c.method), ['GET', 'GET']);
  assert.equal((await run(['create', '--json'])).code, 0);
  assert.deepEqual(calls.at(-1)?.body, { workspaceId: 'other' });
});

test('explicit workspace overrides cwd for both commands without a Home lookup', async t => {
  const { calls, listen, run } = await fixture(t);
  await listen('web', () => ({ sessionId: 's', state: 'accepted', baseSeq: -1, requestId: 'r' }));
  const location = ['--workspace-id', 'chosen', '--cwd', './nonexistent'];
  assert.equal((await run(['create', ...location])).code, 0);
  assert.equal((await run(['ask', ...location, '--request-id', 'r', '--prompt', 'go', '--timeout', '0'])).code, 124);
  assert.deepEqual(calls.map(c => c.body), [{ workspaceId: 'chosen' }, { workspaceId: 'chosen', prompt: 'go', idempotencyKey: 'r' }]);
});

test('control metadata preserves DSH 0.3 paths and handles an absent registry', () => {
  assert.deepEqual(controlWorkspaces(undefined), []);
  assert.deepEqual(controlWorkspaces({ list: () => [{ id: 'w', title: 'Home', path: '/home' }] }),
    [{ id: 'w', title: 'Home', cwd: '/home' }]);
});

test('missing, unmatched and ambiguous Home never issue a write', async t => {
  const { root, calls, listen, run } = await fixture(t);
  const cwd = await realpath(root);
  const entries = [
    { homeDirectory: '', workspaces: [] },
    { homeDirectory: cwd, workspaces: [{ id: 'other', cwd: resolve('.') }] },
    { homeDirectory: cwd, workspaces: controlWorkspaces({
      list: () => [{ id: 'a', title: 'A', defaultEnvironmentId: 'missing', path: cwd }],
    }) },
    { homeDirectory: cwd, workspaces: controlWorkspaces({
      list: () => ['a', 'b'].map(id => ({ id, title: id, defaultEnvironmentId: `env-${id}` })),
      environments: { mainDirectory: () => cwd },
    }) },
  ];
  await listen('web', () => ({ profile: 'web', ...entries.shift() }));
  for (const args of [['ask', '--prompt', 'go'], ['create'], ['create'], ['ask', '--prompt', 'go']]) {
    const result = await run([...args, '--json']);
    assert.equal(result.code, 1);
    assert.match(JSON.parse(result.err).error.code, /^home_/);
  }
  assert.deepEqual(calls.map(c => c.path), Array(4).fill('/v1/meta'));
});

test('task filters, bindings and session actions use the right HTTP verbs and paths', async t => {
  const { calls, listen, run } = await fixture(t);
  await listen('web', () => ({ sessions: [{ sessionId: 's', taskCode: 'T7', state: 'running', lastSeq: 42 }] }));
  assert.match((await run(['sessions', '--task', 't7'])).out, /sessionId=s.*taskCode=T7.*lastSeq=42/);
  assert.deepEqual(calls[0].query, { task: 't7' });
  for (const args of [['bind', 'T7', 's'], ['unbind', 't7', 's'], ['fork', 's'], ['cancel', 's']]) {
    assert.equal((await run(args)).code, 0);
  }
  assert.deepEqual(calls.map(c => [c.method, c.path, c.body]), [
    ['GET', '/v1/sessions', undefined], ['POST', '/v1/bindings', { task: 'T7', sessionId: 's' }],
    ['DELETE', '/v1/bindings', { task: 't7', sessionId: 's' }], ['POST', '/v1/sessions/s/fork', undefined], ['POST', '/v1/sessions/s/cancel', undefined],
  ]);
});

test('wait passes cursors and milliseconds, distinguishes human input and timeout without cancelling', async t => {
  const { calls, listen, run } = await fixture(t);
  await listen('web', call => {
    const state = call.path.split('/')[3];
    return state === 'running' ? { state, reason: 'timeout' } : { state };
  });
  for (const [state, code] of Object.entries({ idle: 0, running: 124, needs_approval: 2, needs_question: 2, needs_plan_review: 2 })) {
    const r = await run(['wait', state, '--after-seq', '-1', '--timeout', '0.5', '--json']);
    assert.equal(r.code, code, r.err);
    assert.equal(JSON.parse(r.out).state, state);
  }
  assert.equal(calls.length, 5);
  for (const call of calls) {
    assert.equal(call.method, 'GET');
    assert.match(call.path, /\/wait$/);
    assert.deepEqual(call.query, { afterSeq: '-1', timeoutMs: '500' });
  }
});

test('read preserves JSON, displays plain answers and compact records, and narrows full events', async t => {
  const { calls, listen, run } = await fixture(t);
  const record = { seq: 12, type: 'tool/result', data: { text: 'ok' } };
  await listen('web', ({ query }) => ({ sessionId: 's', touchedFiles: ['a.ts'], lastSeq: 13,
    records: query.view === 'full' ? [record] : query.view === 'compact' ? [{ seq: 12, role: 'tool', tool: 'write', text: 'ok', truncated: true }] : [{ seq: 13, role: 'assistant', text: 'done' }],
  }));
  assert.equal((await run(['read', 's', '--last'])).out, 'done');
  const compact = await run(['read', 's', '--profile', 'web', '--after-seq', '8', '--view', 'compact', '--max-chars', '100']);
  assert.match(compact.out, /a\.ts[\s\S]+seq 12.*write: ok.*truncated/);
  assert.match(compact.out, /dshctl --profile web read s --seq 12 --view full/);
  assert.deepEqual(calls[1].query, { scope: 'after-seq', afterSeq: '8', view: 'compact', maxChars: '100' });
  const full = await run(['read', 's', '--seq', '12', '--view', 'full', '--include-thinking', '--json']);
  assert.deepEqual(JSON.parse(full.out).records, [record]);
  assert.deepEqual(calls[2].query, { scope: 'seq', fromSeq: '12', toSeq: '12', view: 'full', includeThinking: '1' });
  await run(['read', 's', '--seq', '0..12']);
  assert.deepEqual(calls[3].query, { scope: 'seq', view: 'dialogue', fromSeq: '0', toSeq: '12' });
  await run(['read', 's', '--tail', '2']);
  assert.deepEqual(calls[4].query, { scope: 'tail', n: '2', view: 'dialogue' });
});

test('invalid command combinations fail locally and return structured errors', async t => {
  const { calls, listen, run } = await fixture(t);
  await listen('desktop', () => ({}));
  for (const args of [['read', 's', '--seq', '3..2'], ['read', 's', '--tail', '1', '--last'], ['read', 's', '--include-thinking'],
    ['send', 's'], ['send', 's', '--prompt', 'a', '--prompt-file', '-'], ['create', '--cwd', '.', '--model', 'm'],
    ['sessions', '--task', 'tasks/a'], ['bind', '44a690b0-fb28-4961-967f-37e8ecbe03ab', 's'], ['create', '--task', './T7'],
    ['create', '--workspace-id', ''], ['fork', 's', '--task', 'T7'], ['meta', '--profile', '../other']]) {
    const r = await run([...args, '--json']);
    assert.equal(r.code, 1, args.join(' '));
    assert.equal(JSON.parse(r.err).error.code, 'invalid_argument');
  }
  assert.equal(calls.length, 0);
});

test('neither a lost mutation response nor an HTTP error triggers replay on another profile', async t => {
  const { calls, listen, run } = await fixture(t);
  const failure = { error: { code: 'conflict', message: 'already exists', details: { sessionId: 's' } } };
  await listen('web', call => call.path === '/v1/sessions' ? undefined : failure);
  await listen('desktop', () => ({ sessionId: 'duplicate' }));
  const lost = await run(['create', '--cwd', '.', '--prompt', 'go', '--json']);
  assert.equal(lost.code, 1);
  assert.equal(calls.length, 1);
  const conflict = await run(['send', 's', '--prompt', 'go', '--json']);
  assert.equal(conflict.code, 1);
  assert.deepEqual(JSON.parse(conflict.err), failure);
  assert.equal(calls.length, 2);
});

function turn(requestId: string, answer = '答案') {
  return [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { source: { kind: 'user', rpcId: requestId }, content: [{ type: 'text', text: 'prompt' }] } },
    { type: 'assistant/message', data: { turn: 1, message: { content: [{ type: 'text', text: answer }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ].map((event, seq) => ({ ...event, seq }));
}

test('ask creates once, pins the discovered profile and continues across wait slices from the read cursor', async t => {
  const { calls, listen, run } = await fixture(t);
  let requestId = '';
  await listen('desktop', async ({ method, path, body, query }) => {
    if (method === 'POST') {
      await listen('web', () => assert.fail('profile changed after admission'));
      requestId = (body as { idempotencyKey: string }).idempotencyKey;
      return { sessionId: 's', requestId, baseSeq: -1, state: 'accepted' };
    }
    if (path.endsWith('/wait')) return query.afterSeq === '-1'
      ? { state: 'running', reason: 'timeout', lastSeq: 1, recentActivity: 'secret progress' }
      : { state: 'idle', reason: 'idle', lastSeq: 3 };
    return { profile: 'desktop', sessionId: 's', records: turn(requestId).slice(+query.fromSeq, +query.toSeq + 1), lastSeq: 99 };
  });
  const result = await run(['ask', '--cwd', '.', '--task', 'T7', '--agent-preset', 'agent', '--model', 'p/org/m',
    '--reasoning-effort', 'high', '--prompt-file', '-', '--json'], '', '你好\n');
  assert.equal(result.code, 0, result.err);
  assert.match(requestId, /^[\da-f-]{36}$/);
  assert.deepEqual(calls[0].body, { cwd: resolve('.'), task: 'T7', agentPreset: 'agent', prompt: '你好\n', idempotencyKey: requestId,
    model: { provider: 'p', model: 'org/m', reasoningEffort: 'high' } });
  assert.deepEqual(calls.map(c => c.method), ['POST', 'GET', 'GET', 'GET', 'GET']);
  assert.deepEqual(calls[1].query, { afterSeq: '-1', timeoutMs: '300000' });
  assert.deepEqual(calls[3].query, { afterSeq: '1', timeoutMs: '300000' });
  assert.deepEqual(JSON.parse(result.out), { profile: 'desktop', sessionRef: '@dsh-session(desktop, s)', sessionId: 's', requestId,
    baseSeq: -1, lastSeq: 3, turn: 1, status: 'completed', reason: 'completed', answer: '答案', answerSeq: 2, userInstructions: [], touchedFiles: [] });
});

test('ask returns interaction and timeout receipts, resumes read-only with original baseSeq, and prints plain text', async t => {
  const { calls, listen, run } = await fixture(t);
  const requestId = "key ' $HOME";
  let pending = true;
  await listen('web', ({ method, path, body, query }) => {
    if (method === 'POST') return { sessionId: 's', requestId: (body as any).idempotencyKey, state: 'accepted', baseSeq: -1 };
    if (path.endsWith('/wait')) return pending
      ? { state: 'needs_approval', reason: 'input-required', lastSeq: 2, interaction: { kind: 'approval', summary: '请确认', raw: 'secret' } }
      : { state: 'idle', lastSeq: 3 };
    return { lastSeq: 3, records: turn(requestId).slice(+query.fromSeq, +query.toSeq + 1) };
  });
  const sent = await run(['ask', '--session', 's', '--prompt', 'follow up', '--request-id', requestId, '--json']);
  assert.equal(sent.code, 2, sent.err);
  assert.deepEqual(calls[0], { method: 'POST', path: '/v1/sessions/s/messages', query: {}, body: { prompt: 'follow up', idempotencyKey: requestId } });
  const data = JSON.parse(sent.out);
  assert.deepEqual(data.interaction, { kind: 'approval', summary: '请确认' });
  assert.equal(data.answer, null);
  assert.equal(data.turn, 1);
  assert.equal(data.resume, "dshctl --profile web ask --resume --session s --after-seq -1 --request-id='key '\\'' $HOME' --json");
  assert.equal(data.lastSeq, 2);
  const args = ['--profile', 'web', 'ask', '--resume', '--session', 's', '--after-seq', '-1', '--request-id', requestId];
  const timeout = await run([...args, '--timeout', '0', '--json']);
  assert.equal(timeout.code, 124, timeout.err);
  assert.equal(JSON.parse(timeout.out).resume, data.resume);
  pending = false;
  const done = await run(args);
  assert.equal(done.code, 0, done.err);
  assert.match(done.out, /status=completed.*@dsh-session\(web, s\).*\n答案$/);
  assert.deepEqual(calls.slice(1).map(c => c.method), ['GET', 'GET', 'GET', 'GET']);
  assert.equal(calls.at(-1)?.query.fromSeq, '0');
});

test('ask preserves recovery coordinates on dropped replies and partial creation without replay or profile switch', async t => {
  const { calls, listen, run } = await fixture(t);
  let mode = 'partial';
  await listen('desktop', () => assert.fail('unexpected fallback'));
  await listen('web', ({ method }) => {
    if (mode === 'partial') return { error: { code: 'partially_applied', message: 'created', details: { sessionId: 's', bound: false } } };
    if (method === 'POST' && mode === 'read') return { sessionId: 's', requestId: 'k', baseSeq: 17, state: 'accepted' };
    return undefined;
  });
  const args = ['ask', '--workspace-id', 'ws', '--prompt', 'do it', '--json'];
  const partial = await run(args);
  assert.equal(partial.code, 1);
  const { details } = JSON.parse(partial.err).error;
  assert.equal(details.sessionId, 's');
  assert.equal(details.profile, 'web');
  assert.deepEqual(calls[0].body, { workspaceId: 'ws', prompt: 'do it', idempotencyKey: details.requestId });
  mode = 'write';
  const lost = await run(['ask', '--session', 's', '--prompt', 'follow up', '--json']);
  assert.equal(lost.code, 1);
  assert.equal(JSON.parse(lost.err).error.details.requestId, (calls[1].body as any).idempotencyKey);
  mode = 'read';
  const disconnected = await run([...args, '--request-id', 'k']);
  assert.equal(disconnected.code, 1);
  assert.match(JSON.parse(disconnected.err).resume, /--profile web ask --resume --session s --after-seq 17 --request-id=k/);
  assert.deepEqual(calls.map(c => c.method), ['POST', 'POST', 'POST', 'GET']);
});

test('ask total deadline bounds a stalled socket and does not cancel or dispatch twice', async t => {
  const { calls, listen, run } = await fixture(t);
  await listen('web', ({ method }) => method === 'POST'
    ? { state: 'accepted', requestId: 'job', sessionId: 's', baseSeq: 12 }
    : new Promise(() => {}));
  const result = await run(['ask', '--session', 's', '--request-id', 'job', '--prompt', 'go', '--timeout', '0.1', '--json']);
  assert.equal(result.code, 124, result.err);
  assert.match(JSON.parse(result.out).resume, /--after-seq 12 --request-id=job/);
  assert.deepEqual(calls.map(call => call.method), ['POST', 'GET']);
  assert.ok(+calls[1].query.timeoutMs <= 100);
});

test('ask rejects ambiguous or incomplete modes before any socket call', async t => {
  const { calls, listen, run } = await fixture(t);
  await listen('web', () => ({}));
  for (const args of [['--cwd', '.'], ['--session', 's', '--cwd', '.', '--prompt', 'p'], ['--session', 's', '--task', 'T1', '--prompt', 'p'],
    ['--session', 's', '--model', 'p/m', '--prompt', 'p'], ['--session', 's', '--after-seq', '1', '--prompt', 'p'],
    ['--resume', '--session', 's'], ['--resume', '--session', 's', '--request-id', 'r', '--after-seq', '0', '--prompt', 'p'],
    ['--cwd', '.', '--prompt', 'p', '--timeout', 'NaN']]) {
    const result = await run(['ask', '--json', ...args], 'web');
    assert.equal(result.code, 1);
    assert.equal(JSON.parse(result.err).error.code, 'invalid_argument');
  }
  assert.equal(calls.length, 0);
});
