export type CollabActionId =
  | 'dual-design'
  | 'delegate-impl'
  | 'review-changes'
  | 'challenge-plan'
  | 'handoff';

export interface CollabActionItem {
  id: CollabActionId;
  label: string;
}

export const COLLAB_ACTIONS: readonly CollabActionItem[] = [
  { id: 'dual-design', label: '双方独立出方案' },
  { id: 'delegate-impl', label: '委派 DSH 实现' },
  { id: 'review-changes', label: '请 DSH 审查当前改动' },
  { id: 'challenge-plan', label: '请 DSH 反驳当前方案' },
  { id: 'handoff', label: '交接当前工作' },
] as const;

export function formatTaskPromptRef(input: { code?: string; title: string }): string {
  const title = input.title.trim();
  const code = input.code?.trim();
  if (code && title) return `${code}（${title}）`;
  if (code) return code;
  return `「${title}」`;
}

export function buildCollabPrompt(
  action: CollabActionId,
  task: { code?: string; title: string },
): string {
  const ref = formatTaskPromptRef(task);
  switch (action) {
    case 'dual-design':
      return `使用 dsh-collab 技能，围绕任务 ${ref}，采用双脑独立设计：由 AGY 子 Agent 与 DSH 分别独立提出方案，完成后对比双方的设计、风险与盲区，给出融合建议。`;
    case 'delegate-impl':
      return `使用 dsh-collab 技能，围绕任务 ${ref}，先确认当前仓库分支与改动范围，再委派 DSH 完成实现；完成后审查 diff 与测试结果再汇报。`;
    case 'review-changes':
      return `使用 dsh-collab 技能，围绕任务 ${ref}，将当前工作区改动与背景交由 DSH 独立做代码审查，重点指出潜在 bug、边界条件和遗漏测试。`;
    case 'challenge-plan':
      return `使用 dsh-collab 技能，围绕任务 ${ref}，将当前方案交给 DSH 做反方评审，重点挑出隐含假设失效条件、风险和更简替代方案。`;
    case 'handoff':
      return `使用 dsh-collab 技能，围绕任务 ${ref}，整理当前进展、关键结论、未完成项与相关文件路径，交接给 DSH 继续推进。`;
  }
}
