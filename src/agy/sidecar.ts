import { execFile } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { machineBindingsDirectory, TaskFiles } from '../core/files.js';
import { mainSessionPrompt } from '../dsh/main-session-prompt.js';
import { TaskError, type CreateTaskInput, type HomeSettings, type TaskChanges, type TaskSessionBinding } from '../types.js';
import { startCdpComposerBridge, type ComposerInserter } from './cdp-composer.js';
import { createDshControlClient, type DshControlClient } from './dsh-control.js';
import { createConversationServiceClient, type ConversationServiceClient } from './ls.js';
import { createAgyPrefsStore, type AgyPrefs, type AgyPrefsStore } from './prefs.js';

export interface SidecarResponseLike {
  body: string | Uint8Array;
  contentType: string;
  status: number;
}

export interface SidecarAppLike {
  page(path: string, handler: () => SidecarResponseLike | Promise<SidecarResponseLike> | string | Promise<string>): void;
  api(path: string, handler: (data: Record<string, unknown>) => unknown | Promise<unknown>, method?: string): void;
  run(): Promise<unknown>;
  close(): Promise<void>;
}

export interface TaskmdSidecarOptions {
  files: TaskFiles;
  ls: ConversationServiceClient;
  dsh?: DshControlClient;
  projectId?: string;
  readAsset?: (relativePath: string) => Buffer | string;
  prefs?: AgyPrefsStore;
  onPrefsChanged?: (prefs: AgyPrefs) => void;
  insertIntoComposer?: ComposerInserter;
  revealPath?: (targetPath: string) => Promise<void>;
}

async function defaultRevealPath(targetPath: string): Promise<void> {
  if (process.platform === 'darwin') {
    await new Promise<void>((resolve, reject) => {
      execFile('open', ['-R', targetPath], { timeout: 3000 }, error => (error ? reject(error) : resolve()));
    });
    return;
  }
  if (process.platform === 'win32') {
    await new Promise<void>((resolve, reject) => {
      execFile('explorer', [`/select,${targetPath}`], { timeout: 3000 }, error => (error ? reject(error) : resolve()));
    });
    return;
  }
  await new Promise<void>((resolve, reject) => {
    execFile('xdg-open', [dirname(targetPath)], { timeout: 3000 }, error => (error ? reject(error) : resolve()));
  });
}

function errorPayload(error: unknown): SidecarResponseLike {
  if (error instanceof TaskError) {
    const status = error.code === 'version_conflict' ? 409
      : (error.code === 'not_found' || error.code === 'task_not_found') ? 404
        : 400;
    return {
      status,
      contentType: 'application/json',
      body: JSON.stringify({ error: error.message, code: error.code, details: error.details }),
    };
  }
  const message = error instanceof Error ? error.message : String(error);
  return {
    status: 500,
    contentType: 'application/json',
    body: JSON.stringify({ error: message }),
  };
}

function asString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TaskError('invalid_request', `${field} is required.`);
  }
  return value.trim();
}

