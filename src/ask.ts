import { setTimeout as delay } from 'node:timers/promises';

export interface Receipt { profile: string; sessionId: string; requestId: string; baseSeq: number }
type Get = (call: { path: string; waitMs?: number; signal?: AbortSignal }) => Promise<{
  sessionId?: string; profile?: string; lastSeq: number; state?: string; reason?: string; pendingKind?: string;
  interaction?: { kind: string; summary?: string }; records?: Event[]; touchedFiles?: string[];
}>;
type Block = { type: string; text?: string };
type Message = { source?: { kind?: string; rpcId?: string }; content?: Block[] };
type Event = { seq: number; type: string; surfaceOp?: unknown; data: Message & {
  turn?: number; step?: number; reason?: { kind?: string }; message?: Message; interrupted?: boolean;
  inserted?: Message[]; target?: string; stream?: { chunk?: { type: string; reason?: { kind?: string } } }[];
} };

export function resumeCommand({ profile, sessionId, requestId, baseSeq }: Receipt) {
  const key = /^[\w.-]+$/.test(requestId) ? requestId : `'${requestId.replaceAll("'", "'\\''")}'`;
  return `dshctl --profile ${profile} ask --resume --session ${sessionId} --after-seq ${baseSeq} --request-id=${key} --json`;
}

function text(message?: Message) {
  return message?.content?.filter(b => b.type === 'text' && typeof b.text === 'string').map(b => b.text).join('\n').trim() ?? '';
}

// A queue insertion acknowledges admission only. The appended user message
// identifies the consuming turn, which may be several turns after baseSeq.
class Reply {
  private current?: number;
  private step?: number;
  private queued = new Set<string>();
  private candidate?: { seq: number; text: string };
  private instructionBudget = 4096;
  readonly userInstructions: { seq: number; text: string }[] = [];
  readonly files = new Set<string>();
  truncated = false;
  turn?: number;
  start?: number;
  end?: number;
  reason?: string;
  error?: string;

  constructor(private requestId: string) {}

  accept({ seq, type, data, surfaceOp }: Event) {
    if (this.error || this.end !== undefined || (surfaceOp !== undefined && surfaceOp !== 'append')) return;
    if (type === 'agent/inbox/spliced') {
      for (const { source } of data.inserted ?? []) {
        if (!source?.rpcId) continue;
        if (data.target === 'next-turn') this.queued.add(source.rpcId);
        if (data.target === 'next-step') this.queued.delete(source.rpcId);
      }
    } else if (type === 'turn/start') {
      if (this.turn !== undefined) this.error = 'missing_turn_end';
      this.current = data.turn;
      this.step = undefined;
    } else if (type === 'turn/end') {
      this.current = undefined;
      if (this.turn === undefined) return;
      if (data.turn !== this.turn) { this.error = 'turn_mismatch'; return; }
      this.end = seq;
      this.reason = data.reason?.kind;
      if (this.reason !== 'completed') this.error = 'turn_failed';
      else if (!this.candidate) this.error = 'no_final_answer';
    } else if (type === 'user/message' && (data.source?.kind === 'user' || data.source?.kind === 'user-rpc')) {
      const rpcId = data.source.rpcId;
      if (rpcId === this.requestId) {
        if (this.turn !== undefined || !Number.isSafeInteger(this.current)) { this.error = 'ambiguous_turn'; return; }
        this.start = seq;
        this.turn = this.current;
      } else if (this.turn !== undefined) {
        if (rpcId && this.queued.has(rpcId)) { this.error = 'ambiguous_turn'; return; }
        const instruction = text(data);
        const size = this.userInstructions.length < 20 ? this.instructionBudget : 0;
        if (instruction.length > size) this.truncated = true;
        if (instruction && size) {
          this.userInstructions.push({ seq, text: instruction.slice(0, size) });
          this.instructionBudget -= Math.min(size, instruction.length);
        }
      }
      if (rpcId) this.queued.delete(rpcId);
      this.candidate = undefined;
    } else if (type === 'step/start') {
      this.step = data.step;
      this.candidate = undefined;
    } else if (this.turn !== undefined && type === 'assistant/message') {
      // Never fall back to earlier progress when the last step was interrupted,
      // issued a tool call, or finished without a visible reply.
      this.candidate = undefined;
      if ((data.turn !== undefined && data.turn !== this.turn) ||
          (data.step !== undefined && this.step !== undefined && data.step !== this.step)) {
        this.error = 'turn_mismatch'; return;
      }
      const finish = data.stream?.at(-1)?.chunk;
      if (data.interrupted || data.message?.content?.some(b => b.type === 'tool-call') ||
          (finish?.type === 'finish' && finish.reason?.kind !== 'stop')) return;
      const value = text(data.message);
      if (value) this.candidate = { seq, text: value.slice(0, 16384) };
      if (value.length > 16384) this.truncated = true;
    } else if (type === 'assistant/attempt' || type === 'tool/call' || type === 'tool/result') {
      this.candidate = undefined;
    }
  }

