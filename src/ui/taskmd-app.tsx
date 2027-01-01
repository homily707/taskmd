import { useEffect, useId, useRef, useState } from 'react';
import type { State, TaskRecord } from '../types.js';
import { draftKey } from './task-editing.js';
import type { SessionCapability, TaskPort } from './port.js';
import { TaskOutline } from './task-outline.js';
import { TaskEditor, useBodyDraft } from './task-editor.js';
import { TaskProperties } from './task-properties.js';
import { HomeConfiguration } from './settings.js';
import { agentLabel, descendants, failure, sessionLabel, useAgentView, useSessions, useTasks } from './shared.js';
import { bindingHost, localBinding, mainSession, openMainSession } from './main-session.js';
import { bindTaskToSession, draftNotice } from './main-session-draft.js';
import { MainSessionBadge } from './session-controls.js';
import { levelOf } from './agent-status.js';

const bindingStatus = (status?: Parameters<typeof levelOf>[0]) => status ? levelOf(status) : 'idle';
import { styles } from './styles.js';

export interface TaskmdAppProps { port: TaskPort; sessions?: SessionCapability; initialTaskCode?: string; selectionToken?: number; sessionId?: string; onShowMaterials?(): void }
export function TaskmdApp({ port, sessions, initialTaskCode, selectionToken, sessionId, onShowMaterials }: TaskmdAppProps) {
  const { state, error, refresh } = useTasks(port);
  const [selected, setSelected] = useState(initialTaskCode);
  const [detail, setDetail] = useState(!!initialTaskCode);
  const [navigationError, setNavigationError] = useState('');
  useEffect(() => { if (initialTaskCode) { setSelected(initialTaskCode); setDetail(true); setNavigationError(''); } }, [initialTaskCode, selectionToken]);
  const showMaterials = (id: string, reason = '') => {
    onShowMaterials?.(); setSelected(id); setDetail(true); setNavigationError(reason);
  };
  const record = state?.tasks.find(item => item.task.code.toUpperCase() === selected?.toUpperCase());
  const agent = useAgentView(sessions, port);
  return <div className="taskmd-app taskmd-full"><style>{styles}</style>
    <header className="taskmd-header">
      <div className="taskmd-heading"><h2>任务</h2><span className="taskmd-count">{state?.tasks.length ?? '…'}</span></div>
      <div className="taskmd-agent-summary" role="group" aria-label={`Agent 状态：${agent.totals.attention} 个等你处理，${agent.totals.running} 个运行中，${agent.totals.fresh} 个有新结果`}>
        <span className="taskmd-agent-summary-label">Agent</span>
        {agent.totals.attention > 0 && <span className="taskmd-agent-pill is-attention" title="等待你处理的 Session"><span aria-hidden="true">⚠</span> {agent.totals.attention}</span>}
        {agent.totals.running > 0 && <span className="taskmd-agent-pill is-running" title="运行中的 Session"><span aria-hidden="true">●</span> {agent.totals.running}</span>}
        {agent.totals.fresh > 0 && <span className="taskmd-agent-pill is-fresh" title="有新结果的 Session"><span aria-hidden="true">✓</span> {agent.totals.fresh}</span>}
        {agent.totals.attention + agent.totals.running + agent.totals.fresh === 0 && <span className="taskmd-agent-idle">空闲</span>}
      </div>
      <span className="taskmd-home" title={state?.settings.homeDirectory}>Home · {state?.settings.homeDirectory || '尚未配置'}</span>
    </header>
    {error && <p role="alert" className="taskmd-error">{error} <button onClick={() => void refresh()}>重试</button></p>}
    {!state ? error ? <HomeConfiguration settings={{ homeDirectory: '', homeWorkspaceId: null, tasksDirectory: 'tasks' }} port={port} sessions={sessions} onChanged={refresh} /> : <p>正在读取任务…</p> : <>
      <div className={`taskmd-columns ${detail ? 'taskmd-show-detail' : ''}`}>
        <aside className="taskmd-list-pane"><TaskOutline state={state} port={port} selected={record?.task.code} onSelect={showMaterials} onChanged={refresh} sessions={sessions} agent={agent} />
          <HomeConfiguration key={`${state.settings.homeDirectory}:${state.settings.tasksDirectory}`} settings={state.settings} port={port} sessions={sessions} onChanged={refresh} />
          {!!state.diagnostics.length && <details><summary>文件提示 · {state.diagnostics.length}</summary><ul>{state.diagnostics.map((item, index) => <li key={index}>{item.path}：{item.message}</li>)}</ul></details>}
        </aside>
        <div className="taskmd-detail-pane"><button className="taskmd-back" onClick={() => { onShowMaterials?.(); setDetail(false); setNavigationError(''); }}>返回任务大纲</button>
          {navigationError && <p role="alert" className="taskmd-error">{navigationError} <button type="button" onClick={() => setNavigationError('')}>关闭</button></p>}
          {record ? <TaskDetail key={draftKey(state.settings, record.task.code)} record={record} state={state} port={port} sessions={sessions} sessionId={sessionId} onChanged={refresh}
            onCodeChanged={code => setSelected(current => current === selected ? code : current)} /> : <p className="taskmd-empty">选择任务，阅读 Markdown 正文。</p>}
        </div>
      </div>
    </>}
  </div>;
}

