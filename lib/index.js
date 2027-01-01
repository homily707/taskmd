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
import { basename as basename2, join as join4 } from "node:path";
import { Service } from "@deepseek-ai/cordis";
import z from "@deepseek-ai/schemastery";
import { isRemoteJsonValue, Remote, RemoteError, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";

// src/core/files.ts
import { constants } from "node:fs";
import { lstat, mkdir as mkdir2, open, readdir as readdir2, realpath, rename as rename2, stat, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, extname, isAbsolute as isAbsolute2, join as join2, relative, resolve, sep } from "node:path";
import { randomBytes as randomBytes2 } from "node:crypto";

// src/types.ts
var TaskError = class extends Error {
  constructor(code, message, details) {
    super(message);
    this.code = code;
    this.details = details;
    this.name = "TaskError";
  }
  static {
    __name(this, "TaskError");
  }
};

// src/core/bindings.ts
import { randomBytes } from "node:crypto";
import { mkdir, readdir, rename, rmdir } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

// src/core/codes.ts
var TASK_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,23}$/;
function normalizeTaskCode(value) {
  return value.trim();
}
__name(normalizeTaskCode, "normalizeTaskCode");
function taskCodeKey(code) {
  return code.trim().toUpperCase();
}
__name(taskCodeKey, "taskCodeKey");
function isValidTaskCode(code) {
  return TASK_CODE_PATTERN.test(code.trim());
}
__name(isValidTaskCode, "isValidTaskCode");
function taskByCode(records, code) {
  validateTaskCode(code);
  const key = taskCodeKey(code);
  const matches = records.filter(({ task }) => taskCodeKey(task.code) === key);
  if (!matches.length) throw new TaskError("task_not_found", `\u6CA1\u6709\u4EE3\u53F7\u4E3A ${code} \u7684\u4EFB\u52A1\u3002`);
  if (matches.length > 1) throw new TaskError("duplicate_code", `\u4EFB\u52A1\u4EE3\u53F7 ${code} \u91CD\u590D\u3002`);
  return matches[0];
}
__name(taskByCode, "taskByCode");
function validateTaskCode(code) {
  if (typeof code !== "string" || !isValidTaskCode(code)) {
    throw new TaskError(
      "invalid_document",
      'Task code must be 1\u201324 characters of letters, digits, ".", "_" or "-", starting with a letter or digit.'
    );
  }
}
__name(validateTaskCode, "validateTaskCode");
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
function assertUniqueExplicitCode(tasks, code, previousCode) {
  const key = taskCodeKey(code);
  const conflict = tasks.find(
    (task) => task.code !== previousCode && taskCodeKey(task.code) === key
  );
  if (conflict) {
    throw new TaskError("duplicate_code", `Task code ${code} is already used by ${conflict.title}.`);
  }
}
__name(assertUniqueExplicitCode, "assertUniqueExplicitCode");
function allocateCodeForCreate(tasks, parentCode, requestedCode) {
  if (requestedCode !== void 0 && requestedCode.trim() !== "") {
    validateTaskCode(requestedCode);
    const normalized = normalizeTaskCode(requestedCode);
    assertUniqueExplicitCode(tasks, normalized);
    return normalized;
  }
  const usedKeys = new Set(tasks.map((task) => taskCodeKey(task.code)));
  if (parentCode) {
    const child = nextChildCode(parentCode, usedKeys);
    if (isValidTaskCode(child)) return child;
  }
  return nextTopLevelCode(usedKeys);
}
__name(allocateCodeForCreate, "allocateCodeForCreate");

