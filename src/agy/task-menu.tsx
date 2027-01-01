import { useEffect, useRef, useState } from 'react';
import { COLLAB_ACTIONS, type CollabActionId } from './collab-prompts.js';

export interface TaskContextMenuProps {
  taskCode?: string;
  taskTitle: string;
  archived: boolean;
  point: { x: number; y: number };
  showCollab: boolean;
  canReveal: boolean;
  onOpenDetail(): void;
  onReveal?(): void;
  onCollab(action: CollabActionId): void;
  onToggleArchive(): void;
  onDelete(): void;
  onClose(): void;
}

function clampMenuPosition(point: { x: number; y: number }, width: number, estimatedHeight: number) {
  if (typeof window === 'undefined') {
    return { left: point.x, top: point.y, width };
  }
  const margin = 8;
  const maxWidth = Math.min(width, Math.max(180, window.innerWidth - margin * 2));
  const left = Math.max(margin, Math.min(point.x, window.innerWidth - maxWidth - margin));
  const maxHeight = Math.max(160, window.innerHeight - margin * 2);
  const height = Math.min(estimatedHeight, maxHeight);
  const top = Math.max(margin, Math.min(point.y, window.innerHeight - height - margin));
  return { left, top, width: maxWidth, maxHeight };
}

export function TaskContextMenu({
  taskCode,
  taskTitle,
  archived,
  point,
  showCollab,
  canReveal,
  onOpenDetail,
  onReveal,
  onCollab,
  onToggleArchive,
  onDelete,
  onClose,
}: TaskContextMenuProps) {
  const root = useRef<HTMLDivElement>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const estimatedHeight = 140 + (canReveal ? 30 : 0) + (showCollab ? 186 : 0);
  const pos = clampMenuPosition(point, 224, estimatedHeight);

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
      onClose();
    };
    const outside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || root.current?.contains(target)) return;
      onClose();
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
  }, [onClose]);

  const moveFocus = (direction: 1 | -1) => {
    const items = [...(root.current?.querySelectorAll<HTMLButtonElement>('[data-task-menu-item]:not(:disabled)') ?? [])];
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(index + direction + items.length) % items.length]!.focus();
  };

  const revealLabel = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform || navigator.userAgent)
    ? '在 Finder 中显示'
    : '在文件管理器中显示';

  return (
    <div
      ref={root}
      className="taskmd-task-menu"
      role="menu"
      aria-label={`任务菜单：${taskTitle}`}
      style={{
        left: pos.left,
        top: pos.top,
        width: pos.width,
        maxHeight: pos.maxHeight,
      }}
      onContextMenu={event => event.preventDefault()}
      onKeyDown={event => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          moveFocus(1);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          moveFocus(-1);
        }
      }}
    >
      <div className="taskmd-task-menu-head" title={taskCode ? `${taskCode} ${taskTitle}` : taskTitle}>
        {taskCode && <span className="taskmd-code-badge">{taskCode}</span>}
        <span className="taskmd-task-menu-title">{taskTitle}</span>
      </div>

      <button
        type="button"
        role="menuitem"
        data-task-menu-item
        className="taskmd-task-menu-item"
        onClick={() => {
          onClose();
          onOpenDetail();
        }}
      >
        打开任务正文
      </button>

      {canReveal && onReveal && (
        <button
          type="button"
          role="menuitem"
          data-task-menu-item
          className="taskmd-task-menu-item"
          onClick={() => {
            onClose();
            onReveal();
          }}
        >
          {revealLabel}
        </button>
      )}

      {showCollab && (
        <>
          <div className="taskmd-task-menu-sep" role="separator" />
          <div className="taskmd-task-menu-group">与 DSH 协作</div>
          {COLLAB_ACTIONS.map(action => (
            <button
              key={action.id}
              type="button"
              role="menuitem"
              data-task-menu-item
              className="taskmd-task-menu-item"
              onClick={() => {
                onClose();
                onCollab(action.id);
              }}
            >
              {action.label}
            </button>
          ))}
        </>
      )}

      <div className="taskmd-task-menu-sep" role="separator" />
      <button
        type="button"
        role="menuitem"
        data-task-menu-item
        title={archived ? '恢复原目录中的任务' : '将任务和子任务移入 archived/ 并解除全部会话关联'}
        className="taskmd-task-menu-item"
        onClick={() => {
          onClose();
          onToggleArchive();
        }}
      >
        {archived ? '取消归档' : '归档'}
      </button>

      {confirmingDelete ? (
        <div className="taskmd-task-menu-confirm" role="group" aria-label="确认删除任务">
          <span>移入 deleted/？</span>
          <button
            type="button"
            data-task-menu-item
            className="taskmd-task-menu-confirm-btn is-danger"
            onClick={() => {
              onClose();
              onDelete();
            }}
          >
            确认删除
          </button>
          <button
            type="button"
            data-task-menu-item
            className="taskmd-task-menu-confirm-btn"
            onClick={() => setConfirmingDelete(false)}
          >
            取消
          </button>
        </div>
      ) : (
        <button
          type="button"
          role="menuitem"
          data-task-menu-item
          className="taskmd-task-menu-item is-danger"
          onClick={() => setConfirmingDelete(true)}
        >
          删除
        </button>
      )}
    </div>
  );
}
