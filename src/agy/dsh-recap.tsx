import { useCallback, useEffect, useRef, useState } from 'react';
import { formatDuration } from '../ui/agent-status.js';
import { MarkdownPreview } from '../ui/markdown-preview.js';
import { failure } from '../ui/shared.js';
import type { DshCapability } from './adapter.js';
import {
  pendingKindLabel,
  type DshRecapTurn,
  type DshSessionRecap,
  type DshSessionSummary,
} from './dsh-ref.js';

export interface DshSessionRecapPanelProps {
  session: DshSessionSummary;
  dsh: DshCapability;
  taskCode?: string;
  taskTitle?: string;
  showProfileName: boolean;
  referenced: boolean;
  onBack(): void;
  onReference(): void;
  onOpenDsh(): void;
  onCopyText(text: string): Promise<boolean>;
}

function shortModelName(model?: string, effort?: string): string | undefined {
  if (!model) return undefined;
  const slash = model.indexOf('/');
  const bare = slash >= 0 ? model.slice(slash + 1) : model;
  return effort ? `${bare} · ${effort}` : bare;
}

function oneLineSnippet(text?: string, maxLen = 72): string {
  if (!text) return '';
  const single = text.replace(/\s+/g, ' ').trim();
  if (single.length <= maxLen) return single;
  return `${single.slice(0, maxLen - 1).trimEnd()}…`;
}

function firstLinePreview(turn: DshRecapTurn): string {
  if (turn.userText) return oneLineSnippet(turn.userText, 64);
  if (turn.assistantText) return oneLineSnippet(turn.assistantText, 64);
  return '（无正文）';
}

export function splitRecapFilePath(filePath: string, cwd?: string): { head: string; tail: string } {
  const normalized = filePath.replace(/\\/g, '/').trim();
  const normalizedCwd = cwd ? cwd.replace(/\\/g, '/').replace(/\/+$/, '') : '';
  const display = normalizedCwd && normalized.startsWith(`${normalizedCwd}/`)
    ? normalized.slice(normalizedCwd.length + 1)
    : normalized;

  const lastSlash = display.lastIndexOf('/');
  if (lastSlash <= 0) {
    return { head: '', tail: display };
  }

  const prevSlash = display.lastIndexOf('/', lastSlash - 1);
  if (prevSlash > 0) {
    const twoSegTail = display.slice(prevSlash);
    if (twoSegTail.length <= 26) {
      return {
        head: display.slice(0, prevSlash),
        tail: twoSegTail,
      };
    }
  }

  return {
    head: display.slice(0, lastSlash),
    tail: display.slice(lastSlash),
  };
}

