import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { TaskFiles } from '../src/core/files.js';
import type { TaskRecord } from '../src/types.js';
import { initialPrompt } from '../src/core/prompt.js';
import { mainSessionPrompt, DEFAULT_MAIN_SESSION_PROMPT } from '../src/dsh/main-session-prompt.js';

const task: TaskRecord = {
  task: {
    code: 'T1',
    title: 'Avoid repeated investigation',
    parent: null,
    order: 0,
    archived: false,
    body: 'CONFIDENTIAL_TASK_BODY_NOT_FOR_PROMPT',
  },
  version: 'v1',
  path: '/home/tasks/example',
};

test('launch prompt only points at the task folder', () => {
  assert.equal(initialPrompt(task), [
    '任务：Avoid repeated investigation',
    '任务目录：/home/tasks/example',
    '请先阅读该目录下的 README.md 与其中的材料。',
  ].join('\n'));
  assert.doesNotMatch(initialPrompt(task), /CONFIDENTIAL_TASK_BODY_NOT_FOR_PROMPT/);
});

test('DSH uses the main session instructions for both empty and existing tasks', () => {
  const record = { ...task, task: { ...task.task, code: 'Ab.2' } };
  const prompt = mainSessionPrompt(record);
  assert.match(prompt, /「Ab\.2 · Avoid repeated investigation」的主会话/);
  assert.ok(prompt.includes(record.path));
  for (const phrase of ['摘要', '独立判断', '主动委派', '验收', '交接']) assert.ok(prompt.includes(phrase));
  assert.ok(DEFAULT_MAIN_SESSION_PROMPT.length < 200);
  assert.doesNotMatch(prompt, /CONFIDENTIAL_TASK_BODY_NOT_FOR_PROMPT|\{\{/);
  assert.equal(mainSessionPrompt({ ...record, task: { ...record.task, body: '' } }, '   '), prompt);
  assert.equal(mainSessionPrompt(record, DEFAULT_MAIN_SESSION_PROMPT), prompt);
});

test('custom template expands literal field values once and preserves unknown fields', () => {
  const record = { ...task, task: { ...task.task, code: 'T8', title: '$& {{path}}' } };
  assert.equal(mainSessionPrompt(record, '{{code}} {{title}} {{code}} {{path}} {{other}}'),
    'T8 $& {{path}} T8 /home/tasks/example {{other}}');
});

test('profile overrides are isolated and each fill reads fresh UTF-8 from the configured file', async t => {
  const root = await mkdtemp(join(tmpdir(), 'taskmd-prompt-'));
  const files = new TaskFiles({ localDirectory: join(root, 'data'), runtime: 'dsh', profile: 'test', bindingsDirectory: root });
  t.after(async () => {
    files.close();
    assert.ok(root.startsWith(join(tmpdir(), 'taskmd-prompt-')));
    await rm(root, { recursive: true, force: true });
  });
  assert.equal(await files.promptTemplate(), '');
  const config = join(root, 'config.json');
  const shared = join(root, '中文 模板.md');
  await writeFile(config, JSON.stringify({ store: 'old', mainSessionPromptFile: shared }));
  await assert.rejects(files.promptTemplate(), /无法读取/);
  assert.equal(await files.promptTemplate({ mainSessionPrompt: 'inline' }), 'inline');
  await writeFile(shared, '\uFEFF接手 {{code}}\r\n{{path}}\n');
  assert.equal(await files.promptTemplate(), '接手 {{code}}\n{{path}}');
  const override = { mainSessionPromptFile: join(root, 'override.md'), mainSessionPrompt: 'inline' };
  await assert.rejects(files.promptTemplate(override), /无法读取/);
  await writeFile(override.mainSessionPromptFile, 'A');
  assert.equal(await files.promptTemplate(override), 'A');
  await writeFile(override.mainSessionPromptFile, 'B');
  assert.equal(await files.promptTemplate(override), 'B');
  await writeFile(shared, '  \n');
  await assert.rejects(files.promptTemplate(), /模板为空/);
  await writeFile(shared, Buffer.from([255]));
  await assert.rejects(files.promptTemplate(), /UTF-8/);
  await assert.rejects(files.promptTemplate({ mainSessionPromptFile: './bad' }), /绝对路径/);
  await writeFile(config, '{}');
  assert.equal(await files.promptTemplate(), '');
});
