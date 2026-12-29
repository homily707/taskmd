import test from 'node:test';
import assert from 'node:assert/strict';
import type { TaskRecord, TaskSessionBinding } from '../src/types.js';
import { taskPickerRows } from '../src/ui/composer-task-pill.js';
import { bindTaskToSession, draftNotice, MainSessionDrafts, type DraftActions } from '../src/ui/main-session-draft.js';
import { mainSessionPrompt } from '../src/dsh/main-session-prompt.js';
import { initialPrompt } from '../src/core/prompt.js';

function record(id = 'task-1'): TaskRecord {
  return {
    task: { code: 'Am0.1', title: 'Existing task', body: '## 目标\n保存进展', parent: null, archived: false, order: 0 },
    version: 'v1', path: `/home/tasks/${id}`,
  };
}
function fixture(options: { changed?: boolean; selected?: boolean; draft?: string; locked?: boolean; previous?: TaskRecord; template?: string } = {}) {
  const edits: string[] = [];
  const bound: [string, string][] = [];
  const calls: string[] = [];
  const target = record();
  const draft = options.draft ?? '';
  const editor: DraftActions = {
    captureInsertion() { calls.push('capture'); return { start: options.selected ? 0 : draft.length, end: draft.length, draftRev: 3 }; },
    insertText(text, span) { calls.push('insert'); assert.equal(span.draftRev, 3); if (options.changed) return false; edits.push(draft.slice(0, span.start) + text + draft.slice(span.end)); return true; },
    persistDraft() { calls.push('persist'); },
  };
  const sessions = {
    drafts: new MainSessionDrafts(async () => options.template ?? ''),
    async bind(...args: [string, string]) { calls.push('bind'); bound.push(args); },
  };
  const detach = sessions.drafts.attach('session-1', {
    actions: editor, read: () => ({ draft, plain: !options.locked, previous: options.previous }),
  });
  return { sessions, editor, calls, edits, bound, target, detach };
}

test('a blank Session binds by stored code and inserts the main session prompt', async () => {
  const f = fixture();
  const status = await bindTaskToSession(f.sessions, 'session-1', f.target);
  assert.equal(status, 'prompt-inserted');
  assert.deepEqual(f.bound, [['Am0.1', 'session-1']]);
  assert.deepEqual(f.edits, [mainSessionPrompt(f.target)]);
  assert.deepEqual(f.calls, ['capture', 'bind', 'insert', 'capture', 'persist']);
});

test('promoting an ongoing conversation appends the configured prompt without sending', async () => {
  const f = fixture({ draft: 'draft in progress', template: '接手 {{code}}' });
  assert.equal(await bindTaskToSession(f.sessions, 'session-1', f.target), 'prompt-inserted');
  assert.deepEqual(f.bound, [['Am0.1', 'session-1']]);
  assert.deepEqual(f.edits, ['draft in progress\n\n接手 Am0.1']);
  assert.deepEqual(f.calls, ['capture', 'bind', 'insert', 'capture', 'persist']);
});

test('a new task binds the returned code without reading the task or listing bindings', async () => {
  const f = fixture();
  const create = async () => { f.calls.push('create'); return record('new-folder'); };
  await bindTaskToSession(f.sessions, 'session-1', create);
  assert.deepEqual(f.calls, ['capture', 'create', 'bind', 'insert', 'capture', 'persist']);
  assert.deepEqual(f.bound, [['Am0.1', 'session-1']]);
  assert.match(f.edits[0]!, /\/home\/tasks\/new-folder/);
});

test('a directory mention does not prevent adding the actual prompt', async () => {
  const f = fixture({ draft: 'my notes /home/tasks/task-1' });
  assert.equal(await bindTaskToSession(f.sessions, 'session-1', f.target), 'prompt-inserted');
  assert.equal(f.edits[0], `my notes /home/tasks/task-1\n\n${mainSessionPrompt(f.target)}`);
});

test('a session switch prevents cross-conversation draft edits', async () => {
  const f = fixture();
  const result = bindTaskToSession(f.sessions, 'session-1', f.target);
  f.detach();
  assert.equal(await result, 'draft-changed');
  assert.deepEqual(f.edits, []);
});

test('binding does not duplicate the full prompt with surrounding notes', async () => {
  const f = fixture({ draft: mainSessionPrompt(record()) + '\nnotes' });
  assert.equal(await bindTaskToSession(f.sessions, 'session-1', f.target), 'already-present');
  assert.deepEqual(f.edits, []);
  assert.equal(f.calls.includes('insert'), false);
});

