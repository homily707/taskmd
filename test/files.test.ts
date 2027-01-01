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
    tasks: [], diagnostics: [],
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
  assert.deepEqual(meta, { code: 'T1', order: generated.task.order, archived: false });
  assert.equal('id' in generated.task, false);
  assert.equal(generated.task.parent, null);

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
  assert.equal((await files.read(generated.task.code)).task.title, 'Renamed externally');
});

test('summary is managed metadata surfaced by create and update', async t => {
  const { files } = await fixture(t);
  const created = await files.create({ title: 'Summary task', summary: '一句话摘要', body: '# B\n' });
  assert.deepEqual(await readMeta(created.path), { code: created.task.code, order: created.task.order, archived: false, summary: '一句话摘要' });
  assert.equal((await files.read(created.task.code)).task.summary, '一句话摘要');
  const updated = await files.update(created.task.code, { summary: '更新后的摘要' }, created.version);
  assert.equal(updated.task.summary, '更新后的摘要');
  assert.equal((await readMeta(updated.path)).summary, '更新后的摘要');
  assert.equal(await readFile(join(updated.path, TASK_README_FILE), 'utf8'), '# B\n');
  await assert.rejects(files.update(updated.task.code, { summary: 'x'.repeat(501) }, updated.version), errorCode('invalid_document'));
  await assert.rejects(files.update(updated.task.code, { summary: 42 } as never, updated.version), errorCode('invalid_document'));
});

test('conditional update and deletion preserve external edits and report latest version', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: 'Draft', body: 'original' });
  const readme = join(record.path, TASK_README_FILE);
  await writeFile(readme, 'external');
  const current = await files.read(record.task.code);
  assert.equal(current.task.body, 'external');
  assert.notEqual(current.version, record.version);
  await assert.rejects(files.update(record.task.code, { body: 'my draft' }, record.version), error => {
    assert.ok(errorCode('version_conflict')(error));
    assert.deepEqual((error as TaskError).details, { latestVersion: current.version }); return true;
  });
  await assert.rejects(files.remove(record.task.code, record.version), errorCode('version_conflict'));
  assert.equal(await readFile(readme, 'utf8'), 'external');
  const updated = await files.update(record.task.code, { body: 'merged draft' }, current.version);
  assert.equal(updated.task.body, 'merged draft');
  assert.notEqual(updated.version, current.version);
  await files.remove(updated.task.code, updated.version);
  await assert.rejects(files.read(updated.task.code), errorCode('not_found'));
  await assert.rejects(lstat(updated.path), { code: 'ENOENT' });
});

test('external metadata damage is diagnosed and never overwritten by a stale save', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: 'External damage', body: 'keep' });
  await writeFile(join(record.path, TASK_META_FILE), '{ broken');
  const state = await files.state();
  assert.equal(state.diagnostics.length, 1);
  await assert.rejects(files.update(record.task.code, { body: 'draft' }, record.version), errorCode('not_found'));
  assert.equal(await readFile(join(record.path, TASK_META_FILE), 'utf8'), '{ broken');
  assert.equal(await readFile(join(record.path, TASK_README_FILE), 'utf8'), 'keep');
});

test('two instances serialize updates and JSON bindings without losing writes', async t => {
  const { files, localDirectory } = await fixture(t);
  const other = new TaskFiles({ localDirectory }); t.after(() => other.close()); await other.init();
  const record = await files.create({ title: 'Concurrent' });
  const results = await Promise.allSettled([
    files.update(record.task.code, { title: 'One' }, record.version),
    other.update(record.task.code, { title: 'Two' }, record.version),
  ]);
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  const failure = results.find(result => result.status === 'rejected') as PromiseRejectedResult;
  assert.ok(errorCode('version_conflict')(failure.reason));
  await Promise.all([files.bind(record.task.code, 'session-a'), other.bind(record.task.code, 'session-b')]);
  assert.equal((await files.bindings()).length, 2);
});

