import { memo, useCallback, useMemo, useRef } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { cleanSpoilerText } from '../../lib/spoiler';
import type { PreCutoffGate, PreCutoffGateItem } from '../../types/guide';
import { DeckCheckbox } from './DeckCheckbox';
import { RecoveryBadge } from './RecoveryBadge';
import { SpoilerText } from './SpoilerText';

export const PreCutoffGateBox = memo(function PreCutoffGateBox({
  gate,
  checked,
  reviewedWatchpoints,
  spoilerSafe,
  onToggleTrackable,
  onToggleWatchpoint,
}: {
  gate: PreCutoffGate;
  checked: Readonly<Record<string, true>>;
  reviewedWatchpoints: readonly string[];
  spoilerSafe: boolean;
  onToggleTrackable: (id: string) => void;
  onToggleWatchpoint: (id: string) => void;
}) {
  const statusHeadingRef = useRef<HTMLParagraphElement | null>(null);

  const remaining = useMemo(() => {
    const reviewedSet = new Set(reviewedWatchpoints);
    return gate.requiredItems.filter((item) =>
      item.kind === 'trackable' ? !checked[item.id] : !reviewedSet.has(item.id),
    );
  }, [gate.requiredItems, checked, reviewedWatchpoints]);

  const handleToggleItem = useCallback(
    (item: PreCutoffGateItem, idx: number) => {
      const nextTarget = remaining[idx + 1] ?? remaining[idx - 1];
      if (item.kind === 'trackable') onToggleTrackable(item.id);
      else onToggleWatchpoint(item.id);

      if (typeof window !== 'undefined') {
        window.requestAnimationFrame(() => {
          if (nextTarget) {
            const nextEl = document.getElementById(
              `${gate.gateId}-${nextTarget.kind}-${nextTarget.id}-check`,
            );
            if (nextEl instanceof HTMLElement) {
              nextEl.focus({ preventScroll: true });
              return;
            }
          }
          statusHeadingRef.current?.focus({ preventScroll: true });
        });
      }
    },
    [gate.gateId, remaining, onToggleTrackable, onToggleWatchpoint],
  );

  const isSafe = remaining.length === 0;
  const isPermanent = gate.recoveryStatus === 'permanent-gone';
  const safeAriaHeading = cleanSpoilerText(gate.title, spoilerSafe);

  return (
    <section
      aria-label={safeAriaHeading}
      data-gate-id={gate.gateId}
      data-gate-safe={isSafe ? 'true' : 'false'}
      className={`${isSafe ? 'deck-callout-safe' : isPermanent ? 'deck-callout-attack' : 'deck-callout-amber'} space-y-2.5 p-3.5 text-xs`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          ref={statusHeadingRef}
          tabIndex={-1}
          className="inline-flex items-center gap-1.5 font-deck text-sm font-bold text-[var(--text-primary)]"
        >
          {isSafe ? (
            <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent-safe-strong)]" aria-hidden="true" />
          ) : (
            <AlertTriangle
              className={`h-4 w-4 shrink-0 ${isPermanent ? 'text-[var(--accent-attack-strong)]' : 'text-[var(--accent-amber-strong)]'}`}
              aria-hidden="true"
            />
          )}
          <span>
            <SpoilerText text={gate.title} spoilerSafe={spoilerSafe} />
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {gate.recoveryStatus && <RecoveryBadge status={gate.recoveryStatus} compact />}
          <span
            role="status"
            className={`${isSafe ? 'deck-badge-safe' : isPermanent ? 'deck-badge-attack' : 'deck-badge-amber'} inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[11px] font-semibold`}
          >
            {isSafe ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Safe to Advance · 0 Remaining
              </>
            ) : (
              <>
                {remaining.length} Archival {remaining.length === 1 ? 'Check' : 'Checks'} Remaining
              </>
            )}
          </span>
        </div>
      </div>

      <p className="text-[var(--text-secondary)]">
        <SpoilerText text={isSafe ? gate.safeSummary : gate.cutoffSummary} spoilerSafe={spoilerSafe} allowReveal />
      </p>

      {!isSafe && (
        <ul className="space-y-1.5" role="list">
          {remaining.map((item, idx) => {
            const safeItemLabel = cleanSpoilerText(item.label, spoilerSafe);
            return (
              <li key={`${item.kind}-${item.id}`} className="deck-card flex items-start gap-2 p-2.5">
                <DeckCheckbox
                  id={`${gate.gateId}-${item.kind}-${item.id}-check`}
                  checked={false}
                  onChange={() => handleToggleItem(item, idx)}
                  ariaLabel={`Mark archival checkpoint complete: ${safeItemLabel}`}
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-deck text-xs font-bold text-[var(--text-primary)]">
                    <SpoilerText text={item.label} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    <SpoilerText text={item.detail} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
});
