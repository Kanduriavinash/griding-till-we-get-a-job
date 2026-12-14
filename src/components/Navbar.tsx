import {
  BookOpen,
  Cloud,
  CloudAlert,
  CloudOff,
  Code2,
  FolderGit2,
  LayoutDashboard,
  Map as MapIcon,
  Moon,
  RefreshCw,
  Sun,
} from 'lucide-react';
import { MEMBER_MAP, SQUAD_MEMBERS } from '../constants/squad';
import type { DashboardTab, SquadMemberId, SyncState } from '../types';
import { SelectMenu } from './SelectMenu';

interface NavbarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  activeMember: SquadMemberId;
  onMemberChange: (id: SquadMemberId) => void;
  syncState: SyncState;
  pendingCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onRefresh: () => void;
  onOpenSyncModal: () => void;
}

const NAV_TABS: Array<{ id: DashboardTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'dsa', label: 'DSA', icon: Code2 },
  { id: 'roadmaps', label: 'Roadmaps', icon: MapIcon },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'learning', label: 'Learning', icon: BookOpen },
];

export function Navbar({
  activeTab,
  onTabChange,
  activeMember,
  onMemberChange,
  syncState,
  pendingCount,
  theme,
  onToggleTheme,
  onRefresh,
  onOpenSyncModal,
}: NavbarProps) {
  const currentMember = MEMBER_MAP[activeMember];

  const memberOptions = SQUAD_MEMBERS.map((m) => ({
    value: m.id,
    label: m.name,
    dotColor: m.dotColor,
  }));

  const renderSyncBadge = () => {
    if (syncState.status === 'syncing') {
      return (
        <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-xs font-medium text-blue-700 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          Syncing
        </span>
      );
    }
    if (syncState.status === 'synced') {
      return (
        <span className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300">
          <Cloud className="h-3.5 w-3.5" />
          Synced
        </span>
      );
    }
    if (syncState.status === 'error') {
      return (
        <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300">
          <CloudAlert className="h-3.5 w-3.5" />
          Sync Error{pendingCount > 0 ? ` (${pendingCount})` : ''}
        </span>
      );
    }
    return (
      <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 shadow-2xs hover:bg-gray-50 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-200 dark:hover:bg-[#1f2630]">
        <CloudOff className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
        {pendingCount > 0 ? `Local (${pendingCount} unsynced)` : 'Connect GitHub'}
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white transition-colors dark:border-gray-800 dark:bg-[#161b22]">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="whitespace-nowrap text-sm font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-base">
              Grinding Till We Get A Job
            </h1>
            <p className="whitespace-nowrap text-[11px] text-gray-500 dark:text-gray-400">
              DSA · Roadmaps · Projects · Notes
            </p>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 hover:text-gray-900 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-300 dark:hover:bg-[#1f2630] dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onRefresh}
              title="Refresh from GitHub"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 hover:text-gray-900 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-300 dark:hover:bg-[#1f2630] dark:hover:text-white"
            >
              <RefreshCw className={`h-4 w-4 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onOpenSyncModal}
              title={syncState.message}
            >
              {renderSyncBadge()}
            </button>
          </div>
        </div>

        <nav className="flex shrink-0 items-center gap-1 overflow-x-auto rounded-lg border border-gray-200 bg-gray-100/80 p-1 dark:border-gray-800 dark:bg-[#0d1117] lg:overflow-visible">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition sm:text-[13px] ${
                  active
                    ? 'bg-white text-gray-900 shadow-xs dark:bg-[#1c2128] dark:text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 lg:flex-nowrap">
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="hidden text-xs font-medium text-gray-500 dark:text-gray-400 xl:inline">
              Member:
            </span>
            <SelectMenu
              ariaLabel="Select active member"
              value={activeMember}
              options={memberOptions}
              onChange={onMemberChange}
              align="right"
              triggerClassName={`${currentMember.accentBg} ${currentMember.accentText} ${currentMember.accentBorder} hover:opacity-90`}
            />
          </div>

          <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 shadow-2xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-200 dark:hover:bg-[#1f2630]"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onRefresh}
              title="Pull latest from GitHub"
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 shadow-2xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-200 dark:hover:bg-[#1f2630]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`} />
              Sync
            </button>
            <button
              type="button"
              onClick={onOpenSyncModal}
              title={syncState.message}
              className="shrink-0"
            >
              {renderSyncBadge()}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
