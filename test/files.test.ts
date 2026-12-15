import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { mkdtemp, mkdir, readFile, readdir, realpath, writeFile, rm, rename, symlink, lstat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { TaskFiles, TASK_META_FILE, TASK_README_FILE } from '../src/core/files.js';
import { resolveTaskCodes } from '../src/core/codes.js';
import { TaskError, type HomeSettings } from '../src/types.js';

async function fixture(t: TestContext) {
  const root = await mkdtemp(join(tmpdir(), 'taskmd-files-'));
  const home = join(root, 'home'); const localDirectory = join(root, 'local');
  await mkdir(home);
  const files = new TaskFiles({ localDirectory });
  t.after(async () => {
    files.close();
    assert.ok(resolve(root).startsWith(resolve(tmpdir()) + '/taskmd-files-'));
    await rm(root, { recursive: true, force: true });
  });
  await files.init();
  const settings: HomeSettings = { homeDirectory: home, homeWorkspaceId: 'home-ws', tasksDirectory: 'tasks' };
  await files.configure(settings);
  return { root, home, localDirectory, files, settings };
}
const errorCode = (expected: string) => (error: unknown) => error instanceof TaskError && error.code === expected;
const readMeta = async (dirPath: string): Promise<Record<string, unknown>> =>
  JSON.parse(await readFile(join(dirPath, TASK_META_FILE), 'utf8')) as Record<string, unknown>;
const writeMeta = async (dirPath: string, meta: Record<string, unknown>): Promise<void> =>
  writeFile(join(dirPath, TASK_META_FILE), `${JSON.stringify(meta, null, 2)}\n`);

test('unconfigured Home has empty state; settings persist and custom directory stays inside Home', async t => {
  const { files, home, localDirectory, settings } = await fixture(t);
  await files.configure({ homeDirectory: '', homeWorkspaceId: null, tasksDirectory: 'tasks' });
  assert.deepEqual(await files.state(), {
    settings: { homeDirectory: '', homeWorkspaceId: null, tasksDirectory: 'tasks' },
    tasks: [], diagnostics: [], inbox: { directory: 'inbox', pending: 0, diagnostics: [] },
  });
  await assert.rejects(files.create({ title: 'No Home' }), errorCode('not_configured'));
  await files.configure({ ...settings, tasksDirectory: 'notes/work' });
  const record = await files.create({ title: 'Here' });
  assert.equal(record.path, join(await realpath(home), 'notes/work', 'Here'));
  assert.equal((await lstat(record.path)).isDirectory(), true);
  const reopened = new TaskFiles({ localDirectory }); t.after(() => reopened.close());
  await reopened.init();
  assert.equal((await reopened.state()).settings.tasksDirectory, 'notes/work');
  for (const tasksDirectory of ['../outside', '/absolute', '.', 'nested/../../escape', 'nested\\escape']) {
    await assert.rejects(files.configure({ ...settings, tasksDirectory }), errorCode('invalid_settings'));
  }
  assert.equal((await files.state()).settings.tasksDirectory, 'notes/work');
});

test('folders are tasks: metadata and README live inside, plain Markdown files are ignored', async t => {
  const { files, home } = await fixture(t);
  const generated = await files.create({ title: 'Generated', body: '# Body\n' });
  assert.equal(await readFile(join(generated.path, TASK_README_FILE), 'utf8'), '# Body\n');
  const meta = await readMeta(generated.path);
  assert.equal(meta.taskmd, 1);
  assert.match(String(meta.id), /^[0-9a-f-]{36}$/);

  await writeFile(join(home, 'tasks', 'notes.md'), '# Ordinary note');
  await writeFile(join(home, 'tasks', `${randomUUID()}.md`), '---\ntaskmd: 0.3\ntitle: Legacy\n---\n');
  assert.equal((await files.state()).tasks.length, 1);
  assert.equal((await files.state()).diagnostics.length, 0);

  // A folder without metadata is ignored and left untouched.
  await mkdir(join(home, 'tasks', 'Hand made'));
  const scanned = await files.state();
  assert.equal(scanned.tasks.length, 1);
  assert.equal(scanned.diagnostics.length, 0);
  await assert.rejects(lstat(join(home, 'tasks', 'Hand made', TASK_META_FILE)), { code: 'ENOENT' });

  // Malformed metadata is diagnosed instead of listed or silently rewritten.
  await mkdir(join(home, 'tasks', 'broken'));
  await writeFile(join(home, 'tasks', 'broken', TASK_META_FILE), '{ not json');
  const state = await files.state();
  assert.equal(state.tasks.length, 1);
  assert.equal(state.diagnostics.length, 1);
  assert.match(state.diagnostics[0]!.message, /\.task\.json/);
  assert.equal(await readFile(join(home, 'tasks', 'broken', TASK_META_FILE), 'utf8'), '{ not json');

  // The folder name is the title, so an external rename shows up without touching metadata.
  await rename(generated.path, join(home, 'tasks', 'Renamed externally'));
  assert.equal((await files.read(generated.task.id)).task.title, 'Renamed externally');
});

test('summary is managed metadata surfaced by create and update', async t => {
  const { files } = await fixture(t);
  const created = await files.create({ title: 'Summary task', summary: '一句话摘要', body: '# B\n' });
  assert.equal((await readMeta(created.path)).summary, '一句话摘要');
  assert.equal((await files.read(created.task.id)).task.summary, '一句话摘要');
  const updated = await files.update(created.task.id, { summary: '更新后的摘要' }, created.version);
  assert.equal(updated.task.summary, '更新后的摘要');
  assert.equal((await readMeta(updated.path)).summary, '更新后的摘要');
  assert.equal(await readFile(join(updated.path, TASK_README_FILE), 'utf8'), '# B\n');
  await assert.rejects(files.update(updated.task.id, { summary: 'x'.repeat(501) }, updated.version), errorCode('invalid_document'));
  await assert.rejects(files.update(updated.task.id, { summary: 42 } as never, updated.version), errorCode('invalid_document'));
});

test('conditional update and deletion preserve external edits and report latest version', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: 'Draft', body: 'original' });
  const readme = join(record.path, TASK_README_FILE);
  await writeFile(readme, 'external');
  const current = await files.read(record.task.id);
  assert.equal(current.task.body, 'external');
  assert.notEqual(current.version, record.version);
  await assert.rejects(files.update(record.task.id, { body: 'my draft' }, record.version), error => {
    assert.ok(errorCode('version_conflict')(error));
    assert.deepEqual((error as TaskError).details, { latestVersion: current.version }); return true;
  });
  await assert.rejects(files.remove(record.task.id, record.version), errorCode('version_conflict'));
  assert.equal(await readFile(readme, 'utf8'), 'external');
  const updated = await files.update(record.task.id, { body: 'merged draft' }, current.version);
  assert.equal(updated.task.body, 'merged draft');
  assert.notEqual(updated.version, current.version);
  await files.remove(updated.task.id, updated.version);
  await assert.rejects(files.read(updated.task.id), errorCode('not_found'));
  await assert.rejects(lstat(updated.path), { code: 'ENOENT' });
});

