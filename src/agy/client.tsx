import { createRoot } from 'react-dom/client';
import { createAgyAdapters } from './adapter.js';
import { AgyOutlinePane } from './outline-pane.js';

const agyThemeStyles = `
.taskmd-agy-shell {
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.taskmd-agy-shell .taskmd-app,
body .taskmd-session-popover {
  --tm-text: var(--foreground, CanvasText);
  --tm-muted: var(--muted-foreground, color-mix(in srgb, CanvasText 62%, transparent));
  --tm-faint: var(--muted-foreground, color-mix(in srgb, CanvasText 46%, transparent));
  --tm-border: var(--border, color-mix(in srgb, CanvasText 15%, transparent));
  --tm-border-strong: var(--border, color-mix(in srgb, CanvasText 28%, transparent));
  --tm-accent: var(--primary, #557ee8);
  --tm-surface: var(--popover, var(--background, Canvas));
  --tm-surface-2: var(--card, var(--muted, color-mix(in srgb, Canvas 96%, CanvasText)));
  --tm-hover: color-mix(in srgb, var(--tm-text) 8%, transparent);
}
.taskmd-agy-shell .taskmd-app {
  padding: 12px;
  overflow: auto;
}
.taskmd-agy-back-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.taskmd-agy-detail-btn {
  margin-inline-start: auto;
  min-height: 24px !important;
  padding: 2px 8px !important;
  font-size: 11px !important;
}
.taskmd-agy-prefs {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--tm-border);
  font-size: 12px;
  color: var(--tm-muted);
}
.taskmd-agy-prefs label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.taskmd-agy-hint {
  margin: 0 0 8px !important;
  font-size: 11.5px;
  line-height: 1.45;
  padding: 5px 8px;
  border-radius: 7px;
  background: var(--tm-hover);
  border: 1px solid var(--tm-border);
}
.taskmd-source-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid var(--tm-border);
  background: color-mix(in srgb, var(--tm-surface) 70%, transparent);
  font-size: 10.5px;
  color: var(--tm-muted);
}
.taskmd-source-status.is-offline {
  opacity: 0.8;
}
.taskmd-source-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  height: 16px;
  padding: 0 5px;
  border-radius: 4px;
  font-size: 9.5px;
  font-weight: 650;
  letter-spacing: 0.03em;
  line-height: 1;
  white-space: nowrap;
}
.taskmd-source-tag.is-agy {
  color: var(--tm-accent);
  background: color-mix(in srgb, var(--tm-accent) 13%, transparent);
}
.taskmd-source-tag.is-dsh {
  color: color-mix(in srgb, #7c5cff 78%, var(--tm-text));
  background: color-mix(in srgb, #7c5cff 15%, transparent);
}
.taskmd-agy-pinned {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--tm-border);
}
.taskmd-agy-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.taskmd-agy-section-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
}
.taskmd-agy-section-head.is-attention strong {
  color: var(--tm-warn, #d98a00);
}
.taskmd-agy-section-head.is-running strong {
  color: var(--tm-run, #2f7de1);
}
.taskmd-agy-attention-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.taskmd-agy-attention-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--tm-warn, #d98a00) 48%, var(--tm-border));
  background: color-mix(in srgb, var(--tm-warn, #d98a00) 9%, var(--tm-surface));
}
.taskmd-agy-attention-top {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.taskmd-agy-attention-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 600;
}
.taskmd-agy-pending-kind {
  flex: none;
  font-size: 10px;
  font-weight: 600;
  color: var(--tm-warn, #d98a00);
}
.taskmd-agy-attention-summary {
  margin: 0 !important;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--tm-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.taskmd-agy-attention-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}
.taskmd-agy-mini-btn {
  min-height: 22px !important;
  padding: 1px 8px !important;
  font-size: 11px !important;
  border-radius: 6px !important;
  flex: none;
}
.taskmd-agy-mini-btn.is-primary {
  border-color: color-mix(in srgb, var(--tm-warn, #d98a00) 55%, var(--tm-border)) !important;
  color: var(--tm-warn, #d98a00);
  background: color-mix(in srgb, var(--tm-warn, #d98a00) 12%, transparent) !important;
  font-weight: 600;
}
.taskmd-agy-running-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.taskmd-agy-running-row {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
.taskmd-agy-running-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 5px;
  min-height: 26px !important;
  padding: 2px 6px !important;
  border: 0 !important;
  border-radius: 6px;
  background: transparent !important;
  text-align: start;
}
.taskmd-agy-running-main:hover {
  background: var(--tm-hover) !important;
}
.taskmd-agy-running-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
}
.taskmd-agy-running-time {
  flex: none;
  font-size: 10px;
  color: var(--tm-muted);
  font-variant-numeric: tabular-nums;
}
body .taskmd-session-popover-row {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
body .taskmd-session-popover-row > .taskmd-session-popover-item {
  flex: 1;
  min-width: 0;
}
body .taskmd-session-popover-ref {
  flex: none;
  border: 1px solid var(--tm-border);
  border-radius: 5px;
  padding: 2px 6px;
  font-size: 10.5px;
  line-height: 1.3;
  background: color-mix(in srgb, var(--tm-accent) 10%, transparent);
  color: var(--tm-accent);
}
body .taskmd-session-popover-ref:hover {
  border-color: var(--tm-accent);
  background: color-mix(in srgb, var(--tm-accent) 18%, transparent);
}
.taskmd-dsh-detail-sessions li {
  display: flex;
  align-items: center;
  gap: 6px;
}
.taskmd-dsh-detail-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
`;

function mount() {
  const rootElement = document.getElementById('root');
  if (!rootElement) return;
  rootElement.dataset.mounted = 'true';
  const adapters = createAgyAdapters();
  const root = createRoot(rootElement);
  root.render(
    <div className="taskmd-agy-shell">
      <style>{agyThemeStyles}</style>
      <AgyOutlinePane
        port={adapters.port}
        sessions={adapters.sessions}
        dsh={adapters.dsh}
        sessionId={adapters.sessionId}
        getPrefs={adapters.getPrefs}
        updatePrefs={adapters.updatePrefs}
      />
    </div>,
  );
  window.addEventListener('beforeunload', () => adapters.dispose(), { once: true });
}

mount();
