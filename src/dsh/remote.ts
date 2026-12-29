import { z } from 'zod';
import { createTypertRemoteInfo } from '@deepseek-ai/dsh-typert-protocol/remote-info';
import type { TypertRemoteCodecSpec, TypertRemoteMethodSpec, TypertRemoteParameterSpec } from '@deepseek-ai/dsh-typert-protocol';
import type { Attachment, CreateTaskInput, HomeSettings, MainSessionBinding, State, TaskChanges, TaskRecord } from '../types.js';

export interface TaskmdChange { revision: string }
export interface TaskmdFileError { code: string; details?: unknown }
export interface TaskmdRemote {
  promptTemplate(code: string, sessionId: string): Promise<string>;
  state(): Promise<State>;
  configure(settings: HomeSettings): Promise<State>;
  read(code: string): Promise<TaskRecord>;
  create(input: CreateTaskInput): Promise<TaskRecord>;
  update(code: string, changes: TaskChanges, expectedVersion: string): Promise<TaskRecord>;
  /** Not `remove`: DSH's generated Remote namespace service already defines that method. */
  removeTask(code: string, expectedVersion: string): Promise<string[]>;
  attachment(code: string, href: string): Promise<Attachment>;
  bindings(code?: string): Promise<MainSessionBinding[]>;
  bind(code: string, sessionId: string): Promise<void>;
  unbind(code: string, sessionId: string): Promise<void>;
  watch(signal: AbortSignal): AsyncIterable<TaskmdChange>;
}
export const settingsSchema = z.strictObject({ homeDirectory: z.string(), homeWorkspaceId: z.string().nullable(), tasksDirectory: z.string() });
export const changesSchema = z.strictObject({
  title: z.string().optional(), code: z.string().optional(), summary: z.string().optional(),
  parent: z.string().nullable().optional(), order: z.number().finite().optional(), archived: z.boolean().optional(), body: z.string().optional(),
});
export const createSchema = z.strictObject({ title: z.string(), parent: z.string().nullable().optional(), body: z.string().optional(), code: z.string().optional(), summary: z.string().optional() });
const task = z.strictObject({ title: z.string(), code: z.string(), summary: z.string().optional(), parent: z.string().nullable(), order: z.number(), archived: z.boolean(), body: z.string() });
const record = z.strictObject({ task, version: z.string(), path: z.string() });
const state = z.strictObject({
  settings: settingsSchema,
  tasks: z.array(record),
  diagnostics: z.array(z.strictObject({ path: z.string(), message: z.string() })),
});
const binding = z.strictObject({
  code: z.string(), sessionId: z.string(), local: z.boolean(),
  runtime: z.enum(['agy', 'dsh']), profile: z.string().optional(),
});
function codec(name: string, schema: z.ZodType): TypertRemoteCodecSpec { return { mode: 'strict', typeSymbol: `taskmd#${name}`, create: () => schema }; }
function parameter(name: string, schema: z.ZodType, optional = false): TypertRemoteParameterSpec {
  const value = codec(name, schema);
  return { name, source: 'json', codec: value, strictCodec: value, ...(optional ? { acceptsUndefined: true as const } : {}) };
}
function method(name: string, parameters: TypertRemoteParameterSpec[], result: z.ZodType): TypertRemoteMethodSpec {
  return { service: 'taskmd', invocation: { kind: 'direct' }, parameters, result: codec(`${name}:result`, result) };
}
const taskCode = () => parameter('code', z.string());
const session = () => parameter('sessionId', z.string());
const version = () => parameter('expectedVersion', z.string());
export const TYPERT_REMOTE = createTypertRemoteInfo({
  package: 'taskmd', methods: {
    'taskmd/promptTemplate': method('promptTemplate', [taskCode(), session()], z.string()),
    'taskmd/state': method('state', [], state),
    'taskmd/configure': method('configure', [parameter('settings', settingsSchema)], state),
    'taskmd/read': method('read', [taskCode()], record),
    'taskmd/create': method('create', [parameter('input', createSchema)], record),
    'taskmd/update': method('update', [taskCode(), parameter('changes', changesSchema), version()], record),
    'taskmd/removeTask': method('removeTask', [taskCode(), version()], z.array(z.string())),
    'taskmd/attachment': method('attachment', [taskCode(), parameter('href', z.string())], z.strictObject({ path: z.string(), mime: z.string(), dataUrl: z.string().optional(), content: z.string().optional() })),
    'taskmd/bindings': method('bindings', [parameter('code', z.string().optional(), true)], z.array(binding)),
    'taskmd/bind': method('bind', [taskCode(), session()], z.void()),
    'taskmd/unbind': method('unbind', [taskCode(), session()], z.void()),
    'taskmd/watch': { ...method('watch', [], z.strictObject({ revision: z.string() })), mode: 'stream', cancellation: { parameter: 'signal' } },
  },
}, z);