test('external metadata damage is diagnosed and never overwritten by a stale save', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: 'External damage', body: 'keep' });
  await writeFile(join(record.path, TASK_META_FILE), '{ broken');
  const state = await files.state();
  assert.equal(state.diagnostics.length, 1);
  await assert.rejects(files.update(record.task.id, { body: 'draft' }, record.version), errorCode('not_found'));
  assert.equal(await readFile(join(record.path, TASK_META_FILE), 'utf8'), '{ broken');
  assert.equal(await readFile(join(record.path, TASK_README_FILE), 'utf8'), 'keep');
});

test('two instances serialize updates and JSON bindings without losing writes', async t => {
  const { files, localDirectory } = await fixture(t);
  const other = new TaskFiles({ localDirectory }); t.after(() => other.close()); await other.init();
  const record = await files.create({ title: 'Concurrent' });
  const results = await Promise.allSettled([
    files.update(record.task.id, { title: 'One' }, record.version),
    other.update(record.task.id, { title: 'Two' }, record.version),
  ]);
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  const failure = results.find(result => result.status === 'rejected') as PromiseRejectedResult;
  assert.ok(errorCode('version_conflict')(failure.reason));
  await Promise.all([files.bind(record.task.id, 'session-a'), other.bind(record.task.id, 'session-b')]);
  assert.equal((await files.bindings()).length, 2);
});

test('parent structure is enforced without state, cancellation, or archive cascades', async t => {
  const { files } = await fixture(t);
  const parent = await files.create({ title: 'Parent' });
  const child = await files.create({ title: 'Child', parent: parent.task.id });
  const grandchild = await files.create({ title: 'Grandchild', parent: child.task.id });
  await assert.rejects(files.create({ title: 'Orphan', parent: randomUUID() }), errorCode('invalid_parent'));
  await assert.rejects(files.update(parent.task.id, { parent: grandchild.task.id }, parent.version), errorCode('invalid_parent'));
  await assert.rejects(files.update(child.task.id, { parent: child.task.id }, child.version), errorCode('invalid_parent'));
  const done = await files.update(parent.task.id, { archived: true }, parent.version);
  assert.deepEqual((await files.read(child.task.id)).task, child.task);
  await files.create({ title: 'New child of archived done parent', parent: parent.task.id });
  const restored = await files.update(parent.task.id, { archived: false }, done.version);
  assert.equal((await files.read(child.task.id)).task.archived, false);
  await files.bind(child.task.id, 'session-child'); await files.bind(grandchild.task.id, 'session-grandchild');
  const deleted = await files.remove(parent.task.id, restored.version);
  assert.equal(deleted.length, 4);
  assert.ok(deleted.includes(parent.task.id) && deleted.includes(child.task.id) && deleted.includes(grandchild.task.id));
  await assert.rejects(files.read(parent.task.id), errorCode('not_found'));
  await assert.rejects(files.read(child.task.id), errorCode('not_found'));
  assert.deepEqual(await files.bindings(), []);
  const orphanHost = await files.create({ title: 'Orphan host' });
  const orphan = await files.create({ title: 'Orphan', parent: orphanHost.task.id });
  const orphanMeta = await readMeta(orphan.path);
  await writeMeta(orphan.path, { ...orphanMeta, parent: randomUUID() });
  assert.ok((await files.state()).diagnostics.some(item => item.message.includes('does not exist')));
  await files.update(orphan.task.id, { parent: null }, (await files.read(orphan.task.id)).version);
  assert.equal((await files.state()).diagnostics.length, 0);
});

