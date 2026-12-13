import type { SquadMember, SquadMemberId } from '../types';

export const SQUAD_MEMBERS: SquadMember[] = [
  {
    id: 'avinash',
    name: 'Avinash',
    initials: 'AV',
    accentBg: 'bg-blue-50 dark:bg-blue-500/15',
    accentText: 'text-blue-700 dark:text-blue-300',
    accentBorder: 'border-blue-200 dark:border-blue-500/35',
    dotColor: '#2563eb',
  },
  {
    id: 'sharath',
    name: 'Sharath',
    initials: 'SH',
    accentBg: 'bg-emerald-50 dark:bg-emerald-500/15',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    accentBorder: 'border-emerald-200 dark:border-emerald-500/35',
    dotColor: '#059669',
  },
  {
    id: 'nishanth',
    name: 'Nishanth',
    initials: 'NI',
    accentBg: 'bg-amber-50 dark:bg-amber-500/15',
    accentText: 'text-amber-700 dark:text-amber-300',
    accentBorder: 'border-amber-200 dark:border-amber-500/35',
    dotColor: '#d97706',
  },
  {
    id: 'sricharan',
    name: 'Sricharan',
    initials: 'SR',
    accentBg: 'bg-cyan-50 dark:bg-cyan-500/15',
    accentText: 'text-cyan-700 dark:text-cyan-300',
    accentBorder: 'border-cyan-200 dark:border-cyan-500/35',
    dotColor: '#0891b2',
  },
  {
    id: 'rajamouli',
    name: 'Rajamouli',
    initials: 'RA',
    accentBg: 'bg-rose-50 dark:bg-rose-500/15',
    accentText: 'text-rose-700 dark:text-rose-300',
    accentBorder: 'border-rose-200 dark:border-rose-500/35',
    dotColor: '#e11d48',
  },
];

export const MEMBER_MAP: Record<SquadMemberId, SquadMember> = SQUAD_MEMBERS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<SquadMemberId, SquadMember>
);

export const DEFAULT_GITHUB_CONFIG = {
  owner: 'Kanduriavinash',
  repo: 'griding-till-we-get-a-job',
  branch: 'main',
  token: '',
  autoSync: true,
};

export const LEARNING_CATEGORIES = [
  'AI & LLM',
  'OS',
  'DBMS',
  'Terminologies',
  'Computer Networks',
  'System Design',
  'Python & Math',
];

export const LANGUAGE_SUGGESTIONS = ['Python', 'C++', 'Java', 'JavaScript', 'TypeScript', 'Go'];
