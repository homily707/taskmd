import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TaskRecord } from '../src/types.js';
import { initialPrompt } from '../src/core/prompt.js';

const task: TaskRecord = {
  task: {
    id: '11111111-1111-4111-8111-111111111111',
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