test('child task folders live inside their parent folder and travel with the hierarchy', async t => {
  const { files, home } = await fixture(t);
  const tasks = join(await realpath(home), 'tasks');
  const parent = await files.create({ title: 'Parent', body: 'parent body' });
  const child = await files.create({ title: 'Child', parent: parent.task.id });
  const grandchild = await files.create({ title: 'Grandchild', parent: child.task.id });
  assert.equal(parent.path, join(tasks, 'Parent'));
  assert.equal(child.path, join(tasks, 'Parent', 'Child'));
  assert.equal(grandchild.path, join(tasks, 'Parent', 'Child', 'Grandchild'));
  assert.equal((await files.read(grandchild.task.id)).task.body, '');

  // Ordinary material directories inside a task folder stay material.
  await mkdir(join(parent.path, 'data'));
  await writeFile(join(parent.path, 'data', 'numbers.csv'), '1,2');
  await mkdir(join(parent.path, 'scripts'));
  const state = await files.state();
  assert.deepEqual(state.tasks.map(record => record.task.title).sort(), ['Child', 'Grandchild', 'Parent']);
  assert.equal(state.diagnostics.length, 0);

  // Renaming a nested task keeps it inside its parent and carries its own children.
  const renamed = await files.update(child.task.id, { title: 'Renamed child' }, (await files.read(child.task.id)).version);
  assert.equal(renamed.path, join(tasks, 'Parent', 'Renamed child'));
  assert.equal((await files.read(grandchild.task.id)).path, join(tasks, 'Parent', 'Renamed child', 'Grandchild'));

  // Reparenting moves the folder itself; a top-level task lands in the tasks directory.
  const promoted = await files.update(renamed.task.id, { parent: null }, (await files.read(renamed.task.id)).version);
  assert.equal(promoted.path, join(tasks, 'Renamed child'));
  assert.equal((await files.read(grandchild.task.id)).path, join(tasks, 'Renamed child', 'Grandchild'));
  const demoted = await files.update(promoted.task.id, { parent: parent.task.id }, (await files.read(promoted.task.id)).version);
  assert.equal(demoted.path, join(tasks, 'Parent', 'Renamed child'));
  assert.equal((await files.state()).diagnostics.length, 0);

  // Renaming the top-level parent moves the whole subtree with it.
  const parentNow = await files.read(parent.task.id);
  const renamedParent = await files.update(parent.task.id, { title: 'Parent renamed' }, parentNow.version);
  assert.equal(renamedParent.path, join(tasks, 'Parent renamed'));
  assert.equal((await files.read(grandchild.task.id)).path, join(tasks, 'Parent renamed', 'Renamed child', 'Grandchild'));

  // A task can never be moved into its own subtree.
  const current = await files.read(renamedParent.task.id);
  await assert.rejects(files.update(renamedParent.task.id, { parent: grandchild.task.id }, current.version), errorCode('invalid_parent'));
  assert.equal((await files.read(renamedParent.task.id)).path, renamedParent.path);
});

test('nested folders become tasks only when they carry metadata', async t => {
  const { files, home } = await fixture(t);
  const tasks = join(await realpath(home), 'tasks');
  const parent = await files.create({ title: 'Host' });
  const manual = join(parent.path, 'Manual child');
  await mkdir(manual);
  assert.equal((await files.state()).tasks.length, 1);
  assert.equal((await files.state()).diagnostics.length, 0);

  const id = randomUUID();
  await writeFile(join(manual, TASK_META_FILE), `${JSON.stringify({ taskmd: 1, id, parent: parent.task.id, order: 0, archived: false }, null, 2)}\n`);
  const adopted = await files.state();
  assert.deepEqual(adopted.tasks.map(record => record.task.title).sort(), ['Host', 'Manual child']);
  assert.equal((await files.read(id)).path, manual);
  assert.equal(adopted.diagnostics.length, 0);

  // Top-level folders without metadata are ignored without writing anything.
  await mkdir(join(tasks, 'Hand made top'));
  const ignored = await files.state();
  assert.equal(ignored.tasks.length, 2);
  assert.equal(ignored.diagnostics.length, 0);
  await assert.rejects(lstat(join(tasks, 'Hand made top', TASK_META_FILE)), { code: 'ENOENT' });
});