export function DshSessionRecapPanel({
  session,
  dsh,
  taskCode,
  taskTitle,
  showProfileName,
  referenced,
  onBack,
  onReference,
  onOpenDsh,
  onCopyText,
}: DshSessionRecapPanelProps) {
  const [turnsLimit, setTurnsLimit] = useState(3);
  const [recap, setRecap] = useState<DshSessionRecap>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [promptExpanded, setPromptExpanded] = useState(false);
  const [copiedReply, setCopiedReply] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const requestSeq = useRef(0);

  useEffect(() => () => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
  }, []);

  const load = useCallback(async (turns: number) => {
    const seq = ++requestSeq.current;
    if (!dsh.preview) {
      setError('当前版本暂不支持读取 DSH 会话速览。');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await dsh.preview(session.profile, session.sessionId, turns);
      if (seq !== requestSeq.current) return;
      setRecap(data);
    } catch (cause) {
      if (seq !== requestSeq.current) return;
      setError(failure(cause));
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [dsh, session.profile, session.sessionId]);

  useEffect(() => {
    setTurnsLimit(3);
    setRecap(undefined);
    setPromptExpanded(false);
    void load(3);
  }, [load]);

  const turns = recap?.turns ?? [];
  const latestTurn = turns.at(-1);
  const earlierTurns = turns.length > 1 ? [...turns.slice(0, -1)].reverse() : [];
  const latestAssistant = latestTurn?.assistantText?.trim() ?? '';

  const level = session.pending ? 'attention' : session.running ? 'running' : 'idle';
  const statusLabel = session.pending
    ? pendingKindLabel(session.pending)
    : session.running
      ? '运行中'
      : '已完成';

  const title = recap?.title || session.title || session.sessionId;
  const modelText = shortModelName(recap?.model ?? session.model, recap?.reasoningEffort ?? session.reasoningEffort);
  const updatedText = session.updatedAt !== undefined ? formatDuration(Date.now() - session.updatedAt) : undefined;
  const metaParts = [
    showProfileName ? `DSH · ${session.profile}` : 'DSH',
    taskCode,
    modelText,
    updatedText,
  ].filter((part): part is string => Boolean(part));

  const handleCopyLatest = async () => {
    if (!latestAssistant) return;
    const ok = await onCopyText(latestAssistant);
    if (!ok) return;
    setCopiedReply(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => {
      setCopiedReply(false);
      copyTimer.current = undefined;
    }, 1200);
  };

  const handleLoadMore = () => {
    const next = Math.min(12, turnsLimit + 5);
    setTurnsLimit(next);
    void load(next);
  };

  return (
    <div className="taskmd-dsh-recap" role="region" aria-label={`DSH 会话速览：${title}`}>
      <div className="taskmd-dsh-recap-top">
        <div className="taskmd-agy-back-bar taskmd-recap-nav">
          <button type="button" onClick={onBack}>← 返回</button>
          <button
            type="button"
            className="taskmd-agy-mini-btn"
            disabled={loading}
            onClick={() => void load(turnsLimit)}
          >
            {loading ? '读取中…' : '刷新'}
          </button>
        </div>

        <div className="taskmd-recap-head">
          <div className="taskmd-recap-title-row">
            <span className={`taskmd-session-dot is-${level}`} aria-hidden="true" />
            <h3 className="taskmd-recap-title" title={title}>{title}</h3>
            <span className={`taskmd-recap-status taskmd-status-text is-${level}`}>{statusLabel}</span>
          </div>
          <p
            className="taskmd-recap-meta"
            title={[taskCode && taskTitle ? `${taskCode} ${taskTitle}` : taskTitle, ...metaParts].filter(Boolean).join(' · ')}
          >
            {metaParts.join(' · ')}
          </p>
        </div>
      </div>

      <div className="taskmd-recap-scroll" tabIndex={0} aria-label="会话内容">
        {session.pending && session.interaction?.summary && (
          <div className="taskmd-recap-alert" role="status">
            <strong>{pendingKindLabel(session.pending)}</strong>
            <p>{session.interaction.summary}</p>
          </div>
        )}

        {error && (
          <p role="alert" className="taskmd-error">
            {error}{' '}
            <button type="button" className="taskmd-inline-button" onClick={() => void load(turnsLimit)}>
              重试
            </button>
          </p>
        )}

        {!error && loading && !recap && (
          <p className="taskmd-muted taskmd-recap-empty">正在读取最近回复…</p>
        )}

        {recap && recap.touchedFiles.length > 0 && (
          <details className="taskmd-recap-files">
            <summary>改动文件 · {recap.touchedFiles.length}</summary>
            <ul className="taskmd-recap-file-list">
              {recap.touchedFiles.map(file => {
                const { head, tail } = splitRecapFilePath(file, recap.cwd ?? session.cwd);
                return (
                  <li key={file} className="taskmd-recap-file-item" title={file}>
                    {head && <span className="taskmd-recap-file-head">{head}</span>}
                    <span className="taskmd-recap-file-tail">{tail}</span>
                  </li>
                );
              })}
            </ul>
          </details>
        )}

        {recap && !latestTurn && (
          <p className="taskmd-muted taskmd-recap-empty">该会话暂时没有可展示的对话记录。</p>
        )}

        {latestTurn && (
          <section className="taskmd-recap-latest" aria-label="最新回复">
            {latestTurn.userText && (
              <button
                type="button"
                className={`taskmd-recap-prompt${promptExpanded ? ' is-expanded' : ''}`}
                aria-expanded={promptExpanded}
                title={promptExpanded ? '收起提问' : '展开完整提问'}
                onClick={() => setPromptExpanded(value => !value)}
              >
                <span className="taskmd-recap-prompt-tag">问</span>
                <span className="taskmd-recap-prompt-text">
                  {promptExpanded ? latestTurn.userText : oneLineSnippet(latestTurn.userText, 96)}
                </span>
              </button>
            )}
            <div className="taskmd-recap-prose">
              {latestAssistant ? (
                <MarkdownPreview text={latestAssistant} />
              ) : (
                <p className="taskmd-muted">本轮尚未输出回复。</p>
              )}
            </div>
            {latestTurn.toolCount > 0 && (
              <p className="taskmd-recap-footnote">本轮调用 {latestTurn.toolCount} 次工具</p>
            )}
          </section>
        )}

        {earlierTurns.length > 0 && (
          <section className="taskmd-recap-earlier" aria-label="更早对话">
            <div className="taskmd-recap-section-label">更早对话 · {earlierTurns.length} 轮</div>
            {earlierTurns.map((turn, index) => (
              <details key={`${turn.lastSeq}-${index}`} className="taskmd-recap-earlier-item">
                <summary title={turn.userText || turn.assistantText}>
                  <span className="taskmd-recap-earlier-summary">{firstLinePreview(turn)}</span>
                </summary>
                <div className="taskmd-recap-earlier-body">
                  {turn.userText && (
                    <p className="taskmd-recap-earlier-user">{turn.userText}</p>
                  )}
                  <div className="taskmd-recap-prose is-compact">
                    {turn.assistantText ? (
                      <MarkdownPreview text={turn.assistantText} />
                    ) : (
                      <p className="taskmd-muted">（无文本回复）</p>
                    )}
                  </div>
                </div>
              </details>
            ))}
          </section>
        )}

        {recap?.hasMore && turnsLimit < 12 && (
          <div className="taskmd-recap-more">
            <button
              type="button"
              className="taskmd-agy-mini-btn"
              disabled={loading}
              onClick={handleLoadMore}
            >
              {loading ? '加载中…' : '加载更早对话'}
            </button>
          </div>
        )}
      </div>

      <footer className="taskmd-recap-footer">
        <button type="button" className="taskmd-agy-mini-btn" onClick={onReference}>
          {referenced ? '已引用' : '引用会话'}
        </button>
        <button
          type="button"
          className="taskmd-agy-mini-btn"
          disabled={!latestAssistant}
          onClick={() => void handleCopyLatest()}
        >
          {copiedReply ? '已复制' : '复制结论'}
        </button>
        <button
          type="button"
          className="taskmd-agy-mini-btn taskmd-recap-open-btn"
          onClick={onOpenDsh}
        >
          前往 DSH ↗
        </button>
      </footer>
    </div>
  );
}
