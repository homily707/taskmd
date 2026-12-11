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
        sessionId={adapters.sessionId}
        getPrefs={adapters.getPrefs}
        updatePrefs={adapters.updatePrefs}
      />
    </div>,
  );
  window.addEventListener('beforeunload', () => adapters.dispose(), { once: true });
}

mount();