function MainSessionSlot({ record, port, sessions, sessionId }: { record: TaskRecord; port: TaskPort; sessions: SessionCapability; sessionId?: string }) {
  const code = record.task.code;
  const { archived } = record.task;
  const { bindings, statuses, error } = useSessions(sessions, port, code);
  const [selected, setSelected] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const binding = bindings.find(item => item.taskId === code);
  const main = mainSession(binding, statuses);
  const local = binding && binding.local !== false;
  const current = local && binding.sessionId === sessionId;
  const choices = [...statuses.values()].filter(item => !item.archived && !item.missing && (!local || item.sessionId !== binding.sessionId));
  const run = async (action: () => Promise<void>) => {
    if (busy) return;
    setActionError(''); setNotice(''); setBusy(true);
    try { await action(); }
    catch (cause) { setActionError(failure(cause)); }
    finally { setBusy(false); }
  };
  const bind = (id: string) => run(async () => {
    setNotice(draftNotice(await bindTaskToSession(sessions, id, record)));
    setSelected('');
  });
  const title = main && (local ? sessionLabel(sessions, main.binding.sessionId, main.status) : main.binding.sessionId);
  return <section className="taskmd-sessions taskmd-main-session" aria-label="主会话">
    <div className="taskmd-section-heading"><h3>主会话</h3>{main && <MainSessionBadge main={main} />}</div>
    {main ? <>
      <div className="taskmd-main-actions">
        {main.canOpen && !archived
          ? <button type="button" className="taskmd-main-link" disabled={busy} aria-label={`打开主会话 ${title}`}
            onClick={() => void run(() => openMainSession(sessions, main.binding))}>{title}</button>
          : <span className="taskmd-main-name">{title}</span>}
        {local && <button type="button" disabled={busy} onClick={() => void run(() => sessions.unbind(code, main.binding.sessionId))}>解除关联</button>}
      </div>
      {!main.canOpen && <p className="taskmd-muted">{local ? '主会话暂不可用，可重新指定。' : `请在 ${main.host} 打开主会话，或在本端替换。`}</p>}
    </> : <p className="taskmd-muted taskmd-sessions-empty">尚未指定主会话</p>}
    {!archived && <>
      {sessionId && !current && <button type="button" disabled={busy} onClick={() => void bind(sessionId)}>
        {main ? '用当前会话替换' : '设当前会话为主会话'}
      </button>}
      <details className="taskmd-session-connect"><summary>{main ? '重新指定主会话' : '选择本端主会话'}</summary>
        <p className="taskmd-muted">若选中的会话已关联其他任务，指定后会解除原关联。</p>
        <form onSubmit={event => { event.preventDefault(); if (selected.trim()) void bind(selected.trim()); }}>
          <label>本端会话 ID<input value={selected} autoCorrect="off" autoCapitalize="none" spellCheck={false} onChange={event => setSelected(event.target.value)} /></label>
          {!!choices.length && <label>选择已有会话<select value={selected} onChange={event => setSelected(event.target.value)}>
            <option value="">选择本端会话</option>{choices.map(item => <option key={item.sessionId} value={item.sessionId}>{sessionLabel(sessions, item.sessionId, item)}</option>)}
          </select></label>}
          <button type="submit" disabled={busy || !selected.trim() || (local && selected.trim() === binding.sessionId)}>{main ? '替换主会话' : '指定主会话'}</button>
        </form>
      </details>
    </>}
    {notice && <p role="status" className="taskmd-muted">{notice}</p>}
    {(error || actionError) && <p role="alert" className="taskmd-error">{error || actionError}</p>}
  </section>;
}

