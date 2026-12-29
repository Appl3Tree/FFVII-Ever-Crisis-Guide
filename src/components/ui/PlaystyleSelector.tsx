import { memo } from 'react';
import type { PlaystyleMode } from '../../types/guide';

const PLAYSTYLE_OPTIONS: readonly {
  readonly id: PlaystyleMode;
  readonly label: string;
  readonly shortLabel: string;
  readonly badge: string;
}[] = [
  {
    id: 'story',
    label: 'Story / Casual · Zero Missables',
    shortLabel: 'Story / Casual',
    badge: '47',
  },
  {
    id: 'platinum',
    label: 'Platinum / Steam (82 Archival)',
    shortLabel: 'Platinum / Steam',
    badge: '127',
  },
  {
    id: '100%',
    label: 'True 100% Archive',
    shortLabel: 'True 100%',
    badge: '223',
  },
];

export const PlaystyleSelector = memo(function PlaystyleSelector({
  playstyle,
  onChange,
  compact = false,
}: {
  playstyle: PlaystyleMode;
  onChange: (mode: PlaystyleMode) => void;
  compact?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="Playstyle completion mode"
      className="flex flex-wrap items-center gap-1.5"
    >
      {PLAYSTYLE_OPTIONS.map((opt) => {
        const active = playstyle === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`deck-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${
              active ? 'deck-btn-active' : 'deck-btn-ghost'
            }`}
          >
            <span>{compact ? opt.shortLabel : opt.label}</span>
            <span className="deck-badge-teal rounded px-1.5 py-0.5 font-mono text-[10px]">
              {opt.badge}
            </span>
          </button>
        );
      })}
    </div>
  );
});
