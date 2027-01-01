import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { resolveTaskCodes, taskCodeKey } from '../core/codes.js';
import type { TaskSessionBinding } from '../types.js';
import { agentView, formatDuration, type TaskAgentView } from '../ui/agent-status.js';
import type { SessionCapability, SessionStatus, TaskPort } from '../ui/port.js';
import { HomeConfiguration } from '../ui/settings.js';
import { compareBindings, useAgentView, useTasks } from '../ui/shared.js';
import { styles } from '../ui/styles.js';
import { TaskOutline } from '../ui/task-outline.js';
import { TaskDetail } from '../ui/taskmd-app.js';
import type { DshCapability } from './adapter.js';
import { buildCollabPrompt, type CollabActionId } from './collab-prompts.js';
import { DshSessionRecapPanel } from './dsh-recap.js';
import {
  EMPTY_DSH_SNAPSHOT,
  formatDshSessionReference,
  pendingKindLabel,
  type DshSessionSummary,
  type DshSnapshot,
} from './dsh-ref.js';
import type { AgyPrefs } from './prefs.js';
import { TaskContextMenu } from './task-menu.js';

export interface AgyOutlinePaneProps {
  port: TaskPort;
  sessions: SessionCapability;
  dsh?: DshCapability;
  sessionId?: string;
  revealTask?: (id: string) => Promise<{ revealed: boolean; path?: string }>;
  getPrefs?: () => Promise<AgyPrefs>;
  updatePrefs?: (patch: Partial<AgyPrefs>) => Promise<AgyPrefs>;
}

export interface PinnedSessionItem {
  key: string;
  source: 'agy' | 'dsh';
  profile?: string;
  sessionId: string;
  title: string;
  taskId?: string;
  taskCode?: string;
  taskTitle?: string;
  pending?: SessionStatus['pending'];
  interactionSummary?: string;
  updatedAt?: number;
  dshSession?: DshSessionSummary;
}

export function pickPreferredSessionId(
  taskId: string,
  bindingsByTask: Map<string, { sessionId: string }[]>,
  statuses: Map<string, { archived?: boolean; updatedAt?: number; source?: 'agy' | 'dsh' }>,
): string | undefined {
  const bindings = (bindingsByTask.get(taskId) ?? []).filter(
    item => statuses.get(item.sessionId)?.source !== 'dsh',
  );
  if (!bindings.length) return undefined;
  const live = bindings.filter(item => !statuses.get(item.sessionId)?.archived);
  const candidates = live.length ? live : bindings;
  return [...candidates].sort((a, b) => {
    const timeA = statuses.get(a.sessionId)?.updatedAt ?? 0;
    const timeB = statuses.get(b.sessionId)?.updatedAt ?? 0;
    return timeB - timeA;
  })[0]?.sessionId;
}

function useDshSnapshot(dsh?: DshCapability): DshSnapshot {
  const [snapshot, setSnapshot] = useState<DshSnapshot>(() => dsh?.get() ?? EMPTY_DSH_SNAPSHOT);
  useEffect(() => {
    if (!dsh) {
      setSnapshot(EMPTY_DSH_SNAPSHOT);
      return;
    }
    const update = () => setSnapshot(dsh.get());
    update();
    return dsh.subscribe(update);
  }, [dsh]);
  return snapshot;
}

function dshToSessionStatus(session: DshSessionSummary): SessionStatus {
  return {
    sessionId: session.key,
    source: 'dsh',
    profile: session.profile,
    running: session.running,
    ...(session.pending ? { pending: session.pending } : {}),
    ...(session.interaction?.summary ? { interactionSummary: session.interaction.summary } : {}),
    ...(session.model ? { model: session.model } : {}),
    ...(session.title ? { title: session.title } : {}),
    ...(session.updatedAt !== undefined ? { updatedAt: session.updatedAt } : {}),
  };
}

