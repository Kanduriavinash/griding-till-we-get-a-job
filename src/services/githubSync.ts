import type { GitHubSyncConfig } from '../types';
import { DEFAULT_GITHUB_CONFIG } from '../constants/squad';

const CONFIG_STORAGE_KEY = 'grinding_squad_github_config_v1';
const CACHE_PREFIX = 'grinding_squad_cache_v1:';
const PENDING_QUEUE_KEY = 'grinding_squad_pending_sync_v1';

// Cache latest known GitHub blob SHAs in memory to minimize extra GET requests.
const shaCache = new Map<string, string>();
// Serialize writes per file path so rapid changes never race.
const writeLocks = new Map<string, Promise<unknown>>();

export function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export function decodeUtf8Base64(base64: string): string {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function loadGitHubConfig(): GitHubSyncConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GITHUB_CONFIG };
    const parsed = JSON.parse(raw) as Partial<GitHubSyncConfig>;
    return {
      owner: parsed.owner?.trim() || DEFAULT_GITHUB_CONFIG.owner,
      repo: parsed.repo?.trim() || DEFAULT_GITHUB_CONFIG.repo,
      branch: parsed.branch?.trim() || DEFAULT_GITHUB_CONFIG.branch,
      token: parsed.token?.trim() || '',
      autoSync: parsed.autoSync ?? true,
    };
  } catch {
    return { ...DEFAULT_GITHUB_CONFIG };
  }
}

