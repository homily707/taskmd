import { basename, join } from 'node:path';
import { Service, type Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import { isRemoteJsonValue, Remote, RemoteError, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import type {} from '@deepseek-ai/dsh-api-gateway';
import type {} from '@deepseek-ai/dsh-api-remote-access';
import type { SessionId } from '@deepseek-ai/dsh-session';
import { TaskFiles } from '../core/files.js';
import { controlHandler, type Controller, type Services } from './control.js';
import { startControlServer } from './control-server.js';
import { TaskError, type Attachment, type CreateTaskInput, type HomeSettings, type State, type TaskChanges, type TaskRecord, type TaskSessionBinding } from '../types.js';
import type { TaskmdChange, TaskmdRemote, TaskmdFileError } from './remote.js';
import { registerTaskTools } from './tools.js';

const sessionResource = (_taskId: string, sessionId: string) => sessionId as SessionId;
const touchedSession = (sessionId: string) => sessionId as SessionId;

interface SessionForkRequest { readonly sessionId: string }
interface SessionForkValue { readonly sessionId: string }
interface SessionControllerLike {
  fork(request: SessionForkRequest): Promise<SessionForkValue>;
}

/** The child a failed workspace attach already created, if any. */
function attachFailedChildId(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const candidate = error as { code?: unknown; details?: unknown; rpcError?: { code?: unknown; details?: unknown } };
  const code = typeof candidate.code === 'string' ? candidate.code : candidate.rpcError?.code;
  if (code !== 'session/workspace-attach-failed') return undefined;
  const details = candidate.details ?? candidate.rpcError?.details;
  if (!details || typeof details !== 'object') return undefined;
  const sessionId = (details as { sessionId?: unknown }).sessionId;
  return typeof sessionId === 'string' ? sessionId : undefined;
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
  static Config = z.object({});
  private readonly files: TaskFiles;
  private readonly initialized: PromiseLike<unknown>;
  private readonly lifetime = new AbortController();
  private readonly pending = new Set<Promise<unknown>>();

  constructor(ctx: Context) {
    super(ctx, 'taskmd');
    // dsh-app-boot provides ProfileContext before the profile plugin tree.
    const profile = ctx.get('profileContext') as { dir: string };
    const localDirectory = join(profile.dir, 'data', 'taskmd');
    this.files = new TaskFiles({ localDirectory });
    this.initialized = ctx.effect(async () => {
      try { await this.files.init(); } catch (error) { this.files.close(); throw error; }
      return async () => {
        this.lifetime.abort();
        await Promise.allSettled([...this.pending]);
        this.files.close();
      };
    }, 'taskmd: files and change stream');
    registerTaskTools(ctx, this);
    this.watchForks(ctx);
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
        archivedSessionIds() {
          const registry = scope.get('workspaceRegistry') as { archivedSessionIds?: readonly string[] } | undefined;
          try { return [...(registry?.archivedSessionIds ?? [])]; }
          catch { return []; }
        },
        changes(id, seq) {
          const changes = scope.get('workspaceChanges') as { summary(id: string, seq: number): { files: { path: string }[] } | undefined } | undefined;
          return changes?.summary(id, seq)?.files;
        },
      });
      try { return await startControlServer(localDirectory, handle); }
      catch (error) { console.warn('taskmd: dshctl unavailable', error); return () => {}; }
    }, 'taskmd: local session control'));
  }

  /**
   * The Host-side fork guard. The Client wrapper only runs while a Web page is
   * loaded; this one keeps task ownership intact for forks from any client and
   * from the moment the Host half reloads.
   */
  private watchForks(ctx: Context): void {
    ctx.inject(['sessionController'], scope => scope.effect(() => {
      const controller = scope.get('sessionController') as SessionControllerLike | undefined;
      const original = controller?.fork;
      if (!controller || typeof original !== 'function') return () => {};
      const own = Object.prototype.hasOwnProperty.call(controller, 'fork')
        ? Object.getOwnPropertyDescriptor(controller, 'fork')
        : undefined;
      const wrapped = async (request: SessionForkRequest): Promise<SessionForkValue> => {
        // Capture the task before the fork starts, so an archive during child
        // creation cannot make the source binding disappear first.
        const taskId = await this.files.taskForSession(request.sessionId).catch(() => undefined);
        const bindChild = async (childId: string) => {
          if (!taskId) return;
          try { await this.files.bind(taskId, childId); }
          catch (error) { console.warn('taskmd: binding the forked Session failed', error); }
        };
        try {
          const child = await original.call(controller, request);
          await bindChild(child.sessionId);
          return child;
        } catch (error) {
          const childId = attachFailedChildId(error);
          if (childId) await bindChild(childId);
          throw error;
        }
      };
      try { controller.fork = wrapped; } catch { return () => {}; }
      return () => {
        if (own) Object.defineProperty(controller, 'fork', own);
        else { try { Reflect.deleteProperty(controller, 'fork'); } catch { /* another wrapper owns it */ } }
      };
    }, 'taskmd: fork binding'));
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
  @Remote('state')
  state(): Promise<State> { return this.run(() => this.files.state()); }
  @Remote('configure')
  configure(settings: HomeSettings): Promise<State> {
    return this.run(() => this.files.configure(settings));
  }
  @Remote('read')
  read(taskId: string): Promise<TaskRecord> { return this.run(() => this.files.read(taskId)); }
  @Remote('create')
  create(input: CreateTaskInput): Promise<TaskRecord> { return this.run(() => this.files.create(input)); }
  @Remote('update')
  update(taskId: string, changes: TaskChanges, expectedVersion: string): Promise<TaskRecord> { return this.run(() => this.files.update(taskId, changes, expectedVersion)); }
  @Remote('removeTask')
  removeTask(taskId: string, expectedVersion: string): Promise<string[]> { return this.run(() => this.files.remove(taskId, expectedVersion)); }
  @Remote('attachment')
  attachment(taskId: string, href: string): Promise<Attachment> { return this.run(() => this.files.attachment(taskId, href)); }
  @Remote('bindings')
  bindings(taskId?: string): Promise<TaskSessionBinding[]> {
    return this.run(async () => (await this.files.bindings(taskId)).filter(binding => this.ctx.remoteAccess.allows({ kind: 'session', id: binding.sessionId as SessionId })));
  }
  @Remote({ name: 'bind', resources: { session: sessionResource } })
  bind(taskId: string, sessionId: string): Promise<void> { return this.run(() => this.files.bind(taskId, sessionId)); }
  @Remote({ name: 'unbind', resources: { session: sessionResource } })
  unbind(taskId: string, sessionId: string): Promise<void> { return this.run(() => this.files.unbind(taskId, sessionId)); }
  @Remote({ name: 'touch', resources: { session: touchedSession } })
  touch(sessionId: string): Promise<boolean> { return this.run(() => this.files.touch(sessionId)); }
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
