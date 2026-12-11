import { useEffect, useMemo, useState } from 'react';
import type { SessionCapability, TaskPort } from '../ui/port.js';
import { TaskOutline } from '../ui/task-outline.js';
import { TaskDetail } from '../ui/taskmd-app.js';
import { HomeConfiguration } from '../ui/settings.js';
import { failure, useAgentView, useTasks } from '../ui/shared.js';
import { styles } from '../ui/styles.js';
import type { AgyPrefs } from './prefs.js';

export interface AgyOutlinePaneProps {
  port: TaskPort;
  sessions: SessionCapability;
  sessionId?: string;
  getPrefs?: () => Promise<AgyPrefs>;
  updatePrefs?: (patch: Partial<AgyPrefs>) => Promise<AgyPrefs>;
}

export function pickPreferredSessionId(
  taskId: string,
  bindingsByTask: Map<string, { sessionId: string }[]>,
  statuses: Map<string, { archived?: boolean; updatedAt?: number }>,
): string | undefined {
  const bindings = bindingsByTask.get(taskId) ?? [];
  if (!bindings.length) return undefined;
  const live = bindings.filter(item => !statuses.get(item.sessionId)?.archived);
  const candidates = live.length ? live : bindings;
  return [...candidates].sort((a, b) => {
    const timeA = statuses.get(a.sessionId)?.updatedAt ?? 0;
    const timeB = statuses.get(b.sessionId)?.updatedAt ?? 0;
    return timeB - timeA;
  })[0]?.sessionId;
}