export function mergeCrossAgentView(
  agent: ReturnType<typeof useAgentView>,
  dshSnapshot: DshSnapshot,
  canonicalCodes?: Map<string, string>,
  mainSessionOnly = false,
): ReturnType<typeof useAgentView> {
  if (!dshSnapshot.sessions.length) return agent;

  const statuses = new Map<string, SessionStatus>();
  for (const [id, status] of agent.statuses) {
    statuses.set(id, status.source ? status : { ...status, source: 'agy' });
  }

  const bindingsByTask = new Map<string, TaskSessionBinding[]>();
  for (const [taskId, list] of agent.bindingsByTask) {
    bindingsByTask.set(taskId, [...list]);
  }

  const allBindings: TaskSessionBinding[] = [...agent.bindings];
  let unboundAttention = 0;
  let unboundRunning = 0;

  for (const session of dshSnapshot.sessions) {
    statuses.set(session.key, dshToSessionStatus(session));
    if (!mainSessionOnly && session.taskId) {
      const normalizedTaskId = canonicalCodes?.get(taskCodeKey(session.taskId)) ?? session.taskId;
      const iso = session.updatedAt ? new Date(session.updatedAt).toISOString() : '';
      const virtualBinding: TaskSessionBinding = {
        taskId: normalizedTaskId,
        sessionId: session.key,
        createdAt: iso,
        ...(iso ? { lastOpenedAt: iso } : {}),
      };
      const list = bindingsByTask.get(normalizedTaskId) ?? [];
      list.push(virtualBinding);
      bindingsByTask.set(normalizedTaskId, list);
      allBindings.push(virtualBinding);
    } else if (session.pending) {
      unboundAttention += 1;
    } else if (session.running) {
      unboundRunning += 1;
    }
  }

  if (!mainSessionOnly) {
    for (const list of bindingsByTask.values()) {
      list.sort(compareBindings);
    }
  }

  const views = new Map<string, TaskAgentView>();
  for (const [taskId, list] of bindingsByTask) {
    const taskStatuses = list
      .map(binding => statuses.get(binding.sessionId))
      .filter((status): status is SessionStatus => Boolean(status));
    if (taskStatuses.length) {
      views.set(taskId, agentView(taskStatuses));
    }
  }

  let attention = unboundAttention;
  let running = unboundRunning;
  let fresh = 0;
  for (const view of views.values()) {
    attention += view.attention;
    running += view.running;
    fresh += view.fresh;
  }

  return {
    ...agent,
    bindings: allBindings,
    bindingsByTask,
    statuses,
    views,
    totals: { attention, running, fresh },
  };
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    const clipboard = (globalThis as { navigator?: { clipboard?: { writeText?: (value: string) => Promise<void> } } })
      .navigator?.clipboard;
    if (clipboard?.writeText) {
      await clipboard.writeText(text);
      return true;
    }
  } catch {
    // Clipboard may be unavailable inside restricted iframes.
  }
  return false;
}

