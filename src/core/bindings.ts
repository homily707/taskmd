import { randomBytes } from 'node:crypto';
import { mkdir, readdir, rename, rmdir } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { TaskError, type MainSession } from '../types.js';
import { isValidTaskCode, taskCodeKey } from './codes.js';

export type BindingHost = Pick<MainSession, 'runtime' | 'profile'>;
export type MainSessions = Record<string, MainSession>;
type BindingData = Record<string, MainSessions>;

function validName(value: unknown): value is string {
  return typeof value === 'string' && !!value.trim() && value.length <= 500 && !value.includes('\0');
}
export function assertSessionId(value: unknown): asserts value is string {
  if (!validName(value)) throw new TaskError('invalid_session', 'Session ID must be a nonempty string of at most 500 characters.');
}
function validHost(runtime: unknown, profile: unknown): boolean {
  return runtime === 'dsh' ? validName(profile) : runtime === 'agy' && (profile === undefined || validName(profile));
}
export function bindingHost(runtime: BindingHost['runtime'], profile?: string): BindingHost {
  if (!validHost(runtime, profile)) {
    throw new TaskError('invalid_settings', 'Invalid binding runtime or profile. DSH requires a profile.');
  }
  return profile === undefined ? { runtime } : { runtime, profile };
}
export function isLocal(host: BindingHost, row: MainSession): boolean {
  return row.runtime === host.runtime && row.profile === host.profile;
}
function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** Each canonical task directory has its own code → session map. */
export function decodeBindings(value: unknown): BindingData {
  if (value === undefined) return {};
  const invalid = () => new TaskError('invalid_local_data', 'Invalid main session bindings.');
  if (!object(value)) throw invalid();
  for (const [directory, rows] of Object.entries(value)) {
    if (!isAbsolute(directory) || !object(rows)) throw invalid();
    const sessions = new Set<string>();
    for (const [key, row] of Object.entries(rows)) {
      if (!isValidTaskCode(key) || key !== taskCodeKey(key) || !object(row)
        || !validHost(row.runtime, row.profile) || !validName(row.sessionId)
        || Object.keys(row).some(k => !['runtime', 'profile', 'sessionId'].includes(k))) throw invalid();
      const session = JSON.stringify([row.runtime, row.profile, row.sessionId]);
      if (sessions.has(session)) throw invalid();
      sessions.add(session);
    }
  }
  return value as BindingData;
}

function errno(error: unknown): string | undefined { return (error as NodeJS.ErrnoException)?.code; }

// Only remove this owner's unique marker. A racing reaper cannot remove a new
// owner's marker, and rmdir cannot remove a newly published non-empty lock.
async function release(directory: string, marker?: string): Promise<void> {
  if (marker) {
    try { await rmdir(join(directory, marker)); }
    catch (error) { if (errno(error) !== 'ENOENT') throw error; }
  }
  try { await rmdir(directory); }
  catch (error) { if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(errno(error) ?? '')) throw error; }
}

async function recover(lock: string): Promise<void> {
  let names: string[];
  try { names = await readdir(lock); }
  catch (error) { if (errno(error) === 'ENOENT') return; throw error; }
  if (!names.length) return release(lock); // The owner exited between the two rmdir calls.
  if (names.length !== 1 || !/^[1-9]\d{0,9}\.[a-f0-9]{16}$/.test(names[0])) {
    throw new TaskError('invalid_local_data', 'Invalid main session lock.');
  }
  const [pid] = names[0].split('.');
  try { process.kill(Number(pid), 0); }
  catch (error) {
    if (errno(error) === 'ESRCH') await release(lock, names[0]);
    else if (errno(error) !== 'EPERM') throw error;
  }
}

/** Publish a nonempty directory in one rename. A slow or suspended live process
 * never loses ownership to a timeout. The lock covers every Home in the file. */
export async function withBindingLock<T>(directory: string, operation: () => Promise<T>): Promise<T> {
  const lock = join(directory, 'main-sessions.lock');
  const marker = `${process.pid}.${randomBytes(8).toString('hex')}`;
  let owned = join(directory, `.claim-${marker}`);
  await mkdir(join(owned, marker), { recursive: true, mode: 0o700 });
  try {
    const deadline = performance.now() + 15_000;
    for (;;) {
      try { await rename(owned, lock); owned = lock; break; }
      catch (error) {
        if (!['ENOTEMPTY', 'EEXIST', 'EPERM'].includes(errno(error) ?? '')) throw error;
        if (performance.now() >= deadline) throw new TaskError('binding_busy', '主会话关联正在更新，请稍后重试。');
        await recover(lock);
        await delay(12 + Math.random() * 28);
      }
    }
    return await operation();
  } finally { await release(owned, marker); }
}
