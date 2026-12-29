import type { Context } from '@deepseek-ai/cordis';
import { defineTool } from '@deepseek-ai/dsh-tools';
import type {} from '@deepseek-ai/dsh-agent';
import type { TaskmdRemote } from './remote.js';

/**
 * Agent-facing surface. The Agent reads and edits task Markdown with file tools,
 * so `list`, `read` and `update` are intentionally not exposed here; their
 * implementation still lives in TaskFiles and the UI remotes, so re-enabling
 * only needs the enum entries and the matching `execute` cases back.
 */
export function taskTool(api: Omit<TaskmdRemote, 'watch' | 'promptTemplate'>) {
  return defineTool({
    name: 'taskmd',
    description: 'Manage Home tasks. When asked to turn a discussion into a task, create it with a short uppercase topic code (2-4 chars, e.g. RE, SC, IM1; child like SC.1 or RE.KV — avoid defaulting everything to T<n>), title, summary and concise body. Return its code, title and a link to README.md. Creation leaves it unbound. Bind only on explicit request. Binding immediately replaces both previous associations. Only local sessions can open or unbind here.',
    parameters: {
      action: { type: 'string', required: true, enum: ['create', 'delete', 'configure', 'bindings', 'bind', 'unbind', 'attachment'] },
      title: { type: 'string', description: 'Folder name / title of a new task.' },
      code: { type: 'string', description: 'Short uppercase task code (2-4 chars preferred, e.g. RE, SC, IM1; child like SC.1 or RE.KV). Prefer passing a meaningful uppercase code on create instead of falling back to T<n>. Required for bind, unbind, delete and attachment. Optional filter for bindings.' },
      summary: { type: 'string', description: 'Optional one-line digest of a new task.' },
      body: { type: 'string', description: 'Optional README.md. Capture the goal, confirmed decisions and rationale, evidence links and next steps. Keep proposals distinct.' },
      parent: { type: 'string', description: 'Optional parent task code. Creates the new folder inside the parent task folder.' },
      expectedVersion: { type: 'string', description: 'Optional for delete: the version you last read. If omitted, the tool uses the current task version.' },
      sessionId: { type: 'string', description: 'DSH Session ID to bind or unbind. Does not create or send a message.' },
      homeDirectory: { type: 'string', description: 'Existing absolute Home path for configure.' },
      homeWorkspaceId: { type: 'string', description: 'DSH Workspace ID of Home for configure.' },
      tasksDirectory: { type: 'string', description: 'Relative tasks directory within Home; defaults to tasks.' },
      href: { type: 'string', description: 'Attachment link relative to the task folder.' },
    },
    output: { schema: { type: 'json' }, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }] },
    async execute(args, exec) {
      exec.signal.throwIfAborted();
      const required = (value: string | undefined, name: string): string => {
        if (!value?.trim()) throw new Error(`${name} is required for ${args.action}`);
        return value;
      };
      let value: unknown;
      switch (args.action) {
        case 'create': {
          value = await api.create({
            title: required(args.title, 'title'), body: args.body, parent: args.parent, summary: args.summary, code: args.code,
          });
          break;
        }
        case 'delete': {
          const code = required(args.code, 'code');
          const version = args.expectedVersion ?? (await api.read(code)).version;
          value = { deleted: await api.removeTask(code, version) };
          break;
        }
        case 'configure': {
          const state = await api.configure({ homeDirectory: required(args.homeDirectory, 'homeDirectory'), homeWorkspaceId: args.homeWorkspaceId ?? null, tasksDirectory: args.tasksDirectory ?? 'tasks' });
          value = { settings: state.settings, taskCount: state.tasks.length, diagnostics: state.diagnostics };
          break;
        }
        case 'bindings': value = await api.bindings(args.code); break;
        case 'bind': await api.bind(required(args.code, 'code'), required(args.sessionId, 'sessionId')); value = { bound: true }; break;
        case 'unbind': await api.unbind(required(args.code, 'code'), required(args.sessionId, 'sessionId')); value = { unbound: true }; break;
        case 'attachment': {
          value = await api.attachment(required(args.code, 'code'), required(args.href, 'href'));
          break;
        }
        default: throw new Error('Unknown taskmd action');
      }
      return JSON.parse(JSON.stringify(value));
    },
  });
}

export function registerTaskTools(ctx: Context, api: TaskmdRemote): void {
  // Tools live in each Agent's context. Both Agent disposal and plugin unload
  // own these registrations, including agents that predate plugin activation.
  ctx.inject(['agents', 'tools'], scope => {
    const registrations = new Map<string, () => void>();
    const attach = (agent: ReturnType<typeof scope.agents.list>[number]) => {
      if (registrations.has(agent.id)) return;
      const dispose = scope.effect(() => agent.ctx.effect(() => agent.ctx.tools.register(taskTool(api)), 'taskmd: Agent tool'), 'taskmd: owned Agent tool');
      registrations.set(agent.id, dispose);
    };
    scope.on('agent/created', ({ agent }) => { attach(agent); return undefined; });
    scope.on('agent/disposed', ({ agent }) => { registrations.get(agent.id)?.(); registrations.delete(agent.id); });
    for (const agent of scope.agents.list()) attach(agent);
    return () => { for (const dispose of registrations.values()) dispose(); registrations.clear(); };
  });
}