test('parent structure is enforced and deletion cascades', async t => {
  const { files } = await fixture(t);
  const parent = await files.create({ title: 'Parent' });
  const child = await files.create({ title: 'Child', parent: parent.task.code });
  const grandchild = await files.create({ title: 'Grandchild', parent: child.task.code });
  await assert.rejects(files.create({ title: 'Orphan', parent: 'Missing' }), errorCode('invalid_parent'));
  await assert.rejects(files.update(parent.task.code, { parent: grandchild.task.code }, parent.version), errorCode('invalid_parent'));
  await assert.rejects(files.update(child.task.code, { parent: child.task.code }, child.version), errorCode('invalid_parent'));
  await files.bind(child.task.code, 'session-child'); await files.bind(grandchild.task.code, 'session-grandchild');
  const deleted = await files.remove(parent.task.code, parent.version);
  assert.equal(deleted.length, 3);
  assert.ok(deleted.includes(parent.task.code) && deleted.includes(child.task.code) && deleted.includes(grandchild.task.code));
  await assert.rejects(files.read(parent.task.code), errorCode('not_found'));
  await assert.rejects(files.read(child.task.code), errorCode('not_found'));
  assert.deepEqual(await files.bindings(), []);
});

test('archive moves a complete subtree, frees codes and removes only its local bindings', async t => {
  const { files, home, settings } = await fixture(t);
  await files.configure({ ...settings, tasksDirectory: 'notes/work' });
  await files.create({ title: 'Keep', code: 'K' });
  const root = await files.create({ title: 'Project', code: 'P', parent: 'K' });
  await files.create({ title: 'Child', code: 'C', parent: 'P' });
  const leaf = await files.create({ title: 'Leaf', code: 'L', parent: 'C', body: 'notes' });
  await writeFile(join(leaf.path, 'asset'), 'material');
  for (const code of ['K', 'P', 'C', 'L']) await files.bind(code, `session-${code}`);
  await files.bind('c', 'second');
  const archived = await files.update('p', { archived: true }, root.version);
  assert.equal(archived.path, join(await realpath(home), 'notes/work/archived/Project'));
  assert.equal(archived.task.parent, null);
  assert.equal((await readMeta(archived.path)).archived, true);
  assert.equal((await readMeta(join(archived.path, 'Child'))).archived, false);
  assert.equal(await readFile(join(archived.path, 'Child/Leaf/asset'), 'utf8'), 'material');
  await assert.rejects(lstat(root.path), { code: 'ENOENT' });
  assert.deepEqual((await files.bindings()).map(b => b.taskId), ['K']);
  assert.deepEqual((await files.state()).tasks.map(r => r.task.code), ['K']);
  await assert.rejects(files.create({ title: 'Orphan', parent: 'P' }), errorCode('invalid_parent'));
  for (const code of ['P', 'C', 'L']) await files.create({ title: code, code });
  assert.deepEqual((await files.state()).diagnostics, []);
});

test('archive never overwrites names and skips even metadata on archived/ itself', async t => {
  const { files, home } = await fixture(t);
  const archive = join(home, 'tasks/archived');
  await mkdir(archive);
  await writeMeta(archive, { code: 'X' });
  for (const [i, pattern] of [/^Same$/, /^Same--X$/, /^Same--X-[a-f0-9]{4}$/].entries()) {
    const task = await files.create({ title: 'Same', code: 'X', body: String(i) });
    const moved = await files.update('X', { archived: true }, task.version);
    assert.match(basename(moved.path), pattern);
    assert.equal(await readFile(join(moved.path, TASK_README_FILE), 'utf8'), String(i));
  }
  assert.equal(await readFile(join(archive, 'Same', TASK_README_FILE), 'utf8'), '0');
  assert.deepEqual((await files.state()).tasks, []);
});

test('reserved archive names are escaped on create, parent rename and child move', async t => {
  const { files } = await fixture(t);
  const root = await files.create({ title: 'Root', code: 'R' });
  await files.create({ title: 'Child', parent: 'R', code: 'C' });
  const renamed = await files.update('R', { title: 'archived' }, root.version);
  assert.equal(basename(renamed.path), '_archived');
  const child = await files.read('C');
  const moved = await files.update('C', { parent: null, title: 'archived' }, child.version);
  assert.equal(basename(moved.path), '_archived--C');
  assert.equal((await files.create({ title: 'Archived', parent: 'C' })).task.title, '_Archived');
  assert.equal((await files.state()).tasks.length, 3);
});

test('legacy archives remain restorable in place and explicit archive moves them', async t => {
  const { files } = await fixture(t);
  const old = await files.create({ title: 'Old', code: 'OLD' });
  await writeMeta(old.path, { code: 'OLD', archived: true });
  const edited = await files.update('OLD', { summary: 'legacy' }, (await files.read('OLD')).version);
  assert.equal(edited.path, old.path);
  assert.equal(edited.task.archived, true);
  const restored = await files.update('OLD', { archived: false }, edited.version);
  assert.equal((await readMeta(old.path)).archived, false);
  await assert.rejects(files.update('OLD', { archived: true }, edited.version), errorCode('version_conflict'));
  await files.update('OLD', { archived: true }, restored.version);
  assert.equal(await files.hasTask('OLD'), false);
});

