import { TaskError, type Task, type TaskRecord } from '../types.js';

export const TASK_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,23}$/;

export function normalizeTaskCode(value: string): string {
  return value.trim();
}

export function taskCodeKey(code: string): string {
  return code.trim().toUpperCase();
}

export function isValidTaskCode(code: string): boolean {
  return TASK_CODE_PATTERN.test(code.trim());
}

/** Only an explicit, unique code can identify a task outside the editor. */
export function taskByCode(records: readonly TaskRecord[], code: string): TaskRecord {
  validateTaskCode(code);
  const key = taskCodeKey(code);
  const matches = records.filter(({ task }) => taskCodeKey(task.code) === key);
  if (!matches.length) throw new TaskError('task_not_found', `没有代号为 ${code} 的任务。`);
  if (matches.length > 1) throw new TaskError('duplicate_code', `任务代号 ${code} 重复。`);
  return matches[0];
}

export function validateTaskCode(code: unknown): asserts code is string {
  if (typeof code !== 'string' || !isValidTaskCode(code)) {
    throw new TaskError(
      'invalid_document',
      'Task code must be 1–24 characters of letters, digits, ".", "_" or "-", starting with a letter or digit.',
    );
  }
}

export function nextTopLevelCode(usedKeys: ReadonlySet<string>): string {
  let n = 1;
  while (usedKeys.has(`T${n}`)) n += 1;
  return `T${n}`;
}

export function nextChildCode(parentCode: string, usedKeys: ReadonlySet<string>): string {
  const prefix = parentCode.trim();
  let n = 1;
  while (usedKeys.has(taskCodeKey(`${prefix}.${n}`))) n += 1;
  return `${prefix}.${n}`;
}

/** Legacy adapter lookup. Stored codes are never synthesized while reading. */
export function resolveTaskCodes(tasks: readonly Task[]): Map<string, string> {
  return new Map(tasks.map(task => [task.code, task.code]));
}

export function assertUniqueExplicitCode(
  tasks: readonly Task[],
  code: string,
  previousCode?: string,
): void {
  const key = taskCodeKey(code);
  const conflict = tasks.find(
    task => task.code !== previousCode && taskCodeKey(task.code) === key,
  );
  if (conflict) {
    throw new TaskError('duplicate_code', `Task code ${code} is already used by ${conflict.title}.`);
  }
}

export function allocateCodeForCreate(
  tasks: readonly Task[],
  parentCode: string | null,
  requestedCode?: string,
): string {
  if (requestedCode !== undefined && requestedCode.trim() !== '') {
    validateTaskCode(requestedCode);
    const normalized = normalizeTaskCode(requestedCode);
    assertUniqueExplicitCode(tasks, normalized);
    return normalized;
  }
  const usedKeys = new Set(tasks.map(task => taskCodeKey(task.code)));
  if (parentCode) {
    const child = nextChildCode(parentCode, usedKeys);
    if (isValidTaskCode(child)) return child;
  }
  return nextTopLevelCode(usedKeys);
}
