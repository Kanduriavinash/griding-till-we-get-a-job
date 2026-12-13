import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Code2,
  ExternalLink,
  FileText,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { MEMBER_MAP, SQUAD_MEMBERS } from '../constants/squad';
import type {
  DsaCatalog,
  DsaProblem,
  DsaSheetName,
  MemberProblemEntry,
  MemberProgressData,
  ProblemStatus,
  SquadMemberId,
} from '../types';
import { SelectMenu, type SelectOption } from './SelectMenu';

const PROBLEM_STATUS_OPTIONS: SelectOption<ProblemStatus>[] = [
  {
    value: 'todo',
    label: 'Todo',
    icon: <Circle className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500" />,
    badgeClassName:
      'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:border-gray-600 dark:hover:bg-[#1f2630]',
  },
  {
    value: 'solved',
    label: 'Solved',
    icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />,
    badgeClassName:
      'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25',
  },
];

const STATUS_FILTER_OPTIONS: SelectOption<'all' | 'solved' | 'todo'>[] = [
  { value: 'all', label: 'All Status' },
  { value: 'solved', label: 'Solved', dotColor: '#059669' },
  { value: 'todo', label: 'Pending', dotColor: '#9ca3af' },
];

const DIFFICULTY_OPTIONS: SelectOption<'Easy' | 'Medium' | 'Hard'>[] = [
  { value: 'Easy', label: 'Easy', dotColor: '#059669' },
  { value: 'Medium', label: 'Medium', dotColor: '#d97706' },
  { value: 'Hard', label: 'Hard', dotColor: '#e11d48' },
];

interface DsaTrackViewProps {
  catalog: DsaCatalog;
  activeMember: SquadMemberId;
  membersData: Record<SquadMemberId, MemberProgressData>;
  onSelectProblem: (problem: DsaProblem) => void;
  onUpdateProblem: (
    memberId: SquadMemberId,
    problemId: string,
    patch: Partial<MemberProblemEntry>,
    problemTitle?: string
  ) => Promise<void>;
  onAddProblem: (input: {
    sheet: DsaSheetName;
    week: number;
    title: string;
    sourceLabel: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    url: string;
    weekTopic?: string;
  }) => Promise<void>;
}

interface HoverPreviewState {
  problemTitle: string;
  memberName: string;
  entry: MemberProblemEntry;
  x: number;
  y: number;
}

const SHEETS: DsaSheetName[] = ['Beginner', 'Intermediate', 'Advanced'];

