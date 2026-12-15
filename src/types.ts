export interface Task {
  id: string;
  title: string;
  /** Optional explicit short code persisted in `.task.json` (e.g. `AM0`, `AM0.1`). */
  code?: string;
  /** One-line digest shown in task lists; written by the Agent. */
  summary?: string;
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

export interface State { settings: HomeSettings; tasks: TaskRecord[]; diagnostics: Diagnostic[] }
export interface CreateTaskInput { title: string; parent?: string | null; body?: string; summary?: string; code?: string }
export type TaskChanges = Partial<Omit<Task, 'id'>>;

export interface TaskSessionBinding {
  taskId: string;
  sessionId: string;
  createdAt: string;
  lastOpenedAt?: string;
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
