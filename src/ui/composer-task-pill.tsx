import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { State, TaskRecord, TaskSessionBinding } from '../types.js';
import type { SessionCapability, TaskPort } from './port.js';
import { initialPrompt } from '../core/prompt.js';
import { resolveTaskCodes } from '../core/codes.js';
import { failure, isTransientTransportError } from './shared.js';

interface DraftSpan { start: number; end: number; draftRev: number }
/** The composer actions this picker needs; the Session supplies the real ones. */
export interface DraftActions {
  captureInsertion(): DraftSpan;
  insertText(text: string, span: DraftSpan): boolean;
  persistDraft(): void;
}
interface InputSnapshot {
  draft: string;
  phase: 'plain' | 'claimed' | 'adjudicating' | 'submitting' | 'sending';
}
export interface ComposerTaskProps {
  sessionId: string;
  useInput<T>(selector: (snapshot: InputSnapshot) => T): T;
  inputActions: DraftActions;
  port: TaskPort;
  sessions: SessionCapability;
}
export type BindTaskResult = 'bound' | 'prompt-inserted' | 'already-present' | 'draft-changed';

/**
 * Bind the current Session to one Task. The core keeps at most one Task per
 * Session, so this also rebinds an existing association. `prompt` is only set
 * for a blank Session, where the three-line hand-off is still wanted; an
 * ongoing conversation is never edited.
 */
export async function bindTaskToSession(
  port: Pick<TaskPort, 'readTask'>,
  sessions: Pick<SessionCapability, 'bind'>,
  actions: DraftActions,
  sessionId: string,
  taskId: string,
  draft: string,
  options: { prompt: boolean },
): Promise<BindTaskResult> {
  // The insertion point must be captured before the async Host round-trips:
  // a revision-guarded edit cannot replace text typed while binding.
  const span = options.prompt ? actions.captureInsertion() : undefined;
  const record = await port.readTask(taskId);
  await sessions.bind(record.task.id, sessionId);
  if (!span) return 'bound';
  if (draft.includes(record.path)) return 'already-present';
  // A selected range would be replaced by insertText. Never discard it.
  if (span.start !== span.end) return 'draft-changed';
  const prompt = initialPrompt(record);
  if (!actions.insertText(`${draft.trim() ? '\n\n' : ''}${prompt}`, span)) return 'draft-changed';
  actions.persistDraft();
  return 'prompt-inserted';
}

/** Depth of one Task inside the outline, clamped for display indentation. */
function depthsOf(tasks: TaskRecord[]): Map<string, number> {
  const parents = new Map(tasks.map(item => [item.task.id, item.task.parent]));
  const depths = new Map<string, number>();
  for (const { task } of tasks) {
    let depth = 0;
    let current = task.parent;
    const seen = new Set([task.id]);
    while (current && !seen.has(current) && depth < 8) {
      seen.add(current);
      depth += 1;
      current = parents.get(current) ?? null;
    }
    depths.set(task.id, depth);
  }
  return depths;
}