export function DsaTrackView({
  catalog,
  activeMember,
  membersData,
  onSelectProblem,
  onUpdateProblem,
  onAddProblem,
}: DsaTrackViewProps) {
  const [activeSheet, setActiveSheet] = useState<DsaSheetName>('Beginner');
  const [search, setSearch] = useState('');
  const [weekFilter, setWeekFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'solved' | 'todo'>('all');
  const [viewMode, setViewMode] = useState<'focus' | 'matrix'>('focus');
  const [collapsedWeeks, setCollapsedWeeks] = useState<Record<string, boolean>>({});
  const [hoverPreview, setHoverPreview] = useState<HoverPreviewState | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newWeek, setNewWeek] = useState<number>(11);
  const [newWeekTopic, setNewWeekTopic] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newSource, setNewSource] = useState('LC ');
  const [newDiff, setNewDiff] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [newUrl, setNewUrl] = useState('');
  const [adding, setAdding] = useState(false);

  const memberProgress = membersData[activeMember]?.problems ?? {};

  const sheetStats = useMemo(() => {
    const stats = {} as Record<DsaSheetName, { total: number; solved: number }>;
    for (const s of SHEETS) {
      const probs = catalog.problems.filter((p) => p.sheet === s);
      const solved = probs.filter((p) => memberProgress[p.id]?.status === 'solved').length;
      stats[s] = { total: probs.length, solved };
    }
    return stats;
  }, [catalog.problems, memberProgress]);

  const sheetWeeks = useMemo(() => {
    const topicMap = new Map<number, string>();
    for (const t of catalog.topics) {
      if (t.sheet === activeSheet) {
        topicMap.set(t.week, t.topic);
      }
    }
    for (const p of catalog.problems) {
      if (p.sheet === activeSheet && !topicMap.has(p.week)) {
        topicMap.set(p.week, `Week ${p.week}`);
      }
    }
    return [...topicMap.entries()].sort((a, b) => a[0] - b[0]);
  }, [catalog.problems, catalog.topics, activeSheet]);

  const filteredByWeek = useMemo(() => {
    const query = search.trim().toLowerCase();
    const groups: Array<{ week: number; topic: string; problems: DsaProblem[] }> = [];

    for (const [week, topic] of sheetWeeks) {
      if (weekFilter !== 'all' && Number(weekFilter) !== week) continue;

      const weekProblems = catalog.problems
        .filter((p) => p.sheet === activeSheet && p.week === week)
        .filter((p) => {
          if (query) {
            const matchesText =
              p.title.toLowerCase().includes(query) ||
              p.sourceLabel.toLowerCase().includes(query) ||
              topic.toLowerCase().includes(query);
            if (!matchesText) return false;
          }
          const st = memberProgress[p.id]?.status ?? 'todo';
          if (statusFilter === 'solved' && st !== 'solved') return false;
          if (statusFilter === 'todo' && st === 'solved') return false;
          return true;
        })
        .sort((a, b) => a.order - b.order);

      if (weekProblems.length === 0 && (query || statusFilter !== 'all')) {
        continue;
      }

      groups.push({ week, topic, problems: weekProblems });
    }

    return groups;
  }, [sheetWeeks, weekFilter, catalog.problems, activeSheet, search, memberProgress, statusFilter]);

  const showHover = (
    e: React.MouseEvent<HTMLElement>,
    problemTitle: string,
    memberId: SquadMemberId,
    entry: MemberProblemEntry
  ) => {
    if (!entry.note.trim() && !entry.code.trim()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cardWidth = 380;
    const x = Math.min(Math.max(16, rect.left), window.innerWidth - cardWidth - 16);
    const showAbove = rect.bottom + 250 > window.innerHeight && rect.top > 250;
    const y = showAbove ? rect.top - 10 : rect.bottom + 10;
    setHoverPreview({
      problemTitle,
      memberName: MEMBER_MAP[memberId].name,
      entry,
      x,
      y: showAbove ? -y : y,
    });
  };

  const toggleWeekCollapse = (week: number) => {
    const key = `${activeSheet}-${week}`;
    setCollapsedWeeks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCreateProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      await onAddProblem({
        sheet: activeSheet,
        week: newWeek,
        weekTopic: newWeekTopic,
        title: newTitle,
        sourceLabel: newSource,
        difficulty: newDiff,
        url: newUrl,
      });
      setNewTitle('');
      setNewSource('LC ');
      setNewUrl('');
      setShowAddModal(false);
    } finally {
      setAdding(false);
    }
  };

  const activeInfo = MEMBER_MAP[activeMember];
  const currentStats = sheetStats[activeSheet];
  const pct =
    currentStats.total > 0 ? Math.round((currentStats.solved / currentStats.total) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Header & Sheet Switcher */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161b22]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">DSA Problem Sheet</h2>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${activeInfo.accentBg} ${activeInfo.accentText} ${activeInfo.accentBorder}`}
              >
                {activeInfo.name}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Change status to <strong className="text-emerald-700 dark:text-emerald-400">Solved</strong> to update ·
              Hover notes/code badges to preview · Click any problem to open the note &amp; code screen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SHEETS.map((sheet) => {
              const st = sheetStats[sheet];
              const isSelected = activeSheet === sheet;
              return (
                <button
                  key={sheet}
                  type="button"
                  onClick={() => {
                    setActiveSheet(sheet);
                    setWeekFilter('all');
                  }}
                  className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-gray-900 bg-gray-900 text-white dark:border-gray-100 dark:bg-gray-100 dark:text-gray-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300 dark:hover:bg-[#1f2630]'
                  }`}
                >
                  <span>{sheet}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
                      isSelected
                        ? 'bg-gray-800 text-gray-200 dark:bg-gray-200 dark:text-gray-900'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {st.solved}/{st.total}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Sheet Progress */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              style={{ width: `${pct}%` }}
              className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
            />
          </div>
          <span className="font-mono text-xs font-semibold text-gray-700 dark:text-gray-300">
            {currentStats.solved} / {currentStats.total} solved ({pct}%)
          </span>
        </div>

        {/* Filter Toolbar */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problem, LC number, or topic..."
              className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-xs text-gray-900 shadow-2xs placeholder:text-gray-400 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100 dark:placeholder:text-gray-500"
            />
          </div>

          <SelectMenu
            ariaLabel="Filter by week"
            value={weekFilter}
            options={[
              { value: 'all', label: 'All Weeks' },
              ...sheetWeeks.map(([w]) => ({ value: String(w), label: `Week ${w}` })),
            ]}
            onChange={setWeekFilter}
            size="md"
          />

          <SelectMenu
            ariaLabel="Filter by status"
            value={statusFilter}
            options={STATUS_FILTER_OPTIONS}
            onChange={setStatusFilter}
            size="md"
          />

          <button
            type="button"
            onClick={() => setViewMode((v) => (v === 'focus' ? 'matrix' : 'focus'))}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium shadow-2xs transition ${
              viewMode === 'matrix'
                ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-200 dark:hover:border-gray-600 dark:hover:bg-[#1f2630]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            {viewMode === 'matrix' ? 'All Members View' : 'My View'}
          </button>

          <button
            type="button"
            onClick={() => {
              setNewWeek(sheetWeeks.length > 0 ? sheetWeeks[sheetWeeks.length - 1][0] : 1);
              setShowAddModal(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-800 shadow-2xs transition hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-100 dark:hover:border-gray-600 dark:hover:bg-[#1f2630]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Problem
          </button>
        </div>
      </div>

      {/* Advanced Empty State */}
      {activeSheet === 'Advanced' && filteredByWeek.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-gray-700 dark:bg-[#161b22]">
          <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
            Advanced Track — Empty For Now
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-gray-500 dark:text-gray-400">
            The Advanced sheet in your workbook has no problems yet. Add custom problems anytime
            and sync them across all 5 friends.
          </p>
          <button
            type="button"
            onClick={() => {
              setNewWeek(1);
              setShowAddModal(true);
            }}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-gray-900 px-4 text-xs font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Problem
          </button>
        </div>
      )}

      {/* Week Cards */}
      <div className="space-y-4">
        {filteredByWeek.map(({ week, topic, problems }) => {
          const isCollapsed = collapsedWeeks[`${activeSheet}-${week}`];
          const weekSolved = problems.filter(
            (p) => memberProgress[p.id]?.status === 'solved'
          ).length;

          return (
            <section
              key={`${activeSheet}-${week}`}
              className="rounded-xl border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-[#161b22]"
            >
              {/* Week Header */}
              <button
                type="button"
                onClick={() => toggleWeekCollapse(week)}
                className={`flex w-full items-center justify-between gap-4 bg-gray-50/80 px-5 py-3.5 text-left transition hover:bg-gray-100/70 dark:bg-[#0d1117]/70 dark:hover:bg-gray-800/60 ${
                  isCollapsed ? 'rounded-xl' : 'rounded-t-xl border-b border-gray-200 dark:border-gray-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 text-gray-500 dark:text-gray-400">
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-gray-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-gray-700 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-300">
                      Week {week}
                    </span>
                    <span className="text-xs font-semibold text-gray-900 dark:text-gray-100 sm:text-sm">
                      {topic}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-gray-600 dark:text-gray-300">
                    {weekSolved}/{problems.length}
                  </span>
                  {problems.length > 0 && weekSolved === problems.length && (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300">
                      Done
                    </span>
                  )}
                </div>
              </button>

              {!isCollapsed && (
                <div>
                  {problems.length === 0 ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 text-xs text-gray-500 dark:text-gray-400">
                      <span>
                        No preset problems in Week {week} yet — use this week for revision or add
                        problems below.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNewWeek(week);
                          setShowAddModal(true);
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Problem to Week {week}
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100 dark:divide-gray-800/80">
                      {problems.map((problem) => {
                        const myEntry = memberProgress[problem.id];
                        const myStatus: ProblemStatus = myEntry?.status ?? 'todo';
                        const hasMyNote = Boolean(myEntry?.note.trim());
                        const hasMyCode = Boolean(myEntry?.code.trim());

                        const otherSolvers = SQUAD_MEMBERS.filter((m) => {
                          const ent = membersData[m.id]?.problems[problem.id];
                          return (
                            ent?.status === 'solved' ||
                            Boolean(ent?.note.trim() || ent?.code.trim())
                          );
                        });

                        const diffBadge =
                          problem.difficulty === 'Easy'
                            ? 'text-emerald-700 border-emerald-200 bg-emerald-50 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : problem.difficulty === 'Hard'
                              ? 'text-rose-700 border-rose-200 bg-rose-50 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300'
                              : 'text-amber-700 border-amber-200 bg-amber-50 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300';

                        return (
                          <div
                            key={problem.id}
                            className={`flex flex-col gap-3 px-5 py-3 transition last:rounded-b-xl hover:bg-gray-50/90 dark:hover:bg-gray-800/40 sm:flex-row sm:items-center sm:justify-between ${
                              myStatus === 'solved' ? 'bg-emerald-50/35 dark:bg-emerald-500/[0.06]' : ''
                            }`}
                          >
                            {/* Left: Index + Title + Link */}
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                              <span className="mt-0.5 w-6 shrink-0 font-mono text-xs text-gray-400 dark:text-gray-500">
                                {String(problem.order).padStart(2, '0')}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => onSelectProblem(problem)}
                                    className="truncate text-left text-sm font-medium text-gray-900 transition hover:text-blue-600 dark:text-gray-100 dark:hover:text-blue-400"
                                  >
                                    {problem.title}
                                  </button>

                                  <span className="rounded border border-gray-200 bg-gray-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-700 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300">
                                    {problem.sourceLabel}
                                  </span>

                                  {problem.difficulty && (
                                    <span
                                      className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${diffBadge}`}
                                    >
                                      {problem.difficulty}
                                    </span>
                                  )}

                                  {problem.url && (
                                    <a
                                      href={problem.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      title="Open problem link"
                                      className="inline-flex items-center text-gray-400 transition hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400"
                                    >
                                      <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Right: Matrix OR Status + Hover Note/Code + Open Screen */}
                            {viewMode === 'matrix' ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {SQUAD_MEMBERS.map((m) => {
                                  const ent = membersData[m.id]?.problems[problem.id];
                                  const solved = ent?.status === 'solved';
                                  const hasExtras = Boolean(ent?.note.trim() || ent?.code.trim());
                                  return (
                                    <button
                                      key={m.id}
                                      type="button"
                                      onClick={() => {
                                        if (m.id === activeMember) {
                                          void onUpdateProblem(
                                            m.id,
                                            problem.id,
                                            { status: solved ? 'todo' : 'solved' },
                                            problem.title
                                          );
                                        } else {
                                          onSelectProblem(problem);
                                        }
                                      }}
                                      onMouseEnter={(e) => ent && showHover(e, problem.title, m.id, ent)}
                                      onMouseLeave={() => setHoverPreview(null)}
                                      title={`${m.name}: ${solved ? 'Solved' : 'Todo'}${
                                        hasExtras ? ' (hover to preview note/code)' : ''
                                      }`}
                                      className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition ${
                                        solved
                                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                                          : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-400 dark:hover:border-gray-600'
                                      }`}
                                    >
                                      <span>{m.initials}</span>
                                      {hasExtras && <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center gap-2">
                                {otherSolvers.length > 0 && (
                                  <div className="flex items-center -space-x-1 pr-1">
                                    {otherSolvers.map((m) => {
                                      const ent = membersData[m.id]?.problems[problem.id];
                                      if (!ent) return null;
                                      const hasContent = Boolean(ent.note.trim() || ent.code.trim());
                                      return (
                                        <button
                                          key={m.id}
                                          type="button"
                                          onClick={() => onSelectProblem(problem)}
                                          onMouseEnter={(e) => showHover(e, problem.title, m.id, ent)}
                                          onMouseLeave={() => setHoverPreview(null)}
                                          title={`${m.name} (${ent.status})${
                                            hasContent ? ' — hover for note/code' : ''
                                          }`}
                                          className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-bold ring-2 ring-white transition hover:z-10 hover:scale-110 dark:ring-[#161b22] ${
                                            hasContent
                                              ? `${m.accentBg} ${m.accentText} ${m.accentBorder}`
                                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                                          }`}
                                        >
                                          {m.initials}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}

                                {(hasMyNote || hasMyCode) && myEntry ? (
                                  <button
                                    type="button"
                                    onClick={() => onSelectProblem(problem)}
                                    onMouseEnter={(e) => showHover(e, problem.title, activeMember, myEntry)}
                                    onMouseLeave={() => setHoverPreview(null)}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-xs font-medium text-blue-700 shadow-2xs transition hover:bg-blue-100 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
                                  >
                                    {hasMyNote && <FileText className="h-3.5 w-3.5" />}
                                    {hasMyCode && <Code2 className="h-3.5 w-3.5" />}
                                    <span>
                                      {hasMyNote && hasMyCode
                                        ? 'Note & Code'
                                        : hasMyCode
                                          ? myEntry.language || 'Code'
                                          : 'Note'}
                                    </span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => onSelectProblem(problem)}
                                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-600 shadow-2xs transition hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300 dark:hover:border-gray-600 dark:hover:bg-[#1f2630] dark:hover:text-white"
                                  >
                                    + Note / Code
                                  </button>
                                )}

                                <SelectMenu
                                  ariaLabel={`Status for ${problem.title}`}
                                  value={myStatus}
                                  options={PROBLEM_STATUS_OPTIONS}
                                  align="right"
                                  onChange={(next) =>
                                    void onUpdateProblem(
                                      activeMember,
                                      problem.id,
                                      { status: next },
                                      problem.title
                                    )
                                  }
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Floating Hover Preview Tooltip */}
      {hoverPreview && (
        <div
          style={{
            left: `${hoverPreview.x}px`,
            ...(hoverPreview.y < 0
              ? { bottom: `${window.innerHeight + hoverPreview.y}px` }
              : { top: `${hoverPreview.y}px` }),
          }}
          className="pointer-events-none fixed z-50 w-[380px] max-w-[calc(100vw-2rem)] rounded-xl border border-gray-200 bg-white p-3.5 shadow-xl dark:border-gray-700 dark:bg-[#161b22]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2 dark:border-gray-800">
            <span className="truncate text-xs font-bold text-gray-900 dark:text-gray-100">
              {hoverPreview.problemTitle}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-200">
              <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              {hoverPreview.memberName}
            </span>
          </div>

          {hoverPreview.entry.note.trim() && (
            <div className="mt-2.5">
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                Note
              </div>
              <p className="line-clamp-4 whitespace-pre-wrap text-xs leading-relaxed text-gray-700 dark:text-gray-300">
                {hoverPreview.entry.note}
              </p>
            </div>
          )}

          {hoverPreview.entry.code.trim() && (
            <div className="mt-2.5">
              <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                <span>Code</span>
                {hoverPreview.entry.language && (
                  <span className="font-mono text-gray-600 dark:text-gray-300">{hoverPreview.entry.language}</span>
                )}
              </div>
              <pre className="max-h-36 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 p-2 font-mono text-[11px] leading-snug text-gray-800 dark:border-gray-800 dark:bg-[#0d1117] dark:text-gray-200">
                {hoverPreview.entry.code.split('\n').slice(0, 10).join('\n')}
              </pre>
            </div>
          )}

          <div className="mt-2 text-[10px] text-blue-600 dark:text-blue-400">
            Click to open full Note &amp; Code editor
          </div>
        </div>
      )}

      {/* Add Custom Problem Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
        >
          <form
            onSubmit={handleCreateProblem}
            className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-[#161b22]"
          >
            <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-gray-800">
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                Add Problem to {activeSheet}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Week #</label>
                  <input
                    type="number"
                    min={1}
                    max={52}
                    value={newWeek}
                    onChange={(e) => setNewWeek(Number(e.target.value) || 1)}
                    className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Difficulty</label>
                  <SelectMenu
                    ariaLabel="Problem difficulty"
                    value={newDiff}
                    options={DIFFICULTY_OPTIONS}
                    onChange={setNewDiff}
                    fullWidth
                    size="md"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                  Week Topic (if creating a new week)
                </label>
                <input
                  type="text"
                  value={newWeekTopic}
                  onChange={(e) => setNewWeekTopic(e.target.value)}
                  placeholder="e.g. Graphs & Shortest Path"
                  className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Problem Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. LRU Cache"
                  className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Tag / Source</label>
                  <input
                    type="text"
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    placeholder="LC 146"
                    className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Problem URL</label>
                  <input
                    type="url"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://leetcode.com/problems/..."
                    className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-9 rounded-lg px-3 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={adding}
                className="h-9 rounded-lg bg-gray-900 px-4 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-50 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
              >
                {adding ? 'Adding...' : 'Add & Sync'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
