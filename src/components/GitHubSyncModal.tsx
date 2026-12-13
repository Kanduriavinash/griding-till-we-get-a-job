import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { testGitHubConnection } from '../services/githubSync';
import type { GitHubSyncConfig, SyncState } from '../types';

interface GitHubSyncModalProps {
  isOpen: boolean;
  config: GitHubSyncConfig;
  syncState: SyncState;
  pendingCount: number;
  onClose: () => void;
  onSaveConfig: (next: GitHubSyncConfig) => void;
  onPushPending: () => Promise<void>;
  onClearPending: () => Promise<void>;
}

export function GitHubSyncModal({
  isOpen,
  config,
  syncState,
  pendingCount,
  onClose,
  onSaveConfig,
  onPushPending,
  onClearPending,
}: GitHubSyncModalProps) {
  const [owner, setOwner] = useState(config.owner);
  const [repo, setRepo] = useState(config.repo);
  const [branch, setBranch] = useState(config.branch);
  const [token, setToken] = useState(config.token);
  const [autoSync, setAutoSync] = useState(config.autoSync);
  const [testing, setTesting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    canPush: boolean;
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const buildDraft = (): GitHubSyncConfig => ({
    owner: owner.trim() || 'Kanduriavinash',
    repo: repo.trim() || 'griding-till-we-get-a-job',
    branch: branch.trim() || 'main',
    token: token.trim(),
    autoSync,
  });

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testGitHubConnection(buildDraft());
      setTestResult(res);
    } catch (err) {
      setTestResult({
        ok: false,
        canPush: false,
        message: (err as Error).message || 'Connection test failed.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSaveAndSync = async () => {
    const draft = buildDraft();
    onSaveConfig(draft);
    if (draft.token) {
      await onPushPending();
    }
    onClose();
  };

  const handleClearPending = async () => {
    setClearing(true);
    try {
      await onClearPending();
    } finally {
      setClearing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-[#161b22]">
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 pb-4 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
                GitHub Auto-Sync Setup
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Save updates directly to your shared GitHub repository
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3.5 text-xs leading-relaxed text-gray-700 dark:border-gray-800 dark:bg-[#0d1117] dark:text-gray-300">
            <p className="font-semibold text-gray-900 dark:text-gray-100">
              Quick setup for all 5 friends:
            </p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4">
              <li>
                Make sure all 5 friends are Collaborators on{' '}
                <code className="rounded bg-gray-200/70 px-1 py-0.5 text-gray-900 dark:bg-gray-800 dark:text-gray-100">
                  {owner}/{repo}
                </code>
                .
              </li>
              <li>
                Create a{' '}
                <a
                  href="https://github.com/settings/tokens/new?scopes=repo&description=Grinding%20Dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
                >
                  Classic GitHub Token (repo scope) <ExternalLink className="h-3 w-3" />
                </a>{' '}
                — easiest option (just check <strong>repo</strong>).
                <div className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                  Or use a{' '}
                  <a
                    href="https://github.com/settings/personal-access-tokens/new"
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-gray-700 dark:hover:text-gray-200"
                  >
                    Fine-Grained Token
                  </a>{' '}
                  with <strong>Repository access</strong> set to <strong>{repo}</strong> and{' '}
                  <strong>Repository permissions → Contents: Read and write</strong>.
                </div>
              </li>
              <li>
                Paste the token below once. It stays only in your browser&apos;s{' '}
                <code className="rounded bg-gray-200/70 px-1 py-0.5 dark:bg-gray-800">
                  localStorage
                </code>
                .
              </li>
            </ol>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                GitHub Owner
              </label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                Repository
              </label>
              <input
                type="text"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                Branch
              </label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-medium text-gray-700 dark:text-gray-300">
              <span>GitHub Personal Access Token</span>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="h-3 w-3" /> Stored locally only
              </span>
            </label>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_... or github_pat_..."
              className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 font-mono text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 dark:border-gray-800 dark:bg-[#0d1117]">
            <div>
              <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                Automatic GitHub Sync
              </div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">
                Commit changes immediately when you mark Solved or save Notes/Code
              </div>
            </div>
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => setAutoSync(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
          </label>

          <div
            className={`rounded-lg border px-3.5 py-2.5 text-xs ${
              syncState.status === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200'
                : 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-800 dark:bg-[#0d1117] dark:text-gray-400'
            }`}
          >
            <div className="flex items-start gap-2">
              {syncState.status === 'error' && (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <div>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {syncState.message}
                </span>
              </div>
            </div>
            {pendingCount > 0 && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2 dark:border-white/10">
                <span className="text-amber-700 dark:text-amber-300">
                  {pendingCount} local file(s) waiting to sync to GitHub.
                </span>
                <button
                  type="button"
                  disabled={clearing}
                  onClick={handleClearPending}
                  className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <Trash2 className="h-3 w-3" />
                  {clearing ? 'Clearing...' : 'Discard Local Queue'}
                </button>
              </div>
            )}
          </div>

          {testResult && (
            <div
              className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                testResult.ok && testResult.canPush
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : testResult.ok
                    ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200'
                    : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200'
              }`}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{testResult.message}</span>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4 dark:border-gray-800">
          <button
            type="button"
            onClick={handleTest}
            disabled={testing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:bg-[#1f2630]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${testing ? 'animate-spin' : ''}`} />
            Test Connection
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg px-3.5 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAndSync}
              className="h-9 rounded-lg bg-gray-900 px-4 text-xs font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
            >
              Save &amp; Sync
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
