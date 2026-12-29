import type { TaskSessionBinding } from '../types.js';
import type { SessionCapability, SessionStatus } from './port.js';
import { levelLabels, levelOf } from './agent-status.js';

export function localBinding(bindings: TaskSessionBinding[], sessionId: string) {
  return bindings.find(item => item.local !== false && item.sessionId === sessionId);
}

export function bindingHost(binding: TaskSessionBinding) {
  if (binding.runtime === 'agy') return 'AGY';
  return binding.profile ? `DSH · ${binding.profile}` : 'DSH';
}

/** An ID from another DSH profile may also exist in the local catalog. */
export function bindingStatus(binding: TaskSessionBinding, statuses: Map<string, SessionStatus>) {
  if (binding.local === false) return;
  const status = statuses.get(binding.sessionId);
  if (!status || status.sessionId !== binding.sessionId) return;
  if (status.source && status.source !== binding.runtime) return;
  if (status.profile && status.profile !== binding.profile) return;
  return status;
}

export function mainSession(binding: TaskSessionBinding | undefined, statuses: Map<string, SessionStatus>) {
  if (!binding) return;
  const status = bindingStatus(binding, statuses);
  const local = binding.local !== false;
  const level = !status ? (local ? 'missing' : 'remote') : status.archived ? 'archived' : status.missing ? 'missing' : levelOf(status);
  const label = level === 'remote' ? '其他端' : !status ? '不可达'
    : status.archived ? '已归档' : status.missing ? '已失效' : levelLabels[level];
  const canOpen = local && !!status && !status.archived && !status.missing;
  const host = bindingHost(binding);
  const hint = canOpen ? '打开主会话' : local ? '查看任务并重新指定主会话' : `查看任务，主会话在 ${host}`;
  return { binding, host, status, label, level, canOpen, hint };
}

/** A different profile may have taken over after the row rendered. */
export async function checkMainSession(sessions: SessionCapability, expected: TaskSessionBinding) {
  const current = (await sessions.list(expected.taskId)).find(item => item.taskId === expected.taskId);
  if (!current || current.local === false || expected.local === false || current.sessionId !== expected.sessionId
    || current.runtime !== expected.runtime || current.profile !== expected.profile) {
    throw new Error('主会话关联已变化，请查看最新的任务详情。');
  }
  if (!mainSession(current, sessions.statuses?.().get([current]) ?? new Map())?.canOpen) {
    throw new Error('主会话不可达，请重新指定。');
  }
}

export async function openMainSession(sessions: SessionCapability, expected: TaskSessionBinding) {
  if (sessions.openMain) return sessions.openMain(expected);
  await checkMainSession(sessions, expected);
  await sessions.open(expected.sessionId);
}
