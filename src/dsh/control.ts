import { createHash, randomUUID } from 'node:crypto';
import { stat } from 'node:fs/promises';
import { isAbsolute } from 'node:path';
import { isValidTaskCode } from '../core/codes.js';
import { assertSessionId } from '../core/bindings.js';
import type { TaskFiles } from '../core/files.js';
import { TaskError } from '../types.js';
import { assistantText, readHistory } from './history.js';
import type { Handler } from './control-server.js';

type Model = { provider: string; model: string; reasoningEffort?: string };
type Session = { sessionId: string };
type State = { cursor: number; active: boolean; running: boolean; pendingInput: readonly string[] };
type Summary = Session & { cwd?: string; origin?: string; parentSessionId?: string; blank?: boolean; updatedAt: number; agentAvailable: boolean; running: boolean;
  projections?: { asOfSeq: number; values: { title?: string; modelSelection?: { next?: Model; lastUsed?: Model } } } };
export type Controller = Parameters<typeof readHistory>[0] & {
  list(request: {}, signal: AbortSignal): Promise<{ items: readonly Summary[] }>;
  state(request: Session, signal: AbortSignal): Promise<State>;
  create(request: { cwd?: string; workspaceId?: string; agentPreset?: string }): Promise<Session>;
  resolveAgent(id: string): Promise<{ agent: { model: { select(model: Model): void } } } | { error: Error }>;
  prompt(request: Session & { requestId: string; mode: 'queue'; content: { type: 'text'; text: string }[]; clientTimeZone: string }, signal: AbortSignal): Promise<unknown>;
  wait(request: Session & { timeoutMs: number; afterSeq: number; maxMessages: number }, signal: AbortSignal): Promise<{
    reason: 'idle' | 'input-required' | 'timeout'; state: State;
    output: { records: readonly { event: { type: string; data: unknown } }[] };
  }>;
  fork(request: Session): Promise<Session>;
  cancel(request: Session): { accepted: true };
};
export interface Services {
  profile: string;
  controller: Controller;
  models(): Promise<{ provider: string; model: string; efforts: string[] }[]>;
  workspaces(): { id: string; cwd: string; title: string }[];
  archivedSessionIds?(): readonly string[];
  validateModel(model: Model): Promise<unknown>;
  changes(sessionId: string, seq: number): readonly { path: string }[] | undefined;
  interaction(sessionId: string): { kind: string; summary: string } | undefined;
}

/** Validate a pasted ID against this profile before releasing either existing owner. */
export async function checkBindingTarget(
  controller: Pick<Controller, 'state'> | undefined, sessionId: string, signal: AbortSignal,
  archivedSessionIds?: () => readonly string[],
): Promise<void> {
  assertSessionId(sessionId);
  if (!controller) throw new TaskError('service_unavailable', '暂时无法核对本端会话，请稍后重试。');
  try { await controller.state({ sessionId }, signal); }
  catch {
    signal.throwIfAborted();
    throw new TaskError('session_unavailable', '找不到该会话或暂时无法访问，请核对本端会话 ID。');
  }
  signal.throwIfAborted();
  if (archivedSessionIds?.().includes(sessionId)) throw new TaskError('session_archived', '该会话已归档，请先恢复或选择其他会话。');
}

