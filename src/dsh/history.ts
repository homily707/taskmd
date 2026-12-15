import { TaskError } from '../types.js';

type WireEvent = { type: string; seq: number; time: number; data: unknown; surfaceOp?: unknown };
type PageRequest = {
  address: { kind: 'session'; sessionId: string };
  throughSeq?: number;
  beforeSeq?: number;
  maxMessages?: number;
};
type HistoryController = {
  events(request: PageRequest, signal: AbortSignal): Promise<{
    cursor: number; hasMore: boolean; records: readonly { event: WireEvent }[];
  }>;
};
type Line = { seq: number; role: 'user' | 'assistant' | 'tool'; text: string; tool?: string; truncated?: boolean };
type Fields = Record<string, unknown>;
function fields(value: unknown): Fields {
  return typeof value === 'object' && value !== null ? value as Fields : {};
}
function blocks(message: Fields): Fields[] {
  return Array.isArray(message.content) ? message.content.map(fields) : [];
}
function text(message: Fields): string {
  return blocks(message).filter(b => b.type === 'text' && typeof b.text === 'string').map(b => b.text).join('\n');
}

// Replacement copies from context compaction belong to model input, not the transcript.
function append(event: { surfaceOp?: unknown }): boolean {
  return event.surfaceOp === undefined || event.surfaceOp === 'append';
}
export function assistantText(event: Pick<WireEvent, 'type' | 'data' | 'surfaceOp'>): string {
  return event.type === 'assistant/message' && append(event) ? text(fields(fields(event.data).message)) : '';
}

function finalReply(event: WireEvent): boolean {
  if (!assistantText(event).trim()) return false;
  const data = fields(event.data);
  if (data.interrupted || blocks(fields(data.message)).some(b => b.type === 'tool-call')) return false;
  const finish = Array.isArray(data.stream) ? fields(fields(data.stream.at(-1)).chunk) : {};
  return finish.type !== 'finish' || fields(finish.reason).kind === 'stop';
}

function invalid(message: string): never { throw new TaskError('invalid_request', message); }
function options(params: URLSearchParams) {
  const scope = params.get('scope') ?? 'all';
  const view = params.get('view') ?? 'dialogue';
  if (!['all', 'last', 'last-turn', 'tail', 'after-seq', 'seq'].includes(scope)) invalid('Invalid history scope.');
  if (!['dialogue', 'compact', 'full'].includes(view)) invalid('Invalid history view.');
  const allowed = ['scope', 'view', 'maxChars', 'includeThinking'];
  if (scope === 'tail') allowed.push('n');
  if (scope === 'after-seq') allowed.push('afterSeq');
  if (scope === 'seq') allowed.push('fromSeq', 'toSeq');
  for (const key of params.keys()) {
    if (!allowed.includes(key) || params.getAll(key).length > 1) invalid(`Unexpected or duplicate history parameter: ${key}.`);
  }
  function integer(key: string, min: number): number {
    const raw = params.get(key) ?? '';
    const value = Number(raw);
    if (!/^(?:\d+|-1)$/.test(raw) || !Number.isSafeInteger(value) || value < min) invalid(`${key} must be an integer >= ${min}.`);
    return value;
  }
  const thinking = params.get('includeThinking') ?? '0';
  if (thinking !== '0' && thinking !== '1') invalid('includeThinking must be 0 or 1.');
  if (thinking === '1' && view !== 'full') invalid('includeThinking requires the full view.');
  const start = scope === 'seq' ? integer('fromSeq', 0) : scope === 'after-seq' ? integer('afterSeq', -1) + 1 : 0;
  const end = scope === 'seq' ? (params.has('toSeq') ? integer('toSeq', start) : start) : undefined;
  const turns = scope === 'tail' ? integer('n', 1) : scope === 'last-turn' ? 1 : undefined;
  const maxChars = params.has('maxChars') ? integer('maxChars', 1) : 800;
  return { scope, view, start, end, turns, maxChars, includeThinking: thinking === '1' };
}

function hidden(type: unknown): boolean {
  return typeof type === 'string' && /^(reasoning|thinking)(-|$)/.test(type);
}
function visibleBlock(block: unknown): boolean { return !hidden(fields(block).type); }
function visibleMessage(value: unknown) {
  const message = { ...fields(value) };
  if (Array.isArray(message.content)) message.content = message.content.filter(visibleBlock);
  if (message.source) {
    const source = { ...fields(message.source) };
    delete source.replayState;
    message.source = source;
  }
  return message;
}

// Reasoning can also appear in summary outputs, compact runs, raw chunks and
// adapter replay metadata. Do not rewrite arbitrary JSON inside tool results.
function withoutThinking(event: WireEvent): WireEvent {
  if (event.type === 'user/message') return { ...event, data: visibleMessage(event.data) };
  const data = { ...fields(event.data) };
  if (event.type === 'compaction/summary') {
    if (Array.isArray(data.summary)) data.summary = data.summary.filter(visibleBlock);
    if (Array.isArray(data.rawOutput)) data.rawOutput = data.rawOutput.filter(visibleBlock);
    return { ...event, data };
  }
  if (event.type.endsWith('-llm-request') && Array.isArray(data.messages)) {
    return { ...event, data: { ...data, messages: data.messages.map(visibleMessage) } };
  }
  if (event.type !== 'assistant/attempt' && !event.type.endsWith('/message') && event.type !== 'tool/result') return event;
  if (data.message) data.message = visibleMessage(data.message);
  if (Array.isArray(data.stream)) {
    const stream: unknown[] = [];
    for (const record of data.stream.map(fields)) {
      const chunk = fields(record.chunk);
      if (hidden(record.type) || hidden(chunk.type) || hidden(chunk.blockType) || hidden(fields(chunk.block).type)) continue;
      if ('replayState' in chunk) {
        const clean = { ...chunk };
        delete clean.replayState;
        stream.push({ ...record, chunk: clean });
      } else stream.push(record);
    }
    data.stream = stream;
  }
  return { ...event, data };
}

