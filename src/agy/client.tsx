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
body .taskmd-session-popover,
body .taskmd-task-menu {
  --tm-text: var(--foreground, CanvasText);
  --tm-muted: var(--muted-foreground, color-mix(in srgb, CanvasText 62%, transparent));
  --tm-faint: var(--muted-foreground, color-mix(in srgb, CanvasText 46%, transparent));
  --tm-border: var(--border, color-mix(in srgb, CanvasText 15%, transparent));
  --tm-border-strong: var(--border, color-mix(in srgb, CanvasText 28%, transparent));
  --tm-accent: var(--primary, #557ee8);
  --tm-err: #d0453b;
  --tm-surface: var(--popover, var(--background, Canvas));
  --tm-surface-2: var(--card, var(--muted, color-mix(in srgb, Canvas 96%, CanvasText)));
  --tm-hover: color-mix(in srgb, var(--tm-text) 8%, transparent);
}
.taskmd-agy-shell .taskmd-app {
  padding: 12px;
  overflow: auto;
}
.taskmd-agy-shell .taskmd-app.is-recap-open {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 10px 12px;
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
.taskmd-agy-attention-title.is-clickable {
  border: 0 !important;
  background: transparent !important;
  padding: 0 !important;
  min-height: 0 !important;
  text-align: start;
  cursor: pointer;
}
.taskmd-agy-attention-title.is-clickable:hover {
  color: var(--tm-accent);
  text-decoration: underline;
  text-underline-offset: 2px;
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
.taskmd-dsh-detail-title,
.taskmd-dsh-detail-title-btn {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.taskmd-dsh-detail-title-btn {
  border: 0 !important;
  background: transparent !important;
  padding: 0 2px !important;
  min-height: 22px !important;
  text-align: start;
}
.taskmd-dsh-detail-title-btn:hover {
  color: var(--tm-accent);
  text-decoration: underline;
  text-underline-offset: 2px;
}

/* Right-click task context menu (single-layer, narrow-sidebar safe) */
body .taskmd-task-menu {
  position: fixed;
  margin: 0;
  padding: 4px;
  border: 1px solid var(--tm-border-strong);
  border-radius: 9px;
  background: var(--tm-surface);
  color: var(--tm-text);
  font: 12px/1.4 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  box-shadow: 0 10px 28px color-mix(in srgb, CanvasText 16%, transparent);
  overflow-y: auto;
  overscroll-behavior: contain;
  z-index: 1000;
}
body .taskmd-task-menu-head {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 7px 6px;
  margin-bottom: 2px;
  border-bottom: 1px solid var(--tm-border);
  min-width: 0;
}
body .taskmd-task-menu-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 600;
  color: var(--tm-muted);
}
body .taskmd-task-menu-group {
  padding: 4px 8px 2px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--tm-faint);
  user-select: none;
}
body .taskmd-task-menu-sep {
  height: 1px;
  margin: 4px 4px;
  background: var(--tm-border);
}
body .taskmd-task-menu-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 5px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--tm-text);
  font: inherit;
  text-align: start;
  cursor: pointer;
}
body .taskmd-task-menu-item:hover,
body .taskmd-task-menu-item:focus-visible {
  background: var(--tm-hover);
  outline: none;
}
body .taskmd-task-menu-item.is-danger {
  color: var(--tm-err);
}
body .taskmd-task-menu-item.is-danger:hover {
  background: color-mix(in srgb, var(--tm-err) 12%, transparent);
}
body .taskmd-task-menu-confirm {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 6px;
  font-size: 11px;
  color: var(--tm-muted);
}
body .taskmd-task-menu-confirm span {
  flex: 1;
  min-width: 0;
}
body .taskmd-task-menu-confirm-btn {
  border: 1px solid var(--tm-border);
  border-radius: 5px;
  padding: 2px 7px;
  font: inherit;
  background: transparent;
  color: var(--tm-text);
  cursor: pointer;
}
body .taskmd-task-menu-confirm-btn.is-danger {
  border-color: color-mix(in srgb, var(--tm-err) 55%, var(--tm-border));
  background: color-mix(in srgb, var(--tm-err) 12%, transparent);
  color: var(--tm-err);
  font-weight: 600;
}