function TaskSessions({ record, port, sessions, sessionId }: { record: TaskRecord; port: TaskPort; sessions: SessionCapability; sessionId?: string }) {
  const agent = useSessions(sessions, port);
  const [existing, setExisting] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ids = useId();
  const bindings = agent.bindings.filter(item => item.taskId === record.task.code);
  const action = async (run: () => Promise<void>) => {
    if (busy) return; setBusy(true); setError('');
    try { await run(); agent.refresh(); } catch (cause) { setError(failure(cause)); } finally { setBusy(false); }
  };
  return <section className="taskmd-sessions" aria-label="关联的 Session">
    <div className="taskmd-section-heading"><h3>关联会话</h3><span className="taskmd-count">{bindings.length}</span></div>
    {bindings.length ? <ul className="taskmd-session-list">{bindings.map(binding => {
      const status = agent.statuses.get(binding.sessionId);
      return <li className="taskmd-session-row" key={binding.sessionId}>
        <span className={`taskmd-session-dot is-${bindingStatus(status)}`} aria-hidden="true" />
        <button type="button" className="taskmd-session-link" title="打开会话" onClick={() => void action(() => sessions.open(binding.sessionId))}>{sessionLabel(sessions, binding.sessionId, status)}</button>
        <span className={`taskmd-session-state taskmd-status-text is-${bindingStatus(status)}`}>{agentLabel(status)}</span>
        <details className="taskmd-session-more"><summary aria-label="会话关联操作" title="会话关联操作">···</summary>
          <button type="button" disabled={busy} onClick={() => void action(() => sessions.unbind(record.task.code, binding.sessionId))}>解除关联</button>
        </details>
      </li>;
    })}</ul> : <p className="taskmd-muted taskmd-sessions-empty">尚未关联 Session。</p>}
    <details className="taskmd-session-connect"><summary>关联已有 Session</summary>
      <form onSubmit={event => { event.preventDefault(); if (existing.trim()) void action(() => sessions.bind(record.task.code, existing.trim())); }}>
        <label htmlFor={`${ids}-existing`}>Session ID</label><input id={`${ids}-existing`} required value={existing} onChange={event => setExisting(event.target.value)} />
        {!!agent.statuses.size && <><label htmlFor={`${ids}-known`}>选择会话</label><select id={`${ids}-known`} value={existing} onChange={event => setExisting(event.target.value)}><option value="">选择已有 Session</option>{[...agent.statuses.values()].filter(item => !item.missing && !item.archived).map(item => <option key={item.sessionId} value={item.sessionId}>{sessionLabel(sessions, item.sessionId, item)}</option>)}</select></>}
        {agent.bindings.some(item => item.sessionId === existing.trim() && item.taskId !== record.task.code) && <p>此 Session 已关联其他任务，继续会改绑到当前任务。</p>}
        <button disabled={busy || !existing.trim()}>关联 Session</button>
        {sessionId && !bindings.some(item => item.sessionId === sessionId) && <button type="button" disabled={busy} onClick={() => void action(() => sessions.bind(record.task.code, sessionId))}>关联当前 Session</button>}
      </form>
    </details>
    {(error || agent.error) && <p role="alert" className="taskmd-error">{error || agent.error}</p>}
  </section>;
}

