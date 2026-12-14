import type { RoadmapCategory, RoadmapDefinition, RoadmapNode } from '../../types';
import { ROLE_ROADMAPS } from './roles';
import { SKILL_ROADMAPS } from './skills';
import { SPECIAL_AND_BEST_PRACTICE_ROADMAPS } from './specialAndBestPractices';

export const BUILTIN_ROADMAPS: RoadmapDefinition[] = [
  ...SPECIAL_AND_BEST_PRACTICE_ROADMAPS.filter((r) => r.category === 'project'),
  ...ROLE_ROADMAPS,
  ...SKILL_ROADMAPS,
  ...SPECIAL_AND_BEST_PRACTICE_ROADMAPS.filter((r) => r.category === 'best-practice'),
];

export const ROADMAP_CATEGORY_LABELS: Record<RoadmapCategory, string> = {
  project: 'Project Roadmap',
  role: 'Role-based Roadmaps',
  skill: 'Skill-based Roadmaps',
  'best-practice': 'Best Practices',
  custom: 'Custom Roadmaps',
};

export function flattenRoadmapNodes(roadmap: RoadmapDefinition): RoadmapNode[] {
  const nodes: RoadmapNode[] = [];
  for (const stage of roadmap.stages) {
    nodes.push({ ...stage.core, kind: 'core' });
    for (const lb of stage.leftBranches ?? []) {
      nodes.push({ ...lb, kind: 'branch' });
    }
    for (const rb of stage.rightBranches ?? []) {
      nodes.push({ ...rb, kind: 'branch' });
    }
  }
  return nodes;
}

export function roadmapNodeKey(roadmapId: string, nodeId: string): string {
  return `${roadmapId}::${nodeId}`;
}
