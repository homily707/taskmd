import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export interface AgyPrefs {
  autoOpenSidePanel: boolean;
}

export const DEFAULT_AGY_PREFS: AgyPrefs = {
  autoOpenSidePanel: false,
};

export interface AgyPrefsStore {
  get(): AgyPrefs;
  update(patch: unknown): Promise<AgyPrefs>;
}

export function normalizeAgyPrefs(raw: unknown, fallback: AgyPrefs = DEFAULT_AGY_PREFS): AgyPrefs {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const record = raw as Record<string, unknown>;
  return {
    autoOpenSidePanel: typeof record.autoOpenSidePanel === 'boolean'
      ? record.autoOpenSidePanel
      : fallback.autoOpenSidePanel,
  };
}

export function createAgyPrefsStore(dataDir?: string): AgyPrefsStore {
  const filePath = dataDir ? join(dataDir, 'agy-prefs.json') : undefined;
  let current: AgyPrefs = { ...DEFAULT_AGY_PREFS };

  if (filePath && existsSync(filePath)) {
    try {
      const text = readFileSync(filePath, 'utf8');
      current = normalizeAgyPrefs(JSON.parse(text));
    } catch {
      current = { ...DEFAULT_AGY_PREFS };
    }
  }

  return {
    get(): AgyPrefs {
      return { ...current };
    },
    async update(patch: unknown): Promise<AgyPrefs> {
      current = normalizeAgyPrefs(patch, current);
      if (filePath) {
        mkdirSync(dirname(filePath), { recursive: true });
        writeFileSync(filePath, `${JSON.stringify(current, null, 2)}\n`, 'utf8');
      }
      return { ...current };
    },
  };
}
