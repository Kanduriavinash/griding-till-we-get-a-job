import { useCallback, useEffect, useRef, useState } from 'react';
import { SQUAD_MEMBERS } from '../constants/squad';
import {
  clearAllPendingCache,
  fetchGitHubFile,
  fetchStaticBundleFile,
  getPendingPaths,
  loadGitHubConfig,
  markPathPending,
  putGitHubFileWithMerge,
  readLocalCache,
  saveGitHubConfig,
  writeDevDiskFile,
  writeLocalCache,
} from '../services/githubSync';
import type {
  CustomRoadmapsData,
  DsaCatalog,
  DsaProblem,
  GitHubSyncConfig,
  LearningNote,
  LearningNotesData,
  MemberProblemEntry,
  MemberProgressData,
  ProblemStatus,
  ProjectItem,
  ProjectsData,
  RoadmapDefinition,
  RoadmapNodeProgress,
  SquadMemberId,
  SyncState,
} from '../types';

const ACTIVE_MEMBER_KEY = 'grinding_squad_active_member_v1';

const PATH_DSA = 'public/data/dsa-problems.json';
const PATH_PROJECTS = 'public/data/projects.json';
const PATH_LEARNING = 'public/data/learning-notes.json';
const PATH_CUSTOM_ROADMAPS = 'public/data/custom-roadmaps.json';
const memberRepoPath = (id: SquadMemberId) => `public/data/members/${id}.json`;

function emptyMemberData(id: SquadMemberId): MemberProgressData {
  return {
    memberId: id,
    updatedAt: new Date(0).toISOString(),
    problems: {},
    learnedNoteIds: [],
    roadmapProgress: {},
  };
}

function mergeMemberProgress(remote: MemberProgressData, local: MemberProgressData): MemberProgressData {
  const mergedProblems: Record<string, MemberProblemEntry> = { ...remote.problems };
  for (const [pid, localEntry] of Object.entries(local.problems)) {
    const remoteEntry = mergedProblems[pid];
    if (!remoteEntry || localEntry.updatedAt >= remoteEntry.updatedAt) {
      mergedProblems[pid] = localEntry;
    }
  }
  const mergedRoadmapProgress: Record<string, RoadmapNodeProgress> = {
    ...(remote.roadmapProgress || {}),
  };
  for (const [key, localEntry] of Object.entries(local.roadmapProgress || {})) {
    const remoteEntry = mergedRoadmapProgress[key];
    if (!remoteEntry || localEntry.updatedAt >= remoteEntry.updatedAt) {
      mergedRoadmapProgress[key] = localEntry;
    }
  }
  const learnedSet = new Set([...(remote.learnedNoteIds || []), ...(local.learnedNoteIds || [])]);
  return {
    memberId: local.memberId,
    updatedAt: local.updatedAt >= remote.updatedAt ? local.updatedAt : remote.updatedAt,
    problems: mergedProblems,
    learnedNoteIds: [...learnedSet],
    roadmapProgress: mergedRoadmapProgress,
  };
}

function mergeCustomRoadmaps(remote: CustomRoadmapsData, local: CustomRoadmapsData): CustomRoadmapsData {
  const map = new Map<string, RoadmapDefinition>();
  for (const r of remote.roadmaps) map.set(r.id, r);
  for (const r of local.roadmaps) {
    const prev = map.get(r.id);
    if (!prev || (r.updatedAt || '') >= (prev.updatedAt || '')) {
      map.set(r.id, r);
    }
  }
  return {
    version: Math.max(remote.version, local.version),
    updatedAt: new Date().toISOString(),
    roadmaps: [...map.values()],
  };
}