/* Restrained DSH session recap: pinned header & footer, calm scrollable prose body */
.taskmd-dsh-recap {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}
.taskmd-dsh-recap-top {
  flex: none;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--tm-border);
}
.taskmd-recap-nav {
  margin-bottom: 6px !important;
}
.taskmd-recap-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.taskmd-recap-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.taskmd-recap-title {
  margin: 0 !important;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px !important;
  font-weight: 600 !important;
}
.taskmd-recap-status {
  flex: none;
  font-size: 10.5px;
  font-weight: 600;
}
.taskmd-recap-meta {
  margin: 0 !important;
  font-size: 11px;
  color: var(--tm-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.taskmd-recap-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
  padding: 10px 2px 12px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.taskmd-recap-scroll:focus {
  outline: none;
}
.taskmd-recap-alert {
  padding: 7px 9px;
  border-radius: 7px;
  border: 1px solid color-mix(in srgb, var(--tm-warn, #d98a00) 45%, var(--tm-border));
  background: color-mix(in srgb, var(--tm-warn, #d98a00) 8%, var(--tm-surface));
  font-size: 11.5px;
  line-height: 1.45;
}
.taskmd-recap-alert strong {
  display: block;
  font-size: 11px;
  color: var(--tm-warn, #d98a00);
  margin-bottom: 2px;
}
.taskmd-recap-alert p {
  margin: 0 !important;
  color: var(--tm-muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.taskmd-recap-empty {
  margin: 8px 0 !important;
  font-size: 12px;
}
.taskmd-recap-files {
  border-top: 0 !important;
  padding: 0 !important;
  border: 1px solid var(--tm-border);
  border-radius: 7px;
  background: color-mix(in srgb, var(--tm-surface-2) 60%, transparent);
}
.taskmd-recap-files > summary {
  padding: 5px 8px;
  min-height: 26px !important;
  font-size: 11.5px;
}
.taskmd-recap-file-list {
  margin: 0 !important;
  padding: 0 8px 6px 10px !important;
  list-style: none;
  max-height: 128px;
  overflow-y: auto;
  overscroll-behavior: contain;
  font: 11px/1.6 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: var(--tm-muted);
}
.taskmd-recap-file-item {
  display: flex;
  align-items: baseline;
  min-width: 0;
  white-space: nowrap;
}
.taskmd-recap-file-head {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.taskmd-recap-file-tail {
  flex: 0 0 auto;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--tm-text);
}
.taskmd-recap-latest {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.taskmd-recap-prompt {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  width: 100%;
  min-height: 24px !important;
  padding: 5px 8px !important;
  border-radius: 7px !important;
  border: 1px solid var(--tm-border) !important;
  background: color-mix(in srgb, var(--tm-text) 4%, transparent) !important;
  text-align: start;
  font-size: 11.5px !important;
  line-height: 1.45;
  color: var(--tm-muted);
}
.taskmd-recap-prompt-tag {
  flex: none;
  font-size: 10px;
  font-weight: 600;
  color: var(--tm-faint);
  padding-top: 1px;
}
.taskmd-recap-prompt-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.taskmd-recap-prompt.is-expanded .taskmd-recap-prompt-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.taskmd-recap-prose {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--tm-text);
  overflow-wrap: anywhere;
}
.taskmd-recap-prose .taskmd-md > :first-child {
  margin-top: 0;
}
.taskmd-recap-prose .taskmd-md > :last-child {
  margin-bottom: 0;
}
.taskmd-recap-prose h1,
.taskmd-recap-prose h2,
.taskmd-recap-prose h3,
.taskmd-recap-prose h4 {
  font-size: 13px !important;
  font-weight: 650;
  margin: 10px 0 4px !important;
}
.taskmd-recap-prose p {
  margin: 6px 0 !important;
}
.taskmd-recap-prose ul,
.taskmd-recap-prose ol {
  margin: 6px 0 !important;
  padding-inline-start: 18px;
}
.taskmd-recap-prose li {
  margin: 2px 0;
}
.taskmd-recap-prose code {
  font: 11.5px/1.4 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  padding: 1px 4px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--tm-text) 7%, transparent);
}
.taskmd-recap-prose pre {
  margin: 6px 0;
  padding: 7px 9px;
  border-radius: 6px;
  border: 1px solid var(--tm-border);
  background: color-mix(in srgb, var(--tm-surface-2) 75%, transparent);
  max-height: 220px;
  overflow: auto;
  overscroll-behavior: contain;
}
.taskmd-recap-prose pre code {
  padding: 0;
  background: transparent;
  font-size: 11px;
  line-height: 1.5;
  white-space: pre;
}
.taskmd-recap-footnote {
  margin: 0 !important;
  font-size: 10.5px;
  color: var(--tm-faint);
}
.taskmd-recap-earlier {
  padding-top: 8px;
  border-top: 1px solid var(--tm-border);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.taskmd-recap-section-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--tm-faint);
  margin-bottom: 2px;
}
.taskmd-recap-earlier-item {
  border-top: 0 !important;
  padding: 0 !important;
  border: 1px solid var(--tm-border);
  border-radius: 7px;
  background: color-mix(in srgb, var(--tm-surface-2) 45%, transparent);
}
.taskmd-recap-earlier-item > summary {
  padding: 5px 8px;
  min-height: 26px !important;
  font-size: 11.5px;
  min-width: 0;
}
.taskmd-recap-earlier-summary {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.taskmd-recap-earlier-body {
  padding: 6px 9px 8px;
  border-top: 1px solid var(--tm-border);
  max-height: 260px;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.taskmd-recap-earlier-user {
  margin: 0 !important;
  font-size: 11px;
  line-height: 1.45;
  color: var(--tm-muted);
  white-space: pre-wrap;
}
.taskmd-recap-prose.is-compact {
  font-size: 12px;
}
.taskmd-recap-more {
  display: flex;
  justify-content: center;
  padding-top: 2px;
}
.taskmd-recap-footer {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid var(--tm-border);
}
.taskmd-recap-open-btn {
  margin-inline-start: auto;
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
        revealTask={adapters.revealTask}
        getPrefs={adapters.getPrefs}
        updatePrefs={adapters.updatePrefs}
      />
    </div>,
  );
  window.addEventListener('beforeunload', () => adapters.dispose(), { once: true });
}

mount();
