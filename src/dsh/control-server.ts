import { chmod, lstat, unlink } from 'node:fs/promises';
import { createServer, type IncomingMessage } from 'node:http';
import { connect } from 'node:net';
import { join } from 'node:path';
import { TaskError } from '../types.js';

export type Handler = (method: string, url: URL, body: unknown, signal: AbortSignal) => Promise<unknown>;

async function readBody(req: IncomingMessage) {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > 1024 * 1024) throw new TaskError('too_large', 'Request exceeds 1 MiB.');
    chunks.push(chunk);
  }
  if (!bytes) return {};
  try { return JSON.parse(new TextDecoder('utf8', { fatal: true }).decode(Buffer.concat(chunks))); }
  catch { throw new TaskError('invalid_request', 'Expected UTF-8 JSON.'); }
}

async function removeStaleSocket(path: string) {
  const previous = await lstat(path).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (!previous) return;
  if (!previous.isSocket() || previous.uid !== process.getuid?.()) throw new Error(`Refusing to replace ${path}`);
  const stale = await new Promise<boolean>((resolve, reject) => {
    const probe = connect(path);
    probe.once('connect', () => { probe.destroy(); resolve(false); });
    probe.once('error', error => (error as NodeJS.ErrnoException).code === 'ECONNREFUSED' ? resolve(true) : reject(error));
    probe.setTimeout(1000, () => probe.destroy(new Error('Socket probe timed out.')));
  });
  const current = await lstat(path);
  if (!stale || !current.isSocket() || current.ino !== previous.ino || current.dev !== previous.dev) {
    throw new Error(`Socket in use: ${path}`);
  }
  await unlink(path);
}

/** The socket is an owner-level API. Keep its containing directory private even during bind. */
export async function startControlServer(directory: string, handle: Handler) {
  const dir = await lstat(directory);
  if (!dir.isDirectory() || dir.uid !== process.getuid?.()) throw new Error('Expected a user-owned taskmd profile directory.');
  if (dir.mode & 0o077) await chmod(directory, 0o700);
  const path = join(directory, 'control.sock');
  if (Buffer.byteLength(path) > (process.platform === 'darwin' ? 103 : 107)) throw new Error('Profile socket path is too long.');
  await removeStaleSocket(path);
  const pending = new Set<Promise<void>>();
  const lifetime = new AbortController();
  const server = createServer((req, res) => {
    const client = new AbortController();
    res.once('close', () => client.abort());
    const signal = AbortSignal.any([lifetime.signal, client.signal]);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Connection', 'close');
    const work = (async () => {
      try {
        const body = await readBody(req);
        signal.throwIfAborted();
        const data = await handle(req.method!, new URL(req.url!, 'http://localhost'), body, signal);
        if (!signal.aborted) res.end(JSON.stringify(data));
      } catch (cause) {
        if (signal.aborted) return;
        const e = cause as { code?: string; message?: string; details?: unknown };
        const code = e?.code ?? 'control_error';
        res.statusCode = code === 'too_large' ? 413 : /not[_-]found/.test(code) ? 404 : cause instanceof TaskError ? 400 : 500;
        res.end(JSON.stringify({ error: { code, message: e?.message ?? String(cause), details: e?.details } }));
      }
    })();
    pending.add(work);
    void work.finally(() => pending.delete(work));
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(path, () => { server.off('error', reject); resolve(); });
  });
  server.on('error', error => console.warn('taskmd control socket', error));
  try { await chmod(path, 0o600); } catch (error) { server.close(); throw error; }
  server.unref();
  return async () => {
    lifetime.abort();
    const closed = new Promise<void>(resolve => server.close(() => resolve())); // Node unlinks its UDS on close.
    server.closeAllConnections();
    await Promise.allSettled([closed, ...pending]);
  };
}