export function saveGitHubConfig(config: GitHubSyncConfig): void {
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function readLocalCache<T>(repoPath: string): T | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + repoPath);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeLocalCache<T>(repoPath: string, data: T): void {
  try {
    localStorage.setItem(CACHE_PREFIX + repoPath, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

export function getPendingPaths(): string[] {
  try {
    const raw = localStorage.getItem(PENDING_QUEUE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function markPathPending(repoPath: string, isPending: boolean): void {
  const current = new Set(getPendingPaths());
  if (isPending) {
    current.add(repoPath);
  } else {
    current.delete(repoPath);
  }
  localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify([...current]));
}

export function clearAllPendingCache(): void {
  const pending = getPendingPaths();
  for (const path of pending) {
    localStorage.removeItem(CACHE_PREFIX + path);
  }
  localStorage.removeItem(PENDING_QUEUE_KEY);
}

export async function fetchStaticBundleFile<T>(publicRelativePath: string): Promise<T> {
  // publicRelativePath e.g. 'data/dsa-problems.json'
  const clean = publicRelativePath.replace(/^\/+/, '');
  const res = await fetch(`./${clean}?_t=${Date.now()}`);
  if (!res.ok) {
    throw new Error(`Failed to load bundled file ${clean} (${res.status})`);
  }
  return (await res.json()) as T;
}

export async function fetchGitHubFile<T>(
  config: GitHubSyncConfig,
  repoPath: string
): Promise<{ data: T; sha: string }> {
  const cleanPath = repoPath.replace(/^\/+/, '');
  const url = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${cleanPath}?ref=${encodeURIComponent(config.branch)}&_t=${Date.now()}`;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (config.token) {
    headers.Authorization = `Bearer ${config.token}`;
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GitHub GET ${cleanPath} failed (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as { content?: string; sha: string; encoding?: string };
  if (!json.content) {
    throw new Error(`GitHub GET ${cleanPath} returned empty content`);
  }

  const decoded = decodeUtf8Base64(json.content);
  const data = JSON.parse(decoded) as T;
  shaCache.set(cleanPath, json.sha);
  return { data, sha: json.sha };
}

export async function writeDevDiskFile(repoPath: string, data: unknown): Promise<void> {
  if (!import.meta.env.DEV) return;
  try {
    await fetch('/__local-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: repoPath, content: data }),
    });
  } catch {
    // Non-fatal in preview/non-dev servers.
  }
}

export async function testGitHubConnection(
  config: GitHubSyncConfig
): Promise<{ ok: boolean; canPush: boolean; message: string; login?: string }> {
  if (!config.owner || !config.repo) {
    return { ok: false, canPush: false, message: 'Owner and repository name are required.' };
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (config.token) {
    headers.Authorization = `Bearer ${config.token}`;
  }

  const repoRes = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}`,
    { headers }
  );

  if (!repoRes.ok) {
    return {
      ok: false,
      canPush: false,
      message: `Cannot access ${config.owner}/${config.repo} (HTTP ${repoRes.status}). Check repo name or token.`,
    };
  }

  const repoData = (await repoRes.json()) as {
    permissions?: { push?: boolean; admin?: boolean; maintain?: boolean };
  };

  if (!config.token) {
    return {
      ok: true,
      canPush: false,
      message: 'Connected in read-only mode. Add a GitHub token with Contents write permission to auto-sync changes.',
    };
  }

  let login: string | undefined;
  const userRes = await fetch('https://api.github.com/user', { headers });
  if (userRes.ok) {
    const userJson = (await userRes.json()) as { login?: string };
    login = userJson.login;
  }

  const canPush = Boolean(
    repoData.permissions?.push || repoData.permissions?.maintain || repoData.permissions?.admin
  );

  if (!canPush) {
    return {
      ok: true,
      canPush: false,
      login,
      message:
        'This GitHub account does not have push permission to the repository (add them as a Collaborator first).',
    };
  }

  // Classic tokens expose X-OAuth-Scopes; Fine-grained tokens omit it.
  const oauthScopes = userRes.headers.get('x-oauth-scopes');
  if (oauthScopes !== null) {
    const scopes = oauthScopes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!scopes.includes('repo') && !scopes.includes('public_repo')) {
      return {
        ok: true,
        canPush: false,
        login,
        message:
          'Classic token is missing the "repo" scope. Create a new Classic token with the "repo" checkbox enabled.',
      };
    }
  } else {
    // Fine-grained token check: verify Contents endpoint is readable with this token
    const contentsRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/README.md?ref=${encodeURIComponent(config.branch)}`,
      { headers }
    );
    if (contentsRes.status === 403) {
      return {
        ok: true,
        canPush: false,
        login,
        message:
          'Fine-grained token is missing Repository permissions -> Contents (Read and write) for this repo.',
      };
    }
  }

  return {
    ok: true,
    canPush: true,
    login,
    message:
      oauthScopes === null
        ? `Connected as @${login ?? 'member'}. Note: ensure your fine-grained token has Repository permissions -> Contents: Read and write.`
        : `Connected as @${login ?? 'member'} with repo push access.`,
  };
}

export async function putGitHubFileWithMerge<T>(
  config: GitHubSyncConfig,
  repoPath: string,
  localData: T,
  commitMessage: string,
  mergeRemote?: (remote: T, local: T) => T
): Promise<{ syncedData: T; sha: string }> {
  const cleanPath = repoPath.replace(/^\/+/, '');
  const previous = writeLocks.get(cleanPath) ?? Promise.resolve();

  const run = previous
    .catch(() => undefined)
    .then(async () => {
      if (!config.token) {
        throw new Error('GitHub token is not configured.');
      }

      let currentSha = shaCache.get(cleanPath);
      if (!currentSha) {
        try {
          const remote = await fetchGitHubFile<T>(config, cleanPath);
          currentSha = remote.sha;
        } catch {
          // File may not exist remotely yet; GitHub PUT without sha creates it.
          currentSha = undefined;
        }
      }

      const attemptPut = async (payloadData: T, sha?: string) => {
        const serialized = JSON.stringify(payloadData, null, 2) + '\n';
        const body: Record<string, string> = {
          message: commitMessage,
          content: encodeUtf8Base64(serialized),
          branch: config.branch,
        };
        if (sha) {
          body.sha = sha;
        }

        const res = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${cleanPath}`,
          {
            method: 'PUT',
            headers: {
              Accept: 'application/vnd.github+json',
              Authorization: `Bearer ${config.token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
          }
        );
        return res;
      };

      let dataToCommit = localData;
      let res = await attemptPut(dataToCommit, currentSha);

      // Handle 409 conflict / 422 SHA mismatch by re-fetching latest remote file, merging, and retrying once.
      if (res.status === 409 || res.status === 422) {
        const remote = await fetchGitHubFile<T>(config, cleanPath);
        dataToCommit = mergeRemote ? mergeRemote(remote.data, localData) : localData;
        res = await attemptPut(dataToCommit, remote.sha);
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        if (res.status === 403 && errText.includes('Resource not accessible by personal access token')) {
          throw new Error(
            'Permission denied (403): Token needs "Contents: Read and write" on this repo (Fine-Grained PAT) or the "repo" scope (Classic PAT).'
          );
        }
        throw new Error(`GitHub sync failed (${res.status}): ${errText}`);
      }

      const json = (await res.json()) as { content?: { sha?: string } };
      const newSha = json.content?.sha ?? '';
      if (newSha) {
        shaCache.set(cleanPath, newSha);
      }
      markPathPending(cleanPath, false);
      writeLocalCache(cleanPath, dataToCommit);
      await writeDevDiskFile(cleanPath, dataToCommit);
      return { syncedData: dataToCommit, sha: newSha };
    });

  writeLocks.set(cleanPath, run);
  return run;
}
