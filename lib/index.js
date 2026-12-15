import { createRequire as __taskmdCreateRequire } from 'node:module'; const require = __taskmdCreateRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name, symbol) => (symbol = Symbol[name]) ? symbol : Symbol.for("Symbol." + name);
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)];
var __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"];
var __expectFn = (fn) => fn !== void 0 && typeof fn !== "function" ? __typeError("Function expected") : fn;
var __decoratorContext = (kind, name, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) });
var __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]);
var __runInitializers = (array, flags, self, value) => {
  for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
};
var __decorateElement = (array, flags, name, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16);
  var j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5];
  var initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = []);
  var desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name]() {
    return __privateGet(this, extra);
  }, set [name](x) {
    return __privateSet(this, extra, x);
  } }, name));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name) : __name(target, name);
  for (var i = decorators.length - 1; i >= 0; i--) {
    ctx = __decoratorContext(k, name, done = {}, array[3], extraInitializers);
    if (k) {
      ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name in x };
      if (k ^ 3) access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name];
      if (k > 2) access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name] = y;
    }
    it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1;
    if (k ^ 4 || it === void 0) __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it);
    else if (typeof it !== "object" || it === null) __typeError("Object expected");
    else __expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn);
  }
  return k || __decoratorMetadata(array, target), desc && __defProp(target, name, desc), p ? k ^ 4 ? extra : desc : target;
};
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// src/dsh/host.ts
import { join as join4 } from "node:path";
import { Service } from "@deepseek-ai/cordis";
import z from "@deepseek-ai/schemastery";
import { isRemoteJsonValue, Remote, RemoteError, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";

// src/core/files.ts
import { constants } from "node:fs";
import { lstat, mkdir, open, readdir as readdir2, realpath, rename, stat as stat2, unlink } from "node:fs/promises";
import { basename, dirname, extname, isAbsolute as isAbsolute2, join as join2, relative, resolve, sep } from "node:path";
import { randomUUID } from "node:crypto";

// src/types.ts
var TaskError = class extends Error {
  constructor(code2, message, details) {
    super(message);
    this.code = code2;
    this.details = details;
    this.name = "TaskError";
  }
  static {
    __name(this, "TaskError");
  }
};

// src/core/codes.ts
var TASK_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,23}$/;
function normalizeTaskCode(value) {
  return value.trim();
}
__name(normalizeTaskCode, "normalizeTaskCode");
function taskCodeKey(code2) {
  return code2.trim().toUpperCase();
}
__name(taskCodeKey, "taskCodeKey");
function isValidTaskCode(code2) {
  return TASK_CODE_PATTERN.test(code2.trim());
}
__name(isValidTaskCode, "isValidTaskCode");
function validateTaskCode(code2) {
  if (typeof code2 !== "string" || !isValidTaskCode(code2)) {
    throw new TaskError(
      "invalid_document",
      'Task code must be 1\u201324 characters of letters, digits, ".", "_" or "-", starting with a letter or digit.'
    );
  }
}
__name(validateTaskCode, "validateTaskCode");
function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
__name(compareStrings, "compareStrings");
function compareTasksForCode(a, b) {
  return a.order - b.order || compareStrings(a.title, b.title) || compareStrings(a.id, b.id);
}
__name(compareTasksForCode, "compareTasksForCode");
function nextTopLevelCode(usedKeys) {
  let n = 1;
  while (usedKeys.has(`T${n}`)) n += 1;
  return `T${n}`;
}
__name(nextTopLevelCode, "nextTopLevelCode");
function nextChildCode(parentCode, usedKeys) {
  const prefix = parentCode.trim();
  let n = 1;
  while (usedKeys.has(taskCodeKey(`${prefix}.${n}`))) n += 1;
  return `${prefix}.${n}`;
}
__name(nextChildCode, "nextChildCode");
function resolveTaskCodes(tasks) {
  const sorted = [...tasks].sort(compareTasksForCode);
  const byId = new Map(sorted.map((task) => [task.id, task]));
  const resolved = /* @__PURE__ */ new Map();
  const usedKeys = /* @__PURE__ */ new Set();
  for (const task of sorted) {
    if (typeof task.code === "string" && isValidTaskCode(task.code)) {
      const normalized = normalizeTaskCode(task.code);
      resolved.set(task.id, normalized);
      usedKeys.add(taskCodeKey(normalized));
    }
  }
  const children = /* @__PURE__ */ new Map();
  for (const task of sorted) {
    const parentId = task.parent && byId.has(task.parent) ? task.parent : null;
    const list = children.get(parentId);
    if (list) list.push(task);
    else children.set(parentId, [task]);
  }
  const visited = /* @__PURE__ */ new Set();
  const visit = /* @__PURE__ */ __name((parentId) => {
    for (const task of children.get(parentId) ?? []) {
      if (visited.has(task.id)) continue;
      visited.add(task.id);
      if (!resolved.has(task.id)) {
        const parentCode = parentId !== null ? resolved.get(parentId) : void 0;
        const allocated = parentCode ? nextChildCode(parentCode, usedKeys) : nextTopLevelCode(usedKeys);
        resolved.set(task.id, allocated);
        usedKeys.add(taskCodeKey(allocated));
      }
      visit(task.id);
    }
  }, "visit");
  visit(null);
  for (const task of sorted) {
    if (!resolved.has(task.id)) {
      const allocated = nextTopLevelCode(usedKeys);
      resolved.set(task.id, allocated);
      usedKeys.add(taskCodeKey(allocated));
    }
  }
  return resolved;
}
__name(resolveTaskCodes, "resolveTaskCodes");
function assertUniqueExplicitCode(tasks, code2, excludeTaskId) {
  const key = taskCodeKey(code2);
  const conflict = tasks.find(
    (task) => task.id !== excludeTaskId && typeof task.code === "string" && taskCodeKey(task.code) === key
  );
  if (conflict) {
    throw new TaskError("duplicate_code", `Task code ${code2} is already used by ${conflict.title}.`);
  }
}
__name(assertUniqueExplicitCode, "assertUniqueExplicitCode");
function allocateCodeForCreate(tasks, parentId, requestedCode) {
  if (requestedCode !== void 0 && requestedCode.trim() !== "") {
    validateTaskCode(requestedCode);
    const normalized = normalizeTaskCode(requestedCode);
    assertUniqueExplicitCode(tasks, normalized);
    return normalized;
  }
  const resolved = resolveTaskCodes(tasks);
  const usedKeys = new Set([...resolved.values()].map(taskCodeKey));
  const parentCode = parentId !== null ? resolved.get(parentId) : void 0;
  return parentCode ? nextChildCode(parentCode, usedKeys) : nextTopLevelCode(usedKeys);
}
__name(allocateCodeForCreate, "allocateCodeForCreate");

// src/core/document.ts
import { createHash } from "node:crypto";
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var changesFields = /* @__PURE__ */ new Set(["title", "code", "summary", "parent", "order", "archived", "body"]);
function hash(content) {
  return createHash("sha256").update(content).digest("hex");
}
__name(hash, "hash");
function validateId(id) {
  if (typeof id !== "string" || !UUID.test(id)) throw new TaskError("invalid_id", "Task ID must be a lowercase UUID.");
}
__name(validateId, "validateId");
function invalid(message) {
  throw new TaskError("invalid_document", message);
}
__name(invalid, "invalid");
function validateTask(task) {
  validateId(task.id);
  if (typeof task.title !== "string" || !task.title.trim()) invalid("Title must be a nonempty string.");
  if (task.code !== void 0) validateTaskCode(task.code);
  if (task.parent !== null) validateId(task.parent);
  if (task.summary !== void 0 && (typeof task.summary !== "string" || task.summary.length > 500)) invalid("Summary must be a string of at most 500 characters.");
  if (!Number.isSafeInteger(task.order)) invalid("Order must be a safe integer.");
  if (typeof task.archived !== "boolean") invalid("Archived must be a boolean.");
  if (typeof task.body !== "string") invalid("Body must be a string.");
}
__name(validateTask, "validateTask");
function validateChanges(changes) {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) invalid("Changes must be an object.");
  for (const [key, value] of Object.entries(changes)) {
    if (!changesFields.has(key) || value === void 0) invalid(`Invalid task field: ${key}.`);
  }
}
__name(validateChanges, "validateChanges");

