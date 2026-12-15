export type DshPendingKind = 'approval' | 'plan-review' | 'question';

export interface DshSessionInteraction {
  kind: string;
  summary: string;
}

export interface DshSessionSummary {
  /** Composite key unique across AGY and DSH profiles: `dsh:<profile>:<sessionId>`. */
  key: string;
  profile: string;
  sessionId: string;
  taskId?: string;
  title?: string;
  cwd?: string;
  model?: string;
  reasoningEffort?: string;
  updatedAt?: number;
  live: boolean;
  running: boolean;
  pending?: DshPendingKind;
  pendingKind?: string;
  interaction?: DshSessionInteraction;
  state: string;
}

export interface DshProfileStatus {
  profile: string;
  online: boolean;
  error?: string;
}

export interface DshSnapshot {
  online: boolean;
  profiles: DshProfileStatus[];
  sessions: DshSessionSummary[];
  checkedAt: number;
}

export const EMPTY_DSH_SNAPSHOT: DshSnapshot = {
  online: false,
  profiles: [],
  sessions: [],
  checkedAt: 0,
};

export function dshSessionKey(profile: string, sessionId: string): string {
  return `dsh:${profile}:${sessionId}`;
}

export function parseDshSessionKey(key: string): { profile: string; sessionId: string } | undefined {
  if (!key.startsWith('dsh:')) return undefined;
  const rest = key.slice(4);
  const sep = rest.indexOf(':');
  if (sep <= 0 || sep >= rest.length - 1) return undefined;
  return {
    profile: rest.slice(0, sep),
    sessionId: rest.slice(sep + 1),
  };
}

export function normalizeDshPendingKind(raw?: string | null): DshPendingKind | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase().replaceAll('_', '-');
  if (!normalized) return undefined;
  if (normalized === 'approval' || normalized.includes('approv')) return 'approval';
  if (normalized === 'plan-review' || normalized.includes('plan')) return 'plan-review';
  return 'question';
}

export function pendingKindLabel(kind?: DshPendingKind | string): string {
  const normalized = normalizeDshPendingKind(kind);
  if (normalized === 'approval') return '等待审批';
  if (normalized === 'plan-review') return '等待评审';
  if (normalized === 'question') return '等待回答';
  return '等你处理';
}

function sanitizeReferenceTitle(title?: string): string {
  if (!title) return '';
  const cleaned = title
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/["\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned.length > 48 ? `${cleaned.slice(0, 47).trimEnd()}…` : cleaned;
}

/**
 * Formats a compact, human-readable DSH session reference for the AGY composer.
 * Example: `@dsh-session(desktop, ses_123, "兼容性分析")`
 */
export function formatDshSessionReference(input: {
  profile: string;
  sessionId: string;
  title?: string;
}): string {
  const profile = input.profile.trim();
  const sessionId = input.sessionId.trim();
  const title = sanitizeReferenceTitle(input.title);
  return title
    ? `@dsh-session(${profile}, ${sessionId}, "${title}")`
    : `@dsh-session(${profile}, ${sessionId})`;
}
