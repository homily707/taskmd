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
type Result = 'prompt-inserted' | 'already-present' | 'draft-changed' | 'conflicting-prompt' | 'deferred';
type Insert = (record: TaskRecord, override?: string) => Result;
export interface Composer {
  actions: DraftActions;
  read(): { draft: string; plain: boolean; previous?: TaskRecord; template?: string };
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
    const { draft, plain, previous, template } = editor.read();
    const span = plain ? actions.captureInsertion() : undefined;
    return (record: TaskRecord, override?: string): Result => {
      if (!span || span.start !== span.end || this.editors.get(id) !== editor) return 'draft-changed';
      const current = editor.read();
      if (!current.plain || current.draft !== draft) return 'draft-changed';
      const prompt = mainSessionPrompt(record, override ?? template);
      if (blockOffset(draft, prompt) >= 0) return 'already-present';
      const candidates = previous ? [mainSessionPrompt(previous, template), initialPrompt(previous)] : [];
      candidates.push(initialPrompt(record));
      const old = candidates.find(text => blockOffset(draft, text) >= 0);
      let range = span;
      let text = prompt;
      if (old) {
        const start = blockOffset(draft, old);
        // Chips expand in the clipboard projection. Only a caret at the end with equal
        // offsets proves we can address the exact old block without touching other text.
        if (span.end !== draft.length || draft.indexOf(old, start + old.length) >= 0) return 'conflicting-prompt';
        range = { ...span, start, end: start + old.length };
      } else if (draft) {
        if (/^你是任务「.+」的主会话/m.test(draft)) return 'conflicting-prompt';
        text = `${span.start ? '\n\n' : ''}${prompt}${span.end < draft.length ? '\n\n' : ''}`;
      }
      if (!actions.insertText(text, range)) return 'draft-changed';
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
  resume(id: string, owner: TaskRecord | undefined, template?: string) {
    const pending = this.pending.get(id);
    if (!pending) return;
    this.pending.delete(id);
    if (owner?.task.code === pending.code && owner.path === pending.path) return pending.insert?.(owner, template);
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
  if (result === 'conflicting-prompt') return '已关联，草稿中仍有旧的主会话 Prompt。请整理旧内容后点任务代号，选「填入主会话 Prompt」。';
  if (result === 'draft-changed') return '已关联，草稿未改动。请在输入框可编辑且没有选中文字时，点任务代号，选「填入主会话 Prompt」。';
  if (result === 'deferred') return '已关联。在本页打开目标会话时会预填主会话 Prompt。';
  return '';
}
