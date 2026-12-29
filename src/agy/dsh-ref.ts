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
  blank?: boolean;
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

export interface DshRecapTurn {
  userText?: string;
  assistantText: string;
  toolCount: number;
  lastSeq: number;
}

export interface DshSessionRecap {
  profile: string;
  sessionId: string;
  title?: string;
  taskId?: string;
  cwd?: string;
  model?: string;
  reasoningEffort?: string;
  lastSeq?: number;
  touchedFiles: string[];
  turns: DshRecapTurn[];
  requestedTurns: number;
  hasMore: boolean;
}

export interface RawDshHistoryRecord {
  seq?: unknown;
  role?: unknown;
  text?: unknown;
  tool?: unknown;
  truncated?: unknown;
}

export interface RawDshMessagesResponse {
  profile?: unknown;
  sessionId?: unknown;
  taskCode?: unknown;
  taskId?: unknown;
  title?: unknown;
  cwd?: unknown;
  model?: unknown;
  reasoningEffort?: unknown;
  lastSeq?: unknown;
  touchedFiles?: unknown;
  records?: unknown;
}

function isToolResultLine(text: string): boolean {
  return text === 'ok' || text === 'error' || text.startsWith('ok ') || text.startsWith('error ');
}

function cleanString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

/**
 * Turns a compact DSH history payload into a restrained recap grouped by turn.
 * Expects up to `requestedTurns + 1` turns from DSH so `hasMore` can be inferred accurately.
 */
export function buildDshSessionRecap(
  profile: string,
  sessionId: string,
  raw: RawDshMessagesResponse,
  requestedTurns: number,
): DshSessionRecap {
  const safeRequested = Math.max(1, Math.min(20, Math.floor(requestedTurns) || 3));
  const rawRecords = Array.isArray(raw.records) ? (raw.records as RawDshHistoryRecord[]) : [];

  interface DraftTurn {
    userText?: string;
    assistantParts: string[];
    toolCallCount: number;
    toolResultCount: number;
    lastSeq: number;
  }

  const drafts: DraftTurn[] = [];
  let current: DraftTurn | undefined;

  const ensureTurn = (seq: number): DraftTurn => {
    if (!current) {
      current = { assistantParts: [], toolCallCount: 0, toolResultCount: 0, lastSeq: seq };
      drafts.push(current);
    }
    return current;
  };

  for (const record of rawRecords) {
    if (!record || typeof record !== 'object') continue;
    const seq = typeof record.seq === 'number' && Number.isFinite(record.seq) ? record.seq : 0;
    const role = typeof record.role === 'string' ? record.role : '';
    const text = typeof record.text === 'string' ? record.text.trim() : '';

    if (role === 'user') {
      if (!text) continue;
      current = {
        userText: text,
        assistantParts: [],
        toolCallCount: 0,
        toolResultCount: 0,
        lastSeq: seq,
      };
      drafts.push(current);
      continue;
    }

    if (role === 'assistant') {
      if (!text) continue;
      const turn = ensureTurn(seq);
      turn.assistantParts.push(text);
      turn.lastSeq = Math.max(turn.lastSeq, seq);
      continue;
    }

    if (role === 'tool') {
      const turn = ensureTurn(seq);
      if (isToolResultLine(text)) turn.toolResultCount += 1;
      else turn.toolCallCount += 1;
      turn.lastSeq = Math.max(turn.lastSeq, seq);
    }
  }

  const nonEmptyTurns: DshRecapTurn[] = drafts
    .map(draft => ({
      ...(draft.userText ? { userText: draft.userText } : {}),
      assistantText: draft.assistantParts.join('\n\n'),
      toolCount: Math.max(draft.toolCallCount, draft.toolResultCount),
      lastSeq: draft.lastSeq,
    }))
    .filter(turn => Boolean(turn.assistantText || turn.userText));

  const hasMore = nonEmptyTurns.length > safeRequested;
  const turns = hasMore ? nonEmptyTurns.slice(-safeRequested) : nonEmptyTurns;

  const touchedFiles = Array.isArray(raw.touchedFiles)
    ? [...new Set(raw.touchedFiles.filter((item): item is string => typeof item === 'string' && Boolean(item.trim())).map(item => item.trim()))]
    : [];

  const lastSeq = typeof raw.lastSeq === 'number' && Number.isFinite(raw.lastSeq) ? raw.lastSeq : undefined;

  const taskId = cleanString(raw.taskCode) ?? cleanString(raw.taskId);
  return {
    profile: cleanString(raw.profile) ?? profile,
    sessionId: cleanString(raw.sessionId) ?? sessionId,
    ...(cleanString(raw.title) ? { title: cleanString(raw.title) } : {}),
    ...(taskId ? { taskId } : {}),
    ...(cleanString(raw.cwd) ? { cwd: cleanString(raw.cwd) } : {}),
    ...(cleanString(raw.model) ? { model: cleanString(raw.model) } : {}),
    ...(cleanString(raw.reasoningEffort) ? { reasoningEffort: cleanString(raw.reasoningEffort) } : {}),
    ...(lastSeq !== undefined ? { lastSeq } : {}),
    touchedFiles,
    turns,
    requestedTurns: safeRequested,
    hasMore,
  };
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
