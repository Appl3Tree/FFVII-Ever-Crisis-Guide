import { memo } from 'react';
import { ALL_SCOPES } from '../../lib/storage';
import type { GuideScopeTag } from '../../types/guide';
import { SCOPE_OPTIONS } from './scopeUtils';

export const ScopeFilterBar = memo(function ScopeFilterBar({
  activeScopes,
  onToggleScope,
  onResetScopes,
  compact = false,
}: {
  activeScopes: readonly GuideScopeTag[];
  onToggleScope: (scope: GuideScopeTag) => void;
  onResetScopes: () => void;
  compact?: boolean;
}) {
  const isFiltered = activeScopes.length < ALL_SCOPES.length;

  return (
    <div role="group" aria-label="Filter guide scope" className="flex flex-wrap items-center gap-1.5">
      {SCOPE_OPTIONS.map((opt) => {
        const active = activeScopes.includes(opt.id);
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onToggleScope(opt.id)}
            className={`deck-touch px-3 py-1.5 text-xs font-semibold ${
              active ? 'deck-btn-active' : 'deck-btn-ghost'
            }`}
          >
            {compact ? opt.shortLabel : opt.label}
          </button>
        );
      })}
      {isFiltered && (
        <button
          type="button"
          onClick={onResetScopes}
          className="deck-btn-ghost deck-touch px-3 py-1.5 text-xs font-semibold"
        >
          Show All Scopes
        </button>
      )}
    </div>
  );
});