// src/core/session-inbox.ts
import { readFile, readdir, stat } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
var MAX_REQUEST = 256 * 1024;
var FIELDS = /* @__PURE__ */ new Set(["version", "workspaceId", "cwd", "agentPreset", "model", "taskId", "prompt"]);
var utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
var messageOf = /* @__PURE__ */ __name((error) => error instanceof Error ? error.message : String(error), "messageOf");
function object(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
__name(object, "object");
function invalid2(message) {
  throw new TaskError("invalid_request", message);
}
__name(invalid2, "invalid");
function nonEmpty(value, name) {
  if (typeof value !== "string" || !value.trim()) invalid2(`"${name}" must be a nonempty string.`);
  return value;
}
__name(nonEmpty, "nonEmpty");
function optionalString(value, name) {
  if (value === void 0) return void 0;
  return nonEmpty(value, name);
}
__name(optionalString, "optionalString");
function parseModel(value) {
  if (!object(value)) invalid2('"model" must be an object.');
  for (const key of Object.keys(value)) if (!["provider", "model", "reasoningEffort"].includes(key)) invalid2(`Unknown model field: ${key}.`);
  return {
    provider: nonEmpty(value.provider, "model.provider"),
    model: nonEmpty(value.model, "model.model"),
    ...value.reasoningEffort !== void 0 ? { reasoningEffort: nonEmpty(value.reasoningEffort, "model.reasoningEffort") } : {}
  };
}
__name(parseModel, "parseModel");
function parseSessionRequest(content) {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    invalid2("Request must be valid JSON.");
  }
  if (!object(data)) invalid2("Request must be a JSON object.");
  for (const key of Object.keys(data)) if (!FIELDS.has(key)) invalid2(`Unknown field: ${key}.`);
  if (data.version !== 1) invalid2('"version" must be 1.');
  const workspaceId = optionalString(data.workspaceId, "workspaceId");
  const cwd = optionalString(data.cwd, "cwd");
  if (cwd !== void 0 && (!isAbsolute(cwd) || cwd.includes("\0"))) invalid2('"cwd" must be an absolute path.');
  if (workspaceId === void 0 === (cwd === void 0)) invalid2('Provide exactly one of "workspaceId" or "cwd".');
  const taskId = data.taskId === void 0 ? void 0 : nonEmpty(data.taskId, "taskId");
  if (taskId !== void 0 && !UUID.test(taskId)) invalid2('"taskId" must be a task UUID.');
  const prompt = data.prompt === void 0 ? void 0 : data.prompt;
  if (prompt !== void 0 && typeof prompt !== "string") invalid2('"prompt" must be a string.');
  return {
    version: 1,
    ...workspaceId !== void 0 ? { workspaceId } : {},
    ...cwd !== void 0 ? { cwd } : {},
    ...data.agentPreset !== void 0 ? { agentPreset: nonEmpty(data.agentPreset, "agentPreset") } : {},
    ...data.model !== void 0 ? { model: parseModel(data.model) } : {},
    ...taskId !== void 0 ? { taskId } : {},
    ...prompt !== void 0 && prompt !== "" ? { prompt } : {}
  };
}
__name(parseSessionRequest, "parseSessionRequest");
async function scanSessionInbox(directory) {
  const result = { entries: [], diagnostics: [] };
  if (!directory) return result;
  let names;
  try {
    names = (await readdir(directory)).sort();
  } catch (error) {
    if (error.code === "ENOENT") return result;
    throw error;
  }
  for (const name of names) {
    if (!name.endsWith(".json") || name.startsWith(".")) continue;
    const path = join(directory, name);
    try {
      const info = await stat(path);
      if (!info.isFile()) continue;
      if (info.size > MAX_REQUEST) throw new TaskError("file_too_large", `Request exceeds ${MAX_REQUEST} bytes.`);
      let content;
      try {
        content = utf8.decode(await readFile(path));
      } catch (error) {
        if (error instanceof TypeError) throw new TaskError("invalid_encoding", "Request must contain UTF-8 text.");
        throw error;
      }
      result.entries.push({ name, path, content, version: hash(content), request: parseSessionRequest(content) });
    } catch (error) {
      result.diagnostics.push({ path, message: messageOf(error) });
    }
  }
  return result;
}
__name(scanSessionInbox, "scanSessionInbox");

