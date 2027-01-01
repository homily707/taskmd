import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { promisify } from 'node:util';
import { TaskFiles } from '../src/core/files.js';

async function fixture(t: TestContext) {
  const root = await mkdtemp(join(tmpdir(), 'taskmd-bindings-'));
  const home = join(root, 'home');
  const bindingsDirectory = join(root, 'machine');
  const store = join(bindingsDirectory, 'main-sessions.json');
  const settings = { homeDirectory: home, homeWorkspaceId: null, tasksDirectory: 'tasks' };
  const hosts: TaskFiles[] = [];
  t.after(async () => {
    hosts.forEach(host => host.close());
    assert.equal(dirname(await realpath(root)), await realpath(tmpdir()));
    assert.match(root, /taskmd-bindings-[\w-]+$/);
    await rm(root, { recursive: true, force: true });
  });
  await mkdir(home);
  const options = (profile: string) => ({ localDirectory: join(root, profile), bindingsDirectory, runtime: 'dsh' as const, profile });
  const host = async (profile: string) => {
    const files = new TaskFiles(options(profile));
    hosts.push(files);
    await files.init();
    await files.configure(settings);
    return files;
  };
  const web = await host('web');
  const desktop = await host('desktop');
  const directory = await realpath(join(home, 'tasks'));
  const saved = async () => JSON.parse(await readFile(store, 'utf8'))[directory];
  return { root, home, settings, directory, web, desktop, store, bindingsDirectory, options, saved };
}

test('the code map stores only session coordinates and the last bind replaces both links', async t => {
  const { web, desktop, options, saved } = await fixture(t);
  const a = await web.create({ title: 'a', code: 'Alpha' });
  await web.create({ title: 'b', code: 'B' });
  const legacy = join(options('web').localDirectory, 'bindings.json');
  await writeFile(legacy, '{invalid');
  assert.equal('id' in a.task, false);
  await assert.rejects(web.bindMain('00000000-0000-4000-8000-000000000001', 's'), { code: 'invalid_document' });
  await web.bindMain('alpha', 'same');
  await desktop.bindMain('B', 'same');
  await desktop.unbindMain('Alpha', 'same');
  assert.equal(await desktop.mainTaskCode('same'), 'B');
  assert.equal(await web.mainTaskCode('same'), 'Alpha');
  assert.equal((await desktop.mainSessions('ALPHA'))[0].local, false);
  await assert.rejects(web.bindMain('b', 'same', old => old.local), { code: 'access_denied' });
  assert.equal(await web.mainTaskCode('same'), 'Alpha');
  await web.bindMain('b', 'same');
  await web.bindMain('B', 'new');
  await web.unbindMain('B', 'same');
  assert.deepEqual(await saved(), { B: { runtime: 'dsh', profile: 'web', sessionId: 'new' } });
  assert.equal(await desktop.mainTaskCode('same'), undefined);
  assert.equal(await readFile(legacy, 'utf8'), '{invalid');
});

