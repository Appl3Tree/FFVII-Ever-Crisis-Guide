import { ALL_SCOPES } from '../../lib/storage';
import type { GuideScopeTag } from '../../types/guide';

export interface ScopeOption {
  id: GuideScopeTag;
  label: string;
  shortLabel: string;
}

export const SCOPE_OPTIONS: readonly ScopeOption[] = [
  { id: 'story-campaign', label: 'Story Campaigns', shortLabel: 'Story' },
  { id: 'endgame-permanent', label: 'Permanent Endgame', shortLabel: 'Endgame' },
  { id: 'expeditions-growth', label: 'Expeditions & Roster', shortLabel: 'Growth' },
  { id: 'progression-warning', label: 'Pitfalls & Gates', shortLabel: 'Warnings' },
  { id: 'steam-achievement', label: 'Steam Achievements', shortLabel: 'Steam' },
  { id: 'archival-note', label: 'Archive & Shutdown Notes', shortLabel: 'Archive' },
];

export function matchesScope(
  tags: readonly GuideScopeTag[],
  activeScopes: readonly GuideScopeTag[],
): boolean {
  if (activeScopes.length === 0 || activeScopes.length === ALL_SCOPES.length) return true;
  return tags.some((tag) => activeScopes.includes(tag));
}