test('archive rejects a symlink destination before changing metadata or bindings', async t => {
  const { files, home, root } = await fixture(t);
  const task = await files.create({ title: 'Keep', code: 'K' });
  await files.bind('K', 'session');
  await symlink(root, join(home, 'tasks/archived'), 'junction');
  await assert.rejects(files.update('K', { archived: true }, task.version), errorCode('invalid_structure'));
  assert.equal((await files.read('K')).version, task.version);
  assert.equal(await files.taskForSession('session'), 'K');
});

test('code alone defines a task, and versions cannot be reused across Homes', async t => {
  const { files, root, home, settings } = await fixture(t);
  const other = join(root, 'other');
  for (const directory of [home, other]) {
    const path = join(directory, 'tasks', 'Manual');
    await mkdir(path, { recursive: true });
    await writeMeta(path, { code: 'Work' });
  }
  const first = await files.read('work');
  assert.deepEqual(first.task, { code: 'Work', parent: null, title: 'Manual', order: 0, archived: false, body: '' });
  await files.configure({ ...settings, homeDirectory: other });
  await assert.rejects(files.update('work', { body: 'old draft' }, first.version), errorCode('version_conflict'));
  await assert.rejects(files.remove('Work', first.version), errorCode('version_conflict'));
  const second = await files.read('Work');
  assert.deepEqual(second.task, first.task);
  assert.deepEqual(await readMeta(second.path), { code: 'Work' });
});

test('legacy ids and parents are ignored, reads are inert and edits write only compact metadata', async t => {
  const { files } = await fixture(t);
  const root = await files.create({ title: 'Root', code: 'Root' });
  const nested = join(root.path, 'Nested');
  await mkdir(nested);
  const id = randomUUID();
  const legacy = { taskmd: 1, id, parent: randomUUID(), code: 'Other', order: 2, archived: false, summary: 'keep' };
  await writeMeta(root.path, { ...await readMeta(root.path), taskmd: 1, id, parent: id });
  await writeMeta(nested, legacy);
  const state = await files.state();
  assert.deepEqual(state.diagnostics, []);
  assert.equal((await files.read('ROOT')).task.parent, null);
  const child = await files.read('other');
  assert.equal(child.task.parent, 'Root');
  assert.equal('id' in child.task, false);
  assert.deepEqual(await readMeta(nested), legacy);
  const saved = await files.update('OTHER', { order: 3 }, child.version);
  assert.equal(saved.task.parent, 'Root');
  assert.deepEqual(await readMeta(nested), { code: 'Other', order: 3, archived: false, summary: 'keep' });
});

test('moving a folder externally changes its parent and invalidates descendant versions without renumbering', async t => {
  const { files } = await fixture(t);
  const a = await files.create({ title: 'A', code: 'Alpha' });
  const b = await files.create({ title: 'B', code: 'Beta' });
  const child = await files.create({ title: 'Child', parent: 'alpha' });
  const nested = await files.create({ title: 'Nested', parent: 'ALPHA.1' });
  const childMeta = await readMeta(child.path);
  assert.deepEqual(childMeta, { code: 'Alpha.1', order: child.task.order, archived: false });
  assert.equal(child.path, join(a.path, 'Child'));
  await rename(child.path, join(b.path, 'Child'));
  const moved = await files.read('ALPHA.1');
  assert.equal(moved.path, join(b.path, 'Child'));
  assert.equal(moved.task.parent, 'Beta');
  assert.deepEqual(await readMeta(moved.path), childMeta);
  assert.notEqual(moved.version, child.version);
  const carried = await files.read(nested.task.code);
  assert.deepEqual(carried.task, nested.task);
  assert.notEqual(carried.version, nested.version);
  await assert.rejects(files.update(nested.task.code, { body: 'stale' }, nested.version), errorCode('version_conflict'));
  await assert.rejects(files.remove(child.task.code, child.version), errorCode('version_conflict'));
  assert.deepEqual(await files.remove('alpha', a.version), ['Alpha']);
  assert.equal((await files.read('alpha.1')).task.parent, 'Beta');
});