test('concurrent edits prevent prompt injection but do not erase the bound Session', async () => {
  const f = fixture({ changed: true });
  assert.equal(await bindTaskToSession(f.sessions, 'session-1', f.target), 'draft-changed');
  assert.deepEqual(f.bound, [['Am0.1', 'session-1']]);
  assert.equal(f.calls.includes('persist'), false);
});

test('selected text is never replaced by a prompt', async () => {
  const f = fixture({ selected: true, draft: 'user selection' });
  assert.equal(await bindTaskToSession(f.sessions, 'session-1', f.target), 'draft-changed');
  assert.equal(f.calls.includes('insert'), false);
  assert.equal(f.bound.length, 1);
});

test('an existing binding can refill or upgrade a legacy draft without binding again', async () => {
  const f = fixture({ draft: initialPrompt(record()) });
  assert.equal(await f.sessions.drafts.capture('session-1')?.(f.target), 'prompt-inserted');
  assert.deepEqual(f.edits, [mainSessionPrompt(f.target)]);
  assert.deepEqual(f.bound, []);
});

test('rebinding swaps the previous untouched prompt', async () => {
  const old = record('old'); old.task.code = 'Old';
  const f = fixture({ draft: mainSessionPrompt(old), previous: old });
  await bindTaskToSession(f.sessions, 'session-1', f.target);
  assert.deepEqual(f.edits, [mainSessionPrompt(f.target)]);
});

test('a failed template read preserves the binding and never inserts a fallback', async () => {
  const f = fixture();
  f.sessions.drafts = new MainSessionDrafts(async () => { throw new Error('模板为空'); });
  f.sessions.drafts.attach('session-1', { actions: f.editor, read: () => ({ draft: '', plain: true }) });
  const result = await bindTaskToSession(f.sessions, 'session-1', f.target);
  assert.match(draftNotice(result), /模板为空/);
  assert.deepEqual(f.calls, ['capture', 'bind']);
  assert.equal(f.bound.length, 1);
});

test('refill reloads the file, replaces only the last unedited block, and protects concurrent typing', async () => {
  const target = record();
  let draft = 'notes';
  let revision = 1;
  let template = 'v1 {{code}}';
  const drafts = new MainSessionDrafts(async (code, id) => {
    assert.deepEqual([code, id], [target.task.code, 's']);
    return template;
  });
  drafts.attach('s', {
    read: () => ({ draft, plain: true, previous: target }),
    actions: {
      captureInsertion: () => ({ start: draft.length, end: draft.length, draftRev: revision }),
      insertText(text, span) { draft = draft.slice(0, span.start) + text + draft.slice(span.end); return true; },
      persistDraft() {},
    },
  });
  assert.equal(await drafts.capture('s')!(target), 'prompt-inserted');
  template = 'v2 {{title}}';
  assert.equal(await drafts.capture('s')!(target), 'prompt-inserted');
  assert.equal(draft, 'notes\n\nv2 Existing task');
  revision++;
  template = 'v3';
  draft = 'other\n\nv2 Existing task';
  assert.equal(await drafts.capture('s')!(target), 'conflicting-prompt');
  assert.equal(draft, 'other\n\nv2 Existing task');
  const pending = drafts.capture('s')!(target);
  draft = 'typing';
  assert.equal(await pending, 'draft-changed');
  assert.equal(draft, 'typing');
});

test('a locked composer or failed bind cannot write a draft', async () => {
  const f = fixture({ locked: true });
  assert.equal(await bindTaskToSession(f.sessions, 'session-1', f.target), 'draft-changed');
  assert.deepEqual(f.calls, ['bind']);
  const g = fixture();
  g.sessions.bind = async () => { throw new Error('denied'); };
  await assert.rejects(bindTaskToSession(g.sessions, 'session-1', g.target), /denied/);
  assert.deepEqual(g.calls, ['capture']);
});

test('assigning another session waits for that session, verifies the owner and fills only once', async () => {
  const f = fixture({ template: '您好 {{code}}' });
  const drafts = f.sessions.drafts;
  assert.equal(await bindTaskToSession(f.sessions, 'other', f.target), 'deferred');
  assert.equal(drafts.resume('session-1', f.target), undefined);
  assert.deepEqual(f.calls, ['bind']);
  drafts.attach('other', { actions: f.editor, read: () => ({ plain: true, draft: '' }) });
  assert.equal(await drafts.resume('other', f.target), 'prompt-inserted');
  assert.equal(drafts.resume('other', f.target), undefined);
  assert.deepEqual(f.edits, ['您好 Am0.1']);
  drafts.defer('other', 'OLD', f.target.path);
  assert.equal(drafts.resume('other', f.target), undefined);
  drafts.defer('other', 'Am0.1', f.target.path);
  drafts.forget('other', 'Am0.1');
  assert.equal(drafts.resume('other', f.target), undefined);
  assert.equal(f.edits.length, 1);
});

