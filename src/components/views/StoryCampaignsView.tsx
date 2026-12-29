import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, Bookmark, ChevronDown } from 'lucide-react';
import { STEAM_ACHIEVEMENTS } from '../../data/achievementsAndLabels';
import { BESTIARY } from '../../data/bestiaryArmoryAndShops';
import { CHARACTER_QUESTS, STORY_CHAPTERS } from '../../data/campaignsAndRoster';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { cleanSpoilerText, safeTitle } from '../../lib/spoiler';
import { ALL_SCOPES, parseRouteBookmark } from '../../lib/storage';
import type { CampaignSagaId, StoryChapterEntry } from '../../types/guide';
import { DeckCheckbox } from '../ui/DeckCheckbox';
import { ArchiveTrophyIcon, SigilClusterIcon, StoryCampaignIcon } from '../ui/GameIcons';
import { ScopeFilterBar } from '../ui/ScopeFilterBar';
import { matchesScope } from '../ui/scopeUtils';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  scheduleHideCompletedFocusHandoff,
  type NavigationRequest,
} from '../ui/tabListNav';

const HEADING_ID = 'campaigns-heading';
const SAGA_TABS: readonly { id: CampaignSagaId; label: string; shortLabel: string }[] = [
  { id: 'ff7', label: 'FFVII (13)', shortLabel: 'FFVII' },
  { id: 'cc', label: 'Crisis Core (8)', shortLabel: 'CC' },
  { id: 'fs1', label: 'First Soldier Ep. I (8)', shortLabel: 'FS I' },
  { id: 'fs2', label: 'First Soldier Ep. II (6)', shortLabel: 'FS II' },
  { id: 'ac', label: 'Advent Children (1)', shortLabel: 'AC' },
  { id: 'doc', label: 'Dirge of Cerberus (3)', shortLabel: 'DoC' },
  { id: 'bc', label: 'Before Crisis (3)', shortLabel: 'BC' },
  { id: 'character-quests', label: 'Character Quests (5)', shortLabel: 'Char. Q.' },
];
const SAGA_TAB_IDS: readonly CampaignSagaId[] = SAGA_TABS.map((s) => s.id);
const SAGA_SIGILS = ['◯', '△', '✕', '◇'] as const;

const CHAPTER_BY_ID = new Map(STORY_CHAPTERS.map((c) => [c.id, c]));
const CQ_BY_ID = new Map(CHARACTER_QUESTS.map((q) => [q.id, q]));
const BOSS_BY_ID = new Map(BESTIARY.map((b) => [b.id, b]));
const ACH_BY_ID = new Map(STEAM_ACHIEVEMENTS.map((a) => [a.id, a]));
const CHAPTER_LINKS_BY_ID = new Map(
  STORY_CHAPTERS.map((ch) => [
    ch.id,
    {
      bosses: (ch.linkedBossIds ?? [])
        .map((id) => BOSS_BY_ID.get(id))
        .filter((b): b is NonNullable<typeof b> => Boolean(b)),
      achievements: (ch.linkedAchievementIds ?? [])
        .map((id) => ACH_BY_ID.get(id))
        .filter((a): a is NonNullable<typeof a> => Boolean(a)),
    },
  ]),
);

function InlineDrawer({
  label,
  badge,
  badgeClass,
  renderBody,
}: {
  label: string;
  badge: string;
  badgeClass: string;
  renderBody: () => ReactNode;
}) {
  const detailsRef = useRef<HTMLDetailsElement | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <details
      ref={detailsRef}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="deck-inset group"
    >
      <summary className="deck-touch flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-deck text-sm font-bold [&::-webkit-details-marker]:hidden">
        <span>{label}</span>
        <span className="flex shrink-0 items-center gap-2">
          <span className={`${badgeClass} rounded px-2 py-0.5 font-mono text-xs`}>{badge}</span>
          <ChevronDown className="h-4 w-4 text-[var(--text-secondary)] group-open:rotate-180" aria-hidden="true" />
        </span>
      </summary>
      {open && <div className="border-t border-[var(--border-subtle)] p-3">{renderBody()}</div>}
    </details>
  );
}

