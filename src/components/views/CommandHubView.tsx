import { memo, useMemo, type ComponentType } from 'react';
import { AlertTriangle, ArrowRight, Bookmark, CheckCircle2 } from 'lucide-react';
import { CHARACTER_QUESTS, PITFALL_WATCHPOINTS, STORY_CHAPTERS } from '../../data/campaignsAndRoster';
import { calcProgressPercent, getProgressSummary } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { parseRouteBookmark } from '../../lib/storage';
import type { ActiveView, CampaignSagaId } from '../../types/guide';
import { CommandStanceSigilSvg } from '../svg/CommandStanceSigilSvg';
import { CompilationTimelineSvg } from '../svg/CompilationTimelineSvg';
import { DeckCheckbox } from '../ui/DeckCheckbox';
import { GameTitleLockup } from '../ui/GameEmblem';
import {
  ArchiveTrophyIcon,
  BattleTowerIcon,
  ChocoboFeatherIcon,
  CrisisTranceIcon,
  HighwindHullIcon,
  HolocronShardIcon,
  OverboostArmoryIcon,
  RosterStreamIcon,
  SigilClusterIcon,
  StoryCampaignIcon,
  SummonPactIcon,
} from '../ui/GameIcons';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';

interface BookmarkTarget {
  readonly id: string;
  readonly saga: CampaignSagaId;
  readonly label: string;
}

const BOOKMARK_BY_ID = new Map<string, BookmarkTarget>([
  ...STORY_CHAPTERS.map(
    (c): [string, BookmarkTarget] => [
      c.id,
      { id: c.id, saga: c.saga, label: `${c.sagaLabel} Ch. ${c.chapterNumber}` },
    ],
  ),
  ...CHARACTER_QUESTS.map(
    (q): [string, BookmarkTarget] => [
      q.id,
      { id: q.id, saga: 'character-quests', label: `${q.character} — ${q.title}` },
    ],
  ),
]);

