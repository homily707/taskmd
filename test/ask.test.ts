import assert from 'node:assert/strict';
import test from 'node:test';
import { collect } from '../src/ask.js';

const receipt = { profile: 'web', sessionId: 's', requestId: 'mine', baseSeq: 25 };
const text = (text: string) => ({ type: 'text', text });
const start = (turn: number) => ({ type: 'turn/start', data: { turn } });
const end = (turn: number, kind = 'completed') => ({ type: 'turn/end', data: { turn, reason: { kind } } });
const user = (rpcId: string, value = 'private prompt', kind = 'user') => ({
  type: 'user/message', surfaceOp: 'append', data: { source: { kind, rpcId }, content: [text(value)] },
});
const enqueue = (rpcId: string, target = 'next-turn') => ({ type: 'agent/inbox/spliced', data: { target, inserted: [user(rpcId).data] } });
const assistant = (turn: number, value: string, kind = 'stop', extra: object[] = []) => ({
  type: 'assistant/message', data: { turn, message: { content: [{ type: 'reasoning', text: 'private reasoning' }, text(value), ...extra] },
    stream: [{ chunk: { type: 'finish', reason: { kind } } }] },
});
const progress = assistant(2, 'private progress', 'stop', [{ type: 'tool-call', arguments: 'private command' }]);
const result = { type: 'tool/result', data: { message: { content: [text('private output')] } } };

function mock(log: { type: string; data: Record<string, unknown>; surfaceOp?: unknown }[], waits: string[] = []) {
  const events = log.map((event, i) => ({ ...event, seq: receipt.baseSeq + 1 + i }));
  return collect(receipt, 3000, false, async ({ path }) => {
    const { pathname, searchParams } = new URL(path, 'http://test');
    const lastSeq = events.at(-1)?.seq ?? receipt.baseSeq;
    if (pathname.endsWith('/wait')) {
      waits.push(path);
      return { state: 'idle', reason: 'idle', lastSeq, assistantSummary: 'private stale summary' };
    }
    const start = Number(searchParams.get('fromSeq')), end = Number(searchParams.get('toSeq'));
    assert.ok(end - start < 64);
    assert.equal(searchParams.get('view'), 'full');
    assert.equal(searchParams.has('includeThinking'), false);
    const records = events.filter(event => event.seq >= start && event.seq <= end);
    const touchedFiles = records.flatMap(e => e.type === 'workspace/changes' ? [String(e.data.path)] : []);
    return { records, touchedFiles, lastSeq: lastSeq + 50 };
  });
}

test('ask collects only the consuming turn, excluding queued neighbors, injected context, replacements, tools and reasoning', async () => {
  const files = (turn: number, path: string) => ({ type: 'workspace/changes', data: { turn, path } });
  const answer = await mock([
    enqueue('mine'), assistant(1, 'private previous'), end(1), files(1, 'old'),
    start(2), user('mine'), user('context', 'private injection', 'runtime-context'), progress, result,
    enqueue('later'), enqueue('steer', 'next-step'), user('steer', '补充要求'), assistant(2, 'done'),
    { ...assistant(2, 'private compaction'), surfaceOp: { op: 'replace' } }, end(2), files(2, 'a.ts'),
    start(3), user('later'), assistant(3, 'private next'), end(3), files(3, 'other'),
  ]);
  assert.equal(answer.status, 'completed');
  assert.equal(answer.turn, 2);
  assert.equal(answer.answer, 'done');
  assert.deepEqual(answer.touchedFiles, ['a.ts']);
  assert.deepEqual(answer.userInstructions, [{ seq: 37, text: '补充要求' }]);
  assert.doesNotMatch(JSON.stringify(answer), /private/);
});

test('ask never uses earlier progress, a different turn or incomplete evidence as success', async () => {
  const visible = assistant(2, 'private partial');
  for (const tail of [
    ...['aborted', 'error', 'interrupted', 'blocked', 'max-tokens', 'forked'].map(reason => [visible, end(2, reason)]),
    [visible, end(3)], [assistant(3, 'private other'), end(2)], [visible, start(3), assistant(3, 'private other'), end(3)],
    [progress, result, end(2)], [visible, { type: 'step/start', data: { step: 2 } }, end(2)],
    [visible, { ...visible, data: { ...visible.data, interrupted: true } }, end(2)],
    [visible, assistant(2, 'private limited', 'max-tokens'), end(2)], [visible, user('new', '待回复的指令'), end(2)],
    [enqueue('new'), user('new'), visible, end(2)],
  ]) {
    const reply = await mock([start(2), user('mine'), ...tail, start(4), user('later'), assistant(4, 'private next'), end(4)]);
    assert.equal(reply.status, 'failed', JSON.stringify(tail));
    assert.equal(reply.answer, null);
    assert.doesNotMatch(JSON.stringify(reply), /private/);
  }
});

test('ask treats a queued or replaced prompt without consumption and a missing turn/end as unconfirmed idle', async () => {
  for (const log of [[enqueue('mine'), start(1), user('other'), { ...user('mine'), surfaceOp: { op: 'replace' } }, assistant(1, 'stale'), end(1)],
    [start(2), user('mine'), assistant(2, 'unfinished')]]) {
    const waits: string[] = [];
    const reply = await mock(log, waits);
    assert.equal(reply.status, 'unconfirmed');
    assert.equal(reply.answer, null);
    assert.equal(waits.length, 2);
  }
});

test('ask carries the matching turn across bounded pages and caps large output', async () => {
  const reply = await mock([start(2), user('mine'), ...Array(130).fill(result), user('steer', 'x'.repeat(9000)),
    assistant(2, 'a'.repeat(50000)), end(2)]);
  assert.equal(reply.status, 'completed');
  assert.equal(reply.answer?.length, 16384);
  assert.equal(reply.userInstructions[0].text.length, 4096);
  assert.ok(reply.truncated);
});

test('ask resolves the requested turn before reporting input required by a later turn', async () => {
  for (const reason of ['completed', 'aborted']) {
    const records = [start(2), user('mine'), assistant(2, 'first'), end(2, reason), start(3), user('other')]
      .map((event, i) => ({ ...event, seq: receipt.baseSeq + 1 + i }));
    const lastSeq = records.at(-1)!.seq;
    const answer = await collect(receipt, 3000, true, async ({ path }) => path.includes('/wait?')
      ? { state: 'needs_approval', reason: 'input-required', lastSeq, interaction: { kind: 'approval', summary: 'unrelated' } }
      : { lastSeq, records });
    assert.equal(answer.status, reason === 'completed' ? 'completed' : 'failed');
    assert.equal(answer.answer, reason === 'completed' ? 'first' : null);
    assert.equal(answer.reason, reason);
    assert.ok(!('interaction' in answer));
  }
});
