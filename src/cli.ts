import { randomUUID } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { request } from 'node:http';
import { homedir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { isValidTaskCode } from './core/codes.js';
import { collect, resumeCommand, type Receipt } from './ask.js';

const help = `dshctl [--profile NAME] [--json] COMMAND
  meta
  sessions [--task CODE]
  ask [--workspace-id ID] [--cwd DIR] [--task CODE] [--agent-preset NAME]
      [--model PROVIDER/MODEL [--reasoning-effort LEVEL]] PROMPT [--request-id KEY] [--timeout SECONDS]
  ask --session SID PROMPT [--request-id KEY] [--timeout SECONDS]
  ask --resume --session SID --after-seq BASE --request-id KEY [--timeout SECONDS]
  create [--workspace-id ID] [--cwd DIR] [--task CODE] [--agent-preset NAME]
         [--model PROVIDER/MODEL [--reasoning-effort LEVEL]] [PROMPT] [--request-id KEY]
  (bind | unbind) CODE SID
  send SID PROMPT [--mode queue] [--request-id KEY]
  wait SID [--after-seq N] [--timeout SECONDS]  (default 300)
  read SID [--last | --last-turn | --tail N | --after-seq N | --seq N[..M]]
           [--view dialogue|compact|full] [--max-chars N] [--include-thinking (full only)]
  (cancel | fork) SID

CODE is a stored task code (case-insensitive).
Binding replaces any previous link for the task or session. Forks start unbound.
PROMPT is --prompt TEXT or --prompt-file PATH (use - for stdin).
New sessions use --workspace-id first, then --cwd, then the taskmd Home workspace.
Try: dshctl ask --prompt 'Summarize this project' --json
ask sends once, then waits without a default total limit. On input or timeout,
run the returned resume command with the original profile, baseSeq and requestId.
Resume requires --profile or DSH_PROFILE and only waits and reads. Never resend an uncertain write.
Profile selection: --profile, DSH_PROFILE, then web before desktop.
Exit: 0 success, 1 error, 2 waiting for user, 124 wait timed out (session continues).`;

const text = { type: 'string' } as const;
const flag = { type: 'boolean' } as const;
const message = { prompt: text, 'prompt-file': text, 'request-id': text };
const creation = { task: text, cwd: text, 'workspace-id': text, 'agent-preset': text, model: text, 'reasoning-effort': text };
const commands = {
  meta: {}, sessions: { task: text },
  create: { ...message, ...creation },
  ask: { ...message, ...creation, session: text, resume: flag, 'after-seq': text, timeout: text },
  bind: {}, unbind: {}, send: { ...message, mode: text },
  wait: { 'after-seq': text, timeout: text },
  read: { last: flag, 'last-turn': flag, tail: text, 'after-seq': text, seq: text, view: text, 'max-chars': text, 'include-thinking': flag },
  cancel: {}, fork: {},
};
const options = { ...commands.ask, ...commands.send, ...commands.wait, ...commands.read, profile: text, json: flag, help: { ...flag, short: 'h' } };

class CliError extends Error {
  constructor(readonly code: string, message: string, readonly details?: unknown) { super(message); }
}
function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new CliError('invalid_argument', message);
}
function integer(value: string, min: number, label: string) {
  const n = Number(value);
  check(/^-?\d+$/.test(value) && Number.isSafeInteger(n) && n >= min, `${label} must be an integer >= ${min}`);
  return n;
}
function taskCode(value: string) {
  check(isValidTaskCode(value), 'Expected a stored task code, e.g. T7 or T7.1');
  return value.trim();
}

