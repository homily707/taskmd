import type { Task, TaskRecord } from '../types.js';
import { compareTasks } from './shared.js';

/** Archived ancestors hide their whole branch, including during search. */
export function outlineRows(
  records: TaskRecord[],
  collapsed = new Set<string>(),
  showArchived = false,
  query = '',
  options: { matcher?(task: Task, code: string): boolean } = {},
) {
  const tasks = records.map(record => record.task);
  const byCode = new Map(tasks.map(task => [task.code, task]));
  const visible = tasks.filter(task => {
    const seen = new Set<string>();
    let cursor: Task | undefined = task;
    while (cursor && !seen.has(cursor.code)) {
      if (!showArchived && cursor.archived) return false;
      seen.add(cursor.code); cursor = cursor.parent ? byCode.get(cursor.parent) : undefined;
    }
    return true;
  });
  const matching = new Set<string>();
  const needle = query.trim().toLocaleLowerCase();
  const matches = options.matcher ?? ((task: Task, code: string) =>
    `${code} ${task.title}`.toLocaleLowerCase().includes(needle));
  for (const task of visible) if (matches(task, task.code)) {
    let cursor: Task | undefined = task;
    while (cursor && !matching.has(cursor.code)) { matching.add(cursor.code); cursor = cursor.parent ? byCode.get(cursor.parent) : undefined; }
  }
  const children = new Map<string | null, Task[]>();
  for (const task of visible) if (matching.has(task.code)) {
    const parent = task.parent && byCode.has(task.parent) ? task.parent : null;
    children.set(parent, [...children.get(parent) ?? [], task]);
  }
  const rows: { task: Task; code: string; depth: number; hasChildren: boolean }[] = [];
  const visited = new Set<string>();
  const visit = (parent: string | null, depth: number) => {
    for (const task of (children.get(parent) ?? []).sort(compareTasks)) {
      if (visited.has(task.code)) continue;
      visited.add(task.code); rows.push({ task, code: task.code, depth, hasChildren: !!children.get(task.code)?.length });
      if (query || !collapsed.has(task.code)) visit(task.code, depth + 1);
    }
  };
  visit(null, 0);
  return rows;
}

/** One file update moves a sibling; no multi-file transaction is necessary. */
export function movedOrder(tasks: Task[], code: string, direction: -1 | 1): number | undefined {
  const current = tasks.find(task => task.code === code);
  if (!current) return;
  const siblings = tasks.filter(task => task.parent === current.parent).sort(compareTasks);
  const index = siblings.findIndex(task => task.code === code);
  const target = index + direction;
  if (target < 0 || target >= siblings.length) return;
  const adjacent = siblings[target]!;
  const outer = siblings[target + direction];
  if (!outer) return adjacent.order + direction;
  const value = adjacent.order + (outer.order - adjacent.order) / 2;
  if (value === adjacent.order || value === outer.order) throw new Error('相邻任务排序值重合，请在任务设置中调整排序值。');
  return value;
}
