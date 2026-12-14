import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * Keeps one taskmd surface from taking the whole slot down. DSH abdicates a
 * slot entry whose component throws, so without a local boundary the panel
 * silently disappears. This one shows the message and hands the error to the
 * caller (used to report the failure to the Host for post-mortem).
 */
export class TaskmdErrorBoundary extends Component<{
  children: ReactNode;
  label?: string;
  onError?: (error: unknown) => void;
}, { error?: unknown }> {
  state: { error?: unknown } = {};

  static getDerivedStateFromError(error: unknown) { return { error }; }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    try { this.props.onError?.(error); } catch { /* reporting is best-effort */ }
    console.error(`taskmd: ${this.props.label ?? 'panel'} failed to render`, error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (error === undefined) return this.props.children;
    const stack = error instanceof Error ? error.stack ?? error.message : String(error);
    return <div role="alert" className="taskmd-app taskmd-render-error" style={{ padding: 16, whiteSpace: 'pre-wrap', fontFamily: 'ui-monospace, monospace', fontSize: 12, overflow: 'auto' }}>
      <strong>taskmd {this.props.label ?? '面板'} 渲染失败</strong>
      <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{stack}</pre>
      <button type="button" onClick={() => this.setState({ error: undefined })}>重试</button>
    </div>;
  }
}
