import { constants, type Dirent } from 'node:fs';
import { lstat, mkdir, open, readdir, realpath, rename, stat, unlink } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { randomBytes } from 'node:crypto';
import { TaskError, type Attachment, type CreateTaskInput, type HomeSettings, type MainSessionBinding, type State, type Task, type TaskChanges, type TaskRecord, type TaskSessionBinding } from '../types.js';
import { assertSessionId, bindingHost, decodeBindings, isLocal, withBindingLock, type BindingHost, type MainSessions } from './bindings.js';
import { allocateCodeForCreate, assertUniqueExplicitCode, isValidTaskCode, normalizeTaskCode, taskByCode, taskCodeKey, validateTaskCode } from './codes.js';
import { hash, validateChanges, validateTask } from './document.js';

const defaults: HomeSettings = { homeDirectory: '', homeWorkspaceId: null, tasksDirectory: 'tasks' };
// Never reinterpret historical requests or receipts as task folders.
const INBOX_DIRECTORY = 'inbox';
/** Deleted task folders move here, inside the tasks directory, instead of being removed. */
export const DELETED_DIRECTORY = 'deleted';
export const ARCHIVED_DIRECTORY = 'archived';
export const TASK_META_FILE = '.task.json';
export const TASK_README_FILE = 'README.md';
const TASK_META_CONFLICT = /^\.task(?:\s*\(\d+\)|\s+\([^)]*conflict[^)]*\)|\.sync-conflict-[^/]+)\.json$/i;
const MAX_LOCAL = 4 * 1024 * 1024;
const MAX_DOCUMENT = 1024 * 1024;
const MAX_ATTACHMENT = 8 * 1024 * 1024;
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
type BindingData = Record<string, TaskSessionBinding[]>;
interface SharedStore { directory: string; path: string; host: BindingHost }

/** Production opt-in only. A plain TaskFiles instance never touches the user's home. */
export function machineBindingsDirectory(): string { return join(homedir(), '.taskmd'); }

type TaskMeta = Pick<Task, 'code' | 'order' | 'archived' | 'summary'>;

// All instances share the small local mutation queue, including JSON read/modify/write.
// External editors are checked immediately before committing, but cannot join this queue.
let pending: Promise<unknown> = Promise.resolve();
function serialized<T>(operation: () => Promise<T>): Promise<T> {
  const result = pending.then(operation, operation);
  pending = result.catch(() => {});
  return result;
}
function fileErrorCode(error: unknown): string | undefined { return (error as NodeJS.ErrnoException)?.code; }
function within(root: string, target: string): boolean {
  const suffix = relative(root, target);
  return suffix === '' || (!isAbsolute(suffix) && suffix !== '..' && !suffix.startsWith(`..${sep}`));
}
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
    || !isTaskDirectoryName(clipped);
  return clipped && !reserved ? clipped : `_${clipped || 'task'}`;
}
export function taskFolderName(title: string, code?: string): string {
  const base = cleanFolderBase(title);
  return code ? `${base}--${code}` : base;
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
  catch (error) { if (fileErrorCode(error) === 'ENOENT') return false; throw error; }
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
    if (fileErrorCode(error) === 'ENOENT') return undefined;
    if (error instanceof SyntaxError) throw new TaskError('invalid_local_data', `Invalid JSON: ${path}`);
    throw error;
  }
}
async function atomicWrite(path: string, content: string, beforeCommit?: () => Promise<void>): Promise<void> {
  const temp = join(dirname(path), `.taskmd-${randomBytes(10).toString('hex')}.tmp`);
  try {
    const file = await open(temp, 'wx', 0o600);
    try { await file.writeFile(content, 'utf8'); await file.sync(); }
    finally { await file.close(); }
    await beforeCommit?.();
    await rename(temp, path);
  } finally {
    await unlink(temp).catch(error => { if (fileErrorCode(error) !== 'ENOENT') throw error; });
  }
}
async function writeJson(path: string, data: unknown): Promise<void> {
  const content = `${JSON.stringify(data, null, 2)}\n`;
  if (Buffer.byteLength(content) > MAX_LOCAL) throw new TaskError('file_too_large', 'Local settings or bindings exceed 4 MiB.');
  await atomicWrite(path, content);
}
function serializeMeta({ code, order, archived, summary }: TaskMeta): string {
  return `${JSON.stringify({ code, order, archived, summary }, null, 2)}\n`;
}
function versionOf(path: string, parent: string | null, rawMeta: string, body: string): string {
  return hash(JSON.stringify([path, parent, rawMeta, body]));
}
function parseMeta(raw: string): TaskMeta {
  let data: unknown;
  try { data = JSON.parse(raw); }
  catch { throw new TaskError('invalid_document', 'Invalid .task.json metadata.'); }
  if (!object(data)) throw new TaskError('invalid_document', '.task.json must be a JSON object.');
  validateTaskCode(data.code);
  return {
    code: normalizeTaskCode(data.code),
    order: (data.order ?? 0) as number,
    archived: (data.archived ?? false) as boolean,
    ...(data.summary !== undefined ? { summary: data.summary as string } : {}),
  };
}
function isTaskDirectoryName(name: string): boolean {
  return Boolean(name) && !name.startsWith('.') && name !== INBOX_DIRECTORY && name !== DELETED_DIRECTORY && name.toLowerCase() !== ARCHIVED_DIRECTORY;
}

