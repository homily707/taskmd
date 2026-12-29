import type { mainSession } from './main-session.js';

export function MainSessionBadge({ main }: { main: NonNullable<ReturnType<typeof mainSession>> }) {
  return <span className="taskmd-main-badge" title={`${main.host} · ${main.binding.sessionId} · ${main.hint}`}>
    <span className={`taskmd-session-dot is-${main.level}`} aria-hidden="true" />
    <span className="taskmd-main-host">{main.host}</span>
    <span className={`taskmd-status-text is-${main.level}`}>{main.label}</span>
  </span>;
}

export function TaskMaterials({ title, onOpen }: { title: string; onOpen(): void }) {
  return <button type="button" className="taskmd-materials" aria-label={`查看和编辑 ${title} 的资料`} onClick={onOpen}>资料</button>;
}
