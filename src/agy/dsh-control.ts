import { execFile } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { request } from 'node:http';
import { homedir } from 'node:os';
import { join } from 'node:path';
import {
  buildDshSessionRecap,
  dshSessionKey,
  normalizeDshPendingKind,
  type DshProfileStatus,
  type DshSessionRecap,
  type DshSessionSummary,
  type DshSnapshot,
  type RawDshMessagesResponse,
} from './dsh-ref.js';

export interface DshSocketTarget {
  profile: string;
  socketPath: string;
}

export interface DshOpenResult {
  opened: boolean;
  app?: string;
  message?: string;
}

export interface DshControlClient {
  snapshot(): Promise<DshSnapshot>;
  open(profile: string, sessionId: string): Promise<DshOpenResult>;
  preview(profile: string, sessionId: string, options?: { turns?: number }): Promise<DshSessionRecap>;
}

interface RawDshSession {
  sessionId?: unknown;
  taskCode?: unknown;
  taskId?: unknown;
  title?: unknown;
  cwd?: unknown;
  model?: unknown;
  reasoningEffort?: unknown;
  updatedAt?: unknown;
  live?: unknown;
  blank?: unknown;
  archived?: unknown;
  state?: unknown;
  pendingKind?: unknown;
  interaction?: unknown;
}

const PREFERRED_PROFILE_ORDER = ['web', 'desktop'] as const;

function compareProfiles(a: string, b: string): number {
  const ia = PREFERRED_PROFILE_ORDER.indexOf(a as (typeof PREFERRED_PROFILE_ORDER)[number]);
  const ib = PREFERRED_PROFILE_ORDER.indexOf(b as (typeof PREFERRED_PROFILE_ORDER)[number]);
  if (ia !== -1 || ib !== -1) {
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  }
  return a.localeCompare(b);
}

export function discoverDshSockets(options?: {
  dshHome?: string;
  env?: NodeJS.ProcessEnv;
}): DshSocketTarget[] {
  const env = options?.env ?? process.env;
  const root = options?.dshHome ?? (env.DSH_HOME || join(homedir(), '.dsh'));
  const profilesDir = join(root, 'profiles');
  const seen = new Map<string, string>();

  const envProfile = env.DSH_PROFILE?.trim();
  const envProfileDir = env.DSH_PROFILE_DIR?.trim();
  if (envProfile && envProfileDir) {
    const socketPath = join(envProfileDir, 'data', 'taskmd', 'control.sock');
    if (existsSync(socketPath)) {
      seen.set(envProfile, socketPath);
    }
  }

  try {
    const entries = readdirSync(profilesDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
      if (seen.has(entry.name)) continue;
      const socketPath = join(profilesDir, entry.name, 'data', 'taskmd', 'control.sock');
      if (existsSync(socketPath)) {
        seen.set(entry.name, socketPath);
      }
    }
  } catch {
    // ~/.dsh/profiles may not exist when DSH is not installed.
  }

  return [...seen.entries()]
    .sort(([a], [b]) => compareProfiles(a, b))
    .map(([profile, socketPath]) => ({ profile, socketPath }));
}

export function requestUnixJson<T>(
  socketPath: string,
  path: string,
  timeoutMs = 1800,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const req = request({ socketPath, path, method: 'GET' }, res => {
      const chunks: Buffer[] = [];
      res.on('data', chunk => chunks.push(chunk as Buffer));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        let parsed: unknown;
        try {
          parsed = raw ? JSON.parse(raw) : {};
        } catch {
          reject(new Error(`Invalid JSON from DSH control socket (${res.statusCode ?? 0})`));
          return;
        }
        const status = res.statusCode ?? 0;
        if (status >= 200 && status < 300) {
          resolve(parsed as T);
          return;
        }
        const err = (parsed as { error?: { message?: string } })?.error?.message;
        reject(new Error(err || `DSH control socket HTTP ${status}`));
      });
    });
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error('DSH control socket request timed out.'));
    });
    req.on('error', reject);
    req.end();
  });
}

function mapRawDshSession(profile: string, raw: RawDshSession): DshSessionSummary | undefined {
  if (raw.archived === true) return undefined;
  const sessionId = typeof raw.sessionId === 'string' ? raw.sessionId.trim() : '';
  if (!sessionId) return undefined;
  const state = typeof raw.state === 'string' ? raw.state.trim() : 'idle';
  const rawInteraction = raw.interaction && typeof raw.interaction === 'object'
    ? raw.interaction as { kind?: unknown; summary?: unknown }
    : undefined;
  const pendingKindRaw = typeof raw.pendingKind === 'string' && raw.pendingKind.trim()
    ? raw.pendingKind.trim()
    : (typeof rawInteraction?.kind === 'string' && rawInteraction.kind.trim() ? rawInteraction.kind.trim() : undefined);
  const pending = normalizeDshPendingKind(
    pendingKindRaw || (state.startsWith('needs_') ? state.slice('needs_'.length) : undefined),
  );
  const summary = typeof rawInteraction?.summary === 'string' && rawInteraction.summary.trim()
    ? rawInteraction.summary.trim()
    : undefined;
  const interaction = pendingKindRaw || summary
    ? { kind: pendingKindRaw ?? pending ?? 'question', summary: summary ?? '' }
    : undefined;
  const updatedAt = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : undefined;
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : undefined;
  const taskId = typeof raw.taskCode === 'string' && raw.taskCode.trim()
    ? raw.taskCode.trim()
    : (typeof raw.taskId === 'string' && raw.taskId.trim() ? raw.taskId.trim() : undefined);
  const cwd = typeof raw.cwd === 'string' && raw.cwd.trim() ? raw.cwd.trim() : undefined;
  const model = typeof raw.model === 'string' && raw.model.trim() ? raw.model.trim() : undefined;
  const reasoningEffort = typeof raw.reasoningEffort === 'string' && raw.reasoningEffort.trim()
    ? raw.reasoningEffort.trim()
    : undefined;

  return {
    key: dshSessionKey(profile, sessionId),
    profile,
    sessionId,
    ...(taskId ? { taskId } : {}),
    ...(title ? { title } : {}),
    ...(cwd ? { cwd } : {}),
    ...(model ? { model } : {}),
    ...(reasoningEffort ? { reasoningEffort } : {}),
    ...(updatedAt !== undefined ? { updatedAt } : {}),
    live: Boolean(raw.live),
    running: state === 'running',
    ...(raw.blank === true ? { blank: true } : {}),
    ...(pending ? { pending } : {}),
    ...(pendingKindRaw ? { pendingKind: pendingKindRaw } : {}),
    ...(interaction ? { interaction } : {}),
    state,
  };
}