const css = `
.tm-ctp-trigger{display:inline-flex;align-items:center;gap:4px;min-width:0;max-width:180px;height:28px;padding:0 4px 0 8px;border:0;border-radius:var(--dsw-radius-sm);outline:none;background:transparent;color:var(--dsw-alias-label-secondary,color-mix(in srgb,CanvasText 62%,transparent));font:inherit;font-size:13px;font-weight:500;line-height:20px;cursor:pointer}
@media (hover:hover){.tm-ctp-trigger:hover{background:var(--dsw-alias-interactive-bg-hover,color-mix(in srgb,CanvasText 6%,transparent));color:var(--dsw-alias-label-primary,CanvasText)}}
.tm-ctp-trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#3778db))}
.tm-ctp-trigger.is-bound{color:var(--dsw-alias-label-primary,CanvasText)}
.tm-ctp-trigger .tm-ctp-pin{display:inline-flex;flex:none;color:var(--dsw-alias-label-tertiary,color-mix(in srgb,CanvasText 50%,transparent))}
.tm-ctp-trigger.is-bound .tm-ctp-pin{color:var(--dsw-alias-brand-primary,#3778db)}
.tm-ctp-trigger .tm-ctp-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tm-ctp-trigger .tm-ctp-chevron{display:inline-flex;flex:none;color:var(--dsw-alias-label-tertiary,color-mix(in srgb,CanvasText 46%,transparent))}
.tm-ctp-menu{position:fixed;z-index:10000;box-sizing:border-box;width:min(320px,calc(100vw - 16px));display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--dsw-alias-border-l1,color-mix(in srgb,CanvasText 15%,transparent));border-radius:12px;background:var(--dsw-alias-bg-layer-2,Canvas);color:var(--dsw-alias-label-primary,CanvasText);box-shadow:var(--dsw-shadow-lv3,0 12px 36px rgba(0,0,0,.24));font:13px/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.tm-ctp-menu *{box-sizing:border-box}
.tm-ctp-search{width:100%;min-height:30px;padding:4px 9px;border:1px solid color-mix(in srgb,CanvasText 22%,transparent);border-radius:7px;background:transparent;color:inherit;font:inherit;outline:none}
.tm-ctp-search:focus-visible{border-color:var(--dsw-alias-brand-primary,#3778db)}
.tm-ctp-list{display:flex;flex-direction:column;gap:2px;overflow:auto;min-height:0}
.tm-ctp-item{display:flex;align-items:center;gap:6px;width:100%;padding:6px 8px;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.tm-ctp-item:hover:not(:disabled){background:color-mix(in srgb,CanvasText 7%,transparent)}
.tm-ctp-item.is-current{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#3778db) 14%,transparent);font-weight:600}
.tm-ctp-item:disabled{opacity:.55;cursor:default}
.tm-ctp-item-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tm-ctp-code{display:inline-flex;align-items:center;flex:none;height:18px;padding:0 5px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#3778db) 42%,var(--dsw-alias-border-l1,color-mix(in srgb,CanvasText 25%,transparent)));border-radius:4px;background:color-mix(in srgb,var(--dsw-alias-brand-primary,#3778db) 10%,transparent);font:600 10.5px/1 ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;white-space:nowrap}
.tm-ctp-item-hint{margin-inline-start:auto;flex:none;font-size:11px;font-weight:500;color:var(--dsw-alias-label-tertiary,color-mix(in srgb,CanvasText 50%,transparent))}
.tm-ctp-muted{padding:4px 6px;color:var(--dsw-alias-label-caption,color-mix(in srgb,CanvasText 50%,transparent));font-size:12px}
.tm-ctp-footer{border-top:1px solid var(--dsw-alias-border-l1,color-mix(in srgb,CanvasText 15%,transparent));padding-top:4px;margin-top:2px}
.tm-ctp-danger{color:var(--dsw-alias-state-error-primary,#d0453b)}
.tm-ctp-error{padding:0 4px;color:var(--dsw-alias-state-error-primary,#d0453b);font-size:12px;white-space:pre-wrap}
.tm-ctp-link{border:0;background:none;padding:0 2px;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
`;

const PinIcon = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M5.5 2.5h5M6.5 2.5v3.2L5 8.2v.8h6v-.8L9.5 5.7V2.5M8 9v4.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
</svg>;
const ChevronIcon = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
  <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
</svg>;

interface Placement { left: number; top?: number; bottom?: number; maxHeight: number }

/**
 * Composer-resident Task picker: a compact pill in the tool row (right of the
 * permission selector) that binds, rebinds, creates, and unbinds the current
 * Session's Task at any point in the conversation.
 */
