import { TaskError, type Task } from '../types.js';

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

export function validateTaskCode(code: unknown): asserts code is string {
  if (typeof code !== 'string' || !isValidTaskCode(code)) {
    throw new TaskError(
      'invalid_document',
      'Task code must be 1–24 characters of letters, digits, ".", "_" or "-", starting with a letter or digit.',
    );
  }
}

function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function compareTasksForCode(a: Task, b: Task): number {
  return a.order - b.order || compareStrings(a.title, b.title) || compareStrings(a.id, b.id);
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

/**
 * Resolve the effective, globally unique short code for every task.
 * Explicit codes persisted in `.task.json` always take precedence; tasks
 * without an explicit code receive a deterministic top-down fallback
 * (`T1`, `T2`, ... for top-level tasks and `<parentCode>.1`, `<parentCode>.2`, ...
 * for children) without writing to disk during read-only scans.
 */
export function resolveTaskCodes(tasks: readonly Task[]): Map<string, string> {
  const sorted = [...tasks].sort(compareTasksForCode);
  const byId = new Map(sorted.map(task => [task.id, task]));
  const resolved = new Map<string, string>();
  const usedKeys = new Set<string>();

  for (const task of sorted) {
    if (typeof task.code === 'string' && isValidTaskCode(task.code)) {
      const normalized = normalizeTaskCode(task.code);
      resolved.set(task.id, normalized);
      usedKeys.add(taskCodeKey(normalized));
    }
  }

  const children = new Map<string | null, Task[]>();
  for (const task of sorted) {
    const parentId = task.parent && byId.has(task.parent) ? task.parent : null;
    const list = children.get(parentId);
    if (list) list.push(task);
    else children.set(parentId, [task]);
  }

  const visited = new Set<string>();
  const visit = (parentId: string | null) => {
    for (const task of children.get(parentId) ?? []) {
      if (visited.has(task.id)) continue;
      visited.add(task.id);
      if (!resolved.has(task.id)) {
        const parentCode = parentId !== null ? resolved.get(parentId) : undefined;
        const allocated = parentCode
          ? nextChildCode(parentCode, usedKeys)
          : nextTopLevelCode(usedKeys);
        resolved.set(task.id, allocated);
        usedKeys.add(taskCodeKey(allocated));
      }
      visit(task.id);
    }
  };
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

export function assertUniqueExplicitCode(
  tasks: readonly Task[],
  code: string,
  excludeTaskId?: string,
): void {
  const key = taskCodeKey(code);
  const conflict = tasks.find(
    task => task.id !== excludeTaskId && typeof task.code === 'string' && taskCodeKey(task.code) === key,
  );
  if (conflict) {
    throw new TaskError('duplicate_code', `Task code ${code} is already used by ${conflict.title}.`);
  }
}

export function allocateCodeForCreate(
  tasks: readonly Task[],
  parentId: string | null,
  requestedCode?: string,
): string {
  if (requestedCode !== undefined && requestedCode.trim() !== '') {
    validateTaskCode(requestedCode);
    const normalized = normalizeTaskCode(requestedCode);
    assertUniqueExplicitCode(tasks, normalized);
    return normalized;
  }
  const resolved = resolveTaskCodes(tasks);
  const usedKeys = new Set([...resolved.values()].map(taskCodeKey));
  const parentCode = parentId !== null ? resolved.get(parentId) : undefined;
  return parentCode ? nextChildCode(parentCode, usedKeys) : nextTopLevelCode(usedKeys);
}
