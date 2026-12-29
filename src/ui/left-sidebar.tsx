import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import type { SessionCapability, SessionStatus, TaskPort } from './port.js';
import { levelOf, relativeActivity } from './agent-status.js';
import { outlineRows } from './outline-model.js';
import {
  sessionContextKey,
  sessionContextMenu,
  type SessionMenuOpener,
} from './session-popover.js';
import { localBinding, mainSession, openMainSession } from './main-session.js';
import { MainSessionBadge, TaskMaterials } from './session-controls.js';
import { HomeConfiguration } from './settings.js';
import { failure, isTransientTransportError, sessionLabel, useAgentView, useTasks } from './shared.js';
import { isStringList, useStored } from './view-state.js';
import { styles } from './styles.js';

const isStringOrUndefined = (value: unknown): value is string | undefined => value === undefined || typeof value === 'string';
const toggle = (list: string[], id: string) => list.includes(id) ? list.filter(value => value !== id) : [...list, id];

/** A task has one destination and a separate shortcut to its materials. */
export function TaskmdLeftSidebar({ port, sessions, wide, expandSidebar, onOpenTask, showSessions, activeSessionId, onSessionMenu }: {
  port: TaskPort; sessions: SessionCapability; wide: boolean; expandSidebar(): void;
  onOpenTask(id: string): void; showSessions(): void;
  activeSessionId?: string; onSessionMenu?: SessionMenuOpener;
}) {
  const { state, error, refresh } = useTasks(port);
  const agent = useAgentView(sessions, port);
  const [selected, setSelected] = useStored<string | undefined>('leftSelected', undefined, isStringOrUndefined);
  const [collapsedList, setCollapsedList] = useStored<string[]>('leftCollapsed', [], isStringList);
  const [query, setQuery] = useState('');
  const [archived, setArchived] = useState(false);
  const [busy, setBusy] = useState<string>();
  const [actionError, setActionError] = useState('');
  const [title, setTitle] = useState('');
  const [parent, setParent] = useState('');
  const [creating, setCreating] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState('');
  const ids = useId();
  const collapsed = useMemo(() => new Set(collapsedList), [collapsedList]);
  const rows = useMemo(() => outlineRows(state?.tasks ?? [], collapsed, archived, query), [state, collapsed, archived, query]);
  const expandAll = !!query;
  const taskCount = state?.tasks.filter(record => !record.task.archived).length;
  const homeName = state?.settings.homeDirectory.split(/[\\/]/).filter(Boolean).pop();
  const shownError = [error, actionError, agent.error].find(message => !!message && !isTransientTransportError(message)) ?? '';
  const reload = () => { setActionError(''); agent.refresh(); void refresh(); };
  // Entering a Session owns the row highlight: its bound Task, if any, is the
  // selection; a Session with no bound Task selects nothing.
  const activeCode = activeSessionId && localBinding(agent.bindings, activeSessionId)?.taskId;

  const activateTask = async (id: string, main?: ReturnType<typeof mainSession>) => {
    setSelected(id);
    setActionError('');
    if (!main?.canOpen) { onOpenTask(id); return; }
    setBusy(id);
    try { await openMainSession(sessions, main.binding); }
    catch (cause) { setActionError(`${failure(cause)} 请核对主会话。`); onOpenTask(id); }
    finally { setBusy(previous => previous === id ? undefined : previous); }
  };

  if (!wide) return <div className="taskmd-app taskmd-left-rail-wrap"><style>{styles}</style>
    <button type="button" className="taskmd-rail-button" title="展开任务大纲" aria-label="展开任务大纲" onClick={expandSidebar}>
      <span aria-hidden="true">☰</span><span className="taskmd-visually-hidden">任务大纲</span>
    </button>
    <button type="button" className="taskmd-rail-button" title="切换到 DSH 会话列表" aria-label="切换到 DSH 会话列表" onClick={showSessions}>
      <span aria-hidden="true">◫</span><span className="taskmd-visually-hidden">会话列表</span>
    </button>
  </div>;

  return <aside className="taskmd-app taskmd-left-sidebar">
    <style>{styles}</style>
    <header className="taskmd-left-header">
      <div className="taskmd-left-brand"><h2>任务</h2><span className="taskmd-count">{taskCount ?? '…'}</span></div>
      <div className="taskmd-left-tools">
        <button type="button" className="taskmd-icon-button" aria-label="新建任务" title="新建任务" aria-expanded={createOpen} onClick={() => setCreateOpen(value => !value)}>＋</button>
        <button type="button" className="taskmd-icon-button" aria-label="刷新任务" title="刷新任务" onClick={reload}>↻</button>
        <button type="button" className="taskmd-text-button" onClick={showSessions}>会话</button>
      </div>
    </header>
    <ActiveSessions sessions={sessions} onSessionMenu={onSessionMenu} />
    <div className="taskmd-left-search">
      <label className="taskmd-visually-hidden" htmlFor={`${ids}-search`}>搜索任务</label>
      <div className="taskmd-search-row">
        <div className="taskmd-search-box">
          <span aria-hidden="true" className="taskmd-search-icon">⌕</span>
          <input id={`${ids}-search`} type="search" value={query} placeholder="搜索任务" onChange={event => setQuery(event.target.value)} />
          {!!query && <button type="button" className="taskmd-search-clear" aria-label="清除搜索" onClick={() => setQuery('')}>×</button>}
        </div>
      </div>
    </div>
    {createOpen && <form className="taskmd-left-create" onSubmit={event => {
      event.preventDefault(); if (creating || !title.trim()) return;
      setCreating(true); setCreateError('');
      void port.createTask({ title: title.trim(), parent: parent || null }).then(async record => {
        setTitle(''); setParent(''); setCreateOpen(false); await refresh(); setSelected(record.task.code); onOpenTask(record.task.code);
      }).catch(cause => setCreateError(failure(cause))).finally(() => setCreating(false));
    }}>
      <label className="taskmd-visually-hidden" htmlFor={`${ids}-title`}>任务标题</label>
      <input id={`${ids}-title`} aria-label="任务标题" placeholder="任务标题" required autoFocus value={title} onChange={event => setTitle(event.target.value)} />
      <label className="taskmd-visually-hidden" htmlFor={`${ids}-parent`}>父任务（可选）</label>
      <select id={`${ids}-parent`} aria-label="父任务" value={parent} onChange={event => setParent(event.target.value)}>
        <option value="">顶层任务</option>
        {state?.tasks.filter(record => !record.task.archived).map(({ task }) => <option key={task.code} value={task.code}>{task.code} · {task.title}</option>)}
      </select>
      <div className="taskmd-left-create-actions">
        <button type="submit" disabled={creating || !title.trim() || !state?.settings.homeDirectory}>{creating ? '创建中…' : '创建'}</button>
        <button type="button" onClick={() => setCreateOpen(false)}>取消</button>
      </div>
      {createError && <p role="alert" className="taskmd-error">{createError}</p>}
    </form>}
    <div className="taskmd-left-scroll">
      {shownError && <p role="alert" className="taskmd-error">{shownError} <button type="button" className="taskmd-inline-button" onClick={reload}>重新加载</button></p>}
      <nav aria-label="任务导航">
        <ul className="taskmd-tree taskmd-nav-tree">{rows.map(({ task, code: taskCode, depth, hasChildren }) => {
          const highlighted = activeSessionId ? activeCode === taskCode : taskCode === selected;
          const main = task.archived ? undefined : mainSession(agent.bindingsByTask.get(taskCode)?.[0], agent.statuses);
          const target = main?.canOpen ? main.binding.sessionId : undefined;
          const sessionName = target ? sessionLabel(sessions, target, main?.status) : '';
          return <li key={task.code} style={{ '--task-depth': depth } as CSSProperties}>
            <div className={`taskmd-nav-row${highlighted ? ' is-selected' : ''}${busy === task.code ? ' is-busy' : ''}${task.archived ? ' is-archived' : ''}`}>
              <button type="button" className="taskmd-nav-hit"
                aria-label={`${taskCode} ${task.title}，${main ? `${main.host}，${main.label}，${main.hint}` : '查看资料'}`}
                title={`${task.title} · ${main?.hint ?? '查看资料'}`}
                aria-current={highlighted ? 'true' : undefined}
                disabled={busy === task.code}
                onContextMenu={target ? event => sessionContextMenu(event, target, sessionName, onSessionMenu) : undefined}
                onKeyDown={target ? event => sessionContextKey(event, target, sessionName, onSessionMenu) : undefined}
                onClick={() => void activateTask(task.code, main)} />
              {hasChildren
                ? expandAll
                  ? <span className="taskmd-nav-fold" aria-hidden="true">▾</span>
                  : <button type="button" className="taskmd-nav-fold" aria-label={`${collapsed.has(task.code) ? '展开' : '折叠'} ${task.title} 的子任务`} aria-expanded={!collapsed.has(task.code)} onClick={() => setCollapsedList(previous => toggle(previous, task.code))}>{collapsed.has(task.code) ? '▸' : '▾'}</button>
                : <span className="taskmd-nav-fold" aria-hidden="true" />}
              <span className="taskmd-nav-label">
                <span className="taskmd-row-title">
                  <span className="taskmd-code-badge">{taskCode}</span>
                  <span className="taskmd-nav-title">{task.title}</span>
                </span>
                {main && <MainSessionBadge main={main} />}
              </span>
              <TaskMaterials title={task.title} onOpen={() => void activateTask(task.code)} />
            </div>
          </li>;
        })}</ul>
      </nav>
      {!rows.length && <div className="taskmd-empty-inline">{query ? '没有匹配的任务。' : state ? '还没有任务。' : '正在读取任务…'}{query && <button type="button" className="taskmd-inline-button" onClick={() => setQuery('')}>清除筛选</button>}</div>}
    </div>
    <footer className="taskmd-left-footer">
      <div className="taskmd-left-footer-row">
        <label className="taskmd-check taskmd-archive-toggle" title="显示已归档任务"><input type="checkbox" checked={archived} onChange={event => setArchived(event.target.checked)} />已归档</label>
        <p className="taskmd-home" title={state?.settings.homeDirectory}>Home · {homeName || '尚未配置'}</p>
      </div>
      <HomeConfiguration key={`${state?.settings.homeDirectory}:${state?.settings.tasksDirectory}`} settings={state?.settings ?? { homeDirectory: '', homeWorkspaceId: null, tasksDirectory: 'tasks' }} port={port} sessions={sessions} onChanged={refresh} />
      {!!state?.diagnostics.length && <details className="taskmd-diagnostics"><summary>文件提示 · {state.diagnostics.length}</summary><ul>{state.diagnostics.map((item, index) => <li key={index}>{item.path}：{item.message}</li>)}</ul></details>}
    </footer>
  </aside>;
}

