import assert from 'node:assert/strict';
import test from 'node:test';
import { assistantText, readHistory } from '../src/dsh/history.js';
import { TaskError } from '../src/types.js';

type Controller = Parameters<typeof readHistory>[0];
type Request = Parameters<Controller['events']>[0];
const signal = new AbortController().signal;
const text = (text: string) => ({ type: 'text', text });
const user = (value: string, kind = 'user-rpc') => ({
  type: 'user/message', surfaceOp: 'append', data: { role: 'user', source: { kind }, content: [text(value)] },
});
const secret = { type: 'reasoning', text: 'private' };
const stream = [
  { type: 'reasoning-chunks', texts: ['private'] },
  { type: 'chunk', chunk: { type: 'block-start', blockType: 'reasoning' } },
  { type: 'chunk', chunk: { type: 'block-end', block: secret } },
  { type: 'text-chunks', texts: ['visible'] },
  { type: 'chunk', chunk: { type: 'finish', reason: { kind: 'stop' }, replayState: { reasoning: 'private' } } },
];
const assistant = (value: string, extra: unknown[] = []) => ({
  type: 'assistant/message', surfaceOp: 'append', data: {
    stream, message: { role: 'assistant', source: { kind: 'model', replayState: 'private' }, content: [secret, text(value), ...extra] },
  },
});
const log = [
  { type: 'turn/start', data: { turn: 1 } },
  user('first', 'user'),
  assistant('first reply'),
  { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  { type: 'turn/start', data: { turn: 2 } },
  user('next'),
  user('injected', 'workspace-instructions'),
  assistant('progress', [{ type: 'tool-call', name: 'write' }]),
  { type: 'tool/call', data: { callId: 'a', name: 'write', arguments: '{"file_path":"a.ts","content":"test"}' } },
  { type: 'tool/result', surfaceOp: 'append', data: {
    message: { role: 'tool', toolCallId: 'a', content: [text('saved\nlines')] }, meta: { path: 'a.ts', diffs: [] },
  } },
  user('steer'),
  { ...user('replaced'), surfaceOp: { op: 'replace', startSeq: 5, endSeq: 6 } },
  { type: 'assistant/attempt', data: { stream } },
  assistant('second reply'),
  { type: 'turn/end', data: { turn: 2, reason: { kind: 'completed' } } },
  { type: 'workspace/changes', data: { turn: 2 } },
].map((event, seq) => ({ ...event, seq, time: 1000 + seq }));

function reader(events: readonly { seq: number; type: string; time: number; data: unknown }[] = log) {
  const calls: Request[] = [];
  const controller: Controller = {
    async events(req, cancellation) {
      assert.equal(cancellation, signal);
      calls.push(req);
      const cursor = req.throughSeq ?? events.length - 1;
      const end = Math.min(cursor + 1, req.beforeSeq ?? Infinity);
      const start = Math.max(0, end - 3);
      return { cursor, hasMore: start > 0, records: events.slice(start, end).map(event => ({ event })) };
    },
  };
  const read = (query = '', files?: Parameters<typeof readHistory>[4]) =>
    readHistory(controller, 's', new URLSearchParams(query), signal, files);
  return { calls, read };
}

test('dialogue pages backwards at a fixed cut and retains steering, without synthetic context or replacement copies', async () => {
  const { read, calls } = reader();
  const result = await read();
  assert.equal(result.lastSeq, 15);
  assert.equal(result.view, 'dialogue');
  assert.equal(result.scope, 'all');
  assert.deepEqual(calls[0].address, { kind: 'session', sessionId: 's' });
  assert.equal(calls[0].throughSeq, undefined);
  assert.ok(calls.slice(1).every(req => req.throughSeq === 15));
  assert.deepEqual(calls.map(req => req.beforeSeq), [undefined, 13, 10, 7, 4, 1]);
  assert.deepEqual(result.records.map(r => r.seq), [1, 2, 5, 7, 10, 13]);
  assert.deepEqual(result.records[4], { seq: 10, role: 'user', text: 'steer' });
  assert.doesNotMatch(JSON.stringify(result), /private|injected|replaced|write|saved/);
  assert.equal(assistantText(log[13]), 'second reply');
  assert.equal(assistantText(log[12]), '');
});

test('last skips interrupted messages, failed attempts, empty steps and assistant messages that invoked tools', async () => {
  const interrupted = assistant('partial');
  const { read } = reader([...log.slice(0, 13), { ...interrupted, data: { ...interrupted.data, interrupted: true }, time: 9, seq: 13 }]);
  assert.deepEqual((await read('scope=last')).records, [{ seq: 2, role: 'assistant', text: 'first reply' }]);
  const latest = reader();
  assert.deepEqual((await latest.read('scope=last&view=full')).records.map(r => r.seq), [13]);
  assert.equal(latest.calls.length, 1);
  assert.deepEqual((await reader([]).read('scope=last')).records, []);
});

test('turns are delimited by turn/start even when a user steers during the same turn', async () => {
  const { read } = reader();
  assert.deepEqual((await read('scope=last-turn')).records.map(r => r.seq), [5, 7, 10, 13]);
  assert.deepEqual((await read('scope=tail&n=1&view=full')).records.map(r => r.seq), log.slice(4).map(e => e.seq));
  assert.deepEqual((await read('scope=tail&n=2')).records, (await read()).records);
});

test('seq uses inclusive endpoints and jumps directly to the cut, after-seq is exclusive', async () => {
  const { read, calls } = reader();
  const exact = await read('scope=seq&fromSeq=9&view=full');
  assert.deepEqual(exact.records, [log[9]]);
  assert.equal(exact.lastSeq, 15);
  assert.equal(calls[0].beforeSeq, 10);
  assert.equal(calls.length, 1);
  assert.deepEqual((await read('scope=seq&fromSeq=8&toSeq=10&view=full')).records, log.slice(8, 11));
  assert.deepEqual((await read('scope=after-seq&afterSeq=7')).records.map(r => r.seq), [10, 13]);
  assert.deepEqual((await read('scope=after-seq&afterSeq=-1')).records, (await read()).records);
  assert.deepEqual((await read('scope=after-seq&afterSeq=15')).records, []);
});

test('compact keeps dialogue intact, clips tool summaries and uses live changes plus durable file metadata', async () => {
  const { read } = reader();
  const data = await read('view=compact&maxChars=8', seq => seq === 15 ? [{ path: 'a.ts' }, { path: 'b.ts' }] : undefined);
  assert.deepEqual(data.touchedFiles, ['a.ts', 'b.ts']);
  assert.deepEqual(data.records.filter(r => 'role' in r && r.role === 'tool'), [
    { seq: 8, role: 'tool', tool: 'write', text: '{"file_p', truncated: true },
    { seq: 9, role: 'tool', tool: 'write', text: 'ok saved', truncated: true },
  ]);
  assert.deepEqual(data.records.at(-1), { seq: 13, role: 'assistant', text: 'second reply' });
  const patch = { seq: 0, time: 0, type: 'tool/result', data: {
    message: { content: [text('Success. Updated the following files:\nA new file\nM old')] },
    meta: { stopped: false, diffs: [{ path: 'old' }] },
  } };
  assert.deepEqual((await reader([patch]).read('view=compact')).touchedFiles, ['old', 'new file']);
});

test('full retains raw events and tool payloads, stripping reasoning from both attempts and messages unless requested', async () => {
  const { read } = reader();
  const data = await read('view=full');
  assert.doesNotMatch(JSON.stringify(data), /private|reasoning|replayState/);
  assert.match(JSON.stringify(data), /visible/);
  assert.deepEqual(data.records.slice(8, 10), log.slice(8, 10));
  assert.deepEqual((await read('view=full&includeThinking=1')).records, log);
});

test('summary outputs, replacement copies and auxiliary requests cannot reintroduce reasoning', async () => {
  const content = [secret, text('summary')];
  const events = [
    { type: 'compaction/summary', data: { summary: content, rawOutput: content } },
    { type: 'user/message', data: { content } },
    { type: 'session/title-llm-request', data: { messages: [assistant('title').data.message] } },
  ].map((event, seq) => ({ ...event, seq, time: seq }));
  const { read } = reader(events);
  const result = await read('view=full');
  assert.doesNotMatch(JSON.stringify(result), /private|reasoning|replayState/);
  assert.deepEqual((await read('view=full&includeThinking=1')).records, events);
});

test('invalid scopes, argument conflicts and out-of-range numbers fail before reading history', async () => {
  const { read, calls } = reader();
  for (const query of [
    'scope=bad', 'view=bad', 'scope=seq&fromSeq=2&toSeq=1', 'scope=tail', 'scope=tail&n=0', 'scope=tail&n=1.2',
    'scope=after-seq&afterSeq=-2', 'scope=last&n=1', 'scope=seq&fromSeq=9007199254740992', 'view=compact&maxChars=0',
    'includeThinking=1', 'view=full&includeThinking=true', 'view=full&view=dialogue',
  ]) await assert.rejects(read(query), e => e instanceof TaskError && e.code === 'invalid_request', query);
  assert.equal(calls.length, 0);
});

test('aborted requests and stuck pagination fail instead of returning partial results', async () => {
  const stuck = { async events() { return { cursor: 15, records: [{ event: log[15] }], hasMore: true }; } };
  await assert.rejects(readHistory(stuck, 's', new URLSearchParams(), signal), /no progress/);
  await assert.rejects(readHistory(stuck, 's', new URLSearchParams(), AbortSignal.abort()), { name: 'AbortError' });
});