test('child task folders live inside their parent folder and travel with the hierarchy', async t => {
  const { files, home } = await fixture(t);
  const tasks = join(await realpath(home), 'tasks');
  const parent = await files.create({ title: 'Parent', body: 'parent body' });
  const child = await files.create({ title: 'Child', parent: parent.task.code });
  const grandchild = await files.create({ title: 'Grandchild', parent: child.task.code });
  assert.equal(parent.path, join(tasks, 'Parent'));
  assert.equal(child.path, join(tasks, 'Parent', 'Child'));
  assert.equal(grandchild.path, join(tasks, 'Parent', 'Child', 'Grandchild'));
  assert.equal((await files.read(grandchild.task.code)).task.body, '');

  // Ordinary material directories inside a task folder stay material.
  await mkdir(join(parent.path, 'data'));
  await writeFile(join(parent.path, 'data', 'numbers.csv'), '1,2');
  await mkdir(join(parent.path, 'scripts'));
  const state = await files.state();
  assert.deepEqual(state.tasks.map(record => record.task.title).sort(), ['Child', 'Grandchild', 'Parent']);
  assert.equal(state.diagnostics.length, 0);

  // Renaming a nested task keeps it inside its parent and carries its own children.
  const renamed = await files.update(child.task.code, { title: 'Renamed child' }, (await files.read(child.task.code)).version);
  assert.equal(renamed.path, join(tasks, 'Parent', 'Renamed child'));
  assert.equal((await files.read(grandchild.task.code)).path, join(tasks, 'Parent', 'Renamed child', 'Grandchild'));

  // Reparenting moves the folder itself; a top-level task lands in the tasks directory.
  const promoted = await files.update(renamed.task.code, { parent: null }, (await files.read(renamed.task.code)).version);
  assert.equal(promoted.path, join(tasks, 'Renamed child'));
  assert.equal((await files.read(grandchild.task.code)).path, join(tasks, 'Renamed child', 'Grandchild'));
  const demoted = await files.update(promoted.task.code, { parent: parent.task.code }, (await files.read(promoted.task.code)).version);
  assert.equal(demoted.path, join(tasks, 'Parent', 'Renamed child'));
  assert.equal((await files.state()).diagnostics.length, 0);

  // Renaming the top-level parent moves the whole subtree with it.
  const parentNow = await files.read(parent.task.code);
  const renamedParent = await files.update(parent.task.code, { title: 'Parent renamed' }, parentNow.version);
  assert.equal(renamedParent.path, join(tasks, 'Parent renamed'));
  assert.equal((await files.read(grandchild.task.code)).path, join(tasks, 'Parent renamed', 'Renamed child', 'Grandchild'));

  // A task can never be moved into its own subtree.
  const current = await files.read(renamedParent.task.code);
  await assert.rejects(files.update(renamedParent.task.code, { parent: grandchild.task.code }, current.version), errorCode('invalid_parent'));
  assert.equal((await files.read(renamedParent.task.code)).path, renamedParent.path);
});

test('nested folders become tasks only when they carry metadata', async t => {
  const { files, home } = await fixture(t);
  const tasks = join(await realpath(home), 'tasks');
  const parent = await files.create({ title: 'Host' });
  const manual = join(parent.path, 'Manual child');
  await mkdir(manual);
  assert.equal((await files.state()).tasks.length, 1);
  assert.equal((await files.state()).diagnostics.length, 0);

  await writeMeta(manual, { code: 'Manual', order: 0, archived: false });
  const adopted = await files.state();
  assert.deepEqual(adopted.tasks.map(record => record.task.title).sort(), ['Host', 'Manual child']);
  assert.equal((await files.read('manual')).path, manual);
  assert.equal((await files.read('manual')).task.parent, parent.task.code);
  assert.equal(adopted.diagnostics.length, 0);

  // Top-level folders without metadata are ignored without writing anything.
  await mkdir(join(tasks, 'Hand made top'));
  const ignored = await files.state();
  assert.equal(ignored.tasks.length, 2);
  assert.equal(ignored.diagnostics.length, 0);
  await assert.rejects(lstat(join(tasks, 'Hand made top', TASK_META_FILE)), { code: 'ENOENT' });
});

test('a flat legacy child survives deletion of its former parent', async t => {
  const { files, home } = await fixture(t);
  const tasks = join(await realpath(home), 'tasks');
  const parent = await files.create({ title: 'Legacy parent' });
  const child = await files.create({ title: 'Legacy child', parent: parent.task.code });
  // Earlier versions kept every task folder directly under tasks/, whatever its parent.
  const flat = join(tasks, 'Legacy child');
  await rename(child.path, flat);
  const legacyId = randomUUID();
  await writeMeta(parent.path, { ...await readMeta(parent.path), taskmd: 1, id: legacyId, parent: null });
  await writeMeta(flat, { ...await readMeta(flat), taskmd: 1, id: randomUUID(), parent: legacyId });
  assert.equal((await files.read(child.task.code)).task.parent, null);
  await files.bind(child.task.code, 'independent');
  const deleted = await files.remove(parent.task.code, (await files.read(parent.task.code)).version);
  assert.deepEqual(deleted, [parent.task.code]);
  assert.equal((await files.read(child.task.code)).path, flat);
  assert.equal(await files.taskForSession('independent'), child.task.code);
  const trash = join(tasks, 'deleted');
  assert.deepEqual(await readdir(trash), ['Legacy parent']);
});

