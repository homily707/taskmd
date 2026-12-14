import { createHash } from 'node:crypto';
import { TaskError, type Task, type TaskChanges } from '../types.js';
import { validateTaskCode } from './codes.js';

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const changesFields = new Set(['title', 'code', 'summary', 'parent', 'order', 'archived', 'body']);

export function hash(content: string | Buffer): string {
  return createHash('sha256').update(content).digest('hex');
}
export function validateId(id: unknown): asserts id is string {
  if (typeof id !== 'string' || !UUID.test(id)) throw new TaskError('invalid_id', 'Task ID must be a lowercase UUID.');
}
function invalid(message: string): never { throw new TaskError('invalid_document', message); }
export function validateTask(task: Task): void {
  validateId(task.id);
  if (typeof task.title !== 'string' || !task.title.trim()) invalid('Title must be a nonempty string.');
  if (task.code !== undefined) validateTaskCode(task.code);
  if (task.parent !== null) validateId(task.parent);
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