export class TaskFiles {
  private readonly localDirectory: string;
  private readonly shared?: SharedStore;
  private readonly pollIntervalMs: number;
  private settings: HomeSettings = { ...defaults };
  private home = '';
  private directory = '';
  private listeners = new Set<() => void>();
  private timer?: ReturnType<typeof setInterval>;
  private fingerprint?: string;
  private polling = false;
  private closed = false;

  constructor(options: {
    localDirectory: string; pollIntervalMs?: number;
    bindingsDirectory?: string; runtime?: BindingHost['runtime']; profile?: string;
  }) {
    if (!options.localDirectory || !isAbsolute(options.localDirectory)) throw new TaskError('invalid_settings', 'Local directory must be absolute.');
    this.localDirectory = resolve(options.localDirectory);
    // Hosts that have not opted in keep their own storage and many-session semantics.
    if (options.bindingsDirectory !== undefined && options.runtime !== undefined) {
      if (!isAbsolute(options.bindingsDirectory)) throw new TaskError('invalid_settings', 'Bindings directory must be absolute.');
      const directory = resolve(options.bindingsDirectory);
      this.shared = { directory, path: join(directory, 'main-sessions.json'), host: bindingHost(options.runtime, options.profile) };
    }
    this.pollIntervalMs = Math.max(250, Math.round(options.pollIntervalMs ?? 2000));
  }
  get isShared(): boolean { return Boolean(this.shared); }