export function TaskDetail({ record, state, port, sessions, sessionId, onChanged, onCodeChanged }: { record: TaskRecord; state: State; port: TaskPort; sessions?: SessionCapability; sessionId?: string; onChanged(): Promise<void>; onCodeChanged?(code: string): void }) {
  const code = record.task.code;
  const editor = useBodyDraft(draftKey(state.settings, code), record, port, onChanged);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => { setConfirming(false); }, [record.task.code]);
  const subtree = descendants(state.tasks.map(item => item.task), record.task.code).size;
  const run = (action: () => Promise<unknown>) => {
    if (busy) return; setBusy(true); setError('');
    void action().then(onChanged).catch(cause => setError(failure(cause))).finally(() => setBusy(false));
  };
  return <article className="taskmd-detail">
    <header className="taskmd-detail-head">
      <div className="taskmd-detail-heading">
        <div className="taskmd-detail-eyebrow-row">
          <span className="taskmd-code-badge" title={`任务代号：${code}`}>{code}</span>
          <span className="taskmd-eyebrow">{record.task.archived ? 'ARCHIVED TASK' : 'TASK DETAIL'}</span>
        </div>
        <h2 className="taskmd-detail-title" ref={heading} tabIndex={-1}>{record.task.title}</h2>
      </div>
      <div className="taskmd-detail-actions">
        <button type="button" disabled={busy} title={record.task.archived ? '恢复原目录中的任务' : '将任务和子任务移入 archived/ 并解除全部会话关联'} onClick={() => run(() => port.updateTask(record.task.code, { archived: !record.task.archived }, record.version))}>
          {record.task.archived ? '恢复任务' : '归档任务'}
        </button>
        <button type="button" className="taskmd-danger" disabled={busy} onClick={() => setConfirming(true)}>
          删除{subtree > 1 ? `（含 ${subtree - 1} 个子任务）` : ''}
        </button>
        {confirming && <div className="taskmd-delete-confirm" role="group" aria-label="确认删除任务">
          <span>确认删除任务{subtree > 1 ? `及 ${subtree - 1} 个子任务` : ''}？会移到任务目录下的 deleted/，可手动恢复。</span>
          <button type="button" className="taskmd-danger" disabled={busy} onClick={() => run(() => port.deleteTask(record.task.code, record.version))}>确认删除</button>
          <button type="button" disabled={busy} onClick={() => setConfirming(false)}>取消</button>
        </div>}
      </div>
    </header>
    {error && <p role="alert" className="taskmd-error">{error}</p>}
    {sessions?.mainSessionOnly && <MainSessionSlot key={code} record={record} port={port} sessions={sessions} sessionId={sessionId} />}
    <TaskEditor record={record} port={port} editor={editor} />
    {sessions && !sessions.mainSessionOnly && <TaskSessions record={record} port={port} sessions={sessions} sessionId={sessionId} />}
    <TaskProperties record={record} state={state} port={port} onChanged={onChanged} onCodeChanged={onCodeChanged} />
    <details><summary>Markdown 文件</summary><p className="taskmd-path">{record.path}</p></details>
  </article>;
}

