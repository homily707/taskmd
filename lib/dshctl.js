#!/usr/bin/env node
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/cli.ts
import { readFileSync } from "node:fs";
import { request } from "node:http";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

// src/core/codes.ts
var TASK_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,23}$/;
function isValidTaskCode(code) {
  return TASK_CODE_PATTERN.test(code.trim());
}
__name(isValidTaskCode, "isValidTaskCode");

// src/cli.ts
var help = `dshctl [--profile NAME] [--json] COMMAND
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
var text = { type: "string" };
var flag = { type: "boolean" };
var message = { prompt: text, "prompt-file": text, "request-id": text };
var commands = {
  meta: {},
  sessions: { task: text },
  create: { ...message, task: text, cwd: text, "workspace-id": text, "agent-preset": text, model: text, "reasoning-effort": text },
  bind: {},
  unbind: {},
  send: { ...message, mode: text },
  wait: { "after-seq": text, timeout: text },
  read: { last: flag, "last-turn": flag, tail: text, "after-seq": text, seq: text, view: text, "max-chars": text, "include-thinking": flag },
  cancel: {},
  fork: {}
};
var options = { ...commands.create, ...commands.send, ...commands.wait, ...commands.read, profile: text, json: flag, help: { ...flag, short: "h" } };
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
function taskRef(value) {
  return isValidTaskCode(value) || /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value) ? value : resolve(value);
}
__name(taskRef, "taskRef");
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
  const count = ["meta", "sessions", "create"].includes(name) ? 0 : ["bind", "unbind"].includes(name) ? 2 : 1;
  check(params.length === count && params.every((arg) => arg.trim()), `${name} expects ${count} positional argument(s). Run dshctl --help.`);
  return { name, params, values };
}
__name(parse, "parse");
var transportGraceMs = 3e4;
function buildCall({ name, params, values: v }) {
  const sessions = "/v1/sessions";
  const task = v.task && taskRef(v.task);
  const sid = params.at(-1);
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
      return { method: name === "bind" ? "POST" : "DELETE", path: "/v1/bindings", body: { task: taskRef(params[0]), sessionId: sid } };
    case "fork":
    case "cancel":
      return { method: "POST", path: `${session}/${name}` };
    case "create":
    case "send": {
      check(!v.prompt || !v["prompt-file"], "Choose --prompt or --prompt-file");
      check(!v.mode || v.mode === "queue", "--mode must be queue");
      if (name === "create") check(!!v.cwd !== !!v["workspace-id"], "Specify exactly one of --cwd and --workspace-id");
      check(!v["reasoning-effort"] || v.model, "--reasoning-effort requires --model");
      const model = v.model?.match(/^([^/]+)\/(.+)$/);
      check(!v.model || model, "Expected --model PROVIDER/MODEL");
      const file = v["prompt-file"];
      const prompt = file ? readFileSync(file === "-" ? 0 : file, "utf8") : v.prompt;
      check(name === "create" && prompt === void 0 || prompt?.trim(), "Expected a non-empty --prompt or --prompt-file");
      const body = { prompt, idempotencyKey: v["request-id"] };
      if (name === "send") return { method: "POST", path: `${session}/messages`, body: { ...body, mode: v.mode } };
      return { method: "POST", path: sessions, body: {
        ...body,
        task,
        cwd: v.cwd && resolve(v.cwd),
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
async function invoke(profile, call) {
  const selected = profile ?? (process.env.DSH_PROFILE || void 0);
  const root = process.env.DSH_HOME || join(homedir(), ".dsh");
  const profiles = selected ? [selected] : ["web", "desktop"];
  for (const name of profiles) {
    check(/^[\w-][\w.-]*$/.test(name), "Invalid profile name");
    const dir = name === process.env.DSH_PROFILE && process.env.DSH_PROFILE_DIR || join(root, "profiles", name);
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
async function exchange(socketPath, { method, path, body, waitMs = 0 }) {
  const data = body && JSON.stringify(body);
  const headers = data ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) } : {};
  const response = await new Promise((accept, reject) => {
    const req = request({ socketPath, method, path, headers, agent: false }, accept);
    req.on("error", reject);
    req.setTimeout(waitMs + transportGraceMs, () => req.destroy(new CliError("transport_timeout", "Host did not respond. Check session status before retrying.")));
    req.end(data);
  });
  response.setEncoding("utf8");
  let raw = "";
  for await (const chunk of response) raw += chunk;
  const result = JSON.parse(raw);
  if (!result || typeof result !== "object" || Array.isArray(result)) throw new CliError("invalid_response", "Expected a JSON object");
  if (result.error || (response.statusCode ?? 500) >= 300) {
    const error = result.error;
    throw new CliError(error?.code ?? "http_error", error?.message ?? `HTTP ${response.statusCode}`, error?.details);
  }
  return result;
}
__name(exchange, "exchange");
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
    const result = await invoke(command.values.profile, buildCall(command));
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