function invalid(message: string): never { throw new TaskError('invalid_request', message); }
function fields(body: unknown, ...keys: string[]) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) invalid('Expected a JSON object.');
  for (const name of Object.keys(body)) if (!keys.includes(name)) invalid(`Unexpected field: ${name}`);
  return body as Record<string, unknown>;
}
function text(value: unknown, name: string): string {
  if (typeof value !== 'string' || !value.trim() || value.includes('\0')) invalid(`Expected nonempty ${name}.`);
  return value;
}
function optional(value: unknown, name: string) { return value === undefined ? undefined : text(value, name); }
function session(value: unknown) {
  const id = text(value, 'sessionId');
  if (!/^[\w-][\w.-]{0,499}$/.test(id)) invalid('Invalid sessionId.');
  return id;
}
function requestKey(value: unknown) {
  const id = optional(value, 'idempotencyKey');
  if (id && id.length > 256) invalid('Request ID exceeds 256 characters.');
  return id;
}
function createInput(value: unknown) {
  const body = fields(value, 'cwd', 'workspaceId', 'task', 'agentPreset', 'model', 'prompt', 'idempotencyKey');
  const m = body.model === undefined ? undefined : fields(body.model, 'provider', 'model', 'reasoningEffort');
  return {
    cwd: optional(body.cwd, 'cwd'), workspaceId: optional(body.workspaceId, 'workspaceId'),
    task: optional(body.task, 'task'), agentPreset: optional(body.agentPreset, 'agentPreset'),
    prompt: optional(body.prompt, 'prompt'), idempotencyKey: requestKey(body.idempotencyKey),
    model: m && { provider: text(m.provider, 'provider'), model: text(m.model, 'model'), reasoningEffort: optional(m.reasoningEffort, 'reasoningEffort') },
  };
}
function integer(raw: string) {
  if (!/^-?\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) invalid('Expected an integer.');
  return Number(raw);
}
function checkQuery(params: URLSearchParams, ...keys: string[]) {
  for (const name of params.keys()) if (!keys.includes(name) || params.getAll(name).length !== 1) invalid(`Unexpected or repeated parameter: ${name}`);
}
async function resolveTask(files: TaskFiles, code: string) {
  if (!isValidTaskCode(code)) invalid('Expected a stored task code.');
  const { task, path } = await files.resolveCode(code);
  return { code: task.code, title: task.title, path, ...(task.archived ? { archived: true } : {}) };
}
function header(row?: Summary) {
  const values = row?.projections?.values;
  const model = values?.modelSelection?.next ?? values?.modelSelection?.lastUsed;
  return { cwd: row?.cwd, title: values?.title, model: model && `${model.provider}/${model.model}`, reasoningEffort: model?.reasoningEffort };
}

/** Preserve the original cursor on retry, including concurrent calls before prompt admission. */
function receipts() {
  const entries = new Map<string, { digest: string; result: Promise<unknown>; settled: boolean }>();
  return async (scope: string, input: { idempotencyKey?: string }, run: () => Promise<unknown>) => {
    if (!input.idempotencyKey) return run();
    const id = `${scope}:${input.idempotencyKey}`;
    const digest = createHash('sha256').update(JSON.stringify(input)).digest('hex');
    const previous = entries.get(id);
    if (previous) {
      if (previous.digest !== digest) throw new TaskError('request_conflict', 'Request ID already used with different arguments.');
      return previous.result;
    }
    if (entries.size >= 1024) {
      const oldest = [...entries].find(([, value]) => value.settled);
      if (!oldest) throw new TaskError('busy', 'Too many in-flight requests.');
      entries.delete(oldest[0]);
    }
    const entry = { digest, result: run(), settled: false };
    entries.set(id, entry);
    try { return await entry.result; }
    catch (error) {
      if (!(error instanceof TaskError && error.code === 'partially_applied')) entries.delete(id);
      throw error;
    } finally { entry.settled = true; }
  };
}