function mergeLearningNotes(remote: LearningNotesData, local: LearningNotesData): LearningNotesData {
  const map = new Map<string, LearningNote>();
  for (const n of remote.notes) map.set(n.id, n);
  for (const n of local.notes) {
    const prev = map.get(n.id);
    if (!prev || n.updatedAt >= prev.updatedAt) {
      map.set(n.id, n);
    }
  }
  const notes = [...map.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return {
    version: Math.max(remote.version, local.version),
    updatedAt: new Date().toISOString(),
    notes,
  };
}

function mergeProjects(remote: ProjectsData, local: ProjectsData): ProjectsData {
  const map = new Map<string, ProjectItem>();
  for (const p of remote.projects) map.set(p.id, p);
  for (const p of local.projects) {
    const prev = map.get(p.id);
    if (!prev || p.updatedAt >= prev.updatedAt) {
      map.set(p.id, p);
    }
  }
  const projects = [...map.values()].sort((a, b) => a.week - b.week);
  return {
    version: Math.max(remote.version, local.version),
    updatedAt: new Date().toISOString(),
    projects,
  };
}

function mergeDsaCatalog(remote: DsaCatalog, local: DsaCatalog): DsaCatalog {
  const probMap = new Map<string, DsaProblem>();
  for (const p of remote.problems) probMap.set(p.id, p);
  for (const p of local.problems) probMap.set(p.id, p);
  return {
    version: Math.max(remote.version, local.version),
    updatedAt: new Date().toISOString(),
    topics: local.topics.length >= remote.topics.length ? local.topics : remote.topics,
    problems: [...probMap.values()],
  };
}

export function useSquadStore() {
  const [activeMember, setActiveMemberState] = useState<SquadMemberId>(() => {
    const saved = localStorage.getItem(ACTIVE_MEMBER_KEY) as SquadMemberId | null;
    return SQUAD_MEMBERS.some((m) => m.id === saved) ? (saved as SquadMemberId) : 'avinash';
  });

  const [githubConfig, setGithubConfigState] = useState<GitHubSyncConfig>(() => loadGitHubConfig());
  const [syncState, setSyncState] = useState<SyncState>({
    status: 'idle',
    message: 'Loading squad data...',
  });
  const [pendingCount, setPendingCount] = useState<number>(() => getPendingPaths().length);

  const [catalog, setCatalog] = useState<DsaCatalog>({
    version: 1,
    updatedAt: '',
    topics: [],
    problems: [],
  });
  const [projectsData, setProjectsData] = useState<ProjectsData>({
    version: 1,
    updatedAt: '',
    projects: [],
  });
  const [learningData, setLearningData] = useState<LearningNotesData>({
    version: 1,
    updatedAt: '',
    notes: [],
  });
  const [customRoadmapsData, setCustomRoadmapsData] = useState<CustomRoadmapsData>({
    version: 1,
    updatedAt: '',
    roadmaps: [],
  });
  const [membersData, setMembersData] = useState<Record<SquadMemberId, MemberProgressData>>(() => {
    const init = {} as Record<SquadMemberId, MemberProgressData>;
    for (const m of SQUAD_MEMBERS) {
      init[m.id] = emptyMemberData(m.id);
    }
    return init;
  });
  const [isLoading, setIsLoading] = useState(true);

  const configRef = useRef(githubConfig);
  configRef.current = githubConfig;

  const catalogRef = useRef(catalog);
  catalogRef.current = catalog;
  const projectsRef = useRef(projectsData);
  projectsRef.current = projectsData;
  const learningRef = useRef(learningData);
  learningRef.current = learningData;
  const customRoadmapsRef = useRef(customRoadmapsData);
  customRoadmapsRef.current = customRoadmapsData;
  const membersRef = useRef(membersData);
  membersRef.current = membersData;

  const setActiveMember = useCallback((id: SquadMemberId) => {
    setActiveMemberState(id);
    localStorage.setItem(ACTIVE_MEMBER_KEY, id);
  }, []);

  const updateGitHubConfig = useCallback((next: GitHubSyncConfig) => {
    setGithubConfigState(next);
    configRef.current = next;
    saveGitHubConfig(next);
  }, []);

  const refreshFromRemote = useCallback(async (preferGitHub = true) => {
    const cfg = configRef.current;
    setSyncState((prev) => ({
      status: 'syncing',
      message: cfg.token ? 'Syncing latest from GitHub...' : 'Refreshing squad workspace...',
      lastSyncedAt: prev.lastSyncedAt,
    }));

    const loadOne = async <T,>(
      repoPath: string,
      publicRelPath: string,
      fallback: T,
      mergeFn?: (remote: T, local: T) => T
    ): Promise<{ data: T; fromGitHub: boolean }> => {
      const cached = readLocalCache<T>(repoPath);
      const pending = new Set(getPendingPaths());

      // Load bundled local baseline first if no cache
      let bundled: T | null = null;
      try {
        bundled = await fetchStaticBundleFile<T>(publicRelPath);
      } catch {
        bundled = null;
      }

      if (preferGitHub && (cfg.token || !import.meta.env.DEV)) {
        try {
          const remote = await fetchGitHubFile<T>(cfg, repoPath);
          const resolved =
            pending.has(repoPath) && cached && mergeFn ? mergeFn(remote.data, cached) : remote.data;
          writeLocalCache(repoPath, resolved);
          return { data: resolved, fromGitHub: true };
        } catch {
          // Fall through cleanly to bundled / cached data
        }
      }

      if (pending.has(repoPath) && cached) {
        return { data: cached, fromGitHub: false };
      }
      if (bundled) {
        const resolved = cached && pending.has(repoPath) && mergeFn ? mergeFn(bundled, cached) : bundled;
        writeLocalCache(repoPath, resolved);
        return { data: resolved, fromGitHub: false };
      }
      return { data: cached ?? fallback, fromGitHub: false };
    };

    try {
      const [dsaRes, projRes, learnRes, customRmRes, ...memberResults] = await Promise.all([
        loadOne<DsaCatalog>(PATH_DSA, 'data/dsa-problems.json', { version: 1, updatedAt: '', topics: [], problems: [] }, mergeDsaCatalog),
        loadOne<ProjectsData>(PATH_PROJECTS, 'data/projects.json', { version: 1, updatedAt: '', projects: [] }, mergeProjects),
        loadOne<LearningNotesData>(PATH_LEARNING, 'data/learning-notes.json', { version: 1, updatedAt: '', notes: [] }, mergeLearningNotes),
        loadOne<CustomRoadmapsData>(PATH_CUSTOM_ROADMAPS, 'data/custom-roadmaps.json', { version: 1, updatedAt: '', roadmaps: [] }, mergeCustomRoadmaps),
        ...SQUAD_MEMBERS.map((m) =>
          loadOne<MemberProgressData>(
            memberRepoPath(m.id),
            `data/members/${m.id}.json`,
            emptyMemberData(m.id),
            mergeMemberProgress
          )
        ),
      ]);

      setCatalog(dsaRes.data);
      setProjectsData(projRes.data);
      setLearningData(learnRes.data);
      setCustomRoadmapsData(customRmRes.data);

      const nextMembers = {} as Record<SquadMemberId, MemberProgressData>;
      SQUAD_MEMBERS.forEach((m, idx) => {
        nextMembers[m.id] = memberResults[idx].data;
      });
      setMembersData(nextMembers);

      const anyGitHub =
        dsaRes.fromGitHub ||
        projRes.fromGitHub ||
        learnRes.fromGitHub ||
        customRmRes.fromGitHub ||
        memberResults.some((r) => r.fromGitHub);

      const now = new Date().toISOString();
      if (cfg.token && anyGitHub) {
        setSyncState({
          status: 'synced',
          message: 'Synced with GitHub',
          lastSyncedAt: now,
        });
      } else if (!cfg.token) {
        setSyncState({
          status: 'local_only',
          message: anyGitHub
            ? 'Live read from GitHub (connect token to auto-push edits)'
            : 'Local mode (connect GitHub token to auto-sync across squad)',
          lastSyncedAt: now,
        });
      } else {
        setSyncState({
          status: 'local_only',
          message: 'Loaded local workspace cache',
          lastSyncedAt: now,
        });
      }
    } catch (err) {
      setSyncState({
        status: 'error',
        message: (err as Error).message || 'Failed to load data',
      });
    } finally {
      setPendingCount(getPendingPaths().length);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshFromRemote(true);
  }, [refreshFromRemote]);

  const persistFile = useCallback(
    async <T,>(
      repoPath: string,
      data: T,
      commitMessage: string,
      mergeFn?: (remote: T, local: T) => T
    ): Promise<T> => {
      writeLocalCache(repoPath, data);
      await writeDevDiskFile(repoPath, data);

      const cfg = configRef.current;
      if (!cfg.token || !cfg.autoSync) {
        markPathPending(repoPath, true);
        setPendingCount(getPendingPaths().length);
        setSyncState((prev) => ({
          status: 'local_only',
          message: cfg.token
            ? 'Auto-sync paused — saved locally'
            : 'Saved locally (connect GitHub token to sync)',
          lastSyncedAt: prev.lastSyncedAt,
        }));
        return data;
      }

      setSyncState((prev) => ({
        status: 'syncing',
        message: 'Syncing to GitHub...',
        lastSyncedAt: prev.lastSyncedAt,
      }));

      try {
        const result = await putGitHubFileWithMerge(cfg, repoPath, data, commitMessage, mergeFn);
        setPendingCount(getPendingPaths().length);
        setSyncState({
          status: 'synced',
          message: 'Synced to GitHub',
          lastSyncedAt: new Date().toISOString(),
        });
        return result.syncedData;
      } catch (err) {
        markPathPending(repoPath, true);
        setPendingCount(getPendingPaths().length);
        setSyncState((prev) => ({
          status: 'error',
          message: (err as Error).message || 'GitHub sync failed (saved locally)',
          lastSyncedAt: prev.lastSyncedAt,
        }));
        return data;
      }
    },
    []
  );

  // Push any pending locally-cached files once user connects a token.
  const pushAllPending = useCallback(async () => {
    const cfg = configRef.current;
    if (!cfg.token) return;
    const pending = getPendingPaths();
    if (pending.length === 0) {
      await refreshFromRemote(true);
      return;
    }

    setSyncState((prev) => ({
      status: 'syncing',
      message: `Pushing ${pending.length} pending update(s) to GitHub...`,
      lastSyncedAt: prev.lastSyncedAt,
    }));

    try {
      for (const path of pending) {
        const cached = readLocalCache(path);
        if (!cached) {
          markPathPending(path, false);
          continue;
        }
        if (path === PATH_LEARNING) {
          const synced = await putGitHubFileWithMerge(
            cfg,
            path,
            cached as LearningNotesData,
            'chore(learning): sync squad learning notes',
            mergeLearningNotes
          );
          setLearningData(synced.syncedData);
        } else if (path === PATH_PROJECTS) {
          const synced = await putGitHubFileWithMerge(
            cfg,
            path,
            cached as ProjectsData,
            'chore(projects): sync weekly projects',
            mergeProjects
          );
          setProjectsData(synced.syncedData);
        } else if (path === PATH_DSA) {
          const synced = await putGitHubFileWithMerge(
            cfg,
            path,
            cached as DsaCatalog,
            'chore(dsa): sync custom DSA problems',
            mergeDsaCatalog
          );
          setCatalog(synced.syncedData);
        } else if (path === PATH_CUSTOM_ROADMAPS) {
          const synced = await putGitHubFileWithMerge(
            cfg,
            path,
            cached as CustomRoadmapsData,
            'chore(roadmaps): sync custom roadmaps',
            mergeCustomRoadmaps
          );
          setCustomRoadmapsData(synced.syncedData);
        } else if (path.startsWith('public/data/members/')) {
          const id = path.split('/').pop()?.replace('.json', '') as SquadMemberId;
          const synced = await putGitHubFileWithMerge(
            cfg,
            path,
            cached as MemberProgressData,
            `chore(dsa): sync ${id} progress`,
            mergeMemberProgress
          );
          setMembersData((prev) => ({ ...prev, [id]: synced.syncedData }));
        }
      }
      setPendingCount(getPendingPaths().length);
      setSyncState({
        status: 'synced',
        message: 'All pending changes synced to GitHub',
        lastSyncedAt: new Date().toISOString(),
      });
    } catch (err) {
      setSyncState((prev) => ({
        status: 'error',
        message: (err as Error).message || 'Failed pushing pending updates',
        lastSyncedAt: prev.lastSyncedAt,
      }));
    }
  }, [refreshFromRemote]);

  // --- DSA Actions ---
  const updateMemberProblem = useCallback(
    async (
      memberId: SquadMemberId,
      problemId: string,
      patch: Partial<MemberProblemEntry>,
      problemTitle?: string
    ) => {
      const now = new Date().toISOString();
      const current = membersRef.current[memberId] ?? emptyMemberData(memberId);
      const existing: MemberProblemEntry = current.problems[problemId] ?? {
        status: 'todo',
        note: '',
        code: '',
        language: '',
        updatedAt: now,
      };
      const nextStatus: ProblemStatus = patch.status ?? existing.status;
      const nextEntry: MemberProblemEntry = {
        ...existing,
        ...patch,
        status: nextStatus,
        solvedAt: nextStatus === 'solved' ? existing.solvedAt ?? now : undefined,
        updatedAt: now,
      };
      const updatedMember: MemberProgressData = {
        ...current,
        updatedAt: now,
        problems: {
          ...current.problems,
          [problemId]: nextEntry,
        },
      };

      const nextMembersMap = { ...membersRef.current, [memberId]: updatedMember };
      membersRef.current = nextMembersMap;
      setMembersData(nextMembersMap);

      const label = problemTitle ? `${problemTitle} (${problemId})` : problemId;
      const actionVerb = patch.status === 'solved' ? 'solve' : 'update';
      const synced = await persistFile(
        memberRepoPath(memberId),
        updatedMember,
        `dsa(${memberId}): ${actionVerb} ${label}`,
        mergeMemberProgress
      );
      setMembersData((prev) => {
        const merged = { ...prev, [memberId]: synced };
        membersRef.current = merged;
        return merged;
      });
    },
    [persistFile]
  );

  const addCustomDsaProblem = useCallback(
    async (input: {
      sheet: DsaProblem['sheet'];
      week: number;
      title: string;
      sourceLabel: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      url: string;
      weekTopic?: string;
    }) => {
      const now = new Date().toISOString();
      const prev = catalogRef.current;
      const existingInWeek = prev.problems.filter(
        (p) => p.sheet === input.sheet && p.week === input.week
      );
      const nextOrder = existingInWeek.length + 1;
      const newProblem: DsaProblem = {
        id: `custom-${Date.now().toString(36)}`,
        sheet: input.sheet,
        week: input.week,
        order: nextOrder,
        title: input.title.trim(),
        sourceLabel: input.sourceLabel.trim() || 'Custom',
        difficulty: input.difficulty,
        url: input.url.trim(),
        isCustom: true,
      };

      const hasTopic = prev.topics.some(
        (t) => t.sheet === input.sheet && t.week === input.week
      );
      const nextTopics = hasTopic
        ? prev.topics
        : [
            ...prev.topics,
            {
              sheet: input.sheet,
              week: input.week,
              topic: input.weekTopic?.trim() || `Week ${input.week} Practice`,
            },
          ];

      const updatedCatalog: DsaCatalog = {
        ...prev,
        updatedAt: now,
        topics: nextTopics,
        problems: [...prev.problems, newProblem],
      };

      catalogRef.current = updatedCatalog;
      setCatalog(updatedCatalog);

      const synced = await persistFile(
        PATH_DSA,
        updatedCatalog,
        `dsa: add custom problem ${input.title}`,
        mergeDsaCatalog
      );
      catalogRef.current = synced;
      setCatalog(synced);
    },
    [persistFile]
  );

  // --- Project Actions ---
  const saveProject = useCallback(
    async (project: ProjectItem) => {
      const now = new Date().toISOString();
      const prev = projectsRef.current;
      const exists = prev.projects.some((p) => p.id === project.id);
      const nextList = exists
        ? prev.projects.map((p) => (p.id === project.id ? { ...project, updatedAt: now } : p))
        : [...prev.projects, { ...project, updatedAt: now }];
      nextList.sort((a, b) => a.week - b.week);
      const updatedProjects: ProjectsData = {
        ...prev,
        updatedAt: now,
        projects: nextList,
      };

      projectsRef.current = updatedProjects;
      setProjectsData(updatedProjects);

      const synced = await persistFile(
        PATH_PROJECTS,
        updatedProjects,
        `projects: update Week ${project.week} - ${project.title}`,
        mergeProjects
      );
      projectsRef.current = synced;
      setProjectsData(synced);
    },
    [persistFile]
  );

  // --- Learning Lab (Track 3 Text Editor) Actions ---
  const saveLearningNote = useCallback(
    async (note: LearningNote) => {
      const now = new Date().toISOString();
      const prev = learningRef.current;
      const exists = prev.notes.some((n) => n.id === note.id);
      const stamped: LearningNote = {
        ...note,
        updatedBy: activeMember,
        updatedAt: now,
      };
      const nextNotes = exists
        ? prev.notes.map((n) => (n.id === note.id ? stamped : n))
        : [stamped, ...prev.notes];
      const updatedLearning: LearningNotesData = {
        ...prev,
        updatedAt: now,
        notes: nextNotes,
      };

      learningRef.current = updatedLearning;
      setLearningData(updatedLearning);

      const synced = await persistFile(
        PATH_LEARNING,
        updatedLearning,
        `learning(${activeMember}): update "${note.title}"`,
        mergeLearningNotes
      );
      learningRef.current = synced;
      setLearningData(synced);
    },
    [activeMember, persistFile]
  );

  const deleteLearningNote = useCallback(
    async (noteId: string, title: string) => {
      const now = new Date().toISOString();
      const prev = learningRef.current;
      const updatedLearning: LearningNotesData = {
        ...prev,
        updatedAt: now,
        notes: prev.notes.filter((n) => n.id !== noteId),
      };

      learningRef.current = updatedLearning;
      setLearningData(updatedLearning);

      const synced = await persistFile(
        PATH_LEARNING,
        updatedLearning,
        `learning(${activeMember}): remove "${title}"`
      );
      learningRef.current = synced;
      setLearningData(synced);
    },
    [activeMember, persistFile]
  );

  const toggleNoteLearned = useCallback(
    async (memberId: SquadMemberId, noteId: string) => {
      const now = new Date().toISOString();
      const current = membersRef.current[memberId] ?? emptyMemberData(memberId);
      const existing = new Set(current.learnedNoteIds || []);
      if (existing.has(noteId)) {
        existing.delete(noteId);
      } else {
        existing.add(noteId);
      }
      const updatedMember: MemberProgressData = {
        ...current,
        updatedAt: now,
        learnedNoteIds: [...existing],
      };

      const nextMembersMap = { ...membersRef.current, [memberId]: updatedMember };
      membersRef.current = nextMembersMap;
      setMembersData(nextMembersMap);

      const synced = await persistFile(
        memberRepoPath(memberId),
        updatedMember,
        `learning(${memberId}): toggle topic progress`,
        mergeMemberProgress
      );
      setMembersData((prev) => {
        const merged = { ...prev, [memberId]: synced };
        membersRef.current = merged;
        return merged;
      });
    },
    [persistFile]
  );

  const updateMemberRoadmapNode = useCallback(
    async (
      memberId: SquadMemberId,
      roadmapId: string,
      nodeId: string,
      patch: Partial<RoadmapNodeProgress>,
      nodeTitle?: string
    ) => {
      const now = new Date().toISOString();
      const key = `${roadmapId}::${nodeId}`;
      const current = membersRef.current[memberId] ?? emptyMemberData(memberId);
      const currentMap = current.roadmapProgress ?? {};
      const existing: RoadmapNodeProgress = currentMap[key] ?? {
        status: 'pending',
        note: '',
        updatedAt: now,
      };
      const nextEntry: RoadmapNodeProgress = {
        ...existing,
        ...patch,
        updatedAt: now,
      };
      const updatedMember: MemberProgressData = {
        ...current,
        updatedAt: now,
        roadmapProgress: {
          ...currentMap,
          [key]: nextEntry,
        },
      };

      const nextMembersMap = { ...membersRef.current, [memberId]: updatedMember };
      membersRef.current = nextMembersMap;
      setMembersData(nextMembersMap);

      const label = nodeTitle ? `${roadmapId}/${nodeTitle}` : key;
      const synced = await persistFile(
        memberRepoPath(memberId),
        updatedMember,
        `roadmap(${memberId}): ${nextEntry.status} ${label}`,
        mergeMemberProgress
      );
      setMembersData((prev) => {
        const merged = { ...prev, [memberId]: synced };
        membersRef.current = merged;
        return merged;
      });
    },
    [persistFile]
  );

  const saveCustomRoadmap = useCallback(
    async (roadmap: RoadmapDefinition) => {
      const now = new Date().toISOString();
      const prev = customRoadmapsRef.current;
      const exists = prev.roadmaps.some((r) => r.id === roadmap.id);
      const stamped: RoadmapDefinition = {
        ...roadmap,
        isCustom: true,
        updatedAt: now,
      };
      const nextList = exists
        ? prev.roadmaps.map((r) => (r.id === roadmap.id ? stamped : r))
        : [...prev.roadmaps, stamped];
      const updated: CustomRoadmapsData = {
        ...prev,
        updatedAt: now,
        roadmaps: nextList,
      };

      customRoadmapsRef.current = updated;
      setCustomRoadmapsData(updated);

      const synced = await persistFile(
        PATH_CUSTOM_ROADMAPS,
        updated,
        `roadmap: save custom "${roadmap.title}"`,
        mergeCustomRoadmaps
      );
      customRoadmapsRef.current = synced;
      setCustomRoadmapsData(synced);
    },
    [persistFile]
  );

  const deleteCustomRoadmap = useCallback(
    async (roadmapId: string, title: string) => {
      const now = new Date().toISOString();
      const prev = customRoadmapsRef.current;
      const updated: CustomRoadmapsData = {
        ...prev,
        updatedAt: now,
        roadmaps: prev.roadmaps.filter((r) => r.id !== roadmapId),
      };

      customRoadmapsRef.current = updated;
      setCustomRoadmapsData(updated);

      const synced = await persistFile(
        PATH_CUSTOM_ROADMAPS,
        updated,
        `roadmap: delete custom "${title}"`
      );
      customRoadmapsRef.current = synced;
      setCustomRoadmapsData(synced);
    },
    [persistFile]
  );

  const clearPendingChanges = useCallback(async () => {
    clearAllPendingCache();
    setPendingCount(0);
    await refreshFromRemote(true);
  }, [refreshFromRemote]);

  return {
    activeMember,
    setActiveMember,
    githubConfig,
    updateGitHubConfig,
    syncState,
    pendingCount,
    isLoading,
    catalog,
    projectsData,
    learningData,
    customRoadmapsData,
    membersData,
    refreshFromRemote,
    pushAllPending,
    clearPendingChanges,
    updateMemberProblem,
    addCustomDsaProblem,
    saveProject,
    saveLearningNote,
    deleteLearningNote,
    toggleNoteLearned,
    updateMemberRoadmapNode,
    saveCustomRoadmap,
    deleteCustomRoadmap,
  };
}
