import { useId, useMemo, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { State } from '../types.js';
import type { SessionCapability, SessionStatus, TaskPort } from './port.js';
import { chipLabel } from './agent-status.js';
import { outlineRows } from './outline-model.js';
import {
  SessionPopover,
  sessionBadge,
  useSessionPicker,
  type SessionPopoverPlacement,
} from './session-popover.js';
import { failure, sessionLabel, subtreeViews, useAgentView } from './shared.js';
import { mainSession, openMainSession } from './main-session.js';
import { MainSessionBadge, TaskCode } from './session-controls.js';

export function TaskOutline({
  state,
  port,
  selected,
  onSelect,
  onChanged,
  agent,
  sessions,
  onOpenSession,
  onReferenceSession,
  onOpenTask,
  onTaskContextMenu,
  showSourceBadges = false,
  popoverPlacement = 'below',
}: {
  state: State;
  port: TaskPort;
  selected?: string;
  onSelect(id: string, navigationError?: string): void;
  onChanged(): Promise<void>;
  agent: ReturnType<typeof useAgentView>;
  sessions?: SessionCapability;
  onOpenSession?(taskId: string, sessionId: string): void;
  onReferenceSession?(taskId: string, sessionId: string, status?: SessionStatus): void;
  onOpenTask?(taskId: string): void;
  onTaskContextMenu?(taskId: string, point: { x: number; y: number }): void;
  showSourceBadges?: boolean;
  popoverPlacement?: SessionPopoverPlacement;
}) {
  const [collapsed, setCollapsed] = useState(new Set<string>());
  const [query, setQuery] = useState('');
  const [archived, setArchived] = useState(false);
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [parent, setParent] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ids = useId();
  const {
    picker,
    setPicker,
    clearHover,
    closePicker,
    scheduleClose,
    cancelClose,
    openPicker,
    hoverPicker,
  } = useSessionPicker();
  const rows = outlineRows(state.tasks, collapsed, archived, query);
  const subtree = useMemo(() => sessions?.mainSessionOnly ? agent.views : subtreeViews(state.tasks.map(record => record.task), agent.views), [sessions, state, agent.views]);
  const pickerTask = picker ? state.tasks.find(record => record.task.code === picker.taskId) : undefined;
  return <nav aria-label="任务大纲" className="taskmd-outline">
    <div className="taskmd-filters">
      <label className="taskmd-visually-hidden" htmlFor={`${ids}-search`}>搜索任务</label>
      <input id={`${ids}-search`} type="search" aria-label="搜索任务" placeholder="搜索任务" value={query} onChange={event => setQuery(event.target.value)} />
      {state.tasks.some(item => item.task.archived) && <label className="taskmd-check"><input type="checkbox" checked={archived} onChange={event => setArchived(event.target.checked)} />含旧归档</label>}
    </div>
    <details className="taskmd-create"><summary><span aria-hidden="true">＋</span> 新建任务</summary>
      <form onSubmit={event => {
        event.preventDefault(); if (busy || !title.trim()) return;
        setBusy(true); setError('');
        void port.createTask({ title: title.trim(), parent: parent || null, ...(code.trim() ? { code: code.trim() } : {}) }).then(async record => {
          setTitle(''); setCode(''); await onChanged(); onSelect(record.task.code);
        }).catch(cause => setError(failure(cause))).finally(() => setBusy(false));
      }}>
        <label htmlFor={`${ids}-title`}>任务标题</label><input id={`${ids}-title`} aria-label="任务标题" required value={title} onChange={event => setTitle(event.target.value)} />
        <label htmlFor={`${ids}-code`}>代号（可选，留空自动分配）</label><input id={`${ids}-code`} aria-label="任务代号" placeholder="如 AM0 或 AM0.1" value={code} onChange={event => setCode(event.target.value)} />
        <label htmlFor={`${ids}-parent`}>父任务（可选）</label><select id={`${ids}-parent`} value={parent} onChange={event => setParent(event.target.value)}>
          <option value="">顶层任务</option>{state.tasks.filter(record => !record.task.archived).map(({ task }) => <option key={task.code} value={task.code}>{task.code} · {task.title}</option>)}
        </select><button disabled={busy || !title.trim() || !state.settings.homeDirectory}>创建任务</button>
      </form>
    </details>
    {(error || agent.error) && <p role="alert" className="taskmd-error">{error || agent.error}
      {sessions?.mainSessionOnly && agent.error && <button type="button" onClick={agent.refresh}>重试</button>}
    </p>}
    <ul className="taskmd-tree taskmd-outline-tree">{rows.map(({ task, code: taskCode, depth, hasChildren }) => {
      const bindings = agent.bindingsByTask.get(taskCode) ?? [];
      const main = sessions?.mainSessionOnly && !task.archived ? mainSession(bindings[0], agent.statuses) : undefined;
      const boundStatuses = (sessions?.mainSessionOnly ? [] : bindings)
        .map(binding => agent.statuses.get(binding.sessionId))
        .filter((status): status is SessionStatus => !!status);
      const badge = !sessions?.mainSessionOnly && onOpenSession && bindings.length ? sessionBadge(boundStatuses, bindings.length) : undefined;
      const view = subtree.get(taskCode);
      const chip = !sessions?.mainSessionOnly && view ? chipLabel(view, view.statuses.length) : undefined;
      return <li key={task.code} style={{ '--task-depth': depth } as CSSProperties}>
        <div
          className={`taskmd-outline-row${selected === task.code ? ' is-selected' : ''}${task.archived ? ' is-archived' : ''}`}
          onMouseEnter={event => {
            if (badge) hoverPicker(task.code, event.currentTarget);
          }}
          onMouseLeave={() => {
            if (onOpenSession) scheduleClose();
          }}
          onContextMenu={event => {
            if (!onTaskContextMenu) return;
            event.preventDefault();
            clearHover();
            setPicker(undefined);
            onTaskContextMenu(task.code, { x: event.clientX, y: event.clientY });
          }}
        >
          {hasChildren ? <button type="button" className="taskmd-fold" aria-label={`${collapsed.has(task.code) ? '展开' : '收起'} ${task.title}`} aria-expanded={!collapsed.has(task.code)} onClick={() => setCollapsed(previous => {
            const next = new Set(previous); if (next.has(task.code)) next.delete(task.code); else next.add(task.code); return next;
          })}>{collapsed.has(task.code) ? '▸' : '▾'}</button> : <span className="taskmd-fold" aria-hidden="true" />}
          {sessions?.mainSessionOnly
            ? <TaskCode code={taskCode} title={task.title} onOpen={() => (onOpenTask ?? onSelect)(task.code)} />
            : <span className="taskmd-code-badge" title={`任务代号：${taskCode}`}>{taskCode}</span>}
          <button
            type="button"
            className="taskmd-outline-label"
            data-single-line={sessions?.mainSessionOnly || undefined}
            title={sessions?.mainSessionOnly ? `${taskCode} ${task.title}${main ? ` · ${main.host} · ${main.label} · ${main.hint}` : ''}` : undefined}
            aria-current={selected === task.code ? 'page' : undefined}
            aria-label={main ? `${taskCode} ${task.title}，${main.host}，${main.label}，${main.hint}` : undefined}
            onClick={() => {
              clearHover();
              setPicker(undefined);
              if (sessions?.mainSessionOnly) setError('');
              if (main?.canOpen && sessions) {
                void openMainSession(sessions, main.binding).catch(cause => {
                  onSelect(task.code, failure(cause));
                });
                return;
              }
              onSelect(task.code);
            }}
            onKeyDown={event => {
              if (!onTaskContextMenu) return;
              if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return;
              event.preventDefault();
              clearHover();
              setPicker(undefined);
              const rect = event.currentTarget.getBoundingClientRect();
              onTaskContextMenu(task.code, { x: rect.left + 16, y: rect.bottom + 4 });
            }}
          >
            <strong>{task.title}</strong>
            {task.archived && <small>已归档</small>}
            {main && <MainSessionBadge main={main} />}
          </button>
          {badge ? (
            <button
              type="button"
              className={`taskmd-session-badge is-${badge.level}`}
              aria-label={`${task.title} 的 ${bindings.length} 个会话${chip ? `，${chip}` : ''}`}
              title={chip ? `${chip} · ${bindings.length} 个会话` : `${bindings.length} 个会话`}
              aria-expanded={picker?.taskId === task.code}
              onClick={event => {
                event.stopPropagation();
                openPicker(task.code, event.currentTarget, true);
              }}
            >
              {badge.text}
            </button>
          ) : (
            chip && <span className={`taskmd-agent-chip is-${view!.level}`} title={chip}>{chip}</span>
          )}
        </div>
      </li>;
    })}</ul>
    {!rows.length && <p className="taskmd-empty-inline">{query ? '没有匹配的任务。' : '从新建任务开始，正文保存在 Home。'}</p>}
    {onOpenSession && picker && pickerTask && typeof document !== 'undefined' && createPortal(
      <SessionPopover
        taskTitle={pickerTask.task.title}
        anchor={picker.anchor}
        pinned={picker.pinned}
        bindings={agent.bindingsByTask.get(picker.taskId) ?? []}
        statuses={agent.statuses}
        sessionTitle={(sessionId, status) =>
          sessions ? sessionLabel(sessions, sessionId, status) : (status?.title || sessionId)
        }
        onOpen={sessionId => {
          setPicker(undefined);
          onOpenSession(picker.taskId, sessionId);
        }}
        onReference={onReferenceSession ? (sessionId, status) => {
          setPicker(undefined);
          onReferenceSession(picker.taskId, sessionId, status);
        } : undefined}
        onOpenTask={onOpenTask ? () => {
          setPicker(undefined);
          onOpenTask(picker.taskId);
        } : undefined}
        showSourceBadges={showSourceBadges}
        onEnter={cancelClose}
        onLeave={scheduleClose}
        onClose={closePicker}
        placement={popoverPlacement}
      />,
      document.body,
    )}
  </nav>;
}
