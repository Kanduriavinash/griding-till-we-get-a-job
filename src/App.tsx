import { useCallback, useEffect, useState } from 'react';
import { DsaTrackView } from './components/DsaTrackView';
import { GitHubSyncModal } from './components/GitHubSyncModal';
import { LearningLabView } from './components/LearningLabView';
import { Navbar } from './components/Navbar';
import { OverviewView } from './components/OverviewView';
import { ProblemModal } from './components/ProblemModal';
import { ProjectsTrackView } from './components/ProjectsTrackView';
import { RoadmapsView } from './components/RoadmapsView';
import { useSquadStore } from './hooks/useSquadStore';
import type { DashboardTab, DsaProblem } from './types';

const ACTIVE_TAB_KEY = 'grinding_squad_active_tab_v1';
const THEME_KEY = 'grinding_squad_theme_v1';
const VALID_TABS: DashboardTab[] = ['overview', 'dsa', 'projects', 'learning', 'roadmaps'];

function parseHash(): { tab: DashboardTab | null; roadmapId: string | null } {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) return { tab: null, roadmapId: null };
  const [first, second] = raw.split('/');
  if (first === 'roadmaps') {
    return { tab: 'roadmaps', roadmapId: second || null };
  }
  if (VALID_TABS.includes(first as DashboardTab)) {
    return { tab: first as DashboardTab, roadmapId: null };
  }
  return { tab: null, roadmapId: null };
}

export function App() {
  const store = useSquadStore();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const [activeTab, setActiveTabState] = useState<DashboardTab>(() => {
    const parsed = parseHash();
    if (parsed.tab) return parsed.tab;
    const saved = sessionStorage.getItem(ACTIVE_TAB_KEY) as DashboardTab | null;
    return saved && VALID_TABS.includes(saved) ? saved : 'overview';
  });

  const [activeRoadmapId, setActiveRoadmapId] = useState<string | null>(() => {
    return parseHash().roadmapId;
  });

  const setActiveTab = useCallback((tab: DashboardTab) => {
    setActiveTabState(tab);
    sessionStorage.setItem(ACTIVE_TAB_KEY, tab);
    if (tab !== 'roadmaps') {
      setActiveRoadmapId(null);
      window.history.replaceState(null, '', `#${tab}`);
    } else {
      window.history.replaceState(null, '', '#roadmaps');
    }
  }, []);

  const openRoadmap = useCallback((roadmapId: string | null) => {
    setActiveTabState('roadmaps');
    sessionStorage.setItem(ACTIVE_TAB_KEY, 'roadmaps');
    setActiveRoadmapId(roadmapId);
    window.history.replaceState(null, '', roadmapId ? `#roadmaps/${roadmapId}` : '#roadmaps');
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      if (parsed.tab) {
        setActiveTabState(parsed.tab);
        sessionStorage.setItem(ACTIVE_TAB_KEY, parsed.tab);
        setActiveRoadmapId(parsed.roadmapId);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const [selectedProblem, setSelectedProblem] = useState<DsaProblem | null>(null);
  const [showSyncModal, setShowSyncModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-gray-900 transition-colors dark:bg-[#0d1117] dark:text-gray-100">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        activeMember={store.activeMember}
        onMemberChange={store.setActiveMember}
        syncState={store.syncState}
        pendingCount={store.pendingCount}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onRefresh={() => void store.refreshFromRemote(true)}
        onOpenSyncModal={() => setShowSyncModal(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {store.isLoading ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-600 border-t-transparent dark:border-blue-400 dark:border-t-transparent" />
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Loading workspace and roadmaps...
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <OverviewView
                catalog={store.catalog}
                projectsData={store.projectsData}
                learningData={store.learningData}
                customRoadmapsData={store.customRoadmapsData}
                membersData={store.membersData}
                activeMember={store.activeMember}
                onSelectMember={store.setActiveMember}
                onNavigateTab={setActiveTab}
                onOpenRoadmap={openRoadmap}
                onSelectProblem={setSelectedProblem}
              />
            )}

            {activeTab === 'dsa' && (
              <DsaTrackView
                catalog={store.catalog}
                activeMember={store.activeMember}
                membersData={store.membersData}
                onSelectProblem={setSelectedProblem}
                onUpdateProblem={store.updateMemberProblem}
                onAddProblem={store.addCustomDsaProblem}
              />
            )}

            {activeTab === 'roadmaps' && (
              <RoadmapsView
                activeRoadmapId={activeRoadmapId}
                onSelectRoadmap={openRoadmap}
                activeMember={store.activeMember}
                membersData={store.membersData}
                customRoadmapsData={store.customRoadmapsData}
                onSaveNode={store.updateMemberRoadmapNode}
                onSaveCustomRoadmap={store.saveCustomRoadmap}
                onDeleteCustomRoadmap={store.deleteCustomRoadmap}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsTrackView
                projectsData={store.projectsData}
                onSaveProject={store.saveProject}
              />
            )}

            {activeTab === 'learning' && (
              <LearningLabView
                learningData={store.learningData}
                activeMember={store.activeMember}
                membersData={store.membersData}
                onSaveNote={store.saveLearningNote}
                onDeleteNote={store.deleteLearningNote}
                onToggleLearned={store.toggleNoteLearned}
              />
            )}
          </>
        )}
      </main>

      <ProblemModal
        problem={selectedProblem}
        activeMember={store.activeMember}
        membersData={store.membersData}
        onClose={() => setSelectedProblem(null)}
        onSave={store.updateMemberProblem}
      />

      <GitHubSyncModal
        isOpen={showSyncModal}
        config={store.githubConfig}
        syncState={store.syncState}
        pendingCount={store.pendingCount}
        onClose={() => setShowSyncModal(false)}
        onSaveConfig={store.updateGitHubConfig}
        onPushPending={store.pushAllPending}
        onClearPending={store.clearPendingChanges}
      />
    </div>
  );
}

export default App;