export function controlHandler(files: TaskFiles, services: Services): Handler {
  const { controller } = services;
  const once = receipts();
  function status(id: string, state: State) {
    const kind = state.pendingInput[0];
    const interaction = kind ? services.interaction(id) ?? { kind, summary: `DSH requires input (${kind}).` } : undefined;
    const pendingKind = interaction?.kind;
    return { live: state.active, lastSeq: state.cursor, pendingKind, interaction,
      state: pendingKind ? `needs_${pendingKind.replaceAll('-', '_')}` : state.running ? 'running' : 'idle' };
  }
  async function submit(sessionId: string, prompt: string | undefined, requestId: string, signal: AbortSignal) {
    const before = await controller.state({ sessionId }, signal);
    if (!prompt) return { sessionId, baseSeq: before.cursor, ...status(sessionId, before) };
    await controller.prompt({ sessionId, requestId, mode: 'queue', content: [{ type: 'text', text: prompt }],
      clientTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }, signal);
    return { sessionId, requestId, baseSeq: before.cursor, state: 'accepted' };
  }
  async function launch(input: ReturnType<typeof createInput>, signal: AbortSignal) {
    const { cwd, workspaceId, model, agentPreset, task, prompt } = input;
    if (!!cwd === !!workspaceId) invalid('Specify exactly one of cwd and workspaceId.');
    if (cwd && (!isAbsolute(cwd) || !(await stat(cwd)).isDirectory())) invalid('Expected an absolute directory.');
    const target = task ? await resolveTask(files, task) : undefined;
    const taskCode = target?.code;
    if (target?.archived) throw new TaskError('task_archived', '该任务已归档，请先恢复任务。');
    if (model) {
      const match = (await services.models()).find(m => m.provider === model.provider && m.model === model.model);
      if (!match || (model.reasoningEffort && !match.efforts.includes(model.reasoningEffort))) {
        throw new TaskError('invalid_model', 'Unknown model or reasoning effort. Check dshctl meta.');
      }
      await services.validateModel(model);
    }
    signal.throwIfAborted();
    let sessionId: string | undefined;
    let bound = false;
    try {
      ({ sessionId } = await controller.create({ cwd, workspaceId, agentPreset }));
      if (model) {
        // selectModel also changes the user's default. Select only on the new Agent.
        const result = await controller.resolveAgent(sessionId);
        if ('error' in result) throw result.error;
        result.agent.model.select(model);
      }
      if (taskCode) { await files.bindMain(taskCode, sessionId); bound = true; }
      return { ...await submit(sessionId, prompt, input.idempotencyKey ?? randomUUID(), signal), taskCode, bound };
    } catch (error) {
      sessionId ??= (error as { details?: Session }).details?.sessionId;
      if (!sessionId) throw error;
      throw new TaskError('partially_applied', `Session ${sessionId} created. Inspect it before retrying. ${String(error)}`, { sessionId, taskCode, bound });
    }
  }
  async function sessions(code: string | null, signal: AbortSignal) {
    const task = code === null ? undefined : await resolveTask(files, code);
    const bindings = new Map((await files.mainSessions(task?.code)).filter(b => b.local).map(b => [b.sessionId, b.code]));
    const archived = new Set(services.archivedSessionIds?.() ?? []);
    const { items } = await controller.list({}, signal);
    const result = [];
    for (const row of items) {
      const { sessionId, updatedAt } = row;
      if (row.origin === 'subagent' || row.origin === 'side' || archived.has(sessionId)) continue;
      if ((task || row.blank) && !bindings.has(sessionId)) continue;
      // Do not decompress every cold Session to list the catalog. Fetch authoritative cursors for a task.
      const current = task || row.agentAvailable || row.running
        ? status(sessionId, await controller.state({ sessionId }, signal))
        : { live: false, state: 'idle', lastSeq: row.projections?.asOfSeq ?? null, cached: true };
      result.push({ sessionId, taskCode: bindings.get(sessionId), updatedAt, ...(row.blank ? { blank: true } : {}), ...header(row), ...current });
      bindings.delete(sessionId);
    }
    if (task) {
      for (const [sessionId, taskCode] of bindings) {
        if (archived.has(sessionId)) continue;
        result.push({ sessionId, taskCode, state: 'unavailable', live: false });
      }
    }
    return { task, sessions: result };
  }
  async function wait(sessionId: string, params: URLSearchParams, signal: AbortSignal) {
    checkQuery(params, 'timeoutMs', 'afterSeq');
    const timeoutMs = integer(params.get('timeoutMs') ?? '300000');
    const afterSeq = integer(params.get('afterSeq') ?? '-1');
    if (timeoutMs < 0 || timeoutMs > 2147483647 || afterSeq < -1) invalid('Invalid wait bounds.');
    const request = { sessionId, afterSeq, timeoutMs: Math.max(1, timeoutMs), maxMessages: 3 };
    try {
      const { state, reason, output } = await controller.wait(request, signal);
      const assistantSummary = output.records.map(r => assistantText(r.event)).find(Boolean)?.slice(0, 800);
      const recentActivity = reason === 'timeout' ? assistantSummary || `Last event #${state.cursor}` : undefined;
      return { sessionId, ...status(sessionId, state), reason, assistantSummary, recentActivity };
    } catch (error) {
      if ((error as { code?: string }).code !== 'session/wait-timeout') throw error;
      const current = status(sessionId, await controller.state({ sessionId }, signal));
      return { sessionId, ...current, reason: current.pendingKind ? 'input-required' : current.state === 'idle' ? 'idle' : 'timeout' };
    }
  }
  return async (method, { pathname, searchParams: params }, body, signal) => {
    if (method === 'GET') fields(body);
    if (method === 'GET' && pathname === '/v1/meta') {
      checkQuery(params);
      const { homeDirectory, homeWorkspaceId, tasksDirectory } = (await files.state()).settings;
      return { profile: services.profile, pid: process.pid, homeDirectory, homeWorkspaceId, tasksDirectory, workspaces: services.workspaces(), models: await services.models() };
    }
    if (method === 'GET' && pathname === '/v1/sessions') {
      checkQuery(params, 'task');
      return sessions(params.get('task'), signal);
    }
    if (method !== 'GET') checkQuery(params);
    if (method === 'POST' && pathname === '/v1/sessions') {
      const input = createInput(body);
      return once('create', input, () => launch(input, signal));
    }
    if (pathname === '/v1/bindings' && (method === 'POST' || method === 'DELETE')) {
      const input = fields(body, 'task', 'sessionId');
      const sessionId = session(input.sessionId);
      const taskCode = (await resolveTask(files, text(input.task, 'task'))).code;
      if (method === 'POST') {
        await checkBindingTarget(controller, sessionId, signal, services.archivedSessionIds);
        await files.bindMain(taskCode, sessionId);
        return { sessionId, taskCode, bound: true };
      }
      await files.unbindMain(taskCode, sessionId);
      return { sessionId, taskCode, unbound: true };
    }
    const match = /^\/v1\/sessions\/([^/]+)\/(messages|wait|fork|cancel)$/.exec(pathname);
    if (!match) invalid('Unknown endpoint.');
    const sessionId = session(match[1]);
    switch (`${method} ${match[2]}`) {
      case 'GET messages': {
        const history = await readHistory(controller, sessionId, params, signal, seq => services.changes(sessionId, seq));
        const row = history.view === 'compact' ? (await controller.list({}, signal)).items.find(s => s.sessionId === sessionId) : undefined;
        return { profile: services.profile, sessionId, taskCode: await files.mainTaskCode(sessionId), ...header(row), ...history };
      }
      case 'POST messages': {
        const message = fields(body, 'prompt', 'mode', 'idempotencyKey');
        if (message.mode !== undefined && message.mode !== 'queue') invalid('Expected mode queue.');
        const input = { prompt: text(message.prompt, 'prompt'), idempotencyKey: requestKey(message.idempotencyKey) };
        return once(`send:${sessionId}`, input, () => submit(sessionId, input.prompt, input.idempotencyKey ?? randomUUID(), signal));
      }
      case 'GET wait': return wait(sessionId, params, signal);
      case 'POST cancel': {
        fields(body);
        return { sessionId, cancelled: controller.cancel({ sessionId }).accepted };
      }
      case 'POST fork': {
        fields(body);
        const child = await controller.fork({ sessionId });
        return { parentSessionId: sessionId, sessionId: child.sessionId };
      }
      default: invalid('Unsupported method.');
    }
  };
}
