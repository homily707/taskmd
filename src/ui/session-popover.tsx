import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import type { TaskSessionBinding } from '../types.js';
import type { SessionStatus } from './port.js';
import { levelLabels, levelOf } from './agent-status.js';

export type SessionMenuOpener = (
  sessionId: string,
  title: string,
  point: { x: number; y: number },
) => boolean;

export interface SessionPickerState {
  taskId: string;
  anchor: HTMLElement;
  pinned: boolean;
}

export type SessionPopoverPlacement = 'side' | 'below';

/** One compact aggregate for a Task row: session count tinted by the worst Session state. */
export function sessionBadge(
  statuses: SessionStatus[],
  count: number,
): { text: string; level: string } {
  const levels = statuses.map(levelOf);
  if (levels.includes('attention')) return { text: `⚠ ${count}`, level: 'attention' };
  if (levels.includes('running')) return { text: `● ${count}`, level: 'running' };
  if (levels.includes('fresh')) return { text: `✓ ${count}`, level: 'fresh' };
  return { text: String(count), level: 'idle' };
}

/** Reuse the DSH menu; leave browser context menus alone when the service is missing. */
export function sessionContextMenu(
  event: ReactMouseEvent<HTMLElement>,
  id: string,
  title: string,
  open?: SessionMenuOpener,
) {
  if (open?.(id, title, { x: event.clientX, y: event.clientY })) event.preventDefault();
}

export function sessionContextKey(
  event: ReactKeyboardEvent<HTMLElement>,
  id: string,
  title: string,
  open?: SessionMenuOpener,
) {
  if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return;
  const rect = event.currentTarget.getBoundingClientRect();
  if (open?.(id, title, { x: rect.left + 16, y: rect.bottom })) event.preventDefault();
}

export function useSessionPicker() {
  const [picker, setPicker] = useState<SessionPickerState>();
  const hoverOpen = useRef<number | undefined>(undefined);
  const hoverClose = useRef<number | undefined>(undefined);

  const clearHover = useCallback(() => {
    if (hoverOpen.current !== undefined) {
      window.clearTimeout(hoverOpen.current);
      hoverOpen.current = undefined;
    }
    if (hoverClose.current !== undefined) {
      window.clearTimeout(hoverClose.current);
      hoverClose.current = undefined;
    }
  }, []);

  const closePicker = useCallback((restoreFocus = false) => {
    clearHover();
    setPicker(current => {
      if (restoreFocus) current?.anchor.focus();
      return undefined;
    });
  }, [clearHover]);

  useEffect(() => clearHover, [clearHover]);

  const scheduleClose = useCallback(() => {
    if (hoverOpen.current !== undefined) {
      window.clearTimeout(hoverOpen.current);
      hoverOpen.current = undefined;
    }
    if (hoverClose.current !== undefined) window.clearTimeout(hoverClose.current);
    hoverClose.current = window.setTimeout(() => {
      setPicker(current => (current && !current.pinned ? undefined : current));
      hoverClose.current = undefined;
    }, 180);
  }, []);

  const cancelClose = useCallback(() => {
    if (hoverClose.current !== undefined) {
      window.clearTimeout(hoverClose.current);
      hoverClose.current = undefined;
    }
  }, []);

  const openPicker = useCallback((taskId: string, anchor: HTMLElement, pinned: boolean) => {
    clearHover();
    setPicker(current =>
      current?.taskId === taskId && current.pinned === pinned && pinned
        ? undefined
        : { taskId, anchor, pinned },
    );
  }, [clearHover]);

  const hoverPicker = useCallback((taskId: string, anchor: HTMLElement, delay = 300) => {
    cancelClose();
    if (hoverOpen.current !== undefined) window.clearTimeout(hoverOpen.current);
    hoverOpen.current = window.setTimeout(() => {
      setPicker(current => (current?.pinned ? current : { taskId, anchor, pinned: false }));
      hoverOpen.current = undefined;
    }, delay);
  }, [cancelClose]);

  return {
    picker,
    setPicker,
    clearHover,
    closePicker,
    scheduleClose,
    cancelClose,
    openPicker,
    hoverPicker,
  };
}

