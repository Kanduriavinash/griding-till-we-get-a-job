import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Save,
  SkipForward,
  X,
} from 'lucide-react';
import { MEMBER_MAP, SQUAD_MEMBERS } from '../constants/squad';
import { roadmapNodeKey } from '../data/roadmaps';
import type {
  MemberProgressData,
  RoadmapDefinition,
  RoadmapNode,
  RoadmapNodeProgress,
  RoadmapNodeStatus,
  SquadMemberId,
} from '../types';
import { SelectMenu, type SelectOption } from './SelectMenu';

const STATUS_OPTIONS: SelectOption<RoadmapNodeStatus>[] = [
  {
    value: 'pending',
    label: 'Pending',
    icon: <Circle className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500" />,
    badgeClassName:
      'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200',
  },
  {
    value: 'in_progress',
    label: 'In Progress',
    icon: <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />,
    badgeClassName:
      'border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100/70 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-300',
  },
  {
    value: 'done',
    label: 'Done',
    icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />,
    badgeClassName:
      'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  {
    value: 'skip',
    label: 'Skip',
    icon: <SkipForward className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />,
    badgeClassName:
      'border-gray-200 bg-gray-100 text-gray-600 hover:bg-gray-200/70 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400',
  },
];

interface RoadmapNodeDrawerProps {
  roadmap: RoadmapDefinition;
  node: RoadmapNode | null;
  activeMember: SquadMemberId;
  membersData: Record<SquadMemberId, MemberProgressData>;
  onClose: () => void;
  onSaveNode: (
    memberId: SquadMemberId,
    roadmapId: string,
    nodeId: string,
    patch: Partial<RoadmapNodeProgress>,
    nodeTitle?: string
  ) => Promise<void>;
}

export function RoadmapNodeDrawer({
  roadmap,
  node,
  activeMember,
  membersData,
  onClose,
  onSaveNode,
}: RoadmapNodeDrawerProps) {
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const key = node ? roadmapNodeKey(roadmap.id, node.id) : '';
  const myProgress = node ? membersData[activeMember]?.roadmapProgress?.[key] : undefined;
  const myStatus: RoadmapNodeStatus = myProgress?.status ?? 'pending';

  useEffect(() => {
    setNote(myProgress?.note ?? '');
  }, [key, myProgress?.note]);

  useEffect(() => {
    if (!node) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [node, onClose]);

  if (!node) return null;

  const activeInfo = MEMBER_MAP[activeMember];

  const handleStatusChange = async (status: RoadmapNodeStatus) => {
    await onSaveNode(activeMember, roadmap.id, node.id, { status }, node.title);
  };

  const handleSaveNote = async () => {
    setSavingNote(true);
    try {
      await onSaveNode(activeMember, roadmap.id, node.id, { note }, node.title);
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-[#161b22]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-gray-200 bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-gray-600 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300">
                {node.kind === 'core' ? 'Core Topic' : 'Sub-topic'}
              </span>
              <span className="truncate text-[11px] text-gray-500 dark:text-gray-400">
                {roadmap.title}
              </span>
            </div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">{node.title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close topic panel"
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Status Row */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-[#0d1117]">
            <div>
              <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                Progress for <strong className={activeInfo.accentText}>{activeInfo.name}</strong>
              </div>
            </div>
            <SelectMenu
              ariaLabel="Topic status"
              value={myStatus}
              options={STATUS_OPTIONS}
              align="right"
              onChange={(st) => void handleStatusChange(st)}
            />
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Overview
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
              {node.description}
            </p>
          </div>

          {/* Key Terms */}
          {node.keyTerms && node.keyTerms.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                Key Terms to Know
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {node.keyTerms.map((term) => (
                  <span
                    key={term}
                    className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 font-mono text-[11px] text-gray-700 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300"
                  >
                    {term}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Free Resources */}
          {node.resources && node.resources.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                <BookOpen className="h-3.5 w-3.5" /> Free Resources
              </h3>
              <div className="mt-2 space-y-2">
                {node.resources.map((res) => (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs font-medium text-gray-800 transition hover:border-blue-300 hover:bg-blue-50/40 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
                  >
                    <span className="flex min-w-0 items-center gap-2 truncate">
                      {res.type && (
                        <span className="shrink-0 rounded border border-gray-200 bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                          {res.type}
                        </span>
                      )}
                      <span className="truncate">{res.title}</span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Squad Status */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Members Progress
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SQUAD_MEMBERS.map((m) => {
                const st = membersData[m.id]?.roadmapProgress?.[key]?.status ?? 'pending';
                const badgeCls =
                  st === 'done'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : st === 'in_progress'
                      ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300'
                      : st === 'skip'
                        ? 'border-gray-200 bg-gray-100 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400'
                        : 'border-gray-200 bg-white text-gray-500 dark:border-gray-800 dark:bg-[#0d1117] dark:text-gray-500';
                return (
                  <span
                    key={m.id}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium ${badgeCls}`}
                  >
                    {st === 'done' && <CheckCircle2 className="h-3 w-3" />}
                    {st === 'in_progress' && <Clock className="h-3 w-3" />}
                    {m.name}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Personal Note */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                My Notes ({activeInfo.name})
              </h3>
              <button
                type="button"
                disabled={savingNote}
                onClick={() => void handleSaveNote()}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-gray-900 px-2.5 text-[11px] font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
              >
                <Save className="h-3 w-3" />
                {savingNote ? 'Saving...' : 'Save Note'}
              </button>
            </div>
            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write your notes, links, or key takeaways for this topic..."
              className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-xs leading-relaxed text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100 dark:placeholder:text-gray-600"
            />
          </div>
        </div>

        {/* Footer Quick Action */}
        <div className="flex items-center justify-between gap-2 border-t border-gray-200 bg-gray-50 px-5 py-3 dark:border-gray-800 dark:bg-[#0d1117]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg px-3 text-xs font-medium text-gray-600 hover:bg-gray-200/60 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => void handleStatusChange(myStatus === 'done' ? 'pending' : 'done')}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition ${
              myStatus === 'done'
                ? 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-200'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {myStatus === 'done' ? 'Mark as Pending' : 'Mark as Done'}
          </button>
        </div>
      </aside>
    </div>
  );
}