test('rebinding T10 to T1 replaces only the exact old block and keeps handwritten notes', async () => {
  const old = record('old'); old.task.code = 'T10';
  const f = fixture({ draft: 'notes\n\n接手 T10\nkeep me', previous: old, template: '接手 {{code}}' });
  f.target.task.code = 'T1';
  assert.equal(await bindTaskToSession(f.sessions, 'session-1', f.target), 'prompt-inserted');
  assert.deepEqual(f.edits, ['notes\n\n接手 T1\nkeep me']);
});

test('an ambiguous previous prompt or caret inside it leaves the draft alone', async () => {
  const old = record('old'); old.task.code = 'Old';
  const f = fixture({ draft: mainSessionPrompt(old), previous: old });
  f.editor.captureInsertion = () => ({ start: 3, end: 3, draftRev: 3 });
  assert.equal(await bindTaskToSession(f.sessions, 'session-1', f.target), 'conflicting-prompt');
  assert.deepEqual(f.edits, []);
});

test('deferred insertion preserves typing during owner reads, and ignores another Home', async () => {
  const f = fixture();
  const drafts = f.sessions.drafts;
  let draft = '';
  const attach = () => drafts.attach('s', { actions: f.editor, read: () => ({ plain: true, draft }) });
  await bindTaskToSession(f.sessions, 's', f.target);
  const detach = attach();
  draft = 'already typing';
  assert.equal(await drafts.resume('s', f.target), 'draft-changed');
  detach();
  await bindTaskToSession(f.sessions, 's', f.target);
  attach();
  assert.equal(drafts.resume('s', { ...f.target, path: '/another/home' }), undefined);
  assert.deepEqual(f.edits, []);
});

test('composer task picker lists each parent with its own children in outline order', () => {
  const task = (id: string, title: string, parent: string | null, order: number, summary?: string): TaskRecord => ({
    task: { code: id, title, parent, order, archived: false, body: '', summary },
    version: 'v1',
    path: `/home/tasks/${id}`,
  });
  const records = [
    task('ob', 'OB', null, 0), task('t1', 'T1', null, 0),
    task('t1.1', 'T1.1', 't1', 0), task('ob.1', 'OB.1', 'ob', 0),
    task('t1.2', 'T1.2', 't1', 1), task('ob.2', 'OB.2', 'ob', 1),
    task('ob.3', 'OB.3', 'ob', 2), task('t1.3', 'T1.3', 't1', 2),
  ];
  assert.deepEqual(taskPickerRows(records).map(row => row.task.code), [
    'ob', 'ob.1', 'ob.2', 'ob.3', 't1', 't1.1', 't1.2', 't1.3',
  ]);
  assert.deepEqual(taskPickerRows(records, 'T1.2').map(row => row.task.code), ['t1', 't1.2']);
  assert.deepEqual(taskPickerRows([task('a', 'A', null, 0, 'find me')], 'find me').map(row => row.task.code), ['a']);
});

test('pill resolves the stored code, ignoring directory names and remote namesakes', async () => {
  const { createElement } = await import('react');
  const { act, create } = await import('react-test-renderer');
  const { ComposerTaskPill } = await import('../src/ui/composer-task-pill.js');
  const useInput = <T,>(selector: (snapshot: { draft: string; phase: 'plain' }) => T): T => selector({ draft: '', phase: 'plain' });
  const inputActions = { captureInsertion: () => ({ start: 0, end: 0, draftRev: 0 }), insertText: () => true, persistDraft: () => {} };
  const state = {
    settings: { homeDirectory: '/home', homeWorkspaceId: 'home', tasksDirectory: 'tasks' },
    tasks: [record('a')],
    diagnostics: [],
  };
  const port = { getState: async () => state, subscribe: () => () => {} };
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
  // A missing code can still be unbound. Never match it to a directory name.
  assert.equal(await mount([{ taskId: 'a', sessionId: 'session-1' }]), 'a');
  assert.equal(await mount([{ taskId: 'Am0.1', sessionId: 'session-1', local: false }]), '关联任务');
  assert.equal(await mount([{ taskId: 'Am0.1', sessionId: 'session-1' }]), 'Am0.1 · Existing task');
});
