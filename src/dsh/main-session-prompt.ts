import type { TaskRecord } from '../types.js';

export const DEFAULT_MAIN_SESSION_PROMPT = `你是任务「{{code}} · {{title}}」的主会话，负责协调推进和验收。
任务目录：{{path}}

先读任务材料，与我明确目标，独立判断并提出建议，重要取舍交给我。
在授权内主动委派调研、实现和验证，简单工作自行完成。跟进进展，核实证据，对结果负责。
新任务补齐摘要和正文，后续记录关键决策、成果和未决问题，方便交接。`;

export function mainSessionPrompt({ task, path }: TaskRecord, template?: string): string {
  if (!task.code) throw new Error('请先在任务设置中填写代号，再关联主会话。');
  const fields = { code: task.code, title: task.title, path };
  // Replace once. A literal {{path}} or $& in a title stays part of the title.
  return (template?.trim() || DEFAULT_MAIN_SESSION_PROMPT).replace(/\{\{(code|title|path)\}\}/g,
    (_, key: keyof typeof fields) => fields[key]);
}