export function AgyOutlinePane({ port, sessions, sessionId, getPrefs, updatePrefs }: AgyOutlinePaneProps) {
  const { state, error, refresh } = useTasks(port);
  const agent = useAgentView(sessions, port);
  const [selected, setSelected] = useState<string>();
  const [detailTaskId, setDetailTaskId] = useState<string>();
  const [hint, setHint] = useState('');
  const [autoOpenSidePanel, setAutoOpenSidePanel] = useState(false);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [prefsSaving, setPrefsSaving] = useState(false);

  useEffect(() => {
    if (!getPrefs) return;
    let cancelled = false;
    void getPrefs()
      .then(prefs => {
        if (cancelled) return;
        setAutoOpenSidePanel(Boolean(prefs.autoOpenSidePanel));
        setPrefsLoaded(true);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [getPrefs]);

  const handleToggleAutoOpen = (checked: boolean) => {
    if (!updatePrefs) return;
    setAutoOpenSidePanel(checked);
    setPrefsSaving(true);
    void updatePrefs({ autoOpenSidePanel: checked })
      .then(saved => {
        setAutoOpenSidePanel(Boolean(saved.autoOpenSidePanel));
        setHint(saved.autoOpenSidePanel ? '已开启：进入对话自动打开 Taskmd 侧边栏。' : '已关闭自动打开侧边栏。');
      })
      .catch(cause => {
        setAutoOpenSidePanel(!checked);
        setHint(failure(cause));
      })
      .finally(() => setPrefsSaving(false));
  };

  const activeTaskId = useMemo(() => {
    if (!sessionId) return undefined;
    for (const [taskId, list] of agent.bindingsByTask) {
      if (list.some(item => item.sessionId === sessionId)) return taskId;
    }
    return undefined;
  }, [agent.bindingsByTask, sessionId]);

  const highlighted = selected ?? activeTaskId;
  const detailRecord = detailTaskId ? state?.tasks.find(item => item.task.id === detailTaskId) : undefined;
  const activeTaskCount = state?.tasks.filter(item => !item.task.archived).length;
  const highlightedRecord = highlighted ? state?.tasks.find(item => item.task.id === highlighted) : undefined;

  useEffect(() => {
    if (detailTaskId && state && !detailRecord) {
      setDetailTaskId(undefined);
    }
  }, [detailTaskId, detailRecord, state]);

  const handleOpenTaskDetail = (taskId: string) => {
    setSelected(taskId);
    setDetailTaskId(taskId);
    setHint('');
  };

  const handleOpenSession = (taskId: string, targetSessionId: string) => {
    setSelected(taskId);
    setHint('');
    void sessions.open(targetSessionId).catch(cause => setHint(failure(cause)));
  };

  const handleSelect = (taskId: string) => {
    setSelected(taskId);
    setHint('');
    const targetSessionId = pickPreferredSessionId(taskId, agent.bindingsByTask, agent.statuses);
    if (!targetSessionId) {
      setDetailTaskId(taskId);
      return;
    }
    void sessions.open(targetSessionId).catch(cause => setHint(failure(cause)));
  };

  return (
    <div className="taskmd-app taskmd-full">
      <style>{styles}</style>
      {detailRecord && state ? (
        <div className="taskmd-detail-panel">
          <div className="taskmd-agy-back-bar">
            <button type="button" onClick={() => setDetailTaskId(undefined)}>
              ← 返回任务大纲
            </button>
          </div>
          <TaskDetail
            key={detailRecord.task.id}
            record={detailRecord}
            state={state}
            port={port}
            sessions={sessions}
            sessionId={sessionId}
            onChanged={refresh}
          />
        </div>
      ) : (
        <>
          <header className="taskmd-header">
            <div className="taskmd-heading">
              <h2>任务</h2>
              <span className="taskmd-count">{activeTaskCount ?? '…'}</span>
            </div>
            <div
              className="taskmd-agent-summary"
              role="group"
              aria-label={`Agent 状态：${agent.totals.attention} 个等你处理，${agent.totals.running} 个运行中，${agent.totals.fresh} 个有新结果`}
            >
              <span className="taskmd-agent-summary-label">Agent</span>
              {agent.totals.attention > 0 && (
                <span className="taskmd-agent-pill is-attention" title="等待你处理的 Session">
                  <span aria-hidden="true">⚠</span> {agent.totals.attention}
                </span>
              )}
              {agent.totals.running > 0 && (
                <span className="taskmd-agent-pill is-running" title="运行中的 Session">
                  <span aria-hidden="true">●</span> {agent.totals.running}
                </span>
              )}
              {agent.totals.fresh > 0 && (
                <span className="taskmd-agent-pill is-fresh" title="有新结果的 Session">
                  <span aria-hidden="true">✓</span> {agent.totals.fresh}
                </span>
              )}
              {agent.totals.attention + agent.totals.running + agent.totals.fresh === 0 && (
                <span className="taskmd-agent-idle">空闲</span>
              )}
            </div>
            {highlightedRecord && (
              <button
                type="button"
                className="taskmd-agy-detail-btn"
                title={`打开「${highlightedRecord.task.title}」正文与设置`}
                onClick={() => handleOpenTaskDetail(highlightedRecord.task.id)}
              >
                正文与设置
              </button>
            )}
          </header>
          {error && (
            <p role="alert" className="taskmd-error">
              {error} <button onClick={() => void refresh()}>重试</button>
            </p>
          )}
          {hint && <p className="taskmd-muted" role="status">{hint}</p>}
          {!state ? (
            error ? (
              <HomeConfiguration
                settings={{ homeDirectory: '', homeWorkspaceId: null, tasksDirectory: 'tasks' }}
                port={port}
                sessions={sessions}
                onChanged={refresh}
                workspaceLabel="工作区"
                showInboxHint={false}
              />
            ) : (
              <p>正在读取任务…</p>
            )
          ) : (
            <div className="taskmd-outline-only">
              <TaskOutline
                state={state}
                port={port}
                selected={highlighted}
                onSelect={handleSelect}
                onChanged={refresh}
                agent={agent}
                sessions={sessions}
                onOpenSession={handleOpenSession}
                onOpenTask={handleOpenTaskDetail}
                popoverPlacement="below"
              />
              <HomeConfiguration
                key={`${state.settings.homeDirectory}:${state.settings.tasksDirectory}`}
                settings={state.settings}
                port={port}
                sessions={sessions}
                onChanged={refresh}
                workspaceLabel="工作区"
                showInboxHint={false}
              />
              {prefsLoaded && updatePrefs && (
                <div className="taskmd-agy-prefs">
                  <label title="需在右侧栏固定（Pin）Taskmd Tab，或当前对话已存在 Taskmd Tab">
                    <input
                      type="checkbox"
                      checked={autoOpenSidePanel}
                      disabled={prefsSaving}
                      onChange={event => handleToggleAutoOpen(event.target.checked)}
                    />
                    <span>进入对话时自动打开侧边栏并切到 Taskmd</span>
                  </label>
                </div>
              )}
              {!!state.diagnostics.length && (
                <details>
                  <summary>文件提示 · {state.diagnostics.length}</summary>
                  <ul>
                    {state.diagnostics.map((item, index) => (
                      <li key={index}>{item.path}：{item.message}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
