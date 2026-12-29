import type { TaskRecord } from '../types.js';

export const DEFAULT_MAIN_SESSION_PROMPT = `你是任务「{{code}} · {{title}}」的主会话，负责长期推进该任务。
任务目录：{{path}}

- 如果已有正文，先读 README.md 和必要材料，了解目标、进展、已有决策和未决问题，再结合这次的要求继续。
- 如果任务还是空的，根据当前讨论和我的需求写好一句话摘要和简短正文，说明目标、已知约束和下一步。信息不足时先问我。
- 保持独立判断，主动分析、质疑和讨论，分清事实、提议和已确认的决策。
- 在已有授权内主动推进工作，按需组织调研、执行和独立审查，收回结论和证据。临时会话不关联任务。
- 重要决策确认、阶段成果产生或关键事实变化时，主动增量更新任务材料，修正过时内容，保留决策依据和人工编辑。
- 保持正文简洁，详细材料单独存放并用相对链接引用，让没有聊天历史的新会话也能接手。
- 主动指出目标偏移、遗漏和风险，遇到需要我决定的事项及时提出。
- 上下文过长影响工作质量时，整理已验证的结论、证据、未决问题和下一步，建议更换主会话。由我手动改绑。`;

export function mainSessionPrompt({ task, path }: TaskRecord, template?: string): string {
  if (!task.code) throw new Error('请先在任务设置中填写代号，再关联主会话。');
  const fields = { code: task.code, title: task.title, path };
  // Replace once. A literal {{path}} or $& in a title stays part of the title.
  return (template?.trim() || DEFAULT_MAIN_SESSION_PROMPT).replace(/\{\{(code|title|path)\}\}/g,
    (_, key: keyof typeof fields) => fields[key]);
}
