import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { RoadmapCategory, RoadmapDefinition, RoadmapStage } from '../types';
import { SelectMenu, type SelectOption } from './SelectMenu';

interface DraftStage {
  id: string;
  label: string;
  coreTitle: string;
  coreDesc: string;
  leftTopics: string;
  rightTopics: string;
}

const CATEGORY_OPTIONS: SelectOption<RoadmapCategory>[] = [
  { value: 'custom', label: 'Custom Roadmap' },
  { value: 'project', label: 'Project Roadmap' },
  { value: 'role', label: 'Role-based Roadmap' },
  { value: 'skill', label: 'Skill-based Roadmap' },
  { value: 'best-practice', label: 'Best Practices' },
];

interface CreateRoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (roadmap: RoadmapDefinition) => Promise<void>;
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || `node-${Date.now().toString(36)}`;

export function CreateRoadmapModal({ isOpen, onClose, onSave }: CreateRoadmapModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<RoadmapCategory>('custom');
  const [stages, setStages] = useState<DraftStage[]>([
    {
      id: 'st-1',
      label: 'Step 1',
      coreTitle: '',
      coreDesc: '',
      leftTopics: '',
      rightTopics: '',
    },
  ]);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const updateStage = (id: string, patch: Partial<DraftStage>) => {
    setStages((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const addStage = () => {
    setStages((prev) => [
      ...prev,
      {
        id: `st-${Date.now().toString(36)}`,
        label: `Step ${prev.length + 1}`,
        coreTitle: '',
        coreDesc: '',
        leftTopics: '',
        rightTopics: '',
      },
    ]);
  };

  const removeStage = (id: string) => {
    setStages((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== id) : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const validStages = stages.filter((s) => s.coreTitle.trim());
    if (!cleanTitle || validStages.length === 0) return;

    setSaving(true);
    try {
      const roadmapStages: RoadmapStage[] = validStages.map((s, idx) => {
        const left = s.leftTopics
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .map((t, j) => ({
            id: `${slugify(s.coreTitle)}-l-${idx}-${j}`,
            title: t,
            description: `Sub-topic under ${s.coreTitle.trim()}.`,
            kind: 'branch' as const,
          }));
        const right = s.rightTopics
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .map((t, j) => ({
            id: `${slugify(s.coreTitle)}-r-${idx}-${j}`,
            title: t,
            description: `Sub-topic under ${s.coreTitle.trim()}.`,
            kind: 'branch' as const,
          }));

        return {
          id: `stage-${idx + 1}`,
          label: s.label.trim() || undefined,
          core: {
            id: `${slugify(s.coreTitle)}-${idx + 1}`,
            title: s.coreTitle.trim(),
            description: s.coreDesc.trim() || `Core milestone in ${cleanTitle}.`,
            kind: 'core',
          },
          leftBranches: left,
          rightBranches: right,
        };
      });

      const roadmap: RoadmapDefinition = {
        id: `custom-${slugify(cleanTitle)}-${Date.now().toString(36).slice(-4)}`,
        title: cleanTitle,
        category,
        description: description.trim() || `Custom roadmap created by our group for ${cleanTitle}.`,
        badge: 'Custom',
        isCustom: true,
        stages: roadmapStages,
        updatedAt: new Date().toISOString(),
      };

      await onSave(roadmap);
      setTitle('');
      setDescription('');
      setStages([
        { id: 'st-1', label: 'Step 1', coreTitle: '', coreDesc: '', leftTopics: '', rightTopics: '' },
      ]);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-[#161b22]"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
              Create Custom Roadmap
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Build your own interactive roadmap and sync it with GitHub
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                Roadmap Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Placements Prep Plan"
                className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                Category
              </label>
              <SelectMenu
                ariaLabel="Roadmap category"
                value={category}
                options={CATEGORY_OPTIONS}
                onChange={setCategory}
                fullWidth
                size="md"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of what this roadmap covers"
              className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                Stages &amp; Topics
              </span>
              <button
                type="button"
                onClick={addStage}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-gray-300 bg-white px-2.5 text-[11px] font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:bg-gray-800"
              >
                <Plus className="h-3 w-3" /> Add Stage
              </button>
            </div>

            {stages.map((st, idx) => (
              <div
                key={st.id}
                className="space-y-2.5 rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-[#0d1117]"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) => updateStage(st.id, { label: e.target.value })}
                    placeholder={`Step ${idx + 1}`}
                    className="h-7 w-32 rounded border border-gray-300 bg-white px-2 text-[11px] font-medium text-gray-800 outline-none dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-200"
                  />
                  {stages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeStage(st.id)}
                      className="text-gray-400 hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={st.coreTitle}
                    onChange={(e) => updateStage(st.id, { coreTitle: e.target.value })}
                    placeholder="Core milestone title *"
                    className="h-8 rounded-lg border border-gray-300 bg-white px-2.5 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-100"
                  />
                  <input
                    type="text"
                    value={st.coreDesc}
                    onChange={(e) => updateStage(st.id, { coreDesc: e.target.value })}
                    placeholder="Short description (optional)"
                    className="h-8 rounded-lg border border-gray-300 bg-white px-2.5 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-100"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={st.leftTopics}
                    onChange={(e) => updateStage(st.id, { leftTopics: e.target.value })}
                    placeholder="Left sub-topics (comma separated)"
                    className="h-8 rounded-lg border border-gray-300 bg-white px-2.5 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-100"
                  />
                  <input
                    type="text"
                    value={st.rightTopics}
                    onChange={(e) => updateStage(st.id, { rightTopics: e.target.value })}
                    placeholder="Right sub-topics (comma separated)"
                    className="h-8 rounded-lg border border-gray-300 bg-white px-2.5 text-xs text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-100"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 bg-gray-50 px-6 py-3.5 dark:border-gray-800 dark:bg-[#0d1117]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg px-3.5 text-xs font-medium text-gray-600 hover:bg-gray-200/60 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-9 rounded-lg bg-gray-900 px-4 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-50 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
          >
            {saving ? 'Saving...' : 'Create Roadmap'}
          </button>
        </div>
      </form>
    </div>
  );
}
