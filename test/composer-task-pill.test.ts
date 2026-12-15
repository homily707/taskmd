import test from 'node:test';
import assert from 'node:assert/strict';
import type { TaskRecord, TaskSessionBinding } from '../src/types.js';
import { bindTaskToSession, taskPickerRows, type DraftActions } from '../src/ui/composer-task-pill.js';

function record(id = 'task-1'): TaskRecord {
  return {
    task: { id, title: 'Existing task', body: '## 目标\n保存进展', parent: null, archived: false, order: 0 },
    version: 'v1', path: `/home/tasks/${id}`,
  };
}
function fixture(options: { draft?: string; bindings?: TaskSessionBinding[]; changed?: boolean; selected?: boolean } = {}) {
  const edits: string[] = [];
  const bound: [string, string][] = [];
  const calls: string[] = [];
  const target = record();
  const editor: DraftActions = {
    captureInsertion() { calls.push('capture'); return { start: 0, end: options.selected ? 3 : 0, draftRev: 3 }; },
    insertText(text, span) { calls.push('insert'); assert.equal(span.draftRev, 3); if (options.changed) return false; edits.push(text); return true; },
    persistDraft() { calls.push('persist'); },
  };
  const port = { async readTask(id: string) { calls.push('read'); assert.equal(id, target.task.id); return target; } };
  const sessions = {
    async bind(taskId: string, sessionId: string) { calls.push('bind'); bound.push([taskId, sessionId]); },
  };
  return { port, sessions, editor, calls, edits, bound, target, bindings: options.bindings ?? [] };
}

test('a blank Session binding inserts the task prompt without sending or creating a Session', async () => {
  const f = fixture();
  const status = await bindTaskToSession(f.port, f.sessions, f.editor, 'session-1', f.target.task.id, '', { prompt: true });
  assert.equal(status, 'prompt-inserted');
  assert.deepEqual(f.bound, [['task-1', 'session-1']]);
  assert.match(f.edits[0]!, /任务目录：\/home\/tasks\/task-1/);
  assert.doesNotMatch(f.edits[0]!, /保存进展/);
  assert.deepEqual(f.calls, ['capture', 'read', 'bind', 'insert', 'persist']);
});

test('an ongoing conversation only records the association', async () => {
  const f = fixture();
  assert.equal(await bindTaskToSession(f.port, f.sessions, f.editor, 'session-1', 'task-1', 'draft in progress', { prompt: false }), 'bound');
  assert.deepEqual(f.bound, [['task-1', 'session-1']]);
  assert.deepEqual(f.edits, []);
  assert.deepEqual(f.calls, ['read', 'bind']);
});

test('existing user draft is preserved with a separator and task prompt at its caret', async () => {
  const f = fixture();
  assert.equal(await bindTaskToSession(f.port, f.sessions, f.editor, 'session-1', 'task-1', 'my notes', { prompt: true }), 'prompt-inserted');
  assert.ok(f.edits[0]?.startsWith('\n\n任务：'));
});

test('rebinding a Session to another task replaces the association', async () => {
  const f = fixture({ bindings: [{ taskId: 'another', sessionId: 'session-1', createdAt: '' }] });
  assert.equal(await bindTaskToSession(f.port, f.sessions, f.editor, 'session-1', 'task-1', '', { prompt: true }), 'prompt-inserted');
  assert.deepEqual(f.bound, [['task-1', 'session-1']]);
});

test('reopening a bound blank Session does not duplicate an injected prompt', async () => {
  const f = fixture({ bindings: [{ taskId: 'task-1', sessionId: 'session-1', createdAt: '' }] });
  assert.equal(await bindTaskToSession(f.port, f.sessions, f.editor, 'session-1', 'task-1', '任务目录：/home/tasks/task-1\nnotes', { prompt: true }), 'already-present');
  assert.deepEqual(f.edits, []);
  assert.equal(f.calls.includes('insert'), false);
});

test('concurrent edits prevent prompt injection but do not erase the bound Session', async () => {
  const f = fixture({ changed: true });
  assert.equal(await bindTaskToSession(f.port, f.sessions, f.editor, 'session-1', 'task-1', '', { prompt: true }), 'draft-changed');
  assert.deepEqual(f.bound, [['task-1', 'session-1']]);
  assert.equal(f.calls.includes('persist'), false);
});

test('selected text is never replaced by a prompt', async () => {
  const f = fixture({ selected: true });
  assert.equal(await bindTaskToSession(f.port, f.sessions, f.editor, 'session-1', 'task-1', 'user selection', { prompt: true }), 'draft-changed');
  assert.equal(f.calls.includes('insert'), false);
  assert.equal(f.bound.length, 1);
});

test('composer task picker lists each parent with its own children in outline order', () => {
  const task = (id: string, title: string, parent: string | null, order: number, summary?: string): TaskRecord => ({
    task: { id, title, parent, order, archived: false, body: '', code: id.toUpperCase(), summary },
    version: 'v1',
    path: `/home/tasks/${id}`,
  });
  const records = [
    task('ob', 'OB', null, 0), task('t1', 'T1', null, 0),
    task('t1.1', 'T1.1', 't1', 0), task('ob.1', 'OB.1', 'ob', 0),
    task('t1.2', 'T1.2', 't1', 1), task('ob.2', 'OB.2', 'ob', 1),
    task('ob.3', 'OB.3', 'ob', 2), task('t1.3', 'T1.3', 't1', 2),
  ];
  assert.deepEqual(taskPickerRows(records).map(row => row.task.id), [
    'ob', 'ob.1', 'ob.2', 'ob.3', 't1', 't1.1', 't1.2', 't1.3',
  ]);
  assert.deepEqual(taskPickerRows(records, 'T1.2').map(row => row.task.id), ['t1', 't1.2']);
  assert.deepEqual(taskPickerRows([task('a', 'A', null, 0, 'find me')], 'find me').map(row => row.task.id), ['a']);
});

test('pill shows the bound task title and falls back to the picker label', async () => {
  const { createElement } = await import('react');
  const { act, create } = await import('react-test-renderer');
  const { ComposerTaskPill } = await import('../src/ui/composer-task-pill.js');
  const useInput = <T,>(selector: (snapshot: { draft: string; phase: 'plain' }) => T): T => selector({ draft: '', phase: 'plain' });
  const inputActions = { captureInsertion: () => ({ start: 0, end: 0, draftRev: 0 }), insertText: () => true, persistDraft: () => {} };
  const state = {
    settings: { homeDirectory: '/home', homeWorkspaceId: 'home', tasksDirectory: 'tasks' },
    tasks: [record('a')],
    diagnostics: [],
    inbox: { directory: 'inbox', pending: 0, diagnostics: [] },
  };
  const port = { getState: async () => state, readTask: async () => record(), createTask: async () => record(), subscribe: () => () => {} };
  const mount = async (bindings: TaskSessionBinding[]) => {
    const sessions = { list: async () => bindings, bind: async () => {}, unbind: async () => {}, open: async () => {}, workspaces: async () => [] };
    let view!: import('react-test-renderer').ReactTestRenderer;
    await act(async () => {
      view = create(createElement(ComposerTaskPill, { sessionId: 'session-1', useInput, inputActions, port, sessions } as never));
    });
    const label = view.root.findByType('button').findAllByType('span')[1]!.children.join('');
    act(() => view.unmount());
    return label;
  };
  assert.equal(await mount([]), '关联任务');
  assert.equal(await mount([{ taskId: 'a', sessionId: 'session-1', createdAt: '' }]), 'Existing task');
});