test('numeric order sorts with a stable title tie break and invalid changes are rejected', async t => {
  const { files } = await fixture(t);
  const a = await files.create({ title: 'A' }); const b = await files.create({ title: 'B' });
  assert.equal(b.task.order, a.task.order + 1);
  await files.update(a.task.code, { order: -2 }, a.version);
  await files.update(b.task.code, { order: -2 }, b.version);
  assert.deepEqual((await files.state()).tasks.map(item => item.task.title), ['A', 'B']);
  assert.deepEqual((await files.state()).tasks.map(item => item.task.code), [a.task.code, b.task.code]);
  const current = await files.read(a.task.code);
  for (const order of [NaN, Infinity, 0.5]) await assert.rejects(files.update(a.task.code, { order }, current.version), errorCode('invalid_document'));
  await assert.rejects(files.create({ title: '  ' }), errorCode('invalid_document'));
  await assert.rejects(files.update(a.task.code, { repo: 'old' } as never, current.version), errorCode('invalid_document'));
});

test('bindings persist locally, partition by canonical task directory, and delete cleans only its task', async t => {
  const { files, home, root, settings, localDirectory } = await fixture(t);
  const one = await files.create({ title: 'One' }); const two = await files.create({ title: 'Two' });
  await files.bind(one.task.code, 'session-1'); await files.bind(one.task.code, 'session-1');
  await files.bind(two.task.code, 'session-2');
  await files.bind(two.task.code, 'session-1');
  assert.equal((await files.bindings(one.task.code)).length, 0);
  assert.equal((await files.bindings(two.task.code)).length, 2);
  await files.bind(one.task.code, 'session-1');
  assert.equal((await files.bindings(one.task.code)).length, 1);
  assert.equal((await files.bindings(one.task.code))[0]!.taskId, one.task.code);
  assert.equal(await files.touch('missing'), false); assert.equal(await files.touch('session-1'), true);
  assert.equal(await files.taskForSession('session-1'), one.task.code);
  assert.equal(await files.taskForSession('missing'), undefined);
  assert.ok((await files.bindings(one.task.code))[0]?.lastOpenedAt);
  assert.equal((await files.read(one.task.code)).version, one.version);
  await files.configure({ ...settings, tasksDirectory: 'other' });
  assert.deepEqual(await files.bindings(), []);
  const other = await files.create({ title: 'Other' }); await files.bind(other.task.code, 'session-1');
  await files.configure(settings);
  assert.equal((await files.bindings()).length, 2);
  const alias = join(root, 'home-alias'); await symlink(home, alias);
  await files.configure({ ...settings, homeDirectory: alias });
  assert.equal((await files.bindings()).length, 2);
  await files.remove(one.task.code, one.version);
  assert.deepEqual((await files.bindings()).map(item => item.sessionId), ['session-2']);
  await files.unbind(two.task.code, 'session-2'); assert.deepEqual(await files.bindings(), []);
  assert.ok(JSON.parse(await readFile(join(localDirectory, 'bindings.json'), 'utf8')));
});

