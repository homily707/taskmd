import { readFileSync } from 'node:fs';
import { request } from 'node:http';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { isValidTaskCode } from './core/codes.js';

const help = `dshctl [--profile NAME] [--json] COMMAND
  meta
  sessions [--task REF]
  create (--cwd DIR | --workspace-id ID) [--task REF] [--agent-preset NAME]
         [--model PROVIDER/MODEL [--reasoning-effort LEVEL]] [PROMPT] [--request-id KEY]
  (bind | unbind) REF SID
  send SID PROMPT [--mode queue] [--request-id KEY]
  wait SID [--after-seq N] [--timeout SECONDS]  (default 300)
  read SID [--last | --last-turn | --tail N | --after-seq N | --seq N[..M]]
           [--view dialogue|compact|full] [--max-chars N] [--include-thinking (full only)]
  (cancel | fork) SID

REF is a task UUID, code or directory (use ./ for ambiguous names).
PROMPT is --prompt TEXT or --prompt-file PATH (use - for stdin).
Profile selection: --profile, DSH_PROFILE, then web before desktop.
Exit: 0 success, 1 error, 2 waiting for user, 124 wait timed out (session continues).`;

const text = { type: 'string' } as const;
const flag = { type: 'boolean' } as const;
const message = { prompt: text, 'prompt-file': text, 'request-id': text };
const commands = {
  meta: {}, sessions: { task: text },
  create: { ...message, task: text, cwd: text, 'workspace-id': text, 'agent-preset': text, model: text, 'reasoning-effort': text },
  bind: {}, unbind: {}, send: { ...message, mode: text },
  wait: { 'after-seq': text, timeout: text },
  read: { last: flag, 'last-turn': flag, tail: text, 'after-seq': text, seq: text, view: text, 'max-chars': text, 'include-thinking': flag },
  cancel: {}, fork: {},
};
const options = { ...commands.create, ...commands.send, ...commands.wait, ...commands.read, profile: text, json: flag, help: { ...flag, short: 'h' } };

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
function taskRef(value: string) {
  return isValidTaskCode(value) || /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value) ? value : resolve(value);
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
  const count = ['meta', 'sessions', 'create'].includes(name) ? 0 : ['bind', 'unbind'].includes(name) ? 2 : 1;
  check(params.length === count && params.every(arg => arg.trim()), `${name} expects ${count} positional argument(s). Run dshctl --help.`);
  return { name, params, values };
}

type Command = NonNullable<ReturnType<typeof parse>>;
type Call = { method: 'GET' | 'POST' | 'DELETE'; path: string; body?: object; waitMs?: number };
const transportGraceMs = 30_000;

function buildCall({ name, params, values: v }: Command): Call {
  const sessions = '/v1/sessions';
  const task = v.task && taskRef(v.task);
  const sid = params.at(-1);
  check(sid !== '.' && sid !== '..', 'Invalid session ID');
  const session = `${sessions}/${encodeURIComponent(sid ?? '')}`;
  const query = new URLSearchParams();
  if (v['after-seq']) query.set('afterSeq', String(integer(v['after-seq'], -1, '--after-seq')));
  switch (name) {
    case 'meta': return { method: 'GET', path: '/v1/meta' };
    case 'sessions': return { method: 'GET', path: task ? `${sessions}?${new URLSearchParams({ task })}` : sessions };
    case 'bind': case 'unbind':
      return { method: name === 'bind' ? 'POST' : 'DELETE', path: '/v1/bindings', body: { task: taskRef(params[0]), sessionId: sid } };
    case 'fork': case 'cancel': return { method: 'POST', path: `${session}/${name}` };
    case 'create': case 'send': {
      check(!v.prompt || !v['prompt-file'], 'Choose --prompt or --prompt-file');
      check(!v.mode || v.mode === 'queue', '--mode must be queue');
      if (name === 'create') check(!!v.cwd !== !!v['workspace-id'], 'Specify exactly one of --cwd and --workspace-id');
      check(!v['reasoning-effort'] || v.model, '--reasoning-effort requires --model');
      const model = v.model?.match(/^([^/]+)\/(.+)$/);
      check(!v.model || model, 'Expected --model PROVIDER/MODEL');
      const file = v['prompt-file'];
      const prompt = file ? readFileSync(file === '-' ? 0 : file, 'utf8') : v.prompt;
      check((name === 'create' && prompt === undefined) || prompt?.trim(), 'Expected a non-empty --prompt or --prompt-file');
      const body = { prompt, idempotencyKey: v['request-id'] };
      if (name === 'send') return { method: 'POST', path: `${session}/messages`, body: { ...body, mode: v.mode } };
      return { method: 'POST', path: sessions, body: {
        ...body, task, cwd: v.cwd && resolve(v.cwd), workspaceId: v['workspace-id'], agentPreset: v['agent-preset'],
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

// Only a failed connect can fall through to another profile. A dropped reply
// after connect may mean the Host already accepted a mutation.
async function invoke(profile: string | undefined, call: Call) {
  const selected = profile ?? (process.env.DSH_PROFILE || undefined);
  const root = process.env.DSH_HOME || join(homedir(), '.dsh');
  const profiles = selected ? [selected] : ['web', 'desktop'];
  for (const name of profiles) {
    check(/^[\w-][\w.-]*$/.test(name), 'Invalid profile name');
    const dir = name === process.env.DSH_PROFILE && process.env.DSH_PROFILE_DIR || join(root, 'profiles', name);
    try {
      return await exchange(join(dir, 'data/taskmd/control.sock'), call);
    } catch (e) {
      const error = e as NodeJS.ErrnoException;
      if (error.syscall !== 'connect' || !['ENOENT', 'ECONNREFUSED'].includes(error.code ?? '')) throw e;
    }
  }
  throw new CliError('dsh_not_running', `No taskmd control socket available for ${profiles.join(', ')}`);
}

async function exchange(socketPath: string, { method, path, body, waitMs = 0 }: Call) {
  const data = body && JSON.stringify(body);
  const headers = data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {};
  const response = await new Promise<import('node:http').IncomingMessage>((accept, reject) => {
    const req = request({ socketPath, method, path, headers, agent: false }, accept);
    req.on('error', reject);
    req.setTimeout(waitMs + transportGraceMs, () => req.destroy(new CliError('transport_timeout', 'Host did not respond. Check session status before retrying.')));
    req.end(data);
  });
  response.setEncoding('utf8');
  let raw = '';
  for await (const chunk of response) raw += chunk;
  const result = JSON.parse(raw);
  if (!result || typeof result !== 'object' || Array.isArray(result)) throw new CliError('invalid_response', 'Expected a JSON object');
  if (result.error || (response.statusCode ?? 500) >= 300) {
    const error = result.error;
    throw new CliError(error?.code ?? 'http_error', error?.message ?? `HTTP ${response.statusCode}`, error?.details);
  }
  return result;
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
    const result = await invoke(command.values.profile, buildCall(command));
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