test('a flat child from the older layout still moves into the trash on its own', async t => {
  const { files, home } = await fixture(t);
  const tasks = join(await realpath(home), 'tasks');
  const parent = await files.create({ title: 'Legacy parent' });
  const child = await files.create({ title: 'Legacy child', parent: parent.task.id });
  // Earlier versions kept every task folder directly under tasks/, whatever its parent.
  const flat = join(tasks, 'Legacy child');
  await rename(child.path, flat);
  assert.equal((await files.read(child.task.id)).path, flat);
  const deleted = await files.remove(parent.task.id, parent.version);
  assert.deepEqual(deleted.sort(), [parent.task.id, child.task.id].sort());
  const trash = join(tasks, 'deleted');
  assert.deepEqual((await readdir(trash)).sort(), ['Legacy child', 'Legacy parent']);
});

test('numeric order sorts with a stable title tie break and invalid changes are rejected', async t => {
  const { files } = await fixture(t);
  const a = await files.create({ title: 'A' }); const b = await files.create({ title: 'B' });
  assert.equal(b.task.order, a.task.order + 1);
  await files.update(a.task.id, { order: -2 }, a.version);
  await files.update(b.task.id, { order: -2 }, b.version);
  assert.deepEqual((await files.state()).tasks.map(item => item.task.title), ['A', 'B']);
  assert.deepEqual((await files.state()).tasks.map(item => item.task.id), [a.task.id, b.task.id]);
  const current = await files.read(a.task.id);
  for (const order of [NaN, Infinity, 0.5]) await assert.rejects(files.update(a.task.id, { order }, current.version), errorCode('invalid_document'));
  await assert.rejects(files.create({ title: '  ' }), errorCode('invalid_document'));
  await assert.rejects(files.update(a.task.id, { repo: 'old' } as never, current.version), errorCode('invalid_document'));
});

test('bindings persist locally, partition by canonical task directory, and delete cleans only its task', async t => {
  const { files, home, root, settings, localDirectory } = await fixture(t);
  const one = await files.create({ title: 'One' }); const two = await files.create({ title: 'Two' });
  await files.bind(one.task.id, 'session-1'); await files.bind(one.task.id, 'session-1');
  await files.bind(two.task.id, 'session-2');
  await files.bind(two.task.id, 'session-1');
  assert.equal((await files.bindings(one.task.id)).length, 0);
  assert.equal((await files.bindings(two.task.id)).length, 2);
  await files.bind(one.task.id, 'session-1');
  assert.equal((await files.bindings(one.task.id)).length, 1);
  assert.equal(await files.touch('missing'), false); assert.equal(await files.touch('session-1'), true);
  assert.equal(await files.taskForSession('session-1'), one.task.id);
  assert.equal(await files.taskForSession('missing'), undefined);
  assert.ok((await files.bindings(one.task.id))[0]?.lastOpenedAt);
  assert.equal((await files.read(one.task.id)).version, one.version);
  await files.configure({ ...settings, tasksDirectory: 'other' });
  assert.deepEqual(await files.bindings(), []);
  const other = await files.create({ title: 'Other' }); await files.bind(other.task.id, 'session-1');
  await files.configure(settings);
  assert.equal((await files.bindings()).length, 2);
  const alias = join(root, 'home-alias'); await symlink(home, alias);
  await files.configure({ ...settings, homeDirectory: alias });
  assert.equal((await files.bindings()).length, 2);
  await files.remove(one.task.id, one.version);
  assert.deepEqual((await files.bindings()).map(item => item.sessionId), ['session-2']);
  await files.unbind(two.task.id, 'session-2'); assert.deepEqual(await files.bindings(), []);
  assert.ok(JSON.parse(await readFile(join(localDirectory, 'bindings.json'), 'utf8')));
});