test('attachments resolve inside the task folder and reject traversal, symlink escapes, unsafe types, and size', async t => {
  const { files, home, root } = await fixture(t);
  const task = await files.create({ title: 'Attachments' });
  assert.equal(task.path, join(await realpath(home), 'tasks', 'Attachments'));
  await mkdir(join(home, 'assets'));
  await writeFile(join(home, 'assets', 'read me.md'), 'attachment body');
  await writeFile(join(task.path, 'notes.txt'), 'task-local note');
  assert.equal((await files.attachment(task.task.code, 'notes.txt')).content, 'task-local note');
  assert.equal((await files.attachment(task.task.code, '../../assets/read%20me.md#section')).content, 'attachment body');
  await writeFile(join(home, 'assets', 'image.png'), Buffer.from([137, 80, 78, 71]));
  assert.match((await files.attachment(task.task.code, '../../assets/image.png')).dataUrl!, /^data:image\/png;base64,/);
  await writeFile(join(root, 'private.txt'), 'outside');
  await symlink(join(root, 'private.txt'), join(home, 'assets', 'escape.txt'));
  for (const href of ['../../../private.txt', '../../assets/escape.txt', '%2e%2e/%2e%2e/%2e%2e/private.txt']) {
    await assert.rejects(files.attachment(task.task.code, href), errorCode('path_outside_home'));
  }
  for (const href of ['/etc/passwd', 'https://example.com/a.png', 'file:///x', '..\\private.txt', '%00']) {
    await assert.rejects(files.attachment(task.task.code, href), errorCode('invalid_attachment'));
  }
  await writeFile(join(home, 'assets', 'unsafe.svg'), '<svg/>');
  await assert.rejects(files.attachment(task.task.code, '../../assets/unsafe.svg'), errorCode('unsupported_attachment'));
  await writeFile(join(home, 'assets', 'large.txt'), Buffer.alloc(8 * 1024 * 1024 + 1));
  await assert.rejects(files.attachment(task.task.code, '../../assets/large.txt'), errorCode('file_too_large'));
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
  const child = await files.create({ title: 'Child', parent: parent.task.code });
  await writeMeta(child.path, { ...(await readMeta(child.path)), order: 'invalid' });
  await assert.rejects(files.remove(parent.task.code, parent.version), errorCode('invalid_structure'));
  assert.equal((await files.read(parent.task.code)).version, parent.version);
  await writeFile(join(localDirectory, 'bindings.json'), '{ invalid');
  await assert.rejects(files.bind(parent.task.code, 's'), errorCode('invalid_local_data'));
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
  assert.equal((await files.read(record.task.code)).task.body, 'after!');
  files.close();
  let called = false; files.subscribe(() => { called = true; });
  await files.update(record.task.code, { title: 'Closed watcher' }, (await files.read(record.task.code)).version);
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
  await files.bind(record.task.code, 'session');
  assert.equal(record.path, join(await realpath(home), 'tasks', 'Delete'));
  await rm(record.path, { recursive: true, force: true });
  assert.equal((await files.bindings()).length, 1);
  await files.remove(record.task.code, record.version);
  await files.remove(record.task.code, record.version);
  assert.deepEqual(await files.bindings(), []);
});

test('deletion moves the folder and its subtree into the tasks deleted directory', async t => {
  const { files, home } = await fixture(t);
  const parent = await files.create({ title: 'Doomed', body: 'body text' });
  const child = await files.create({ title: 'Doomed child', parent: parent.task.code });
  assert.equal(child.path, join(parent.path, 'Doomed child'));
  await writeFile(join(parent.path, 'notes.txt'), 'keep me');
  const deleted = await files.remove(parent.task.code, parent.version);
  assert.deepEqual(deleted.sort(), [parent.task.code, child.task.code].sort());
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
  assert.equal((await readMeta(join(trash, 'Doomed', 'Doomed child'))).code, child.task.code);
  // A previously deleted name is not overwritten: use the task code as a suffix.
  const later = await files.create({ title: 'Doomed' });
  await files.remove(later.task.code, later.version);
  const entries = await readdir(trash);
  assert.equal(entries.length, 2);
  assert.ok(entries.includes(`Doomed--${later.task.code}`));
});

test('folder names use a sanitized title', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: '设计方案/第一版', body: 'body' });
  assert.equal(basename(record.path), '设计方案-第一版');
  assert.equal((await files.read(record.task.code)).task.code, record.task.code);
  assert.equal((await files.state()).tasks[0]!.path, record.path);
});

test('title changes rename the folder without changing task identity or bindings', async t => {
  const { files } = await fixture(t);
  const record = await files.create({ title: 'Old title' });
  await files.bind(record.task.code, 'session-1');
  const updated = await files.update(record.task.code, { title: 'New title' }, record.version);
  assert.equal(basename(updated.path), 'New title');
  assert.notEqual(updated.path, record.path);
  await assert.rejects(lstat(record.path), { code: 'ENOENT' });
  assert.equal((await files.read(record.task.code)).task.title, 'New title');
  assert.equal((await files.bindings(record.task.code))[0]!.sessionId, 'session-1');
});

