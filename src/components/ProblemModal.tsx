import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Circle, Code2, Copy, ExternalLink, FileText, Save, X } from 'lucide-react';
import { LANGUAGE_SUGGESTIONS, MEMBER_MAP, SQUAD_MEMBERS } from '../constants/squad';
import type {
  DsaProblem,
  MemberProblemEntry,
  MemberProgressData,
  ProblemStatus,
  SquadMemberId,
} from '../types';

interface ProblemModalProps {
  problem: DsaProblem | null;
  activeMember: SquadMemberId;
  membersData: Record<SquadMemberId, MemberProgressData>;
  onClose: () => void;
  onSave: (
    memberId: SquadMemberId,
    problemId: string,
    patch: Partial<MemberProblemEntry>,
    problemTitle: string
  ) => Promise<void>;
}

export function ProblemModal({
  problem,
  activeMember,
  membersData,
  onClose,
  onSave,
}: ProblemModalProps) {
  const [viewingMember, setViewingMember] = useState<SquadMemberId>(activeMember);
  const [status, setStatus] = useState<ProblemStatus>('todo');
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setViewingMember(activeMember);
  }, [activeMember, problem?.id]);

  useEffect(() => {
    if (!problem) return;
    const entry = membersData[viewingMember]?.problems[problem.id];
    setStatus(entry?.status ?? 'todo');
    setNote(entry?.note ?? '');
    setCode(entry?.code ?? '');
    setLanguage(entry?.language ?? '');
  }, [problem, viewingMember, membersData]);

  if (!problem) return null;

  const isOwnTab = viewingMember === activeMember;
  const memberInfo = MEMBER_MAP[viewingMember];

  const handleSave = async (overrideStatus?: ProblemStatus) => {
    setSaving(true);
    try {
      await onSave(
        viewingMember,
        problem.id,
        {
          status: overrideStatus ?? status,
          note,
          code,
          language: language.trim(),
        },
        problem.title
      );
      if (overrideStatus) {
        setStatus(overrideStatus);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleCopyCode = async () => {
    if (!code.trim()) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const diffColor =
    problem.difficulty === 'Easy'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300'
      : problem.difficulty === 'Hard'
        ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300'
        : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-[#161b22]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-gray-200 bg-gray-100 px-2 py-0.5 font-mono text-[11px] text-gray-700 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300">
                {problem.sheet} · Week {problem.week}
              </span>
              <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] text-blue-700 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300">
                {problem.sourceLabel}
              </span>
              {problem.difficulty && (
                <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${diffColor}`}>
                  {problem.difficulty}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">{problem.title}</h2>
              {problem.url && (
                <a
                  href={problem.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-blue-600 transition hover:bg-gray-100 dark:border-gray-700 dark:bg-[#0d1117] dark:text-blue-400 dark:hover:bg-gray-800"
                >
                  Open Problem <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Squad Member Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-gray-200 bg-gray-50 px-6 py-2.5 dark:border-gray-800 dark:bg-[#0d1117]">
          {SQUAD_MEMBERS.map((m) => {
            const entry = membersData[m.id]?.problems[problem.id];
            const isSolved = entry?.status === 'solved';
            const hasContent = Boolean(entry?.note.trim() || entry?.code.trim());
            const selected = viewingMember === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewingMember(m.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  selected
                    ? `${m.accentBg} ${m.accentText} ${m.accentBorder}`
                    : 'border-gray-200 bg-white text-gray-600 hover:text-gray-900 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-400 dark:hover:text-gray-100'
                }`}
              >
                {isSolved ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-gray-400 dark:text-gray-600" />
                )}
                <span>{m.name}</span>
                {hasContent && <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-[#0d1117]">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500 dark:text-gray-400">Member:</span>
              <span className={`font-semibold ${memberInfo.accentText}`}>
                {memberInfo.name}
                {isOwnTab ? ' (You)' : ''}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 dark:text-gray-400">Status:</span>
              <button
                type="button"
                onClick={() => setStatus('todo')}
                className={`h-8 rounded-lg border px-3 text-xs font-semibold transition ${
                  status === 'todo'
                    ? 'border-gray-900 bg-gray-900 text-white dark:border-gray-100 dark:bg-gray-100 dark:text-gray-900'
                    : 'border-gray-200 bg-white text-gray-600 hover:text-gray-900 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-300 dark:hover:text-white'
                }`}
              >
                Todo
              </button>
              <button
                type="button"
                onClick={() => setStatus('solved')}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                  status === 'solved'
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-300 hover:text-emerald-700 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-300 dark:hover:border-emerald-500/40 dark:hover:text-emerald-300'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Solved
              </button>
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200">
              <FileText className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
              Notes
              <span className="font-normal text-gray-400 dark:text-gray-500">(visible on hover)</span>
            </label>
            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write approach, edge cases, time & space complexity..."
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100 dark:placeholder:text-gray-600"
            />
          </div>

          {/* Code */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200">
                <Code2 className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                Code
                <span className="font-normal text-gray-400 dark:text-gray-500">(optional · any language)</span>
              </label>

              <div className="flex flex-wrap items-center gap-1.5">
                {LANGUAGE_SUGGESTIONS.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`rounded-md border px-2 py-0.5 text-[11px] transition ${
                      language.toLowerCase() === lang.toLowerCase()
                        ? 'border-blue-300 bg-blue-50 font-medium text-blue-700 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-300'
                        : 'border-gray-200 bg-gray-50 text-gray-600 hover:text-gray-900 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-400 dark:hover:text-gray-200'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
                <input
                  type="text"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  placeholder="Language..."
                  className="w-24 rounded-md border border-gray-300 bg-white px-2 py-0.5 text-[11px] text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200"
                />
                <button
                  type="button"
                  onClick={handleCopyCode}
                  disabled={!code.trim()}
                  className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2 py-0.5 text-[11px] text-gray-700 transition hover:bg-gray-50 disabled:opacity-40 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  {copied ? <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <textarea
              rows={9}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              placeholder="// Paste your code here..."
              className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3.5 py-3 font-mono text-xs leading-relaxed text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:bg-white dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100 dark:placeholder:text-gray-600 dark:focus:bg-[#0d1117]"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-gray-50 px-6 py-3.5 dark:border-gray-800 dark:bg-[#0d1117]">
          <span className="text-[11px] text-gray-500 dark:text-gray-400">
            Saves locally and syncs to GitHub automatically when connected.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg px-3.5 text-xs font-medium text-gray-600 hover:bg-gray-200/60 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Close
            </button>
            {status !== 'solved' && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('solved')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-600 px-3.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Save &amp; Mark Solved
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gray-900 px-4 text-xs font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save & Sync'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
