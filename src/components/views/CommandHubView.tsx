import { memo, useMemo, type ComponentType } from 'react';
import { AlertTriangle, ArrowRight, Bookmark, CheckCircle2 } from 'lucide-react';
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
  const { playstyle, setPlaystyle } = useCompanionMode();
  const { spoilerSafe, routeBookmark, reviewedWatchpoints } = state.preferences;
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
                <span>{playstyleSummary.shortLabel} Checklist</span>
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

        <div className="deck-callout-amber space-y-2 p-3.5 text-sm">
          <p className="font-deck font-bold text-[var(--accent-amber-strong)]">
            Official Service Offline (October 2026 EoS) — Preservation &amp; NeverCrisis Alternative
          </p>
          <p className="text-[var(--text-secondary)]">
            Square Enix permanently shut down official <em>Final Fantasy VII: Ever Crisis</em> servers across iOS, Android, and PC (Steam) on <strong>October 6, 2026 (11:00 PM PDT) / October 7, 2026 (15:00 JST)</strong> at Ver. 4.0.10 with no official offline mode. This Command Deck preserves the complete final permanent game — all <strong>7 Compilation story campaigns (42 chapters + 5 Character Quests)</strong>, <strong>16 playable characters</strong>, <strong>10 Summon Trials</strong>, <strong>7 Battle Towers</strong>, <strong>21 Crisis Dungeons</strong>, <strong>Highwind &amp; Chocobo Expeditions</strong>, <strong>Bestiary</strong>, <strong>Permanent Armory &amp; 59 Materia Synthesis Recipes</strong>, and <strong>82 Steam Achievements</strong>.
          </p>
          <p className="text-[var(--text-secondary)]">
            <strong>Only playable alternative today (if you still have your PC game files):</strong>{' '}
            <a
              href="https://github.com/DelistedCloud/NeverCrisis"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--accent-teal-strong)] underline underline-offset-2 hover:opacity-85"
            >
              DelistedCloud/NeverCrisis
            </a>{' '}
            — a free, fan-made self-hosted local server for Windows 10/11 x64 that keeps the single-player stories, dungeons, Battle Towers, solo events, Chocobos, Highwind, and crafting playable offline on your own machine.
          </p>
        </div>

        <section
          id="nevercrisis-server"
          aria-labelledby="nevercrisis-heading"
          className="deck-inset space-y-3 p-4 text-xs sm:text-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-teal-strong)]">
                Community Offline Preservation Server (Windows 10/11 x64)
              </p>
              <h2 id="nevercrisis-heading" className="font-deck text-base font-bold">
                Playing Offline with NeverCrisis (Requires Existing ~47 GB Steam/PC Files)
              </h2>
            </div>
            <a
              href="https://github.com/DelistedCloud/NeverCrisis"
              target="_blank"
              rel="noopener noreferrer"
              className="deck-btn-ghost deck-touch inline-flex items-center gap-1.5 px-3 text-xs font-semibold"
            >
              <span>GitHub: DelistedCloud/NeverCrisis</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
              <h3 className="font-deck text-sm font-bold text-[var(--accent-amber-strong)]">
                1. Required Existing Files &amp; Setup
              </h3>
              <ul className="list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
                <li><strong>Windows 10/11 x64</strong> with <strong>port 443 free</strong> (no Steam client or internet needed).</li>
                <li>Your own complete <strong>~47 GB PC install</strong>: <code>FF7EC.exe</code>, <code>GameAssembly.dll</code>, <code>FF7EC_Data\</code> (387 MB), and critically <strong><code>octo\</code> (46.5 GB / ~235,000 files)</strong> downloaded while servers were live — without <code>octo\</code>, battles cannot load.</li>
                <li>Unzip NeverCrisis into the game folder and run <strong><code>FF7ECServer.exe</code></strong> (accept one-time per-launch Windows <code>hosts</code> admin prompt; cleaned up on exit).</li>
              </ul>
            </div>

            <div className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
              <h3 className="font-deck text-sm font-bold text-[var(--accent-teal-strong)]">
                2. What Works vs. Permanently Gone
              </h3>
              <p className="text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Works:</strong> All story campaigns, side &amp; character stories, dungeons, Battle Towers, daily quests, solo events (incl. Clash &amp; Crisis Battle; reopen ended events via <code>events.ini</code> or <code>--reopen-events</code>), banners open through Oct 7, 2026, shops, crafting, Chocobos, Highwind, season pass, and a solo personal guild (<code>solo_counts_as_coop</code> is ON by default so solo clears count for co-op missions).
              </p>
              <p className="text-[var(--text-secondary)]">
                <strong className="text-[var(--accent-amber-strong)]">Does Not Work:</strong> Online Co-op matchmaking/private rooms, Guild Battles, joining other guilds, Friends, Rankings, Damage Challenge, Featured/Crossover draw tabs (odds deleted by service), real-money shop, and account transfer.
              </p>
            </div>

            <div className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
              <h3 className="font-deck text-sm font-bold text-[var(--accent-violet-strong)]">
                3. Useful Config, CLI &amp; Save Backups
              </h3>
              <ul className="list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
                <li><strong><code>config.ini</code>:</strong> <code>reopen_events</code>, <code>keep_expired_items</code>, <code>infinite_crystals</code>, <code>infinite_stamina</code>, <code>infinite_gil</code>, <code>unlock_season_pass</code>, and <code>solo_counts_as_coop</code>.</li>
                <li><strong>CLI flags:</strong> <code>FF7ECServer.exe --give crystals=3000</code> (see <code>items.txt</code>), <code>--reopen-events</code>, <code>--reset-account</code>, <code>--restore-account</code>.</li>
                <li><strong>Back up saves together:</strong> copy <code>data\</code>, <code>save\GameSave\</code>, and <code>ff7ec_account_id.txt</code>.</li>
              </ul>
            </div>
          </div>
        </section>
      </header>

      <section aria-labelledby="hub-buckets-heading" className="deck-card deck-module space-y-3 p-4 sm:p-5">
        <div className="deck-module-line justify-between">
          <span className="inline-flex items-center gap-1.5">
            <HolocronShardIcon className="h-3.5 w-3.5" aria-hidden={true} />
            Archive Telemetry Ledger
          </span>
          <span>
            {playstyleSummary.done}/{playstyleSummary.total} ({playstyleSummary.percent}%) · {playstyleSummary.shortLabel}
          </span>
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
                    {!bucket.inActivePlaystyle && (
                      <span className="deck-badge-violet px-1.5 py-0.5 font-mono text-[10px]">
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
                    <div className="flex flex-wrap items-center gap-1.5">
                      <RecoveryBadge status={wp.recoveryStatus} compact note={wp.recoveryNote} />
                      <span className={`${badgeClass} inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold`}>
                        {reviewed ? (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        )}
                        {wp.severity}
                      </span>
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
