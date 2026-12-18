/**
 * Minimal GitHub Contents/Git API client for the admin writes.
 *
 * One fine-grained credential powers it: `ADMIN_GITHUB_TOKEN`, held only in
 * the server environment (Vercel variable, never `PUBLIC_`-prefixed, never
 * in the repo). Every save is a real commit on `main`, which is both the
 * publish step (Vercel rebuilds) and the audit trail (commit message +
 * GitHub history). No other GitHub access exists anywhere in the site.
 */

export const JOBS_DIR = 'src/content/jobs';
export const SETTINGS_PATH = 'src/data/admin-settings.ts';

// Blob contents are immutable per SHA, so cache them for the life of the
// serverless instance. Without this, every admin load re-read every job
// file from GitHub (600+ API calls), exhausting the token's hourly rate
// limit and timing out — the recurring admin "error: internal".
const blobCache = new Map();
const BLOB_CACHE_MAX = 8000;
function cacheBlob(sha, content) {
  if (blobCache.size >= BLOB_CACHE_MAX) blobCache.delete(blobCache.keys().next().value);
  blobCache.set(sha, content);
}

export class GitHubError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
  }
}

export function createGitHubClient({ token, repo, branch = 'main', fetchImpl = fetch, apiBase = 'https://api.github.com' }) {
  const headers = {
    accept: 'application/vnd.github+json',
    authorization: `Bearer ${token}`,
    'x-github-api-version': '2022-11-28',
    'user-agent': 'fiwfh-admin',
  };

  async function request(path, init = {}) {
    const res = await fetchImpl(`${apiBase}${path}`, {
      ...init,
      headers: { ...headers, ...(init.headers ?? {}) },
    });
    if (res.status === 204) return null;
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = typeof body?.message === 'string' ? body.message : `HTTP ${res.status}`;
      throw new GitHubError(res.status, detail);
    }
    return body;
  }

  const encodedPath = (p) => p.split('/').map(encodeURIComponent).join('/');

  return {
    /** File at path → {sha, content} (utf8), or null when it does not exist. */
    async getFile(path) {
      try {
        const body = await request(`/repos/${repo}/contents/${encodedPath(path)}?ref=${encodeURIComponent(branch)}`);
        const content = Buffer.from(String(body.content ?? '').replace(/\n/g, ''), 'base64').toString('utf8');
        return { sha: body.sha, content };
      } catch (error) {
        if (error instanceof GitHubError && error.status === 404) return null;
        throw error;
      }
    },

    /** Create or update a file in one commit. `sha` is required for updates. */
    async putFile(path, content, message, sha) {
      const body = {
        message,
        branch,
        content: Buffer.from(content, 'utf8').toString('base64'),
        ...(sha ? { sha } : {}),
      };
      const result = await request(`/repos/${repo}/contents/${encodedPath(path)}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      return {
        sha: result?.content?.sha ?? null,
        commitSha: result?.commit?.sha ?? null,
        commitUrl: result?.commit?.html_url ?? null,
      };
    },

    /**
     * Commit many files atomically via the Git Data API: blobs → one tree
     * based on the current branch head → one commit → ref update with
     * `force: false`. The ref update is a compare-and-swap: if `main` moved
     * since the head was read, GitHub rejects it (422 → callers map to 409)
     * and **no** file change becomes visible — partial publish is impossible.
     * `changes`: [{path, content}] to write, [{path, content: null}] to delete.
     */
    async commitFiles(changes, message) {
      if (!Array.isArray(changes) || changes.length === 0) {
        throw new GitHubError(422, 'commitFiles requires at least one change');
      }
      const ref = await request(`/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`);
      const headSha = ref.object.sha;
      const headCommit = await request(`/repos/${repo}/git/commits/${headSha}`);
      const baseTree = headCommit.tree.sha;

      const tree = new Array(changes.length);
      let blobCursor = 0;
      const blobWorkers = Array.from({ length: Math.min(10, changes.length) }, async () => {
        while (blobCursor < changes.length) {
          const index = blobCursor;
          blobCursor += 1;
          const change = changes[index];
          if (change.content === null) {
            tree[index] = { path: change.path, mode: '100644', type: 'blob', sha: null };
            continue;
          }
          const blob = await request(`/repos/${repo}/git/blobs`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              content: Buffer.from(change.content, 'utf8').toString('base64'),
              encoding: 'base64',
            }),
          });
          cacheBlob(blob.sha, change.content);
          tree[index] = { path: change.path, mode: '100644', type: 'blob', sha: blob.sha };
        }
      });
      await Promise.all(blobWorkers);

      const newTree = await request(`/repos/${repo}/git/trees`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ base_tree: baseTree, tree }),
      });
      const newCommit = await request(`/repos/${repo}/git/commits`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message, tree: newTree.sha, parents: [headSha] }),
      });
      await request(`/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sha: newCommit.sha, force: false }),
      });
      return { commitSha: newCommit.sha, commitUrl: newCommit.html_url ?? null };
    },

    /** Every job file via one tree listing + blob reads (12 at a time). */
    async listJobFiles() {
      const tree = await request(`/repos/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
      const entries = (tree.tree ?? []).filter(
        (e) => e.type === 'blob' && e.path.startsWith(`${JOBS_DIR}/`) && e.path.endsWith('.md'),
      );
      const files = [];
      let cursor = 0;
      const workers = Array.from({ length: Math.min(12, entries.length || 1) }, async () => {
        while (cursor < entries.length) {
          const entry = entries[cursor];
          cursor += 1;
          let content = blobCache.get(entry.sha);
          if (content === undefined) {
            const blob = await request(`/repos/${repo}/git/blobs/${entry.sha}`);
            content = Buffer.from(String(blob.content ?? '').replace(/\n/g, ''), 'base64').toString('utf8');
            cacheBlob(entry.sha, content);
          }
          const filename = entry.path.slice(JOBS_DIR.length + 1);
          files.push({ id: filename.replace(/\.md$/, ''), path: entry.path, sha: entry.sha, content });
        }
      });
      await Promise.all(workers);
      return files.sort((a, b) => a.id.localeCompare(b.id));
    },

    /** Recent commits (optionally limited to a path), newest first. */
    async listCommits(path, perPage = 30) {
      const qs = new URLSearchParams({ sha: branch, per_page: String(perPage) });
      if (path) qs.set('path', path);
      const body = await request(`/repos/${repo}/commits?${qs.toString()}`);
      return (Array.isArray(body) ? body : []).map((c) => ({
        sha: c.sha,
        message: c.commit?.message ?? '',
        date: c.commit?.author?.date ?? c.commit?.committer?.date ?? null,
        url: c.html_url ?? null,
      }));
    },
  };
}