/**
 * Place the floating list either outside the sidebar (`side`) or anchored
 * directly below the task row (`below`) so narrow sidecar iframes never clip it.
 */
function popoverPosition(anchor: HTMLElement, placement: SessionPopoverPlacement) {
  const rect = anchor.getBoundingClientRect();
  const maxHeight = Math.min(320, Math.max(120, window.innerHeight - 16));
  if (placement === 'below') {
    const width = Math.min(300, Math.max(180, window.innerWidth - 16));
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    if (spaceBelow < 160 && spaceAbove > spaceBelow) {
      const clampedHeight = Math.min(maxHeight, spaceAbove);
      return {
        left,
        top: Math.max(8, rect.top - clampedHeight - 4),
        width,
        maxHeight: clampedHeight,
      };
    }
    return {
      left,
      top: Math.min(rect.bottom + 4, Math.max(8, window.innerHeight - 128)),
      width,
      maxHeight: Math.min(maxHeight, Math.max(120, spaceBelow)),
    };
  }
  const width = 272;
  let left = rect.right + 8;
  if (left + width > window.innerWidth - 8) left = Math.max(8, rect.left - width - 8);
  let top = rect.top - 2;
  if (top + maxHeight > window.innerHeight - 8) top = Math.max(8, window.innerHeight - 8 - maxHeight);
  return { left, top, width, maxHeight };
}

