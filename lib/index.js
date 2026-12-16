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
import { basename as basename2, join as join3 } from "node:path";
import { Service } from "@deepseek-ai/cordis";
import z from "@deepseek-ai/schemastery";
import { isRemoteJsonValue, Remote, RemoteError, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";

// src/core/files.ts
import { constants } from "node:fs";
import { lstat, mkdir, open, readdir, realpath, rename, stat, unlink } from "node:fs/promises";
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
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
var utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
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
  return suffix === "" || !isAbsolute(suffix) && suffix !== ".." && !suffix.startsWith(`..${sep}`);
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
function object(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
__name(object, "object");
function settingsOf(value) {
  if (!object(value) || typeof value.homeDirectory !== "string" || value.homeDirectory !== "" && (!isAbsolute(value.homeDirectory) || value.homeDirectory.includes("\0")) || !(value.homeWorkspaceId === null || typeof value.homeWorkspaceId === "string")) {
    throw new TaskError("invalid_settings", "Home must be an absolute workspace directory.");
  }
  const tasksDirectory = value.tasksDirectory ?? "tasks";
  if (typeof tasksDirectory !== "string" || !tasksDirectory.trim() || isAbsolute(tasksDirectory) || /[\\\0:]/.test(tasksDirectory) || tasksDirectory.split("/").some((part) => part === ".." || part === ".")) {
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
    if (code(error) === "ENOENT") return void 0;
    if (error instanceof SyntaxError) throw new TaskError("invalid_local_data", `Invalid JSON: ${path}`);
    throw error;
  }
}
__name(json, "json");
async function atomicWrite(path, content, beforeCommit) {
  const temp = join(dirname(path), `.taskmd-${randomUUID()}.tmp`);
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
  if (!object(data)) throw new TaskError("invalid_document", ".task.json must be a JSON object.");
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
  listeners = /* @__PURE__ */ new Set();
  timer;
  fingerprint;
  polling = false;
  closed = false;
  constructor(options2) {
    if (!options2.localDirectory || !isAbsolute(options2.localDirectory)) throw new TaskError("invalid_settings", "Local directory must be absolute.");
    this.localDirectory = resolve(options2.localDirectory);
    this.pollIntervalMs = Math.max(250, Math.round(options2.pollIntervalMs ?? 2e3));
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
    this.settings = settingsOf(await json(join(this.localDirectory, "settings.json")) ?? defaults);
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
      const candidate = join(directory, part);
      try {
        await mkdir(candidate);
      } catch (error) {
        if (code(error) !== "EEXIST") throw error;
      }
      directory = await realpath(candidate);
      if (!within(home, directory) || directory === home || !(await stat(directory)).isDirectory()) {
        throw new TaskError("path_outside_home", "Tasks directory must resolve within Home.");
      }
    }
    if (directory === home) throw new TaskError("invalid_settings", "Tasks directory must be below Home.");
    const local = await realpath(this.localDirectory);
    if (within(directory, local) || within(local, directory)) throw new TaskError("invalid_settings", "Tasks and local settings directories must be separate.");
    return { home, directory };
  }
  configured() {
    if (!this.directory) throw new TaskError("not_configured", "Choose a Home workspace first.");
  }
  async assertDirectory() {
    const paths = await this.paths(this.settings);
    if (paths.home !== this.home || paths.directory !== this.directory) throw new TaskError("path_changed", "Home or tasks directory changed during the operation.");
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
      entries = await readdir(dirPath, { withFileTypes: true });
    } catch (error) {
      if (code(error) === "ENOENT") return;
      throw error;
    }
    entries.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    for (const entry of entries) {
      if (!entry.isDirectory() || !isTaskDirectoryName(entry.name)) continue;
      if (topLevel && (entry.name === INBOX_DIRECTORY || entry.name === DELETED_DIRECTORY)) continue;
      const childPath = join(dirPath, entry.name);
      if (await visit(childPath, entry.name, topLevel)) await this.walkSubdirs(childPath, false, visit);
    }
  }
  async walkTaskDirs(visit) {
    await this.walkSubdirs(this.directory, true, visit);
  }
  /** Detect cloud-sync conflict copies of `.task.json` (e.g. `.task (1).json`). */
  async findMetaConflict(dirPath) {
    try {
      const names = await readdir(dirPath);
      names.sort((a, b) => a.localeCompare(b));
      return names.find((name) => TASK_META_CONFLICT.test(name));
    } catch {
      return void 0;
    }
  }
  async readOptionalReadme(dirPath) {
    try {
      return await text(join(dirPath, TASK_README_FILE), MAX_DOCUMENT);
    } catch (error) {
      if (code(error) === "ENOENT") return "";
      throw error;
    }
  }
  async readFolderRecord(dirPath) {
    const title = basename(dirPath);
    const rawMeta = await text(join(dirPath, TASK_META_FILE), MAX_LOCAL);
    const meta = parseMeta(rawMeta, title);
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
    const state = { settings: { ...this.settings }, tasks: [], diagnostics: [] };
    if (!this.directory) return state;
    await this.assertDirectory();
    const seen = /* @__PURE__ */ new Map();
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
    const visitExisting = /* @__PURE__ */ __name(async (dirPath, name) => {
      const conflict = await this.findMetaConflict(dirPath);
      if (conflict) {
        state.diagnostics.push({
          path: dirPath,
          message: `Cloud sync conflict copy ${conflict} exists; resolve the conflict copy before editing ${TASK_META_FILE}.`
        });
      }
      if (!await exists(join(dirPath, TASK_META_FILE))) {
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
  async snapshotFingerprint() {
    return hash(JSON.stringify([await this.scan(), await this.bindingData()]));
  }
  state() {
    return serialized(async () => {
      await this.prepare();
      return this.scan();
    });
  }
  configure(settings) {
    return serialized(async () => {
      await this.prepareLocal();
      const next = settingsOf(settings);
      const paths = await this.paths(next);
      await writeJson(join(this.localDirectory, "settings.json"), next);
      this.settings = next;
      this.home = paths.home;
      this.directory = paths.directory;
      const state = await this.scan();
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
      if (!topLevel && !await exists(join(dirPath, TASK_META_FILE))) return false;
      try {
        if (parseMeta(await text(join(dirPath, TASK_META_FILE), MAX_LOCAL), name).id === id) matches.push({ path: dirPath, name });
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
      if (!object(input) || Object.keys(input).some((key) => !["title", "parent", "body", "summary", "code"].includes(key))) throw new TaskError("invalid_document", "Invalid create input.");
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
      await atomicWrite(join(dirPath, TASK_META_FILE), rawMeta);
      if (body.length > 0) {
        await atomicWrite(join(dirPath, TASK_README_FILE), body);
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
      const dirPath = join(baseDir, folder);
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
      const target = join(baseDir, folder);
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
      await atomicWrite(join(dirPath, TASK_META_FILE), rawMeta);
      const body = nextTask.body;
      if (changes.body !== void 0) {
        const readmePath = join(dirPath, TASK_README_FILE);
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
        await writeJson(join(this.localDirectory, "bindings.json"), data2);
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
      await writeJson(join(this.localDirectory, "bindings.json"), data);
      this.notify();
      return [...doomed];
    });
  }
  /** The trash lives next to the task folders so a move stays on the same filesystem. */
  async trashRoot() {
    const root = join(this.directory, DELETED_DIRECTORY);
    await mkdir(root, { recursive: true, mode: 448 });
    return root;
  }
  /** Keep the task folder name; a previously deleted task with the same name gets its short ID appended. */
  async moveToTrash(record, trash) {
    const name = basename(record.path);
    const candidates = [name, `${name}--${record.task.id.slice(0, 8)}`, `${name}--${record.task.id.slice(0, 8)}-${randomUUID().slice(0, 4)}`];
    for (const candidate of candidates) {
      const target = join(trash, candidate);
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
    const data = await json(join(this.localDirectory, "bindings.json")) ?? {};
    if (!object(data)) throw new TaskError("invalid_local_data", "Bindings must be a JSON object.");
    for (const [key, items] of Object.entries(data)) {
      if (!/^[a-f0-9]{64}$/.test(key) || !Array.isArray(items) || items.some((item) => !object(item) || typeof item.taskId !== "string" || !UUID.test(item.taskId) || typeof item.sessionId !== "string" || !item.sessionId.trim() || typeof item.createdAt !== "string" || item.lastOpenedAt !== void 0 && typeof item.lastOpenedAt !== "string")) {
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
      await writeJson(join(this.localDirectory, "bindings.json"), data);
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
      await writeJson(join(this.localDirectory, "bindings.json"), data);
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
      await writeJson(join(this.localDirectory, "bindings.json"), data);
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
      if (!pathname || isAbsolute(pathname) || /^[a-z][a-z0-9+.-]*:/i.test(pathname) || /[\\\0]/.test(pathname)) {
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
import { createHash as createHash2, randomUUID as randomUUID2 } from "node:crypto";
import { realpath as realpath2, stat as stat2 } from "node:fs/promises";
import { isAbsolute as isAbsolute2 } from "node:path";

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
async function resolveTask(files, ref) {
  const { tasks } = await files.state();
  const codes = resolveTaskCodes(tasks.map((r) => r.task));
  const path = isAbsolute2(ref) ? await realpath2(ref) : void 0;
  const matches = tasks.filter((r) => path ? r.path === path : r.task.id === ref.toLowerCase() || taskCodeKey(codes.get(r.task.id)) === taskCodeKey(ref));
  if (matches.length > 1) throw new TaskError("ambiguous_task", `Multiple tasks match ${ref}. Use a UUID or path.`);
  if (!matches.length) throw new TaskError("task_not_found", `Unknown task: ${ref}`);
  const { task: { id, title } } = matches[0];
  return { id, title, code: codes.get(id), path: matches[0].path };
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
    if (cwd && (!isAbsolute2(cwd) || !(await stat2(cwd)).isDirectory())) invalid3("Expected an absolute directory.");
    const taskId = task && (await resolveTask(files, task)).id;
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
      if (taskId) {
        await files.bind(taskId, sessionId);
        bound = true;
      }
      return { ...await submit(sessionId, prompt, input.idempotencyKey ?? randomUUID2(), signal), taskId, bound };
    } catch (error) {
      sessionId ??= error.details?.sessionId;
      if (!sessionId) throw error;
      throw new TaskError("partially_applied", `Session ${sessionId} created. Inspect it before retrying. ${String(error)}`, { sessionId, taskId, bound });
    }
  }
  __name(launch, "launch");
  async function sessions(ref, signal) {
    const task = ref === null ? void 0 : await resolveTask(files, ref);
    const bindings = new Map((await files.bindings(task?.id)).map((b) => [b.sessionId, b.taskId]));
    const archived = new Set(services.archivedSessionIds?.() ?? []);
    const { items } = await controller.list({}, signal);
    const result = [];
    for (const row of items) {
      const { sessionId, updatedAt } = row;
      if (row.origin === "subagent" || row.origin === "side" || archived.has(sessionId)) continue;
      if ((task || row.blank) && !bindings.has(sessionId)) continue;
      const current = task || row.agentAvailable || row.running ? status(sessionId, await controller.state({ sessionId }, signal)) : { live: false, state: "idle", lastSeq: row.projections?.asOfSeq ?? null, cached: true };
      result.push({ sessionId, taskId: bindings.get(sessionId), updatedAt, ...row.blank ? { blank: true } : {}, ...header(row), ...current });
      bindings.delete(sessionId);
    }
    if (task) {
      for (const [sessionId, taskId] of bindings) {
        if (archived.has(sessionId)) continue;
        result.push({ sessionId, taskId, state: "unavailable", live: false });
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
      const { homeDirectory, tasksDirectory } = (await files.state()).settings;
      return { profile: services.profile, pid: process.pid, homeDirectory, tasksDirectory, workspaces: services.workspaces(), models: await services.models() };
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
      const taskId = (await resolveTask(files, text3(input.task, "task"))).id;
      if (method === "POST") {
        await controller.state({ sessionId: sessionId2 }, signal);
        await files.bind(taskId, sessionId2);
        return { sessionId: sessionId2, taskId, bound: true };
      }
      await files.unbind(taskId, sessionId2);
      return { sessionId: sessionId2, taskId, unbound: true };
    }
    const match = /^\/v1\/sessions\/([^/]+)\/(messages|wait|fork|cancel)$/.exec(pathname);
    if (!match) invalid3("Unknown endpoint.");
    const sessionId = session(match[1]);
    switch (`${method} ${match[2]}`) {
      case "GET messages": {
        const history = await readHistory(controller, sessionId, params, signal, (seq) => services.changes(sessionId, seq));
        const row = history.view === "compact" ? (await controller.list({}, signal)).items.find((s) => s.sessionId === sessionId) : void 0;
        return { profile: services.profile, sessionId, taskId: await files.taskForSession(sessionId), ...header(row), ...history };
      }
      case "POST messages": {
        const message = fields2(body, "prompt", "mode", "idempotencyKey");
        if (message.mode !== void 0 && message.mode !== "queue") invalid3("Expected mode queue.");
        const input = { prompt: text3(message.prompt, "prompt"), idempotencyKey: requestKey(message.idempotencyKey) };
        return once(`send:${sessionId}`, input, () => submit(sessionId, input.prompt, input.idempotencyKey ?? randomUUID2(), signal));
      }
      case "GET wait":
        return wait(sessionId, params, signal);
      case "POST cancel": {
        fields2(body);
        return { sessionId, cancelled: controller.cancel({ sessionId }).accepted };
      }
      case "POST fork": {
        fields2(body);
        const taskId = await files.taskForSession(sessionId);
        const child = await controller.fork({ sessionId });
        if (taskId && !await files.taskForSession(child.sessionId)) await files.bind(taskId, child.sessionId);
        return { parentSessionId: sessionId, sessionId: child.sessionId, taskId };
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
import { join as join2 } from "node:path";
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
  const path = join2(directory, "control.sock");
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
        const code2 = e?.code ?? "control_error";
        res.statusCode = code2 === "too_large" ? 413 : /not[_-]found/.test(code2) ? 404 : cause instanceof TaskError ? 400 : 500;
        res.end(JSON.stringify({ error: { code: code2, message: e?.message ?? String(cause), details: e?.details } }));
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
var _watch_dec, _touch_dec, _unbind_dec, _bind_dec, _bindings_dec, _attachment_dec, _removeTask_dec, _update_dec, _create_dec, _read_dec, _configure_dec, _state_dec, _a, _init, _b;
var _TaskmdHost = class _TaskmdHost extends (_b = TypertRemoteService) {
  constructor(ctx) {
    super(ctx, "taskmd");
    __runInitializers(_init, 5, this);
    __publicField(this, "files");
    __publicField(this, "initialized");
    __publicField(this, "lifetime", new AbortController());
    __publicField(this, "pending", /* @__PURE__ */ new Set());
    const profile = ctx.get("profileContext");
    const localDirectory = join3(profile.dir, "data", "taskmd");
    this.files = new TaskFiles({ localDirectory });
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
    this.watchForks(ctx);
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
          const registry = scope.get("workspaceRegistry");
          return registry?.list().map(({ id, path, title }) => ({ id, cwd: path, title })) ?? [];
        },
        archivedSessionIds() {
          const registry = scope.get("workspaceRegistry");
          try {
            return [...registry?.archivedSessionIds ?? []];
          } catch {
            return [];
          }
        },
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
    return this.run(() => this.files.configure(settings));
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