  /** Only trusted host settings select a local file. Never accept a path from a task or client. */
  async promptTemplate(config: { mainSessionPromptFile?: string; mainSessionPrompt?: string } = {}): Promise<string> {
    let path = config.mainSessionPromptFile?.trim();
    if (!path && config.mainSessionPrompt?.trim()) return config.mainSessionPrompt.trim();
    if (!path && this.shared) {
      const settings = await json(join(this.shared.directory, 'config.json'));
      if (object(settings) && settings.mainSessionPromptFile != null) {
        if (typeof settings.mainSessionPromptFile !== 'string') throw new TaskError('invalid_settings', 'mainSessionPromptFile 必须是文件路径。');
        path = settings.mainSessionPromptFile.trim();
      }
    }
    if (!path) return '';
    if (path.startsWith('~/')) path = join(homedir(), path.slice(2));
    if (!isAbsolute(path)) throw new TaskError('invalid_settings', 'mainSessionPromptFile 请使用绝对路径或 ~/ 开头的路径。');
    let template: string;
    try {
      template = (await text(await realpath(path), MAX_DOCUMENT)).trim().replace(/\r\n?/g, '\n');
    } catch (error) {
      const reason = error instanceof TaskError ? error.message : fileErrorCode(error);
      throw new TaskError('invalid_file', `无法读取主会话模板（${reason ?? '读取失败'}）\n${path}`);
    }
    if (!template) throw new TaskError('invalid_file', `主会话模板为空\n${path}`);
    return template;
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
  }
  private async paths(settings: HomeSettings): Promise<{ home: string; directory: string }> {
    if (!settings.homeDirectory) return { home: '', directory: '' };
    const home = await realpath(settings.homeDirectory);
    if (!(await stat(home)).isDirectory()) throw new TaskError('invalid_settings', 'Home must be a directory.');
    let directory = home;
    for (const part of settings.tasksDirectory.split('/').filter(Boolean)) {
      const candidate = join(directory, part);
      try { await mkdir(candidate); }
      catch (error) { if (fileErrorCode(error) !== 'EEXIST') throw error; }
      directory = await realpath(candidate);
      if (!within(home, directory) || directory === home || !(await stat(directory)).isDirectory()) {
        throw new TaskError('path_outside_home', 'Tasks directory must resolve within Home.');
      }
    }
    if (directory === home) throw new TaskError('invalid_settings', 'Tasks directory must be below Home.');
    const local = await realpath(this.localDirectory);
    if (within(directory, local) || within(local, directory)) throw new TaskError('invalid_settings', 'Tasks and local settings directories must be separate.');
    if (this.shared && this.shared.directory !== this.localDirectory) {
      await mkdir(this.shared.directory, { recursive: true, mode: 0o700 });
      const shared = await realpath(this.shared.directory);
      if (within(directory, shared) || within(shared, directory)) throw new TaskError('invalid_settings', 'Tasks and bindings directories must be separate.');
    }
    return { home, directory };
  }
  private configured(): void {
    if (!this.directory) throw new TaskError('not_configured', 'Choose a Home workspace first.');
  }
  private async assertDirectory(): Promise<void> {
    const paths = await this.paths(this.settings);
    if (paths.home !== this.home || paths.directory !== this.directory) throw new TaskError('path_changed', 'Home or tasks directory changed during the operation.');
  }
  /** Descend only through actual task directories, never through materials or links. */
  private async walkTaskDirs(dir: string, parent: string | null, visit: (path: string, parent: string | null) => Promise<string | undefined>): Promise<void> {
    let entries: Dirent[];
    try { entries = await readdir(dir, { withFileTypes: true }); }
    catch (error) {
      if (fileErrorCode(error) === 'ENOENT') return;
      throw error;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory() || !isTaskDirectoryName(entry.name)) continue;
      const path = join(dir, entry.name);
      const code = await visit(path, parent);
      if (code) await this.walkTaskDirs(path, code, visit);
    }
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
  private async readOptionalReadme(dirPath: string): Promise<string> {
    try {
      return await text(join(dirPath, TASK_README_FILE), MAX_DOCUMENT);
    } catch (error) {
      if (fileErrorCode(error) === 'ENOENT') return '';
      throw error;
    }
  }
  private async readFolderRecord(path: string, parent: string | null): Promise<TaskRecord> {
    const rawMeta = await text(join(path, TASK_META_FILE), MAX_LOCAL);
    const meta = parseMeta(rawMeta);
    const body = await this.readOptionalReadme(path);
    const task = { ...meta, title: basename(path), parent, body };
    validateTask(task);
    return { task, path, version: versionOf(path, parent, rawMeta, body) };
  }
  /** Keep conflicts in the internal index so no operation can pick a duplicate by accident. */
  private async scan(): Promise<State> {
    const state: State = { settings: { ...this.settings }, tasks: [], diagnostics: [] };
    if (!this.directory) return state;
    await this.assertDirectory();
    await this.walkTaskDirs(this.directory, null, async (path, parent) => {
      const conflict = await this.findMetaConflict(path);
      if (conflict) state.diagnostics.push({ path, message: `Cloud sync conflict copy ${conflict} exists; resolve it before editing ${TASK_META_FILE}.` });
      if (!(await exists(join(path, TASK_META_FILE)))) return;
      try {
        const record = await this.readFolderRecord(path, parent);
        state.tasks.push(record);
        return record.task.code;
      } catch (error) {
        state.diagnostics.push({ path, message: `${TASK_META_FILE}: ${(error as Error).message}` });
      }
    });
    return state;
  }
  /** A duplicate code and its subtrees cannot be represented by a code-keyed UI. */
  private async visibleState(): Promise<State> {
    const state = await this.scan();
    const seen = new Set<string>();
    const duplicates = new Set<string>();
    for (const { task } of state.tasks) {
      const key = taskCodeKey(task.code);
      if (seen.has(key)) duplicates.add(key);
      seen.add(key);
    }
    if (duplicates.size) {
      const hidden = new Set<string>();
      state.tasks = state.tasks.filter(({ task, path }) => {
        if (duplicates.has(taskCodeKey(task.code))) {
          state.diagnostics.push({ path, message: `Duplicate task code ${task.code}.` });
        } else if (!hidden.has(dirname(path))) return true;
        hidden.add(path);
        return false;
      });
    }
    state.tasks.sort((a, b) => a.task.order - b.task.order || a.task.title.localeCompare(b.task.title) || a.task.code.localeCompare(b.task.code));
    return state;
  }
  private async snapshotFingerprint(): Promise<string> {
    const bindings = this.shared ? decodeBindings(await json(this.shared.path))[this.directory] : await this.bindingData();
    return hash(JSON.stringify([await this.scan(), bindings]));
  }
  state(): Promise<State> { return serialized(async () => { await this.prepare(); return this.visibleState(); }); }
  configure(settings: HomeSettings): Promise<State> {
    return serialized(async () => {
      await this.prepareLocal();
      const next = settingsOf(settings);
      const paths = await this.paths(next);
      await writeJson(join(this.localDirectory, 'settings.json'), next);
      this.settings = next; this.home = paths.home; this.directory = paths.directory;
      const state = await this.visibleState(); this.notify(); return state;
    });
  }
  private async prepareLocal(): Promise<void> { await mkdir(this.localDirectory, { recursive: true, mode: 0o700 }); }
  private current(state: State, code: string, expectedVersion?: string): TaskRecord {
    this.configured();
    let record: TaskRecord;
    try { record = taskByCode(state.tasks, code); }
    catch (error) {
      if (error instanceof TaskError && error.code === 'task_not_found') throw new TaskError('not_found', 'Task does not exist.');
      throw error;
    }
    if (expectedVersion !== undefined && expectedVersion !== record.version) {
      throw new TaskError('version_conflict', 'Task changed. Reload and merge your draft before saving.', { latestVersion: record.version });
    }
    return record;
  }
  read(code: string): Promise<TaskRecord> {
    return serialized(async () => { await this.prepare(); return this.current(await this.scan(), code); });
  }
  async hasTask(code: string): Promise<boolean> {
    try { await this.read(code); return true; }
    catch (error) { if (error instanceof TaskError && ['not_found', 'not_configured'].includes(error.code)) return false; throw error; }
  }
  async resolveCode(code: string): Promise<TaskRecord> {
    return serialized(async () => { await this.prepare(); return taskByCode((await this.scan()).tasks, code); });
  }
  /** Code allocation, renames and binding writes share a lock across DSH profiles. */
  private mutate<T>(operation: (rows?: MainSessions) => Promise<T>): Promise<T> {
    return serialized(async () => {
      await this.prepare(); this.configured();
      const store = this.shared;
      const result = store ? await withBindingLock(store.directory, async () => {
        const data = decodeBindings(await json(store.path));
        const rows = data[this.directory] ?? {};
        const before = JSON.stringify(rows);
        const result = await operation(rows);
        if (JSON.stringify(rows) !== before) {
          if (Object.keys(rows).length) data[this.directory] = rows;
          else delete data[this.directory];
          await writeJson(store.path, data);
          this.fingerprint = undefined;
        }
        return result;
      }) : await operation();
      this.notify();
      return result;
    });
  }
  create(input: CreateTaskInput): Promise<TaskRecord> {
    return this.mutate(async rows => {
      if (!object(input) || Object.keys(input).some(key => !['title', 'parent', 'body', 'summary', 'code'].includes(key))) throw new TaskError('invalid_document', 'Invalid create input.');
      if (input.code !== undefined && typeof input.code !== 'string') throw new TaskError('invalid_document', 'Task code must be a string.');
      const state = await this.scan();
      const container = this.parentRecord(input.parent ?? null, state);
      const parent = container?.task.code ?? null;
      const siblings = state.tasks.filter(record => record.task.parent === parent);
      const order = Math.max(-1, ...siblings.map(record => record.task.order)) + 1;
      const body = input.body ?? '';
      const taskCode = allocateCodeForCreate(state.tasks.map(record => record.task), parent, input.code);
      const task: Task = {
        title: input.title,
        code: taskCode,
        ...(input.summary !== undefined ? { summary: input.summary } : {}),
        parent,
        order,
        archived: false,
        body,
      };
      validateTask(task);
      await this.assertDirectory();
      const dirPath = await this.createFolder(task.title, task.code, container?.path ?? this.directory);
      const rawMeta = serializeMeta(task);
      await atomicWrite(join(dirPath, TASK_META_FILE), rawMeta);
      if (body.length > 0) {
        await atomicWrite(join(dirPath, TASK_README_FILE), body);
      }
      const created: TaskRecord = {
        task: { ...task, title: basename(dirPath) },
        version: versionOf(dirPath, parent, rawMeta, body),
        path: dirPath,
      };
      // A code reused after an external deletion starts unbound.
      if (rows) delete rows[taskCodeKey(taskCode)];
      return created;
    });
  }
  private parentRecord(code: string | null, state: State): TaskRecord | undefined {
    if (code === null) return;
    try { return taskByCode(state.tasks, code); }
    catch (error) {
      if (error instanceof TaskError && error.code === 'task_not_found') throw new TaskError('invalid_parent', `Parent ${code} does not exist.`);
      throw error;
    }
  }
  private async createFolder(title: string, code: string, baseDir: string): Promise<string> {
    const candidates = [taskFolderName(title), taskFolderName(title, code)];
    for (const folder of candidates) {
      const dirPath = join(baseDir, folder);
      try {
        await mkdir(dirPath, { mode: 0o755 });
        return dirPath;
      } catch (error) {
        if (fileErrorCode(error) !== 'EEXIST') throw error;
      }
    }
    throw new TaskError('filename_conflict', 'Could not find a unique task folder name.');
  }
  private async placeFolder(currentPath: string, title: string, code: string, baseDir: string): Promise<string> {
    if (within(currentPath, baseDir)) throw new TaskError('invalid_parent', 'A task folder cannot move inside itself.');
    const candidates = [taskFolderName(title), taskFolderName(title, code)];
    for (const folder of candidates) {
      const target = join(baseDir, folder);
      if (target === currentPath) return currentPath;
      try {
        await lstat(target);
        continue;
      } catch (error) {
        if (fileErrorCode(error) !== 'ENOENT') throw error;
      }
      await rename(currentPath, target);
      return target;
    }
    throw new TaskError('filename_conflict', 'Could not find a unique task folder name.');
  }
  update(code: string, changes: TaskChanges, expectedVersion: string): Promise<TaskRecord> {
    return this.mutate(async rows => {
      validateChanges(changes);
      const state = await this.scan();
      const current = this.current(state, code, expectedVersion);
      const nextTask = { ...current.task, ...changes };
      validateTask(nextTask);
      nextTask.code = normalizeTaskCode(nextTask.code);
      assertUniqueExplicitCode(state.tasks.map(r => r.task), nextTask.code, current.task.code);
      const container = this.parentRecord(nextTask.parent, state);
      nextTask.parent = container?.task.code ?? null;
      const baseDir = container?.path ?? this.directory;
      const rawMeta = serializeMeta(nextTask);
      const body = nextTask.body;
      const save = async (path: string) => {
        if (changes.body !== undefined) {
          const readmePath = join(path, TASK_README_FILE);
          if (body.length === 0) {
            await unlink(readmePath).catch(error => { if (fileErrorCode(error) !== 'ENOENT') throw error; });
          } else {
            await atomicWrite(readmePath, body);
          }
        }
        await atomicWrite(join(path, TASK_META_FILE), rawMeta);
      };
      let dirPath = current.path;
      // Editing a legacy in-place archive must not implicitly move it.
      if (changes.archived === true) {
        if (within(current.path, baseDir)) throw new TaskError('invalid_parent', 'A task folder cannot move inside itself.');
        nextTask.parent = null;
        const name = changes.title === undefined ? basename(current.path) : taskFolderName(nextTask.title);
        await this.releaseSubtree(state, current, rows, async () => {
          dirPath = await this.moveAside(current.path, ARCHIVED_DIRECTORY, name, nextTask.code);
          try { await save(dirPath); }
          catch (error) {
            if (!(await exists(current.path))) await rename(dirPath, current.path);
            throw error;
          }
        });
        return { task: { ...nextTask, title: basename(dirPath) }, path: dirPath, version: versionOf(dirPath, null, rawMeta, body) };
      }
      if (baseDir !== dirname(current.path) || nextTask.title !== current.task.title) {
        dirPath = await this.placeFolder(current.path, nextTask.title, nextTask.code, baseDir);
      }
      await save(dirPath);
      const updated: TaskRecord = {
        task: { ...nextTask, title: basename(dirPath) },
        version: versionOf(dirPath, nextTask.parent, rawMeta, body),
        path: dirPath,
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
        if (items?.some(item => taskCodeKey(item.taskId) === from)) {
          data[key] = items.map(item => (taskCodeKey(item.taskId) === from ? { ...item, taskId: nextTask.code } : item));
          await writeJson(join(this.localDirectory, 'bindings.json'), data);
        }
      }
      return updated;
    });
  }
  remove(code: string, expectedVersion: string): Promise<string[]> {
    return this.mutate(async rows => {
      const state = await this.scan();
      let root: TaskRecord;
      try { root = this.current(state, code, expectedVersion); }
      catch (error) {
        if (!(error instanceof TaskError) || error.code !== 'not_found' || state.diagnostics.length) throw error;
        // A retry can arrive after the directory moved but before binding cleanup.
        if (rows) delete rows[taskCodeKey(code)];
        else await this.dropBindings(new Set([code]));
        return [code];
      }
      return this.releaseSubtree(state, root, rows, async () => {
        await this.moveAside(root.path, DELETED_DIRECTORY, basename(root.path), root.task.code);
      });
    });
  }
  private async releaseSubtree(state: State, root: TaskRecord, rows: MainSessions | undefined, move: () => Promise<void>): Promise<string[]> {
    if (state.diagnostics.length) throw new TaskError('invalid_structure', 'Resolve task diagnostics before moving a subtree.', { diagnostics: state.diagnostics });
    const subtree = state.tasks.filter(record => within(root.path, record.path));
    const doomed = new Set(subtree.map(({ task }) => task.code));
    const keys = new Set([...doomed].map(taskCodeKey));
    if (keys.size !== subtree.length || state.tasks.some(r => !within(root.path, r.path) && keys.has(taskCodeKey(r.task.code)))) {
      throw new TaskError('duplicate_code', 'Resolve duplicate task codes before moving a subtree.');
    }
    const commit = async () => {
      const latest = await this.readFolderRecord(root.path, root.task.parent);
      if (latest.version !== root.version) throw new TaskError('version_conflict', 'Task changed during move.');
      await move();
    };
    if (rows) {
      await commit();
      for (const key of keys) delete rows[key];
    } else await this.dropBindings(doomed, commit);
    return [...doomed];
  }
  private async moveAside(path: string, directory: typeof DELETED_DIRECTORY | typeof ARCHIVED_DIRECTORY, name: string, code: string): Promise<string> {
    const root = join(this.directory, directory);
    await mkdir(root, { recursive: true, mode: 0o700 });
    if (!(await lstat(root)).isDirectory()) throw new TaskError('invalid_structure', `${directory}/ must be a real directory.`);
    for (const candidate of [name, `${name}--${code}`, `${name}--${code}-${randomBytes(2).toString('hex')}`]) {
      const target = join(root, candidate);
      if (await exists(target)) continue;
      await rename(path, target);
      return target;
    }
    throw new TaskError(directory === DELETED_DIRECTORY ? 'trash_unavailable' : 'archive_unavailable', `Could not find a free name under ${directory}/.`);
  }
  /** Stable partition key for local state tied to the current task directory. */
  homeKey(): string { return this.directory ? this.bindingKey() : ''; }
  private bindingKey(): string { return hash(this.directory); }
  /** Profile-local legacy storage. Shared hosts never open this file. */
  private async bindingData(): Promise<BindingData> {
    const data = await json(join(this.localDirectory, 'bindings.json')) ?? {};
    if (!object(data)) throw new TaskError('invalid_local_data', 'Bindings must be a JSON object.');
    for (const [key, items] of Object.entries(data)) {
      if (!/^[a-f0-9]{64}$/.test(key) || !Array.isArray(items) || items.some(item => !object(item)
        || typeof item.taskId !== 'string' || !isValidTaskCode(item.taskId) || typeof item.sessionId !== 'string'
        || !item.sessionId.trim() || typeof item.createdAt !== 'string'
        || (item.lastOpenedAt !== undefined && typeof item.lastOpenedAt !== 'string'))) {
        throw new TaskError('invalid_local_data', 'Invalid session bindings.');
      }
    }
    return data as BindingData;
  }
  mainSessions(code?: string): Promise<MainSessionBinding[]> {
    return serialized(async () => {
      await this.prepare();
      if (!this.shared || !this.directory) return [];
      if (code !== undefined) validateTaskCode(code);
      const rows = decodeBindings(await json(this.shared.path))[this.directory];
      if (!rows) return [];
      const result: MainSessionBinding[] = [];
      const seen = new Set<string>();
      for (const { task } of (await this.scan()).tasks) {
        const key = taskCodeKey(task.code);
        if (code !== undefined && key !== taskCodeKey(code)) continue;
        const row = rows[key];
        if (!row) continue;
        if (seen.has(key)) throw new TaskError('duplicate_code', `任务代号 ${key} 重复。`);
        seen.add(key);
        if (!task.archived) result.push({ code: task.code, ...row, local: isLocal(this.shared.host, row) });
      }
      return result;
    });
  }
  async mainTaskCode(id: string): Promise<string | undefined> {
    assertSessionId(id);
    return (await this.mainSessions()).find(row => row.local && row.sessionId === id)?.code;
  }
  bindMain(code: string, sessionId: string, canReplace?: (row: MainSessionBinding) => boolean): Promise<void> {
    return this.mutate(async rows => {
      if (!rows || !this.shared) throw new TaskError('invalid_settings', 'Main session storage is unavailable.');
      assertSessionId(sessionId);
      const { task } = taskByCode((await this.scan()).tasks, code);
      if (task.archived) throw new TaskError('task_archived', '已归档任务不能关联主会话。');
      const key = taskCodeKey(code);
      const { host } = this.shared;
      const previous = rows[key];
      if (previous && canReplace && !canReplace({ code, ...previous, local: isLocal(host, previous) })) {
        throw new TaskError('access_denied', '没有权限更换此任务的主会话。');
      }
      for (const [other, row] of Object.entries(rows)) {
        if (other !== key && isLocal(host, row) && row.sessionId === sessionId) delete rows[other];
      }
      rows[key] = { ...host, sessionId };
    });
  }
  unbindMain(code: string, sessionId: string): Promise<void> {
    return this.mutate(async rows => {
      if (!rows || !this.shared) throw new TaskError('invalid_settings', 'Main session storage is unavailable.');
      validateTaskCode(code); assertSessionId(sessionId);
      const key = taskCodeKey(code);
      const row = rows[key];
      if (row?.sessionId === sessionId && isLocal(this.shared.host, row)) delete rows[key];
    });
  }

