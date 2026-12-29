import { memo } from 'react';
import { AlertTriangle } from 'lucide-react';
import { safeTitle } from '../../lib/spoiler';
import type { BossQuickCard } from '../../types/guide';
import { SigilClusterIcon } from './GameIcons';
import { SpoilerText } from './SpoilerText';

export const BossQuickCardList = memo(function BossQuickCardList({
  cards,
  spoilerSafe,
  heading = 'Mid-Combat Boss Quick-Card',
}: {
  cards: readonly BossQuickCard[];
  spoilerSafe: boolean;
  heading?: string;
}) {
  if (cards.length === 0) return null;

  return (
    <section aria-label={heading} className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-deck text-xs font-bold uppercase tracking-wider text-[var(--accent-attack-strong)]">
          <SigilClusterIcon className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />
          <span>{heading}</span>
        </p>
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          ◯ · △ · ✕ · ◇ Sigil Priority
        </span>
      </div>
      <div className={`grid gap-2 ${cards.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {cards.map((card) => {
          const displayName = safeTitle(card.bossName, card.spoilerSafeBossName, spoilerSafe);
          return (
            <div key={`${card.bossId}-${card.bossName}`} className="ec-quick-card space-y-2 p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <h3 className="font-deck text-sm font-bold text-[var(--text-primary)]">
                  <SpoilerText text={displayName} spoilerSafe={spoilerSafe} />
                </h3>
                <span className="deck-badge-amber rounded px-2 py-0.5 font-mono text-[11px] font-bold">
                  <SpoilerText text={card.mustBreakSigil} spoilerSafe={spoilerSafe} />
                </span>
              </div>

              <dl className="grid gap-1.5 sm:grid-cols-2">
                <div className="deck-inset p-2">
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Weakness / Best Damage
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[var(--accent-teal-strong)]">
                    <SpoilerText text={card.weakness} spoilerSafe={spoilerSafe} allowReveal />
                  </dd>
                </div>
                <div className="deck-inset p-2">
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Immune / Resist
                  </dt>
                  <dd className="mt-0.5 text-[var(--text-secondary)]">
                    <SpoilerText text={card.immuneOrResist} spoilerSafe={spoilerSafe} allowReveal />
                  </dd>
                </div>
                {card.keyReward && (
                  <div className="deck-inset p-2 sm:col-span-2">
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Key Drop / Milestone Unlock
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[var(--accent-amber-strong)]">
                      <SpoilerText text={card.keyReward} spoilerSafe={spoilerSafe} allowReveal />
                    </dd>
                  </div>
                )}
                <div className="deck-inset p-2 sm:col-span-2">
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Valid Debuffs &amp; Stagger Trigger
                  </dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">
                    <SpoilerText text={card.staggerOrDebuffTrigger} spoilerSafe={spoilerSafe} allowReveal />
                  </dd>
                </div>
              </dl>

              <p className="deck-callout-attack flex items-start gap-2 p-2 text-xs">
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-attack-strong)]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[var(--accent-attack-strong)]">Kill-Move Warning: </strong>
                  <SpoilerText text={card.killMoveWarning} spoilerSafe={spoilerSafe} allowReveal />
                </span>
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
});
