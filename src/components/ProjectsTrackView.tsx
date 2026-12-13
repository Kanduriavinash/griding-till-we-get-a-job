import { useState } from 'react';
import {
  CheckSquare,
  ExternalLink,
  FolderGit2,
  Plus,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { ProjectItem, ProjectStatus, ProjectsData } from '../types';
import { LlmLoadingCard } from './LlmLoadingCard';
import { SelectMenu, type SelectOption } from './SelectMenu';

const PROJECT_STATUS_OPTIONS: SelectOption<ProjectStatus>[] = [
  {
    value: 'coming_soon',
    label: 'Coming Soon',
    dotColor: '#d97706',
    badgeClassName:
      'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/70 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25',
  },
  {
    value: 'in_progress',
    label: 'In Progress',
    dotColor: '#2563eb',
    badgeClassName:
      'border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100/70 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25',
  },
  {
    value: 'completed',
    label: 'Completed',
    dotColor: '#059669',
    badgeClassName:
      'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25',
  },
];

interface ProjectsTrackViewProps {
  projectsData: ProjectsData;
  onSaveProject: (project: ProjectItem) => Promise<void>;
}

export function ProjectsTrackView({ projectsData, onSaveProject }: ProjectsTrackViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [week, setWeek] = useState((projectsData.projects.at(-1)?.week ?? 1) + 1);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [techInput, setTechInput] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('coming_soon');

  const [newMilestoneByProject, setNewMilestoneByProject] = useState<Record<string, string>>({});

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: ProjectItem = {
      id: `proj-week-${week}-${Date.now().toString(36)}`,
      week,
      title: title.trim(),
      subtitle: subtitle.trim() || `Week ${week} Project`,
      description: description.trim() || 'Weekly project built by our 5-member group.',
      status,
      techStack: techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      repoUrl: repoUrl.trim(),
      milestones: [],
      updatedAt: new Date().toISOString(),
    };
    await onSaveProject(item);
    setTitle('');
    setSubtitle('');
    setDescription('');
    setTechInput('');
    setRepoUrl('');
    setShowAdd(false);
  };

  const handleAddMilestone = async (proj: ProjectItem) => {
    const text = (newMilestoneByProject[proj.id] ?? '').trim();
    if (!text) return;
    await onSaveProject({
      ...proj,
      milestones: [
        ...proj.milestones,
        { id: `ms-${Date.now().toString(36)}`, text, done: false },
      ],
    });
    setNewMilestoneByProject((prev) => ({ ...prev, [proj.id]: '' }));
  };

  const handleToggleMilestone = async (proj: ProjectItem, milestoneId: string) => {
    await onSaveProject({
      ...proj,
      milestones: proj.milestones.map((m) =>
        m.id === milestoneId ? { ...m, done: !m.done } : m
      ),
    });
  };

  const handleDeleteMilestone = async (proj: ProjectItem, milestoneId: string) => {
    await onSaveProject({
      ...proj,
      milestones: proj.milestones.filter((m) => m.id !== milestoneId),
    });
  };

  const firstProject = projectsData.projects[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161b22]">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Weekly Projects</h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Building a new project every week — starting with Building an LLM from scratch.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setWeek((projectsData.projects.at(-1)?.week ?? 1) + 1);
            setShowAdd(true);
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gray-900 px-3.5 text-xs font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Weekly Project
        </button>
      </div>

      {/* Featured Project #1 with Loading Animation */}
      {firstProject && <LlmLoadingCard project={firstProject} />}

      {/* Project Milestones & Status */}
      <div className="grid grid-cols-1 gap-4">
        {projectsData.projects.map((proj) => {
          const doneCount = proj.milestones.filter((m) => m.done).length;
          return (
            <div
              key={proj.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161b22]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-200 pb-4 dark:border-gray-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-gray-200 bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-gray-700 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300">
                      Week {proj.week}
                    </span>
                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">{proj.title}</h3>
                    {proj.repoUrl && (
                      <a
                        href={proj.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                      >
                        <FolderGit2 className="h-3.5 w-3.5" />
                        Repo <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{proj.subtitle}</p>
                </div>

                <SelectMenu
                  ariaLabel={`Project status for ${proj.title}`}
                  value={proj.status}
                  options={PROJECT_STATUS_OPTIONS}
                  align="right"
                  onChange={(nextStatus) =>
                    void onSaveProject({
                      ...proj,
                      status: nextStatus,
                    })
                  }
                />
              </div>

              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-800 dark:text-gray-200">Milestones</span>
                  {proj.milestones.length > 0 && (
                    <span className="font-mono text-gray-500 dark:text-gray-400">
                      {doneCount}/{proj.milestones.length} done
                    </span>
                  )}
                </div>

                {proj.milestones.length > 0 ? (
                  <div className="space-y-1.5">
                    {proj.milestones.map((ms) => (
                      <div
                        key={ms.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs dark:border-gray-800 dark:bg-[#0d1117]"
                      >
                        <button
                          type="button"
                          onClick={() => void handleToggleMilestone(proj, ms.id)}
                          className="flex flex-1 items-center gap-2 text-left"
                        >
                          {ms.done ? (
                            <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Square className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-600" />
                          )}
                          <span className={ms.done ? 'text-gray-400 line-through dark:text-gray-500' : 'text-gray-800 dark:text-gray-200'}>
                            {ms.text}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteMilestone(proj, ms.id)}
                          className="text-gray-400 transition hover:text-rose-600 dark:text-gray-500 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    No milestones added yet. Add steps below when you start building.
                  </p>
                )}

                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newMilestoneByProject[proj.id] ?? ''}
                    onChange={(e) =>
                      setNewMilestoneByProject((prev) => ({
                        ...prev,
                        [proj.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleAddMilestone(proj);
                      }
                    }}
                    placeholder="Add a milestone (e.g. Build BPE tokenizer)..."
                    className="h-9 flex-1 rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100 dark:placeholder:text-gray-500"
                  />
                  <button
                    type="button"
                    onClick={() => void handleAddMilestone(proj)}
                    className="h-9 rounded-lg border border-gray-300 bg-white px-3.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Weekly Project Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAdd(false);
          }}
        >
          <form
            onSubmit={handleAddProject}
            className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-[#161b22]"
          >
            <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-gray-800">
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">Add Weekly Project</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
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
                    value={week}
                    onChange={(e) => setWeek(Number(e.target.value) || 1)}
                    className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Status</label>
                  <SelectMenu
                    ariaLabel="New project status"
                    value={status}
                    options={PROJECT_STATUS_OPTIONS}
                    onChange={setStatus}
                    fullWidth
                    size="md"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Project Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Custom Vector Search Engine"
                  className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Subtitle</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Short tagline"
                  className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What are we building and learning this week?"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                    Tech Stack (comma separated)
                  </label>
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    placeholder="Python, FastAPI, React"
                    className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Repo URL</label>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="h-9 rounded-lg px-3 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-lg bg-gray-900 px-4 text-xs font-semibold text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
              >
                Create Project
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