function parse(argv: string[]) {
  // parseArgs normally interprets a separate negative value as a short option.
  const args = [...argv];
  const index = args.indexOf('--after-seq');
  if (index >= 0 && args[index + 1] === '-1') args.splice(index, 2, '--after-seq=-1');
  const { values, positionals: [command, ...params], tokens } = parseArgs({ args, options, allowPositionals: true, tokens: true });
  if (!args.length || values.help) return;
  check(Object.hasOwn(commands, command), 'Expected a command. Run dshctl --help for usage.');
  const name = command as keyof typeof commands;
  const seen = new Set<string>();
  for (const token of tokens) {
    if (token.kind !== 'option') continue;
    check(!seen.has(token.name), `Duplicate --${token.name}`);
    seen.add(token.name);
    check(['json', 'profile'].includes(token.name) || Object.hasOwn(commands[name], token.name), `Invalid --${token.name} for ${name}`);
    if (typeof token.value === 'string') check(token.value.trim(), `Empty --${token.name}`);
  }
  const count = ['meta', 'sessions', 'create', 'ask'].includes(name) ? 0 : ['bind', 'unbind'].includes(name) ? 2 : 1;
  check(params.length === count && params.every(arg => arg.trim()), `${name} expects ${count} positional argument(s). Run dshctl --help.`);
  return { name, params, values };
}

type Command = NonNullable<ReturnType<typeof parse>>;
type Call = { method: 'GET' | 'POST' | 'DELETE'; path: string; body?: object; waitMs?: number; signal?: AbortSignal };
const transportGraceMs = 30_000;

function buildCall({ name, params, values: v }: Command): Call {
  const sessions = '/v1/sessions';
  const task = v.task && taskCode(v.task);
  const sid = name === 'ask' ? v.session : params.at(-1);
  check(sid !== '.' && sid !== '..', 'Invalid session ID');
  const session = `${sessions}/${encodeURIComponent(sid ?? '')}`;
  const query = new URLSearchParams();
  if (v['after-seq']) query.set('afterSeq', String(integer(v['after-seq'], -1, '--after-seq')));
  switch (name) {
    case 'meta': return { method: 'GET', path: '/v1/meta' };
    case 'sessions': return { method: 'GET', path: task ? `${sessions}?${new URLSearchParams({ task })}` : sessions };
    case 'bind': case 'unbind':
      return { method: name === 'bind' ? 'POST' : 'DELETE', path: '/v1/bindings', body: { task: taskCode(params[0]), sessionId: sid } };
    case 'fork': case 'cancel': return { method: 'POST', path: `${session}/${name}` };
    case 'ask': case 'create': case 'send': {
      check(!v.prompt || !v['prompt-file'], 'Choose --prompt or --prompt-file');
      check(!v.mode || v.mode === 'queue', '--mode must be queue');
      const send = name === 'send' || (name === 'ask' && !!sid);
      check(!v['reasoning-effort'] || v.model, '--reasoning-effort requires --model');
      const model = v.model?.match(/^([^/]+)\/(.+)$/);
      check(!v.model || model, 'Expected --model PROVIDER/MODEL');
      const file = v['prompt-file'];
      const prompt = file ? readFileSync(file === '-' ? 0 : file, 'utf8') : v.prompt;
      check((name === 'create' && prompt === undefined) || prompt?.trim(), 'Expected a non-empty --prompt or --prompt-file');
      const body = { prompt, idempotencyKey: v['request-id'] };
      if (send) return { method: 'POST', path: `${session}/messages`, body: { ...body, mode: v.mode } };
      return { method: 'POST', path: sessions, body: {
        ...body, task, cwd: v.cwd && !v['workspace-id'] ? resolve(v.cwd) : undefined, workspaceId: v['workspace-id'], agentPreset: v['agent-preset'],
        model: model ? { provider: model[1], model: model[2], reasoningEffort: v['reasoning-effort'] } : undefined,
      } };
    }
    case 'wait': {
      const seconds = Number(v.timeout ?? 300);
      const waitMs = Math.round(seconds * 1000);
      check(seconds >= 0 && waitMs <= 2 ** 31 - 1 - transportGraceMs, 'Invalid --timeout in seconds');
      query.set('timeoutMs', String(waitMs));
      return { method: 'GET', path: `${session}/wait?${query}`, waitMs };
    }
    case 'read': {
      const scopes = (['last', 'last-turn', 'tail', 'after-seq', 'seq'] as const).filter(key => v[key] !== undefined);
      check(scopes.length <= 1, 'Choose only one read range');
      query.set('scope', scopes[0] ?? 'all');
      const view = v.view ?? 'dialogue';
      check(['dialogue', 'compact', 'full'].includes(view), 'Invalid --view');
      query.set('view', view);
      if (v.tail) query.set('n', String(integer(v.tail, 1, '--tail')));
      if (v.seq) {
        const range = v.seq.match(/^(\d+)(?:\.\.(\d+))?$/);
        check(range, 'Expected --seq N or N..M');
        const from = integer(range[1], 0, '--seq');
        query.set('fromSeq', String(from));
        query.set('toSeq', String(integer(range[2] ?? range[1], from, '--seq end')));
      }
      if (v['max-chars']) query.set('maxChars', String(integer(v['max-chars'], 1, '--max-chars')));
      if (v['include-thinking']) {
        check(view === 'full', '--include-thinking requires --view full');
        query.set('includeThinking', '1');
      }
      return { method: 'GET', path: `${session}/messages?${query}` };
    }
  }
}

