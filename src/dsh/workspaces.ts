export interface WorkspaceRegistry {
  list(): readonly { id: string; title: string; path?: string; defaultEnvironmentId?: string }[];
  environments?: { mainDirectory(id: string): string };
}

export function controlWorkspaces(registry: WorkspaceRegistry | undefined) {
  // DSH 0.4 allows several workspaces to share a main directory. Keep all
  // rows so the CLI can reject ambiguous Home matches before posting.
  return registry?.list().map(({ id, title, path, defaultEnvironmentId }) => {
    const cwd = defaultEnvironmentId === undefined
      ? path // DSH 0.3
      : registry.environments?.mainDirectory(defaultEnvironmentId);
    return { id, cwd: cwd ?? '', title };
  }) ?? [];
}
