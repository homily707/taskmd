import { basename, join } from 'node:path';
import { Service, type Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import { isRemoteJsonValue, Remote, RemoteError, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import type {} from '@deepseek-ai/dsh-api-gateway';
import type {} from '@deepseek-ai/dsh-api-remote-access';
import type { SessionId } from '@deepseek-ai/dsh-session';
import { machineBindingsDirectory, TaskFiles } from '../core/files.js';
import { checkBindingTarget, controlHandler, type Controller, type Services } from './control.js';
import { startControlServer } from './control-server.js';
import { TaskError, type Attachment, type CreateTaskInput, type HomeSettings, type MainSessionBinding, type State, type TaskChanges, type TaskRecord } from '../types.js';
import type { TaskmdChange, TaskmdRemote, TaskmdFileError } from './remote.js';
import { registerTaskTools } from './tools.js';

const sessionResource = (_code: string, sessionId: string) => sessionId as SessionId;

function archivedSessionIds(ctx: Context): readonly string[] {
  const registry = ctx.get('workspaceRegistry') as { archivedSessionIds?: readonly string[] } | undefined;
  return registry?.archivedSessionIds ?? [];
}

// DSH reports plan reviews as ordinary pending questions. Observe the intent
// only for the lifetime of the request, always passing decisions down the chain.
function observeInteractions(ctx: Context) {
  type Interaction = { kind: string; summary: string };
  type Request = { agent?: { id: string }; toolName?: string; reason?: string;
    questions?: { question: string; intent?: { kind: string } }[] };
  const current = new Map<string, Interaction[]>();
  const events = ctx as unknown as { on(name: string, listener: (req: Request, next: () => Promise<unknown>) => Promise<unknown>, options: { prepend: boolean }): void };
  for (const event of ['approval/request', 'user-questions/request']) {
    events.on(event, async (req, next) => {
      const id = req.agent?.id;
      if (!id) return next();
      const question = req.questions?.[0];
      const entry = {
        kind: question?.intent?.kind ?? (question ? 'question' : 'approval'),
        summary: (question?.question ?? [req.toolName, req.reason].filter(Boolean).join(' ')).slice(0, 500),
      };
      const stack = current.get(id) ?? [];
      stack.push(entry);
      current.set(id, stack);
      try { return await next(); }
      finally {
        stack.splice(stack.indexOf(entry), 1);
        if (!stack.length) current.delete(id);
      }
    }, { prepend: true });
  }
  return current;
}

export default class TaskmdHost extends TypertRemoteService implements TaskmdRemote {
  static inject = ['typertGateway', 'remoteAccess', 'profileContext'];
  static Config = z.object({
    mainSessionPromptFile: z.string().default('')
      .description('主会话 Prompt 文件（绝对路径或 ~/）。每次填入时读取，优先于下方文本。支持 {{code}}、{{title}}、{{path}}。'),
    mainSessionPrompt: z.string().role('textarea').default('')
      .description('本 Profile 的主会话模板。{{code}}、{{title}}、{{path}} 分别代表代号、标题和任务目录。两项留空时使用 ~/.taskmd/config.json 的 mainSessionPromptFile 或内置模板。'),
  });
  private readonly promptConfig: { mainSessionPromptFile?: string; mainSessionPrompt?: string };
  private readonly files: TaskFiles;
  private readonly initialized: PromiseLike<unknown>;
  private readonly lifetime = new AbortController();
  private readonly pending = new Set<Promise<unknown>>();

  constructor(ctx: Context, config: { mainSessionPromptFile?: string; mainSessionPrompt?: string } = {}) {
    super(ctx, 'taskmd');
    this.promptConfig = config;
    // dsh-app-boot provides ProfileContext before the profile plugin tree.
    const profile = ctx.get('profileContext') as { dir: string };
    const localDirectory = join(profile.dir, 'data', 'taskmd');
    this.files = new TaskFiles({
      localDirectory, runtime: 'dsh', profile: basename(profile.dir),
      bindingsDirectory: machineBindingsDirectory(),
    });
    this.initialized = ctx.effect(async () => {
      try { await this.files.init(); } catch (error) { this.files.close(); throw error; }
      return async () => {
        this.lifetime.abort();
        await Promise.allSettled([...this.pending]);
        this.files.close();
      };
    }, 'taskmd: files and change stream');
    registerTaskTools(ctx, this);
    if (process.platform !== 'win32') ctx.inject(['sessionController'], scope => scope.effect(async () => {
      await this.initialized;
      const controller = scope.get('sessionController') as Controller;
      const interactions = observeInteractions(scope);
      const handle = controlHandler(this.files, {
        profile: basename(profile.dir), controller,
        interaction: id => interactions.get(id)?.at(-1),
        async models() {
          const service = scope.get('modelController') as { catalog(): Promise<{ groups: { id: string; models: { id: string; reasoning?: { efforts: { id: string }[] } }[] }[] }> } | undefined;
          if (!service) throw new TaskError('service_unavailable', 'Model catalog unavailable.');
          return (await service.catalog()).groups.flatMap(group => group.models.map(m => ({
            provider: group.id, model: m.id, efforts: m.reasoning?.efforts.map(e => e.id) ?? [],
          })));
        },
        validateModel: model => (scope.get('llm') as { resolveCallConfig: Services['validateModel'] }).resolveCallConfig(model),
        workspaces() {
          const registry = scope.get('workspaceRegistry') as { list(): { id: string; path: string; title: string }[] } | undefined;
          return registry?.list().map(({ id, path, title }) => ({ id, cwd: path, title })) ?? [];
        },
        archivedSessionIds: () => archivedSessionIds(scope),
        changes(id, seq) {
          const changes = scope.get('workspaceChanges') as { summary(id: string, seq: number): { files: { path: string }[] } | undefined } | undefined;
          return changes?.summary(id, seq)?.files;
        },
      });
      try { return await startControlServer(localDirectory, handle); }
      catch (error) { console.warn('taskmd: dshctl unavailable', error); return () => {}; }
    }, 'taskmd: local session control'));
  }

  async [Service.init](): Promise<void> { await this.initialized; }
  private async run<T>(operation: () => Promise<T>): Promise<T> {
    await this.initialized;
    if (this.lifetime.signal.aborted) throw new RemoteError('taskmd/unavailable', 'The taskmd plugin is stopping.', {});
    const pending = operation();
    this.pending.add(pending);
    try { return await pending; }
    catch (error) {
      if (error instanceof TaskError) throw new RemoteError('taskmd/file-error', error.message, { code: error.code, ...(isRemoteJsonValue(error.details) ? { details: error.details } : {}) });
      throw error;
    } finally { this.pending.delete(pending); }
  }
  @Remote({ name: 'promptTemplate', resources: { session: sessionResource } })
  promptTemplate(code: string, sessionId: string): Promise<string> {
    return this.run(async () => {
      const template = await this.files.promptTemplate(this.promptConfig);
      if (await this.files.mainTaskCode(sessionId) !== code) throw new TaskError('binding_changed', '主会话关联已变化。');
      return template;
    });
  }
  @Remote('state')
  state(): Promise<State> { return this.run(() => this.files.state()); }
  @Remote('configure')
  configure(settings: HomeSettings): Promise<State> {
    return this.run(() => this.files.configure(settings));
  }
  @Remote('read')
  read(code: string): Promise<TaskRecord> { return this.run(() => this.files.read(code)); }
  @Remote('create')
  create(input: CreateTaskInput): Promise<TaskRecord> { return this.run(() => this.files.create(input)); }
  @Remote('update')
  update(code: string, changes: TaskChanges, expectedVersion: string): Promise<TaskRecord> { return this.run(() => this.files.update(code, changes, expectedVersion)); }
  @Remote('removeTask')
  removeTask(code: string, expectedVersion: string): Promise<string[]> { return this.run(() => this.files.remove(code, expectedVersion)); }
  @Remote('attachment')
  attachment(code: string, href: string): Promise<Attachment> { return this.run(() => this.files.attachment(code, href)); }
  /** A grant for a local Session ID does not confer access to a foreign host. */
  private canAccess(binding: MainSessionBinding): boolean {
    return this.ctx.remoteAccess.allows(binding.local
      ? { kind: 'session', id: binding.sessionId as SessionId }
      : { kind: 'global' });
  }
  @Remote('bindings')
  bindings(code?: string): Promise<MainSessionBinding[]> {
    return this.run(async () => (await this.files.mainSessions(code)).filter(binding => this.canAccess(binding)));
  }
  @Remote({ name: 'bind', resources: { session: sessionResource } })
  bind(code: string, sessionId: string): Promise<void> {
    return this.run(async () => {
      const controller = this.ctx.get('sessionController') as Controller | undefined;
      await checkBindingTarget(controller, sessionId, this.lifetime.signal, () => archivedSessionIds(this.ctx));
      await this.files.bindMain(code, sessionId, previous => this.canAccess(previous));
    });
  }
  @Remote({ name: 'unbind', resources: { session: sessionResource } })
  unbind(code: string, sessionId: string): Promise<void> { return this.run(() => this.files.unbindMain(code, sessionId)); }
  @Remote({ mode: 'stream' })
  async *watch(signal: AbortSignal): AsyncIterable<TaskmdChange> {
    await this.initialized;
    const cancelled = AbortSignal.any([signal, this.lifetime.signal]);
    if (cancelled.aborted) return;
    let dirty = true;
    let sequence = 0;
    let wake: (() => void) | undefined;
    const unsubscribe = this.files.subscribe(() => { dirty = true; wake?.(); });
    const abort = () => wake?.();
    cancelled.addEventListener('abort', abort, { once: true });
    try {
      while (!cancelled.aborted) {
        if (!dirty) { await new Promise<void>(resolve => { wake = resolve; }); wake = undefined; }
        if (cancelled.aborted) return;
        dirty = false;
        yield { revision: String(++sequence) };
      }
    } finally { cancelled.removeEventListener('abort', abort); unsubscribe(); }
  }
}

declare module '@deepseek-ai/cordis' { interface Context { taskmd: TaskmdHost } }
declare module '@deepseek-ai/dsh-typert-protocol' {
  interface RemoteErrorDetailsMap { 'taskmd/file-error': TaskmdFileError; 'taskmd/unavailable': Record<string, never> }
}