export const CommandHubView = memo(function CommandHubView({
  onNavigate,
}: {
  onNavigate: (view: ActiveView, anchorId?: string, saga?: CampaignSagaId) => void;
}) {
  const { state, toggleReviewedWatchpoint } = useGuideProgress();
  const { spoilerSafe, routeBookmark, reviewedWatchpoints } = state.preferences;
  const summary = useMemo(() => getProgressSummary(state.checked), [state.checked]);
  const bookmarkedEntry = useMemo(() => {
    const parsed = parseRouteBookmark(routeBookmark);
    return parsed ? BOOKMARK_BY_ID.get(parsed.entryId) : undefined;
  }, [routeBookmark]);
  const reviewedSet = useMemo(() => new Set(reviewedWatchpoints), [reviewedWatchpoints]);

  const buckets = useMemo<
    readonly {
      title: string;
      done: number;
      total: number;
      view: ActiveView;
      anchorId?: string;
      saga?: CampaignSagaId;
      note: string;
      icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    }[]
  >(
    () => [
      {
        title: 'Story Campaigns',
        done: summary.storyDone,
        total: summary.storyTotal,
        view: 'campaigns',
        saga: 'ff7',
        note: '42 chapters across all 7 Compilation sagas (0 Stamina)',
        icon: StoryCampaignIcon,
      },
      {
        title: 'Character Quests',
        done: summary.charQuestsDone,
        total: summary.charQuestsTotal,
        view: 'campaigns',
        saga: 'character-quests',
        note: '5 permanent solo stories (Cloud, Tifa, Aerith, Barret, Zack)',
        icon: RosterStreamIcon,
      },
      {
        title: 'Playable Roster & Roles',
        done: summary.charactersDone,
        total: summary.charactersTotal,
        view: 'expeditions',
        anchorId: 'char-01',
        note: '16 playable characters · Lv. 100 & Role Streams',
        icon: RosterStreamIcon,
      },
      {
        title: 'Permanent Summon Trials',
        done: summary.summonsDone,
        total: summary.summonsTotal,
        view: 'endgame',
        anchorId: 'sum-01',
        note: '7 Single + 3 Double Summons & EX mechanics',
        icon: SummonPactIcon,
      },
      {
        title: 'Permanent Battle Towers',
        done: summary.towersDone,
        total: summary.towersTotal,
        view: 'endgame',
        anchorId: 'twr-mf-10',
        note: 'Midgar Falls B100 + 6 Colosseum Towers B50',
        icon: BattleTowerIcon,
      },
      {
        title: 'Permanent Crisis Dungeons',
        done: summary.dungeonsDone,
        total: summary.dungeonsTotal,
        view: 'endgame',
        anchorId: 'cd-01',
        note: '21 Crisis Dungeons (14 N/H/VH + 7 H/VH) & 11 Criterion',
        icon: CrisisTranceIcon,
      },
      {
        title: 'Highwind Collection Relics',
        done: summary.highwindDone,
        total: summary.highwindTotal,
        view: 'expeditions',
        anchorId: 'hw-01',
        note: '14 roster-wide passive relic categories (Hull Lv. 120)',
        icon: HighwindHullIcon,
      },
      {
        title: 'Chocobo Expeditions',
        done: summary.chocoboDone,
        total: summary.chocoboTotal,
        view: 'expeditions',
        anchorId: 'cho-01',
        note: '21 permanent regions (75% unlock / 100% discoveries)',
        icon: ChocoboFeatherIcon,
      },
      {
        title: 'Steam Achievements',
        done: summary.achievementsDone,
        total: summary.achievementsTotal,
        view: 'achievements',
        note: '82 official Steam achievements (66 Story + 16 Tower)',
        icon: ArchiveTrophyIcon,
      },
    ],
    [summary],
  );

  return (
    <div className="space-y-5">
      <header className="ec-briefing-stage space-y-4 p-4 sm:p-6">
        <div className="ec-briefing-grid">
          <GameTitleLockup />

          <aside aria-label="Archival Briefing Status" className="ec-briefing-rail space-y-3.5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
              <span className="deck-badge-teal inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[11px] font-semibold">
                <HolocronShardIcon className="h-3.5 w-3.5" aria-hidden={true} />
                C0 · VER 4.0.10
              </span>
              <span className="deck-badge-amber inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[10px] font-semibold">
                <span className="ec-diamond-pip" aria-hidden="true" />
                Archive · Oct 6, 2026
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span>Permanent Archive Sync</span>
                <span className="font-mono text-[var(--accent-teal-strong)]">
                  {summary.overallDone} / {summary.overallTotal} ({summary.overallPercent}%)
                </span>
              </div>
              <progress
                value={summary.overallDone}
                max={summary.overallTotal}
                aria-label="Overall Ever Crisis archive checklist progress"
                className="deck-progress-bar"
              />
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() =>
                  bookmarkedEntry
                    ? onNavigate('campaigns', bookmarkedEntry.id, bookmarkedEntry.saga)
                    : onNavigate('campaigns', undefined, 'ff7')
                }
                className="deck-btn-primary deck-touch inline-flex items-center justify-between gap-2 px-3.5 text-xs"
              >
                <span className="inline-flex min-w-0 items-center gap-2 truncate">
                  <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {bookmarkedEntry ? `Resume · ${bookmarkedEntry.label}` : 'Open Story Campaigns (C1)'}
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onNavigate('armory')}
                  className="deck-btn-ghost deck-touch inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold"
                >
                  <OverboostArmoryIcon className="h-4 w-4 shrink-0 text-[var(--accent-teal-strong)]" aria-hidden={true} />
                  <span>R. Ability &amp; Armory</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('bestiary')}
                  className="deck-btn-ghost deck-touch inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold"
                >
                  <SigilClusterIcon className="h-4 w-4 shrink-0 text-[var(--accent-teal-strong)]" aria-hidden={true} />
                  <span>Boss Sigil Matrix</span>
                </button>
              </div>
            </div>
          </aside>
        </div>

        <div className="deck-callout-amber space-y-1.5 p-3.5 text-sm">
          <p className="font-deck font-bold text-[var(--accent-amber-strong)]">
            Archival Edition Notice (Verified Final Game State)
          </p>
          <p className="text-[var(--text-secondary)]">
            Square Enix permanently closed <em>Final Fantasy VII: Ever Crisis</em> servers across iOS, Android, and PC (Steam) on <strong>October 6, 2026 (11:00 PM PDT) / October 7, 2026 (15:00 JST)</strong> at Ver. 4.0.10 with no offline mode. This Command Deck preserves the complete final permanent game — all <strong>7 Compilation story campaigns (42 chapters + 5 Character Quests)</strong>, <strong>16 playable characters</strong>, <strong>10 Summon Trials</strong>, <strong>7 Battle Towers</strong>, <strong>21 Crisis Dungeons</strong>, <strong>Highwind &amp; Chocobo Expeditions</strong>, <strong>Bestiary</strong>, <strong>Permanent Armory &amp; 59 Materia Synthesis Recipes</strong>, and <strong>82 Steam Achievements</strong> — while keeping retired limited-time events separate from permanent completion.
          </p>
        </div>
      </header>

      <section aria-labelledby="hub-buckets-heading" className="deck-card deck-module space-y-3 p-4 sm:p-5">
        <div className="deck-module-line justify-between">
          <span className="inline-flex items-center gap-1.5">
            <HolocronShardIcon className="h-3.5 w-3.5" aria-hidden={true} />
            Archive Telemetry Ledger
          </span>
          <span>9 Permanent Channels</span>
        </div>
        <h2 id="hub-buckets-heading" className="font-deck text-lg font-bold">
          Permanent Completion Breakdown
        </h2>
        <ol className="space-y-2">
          {buckets.map((bucket, index) => {
            const pct = calcProgressPercent(bucket.done, bucket.total);
            const BucketIcon = bucket.icon;
            return (
              <li key={bucket.title} className="deck-ledger-row deck-inset">
                <span className="deck-ledger-address deck-badge-violet inline-flex items-center gap-1.5 px-2 py-1 font-mono text-[11px] font-medium">
                  <BucketIcon className="h-3.5 w-3.5" aria-hidden={true} />
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="deck-ledger-details min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-deck text-sm font-bold">{bucket.title}</h3>
                    <span className="deck-badge-defense px-1.5 py-0.5 font-mono text-[11px]">
                      {bucket.done}/{bucket.total}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{bucket.note}</p>
                </div>
                <div className="deck-ledger-meter space-y-1">
                  <progress
                    value={bucket.done}
                    max={bucket.total}
                    aria-label={`${bucket.title} progress`}
                    className="deck-progress-bar"
                  />
                  <span className="block font-mono text-[11px] text-[var(--text-muted)]">{pct}% synced</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(bucket.view, bucket.anchorId, bucket.saga)}
                  className="deck-ledger-access deck-btn-ghost deck-touch inline-flex items-center gap-1 px-2.5 text-xs font-semibold"
                >
                  Open
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="hub-watchpoints-heading" className="deck-card deck-module space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="hub-watchpoints-heading" className="inline-flex items-center gap-2 font-deck text-lg font-bold">
              <SigilClusterIcon className="h-5 w-5 text-[var(--accent-attack-strong)]" aria-hidden={true} />
              Critical Account, Key &amp; Resource Watchpoints
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Check off each permanent trap or archival rule once reviewed ({reviewedWatchpoints.length}/{PITFALL_WATCHPOINTS.length} reviewed).
            </p>
          </div>
        </div>

        <ul className="grid gap-3 lg:grid-cols-2" role="list">
          {PITFALL_WATCHPOINTS.map((wp) => {
            const reviewed = reviewedSet.has(wp.id);
            const badgeClass =
              wp.severity === 'Critical'
                ? 'deck-badge-attack'
                : wp.severity === 'High'
                  ? 'deck-badge-amber'
                  : 'deck-badge-defense';
            return (
              <li key={wp.id} id={wp.id} tabIndex={-1} className="deck-inset flex items-start gap-2.5 p-3.5">
                <DeckCheckbox
                  checked={reviewed}
                  onChange={() => toggleReviewedWatchpoint(wp.id)}
                  ariaLabel={`Mark watchpoint reviewed: ${wp.title}`}
                />
                <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-deck text-sm font-bold">
                      <SpoilerText text={wp.title} spoilerSafe={spoilerSafe} allowReveal />
                    </h3>
                    <span className={`${badgeClass} inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold`}>
                      {reviewed ? (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      )}
                      {wp.severity}
                    </span>
                  </div>
                  <p className="text-[var(--text-muted)]">
                    <strong className="text-[var(--text-primary)]">When: </strong>
                    {wp.whenItHappens}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    <SpoilerText text={wp.whatToDo} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate(wp.targetView, wp.targetAnchorId)}
                    className="deck-btn-ghost deck-touch mt-1 inline-flex items-center gap-1.5 px-2.5 text-xs font-semibold"
                  >
                    Open Related Station
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Validated Custom Inline SVGs */}
      <section aria-labelledby="hub-timeline-heading" className="deck-card space-y-3 p-4 sm:p-5">
        <h2 id="hub-timeline-heading" className="font-deck text-lg font-bold">
          Compilation 7-Saga Timeline &amp; Story-Gated Feature Unlocks
        </h2>
        <CompilationTimelineSvg spoilerSafe={spoilerSafe} />
      </section>

      <section aria-labelledby="hub-stance-heading" className="deck-card space-y-3 p-4 sm:p-5">
        <h2 id="hub-stance-heading" className="font-deck text-lg font-bold">
          Command Stance Polarity &amp; Stream Phase Sigil Break Reference
        </h2>
        <CommandStanceSigilSvg />
      </section>

      <ScratchpadBox
        noteKey="hub-notes"
        label="Command Hub Notes"
        placeholder="Record your archival progress, favorite party comps, or wishlist priorities…"
      />
    </div>
  );
});