export function ComposerTaskPill({ sessionId, useInput, inputActions, port, sessions }: ComposerTaskProps) {
  const draft = useInput(snapshot => snapshot.draft);
  const phase = useInput(snapshot => snapshot.phase);
  const draftRef = useRef(draft);
  const phaseRef = useRef(phase);
  draftRef.current = draft;
  phaseRef.current = phase;

  const anchor = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const locked = useRef(false);

  const [open, setOpen] = useState(false);
  const [state, setState] = useState<State>();
  const [bindings, setBindings] = useState<TaskSessionBinding[]>([]);
  const [blank, setBlank] = useState(false);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [placement, setPlacement] = useState<Placement>({ left: 8, bottom: 80, maxHeight: 320 });

  const boundId = bindings.find(item => item.sessionId === sessionId)?.taskId ?? '';
  const bound = boundId ? state?.tasks.find(item => item.task.id === boundId) : undefined;
  const boundTitle = bound?.task.title ?? (boundId ? boundId.slice(0, 8) : '');

  useEffect(() => {
    setOpen(false); setQuery(''); setError('');
  }, [sessionId]);

  // A blank Session is the only place the hand-off prompt belongs; an ongoing
  // conversation only records the association.
  useEffect(() => {
    const source = sessions.statuses?.();
    if (!source) { setBlank(false); return; }
    const read = () => setBlank(source.get().get(sessionId)?.blank === true);
    read();
    return source.subscribe(read);
  }, [sessions, sessionId]);

  useEffect(() => port.subscribe(() => setRevision(value => value + 1)), [port]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setLoadError('');
    void Promise.all([
      port.getState(controller.signal),
      sessions.list(undefined, controller.signal),
    ]).then(([next, list]) => {
      if (controller.signal.aborted) return;
      setState(next); setBindings(list); setLoading(false);
    }, cause => {
      if (controller.signal.aborted) return;
      const message = failure(cause);
      setLoading(false);
      if (!isTransientTransportError(message)) setLoadError(message);
    });
    return () => controller.abort();
  }, [revision, sessionId, port, sessions]);

  // Measure before paint so the popover never flashes at its fallback offset.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const rect = anchor.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(320, window.innerWidth - 16);
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      const above = rect.top - 8;
      const below = window.innerHeight - rect.bottom - 8;
      // The composer sits at the bottom, so the menu normally opens upward;
      // fall back below only when the viewport has no usable room above.
      if (above >= 200 || above >= below) {
        setPlacement({ left, bottom: window.innerHeight - rect.top + 6, maxHeight: Math.min(420, Math.max(120, above)) });
      } else {
        setPlacement({ left, top: rect.bottom + 6, maxHeight: Math.min(420, Math.max(120, below)) });
      }
    };
    const outside = (event: PointerEvent) => {
      if (anchor.current?.contains(event.target as Node) || popup.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); anchor.current?.focus(); } };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    const focus = window.setTimeout(() => search.current?.focus(), 0);
    return () => {
      window.clearTimeout(focus);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const refresh = () => setRevision(value => value + 1);
  /** Close and keep the keyboard on the pill instead of dropping focus to body. */
  const close = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) anchor.current?.focus();
  };

  const bind = async (taskId: string, prompt: boolean) => {
    if (locked.current || busy) return;
    locked.current = true; setBusy(true); setError('');
    try {
      const result = await bindTaskToSession(
        port, sessions, inputActions, sessionId, taskId, draftRef.current,
        { prompt: prompt && phaseRef.current === 'plain' },
      );
      refresh();
      if (result === 'draft-changed') {
        setError('会话已关联，但未写入任务 Prompt：输入框内容、选区或只读状态发生了变化。');
      } else {
        close(true);
      }
    } catch (cause) {
      setError(failure(cause));
    } finally {
      locked.current = false; setBusy(false);
    }
  };

  const create = async () => {
    const title = query.trim();
    if (!title || locked.current || busy) return;
    locked.current = true; setBusy(true); setError('');
    try {
      const record = await port.createTask({ title });
      // The folder exists now even if binding fails; keep the query so the
      // user can retry, and report the binding error in place.
      const result = await bindTaskToSession(
        port, sessions, inputActions, sessionId, record.task.id, draftRef.current,
        { prompt: blank && phaseRef.current === 'plain' },
      );
      setQuery(''); refresh();
      if (result === 'draft-changed') {
        setError('任务已创建并关联，但未写入任务 Prompt：输入框内容、选区或只读状态发生了变化。');
      } else {
        close(true);
      }
    } catch (cause) {
      setError(failure(cause));
    } finally {
      locked.current = false; setBusy(false);
    }
  };

  const unbind = async () => {
    if (!boundId || locked.current || busy) return;
    locked.current = true; setBusy(true); setError('');
    try {
      await sessions.unbind(boundId, sessionId);
      refresh();
      close(true);
    } catch (cause) {
      setError(failure(cause));
    } finally {
      locked.current = false; setBusy(false);
    }
  };

  const tasks = (state?.tasks ?? []).filter(item => !item.task.archived);
  const codes = resolveTaskCodes((state?.tasks ?? []).map(item => item.task));
  const needle = query.trim().toLocaleLowerCase();
  const matches = needle
    ? tasks.filter(item => `${codes.get(item.task.id) ?? ''} ${item.task.title} ${item.task.summary ?? ''}`.toLocaleLowerCase().includes(needle))
    : tasks;
  const depths = depthsOf(tasks);
  const hasExact = !!needle && tasks.some(item => item.task.title.toLocaleLowerCase() === needle);
  const homeReady = !!state?.settings.homeDirectory;

  return <>
    <style>{css}</style>
    <button ref={anchor} type="button" className={`tm-ctp-trigger${boundId ? ' is-bound' : ''}`}
      aria-haspopup="dialog" aria-expanded={open}
      title={boundId
        ? `已关联任务：${boundTitle}${bound?.path ? `\n目录：${bound.path}` : ''}\n点击改绑或解除关联`
        : '将当前会话关联到 taskmd 任务'}
      onClick={() => setOpen(value => !value)}>
      <span className="tm-ctp-pin"><PinIcon /></span>
      <span className="tm-ctp-label">{boundId ? boundTitle : '关联任务'}</span>
      <span className="tm-ctp-chevron"><ChevronIcon /></span>
    </button>
    {open && typeof document !== 'undefined' && createPortal(
      <div ref={popup} className="tm-ctp-menu" role="dialog" aria-label="关联任务到当前会话"
        style={{ left: placement.left, top: placement.top, bottom: placement.bottom, maxHeight: placement.maxHeight }}>
        <input ref={search} className="tm-ctp-search" type="search" value={query}
          placeholder="搜索任务，或输入标题新建…" aria-label="搜索任务"
          onChange={event => setQuery(event.target.value)} />
        <div className="tm-ctp-list" role="group" aria-label="任务">
          {needle && homeReady && !hasExact && <button type="button" className="tm-ctp-item" disabled={busy}
            onClick={() => void create()}>
            <span className="tm-ctp-item-title">+ 新建任务文件夹「{query.trim()}」并关联</span>
          </button>}
          {matches.map(record => {
            const current = record.task.id === boundId;
            const depth = Math.min(depths.get(record.task.id) ?? 0, 4);
            return <button key={record.task.id} type="button" disabled={busy}
              className={`tm-ctp-item${current ? ' is-current' : ''}`}
              style={depth ? { paddingLeft: 8 + depth * 12 } : undefined}
              title={record.task.summary || record.path}
              onClick={() => void bind(record.task.id, blank)}>
              {codes.get(record.task.id) && <span className="tm-ctp-code">{codes.get(record.task.id)}</span>}
              <span className="tm-ctp-item-title">{record.task.title}</span>
              {current && <span className="tm-ctp-item-hint">当前</span>}
            </button>;
          })}
          {!loading && !matches.length && <p className="tm-ctp-muted">
            {!homeReady ? '尚未配置 Home。请先在任务面板选择 Home。' : tasks.length ? '无匹配任务。' : '还没有任务，输入标题即可新建。'}
          </p>}
          {loading && !state && <p className="tm-ctp-muted">正在读取任务…</p>}
        </div>
        {loadError && <p className="tm-ctp-error" role="alert">{loadError} <button type="button" className="tm-ctp-link" onClick={refresh}>重试</button></p>}
        {error && <p className="tm-ctp-error" role="alert">{error}</p>}
        {boundId && <div className="tm-ctp-footer">
          <button type="button" className="tm-ctp-item tm-ctp-danger" disabled={busy} onClick={() => void unbind()}>
            <span className="tm-ctp-item-title">解除当前任务关联</span>
          </button>
        </div>}
      </div>,
      document.body,
    )}
  </>;
}
