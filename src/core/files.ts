import { constants, type Dirent } from 'node:fs';
import { lstat, mkdir, open, readdir, realpath, rename, stat, unlink } from 'node:fs/promises';
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import { TaskError, type Attachment, type CreateTaskInput, type Diagnostic, type HomeSettings, type State, type Task, type TaskChanges, type TaskRecord, type TaskSessionBinding, type SessionInboxEntry } from '../types.js';
import { allocateCodeForCreate, assertUniqueExplicitCode, normalizeTaskCode, taskCodeKey, validateTaskCode } from './codes.js';
import { hash, UUID, validateChanges, validateId, validateTask } from './document.js';
import { scanSessionInbox } from './session-inbox.js';

const defaults: HomeSettings = { homeDirectory: '', homeWorkspaceId: null, tasksDirectory: 'tasks' };
/** Only files placed in this directory below the task directory trigger import and Session launch. */
export const INBOX_DIRECTORY = 'inbox';
/** Deleted task folders move here, inside the tasks directory, instead of being removed. */
export const DELETED_DIRECTORY = 'deleted';
export const TASK_META_FILE = '.task.json';
export const TASK_README_FILE = 'README.md';
const TASK_META_CONFLICT = /^\.task(?:\s*\(\d+\)|\s+\([^)]*conflict[^)]*\)|\.sync-conflict-[^/]+)\.json$/i;
const MAX_LOCAL = 4 * 1024 * 1024;
const MAX_DOCUMENT = 1024 * 1024;
const MAX_ATTACHMENT = 8 * 1024 * 1024;
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
type BindingData = Record<string, TaskSessionBinding[]>;

interface TaskMeta {
  taskmd: 1;
  id: string;
  parent: string | null;
  order: number;
  archived: boolean;
  code?: string;
  summary?: string;
}

