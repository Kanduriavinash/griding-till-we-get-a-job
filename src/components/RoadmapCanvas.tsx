import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  ExternalLink,
  List,
  Minus,
  Network,
  Plus,
  Search,
  SkipForward,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { MEMBER_MAP, SQUAD_MEMBERS } from '../constants/squad';
import { flattenRoadmapNodes, roadmapNodeKey } from '../data/roadmaps';
import type {
  MemberProgressData,
  RoadmapDefinition,
  RoadmapNode,
  RoadmapNodeProgress,
  RoadmapNodeStatus,
  SquadMemberId,
} from '../types';
import { RoadmapNodeDrawer } from './RoadmapNodeDrawer';
import { SelectMenu, type SelectOption } from './SelectMenu';

const FILTER_OPTIONS: SelectOption<'all' | RoadmapNodeStatus>[] = [
  { value: 'all', label: 'All Topics' },
  { value: 'pending', label: 'Pending', dotColor: '#9ca3af' },
  { value: 'in_progress', label: 'In Progress', dotColor: '#2563eb' },
  { value: 'done', label: 'Done', dotColor: '#059669' },
  { value: 'skip', label: 'Skipped', dotColor: '#6b7280' },
];

const INLINE_STATUS_OPTIONS: SelectOption<RoadmapNodeStatus>[] = [
  {
    value: 'pending',
    label: 'Pending',
    icon: <Circle className="h-3.5 w-3.5 text-gray-400" />,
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

interface RoadmapCanvasProps {
  roadmap: RoadmapDefinition;
  activeMember: SquadMemberId;
  membersData: Record<SquadMemberId, MemberProgressData>;
  onBack: () => void;
  onSaveNode: (
    memberId: SquadMemberId,
    roadmapId: string,
    nodeId: string,
    patch: Partial<RoadmapNodeProgress>,
    nodeTitle?: string
  ) => Promise<void>;
  onDeleteCustom?: (roadmapId: string, title: string) => Promise<void>;
}

export function RoadmapCanvas({
  roadmap,
  activeMember,
  membersData,
  onBack,
  onSaveNode,
  onDeleteCustom,
}: RoadmapCanvasProps) {
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | RoadmapNodeStatus>('all');
  const [search, setSearch] = useState('');
  const [zoom, setZoom] = useState(1);

  const allNodes = useMemo(() => flattenRoadmapNodes(roadmap), [roadmap]);
  const myMap = membersData[activeMember]?.roadmapProgress ?? {};

  const stats = useMemo(() => {
    let done = 0;
    let inProgress = 0;
    let skipped = 0;
    for (const node of allNodes) {
      const st = myMap[roadmapNodeKey(roadmap.id, node.id)]?.status ?? 'pending';
      if (st === 'done') done++;
      else if (st === 'in_progress') inProgress++;
      else if (st === 'skip') skipped++;
    }
    const total = allNodes.length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, inProgress, skipped, pending: total - done - inProgress - skipped, pct };
  }, [allNodes, myMap, roadmap.id]);

  const matchesFilter = (node: RoadmapNode): boolean => {
    const q = search.trim().toLowerCase();
    const st = myMap[roadmapNodeKey(roadmap.id, node.id)]?.status ?? 'pending';
    if (statusFilter !== 'all' && st !== statusFilter) return false;
    if (q) {
      const hay = `${node.title} ${node.description} ${(node.keyTerms ?? []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  };

  const renderNodeCard = (node: RoadmapNode, kind: 'core' | 'branch') => {
    const key = roadmapNodeKey(roadmap.id, node.id);
    const entry = myMap[key];
    const st: RoadmapNodeStatus = entry?.status ?? 'pending';
    const hasNote = Boolean(entry?.note?.trim());
    const dimmed = !matchesFilter(node);

    const donePeers = SQUAD_MEMBERS.filter(
      (m) => membersData[m.id]?.roadmapProgress?.[key]?.status === 'done'
    );

    let boxClasses = '';
    if (st === 'done') {
      boxClasses =
        'border-emerald-400 bg-emerald-50 text-emerald-950 hover:border-emerald-500 dark:border-emerald-500/60 dark:bg-emerald-500/15 dark:text-emerald-100';
    } else if (st === 'in_progress') {
      boxClasses =
        'border-blue-400 bg-blue-50 text-blue-950 hover:border-blue-500 dark:border-blue-500/60 dark:bg-blue-500/15 dark:text-blue-100';
    } else if (st === 'skip') {
      boxClasses =
        'border-dashed border-gray-300 bg-gray-100/70 text-gray-500 opacity-75 hover:opacity-100 dark:border-gray-700 dark:bg-gray-800/40 dark:text-gray-400';
    } else if (kind === 'core') {
      // Signature roadmap.sh main spine yellow/amber highlight
      boxClasses =
        'border-amber-400 bg-[#fff3a1] text-gray-900 hover:border-amber-500 hover:bg-[#ffef85] dark:border-amber-400/60 dark:bg-amber-400/20 dark:text-amber-100 dark:hover:bg-amber-400/30';
    } else {
      boxClasses =
        'border-gray-300 bg-white text-gray-800 hover:border-blue-400 hover:shadow-sm dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-100 dark:hover:border-blue-400/70';
    }

    return (
      <button
        key={node.id}
        type="button"
        onClick={() => setSelectedNode({ ...node, kind })}
        onContextMenu={(e) => {
          e.preventDefault();
          void onSaveNode(
            activeMember,
            roadmap.id,
            node.id,
            { status: st === 'done' ? 'pending' : 'done' },
            node.title
          );
        }}
        title={`${node.title} — Click to open · Right-click to toggle Done`}
        className={`group relative w-full rounded-lg border-2 px-3.5 py-2.5 text-left shadow-2xs transition ${boxClasses} ${
          dimmed ? 'opacity-25' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <span
            className={`text-xs font-semibold leading-snug sm:text-[13px] ${
              st === 'done' ? 'line-through decoration-emerald-600/60' : ''
            } ${st === 'skip' ? 'line-through' : ''}`}
          >
            {node.title}
          </span>
          <span className="mt-0.5 shrink-0">
            {st === 'done' && <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
            {st === 'in_progress' && <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
            {st === 'skip' && <SkipForward className="h-3.5 w-3.5 text-gray-500" />}
          </span>
        </div>

        {(hasNote || donePeers.length > 0) && (
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center -space-x-1">
              {donePeers.map((m) => (
                <span
                  key={m.id}
                  title={`${m.name}: Done`}
                  style={{ backgroundColor: m.dotColor }}
                  className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white dark:ring-[#161b22]"
                />
              ))}
            </div>
            {hasNote && (
              <StickyNote className="h-3 w-3 text-gray-500 dark:text-gray-400" />
            )}
          </div>
        )}
      </button>
    );
  };

  const activeInfo = MEMBER_MAP[activeMember];

  return (
    <div className="space-y-4">
      {/* Roadmap Header Card */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161b22]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Roadmaps
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{roadmap.title}</h2>
              {roadmap.badge && (
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300">
                  {roadmap.badge}
                </span>
              )}
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${activeInfo.accentBg} ${activeInfo.accentText} ${activeInfo.accentBorder}`}
              >
                {activeInfo.name}
              </span>
            </div>

            <p className="max-w-3xl text-xs text-gray-600 dark:text-gray-400 sm:text-sm">
              {roadmap.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {roadmap.officialUrl && (
              <a
                href={roadmap.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 shadow-2xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:bg-gray-800"
              >
                roadmap.sh <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {roadmap.isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete custom roadmap "${roadmap.title}"?`)) {
                    void onDeleteCustom(roadmap.id, roadmap.title);
                  }
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              style={{ width: `${stats.pct}%` }}
              className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-900 dark:bg-amber-400/20 dark:text-amber-200">
              {stats.pct}% Done
            </span>
            <span className="text-gray-600 dark:text-gray-300">
              {stats.done}/{stats.total} Done
            </span>
            {stats.inProgress > 0 && (
              <span className="text-blue-600 dark:text-blue-400">
                · {stats.inProgress} In Progress
              </span>
            )}
            {stats.skipped > 0 && (
              <span className="text-gray-400">· {stats.skipped} Skipped</span>
            )}
          </div>
        </div>

        {/* Controls Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-gray-100 pt-3.5 dark:border-gray-800">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-100 p-0.5 dark:border-gray-800 dark:bg-[#0d1117]">
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition ${
                  viewMode === 'map'
                    ? 'bg-white text-gray-900 shadow-xs dark:bg-[#1c2128] dark:text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                }`}
              >
                <Network className="h-3.5 w-3.5" />
                Visual Map
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition ${
                  viewMode === 'list'
                    ? 'bg-white text-gray-900 shadow-xs dark:bg-[#1c2128] dark:text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Checklist
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find topic..."
                className="h-8 w-44 rounded-lg border border-gray-200 bg-white pl-8 pr-2.5 text-xs text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100 dark:placeholder:text-gray-500"
              />
            </div>

            <SelectMenu
              ariaLabel="Filter roadmap topics"
              value={statusFilter}
              options={FILTER_OPTIONS}
              onChange={setStatusFilter}
            />
          </div>

          {viewMode === 'map' && (
            <div className="hidden items-center gap-1 rounded-lg border border-gray-200 bg-white p-0.5 dark:border-gray-700 dark:bg-[#0d1117] sm:flex">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(1))))}
                className="rounded p-1 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="px-2 font-mono text-[11px] font-medium text-gray-700 dark:text-gray-300"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(1))))}
                className="rounded p-1 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-gray-500 dark:text-gray-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-4 rounded-sm border border-amber-400 bg-[#fff3a1] dark:bg-amber-400/25" />
            Core Topic
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-4 rounded-sm border border-gray-300 bg-white dark:border-gray-700 dark:bg-[#161b22]" />
            Sub-topic
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-4 rounded-sm border border-blue-400 bg-blue-50 dark:bg-blue-500/20" />
            In Progress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-4 rounded-sm border border-emerald-400 bg-emerald-50 dark:bg-emerald-500/20" />
            Done
          </span>
        </div>
        <span>Click any topic to learn · Right-click to toggle Done</span>
      </div>

      {/* Visual Flowchart Map */}
      {viewMode === 'map' ? (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-[#0d1117] sm:p-8">
          <div
            style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
            className="mx-auto max-w-5xl transition-transform duration-150"
          >
            {/* Start Title Node */}
            <div className="flex flex-col items-center">
              <div className="rounded-lg border-2 border-gray-900 bg-gray-900 px-5 py-2 text-sm font-bold text-white dark:border-gray-100 dark:bg-gray-100 dark:text-gray-900">
                {roadmap.title}
              </div>
              <div className="h-6 w-0.5 bg-blue-500/70" />
            </div>

            {roadmap.stages.map((stage, stageIdx) => {
              const hasLeft = (stage.leftBranches?.length ?? 0) > 0;
              const hasRight = (stage.rightBranches?.length ?? 0) > 0;
              const isLast = stageIdx === roadmap.stages.length - 1;

              return (
                <div key={stage.id} className="relative">
                  {stage.label && (
                    <div className="mb-3 flex justify-center">
                      <span className="rounded-full border border-gray-200 bg-gray-100 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-300">
                        {stage.label}
                      </span>
                    </div>
                  )}

                  {/* Desktop 3-Column Symmetric roadmap.sh Layout */}
                  <div className="hidden lg:grid lg:grid-cols-[1fr_44px_270px_44px_1fr] lg:items-center">
                    {/* Left Branch Stack */}
                    <div className="flex flex-col items-end gap-2">
                      {stage.leftBranches?.map((node) => (
                        <div key={node.id} className="w-full max-w-[260px]">
                          {renderNodeCard(node, 'branch')}
                        </div>
                      ))}
                    </div>

                    {/* Left Connector Line */}
                    <div className="flex h-full items-center justify-center">
                      {hasLeft && (
                        <div className="h-0.5 w-full border-t-2 border-dashed border-blue-400/70 dark:border-blue-500/60" />
                      )}
                    </div>

                    {/* Center Core Node */}
                    <div className="relative flex flex-col items-center">
                      {renderNodeCard(stage.core, 'core')}
                    </div>

                    {/* Right Connector Line */}
                    <div className="flex h-full items-center justify-center">
                      {hasRight && (
                        <div className="h-0.5 w-full border-t-2 border-dashed border-blue-400/70 dark:border-blue-500/60" />
                      )}
                    </div>

                    {/* Right Branch Stack */}
                    <div className="flex flex-col items-start gap-2">
                      {stage.rightBranches?.map((node) => (
                        <div key={node.id} className="w-full max-w-[260px]">
                          {renderNodeCard(node, 'branch')}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mobile / Tablet Stacked Layout */}
                  <div className="space-y-2.5 lg:hidden">
                    {renderNodeCard(stage.core, 'core')}
                    {(hasLeft || hasRight) && (
                      <div className="ml-4 space-y-2 border-l-2 border-dashed border-blue-400/60 pl-4">
                        {[...(stage.leftBranches ?? []), ...(stage.rightBranches ?? [])].map(
                          (node) => renderNodeCard(node, 'branch')
                        )}
                      </div>
                    )}
                  </div>

                  {/* Vertical Spine Connector to Next Stage */}
                  {!isLast && (
                    <div className="flex flex-col items-center py-1">
                      <div className="h-7 w-0.5 bg-blue-500/70" />
                      <ChevronDown className="-mt-2 h-4 w-4 text-blue-500" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Finish Badge */}
            <div className="mt-2 flex flex-col items-center">
              <div className="h-6 w-0.5 bg-emerald-500/70" />
              <div className="rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                Keep Building Projects
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Checklist View */
        <div className="space-y-4">
          {roadmap.stages.map((stage) => {
            const stageNodes: Array<{ node: RoadmapNode; kind: 'core' | 'branch' }> = [
              { node: stage.core, kind: 'core' as const },
              ...(stage.leftBranches ?? []).map((n) => ({ node: n, kind: 'branch' as const })),
              ...(stage.rightBranches ?? []).map((n) => ({ node: n, kind: 'branch' as const })),
            ].filter(({ node }) => matchesFilter(node));

            if (stageNodes.length === 0) return null;

            return (
              <div
                key={stage.id}
                className="rounded-xl border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-[#161b22]"
              >
                <div className="flex items-center justify-between rounded-t-xl border-b border-gray-200 bg-gray-50 px-5 py-3 dark:border-gray-800 dark:bg-[#0d1117]/70">
                  <div className="flex items-center gap-2">
                    {stage.label && (
                      <span className="rounded bg-gray-200/80 px-2 py-0.5 text-[10px] font-semibold uppercase text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        {stage.label}
                      </span>
                    )}
                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {stage.core.title}
                    </span>
                  </div>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {stageNodes.map(({ node, kind }) => {
                    const key = roadmapNodeKey(roadmap.id, node.id);
                    const entry = myMap[key];
                    const st: RoadmapNodeStatus = entry?.status ?? 'pending';
                    return (
                      <div
                        key={node.id}
                        className="flex flex-col gap-2.5 px-5 py-3 last:rounded-b-xl hover:bg-gray-50/70 dark:hover:bg-gray-800/30 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedNode({ ...node, kind })}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm font-medium ${
                                st === 'done'
                                  ? 'text-emerald-700 line-through dark:text-emerald-300'
                                  : 'text-gray-900 dark:text-gray-100'
                              }`}
                            >
                              {node.title}
                            </span>
                            {kind === 'core' && (
                              <span className="rounded border border-amber-300 bg-[#fff3a1] px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/20 dark:text-amber-200">
                                Core
                              </span>
                            )}
                            {entry?.note?.trim() && (
                              <StickyNote className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-gray-500 dark:text-gray-400">
                            {node.description}
                          </p>
                        </button>
                        <div className="shrink-0">
                          <SelectMenu
                            ariaLabel={`Status for ${node.title}`}
                            value={st}
                            options={INLINE_STATUS_OPTIONS}
                            align="right"
                            onChange={(next) =>
                              void onSaveNode(
                                activeMember,
                                roadmap.id,
                                node.id,
                                { status: next },
                                node.title
                              )
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-Over Topic Drawer */}
      <RoadmapNodeDrawer
        roadmap={roadmap}
        node={selectedNode}
        activeMember={activeMember}
        membersData={membersData}
        onClose={() => setSelectedNode(null)}
        onSaveNode={onSaveNode}
      />
    </div>
  );
}