  // The independent AGY sidecar keeps its profile-local list.
  private async dropBindings(tasks: Set<string>, commit?: () => Promise<void>): Promise<void> {
    const doomedKeys = new Set([...tasks].map(taskCodeKey));
    const data = await this.bindingData(); const key = this.bindingKey();
    data[key] = (data[key] ?? []).filter(binding => !doomedKeys.has(taskCodeKey(binding.taskId)));
    await commit?.();
    await writeJson(join(this.localDirectory, 'bindings.json'), data);
  }
  bindings(taskId?: string): Promise<TaskSessionBinding[]> {
    return serialized(async () => {
      await this.prepare(); if (!this.directory) return [];
      if (taskId !== undefined) validateTaskCode(taskId);
      const targetKey = taskId !== undefined ? taskCodeKey(taskId) : undefined;
      return ((await this.bindingData())[this.bindingKey()] ?? []).filter(
        item => targetKey === undefined || taskCodeKey(item.taskId) === targetKey,
      );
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
      await this.prepare();
      taskId = this.current(await this.scan(), taskId).task.code; assertSessionId(id);
      const data = await this.bindingData(); const key = this.bindingKey(); const items = data[key] ?? [];
      const previous = items.find(item => item.sessionId === id);
      if (previous && taskCodeKey(previous.taskId) === taskCodeKey(taskId) && previous.taskId === taskId) return;
      data[key] = [...items.filter(item => item.sessionId !== id), { taskId, sessionId: id, createdAt: new Date().toISOString() }];
      await writeJson(join(this.localDirectory, 'bindings.json'), data); this.notify();
    });
  }
  unbind(taskId: string, id: string): Promise<void> {
    return serialized(async () => {
      await this.prepare(); this.configured(); validateTaskCode(taskId); assertSessionId(id);
      const targetKey = taskCodeKey(taskId);
      const data = await this.bindingData(); const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter(item => taskCodeKey(item.taskId) !== targetKey || item.sessionId !== id);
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
  attachment(code: string, href: string): Promise<Attachment> {
    return serialized(async () => {
      await this.prepare(); const task = this.current(await this.scan(), code);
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
