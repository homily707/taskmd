import { useEffect, useId, useRef, useState } from 'react';
import type { State, TaskChanges, TaskRecord } from '../types.js';
import type { TaskPort } from './port.js';
import { descendants, failure } from './shared.js';
import { movedOrder } from './outline-model.js';
import { draftKey, readDraft, storeLocal } from './task-editing.js';

export function TaskProperties({ record, state, port, onChanged, onCodeChanged }: { record: TaskRecord; state: State; port: TaskPort; onChanged(): Promise<void>; onCodeChanged?(code: string): void }) {
  const task = record.task;
  const [title, setTitle] = useState(task.title);
  const [code, setCode] = useState(task.code);
  const [parent, setParent] = useState(task.parent ?? '');
  const [order, setOrder] = useState(String(task.order));
  const previous = useRef(task);
  useEffect(() => {
    const before = previous.current;
    setTitle(value => value === before.title ? task.title : value);
    setCode(value => value === before.code ? task.code : value);
    setParent(value => value === (before.parent ?? '') ? task.parent ?? '' : value);
    setOrder(value => value === String(before.order) ? String(task.order) : value);
    previous.current = task;
  }, [task]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const id = useId();
  const tasks = state.tasks.map(item => item.task);
  const excluded = descendants(tasks, task.code);
  const update = async (changes: TaskChanges) => {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const saved = await port.updateTask(task.code, changes, record.version);
      if (saved.task.code !== task.code) {
        const before = draftKey(state.settings, task.code);
        const after = draftKey(state.settings, saved.task.code);
        const draft = readDraft(before);
        if (draft && before !== after) {
          storeLocal(after, draft);
          storeLocal(before, undefined);
        }
        setCode(saved.task.code);
        onCodeChanged?.(saved.task.code);
      }
      await onChanged();
    }
    catch (cause) { setError(failure(cause)); await onChanged(); }
    finally { setBusy(false); }
  };
  const move = (direction: -1 | 1) => {
    try { const next = movedOrder(tasks, task.code, direction); if (next !== undefined) void update({ order: next }); }
    catch (cause) { setError(failure(cause)); }
  };
  return <details className="taskmd-properties"><summary>任务设置</summary>
    <form onSubmit={event => {
      event.preventDefault();
      if (!title.trim() || !code.trim() || !Number.isFinite(Number(order))) return;
      const changes: TaskChanges = {};
      if (title !== task.title) changes.title = title.trim();
      if (code.trim() !== task.code) changes.code = code.trim();
      if ((parent || null) !== task.parent) changes.parent = parent || null;
      if (Number(order) !== task.order) changes.order = Number(order);
      if (Object.keys(changes).length) void update(changes);
    }}>
      <label htmlFor={`${id}-title`}>标题</label><input id={`${id}-title`} required value={title} onChange={event => setTitle(event.target.value)} />
      <label htmlFor={`${id}-code`}>代号（必填）</label><input id={`${id}-code`} required pattern=".*\S.*" autoCorrect="off" autoCapitalize="none" spellCheck={false} value={code} onChange={event => setCode(event.target.value)} />
      <label htmlFor={`${id}-parent`}>父任务（更改后移动目录）</label><select id={`${id}-parent`} value={parent} onChange={event => setParent(event.target.value)}><option value="">顶层任务</option>{tasks.filter(item => !excluded.has(item.code)).map(item => <option key={item.code} value={item.code}>{item.code} · {item.title}</option>)}</select>
      <label htmlFor={`${id}-order`}>同级排序值</label><input id={`${id}-order`} type="number" step="any" required value={order} onChange={event => setOrder(event.target.value)} />
      <button type="submit" disabled={busy}>保存任务设置</button>
    </form>
    <div className="taskmd-toolbar"><button disabled={busy} onClick={() => move(-1)}>上移</button><button disabled={busy} onClick={() => move(1)}>下移</button></div>
    {error && <p role="alert" className="taskmd-error">{error}</p>}
  </details>;
}