export function AgyOutlinePane({ port, sessions, dsh, sessionId, revealTask, getPrefs, updatePrefs }: AgyOutlinePaneProps) {
  const { state, error, refresh } = useTasks(port);
  const agyAgent = useAgentView(sessions, port);
  const dshSnapshot = useDshSnapshot(dsh);
  const canonicalCodes = useMemo(() => {
    const map = new Map<string, string>();
    if (!state?.tasks.length) return map;
    for (const record of state.tasks) {
      map.set(taskCodeKey(record.task.code), record.task.code);
    }
    return map;
  }, [state]);
  const agent = useMemo(
    () => mergeCrossAgentView(agyAgent, dshSnapshot, canonicalCodes, Boolean(sessions.mainSessionOnly)),
    [agyAgent, dshSnapshot, canonicalCodes, sessions.mainSessionOnly],
  );
  const [selected, setSelected] = useState<string>();
  const [detailTaskId, setDetailTaskId] = useState<string>();
  const [recapTarget, setRecapTarget] = useState<{ session: DshSessionSummary; returnDetailTaskId?: string }>();
  const [contextMenu, setContextMenu] = useState<{ taskId: string; point: { x: number; y: number } }>();
  const [referencedKey, setReferencedKey] = useState<string>();
  const refTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [autoOpenSidePanel, setAutoOpenSidePanel] = useState(false);

  useEffect(() => () => {
    if (refTimer.current) clearTimeout(refTimer.current);
  }, []);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [prefsSaving, setPrefsSaving] = useState(false);

  const dshByKey = useMemo(() => {
    const map = new Map<string, DshSessionSummary>();
    for (const item of dshSnapshot.sessions) map.set(item.key, item);
    return map;
  }, [dshSnapshot.sessions]);

  const onlineDshProfiles = useMemo(
    () => dshSnapshot.profiles.filter(item => item.online).map(item => item.profile),
    [dshSnapshot.profiles],
  );
  const showProfileName = onlineDshProfiles.length > 1;

  const taskMetaById = useMemo(() => {
    const map = new Map<string, { code?: string; title: string }>();
    if (!state?.tasks.length) return map;
    const codes = resolveTaskCodes(state.tasks.map(item => item.task));
    for (const record of state.tasks) {
      const code = codes.get(record.task.code) ?? record.task.code;
      const meta = { code, title: record.task.title };
      map.set(record.task.code, meta);
      map.set(taskCodeKey(record.task.code), meta);
    }
    return map;
  }, [state]);

  const pinnedItems = useMemo(() => {
    const attention: PinnedSessionItem[] = [];
    const running: PinnedSessionItem[] = [];
    const seen = new Set<string>();

    const push = (item: PinnedSessionItem, isRunning: boolean) => {
      if (seen.has(item.key)) return;
      seen.add(item.key);
      if (item.pending) attention.push(item);
      else if (isRunning) running.push(item);
    };

    for (const session of dshSnapshot.sessions) {
      if (!session.pending && !session.running) continue;
      const canonicalTaskId = session.taskId ? (canonicalCodes.get(taskCodeKey(session.taskId)) ?? session.taskId) : undefined;
      const taskMeta = canonicalTaskId ? (taskMetaById.get(canonicalTaskId) ?? taskMetaById.get(taskCodeKey(canonicalTaskId))) : undefined;
      push(
        {
          key: session.key,
          source: 'dsh',
          profile: session.profile,
          sessionId: session.sessionId,
          title: session.title || session.sessionId,
          taskId: canonicalTaskId,
          taskCode: taskMeta?.code ?? canonicalTaskId,
          taskTitle: taskMeta?.title,
          pending: session.pending,
          interactionSummary: session.interaction?.summary,
          updatedAt: session.updatedAt,
          dshSession: session,
        },
        session.running,
      );
    }

    for (const [taskId, bindings] of agyAgent.bindingsByTask) {
      const taskMeta = taskMetaById.get(taskId);
      for (const binding of bindings) {
        const status = agyAgent.statuses.get(binding.sessionId);
        if (!status || status.archived || (!status.pending && !status.running)) continue;
        push(
          {
            key: `agy:${binding.sessionId}`,
            source: 'agy',
            sessionId: binding.sessionId,
            title: status.title || sessions.title?.(binding.sessionId) || binding.sessionId,
            taskId,
            taskCode: taskMeta?.code,
            taskTitle: taskMeta?.title,
            pending: status.pending,
            interactionSummary: status.interactionSummary,
            updatedAt: status.updatedAt,
          },
          status.running,
        );
      }
    }

    const byRecent = (a: PinnedSessionItem, b: PinnedSessionItem) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
    attention.sort(byRecent);
    running.sort(byRecent);
    return { attention, running };
  }, [agyAgent.bindingsByTask, agyAgent.statuses, dshSnapshot.sessions, sessions, taskMetaById]);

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
      })
      .catch(() => {
        setAutoOpenSidePanel(!checked);
      })
      .finally(() => setPrefsSaving(false));
  };

  const activeTaskId = useMemo(() => {
    if (!sessionId) return undefined;
    for (const [taskId, list] of agyAgent.bindingsByTask) {
      if (list.some(item => item.local !== false && item.sessionId === sessionId)) return taskId;
    }
    return undefined;
  }, [agyAgent.bindingsByTask, sessionId]);

  const highlighted = selected ?? activeTaskId;
  const detailRecord = detailTaskId ? state?.tasks.find(item => item.task.code === detailTaskId) : undefined;
  const detailDshSessions = useMemo(
    () => (detailRecord
      ? dshSnapshot.sessions.filter(item => item.taskId && taskCodeKey(item.taskId) === taskCodeKey(detailRecord.task.code))
      : []),
    [detailRecord, dshSnapshot.sessions],
  );
  const activeRecapSession = recapTarget
    ? (dshByKey.get(recapTarget.session.key) ?? recapTarget.session)
    : undefined;
  const contextMenuRecord = contextMenu
    ? state?.tasks.find(item => item.task.code === contextMenu.taskId)
    : undefined;
  const activeTaskCount = state?.tasks.filter(item => !item.task.archived).length;
  const highlightedRecord = highlighted ? state?.tasks.find(item => item.task.code === highlighted) : undefined;

  useEffect(() => {
    if (detailTaskId && state && !detailRecord) {
      setDetailTaskId(undefined);
    }
    if (selected && state && !state.tasks.some(item => item.task.code === selected)) setSelected(undefined);
  }, [detailTaskId, detailRecord, selected, state]);

  useEffect(() => {
    if (contextMenu && state && !contextMenuRecord) {
      setContextMenu(undefined);
    }
  }, [contextMenu, contextMenuRecord, state]);

  const handleOpenTaskDetail = (taskId: string) => {
    setSelected(taskId);
    setRecapTarget(undefined);
    setDetailTaskId(taskId);
  };

  const handleOpenDshRecap = (session: DshSessionSummary, returnDetailTaskId?: string) => {
    if (!dsh?.preview) {
      void handleOpenDsh(session);
      return;
    }
    if (session.taskId) setSelected(canonicalCodes.get(taskCodeKey(session.taskId)) ?? session.taskId);
    setContextMenu(undefined);
    setRecapTarget({ session, returnDetailTaskId });
  };

  const handleInsertPrompt = async (promptText: string) => {
    if (dsh) {
      try {
        const result = await dsh.insertReference(promptText);
        if (result.inserted) return;
      } catch {
        // Fall through to clipboard copy.
      }
    }
    await copyToClipboard(promptText);
  };

  const handleTaskCollab = (taskId: string, action: CollabActionId) => {
    const record = state?.tasks.find(item => item.task.code === taskId);
    if (!record) return;
    const meta = taskMetaById.get(taskId);
    const prompt = buildCollabPrompt(action, { code: meta?.code ?? record.task.code, title: record.task.title });
    void handleInsertPrompt(prompt);
  };

  const handleRevealTask = async (taskId: string) => {
    if (!revealTask) return;
    try {
      await revealTask(taskId);
    } catch {
      // No banner hint in outline pane.
    }
  };

  const handleToggleTaskArchive = async (taskId: string) => {
    const record = state?.tasks.find(item => item.task.code === taskId);
    if (!record) return;
    try {
      await port.updateTask(record.task.code, { archived: !record.task.archived }, record.version);
      await refresh();
    } catch {
      // No banner hint in outline pane.
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    const record = state?.tasks.find(item => item.task.code === taskId);
    if (!record) return;
    try {
      await port.deleteTask(record.task.code, record.version);
      if (detailTaskId === taskId) setDetailTaskId(undefined);
      if (selected === taskId) setSelected(undefined);
      await refresh();
    } catch {
      // No banner hint in outline pane.
    }
  };

  const markReferenced = (key: string) => {
    setReferencedKey(key);
    if (refTimer.current) clearTimeout(refTimer.current);
    refTimer.current = setTimeout(() => {
      setReferencedKey(current => (current === key ? undefined : current));
      refTimer.current = undefined;
    }, 1200);
  };

  const handleReferenceDsh = async (session: DshSessionSummary) => {
    const refText = formatDshSessionReference({
      profile: session.profile,
      sessionId: session.sessionId,
      title: session.title,
    });
    if (dsh) {
      try {
        const result = await dsh.insertReference(refText);
        if (result.inserted) {
          markReferenced(session.key);
          return;
        }
      } catch {
        // Fall through to clipboard copy.
      }
    }
    const copied = await copyToClipboard(refText);
    if (copied) {
      markReferenced(session.key);
    }
  };

  const handleOpenDsh = async (session: DshSessionSummary) => {
    if (dsh) {
      try {
        const result = await dsh.open(session.profile, session.sessionId);
        if (result.opened) return;
        await copyToClipboard(session.sessionId);
        return;
      } catch {
        return;
      }
    }
    await copyToClipboard(session.sessionId);
  };

  const handleOpenSession = (taskId: string, targetSessionId: string) => {
    setSelected(taskId);
    const dshSession = dshByKey.get(targetSessionId);
    if (dshSession) {
      handleOpenDshRecap(dshSession);
      return;
    }
    void sessions.open(targetSessionId).catch(() => {});
  };

  const handleReferenceSession = (taskId: string, targetSessionId: string) => {
    setSelected(taskId);
    const dshSession = dshByKey.get(targetSessionId);
    if (dshSession) {
      void handleReferenceDsh(dshSession);
    }
  };

  const handleSelect = (taskId: string) => {
    setSelected(taskId);
    if (sessions.mainSessionOnly) {
      setDetailTaskId(taskId);
      return;
    }
    const targetSessionId = pickPreferredSessionId(taskId, agent.bindingsByTask, agent.statuses);
    if (!targetSessionId) {
      setDetailTaskId(taskId);
      return;
    }
    void sessions.open(targetSessionId).catch(() => {});
  };

  const formatDshBadge = (profile?: string) => (showProfileName && profile ? `DSH · ${profile}` : 'DSH');
  const now = Date.now();
  const isRecapOpen = Boolean(activeRecapSession && dsh);
  const recapTaskMeta = activeRecapSession?.taskId
    ? (taskMetaById.get(activeRecapSession.taskId) ?? taskMetaById.get(taskCodeKey(activeRecapSession.taskId)))
    : undefined;

  const menuElement = contextMenu && contextMenuRecord ? (
    <TaskContextMenu
      taskCode={taskMetaById.get(contextMenuRecord.task.code)?.code ?? contextMenuRecord.task.code}
      taskTitle={contextMenuRecord.task.title}
      archived={contextMenuRecord.task.archived}
      point={contextMenu.point}
      showCollab={Boolean(dsh)}
      canReveal={Boolean(revealTask)}
      onOpenDetail={() => handleOpenTaskDetail(contextMenuRecord.task.code)}
      onReveal={revealTask ? () => void handleRevealTask(contextMenuRecord.task.code) : undefined}
      onCollab={action => handleTaskCollab(contextMenuRecord.task.code, action)}
      onToggleArchive={() => void handleToggleTaskArchive(contextMenuRecord.task.code)}
      onDelete={() => void handleDeleteTask(contextMenuRecord.task.code)}
      onClose={() => setContextMenu(undefined)}
    />
  ) : null;

  return (
    <div className={`taskmd-app taskmd-full${isRecapOpen ? ' is-recap-open' : ''}`}>
      <style>{styles}</style>
      {isRecapOpen && activeRecapSession && dsh ? (
        <DshSessionRecapPanel
          session={activeRecapSession}
          dsh={dsh}
          taskCode={recapTaskMeta?.code}
          taskTitle={recapTaskMeta?.title}
          showProfileName={showProfileName}
          referenced={referencedKey === activeRecapSession.key}
          onBack={() => {
            const returnDetail = recapTarget?.returnDetailTaskId;
            setRecapTarget(undefined);
            if (returnDetail) setDetailTaskId(returnDetail);
          }}
          onReference={() => void handleReferenceDsh(activeRecapSession)}
          onOpenDsh={() => void handleOpenDsh(activeRecapSession)}
          onCopyText={copyToClipboard}
        />
      ) : detailRecord && state ? (
        <div className="taskmd-detail-panel">
          <div className="taskmd-agy-back-bar">
            <button type="button" onClick={() => setDetailTaskId(undefined)}>
              ← 返回任务大纲
            </button>
          </div>
          <TaskDetail
            key={detailRecord.task.code}
            record={detailRecord}
            state={state}
            port={port}
            sessions={sessions}
            sessionId={sessionId}
            onChanged={refresh}
            onCodeChanged={nextCode => {
              setSelected(nextCode);
              setDetailTaskId(nextCode);
            }}
          />
          {detailDshSessions.length > 0 && (
            <section className="taskmd-sessions taskmd-dsh-detail-sessions" aria-label="DSH 关联会话">
              <h3>DSH 关联会话</h3>
              <ul>
                {detailDshSessions.map(item => {
                  const level = item.pending ? 'attention' : item.running ? 'running' : 'idle';
                  const statusLabel = item.pending
                    ? pendingKindLabel(item.pending)
                    : item.running
                      ? '运行中'
                      : '空闲';
                  return (
                    <li key={item.key}>
                      <span className={`taskmd-session-dot is-${level}`} aria-hidden="true" />
                      <span className="taskmd-source-tag is-dsh" title={`DSH · ${item.profile}`}>
                        {formatDshBadge(item.profile)}
                      </span>
                      <button
                        type="button"
                        className="taskmd-dsh-detail-title-btn"
                        title={`速览「${item.title || item.sessionId}」`}
                        onClick={() => handleOpenDshRecap(item, detailRecord.task.code)}
                      >
                        {item.title || item.sessionId}
                      </button>
                      <span className={`taskmd-status-text is-${level}`}>{statusLabel}</span>
                      <button type="button" onClick={() => void handleReferenceDsh(item)}>
                        {referencedKey === item.key ? '已引用' : '引用'}
                      </button>
                      <button type="button" onClick={() => void handleOpenDsh(item)}>前往 DSH ↗</button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      ) : (
        <>
          <header className="taskmd-header">
            <div className="taskmd-heading">
              <h2>任务</h2>
              <span className="taskmd-count">{activeTaskCount ?? '…'}</span>
            </div>
            {dsh && !dshSnapshot.online && (
              <span
                className="taskmd-source-status is-offline"
                title="DSH 未启动或未开启 taskmd 控制接口"
              >
                DSH 离线
              </span>
            )}
            {agent.totals.fresh > 0 && (
              <span className="taskmd-agent-pill is-fresh" title="有新结果的 Session">
                <span aria-hidden="true">✓</span> {agent.totals.fresh}
              </span>
            )}
            {highlightedRecord && (
              <button
                type="button"
                className="taskmd-agy-detail-btn"
                title={`打开「${highlightedRecord.task.title}」正文与设置`}
                onClick={() => handleOpenTaskDetail(highlightedRecord.task.code)}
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
          {(pinnedItems.attention.length > 0 || pinnedItems.running.length > 0) && (
            <section className="taskmd-agy-pinned" aria-label="跨端活跃会话">
              {pinnedItems.attention.length > 0 && (
                <div className="taskmd-agy-section taskmd-agy-attention-section" role="region" aria-label="等你处理">
                  <div className="taskmd-agy-section-head is-attention">
                    <strong><span aria-hidden="true">⚠</span> 等你处理</strong>
                    <span className="taskmd-count">{pinnedItems.attention.length}</span>
                  </div>
                  <div className="taskmd-agy-attention-list">
                    {pinnedItems.attention.map(item => (
                      <div key={item.key} className="taskmd-agy-attention-card">
                        <div className="taskmd-agy-attention-top">
                          <span
                            className={`taskmd-source-tag is-${item.source}`}
                            title={item.source === 'dsh' && item.profile ? `DSH · ${item.profile}` : item.source.toUpperCase()}
                          >
                            {item.source === 'dsh' ? formatDshBadge(item.profile) : 'AGY'}
                          </span>
                          {item.taskCode && (
                            <span className="taskmd-code-badge" title={item.taskTitle || item.taskCode}>
                              {item.taskCode}
                            </span>
                          )}
                          {item.dshSession && dsh?.preview ? (
                            <button
                              type="button"
                              className="taskmd-agy-attention-title is-clickable"
                              title={`速览「${item.title}」`}
                              onClick={() => handleOpenDshRecap(item.dshSession!)}
                            >
                              {item.title}
                            </button>
                          ) : (
                            <span className="taskmd-agy-attention-title" title={item.title}>{item.title}</span>
                          )}
                          <span className="taskmd-agy-pending-kind">{pendingKindLabel(item.pending)}</span>
                        </div>
                        {item.interactionSummary && (
                          <p className="taskmd-agy-attention-summary" title={item.interactionSummary}>
                            {item.interactionSummary}
                          </p>
                        )}
                        <div className="taskmd-agy-attention-actions">
                          {item.dshSession && (
                            <button
                              type="button"
                              className="taskmd-agy-mini-btn"
                              title="引用该 DSH 会话到当前 AGY 输入框"
                              onClick={() => void handleReferenceDsh(item.dshSession!)}
                            >
                              {referencedKey === item.key ? '已引用' : '引用'}
                            </button>
                          )}
                          <button
                            type="button"
                            className="taskmd-agy-mini-btn is-primary"
                            onClick={() => {
                              if (item.dshSession) {
                                void handleOpenDsh(item.dshSession);
                              } else {
                                void sessions.open(item.sessionId).catch(() => {});
                              }
                            }}
                          >
                            {item.dshSession ? '前往 DSH 处理 ↗' : '前往处理 ↗'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {pinnedItems.running.length > 0 && (
                <div className="taskmd-agy-section taskmd-agy-running-section" role="region" aria-label="正在运行">
                  <div className="taskmd-agy-section-head is-running">
                    <strong><span aria-hidden="true">●</span> 正在运行</strong>
                    <span className="taskmd-count">{pinnedItems.running.length}</span>
                  </div>
                  <div className="taskmd-agy-running-list">
                    {pinnedItems.running.map(item => (
                      <div key={item.key} className="taskmd-agy-running-row">
                        <button
                          type="button"
                          className="taskmd-agy-running-main"
                          title={item.dshSession
                            ? `DSH · ${item.profile} · ${item.title}`
                            : `打开 AGY 对话：${item.title}`}
                          onClick={() => {
                            if (item.dshSession) {
                              handleOpenDshRecap(item.dshSession);
                            } else {
                              void sessions.open(item.sessionId).catch(() => {});
                            }
                          }}
                        >
                          <span className="taskmd-session-dot is-running" aria-hidden="true" />
                          <span className={`taskmd-source-tag is-${item.source}`}>
                            {item.source === 'dsh' ? formatDshBadge(item.profile) : 'AGY'}
                          </span>
                          {item.taskCode && (
                            <span className="taskmd-code-badge" title={item.taskTitle || item.taskCode}>
                              {item.taskCode}
                            </span>
                          )}
                          <span className="taskmd-agy-running-title">{item.title}</span>
                          {item.updatedAt !== undefined && (
                            <span className="taskmd-agy-running-time">
                              {formatDuration(now - item.updatedAt)}
                            </span>
                          )}
                        </button>
                        {item.dshSession && (
                          <button
                            type="button"
                            className="taskmd-agy-mini-btn"
                            title="引用该 DSH 会话到当前 AGY 输入框"
                            onClick={() => void handleReferenceDsh(item.dshSession!)}
                          >
                            {referencedKey === item.key ? '已引用' : '引用'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
          {!state ? (
            error ? (
              <HomeConfiguration
                settings={{ homeDirectory: '', homeWorkspaceId: null, tasksDirectory: 'tasks' }}
                port={port}
                sessions={sessions}
                onChanged={refresh}
                workspaceLabel="工作区"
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
                onReferenceSession={dsh ? handleReferenceSession : undefined}
                onOpenTask={handleOpenTaskDetail}
                onTaskContextMenu={(taskId, point) => setContextMenu({ taskId, point })}
                showSourceBadges={Boolean(dsh)}
                popoverPlacement="below"
              />
              <HomeConfiguration
                key={`${state.settings.homeDirectory}:${state.settings.tasksDirectory}`}
                settings={state.settings}
                port={port}
                sessions={sessions}
                onChanged={refresh}
                workspaceLabel="工作区"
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
      {menuElement && (typeof document !== 'undefined' ? createPortal(menuElement, document.body) : menuElement)}
    </div>
  );
}