/**
 * The five most recently updated Sessions in this Client, regardless of Task
 * bindings or activity. Child Sessions (forks/subagents) are excluded, so
 * this is the five most recent non-child Sessions. Active Sessions keep
 * updating, so they stay near the top naturally; the pills in the header
 * summarize every visible Session that waits on the user, runs, or carries an
 * unread result.
 */
function ActiveSessions({ sessions, onSessionMenu }: { sessions: SessionCapability; onSessionMenu?: SessionMenuOpener }) {
  const statusSource = sessions.statuses?.();
  const [collapsed, setCollapsed] = useStored('leftActiveCollapsed', false,
    (value): value is boolean => typeof value === 'boolean');
  const [tick, setTick] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => statusSource?.subscribe(() => setTick(value => value + 1)), [statusSource]);
  const summary = useMemo(() => {
    if (!statusSource) return undefined;
    const visible: SessionStatus[] = [];
    let attention = 0, running = 0, fresh = 0;
    for (const status of statusSource.get().values()) {
      if (status.archived || status.missing || status.blank || status.child) continue;
      visible.push(status);
      if (status.pending) attention += 1;
      else if (status.running) running += 1;
      else if (status.fresh) fresh += 1;
    }
    visible.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
    return { visible, attention, running, fresh };
  }, [statusSource, tick]);
  const open = async (sessionId: string) => {
    setError('');
    try { await sessions.open(sessionId); }
    catch (reason) { setError(failure(reason)); }
  };
  if (!statusSource || !summary) return null;
  const rows = summary.visible.slice(0, 5);
  if (!rows.length) return null;

  return <section className="taskmd-left-active" aria-label="最近会话">
    <div className="taskmd-left-active-head">
      <button type="button" className="taskmd-nav-fold" aria-label={collapsed ? '展开最近会话' : '折叠最近会话'} aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>{collapsed ? '▸' : '▾'}</button>
      <strong>最近会话</strong>
      {summary.attention > 0 && <span className="taskmd-agent-pill is-attention" title="等待你处理的会话数">⚠ {summary.attention}</span>}
      {summary.running > 0 && <span className="taskmd-agent-pill is-running" title="运行中的会话数">● {summary.running}</span>}
      {summary.fresh > 0 && <span className="taskmd-agent-pill is-fresh" title="有新结果的会话数">✓ {summary.fresh}</span>}
      <span className="taskmd-muted" title={`共 ${rows.length} 个`}>{rows.length}</span>
    </div>
    {error && !isTransientTransportError(error) && <p className="taskmd-error" role="alert">{error}</p>}
    {!collapsed && <div className="taskmd-left-active-list">
      {rows.map(status => {
        const level = levelOf(status);
        const meta = status.pending ? '等你处理' : status.fresh ? '有新结果'
          : status.running ? (status.runningSubagents ? `运行 · ${status.runningSubagents} 子代理` : '运行中')
          : relativeActivity(status, Date.now());
        const name = sessions.title?.(status.sessionId) || status.title || status.sessionId;
        return <button type="button" key={status.sessionId} className="taskmd-active-session"
          title={status.sessionId} onClick={() => void open(status.sessionId)}
          onContextMenu={event => sessionContextMenu(event, status.sessionId, name, onSessionMenu)}
          onKeyDown={event => sessionContextKey(event, status.sessionId, name, onSessionMenu)}>
          <span className={`taskmd-session-dot is-${level}`} aria-hidden="true" />
          <span className="taskmd-active-session-title">{name}</span>
          <span className={`taskmd-active-session-meta taskmd-status-text is-${level}`}>{meta}</span>
        </button>;
      })}
    </div>}
  </section>;
}