// src/core/files.ts
var defaults = { homeDirectory: "", homeWorkspaceId: null, tasksDirectory: "tasks" };
var INBOX_DIRECTORY = "inbox";
var DELETED_DIRECTORY = "deleted";
var TASK_META_FILE = ".task.json";
var TASK_README_FILE = "README.md";
var TASK_META_CONFLICT = /^\.task(?:\s*\(\d+\)|\s+\([^)]*conflict[^)]*\)|\.sync-conflict-[^/]+)\.json$/i;
var MAX_LOCAL = 4 * 1024 * 1024;
var MAX_DOCUMENT = 1024 * 1024;
var MAX_ATTACHMENT = 8 * 1024 * 1024;
var utf82 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
var pending = Promise.resolve();
function serialized(operation) {
  const result = pending.then(operation, operation);
  pending = result.catch(() => {
  });
  return result;
}
__name(serialized, "serialized");
function code(error) {
  return error?.code;
}
__name(code, "code");
function within(root, target) {
  const suffix = relative(root, target);
  return suffix === "" || !isAbsolute2(suffix) && suffix !== ".." && !suffix.startsWith(`..${sep}`);
}
__name(within, "within");
var ID_LENGTHS = [8, 12, 16, 20, 32, 36];
var MAX_TITLE_BYTES = 180;
function clipBytes(value, maxBytes) {
  if (Buffer.byteLength(value) <= maxBytes) return value;
  let result = "";
  for (const char of value) {
    if (Buffer.byteLength(result + char) > maxBytes) break;
    result += char;
  }
  return result;
}
__name(clipBytes, "clipBytes");
function cleanFolderBase(title) {
  const cleaned = title.replace(/[\u0000-\u001f\u007f/\\<>:"|?*]/g, "-").replace(/\s+/g, " ").trim().replace(/[. ]+$/g, "");
  const clipped = clipBytes(cleaned, MAX_TITLE_BYTES).replace(/[. ]+$/g, "");
  const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(clipped) || clipped === INBOX_DIRECTORY || clipped === DELETED_DIRECTORY || clipped.startsWith(".");
  return clipped && !reserved ? clipped : `_${clipped || "task"}`;
}
__name(cleanFolderBase, "cleanFolderBase");
function taskFolderName(title, id, idLength = 8) {
  const base = cleanFolderBase(title);
  return id ? `${base}--${id.slice(0, idLength)}` : base;
}
__name(taskFolderName, "taskFolderName");
function object2(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
__name(object2, "object");
function settingsOf(value) {
  if (!object2(value) || typeof value.homeDirectory !== "string" || value.homeDirectory !== "" && (!isAbsolute2(value.homeDirectory) || value.homeDirectory.includes("\0")) || !(value.homeWorkspaceId === null || typeof value.homeWorkspaceId === "string")) {
    throw new TaskError("invalid_settings", "Home must be an absolute workspace directory.");
  }
  const tasksDirectory = value.tasksDirectory ?? "tasks";
  if (typeof tasksDirectory !== "string" || !tasksDirectory.trim() || isAbsolute2(tasksDirectory) || /[\\\0:]/.test(tasksDirectory) || tasksDirectory.split("/").some((part) => part === ".." || part === ".")) {
    throw new TaskError("invalid_settings", "Tasks directory must be a relative directory within Home.");
  }
  return {
    homeDirectory: value.homeDirectory ? resolve(value.homeDirectory) : "",
    homeWorkspaceId: value.homeWorkspaceId,
    tasksDirectory
  };
}
__name(settingsOf, "settingsOf");
async function exists(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (code(error) === "ENOENT") return false;
    throw error;
  }
}
__name(exists, "exists");
async function bytes(path, limit) {
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const info = await file.stat();
    if (!info.isFile()) throw new TaskError("invalid_file", `Not a regular file: ${path}`);
    if (info.size > limit) throw new TaskError("file_too_large", `File exceeds ${limit} bytes: ${path}`);
    const buffer = Buffer.alloc(Math.min(info.size + 1, limit + 1));
    let count = 0;
    while (count < buffer.length) {
      const result = await file.read(buffer, count, buffer.length - count, null);
      if (!result.bytesRead) break;
      count += result.bytesRead;
    }
    if (count > info.size) throw new TaskError("version_conflict", "File changed while reading.");
    return buffer.subarray(0, count);
  } finally {
    await file.close();
  }
}
__name(bytes, "bytes");
async function text(path, limit) {
  try {
    return utf82.decode(await bytes(path, limit));
  } catch (error) {
    if (error instanceof TypeError) throw new TaskError("invalid_encoding", "File must contain UTF-8 text.");
    throw error;
  }
}
__name(text, "text");
async function json(path) {
  try {
    return JSON.parse(await text(path, MAX_LOCAL));
  } catch (error) {
    if (code(error) === "ENOENT") return void 0;
    if (error instanceof SyntaxError) throw new TaskError("invalid_local_data", `Invalid JSON: ${path}`);
    throw error;
  }
}
__name(json, "json");
async function atomicWrite(path, content, beforeCommit) {
  const temp = join2(dirname(path), `.taskmd-${randomUUID()}.tmp`);
  try {
    const file = await open(temp, "wx", 384);
    try {
      await file.writeFile(content, "utf8");
      await file.sync();
    } finally {
      await file.close();
    }
    await beforeCommit?.();
    await rename(temp, path);
  } finally {
    await unlink(temp).catch((error) => {
      if (code(error) !== "ENOENT") throw error;
    });
  }
}
__name(atomicWrite, "atomicWrite");
async function writeJson(path, data) {
  const content = `${JSON.stringify(data, null, 2)}
`;
  if (Buffer.byteLength(content) > MAX_LOCAL) throw new TaskError("file_too_large", "Local settings or bindings exceed 4 MiB.");
  await atomicWrite(path, content);
}
__name(writeJson, "writeJson");
function serializeMeta(meta) {
  return `${JSON.stringify(meta, null, 2)}
`;
}
__name(serializeMeta, "serializeMeta");
function versionOf(folder, rawMeta, body) {
  return hash(`${folder}\0${rawMeta}\0${body}`);
}
__name(versionOf, "versionOf");
function parseMeta(raw, title) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new TaskError("invalid_document", "Invalid .task.json metadata.");
  }
  if (!object2(data)) throw new TaskError("invalid_document", ".task.json must be a JSON object.");
  const rawCode = data.code;
  const parsedCode = typeof rawCode === "string" ? rawCode.trim() ? normalizeTaskCode(rawCode) : void 0 : rawCode;
  const meta = {
    taskmd: 1,
    id: data.id,
    parent: data.parent ?? null,
    order: data.order ?? 0,
    archived: data.archived ?? false,
    ...parsedCode !== void 0 ? { code: parsedCode } : {},
    ...data.summary !== void 0 ? { summary: data.summary } : {}
  };
  validateTask({ ...meta, title, body: "" });
  return meta;
}
__name(parseMeta, "parseMeta");
function parentError(task, tasks) {
  const byId = new Map(tasks.map((item) => [item.id, item]));
  const seen = /* @__PURE__ */ new Set([task.id]);
  let parent = task.parent;
  while (parent !== null) {
    if (seen.has(parent)) return "Parent hierarchy must not contain cycles.";
    seen.add(parent);
    const ancestor = byId.get(parent);
    if (!ancestor) return `Parent ${parent} does not exist.`;
    parent = ancestor.parent;
  }
  return void 0;
}
__name(parentError, "parentError");
function assertSessionId(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 500 || value.includes("\0")) {
    throw new TaskError("invalid_session", "Session ID must be a nonempty string of at most 500 characters.");
  }
}
__name(assertSessionId, "assertSessionId");
function isTaskDirectoryName(name) {
  return Boolean(name) && !name.startsWith(".") && name !== INBOX_DIRECTORY && name !== DELETED_DIRECTORY;
}
__name(isTaskDirectoryName, "isTaskDirectoryName");
var TaskFiles = class {
  static {
    __name(this, "TaskFiles");
  }
  localDirectory;
  pollIntervalMs;
  settings = { ...defaults };
  home = "";
  directory = "";
  inbox = "";
  listeners = /* @__PURE__ */ new Set();
  timer;
  fingerprint;
  polling = false;
  closed = false;
  constructor(options) {
    if (!options.localDirectory || !isAbsolute2(options.localDirectory)) throw new TaskError("invalid_settings", "Local directory must be absolute.");
    this.localDirectory = resolve(options.localDirectory);
    this.pollIntervalMs = Math.max(250, Math.round(options.pollIntervalMs ?? 2e3));
  }
  async init() {
    await serialized(async () => {
      await this.prepareLocal();
      try {
        await this.prepare();
        this.fingerprint = await this.snapshotFingerprint();
      } catch (error) {
        this.fingerprint = `error:${error.message}`;
      }
    });
    if (this.closed || this.timer) return;
    this.timer = setInterval(() => {
      if (this.polling || this.closed || !this.listeners.size) return;
      this.polling = true;
      void serialized(async () => {
        if (this.closed) return;
        let next;
        try {
          await this.prepare();
          next = await this.snapshotFingerprint();
        } catch (error) {
          next = `error:${error.message}`;
        }
        if (next !== this.fingerprint) {
          this.fingerprint = next;
          this.notify();
        }
      }).finally(() => {
        this.polling = false;
      });
    }, this.pollIntervalMs);
    this.timer.unref();
  }
  close() {
    this.closed = true;
    clearInterval(this.timer);
    this.timer = void 0;
    this.listeners.clear();
  }
  subscribe(listener) {
    if (!this.closed) this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  notify() {
    if (this.closed) return;
    for (const listener of this.listeners) {
      try {
        listener();
      } catch {
      }
    }
  }
  async prepare() {
    await mkdir(this.localDirectory, { recursive: true, mode: 448 });
    this.settings = settingsOf(await json(join2(this.localDirectory, "settings.json")) ?? defaults);
    const paths = await this.paths(this.settings);
    this.home = paths.home;
    this.directory = paths.directory;
    this.inbox = paths.inbox;
  }
  async paths(settings) {
    if (!settings.homeDirectory) return { home: "", directory: "", inbox: "" };
    const home = await realpath(settings.homeDirectory);
    if (!(await stat2(home)).isDirectory()) throw new TaskError("invalid_settings", "Home must be a directory.");
    let directory = home;
    for (const part of settings.tasksDirectory.split("/").filter(Boolean)) {
      const candidate = join2(directory, part);
      try {
        await mkdir(candidate);
      } catch (error) {
        if (code(error) !== "EEXIST") throw error;
      }
      directory = await realpath(candidate);
      if (!within(home, directory) || directory === home || !(await stat2(directory)).isDirectory()) {
        throw new TaskError("path_outside_home", "Tasks directory must resolve within Home.");
      }
    }
    if (directory === home) throw new TaskError("invalid_settings", "Tasks directory must be below Home.");
    let inbox = directory;
    for (const part of INBOX_DIRECTORY.split("/")) {
      const candidate = join2(inbox, part);
      try {
        await mkdir(candidate);
      } catch (error) {
        if (code(error) !== "EEXIST") throw error;
      }
      inbox = await realpath(candidate);
      if (!within(directory, inbox) || inbox === directory || !(await stat2(inbox)).isDirectory()) {
        throw new TaskError("path_outside_home", "Inbox directory must resolve within the tasks directory.");
      }
    }
    const local = await realpath(this.localDirectory);
    if (within(directory, local) || within(local, directory)) throw new TaskError("invalid_settings", "Tasks and local settings directories must be separate.");
    return { home, directory, inbox };
  }
  configured() {
    if (!this.directory) throw new TaskError("not_configured", "Choose a Home workspace first.");
  }
  async assertDirectory() {
    const paths = await this.paths(this.settings);
    if (paths.home !== this.home || paths.directory !== this.directory || paths.inbox !== this.inbox) throw new TaskError("path_changed", "Home or tasks directory changed during the operation.");
  }
  /**
   * Visit task folders. A task lives directly below the tasks directory, or
   * inside its parent task's folder; a nested folder is a task only when it
   * already carries metadata, so ordinary material directories stay material.
   * The callback decides whether the folder is a task and may be descended into.
   */
  async walkSubdirs(dirPath, topLevel, visit) {
    let entries;
    try {
      entries = await readdir2(dirPath, { withFileTypes: true });
    } catch (error) {
      if (code(error) === "ENOENT") return;
      throw error;
    }
    entries.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    for (const entry of entries) {
      if (!entry.isDirectory() || !isTaskDirectoryName(entry.name)) continue;
      if (topLevel && (entry.name === INBOX_DIRECTORY || entry.name === DELETED_DIRECTORY)) continue;
      const childPath = join2(dirPath, entry.name);
      if (await visit(childPath, entry.name, topLevel)) await this.walkSubdirs(childPath, false, visit);
    }
  }
  async walkTaskDirs(visit) {
    await this.walkSubdirs(this.directory, true, visit);
  }
  /** Detect cloud-sync conflict copies of `.task.json` (e.g. `.task (1).json`). */
  async findMetaConflict(dirPath) {
    try {
      const names = await readdir2(dirPath);
      names.sort((a, b) => a.localeCompare(b));
      return names.find((name) => TASK_META_CONFLICT.test(name));
    } catch {
      return void 0;
    }
  }
  /** Ensure a task folder has a minimal `.task.json` (including a unique code) so manually created folders work out of the box. */
  async ensureMeta(dirPath, title, allocatedCode) {
    const metaPath = join2(dirPath, TASK_META_FILE);
    try {
      const raw2 = await text(metaPath, MAX_LOCAL);
      return { meta: parseMeta(raw2, title), raw: raw2 };
    } catch (error) {
      if (code(error) !== "ENOENT") throw error;
    }
    const conflict = await this.findMetaConflict(dirPath);
    if (conflict) {
      throw new TaskError(
        "invalid_document",
        `Missing ${TASK_META_FILE} while cloud sync conflict copy ${conflict} exists; resolve the conflict copy instead of auto-initializing.`
      );
    }
    const initial = { taskmd: 1, id: randomUUID(), parent: null, order: 0, archived: false, code: allocatedCode };
    const raw = serializeMeta(initial);
    try {
      const file = await open(metaPath, "wx", 384);
      try {
        await file.writeFile(raw, "utf8");
        await file.sync();
      } finally {
        await file.close();
      }
      return { meta: initial, raw };
    } catch (error) {
      if (code(error) === "EEXIST") {
        const existing = await text(metaPath, MAX_LOCAL);
        return { meta: parseMeta(existing, title), raw: existing };
      }
      throw error;
    }
  }
  async readOptionalReadme(dirPath) {
    try {
      return await text(join2(dirPath, TASK_README_FILE), MAX_DOCUMENT);
    } catch (error) {
      if (code(error) === "ENOENT") return "";
      throw error;
    }
  }
  async readFolderRecord(dirPath, autoInitCode) {
    const title = basename(dirPath);
    let meta;
    let rawMeta;
    if (autoInitCode !== void 0) {
      const ensured = await this.ensureMeta(dirPath, title, autoInitCode);
      meta = ensured.meta;
      rawMeta = ensured.raw;
    } else {
      rawMeta = await text(join2(dirPath, TASK_META_FILE), MAX_LOCAL);
      meta = parseMeta(rawMeta, title);
    }
    const body = await this.readOptionalReadme(dirPath);
    const task = {
      id: meta.id,
      title,
      ...meta.code !== void 0 ? { code: meta.code } : {},
      ...meta.summary !== void 0 ? { summary: meta.summary } : {},
      parent: meta.parent,
      order: meta.order,
      archived: meta.archived,
      body
    };
    return {
      task,
      version: versionOf(title, rawMeta, body),
      path: dirPath
    };
  }
  async scan() {
    const state = { settings: { ...this.settings }, tasks: [], diagnostics: [], inbox: { directory: INBOX_DIRECTORY, pending: 0, diagnostics: [] } };
    if (!this.directory) return state;
    await this.assertDirectory();
    const seen = /* @__PURE__ */ new Map();
    const pendingInit = [];
    const registerRecord = /* @__PURE__ */ __name((dirPath, name, record) => {
      const previous = seen.get(record.task.id);
      if (previous) {
        state.diagnostics.push({ path: dirPath, message: `Task ID ${record.task.id} is also used by ${previous}.` });
        return false;
      }
      seen.set(record.task.id, name);
      state.tasks.push(record);
      return true;
    }, "registerRecord");
    const visitExisting = /* @__PURE__ */ __name(async (dirPath, name, topLevel) => {
      if (!await exists(join2(dirPath, TASK_META_FILE))) {
        if (topLevel) pendingInit.push({ dirPath, name });
        return false;
      }
      let record;
      try {
        record = await this.readFolderRecord(dirPath);
      } catch (error) {
        state.diagnostics.push({ path: dirPath, message: error.message });
        return false;
      }
      return registerRecord(dirPath, name, record);
    }, "visitExisting");
    await this.walkTaskDirs(visitExisting);
    for (const { dirPath, name } of pendingInit) {
      if (!await exists(dirPath)) continue;
      const allocatedCode = allocateCodeForCreate(state.tasks.map((record2) => record2.task), null);
      let record;
      try {
        record = await this.readFolderRecord(dirPath, allocatedCode);
      } catch (error) {
        state.diagnostics.push({ path: dirPath, message: error.message });
        continue;
      }
      if (registerRecord(dirPath, name, record)) {
        await this.walkSubdirs(dirPath, false, visitExisting);
      }
    }
    state.tasks.sort((a, b) => a.task.order - b.task.order || a.task.title.localeCompare(b.task.title) || a.task.id.localeCompare(b.task.id));
    const tasks = state.tasks.map((record) => record.task);
    const seenCodes = /* @__PURE__ */ new Map();
    for (const record of state.tasks) {
      const message = parentError(record.task, tasks);
      if (message) state.diagnostics.push({ path: record.path, message });
      if (record.task.code !== void 0) {
        const key = taskCodeKey(record.task.code);
        const previous = seenCodes.get(key);
        if (previous) {
          state.diagnostics.push({ path: record.path, message: `Task code ${record.task.code} is also used by ${previous}.` });
        } else {
          seenCodes.set(key, record.task.title);
        }
      }
    }
    return state;
  }
  async statePrepared() {
    const state = await this.scan();
    const inbox = await scanSessionInbox(this.inbox);
    state.inbox = { directory: INBOX_DIRECTORY, pending: inbox.entries.length, diagnostics: inbox.diagnostics };
    return state;
  }
  async snapshotFingerprint() {
    const inbox = await scanSessionInbox(this.inbox);
    return hash(JSON.stringify([
      await this.scan(),
      await this.bindingData(),
      inbox.entries.map((entry) => [entry.name, entry.version]),
      inbox.diagnostics.map((item) => [item.path, item.message])
    ]));
  }
  /** Valid JSON Session requests waiting in the inbox; malformed files stay there with diagnostics. */
  sessionInbox() {
    return serialized(async () => {
      await this.prepare();
      return scanSessionInbox(this.inbox);
    });
  }
  /** Absolute inbox path (empty when Home is not configured). */
  inboxPath() {
    return serialized(async () => {
      await this.prepare();
      return this.inbox;
    });
  }
  state() {
    return serialized(async () => {
      await this.prepare();
      return this.statePrepared();
    });
  }
  configure(settings) {
    return serialized(async () => {
      await this.prepareLocal();
      const next = settingsOf(settings);
      const paths = await this.paths(next);
      await writeJson(join2(this.localDirectory, "settings.json"), next);
      this.settings = next;
      this.home = paths.home;
      this.directory = paths.directory;
      this.inbox = paths.inbox;
      const state = await this.statePrepared();
      this.notify();
      return state;
    });
  }
  async prepareLocal() {
    await mkdir(this.localDirectory, { recursive: true, mode: 448 });
  }
  /** Folder names are display labels; `.task.json` UUID is the lookup key. */
  async findPath(id) {
    const short = id.slice(0, 8);
    const matches = [];
    await this.walkTaskDirs(async (dirPath, name, topLevel) => {
      if (!topLevel && !await exists(join2(dirPath, TASK_META_FILE))) return false;
      try {
        if (parseMeta(await text(join2(dirPath, TASK_META_FILE), MAX_LOCAL), name).id === id) matches.push({ path: dirPath, name });
        return true;
      } catch {
        return false;
      }
    });
    const found = matches.find((item) => item.name.includes(short)) ?? matches[0];
    if (found) return found.path;
    throw new TaskError("not_found", "Task does not exist.");
  }
  async readCurrent(id, expected) {
    this.configured();
    validateId(id);
    await this.assertDirectory();
    const dirPath = await this.findPath(id);
    let record;
    try {
      record = await this.readFolderRecord(dirPath);
    } catch (error) {
      if (code(error) === "ENOENT") throw new TaskError("not_found", "Task does not exist.");
      throw error;
    }
    if (expected && expected.version !== record.version) {
      throw new TaskError("version_conflict", "Task changed. Reload and merge your draft before saving.", { latestVersion: record.version });
    }
    if (record.task.id !== id) throw new TaskError("invalid_document", "Task ID does not match its metadata.");
    return record;
  }
  read(id) {
    return serialized(async () => {
      await this.prepare();
      return this.readCurrent(id);
    });
  }
  hasTask(id) {
    return serialized(async () => {
      await this.prepare();
      if (!this.directory) return false;
      try {
        await this.readCurrent(id);
        return true;
      } catch (error) {
        if (error instanceof TaskError && error.code === "not_found") return false;
        throw error;
      }
    });
  }
  create(input) {
    return serialized(async () => {
      await this.prepare();
      this.configured();
      if (!object2(input) || Object.keys(input).some((key) => !["title", "parent", "body", "summary", "code"].includes(key))) throw new TaskError("invalid_document", "Invalid create input.");
      if (input.code !== void 0 && typeof input.code !== "string") throw new TaskError("invalid_document", "Task code must be a string.");
      const state = await this.scan();
      const parent = input.parent ?? null;
      const siblings = state.tasks.filter((record) => record.task.parent === parent);
      const order = Math.max(-1, ...siblings.map((record) => record.task.order)) + 1;
      const id = randomUUID();
      const body = input.body ?? "";
      const taskCode = allocateCodeForCreate(state.tasks.map((record) => record.task), parent, input.code);
      const task = {
        id,
        title: input.title,
        code: taskCode,
        ...input.summary !== void 0 ? { summary: input.summary } : {},
        parent,
        order,
        archived: false,
        body
      };
      validateTask(task);
      this.validateParent(task, state);
      await this.assertDirectory();
      const dirPath = await this.createFolder(task.title, task.id, this.baseDirOf(parent, state));
      const meta = {
        taskmd: 1,
        id: task.id,
        parent: task.parent,
        order: task.order,
        archived: task.archived,
        code: taskCode,
        ...task.summary !== void 0 ? { summary: task.summary } : {}
      };
      const rawMeta = serializeMeta(meta);
      await atomicWrite(join2(dirPath, TASK_META_FILE), rawMeta);
      if (body.length > 0) {
        await atomicWrite(join2(dirPath, TASK_README_FILE), body);
      }
      const created = {
        task: { ...task, title: basename(dirPath) },
        version: versionOf(basename(dirPath), rawMeta, body),
        path: dirPath
      };
      this.notify();
      return created;
    });
  }
  /** A child task folder lives inside its parent task folder; top-level tasks live in the tasks directory. */
  baseDirOf(parent, state) {
    if (parent === null) return this.directory;
    const record = state.tasks.find((item) => item.task.id === parent);
    if (!record) throw new TaskError("invalid_parent", `Parent ${parent} does not exist.`);
    return record.path;
  }
  async createFolder(title, id, baseDir) {
    const candidates = [taskFolderName(title), ...ID_LENGTHS.map((length) => taskFolderName(title, id, length))];
    for (const folder of candidates) {
      const dirPath = join2(baseDir, folder);
      try {
        await mkdir(dirPath, { mode: 493 });
        return dirPath;
      } catch (error) {
        if (code(error) !== "EEXIST") throw error;
      }
    }
    throw new TaskError("filename_conflict", "Could not find a unique task folder name.");
  }
  validateParent(task, state) {
    const message = parentError(task, [...state.tasks.filter((record) => record.task.id !== task.id).map((record) => record.task), task]);
    if (message) throw new TaskError("invalid_parent", message);
  }
  async checkVersion(id, expectedVersion) {
    return this.readCurrent(id, { version: expectedVersion });
  }
  /** Rename a task folder and keep it inside the folder of its current parent. */
  async placeFolder(currentPath, title, id, baseDir) {
    if (within(currentPath, baseDir)) throw new TaskError("invalid_parent", "A task folder cannot move inside itself.");
    const candidates = [taskFolderName(title), ...ID_LENGTHS.map((length) => taskFolderName(title, id, length))];
    for (const folder of candidates) {
      const target = join2(baseDir, folder);
      if (target === currentPath) return currentPath;
      try {
        await lstat(target);
        continue;
      } catch (error) {
        if (code(error) !== "ENOENT") throw error;
      }
      await rename(currentPath, target);
      return target;
    }
    throw new TaskError("filename_conflict", "Could not find a unique task folder name.");
  }
  update(id, changes, expectedVersion) {
    return serialized(async () => {
      await this.prepare();
      validateChanges(changes);
      const current = await this.checkVersion(id, expectedVersion);
      const normalizedChanges = { ...changes };
      let reallocateCode = false;
      if (normalizedChanges.code !== void 0) {
        if (typeof normalizedChanges.code !== "string") {
          throw new TaskError("invalid_document", "Task code must be a string.");
        }
        const trimmed = normalizeTaskCode(normalizedChanges.code);
        if (!trimmed) {
          reallocateCode = true;
          delete normalizedChanges.code;
        } else {
          validateTaskCode(trimmed);
          normalizedChanges.code = trimmed;
        }
      }
      const nextTask = { ...current.task, ...normalizedChanges };
      if (reallocateCode) {
        delete nextTask.code;
      }
      validateTask(nextTask);
      const state = await this.scan();
      this.validateParent(nextTask, state);
      if (reallocateCode || nextTask.code === void 0) {
        const otherTasks = state.tasks.filter((record) => record.task.id !== id).map((record) => record.task);
        nextTask.code = allocateCodeForCreate(otherTasks, nextTask.parent);
        validateTask(nextTask);
      } else if (changes.code !== void 0) {
        assertUniqueExplicitCode(state.tasks.map((record) => record.task), nextTask.code, id);
      }
      let dirPath = current.path;
      const baseDir = nextTask.parent === current.task.parent ? dirname(current.path) : this.baseDirOf(nextTask.parent, state);
      if (baseDir !== dirname(current.path) || changes.title !== void 0 && changes.title !== current.task.title) {
        dirPath = await this.placeFolder(current.path, nextTask.title, nextTask.id, baseDir);
      }
      const meta = {
        taskmd: 1,
        id: nextTask.id,
        parent: nextTask.parent,
        order: nextTask.order,
        archived: nextTask.archived,
        code: nextTask.code,
        ...nextTask.summary !== void 0 ? { summary: nextTask.summary } : {}
      };
      const rawMeta = serializeMeta(meta);
      await atomicWrite(join2(dirPath, TASK_META_FILE), rawMeta);
      const body = nextTask.body;
      if (changes.body !== void 0) {
        const readmePath = join2(dirPath, TASK_README_FILE);
        if (body.length === 0) {
          await unlink(readmePath).catch((error) => {
            if (code(error) !== "ENOENT") throw error;
          });
        } else {
          await atomicWrite(readmePath, body);
        }
      }
      const updated = {
        task: { ...nextTask, title: basename(dirPath) },
        version: versionOf(basename(dirPath), rawMeta, body),
        path: dirPath
      };
      this.notify();
      return updated;
    });
  }
  /** Deleting a task moves its folder and whole subtree into `<Home>/deleted/<timestamp>`. */
  remove(id, expectedVersion) {
    return serialized(async () => {
      await this.prepare();
      let current;
      try {
        current = await this.checkVersion(id, expectedVersion);
      } catch (error) {
        if (!(error instanceof TaskError) || error.code !== "not_found") throw error;
        const data2 = await this.bindingData();
        const key2 = this.bindingKey();
        data2[key2] = (data2[key2] ?? []).filter((binding) => binding.taskId !== id);
        await writeJson(join2(this.localDirectory, "bindings.json"), data2);
        this.notify();
        return [id];
      }
      const state = await this.scan();
      if (state.diagnostics.length) throw new TaskError("invalid_structure", "Resolve task diagnostics before deleting; descendants cannot be safely determined.", state.diagnostics);
      const doomed = /* @__PURE__ */ new Set([id]);
      for (let growing = true; growing; ) {
        growing = false;
        for (const record of state.tasks) {
          if (record.task.parent !== null && doomed.has(record.task.parent) && !doomed.has(record.task.id)) {
            doomed.add(record.task.id);
            growing = true;
          }
        }
      }
      const insideDoomed = /* @__PURE__ */ __name((record) => state.tasks.some((other) => other.path !== record.path && doomed.has(other.task.id) && within(other.path, record.path)), "insideDoomed");
      for (let growing = true; growing; ) {
        growing = false;
        for (const record of state.tasks) {
          if (!doomed.has(record.task.id) && insideDoomed(record)) {
            doomed.add(record.task.id);
            growing = true;
          }
        }
      }
      const roots = state.tasks.filter((record) => doomed.has(record.task.id) && !insideDoomed(record));
      const data = await this.bindingData();
      const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter((binding) => !doomed.has(binding.taskId));
      await this.checkVersion(id, expectedVersion);
      const trash = await this.trashRoot();
      for (const record of roots) await this.moveToTrash(record, trash);
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
      return [...doomed];
    });
  }
  /** The trash lives next to the task folders so a move stays on the same filesystem. */
  async trashRoot() {
    const root = join2(this.directory, DELETED_DIRECTORY);
    await mkdir(root, { recursive: true, mode: 448 });
    return root;
  }
  /** Keep the task folder name; a previously deleted task with the same name gets its short ID appended. */
  async moveToTrash(record, trash) {
    const name = basename(record.path);
    const candidates = [name, `${name}--${record.task.id.slice(0, 8)}`, `${name}--${record.task.id.slice(0, 8)}-${randomUUID().slice(0, 4)}`];
    for (const candidate of candidates) {
      const target = join2(trash, candidate);
      try {
        await lstat(target);
        continue;
      } catch (error) {
        if (code(error) !== "ENOENT") throw error;
      }
      await rename(record.path, target);
      return;
    }
    throw new TaskError("trash_unavailable", "Could not find a free name under deleted/.");
  }
  /** Stable partition key for local state tied to the current task directory. */
  homeKey() {
    return this.directory ? this.bindingKey() : "";
  }
  bindingKey() {
    return hash(this.directory);
  }
  async bindingData() {
    const data = await json(join2(this.localDirectory, "bindings.json")) ?? {};
    if (!object2(data)) throw new TaskError("invalid_local_data", "Bindings must be a JSON object.");
    for (const [key, items] of Object.entries(data)) {
      if (!/^[a-f0-9]{64}$/.test(key) || !Array.isArray(items) || items.some((item) => !object2(item) || typeof item.taskId !== "string" || !UUID.test(item.taskId) || typeof item.sessionId !== "string" || !item.sessionId.trim() || typeof item.createdAt !== "string" || item.lastOpenedAt !== void 0 && typeof item.lastOpenedAt !== "string")) {
        throw new TaskError("invalid_local_data", "Invalid session bindings.");
      }
    }
    return data;
  }
  bindings(taskId) {
    return serialized(async () => {
      await this.prepare();
      if (!this.directory) return [];
      if (taskId !== void 0) validateId(taskId);
      return ((await this.bindingData())[this.bindingKey()] ?? []).filter((item) => taskId === void 0 || item.taskId === taskId);
    });
  }
  /** The Task that currently owns one Session in this Home, if any. */
  taskForSession(id) {
    return serialized(async () => {
      await this.prepare();
      if (!this.directory) return void 0;
      assertSessionId(id);
      return (await this.bindingData())[this.bindingKey()]?.find((item) => item.sessionId === id)?.taskId;
    });
  }
  bind(taskId, id) {
    return serialized(async () => {
      await this.prepare();
      await this.readCurrent(taskId);
      assertSessionId(id);
      const data = await this.bindingData();
      const key = this.bindingKey();
      const items = data[key] ?? [];
      const previous = items.find((item) => item.sessionId === id);
      if (previous?.taskId === taskId) return;
      data[key] = [...items.filter((item) => item.sessionId !== id), { taskId, sessionId: id, createdAt: (/* @__PURE__ */ new Date()).toISOString() }];
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
    });
  }
  unbind(taskId, id) {
    return serialized(async () => {
      await this.prepare();
      this.configured();
      validateId(taskId);
      assertSessionId(id);
      const data = await this.bindingData();
      const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter((item) => item.taskId !== taskId || item.sessionId !== id);
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
    });
  }
  touch(id) {
    return serialized(async () => {
      await this.prepare();
      assertSessionId(id);
      if (!this.directory) return false;
      const data = await this.bindingData();
      const binding = (data[this.bindingKey()] ?? []).find((item) => item.sessionId === id);
      if (!binding) return false;
      binding.lastOpenedAt = (/* @__PURE__ */ new Date()).toISOString();
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
      return true;
    });
  }
  attachment(id, href) {
    return serialized(async () => {
      await this.prepare();
      const task = await this.readCurrent(id);
      if (typeof href !== "string" || !href) throw new TaskError("invalid_attachment", "Attachment must be a relative path.");
      let pathname;
      try {
        pathname = decodeURIComponent(href.split(/[?#]/, 1)[0]);
      } catch {
        throw new TaskError("invalid_attachment", "Invalid attachment path encoding.");
      }
      if (!pathname || isAbsolute2(pathname) || /^[a-z][a-z0-9+.-]*:/i.test(pathname) || /[\\\0]/.test(pathname)) {
        throw new TaskError("invalid_attachment", "Attachment must be a relative path.");
      }
      const candidate = resolve(task.path, pathname);
      if (!within(this.home, candidate)) throw new TaskError("path_outside_home", "Attachment must stay within Home.");
      const path = await realpath(candidate);
      if (!within(this.home, path)) throw new TaskError("path_outside_home", "Attachment symlink escapes Home.");
      await this.assertDirectory();
      const extension = extname(path).toLowerCase();
      const images = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif" };
      const texts = { ".md": "text/markdown", ".txt": "text/plain", ".json": "application/json", ".csv": "text/csv", ".log": "text/plain", ".yaml": "text/plain", ".yml": "text/plain" };
      const mime = images[extension] ?? texts[extension];
      if (!mime) throw new TaskError("unsupported_attachment", "Supported attachments are raster images and text files.");
      const data = await bytes(path, MAX_ATTACHMENT);
      if (images[extension]) return { path, mime, dataUrl: `data:${mime};base64,${data.toString("base64")}` };
      let content;
      try {
        content = utf82.decode(data);
      } catch {
        throw new TaskError("invalid_encoding", "Text attachment must contain UTF-8.");
      }
      return { path, mime, content };
    });
  }
};

// src/dsh/auto-launch.ts
import { mkdir as mkdir2, readdir as readdir3, rename as rename2, writeFile } from "node:fs/promises";
import { dirname as dirname2, join as join3 } from "node:path";
import { createHash as createHash2, randomUUID as randomUUID2 } from "node:crypto";
var PROCESSING = "processing";
var DONE = "done";
var FAILED = "failed";
var isObject = /* @__PURE__ */ __name((value) => !!value && typeof value === "object" && !Array.isArray(value), "isObject");
var messageOf2 = /* @__PURE__ */ __name((error) => error instanceof Error ? error.message : String(error), "messageOf");
var hashOf = /* @__PURE__ */ __name((content) => createHash2("sha256").update(content).digest("hex"), "hashOf");
var emptyApplied = /* @__PURE__ */ __name(() => ({ created: false, model: false, bound: false, prompted: false }), "emptyApplied");
function sessionIdFromError(error) {
  if (!error || typeof error !== "object") return void 0;
  const candidate = error;
  if (candidate.code !== "session/workspace-attach-failed" && candidate.rpcError?.code !== "session/workspace-attach-failed") return void 0;
  const details = candidate.details ?? candidate.rpcError?.details;
  const sessionId = isObject(details) ? details.sessionId : void 0;
  return typeof sessionId === "string" ? sessionId : void 0;
}
__name(sessionIdFromError, "sessionIdFromError");
function errorCode(error) {
  if (error instanceof TaskError) return error.code;
  if (isObject(error) && typeof error.code === "string") return error.code;
  return "session_create_failed";
}
__name(errorCode, "errorCode");
var SessionInboxLauncher = class {
  constructor(files, controller, modelCatalog) {
    this.files = files;
    this.controller = controller;
    this.modelCatalog = modelCatalog;
  }
  static {
    __name(this, "SessionInboxLauncher");
  }
  abort = new AbortController();
  timer;
  running = false;
  again = false;
  closed = false;
  recovered = false;
  unsubscribe;
  /** The launcher owns one permanent TaskFiles subscriber, keeping polling alive without a page. */
  start() {
    if (this.closed) return;
    this.unsubscribe = this.files.subscribe(() => this.schedule(700));
    this.schedule(0);
  }
  close() {
    this.closed = true;
    this.abort.abort();
    if (this.timer) clearTimeout(this.timer);
    this.timer = void 0;
    this.unsubscribe?.();
    this.unsubscribe = void 0;
  }
  /** Retry after the Session service becomes available or configuration changes. */
  kick() {
    this.schedule(0);
  }
  schedule(delay) {
    if (this.closed) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = void 0;
      void this.pump();
    }, delay);
    this.timer.unref?.();
  }
  async pump() {
    if (this.closed) return;
    if (this.running) {
      this.again = true;
      return;
    }
    this.running = true;
    try {
      do {
        this.again = false;
        await this.runOnce();
      } while (this.again && !this.closed);
    } catch (error) {
      console.warn("taskmd: session inbox failed", error);
    } finally {
      this.running = false;
    }
  }
  async runOnce() {
    if (!this.recovered) {
      const directory2 = await this.files.inboxPath();
      if (directory2) {
        this.recovered = true;
        await this.recover();
      }
    }
    const controller = this.controller();
    if (!controller) return;
    const inbox = await this.files.sessionInbox();
    if (!inbox.entries.length) return;
    const directory = await this.files.inboxPath();
    if (!directory) return;
    for (const subdirectory of [PROCESSING, DONE, FAILED]) await mkdir2(join3(directory, subdirectory), { recursive: true, mode: 448 });
    for (const entry of inbox.entries) {
      const target = join3(directory, PROCESSING, entry.name);
      try {
        await rename2(entry.path, target);
      } catch (error) {
        if (error.code === "ENOENT") continue;
        throw error;
      }
      await this.process(directory, target, entry.name, entry.request, entry.content);
    }
  }
  /** Files left in processing belong to an interrupted run; never recreate their Session. */
  async recover() {
    const directory = await this.files.inboxPath();
    if (!directory) return;
    const processing = join3(directory, PROCESSING);
    let names;
    try {
      names = await readdir3(processing);
    } catch (error) {
      if (error.code === "ENOENT") return;
      throw error;
    }
    for (const name of names) {
      if (!name.endsWith(".json") || name.startsWith(".") || name.endsWith(".result.json")) continue;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      try {
        await this.finish(directory, join3(processing, name), name, FAILED, {
          version: 1,
          source: name,
          status: "unknown",
          applied: emptyApplied(),
          startedAt: now,
          finishedAt: now,
          error: { code: "unknown_result", message: "The launcher stopped before recording a result; the Session may or may not exist. Inspect the Session list before retrying." }
        });
      } catch (error) {
        console.warn("taskmd: recovering an interrupted request failed", error);
      }
    }
  }
  async validateModel(controller, model) {
    const pending2 = controller.modelCatalog?.() ?? this.modelCatalog?.();
    if (!pending2) return;
    const catalog = await pending2;
    const group = catalog.groups.find((item) => item.id === model.provider);
    if (!group) throw new TaskError("invalid_model", `Unknown model provider: ${model.provider}.`);
    const found = group.models.find((item) => item.id === model.model);
    if (!found) throw new TaskError("invalid_model", `Unknown model: ${model.provider}/${model.model}.`);
    if (model.reasoningEffort !== void 0 && !(found.reasoning?.efforts ?? []).some((item) => item.id === model.reasoningEffort)) {
      throw new TaskError("invalid_model", `Unsupported reasoning effort: ${model.reasoningEffort}.`);
    }
  }
  async process(directory, source, name, request, content) {
    const startedAt = (/* @__PURE__ */ new Date()).toISOString();
    const applied = emptyApplied();
    const requestId = hashOf(content);
    let sessionId;
    try {
      const controller = this.controller();
      if (!controller) throw new TaskError("service_unavailable", "The Session service is unavailable.");
      if (request.taskId) await this.files.read(request.taskId);
      if (request.model) await this.validateModel(controller, request.model);
      const created = await controller.create({
        ...request.workspaceId ? { workspaceId: request.workspaceId } : {},
        ...request.cwd ? { cwd: request.cwd } : {},
        ...request.agentPreset ? { agentPreset: request.agentPreset } : {}
      });
      sessionId = created.sessionId;
      applied.created = true;
      if (request.model) {
        if (!controller.selectModel) throw new TaskError("model_unavailable", "This deployment cannot select a model.");
        await controller.selectModel({ sessionId, ...request.model });
        applied.model = true;
      }
      if (request.taskId) {
        await this.files.bind(request.taskId, sessionId);
        applied.bound = true;
      }
      if (request.prompt) {
        await controller.prompt({
          requestId,
          sessionId,
          mode: "queue",
          content: [{ type: "text", text: request.prompt }],
          clientTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        }, this.abort.signal);
        applied.prompted = true;
      }
      await this.finish(directory, source, name, DONE, {
        version: 1,
        source: name,
        status: "done",
        sessionId,
        applied,
        startedAt,
        finishedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      const created = sessionId ?? sessionIdFromError(error);
      await this.finish(directory, source, name, FAILED, {
        version: 1,
        source: name,
        status: "failed",
        ...created ? { sessionId: created } : {},
        applied,
        error: { code: errorCode(error), message: messageOf2(error) },
        startedAt,
        finishedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
  }
  async finish(directory, source, name, subdirectory, result) {
    const target = join3(directory, subdirectory);
    await mkdir2(target, { recursive: true, mode: 448 });
    try {
      await rename2(source, join3(target, name));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    const resultPath = join3(target, `${name.replace(/\.json$/, "")}.result.json`);
    const temp = join3(dirname2(resultPath), `.taskmd-result-${randomUUID2()}.tmp`);
    await writeFile(temp, `${JSON.stringify(result, null, 2)}
`, { encoding: "utf8", mode: 384 });
    await rename2(temp, resultPath);
  }
};

// src/dsh/tools.ts
import { defineTool } from "@deepseek-ai/dsh-tools";
function taskTool(api) {
  return defineTool({
    name: "taskmd",
    description: "Organize Home task folders and their DSH conversation links. Each task is a folder under tasksDirectory; a child task folder lives inside its parent task folder (with optional scripts, data, or README.md inside). Use this tool for create, delete, configure, attachment and Session binding operations.",
    parameters: {
      action: { type: "string", required: true, enum: ["create", "delete", "configure", "bindings", "bind", "unbind", "attachment"] },
      taskId: { type: "string", description: "Task ID for delete, bind, unbind or attachment." },
      title: { type: "string", description: "Folder name / title of a new task." },
      code: { type: "string", description: "Optional unique short code for a new task (e.g. AM0, AM0.1). Auto-assigned when omitted." },
      summary: { type: "string", description: "Optional one-line digest of a new task." },
      body: { type: "string", description: "Optional README.md body inside the new task folder." },
      parent: { type: "string", description: "Optional parent ID when creating a task; the new folder is created inside the parent task folder." },
      expectedVersion: { type: "string", description: "Optional for delete: the version you last read. If omitted, the tool uses the current task version." },
      sessionId: { type: "string", description: "DSH Session ID to bind or unbind. Does not create or send a message." },
      homeDirectory: { type: "string", description: "Existing absolute Home path for configure." },
      homeWorkspaceId: { type: "string", description: "DSH Workspace ID of Home for configure." },
      tasksDirectory: { type: "string", description: "Relative tasks directory within Home; defaults to tasks." },
      href: { type: "string", description: "Attachment link relative to the task folder." }
    },
    output: { schema: { type: "json" }, render: /* @__PURE__ */ __name((_args, value) => [{ type: "text", text: JSON.stringify(value, null, 2) }], "render") },
    async execute(args, exec) {
      exec.signal.throwIfAborted();
      const required = /* @__PURE__ */ __name((value2, name) => {
        if (!value2?.trim()) throw new Error(`${name} is required for ${args.action}`);
        return value2;
      }, "required");
      let value;
      switch (args.action) {
        case "create":
          value = await api.create({ title: required(args.title, "title"), body: args.body, parent: args.parent, summary: args.summary, ...args.code !== void 0 ? { code: args.code } : {} });
          break;
        case "delete": {
          const taskId = required(args.taskId, "taskId");
          const version = args.expectedVersion ?? (await api.read(taskId)).version;
          value = { deleted: await api.removeTask(taskId, version) };
          break;
        }
        case "configure": {
          const state = await api.configure({ homeDirectory: required(args.homeDirectory, "homeDirectory"), homeWorkspaceId: args.homeWorkspaceId ?? null, tasksDirectory: args.tasksDirectory ?? "tasks" });
          value = { settings: state.settings, taskCount: state.tasks.length, diagnostics: state.diagnostics };
          break;
        }
        case "bindings":
          value = await api.bindings(args.taskId);
          break;
        case "bind":
          await api.bind(required(args.taskId, "taskId"), required(args.sessionId, "sessionId"));
          value = { bound: true };
          break;
        case "unbind":
          await api.unbind(required(args.taskId, "taskId"), required(args.sessionId, "sessionId"));
          value = { unbound: true };
          break;
        case "attachment":
          value = await api.attachment(required(args.taskId, "taskId"), required(args.href, "href"));
          break;
        default:
          throw new Error("Unknown taskmd action");
      }
      return JSON.parse(JSON.stringify(value));
    }
  });
}
__name(taskTool, "taskTool");
function registerTaskTools(ctx, api) {
  ctx.inject(["agents", "tools"], (scope) => {
    const registrations = /* @__PURE__ */ new Map();
    const attach = /* @__PURE__ */ __name((agent) => {
      if (registrations.has(agent.id)) return;
      const dispose = scope.effect(() => agent.ctx.effect(() => agent.ctx.tools.register(taskTool(api)), "taskmd: Agent tool"), "taskmd: owned Agent tool");
      registrations.set(agent.id, dispose);
    }, "attach");
    scope.on("agent/created", ({ agent }) => {
      attach(agent);
      return void 0;
    });
    scope.on("agent/disposed", ({ agent }) => {
      registrations.get(agent.id)?.();
      registrations.delete(agent.id);
    });
    for (const agent of scope.agents.list()) attach(agent);
    return () => {
      for (const dispose of registrations.values()) dispose();
      registrations.clear();
    };
  });
}
__name(registerTaskTools, "registerTaskTools");

// src/dsh/host.ts
var sessionResource = /* @__PURE__ */ __name((_taskId, sessionId) => sessionId, "sessionResource");
var touchedSession = /* @__PURE__ */ __name((sessionId) => sessionId, "touchedSession");
function attachFailedChildId(error) {
  if (!error || typeof error !== "object") return void 0;
  const candidate = error;
  const code2 = typeof candidate.code === "string" ? candidate.code : candidate.rpcError?.code;
  if (code2 !== "session/workspace-attach-failed") return void 0;
  const details = candidate.details ?? candidate.rpcError?.details;
  if (!details || typeof details !== "object") return void 0;
  const sessionId = details.sessionId;
  return typeof sessionId === "string" ? sessionId : void 0;
}
__name(attachFailedChildId, "attachFailedChildId");
var _watch_dec, _touch_dec, _unbind_dec, _bind_dec, _bindings_dec, _attachment_dec, _removeTask_dec, _update_dec, _create_dec, _read_dec, _configure_dec, _state_dec, _a, _init, _b;
var _TaskmdHost = class _TaskmdHost extends (_b = TypertRemoteService) {
  constructor(ctx) {
    super(ctx, "taskmd");
    __runInitializers(_init, 5, this);
    __publicField(this, "files");
    __publicField(this, "launcher");
    __publicField(this, "initialized");
    __publicField(this, "lifetime", new AbortController());
    __publicField(this, "pending", /* @__PURE__ */ new Set());
    __publicField(this, "sessionController");
    const profile = ctx.get("profileContext");
    const localDirectory = join4(profile.dir, "data", "taskmd");
    this.files = new TaskFiles({ localDirectory });
    this.launcher = new SessionInboxLauncher(
      this.files,
      () => this.sessionController,
      () => ctx.get("modelController")?.catalog?.()
    );
    this.initialized = ctx.effect(async () => {
      try {
        await this.files.init();
        this.launcher.start();
      } catch (error) {
        this.files.close();
        throw error;
      }
      return async () => {
        this.lifetime.abort();
        this.launcher.close();
        await Promise.allSettled([...this.pending]);
        this.files.close();
      };
    }, "taskmd: files and change stream");
    registerTaskTools(ctx, this);
    this.watchForks(ctx);
    ctx.inject(["sessionController"], (scope) => {
      this.sessionController = scope.get("sessionController");
      this.launcher.kick();
      return () => {
        this.sessionController = void 0;
      };
    });
  }
  /**
   * The Host-side fork guard. The Client wrapper only runs while a Web page is
   * loaded; this one keeps task ownership intact for forks from any client and
   * from the moment the Host half reloads.
   */
  watchForks(ctx) {
    ctx.inject(["sessionController"], (scope) => scope.effect(() => {
      const controller = scope.get("sessionController");
      const original = controller?.fork;
      if (!controller || typeof original !== "function") return () => {
      };
      const own = Object.prototype.hasOwnProperty.call(controller, "fork") ? Object.getOwnPropertyDescriptor(controller, "fork") : void 0;
      const wrapped = /* @__PURE__ */ __name(async (request) => {
        const taskId = await this.files.taskForSession(request.sessionId).catch(() => void 0);
        const bindChild = /* @__PURE__ */ __name(async (childId) => {
          if (!taskId) return;
          try {
            await this.files.bind(taskId, childId);
          } catch (error) {
            console.warn("taskmd: binding the forked Session failed", error);
          }
        }, "bindChild");
        try {
          const child = await original.call(controller, request);
          await bindChild(child.sessionId);
          return child;
        } catch (error) {
          const childId = attachFailedChildId(error);
          if (childId) await bindChild(childId);
          throw error;
        }
      }, "wrapped");
      try {
        controller.fork = wrapped;
      } catch {
        return () => {
        };
      }
      return () => {
        if (own) Object.defineProperty(controller, "fork", own);
        else {
          try {
            Reflect.deleteProperty(controller, "fork");
          } catch {
          }
        }
      };
    }, "taskmd: fork binding"));
  }
  async [(_a = Service.init, _state_dec = [Remote("state")], _configure_dec = [Remote("configure")], _read_dec = [Remote("read")], _create_dec = [Remote("create")], _update_dec = [Remote("update")], _removeTask_dec = [Remote("removeTask")], _attachment_dec = [Remote("attachment")], _bindings_dec = [Remote("bindings")], _bind_dec = [Remote({ name: "bind", resources: { session: sessionResource } })], _unbind_dec = [Remote({ name: "unbind", resources: { session: sessionResource } })], _touch_dec = [Remote({ name: "touch", resources: { session: touchedSession } })], _watch_dec = [Remote({ mode: "stream" })], _a)]() {
    await this.initialized;
  }
  async run(operation) {
    await this.initialized;
    if (this.lifetime.signal.aborted) throw new RemoteError("taskmd/unavailable", "The taskmd plugin is stopping.", {});
    const pending2 = operation();
    this.pending.add(pending2);
    try {
      return await pending2;
    } catch (error) {
      if (error instanceof TaskError) throw new RemoteError("taskmd/file-error", error.message, { code: error.code, ...isRemoteJsonValue(error.details) ? { details: error.details } : {} });
      throw error;
    } finally {
      this.pending.delete(pending2);
    }
  }
  state() {
    return this.run(() => this.files.state());
  }
  configure(settings) {
    return this.run(() => this.files.configure(settings).finally(() => this.launcher.kick()));
  }
  read(taskId) {
    return this.run(() => this.files.read(taskId));
  }
  create(input) {
    return this.run(() => this.files.create(input));
  }
  update(taskId, changes, expectedVersion) {
    return this.run(() => this.files.update(taskId, changes, expectedVersion));
  }
  removeTask(taskId, expectedVersion) {
    return this.run(() => this.files.remove(taskId, expectedVersion));
  }
  attachment(taskId, href) {
    return this.run(() => this.files.attachment(taskId, href));
  }
  bindings(taskId) {
    return this.run(async () => (await this.files.bindings(taskId)).filter((binding) => this.ctx.remoteAccess.allows({ kind: "session", id: binding.sessionId })));
  }
  bind(taskId, sessionId) {
    return this.run(() => this.files.bind(taskId, sessionId));
  }
  unbind(taskId, sessionId) {
    return this.run(() => this.files.unbind(taskId, sessionId));
  }
  touch(sessionId) {
    return this.run(() => this.files.touch(sessionId));
  }
  async *watch(signal) {
    await this.initialized;
    const cancelled = AbortSignal.any([signal, this.lifetime.signal]);
    if (cancelled.aborted) return;
    let dirty = true;
    let sequence = 0;
    let wake;
    const unsubscribe = this.files.subscribe(() => {
      dirty = true;
      wake?.();
    });
    const abort = /* @__PURE__ */ __name(() => wake?.(), "abort");
    cancelled.addEventListener("abort", abort, { once: true });
    try {
      while (!cancelled.aborted) {
        if (!dirty) {
          await new Promise((resolve2) => {
            wake = resolve2;
          });
          wake = void 0;
        }
        if (cancelled.aborted) return;
        dirty = false;
        yield { revision: String(++sequence) };
      }
    } finally {
      cancelled.removeEventListener("abort", abort);
      unsubscribe();
    }
  }
};
_init = __decoratorStart(_b);
__decorateElement(_init, 1, "state", _state_dec, _TaskmdHost);
__decorateElement(_init, 1, "configure", _configure_dec, _TaskmdHost);
__decorateElement(_init, 1, "read", _read_dec, _TaskmdHost);
__decorateElement(_init, 1, "create", _create_dec, _TaskmdHost);
__decorateElement(_init, 1, "update", _update_dec, _TaskmdHost);
__decorateElement(_init, 1, "removeTask", _removeTask_dec, _TaskmdHost);
__decorateElement(_init, 1, "attachment", _attachment_dec, _TaskmdHost);
__decorateElement(_init, 1, "bindings", _bindings_dec, _TaskmdHost);
__decorateElement(_init, 1, "bind", _bind_dec, _TaskmdHost);
__decorateElement(_init, 1, "unbind", _unbind_dec, _TaskmdHost);
__decorateElement(_init, 1, "touch", _touch_dec, _TaskmdHost);
__decorateElement(_init, 1, "watch", _watch_dec, _TaskmdHost);
__decoratorMetadata(_init, _TaskmdHost);
__name(_TaskmdHost, "TaskmdHost");
__publicField(_TaskmdHost, "inject", ["typertGateway", "remoteAccess", "profileContext"]);
__publicField(_TaskmdHost, "Config", z.object({}));
var TaskmdHost = _TaskmdHost;
export {
  TaskmdHost as default
};
//# sourceMappingURL=index.js.map
