import { memo, useMemo } from 'react';
import { AlertTriangle, Archive, ArrowRight, Bookmark, CheckCircle2, ShieldAlert } from 'lucide-react';
import { CHARACTER_QUESTS, PITFALL_WATCHPOINTS, STORY_CHAPTERS } from '../../data/campaignsAndRoster';
import { calcProgressPercent, getProgressSummary } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { parseRouteBookmark } from '../../lib/storage';
import type { ActiveView, CampaignSagaId } from '../../types/guide';
import { CommandStanceSigilSvg } from '../svg/CommandStanceSigilSvg';
import { CompilationTimelineSvg } from '../svg/CompilationTimelineSvg';
import { DeckCheckbox } from '../ui/DeckCheckbox';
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
      },
      {
        title: 'Character Quests',
        done: summary.charQuestsDone,
        total: summary.charQuestsTotal,
        view: 'campaigns',
        saga: 'character-quests',
        note: '5 permanent solo stories (Cloud, Tifa, Aerith, Barret, Zack)',
      },
      {
        title: 'Playable Roster & Roles',
        done: summary.charactersDone,
        total: summary.charactersTotal,
        view: 'expeditions',
        anchorId: 'char-01',
        note: '16 playable characters · Lv. 100 & Role Streams',
      },
      {
        title: 'Permanent Summon Trials',
        done: summary.summonsDone,
        total: summary.summonsTotal,
        view: 'endgame',
        anchorId: 'sum-01',
        note: '7 Single + 3 Double Summons & EX mechanics',
      },
      {
        title: 'Permanent Battle Towers',
        done: summary.towersDone,
        total: summary.towersTotal,
        view: 'endgame',
        anchorId: 'twr-mf-10',
        note: 'Midgar Falls B100 + 6 Colosseum Towers B50',
      },
      {
        title: 'Permanent Crisis Dungeons',
        done: summary.dungeonsDone,
        total: summary.dungeonsTotal,
        view: 'endgame',
        anchorId: 'cd-01',
        note: '21 Crisis Dungeons (14 N/H/VH + 7 H/VH) & 11 Criterion',
      },
      {
        title: 'Highwind Collection Relics',
        done: summary.highwindDone,
        total: summary.highwindTotal,
        view: 'expeditions',
        anchorId: 'hw-01',
        note: '14 roster-wide passive relic categories (Hull Lv. 120)',
      },
      {
        title: 'Chocobo Expeditions',
        done: summary.chocoboDone,
        total: summary.chocoboTotal,
        view: 'expeditions',
        anchorId: 'cho-01',
        note: '21 permanent regions (75% unlock / 100% discoveries)',
      },
      {
        title: 'Steam Achievements',
        done: summary.achievementsDone,
        total: summary.achievementsTotal,
        view: 'achievements',
        note: '82 official Steam achievements (66 Story + 16 Tower)',
      },
    ],
    [summary],
  );

  return (
    <div className="space-y-5">
      <header className="deck-card deck-module space-y-4 p-5 sm:p-6">
        <div className="deck-module-line flex-wrap justify-between">
          <p className="inline-flex items-center gap-2">
            <span className="deck-badge-teal px-2 py-0.5">C0</span>
            <span>Shinra Temporal Holocron · Ver. 4.0.10 Complete Archive</span>
          </p>
          <span className="deck-badge-amber inline-flex items-center gap-1.5 px-2.5 py-1 text-xs normal-case tracking-normal">
            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
            Service Ended Oct 6, 2026 (PDT)
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-center">
          <div className="space-y-4">
            <h1 className="font-deck text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              <span className="block font-mono text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent-teal-strong)]">
                Final Fantasy VII: Ever Crisis
              </span>
              Campaign &amp; Loadout Command Deck
            </h1>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span>Overall Permanent Archive Checklist</span>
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

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  bookmarkedEntry
                    ? onNavigate('campaigns', bookmarkedEntry.id, bookmarkedEntry.saga)
                    : onNavigate('campaigns', undefined, 'ff7')
                }
                className="deck-btn-primary deck-touch inline-flex items-center gap-2 px-4 text-xs"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                {bookmarkedEntry ? `Resume Bookmark · ${bookmarkedEntry.label}` : 'Open Story Campaigns (C1)'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('armory')}
                className="deck-btn-ghost deck-touch inline-flex items-center gap-2 px-4 text-xs font-semibold"
              >
                Open R. Ability 50% Calculator &amp; Armory (C5)
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('bestiary')}
                className="deck-btn-ghost deck-touch inline-flex items-center gap-2 px-4 text-xs font-semibold"
              >
                Open Bestiary &amp; Boss Matrix (C4)
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <figure aria-hidden="true" className="deck-holocron hidden p-3 lg:block">
            <svg focusable="false" viewBox="0 0 240 152" fill="none" className="h-auto w-full">
              <path d="M120 8L176 64L120 120L64 64Z" stroke="var(--signal-cyan)" strokeWidth="2" />
              <path d="M120 22L162 64L120 106L78 64Z" stroke="var(--signal-violet)" strokeDasharray="5 3" />
              <path d="M12 64H64M176 64H228" stroke="var(--border-strong)" />
              <circle cx="120" cy="39" r="6" stroke="var(--signal-amber)" strokeWidth="2.2" />
              <path d="M94 58L101 70H87Z" stroke="var(--signal-cyan)" strokeWidth="2.2" />
              <path d="M141 59L151 69M151 59L141 69" stroke="var(--accent-violet-strong)" strokeWidth="2.2" />
              <path d="M120 55L129 64L120 73L111 64Z" stroke="var(--signal-cyan)" strokeWidth="2.2" />
              <text x="120" y="142" textAnchor="middle" fill="var(--text-primary)" fontSize="11" className="font-mono">
                7 SAGAS · 223 IDS
              </text>
            </svg>
            <figcaption className="mt-2 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              <span>◯ △ ✕ ◇ SIGIL ARRAY</span>
              <span>VER 4.0.10</span>
            </figcaption>
          </figure>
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
          <span>Archive Telemetry Ledger</span>
          <span>9 Permanent Channels</span>
        </div>
        <h2 id="hub-buckets-heading" className="font-deck text-lg font-bold">
          Permanent Completion Breakdown
        </h2>
        <ol className="space-y-2">
          {buckets.map((bucket, index) => {
            const pct = calcProgressPercent(bucket.done, bucket.total);
            return (
              <li key={bucket.title} className="deck-ledger-row deck-inset">
                <span className="deck-ledger-address deck-badge-violet px-2 py-1 font-mono text-[11px] font-medium">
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
              <ShieldAlert className="h-5 w-5 text-[var(--accent-attack-strong)]" aria-hidden="true" />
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
