import assert from 'node:assert/strict';
import { test } from 'node:test';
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
  for (const phrase of ['README.md', '摘要', '独立判断', '独立审查', '主动增量更新', '风险', '手动改绑']) assert.ok(prompt.includes(phrase));
  assert.doesNotMatch(prompt, /CONFIDENTIAL_TASK_BODY_NOT_FOR_PROMPT|\{\{/);
  assert.equal(mainSessionPrompt({ ...record, task: { ...record.task, body: '' } }, '   '), prompt);
  assert.equal(mainSessionPrompt(record, DEFAULT_MAIN_SESSION_PROMPT), prompt);
});

test('custom template expands literal field values once and preserves unknown fields', () => {
  const record = { ...task, task: { ...task.task, code: 'T8', title: '$& {{path}}' } };
  assert.equal(mainSessionPrompt(record, '{{code}} {{title}} {{code}} {{path}} {{other}}'),
    'T8 $& {{path}} T8 /home/tasks/example {{other}}');
});