// src/core/bindings.ts
function validName(value) {
  return typeof value === "string" && !!value.trim() && value.length <= 500 && !value.includes("\0");
}
__name(validName, "validName");
function assertSessionId(value) {
  if (!validName(value)) throw new TaskError("invalid_session", "Session ID must be a nonempty string of at most 500 characters.");
}
__name(assertSessionId, "assertSessionId");
function validHost(runtime, profile) {
  return runtime === "dsh" ? validName(profile) : runtime === "agy" && (profile === void 0 || validName(profile));
}
__name(validHost, "validHost");
function bindingHost(runtime, profile) {
  if (!validHost(runtime, profile)) {
    throw new TaskError("invalid_settings", "Invalid binding runtime or profile. DSH requires a profile.");
  }
  return profile === void 0 ? { runtime } : { runtime, profile };
}
__name(bindingHost, "bindingHost");
function isLocal(host, row) {
  return row.runtime === host.runtime && row.profile === host.profile;
}
__name(isLocal, "isLocal");
function object(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
__name(object, "object");
function decodeBindings(value) {
  if (value === void 0) return {};
  const invalid4 = /* @__PURE__ */ __name(() => new TaskError("invalid_local_data", "Invalid main session bindings."), "invalid");
  if (!object(value)) throw invalid4();
  for (const [directory, rows] of Object.entries(value)) {
    if (!isAbsolute(directory) || !object(rows)) throw invalid4();
    const sessions = /* @__PURE__ */ new Set();
    for (const [key, row] of Object.entries(rows)) {
      if (!isValidTaskCode(key) || key !== taskCodeKey(key) || !object(row) || !validHost(row.runtime, row.profile) || !validName(row.sessionId) || Object.keys(row).some((k) => !["runtime", "profile", "sessionId"].includes(k))) throw invalid4();
      const session2 = JSON.stringify([row.runtime, row.profile, row.sessionId]);
      if (sessions.has(session2)) throw invalid4();
      sessions.add(session2);
    }
  }
  return value;
}
__name(decodeBindings, "decodeBindings");
function errno(error) {
  return error?.code;
}
__name(errno, "errno");
async function release(directory, marker) {
  if (marker) {
    try {
      await rmdir(join(directory, marker));
    } catch (error) {
      if (errno(error) !== "ENOENT") throw error;
    }
  }
  try {
    await rmdir(directory);
  } catch (error) {
    if (!["ENOENT", "ENOTEMPTY", "EEXIST"].includes(errno(error) ?? "")) throw error;
  }
}
__name(release, "release");
async function recover(lock) {
  let names;
  try {
    names = await readdir(lock);
  } catch (error) {
    if (errno(error) === "ENOENT") return;
    throw error;
  }
  if (!names.length) return release(lock);
  if (names.length !== 1 || !/^[1-9]\d{0,9}\.[a-f0-9]{16}$/.test(names[0])) {
    throw new TaskError("invalid_local_data", "Invalid main session lock.");
  }
  const [pid] = names[0].split(".");
  try {
    process.kill(Number(pid), 0);
  } catch (error) {
    if (errno(error) === "ESRCH") await release(lock, names[0]);
    else if (errno(error) !== "EPERM") throw error;
  }
}
__name(recover, "recover");
async function withBindingLock(directory, operation) {
  const lock = join(directory, "main-sessions.lock");
  const marker = `${process.pid}.${randomBytes(8).toString("hex")}`;
  let owned = join(directory, `.claim-${marker}`);
  await mkdir(join(owned, marker), { recursive: true, mode: 448 });
  try {
    const deadline = performance.now() + 15e3;
    for (; ; ) {
      try {
        await rename(owned, lock);
        owned = lock;
        break;
      } catch (error) {
        if (!["ENOTEMPTY", "EEXIST", "EPERM"].includes(errno(error) ?? "")) throw error;
        if (performance.now() >= deadline) throw new TaskError("binding_busy", "\u4E3B\u4F1A\u8BDD\u5173\u8054\u6B63\u5728\u66F4\u65B0\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
        await recover(lock);
        await delay(12 + Math.random() * 28);
      }
    }
    return await operation();
  } finally {
    await release(owned, marker);
  }
}
__name(withBindingLock, "withBindingLock");

// src/core/document.ts
import { createHash } from "node:crypto";
var changesFields = /* @__PURE__ */ new Set(["title", "code", "summary", "parent", "order", "archived", "body"]);
function hash(content) {
  return createHash("sha256").update(content).digest("hex");
}
__name(hash, "hash");
function invalid(message) {
  throw new TaskError("invalid_document", message);
}
__name(invalid, "invalid");
function validateTask(task) {
  if (typeof task.title !== "string" || !task.title.trim()) invalid("Title must be a nonempty string.");
  validateTaskCode(task.code);
  if (task.parent !== null) validateTaskCode(task.parent);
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

// src/core/files.ts
var defaults = { homeDirectory: "", homeWorkspaceId: null, tasksDirectory: "tasks" };
var INBOX_DIRECTORY = "inbox";
var DELETED_DIRECTORY = "deleted";
var ARCHIVED_DIRECTORY = "archived";
var TASK_META_FILE = ".task.json";
var TASK_README_FILE = "README.md";
var TASK_META_CONFLICT = /^\.task(?:\s*\(\d+\)|\s+\([^)]*conflict[^)]*\)|\.sync-conflict-[^/]+)\.json$/i;
var MAX_LOCAL = 4 * 1024 * 1024;
var MAX_DOCUMENT = 1024 * 1024;
var MAX_ATTACHMENT = 8 * 1024 * 1024;
var utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
function machineBindingsDirectory() {
  return join2(homedir(), ".taskmd");
}
__name(machineBindingsDirectory, "machineBindingsDirectory");
var pending = Promise.resolve();
function serialized(operation) {
  const result = pending.then(operation, operation);
  pending = result.catch(() => {
  });
  return result;
}
__name(serialized, "serialized");
function fileErrorCode(error) {
  return error?.code;
}
__name(fileErrorCode, "fileErrorCode");
function within(root, target) {
  const suffix = relative(root, target);
  return suffix === "" || !isAbsolute2(suffix) && suffix !== ".." && !suffix.startsWith(`..${sep}`);
}
__name(within, "within");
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
  const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(clipped) || !isTaskDirectoryName(clipped);
  return clipped && !reserved ? clipped : `_${clipped || "task"}`;
}
__name(cleanFolderBase, "cleanFolderBase");
function taskFolderName(title, code) {
  const base = cleanFolderBase(title);
  return code ? `${base}--${code}` : base;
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
    if (fileErrorCode(error) === "ENOENT") return false;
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
    return utf8.decode(await bytes(path, limit));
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
    if (fileErrorCode(error) === "ENOENT") return void 0;
    if (error instanceof SyntaxError) throw new TaskError("invalid_local_data", `Invalid JSON: ${path}`);
    throw error;
  }
}
__name(json, "json");
async function atomicWrite(path, content, beforeCommit) {
  const temp = join2(dirname(path), `.taskmd-${randomBytes2(10).toString("hex")}.tmp`);
  try {
    const file = await open(temp, "wx", 384);
    try {
      await file.writeFile(content, "utf8");
      await file.sync();
    } finally {
      await file.close();
    }
    await beforeCommit?.();
    await rename2(temp, path);
  } finally {
    await unlink(temp).catch((error) => {
      if (fileErrorCode(error) !== "ENOENT") throw error;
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
function serializeMeta({ code, order, archived, summary }) {
  return `${JSON.stringify({ code, order, archived, summary }, null, 2)}
`;
}
__name(serializeMeta, "serializeMeta");
function versionOf(path, parent, rawMeta, body) {
  return hash(JSON.stringify([path, parent, rawMeta, body]));
}
__name(versionOf, "versionOf");
function parseMeta(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new TaskError("invalid_document", "Invalid .task.json metadata.");
  }
  if (!object2(data)) throw new TaskError("invalid_document", ".task.json must be a JSON object.");
  validateTaskCode(data.code);
  return {
    code: normalizeTaskCode(data.code),
    order: data.order ?? 0,
    archived: data.archived ?? false,
    ...data.summary !== void 0 ? { summary: data.summary } : {}
  };
}
__name(parseMeta, "parseMeta");
function isTaskDirectoryName(name) {
  return Boolean(name) && !name.startsWith(".") && name !== INBOX_DIRECTORY && name !== DELETED_DIRECTORY && name.toLowerCase() !== ARCHIVED_DIRECTORY;
}
__name(isTaskDirectoryName, "isTaskDirectoryName");
var TaskFiles = class {
  static {
    __name(this, "TaskFiles");
  }
  localDirectory;
  shared;
  pollIntervalMs;
  settings = { ...defaults };
  home = "";
  directory = "";
  listeners = /* @__PURE__ */ new Set();
  timer;
  fingerprint;
  polling = false;
  closed = false;
  constructor(options2) {
    if (!options2.localDirectory || !isAbsolute2(options2.localDirectory)) throw new TaskError("invalid_settings", "Local directory must be absolute.");
    this.localDirectory = resolve(options2.localDirectory);
    if (options2.bindingsDirectory !== void 0 && options2.runtime !== void 0) {
      if (!isAbsolute2(options2.bindingsDirectory)) throw new TaskError("invalid_settings", "Bindings directory must be absolute.");
      const directory = resolve(options2.bindingsDirectory);
      this.shared = { directory, path: join2(directory, "main-sessions.json"), host: bindingHost(options2.runtime, options2.profile) };
    }
    this.pollIntervalMs = Math.max(250, Math.round(options2.pollIntervalMs ?? 2e3));
  }
  get isShared() {
    return Boolean(this.shared);
  }
  /** Only trusted host settings select a local file. Never accept a path from a task or client. */
  async promptTemplate(config = {}) {
    let path = config.mainSessionPromptFile?.trim();
    if (!path && config.mainSessionPrompt?.trim()) return config.mainSessionPrompt.trim();
    if (!path && this.shared) {
      const settings = await json(join2(this.shared.directory, "config.json"));
      if (object2(settings) && settings.mainSessionPromptFile != null) {
        if (typeof settings.mainSessionPromptFile !== "string") throw new TaskError("invalid_settings", "mainSessionPromptFile \u5FC5\u987B\u662F\u6587\u4EF6\u8DEF\u5F84\u3002");
        path = settings.mainSessionPromptFile.trim();
      }
    }
    if (!path) return "";
    if (path.startsWith("~/")) path = join2(homedir(), path.slice(2));
    if (!isAbsolute2(path)) throw new TaskError("invalid_settings", "mainSessionPromptFile \u8BF7\u4F7F\u7528\u7EDD\u5BF9\u8DEF\u5F84\u6216 ~/ \u5F00\u5934\u7684\u8DEF\u5F84\u3002");
    let template;
    try {
      template = (await text(await realpath(path), MAX_DOCUMENT)).trim().replace(/\r\n?/g, "\n");
    } catch (error) {
      const reason = error instanceof TaskError ? error.message : fileErrorCode(error);
      throw new TaskError("invalid_file", `\u65E0\u6CD5\u8BFB\u53D6\u4E3B\u4F1A\u8BDD\u6A21\u677F\uFF08${reason ?? "\u8BFB\u53D6\u5931\u8D25"}\uFF09
${path}`);
    }
    if (!template) throw new TaskError("invalid_file", `\u4E3B\u4F1A\u8BDD\u6A21\u677F\u4E3A\u7A7A
${path}`);
    return template;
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
    await mkdir2(this.localDirectory, { recursive: true, mode: 448 });
    this.settings = settingsOf(await json(join2(this.localDirectory, "settings.json")) ?? defaults);
    const paths = await this.paths(this.settings);
    this.home = paths.home;
    this.directory = paths.directory;
  }
  async paths(settings) {
    if (!settings.homeDirectory) return { home: "", directory: "" };
    const home = await realpath(settings.homeDirectory);
    if (!(await stat(home)).isDirectory()) throw new TaskError("invalid_settings", "Home must be a directory.");
    let directory = home;
    for (const part of settings.tasksDirectory.split("/").filter(Boolean)) {
      const candidate = join2(directory, part);
      try {
        await mkdir2(candidate);
      } catch (error) {
        if (fileErrorCode(error) !== "EEXIST") throw error;
      }
      directory = await realpath(candidate);
      if (!within(home, directory) || directory === home || !(await stat(directory)).isDirectory()) {
        throw new TaskError("path_outside_home", "Tasks directory must resolve within Home.");
      }
    }
    if (directory === home) throw new TaskError("invalid_settings", "Tasks directory must be below Home.");
    const local = await realpath(this.localDirectory);
    if (within(directory, local) || within(local, directory)) throw new TaskError("invalid_settings", "Tasks and local settings directories must be separate.");
    if (this.shared && this.shared.directory !== this.localDirectory) {
      await mkdir2(this.shared.directory, { recursive: true, mode: 448 });
      const shared = await realpath(this.shared.directory);
      if (within(directory, shared) || within(shared, directory)) throw new TaskError("invalid_settings", "Tasks and bindings directories must be separate.");
    }
    return { home, directory };
  }
  configured() {
    if (!this.directory) throw new TaskError("not_configured", "Choose a Home workspace first.");
  }
  async assertDirectory() {
    const paths = await this.paths(this.settings);
    if (paths.home !== this.home || paths.directory !== this.directory) throw new TaskError("path_changed", "Home or tasks directory changed during the operation.");
  }
  /** Descend only through actual task directories, never through materials or links. */
  async walkTaskDirs(dir, parent, visit) {
    let entries;
    try {
      entries = await readdir2(dir, { withFileTypes: true });
    } catch (error) {
      if (fileErrorCode(error) === "ENOENT") return;
      throw error;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory() || !isTaskDirectoryName(entry.name)) continue;
      const path = join2(dir, entry.name);
      const code = await visit(path, parent);
      if (code) await this.walkTaskDirs(path, code, visit);
    }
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
  async readOptionalReadme(dirPath) {
    try {
      return await text(join2(dirPath, TASK_README_FILE), MAX_DOCUMENT);
    } catch (error) {
      if (fileErrorCode(error) === "ENOENT") return "";
      throw error;
    }
  }
  async readFolderRecord(path, parent) {
    const rawMeta = await text(join2(path, TASK_META_FILE), MAX_LOCAL);
    const meta = parseMeta(rawMeta);
    const body = await this.readOptionalReadme(path);
    const task = { ...meta, title: basename(path), parent, body };
    validateTask(task);
    return { task, path, version: versionOf(path, parent, rawMeta, body) };
  }
  /** Keep conflicts in the internal index so no operation can pick a duplicate by accident. */
  async scan() {
    const state = { settings: { ...this.settings }, tasks: [], diagnostics: [] };
    if (!this.directory) return state;
    await this.assertDirectory();
    await this.walkTaskDirs(this.directory, null, async (path, parent) => {
      const conflict = await this.findMetaConflict(path);
      if (conflict) state.diagnostics.push({ path, message: `Cloud sync conflict copy ${conflict} exists; resolve it before editing ${TASK_META_FILE}.` });
      if (!await exists(join2(path, TASK_META_FILE))) return;
      try {
        const record = await this.readFolderRecord(path, parent);
        state.tasks.push(record);
        return record.task.code;
      } catch (error) {
        state.diagnostics.push({ path, message: `${TASK_META_FILE}: ${error.message}` });
      }
    });
    return state;
  }
  /** A duplicate code and its subtrees cannot be represented by a code-keyed UI. */
  async visibleState() {
    const state = await this.scan();
    const seen = /* @__PURE__ */ new Set();
    const duplicates = /* @__PURE__ */ new Set();
    for (const { task } of state.tasks) {
      const key = taskCodeKey(task.code);
      if (seen.has(key)) duplicates.add(key);
      seen.add(key);
    }
    if (duplicates.size) {
      const hidden2 = /* @__PURE__ */ new Set();
      state.tasks = state.tasks.filter(({ task, path }) => {
        if (duplicates.has(taskCodeKey(task.code))) {
          state.diagnostics.push({ path, message: `Duplicate task code ${task.code}.` });
        } else if (!hidden2.has(dirname(path))) return true;
        hidden2.add(path);
        return false;
      });
    }
    state.tasks.sort((a, b) => a.task.order - b.task.order || a.task.title.localeCompare(b.task.title) || a.task.code.localeCompare(b.task.code));
    return state;
  }
  async snapshotFingerprint() {
    const bindings = this.shared ? decodeBindings(await json(this.shared.path))[this.directory] : await this.bindingData();
    return hash(JSON.stringify([await this.scan(), bindings]));
  }
  state() {
    return serialized(async () => {
      await this.prepare();
      return this.visibleState();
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
      const state = await this.visibleState();
      this.notify();
      return state;
    });
  }
  async prepareLocal() {
    await mkdir2(this.localDirectory, { recursive: true, mode: 448 });
  }
  current(state, code, expectedVersion) {
    this.configured();
    let record;
    try {
      record = taskByCode(state.tasks, code);
    } catch (error) {
      if (error instanceof TaskError && error.code === "task_not_found") throw new TaskError("not_found", "Task does not exist.");
      throw error;
    }
    if (expectedVersion !== void 0 && expectedVersion !== record.version) {
      throw new TaskError("version_conflict", "Task changed. Reload and merge your draft before saving.", { latestVersion: record.version });
    }
    return record;
  }
  read(code) {
    return serialized(async () => {
      await this.prepare();
      return this.current(await this.scan(), code);
    });
  }
  async hasTask(code) {
    try {
      await this.read(code);
      return true;
    } catch (error) {
      if (error instanceof TaskError && ["not_found", "not_configured"].includes(error.code)) return false;
      throw error;
    }
  }
  async resolveCode(code) {
    return serialized(async () => {
      await this.prepare();
      return taskByCode((await this.scan()).tasks, code);
    });
  }
  /** Code allocation, renames and binding writes share a lock across DSH profiles. */
  mutate(operation) {
    return serialized(async () => {
      await this.prepare();
      this.configured();
      const store = this.shared;
      const result = store ? await withBindingLock(store.directory, async () => {
        const data = decodeBindings(await json(store.path));
        const rows = data[this.directory] ?? {};
        const before = JSON.stringify(rows);
        const result2 = await operation(rows);
        if (JSON.stringify(rows) !== before) {
          if (Object.keys(rows).length) data[this.directory] = rows;
          else delete data[this.directory];
          await writeJson(store.path, data);
          this.fingerprint = void 0;
        }
        return result2;
      }) : await operation();
      this.notify();
      return result;
    });
  }
  create(input) {
    return this.mutate(async (rows) => {
      if (!object2(input) || Object.keys(input).some((key) => !["title", "parent", "body", "summary", "code"].includes(key))) throw new TaskError("invalid_document", "Invalid create input.");
      if (input.code !== void 0 && typeof input.code !== "string") throw new TaskError("invalid_document", "Task code must be a string.");
      const state = await this.scan();
      const container = this.parentRecord(input.parent ?? null, state);
      const parent = container?.task.code ?? null;
      const siblings = state.tasks.filter((record) => record.task.parent === parent);
      const order = Math.max(-1, ...siblings.map((record) => record.task.order)) + 1;
      const body = input.body ?? "";
      const taskCode = allocateCodeForCreate(state.tasks.map((record) => record.task), parent, input.code);
      const task = {
        title: input.title,
        code: taskCode,
        ...input.summary !== void 0 ? { summary: input.summary } : {},
        parent,
        order,
        archived: false,
        body
      };
      validateTask(task);
      await this.assertDirectory();
      const dirPath = await this.createFolder(task.title, task.code, container?.path ?? this.directory);
      const rawMeta = serializeMeta(task);
      await atomicWrite(join2(dirPath, TASK_META_FILE), rawMeta);
      if (body.length > 0) {
        await atomicWrite(join2(dirPath, TASK_README_FILE), body);
      }
      const created = {
        task: { ...task, title: basename(dirPath) },
        version: versionOf(dirPath, parent, rawMeta, body),
        path: dirPath
      };
      if (rows) delete rows[taskCodeKey(taskCode)];
      return created;
    });
  }
  parentRecord(code, state) {
    if (code === null) return;
    try {
      return taskByCode(state.tasks, code);
    } catch (error) {
      if (error instanceof TaskError && error.code === "task_not_found") throw new TaskError("invalid_parent", `Parent ${code} does not exist.`);
      throw error;
    }
  }
  async createFolder(title, code, baseDir) {
    const candidates = [taskFolderName(title), taskFolderName(title, code)];
    for (const folder of candidates) {
      const dirPath = join2(baseDir, folder);
      try {
        await mkdir2(dirPath, { mode: 493 });
        return dirPath;
      } catch (error) {
        if (fileErrorCode(error) !== "EEXIST") throw error;
      }
    }
    throw new TaskError("filename_conflict", "Could not find a unique task folder name.");
  }
  async placeFolder(currentPath, title, code, baseDir) {
    if (within(currentPath, baseDir)) throw new TaskError("invalid_parent", "A task folder cannot move inside itself.");
    const candidates = [taskFolderName(title), taskFolderName(title, code)];
    for (const folder of candidates) {
      const target = join2(baseDir, folder);
      if (target === currentPath) return currentPath;
      try {
        await lstat(target);
        continue;
      } catch (error) {
        if (fileErrorCode(error) !== "ENOENT") throw error;
      }
      await rename2(currentPath, target);
      return target;
    }
    throw new TaskError("filename_conflict", "Could not find a unique task folder name.");
  }
  update(code, changes, expectedVersion) {
    return this.mutate(async (rows) => {
      validateChanges(changes);
      const state = await this.scan();
      const current = this.current(state, code, expectedVersion);
      const nextTask = { ...current.task, ...changes };
      validateTask(nextTask);
      nextTask.code = normalizeTaskCode(nextTask.code);
      assertUniqueExplicitCode(state.tasks.map((r) => r.task), nextTask.code, current.task.code);
      const container = this.parentRecord(nextTask.parent, state);
      nextTask.parent = container?.task.code ?? null;
      const baseDir = container?.path ?? this.directory;
      const rawMeta = serializeMeta(nextTask);
      const body = nextTask.body;
      const save = /* @__PURE__ */ __name(async (path) => {
        if (changes.body !== void 0) {
          const readmePath = join2(path, TASK_README_FILE);
          if (body.length === 0) {
            await unlink(readmePath).catch((error) => {
              if (fileErrorCode(error) !== "ENOENT") throw error;
            });
          } else {
            await atomicWrite(readmePath, body);
          }
        }
        await atomicWrite(join2(path, TASK_META_FILE), rawMeta);
      }, "save");
      let dirPath = current.path;
      if (changes.archived === true) {
        if (within(current.path, baseDir)) throw new TaskError("invalid_parent", "A task folder cannot move inside itself.");
        nextTask.parent = null;
        const name = changes.title === void 0 ? basename(current.path) : taskFolderName(nextTask.title);
        await this.releaseSubtree(state, current, rows, async () => {
          dirPath = await this.moveAside(current.path, ARCHIVED_DIRECTORY, name, nextTask.code);
          try {
            await save(dirPath);
          } catch (error) {
            if (!await exists(current.path)) await rename2(dirPath, current.path);
            throw error;
          }
        });
        return { task: { ...nextTask, title: basename(dirPath) }, path: dirPath, version: versionOf(dirPath, null, rawMeta, body) };
      }
      if (baseDir !== dirname(current.path) || nextTask.title !== current.task.title) {
        dirPath = await this.placeFolder(current.path, nextTask.title, nextTask.code, baseDir);
      }
      await save(dirPath);
      const updated = {
        task: { ...nextTask, title: basename(dirPath) },
        version: versionOf(dirPath, nextTask.parent, rawMeta, body),
        path: dirPath
      };
      if (rows) {
        const from = taskCodeKey(current.task.code);
        const to = taskCodeKey(nextTask.code);
        if (from !== to) {
          if (rows[from]) rows[to] = rows[from];
          else delete rows[to];
          delete rows[from];
        }
        if (nextTask.archived) delete rows[to];
      } else if (current.task.code !== nextTask.code) {
        const from = taskCodeKey(current.task.code);
        const data = await this.bindingData();
        const key = this.bindingKey();
        const items = data[key];
        if (items?.some((item) => taskCodeKey(item.taskId) === from)) {
          data[key] = items.map((item) => taskCodeKey(item.taskId) === from ? { ...item, taskId: nextTask.code } : item);
          await writeJson(join2(this.localDirectory, "bindings.json"), data);
        }
      }
      return updated;
    });
  }
  remove(code, expectedVersion) {
    return this.mutate(async (rows) => {
      const state = await this.scan();
      let root;
      try {
        root = this.current(state, code, expectedVersion);
      } catch (error) {
        if (!(error instanceof TaskError) || error.code !== "not_found" || state.diagnostics.length) throw error;
        if (rows) delete rows[taskCodeKey(code)];
        else await this.dropBindings(/* @__PURE__ */ new Set([code]));
        return [code];
      }
      return this.releaseSubtree(state, root, rows, async () => {
        await this.moveAside(root.path, DELETED_DIRECTORY, basename(root.path), root.task.code);
      });
    });
  }
  async releaseSubtree(state, root, rows, move) {
    if (state.diagnostics.length) throw new TaskError("invalid_structure", "Resolve task diagnostics before moving a subtree.", { diagnostics: state.diagnostics });
    const subtree = state.tasks.filter((record) => within(root.path, record.path));
    const doomed = new Set(subtree.map(({ task }) => task.code));
    const keys = new Set([...doomed].map(taskCodeKey));
    if (keys.size !== subtree.length || state.tasks.some((r) => !within(root.path, r.path) && keys.has(taskCodeKey(r.task.code)))) {
      throw new TaskError("duplicate_code", "Resolve duplicate task codes before moving a subtree.");
    }
    const commit = /* @__PURE__ */ __name(async () => {
      const latest = await this.readFolderRecord(root.path, root.task.parent);
      if (latest.version !== root.version) throw new TaskError("version_conflict", "Task changed during move.");
      await move();
    }, "commit");
    if (rows) {
      await commit();
      for (const key of keys) delete rows[key];
    } else await this.dropBindings(doomed, commit);
    return [...doomed];
  }
  async moveAside(path, directory, name, code) {
    const root = join2(this.directory, directory);
    await mkdir2(root, { recursive: true, mode: 448 });
    if (!(await lstat(root)).isDirectory()) throw new TaskError("invalid_structure", `${directory}/ must be a real directory.`);
    for (const candidate of [name, `${name}--${code}`, `${name}--${code}-${randomBytes2(2).toString("hex")}`]) {
      const target = join2(root, candidate);
      if (await exists(target)) continue;
      await rename2(path, target);
      return target;
    }
    throw new TaskError(directory === DELETED_DIRECTORY ? "trash_unavailable" : "archive_unavailable", `Could not find a free name under ${directory}/.`);
  }
  /** Stable partition key for local state tied to the current task directory. */
  homeKey() {
    return this.directory ? this.bindingKey() : "";
  }
  bindingKey() {
    return hash(this.directory);
  }
  /** Profile-local legacy storage. Shared hosts never open this file. */
  async bindingData() {
    const data = await json(join2(this.localDirectory, "bindings.json")) ?? {};
    if (!object2(data)) throw new TaskError("invalid_local_data", "Bindings must be a JSON object.");
    for (const [key, items] of Object.entries(data)) {
      if (!/^[a-f0-9]{64}$/.test(key) || !Array.isArray(items) || items.some((item) => !object2(item) || typeof item.taskId !== "string" || !isValidTaskCode(item.taskId) || typeof item.sessionId !== "string" || !item.sessionId.trim() || typeof item.createdAt !== "string" || item.lastOpenedAt !== void 0 && typeof item.lastOpenedAt !== "string")) {
        throw new TaskError("invalid_local_data", "Invalid session bindings.");
      }
    }
    return data;
  }
  mainSessions(code) {
    return serialized(async () => {
      await this.prepare();
      if (!this.shared || !this.directory) return [];
      if (code !== void 0) validateTaskCode(code);
      const rows = decodeBindings(await json(this.shared.path))[this.directory];
      if (!rows) return [];
      const result = [];
      const seen = /* @__PURE__ */ new Set();
      for (const { task } of (await this.scan()).tasks) {
        const key = taskCodeKey(task.code);
        if (code !== void 0 && key !== taskCodeKey(code)) continue;
        const row = rows[key];
        if (!row) continue;
        if (seen.has(key)) throw new TaskError("duplicate_code", `\u4EFB\u52A1\u4EE3\u53F7 ${key} \u91CD\u590D\u3002`);
        seen.add(key);
        if (!task.archived) result.push({ code: task.code, ...row, local: isLocal(this.shared.host, row) });
      }
      return result;
    });
  }
  async mainTaskCode(id) {
    assertSessionId(id);
    return (await this.mainSessions()).find((row) => row.local && row.sessionId === id)?.code;
  }
  bindMain(code, sessionId, canReplace) {
    return this.mutate(async (rows) => {
      if (!rows || !this.shared) throw new TaskError("invalid_settings", "Main session storage is unavailable.");
      assertSessionId(sessionId);
      const { task } = taskByCode((await this.scan()).tasks, code);
      if (task.archived) throw new TaskError("task_archived", "\u5DF2\u5F52\u6863\u4EFB\u52A1\u4E0D\u80FD\u5173\u8054\u4E3B\u4F1A\u8BDD\u3002");
      const key = taskCodeKey(code);
      const { host } = this.shared;
      const previous = rows[key];
      if (previous && canReplace && !canReplace({ code, ...previous, local: isLocal(host, previous) })) {
        throw new TaskError("access_denied", "\u6CA1\u6709\u6743\u9650\u66F4\u6362\u6B64\u4EFB\u52A1\u7684\u4E3B\u4F1A\u8BDD\u3002");
      }
      for (const [other, row] of Object.entries(rows)) {
        if (other !== key && isLocal(host, row) && row.sessionId === sessionId) delete rows[other];
      }
      rows[key] = { ...host, sessionId };
    });
  }
  unbindMain(code, sessionId) {
    return this.mutate(async (rows) => {
      if (!rows || !this.shared) throw new TaskError("invalid_settings", "Main session storage is unavailable.");
      validateTaskCode(code);
      assertSessionId(sessionId);
      const key = taskCodeKey(code);
      const row = rows[key];
      if (row?.sessionId === sessionId && isLocal(this.shared.host, row)) delete rows[key];
    });
  }
  // The independent AGY sidecar keeps its profile-local list.
  async dropBindings(tasks, commit) {
    const doomedKeys = new Set([...tasks].map(taskCodeKey));
    const data = await this.bindingData();
    const key = this.bindingKey();
    data[key] = (data[key] ?? []).filter((binding) => !doomedKeys.has(taskCodeKey(binding.taskId)));
    await commit?.();
    await writeJson(join2(this.localDirectory, "bindings.json"), data);
  }
  bindings(taskId) {
    return serialized(async () => {
      await this.prepare();
      if (!this.directory) return [];
      if (taskId !== void 0) validateTaskCode(taskId);
      const targetKey = taskId !== void 0 ? taskCodeKey(taskId) : void 0;
      return ((await this.bindingData())[this.bindingKey()] ?? []).filter(
        (item) => targetKey === void 0 || taskCodeKey(item.taskId) === targetKey
      );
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
      taskId = this.current(await this.scan(), taskId).task.code;
      assertSessionId(id);
      const data = await this.bindingData();
      const key = this.bindingKey();
      const items = data[key] ?? [];
      const previous = items.find((item) => item.sessionId === id);
      if (previous && taskCodeKey(previous.taskId) === taskCodeKey(taskId) && previous.taskId === taskId) return;
      data[key] = [...items.filter((item) => item.sessionId !== id), { taskId, sessionId: id, createdAt: (/* @__PURE__ */ new Date()).toISOString() }];
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
    });
  }
  unbind(taskId, id) {
    return serialized(async () => {
      await this.prepare();
      this.configured();
      validateTaskCode(taskId);
      assertSessionId(id);
      const targetKey = taskCodeKey(taskId);
      const data = await this.bindingData();
      const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter((item) => taskCodeKey(item.taskId) !== targetKey || item.sessionId !== id);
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
  attachment(code, href) {
    return serialized(async () => {
      await this.prepare();
      const task = this.current(await this.scan(), code);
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
        content = utf8.decode(data);
      } catch {
        throw new TaskError("invalid_encoding", "Text attachment must contain UTF-8.");
      }
      return { path, mime, content };
    });
  }
};

// src/dsh/control.ts
import { createHash as createHash2, randomUUID } from "node:crypto";
import { stat as stat2 } from "node:fs/promises";
import { isAbsolute as isAbsolute3 } from "node:path";

// src/dsh/history.ts
function fields(value) {
  return typeof value === "object" && value !== null ? value : {};
}
__name(fields, "fields");
function blocks(message) {
  return Array.isArray(message.content) ? message.content.map(fields) : [];
}
__name(blocks, "blocks");
function text2(message) {
  return blocks(message).filter((b) => b.type === "text" && typeof b.text === "string").map((b) => b.text).join("\n");
}
__name(text2, "text");
function append(event) {
  return event.surfaceOp === void 0 || event.surfaceOp === "append";
}
__name(append, "append");
function assistantText(event) {
  return event.type === "assistant/message" && append(event) ? text2(fields(fields(event.data).message)) : "";
}
__name(assistantText, "assistantText");
function finalReply(event) {
  if (!assistantText(event).trim()) return false;
  const data = fields(event.data);
  if (data.interrupted || blocks(fields(data.message)).some((b) => b.type === "tool-call")) return false;
  const finish = Array.isArray(data.stream) ? fields(fields(data.stream.at(-1)).chunk) : {};
  return finish.type !== "finish" || fields(finish.reason).kind === "stop";
}
__name(finalReply, "finalReply");
function invalid2(message) {
  throw new TaskError("invalid_request", message);
}
__name(invalid2, "invalid");
function options(params) {
  const scope = params.get("scope") ?? "all";
  const view = params.get("view") ?? "dialogue";
  if (!["all", "last", "last-turn", "tail", "after-seq", "seq"].includes(scope)) invalid2("Invalid history scope.");
  if (!["dialogue", "compact", "full"].includes(view)) invalid2("Invalid history view.");
  const allowed = ["scope", "view", "maxChars", "includeThinking"];
  if (scope === "tail") allowed.push("n");
  if (scope === "after-seq") allowed.push("afterSeq");
  if (scope === "seq") allowed.push("fromSeq", "toSeq");
  for (const key of params.keys()) {
    if (!allowed.includes(key) || params.getAll(key).length > 1) invalid2(`Unexpected or duplicate history parameter: ${key}.`);
  }
  function integer2(key, min) {
    const raw = params.get(key) ?? "";
    const value = Number(raw);
    if (!/^(?:\d+|-1)$/.test(raw) || !Number.isSafeInteger(value) || value < min) invalid2(`${key} must be an integer >= ${min}.`);
    return value;
  }
  __name(integer2, "integer");
  const thinking = params.get("includeThinking") ?? "0";
  if (thinking !== "0" && thinking !== "1") invalid2("includeThinking must be 0 or 1.");
  if (thinking === "1" && view !== "full") invalid2("includeThinking requires the full view.");
  const start = scope === "seq" ? integer2("fromSeq", 0) : scope === "after-seq" ? integer2("afterSeq", -1) + 1 : 0;
  const end = scope === "seq" ? params.has("toSeq") ? integer2("toSeq", start) : start : void 0;
  const turns = scope === "tail" ? integer2("n", 1) : scope === "last-turn" ? 1 : void 0;
  const maxChars = params.has("maxChars") ? integer2("maxChars", 1) : 800;
  return { scope, view, start, end, turns, maxChars, includeThinking: thinking === "1" };
}
__name(options, "options");
function hidden(type) {
  return typeof type === "string" && /^(reasoning|thinking)(-|$)/.test(type);
}
__name(hidden, "hidden");
function visibleBlock(block) {
  return !hidden(fields(block).type);
}
__name(visibleBlock, "visibleBlock");
function visibleMessage(value) {
  const message = { ...fields(value) };
  if (Array.isArray(message.content)) message.content = message.content.filter(visibleBlock);
  if (message.source) {
    const source = { ...fields(message.source) };
    delete source.replayState;
    message.source = source;
  }
  return message;
}
__name(visibleMessage, "visibleMessage");
function withoutThinking(event) {
  if (event.type === "user/message") return { ...event, data: visibleMessage(event.data) };
  const data = { ...fields(event.data) };
  if (event.type === "compaction/summary") {
    if (Array.isArray(data.summary)) data.summary = data.summary.filter(visibleBlock);
    if (Array.isArray(data.rawOutput)) data.rawOutput = data.rawOutput.filter(visibleBlock);
    return { ...event, data };
  }
  if (event.type.endsWith("-llm-request") && Array.isArray(data.messages)) {
    return { ...event, data: { ...data, messages: data.messages.map(visibleMessage) } };
  }
  if (event.type !== "assistant/attempt" && !event.type.endsWith("/message") && event.type !== "tool/result") return event;
  if (data.message) data.message = visibleMessage(data.message);
  if (Array.isArray(data.stream)) {
    const stream = [];
    for (const record of data.stream.map(fields)) {
      const chunk = fields(record.chunk);
      if (hidden(record.type) || hidden(chunk.type) || hidden(chunk.blockType) || hidden(fields(chunk.block).type)) continue;
      if ("replayState" in chunk) {
        const clean = { ...chunk };
        delete clean.replayState;
        stream.push({ ...record, chunk: clean });
      } else stream.push(record);
    }
    data.stream = stream;
  }
  return { ...event, data };
}
__name(withoutThinking, "withoutThinking");
function transcript(events, compact, maxChars) {
  const lines = [];
  const calls = /* @__PURE__ */ new Map();
  for (const event of events) {
    if (!append(event)) continue;
    const { seq, type } = event;
    const data = fields(event.data);
    if (type === "user/message") {
      const source = fields(data.source).kind;
      if (source !== void 0 && source !== "user" && source !== "user-rpc") continue;
      const value = text2(data);
      if (value) lines.push({ seq, role: "user", text: value });
    } else if (type === "assistant/message") {
      const value = assistantText(event);
      if (value) lines.push({ seq, role: "assistant", text: value });
    } else if (compact && (type === "tool/call" || type === "tool/result")) {
      const message = fields(data.message);
      const id = String(data.callId ?? message.toolCallId ?? fields(message.source).callId ?? "");
      const call = type === "tool/call";
      const tool = call ? String(data.name) : calls.get(id) ?? "result";
      if (call) calls.set(id, tool);
      else calls.delete(id);
      const value = call ? String(data.arguments ?? "") : `${message.isError || data.error ? "error" : "ok"} ${text2(message)}`;
      const summary = value.replace(/\s+/g, " ").trim();
      const line = { seq, role: "tool", tool, text: summary.slice(0, maxChars) };
      if (summary.length > maxChars || data.meta != null || blocks(message).some((b) => b.type !== "text")) line.truncated = true;
      lines.push(line);
    }
  }
  return lines;
}
__name(transcript, "transcript");
function touchedFiles(events, changedFiles) {
  const paths = /* @__PURE__ */ new Set();
  const add = /* @__PURE__ */ __name((path) => {
    if (typeof path === "string" && path) paths.add(path);
  }, "add");
  for (const event of events) {
    if (event.type === "workspace/changes") {
      for (const file of changedFiles?.(event.seq) ?? []) add(file.path);
    }
    if (event.type !== "tool/result" || !append(event)) continue;
    const data = fields(event.data);
    const meta = fields(data.meta);
    if (fields(data.message).isError || data.error) continue;
    if (Array.isArray(meta.diffs)) {
      add(meta.path);
      for (const diff of meta.diffs) add(fields(diff).path);
      if (typeof meta.stopped === "boolean") {
        for (const match of text2(fields(data.message)).matchAll(/^[AMD] (.+)$/gm)) add(match[1]);
      }
    }
  }
  return [...paths];
}
__name(touchedFiles, "touchedFiles");
async function readHistory(controller, sessionId, params, signal, changedFiles) {
  const { scope, view, start, end, turns, maxChars, includeThinking } = options(params);
  const request = { address: { kind: "session", sessionId }, maxMessages: 100 };
  if (end !== void 0 && end < Number.MAX_SAFE_INTEGER) request.beforeSeq = end + 1;
  const events = [];
  let remaining = turns;
  pages: for (; ; ) {
    signal.throwIfAborted();
    const { cursor, records: records2, hasMore } = await controller.events({ ...request }, signal);
    signal.throwIfAborted();
    request.throughSeq ??= cursor;
    const first = records2[0]?.event.seq;
    if (hasMore && (first === void 0 || first >= (request.beforeSeq ?? Infinity))) {
      throw new TaskError("invalid_history", "Session history pagination made no progress.");
    }
    for (let i = records2.length - 1; i >= 0; i--) {
      const event = records2[i].event;
      if (event.seq < start) break pages;
      if (scope === "last" && !finalReply(event)) continue;
      events.push(event);
      if (scope === "last" || remaining !== void 0 && event.type === "turn/start" && --remaining === 0) break pages;
    }
    if (!hasMore || first <= start) break;
    request.beforeSeq = first;
  }
  events.reverse();
  const records = view === "full" ? includeThinking ? events : events.map(withoutThinking) : transcript(events, view === "compact", maxChars);
  return { lastSeq: request.throughSeq, scope, view, touchedFiles: view === "dialogue" ? [] : touchedFiles(events, changedFiles), records };
}
__name(readHistory, "readHistory");

// src/dsh/control.ts
async function checkBindingTarget(controller, sessionId, signal, archivedSessionIds2) {
  assertSessionId(sessionId);
  if (!controller) throw new TaskError("service_unavailable", "\u6682\u65F6\u65E0\u6CD5\u6838\u5BF9\u672C\u7AEF\u4F1A\u8BDD\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  try {
    await controller.state({ sessionId }, signal);
  } catch {
    signal.throwIfAborted();
    throw new TaskError("session_unavailable", "\u627E\u4E0D\u5230\u8BE5\u4F1A\u8BDD\u6216\u6682\u65F6\u65E0\u6CD5\u8BBF\u95EE\uFF0C\u8BF7\u6838\u5BF9\u672C\u7AEF\u4F1A\u8BDD ID\u3002");
  }
  signal.throwIfAborted();
  if (archivedSessionIds2?.().includes(sessionId)) throw new TaskError("session_archived", "\u8BE5\u4F1A\u8BDD\u5DF2\u5F52\u6863\uFF0C\u8BF7\u5148\u6062\u590D\u6216\u9009\u62E9\u5176\u4ED6\u4F1A\u8BDD\u3002");
}
__name(checkBindingTarget, "checkBindingTarget");
function invalid3(message) {
  throw new TaskError("invalid_request", message);
}
__name(invalid3, "invalid");
function fields2(body, ...keys) {
  if (!body || typeof body !== "object" || Array.isArray(body)) invalid3("Expected a JSON object.");
  for (const name of Object.keys(body)) if (!keys.includes(name)) invalid3(`Unexpected field: ${name}`);
  return body;
}
__name(fields2, "fields");
function text3(value, name) {
  if (typeof value !== "string" || !value.trim() || value.includes("\0")) invalid3(`Expected nonempty ${name}.`);
  return value;
}
__name(text3, "text");
function optional(value, name) {
  return value === void 0 ? void 0 : text3(value, name);
}
__name(optional, "optional");
function session(value) {
  const id = text3(value, "sessionId");
  if (!/^[\w-][\w.-]{0,499}$/.test(id)) invalid3("Invalid sessionId.");
  return id;
}
__name(session, "session");
function requestKey(value) {
  const id = optional(value, "idempotencyKey");
  if (id && id.length > 256) invalid3("Request ID exceeds 256 characters.");
  return id;
}
__name(requestKey, "requestKey");
function createInput(value) {
  const body = fields2(value, "cwd", "workspaceId", "task", "agentPreset", "model", "prompt", "idempotencyKey");
  const m = body.model === void 0 ? void 0 : fields2(body.model, "provider", "model", "reasoningEffort");
  return {
    cwd: optional(body.cwd, "cwd"),
    workspaceId: optional(body.workspaceId, "workspaceId"),
    task: optional(body.task, "task"),
    agentPreset: optional(body.agentPreset, "agentPreset"),
    prompt: optional(body.prompt, "prompt"),
    idempotencyKey: requestKey(body.idempotencyKey),
    model: m && { provider: text3(m.provider, "provider"), model: text3(m.model, "model"), reasoningEffort: optional(m.reasoningEffort, "reasoningEffort") }
  };
}
__name(createInput, "createInput");
function integer(raw) {
  if (!/^-?\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) invalid3("Expected an integer.");
  return Number(raw);
}
__name(integer, "integer");
function checkQuery(params, ...keys) {
  for (const name of params.keys()) if (!keys.includes(name) || params.getAll(name).length !== 1) invalid3(`Unexpected or repeated parameter: ${name}`);
}
__name(checkQuery, "checkQuery");
async function resolveTask(files, code) {
  if (!isValidTaskCode(code)) invalid3("Expected a stored task code.");
  const { task, path } = await files.resolveCode(code);
  return { code: task.code, title: task.title, path, ...task.archived ? { archived: true } : {} };
}
__name(resolveTask, "resolveTask");
function header(row) {
  const values = row?.projections?.values;
  const model = values?.modelSelection?.next ?? values?.modelSelection?.lastUsed;
  return { cwd: row?.cwd, title: values?.title, model: model && `${model.provider}/${model.model}`, reasoningEffort: model?.reasoningEffort };
}
__name(header, "header");
function receipts() {
  const entries = /* @__PURE__ */ new Map();
  return async (scope, input, run) => {
    if (!input.idempotencyKey) return run();
    const id = `${scope}:${input.idempotencyKey}`;
    const digest = createHash2("sha256").update(JSON.stringify(input)).digest("hex");
    const previous = entries.get(id);
    if (previous) {
      if (previous.digest !== digest) throw new TaskError("request_conflict", "Request ID already used with different arguments.");
      return previous.result;
    }
    if (entries.size >= 1024) {
      const oldest = [...entries].find(([, value]) => value.settled);
      if (!oldest) throw new TaskError("busy", "Too many in-flight requests.");
      entries.delete(oldest[0]);
    }
    const entry = { digest, result: run(), settled: false };
    entries.set(id, entry);
    try {
      return await entry.result;
    } catch (error) {
      if (!(error instanceof TaskError && error.code === "partially_applied")) entries.delete(id);
      throw error;
    } finally {
      entry.settled = true;
    }
  };
}
__name(receipts, "receipts");
function controlHandler(files, services) {
  const { controller } = services;
  const once = receipts();
  function status(id, state) {
    const kind = state.pendingInput[0];
    const interaction = kind ? services.interaction(id) ?? { kind, summary: `DSH requires input (${kind}).` } : void 0;
    const pendingKind = interaction?.kind;
    return {
      live: state.active,
      lastSeq: state.cursor,
      pendingKind,
      interaction,
      state: pendingKind ? `needs_${pendingKind.replaceAll("-", "_")}` : state.running ? "running" : "idle"
    };
  }
  __name(status, "status");
  async function submit(sessionId, prompt, requestId, signal) {
    const before = await controller.state({ sessionId }, signal);
    if (!prompt) return { sessionId, baseSeq: before.cursor, ...status(sessionId, before) };
    await controller.prompt({
      sessionId,
      requestId,
      mode: "queue",
      content: [{ type: "text", text: prompt }],
      clientTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }, signal);
    return { sessionId, requestId, baseSeq: before.cursor, state: "accepted" };
  }
  __name(submit, "submit");
  async function launch(input, signal) {
    const { cwd, workspaceId, model, agentPreset, task, prompt } = input;
    if (!!cwd === !!workspaceId) invalid3("Specify exactly one of cwd and workspaceId.");
    if (cwd && (!isAbsolute3(cwd) || !(await stat2(cwd)).isDirectory())) invalid3("Expected an absolute directory.");
    const target = task ? await resolveTask(files, task) : void 0;
    const taskCode = target?.code;
    if (target?.archived) throw new TaskError("task_archived", "\u8BE5\u4EFB\u52A1\u5DF2\u5F52\u6863\uFF0C\u8BF7\u5148\u6062\u590D\u4EFB\u52A1\u3002");
    if (model) {
      const match = (await services.models()).find((m) => m.provider === model.provider && m.model === model.model);
      if (!match || model.reasoningEffort && !match.efforts.includes(model.reasoningEffort)) {
        throw new TaskError("invalid_model", "Unknown model or reasoning effort. Check dshctl meta.");
      }
      await services.validateModel(model);
    }
    signal.throwIfAborted();
    let sessionId;
    let bound = false;
    try {
      ({ sessionId } = await controller.create({ cwd, workspaceId, agentPreset }));
      if (model) {
        const result = await controller.resolveAgent(sessionId);
        if ("error" in result) throw result.error;
        result.agent.model.select(model);
      }
      if (taskCode) {
        await files.bindMain(taskCode, sessionId);
        bound = true;
      }
      return { ...await submit(sessionId, prompt, input.idempotencyKey ?? randomUUID(), signal), taskCode, bound };
    } catch (error) {
      sessionId ??= error.details?.sessionId;
      if (!sessionId) throw error;
      throw new TaskError("partially_applied", `Session ${sessionId} created. Inspect it before retrying. ${String(error)}`, { sessionId, taskCode, bound });
    }
  }
  __name(launch, "launch");
  async function sessions(code, signal) {
    const task = code === null ? void 0 : await resolveTask(files, code);
    const bindings = new Map((await files.mainSessions(task?.code)).filter((b) => b.local).map((b) => [b.sessionId, b.code]));
    const archived = new Set(services.archivedSessionIds?.() ?? []);
    const { items } = await controller.list({}, signal);
    const result = [];
    for (const row of items) {
      const { sessionId, updatedAt } = row;
      if (row.origin === "subagent" || row.origin === "side" || archived.has(sessionId)) continue;
      if ((task || row.blank) && !bindings.has(sessionId)) continue;
      const current = task || row.agentAvailable || row.running ? status(sessionId, await controller.state({ sessionId }, signal)) : { live: false, state: "idle", lastSeq: row.projections?.asOfSeq ?? null, cached: true };
      result.push({ sessionId, taskCode: bindings.get(sessionId), updatedAt, ...row.blank ? { blank: true } : {}, ...header(row), ...current });
      bindings.delete(sessionId);
    }
    if (task) {
      for (const [sessionId, taskCode] of bindings) {
        if (archived.has(sessionId)) continue;
        result.push({ sessionId, taskCode, state: "unavailable", live: false });
      }
    }
    return { task, sessions: result };
  }
  __name(sessions, "sessions");
  async function wait(sessionId, params, signal) {
    checkQuery(params, "timeoutMs", "afterSeq");
    const timeoutMs = integer(params.get("timeoutMs") ?? "300000");
    const afterSeq = integer(params.get("afterSeq") ?? "-1");
    if (timeoutMs < 0 || timeoutMs > 2147483647 || afterSeq < -1) invalid3("Invalid wait bounds.");
    const request = { sessionId, afterSeq, timeoutMs: Math.max(1, timeoutMs), maxMessages: 3 };
    try {
      const { state, reason, output } = await controller.wait(request, signal);
      const assistantSummary = output.records.map((r) => assistantText(r.event)).find(Boolean)?.slice(0, 800);
      const recentActivity = reason === "timeout" ? assistantSummary || `Last event #${state.cursor}` : void 0;
      return { sessionId, ...status(sessionId, state), reason, assistantSummary, recentActivity };
    } catch (error) {
      if (error.code !== "session/wait-timeout") throw error;
      const current = status(sessionId, await controller.state({ sessionId }, signal));
      return { sessionId, ...current, reason: current.pendingKind ? "input-required" : current.state === "idle" ? "idle" : "timeout" };
    }
  }
  __name(wait, "wait");
  return async (method, { pathname, searchParams: params }, body, signal) => {
    if (method === "GET") fields2(body);
    if (method === "GET" && pathname === "/v1/meta") {
      checkQuery(params);
      const { homeDirectory, homeWorkspaceId, tasksDirectory } = (await files.state()).settings;
      return { profile: services.profile, pid: process.pid, homeDirectory, homeWorkspaceId, tasksDirectory, workspaces: services.workspaces(), models: await services.models() };
    }
    if (method === "GET" && pathname === "/v1/sessions") {
      checkQuery(params, "task");
      return sessions(params.get("task"), signal);
    }
    if (method !== "GET") checkQuery(params);
    if (method === "POST" && pathname === "/v1/sessions") {
      const input = createInput(body);
      return once("create", input, () => launch(input, signal));
    }
    if (pathname === "/v1/bindings" && (method === "POST" || method === "DELETE")) {
      const input = fields2(body, "task", "sessionId");
      const sessionId2 = session(input.sessionId);
      const taskCode = (await resolveTask(files, text3(input.task, "task"))).code;
      if (method === "POST") {
        await checkBindingTarget(controller, sessionId2, signal, services.archivedSessionIds);
        await files.bindMain(taskCode, sessionId2);
        return { sessionId: sessionId2, taskCode, bound: true };
      }
      await files.unbindMain(taskCode, sessionId2);
      return { sessionId: sessionId2, taskCode, unbound: true };
    }
    const match = /^\/v1\/sessions\/([^/]+)\/(messages|wait|fork|cancel)$/.exec(pathname);
    if (!match) invalid3("Unknown endpoint.");
    const sessionId = session(match[1]);
    switch (`${method} ${match[2]}`) {
      case "GET messages": {
        const history = await readHistory(controller, sessionId, params, signal, (seq) => services.changes(sessionId, seq));
        const row = history.view === "compact" ? (await controller.list({}, signal)).items.find((s) => s.sessionId === sessionId) : void 0;
        return { profile: services.profile, sessionId, taskCode: await files.mainTaskCode(sessionId), ...header(row), ...history };
      }
      case "POST messages": {
        const message = fields2(body, "prompt", "mode", "idempotencyKey");
        if (message.mode !== void 0 && message.mode !== "queue") invalid3("Expected mode queue.");
        const input = { prompt: text3(message.prompt, "prompt"), idempotencyKey: requestKey(message.idempotencyKey) };
        return once(`send:${sessionId}`, input, () => submit(sessionId, input.prompt, input.idempotencyKey ?? randomUUID(), signal));
      }
      case "GET wait":
        return wait(sessionId, params, signal);
      case "POST cancel": {
        fields2(body);
        return { sessionId, cancelled: controller.cancel({ sessionId }).accepted };
      }
      case "POST fork": {
        fields2(body);
        const child = await controller.fork({ sessionId });
        return { parentSessionId: sessionId, sessionId: child.sessionId };
      }
      default:
        invalid3("Unsupported method.");
    }
  };
}
__name(controlHandler, "controlHandler");

// src/dsh/control-server.ts
import { chmod, lstat as lstat2, unlink as unlink2 } from "node:fs/promises";
import { createServer } from "node:http";
import { connect } from "node:net";
import { join as join3 } from "node:path";
async function readBody(req) {
  const chunks = [];
  let bytes2 = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes2 += chunk.length;
    if (bytes2 > 1024 * 1024) throw new TaskError("too_large", "Request exceeds 1 MiB.");
    chunks.push(chunk);
  }
  if (!bytes2) return {};
  try {
    return JSON.parse(new TextDecoder("utf8", { fatal: true }).decode(Buffer.concat(chunks)));
  } catch {
    throw new TaskError("invalid_request", "Expected UTF-8 JSON.");
  }
}
__name(readBody, "readBody");
async function removeStaleSocket(path) {
  const previous = await lstat2(path).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (!previous) return;
  if (!previous.isSocket() || previous.uid !== process.getuid?.()) throw new Error(`Refusing to replace ${path}`);
  const stale = await new Promise((resolve2, reject) => {
    const probe = connect(path);
    probe.once("connect", () => {
      probe.destroy();
      resolve2(false);
    });
    probe.once("error", (error) => error.code === "ECONNREFUSED" ? resolve2(true) : reject(error));
    probe.setTimeout(1e3, () => probe.destroy(new Error("Socket probe timed out.")));
  });
  const current = await lstat2(path);
  if (!stale || !current.isSocket() || current.ino !== previous.ino || current.dev !== previous.dev) {
    throw new Error(`Socket in use: ${path}`);
  }
  await unlink2(path);
}
__name(removeStaleSocket, "removeStaleSocket");
async function startControlServer(directory, handle) {
  const dir = await lstat2(directory);
  if (!dir.isDirectory() || dir.uid !== process.getuid?.()) throw new Error("Expected a user-owned taskmd profile directory.");
  if (dir.mode & 63) await chmod(directory, 448);
  const path = join3(directory, "control.sock");
  if (Buffer.byteLength(path) > (process.platform === "darwin" ? 103 : 107)) throw new Error("Profile socket path is too long.");
  await removeStaleSocket(path);
  const pending2 = /* @__PURE__ */ new Set();
  const lifetime = new AbortController();
  const server = createServer((req, res) => {
    const client = new AbortController();
    res.once("close", () => client.abort());
    const signal = AbortSignal.any([lifetime.signal, client.signal]);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Connection", "close");
    const work = (async () => {
      try {
        const body = await readBody(req);
        signal.throwIfAborted();
        const data = await handle(req.method, new URL(req.url, "http://localhost"), body, signal);
        if (!signal.aborted) res.end(JSON.stringify(data));
      } catch (cause) {
        if (signal.aborted) return;
        const e = cause;
        const code = e?.code ?? "control_error";
        res.statusCode = code === "too_large" ? 413 : /not[_-]found/.test(code) ? 404 : cause instanceof TaskError ? 400 : 500;
        res.end(JSON.stringify({ error: { code, message: e?.message ?? String(cause), details: e?.details } }));
      }
    })();
    pending2.add(work);
    void work.finally(() => pending2.delete(work));
  });
  await new Promise((resolve2, reject) => {
    server.once("error", reject);
    server.listen(path, () => {
      server.off("error", reject);
      resolve2();
    });
  });
  server.on("error", (error) => console.warn("taskmd control socket", error));
  try {
    await chmod(path, 384);
  } catch (error) {
    server.close();
    throw error;
  }
  server.unref();
  return async () => {
    lifetime.abort();
    const closed = new Promise((resolve2) => server.close(() => resolve2()));
    server.closeAllConnections();
    await Promise.allSettled([closed, ...pending2]);
  };
}
__name(startControlServer, "startControlServer");

// src/dsh/workspaces.ts
function controlWorkspaces(registry) {
  return registry?.list().map(({ id, title, path, defaultEnvironmentId }) => {
    const cwd = defaultEnvironmentId === void 0 ? path : registry.environments?.mainDirectory(defaultEnvironmentId);
    return { id, cwd: cwd ?? "", title };
  }) ?? [];
}
__name(controlWorkspaces, "controlWorkspaces");

// src/dsh/tools.ts
import { defineTool } from "@deepseek-ai/dsh-tools";
function taskTool(api) {
  return defineTool({
    name: "taskmd",
    description: "Manage Home tasks. When asked to turn a discussion into a task, create it with a short uppercase topic code (2-4 chars, e.g. RE, SC, IM1; child like SC.1 or RE.KV \u2014 avoid defaulting everything to T<n>), title, summary and concise body. Return its code, title and a link to README.md. Creation leaves it unbound. Bind only on explicit request. Binding immediately replaces both previous associations. Only local sessions can open or unbind here.",
    parameters: {
      action: { type: "string", required: true, enum: ["create", "delete", "configure", "bindings", "bind", "unbind", "attachment"] },
      title: { type: "string", description: "Folder name / title of a new task." },
      code: { type: "string", description: "Short uppercase task code (2-4 chars preferred, e.g. RE, SC, IM1; child like SC.1 or RE.KV). Prefer passing a meaningful uppercase code on create instead of falling back to T<n>. Required for bind, unbind, delete and attachment. Optional filter for bindings." },
      summary: { type: "string", description: "Optional one-line digest of a new task." },
      body: { type: "string", description: "Optional README.md. Capture the goal, confirmed decisions and rationale, evidence links and next steps. Keep proposals distinct." },
      parent: { type: "string", description: "Optional parent task code. Creates the new folder inside the parent task folder." },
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
        case "create": {
          value = await api.create({
            title: required(args.title, "title"),
            body: args.body,
            parent: args.parent,
            summary: args.summary,
            code: args.code
          });
          break;
        }
        case "delete": {
          const code = required(args.code, "code");
          const version = args.expectedVersion ?? (await api.read(code)).version;
          value = { deleted: await api.removeTask(code, version) };
          break;
        }
        case "configure": {
          const state = await api.configure({ homeDirectory: required(args.homeDirectory, "homeDirectory"), homeWorkspaceId: args.homeWorkspaceId ?? null, tasksDirectory: args.tasksDirectory ?? "tasks" });
          value = { settings: state.settings, taskCount: state.tasks.length, diagnostics: state.diagnostics };
          break;
        }
        case "bindings":
          value = await api.bindings(args.code);
          break;
        case "bind":
          await api.bind(required(args.code, "code"), required(args.sessionId, "sessionId"));
          value = { bound: true };
          break;
        case "unbind":
          await api.unbind(required(args.code, "code"), required(args.sessionId, "sessionId"));
          value = { unbound: true };
          break;
        case "attachment": {
          value = await api.attachment(required(args.code, "code"), required(args.href, "href"));
          break;
        }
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
var sessionResource = /* @__PURE__ */ __name((_code, sessionId) => sessionId, "sessionResource");
function archivedSessionIds(ctx) {
  const registry = ctx.get("workspaceRegistry");
  return registry?.archivedSessionIds ?? [];
}
__name(archivedSessionIds, "archivedSessionIds");
function observeInteractions(ctx) {
  const current = /* @__PURE__ */ new Map();
  const events = ctx;
  for (const event of ["approval/request", "user-questions/request"]) {
    events.on(event, async (req, next) => {
      const id = req.agent?.id;
      if (!id) return next();
      const question = req.questions?.[0];
      const entry = {
        kind: question?.intent?.kind ?? (question ? "question" : "approval"),
        summary: (question?.question ?? [req.toolName, req.reason].filter(Boolean).join(" ")).slice(0, 500)
      };
      const stack = current.get(id) ?? [];
      stack.push(entry);
      current.set(id, stack);
      try {
        return await next();
      } finally {
        stack.splice(stack.indexOf(entry), 1);
        if (!stack.length) current.delete(id);
      }
    }, { prepend: true });
  }
  return current;
}
__name(observeInteractions, "observeInteractions");
var _watch_dec, _unbind_dec, _bind_dec, _bindings_dec, _attachment_dec, _removeTask_dec, _update_dec, _create_dec, _read_dec, _configure_dec, _state_dec, _promptTemplate_dec, _a, _init, _b;
var _TaskmdHost = class _TaskmdHost extends (_b = TypertRemoteService) {
  constructor(ctx, config = {}) {
    super(ctx, "taskmd");
    __runInitializers(_init, 5, this);
    __publicField(this, "promptConfig");
    __publicField(this, "files");
    __publicField(this, "initialized");
    __publicField(this, "lifetime", new AbortController());
    __publicField(this, "pending", /* @__PURE__ */ new Set());
    this.promptConfig = config;
    const profile = ctx.get("profileContext");
    const localDirectory = join4(profile.dir, "data", "taskmd");
    this.files = new TaskFiles({
      localDirectory,
      runtime: "dsh",
      profile: basename2(profile.dir),
      bindingsDirectory: machineBindingsDirectory()
    });
    this.initialized = ctx.effect(async () => {
      try {
        await this.files.init();
      } catch (error) {
        this.files.close();
        throw error;
      }
      return async () => {
        this.lifetime.abort();
        await Promise.allSettled([...this.pending]);
        this.files.close();
      };
    }, "taskmd: files and change stream");
    registerTaskTools(ctx, this);
    if (process.platform !== "win32") ctx.inject(["sessionController"], (scope) => scope.effect(async () => {
      await this.initialized;
      const controller = scope.get("sessionController");
      const interactions = observeInteractions(scope);
      const handle = controlHandler(this.files, {
        profile: basename2(profile.dir),
        controller,
        interaction: /* @__PURE__ */ __name((id) => interactions.get(id)?.at(-1), "interaction"),
        async models() {
          const service = scope.get("modelController");
          if (!service) throw new TaskError("service_unavailable", "Model catalog unavailable.");
          return (await service.catalog()).groups.flatMap((group) => group.models.map((m) => ({
            provider: group.id,
            model: m.id,
            efforts: m.reasoning?.efforts.map((e) => e.id) ?? []
          })));
        },
        validateModel: /* @__PURE__ */ __name((model) => scope.get("llm").resolveCallConfig(model), "validateModel"),
        workspaces() {
          return controlWorkspaces(scope.get("workspaceRegistry"));
        },
        archivedSessionIds: /* @__PURE__ */ __name(() => archivedSessionIds(scope), "archivedSessionIds"),
        changes(id, seq) {
          const changes = scope.get("workspaceChanges");
          return changes?.summary(id, seq)?.files;
        }
      });
      try {
        return await startControlServer(localDirectory, handle);
      } catch (error) {
        console.warn("taskmd: dshctl unavailable", error);
        return () => {
        };
      }
    }, "taskmd: local session control"));
  }
  async [(_a = Service.init, _promptTemplate_dec = [Remote({ name: "promptTemplate", resources: { session: sessionResource } })], _state_dec = [Remote("state")], _configure_dec = [Remote("configure")], _read_dec = [Remote("read")], _create_dec = [Remote("create")], _update_dec = [Remote("update")], _removeTask_dec = [Remote("removeTask")], _attachment_dec = [Remote("attachment")], _bindings_dec = [Remote("bindings")], _bind_dec = [Remote({ name: "bind", resources: { session: sessionResource } })], _unbind_dec = [Remote({ name: "unbind", resources: { session: sessionResource } })], _watch_dec = [Remote({ mode: "stream" })], _a)]() {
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
  promptTemplate(code, sessionId) {
    return this.run(async () => {
      const template = await this.files.promptTemplate(this.promptConfig);
      if (await this.files.mainTaskCode(sessionId) !== code) throw new TaskError("binding_changed", "\u4E3B\u4F1A\u8BDD\u5173\u8054\u5DF2\u53D8\u5316\u3002");
      return template;
    });
  }
  state() {
    return this.run(() => this.files.state());
  }
  configure(settings) {
    return this.run(() => this.files.configure(settings));
  }
  read(code) {
    return this.run(() => this.files.read(code));
  }
  create(input) {
    return this.run(() => this.files.create(input));
  }
  update(code, changes, expectedVersion) {
    return this.run(() => this.files.update(code, changes, expectedVersion));
  }
  removeTask(code, expectedVersion) {
    return this.run(() => this.files.remove(code, expectedVersion));
  }
  attachment(code, href) {
    return this.run(() => this.files.attachment(code, href));
  }
  /** A grant for a local Session ID does not confer access to a foreign host. */
  canAccess(binding) {
    return this.ctx.remoteAccess.allows(binding.local ? { kind: "session", id: binding.sessionId } : { kind: "global" });
  }
  bindings(code) {
    return this.run(async () => (await this.files.mainSessions(code)).filter((binding) => this.canAccess(binding)));
  }
  bind(code, sessionId) {
    return this.run(async () => {
      const controller = this.ctx.get("sessionController");
      await checkBindingTarget(controller, sessionId, this.lifetime.signal, () => archivedSessionIds(this.ctx));
      await this.files.bindMain(code, sessionId, (previous) => this.canAccess(previous));
    });
  }
  unbind(code, sessionId) {
    return this.run(() => this.files.unbindMain(code, sessionId));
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
__decorateElement(_init, 1, "promptTemplate", _promptTemplate_dec, _TaskmdHost);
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
__decorateElement(_init, 1, "watch", _watch_dec, _TaskmdHost);
__decoratorMetadata(_init, _TaskmdHost);
__name(_TaskmdHost, "TaskmdHost");
__publicField(_TaskmdHost, "inject", ["typertGateway", "remoteAccess", "profileContext"]);
__publicField(_TaskmdHost, "Config", z.object({
  mainSessionPromptFile: z.string().default("").description("\u4E3B\u4F1A\u8BDD Prompt \u6587\u4EF6\uFF08\u7EDD\u5BF9\u8DEF\u5F84\u6216 ~/\uFF09\u3002\u6BCF\u6B21\u586B\u5165\u65F6\u8BFB\u53D6\uFF0C\u4F18\u5148\u4E8E\u4E0B\u65B9\u6587\u672C\u3002\u652F\u6301 {{code}}\u3001{{title}}\u3001{{path}}\u3002"),
  mainSessionPrompt: z.string().role("textarea").default("").description("\u672C Profile \u7684\u4E3B\u4F1A\u8BDD\u6A21\u677F\u3002{{code}}\u3001{{title}}\u3001{{path}} \u5206\u522B\u4EE3\u8868\u4EE3\u53F7\u3001\u6807\u9898\u548C\u4EFB\u52A1\u76EE\u5F55\u3002\u4E24\u9879\u7559\u7A7A\u65F6\u4F7F\u7528 ~/.taskmd/config.json \u7684 mainSessionPromptFile \u6216\u5185\u7F6E\u6A21\u677F\u3002")
}));
var TaskmdHost = _TaskmdHost;
export {
  TaskmdHost as default
};
//# sourceMappingURL=index.js.map
