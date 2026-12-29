import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { BESTIARY } from '../../data/bestiaryArmoryAndShops';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { redactSpoilers, safeTitle } from '../../lib/spoiler';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type { BestiaryEntry } from '../../types/guide';
import { CommandStanceSigilSvg } from '../svg/CommandStanceSigilSvg';
import { SigilClusterIcon } from '../ui/GameIcons';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';

const HEADING_ID = 'bestiary-heading';
const PAGE_SIZE = 24;

const CATEGORIES: readonly ('All' | BestiaryEntry['category'])[] = [
  'All',
  'Summon Trial',
  'Story Boss',
  'Tower Boss',
  'Crisis Dungeon',
];

const BestiaryCard = memo(function BestiaryCard({
  entry,
  title,
  spoilerSafe,
}: {
  entry: BestiaryEntry;
  title: string;
  spoilerSafe: boolean;
}) {
  return (
    <article id={entry.id} tabIndex={-1} aria-label={title} className="deck-card space-y-2.5 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            <span className="deck-badge-attack rounded px-2 py-0.5 font-semibold">{entry.category}</span>
            <span className="deck-badge-amber rounded px-2 py-0.5">
              <SpoilerText text={entry.sigils} spoilerSafe={spoilerSafe} />
            </span>
          </div>
          <h2 className="inline-flex items-center gap-1.5 font-deck text-base font-bold">
            <SigilClusterIcon className="h-4 w-4 text-[var(--accent-attack-strong)]" aria-hidden={true} />
            {title}
          </h2>
        </div>
        <span className="text-xs text-[var(--text-muted)]">
          <SpoilerText text={entry.whereFound} spoilerSafe={spoilerSafe} />
        </span>
      </div>

      <dl className="grid gap-2 text-xs sm:grid-cols-2">
        <div className="deck-inset p-2.5">
          <dt className="font-semibold">Weaknesses</dt>
          <dd className="mt-0.5 font-medium text-[var(--accent-teal-strong)]">{entry.weaknesses}</dd>
        </div>
        <div className="deck-inset p-2.5">
          <dt className="font-semibold">Resistances</dt>
          <dd className="mt-0.5 text-[var(--text-secondary)]">{entry.resistances}</dd>
        </div>
        <div className="deck-inset p-2.5">
          <dt className="font-semibold">Valid Debuffs</dt>
          <dd className="mt-0.5 text-[var(--text-secondary)]">{entry.validDebuffs}</dd>
        </div>
        <div className="deck-inset p-2.5">
          <dt className="font-semibold">Status Vulnerabilities</dt>
          <dd className="mt-0.5 text-[var(--text-secondary)]">{entry.statusVulnerabilities}</dd>
        </div>
      </dl>

      <p className="text-xs text-[var(--text-secondary)]">
        <strong className="text-[var(--text-primary)]">Tactics &amp; Counters: </strong>
        <SpoilerText text={entry.tactics} spoilerSafe={spoilerSafe} allowReveal />
      </p>
    </article>
  );
});

