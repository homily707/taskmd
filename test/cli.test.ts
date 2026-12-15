import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';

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
      const result = reply(call);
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
  const created = await run(['create', '--json', '--cwd', '..', '--task', './任务 A', '--model', 'p/org/m', '--reasoning-effort', 'high',
    '--request-id', 'once', '--agent-preset', 'agent', '--prompt-file', '-'], '', '你好\nline two\n');
  assert.equal(created.code, 0, created.err);
  assert.deepEqual(JSON.parse(created.out), { sessionId: 's', baseSeq: -1 });
  assert.deepEqual(calls[0], { method: 'POST', path: '/v1/sessions', query: {}, body: {
    task: resolve('任务 A'), cwd: resolve('..'), model: { provider: 'p', model: 'org/m', reasoningEffort: 'high' },
    idempotencyKey: 'once', agentPreset: 'agent', prompt: '你好\nline two\n',
  } });
  const file = join(root, 'prompt');
  await writeFile(file, 'follow up');
  assert.equal((await run(['send', 's', '--prompt-file', file, '--request-id', 'twice', '--mode', 'queue'])).code, 0);
  assert.deepEqual(calls[1], { method: 'POST', path: '/v1/sessions/s/messages', query: {}, body: { prompt: 'follow up', idempotencyKey: 'twice', mode: 'queue' } });
  assert.equal((await run(['create', '--workspace-id', 'ws', '--task', 'T7.1'])).code, 0);
  assert.deepEqual(calls[2].body, { workspaceId: 'ws', task: 'T7.1' });
});

test('task filters, bindings and session actions use the right HTTP verbs and paths', async t => {
  const { calls, listen, run } = await fixture(t);
  await listen('web', () => ({ sessions: [{ sessionId: 's', state: 'running', lastSeq: 42 }] }));
  const uuid = '44a690b0-fb28-4961-967f-37e8ecbe03ab';
  assert.match((await run(['sessions', '--task', 'tasks/a & b'])).out, /sessionId=s.*lastSeq=42/);
  assert.deepEqual(calls[0].query, { task: resolve('tasks/a & b') });
  for (const args of [['bind', 'T7', 's'], ['unbind', uuid, 's'], ['fork', 's'], ['cancel', 's']]) {
    assert.equal((await run(args)).code, 0);
  }
  assert.deepEqual(calls.map(c => [c.method, c.path, c.body]), [
    ['GET', '/v1/sessions', undefined], ['POST', '/v1/bindings', { task: 'T7', sessionId: 's' }],
    ['DELETE', '/v1/bindings', { task: uuid, sessionId: 's' }], ['POST', '/v1/sessions/s/fork', undefined], ['POST', '/v1/sessions/s/cancel', undefined],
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
    ['create', '--cwd', '.', '--workspace-id', 'w'], ['fork', 's', '--task', 'T7'], ['meta', '--profile', '../other']]) {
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
