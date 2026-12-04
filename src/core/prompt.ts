import type { TaskRecord } from '../types.js';

/** The whole hand-off: point the Session at the task folder and let it read. */
export function initialPrompt(record: Pick<TaskRecord, 'task' | 'path'>): string {
  return `任务：${record.task.title}\n任务目录：${record.path}\n请先阅读该目录下的 README.md 与其中的材料。`;
}