/** Portalled so sidebar/iframe overflow cannot clip it. */
export function SessionPopover({
  taskTitle,
  anchor,
  pinned,
  bindings,
  statuses,
  sessionTitle,
  onOpen,
  onOpenTask,
  onReference,
  onClose,
  onEnter,
  onLeave,
  onSessionMenu,
  showSourceBadges = false,
  placement = 'side',
}: {
  taskTitle: string;
  anchor: HTMLElement;
  pinned: boolean;
  bindings: TaskSessionBinding[];
  statuses: Map<string, SessionStatus>;
  sessionTitle(sessionId: string, status?: SessionStatus): string;
  onOpen(sessionId: string): void;
  onOpenTask?(): void;
  onReference?(sessionId: string, status?: SessionStatus): void;
  onClose(restoreFocus?: boolean): void;
  onEnter(): void;
  onLeave(): void;
  onSessionMenu?: SessionMenuOpener;
  showSourceBadges?: boolean;
  placement?: SessionPopoverPlacement;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(() => popoverPosition(anchor, placement));

  useEffect(() => {
    const update = () => setPosition(popoverPosition(anchor, placement));
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [anchor, placement]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    element.setAttribute('popover', 'auto');
    const native = typeof element.showPopover === 'function';
    if (native) {
      try {
        element.showPopover();
      } catch {
        /* already open */
      }
    }
    const toggle = (event: Event) => {
      if ((event as Event & { newState?: string }).newState === 'closed') onClose();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose(true);
    };
    const outside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || root.current?.contains(target) || anchor.contains(target)) return;
      onClose(false);
    };
    element.addEventListener('toggle', toggle);
    document.addEventListener('keydown', escape, true);
    if (!native) document.addEventListener('pointerdown', outside, true);
    return () => {
      element.removeEventListener('toggle', toggle);
      document.removeEventListener('keydown', escape, true);
      if (!native) document.removeEventListener('pointerdown', outside, true);
      if (native) {
        try {
          element.hidePopover();
        } catch {
          /* already closed */
        }
      }
    };
  }, [anchor, onClose]);

  useEffect(() => {
    if (!pinned) return;
    const frame = requestAnimationFrame(() =>
      root.current?.querySelector<HTMLButtonElement>('[data-session-item]:not(:disabled)')?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [pinned]);

  const move = (direction: 1 | -1) => {
    const items = [
      ...(root.current?.querySelectorAll<HTMLButtonElement>('[data-session-item]:not(:disabled)') ??
        []),
    ];
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(index + direction + items.length) % items.length]!.focus();
  };

  return (
    <div
      ref={root}
      className="taskmd-session-popover"
      role="dialog"
      aria-label={`选择会话：${taskTitle}`}
      style={{
        left: position.left,
        top: position.top,
        width: position.width,
        maxHeight: position.maxHeight,
      }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onKeyDown={event => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          move(1);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          move(-1);
        }
      }}
    >
      {bindings.map(binding => {
        const status = statuses.get(binding.sessionId);
        const level = status ? levelOf(status) : 'idle';
        const archived = !!status?.archived;
        const isDsh = status?.source === 'dsh';
        const statusText = archived
          ? '已归档'
          : status?.pending === 'approval'
            ? '等待审批'
            : status?.pending === 'plan-review'
              ? '等待评审'
              : status?.pending === 'question'
                ? '等待回答'
                : status
                  ? levelLabels[level]
                  : '读取中…';
        const sourceTag = showSourceBadges || isDsh ? (
          <span
            className={`taskmd-source-tag is-${isDsh ? 'dsh' : 'agy'}`}
            title={isDsh && status?.profile ? `DSH · ${status.profile}` : isDsh ? 'DSH' : 'AGY'}
          >
            {isDsh ? 'DSH' : 'AGY'}
          </span>
        ) : null;
        if (isDsh && onReference) {
          return (
            <div key={binding.sessionId} className="taskmd-session-popover-row">
              <button
                type="button"
                data-session-item
                className="taskmd-session-popover-item"
                title={status?.interactionSummary
                  ? `${statusText}：${status.interactionSummary}`
                  : (status?.profile ? `DSH · ${status.profile} · 点击前往处理` : binding.sessionId)}
                onClick={() => onOpen(binding.sessionId)}
              >
                <span className={`taskmd-session-dot is-${level}`} aria-hidden="true" />
                {sourceTag}
                <span className="taskmd-session-popover-name">
                  {sessionTitle(binding.sessionId, status)}
                </span>
                <span className={`taskmd-session-popover-meta taskmd-status-text is-${level}`}>
                  {statusText}
                </span>
              </button>
              <button
                type="button"
                data-session-item
                className="taskmd-session-popover-ref"
                title="引用该 DSH 会话到当前 AGY 输入框"
                onClick={event => {
                  event.stopPropagation();
                  onReference(binding.sessionId, status);
                }}
              >
                引用
              </button>
            </div>
          );
        }
        return (
          <button
            type="button"
            key={binding.sessionId}
            data-session-item
            className="taskmd-session-popover-item"
            aria-disabled={archived || undefined}
            title={archived ? '该 Session 已归档，请先在会话列表中恢复' : binding.sessionId}
            onContextMenu={event =>
              sessionContextMenu(
                event,
                binding.sessionId,
                sessionTitle(binding.sessionId, status),
                onSessionMenu,
              )
            }
            onKeyDown={event =>
              sessionContextKey(
                event,
                binding.sessionId,
                sessionTitle(binding.sessionId, status),
                onSessionMenu,
              )
            }
            onClick={() => {
              if (!archived) onOpen(binding.sessionId);
            }}
          >
            <span className={`taskmd-session-dot is-${level}`} aria-hidden="true" />
            {sourceTag}
            <span className="taskmd-session-popover-name">
              {sessionTitle(binding.sessionId, status)}
            </span>
            <span className={`taskmd-session-popover-meta taskmd-status-text is-${level}`}>
              {statusText}
            </span>
          </button>
        );
      })}
      {!bindings.length && (
        <p className="taskmd-session-popover-empty">该任务还没有关联会话。</p>
      )}
      {onOpenTask && (
        <div className="taskmd-session-popover-actions">
          <button
            type="button"
            data-session-item
            className="taskmd-session-popover-item"
            onClick={onOpenTask}
          >
            <span className="taskmd-session-popover-name">查看任务正文与设置</span>
            <span className="taskmd-session-popover-meta">↗</span>
          </button>
        </div>
      )}
    </div>
  );
}
