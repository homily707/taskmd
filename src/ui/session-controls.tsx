import type { mainSession } from './main-session.js';

export function MainSessionBadge({ main }: { main: NonNullable<ReturnType<typeof mainSession>> }) {
  if (main.level === 'remote') {
    return <span className="taskmd-remote-host" title={main.hint}>{main.host}</span>;
  }
  return <span className="taskmd-main-badge" title={`${main.host} · ${main.binding.sessionId} · ${main.hint}`}>
    <span className={`taskmd-session-dot is-${main.level}`} aria-hidden="true" />
    <span className="taskmd-main-host">{main.host}</span>
    <span className={`taskmd-status-text is-${main.level}`}>{main.label}</span>
  </span>;
}

export function TaskCode({ code, title, onOpen }: { code: string; title: string; onOpen?: () => void }) {
  if (!onOpen) return <span className="taskmd-code-badge">{code}</span>;
  return <button type="button" className="taskmd-code-badge" title={`${code} · 查看任务正文`}
    aria-label={`${code} 查看和编辑 ${title} 的正文`} onClick={onOpen}>{code}</button>;
}