function transcript(events: WireEvent[], compact: boolean, maxChars: number): Line[] {
  const lines: Line[] = [];
  const calls = new Map<string, string>();
  for (const event of events) {
    if (!append(event)) continue;
    const { seq, type } = event;
    const data = fields(event.data);
    if (type === 'user/message') {
      const source = fields(data.source).kind;
      // Injected instructions, reminders and synthetic context use the user role too.
      if (source !== undefined && source !== 'user' && source !== 'user-rpc') continue;
      const value = text(data);
      if (value) lines.push({ seq, role: 'user', text: value });
    } else if (type === 'assistant/message') {
      const value = assistantText(event);
      if (value) lines.push({ seq, role: 'assistant', text: value });
    } else if (compact && (type === 'tool/call' || type === 'tool/result')) {
      const message = fields(data.message);
      const id = String(data.callId ?? message.toolCallId ?? fields(message.source).callId ?? '');
      const call = type === 'tool/call';
      const tool = call ? String(data.name) : calls.get(id) ?? 'result';
      if (call) calls.set(id, tool);
      else calls.delete(id);
      const value = call ? String(data.arguments ?? '') : `${message.isError || data.error ? 'error' : 'ok'} ${text(message)}`;
      const summary = value.replace(/\s+/g, ' ').trim();
      const line: Line = { seq, role: 'tool', tool, text: summary.slice(0, maxChars) };
      if (summary.length > maxChars || data.meta != null || blocks(message).some(b => b.type !== 'text')) line.truncated = true;
      lines.push(line);
    }
  }
  return lines;
}

type ChangedFiles = (seq: number) => readonly { path: string }[] | undefined;
function touchedFiles(events: WireEvent[], changedFiles?: ChangedFiles): string[] {
  const paths = new Set<string>();
  const add = (path: unknown) => { if (typeof path === 'string' && path) paths.add(path); };
  for (const event of events) {
    if (event.type === 'workspace/changes') {
      for (const file of changedFiles?.(event.seq) ?? []) add(file.path);
    }
    // Cold sessions lose the git summary. File tools persist their applied diff metadata.
    if (event.type !== 'tool/result' || !append(event)) continue;
    const data = fields(event.data);
    const meta = fields(data.meta);
    if (fields(data.message).isError || data.error) continue;
    if (Array.isArray(meta.diffs)) {
      add(meta.path);
      for (const diff of meta.diffs) add(fields(diff).path);
      // apply_patch omits newly created files from diffs. Its completed A/M/D
      // lines also include destinations of moves that created new files.
      if (typeof meta.stopped === 'boolean') {
        for (const match of text(fields(data.message)).matchAll(/^[AMD] (.+)$/gm)) add(match[1]);
      }
    }
  }
  return [...paths];
}

export async function readHistory(
  controller: HistoryController, sessionId: string, params: URLSearchParams, signal: AbortSignal,
  changedFiles?: ChangedFiles,
) {
  const { scope, view, start, end, turns, maxChars, includeThinking } = options(params);
  const request: PageRequest = { address: { kind: 'session', sessionId }, maxMessages: 100 };
  if (end !== undefined && end < Number.MAX_SAFE_INTEGER) request.beforeSeq = end + 1;
  const events: WireEvent[] = [];
  let remaining = turns;
  // The first page fixes an inclusive snapshot cursor. Older pages take an
  // exclusive beforeSeq, even when the live session has advanced in between.
  pages: for (;;) {
    signal.throwIfAborted();
    const { cursor, records, hasMore } = await controller.events({ ...request }, signal);
    signal.throwIfAborted();
    request.throughSeq ??= cursor;
    const first = records[0]?.event.seq;
    if (hasMore && (first === undefined || first >= (request.beforeSeq ?? Infinity))) {
      throw new TaskError('invalid_history', 'Session history pagination made no progress.');
    }
    for (let i = records.length - 1; i >= 0; i--) {
      const event = records[i]!.event;
      if (event.seq < start) break pages;
      if (scope === 'last' && !finalReply(event)) continue;
      events.push(event);
      if (scope === 'last' || (remaining !== undefined && event.type === 'turn/start' && --remaining === 0)) break pages;
    }
    if (!hasMore || first <= start) break;
    request.beforeSeq = first;
  }
  events.reverse();
  const records = view === 'full' ? (includeThinking ? events : events.map(withoutThinking))
    : transcript(events, view === 'compact', maxChars);
  return { lastSeq: request.throughSeq, scope, view, touchedFiles: view === 'dialogue' ? [] : touchedFiles(events, changedFiles), records };
}