export function BestiaryView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state } = useGuideProgress();
  const { spoilerSafe } = state.preferences;

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | BestiaryEntry['category']>('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const cancelFocusRef = useRef<(() => void) | null>(null);

  useEffect(() => () => cancelFocusRef.current?.(), []);

  const indexed = useMemo(
    () =>
      BESTIARY.map((entry) => {
        const title = safeTitle(entry.name, entry.spoilerSafeName, spoilerSafe);
        const safeText = redactSpoilers(
          `${entry.weaknesses} ${entry.resistances} ${entry.sigils} ${entry.validDebuffs} ${entry.statusVulnerabilities} ${entry.whereFound} ${entry.tactics}`,
          spoilerSafe,
        );
        return {
          entry,
          title,
          haystack: foldSearch(`${title} ${entry.category} ${safeText}`),
        };
      }),
    [spoilerSafe],
  );

  useEffect(() => {
    if (pendingNav?.view !== 'bestiary') return;
    const anchor = pendingNav.anchorId;
    if (anchor) {
      setQuery('');
      setCategory('All');
      const idx = BESTIARY.findIndex((b) => b.id === anchor);
      if (idx >= PAGE_SIZE) setVisibleCount((prev) => Math.max(prev, idx + 10));
    }
    return scheduleAnchorFocus(anchor ?? HEADING_ID, onConsumeNav, { fallbackId: HEADING_ID });
  }, [pendingNav, onConsumeNav]);

  const tokens = useMemo(() => tokenizeQuery(query), [query]);

  const matches = useMemo(
    () =>
      indexed.filter(
        ({ entry, haystack }) =>
          (category === 'All' || entry.category === category) && matchesFoldedTokens(haystack, tokens),
      ),
    [indexed, category, tokens],
  );

  const page = useMemo(() => matches.slice(0, visibleCount), [matches, visibleCount]);

  return (
    <div className="space-y-4">
      <header className="deck-card deck-module space-y-3 p-5 sm:p-6">
        <p className="deck-module-line">
          <span className="deck-badge-teal inline-flex items-center gap-1 px-2 py-0.5">
            <SigilClusterIcon className="h-3.5 w-3.5" aria-hidden={true} />
            C4
          </span>
          <span>Archival Combat Reference · {BESTIARY.length} Permanent Bosses</span>
        </p>
        <h1 id={HEADING_ID} tabIndex={-1} className="font-deck text-2xl font-bold tracking-tight sm:text-3xl">
          Bestiary &amp; Boss Matrix
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Every permanent Summon Trial, Story Boss, Battle Tower milestone boss, and Crisis Dungeon threat with verified elemental weaknesses (`+100% = 2×`, `+150% = 2.5×`, `+200% = 3×`), resistances, Stream Phase sigils, and debuff immunities.
        </p>
      </header>

      <details className="deck-card px-4 py-2">
        <summary className="deck-touch flex cursor-pointer items-center font-deck text-sm font-bold text-[var(--accent-defense-strong)]">
          Expand Command Stance &amp; Sigil Break Schematic
        </summary>
        <div className="mt-3">
          <CommandStanceSigilSvg />
        </div>
      </details>

      <section className="deck-card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            aria-label="Search Bestiary bosses"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search boss, weakness (Ice, Wind, Non-Elemental), sigil (Diamond, Circle), or debuff…"
            className="deck-control min-w-[220px] flex-1 px-3 text-sm"
          />
          <select
            aria-label="Filter Bestiary by encounter type"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as 'All' | BestiaryEntry['category']);
              setVisibleCount(PAGE_SIZE);
            }}
            className="deck-control px-3 text-xs font-semibold"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Encounter Types' : cat}
              </option>
            ))}
          </select>
        </div>
        <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
          Showing {page.length} of {matches.length} matching permanent bosses
        </p>
      </section>

      {page.length === 0 ? (
        <p className="deck-inset p-5 text-sm text-[var(--text-secondary)]">
          No bosses match those filters. Clear search or switch encounter type.
        </p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {page.map(({ entry, title }) => (
            <BestiaryCard key={entry.id} entry={entry} title={title} spoilerSafe={spoilerSafe} />
          ))}
        </div>
      )}

      {visibleCount < matches.length && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              const nextFirstId = matches[page.length]?.entry.id;
              setVisibleCount((c) => c + PAGE_SIZE);
              if (nextFirstId) {
                cancelFocusRef.current?.();
                cancelFocusRef.current = scheduleAnchorFocus(nextFirstId, () => {
                  cancelFocusRef.current = null;
                });
              }
            }}
            className="deck-btn-primary deck-touch px-5 text-xs"
          >
            Load {Math.min(PAGE_SIZE, matches.length - page.length)} More Bosses ({matches.length - page.length} remaining)
          </button>
        </div>
      )}

      <ScratchpadBox
        noteKey="bestiary-notes"
        label="Boss Strategy Notes"
        placeholder="Save debuff pairings, cleanse timings, or Force Gauge break setups…"
      />
    </div>
  );
}
