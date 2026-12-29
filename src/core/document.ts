import { createHash } from 'node:crypto';
import { TaskError, type Task, type TaskChanges } from '../types.js';
import { validateTaskCode } from './codes.js';

const changesFields = new Set(['title', 'code', 'summary', 'parent', 'order', 'archived', 'body']);

export function hash(content: string | Buffer): string {
  return createHash('sha256').update(content).digest('hex');
}
function invalid(message: string): never { throw new TaskError('invalid_document', message); }
export function validateTask(task: Task): void {
  if (typeof task.title !== 'string' || !task.title.trim()) invalid('Title must be a nonempty string.');
  validateTaskCode(task.code);
  if (task.parent !== null) validateTaskCode(task.parent);
  if (task.summary !== undefined && (typeof task.summary !== 'string' || task.summary.length > 500)) invalid('Summary must be a string of at most 500 characters.');
  if (!Number.isSafeInteger(task.order)) invalid('Order must be a safe integer.');
  if (typeof task.archived !== 'boolean') invalid('Archived must be a boolean.');
  if (typeof task.body !== 'string') invalid('Body must be a string.');
}
export function validateChanges(changes: TaskChanges): void {
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) invalid('Changes must be an object.');
  for (const [key, value] of Object.entries(changes)) {
    if (!changesFields.has(key) || value === undefined) invalid(`Invalid task field: ${key}.`);
  }
}
