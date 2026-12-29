import type { Attachment, CreateTaskInput, HomeSettings, State, TaskChanges, TaskRecord, TaskSessionBinding } from '../types.js';
import type { MainSessionDrafts } from './main-session-draft.js';

export interface TaskPort {
  getState(signal?: AbortSignal): Promise<State>;
  configure(settings: HomeSettings): Promise<State>;
  readTask(code: string, signal?: AbortSignal): Promise<TaskRecord>;
  createTask(input: CreateTaskInput): Promise<TaskRecord>;
  updateTask(code: string, changes: TaskChanges, expectedVersion: string): Promise<TaskRecord>;
  deleteTask(code: string, expectedVersion: string): Promise<string[]>;
  readAttachment(code: string, href: string): Promise<Attachment>;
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
  /** A ready catalog can identify deleted local owners even after their last event disappears. */
  get(bindings?: readonly TaskSessionBinding[]): Map<string, SessionStatus>;
  subscribe(listener: () => void): () => void;
}
export interface SessionCapability {
  /** Opt into one main session per task, shared across DSH profiles. */
  mainSessionOnly?: boolean;
  drafts?: MainSessionDrafts;
  openMain?(binding: TaskSessionBinding): Promise<void>;
  list(code?: string, signal?: AbortSignal): Promise<TaskSessionBinding[]>;
  statuses?(): SessionStatusSource;
  title?(sessionId: string): string | undefined;
  open(sessionId: string): Promise<void>;
  bind(code: string, sessionId: string): Promise<void>;
  unbind(code: string, sessionId: string): Promise<void>;
  subscribeTargets?(listener: () => void): () => void;
  workspaces(signal?: AbortSignal): Promise<WorkspaceSummary[]>;
}
