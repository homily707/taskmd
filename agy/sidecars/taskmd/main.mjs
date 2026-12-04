import { createRequire as __taskmdCreateRequire } from 'node:module'; const require = __taskmdCreateRequire(import.meta.url);
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/agy/sidecar.ts
import { existsSync as existsSync2, readFileSync as readFileSync2, realpathSync } from "node:fs";
import { homedir as homedir2 } from "node:os";
import { dirname as dirname2, join as join4 } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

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

// src/core/document.ts
import { createHash } from "node:crypto";
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var changesFields = /* @__PURE__ */ new Set(["title", "summary", "parent", "order", "archived", "body"]);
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
  const meta = {
    taskmd: 1,
    id: data.id,
    parent: data.parent ?? null,
    order: data.order ?? 0,
    archived: data.archived ?? false,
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
    }, 500);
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
  /** List direct non-hidden subdirectories under tasksDirectory (excluding inbox). */
  async listTaskFolders() {
    const entries = (await readdir2(this.directory)).sort();
    const folders = [];
    for (const name of entries) {
      if (!isTaskDirectoryName(name)) continue;
      const full = join2(this.directory, name);
      try {
        const info = await lstat(full);
        if (info.isDirectory() && !info.isSymbolicLink()) folders.push(name);
      } catch {
      }
    }
    return folders;
  }
  /** Ensure a task folder has a minimal `.task.json` so manually created folders work out of the box. */
  async ensureMeta(dirPath, title) {
    const metaPath = join2(dirPath, TASK_META_FILE);
    try {
      const raw2 = await text(metaPath, MAX_LOCAL);
      return { meta: parseMeta(raw2, title), raw: raw2 };
    } catch (error) {
      if (code(error) !== "ENOENT") throw error;
    }
    const initial = { taskmd: 1, id: randomUUID(), parent: null, order: 0, archived: false };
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
  async readFolderRecord(dirPath, autoInitMeta) {
    const title = basename(dirPath);
    let meta;
    let rawMeta;
    if (autoInitMeta) {
      const ensured = await this.ensureMeta(dirPath, title);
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
    for (const name of await this.listTaskFolders()) {
      const dirPath = join2(this.directory, name);
      try {
        const record = await this.readFolderRecord(dirPath, true);
        const previous = seen.get(record.task.id);
        if (previous) throw new TaskError("duplicate_id", `Task ID ${record.task.id} is also used by ${previous}.`);
        seen.set(record.task.id, name);
        state.tasks.push(record);
      } catch (error) {
        state.diagnostics.push({ path: dirPath, message: error.message });
      }
    }
    state.tasks.sort((a, b) => a.task.order - b.task.order || a.task.title.localeCompare(b.task.title) || a.task.id.localeCompare(b.task.id));
    const tasks = state.tasks.map((record) => record.task);
    for (const record of state.tasks) {
      const message = parentError(record.task, tasks);
      if (message) state.diagnostics.push({ path: record.path, message });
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
    const names = await this.listTaskFolders();
    const short = id.slice(0, 8);
    const prioritized = [
      ...names.filter((name) => name.includes(short)),
      ...names.filter((name) => !name.includes(short))
    ];
    for (const name of prioritized) {
      const dirPath = join2(this.directory, name);
      try {
        const raw = await text(join2(dirPath, TASK_META_FILE), MAX_LOCAL);
        if (parseMeta(raw, name).id === id) return dirPath;
      } catch {
      }
    }
    throw new TaskError("not_found", "Task does not exist.");
  }
  async readCurrent(id, expected) {
    this.configured();
    validateId(id);
    await this.assertDirectory();
    const dirPath = await this.findPath(id);
    let record;
    try {
      record = await this.readFolderRecord(dirPath, false);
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
      if (!object2(input) || Object.keys(input).some((key) => !["title", "parent", "body", "summary"].includes(key))) throw new TaskError("invalid_document", "Invalid create input.");
      const state = await this.scan();
      const parent = input.parent ?? null;
      const siblings = state.tasks.filter((record) => record.task.parent === parent);
      const order = Math.max(-1, ...siblings.map((record) => record.task.order)) + 1;
      const id = randomUUID();
      const body = input.body ?? "";
      const task = {
        id,
        title: input.title,
        ...input.summary !== void 0 ? { summary: input.summary } : {},
        parent,
        order,
        archived: false,
        body
      };
      validateTask(task);
      this.validateParent(task, state);
      await this.assertDirectory();
      const dirPath = await this.createFolder(task.title, task.id);
      const meta = {
        taskmd: 1,
        id: task.id,
        parent: task.parent,
        order: task.order,
        archived: task.archived,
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
  async createFolder(title, id) {
    const candidates = [taskFolderName(title), ...ID_LENGTHS.map((length) => taskFolderName(title, id, length))];
    for (const folder of candidates) {
      const dirPath = join2(this.directory, folder);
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
  async renameFolder(currentPath, title, id) {
    const candidates = [taskFolderName(title), ...ID_LENGTHS.map((length) => taskFolderName(title, id, length))];
    for (const folder of candidates) {
      const target = join2(this.directory, folder);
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
      const nextTask = { ...current.task, ...changes };
      validateTask(nextTask);
      this.validateParent(nextTask, await this.scan());
      let dirPath = current.path;
      if (changes.title !== void 0 && changes.title !== current.task.title) {
        dirPath = await this.renameFolder(current.path, nextTask.title, nextTask.id);
      }
      const meta = {
        taskmd: 1,
        id: nextTask.id,
        parent: nextTask.parent,
        order: nextTask.order,
        archived: nextTask.archived,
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
      const byId = new Map(state.tasks.map((record) => [record.task.id, record]));
      const depthOf = /* @__PURE__ */ __name((record) => {
        let depth = 0;
        let parent = record.task.parent;
        while (parent !== null) {
          const ancestor = byId.get(parent);
          if (!ancestor) break;
          depth += 1;
          parent = ancestor.task.parent;
        }
        return depth;
      }, "depthOf");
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
      const ordered = state.tasks.filter((record) => doomed.has(record.task.id) && record.task.id !== id).sort((a, b) => depthOf(b) - depthOf(a));
      const data = await this.bindingData();
      const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter((binding) => !doomed.has(binding.taskId));
      await this.checkVersion(id, expectedVersion);
      const trash = await this.trashRoot();
      for (const record of ordered) await this.moveToTrash(record, trash);
      await this.moveToTrash(current, trash);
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

// src/agy/cdp-composer.ts
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join as join3 } from "node:path";

// src/agy/composer-script.ts
function buildComposerInjectionScript() {
  return `(function () {
  if (window.__taskmdComposerMounted) {
    if (typeof window.__taskmdRefresh === 'function') window.__taskmdRefresh();
    return;
  }
  window.__taskmdComposerMounted = true;

  var PENDING_KEY = 'taskmd:pendingTaskId';
  var seq = 0;
  var pendingCalls = new Map();
  var cachedState = { tasks: [], bindings: [] };
  var openMenu = null;
  var bindingInFlight = false;

  function currentConversationId() {
    var m = location.pathname.match(/^\\/c\\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : '';
  }

  function callBridge(action, payload) {
    return new Promise(function (resolve, reject) {
      if (typeof window.__taskmdBridge !== 'function') {
        reject(new Error('Taskmd bridge unavailable'));
        return;
      }
      var id = ++seq;
      var timer = setTimeout(function () {
        pendingCalls.delete(id);
        reject(new Error('Taskmd bridge timeout'));
      }, 6000);
      pendingCalls.set(id, { resolve: resolve, reject: reject, timer: timer });
      try {
        window.__taskmdBridge(JSON.stringify({ id: id, action: action, payload: payload || {} }));
      } catch (err) {
        clearTimeout(timer);
        pendingCalls.delete(id);
        reject(err);
      }
    });
  }

  window.__taskmdResolve = function (id, ok, result) {
    var entry = pendingCalls.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    pendingCalls.delete(id);
    if (ok) entry.resolve(result);
    else entry.reject(new Error((result && result.error) || 'Taskmd bridge error'));
  };

  function getPendingTaskId() {
    try { return sessionStorage.getItem(PENDING_KEY) || ''; } catch (_) { return ''; }
  }
  function setPendingTaskId(taskId) {
    try {
      if (taskId) sessionStorage.setItem(PENDING_KEY, taskId);
      else sessionStorage.removeItem(PENDING_KEY);
    } catch (_) {}
  }

  function activeTaskForCurrentView(cid) {
    if (cid) {
      var binding = (cachedState.bindings || []).find(function (b) { return b.sessionId === cid; });
      if (!binding) return null;
      return (cachedState.tasks || []).find(function (t) { return t.id === binding.taskId; }) || { id: binding.taskId, title: binding.taskId.slice(0, 8) };
    }
    var pendingId = getPendingTaskId();
    if (!pendingId) return null;
    return (cachedState.tasks || []).find(function (t) { return t.id === pendingId; }) || null;
  }

  async function maybeAutoBindDraft() {
    var cid = currentConversationId();
    var pendingId = getPendingTaskId();
    if (!cid || !pendingId || bindingInFlight) return;
    bindingInFlight = true;
    try {
      await callBridge('bind', { taskId: pendingId, sessionId: cid });
      setPendingTaskId('');
      await refreshState();
    } catch (_) {
    } finally {
      bindingInFlight = false;
    }
  }

  async function refreshState() {
    try {
      var next = await callBridge('getState', {});
      if (next && Array.isArray(next.tasks)) {
        cachedState = next;
        updateAllPills();
      }
    } catch (_) {}
  }

  window.__taskmdNotify = function () {
    void refreshState();
  };

  function ensureStyles() {
    if (document.getElementById('taskmd-composer-style')) return;
    var style = document.createElement('style');
    style.id = 'taskmd-composer-style';
    style.textContent = [
      '.taskmd-cp-wrap{position:relative;display:inline-flex;align-items:center;margin-inline-start:4px;font-family:inherit}',
      '.taskmd-cp-btn{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:999px;border:1px solid var(--border,rgba(128,128,128,.28));background:transparent;color:var(--muted-foreground,inherit);font-size:12px;line-height:1;cursor:pointer;max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.taskmd-cp-btn:hover{background:var(--accent,rgba(128,128,128,.12));color:var(--foreground,inherit)}',
      '.taskmd-cp-btn.is-active{border-color:var(--primary,#557ee8);color:var(--foreground,inherit);background:color-mix(in srgb,var(--primary,#557ee8) 12%,transparent)}',
      '.taskmd-cp-label{overflow:hidden;text-overflow:ellipsis}',
      '.taskmd-cp-menu{position:fixed;z-index:99999;min-width:240px;max-width:300px;max-height:300px;display:flex;flex-direction:column;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,.3));background:var(--popover,var(--background,#1e1e1e));color:var(--popover-foreground,var(--foreground,#eee));box-shadow:0 10px 28px rgba(0,0,0,.28);padding:6px;gap:4px}',
      '.taskmd-cp-search{width:100%;box-sizing:border-box;padding:5px 8px;border-radius:6px;border:1px solid var(--border,rgba(128,128,128,.28));background:transparent;color:inherit;font-size:12px;outline:none}',
      '.taskmd-cp-list{overflow:auto;max-height:210px;display:flex;flex-direction:column;gap:2px}',
      '.taskmd-cp-item{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;text-align:left;padding:5px 8px;border:0;border-radius:6px;background:transparent;color:inherit;font-size:12px;cursor:pointer}',
      '.taskmd-cp-item:hover{background:var(--accent,rgba(128,128,128,.15))}',
      '.taskmd-cp-item.is-selected{background:color-mix(in srgb,var(--primary,#557ee8) 18%,transparent);font-weight:600}',
      '.taskmd-cp-item-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.taskmd-cp-empty{padding:8px;font-size:12px;opacity:.65;text-align:center}',
      '.taskmd-cp-clear{border-top:1px solid var(--border,rgba(128,128,128,.2));margin-top:2px;padding-top:4px}'
    ].join('');
    document.head.appendChild(style);
  }

  function closeMenu() {
    if (openMenu && openMenu.parentNode) openMenu.parentNode.removeChild(openMenu);
    openMenu = null;
  }

  function renderMenu(anchor) {
    closeMenu();
    var cid = currentConversationId();
    var active = activeTaskForCurrentView(cid);
    var rect = anchor.getBoundingClientRect();
    var menu = document.createElement('div');
    menu.className = 'taskmd-cp-menu';
    menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - 260)) + 'px';
    menu.style.bottom = Math.max(12, window.innerHeight - rect.top + 6) + 'px';

    var search = document.createElement('input');
    search.className = 'taskmd-cp-search';
    search.type = 'search';
    search.placeholder = cid ? '\u5173\u8054\u5F53\u524D\u4F1A\u8BDD\u5230\u4EFB\u52A1\u2026' : '\u9009\u62E9\u53D1\u9001\u540E\u81EA\u52A8\u7ED1\u5B9A\u7684\u4EFB\u52A1\u2026';
    menu.appendChild(search);

    var list = document.createElement('div');
    list.className = 'taskmd-cp-list';
    menu.appendChild(list);

    function drawList(filter) {
      list.innerHTML = '';
      var raw = (filter || '').trim();
      var q = raw.toLowerCase();
      var allTasks = cachedState.tasks || [];
      var tasks = allTasks.filter(function (t) {
        return !q || t.title.toLowerCase().indexOf(q) !== -1;
      });
      var hasExact = raw && allTasks.some(function (t) { return t.title.toLowerCase() === q; });
      if (raw && !hasExact) {
        var createBtn = document.createElement('button');
        createBtn.type = 'button';
        createBtn.className = 'taskmd-cp-item';
        var createSpan = document.createElement('span');
        createSpan.className = 'taskmd-cp-item-title';
        createSpan.textContent = '+ \u65B0\u5EFA\u4EFB\u52A1\u6587\u4EF6\u5939\u300C' + raw + '\u300D\u5E76\u5173\u8054';
        createBtn.appendChild(createSpan);
        createBtn.addEventListener('click', async function (e) {
          e.stopPropagation();
          closeMenu();
          try {
            var res = await callBridge('create', cid ? { title: raw, sessionId: cid } : { title: raw });
            if (!cid && res && res.task && res.task.id) {
              setPendingTaskId(res.task.id);
            }
            await refreshState();
          } catch (_) {}
        });
        list.appendChild(createBtn);
      }
      if (!tasks.length && !raw) {
        var empty = document.createElement('div');
        empty.className = 'taskmd-cp-empty';
        empty.textContent = allTasks.length ? '\u65E0\u5339\u914D\u4EFB\u52A1' : '\u5C1A\u672A\u914D\u7F6E Home \u6216\u6682\u65E0\u4EFB\u52A1';
        list.appendChild(empty);
        return;
      }
      tasks.forEach(function (task) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'taskmd-cp-item' + (active && active.id === task.id ? ' is-selected' : '');
        if (task.path) btn.title = task.path;
        var span = document.createElement('span');
        span.className = 'taskmd-cp-item-title';
        span.textContent = task.title;
        btn.appendChild(span);
        btn.addEventListener('click', async function (e) {
          e.stopPropagation();
          closeMenu();
          if (cid) {
            await callBridge('bind', { taskId: task.id, sessionId: cid }).catch(function () {});
            await refreshState();
          } else {
            setPendingTaskId(task.id);
            updateAllPills();
          }
        });
        list.appendChild(btn);
      });
    }

    search.addEventListener('input', function () { drawList(search.value); });
    drawList('');

    if (active) {
      var clearWrap = document.createElement('div');
      clearWrap.className = 'taskmd-cp-clear';
      var clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'taskmd-cp-item';
      clearBtn.textContent = cid ? '\u89E3\u9664\u5F53\u524D\u4EFB\u52A1\u5173\u8054' : '\u53D6\u6D88\u5F85\u7ED1\u5B9A\u4EFB\u52A1';
      clearBtn.addEventListener('click', async function (e) {
        e.stopPropagation();
        closeMenu();
        if (cid) {
          await callBridge('unbind', { taskId: active.id, sessionId: cid }).catch(function () {});
          await refreshState();
        } else {
          setPendingTaskId('');
          updateAllPills();
        }
      });
      clearWrap.appendChild(clearBtn);
      menu.appendChild(clearWrap);
    }

    menu.addEventListener('click', function (e) { e.stopPropagation(); });
    document.body.appendChild(menu);
    openMenu = menu;
    setTimeout(function () { search.focus(); }, 0);
  }

  function updatePillElement(wrap) {
    var btn = wrap.querySelector('.taskmd-cp-btn');
    var label = wrap.querySelector('.taskmd-cp-label');
    if (!btn || !label) return;
    var cid = currentConversationId();
    var active = activeTaskForCurrentView(cid);
    if (active) {
      btn.classList.add('is-active');
      label.textContent = cid ? active.title : (active.title + ' (\u5F85\u7ED1\u5B9A)');
      var pathSuffix = active.path ? ('\\n\u76EE\u5F55\uFF1A' + active.path) : '';
      btn.title = (cid ? ('\u5F53\u524D\u5DF2\u5173\u8054\u4EFB\u52A1\uFF1A' + active.title) : ('\u53D1\u9001\u6D88\u606F\u540E\u81EA\u52A8\u7ED1\u5B9A\u5230\uFF1A' + active.title)) + pathSuffix;
    } else {
      btn.classList.remove('is-active');
      label.textContent = '\u5173\u8054\u4EFB\u52A1';
      btn.title = cid ? '\u5C06\u5F53\u524D\u4F1A\u8BDD\u5173\u8054\u5230 Taskmd \u4EFB\u52A1' : '\u9009\u62E9\u4EFB\u52A1\uFF08\u53D1\u9001\u6D88\u606F\u540E\u81EA\u52A8\u7ED1\u5B9A\uFF09';
    }
  }

  function updateAllPills() {
    document.querySelectorAll('[data-taskmd-composer-mount="1"]').forEach(updatePillElement);
  }

  function mountPills() {
    ensureStyles();
    var triggers = document.querySelectorAll('[data-testid="model-selector-trigger"]');
    triggers.forEach(function (model) {
      var card = model.closest('.surface-composer-card');
      if (!card) return;
      var anchor = model;
      while (anchor.parentElement && getComputedStyle(anchor.parentElement).display !== 'flex') {
        anchor = anchor.parentElement;
      }
      var parent = anchor.parentElement;
      if (!parent) return;
      if (parent.querySelector('[data-taskmd-composer-mount="1"]')) return;

      var wrap = document.createElement('span');
      wrap.setAttribute('data-taskmd-composer-mount', '1');
      wrap.className = 'taskmd-cp-wrap';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'taskmd-cp-btn';
      var icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '\u{1F4CC}';
      var label = document.createElement('span');
      label.className = 'taskmd-cp-label';
      btn.appendChild(icon);
      btn.appendChild(label);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (openMenu) closeMenu();
        else {
          void refreshState();
          renderMenu(btn);
        }
      });
      wrap.appendChild(btn);
      parent.insertBefore(wrap, anchor.nextSibling);
      updatePillElement(wrap);
    });
  }

  document.addEventListener('click', function () { closeMenu(); });

  var lastPath = location.pathname;
  function tickRoute() {
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      closeMenu();
      void maybeAutoBindDraft();
      updateAllPills();
    }
    mountPills();
  }

  var observer = new MutationObserver(function () { mountPills(); });
  observer.observe(document.body, { childList: true, subtree: true });
  setInterval(tickRoute, 500);
  window.addEventListener('popstate', tickRoute);

  mountPills();
  void maybeAutoBindDraft();
  void refreshState();
})();`;
}
__name(buildComposerInjectionScript, "buildComposerInjectionScript");

// src/agy/cdp-composer.ts
function resolveDevToolsPortFile(env = process.env) {
  if (env.ANTIGRAVITY_CDP_PORT_FILE) return env.ANTIGRAVITY_CDP_PORT_FILE;
  const userDataDir = env.ANTIGRAVITY_USER_DATA_DIR || (process.platform === "darwin" ? join3(homedir(), "Library", "Application Support", "Antigravity") : process.platform === "win32" ? join3(env.APPDATA || join3(homedir(), "AppData", "Roaming"), "Antigravity") : join3(env.XDG_CONFIG_HOME || join3(homedir(), ".config"), "Antigravity"));
  return join3(userDataDir, "DevToolsActivePort");
}
__name(resolveDevToolsPortFile, "resolveDevToolsPortFile");
function readDevToolsPort(portFile = resolveDevToolsPortFile()) {
  try {
    if (!existsSync(portFile)) return void 0;
    const firstLine = readFileSync(portFile, "utf8").split(/\r?\n/)[0]?.trim();
    const port = Number(firstLine);
    return Number.isInteger(port) && port > 0 && port <= 65535 ? port : void 0;
  } catch {
    return void 0;
  }
}
__name(readDevToolsPort, "readDevToolsPort");
function isMainAntigravityPage(target) {
  if (target.type !== "page" || !target.webSocketDebuggerUrl || !target.url) return false;
  try {
    const url = new URL(target.url);
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    if (!["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) return false;
    const title = target.title || "";
    return title.includes("Antigravity") || /^\/(?:c\/|$)/.test(url.pathname);
  } catch {
    return false;
  }
}
__name(isMainAntigravityPage, "isMainAntigravityPage");
function connectCdp(wsUrl) {
  return new Promise((resolve2, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending2 = /* @__PURE__ */ new Map();
    const eventListeners = /* @__PURE__ */ new Set();
    const closeListeners = /* @__PURE__ */ new Set();
    const timer = setTimeout(() => {
      ws.close();
      reject(new Error("CDP connect timeout"));
    }, 4e3);
    ws.addEventListener("error", () => {
      clearTimeout(timer);
      reject(new Error("CDP connect error"));
    });
    ws.addEventListener("close", () => {
      for (const entry of pending2.values()) {
        clearTimeout(entry.timer);
        entry.reject(new Error("CDP closed"));
      }
      pending2.clear();
      for (const listener of closeListeners) listener();
    });
    ws.addEventListener("message", (event) => {
      let msg;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (typeof msg.id === "number") {
        const entry = pending2.get(msg.id);
        if (!entry) return;
        clearTimeout(entry.timer);
        pending2.delete(msg.id);
        if (msg.error) entry.reject(new Error(msg.error.message || "CDP error"));
        else entry.resolve(msg.result);
      } else {
        for (const listener of eventListeners) listener(msg);
      }
    });
    ws.addEventListener("open", () => {
      clearTimeout(timer);
      resolve2({
        send(method, params = {}) {
          if (ws.readyState !== WebSocket.OPEN) return Promise.reject(new Error("CDP not open"));
          return new Promise((res, rej) => {
            const id = ++seq;
            const callTimer = setTimeout(() => {
              pending2.delete(id);
              rej(new Error(`${method} timeout`));
            }, 6e3);
            pending2.set(id, { resolve: res, reject: rej, timer: callTimer });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        onEvent: /* @__PURE__ */ __name((listener) => eventListeners.add(listener), "onEvent"),
        onClose: /* @__PURE__ */ __name((listener) => closeListeners.add(listener), "onClose"),
        close: /* @__PURE__ */ __name(() => ws.close(), "close")
      });
    });
  });
}
__name(connectCdp, "connectCdp");
async function handleBridgeRequest(files, action, payload, onMutated) {
  if (action === "getState") {
    const [state, bindings] = await Promise.all([files.state(), files.bindings()]);
    return {
      tasks: state.tasks.filter((item) => !item.task.archived).map((item) => ({ id: item.task.id, title: item.task.title, path: item.path })),
      bindings: bindings.map((item) => ({ taskId: item.taskId, sessionId: item.sessionId }))
    };
  }
  if (action === "create") {
    const title = typeof payload.title === "string" ? payload.title.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (!title) throw new Error("title is required");
    const record = await files.create({ title });
    if (sessionId) {
      await files.bind(record.task.id, sessionId);
    }
    onMutated?.();
    return {
      task: { id: record.task.id, title: record.task.title, path: record.path }
    };
  }
  if (action === "bind") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (!taskId || !sessionId) throw new Error("taskId and sessionId are required");
    await files.bind(taskId, sessionId);
    onMutated?.();
    return { bound: true };
  }
  if (action === "unbind") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (!taskId || !sessionId) throw new Error("taskId and sessionId are required");
    await files.unbind(taskId, sessionId);
    onMutated?.();
    return { unbound: true };
  }
  throw new Error(`Unknown bridge action: ${action}`);
}
__name(handleBridgeRequest, "handleBridgeRequest");
function startCdpComposerBridge(options) {
  const { files, onMutated, portFile } = options;
  const connected = /* @__PURE__ */ new Map();
  let stopped = false;
  let scanning = false;
  const script = buildComposerInjectionScript();
  const attachTarget = /* @__PURE__ */ __name(async (target) => {
    if (!target.webSocketDebuggerUrl || connected.has(target.id)) return;
    let client;
    try {
      client = await connectCdp(target.webSocketDebuggerUrl);
    } catch {
      return;
    }
    if (stopped) {
      client.close();
      return;
    }
    connected.set(target.id, client);
    client.onClose(() => connected.delete(target.id));
    client.onEvent((msg) => {
      if (msg.method !== "Runtime.bindingCalled" || msg.params?.name !== "__taskmdBridge") return;
      const raw = typeof msg.params.payload === "string" ? msg.params.payload : "";
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return;
      }
      if (typeof parsed.id !== "number" || typeof parsed.action !== "string") return;
      void handleBridgeRequest(files, parsed.action, parsed.payload ?? {}, onMutated).then((result) => client.send("Runtime.evaluate", {
        expression: `window.__taskmdResolve?.(${parsed.id}, true, ${JSON.stringify(result)})`
      })).catch((error) => client.send("Runtime.evaluate", {
        expression: `window.__taskmdResolve?.(${parsed.id}, false, ${JSON.stringify({ error: error instanceof Error ? error.message : String(error) })})`
      })).catch(() => {
      });
    });
    try {
      await client.send("Runtime.enable");
      await client.send("Runtime.addBinding", { name: "__taskmdBridge" });
      await client.send("Runtime.evaluate", { expression: script });
    } catch {
      client.close();
      connected.delete(target.id);
    }
  }, "attachTarget");
  const scan = /* @__PURE__ */ __name(async () => {
    if (stopped || scanning) return;
    scanning = true;
    try {
      const port = readDevToolsPort(portFile);
      if (!port) return;
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (!res.ok) return;
      const targets = await res.json();
      for (const target of targets) {
        if (isMainAntigravityPage(target) && !connected.has(target.id)) {
          await attachTarget(target);
        }
      }
      for (const client of connected.values()) {
        void client.send("Runtime.evaluate", { expression: script }).catch(() => {
        });
      }
    } catch {
    } finally {
      scanning = false;
    }
  }, "scan");
  const unsubscribe = files.subscribe(() => {
    for (const client of connected.values()) {
      void client.send("Runtime.evaluate", { expression: "window.__taskmdNotify?.()" }).catch(() => {
      });
    }
  });
  void scan();
  const timer = setInterval(() => {
    void scan();
  }, 3e3);
  return () => {
    stopped = true;
    clearInterval(timer);
    unsubscribe();
    for (const client of connected.values()) client.close();
    connected.clear();
  };
}
__name(startCdpComposerBridge, "startCdpComposerBridge");

// src/agy/ls.ts
function mapConversationToStatus(conv) {
  const id = typeof conv.id === "string" ? conv.id.trim() : "";
  if (!id) return void 0;
  const runState = conv.state?.runState ?? "";
  const running = runState === "RUN_STATE_RUNNING" || runState === "RUN_STATE_CANCELLING";
  const title = conv.annotations?.title?.trim() || conv.state?.summary?.trim() || void 0;
  const updatedAtRaw = conv.state?.updateTime || conv.metadata?.createTime;
  const updatedAt = updatedAtRaw ? Date.parse(updatedAtRaw) : NaN;
  return {
    sessionId: id,
    running,
    archived: Boolean(conv.annotations?.archived),
    child: Boolean(conv.metadata?.parentConversationId),
    ...title ? { title } : {},
    ...Number.isFinite(updatedAt) ? { updatedAt } : {}
  };
}
__name(mapConversationToStatus, "mapConversationToStatus");
function createConversationServiceClient(options) {
  const lsAddress = options?.lsAddress ?? process.env.ANTIGRAVITY_LS_ADDRESS ?? "";
  const csrfToken = options?.csrfToken ?? process.env.ANTIGRAVITY_CSRF_TOKEN ?? "";
  const fetchImpl = options?.fetchImpl ?? fetch;
  async function call(method, body) {
    if (!lsAddress || !csrfToken) {
      throw new Error("Missing ANTIGRAVITY_LS_ADDRESS or ANTIGRAVITY_CSRF_TOKEN.");
    }
    const base = lsAddress.startsWith("http://") || lsAddress.startsWith("https://") ? lsAddress : `http://${lsAddress}`;
    const response = await fetchImpl(`${base}/product.v1.ConversationService/${method}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Connect-Protocol-Version": "1",
        "x-antigravity-csrf-token": csrfToken
      },
      body: JSON.stringify(body)
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`ConversationService/${method} failed (${response.status}): ${detail || response.statusText}`);
    }
    return response.json();
  }
  __name(call, "call");
  return {
    async listConversations(opts = {}) {
      const body = {
        pageSize: opts.pageSize ?? 100,
        includeArchived: opts.includeArchived ?? true
      };
      if (opts.projectId) body.projectId = opts.projectId;
      const result = await call("ListConversations", body);
      const statuses = [];
      for (const conv of result.conversations ?? []) {
        const mapped = mapConversationToStatus(conv);
        if (mapped) statuses.push(mapped);
      }
      return statuses;
    },
    async getConversation(conversationId) {
      const result = await call("GetConversation", { conversationId });
      const conv = "conversation" in result && result.conversation ? result.conversation : result;
      return mapConversationToStatus(conv);
    }
  };
}
__name(createConversationServiceClient, "createConversationServiceClient");

// src/agy/sidecar.ts
function errorPayload(error) {
  if (error instanceof TaskError) {
    const status = error.code === "version_conflict" ? 409 : error.code === "not_found" ? 404 : 400;
    return {
      status,
      contentType: "application/json",
      body: JSON.stringify({ error: error.message, code: error.code, details: error.details })
    };
  }
  const message = error instanceof Error ? error.message : String(error);
  return {
    status: 500,
    contentType: "application/json",
    body: JSON.stringify({ error: message })
  };
}
__name(errorPayload, "errorPayload");
function asString(value, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TaskError("invalid_request", `${field} is required.`);
  }
  return value.trim();
}
__name(asString, "asString");
function renderIndexHtml() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Taskmd</title>
  <style>
    html, body, #root {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
  </style>
</head>
<body>
  <div id="root"><p style="padding:12px;font:13px/1.5 sans-serif;opacity:0.7">Loading Taskmd\u2026</p></div>
  <script>
    window.addEventListener('error', function (event) {
      var root = document.getElementById('root');
      if (root && !root.dataset.mounted) {
        root.innerHTML = '<pre style="padding:12px;color:#d0453b;white-space:pre-wrap;font:12px/1.5 monospace">' +
          String(event.message || event.error || 'Unknown error') + '</pre>';
      }
    });
  </script>
  <script src="/preload.js"></script>
  <script src="/app.js"></script>
</body>
</html>`;
}
__name(renderIndexHtml, "renderIndexHtml");
function registerTaskmdSidecar(app, options) {
  const { files, ls } = options;
  let revision = 1;
  const bumpRevision = /* @__PURE__ */ __name(() => {
    revision += 1;
  }, "bumpRevision");
  const unsubscribe = files.subscribe(bumpRevision);
  const wrap = /* @__PURE__ */ __name((handler) => async (data) => {
    try {
      return await handler(data);
    } catch (error) {
      return errorPayload(error);
    }
  }, "wrap");
  app.page("/", () => renderIndexHtml());
  app.page("/app.js", () => {
    if (!options.readAsset) {
      return 'console.error("taskmd: app.js not configured");';
    }
    const asset = options.readAsset("web/client.js");
    return typeof asset === "string" ? asset : Buffer.from(asset).toString("utf8");
  });
  app.api("/api/revision", async () => ({ revision: String(revision) }), "GET");
  app.api("/api/state", wrap(async () => files.state()), "GET");
  app.api("/api/configure", wrap(async (data) => {
    const settings = {
      homeDirectory: typeof data.homeDirectory === "string" ? data.homeDirectory : "",
      homeWorkspaceId: typeof data.homeWorkspaceId === "string" ? data.homeWorkspaceId : null,
      tasksDirectory: typeof data.tasksDirectory === "string" && data.tasksDirectory.trim() ? data.tasksDirectory.trim() : "tasks"
    };
    const next = await files.configure(settings);
    bumpRevision();
    return next;
  }));
  app.api("/api/tasks/read", wrap(async (data) => files.read(asString(data.id, "id"))));
  app.api("/api/tasks/create", wrap(async (data) => {
    const input = {
      title: asString(data.title, "title"),
      ...typeof data.body === "string" ? { body: data.body } : {},
      ...typeof data.parent === "string" && data.parent ? { parent: data.parent } : {},
      ...typeof data.summary === "string" ? { summary: data.summary } : {}
    };
    const record = await files.create(input);
    if (typeof data.sessionId === "string" && data.sessionId.trim()) {
      await files.bind(record.task.id, data.sessionId.trim());
    }
    bumpRevision();
    return record;
  }));
  app.api("/api/tasks/update", wrap(async (data) => {
    const id = asString(data.id, "id");
    const expectedVersion = asString(data.expectedVersion, "expectedVersion");
    const changes = data.changes && typeof data.changes === "object" ? data.changes : {};
    const record = await files.update(id, changes, expectedVersion);
    bumpRevision();
    return record;
  }));
  app.api("/api/tasks/delete", wrap(async (data) => {
    const id = asString(data.id, "id");
    const expectedVersion = asString(data.expectedVersion, "expectedVersion");
    const deleted = await files.remove(id, expectedVersion);
    bumpRevision();
    return { deleted };
  }));
  app.api("/api/tasks/attachment", wrap(async (data) => {
    const id = asString(data.id, "id");
    const href = asString(data.href, "href");
    return files.attachment(id, href);
  }));
  app.api("/api/bindings", wrap(async (data) => ({
    bindings: await files.bindings(typeof data.taskId === "string" && data.taskId ? data.taskId : void 0)
  })));
  app.api("/api/bind", wrap(async (data) => {
    const taskId = asString(data.taskId, "taskId");
    const sessionId = asString(data.sessionId, "sessionId");
    await files.bind(taskId, sessionId);
    bumpRevision();
    return { bound: true };
  }));
  app.api("/api/unbind", wrap(async (data) => {
    const taskId = asString(data.taskId, "taskId");
    const sessionId = asString(data.sessionId, "sessionId");
    await files.unbind(taskId, sessionId);
    bumpRevision();
    return { unbound: true };
  }));
  app.api("/api/sessions/statuses", wrap(async () => {
    const statuses = await ls.listConversations({ includeArchived: true, pageSize: 100 });
    return { statuses };
  }), "GET");
  return {
    bumpRevision,
    dispose: unsubscribe
  };
}
__name(registerTaskmdSidecar, "registerTaskmdSidecar");
async function loadSidecarSdk() {
  const candidates = [
    process.env.ANTIGRAVITY_APP_DATA_DIR && join4(process.env.ANTIGRAVITY_APP_DATA_DIR, "lib", "node_modules", "sidecar_sdk", "index.mjs"),
    join4(homedir2(), ".gemini", "antigravity", "lib", "node_modules", "sidecar_sdk", "index.mjs")
  ].filter((item) => Boolean(item));
  for (const candidate of candidates) {
    if (existsSync2(candidate)) {
      return import(pathToFileURL(candidate).href);
    }
  }
  const moduleName = "sidecar_sdk";
  return import(moduleName);
}
__name(loadSidecarSdk, "loadSidecarSdk");
async function startTaskmdSidecar() {
  const { SidecarApp } = await loadSidecarSdk();
  const app = new SidecarApp();
  const dataDir = process.env.ANTIGRAVITY_SIDECAR_DATA_DIR || join4(homedir2(), ".gemini", "antigravity", "plugin_data", "taskmd");
  const files = new TaskFiles({ localDirectory: dataDir });
  await files.init();
  const ls = createConversationServiceClient();
  const sidecarDir = dirname2(fileURLToPath(import.meta.url));
  const registration = registerTaskmdSidecar(app, {
    files,
    ls,
    projectId: process.env.ANTIGRAVITY_PROJECT_ID || void 0,
    readAsset: /* @__PURE__ */ __name((rel) => readFileSync2(join4(sidecarDir, rel)), "readAsset")
  });
  await app.run();
  const stopCdp = startCdpComposerBridge({
    files,
    onMutated: /* @__PURE__ */ __name(() => registration.bumpRevision(), "onMutated")
  });
  const shutdown = /* @__PURE__ */ __name(async () => {
    stopCdp();
    registration.dispose();
    files.close();
    await app.close();
    process.exit(0);
  }, "shutdown");
  process.on("SIGINT", () => {
    void shutdown();
  });
  process.on("SIGTERM", () => {
    void shutdown();
  });
}
__name(startTaskmdSidecar, "startTaskmdSidecar");
function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]);
  } catch {
    return fileURLToPath(import.meta.url) === process.argv[1];
  }
}
__name(isMainModule, "isMainModule");
if (isMainModule()) {
  startTaskmdSidecar().catch((error) => {
    console.error("[taskmd-sidecar] failed to start:", error);
    process.exit(1);
  });
}
export {
  registerTaskmdSidecar,
  startTaskmdSidecar
};
//# sourceMappingURL=main.mjs.map