// DSH stores canonical workspace paths, while Home can be a symlink.
function homeWorkspace(meta: { homeDirectory?: string; homeWorkspaceId?: string | null; workspaces?: { id: string; cwd: string }[] }) {
  const { homeDirectory, homeWorkspaceId, workspaces } = meta;
  if (!homeDirectory || !isAbsolute(homeDirectory)) {
    throw new CliError('home_not_configured', 'Configure taskmd Home or specify --workspace-id or --cwd.');
  }
  let home = resolve(homeDirectory);
  try { home = realpathSync(home); } catch { /* A registered directory can be temporarily offline. */ }
  // Older Hosts omit the ID. Never fall back to a different workspace for a stale ID.
  const matches = workspaces?.filter(w => homeWorkspaceId == null ? w.cwd === home : w.id === homeWorkspaceId) ?? [];
  if (matches.length !== 1 || !matches[0].id || matches[0].cwd !== home) {
    const reason = homeWorkspaceId == null ? 'No unique workspace for taskmd Home.' : 'Saved workspace is missing or does not match taskmd Home.';
    throw new CliError('home_workspace_unresolved', `${reason} Check dshctl meta or specify --workspace-id or --cwd.`);
  }
  return matches[0].id;
}

async function prepare(command: Command) {
  const call = buildCall(command);
  const { session, cwd, 'workspace-id': workspaceId } = command.values;
  let profile = command.values.profile;
  if ((command.name === 'create' || command.name === 'ask') && !session && !cwd && !workspaceId) {
    // Pin discovery before the write, even if another profile comes online.
    const meta = await invoke(profile, { method: 'GET', path: '/v1/meta' }, name => { profile = name; });
    if (meta.profile !== profile) throw new CliError('invalid_response', 'Unexpected Home profile');
    call.body = { ...call.body, workspaceId: homeWorkspace(meta) };
  }
  return { call, profile };
}

// Only a failed connect can fall through to another profile. A dropped reply
// after connect may mean the Host already accepted a mutation.
const profilePattern = /^[\w-][\w.-]*$/;
async function invoke(profile: string | undefined, call: Call, onAttempt?: (name: string) => void) {
  const selected = profile ?? (process.env.DSH_PROFILE || undefined);
  const root = process.env.DSH_HOME || join(homedir(), '.dsh');
  const profiles = selected ? [selected] : ['web', 'desktop'];
  for (const name of profiles) {
    check(profilePattern.test(name), 'Invalid profile name');
    const dir = name === process.env.DSH_PROFILE && process.env.DSH_PROFILE_DIR || join(root, 'profiles', name);
    onAttempt?.(name);
    try {
      return await exchange(join(dir, 'data/taskmd/control.sock'), call);
    } catch (e) {
      const error = e as NodeJS.ErrnoException;
      if (error.syscall !== 'connect' || !['ENOENT', 'ECONNREFUSED'].includes(error.code ?? '')) throw e;
    }
  }
  throw new CliError('dsh_not_running', `No taskmd control socket available for ${profiles.join(', ')}`);
}

