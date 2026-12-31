import { memo, useEffect, useMemo, useRef, type ComponentType } from 'react';
import { Archive, ArrowRight, Bookmark, CheckCircle2, ChevronDown } from 'lucide-react';
import { CHARACTER_QUESTS, PITFALL_WATCHPOINTS, STORY_CHAPTERS } from '../../data/campaignsAndRoster';
import {
  PLATINUM_STORY_CHAPTER_IDS,
  PLATINUM_TOWER_IDS,
  calcProgressPercent,
  countChecked,
  getPlaystyleProgressSummary,
  getProgressSummary,
} from '../../data/progressIds';
import { useCompanionMode } from '../../hooks/useCompanionMode';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { parseRouteBookmark } from '../../lib/storage';
import type { ActiveView, CampaignSagaId } from '../../types/guide';
import { CommandStanceSigilSvg } from '../svg/CommandStanceSigilSvg';
import { CompilationTimelineSvg } from '../svg/CompilationTimelineSvg';
import { DeckCheckbox } from '../ui/DeckCheckbox';
import { GameTitleLockup } from '../ui/GameEmblem';
import { PlaystyleSelector } from '../ui/PlaystyleSelector';
import { RecoveryBadge } from '../ui/RecoveryBadge';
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
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';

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
  pendingNav,
  onConsumeNav,
}: {
  onNavigate: (view: ActiveView, anchorId?: string, saga?: CampaignSagaId) => void;
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, toggleReviewedWatchpoint } = useGuideProgress();
  const { playstyle, setPlaystyle } = useCompanionMode();
  const { spoilerSafe, routeBookmark, reviewedWatchpoints } = state.preferences;
  const neverCrisisDetailsRef = useRef<HTMLDetailsElement | null>(null);

  useEffect(() => {
    if (pendingNav?.view !== 'hub' || !pendingNav.anchorId) return;
    if (pendingNav.anchorId === 'nevercrisis-server' && neverCrisisDetailsRef.current) {
      neverCrisisDetailsRef.current.open = true;
    }
    return scheduleAnchorFocus(pendingNav.anchorId, onConsumeNav);
  }, [pendingNav, onConsumeNav]);
  const summary = useMemo(() => getProgressSummary(state.checked), [state.checked]);
  const playstyleSummary = useMemo(
    () => getPlaystyleProgressSummary(state.checked, playstyle, summary),
    [state.checked, playstyle, summary],
  );
  const platinumStoryDone = useMemo(
    () => countChecked(state.checked, PLATINUM_STORY_CHAPTER_IDS),
    [state.checked],
  );
  const platinumTowersDone = useMemo(
    () => countChecked(state.checked, PLATINUM_TOWER_IDS),
    [state.checked],
  );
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
      inActivePlaystyle: boolean;
      icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    }[]
  >(
    () => [
      {
        title: 'Story Campaigns',
        done: playstyle === 'platinum' ? platinumStoryDone : summary.storyDone,
        total: playstyle === 'platinum' ? PLATINUM_STORY_CHAPTER_IDS.length : summary.storyTotal,
        view: 'campaigns',
        saga: 'ff7',
        note:
          playstyle === 'platinum'
            ? '35 Steam-achievement chapters across FFVII, CC, FS Ep. I & II'
            : '42 chapters across all 7 Compilation sagas (0 Stamina)',
        inActivePlaystyle: true,
        icon: StoryCampaignIcon,
      },
      {
        title: 'Character Quests',
        done: summary.charQuestsDone,
        total: summary.charQuestsTotal,
        view: 'campaigns',
        saga: 'character-quests',
        note: '5 permanent solo stories (Cloud, Tifa, Aerith, Barret, Zack)',
        inActivePlaystyle: playstyle !== 'platinum',
        icon: RosterStreamIcon,
      },
      {
        title: 'Playable Roster & Roles',
        done: summary.charactersDone,
        total: summary.charactersTotal,
        view: 'expeditions',
        anchorId: 'char-01',
        note: '16 playable characters · Lv. 100 & Role Streams',
        inActivePlaystyle: playstyle === '100%',
        icon: RosterStreamIcon,
      },
      {
        title: 'Permanent Summon Trials',
        done: summary.summonsDone,
        total: summary.summonsTotal,
        view: 'endgame',
        anchorId: 'sum-01',
        note: '7 Single + 3 Double Summons & EX mechanics',
        inActivePlaystyle: playstyle === '100%',
        icon: SummonPactIcon,
      },
      {
        title: 'Permanent Battle Towers',
        done: playstyle === 'platinum' ? platinumTowersDone : summary.towersDone,
        total: playstyle === 'platinum' ? PLATINUM_TOWER_IDS.length : summary.towersTotal,
        view: 'endgame',
        anchorId: 'twr-mf-10',
        note:
          playstyle === 'platinum'
            ? '10 Steam-achievement towers (Midgar Falls B50–B100 + 6 Colosseums)'
            : 'Midgar Falls B100 + 6 Colosseum Towers B50',
        inActivePlaystyle: playstyle !== 'story',
        icon: BattleTowerIcon,
      },
      {
        title: 'Permanent Crisis Dungeons',
        done: summary.dungeonsDone,
        total: summary.dungeonsTotal,
        view: 'endgame',
        anchorId: 'cd-01',
        note: '21 Crisis Dungeons (14 N/H/VH + 7 H/VH) & 11 Criterion',
        inActivePlaystyle: playstyle === '100%',
        icon: CrisisTranceIcon,
      },
      {
        title: 'Highwind Collection Relics',
        done: summary.highwindDone,
        total: summary.highwindTotal,
        view: 'expeditions',
        anchorId: 'hw-01',
        note: '14 roster-wide passive relic categories (Hull Lv. 120)',
        inActivePlaystyle: playstyle === '100%',
        icon: HighwindHullIcon,
      },
      {
        title: 'Chocobo Expeditions',
        done: summary.chocoboDone,
        total: summary.chocoboTotal,
        view: 'expeditions',
        anchorId: 'cho-01',
        note: '21 permanent regions (75% unlock / 100% discoveries)',
        inActivePlaystyle: playstyle === '100%',
        icon: ChocoboFeatherIcon,
      },
      {
        title: 'Steam Achievements',
        done: summary.achievementsDone,
        total: summary.achievementsTotal,
        view: 'achievements',
        note: '82 official Steam achievements (66 Story + 16 Tower)',
        inActivePlaystyle: playstyle !== 'story',
        icon: ArchiveTrophyIcon,
      },
    ],
    [summary, playstyle, platinumStoryDone, platinumTowersDone],
  );

  return (
    <div className="space-y-5">
      <section
        id="nevercrisis-server"
        tabIndex={-1}
        aria-labelledby="nevercrisis-heading"
        className="deck-card space-y-2 px-4 pt-4 sm:px-5"
      >
        <p id="nevercrisis-heading" className="flex items-center gap-2 font-deck text-base font-bold">
          <Archive className="h-4 w-4 shrink-0 text-[var(--accent-amber-strong)]" aria-hidden="true" />
          Official service ended
        </p>
        <p className="max-w-prose text-sm leading-relaxed text-[var(--text-secondary)]">
          <a
            href="https://en.ffviiec.com/news/end-of-service"
            className="font-semibold text-[var(--accent-teal-strong)] underline underline-offset-2"
          >
            Square Enix closed the servers
          </a>{' '}
          on iOS, Android, and Steam on October 6, 2026 at 11:00 PM PDT (October 7 at 3:00 PM JST). There is no official offline mode. This guide documents all seven story campaigns and tracks past Steam achievements, which can no longer be earned.
        </p>
        <p className="max-w-prose text-sm leading-relaxed text-[var(--text-secondary)]">
          <a
            href="https://github.com/DelistedCloud/NeverCrisis"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent-teal-strong)] underline underline-offset-2"
          >
            NeverCrisis
          </a>{' '}
          is a free fan project for offline solo play on Windows 10/11 x64. You’ll need your own complete Steam installation (about 47 GB, including the <code>octo</code> folder). It cannot recover live-service accounts or bring back online play. To watch the full narrative without local PC files, see{' '}
          <a
            href="https://meowdb.com/db/ff7-ec/story-archive"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent-teal-strong)] underline underline-offset-2"
          >
            NiaMeowDB’s Faz Faz 44-video Story Archive
          </a>{' '}
          (~35 hours covering FFVII, Crisis Core, First Soldier Ep. I &amp; II, Dirge of Cerberus, all 5 Character Quests, and 23 events).
        </p>
        <details ref={neverCrisisDetailsRef} className="group border-t border-[var(--border-subtle)]">
          <summary className="deck-touch flex cursor-pointer list-none items-center justify-between gap-2 py-2 font-deck text-sm font-semibold [&::-webkit-details-marker]:hidden">
            <span>NeverCrisis setup and save backups</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="grid gap-4 pb-4 text-sm text-[var(--text-secondary)] [overflow-wrap:anywhere] lg:grid-cols-3">
            <div className="space-y-2">
              <h3 className="font-deck font-bold text-[var(--text-primary)]">Before you install</h3>
              <ul className="list-disc space-y-1 pl-4">
                <li>Use Windows 10/11 x64 with port 443 available. You won’t need Steam running or an internet connection to play.</li>
                <li>Your installation needs <code>FF7EC.exe</code>, <code>GameAssembly.dll</code>, <code>FF7EC_Data\</code>, and the <code>octo\</code> folder (about 46.5 GB) downloaded while servers were live. Battles won’t load without it.</li>
                <li>Back up the game folder first. NeverCrisis replaces <code>UnityPlayer.dll</code> and <code>steam_api64.dll</code>. Unzip it into the game folder and run <code>FF7ECServer.exe</code>. It asks for permission to update the Windows hosts file each launch and removes its entries on exit.</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-deck font-bold text-[var(--text-primary)]">What you can play</h3>
              <p>
                <strong>Available:</strong> Story and Character Quests, dungeons, Battle Towers, daily quests, solo events (including Clash and Crisis Battle), shops, crafting, Chocobos, Highwind, season passes, a personal guild, and draws that were still active at shutdown. Solo clears count for co-op missions by default.
              </p>
              <p>
                <strong>Unavailable:</strong> Online co-op and private rooms, Guild Battles, joining other guilds, friends, rankings, Damage Challenge, expired draws, Featured and Crossover draw tabs, real-money purchases, and account transfers.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-deck font-bold text-[var(--text-primary)]">Saves and settings</h3>
              <ul className="list-disc space-y-1 pl-4">
                <li>Back up <code>data\</code>, <code>save\GameSave\</code>, and <code>ff7ec_account_id.txt</code> together.</li>
                <li>Reopen solo events in <code>events.ini</code> or with <code>--reopen-events</code>. The project’s instructions explain <code>config.ini</code> settings for currencies, stamina, expired items, and the season pass.</li>
                <li>See the project’s instructions for adding items with <code>--give</code> (item IDs are in <code>items.txt</code>), starting fresh with <code>--reset-account</code>, or restoring with <code>--restore-account</code>.</li>
              </ul>
            </div>
          </div>
        </details>
      </section>

      <header className="ec-briefing-stage p-4 sm:p-6">
        <div className="ec-briefing-grid">
          <GameTitleLockup />

          <aside aria-label="Guide progress and quick start" className="ec-briefing-rail space-y-3.5 p-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span>{playstyleSummary.shortLabel} Progress</span>
                <span className="font-mono text-[var(--accent-teal-strong)]">
                  {playstyleSummary.done} / {playstyleSummary.total} ({playstyleSummary.percent}%)
                </span>
              </div>
              <progress
                value={playstyleSummary.done}
                max={playstyleSummary.total}
                aria-label={`${playstyleSummary.label} checklist progress`}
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
                    {bookmarkedEntry ? `Resume · ${bookmarkedEntry.label}` : 'Start Story Campaigns'}
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>

              <div className="grid grid-cols-2 gap-2 lg:grid-cols-1 xl:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onNavigate('armory')}
                  className="deck-btn-ghost deck-touch inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold"
                >
                  <OverboostArmoryIcon className="h-4 w-4 shrink-0 text-[var(--accent-teal-strong)]" aria-hidden={true} />
                  <span>Armory &amp; R. Ability</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('bestiary')}
                  className="deck-btn-ghost deck-touch inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold"
                >
                  <SigilClusterIcon className="h-4 w-4 shrink-0 text-[var(--accent-teal-strong)]" aria-hidden={true} />
                  <span>Boss Sigil Guide</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </header>

      <section aria-labelledby="hub-buckets-heading" className="deck-card space-y-3 p-4 sm:p-5">
        <div className="deck-module-line justify-between">
          <span className="inline-flex items-center gap-1.5">
            <HolocronShardIcon className="h-3.5 w-3.5 text-[var(--accent-teal-strong)]" aria-hidden={true} />
            Completion Checklist
          </span>
          <span>{playstyleSummary.shortLabel} Mode</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="hub-buckets-heading" className="font-deck text-lg font-bold">
            Permanent Completion Breakdown
          </h2>
          <PlaystyleSelector playstyle={playstyle} onChange={setPlaystyle} compact />
        </div>
        <p className="text-xs text-[var(--text-secondary)]">{playstyleSummary.description}</p>
        <ol className="space-y-2">
          {buckets.map((bucket, index) => {
            const pct = calcProgressPercent(bucket.done, bucket.total);
            const BucketIcon = bucket.icon;
            return (
              <li
                key={bucket.title}
                className="deck-ledger-row deck-inset"
              >
                <span className="deck-ledger-address deck-badge inline-flex items-center gap-1.5 px-2 py-1 font-mono text-[11px] font-medium">
                  <BucketIcon className="h-3.5 w-3.5 text-[var(--accent-teal-strong)]" aria-hidden={true} />
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="deck-ledger-details min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-deck text-sm font-bold">{bucket.title}</h3>
                    <span className="font-mono text-xs text-[var(--accent-teal-strong)]">
                      {bucket.done}/{bucket.total}
                    </span>
                    {!bucket.inActivePlaystyle && (
                      <span className="deck-badge px-1.5 py-0.5 font-mono text-[11px]">
                        Optional in {playstyleSummary.shortLabel}
                      </span>
                    )}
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
                  <span className="block font-mono text-[11px] text-[var(--text-muted)]">{pct}% complete</span>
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

      <section aria-labelledby="hub-watchpoints-heading" className="deck-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="hub-watchpoints-heading" className="inline-flex items-center gap-2 font-deck text-lg font-bold">
              <SigilClusterIcon className="h-5 w-5 text-[var(--accent-teal-strong)]" aria-hidden={true} />
              Important Account, Key &amp; Resource Rules
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Check off each permanent trap or archival rule once reviewed ({reviewedWatchpoints.length}/{PITFALL_WATCHPOINTS.length} reviewed).
            </p>
          </div>
        </div>

        <ul className="grid gap-3 lg:grid-cols-2" role="list">
          {PITFALL_WATCHPOINTS.map((wp) => {
            const reviewed = reviewedSet.has(wp.id);
            return (
              <li key={wp.id} id={wp.id} tabIndex={-1} className="deck-inset flex items-start gap-2.5 p-3.5">
                <DeckCheckbox
                  checked={reviewed}
                  onChange={() => toggleReviewedWatchpoint(wp.id)}
                  ariaLabel={`Mark rule reviewed: ${wp.title}`}
                />
                <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-deck text-sm font-bold">
                      <SpoilerText text={wp.title} spoilerSafe={spoilerSafe} allowReveal />
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <RecoveryBadge status={wp.recoveryStatus} compact note={wp.recoveryNote} />
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">{wp.severity}</span>
                      {reviewed && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-safe-strong)]">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Reviewed
                        </span>
                      )}
                    </div>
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
                    Open Related Section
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
        label="Guide Notes"
        placeholder="Record your progress, favorite party comps, or wishlist priorities…"
      />
    </div>
  );
});
