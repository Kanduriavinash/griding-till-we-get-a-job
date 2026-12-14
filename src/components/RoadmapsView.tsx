import { useMemo, useState } from 'react';
import { ArrowRight, Map, Plus, Search } from 'lucide-react';
import {
  BUILTIN_ROADMAPS,
  ROADMAP_CATEGORY_LABELS,
  flattenRoadmapNodes,
  roadmapNodeKey,
} from '../data/roadmaps';
import type {
  CustomRoadmapsData,
  MemberProgressData,
  RoadmapCategory,
  RoadmapDefinition,
  RoadmapNodeProgress,
  SquadMemberId,
} from '../types';
import { CreateRoadmapModal } from './CreateRoadmapModal';
import { RoadmapCanvas } from './RoadmapCanvas';

const CATEGORY_ORDER: RoadmapCategory[] = [
  'project',
  'role',
  'skill',
  'best-practice',
  'custom',
];

interface RoadmapsViewProps {
  activeRoadmapId: string | null;
  onSelectRoadmap: (id: string | null) => void;
  activeMember: SquadMemberId;
  membersData: Record<SquadMemberId, MemberProgressData>;
  customRoadmapsData: CustomRoadmapsData;
  onSaveNode: (
    memberId: SquadMemberId,
    roadmapId: string,
    nodeId: string,
    patch: Partial<RoadmapNodeProgress>,
    nodeTitle?: string
  ) => Promise<void>;
  onSaveCustomRoadmap: (roadmap: RoadmapDefinition) => Promise<void>;
  onDeleteCustomRoadmap: (roadmapId: string, title: string) => Promise<void>;
}

export function RoadmapsView({
  activeRoadmapId,
  onSelectRoadmap,
  activeMember,
  membersData,
  customRoadmapsData,
  onSaveNode,
  onSaveCustomRoadmap,
  onDeleteCustomRoadmap,
}: RoadmapsViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | RoadmapCategory>('all');
  const [showCreate, setShowCreate] = useState(false);

  const allRoadmaps = useMemo(
    () => [...BUILTIN_ROADMAPS, ...(customRoadmapsData.roadmaps ?? [])],
    [customRoadmapsData.roadmaps]
  );

  const activeRoadmap = useMemo(
    () => allRoadmaps.find((r) => r.id === activeRoadmapId) ?? null,
    [allRoadmaps, activeRoadmapId]
  );

  const myMap = membersData[activeMember]?.roadmapProgress ?? {};

  const filteredRoadmaps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRoadmaps.filter((rm) => {
      if (categoryFilter !== 'all' && rm.category !== categoryFilter) return false;
      if (!q) return true;
      const inMeta = `${rm.title} ${rm.description} ${rm.badge ?? ''}`.toLowerCase().includes(q);
      if (inMeta) return true;
      return flattenRoadmapNodes(rm).some((n) =>
        `${n.title} ${(n.keyTerms ?? []).join(' ')}`.toLowerCase().includes(q)
      );
    });
  }, [allRoadmaps, categoryFilter, search]);

  if (activeRoadmap) {
    return (
      <RoadmapCanvas
        roadmap={activeRoadmap}
        activeMember={activeMember}
        membersData={membersData}
        onBack={() => onSelectRoadmap(null)}
        onSaveNode={onSaveNode}
        onDeleteCustom={async (id, title) => {
          await onDeleteCustomRoadmap(id, title);
          onSelectRoadmap(null);
        }}
      />
    );
  }

  const grouped = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    label: ROADMAP_CATEGORY_LABELS[cat],
    items: filteredRoadmaps.filter((r) => r.category === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-6">
      {/* Directory Header */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-[#161b22]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Map className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Developer Roadmaps
              </h2>
              <span className="rounded-md border border-gray-200 bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-gray-700 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300">
                {allRoadmaps.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400 sm:text-sm">
              Interactive visual learning paths inspired by roadmap.sh — click any roadmap to track
              topics, read guides, save notes, and sync progress to GitHub.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg bg-gray-900 px-3.5 text-xs font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white md:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Roadmap
          </button>
        </div>

        {/* Search & Category Pills */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roadmaps or any topic (e.g. Attention, SQL, Docker, React)..."
              className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-xs text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100 dark:placeholder:text-gray-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', ...CATEGORY_ORDER] as const).map((cat) => {
              const active = categoryFilter === cat;
              const label =
                cat === 'all'
                  ? 'All'
                  : cat === 'project'
                    ? 'Projects'
                    : cat === 'role'
                      ? 'Roles'
                      : cat === 'skill'
                        ? 'Skills'
                        : cat === 'best-practice'
                          ? 'Best Practices'
                          : 'Custom';
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`h-8 rounded-lg border px-2.5 text-xs font-medium transition ${
                    active
                      ? 'border-gray-900 bg-gray-900 text-white dark:border-gray-100 dark:bg-gray-100 dark:text-gray-900'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300 dark:hover:bg-gray-800'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grouped Roadmap Cards */}
      {grouped.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-xs text-gray-500 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-400">
          No roadmaps match &ldquo;{search}&rdquo;. Try another keyword or create a custom roadmap.
        </div>
      ) : (
        grouped.map(({ category, label, items }) => (
          <section key={category} className="space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">{label}</h3>
              <span className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((rm) => {
                const nodes = flattenRoadmapNodes(rm);
                const done = nodes.filter(
                  (n) => myMap[roadmapNodeKey(rm.id, n.id)]?.status === 'done'
                ).length;
                const pct = nodes.length > 0 ? Math.round((done / nodes.length) * 100) : 0;

                return (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => onSelectRoadmap(rm.id)}
                    className="group flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-4 text-left shadow-xs transition hover:border-blue-400 hover:shadow-sm dark:border-gray-800 dark:bg-[#161b22] dark:hover:border-blue-500/60"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-gray-900 group-hover:text-blue-600 dark:text-gray-100 dark:group-hover:text-blue-400">
                          {rm.title}
                        </h4>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {rm.badge && (
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                                rm.category === 'project'
                                  ? 'border-amber-300 bg-[#fff3a1] text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/20 dark:text-amber-200'
                                  : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300'
                              }`}
                            >
                              {rm.badge}
                            </span>
                          )}
                          <ArrowRight className="h-3.5 w-3.5 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                        </div>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                        {rm.description}
                      </p>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[11px] text-gray-500 dark:text-gray-400">
                        <span>{nodes.length} topics</span>
                        <span>
                          {done}/{nodes.length} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))
      )}

      <CreateRoadmapModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSave={onSaveCustomRoadmap}
      />
    </div>
  );
}