const ChapterCard = memo(function ChapterCard({
  chapter,
  checked,
  bookmarked,
  spoilerSafe,
  toggleChecked,
  onToggleBookmark,
}: {
  chapter: StoryChapterEntry;
  checked: Readonly<Record<string, true>>;
  bookmarked: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
  onToggleBookmark: (saga: CampaignSagaId, stepId: string, bookmarked: boolean) => void;
}) {
  const isDone = Boolean(checked[chapter.id]);
  const realHeading = `Chapter ${chapter.chapterNumber}: ${chapter.title}`;
  const safeHeading = chapter.spoilerSafeTitle
    ? `Chapter ${chapter.chapterNumber}: ${chapter.spoilerSafeTitle}`
    : cleanSpoilerText(realHeading, true);

  const { bosses, achievements } = CHAPTER_LINKS_BY_ID.get(chapter.id)!;
  const achDone = achievements.filter((a) => checked[a.id]).length;

  return (
    <article id={chapter.id} tabIndex={-1} className="deck-card space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <DeckCheckbox
            id={`${chapter.id}-check`}
            checked={isDone}
            onChange={() => toggleChecked(chapter.id)}
            ariaLabel={`Mark ${chapter.sagaLabel} Chapter ${chapter.chapterNumber} complete`}
          />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              <span className="deck-badge-teal rounded px-2 py-0.5 font-semibold">{chapter.sagaLabel}</span>
              <span className="deck-badge-defense rounded px-2 py-0.5">0 Stamina</span>
              <span className="text-[var(--text-muted)]">{chapter.releaseDate}</span>
            </div>
            <h2 className="font-deck text-lg font-bold tracking-tight">
              <SpoilerRevealTitle safeText={safeHeading} realText={realHeading} spoilerSafe={spoilerSafe} />
            </h2>
          </div>
        </div>
        <button
          type="button"
          aria-pressed={bookmarked}
          onClick={() => onToggleBookmark(chapter.saga, chapter.id, bookmarked)}
          className={`deck-touch inline-flex items-center gap-1.5 px-3 text-xs font-semibold ${
            bookmarked ? 'deck-btn-active' : 'deck-btn-ghost'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          {bookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>
      </div>

      {chapter.warningBanner && (
        <div className="deck-callout-attack flex items-start gap-2.5 p-3 text-xs sm:text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-attack-strong)]" aria-hidden="true" />
          <p>
            <SpoilerText text={chapter.warningBanner} spoilerSafe={spoilerSafe} allowReveal />
          </p>
        </div>
      )}

      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
        <SpoilerText text={chapter.summary} spoilerSafe={spoilerSafe} allowReveal />
      </p>

      <ol className="list-decimal space-y-1.5 pl-5 text-sm text-[var(--text-primary)]">
        {chapter.objectives.map((obj) => (
          <li key={obj}>
            <SpoilerText text={obj} spoilerSafe={spoilerSafe} allowReveal />
          </li>
        ))}
      </ol>

      {/* Inline Boss Sigil Priority & Tactical Checklist */}
      <div className="deck-holocron space-y-2.5 p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-deck text-sm font-bold text-[var(--accent-violet-strong)]">
            Boss Sigil Priority &amp; Tactical Checklist
          </p>
          <span className="deck-badge-amber rounded px-2 py-0.5 font-mono text-[11px] font-semibold">
            <SpoilerText text={chapter.sigilPriority} spoilerSafe={spoilerSafe} />
          </span>
        </div>
        <ul className="list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
          {chapter.tacticalChecklist.map((step) => (
            <li key={step}>
              <SpoilerText text={step} spoilerSafe={spoilerSafe} allowReveal />
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="deck-inset space-y-1 p-3 text-xs">
          <p className="font-deck font-bold text-[var(--accent-defense-strong)]">Story Party vs. Free Party Tip</p>
          <p className="text-[var(--text-secondary)]">
            <SpoilerText text={chapter.storyPartyTip} spoilerSafe={spoilerSafe} allowReveal />
          </p>
        </div>
        {chapter.unlocks && (
          <div className="deck-inset space-y-1 p-3 text-xs">
            <p className="font-deck font-bold text-[var(--accent-teal-strong)]">Permanent Unlocks</p>
            <p className="text-[var(--text-secondary)]">
              <SpoilerText text={chapter.unlocks} spoilerSafe={spoilerSafe} allowReveal />
            </p>
          </div>
        )}
      </div>

      {/* Zero-Redirect Inline Collapsible Dossiers */}
      <div className="space-y-2">
        {bosses.length > 0 && (
          <InlineDrawer
            label="Inline Boss Dossiers (Weaknesses, Sigils & Tactics)"
            badge={`${bosses.length} ${bosses.length === 1 ? 'boss' : 'bosses'}`}
            badgeClass="deck-badge-attack"
            renderBody={() => (
              <ul className="space-y-2.5 text-xs" role="list">
                {bosses.map((boss) => {
                  const bossTitle = safeTitle(boss.name, boss.spoilerSafeName, spoilerSafe);
                  return (
                    <li key={boss.id} className="deck-card space-y-2 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-deck text-sm font-bold">
                          <SigilClusterIcon className="h-4 w-4 text-[var(--accent-attack-strong)]" aria-hidden={true} />
                          {bossTitle}
                        </span>
                        <span className="deck-badge-amber rounded px-2 py-0.5 font-mono">
                          <SpoilerText text={boss.sigils} spoilerSafe={spoilerSafe} />
                        </span>
                      </div>
                      <dl className="grid gap-2 sm:grid-cols-2">
                        <div>
                          <dt className="font-semibold text-[var(--text-primary)]">Weaknesses</dt>
                          <dd className="text-[var(--accent-teal-strong)]">{boss.weaknesses}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[var(--text-primary)]">Resistances</dt>
                          <dd className="text-[var(--text-secondary)]">{boss.resistances}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[var(--text-primary)]">Valid Debuffs</dt>
                          <dd className="text-[var(--text-secondary)]">{boss.validDebuffs}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[var(--text-primary)]">Status Vulnerabilities</dt>
                          <dd className="text-[var(--text-secondary)]">{boss.statusVulnerabilities}</dd>
                        </div>
                      </dl>
                      <p className="text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-primary)]">Tactics: </strong>
                        <SpoilerText text={boss.tactics} spoilerSafe={spoilerSafe} allowReveal />
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          />
        )}

        {achievements.length > 0 ? (
          <InlineDrawer
            label="Mapped Steam Achievements (Check Off Inline)"
            badge={`${achDone} / ${achievements.length}`}
            badgeClass="deck-badge-amber"
            renderBody={() => (
              <ul className="space-y-2 text-xs" role="list">
                {achievements.map((ach) => {
                  const title = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
                  return (
                    <li key={ach.id} className="deck-card flex items-start gap-2 p-2.5">
                      <DeckCheckbox
                        checked={Boolean(checked[ach.id])}
                        onChange={() => toggleChecked(ach.id)}
                        ariaLabel={`Mark Steam achievement complete: ${title}`}
                      />
                      <div className="min-w-0 space-y-0.5">
                        <p className="inline-flex items-center gap-1.5 font-deck text-sm font-bold">
                          <ArchiveTrophyIcon className="h-3.5 w-3.5 text-[var(--accent-amber-strong)]" aria-hidden={true} />
                          {title}
                        </p>
                        <p className="text-[var(--text-secondary)]">
                          <SpoilerText text={ach.requirement} spoilerSafe={spoilerSafe} allowReveal />
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          />
        ) : (
          <p className="inline-flex items-center rounded px-2.5 py-1 font-mono text-[11px] font-semibold deck-badge-violet">
            0 Steam Achievements (Permanent Archival Story Chapter Only)
          </p>
        )}
      </div>
    </article>
  );
});

export function StoryCampaignsView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const {
    state,
    setActiveSaga,
    setRouteBookmark,
    setHideCompleted,
    toggleChecked,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();
  const { checked, preferences } = state;
  const { spoilerSafe, activeSaga, routeBookmark, hideCompleted, activeScopes } = preferences;
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const hideBtnRef = useRef<HTMLButtonElement | null>(null);
  const cancelFocusRef = useRef<(() => void) | null>(null);

  useEffect(() => () => cancelFocusRef.current?.(), []);

  useEffect(() => {
    if (pendingNav?.view !== 'campaigns') return;
    cancelFocusRef.current?.();
    cancelFocusRef.current = null;
    const anchor = pendingNav.anchorId;
    let targetSaga: CampaignSagaId | undefined = pendingNav.saga;
    if (!targetSaga && anchor) {
      if (anchor.startsWith('cq-')) targetSaga = 'character-quests';
      else targetSaga = CHAPTER_BY_ID.get(anchor)?.saga;
    }
    if (targetSaga) setActiveSaga(targetSaga);
    setForcedVisibleId(anchor ?? null);
    return scheduleAnchorFocus(anchor ?? HEADING_ID, onConsumeNav, { fallbackId: HEADING_ID });
  }, [pendingNav, onConsumeNav, setActiveSaga]);

  const bookmarkedEntry = useMemo(() => {
    const parsed = parseRouteBookmark(routeBookmark);
    if (!parsed) return undefined;
    const ch = CHAPTER_BY_ID.get(parsed.entryId);
    if (ch) return { id: ch.id, saga: ch.saga, label: `${ch.sagaLabel} Ch. ${ch.chapterNumber}` };
    const cq = CQ_BY_ID.get(parsed.entryId);
    if (cq) return { id: cq.id, saga: 'character-quests' as const, label: `${cq.character} — ${cq.title}` };
    return undefined;
  }, [routeBookmark]);

  const sagaChapters = useMemo(
    () => STORY_CHAPTERS.filter((c) => c.saga === activeSaga),
    [activeSaga],
  );

  const completedSagas = useMemo(() => {
    const done = new Set<CampaignSagaId>();
    for (const tab of SAGA_TABS) {
      if (tab.id === 'character-quests') {
        if (CHARACTER_QUESTS.every((q) => Boolean(checked[q.id]))) done.add(tab.id);
      } else {
        const list = STORY_CHAPTERS.filter((c) => c.saga === tab.id);
        if (list.length > 0 && list.every((c) => Boolean(checked[c.id]))) done.add(tab.id);
      }
    }
    return done;
  }, [checked]);

  const nextActiveChapter = useMemo(() => {
    if (activeSaga === 'character-quests') {
      const nextQ = CHARACTER_QUESTS.find((q) => !checked[q.id]);
      return nextQ
        ? { id: nextQ.id, eyebrow: nextQ.character, title: nextQ.title }
        : null;
    }
    const nextCh = sagaChapters.find((c) => !checked[c.id]);
    return nextCh
      ? {
          id: nextCh.id,
          eyebrow: `${nextCh.sagaLabel} · Ch. ${nextCh.chapterNumber}`,
          title: safeTitle(nextCh.title, nextCh.spoilerSafeTitle, spoilerSafe),
        }
      : null;
  }, [activeSaga, sagaChapters, checked, spoilerSafe]);

  const checkedForHide = hideCompleted ? checked : null;

  const visibleChapters = useMemo(() => {
    return sagaChapters.filter((ch) => {
      if (ch.id === forcedVisibleId) return true;
      if (!matchesScope(ch.scopes, activeScopes)) return false;
      if (!checkedForHide) return true;
      const relevantIds = [ch.id, ...(ch.linkedAchievementIds ?? [])];
      return relevantIds.some((id) => !checkedForHide[id]);
    });
  }, [sagaChapters, forcedVisibleId, checkedForHide, activeScopes]);

  const visibleCharQuests = useMemo(() => {
    return CHARACTER_QUESTS.filter((q) => {
      if (q.id === forcedVisibleId) return true;
      if (!matchesScope(q.scopes, activeScopes)) return false;
      if (!checkedForHide) return true;
      return !checkedForHide[q.id];
    });
  }, [forcedVisibleId, checkedForHide, activeScopes]);

  const selectSaga = useCallback(
    (nextSaga: CampaignSagaId) => {
      setForcedVisibleId(null);
      setActiveSaga(nextSaga);
    },
    [setActiveSaga],
  );

  const handleToggleItem = useCallback(
    (id: string) => {
      if (hideCompleted && id !== forcedVisibleId && !checked[id]) {
        const ch = CHAPTER_BY_ID.get(id);
        if (ch) {
          const allAchsDone = (ch.linkedAchievementIds ?? []).every((aid) => Boolean(checked[aid]));
          if (allAchsDone) {
            scheduleHideCompletedFocusHandoff(
              visibleChapters.map((c) => c.id),
              id,
              hideBtnRef.current,
            );
          }
        } else if (CQ_BY_ID.has(id)) {
          scheduleHideCompletedFocusHandoff(
            visibleCharQuests.map((q) => q.id),
            id,
            hideBtnRef.current,
          );
        }
      }
      toggleChecked(id);
    },
    [hideCompleted, forcedVisibleId, checked, visibleChapters, visibleCharQuests, toggleChecked],
  );

  const handleToggleBookmark = useCallback(
    (saga: CampaignSagaId, stepId: string, isBookmarked: boolean) => {
      setRouteBookmark(isBookmarked ? '' : `${saga}:${stepId}`);
    },
    [setRouteBookmark],
  );

  const jumpToBookmark = () => {
    if (!bookmarkedEntry) return;
    cancelFocusRef.current?.();
    setActiveSaga(bookmarkedEntry.saga);
    setForcedVisibleId(bookmarkedEntry.id);
    cancelFocusRef.current = scheduleAnchorFocus(bookmarkedEntry.id, () => {
      cancelFocusRef.current = null;
    });
  };

  return (
    <div className="space-y-4">
      <header className="deck-card deck-module space-y-3 p-5 sm:p-6">
        <p className="deck-module-line">
          <span className="deck-badge-teal inline-flex items-center gap-1 px-2 py-0.5">
            <StoryCampaignIcon className="h-3.5 w-3.5" aria-hidden={true} />
            C1
          </span>
          <span>Multi-Timeline Story Archive · 7 Sagas (42 Chapters) + 5 Character Quests</span>
        </p>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center">
          <div className="min-w-0 space-y-2">
            <h1 id={HEADING_ID} tabIndex={-1} className="font-deck text-2xl font-bold tracking-tight sm:text-3xl">
              Compilation Story Campaigns
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Story Quests cost <strong>0 Stamina</strong>. Use <strong>Story Party</strong> on first clear for bonus Blue Crystals, or switch to <strong>Free Party</strong> to bypass tough forced-character walls and re-clear later. Every chapter embeds its bosses and mapped Steam Achievements right inside the card.
            </p>
          </div>
          <div className="ec-briefing-rail flex min-w-0 items-center justify-between gap-3 p-3">
            <div className="min-w-0 space-y-0.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-amber-strong)]">
                {nextActiveChapter ? 'NEXT' : 'CLEAR'}
              </p>
              {nextActiveChapter ? (
                <>
                  <p className="truncate font-mono text-[11px] text-[var(--accent-teal-strong)]">
                    {nextActiveChapter.eyebrow}
                  </p>
                  <p className="truncate font-deck text-sm font-bold text-[var(--text-primary)]">
                    {nextActiveChapter.title}
                  </p>
                </>
              ) : (
                <p className="font-deck text-sm font-bold text-[var(--accent-teal-strong)]">
                  Timeline Complete
                </p>
              )}
            </div>
            {nextActiveChapter && (
              <button
                type="button"
                onClick={() => {
                  cancelFocusRef.current?.();
                  setForcedVisibleId(nextActiveChapter.id);
                  cancelFocusRef.current = scheduleAnchorFocus(nextActiveChapter.id, () => {
                    cancelFocusRef.current = null;
                  });
                }}
                className="deck-btn-primary deck-touch shrink-0 px-3 text-xs"
              >
                Select
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Multi-Timeline Saga Switcher */}
      <div
        role="tablist"
        aria-label="Compilation story timelines"
        className="deck-tab-tray flex flex-wrap gap-1.5 p-2.5"
      >
        {SAGA_TABS.map((tab, index) => {
          const selected = activeSaga === tab.id;
          const sagaCleared = completedSagas.has(tab.id);
          return (
            <button
              key={tab.id}
              id={`saga-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="saga-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => selectSaga(tab.id)}
              onKeyDown={(e) => handleTabListKeyDown(e, SAGA_TAB_IDS, activeSaga, selectSaga, 'saga')}
              className={`deck-tab deck-touch inline-flex items-center gap-1.5 px-3 py-1.5 ${
                selected ? 'deck-btn-active' : 'deck-btn-ghost'
              }`}
            >
              <span aria-hidden="true" className="deck-badge-violet inline-flex size-5 shrink-0 items-center justify-center font-sans text-xs">
                {SAGA_SIGILS[index % SAGA_SIGILS.length]}
              </span>
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
              {sagaCleared && (
                <span className="deck-badge-teal px-1 py-0.5 font-mono text-[9px] font-bold tracking-wider">
                  CLEAR
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <section className="deck-card space-y-3 p-4">
        <ScopeFilterBar
          activeScopes={activeScopes}
          compact
          onToggleScope={(scope) => {
            setForcedVisibleId(null);
            toggleScope(scope);
          }}
          onResetScopes={() => {
            setForcedVisibleId(null);
            updatePreferences({ activeScopes: [...ALL_SCOPES] });
          }}
        />
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
          <button
            ref={hideBtnRef}
            type="button"
            aria-pressed={hideCompleted}
            onClick={() => {
              setForcedVisibleId(null);
              setHideCompleted(!hideCompleted);
            }}
            className={`deck-touch px-3 text-xs font-semibold ${
              hideCompleted ? 'deck-btn-active' : 'deck-btn-ghost'
            }`}
          >
            Hide Completed Chapters
          </button>
          <button
            type="button"
            disabled={!bookmarkedEntry}
            onClick={jumpToBookmark}
            className="deck-btn-ghost deck-touch px-3 text-xs font-semibold disabled:opacity-60"
          >
            Jump to Bookmark
            {bookmarkedEntry ? ` · ${bookmarkedEntry.label}` : ''}
          </button>
          <p role="status" className="ml-auto font-mono text-xs text-[var(--text-secondary)]">
            {activeSaga === 'character-quests'
              ? `Showing ${visibleCharQuests.length} of ${CHARACTER_QUESTS.length} character quests`
              : `Showing ${visibleChapters.length} of ${sagaChapters.length} chapters`}
          </p>
        </div>
      </section>

      {/* Active Saga Panel */}
      <div id="saga-panel" role="tabpanel" aria-labelledby={`saga-tab-${activeSaga}`} className="space-y-4">
        {activeSaga === 'character-quests' ? (
          visibleCharQuests.length === 0 ? (
            <p className="deck-callout-defense p-4 text-sm">All Character Quests are marked complete.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {visibleCharQuests.map((q) => {
                const isBookmarked = bookmarkedEntry?.id === q.id;
                return (
                <article key={q.id} id={q.id} tabIndex={-1} className="deck-card space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                      <DeckCheckbox
                        id={`${q.id}-check`}
                        itemId={q.id}
                        checked={Boolean(checked[q.id])}
                        onToggleId={handleToggleItem}
                        ariaLabel={`Mark Character Quest complete: ${q.character} — ${q.title}`}
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                          <span className="deck-badge-violet rounded px-2 py-0.5 font-semibold">{q.character}</span>
                          <span className="text-[var(--text-muted)]">{q.releaseDate}</span>
                        </div>
                        <h2 className="font-deck text-base font-bold">{q.title}</h2>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-pressed={isBookmarked}
                      onClick={() => handleToggleBookmark('character-quests', q.id, isBookmarked)}
                      className={`deck-touch inline-flex shrink-0 items-center gap-1 px-2.5 text-xs font-semibold ${
                        isBookmarked ? 'deck-btn-active' : 'deck-btn-ghost'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                    </button>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">
                    <SpoilerText text={q.summary} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Rewards &amp; Unlocks: </strong>
                    {q.rewards}
                  </p>
                </article>
                );
              })}
            </div>
          )
        ) : visibleChapters.length === 0 ? (
          <p className="deck-callout-defense p-4 text-sm">
            No chapters match the current scope and completion filters in this timeline.
          </p>
        ) : (
          visibleChapters.map((chapter) => (
            <ChapterCard
              key={chapter.id}
              chapter={chapter}
              checked={checked}
              bookmarked={bookmarkedEntry?.id === chapter.id}
              spoilerSafe={spoilerSafe}
              toggleChecked={handleToggleItem}
              onToggleBookmark={handleToggleBookmark}
            />
          ))
        )}
      </div>

      <ScratchpadBox
        noteKey="campaign-notes"
        label="Story Campaigns Scratchpad"
        placeholder="Note Story Party characters needing levels or Extra sections left to clear…"
      />
    </div>
  );
}
