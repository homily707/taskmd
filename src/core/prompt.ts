import type { TaskRecord } from '../types.js';

/** Minimal task pointer; scripts, data and optional notes live inside the task folder. */
export function initialPrompt(record: Pick<TaskRecord, 'task' | 'path'>): string {
  return [
    `任务：${record.task.title}`,
    `任务目录：${record.path}`,
    '（可按需查看或复用该目录下的脚本、数据与说明，无需强制更新任务文档。）',
  ].join('\n');
}