function renderIndexHtml(): string {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Taskmd</title>
  <style>
    html, body, #root {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
  </style>
</head>
<body>
  <div id="root"><p style="padding:12px;font:13px/1.5 sans-serif;opacity:0.7">Loading Taskmd…</p></div>
  <script>
    window.addEventListener('error', function (event) {
      var root = document.getElementById('root');
      if (root && !root.dataset.mounted) {
        root.innerHTML = '<pre style="padding:12px;color:#d0453b;white-space:pre-wrap;font:12px/1.5 monospace">' +
          String(event.message || event.error || 'Unknown error') + '</pre>';
      }
    });
  </script>
  <script src="/preload.js"></script>
  <script src="/app.js"></script>
</body>
</html>`;
}

export function registerTaskmdSidecar(app: SidecarAppLike, options: TaskmdSidecarOptions): { bumpRevision(): void; dispose(): void } {
  const { files, ls } = options;
  const dsh = options.dsh ?? createDshControlClient();
  const prefs = options.prefs ?? createAgyPrefsStore();
  let revision = 1;
  const bumpRevision = () => { revision += 1; };
  const unsubscribe = files.subscribe(bumpRevision);
  const missedLookups = new Map<string, number>();

  const wrap = (handler: (data: Record<string, unknown>) => Promise<unknown>) => async (data: Record<string, unknown>) => {
    try {
      return await handler(data);
    } catch (error) {
      return errorPayload(error);
    }
  };

  app.page('/', () => renderIndexHtml());

  app.page('/app.js', () => {
    if (!options.readAsset) {
      return 'console.error("taskmd: app.js not configured");';
    }
    const asset = options.readAsset('web/client.js');
    return typeof asset === 'string' ? asset : Buffer.from(asset).toString('utf8');
  });

  app.api('/api/revision', async () => ({ revision: String(revision) }), 'GET');
  app.api('/api/state', wrap(async () => files.state()), 'GET');
  app.api('/api/agy/prefs', async () => prefs.get(), 'GET');
  app.api('/api/agy/prefs', wrap(async data => {
    const next = await prefs.update(data);
    options.onPrefsChanged?.(next);
    return next;
  }));

  app.api('/api/configure', wrap(async data => {
    const settings: HomeSettings = {
      homeDirectory: typeof data.homeDirectory === 'string' ? data.homeDirectory : '',
      homeWorkspaceId: typeof data.homeWorkspaceId === 'string' ? data.homeWorkspaceId : null,
      tasksDirectory: typeof data.tasksDirectory === 'string' && data.tasksDirectory.trim() ? data.tasksDirectory.trim() : 'tasks',
    };
    const next = await files.configure(settings);
    bumpRevision();
    return next;
  }));

  app.api('/api/tasks/read', wrap(async data => files.read(asString(data.id, 'id'))));

  const listBindings = async (taskId?: string): Promise<TaskSessionBinding[]> => {
    if (!files.isShared) return files.bindings(taskId);
    const rows = await files.mainSessions(taskId);
    return rows.map(({ code, ...session }) => ({ taskId: code, ...session }));
  };
  const bindSession = async (taskId: string, sessionId: string): Promise<void> => {
    if (files.isShared) await files.bindMain(taskId, sessionId);
    else await files.bind(taskId, sessionId);
  };
  const unbindSession = async (taskId: string, sessionId: string): Promise<void> => {
    if (files.isShared) await files.unbindMain(taskId, sessionId);
    else await files.unbind(taskId, sessionId);
  };

  app.api('/api/tasks/create', wrap(async data => {
    const input: CreateTaskInput = {
      title: asString(data.title, 'title'),
      ...(typeof data.body === 'string' ? { body: data.body } : {}),
      ...(typeof data.parent === 'string' && data.parent ? { parent: data.parent } : {}),
      ...(typeof data.summary === 'string' ? { summary: data.summary } : {}),
      ...(typeof data.code === 'string' && data.code.trim() ? { code: data.code.trim() } : {}),
    };
    const record = await files.create(input);
    if (typeof data.sessionId === 'string' && data.sessionId.trim()) {
      await bindSession(record.task.code, data.sessionId.trim());
    }
    bumpRevision();
    return record;
  }));

  app.api('/api/tasks/update', wrap(async data => {
    const id = asString(data.id, 'id');
    const expectedVersion = asString(data.expectedVersion, 'expectedVersion');
    const changes = (data.changes && typeof data.changes === 'object' ? data.changes : {}) as TaskChanges;
    const record = await files.update(id, changes, expectedVersion);
    bumpRevision();
    return record;
  }));

  app.api('/api/tasks/delete', wrap(async data => {
    const id = asString(data.id, 'id');
    const expectedVersion = asString(data.expectedVersion, 'expectedVersion');
    const deleted = await files.remove(id, expectedVersion);
    bumpRevision();
    return { deleted };
  }));

  app.api('/api/tasks/attachment', wrap(async data => {
    const id = asString(data.id, 'id');
    const href = asString(data.href, 'href');
    return files.attachment(id, href);
  }));

  app.api('/api/tasks/reveal', wrap(async data => {
    const id = asString(data.id, 'id');
    const record = await files.read(id);
    const reveal = options.revealPath ?? defaultRevealPath;
    await reveal(record.path);
    return { revealed: true, path: record.path };
  }));

  app.api('/api/bindings', wrap(async data => ({
    bindings: await listBindings(typeof data.taskId === 'string' && data.taskId ? data.taskId : undefined),
  })));

  app.api('/api/bind', wrap(async data => {
    const taskId = asString(data.taskId, 'taskId');
    const sessionId = asString(data.sessionId, 'sessionId');
    await bindSession(taskId, sessionId);
    bumpRevision();
    return { bound: true };
  }));

  app.api('/api/unbind', wrap(async data => {
    const taskId = asString(data.taskId, 'taskId');
    const sessionId = asString(data.sessionId, 'sessionId');
    await unbindSession(taskId, sessionId);
    bumpRevision();
    return { unbound: true };
  }));

  app.api('/api/touch', wrap(async data => {
    const sessionId = asString(data.sessionId, 'sessionId');
    if (files.isShared) return { touched: false };
    const touched = await files.touch(sessionId);
    if (touched) bumpRevision();
    return { touched };
  }));

  app.api('/api/sessions/statuses', wrap(async () => {
    const statuses = [...await ls.listConversations({ includeArchived: true, pageSize: 100 })];
    const seen = new Set(statuses.map(item => item.sessionId));
    const bindings = await listBindings().catch(() => []);
    const now = Date.now();
    const missingIds = [...new Set(bindings.filter(item => item.local !== false).map(item => item.sessionId))]
      .filter(id => !seen.has(id) && (now - (missedLookups.get(id) ?? 0)) >= 30_000);
    if (missingIds.length) {
      const resolved = await Promise.all(
        missingIds.map(async id => ({ id, status: await ls.getConversation(id).catch(() => undefined) })),
      );
      for (const { id, status } of resolved) {
        if (status) {
          missedLookups.delete(id);
          statuses.push(status);
        } else {
          missedLookups.set(id, now);
        }
      }
    }
    return { statuses };
  }), 'GET');

  app.api('/api/dsh/sessions', wrap(async () => dsh.snapshot()), 'GET');

  app.api('/api/dsh/open', wrap(async data => {
    const profile = asString(data.profile, 'profile');
    const sessionId = asString(data.sessionId, 'sessionId');
    return dsh.open(profile, sessionId);
  }));

  app.api('/api/dsh/preview', wrap(async data => {
    const profile = asString(data.profile, 'profile');
    const sessionId = asString(data.sessionId, 'sessionId');
    const rawTurns = data.turns;
    const turns = typeof rawTurns === 'number' && Number.isFinite(rawTurns) ? rawTurns : undefined;
    return dsh.preview(profile, sessionId, turns !== undefined ? { turns } : undefined);
  }));

  app.api('/api/agy/composer/insert', wrap(async data => {
    const conversationId = typeof data.conversationId === 'string' && data.conversationId.trim()
      ? data.conversationId.trim()
      : undefined;
    if (data.taskId !== undefined) {
      const record = await files.read(asString(data.taskId, 'taskId'));
      const prompt = mainSessionPrompt(record, await files.promptTemplate());
      if (!conversationId || (files.isShared && await files.mainTaskCode(conversationId) !== record.task.code)) {
        throw new TaskError('binding_changed', '主会话关联已变化。');
      }
      return options.insertIntoComposer?.(prompt, { conversationId, promptPath: record.path }) ?? { inserted: false, reason: 'bridge_unavailable' };
    }
    const text = asString(data.text, 'text');
    if (!options.insertIntoComposer) {
      return { inserted: false, reason: 'bridge_unavailable' };
    }
    return options.insertIntoComposer(text, { conversationId });
  }));

  return {
    bumpRevision,
    dispose: unsubscribe,
  };
}

async function loadSidecarSdk(): Promise<{ SidecarApp: new () => SidecarAppLike }> {
  const candidates = [
    process.env.ANTIGRAVITY_APP_DATA_DIR && join(process.env.ANTIGRAVITY_APP_DATA_DIR, 'lib', 'node_modules', 'sidecar_sdk', 'index.mjs'),
    join(homedir(), '.gemini', 'antigravity', 'lib', 'node_modules', 'sidecar_sdk', 'index.mjs'),
  ].filter((item): item is string => Boolean(item));
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return import(pathToFileURL(candidate).href) as Promise<{ SidecarApp: new () => SidecarAppLike }>;
    }
  }
  const moduleName = 'sidecar_sdk';
  return import(moduleName) as Promise<{ SidecarApp: new () => SidecarAppLike }>;
}

export async function startTaskmdSidecar(): Promise<void> {
  const { SidecarApp } = await loadSidecarSdk();
  const app = new SidecarApp();
  const dataDir = process.env.ANTIGRAVITY_SIDECAR_DATA_DIR
    || join(homedir(), '.gemini', 'antigravity', 'plugin_data', 'taskmd');
  const files = new TaskFiles({
    localDirectory: dataDir,
    pollIntervalMs: 10000,
    bindingsDirectory: machineBindingsDirectory(),
    runtime: 'agy',
  });
  await files.init();
  const prefs = createAgyPrefsStore(dataDir);
  let notifyPrefs: ((next: AgyPrefs) => void) | undefined;
  let composerInserter: ComposerInserter | undefined;
  const ls = createConversationServiceClient();
  const dsh = createDshControlClient();
  const sidecarDir = dirname(fileURLToPath(import.meta.url));
  const registration = registerTaskmdSidecar(app, {
    files,
    ls,
    dsh,
    projectId: process.env.ANTIGRAVITY_PROJECT_ID || undefined,
    readAsset: rel => readFileSync(join(sidecarDir, rel)),
    prefs,
    onPrefsChanged: next => notifyPrefs?.(next),
    insertIntoComposer: (text, insertOpts) =>
      composerInserter
        ? composerInserter(text, insertOpts)
        : Promise.resolve({ inserted: false, reason: 'bridge_unavailable' }),
  });
  await app.run();
  const stopCdp = startCdpComposerBridge({
    files,
    ls,
    onMutated: () => registration.bumpRevision(),
    getPrefs: () => prefs.get(),
    registerPrefsNotifier: notifier => { notifyPrefs = notifier; },
    registerComposerInserter: inserter => { composerInserter = inserter; },
  });

  const shutdown = async () => {
    stopCdp();
    registration.dispose();
    files.close();
    await app.close();
    process.exit(0);
  };
  process.on('SIGINT', () => { void shutdown(); });
  process.on('SIGTERM', () => { void shutdown(); });
}

function isMainModule(): boolean {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]);
  } catch {
    return fileURLToPath(import.meta.url) === process.argv[1];
  }
}

if (isMainModule()) {
  startTaskmdSidecar().catch(error => {
    console.error('[taskmd-sidecar] failed to start:', error);
    process.exit(1);
  });
}