test('attachments resolve inside the task folder and reject traversal, symlink escapes, unsafe types, and size', async t => {
  const { files, home, root } = await fixture(t);
  const task = await files.create({ title: 'Attachments' });
  assert.equal(task.path, join(await realpath(home), 'tasks', 'Attachments'));
  await mkdir(join(home, 'assets'));
  await writeFile(join(home, 'assets', 'read me.md'), 'attachment body');
  await writeFile(join(task.path, 'notes.txt'), 'task-local note');
  assert.equal((await files.attachment(task.task.id, 'notes.txt')).content, 'task-local note');
  assert.equal((await files.attachment(task.task.id, '../../assets/read%20me.md#section')).content, 'attachment body');
  await writeFile(join(home, 'assets', 'image.png'), Buffer.from([137, 80, 78, 71]));
  assert.match((await files.attachment(task.task.id, '../../assets/image.png')).dataUrl!, /^data:image\/png;base64,/);
  await writeFile(join(root, 'private.txt'), 'outside');
  await symlink(join(root, 'private.txt'), join(home, 'assets', 'escape.txt'));
  for (const href of ['../../../private.txt', '../../assets/escape.txt', '%2e%2e/%2e%2e/%2e%2e/private.txt']) {
    await assert.rejects(files.attachment(task.task.id, href), errorCode('path_outside_home'));
  }
  for (const href of ['/etc/passwd', 'https://example.com/a.png', 'file:///x', '..\\private.txt', '%00']) {
    await assert.rejects(files.attachment(task.task.id, href), errorCode('invalid_attachment'));
  }
  await writeFile(join(home, 'assets', 'unsafe.svg'), '<svg/>');
  await assert.rejects(files.attachment(task.task.id, '../../assets/unsafe.svg'), errorCode('unsupported_attachment'));
  await writeFile(join(home, 'assets', 'large.txt'), Buffer.alloc(8 * 1024 * 1024 + 1));
  await assert.rejects(files.attachment(task.task.id, '../../assets/large.txt'), errorCode('file_too_large'));
});

test('tasks-directory symlink escape is rejected before writing and after external replacement', async t => {
  const { files, root, home, settings } = await fixture(t);
  const outside = join(root, 'outside'); await mkdir(outside);
  await symlink(outside, join(home, 'escaped'));
  await assert.rejects(files.configure({ ...settings, tasksDirectory: 'escaped/subdir' }), errorCode('path_outside_home'));
  await assert.rejects(readFile(join(outside, 'subdir')), { code: 'ENOENT' });
  await rename(join(home, 'tasks'), join(home, 'saved-tasks'));
  await symlink(outside, join(home, 'tasks'));
  await assert.rejects(files.state(), errorCode('path_outside_home'));
  await assert.rejects(files.create({ title: 'Escape' }), errorCode('path_outside_home'));
});

test('malformed managed children prevent unsafe leaf deletion and corrupt local JSON is preserved', async t => {
  const { files, localDirectory } = await fixture(t);
  const parent = await files.create({ title: 'Parent' });
  const child = await files.create({ title: 'Child', parent: parent.task.id });
  await writeMeta(child.path, { ...(await readMeta(child.path)), order: 'invalid' });
  await assert.rejects(files.remove(parent.task.id, parent.version), errorCode('invalid_structure'));
  assert.equal((await files.read(parent.task.id)).version, parent.version);
  await writeFile(join(localDirectory, 'bindings.json'), '{ invalid');
  await assert.rejects(files.bind(parent.task.id, 's'), errorCode('invalid_local_data'));
  assert.equal(await readFile(join(localDirectory, 'bindings.json'), 'utf8'), '{ invalid');
});

test('external atomic replacement notifies subscribers and close releases polling', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: 'Watch', body: 'before' });
  await files.init(); // Establish the created body as the baseline before the external edit.
  const notification = new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => { unsubscribe(); reject(new Error('No external-change notification')); }, 4000);
    const unsubscribe = files.subscribe(() => { clearTimeout(timeout); unsubscribe(); resolve(); });
  });
  const readme = join(record.path, TASK_README_FILE);
  const temporary = join(record.path, '.replacement');
  await writeFile(temporary, 'after!');
  assert.ok(resolve(temporary).startsWith(resolve(record.path)));
  await rename(temporary, readme);
  await notification;
  assert.equal((await files.read(record.task.id)).task.body, 'after!');
  files.close();
  let called = false; files.subscribe(() => { called = true; });
  await files.update(record.task.id, { title: 'Closed watcher' }, (await files.read(record.task.id)).version);
  assert.equal(called, false);
});


test('offline Home does not prevent explicit configuration recovery on startup', async t => {
  const { files, home, root, localDirectory } = await fixture(t);
  files.close();
  const moved = join(root, 'home-offline');
  assert.equal(home, join(root, 'home'));
  await rename(home, moved);
  const reopened = new TaskFiles({ localDirectory }); t.after(() => reopened.close());
  await reopened.init();
  await assert.rejects(reopened.state());
  const state = await reopened.configure({ homeDirectory: moved, homeWorkspaceId: 'other', tasksDirectory: 'tasks' });
  assert.equal(state.settings.homeDirectory, moved);
  assert.equal((await reopened.create({ title: 'Recovered' })).task.title, 'Recovered');
});

test('retrying deletion cleans stale bindings after the task folder has already gone', async t => {
  const { files, home } = await fixture(t);
  const record = await files.create({ title: 'Delete' });
  await files.bind(record.task.id, 'session');
  assert.equal(record.path, join(await realpath(home), 'tasks', 'Delete'));
  await rm(record.path, { recursive: true, force: true });
  assert.equal((await files.bindings()).length, 1);
  await files.remove(record.task.id, record.version);
  await files.remove(record.task.id, record.version);
  assert.deepEqual(await files.bindings(), []);
});

