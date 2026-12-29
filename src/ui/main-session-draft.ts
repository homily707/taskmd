import { initialPrompt } from '../core/prompt.js';
import { mainSessionPrompt } from '../dsh/main-session-prompt.js';
import type { TaskRecord } from '../types.js';
import type { SessionCapability } from './port.js';

interface DraftSpan { start: number; end: number; draftRev: number }
export interface DraftActions {
  captureInsertion(): DraftSpan;
  insertText(text: string, span: DraftSpan): boolean;
  persistDraft(): void;
}
export type TaskTarget = TaskRecord | (() => Promise<TaskRecord>);
type Result = 'prompt-inserted' | 'already-present' | 'draft-changed' | 'conflicting-prompt' | 'deferred' | { error: string };
type Insert = (record: TaskRecord) => Promise<Result>;
export interface Composer {
  actions: DraftActions;
  read(): { draft: string; plain: boolean; previous?: TaskRecord };
}

// A short custom template for T1 must not match a line for T10.
function blockOffset(draft: string, text: string) {
  return (`\n${draft}\n`).indexOf(`\n${text}\n`);
}

// A client owns one registry. Only explicit UI binds can stage a prompt, never
// a watch event, a CLI write, an existing link, or a session becoming active.
export class MainSessionDrafts {
  private readonly editors = new Map<string, Composer>();
  private readonly pending = new Map<string, { code: string; path: string; insert?: Insert }>();
  private readonly lastInsertion = new WeakMap<Composer, { prompt: string; revision: number; start: number }>();

  constructor(private readonly load: (code: string, sessionId: string) => Promise<string> = async () => '') {}

  attach(id: string, editor: Composer) {
    this.editors.set(id, editor);
    // Take the revision before the initial state and owner reads, even if those reads restart.
    const pending = this.pending.get(id);
    if (pending) pending.insert = this.capture(id);
    return () => { if (this.editors.get(id) === editor) this.editors.delete(id); };
  }

  forget(id: string, code: string) {
    for (const [target, task] of this.pending) {
      if (target === id || task.code === code) this.pending.delete(target);
    }
  }

  /** Capture before any asynchronous create or bind. Never retry over a changed draft. */
  capture(id: string): Insert | undefined {
    const editor = this.editors.get(id);
    if (!editor) return;
    const { actions } = editor;
    const { draft, plain, previous } = editor.read();
    const span = plain ? actions.captureInsertion() : undefined;
    return async (record: TaskRecord): Promise<Result> => {
      if (!span || span.start !== span.end || this.editors.get(id) !== editor) return 'draft-changed';
      let template: string;
      try { template = await this.load(record.task.code, id); }
      catch (cause) { return { error: cause instanceof Error ? cause.message : String(cause) }; }
      const current = editor.read();
      if (this.editors.get(id) !== editor || !current.plain || current.draft !== draft) return 'draft-changed';
      const prompt = mainSessionPrompt(record, template);
      const candidates = previous ? [mainSessionPrompt(previous, template), initialPrompt(previous)] : [];
      // A short old file template may also occur in unrelated handwritten notes.
      const last = this.lastInsertion.get(editor);
      if (last && last.prompt !== prompt && blockOffset(draft, last.prompt) >= 0) {
        if (last.revision !== span.draftRev || blockOffset(draft, last.prompt) !== last.start) return 'conflicting-prompt';
        candidates.unshift(last.prompt);
      } else if (blockOffset(draft, prompt) >= 0) return 'already-present';
      candidates.push(initialPrompt(record));
      const matches = [...new Set(candidates)].filter(text => blockOffset(draft, text) >= 0);
      if (matches.length > 1) return 'conflicting-prompt';
      const old = matches[0];
      let range = span;
      let text = prompt;
      if (old) {
        const start = blockOffset(draft, old);
        // Chips expand in the clipboard projection. Only a caret at the end with equal
        // offsets proves we can address the exact old block without touching other text.
        if (span.end !== draft.length || draft.indexOf(old, start + old.length) >= 0) return 'conflicting-prompt';
        range = { ...span, start, end: start + old.length };
      } else if (draft) {
        if (/^你是任务「.+」的(?:主会话|长期负责人)/m.test(draft)) return 'conflicting-prompt';
        text = `${span.start ? '\n\n' : ''}${prompt}${span.end < draft.length ? '\n\n' : ''}`;
      }
      if (!actions.insertText(text, range)) return 'draft-changed';
      const start = range.start + (old || !span.start ? 0 : 2);
      this.lastInsertion.set(editor, { prompt, start, revision: actions.captureInsertion().draftRev });
      actions.persistDraft();
      return 'prompt-inserted';
    };
  }

  /** A task panel may target a conversation with no mounted composer. */
  defer(id: string, code: string, path: string): Result {
    this.pending.set(id, { code, path });
    return 'deferred';
  }

  /** Only consume after a fresh read confirmed the exact local owner. */
  resume(id: string, owner: TaskRecord | undefined) {
    const pending = this.pending.get(id);
    if (!pending) return;
    this.pending.delete(id);
    if (owner?.task.code === pending.code && owner.path === pending.path) return pending.insert?.(owner);
  }
}

export async function bindTaskToSession(
  sessions: Pick<SessionCapability, 'bind' | 'drafts'>, sessionId: string, target: TaskTarget,
): Promise<Result | undefined> {
  const { drafts } = sessions;
  const insert = drafts?.capture(sessionId);
  const record = typeof target === 'function' ? await target() : target;
  const { code } = record.task;
  if (!code) throw new Error('请先在任务设置中填写代号，再关联主会话。');
  await sessions.bind(code, sessionId);
  drafts?.forget(sessionId, code);
  const apply = insert ?? drafts?.capture(sessionId);
  return apply ? apply(record) : drafts?.defer(sessionId, code, record.path);
}

export function draftNotice(result: Result | undefined) {
  if (typeof result === 'object') return `未填入主会话 Prompt，草稿未改动。${result.error}\n请检查配置和关联后，点任务代号重新填入。`;
  if (result === 'conflicting-prompt') return '已关联，草稿中仍有旧的主会话 Prompt。请整理旧内容后点任务代号，选「填入主会话 Prompt」。';
  if (result === 'draft-changed') return '已关联，草稿未改动。请在输入框可编辑且没有选中文字时，点任务代号，选「填入主会话 Prompt」。';
  if (result === 'deferred') return '已关联。在本页打开目标会话时会预填主会话 Prompt。';
  return '';
}
