#!/usr/bin/env node
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/cli.ts
import { randomUUID } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { request } from "node:http";
import { homedir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";
import { parseArgs } from "node:util";

// src/core/codes.ts
var TASK_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,23}$/;
function isValidTaskCode(code) {
  return TASK_CODE_PATTERN.test(code.trim());
}
__name(isValidTaskCode, "isValidTaskCode");

// src/ask.ts
import { setTimeout as delay } from "node:timers/promises";
function resumeCommand({ profile, sessionId, requestId, baseSeq }) {
  const key = /^[\w.-]+$/.test(requestId) ? requestId : `'${requestId.replaceAll("'", "'\\''")}'`;
  return `dshctl --profile ${profile} ask --resume --session ${sessionId} --after-seq ${baseSeq} --request-id=${key} --json`;
}
__name(resumeCommand, "resumeCommand");
function text(message2) {
  return message2?.content?.filter((b) => b.type === "text" && typeof b.text === "string").map((b) => b.text).join("\n").trim() ?? "";
}
__name(text, "text");
var Reply = class {
  constructor(requestId) {
    this.requestId = requestId;
  }
  static {
    __name(this, "Reply");
  }
  current;
  step;
  queued = /* @__PURE__ */ new Set();
  candidate;
  instructionBudget = 4096;
  userInstructions = [];
  files = /* @__PURE__ */ new Set();
  truncated = false;
  turn;
  start;
  end;
  reason;
  error;
  accept({ seq, type, data, surfaceOp }) {
    if (this.error || this.end !== void 0 || surfaceOp !== void 0 && surfaceOp !== "append") return;
    if (type === "agent/inbox/spliced") {
      for (const { source } of data.inserted ?? []) {
        if (!source?.rpcId) continue;
        if (data.target === "next-turn") this.queued.add(source.rpcId);
        if (data.target === "next-step") this.queued.delete(source.rpcId);
      }
    } else if (type === "turn/start") {
      if (this.turn !== void 0) this.error = "missing_turn_end";
      this.current = data.turn;
      this.step = void 0;
    } else if (type === "turn/end") {
      this.current = void 0;
      if (this.turn === void 0) return;
      if (data.turn !== this.turn) {
        this.error = "turn_mismatch";
        return;
      }
      this.end = seq;
      this.reason = data.reason?.kind;
      if (this.reason !== "completed") this.error = "turn_failed";
      else if (!this.candidate) this.error = "no_final_answer";
    } else if (type === "user/message" && (data.source?.kind === "user" || data.source?.kind === "user-rpc")) {
      const rpcId = data.source.rpcId;
      if (rpcId === this.requestId) {
        if (this.turn !== void 0 || !Number.isSafeInteger(this.current)) {
          this.error = "ambiguous_turn";
          return;
        }
        this.start = seq;
        this.turn = this.current;
      } else if (this.turn !== void 0) {
        if (rpcId && this.queued.has(rpcId)) {
          this.error = "ambiguous_turn";
          return;
        }
        const instruction = text(data);
        const size = this.userInstructions.length < 20 ? this.instructionBudget : 0;
        if (instruction.length > size) this.truncated = true;
        if (instruction && size) {
          this.userInstructions.push({ seq, text: instruction.slice(0, size) });
          this.instructionBudget -= Math.min(size, instruction.length);
        }
      }
      if (rpcId) this.queued.delete(rpcId);
      this.candidate = void 0;
    } else if (type === "step/start") {
      this.step = data.step;
      this.candidate = void 0;
    } else if (this.turn !== void 0 && type === "assistant/message") {
      this.candidate = void 0;
      if (data.turn !== void 0 && data.turn !== this.turn || data.step !== void 0 && this.step !== void 0 && data.step !== this.step) {
        this.error = "turn_mismatch";
        return;
      }
      const finish = data.stream?.at(-1)?.chunk;
      if (data.interrupted || data.message?.content?.some((b) => b.type === "tool-call") || finish?.type === "finish" && finish.reason?.kind !== "stop") return;
      const value = text(data.message);
      if (value) this.candidate = { seq, text: value.slice(0, 16384) };
      if (value.length > 16384) this.truncated = true;
    } else if (type === "assistant/attempt" || type === "tool/call" || type === "tool/result") {
      this.candidate = void 0;
    }
  }
  result(completed) {
    const final = completed ? this.candidate : void 0;
    return {
      turn: this.turn,
      reason: this.reason,
      answer: final?.text ?? null,
      answerSeq: final?.seq,
      userInstructions: this.userInstructions,
      touchedFiles: [...this.files],
      truncated: this.truncated || void 0
    };
  }
};
async function collect(receipt, timeoutMs, resume, get) {
  const { profile, sessionId, requestId, baseSeq } = receipt;
  const path = `/v1/sessions/${sessionId}`;
  const reply = new Reply(requestId);
  const deadline = timeoutMs === void 0 ? Infinity : performance.now() + timeoutMs;
  const left = /* @__PURE__ */ __name(() => Math.ceil(deadline - performance.now()), "left");
  let lastSeq = baseSeq;
  let readSeq = baseSeq;
  let signal;
  function result(status) {
    return { ...receipt, sessionRef: `@dsh-session(${profile}, ${sessionId})`, lastSeq, status, ...reply.result(status === "completed") };
  }
  __name(result, "result");
  async function fetch(suffix, waitMs) {
    const remaining = left();
    if (remaining <= 0) throw new Error("Deadline expired");
    signal = remaining <= 2 ** 31 - 1 ? AbortSignal.timeout(remaining) : void 0;
    const response = await get({ path: `${path}/${suffix}`, waitMs, signal });
    if (response.sessionId !== void 0 && response.sessionId !== sessionId || response.profile !== void 0 && response.profile !== profile) throw new Error("Unexpected session or profile");
    return response;
  }
  __name(fetch, "fetch");
  const page = /* @__PURE__ */ __name((from, to) => fetch(`messages?scope=seq&view=full&fromSeq=${from}&toSeq=${to}`), "page");
  async function readThroughCursor() {
    while (readSeq < lastSeq && reply.end === void 0 && !reply.error) {
      const from = readSeq + 1, to = Math.min(readSeq + 64, lastSeq);
      const history = await page(from, to);
      const records = history.records;
      if (!Array.isArray(records) || records.length !== to - from + 1) throw new Error("Incomplete history range");
      for (const event of records) {
        if (event.seq !== ++readSeq) throw new Error("Unexpected history sequence");
        reply.accept(event);
      }
      if (reply.start === void 0 || !history.touchedFiles?.length) continue;
      const start = Math.max(from, reply.start);
      let end = reply.end ?? to;
      const next = records[end + 1 - from];
      if (next?.type === "workspace/changes" && next.data.turn === reply.turn) end++;
      const mixed = records.some((e) => (e.seq < start || e.seq > end) && (e.type === "workspace/changes" || e.type === "tool/result"));
      const files = mixed ? await page(start, end) : history;
      for (const file of files.touchedFiles ?? []) {
        if (typeof file !== "string" || file.length > 512 || reply.files.size >= 64) {
          reply.truncated = true;
          continue;
        }
        reply.files.add(file);
      }
    }
  }
  __name(readThroughCursor, "readThroughCursor");
  let idleSeen = false;
  try {
    while (left() > 0) {
      const waitMs = resume ? 1 : Math.min(3e5, left());
      resume = false;
      const wait = await fetch(`wait?afterSeq=${lastSeq}&timeoutMs=${waitMs}`, waitMs);
      if (!Number.isSafeInteger(wait.lastSeq) || wait.lastSeq < lastSeq) throw new Error("Invalid wait cursor");
      lastSeq = wait.lastSeq;
      const pending = wait.state?.startsWith("needs_") || wait.reason === "input-required";
      try {
        await readThroughCursor();
      } catch (error) {
        if (!pending) throw error;
      }
      if (reply.error) return { ...result("failed"), error: { code: reply.error, message: "Cannot confirm a successful reply for this turn." } };
      if (reply.end !== void 0) return result("completed");
      if (pending) {
        const kind = wait.interaction?.kind ?? wait.pendingKind ?? "input";
        const summary = wait.interaction?.summary;
        return {
          ...result(wait.state?.startsWith("needs_") ? wait.state : "needs_input"),
          interaction: { kind, summary: typeof summary === "string" ? summary.slice(0, 500) : void 0 }
        };
      }
      if (wait.reason === "timeout") {
        idleSeen = false;
        continue;
      }
      if (wait.state !== "idle") throw new Error("Unexpected wait state");
      if (idleSeen) return { ...result("unconfirmed"), error: { code: "unconfirmed", message: "Idle without a matching completed turn. Inspect the session." } };
      idleSeen = true;
      await delay(Math.min(200, left()));
    }
  } catch (cause) {
    if (!signal?.aborted && left() > 0) {
      const error = cause;
      return { ...result("unconfirmed"), error: { code: error.code ?? "read_error", message: error.message } };
    }
  }
  return result("timeout");
}
__name(collect, "collect");