test('duplicate codes differing only in case are diagnosed and cannot identify a task for reads or writes', async t => {
  const { files, home } = await fixture(t);
  const record = await files.create({ title: 'Unique', code: 'Alpha', body: 'keep' });
  const unaffected = await files.create({ title: 'Unaffected', code: 'Beta' });
  const copy = join(home, 'tasks', 'copy');
  await mkdir(copy);
  await writeMeta(copy, { ...await readMeta(record.path), code: 'ALPHA' });
  const state = await files.state();
  assert.ok(state.diagnostics.length > 0);
  assert.deepEqual(state.tasks, [unaffected]);
  await assert.rejects(files.read('alpha'), errorCode('duplicate_code'));
  await assert.rejects(files.create({ title: 'Fail', code: 'Alpha' }), errorCode('duplicate_code'));
  await assert.rejects(files.update('BETA', { code: 'alpha' }, unaffected.version), errorCode('duplicate_code'));
  await assert.rejects(files.update('Alpha', { body: 'lost' }, record.version), errorCode('duplicate_code'));
  await assert.rejects(files.remove('ALPHA', record.version), errorCode('duplicate_code'));
  await assert.rejects(files.bind('alpha', 's'), errorCode('duplicate_code'));
  assert.deepEqual(await files.read('bEtA'), unaffected);
  assert.equal(await readFile(join(record.path, TASK_README_FILE), 'utf8'), 'keep');
  assert.equal((await readMeta(copy)).code, 'ALPHA');
});

test('duplicate titles remain distinct and identity survives a folder rename', async t => {
  const { files } = await fixture(t);
  const first = await files.create({ title: 'Same' });
  const second = await files.create({ title: 'Same', code: 'Long.Code-123' });
  assert.notEqual(first.path, second.path);
  assert.equal(basename(first.path), 'Same');
  assert.equal(basename(second.path), 'Same--Long.Code-123');
  assert.equal(second.task.title, basename(second.path));
  const renamed = join(first.path, '..', 'Renamed');
  await rename(first.path, renamed);
  assert.equal((await files.read(first.task.code)).path, renamed);
  assert.equal((await files.state()).tasks.find(record => record.task.code === first.task.code)!.path, renamed);
  // Reserved names cannot become task folders.
  assert.equal(basename((await files.create({ title: 'deleted' })).path), '_deleted');
  assert.equal(basename((await files.create({ title: 'inbox' })).path), '_inbox');
});

test('the retired inbox is never created, scanned or modified', async t => {
  const { files, home } = await fixture(t);
  const inbox = join(home, 'tasks', 'inbox');
  await assert.rejects(lstat(inbox), { code: 'ENOENT' });
  await mkdir(inbox);
  await writeFile(join(inbox, 'bad.json'), '{ not json');
  await writeMeta(inbox, { code: 'IN', order: 0, archived: false });
  const state = await files.state();
  assert.deepEqual(state.tasks, []);
  assert.deepEqual(state.diagnostics, []);
  assert.equal(await readFile(join(inbox, 'bad.json'), 'utf8'), '{ not json');
});


test('new tasks start with an empty README unless a body is supplied', async t => {
  const { files } = await fixture(t);
  const generated = await files.create({ title: 'Blank task' });
  assert.equal(generated.task.body, '');
  await assert.rejects(lstat(join(generated.path, TASK_README_FILE)), { code: 'ENOENT' });
  const custom = await files.create({ title: 'Custom', body: 'Keep my own notes.' });
  assert.equal(custom.task.body, 'Keep my own notes.');
  assert.equal(await readFile(join(custom.path, TASK_README_FILE), 'utf8'), 'Keep my own notes.');
  const cleared = await files.update(custom.task.code, { body: '' }, custom.version);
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
  assert.equal(state.tasks[0]!.task.code, record.task.code);
  assert.equal(state.tasks[0]!.task.summary, 'real metadata');
  assert.ok(state.diagnostics.some(item => item.path === record.path && /\.task \(1\)\.json/.test(item.message)));
});

