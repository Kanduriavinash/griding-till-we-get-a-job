export type SquadMemberId =
  | 'avinash'
  | 'sharath'
  | 'nishanth'
  | 'sricharan'
  | 'rajamouli';

export interface SquadMember {
  id: SquadMemberId;
  name: string;
  initials: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  dotColor: string;
}

export type DsaSheetName = 'Beginner' | 'Intermediate' | 'Advanced';

export interface DsaWeekTopic {
  sheet: DsaSheetName;
  week: number;
  topic: string;
}

export interface DsaProblem {
  id: string;
  sheet: DsaSheetName;
  week: number;
  order: number;
  title: string;
  sourceLabel: string;
  lcNumber?: number;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  url: string;
  isCustom?: boolean;
}

export interface DsaCatalog {
  version: number;
  updatedAt: string;
  topics: DsaWeekTopic[];
  problems: DsaProblem[];
}

export type ProblemStatus = 'todo' | 'solved';

export interface MemberProblemEntry {
  status: ProblemStatus;
  note: string;
  code: string;
  language: string;
  solvedAt?: string;
  updatedAt: string;
}

export type RoadmapNodeStatus = 'pending' | 'in_progress' | 'done' | 'skip';

export interface RoadmapNodeProgress {
  status: RoadmapNodeStatus;
  note: string;
  updatedAt: string;
}

export type RoadmapCategory = 'role' | 'skill' | 'project' | 'best-practice' | 'custom';

export interface RoadmapResource {
  title: string;
  url: string;
  type?: 'docs' | 'article' | 'video' | 'course';
}

export interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  kind?: 'core' | 'branch';
  keyTerms?: string[];
  resources?: RoadmapResource[];
}

export interface RoadmapStage {
  id: string;
  label?: string;
  core: RoadmapNode;
  leftBranches?: RoadmapNode[];
  rightBranches?: RoadmapNode[];
}

export interface RoadmapDefinition {
  id: string;
  title: string;
  shortTitle?: string;
  category: RoadmapCategory;
  description: string;
  badge?: string;
  officialUrl?: string;
  isCustom?: boolean;
  stages: RoadmapStage[];
  updatedAt?: string;
}

export interface CustomRoadmapsData {
  version: number;
  updatedAt: string;
  roadmaps: RoadmapDefinition[];
}

export interface MemberProgressData {
  memberId: SquadMemberId;
  updatedAt: string;
  problems: Record<string, MemberProblemEntry>;
  learnedNoteIds: string[];
  roadmapProgress?: Record<string, RoadmapNodeProgress>;
}

export type ProjectStatus = 'coming_soon' | 'in_progress' | 'completed';

export interface ProjectMilestone {
  id: string;
  text: string;
  done: boolean;
}

export interface ProjectItem {
  id: string;
  week: number;
  title: string;
  subtitle: string;
  description: string;
  status: ProjectStatus;
  techStack: string[];
  repoUrl: string;
  milestones: ProjectMilestone[];
  updatedAt: string;
}

export interface ProjectsData {
  version: number;
  updatedAt: string;
  projects: ProjectItem[];
}

export interface LearningNote {
  id: string;
  title: string;
  category: string;
  content: string;
  author: SquadMemberId;
  updatedBy: SquadMemberId;
  updatedAt: string;
}

export interface LearningNotesData {
  version: number;
  updatedAt: string;
  notes: LearningNote[];
}

export interface GitHubSyncConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
  autoSync: boolean;
}

export type SyncState =
  | { status: 'idle'; message: string; lastSyncedAt?: string }
  | { status: 'syncing'; message: string; lastSyncedAt?: string }
  | { status: 'synced'; message: string; lastSyncedAt: string }
  | { status: 'local_only'; message: string; lastSyncedAt?: string }
  | { status: 'error'; message: string; lastSyncedAt?: string };

export type DashboardTab = 'overview' | 'dsa' | 'projects' | 'learning' | 'roadmaps';