  result(completed: boolean) {
    const final = completed ? this.candidate : undefined;
    return { turn: this.turn, reason: this.reason, answer: final?.text ?? null, answerSeq: final?.seq,
      userInstructions: this.userInstructions, touchedFiles: [...this.files], truncated: this.truncated || undefined };
  }
}

export async function collect(receipt: Receipt, timeoutMs: number | undefined, resume: boolean, get: Get) {
  const { profile, sessionId, requestId, baseSeq } = receipt;
  const path = `/v1/sessions/${sessionId}`;
  const reply = new Reply(requestId);
  const deadline = timeoutMs === undefined ? Infinity : performance.now() + timeoutMs;
  const left = () => Math.ceil(deadline - performance.now());
  let lastSeq = baseSeq;
  let readSeq = baseSeq;
  let signal: AbortSignal | undefined;
  function result(status: string) {
    return { ...receipt, sessionRef: `@dsh-session(${profile}, ${sessionId})`, lastSeq, status, ...reply.result(status === 'completed') };
  }
  async function fetch(suffix: string, waitMs?: number) {
    const remaining = left();
    if (remaining <= 0) throw new Error('Deadline expired');
    signal = remaining <= 2 ** 31 - 1 ? AbortSignal.timeout(remaining) : undefined;
    const response = await get({ path: `${path}/${suffix}`, waitMs, signal });
    if ((response.sessionId !== undefined && response.sessionId !== sessionId) ||
        (response.profile !== undefined && response.profile !== profile)) throw new Error('Unexpected session or profile');
    return response;
  }
  const page = (from: number, to: number) => fetch(`messages?scope=seq&view=full&fromSeq=${from}&toSeq=${to}`);
  async function readThroughCursor() {
    // The range is inclusive. A page's lastSeq is the whole log's cursor and
    // can be newer than both the page and the wait snapshot.
    while (readSeq < lastSeq && reply.end === undefined && !reply.error) {
      const from = readSeq + 1, to = Math.min(readSeq + 64, lastSeq);
      const history = await page(from, to);
      const records = history.records;
      if (!Array.isArray(records) || records.length !== to - from + 1) throw new Error('Incomplete history range');
      for (const event of records) {
        if (event.seq !== ++readSeq) throw new Error('Unexpected history sequence');
        reply.accept(event);
      }
      if (reply.start === undefined || !history.touchedFiles?.length) continue;
      // File summaries belong to the whole page. Narrow mixed pages, including
      // the workspace summary logged immediately after the matching turn/end.
      const start = Math.max(from, reply.start);
      let end = reply.end ?? to;
      const next = records[end + 1 - from];
      if (next?.type === 'workspace/changes' && next.data.turn === reply.turn) end++;
      const mixed = records.some(e => (e.seq < start || e.seq > end) && (e.type === 'workspace/changes' || e.type === 'tool/result'));
      const files = mixed ? await page(start, end) : history;
      for (const file of files.touchedFiles ?? []) {
        if (typeof file !== 'string' || file.length > 512 || reply.files.size >= 64) { reply.truncated = true; continue; }
        reply.files.add(file);
      }
    }
  }

  let idleSeen = false;
  try {
    while (left() > 0) {
      // A resumed request may already have ended while another turn is busy.
      const waitMs = resume ? 1 : Math.min(300_000, left());
      resume = false;
      const wait = await fetch(`wait?afterSeq=${lastSeq}&timeoutMs=${waitMs}`, waitMs);
      if (!Number.isSafeInteger(wait.lastSeq) || wait.lastSeq < lastSeq) throw new Error('Invalid wait cursor');
      lastSeq = wait.lastSeq;
      // wait describes the entire session. A later turn can be waiting for
      // input even when our request already has a definitive outcome.
      const pending = wait.state?.startsWith('needs_') || wait.reason === 'input-required';
      try { await readThroughCursor(); }
      catch (error) {
        // Preserve a known need for human input if history is unavailable.
        if (!pending) throw error;
      }
      if (reply.error) return { ...result('failed'), error: { code: reply.error, message: 'Cannot confirm a successful reply for this turn.' } };
      if (reply.end !== undefined) return result('completed');
      if (pending) {
        const kind = wait.interaction?.kind ?? wait.pendingKind ?? 'input';
        const summary = wait.interaction?.summary;
        return { ...result(wait.state?.startsWith('needs_') ? wait.state : 'needs_input'),
          interaction: { kind, summary: typeof summary === 'string' ? summary.slice(0, 500) : undefined } };
      }
      if (wait.reason === 'timeout') { idleSeen = false; continue; }
      if (wait.state !== 'idle') throw new Error('Unexpected wait state');
      // Allow a short admission/idle race, but never poll a removed or stale
      // request forever, nor infer completion from a stable idle snapshot.
      if (idleSeen) return { ...result('unconfirmed'), error: { code: 'unconfirmed', message: 'Idle without a matching completed turn. Inspect the session.' } };
      idleSeen = true;
      await delay(Math.min(200, left()));
    }
  } catch (cause) {
    if (!signal?.aborted && left() > 0) {
      const error = cause as NodeJS.ErrnoException;
      return { ...result('unconfirmed'), error: { code: error.code ?? 'read_error', message: error.message } };
    }
  }
  return result('timeout');
}