test('deletion moves the folder and its subtree into the tasks deleted directory', async t => {
  const { files, home } = await fixture(t);
  const parent = await files.create({ title: 'Doomed', body: 'body text' });
  const child = await files.create({ title: 'Doomed child', parent: parent.task.id });
  assert.equal(child.path, join(parent.path, 'Doomed child'));
  await writeFile(join(parent.path, 'notes.txt'), 'keep me');
  const deleted = await files.remove(parent.task.id, parent.version);
  assert.deepEqual(deleted.sort(), [parent.task.id, child.task.id].sort());
  await assert.rejects(lstat(parent.path), { code: 'ENOENT' });
  await assert.rejects(lstat(child.path), { code: 'ENOENT' });
  const trash = join(await realpath(home), 'tasks', 'deleted');
  // The child folder rides along inside its parent instead of being moved separately.
  assert.deepEqual((await readdir(trash)).sort(), ['Doomed']);
  // The trash directory itself is never listed as a task.
  assert.equal((await files.state()).tasks.length, 0);
  assert.equal((await files.state()).diagnostics.length, 0);
  assert.equal(await readFile(join(trash, 'Doomed', 'notes.txt'), 'utf8'), 'keep me');
  assert.equal(await readFile(join(trash, 'Doomed', TASK_README_FILE), 'utf8'), 'body text');
  assert.equal(await readFile(join(trash, 'Doomed', 'Doomed child', TASK_META_FILE), 'utf8').then(raw => JSON.parse(raw).id), child.task.id);
  // A previously deleted name is not overwritten: the new folder gets its short ID appended.
  const later = await files.create({ title: 'Doomed' });
  await files.remove(later.task.id, later.version);
  const entries = await readdir(trash);
  assert.equal(entries.length, 2);
  assert.ok(entries.includes(`Doomed--${later.task.id.slice(0, 8)}`));
});

test('folder names use the title and only fall back to a short ID on collision', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: '设计方案/第一版', body: 'body' });
  assert.equal(basename(record.path), '设计方案-第一版');
  assert.equal((await files.read(record.task.id)).task.id, record.task.id);
  assert.equal((await files.state()).tasks[0]!.path, record.path);
});

test('title changes rename the folder without changing task identity or bindings', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: 'Old title' });
  await files.bind(record.task.id, 'session-1');
  const updated = await files.update(record.task.id, { title: 'New title' }, record.version);
  assert.equal(basename(updated.path), 'New title');
  assert.notEqual(updated.path, record.path);
  await assert.rejects(lstat(record.path), { code: 'ENOENT' });
  assert.equal((await files.read(record.task.id)).task.title, 'New title');
  assert.equal((await files.bindings(record.task.id))[0]!.sessionId, 'session-1');
});

test('duplicate task IDs are diagnosed instead of listing the task twice', async t => {
  const { files, home } = await fixture(t);
  const record = await files.create({ title: 'Unique' });
  await mkdir(join(home, 'tasks', 'copy'));
  await writeFile(join(home, 'tasks', 'copy', TASK_META_FILE), await readFile(join(record.path, TASK_META_FILE)));
  const state = await files.state();
  assert.equal(state.tasks.length, 1);
  assert.ok(state.diagnostics.some(item => item.message.includes('duplicate_id') || item.message.includes('also used')));
});

test('duplicate titles remain distinct and identity survives a folder rename', async t => {
  const { files } = await fixture(t);
  const first = await files.create({ title: 'Same' });
  const second = await files.create({ title: 'Same' });
  assert.notEqual(first.path, second.path);
  assert.equal(basename(first.path), 'Same');
  assert.match(basename(second.path), /^Same--[0-9a-f]{8}$/);
  assert.equal(second.task.title, basename(second.path));
  const renamed = join(first.path, '..', 'Renamed');
  await rename(first.path, renamed);
  assert.equal((await files.read(first.task.id)).path, renamed);
  assert.equal((await files.state()).tasks.find(record => record.task.id === first.task.id)!.path, renamed);
  // Reserved names cannot become task folders.
  assert.equal(basename((await files.create({ title: 'deleted' })).path), '_deleted');
  assert.equal(basename((await files.create({ title: 'inbox' })).path), '_inbox');
});

test('session inbox scans JSON requests and diagnoses malformed files', async t => {
  const { files, home } = await fixture(t);
  const inbox = join(home, 'tasks', 'inbox');
  await writeFile(join(inbox, 'request.json'), JSON.stringify({ version: 1, workspaceId: 'home-ws', prompt: 'hi' }));
  await writeFile(join(inbox, 'bad.json'), '{ not json');
  await writeFile(join(inbox, 'ignored.md'), '# old task');
  const snapshot = await files.sessionInbox();
  assert.equal(snapshot.entries.length, 1);
  assert.equal(snapshot.entries[0]!.request.prompt, 'hi');
  assert.equal(snapshot.diagnostics.length, 1);
  assert.equal((await files.state()).inbox.pending, 1);
});