async function exchange(socketPath: string, { method, path, body, waitMs = 0, signal }: Call) {
  const data = body && JSON.stringify(body);
  const headers = data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {};
  const response = await new Promise<import('node:http').IncomingMessage>((accept, reject) => {
    const req = request({ socketPath, method, path, headers, agent: false, signal }, accept);
    req.on('error', reject);
    req.setTimeout(waitMs + transportGraceMs, () => req.destroy(new CliError('transport_timeout', 'Host did not respond. Check session status before retrying.')));
    req.end(data);
  });
  response.setEncoding('utf8');
  let raw = '';
  for await (const chunk of response) raw += chunk;
  let result;
  try { result = JSON.parse(raw); }
  catch { throw new CliError('invalid_response', 'Expected valid JSON from Host'); }
  if (!result || typeof result !== 'object' || Array.isArray(result)) throw new CliError('invalid_response', 'Expected a JSON object');
  if (result.error || (response.statusCode ?? 500) >= 300) {
    const error = result.error;
    throw new CliError(error?.code ?? 'http_error', error?.message ?? `HTTP ${response.statusCode}`, error?.details);
  }
  return result;
}

const sessionIdPattern = /^[\w-][\w.-]{0,499}$/;
async function ask(command: Command) {
  const v = command.values;
  const timeoutMs = v.timeout === undefined ? undefined : Math.round(Number(v.timeout) * 1000);
  check(timeoutMs === undefined || (Number.isSafeInteger(timeoutMs) && Number(v.timeout) >= 0), 'Invalid --timeout in seconds');
  check(!v['request-id'] || v['request-id'].length <= 256, 'Request ID exceeds 256 characters');
  if (v.session) {
    check(sessionIdPattern.test(v.session), 'Invalid session ID');
    for (const key of Object.keys(creation)) check(!Object.hasOwn(v, key), `Cannot use --${key} with --session`);
  }
  let profile = v.profile || process.env.DSH_PROFILE;
  if (profile) check(profilePattern.test(profile), 'Invalid profile name');
  let receipt: Receipt;
  if (v.resume) {
    check(profile && v.session && v['request-id'] && v['after-seq'], '--resume requires a profile, --session, --request-id and --after-seq (original baseSeq)');
    check(!v.prompt && !v['prompt-file'], '--resume does not send a prompt');
    receipt = { profile, sessionId: v.session, requestId: v['request-id'], baseSeq: integer(v['after-seq'], -1, '--after-seq') };
  } else {
    check(v['after-seq'] === undefined, '--after-seq requires --resume');
    const requestId = v['request-id'] ?? randomUUID();
    const prepared = await prepare({ ...command, values: { ...v, 'request-id': requestId } });
    let sessionId = v.session;
    try {
      const ack = await invoke(prepared.profile, prepared.call, name => { profile = name; });
      if (!sessionId && typeof ack.sessionId === 'string' && sessionIdPattern.test(ack.sessionId)) sessionId = ack.sessionId;
      if (!profile || !sessionId || ack.sessionId !== sessionId || ack.requestId !== requestId ||
          !Number.isSafeInteger(ack.baseSeq) || ack.baseSeq < -1 || ack.state !== 'accepted') {
        throw new CliError('invalid_response', 'Unconfirmed prompt receipt. Inspect the session before retrying.');
      }
      receipt = { profile, sessionId, requestId, baseSeq: ack.baseSeq };
    } catch (cause) {
      const error = cause as NodeJS.ErrnoException;
      const details = cause instanceof CliError ? cause.details as { sessionId?: string; taskCode?: string; bound?: boolean } | undefined : undefined;
      sessionId ??= details?.sessionId;
      throw new CliError(error.code ?? 'dispatch_error', error.message, { profile, requestId, sessionId,
        taskCode: details?.taskCode, bound: details?.bound, hint: 'Check sessions and history before resending. The write was not retried.' });
    }
  }
  const result = await collect(receipt, timeoutMs, !!v.resume, call => invoke(receipt.profile, { method: 'GET', ...call }));
  const { status, answer, ...info } = result;
  const exit = status === 'completed' ? 0 : status === 'timeout' ? 124 : status.startsWith('needs_') ? 2 : 1;
  const resume = exit && status !== 'failed' ? resumeCommand(receipt) : undefined;
  const output = v.json ? JSON.stringify({ ...result, resume }) : [fields({ status, ...info }), answer, resume].filter(Boolean).join('\n');
  if (exit === 1) console.error(output);
  else console.log(output);
  process.exitCode = exit;
}