test('task codes support manual override, hierarchical auto-allocation and case-insensitive uniqueness', async t => {
  const { files } = await fixture(t);

  // Manual top-level code AM0 + auto-allocated children AM0.1, AM0.2, AM0.3
  const root = await files.create({ title: 'Agentic Observability', code: 'AM0' });
  assert.equal(root.task.code, 'AM0');
  assert.equal((await readMeta(root.path)).code, 'AM0');

  const c1 = await files.create({ title: 'Phase 1', parent: root.task.code });
  const c2 = await files.create({ title: 'Phase 2', parent: root.task.code });
  const c3 = await files.create({ title: 'Phase 3', parent: root.task.code });
  assert.equal(c1.task.code, 'AM0.1');
  assert.equal(c2.task.code, 'AM0.2');
  assert.equal(c3.task.code, 'AM0.3');

  // Child manual override + skipping already-used codes on next auto-allocation
  const cCustom = await files.create({ title: 'Phase 4', parent: root.task.code, code: 'AM0.5' });
  assert.equal(cCustom.task.code, 'AM0.5');
  const c4 = await files.create({ title: 'Phase 4b', parent: root.task.code });
  assert.equal(c4.task.code, 'AM0.4');

  // Top-level auto-allocation defaults to T1, T2, ...
  const t1 = await files.create({ title: 'Auto Top 1' });
  const t2 = await files.create({ title: 'Auto Top 2' });
  assert.equal(t1.task.code, 'T1');
  assert.equal(t2.task.code, 'T2');

  // Case-insensitive duplicate explicit code is rejected on create & update
  await assert.rejects(files.create({ title: 'Dup', code: 'am0' }), errorCode('duplicate_code'));
  await assert.rejects(files.update(t2.task.code, { code: 'am0.1' }, t2.version), errorCode('duplicate_code'));

  // Editing non-code fields preserves the persisted code unchanged.
  const renamedT2 = await files.update(t2.task.code, { title: 'Auto Top 2 Renamed', code: 'CUSTOM' }, t2.version);
  assert.equal(renamedT2.task.code, 'CUSTOM');
  assert.equal((await readMeta(renamedT2.path)).code, 'CUSTOM');
  await assert.rejects(files.read('T2'), errorCode('not_found'));
  const editedTitle = await files.update('custom', { title: 'Auto Top 2 Still Custom' }, renamedT2.version);
  assert.equal(editedTitle.task.code, 'CUSTOM');
  assert.equal((await readMeta(editedTitle.path)).code, 'CUSTOM');

  for (const code of ['', '   ']) {
    await assert.rejects(files.update('CUSTOM', { code }, editedTitle.version), errorCode('invalid_document'));
    await assert.rejects(files.update('CUSTOM', { code, parent: 'am0' }, editedTitle.version), errorCode('invalid_document'));
  }
  const moved = await files.update('custom', { parent: 'am0' }, editedTitle.version);
  assert.equal(moved.task.code, 'CUSTOM');
  assert.equal(moved.task.parent, 'AM0');
  assert.deepEqual(await readMeta(moved.path), { code: 'CUSTOM', order: moved.task.order, archived: false });
});

test('missing codes are diagnosed without deriving display codes or rewriting metadata', async t => {
  const { files, home } = await fixture(t);
  const legacyDir = join(home, 'tasks', 'Legacy Task');
  await mkdir(legacyDir);
  const legacy = { taskmd: 1, id: randomUUID(), parent: null, order: 99, archived: false };
  await writeMeta(legacyDir, legacy);
  const scanned = await files.state();
  assert.deepEqual(scanned.tasks, []);
  assert.equal(scanned.diagnostics.length, 1);
  assert.match(scanned.diagnostics[0]!.message, /code|代号/i);
  await assert.rejects(files.read('T1'), errorCode('not_found'));
  assert.equal((await files.create({ title: 'New' })).task.code, 'T1');
  assert.deepEqual(await readMeta(legacyDir), legacy);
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
  assert.deepEqual(state.tasks.map(record => record.task.code), [existing.task.code]);
  await assert.rejects(lstat(join(manualA, TASK_META_FILE)), { code: 'ENOENT' });
  await assert.rejects(lstat(join(manualB, TASK_META_FILE)), { code: 'ENOENT' });

  // Once cloud sync delivers metadata, the folder becomes a normal task.
  await writeMeta(manualA, { order: 0, archived: false, code: 'T2' });
  const synced = await files.state();
  assert.equal(synced.diagnostics.length, 0);
  assert.deepEqual(synced.tasks.map(record => record.task.code).sort(), [existing.task.code, 'T2'].sort());
  assert.equal((await files.read('t2')).path, await realpath(manualA));
  await assert.rejects(lstat(join(manualB, TASK_META_FILE)), { code: 'ENOENT' });
});

test('resolveTaskCodes maps stored codes to themselves regardless of title or archive state', () => {
  const mk = (code: string, title: string, archived = false) => ({
    code,
    title,
    parent: null,
    order: 0,
    archived,
    body: '',
  });
  const tasks = [
    mk('RE', '网关慢周期调权', true),
    mk('Bj12', 'bj12 glb 升级'),
    mk('AM0', 'GLM Agentic'),
    mk('SC.1', 'sgl-router'),
  ];
  assert.deepEqual(resolveTaskCodes(tasks), new Map(tasks.map(({ code }) => [code, code])));
});