// src/cli.ts
var help = `dshctl [--profile NAME] [--json] COMMAND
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
var text2 = { type: "string" };
var flag = { type: "boolean" };
var message = { prompt: text2, "prompt-file": text2, "request-id": text2 };
var creation = { task: text2, cwd: text2, "workspace-id": text2, "agent-preset": text2, model: text2, "reasoning-effort": text2 };
var commands = {
  meta: {},
  sessions: { task: text2 },
  create: { ...message, ...creation },
  ask: { ...message, ...creation, session: text2, resume: flag, "after-seq": text2, timeout: text2 },
  bind: {},
  unbind: {},
  send: { ...message, mode: text2 },
  wait: { "after-seq": text2, timeout: text2 },
  read: { last: flag, "last-turn": flag, tail: text2, "after-seq": text2, seq: text2, view: text2, "max-chars": text2, "include-thinking": flag },
  cancel: {},
  fork: {}
};
var options = { ...commands.ask, ...commands.send, ...commands.wait, ...commands.read, profile: text2, json: flag, help: { ...flag, short: "h" } };
var CliError = class extends Error {
  constructor(code, message2, details) {
    super(message2);
    this.code = code;
    this.details = details;
  }
  static {
    __name(this, "CliError");
  }
};
function check(condition, message2) {
  if (!condition) throw new CliError("invalid_argument", message2);
}
__name(check, "check");
function integer(value, min, label) {
  const n = Number(value);
  check(/^-?\d+$/.test(value) && Number.isSafeInteger(n) && n >= min, `${label} must be an integer >= ${min}`);
  return n;
}
__name(integer, "integer");
function taskCode(value) {
  check(isValidTaskCode(value), "Expected a stored task code, e.g. T7 or T7.1");
  return value.trim();
}
__name(taskCode, "taskCode");
function parse(argv) {
  const args = [...argv];
  const index = args.indexOf("--after-seq");
  if (index >= 0 && args[index + 1] === "-1") args.splice(index, 2, "--after-seq=-1");
  const { values, positionals: [command, ...params], tokens } = parseArgs({ args, options, allowPositionals: true, tokens: true });
  if (!args.length || values.help) return;
  check(Object.hasOwn(commands, command), "Expected a command. Run dshctl --help for usage.");
  const name = command;
  const seen = /* @__PURE__ */ new Set();
  for (const token of tokens) {
    if (token.kind !== "option") continue;
    check(!seen.has(token.name), `Duplicate --${token.name}`);
    seen.add(token.name);
    check(["json", "profile"].includes(token.name) || Object.hasOwn(commands[name], token.name), `Invalid --${token.name} for ${name}`);
    if (typeof token.value === "string") check(token.value.trim(), `Empty --${token.name}`);
  }
  const count = ["meta", "sessions", "create", "ask"].includes(name) ? 0 : ["bind", "unbind"].includes(name) ? 2 : 1;
  check(params.length === count && params.every((arg) => arg.trim()), `${name} expects ${count} positional argument(s). Run dshctl --help.`);
  return { name, params, values };
}
__name(parse, "parse");
var transportGraceMs = 3e4;
function buildCall({ name, params, values: v }) {
  const sessions = "/v1/sessions";
  const task = v.task && taskCode(v.task);
  const sid = name === "ask" ? v.session : params.at(-1);
  check(sid !== "." && sid !== "..", "Invalid session ID");
  const session = `${sessions}/${encodeURIComponent(sid ?? "")}`;
  const query = new URLSearchParams();
  if (v["after-seq"]) query.set("afterSeq", String(integer(v["after-seq"], -1, "--after-seq")));
  switch (name) {
    case "meta":
      return { method: "GET", path: "/v1/meta" };
    case "sessions":
      return { method: "GET", path: task ? `${sessions}?${new URLSearchParams({ task })}` : sessions };
    case "bind":
    case "unbind":
      return { method: name === "bind" ? "POST" : "DELETE", path: "/v1/bindings", body: { task: taskCode(params[0]), sessionId: sid } };
    case "fork":
    case "cancel":
      return { method: "POST", path: `${session}/${name}` };
    case "ask":
    case "create":
    case "send": {
      check(!v.prompt || !v["prompt-file"], "Choose --prompt or --prompt-file");
      check(!v.mode || v.mode === "queue", "--mode must be queue");
      const send = name === "send" || name === "ask" && !!sid;
      check(!v["reasoning-effort"] || v.model, "--reasoning-effort requires --model");
      const model = v.model?.match(/^([^/]+)\/(.+)$/);
      check(!v.model || model, "Expected --model PROVIDER/MODEL");
      const file = v["prompt-file"];
      const prompt = file ? readFileSync(file === "-" ? 0 : file, "utf8") : v.prompt;
      check(name === "create" && prompt === void 0 || prompt?.trim(), "Expected a non-empty --prompt or --prompt-file");
      const body = { prompt, idempotencyKey: v["request-id"] };
      if (send) return { method: "POST", path: `${session}/messages`, body: { ...body, mode: v.mode } };
      return { method: "POST", path: sessions, body: {
        ...body,
        task,
        cwd: v.cwd && !v["workspace-id"] ? resolve(v.cwd) : void 0,
        workspaceId: v["workspace-id"],
        agentPreset: v["agent-preset"],
        model: model ? { provider: model[1], model: model[2], reasoningEffort: v["reasoning-effort"] } : void 0
      } };
    }
    case "wait": {
      const seconds = Number(v.timeout ?? 300);
      const waitMs = Math.round(seconds * 1e3);
      check(seconds >= 0 && waitMs <= 2 ** 31 - 1 - transportGraceMs, "Invalid --timeout in seconds");
      query.set("timeoutMs", String(waitMs));
      return { method: "GET", path: `${session}/wait?${query}`, waitMs };
    }
    case "read": {
      const scopes = ["last", "last-turn", "tail", "after-seq", "seq"].filter((key) => v[key] !== void 0);
      check(scopes.length <= 1, "Choose only one read range");
      query.set("scope", scopes[0] ?? "all");
      const view = v.view ?? "dialogue";
      check(["dialogue", "compact", "full"].includes(view), "Invalid --view");
      query.set("view", view);
      if (v.tail) query.set("n", String(integer(v.tail, 1, "--tail")));
      if (v.seq) {
        const range = v.seq.match(/^(\d+)(?:\.\.(\d+))?$/);
        check(range, "Expected --seq N or N..M");
        const from = integer(range[1], 0, "--seq");
        query.set("fromSeq", String(from));
        query.set("toSeq", String(integer(range[2] ?? range[1], from, "--seq end")));
      }
      if (v["max-chars"]) query.set("maxChars", String(integer(v["max-chars"], 1, "--max-chars")));
      if (v["include-thinking"]) {
        check(view === "full", "--include-thinking requires --view full");
        query.set("includeThinking", "1");
      }
      return { method: "GET", path: `${session}/messages?${query}` };
    }
  }
}
__name(buildCall, "buildCall");
function homeWorkspace(meta) {
  const { homeDirectory, homeWorkspaceId, workspaces } = meta;
  if (!homeDirectory || !isAbsolute(homeDirectory)) {
    throw new CliError("home_not_configured", "Configure taskmd Home or specify --workspace-id or --cwd.");
  }
  let home = resolve(homeDirectory);
  try {
    home = realpathSync(home);
  } catch {
  }
  const matches = workspaces?.filter((w) => homeWorkspaceId == null ? w.cwd === home : w.id === homeWorkspaceId) ?? [];
  if (matches.length !== 1 || !matches[0].id || matches[0].cwd !== home) {
    const reason = homeWorkspaceId == null ? "No unique workspace for taskmd Home." : "Saved workspace is missing or does not match taskmd Home.";
    throw new CliError("home_workspace_unresolved", `${reason} Check dshctl meta or specify --workspace-id or --cwd.`);
  }
  return matches[0].id;
}
__name(homeWorkspace, "homeWorkspace");
async function prepare(command) {
  const call = buildCall(command);
  const { session, cwd, "workspace-id": workspaceId } = command.values;
  let profile = command.values.profile;
  if ((command.name === "create" || command.name === "ask") && !session && !cwd && !workspaceId) {
    const meta = await invoke(profile, { method: "GET", path: "/v1/meta" }, (name) => {
      profile = name;
    });
    if (meta.profile !== profile) throw new CliError("invalid_response", "Unexpected Home profile");
    call.body = { ...call.body, workspaceId: homeWorkspace(meta) };
  }
  return { call, profile };
}
__name(prepare, "prepare");
var profilePattern = /^[\w-][\w.-]*$/;
async function invoke(profile, call, onAttempt) {
  const selected = profile ?? (process.env.DSH_PROFILE || void 0);
  const root = process.env.DSH_HOME || join(homedir(), ".dsh");
  const profiles = selected ? [selected] : ["web", "desktop"];
  for (const name of profiles) {
    check(profilePattern.test(name), "Invalid profile name");
    const dir = name === process.env.DSH_PROFILE && process.env.DSH_PROFILE_DIR || join(root, "profiles", name);
    onAttempt?.(name);
    try {
      return await exchange(join(dir, "data/taskmd/control.sock"), call);
    } catch (e) {
      const error = e;
      if (error.syscall !== "connect" || !["ENOENT", "ECONNREFUSED"].includes(error.code ?? "")) throw e;
    }
  }
  throw new CliError("dsh_not_running", `No taskmd control socket available for ${profiles.join(", ")}`);
}
__name(invoke, "invoke");
async function exchange(socketPath, { method, path, body, waitMs = 0, signal }) {
  const data = body && JSON.stringify(body);
  const headers = data ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) } : {};
  const response = await new Promise((accept, reject) => {
    const req = request({ socketPath, method, path, headers, agent: false, signal }, accept);
    req.on("error", reject);
    req.setTimeout(waitMs + transportGraceMs, () => req.destroy(new CliError("transport_timeout", "Host did not respond. Check session status before retrying.")));
    req.end(data);
  });
  response.setEncoding("utf8");
  let raw = "";
  for await (const chunk of response) raw += chunk;
  let result;
  try {
    result = JSON.parse(raw);
  } catch {
    throw new CliError("invalid_response", "Expected valid JSON from Host");
  }
  if (!result || typeof result !== "object" || Array.isArray(result)) throw new CliError("invalid_response", "Expected a JSON object");
  if (result.error || (response.statusCode ?? 500) >= 300) {
    const error = result.error;
    throw new CliError(error?.code ?? "http_error", error?.message ?? `HTTP ${response.statusCode}`, error?.details);
  }
  return result;
}
__name(exchange, "exchange");
var sessionIdPattern = /^[\w-][\w.-]{0,499}$/;
async function ask(command) {
  const v = command.values;
  const timeoutMs = v.timeout === void 0 ? void 0 : Math.round(Number(v.timeout) * 1e3);
  check(timeoutMs === void 0 || Number.isSafeInteger(timeoutMs) && Number(v.timeout) >= 0, "Invalid --timeout in seconds");
  check(!v["request-id"] || v["request-id"].length <= 256, "Request ID exceeds 256 characters");
  if (v.session) {
    check(sessionIdPattern.test(v.session), "Invalid session ID");
    for (const key of Object.keys(creation)) check(!Object.hasOwn(v, key), `Cannot use --${key} with --session`);
  }
  let profile = v.profile || process.env.DSH_PROFILE;
  if (profile) check(profilePattern.test(profile), "Invalid profile name");
  let receipt;
  if (v.resume) {
    check(profile && v.session && v["request-id"] && v["after-seq"], "--resume requires a profile, --session, --request-id and --after-seq (original baseSeq)");
    check(!v.prompt && !v["prompt-file"], "--resume does not send a prompt");
    receipt = { profile, sessionId: v.session, requestId: v["request-id"], baseSeq: integer(v["after-seq"], -1, "--after-seq") };
  } else {
    check(v["after-seq"] === void 0, "--after-seq requires --resume");
    const requestId = v["request-id"] ?? randomUUID();
    const prepared = await prepare({ ...command, values: { ...v, "request-id": requestId } });
    let sessionId = v.session;
    try {
      const ack = await invoke(prepared.profile, prepared.call, (name) => {
        profile = name;
      });
      if (!sessionId && typeof ack.sessionId === "string" && sessionIdPattern.test(ack.sessionId)) sessionId = ack.sessionId;
      if (!profile || !sessionId || ack.sessionId !== sessionId || ack.requestId !== requestId || !Number.isSafeInteger(ack.baseSeq) || ack.baseSeq < -1 || ack.state !== "accepted") {
        throw new CliError("invalid_response", "Unconfirmed prompt receipt. Inspect the session before retrying.");
      }
      receipt = { profile, sessionId, requestId, baseSeq: ack.baseSeq };
    } catch (cause) {
      const error = cause;
      const details = cause instanceof CliError ? cause.details : void 0;
      sessionId ??= details?.sessionId;
      throw new CliError(error.code ?? "dispatch_error", error.message, {
        profile,
        requestId,
        sessionId,
        taskCode: details?.taskCode,
        bound: details?.bound,
        hint: "Check sessions and history before resending. The write was not retried."
      });
    }
  }
  const result = await collect(receipt, timeoutMs, !!v.resume, (call) => invoke(receipt.profile, { method: "GET", ...call }));
  const { status, answer, ...info } = result;
  const exit = status === "completed" ? 0 : status === "timeout" ? 124 : status.startsWith("needs_") ? 2 : 1;
  const resume = exit && status !== "failed" ? resumeCommand(receipt) : void 0;
  const output = v.json ? JSON.stringify({ ...result, resume }) : [fields({ status, ...info }), answer, resume].filter(Boolean).join("\n");
  if (exit === 1) console.error(output);
  else console.log(output);
  process.exitCode = exit;
}
__name(ask, "ask");
function fields(data) {
  return Object.entries(data).filter(([, value]) => value != null).map(([key, value]) => `${key}=${typeof value === "object" ? JSON.stringify(value) : value}`).join("  ");
}
__name(fields, "fields");
function render({ name, values }, result) {
  if (values.json) return JSON.stringify(result);
  if (name === "meta") {
    const { workspaces, models, ...meta } = result;
    return [
      fields(meta),
      ...workspaces.map((w) => `workspace  ${fields(w)}`),
      ...models.map((m) => `model  ${m.provider}/${m.model}  ${m.efforts.join(" ")}`)
    ].join("\n");
  }
  if (name === "sessions") return result.sessions.map(fields).join("\n") || "No sessions";
  if (name !== "read") return fields(result);
  const records = result.records;
  if (values.view === "full") return records.map((record) => JSON.stringify(record)).join("\n");
  if (values.last && values.view !== "compact") return records.at(-1)?.text ?? "";
  if (values.view !== "compact") return records.map((r) => `${r.role}: ${r.text}`).join("\n\n");
  const { records: _, touchedFiles, ...header } = result;
  const lines = [`# DSH Session  ${fields(header)}`, `Touched files: ${touchedFiles.join(", ") || "\u2014"}`];
  for (const r of records) {
    const label = r.role === "tool" ? `- [seq ${r.seq}] ${r.tool ?? "tool"}` : `
[seq ${r.seq}] ${r.role}`;
    lines.push(`${label}: ${r.text}${r.truncated ? " (truncated)" : ""}`);
  }
  const truncated = records.find((r) => r.truncated);
  const profile = values.profile ?? result.profile;
  if (truncated) lines.push(`
Inspect: dshctl${profile ? ` --profile ${profile}` : ""} read ${result.sessionId} --seq ${truncated.seq} --view full`);
  return lines.join("\n");
}
__name(render, "render");
async function main(argv) {
  try {
    const command = parse(argv);
    if (!command) return console.log(help);
    if (command.name === "ask") return await ask(command);
    const { profile, call } = await prepare(command);
    const result = await invoke(profile, call);
    console.log(render(command, result));
    if (command.name === "wait") {
      if (result.state?.startsWith("needs_")) process.exitCode = 2;
      else if (result.reason === "timeout") process.exitCode = 124;
      else if (result.state !== "idle") process.exitCode = 1;
    }
  } catch (e) {
    const error = e;
    const code = error.code ?? "cli_error";
    const failure = { code, message: error.message, details: error.details };
    console.error(argv.includes("--json") ? JSON.stringify({ error: failure }) : `${code}: ${error.message}${error.details ? ` ${JSON.stringify(error.details)}` : ""}`);
    process.exitCode = 1;
  }
}
__name(main, "main");
await main(process.argv.slice(2));
//# sourceMappingURL=dshctl.js.map