test('a task code change moves its link, archive and subtree deletion release it before reuse', async t => {
  const { web, desktop, saved } = await fixture(t);
  const parent = await web.create({ title: 'parent', code: 'A' });
  const child = await web.create({ title: 'child', parent: 'a' });
  assert.equal(child.task.code, 'A.1');
  const childMeta = await readFile(join(child.path, '.task.json'), 'utf8');
  await desktop.bindMain('A', 'd');
  await web.bindMain('A.1', 'w');
  const renamed = await web.update('a', { code: 'New' }, parent.version);
  assert.equal(await desktop.mainTaskCode('d'), 'New');
  const freshChild = await desktop.read('a.1');
  assert.equal(freshChild.task.parent, 'New');
  assert.equal(freshChild.task.code, child.task.code);
  assert.notEqual(freshChild.version, child.version);
  await assert.rejects(web.update('A.1', { parent: null }, child.version), { code: 'version_conflict' });
  assert.equal(await readFile(join(child.path, '.task.json'), 'utf8'), childMeta);
  await assert.rejects(web.read('A'), { code: 'not_found' });
  await web.create({ title: 'reuse', code: 'A' });
  assert.deepEqual(await web.mainSessions('A'), []);
  assert.equal((await web.read('A.1')).task.parent, 'New');
  await web.update('NEW', { archived: true }, renamed.version);
  await assert.rejects(desktop.bindMain('New', 'd'), { code: 'task_not_found' });
  assert.equal(await saved(), undefined);
  assert.equal(await desktop.mainTaskCode('d'), undefined);
  assert.equal(await web.mainTaskCode('w'), undefined);
  const restored = await web.create({ title: 'parent', code: 'New' });
  await web.create({ title: 'child', code: 'A.1', parent: 'New' });
  await web.bindMain('A.1', 'w');
  await desktop.bindMain('New', 'd');
  assert.deepEqual((await web.remove('nEw', restored.version)).sort(), ['A.1', 'New']);
  assert.deepEqual(await web.mainSessions('New'), []);
  assert.equal((await web.read('a')).task.title, 'reuse');
  assert.deepEqual(await desktop.mainSessions(), []);
  await assert.rejects(web.bindMain('A.1', 'w'), { code: 'task_not_found' });
});

test('aliases share a code map but another task directory is independent', async t => {
  const { web, desktop, root, home, settings } = await fixture(t);
  const alias = join(root, 'alias');
  await symlink(home, alias, 'junction');
  await desktop.configure({ ...settings, homeDirectory: alias });
  await web.create({ title: 'here', code: 'T1' });
  await web.bindMain('T1', 'session');
  assert.equal((await desktop.mainSessions())[0].code, 'T1');
  await web.configure({ ...settings, tasksDirectory: 'independent' });
  await web.create({ title: 'there', code: 'T1' });
  assert.deepEqual(await web.mainSessions(), []);
  await web.configure(settings);
  assert.equal(await web.mainTaskCode('session'), 'T1');
});

test('ambiguous codes and corrupt data never silently take over a link', async t => {
  const { web, desktop, store } = await fixture(t);
  await web.create({ title: 'a', code: 'A' });
  const b = await web.create({ title: 'b', code: 'B' });
  await web.bindMain('A', 's');
  const meta = join(b.path, '.task.json');
  const before = await readFile(store, 'utf8');
  await writeFile(meta, JSON.stringify({ ...JSON.parse(await readFile(meta, 'utf8')), code: 'a' }));
  await assert.rejects(web.bindMain('A', 'd'), { code: 'duplicate_code' });
  await assert.rejects(web.mainSessions(), { code: 'duplicate_code' });
  assert.equal(await readFile(store, 'utf8'), before);
  await writeFile(store, '{broken');
  await assert.rejects(desktop.bindMain('A', 'd'), { code: 'invalid_local_data' });
  assert.equal(await readFile(store, 'utf8'), '{broken');
});

test('concurrent processes keep unrelated writes and only one final owner', async t => {
  const { web, options, bindingsDirectory } = await fixture(t);
  for (const code of ['A', 'B', 'C']) await web.create({ code, title: code });
  const worker = `
    import { TaskFiles } from './src/core/files.ts';
    const [options, code] = JSON.parse(process.argv[1]);
    const files = new TaskFiles(options);
    await files.bindMain(code, code);
    await files.bindMain('C', code + '-shared');
  `;
  await Promise.all(['A', 'B'].map(code => promisify(execFile)(process.execPath, [
    '--import', 'tsx', '--input-type=module', '-e', worker, JSON.stringify([options('web'), code]),
  ])));
  assert.equal((await web.mainSessions()).length, 3);
  assert.match((await web.mainSessions('C'))[0].sessionId, /^[AB]-shared$/);
  assert.deepEqual(await readdir(bindingsDirectory), ['main-sessions.json']);
});