test('external session inbox additions notify subscribers', async t => {
  const { files, home } = await fixture(t);
  await files.init();
  const notification = new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => { unsubscribe(); reject(new Error('No session-inbox notification')); }, 4000);
    const unsubscribe = files.subscribe(() => { clearTimeout(timeout); unsubscribe(); resolve(); });
  });
  await writeFile(join(home, 'tasks', 'inbox', 'notify.json'), JSON.stringify({ version: 1, cwd: home }));
  await notification;
  assert.equal((await files.sessionInbox()).entries.length, 1);
});


test('new tasks start with an empty README unless a body is supplied', async t => {
  const { files } = await fixture(t);
  const generated = await files.create({ title: 'Blank task' });
  assert.equal(generated.task.body, '');
  await assert.rejects(lstat(join(generated.path, TASK_README_FILE)), { code: 'ENOENT' });
  const custom = await files.create({ title: 'Custom', body: 'Keep my own notes.' });
  assert.equal(custom.task.body, 'Keep my own notes.');
  assert.equal(await readFile(join(custom.path, TASK_README_FILE), 'utf8'), 'Keep my own notes.');
  const cleared = await files.update(custom.task.id, { body: '' }, custom.version);
  assert.equal(cleared.task.body, '');
  await assert.rejects(lstat(join(custom.path, TASK_README_FILE)), { code: 'ENOENT' });
});

test('cloud sync conflict copy is diagnosed when .task.json is missing and is never auto-initialized', async t => {
  const { files, home } = await fixture(t);
  const conflictDir = join(home, 'tasks', 'Cloud Conflict Task');
  await mkdir(conflictDir);
  await writeFile(
    join(conflictDir, '.task (1).json'),
    JSON.stringify({ taskmd: 1, id: randomUUID(), parent: null, order: 0, archived: false }, null, 2),
  );
  const state = await files.state();
  assert.equal(state.tasks.length, 0);
  assert.equal(state.diagnostics.length, 1);
  assert.match(state.diagnostics[0]!.message, /\.task \(1\)\.json/);
  // Must NOT auto-create `.task.json` while the conflict copy exists.
  await assert.rejects(lstat(join(conflictDir, TASK_META_FILE)), { code: 'ENOENT' });
});

test('cloud sync conflict copy is diagnosed even when .task.json exists', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: 'Real task', summary: 'real metadata', code: 'RE' });
  await writeFile(
    join(record.path, '.task (1).json'),
    JSON.stringify({ taskmd: 1, id: randomUUID(), parent: null, order: 0, archived: false }, null, 2),
  );
  const state = await files.state();
  assert.equal(state.tasks.length, 1);
  assert.equal(state.tasks[0]!.task.id, record.task.id);
  assert.equal(state.tasks[0]!.task.summary, 'real metadata');
  assert.ok(state.diagnostics.some(item => item.path === record.path && /\.task \(1\)\.json/.test(item.message)));
});

