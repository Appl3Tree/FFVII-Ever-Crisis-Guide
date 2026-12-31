import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PLATFORM_EDITION_MATRIX, STEAM_ACHIEVEMENTS } from '../../data/achievementsAndLabels';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { redactSpoilers, safeTitle } from '../../lib/spoiler';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type { ActiveView, CampaignSagaId, GuidePlatform, SteamAchievementEntry } from '../../types/guide';
import { DeckCheckbox } from '../ui/DeckCheckbox';
import { ArchiveTrophyIcon, HolocronShardIcon } from '../ui/GameIcons';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import {
  scheduleAnchorFocus,
  scheduleHideCompletedFocusHandoff,
  type NavigationRequest,
} from '../ui/tabListNav';

const HEADING_ID = 'achievements-heading';
const PAGE_SIZE = 30;

const CATEGORIES: readonly ('All' | SteamAchievementEntry['category'])[] = [
  'All',
  'FFVII Story',
  'Crisis Core Story',
  'First Soldier Ep. I',
  'First Soldier Ep. II',
  'Battle Towers',
];

export function AchievementsArchiveView({
  pendingNav,
  onConsumeNav,
  onNavigate,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
  onNavigate: (view: ActiveView, anchorId?: string, saga?: CampaignSagaId) => void;
}) {
  const { state, toggleChecked, setPlatform, setHideCompleted } = useGuideProgress();
  const { checked, preferences } = state;
  const { spoilerSafe, platform, hideCompleted } = preferences;

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | SteamAchievementEntry['category']>('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const hideBtnRef = useRef<HTMLButtonElement | null>(null);
  const cancelFocusRef = useRef<(() => void) | null>(null);

  useEffect(() => () => cancelFocusRef.current?.(), []);

  useEffect(() => {
    if (pendingNav?.view !== 'achievements') return;
    const anchor = pendingNav.anchorId;
    if (anchor) {
      setQuery('');
      setCategory('All');
      setForcedVisibleId(anchor);
      const idx = STEAM_ACHIEVEMENTS.findIndex((a) => a.id === anchor);
      if (idx >= PAGE_SIZE) setVisibleCount((prev) => Math.max(prev, idx + 12));
    } else {
      setForcedVisibleId(null);
    }
    return scheduleAnchorFocus(anchor ?? HEADING_ID, onConsumeNav, { fallbackId: HEADING_ID });
  }, [pendingNav, onConsumeNav]);

  const indexed = useMemo(
    () =>
      STEAM_ACHIEVEMENTS.map((ach) => {
        const title = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
        return {
          ach,
          title,
          haystack: foldSearch(
            redactSpoilers(`${ach.id} ${ach.number} ${title} ${ach.category} ${ach.requirement}`, spoilerSafe),
          ),
        };
      }),
    [spoilerSafe],
  );

  const tokens = useMemo(() => tokenizeQuery(query), [query]);
  const checkedForHide = hideCompleted ? checked : null;

  const matches = useMemo(
    () =>
      indexed
        .filter(({ ach, haystack }) => {
          if (ach.id === forcedVisibleId) return true;
          if (checkedForHide?.[ach.id]) return false;
          if (category !== 'All' && ach.category !== category) return false;
          return matchesFoldedTokens(haystack, tokens);
        })
        .map(({ ach }) => ach),
    [indexed, forcedVisibleId, checkedForHide, category, tokens],
  );

  const handleToggleAch = useCallback(
    (id: string) => {
      if (hideCompleted && id !== forcedVisibleId && !checked[id]) {
        scheduleHideCompletedFocusHandoff(
          matches.slice(0, visibleCount).map((a) => a.id),
          id,
          hideBtnRef.current,
        );
      }
      toggleChecked(id);
    },
    [hideCompleted, forcedVisibleId, checked, matches, visibleCount, toggleChecked],
  );

  const page = useMemo(() => matches.slice(0, visibleCount), [matches, visibleCount]);
  const totalEarned = useMemo(
    () => STEAM_ACHIEVEMENTS.filter((a) => Boolean(checked[a.id])).length,
    [checked],
  );

  return (
    <div className="space-y-5">
      <header className="deck-card space-y-3 p-5 sm:p-6">
        <p className="deck-module-line">
          <ArchiveTrophyIcon className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden={true} />
          <span>Steam App ID 2484110 · 82 Official Achievements &amp; Platform Archive</span>
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 id={HEADING_ID} tabIndex={-1} className="font-deck text-2xl font-bold tracking-tight sm:text-3xl">
            Steam Achievements &amp; Platform Archive
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <RecoveryBadge status="eos-archived" />
            <span className="deck-badge-teal px-3 py-1 font-mono text-xs font-bold">
              {totalEarned} / {STEAM_ACHIEVEMENTS.length} Earned
            </span>
          </div>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          All <strong>82</strong> official Steam Achievements (<strong>66</strong> Story Chapter &amp; Extra clears + <strong>16</strong> Permanent Battle Tower milestones). <em>Before Crisis</em> (Jul–Aug 2026) did not add Steam achievements, and all Steam achievements became unobtainable after global shutdown on Oct 6, 2026.
        </p>
      </header>

      {/* Filters */}
      <section className="deck-card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            aria-label="Search Steam achievements"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search achievement name, chapter, or Battle Tower…"
            className="deck-control min-w-[220px] flex-1 px-3 text-sm"
          />
          <select
            aria-label="Filter achievements by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as 'All' | SteamAchievementEntry['category']);
              setVisibleCount(PAGE_SIZE);
            }}
            className="deck-control px-3 text-xs font-semibold"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories (82)' : cat}
              </option>
            ))}
          </select>
          <button
            ref={hideBtnRef}
            type="button"
            aria-pressed={hideCompleted}
            onClick={() => {
              setForcedVisibleId(null);
              setHideCompleted(!hideCompleted);
            }}
            className={`deck-touch px-3 text-xs font-semibold ${hideCompleted ? 'deck-btn-active' : 'deck-btn-ghost'}`}
          >
            Hide Earned
          </button>
        </div>
        <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
          Showing {page.length} of {matches.length} matching Steam achievements
        </p>
      </section>

      {/* Achievement List */}
      <div className="grid gap-3 md:grid-cols-2">
        {page.map((ach) => {
          const title = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
          return (
            <article key={ach.id} id={ach.id} tabIndex={-1} aria-label={title} className="deck-card flex flex-col justify-between gap-2.5 p-4">
              <div className="flex items-start gap-2">
                <DeckCheckbox
                  id={`${ach.id}-check`}
                  itemId={ach.id}
                  checked={Boolean(checked[ach.id])}
                  onToggleId={handleToggleAch}
                  ariaLabel={`Mark Steam achievement earned: ${title}`}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    <span className="deck-badge px-1.5 py-0.5 font-semibold">
                      #{String(ach.number).padStart(2, '0')}
                    </span>
                    <span className="deck-badge px-1.5 py-0.5">{ach.category}</span>
                  </div>
                  <h2 className="inline-flex items-center gap-1.5 font-deck text-base font-bold">
                    <ArchiveTrophyIcon className="h-4 w-4 text-[var(--accent-amber-strong)]" aria-hidden={true} />
                    {title}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <SpoilerText text={ach.requirement} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                </div>
              </div>
              {ach.targetAnchorId && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigate(ach.targetView, ach.targetAnchorId)}
                    className="deck-btn-ghost deck-touch inline-flex items-center gap-1.5 px-3 text-xs font-semibold"
                  >
                    Open Chapter / Tower
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {visibleCount < matches.length && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              const nextId = matches[page.length]?.id;
              setVisibleCount((c) => c + PAGE_SIZE);
              if (nextId) {
                cancelFocusRef.current?.();
                cancelFocusRef.current = scheduleAnchorFocus(nextId, () => {
                  cancelFocusRef.current = null;
                });
              }
            }}
            className="deck-btn-primary deck-touch px-5 text-xs"
          >
            Load {Math.min(PAGE_SIZE, matches.length - page.length)} More Achievements (
            {matches.length - page.length} remaining)
          </button>
        </div>
      )}

      {/* Platform & Archival Matrix */}
      <section aria-labelledby="platform-matrix-heading" className="deck-card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="platform-matrix-heading" className="inline-flex items-center gap-2 font-deck text-lg font-bold">
            <HolocronShardIcon className="h-5 w-5 text-[var(--accent-teal-strong)]" aria-hidden={true} />
            Platform Comparison &amp; End-of-Service Archive
          </h2>
          <div role="group" aria-label="Highlight your primary platform" className="flex flex-wrap gap-1.5">
            {(['steam', 'ios', 'android'] as const satisfies readonly GuidePlatform[]).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={platform === p}
                onClick={() => setPlatform(p)}
                className={`deck-touch px-3 text-xs font-semibold uppercase ${
                  platform === p ? 'deck-btn-active' : 'deck-btn-ghost'
                }`}
              >
                {p === 'ios' ? 'iOS' : p === 'android' ? 'Android' : 'Steam (PC)'}
              </button>
            ))}
          </div>
        </div>

        <div className="deck-callout-amber space-y-1.5 p-3 text-xs sm:text-sm">
          <p>{PLATFORM_EDITION_MATRIX.eosSummary}</p>
          <p>
            <strong>Play Offline on PC (Existing Steam Files Required):</strong>{' '}
            <a
              href="https://github.com/DelistedCloud/NeverCrisis"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--accent-teal-strong)] underline underline-offset-2 hover:opacity-85"
            >
              DelistedCloud/NeverCrisis
            </a>{' '}
            (Windows 10/11 x64 fan server for solo play using your own ~47 GB Steam installation; does not restore online co-op or live accounts).
          </p>
          <p>
            <strong>Full Story Video Archive (Faz Faz · 44 Videos / ~35 Hours):</strong>{' '}
            <a
              href="https://meowdb.com/db/ff7-ec/story-archive"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--accent-teal-strong)] underline underline-offset-2 hover:opacity-85"
            >
              https://meowdb.com/db/ff7-ec/story-archive
            </a>
          </p>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          {PLATFORM_EDITION_MATRIX.platforms.map((row) => (
            <article key={row.platform} className="deck-inset space-y-1.5 p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-deck text-sm font-bold">{row.platform}</h3>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">{row.launchDate}</span>
              </div>
              <p className="text-[var(--text-secondary)]"><strong>Storefront:</strong> {row.storefront}</p>
              <p className="text-[var(--text-secondary)]"><strong>Achievements:</strong> {row.achievementsNote}</p>
              <p className="text-[var(--text-secondary)]"><strong>Cross-Save:</strong> {row.crossSaveRule}</p>
              <p className="text-[var(--text-secondary)]"><strong>Currency / Ads:</strong> {row.currencyAndAdsNote}</p>
              <p className="font-semibold text-[var(--accent-amber-strong)]">{row.statusAtEoS}</p>
            </article>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div className="deck-inset space-y-1.5 p-3.5">
            <h3 className="font-deck text-sm font-bold text-[var(--accent-teal-strong)]">
              Shared Cross-Platform In-Game Milestones
            </h3>
            <ul className="list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
              {PLATFORM_EDITION_MATRIX.inGameMilestones.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="deck-inset space-y-1.5 p-3.5">
            <h3 className="font-deck text-sm font-bold text-[var(--text-primary)]">
              Limited / Rotating Profile Battle Badges (Archived)
            </h3>
            <ul className="list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
              {PLATFORM_EDITION_MATRIX.battleBadges.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <ScratchpadBox
        noteKey="achievement-notes"
        label="Achievements & Archive Notes"
        placeholder="Record Steam achievement history, Battle Badges earned, or account archive notes…"
      />
    </div>
  );
}