export function TaskmdDetailPanel({ port, sessions, taskCode, sessionId, onCodeChanged }: { port: TaskPort; sessions?: SessionCapability; taskCode: string; sessionId?: string; onCodeChanged?(code: string): void }) {
  const { state, error, refresh } = useTasks(port);
  const [selected, setSelected] = useState(taskCode);
  useEffect(() => setSelected(taskCode), [taskCode]);
  const record = state?.tasks.find(item => item.task.code.toUpperCase() === selected.toUpperCase());
  return <div className="taskmd-app taskmd-detail-panel"><style>{styles}</style>{error && <p role="alert">{error}</p>}{record && state ? <TaskDetail key={draftKey(state.settings, record.task.code)} record={record} state={state} port={port} sessions={sessions} sessionId={sessionId} onChanged={refresh}
    onCodeChanged={code => { setSelected(code); onCodeChanged?.(code); }} /> : <p>{state ? '当前任务不在大纲中。已归档的任务可在任务目录下的 archived/ 中查看。' : '正在读取任务…'}</p>}</div>;
}

export function TaskmdSidebar({ port, sessions, sessionId, onOpenTask }: { port: TaskPort; sessions: SessionCapability; sessionId: string; onOpenTask(id: string): void }) {
  const { state, error, refresh } = useTasks(port);
  const agent = useSessions(sessions, port);
  const [selected, setSelected] = useState('');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const bound = localBinding(agent.bindings, sessionId);
  const current = bound && state?.tasks.find(item => item.task.code === bound.taskId);
  const choices = state?.tasks.filter(({ task }) => !task.archived && task.code !== bound?.taskId) ?? [];
  const target = choices.find(item => item.task.code === selected);
  const owners = new Map(agent.bindings.map(item => [item.taskId, item]));
  const bind = async () => {
    if (busy || !target) return;
    setBusy(true); setActionError(''); setNotice('');
    try {
      setNotice(draftNotice(await bindTaskToSession(sessions, sessionId, target)));
      setSelected('');
    } catch (cause) { setActionError(failure(cause)); }
    finally { setBusy(false); }
  };
  useEffect(() => { setSelected(''); setActionError(''); setNotice(''); }, [sessionId]);
  return <div className="taskmd-app taskmd-session-sidebar"><style>{styles}</style>
    <header className="taskmd-session-sidebar-head">
      <div><span className="taskmd-eyebrow">CURRENT SESSION</span>
        <h2>会话任务</h2>
      </div>
      {current && <button type="button" className="taskmd-open-task" onClick={() => onOpenTask(current.task.code)}>打开完整任务 ↗</button>}
    </header>
    {(error || agent.error || actionError) && <p role="alert" className="taskmd-error taskmd-panel-error">{error || agent.error || actionError}</p>}
    {notice && <p role="status" className="taskmd-muted">{notice}</p>}
    {current && state ? <div className="taskmd-session-task-content"><TaskDetail key={draftKey(state.settings, current.task.code)} record={current} state={state} port={port} sessions={sessions} sessionId={sessionId} onChanged={refresh} /></div>
      : <div className="taskmd-panel-empty"><span className="taskmd-empty-mark" aria-hidden="true">⌁</span><strong>还没有关联任务</strong><p>选择任务，将当前会话设为主会话。</p></div>}
    <details className={`taskmd-bind-panel${!current ? ' is-unbound' : ''}`} open={!current ? true : undefined}>
      <summary>{bound ? '更换关联任务' : '关联任务到当前会话'}</summary>
      <div className="taskmd-bind-form">
        <label>选择任务<select aria-label="关联任务" value={target?.task.code ?? ''} onChange={event => setSelected(event.target.value)}>
          <option value="">选择任务</option>{choices.map(({ task }) => {
            const owner = owners.get(task.code);
            return <option key={task.code} value={task.code}>{task.code} · {task.title}{owner && `（${bindingHost(owner)}）`}</option>;
          })}
        </select></label>
        <button type="button" disabled={busy || !target} onClick={() => void bind()}>
          {bound ? '改绑当前会话' : '设当前会话为主会话'}
        </button>
      </div>
    </details>
  </div>;
}