test('task short codes support manual override, hierarchical auto-allocation, uniqueness, and read-only legacy derivation', async t => {
  const { files, home } = await fixture(t);

  // Manual top-level code AM0 + auto-allocated children AM0.1, AM0.2, AM0.3
  const root = await files.create({ title: 'Agentic Observability', code: 'AM0' });
  assert.equal(root.task.code, 'AM0');
  assert.equal((await readMeta(root.path)).code, 'AM0');

  const c1 = await files.create({ title: 'Phase 1', parent: root.task.id });
  const c2 = await files.create({ title: 'Phase 2', parent: root.task.id });
  const c3 = await files.create({ title: 'Phase 3', parent: root.task.id });
  assert.equal(c1.task.code, 'AM0.1');
  assert.equal(c2.task.code, 'AM0.2');
  assert.equal(c3.task.code, 'AM0.3');

  // Child manual override + skipping already-used codes on next auto-allocation
  const cCustom = await files.create({ title: 'Phase 4', parent: root.task.id, code: 'AM0.5' });
  assert.equal(cCustom.task.code, 'AM0.5');
  const c4 = await files.create({ title: 'Phase 4b', parent: root.task.id });
  assert.equal(c4.task.code, 'AM0.4');

  // Top-level auto-allocation defaults to T1, T2, ...
  const t1 = await files.create({ title: 'Auto Top 1' });
  const t2 = await files.create({ title: 'Auto Top 2' });
  assert.equal(t1.task.code, 'T1');
  assert.equal(t2.task.code, 'T2');

  // Case-insensitive duplicate explicit code is rejected on create & update
  await assert.rejects(files.create({ title: 'Dup', code: 'am0' }), errorCode('duplicate_code'));
  await assert.rejects(files.update(t2.task.id, { code: 'am0.1' }, t2.version), errorCode('duplicate_code'));

  // Editing non-code fields preserves the persisted code unchanged.
  const renamedT2 = await files.update(t2.task.id, { title: 'Auto Top 2 Renamed', code: 'CUSTOM' }, t2.version);
  assert.equal(renamedT2.task.code, 'CUSTOM');
  assert.equal((await readMeta(renamedT2.path)).code, 'CUSTOM');
  const editedTitle = await files.update(t2.task.id, { title: 'Auto Top 2 Still Custom' }, renamedT2.version);
  assert.equal(editedTitle.task.code, 'CUSTOM');
  assert.equal((await readMeta(editedTitle.path)).code, 'CUSTOM');

  // Updating code to empty string re-allocates and persists a fresh unique code in .task.json
  const reallocated = await files.update(t2.task.id, { code: '' }, editedTitle.version);
  assert.equal(reallocated.task.code, 'T2');
  assert.equal((await readMeta(reallocated.path)).code, 'T2');

  // Reparenting + clearing code re-allocates under the new parent prefix and persists it
  const movedReallocated = await files.update(t2.task.id, { parent: root.task.id, code: '' }, reallocated.version);
  assert.equal(movedReallocated.task.code, 'AM0.6');
  assert.equal((await readMeta(movedReallocated.path)).code, 'AM0.6');

  // Legacy folder without `code` in `.task.json` is NOT rewritten on read-only scan,
  // while resolveTaskCodes deterministically derives unique display codes; explicit update persists a code.
  const legacyDir = join(home, 'tasks', 'Legacy Task');
  await mkdir(legacyDir);
  const legacyId = randomUUID();
  await writeMeta(legacyDir, { taskmd: 1, id: legacyId, parent: null, order: 99, archived: false });
  const scanned = await files.state();
  assert.equal((await readMeta(legacyDir)).code, undefined);
  const resolved = resolveTaskCodes(scanned.tasks.map(record => record.task));
  assert.equal(resolved.get(root.task.id), 'AM0');
  assert.equal(resolved.get(c1.task.id), 'AM0.1');
  assert.equal(resolved.get(t1.task.id), 'T1');
  assert.ok(resolved.get(legacyId));
  assert.equal(new Set(resolved.values()).size, resolved.size);

  const legacyRecord = scanned.tasks.find(record => record.task.id === legacyId)!;
  const legacyUpdated = await files.update(legacyId, { order: 100 }, legacyRecord.version);
  assert.equal(legacyUpdated.task.code, 'T2');
  assert.equal((await readMeta(legacyUpdated.path)).code, 'T2');
});

test('scan leaves top-level folders without metadata untouched and loads them once metadata arrives', async t => {
  const { files, home } = await fixture(t);
  const existing = await files.create({ title: 'ZZZ Existing', code: 'T1' });
  const manualA = join(home, 'tasks', 'AAA Manual');
  const manualB = join(home, 'tasks', 'BBB Manual');
  await mkdir(manualA);
  await mkdir(manualB);

  const state = await files.state();
  assert.equal(state.diagnostics.length, 0);
  assert.deepEqual(state.tasks.map(record => record.task.id), [existing.task.id]);
  await assert.rejects(lstat(join(manualA, TASK_META_FILE)), { code: 'ENOENT' });
  await assert.rejects(lstat(join(manualB, TASK_META_FILE)), { code: 'ENOENT' });

  // Once cloud sync delivers metadata, the folder becomes a normal task.
  const syncedId = randomUUID();
  await writeMeta(manualA, { taskmd: 1, id: syncedId, parent: null, order: 0, archived: false, code: 'T2' });
  const synced = await files.state();
  assert.equal(synced.diagnostics.length, 0);
  assert.deepEqual(synced.tasks.map(record => record.task.id).sort(), [existing.task.id, syncedId].sort());
  assert.equal(synced.tasks.find(record => record.task.id === syncedId)!.task.code, 'T2');
  await assert.rejects(lstat(join(manualB, TASK_META_FILE)), { code: 'ENOENT' });
});

test('resolveTaskCodes uses locale-independent ordering for mixed Latin and CJK titles', () => {
  const mk = (id: string, title: string, archived = false) => ({
    id,
    title,
    parent: null,
    order: 0,
    archived,
    body: '',
  });
  const tasks = [
    mk('00000000-0000-4000-8000-000000000001', '网关慢周期调权', true),
    mk('00000000-0000-4000-8000-000000000002', 'bj12 glb 升级'),
    mk('00000000-0000-4000-8000-000000000003', 'GLM Agentic'),
    mk('00000000-0000-4000-8000-000000000004', 'sgl-router'),
  ];
  const codes = resolveTaskCodes(tasks);
  // UTF-16 code point order: 'G'(71) < 'b'(98) < 's'(115) < '网'(32593)
  assert.equal(codes.get('00000000-0000-4000-8000-000000000003'), 'T1');
  assert.equal(codes.get('00000000-0000-4000-8000-000000000002'), 'T2');
  assert.equal(codes.get('00000000-0000-4000-8000-000000000004'), 'T3');
  assert.equal(codes.get('00000000-0000-4000-8000-000000000001'), 'T4');
});
