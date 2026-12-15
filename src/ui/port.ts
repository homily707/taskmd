import type { Attachment, CreateTaskInput, HomeSettings, State, TaskChanges, TaskRecord, TaskSessionBinding } from '../types.js';

export interface TaskPort {
  getState(signal?: AbortSignal): Promise<State>;
  configure(settings: HomeSettings): Promise<State>;
  readTask(id: string, signal?: AbortSignal): Promise<TaskRecord>;
  createTask(input: CreateTaskInput): Promise<TaskRecord>;
  updateTask(id: string, changes: TaskChanges, expectedVersion: string): Promise<TaskRecord>;
  deleteTask(id: string, expectedVersion: string): Promise<string[]>;
  readAttachment(id: string, href: string): Promise<Attachment>;
  subscribe(listener: () => void): () => void;
}

export interface WorkspaceSummary { workspaceId: string; path: string; title: string }
export interface SessionStatus {
  sessionId: string;
  source?: 'agy' | 'dsh';
  profile?: string;
  pending?: 'approval' | 'plan-review' | 'question';
  interactionSummary?: string;
  model?: string;
  running: boolean;
  fresh?: boolean;
  blank?: boolean;
  /** Fork or subagent Session; excluded from the recent-Session list. */
  child?: boolean;
  archived?: boolean;
  missing?: boolean;
  title?: string;
  agentPreset?: string;
  runningSubagents?: number;
  createdAt?: number;
  updatedAt?: number;
}
export interface SessionStatusSource {
  get(): Map<string, SessionStatus>;
  subscribe(listener: () => void): () => void;
}
export interface SessionCapability {
  list(taskId?: string, signal?: AbortSignal): Promise<TaskSessionBinding[]>;
  statuses?(): SessionStatusSource;
  title?(sessionId: string): string | undefined;
  open(sessionId: string): Promise<void>;
  bind(taskId: string, sessionId: string): Promise<void>;
  unbind(taskId: string, sessionId: string): Promise<void>;
  subscribeTargets?(listener: () => void): () => void;
  workspaces(signal?: AbortSignal): Promise<WorkspaceSummary[]>;
}