function findDesktopAppPath(): string | undefined {
  if (process.platform !== 'darwin') return undefined;
  const candidates = [
    '/Applications/DeepSeek Harness.app',
    join(homedir(), 'Applications', 'DeepSeek Harness.app'),
  ];
  return candidates.find(candidate => existsSync(candidate));
}

export async function openDshApplication(profile: string, _sessionId: string): Promise<DshOpenResult> {
  if (profile === 'desktop' && process.platform === 'darwin') {
    const appPath = findDesktopAppPath();
    if (appPath) {
      try {
        await new Promise<void>((resolve, reject) => {
          execFile('open', ['-a', appPath], { timeout: 3000 }, error => {
            if (error) reject(error);
            else resolve();
          });
        });
        return { opened: true, app: 'DeepSeek Harness' };
      } catch {
        // Fall through to manual copy guidance.
      }
    }
  }
  return {
    opened: false,
    message: profile === 'web'
      ? '请切到 DSH Web 窗口处理该会话（会话 ID 已准备复制）。'
      : `请切到 DSH (${profile}) 窗口处理该会话。`,
  };
}

export function createDshControlClient(options?: {
  dshHome?: string;
  env?: NodeJS.ProcessEnv;
  timeoutMs?: number;
  discover?: () => DshSocketTarget[];
  fetchSessions?: (socketPath: string) => Promise<{ sessions?: RawDshSession[] }>;
  fetchMessages?: (socketPath: string, sessionId: string, fetchTurns: number) => Promise<RawDshMessagesResponse>;
  openApp?: (profile: string, sessionId: string) => Promise<DshOpenResult>;
}): DshControlClient {
  const timeoutMs = options?.timeoutMs ?? 1800;
  const discover = options?.discover ?? (() => discoverDshSockets({ dshHome: options?.dshHome, env: options?.env }));
  const fetchSessions = options?.fetchSessions ?? (socketPath => requestUnixJson<{ sessions?: RawDshSession[] }>(socketPath, '/v1/sessions', timeoutMs));
  const fetchMessages = options?.fetchMessages ?? ((socketPath, sessionId, fetchTurns) => {
    const query = new URLSearchParams({
      scope: 'tail',
      n: String(fetchTurns),
      view: 'compact',
      maxChars: '160',
    });
    const path = `/v1/sessions/${encodeURIComponent(sessionId)}/messages?${query.toString()}`;
    return requestUnixJson<RawDshMessagesResponse>(socketPath, path, Math.max(timeoutMs, 5000));
  });
  const openApp = options?.openApp ?? openDshApplication;

  return {
    async snapshot(): Promise<DshSnapshot> {
      const targets = discover();
      const checkedAt = Date.now();
      if (!targets.length) {
        return { online: false, profiles: [], sessions: [], checkedAt };
      }

      const settled = await Promise.all(
        targets.map(async target => {
          try {
            const payload = await fetchSessions(target.socketPath);
            const rawList = Array.isArray(payload?.sessions) ? payload.sessions : [];
            const sessions = rawList
              .map(item => mapRawDshSession(target.profile, item))
              .filter((item): item is DshSessionSummary => Boolean(item));
            return {
              profile: { profile: target.profile, online: true } as DshProfileStatus,
              sessions,
            };
          } catch (error) {
            const code = (error as NodeJS.ErrnoException)?.code;
            const isOffline = code === 'ENOENT' || code === 'ECONNREFUSED';
            return {
              profile: {
                profile: target.profile,
                online: false,
                ...(isOffline ? {} : { error: error instanceof Error ? error.message : String(error) }),
              } as DshProfileStatus,
              sessions: [] as DshSessionSummary[],
            };
          }
        }),
      );

      const profiles: DshProfileStatus[] = [];
      const sessions: DshSessionSummary[] = [];
      for (const item of settled) {
        if (item.profile.online || item.profile.error) {
          profiles.push(item.profile);
        }
        sessions.push(...item.sessions);
      }

      const online = profiles.some(item => item.online);
      return { online, profiles, sessions, checkedAt };
    },

    open(profile: string, sessionId: string): Promise<DshOpenResult> {
      return openApp(profile, sessionId);
    },

    async preview(profile: string, sessionId: string, previewOptions?: { turns?: number }): Promise<DshSessionRecap> {
      const requestedTurns = Math.max(1, Math.min(12, Math.floor(previewOptions?.turns ?? 3) || 3));
      const target = discover().find(item => item.profile === profile);
      if (!target) {
        throw new Error(`DSH (${profile}) 未运行或未启用控制接口。`);
      }
      const raw = await fetchMessages(target.socketPath, sessionId, requestedTurns + 1);
      return buildDshSessionRecap(profile, sessionId, raw, requestedTurns);
    },
  };
}
