import { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  FolderGit2,
  Map as MapIcon,
  Users,
} from 'lucide-react';
import { MEMBER_MAP, SQUAD_MEMBERS } from '../constants/squad';
import { BUILTIN_ROADMAPS } from '../data/roadmaps';
import type {
  CustomRoadmapsData,
  DashboardTab,
  DsaCatalog,
  DsaProblem,
  LearningNotesData,
  MemberProgressData,
  ProjectsData,
  SquadMemberId,
} from '../types';
import { LlmLoadingCard } from './LlmLoadingCard';

interface OverviewViewProps {
  catalog: DsaCatalog;
  projectsData: ProjectsData;
  learningData: LearningNotesData;
  customRoadmapsData: CustomRoadmapsData;
  membersData: Record<SquadMemberId, MemberProgressData>;
  activeMember: SquadMemberId;
  onSelectMember: (id: SquadMemberId) => void;
  onNavigateTab: (tab: DashboardTab) => void;
  onOpenRoadmap: (roadmapId: string) => void;
  onSelectProblem: (problem: DsaProblem) => void;
}

export function OverviewView({
  catalog,
  projectsData,
  learningData,
  customRoadmapsData,
  membersData,
  activeMember,
  onSelectMember,
  onNavigateTab,
  onOpenRoadmap,
  onSelectProblem,
}: OverviewViewProps) {
  const beginnerTotal = useMemo(
    () => catalog.problems.filter((p) => p.sheet === 'Beginner').length,
    [catalog.problems]
  );
  const intermediateTotal = useMemo(
    () => catalog.problems.filter((p) => p.sheet === 'Intermediate').length,
    [catalog.problems]
  );
  const totalProblems = catalog.problems.length;

  const problemMap = useMemo(() => {
    const map = new Map<string, DsaProblem>();
    for (const p of catalog.problems) map.set(p.id, p);
    return map;
  }, [catalog.problems]);

  const memberSummaries = useMemo(() => {
    return SQUAD_MEMBERS.map((member) => {
      const data = membersData[member.id];
      const entries = Object.entries(data?.problems ?? {});
      let solvedTotal = 0;
      let solvedBeg = 0;
      let solvedInt = 0;
      let notesAndCodeCount = 0;

      for (const [pid, entry] of entries) {
        if (entry.note.trim() || entry.code.trim()) notesAndCodeCount++;
        if (entry.status === 'solved') {
          solvedTotal++;
          const prob = problemMap.get(pid);
          if (prob?.sheet === 'Beginner') solvedBeg++;
          if (prob?.sheet === 'Intermediate') solvedInt++;
        }
      }

      const learnedCount = data?.learnedNoteIds?.length ?? 0;
      return {
        member,
        solvedTotal,
        solvedBeg,
        solvedInt,
        notesAndCodeCount,
        learnedCount,
      };
    });
  }, [membersData, problemMap]);

  const activeSummary =
    memberSummaries.find((s) => s.member.id === activeMember) ?? memberSummaries[0];

  const totalCombinedSolves = memberSummaries.reduce((sum, s) => sum + s.solvedTotal, 0);

  const recentSolvedFeed = useMemo(() => {
    const events: Array<{
      memberId: SquadMemberId;
      problem: DsaProblem;
      updatedAt: string;
      hasNote: boolean;
      hasCode: boolean;
    }> = [];

    for (const m of SQUAD_MEMBERS) {
      const probs = membersData[m.id]?.problems ?? {};
      for (const [pid, entry] of Object.entries(probs)) {
        if (entry.status !== 'solved') continue;
        const problem = problemMap.get(pid);
        if (!problem) continue;
        events.push({
          memberId: m.id,
          problem,
          updatedAt: entry.solvedAt ?? entry.updatedAt,
          hasNote: Boolean(entry.note.trim()),
          hasCode: Boolean(entry.code.trim()),
        });
      }
    }

    return events.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 8);
  }, [membersData, problemMap]);

  const firstProject = projectsData.projects[0];
  const totalRoadmaps = BUILTIN_ROADMAPS.length + (customRoadmapsData.roadmaps?.length ?? 0);
  const activeRoadmapDone = Object.values(
    membersData[activeMember]?.roadmapProgress ?? {}
  ).filter((p) => p.status === 'done').length;

  return (
    <div className="space-y-6">
      {/* Top Tracks Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigateTab('dsa')}
          className="group rounded-xl border border-gray-200 bg-white p-5 text-left shadow-xs transition hover:border-gray-300 dark:border-gray-800 dark:bg-[#161b22] dark:hover:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300">
              <Code2 className="h-4 w-4 text-blue-600 dark:text-blue-400" /> Track 1 · DSA
            </span>
            <ArrowRight className="h-4 w-4 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-gray-700 dark:group-hover:text-gray-200" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-gray-900 dark:text-white">
              {activeSummary?.solvedTotal ?? 0}
            </span>
            <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
              / {totalProblems} ({activeSummary?.member.name})
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Group total solves: <strong className="text-gray-800 dark:text-gray-200">{totalCombinedSolves}</strong> ·
            Beg ({beginnerTotal}) + Int ({intermediateTotal})
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('roadmaps')}
          className="group rounded-xl border border-gray-200 bg-white p-5 text-left shadow-xs transition hover:border-gray-300 dark:border-gray-800 dark:bg-[#161b22] dark:hover:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300">
              <MapIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" /> Roadmaps
            </span>
            <ArrowRight className="h-4 w-4 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-gray-700 dark:group-hover:text-gray-200" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-gray-900 dark:text-white">
              {totalRoadmaps}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              interactive maps
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            <strong className="text-gray-800 dark:text-gray-200">{activeRoadmapDone}</strong> topics done ·{' '}
            <span
              onClick={(e) => {
                e.stopPropagation();
                onOpenRoadmap('build-llm');
              }}
              className="underline hover:text-blue-600 dark:hover:text-blue-400"
            >
              Build an LLM
            </span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('projects')}
          className="group rounded-xl border border-gray-200 bg-white p-5 text-left shadow-xs transition hover:border-gray-300 dark:border-gray-800 dark:bg-[#161b22] dark:hover:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300">
              <FolderGit2 className="h-4 w-4 text-cyan-600 dark:text-cyan-400" /> Track 2 · Projects
            </span>
            <ArrowRight className="h-4 w-4 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-gray-700 dark:group-hover:text-gray-200" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-gray-900 dark:text-white">
              {projectsData.projects.length}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">queued</span>
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Week 1: <strong className="text-gray-800 dark:text-gray-200">{firstProject?.title ?? 'Building an LLM'}</strong>
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('learning')}
          className="group rounded-xl border border-gray-200 bg-white p-5 text-left shadow-xs transition hover:border-gray-300 dark:border-gray-800 dark:bg-[#161b22] dark:hover:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300">
              <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Track 3 · Learning
            </span>
            <ArrowRight className="h-4 w-4 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-gray-700 dark:group-hover:text-gray-200" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-gray-900 dark:text-white">
              {learningData.notes.length}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">notes</span>
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            AI/LLM, OS, DBMS &amp; terminologies
          </p>
        </button>
      </div>

      {/* Featured Project #1: Building an LLM */}
      {firstProject && (
        <LlmLoadingCard
          project={firstProject}
          compact
          onOpenProjects={() => onNavigateTab('projects')}
        />
      )}

      {/* 5 Members Progress Grid */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161b22]">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-gray-100">
            <Users className="h-4 w-4 text-gray-600 dark:text-gray-400" />
            Members Progress
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Click a member card to switch your active workspace.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {memberSummaries.map(
            ({ member, solvedTotal, solvedBeg, solvedInt, notesAndCodeCount, learnedCount }) => {
              const isSelected = member.id === activeMember;
              const pct = totalProblems > 0 ? Math.round((solvedTotal / totalProblems) * 100) : 0;

              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onSelectMember(member.id)}
                  className={`rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-gray-900 bg-gray-50/70 ring-1 ring-gray-900 dark:border-gray-300 dark:bg-[#0d1117] dark:ring-gray-300'
                      : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-800 dark:bg-[#0d1117]/60 dark:hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${member.accentBg} ${member.accentText} ${member.accentBorder}`}
                    >
                      {member.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-gray-900 dark:text-gray-100">
                        <span className="truncate">{member.name}</span>
                        {isSelected && (
                          <span className="rounded bg-gray-900 px-1.5 py-0.5 text-[10px] font-medium text-white dark:bg-gray-100 dark:text-gray-900">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-gray-500 dark:text-gray-400">
                        {solvedTotal}/{totalProblems} ({pct}%)
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div
                      style={{
                        width: `${pct}%`,
                        backgroundColor: member.dotColor,
                      }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                    <span>Beg: {solvedBeg}/{beginnerTotal}</span>
                    <span>Int: {solvedInt}/{intermediateTotal}</span>
                    <span>Notes: {notesAndCodeCount}</span>
                    <span>Learned: {learnedCount}</span>
                  </div>
                </button>
              );
            }
          )}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161b22]">
        <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-gray-100">
          <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          Recent Solves
        </h2>

        {recentSolvedFeed.length === 0 ? (
          <div className="mt-3 rounded-lg border border-dashed border-gray-300 p-6 text-center text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
            No problems marked as solved yet — head over to the{' '}
            <button
              type="button"
              onClick={() => onNavigateTab('dsa')}
              className="font-semibold text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
            >
              DSA Track
            </button>{' '}
            to get started!
          </div>
        ) : (
          <div className="mt-3 divide-y divide-gray-100 dark:divide-gray-800">
            {recentSolvedFeed.map((ev) => {
              const member = MEMBER_MAP[ev.memberId];
              return (
                <button
                  key={`${ev.memberId}-${ev.problem.id}`}
                  type="button"
                  onClick={() => onSelectProblem(ev.problem)}
                  className="flex w-full flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className={`text-xs font-semibold ${member.accentText}`}>
                      {member.name}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">solved</span>
                    <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                      {ev.problem.title}
                    </span>
                    <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      {ev.problem.sheet} W{ev.problem.week}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                    {(ev.hasNote || ev.hasCode) && (
                      <span className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-700 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300">
                        {ev.hasNote && ev.hasCode ? 'Note + Code' : ev.hasCode ? 'Code' : 'Note'}
                      </span>
                    )}
                    <span>{new Date(ev.updatedAt).toLocaleDateString()}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
