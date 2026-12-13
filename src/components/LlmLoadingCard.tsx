import { Loader2 } from 'lucide-react';
import type { ProjectItem } from '../types';

interface LlmLoadingCardProps {
  project: ProjectItem;
  compact?: boolean;
  onOpenProjects?: () => void;
}

export function LlmLoadingCard({ project, compact = false, onOpenProjects }: LlmLoadingCardProps) {
  const isComingSoon = project.status === 'coming_soon';

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-[#161b22]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-gray-200 bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-gray-700 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300">
              Project #{project.week} · Week {project.week}
            </span>
            {isComingSoon ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300">
                <Loader2 className="h-3 w-3 animate-spin" />
                Coming Soon
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300">
                {project.status.replace('_', ' ')}
              </span>
            )}
          </div>

          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">{project.title}</h3>
          <p className="text-xs text-gray-600 dark:text-gray-400">{project.subtitle}</p>

          {!compact && (
            <p className="max-w-2xl pt-1 text-xs leading-relaxed text-gray-600 dark:text-gray-400 sm:text-sm">
              {project.description}
            </p>
          )}
        </div>

        {onOpenProjects && (
          <button
            type="button"
            onClick={onOpenProjects}
            className="h-8 shrink-0 self-start rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 shadow-2xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:bg-[#1f2630]"
          >
            Open Projects →
          </button>
        )}
      </div>

      {/* Clean Loading Progress Bar */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>
            {isComingSoon
              ? 'Loading — preparing Week 1 build from scratch...'
              : 'Project active'}
          </span>
        </div>

        <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          {isComingSoon ? (
            <div className="animate-llm-progress h-full w-2/5 rounded-full bg-blue-600 dark:bg-blue-500" />
          ) : (
            <div className="h-full w-full rounded-full bg-emerald-500" />
          )}
        </div>

        {project.techStack.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.techStack.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 font-mono text-[11px] text-gray-700 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