// All instances share the small local mutation queue, including JSON read/modify/write.
// External editors are checked immediately before committing, but cannot join this queue.
let pending: Promise<unknown> = Promise.resolve();
function serialized<T>(operation: () => Promise<T>): Promise<T> {
  const result = pending.then(operation, operation);
  pending = result.catch(() => {});
  return result;
}
function code(error: unknown): string | undefined { return (error as NodeJS.ErrnoException)?.code; }
function within(root: string, target: string): boolean {
  const suffix = relative(root, target);
  return suffix === '' || (!isAbsolute(suffix) && suffix !== '..' && !suffix.startsWith(`..${sep}`));
}
const ID_LENGTHS = [8, 12, 16, 20, 32, 36] as const;
const MAX_TITLE_BYTES = 180;
function clipBytes(value: string, maxBytes: number): string {
  if (Buffer.byteLength(value) <= maxBytes) return value;
  let result = '';
  for (const char of value) {
    if (Buffer.byteLength(result + char) > maxBytes) break;
    result += char;
  }
  return result;
}
function cleanFolderBase(title: string): string {
  const cleaned = title
    .replace(/[\u0000-\u001f\u007f/\\<>:"|?*]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/g, '');
  const clipped = clipBytes(cleaned, MAX_TITLE_BYTES).replace(/[. ]+$/g, '');
  const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(clipped)
    || clipped === INBOX_DIRECTORY
    || clipped === DELETED_DIRECTORY
    || clipped.startsWith('.');
  return clipped && !reserved ? clipped : `_${clipped || 'task'}`;
}
/** Human-readable folder name for a task; `.task.json` UUID remains the stable identity. */
export function taskFolderName(title: string, id?: string, idLength = 8): string {
  const base = cleanFolderBase(title);
  return id ? `${base}--${id.slice(0, idLength)}` : base;
}

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function settingsOf(value: unknown): HomeSettings {
  if (!object(value) || typeof value.homeDirectory !== 'string'
    || (value.homeDirectory !== '' && (!isAbsolute(value.homeDirectory) || value.homeDirectory.includes('\0')))
    || !(value.homeWorkspaceId === null || typeof value.homeWorkspaceId === 'string')) {
    throw new TaskError('invalid_settings', 'Home must be an absolute workspace directory.');
  }
  const tasksDirectory = value.tasksDirectory ?? 'tasks';
  if (typeof tasksDirectory !== 'string' || !tasksDirectory.trim() || isAbsolute(tasksDirectory)
    || /[\\\0:]/.test(tasksDirectory) || tasksDirectory.split('/').some(part => part === '..' || part === '.')) {
    throw new TaskError('invalid_settings', 'Tasks directory must be a relative directory within Home.');
  }
  return { homeDirectory: value.homeDirectory ? resolve(value.homeDirectory) : '',
    homeWorkspaceId: value.homeWorkspaceId, tasksDirectory };
}
async function exists(path: string): Promise<boolean> {
  try { await lstat(path); return true; }
  catch (error) { if (code(error) === 'ENOENT') return false; throw error; }
}
async function bytes(path: string, limit: number): Promise<Buffer> {
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const info = await file.stat();
    if (!info.isFile()) throw new TaskError('invalid_file', `Not a regular file: ${path}`);
    if (info.size > limit) throw new TaskError('file_too_large', `File exceeds ${limit} bytes: ${path}`);
    const buffer = Buffer.alloc(Math.min(info.size + 1, limit + 1));
    let count = 0;
    while (count < buffer.length) {
      const result = await file.read(buffer, count, buffer.length - count, null);
      if (!result.bytesRead) break;
      count += result.bytesRead;
    }
    if (count > info.size) throw new TaskError('version_conflict', 'File changed while reading.');
    return buffer.subarray(0, count);
  } finally { await file.close(); }
}
async function text(path: string, limit: number): Promise<string> {
  try { return utf8.decode(await bytes(path, limit)); }
  catch (error) {
    if (error instanceof TypeError) throw new TaskError('invalid_encoding', 'File must contain UTF-8 text.');
    throw error;
  }
}
async function json(path: string): Promise<unknown | undefined> {
  try { return JSON.parse(await text(path, MAX_LOCAL)) as unknown; }
  catch (error) {
    if (code(error) === 'ENOENT') return undefined;
    if (error instanceof SyntaxError) throw new TaskError('invalid_local_data', `Invalid JSON: ${path}`);
    throw error;
  }
}
async function atomicWrite(path: string, content: string, beforeCommit?: () => Promise<void>): Promise<void> {
  const temp = join(dirname(path), `.taskmd-${randomUUID()}.tmp`);
  try {
    const file = await open(temp, 'wx', 0o600);
    try { await file.writeFile(content, 'utf8'); await file.sync(); }
    finally { await file.close(); }
    await beforeCommit?.();
    await rename(temp, path);
  } finally {
    await unlink(temp).catch(error => { if (code(error) !== 'ENOENT') throw error; });
  }
}
async function writeJson(path: string, data: unknown): Promise<void> {
  const content = `${JSON.stringify(data, null, 2)}\n`;
  if (Buffer.byteLength(content) > MAX_LOCAL) throw new TaskError('file_too_large', 'Local settings or bindings exceed 4 MiB.');
  await atomicWrite(path, content);
}
function serializeMeta(meta: TaskMeta): string {
  return `${JSON.stringify(meta, null, 2)}\n`;
}
/** The folder name is the task title, so it is part of the version an editor has to match. */
function versionOf(folder: string, rawMeta: string, body: string): string {
  return hash(`${folder}\0${rawMeta}\0${body}`);
}
function parseMeta(raw: string, title: string): TaskMeta {
  let data: unknown;
  try { data = JSON.parse(raw); }
  catch { throw new TaskError('invalid_document', 'Invalid .task.json metadata.'); }
  if (!object(data)) throw new TaskError('invalid_document', '.task.json must be a JSON object.');
  const rawCode = data.code;
  const parsedCode = typeof rawCode === 'string'
    ? (rawCode.trim() ? normalizeTaskCode(rawCode) : undefined)
    : rawCode;
  const meta: TaskMeta = {
    taskmd: 1,
    id: data.id as string,
    parent: (data.parent ?? null) as string | null,
    order: (data.order ?? 0) as number,
    archived: (data.archived ?? false) as boolean,
    ...(parsedCode !== undefined ? { code: parsedCode as string } : {}),
    ...(data.summary !== undefined ? { summary: data.summary as string } : {}),
  };
  validateTask({ ...meta, title, body: '' });
  return meta;
}
function parentError(task: Task, tasks: Task[]): string | undefined {
  const byId = new Map(tasks.map(item => [item.id, item]));
  const seen = new Set([task.id]);
  let parent = task.parent;
  while (parent !== null) {
    if (seen.has(parent)) return 'Parent hierarchy must not contain cycles.';
    seen.add(parent);
    const ancestor = byId.get(parent);
    if (!ancestor) return `Parent ${parent} does not exist.`;
    parent = ancestor.parent;
  }
  return undefined;
}
function assertSessionId(value: unknown): asserts value is string {
  if (typeof value !== 'string' || !value.trim() || value.length > 500 || value.includes('\0')) {
    throw new TaskError('invalid_session', 'Session ID must be a nonempty string of at most 500 characters.');
  }
}
function isTaskDirectoryName(name: string): boolean {
  return Boolean(name) && !name.startsWith('.') && name !== INBOX_DIRECTORY && name !== DELETED_DIRECTORY;
}

export class TaskFiles {
  private readonly localDirectory: string;
  private readonly pollIntervalMs: number;
  private settings: HomeSettings = { ...defaults };
  private home = '';
  private directory = '';
  private inbox = '';
  private listeners = new Set<() => void>();
  private timer?: ReturnType<typeof setInterval>;
  private fingerprint?: string;
  private polling = false;
  private closed = false;

  constructor(options: { localDirectory: string; pollIntervalMs?: number }) {
    if (!options.localDirectory || !isAbsolute(options.localDirectory)) throw new TaskError('invalid_settings', 'Local directory must be absolute.');
    this.localDirectory = resolve(options.localDirectory);
    this.pollIntervalMs = Math.max(250, Math.round(options.pollIntervalMs ?? 2000));
  }
  async init(): Promise<void> {
    await serialized(async () => {
      await this.prepareLocal();
      try { await this.prepare(); this.fingerprint = await this.snapshotFingerprint(); }
      catch (error) { this.fingerprint = `error:${(error as Error).message}`; }
      // Keep configuration available when an existing Home is offline or invalid.
      // Reads still report the error; only an explicit configure changes Home.
    });
    if (this.closed || this.timer) return;
    // Content polling also observes atomic replacements and directory recreation.
    this.timer = setInterval(() => {
      if (this.polling || this.closed || !this.listeners.size) return;
      this.polling = true;
      void serialized(async () => {
        if (this.closed) return;
        let next: string;
        try { await this.prepare(); next = await this.snapshotFingerprint(); }
        catch (error) { next = `error:${(error as Error).message}`; }
        if (next !== this.fingerprint) { this.fingerprint = next; this.notify(); }
      }).finally(() => { this.polling = false; });
    }, this.pollIntervalMs);
    this.timer.unref();
  }
  close(): void { this.closed = true; clearInterval(this.timer); this.timer = undefined; this.listeners.clear(); }
  subscribe(listener: () => void): () => void {
    if (!this.closed) this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
  private notify(): void {
    if (this.closed) return;
    for (const listener of this.listeners) { try { listener(); } catch { /* A subscriber cannot fail a committed write. */ } }
  }
  private async prepare(): Promise<void> {
    await mkdir(this.localDirectory, { recursive: true, mode: 0o700 });
    this.settings = settingsOf(await json(join(this.localDirectory, 'settings.json')) ?? defaults);
    const paths = await this.paths(this.settings);
    this.home = paths.home;
    this.directory = paths.directory;
    this.inbox = paths.inbox;
  }
  private async paths(settings: HomeSettings): Promise<{ home: string; directory: string; inbox: string }> {
    if (!settings.homeDirectory) return { home: '', directory: '', inbox: '' };
    const home = await realpath(settings.homeDirectory);
    if (!(await stat(home)).isDirectory()) throw new TaskError('invalid_settings', 'Home must be a directory.');
    let directory = home;
    for (const part of settings.tasksDirectory.split('/').filter(Boolean)) {
      const candidate = join(directory, part);
      try { await mkdir(candidate); }
      catch (error) { if (code(error) !== 'EEXIST') throw error; }
      directory = await realpath(candidate);
      if (!within(home, directory) || directory === home || !(await stat(directory)).isDirectory()) {
        throw new TaskError('path_outside_home', 'Tasks directory must resolve within Home.');
      }
    }
    if (directory === home) throw new TaskError('invalid_settings', 'Tasks directory must be below Home.');
    let inbox = directory;
    for (const part of INBOX_DIRECTORY.split('/')) {
      const candidate = join(inbox, part);
      try { await mkdir(candidate); }
      catch (error) { if (code(error) !== 'EEXIST') throw error; }
      inbox = await realpath(candidate);
      if (!within(directory, inbox) || inbox === directory || !(await stat(inbox)).isDirectory()) {
        throw new TaskError('path_outside_home', 'Inbox directory must resolve within the tasks directory.');
      }
    }
    const local = await realpath(this.localDirectory);
    if (within(directory, local) || within(local, directory)) throw new TaskError('invalid_settings', 'Tasks and local settings directories must be separate.');
    return { home, directory, inbox };
  }
  private configured(): void {
    if (!this.directory) throw new TaskError('not_configured', 'Choose a Home workspace first.');
  }
  private async assertDirectory(): Promise<void> {
    const paths = await this.paths(this.settings);
    if (paths.home !== this.home || paths.directory !== this.directory || paths.inbox !== this.inbox) throw new TaskError('path_changed', 'Home or tasks directory changed during the operation.');
  }
  /**
   * Visit task folders. A task lives directly below the tasks directory, or
   * inside its parent task's folder; a nested folder is a task only when it
   * already carries metadata, so ordinary material directories stay material.
   * The callback decides whether the folder is a task and may be descended into.
   */
  private async walkSubdirs(dirPath: string, topLevel: boolean, visit: (dirPath: string, name: string, topLevel: boolean) => Promise<boolean>): Promise<void> {
    let entries: Dirent[];
    try { entries = await readdir(dirPath, { withFileTypes: true }); }
    catch (error) {
      if (code(error) === 'ENOENT') return; // A folder removed mid-scan is not an error.
      throw error;
    }
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      if (!entry.isDirectory() || !isTaskDirectoryName(entry.name)) continue;
      if (topLevel && (entry.name === INBOX_DIRECTORY || entry.name === DELETED_DIRECTORY)) continue;
      const childPath = join(dirPath, entry.name);
      if (await visit(childPath, entry.name, topLevel)) await this.walkSubdirs(childPath, false, visit);
    }
  }
  private async walkTaskDirs(visit: (dirPath: string, name: string, topLevel: boolean) => Promise<boolean>): Promise<void> {
    await this.walkSubdirs(this.directory, true, visit);
  }
  /** Detect cloud-sync conflict copies of `.task.json` (e.g. `.task (1).json`). */
  private async findMetaConflict(dirPath: string): Promise<string | undefined> {
    try {
      const names = await readdir(dirPath);
      names.sort((a, b) => a.localeCompare(b));
      return names.find(name => TASK_META_CONFLICT.test(name));
    } catch {
      return undefined;
    }
  }
  /** Ensure a task folder has a minimal `.task.json` (including a unique code) so manually created folders work out of the box. */
  private async ensureMeta(dirPath: string, title: string, allocatedCode: string): Promise<{ meta: TaskMeta; raw: string }> {
    const metaPath = join(dirPath, TASK_META_FILE);
    try {
      const raw = await text(metaPath, MAX_LOCAL);
      return { meta: parseMeta(raw, title), raw };
    } catch (error) {
      if (code(error) !== 'ENOENT') throw error;
    }
    const conflict = await this.findMetaConflict(dirPath);
    if (conflict) {
      throw new TaskError(
        'invalid_document',
        `Missing ${TASK_META_FILE} while cloud sync conflict copy ${conflict} exists; resolve the conflict copy instead of auto-initializing.`,
      );
    }
    const initial: TaskMeta = { taskmd: 1, id: randomUUID(), parent: null, order: 0, archived: false, code: allocatedCode };
    const raw = serializeMeta(initial);
    try {
      const file = await open(metaPath, 'wx', 0o600);
      try { await file.writeFile(raw, 'utf8'); await file.sync(); }
      finally { await file.close(); }
      return { meta: initial, raw };
    } catch (error) {
      if (code(error) === 'EEXIST') {
        const existing = await text(metaPath, MAX_LOCAL);
        return { meta: parseMeta(existing, title), raw: existing };
      }
      throw error;
    }
  }
  private async readOptionalReadme(dirPath: string): Promise<string> {
    try {
      return await text(join(dirPath, TASK_README_FILE), MAX_DOCUMENT);
    } catch (error) {
      if (code(error) === 'ENOENT') return '';
      throw error;
    }
  }
  private async readFolderRecord(dirPath: string, autoInitCode?: string): Promise<TaskRecord> {
    const title = basename(dirPath);
    let meta: TaskMeta;
    let rawMeta: string;
    if (autoInitCode !== undefined) {
      const ensured = await this.ensureMeta(dirPath, title, autoInitCode);
      meta = ensured.meta;
      rawMeta = ensured.raw;
    } else {
      rawMeta = await text(join(dirPath, TASK_META_FILE), MAX_LOCAL);
      meta = parseMeta(rawMeta, title);
    }
    const body = await this.readOptionalReadme(dirPath);
    const task: Task = {
      id: meta.id,
      title,
      ...(meta.code !== undefined ? { code: meta.code } : {}),
      ...(meta.summary !== undefined ? { summary: meta.summary } : {}),
      parent: meta.parent,
      order: meta.order,
      archived: meta.archived,
      body,
    };
    return {
      task,
      version: versionOf(title, rawMeta, body),
      path: dirPath,
    };
  }
  private async scan(): Promise<State> {
    const state: State = { settings: { ...this.settings }, tasks: [], diagnostics: [], inbox: { directory: INBOX_DIRECTORY, pending: 0, diagnostics: [] } };
    if (!this.directory) return state;
    await this.assertDirectory();
    const seen = new Map<string, string>();
    const pendingInit: { dirPath: string; name: string }[] = [];
    const registerRecord = (dirPath: string, name: string, record: TaskRecord): boolean => {
      const previous = seen.get(record.task.id);
      if (previous) {
        state.diagnostics.push({ path: dirPath, message: `Task ID ${record.task.id} is also used by ${previous}.` });
        return false;
      }
      seen.set(record.task.id, name);
      state.tasks.push(record);
      return true;
    };
    const visitExisting = async (dirPath: string, name: string, topLevel: boolean): Promise<boolean> => {
      // Top-level folders without metadata are adopted in a second pass after all
      // existing tasks (and their persisted codes) are loaded; nested folders are
      // tasks only once their metadata exists.
      if (!(await exists(join(dirPath, TASK_META_FILE)))) {
        if (topLevel) pendingInit.push({ dirPath, name });
        return false;
      }
      let record: TaskRecord;
      try { record = await this.readFolderRecord(dirPath); }
      catch (error) { state.diagnostics.push({ path: dirPath, message: (error as Error).message }); return false; }
      return registerRecord(dirPath, name, record);
    };
    await this.walkTaskDirs(visitExisting);
    for (const { dirPath, name } of pendingInit) {
      if (!(await exists(dirPath))) continue;
      const allocatedCode = allocateCodeForCreate(state.tasks.map(record => record.task), null);
      let record: TaskRecord;
      try { record = await this.readFolderRecord(dirPath, allocatedCode); }
      catch (error) { state.diagnostics.push({ path: dirPath, message: (error as Error).message }); continue; }
      if (registerRecord(dirPath, name, record)) {
        await this.walkSubdirs(dirPath, false, visitExisting);
      }
    }
    state.tasks.sort((a, b) => a.task.order - b.task.order || a.task.title.localeCompare(b.task.title) || a.task.id.localeCompare(b.task.id));
    const tasks = state.tasks.map(record => record.task);
    const seenCodes = new Map<string, string>();
    for (const record of state.tasks) {
      const message = parentError(record.task, tasks);
      if (message) state.diagnostics.push({ path: record.path, message });
      if (record.task.code !== undefined) {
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
  private async statePrepared(): Promise<State> {
    const state = await this.scan();
    const inbox = await scanSessionInbox(this.inbox);
    state.inbox = { directory: INBOX_DIRECTORY, pending: inbox.entries.length, diagnostics: inbox.diagnostics };
    return state;
  }
  private async snapshotFingerprint(): Promise<string> {
    const inbox = await scanSessionInbox(this.inbox);
    return hash(JSON.stringify([
      await this.scan(),
      await this.bindingData(),
      inbox.entries.map(entry => [entry.name, entry.version]),
      inbox.diagnostics.map(item => [item.path, item.message]),
    ]));
  }
  /** Valid JSON Session requests waiting in the inbox; malformed files stay there with diagnostics. */
  sessionInbox(): Promise<{ entries: SessionInboxEntry[]; diagnostics: Diagnostic[] }> {
    return serialized(async () => { await this.prepare(); return scanSessionInbox(this.inbox); });
  }
  /** Absolute inbox path (empty when Home is not configured). */
  inboxPath(): Promise<string> {
    return serialized(async () => { await this.prepare(); return this.inbox; });
  }
  state(): Promise<State> { return serialized(async () => { await this.prepare(); return this.statePrepared(); }); }
  configure(settings: HomeSettings): Promise<State> {
    return serialized(async () => {
      await this.prepareLocal();
      const next = settingsOf(settings);
      const paths = await this.paths(next);
      await writeJson(join(this.localDirectory, 'settings.json'), next);
      this.settings = next; this.home = paths.home; this.directory = paths.directory; this.inbox = paths.inbox;
      const state = await this.statePrepared(); this.notify(); return state;
    });
  }
  private async prepareLocal(): Promise<void> { await mkdir(this.localDirectory, { recursive: true, mode: 0o700 }); }
  /** Folder names are display labels; `.task.json` UUID is the lookup key. */
  private async findPath(id: string): Promise<string> {
    const short = id.slice(0, 8);
    const matches: { path: string; name: string }[] = [];
    await this.walkTaskDirs(async (dirPath, name, topLevel) => {
      if (!topLevel && !(await exists(join(dirPath, TASK_META_FILE)))) return false;
      try {
        if (parseMeta(await text(join(dirPath, TASK_META_FILE), MAX_LOCAL), name).id === id) matches.push({ path: dirPath, name });
        return true;
      } catch {
        // Skip folders without valid matching metadata, and never descend through them.
        return false;
      }
    });
    // A folder name containing the short ID is the more likely match.
    const found = matches.find(item => item.name.includes(short)) ?? matches[0];
    if (found) return found.path;
    throw new TaskError('not_found', 'Task does not exist.');
  }
  private async readCurrent(id: string, expected?: { version: string }): Promise<TaskRecord> {
    this.configured(); validateId(id); await this.assertDirectory();
    const dirPath = await this.findPath(id);
    let record: TaskRecord;
    try { record = await this.readFolderRecord(dirPath); }
    catch (error) { if (code(error) === 'ENOENT') throw new TaskError('not_found', 'Task does not exist.'); throw error; }
    if (expected && expected.version !== record.version) {
      throw new TaskError('version_conflict', 'Task changed. Reload and merge your draft before saving.', { latestVersion: record.version });
    }
    if (record.task.id !== id) throw new TaskError('invalid_document', 'Task ID does not match its metadata.');
    return record;
  }
  read(id: string): Promise<TaskRecord> { return serialized(async () => { await this.prepare(); return this.readCurrent(id); }); }
  hasTask(id: string): Promise<boolean> {
    return serialized(async () => {
      await this.prepare();
      if (!this.directory) return false;
      try { await this.readCurrent(id); return true; }
      catch (error) { if (error instanceof TaskError && error.code === 'not_found') return false; throw error; }
    });
  }
  create(input: CreateTaskInput): Promise<TaskRecord> {
    return serialized(async () => {
      await this.prepare(); this.configured();
      if (!object(input) || Object.keys(input).some(key => !['title', 'parent', 'body', 'summary', 'code'].includes(key))) throw new TaskError('invalid_document', 'Invalid create input.');
      if (input.code !== undefined && typeof input.code !== 'string') throw new TaskError('invalid_document', 'Task code must be a string.');
      const state = await this.scan();
      const parent = input.parent ?? null;
      const siblings = state.tasks.filter(record => record.task.parent === parent);
      const order = Math.max(-1, ...siblings.map(record => record.task.order)) + 1;
      const id = randomUUID();
      const body = input.body ?? '';
      const taskCode = allocateCodeForCreate(state.tasks.map(record => record.task), parent, input.code);
      const task: Task = {
        id,
        title: input.title,
        code: taskCode,
        ...(input.summary !== undefined ? { summary: input.summary } : {}),
        parent,
        order,
        archived: false,
        body,
      };
      validateTask(task);
      this.validateParent(task, state);
      await this.assertDirectory();
      const dirPath = await this.createFolder(task.title, task.id, this.baseDirOf(parent, state));
      const meta: TaskMeta = {
        taskmd: 1,
        id: task.id,
        parent: task.parent,
        order: task.order,
        archived: task.archived,
        code: taskCode,
        ...(task.summary !== undefined ? { summary: task.summary } : {}),
      };
      const rawMeta = serializeMeta(meta);
      await atomicWrite(join(dirPath, TASK_META_FILE), rawMeta);
      if (body.length > 0) {
        await atomicWrite(join(dirPath, TASK_README_FILE), body);
      }
      const created: TaskRecord = {
        task: { ...task, title: basename(dirPath) },
        version: versionOf(basename(dirPath), rawMeta, body),
        path: dirPath,
      };
      this.notify();
      return created;
    });
  }
  /** A child task folder lives inside its parent task folder; top-level tasks live in the tasks directory. */
  private baseDirOf(parent: string | null, state: State): string {
    if (parent === null) return this.directory;
    const record = state.tasks.find(item => item.task.id === parent);
    if (!record) throw new TaskError('invalid_parent', `Parent ${parent} does not exist.`);
    return record.path;
  }
  private async createFolder(title: string, id: string, baseDir: string): Promise<string> {
    const candidates = [taskFolderName(title), ...ID_LENGTHS.map(length => taskFolderName(title, id, length))];
    for (const folder of candidates) {
      const dirPath = join(baseDir, folder);
      try {
        await mkdir(dirPath, { mode: 0o755 });
        return dirPath;
      } catch (error) {
        if (code(error) !== 'EEXIST') throw error;
      }
    }
    throw new TaskError('filename_conflict', 'Could not find a unique task folder name.');
  }
  private validateParent(task: Task, state: State): void {
    const message = parentError(task, [...state.tasks.filter(record => record.task.id !== task.id).map(record => record.task), task]);
    if (message) throw new TaskError('invalid_parent', message);
  }
  private async checkVersion(id: string, expectedVersion: string): Promise<TaskRecord> {
    return this.readCurrent(id, { version: expectedVersion });
  }
  /** Rename a task folder and keep it inside the folder of its current parent. */
  private async placeFolder(currentPath: string, title: string, id: string, baseDir: string): Promise<string> {
    if (within(currentPath, baseDir)) throw new TaskError('invalid_parent', 'A task folder cannot move inside itself.');
    const candidates = [taskFolderName(title), ...ID_LENGTHS.map(length => taskFolderName(title, id, length))];
    for (const folder of candidates) {
      const target = join(baseDir, folder);
      if (target === currentPath) return currentPath;
      try {
        await lstat(target);
        continue;
      } catch (error) {
        if (code(error) !== 'ENOENT') throw error;
      }
      await rename(currentPath, target);
      return target;
    }
    throw new TaskError('filename_conflict', 'Could not find a unique task folder name.');
  }
  update(id: string, changes: TaskChanges, expectedVersion: string): Promise<TaskRecord> {
    return serialized(async () => {
      await this.prepare(); validateChanges(changes);
      const current = await this.checkVersion(id, expectedVersion);
      const normalizedChanges: TaskChanges = { ...changes };
      let reallocateCode = false;
      if (normalizedChanges.code !== undefined) {
        if (typeof normalizedChanges.code !== 'string') {
          throw new TaskError('invalid_document', 'Task code must be a string.');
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
      const nextTask: Task = { ...current.task, ...normalizedChanges };
      if (reallocateCode) {
        delete nextTask.code;
      }
      validateTask(nextTask);
      const state = await this.scan();
      this.validateParent(nextTask, state);
      if (reallocateCode || nextTask.code === undefined) {
        const otherTasks = state.tasks.filter(record => record.task.id !== id).map(record => record.task);
        nextTask.code = allocateCodeForCreate(otherTasks, nextTask.parent);
        validateTask(nextTask);
      } else if (changes.code !== undefined) {
        assertUniqueExplicitCode(state.tasks.map(record => record.task), nextTask.code, id);
      }

      let dirPath = current.path;
      const baseDir = nextTask.parent === current.task.parent ? dirname(current.path) : this.baseDirOf(nextTask.parent, state);
      if (baseDir !== dirname(current.path) || (changes.title !== undefined && changes.title !== current.task.title)) {
        dirPath = await this.placeFolder(current.path, nextTask.title, nextTask.id, baseDir);
      }

      const meta: TaskMeta = {
        taskmd: 1,
        id: nextTask.id,
        parent: nextTask.parent,
        order: nextTask.order,
        archived: nextTask.archived,
        code: nextTask.code,
        ...(nextTask.summary !== undefined ? { summary: nextTask.summary } : {}),
      };
      const rawMeta = serializeMeta(meta);
      await atomicWrite(join(dirPath, TASK_META_FILE), rawMeta);

      const body = nextTask.body;
      if (changes.body !== undefined) {
        const readmePath = join(dirPath, TASK_README_FILE);
        if (body.length === 0) {
          await unlink(readmePath).catch(error => { if (code(error) !== 'ENOENT') throw error; });
        } else {
          await atomicWrite(readmePath, body);
        }
      }

      const updated: TaskRecord = {
        task: { ...nextTask, title: basename(dirPath) },
        version: versionOf(basename(dirPath), rawMeta, body),
        path: dirPath,
      };
      this.notify();
      return updated;
    });
  }
  /** Deleting a task moves its folder and whole subtree into `<Home>/deleted/<timestamp>`. */
  remove(id: string, expectedVersion: string): Promise<string[]> {
    return serialized(async () => {
      await this.prepare();
      let current: TaskRecord;
      try { current = await this.checkVersion(id, expectedVersion); }
      catch (error) {
        if (!(error instanceof TaskError) || error.code !== 'not_found') throw error;
        // A prior deletion may have committed before local binding cleanup failed.
        const data = await this.bindingData(); const key = this.bindingKey();
        data[key] = (data[key] ?? []).filter(binding => binding.taskId !== id);
        await writeJson(join(this.localDirectory, 'bindings.json'), data); this.notify(); return [id];
      }
      const state = await this.scan();
      if (state.diagnostics.length) throw new TaskError('invalid_structure', 'Resolve task diagnostics before deleting; descendants cannot be safely determined.', state.diagnostics);
      const doomed = new Set([id]);
      for (let growing = true; growing;) {
        growing = false;
        for (const record of state.tasks) {
          if (record.task.parent !== null && doomed.has(record.task.parent) && !doomed.has(record.task.id)) { doomed.add(record.task.id); growing = true; }
        }
      }
      // A task folder stored inside a doomed folder moves with it, whatever its metadata says.
      const insideDoomed = (record: TaskRecord) => state.tasks.some(other => other.path !== record.path
        && doomed.has(other.task.id) && within(other.path, record.path));
      for (let growing = true; growing;) {
        growing = false;
        for (const record of state.tasks) {
          if (!doomed.has(record.task.id) && insideDoomed(record)) { doomed.add(record.task.id); growing = true; }
        }
      }
      // Only the outermost doomed folders move; nested ones travel inside them.
      const roots = state.tasks.filter(record => doomed.has(record.task.id) && !insideDoomed(record));
      const data = await this.bindingData();
      const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter(binding => !doomed.has(binding.taskId));
      await this.checkVersion(id, expectedVersion);
      const trash = await this.trashRoot();
      for (const record of roots) await this.moveToTrash(record, trash);
      await writeJson(join(this.localDirectory, 'bindings.json'), data);
      this.notify();
      return [...doomed];
    });
  }
  /** The trash lives next to the task folders so a move stays on the same filesystem. */
  private async trashRoot(): Promise<string> {
    const root = join(this.directory, DELETED_DIRECTORY);
    await mkdir(root, { recursive: true, mode: 0o700 });
    return root;
  }
  /** Keep the task folder name; a previously deleted task with the same name gets its short ID appended. */
  private async moveToTrash(record: TaskRecord, trash: string): Promise<void> {
    const name = basename(record.path);
    const candidates = [name, `${name}--${record.task.id.slice(0, 8)}`, `${name}--${record.task.id.slice(0, 8)}-${randomUUID().slice(0, 4)}`];
    for (const candidate of candidates) {
      const target = join(trash, candidate);
      try { await lstat(target); continue; }
      catch (error) { if (code(error) !== 'ENOENT') throw error; }
      await rename(record.path, target);
      return;
    }
    throw new TaskError('trash_unavailable', 'Could not find a free name under deleted/.');
  }
  /** Stable partition key for local state tied to the current task directory. */
  homeKey(): string { return this.directory ? this.bindingKey() : ''; }
  private bindingKey(): string { return hash(this.directory); }
  private async bindingData(): Promise<BindingData> {
    const data = await json(join(this.localDirectory, 'bindings.json')) ?? {};
    if (!object(data)) throw new TaskError('invalid_local_data', 'Bindings must be a JSON object.');
    for (const [key, items] of Object.entries(data)) {
      if (!/^[a-f0-9]{64}$/.test(key) || !Array.isArray(items) || items.some(item => !object(item)
        || typeof item.taskId !== 'string' || !UUID.test(item.taskId) || typeof item.sessionId !== 'string'
        || !item.sessionId.trim() || typeof item.createdAt !== 'string'
        || (item.lastOpenedAt !== undefined && typeof item.lastOpenedAt !== 'string'))) {
        throw new TaskError('invalid_local_data', 'Invalid session bindings.');
      }
    }
    return data as BindingData;
  }
  bindings(taskId?: string): Promise<TaskSessionBinding[]> {
    return serialized(async () => {
      await this.prepare(); if (!this.directory) return [];
      if (taskId !== undefined) validateId(taskId);
      return ((await this.bindingData())[this.bindingKey()] ?? []).filter(item => taskId === undefined || item.taskId === taskId);
    });
  }
  /** The Task that currently owns one Session in this Home, if any. */
  taskForSession(id: string): Promise<string | undefined> {
    return serialized(async () => {
      await this.prepare(); if (!this.directory) return undefined;
      assertSessionId(id);
      return (await this.bindingData())[this.bindingKey()]?.find(item => item.sessionId === id)?.taskId;
    });
  }
  bind(taskId: string, id: string): Promise<void> {
    return serialized(async () => {
      await this.prepare(); await this.readCurrent(taskId); assertSessionId(id);
      const data = await this.bindingData(); const key = this.bindingKey(); const items = data[key] ?? [];
      const previous = items.find(item => item.sessionId === id);
      if (previous?.taskId === taskId) return;
      data[key] = [...items.filter(item => item.sessionId !== id), { taskId, sessionId: id, createdAt: new Date().toISOString() }];
      await writeJson(join(this.localDirectory, 'bindings.json'), data); this.notify();
    });
  }
  unbind(taskId: string, id: string): Promise<void> {
    return serialized(async () => {
      await this.prepare(); this.configured(); validateId(taskId); assertSessionId(id);
      const data = await this.bindingData(); const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter(item => item.taskId !== taskId || item.sessionId !== id);
      await writeJson(join(this.localDirectory, 'bindings.json'), data); this.notify();
    });
  }
  touch(id: string): Promise<boolean> {
    return serialized(async () => {
      await this.prepare(); assertSessionId(id); if (!this.directory) return false;
      const data = await this.bindingData();
      const binding = (data[this.bindingKey()] ?? []).find(item => item.sessionId === id);
      if (!binding) return false;
      binding.lastOpenedAt = new Date().toISOString();
      await writeJson(join(this.localDirectory, 'bindings.json'), data); this.notify(); return true;
    });
  }
  attachment(id: string, href: string): Promise<Attachment> {
    return serialized(async () => {
      await this.prepare(); const task = await this.readCurrent(id);
      if (typeof href !== 'string' || !href) throw new TaskError('invalid_attachment', 'Attachment must be a relative path.');
      let pathname: string;
      try { pathname = decodeURIComponent(href.split(/[?#]/, 1)[0]!); }
      catch { throw new TaskError('invalid_attachment', 'Invalid attachment path encoding.'); }
      if (!pathname || isAbsolute(pathname) || /^[a-z][a-z0-9+.-]*:/i.test(pathname) || /[\\\0]/.test(pathname)) {
        throw new TaskError('invalid_attachment', 'Attachment must be a relative path.');
      }
      const candidate = resolve(task.path, pathname);
      if (!within(this.home, candidate)) throw new TaskError('path_outside_home', 'Attachment must stay within Home.');
      const path = await realpath(candidate);
      if (!within(this.home, path)) throw new TaskError('path_outside_home', 'Attachment symlink escapes Home.');
      await this.assertDirectory();
      const extension = extname(path).toLowerCase();
      const images: Record<string, string> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif' };
      const texts: Record<string, string> = { '.md': 'text/markdown', '.txt': 'text/plain', '.json': 'application/json', '.csv': 'text/csv', '.log': 'text/plain', '.yaml': 'text/plain', '.yml': 'text/plain' };
      const mime = images[extension] ?? texts[extension];
      if (!mime) throw new TaskError('unsupported_attachment', 'Supported attachments are raster images and text files.');
      const data = await bytes(path, MAX_ATTACHMENT);
      if (images[extension]) return { path, mime, dataUrl: `data:${mime};base64,${data.toString('base64')}` };
      let content: string;
      try { content = utf8.decode(data); } catch { throw new TaskError('invalid_encoding', 'Text attachment must contain UTF-8.'); }
      return { path, mime, content };
    });
  }
}