function fields(data: object) {
  return Object.entries(data).filter(([, value]) => value != null)
    .map(([key, value]) => `${key}=${typeof value === 'object' ? JSON.stringify(value) : value}`).join('  ');
}

interface HistoryRecord { role?: string; seq: number; text?: string; truncated?: boolean; tool?: string }
function render({ name, values }: Command, result: Record<string, any>): string {
  if (values.json) return JSON.stringify(result);
  if (name === 'meta') {
    const { workspaces, models, ...meta } = result;
    return [fields(meta), ...workspaces.map((w: object) => `workspace  ${fields(w)}`),
      ...models.map((m: { provider: string; model: string; efforts: string[] }) => `model  ${m.provider}/${m.model}  ${m.efforts.join(' ')}`)].join('\n');
  }
  if (name === 'sessions') return result.sessions.map(fields).join('\n') || 'No sessions';
  if (name !== 'read') return fields(result);
  const records: HistoryRecord[] = result.records;
  if (values.view === 'full') return records.map(record => JSON.stringify(record)).join('\n');
  if (values.last && values.view !== 'compact') return records.at(-1)?.text ?? '';
  if (values.view !== 'compact') return records.map(r => `${r.role}: ${r.text}`).join('\n\n');
  const { records: _, touchedFiles, ...header } = result;
  const lines = [`# DSH Session  ${fields(header)}`, `Touched files: ${touchedFiles.join(', ') || '—'}`];
  for (const r of records) {
    const label = r.role === 'tool' ? `- [seq ${r.seq}] ${r.tool ?? 'tool'}` : `\n[seq ${r.seq}] ${r.role}`;
    lines.push(`${label}: ${r.text}${r.truncated ? ' (truncated)' : ''}`);
  }
  const truncated = records.find(r => r.truncated);
  const profile = values.profile ?? result.profile;
  if (truncated) lines.push(`\nInspect: dshctl${profile ? ` --profile ${profile}` : ''} read ${result.sessionId} --seq ${truncated.seq} --view full`);
  return lines.join('\n');
}

async function main(argv: string[]) {
  try {
    const command = parse(argv);
    if (!command) return console.log(help);
    if (command.name === 'ask') return await ask(command);
    const { profile, call } = await prepare(command);
    const result = await invoke(profile, call);
    console.log(render(command, result));
    if (command.name === 'wait') {
      if (result.state?.startsWith('needs_')) process.exitCode = 2;
      else if (result.reason === 'timeout') process.exitCode = 124;
      else if (result.state !== 'idle') process.exitCode = 1;
    }
  } catch (e) {
    const error = e as NodeJS.ErrnoException & { details?: unknown };
    const code = error.code ?? 'cli_error';
    const failure = { code, message: error.message, details: error.details };
    console.error(argv.includes('--json') ? JSON.stringify({ error: failure }) : `${code}: ${error.message}${error.details ? ` ${JSON.stringify(error.details)}` : ''}`);
    process.exitCode = 1;
  }
}

await main(process.argv.slice(2));
