export interface Task {
  title: string;
  /** The only task key, unique within this task root (case insensitive). */
  code: string;
  /** One-line digest shown in task lists; written by the Agent. */
  summary?: string;
  /** Derived from the enclosing task directory. Never stored in metadata. */
  parent: string | null;
  order: number;
  archived: boolean;
  body: string;
}

export interface TaskRecord {
  task: Task;
  version: string;
  /** Absolute path of the task folder. */
  path: string;
}

export interface HomeSettings {
  homeDirectory: string;
  homeWorkspaceId: string | null;
  /** A relative directory under Home. Defaults to tasks. */
  tasksDirectory: string;
}

export interface Diagnostic { path: string; message: string }

export interface State { settings: HomeSettings; tasks: TaskRecord[]; diagnostics: Diagnostic[]; mainSessionPrompt?: string }
export interface CreateTaskInput { title: string; parent?: string | null; body?: string; summary?: string; code?: string }
export type TaskChanges = Partial<Task>;

export interface TaskSessionBinding {
  /** The session adapter carries the task code under this legacy field name. */
  taskId: string;
  sessionId: string;
  createdAt?: string;
  lastOpenedAt?: string;
  runtime?: 'agy' | 'dsh';
  profile?: string;
  local?: boolean;
}

export interface MainSession {
  runtime: 'agy' | 'dsh';
  profile?: string;
  sessionId: string;
}

export interface MainSessionBinding extends MainSession {
  code: string;
  /** Derived by the serving host. Only this host/profile can navigate to the session. */
  local: boolean;
}

export interface Attachment {
  path: string;
  mime: string;
  /** Safe image data URL, or UTF-8 text for supported text attachments. */
  dataUrl?: string;
  content?: string;
}

export class TaskError extends Error {
  constructor(public readonly code: string, message: string, public readonly details?: unknown) {
    super(message);
    this.name = 'TaskError';
  }
}
