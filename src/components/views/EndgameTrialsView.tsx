import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { ChevronDown, KeyRound } from 'lucide-react';
import { STEAM_ACHIEVEMENTS } from '../../data/achievementsAndLabels';
import { BESTIARY } from '../../data/bestiaryArmoryAndShops';
import { BATTLE_TOWERS, CRISIS_DUNGEONS, SUMMON_TRIALS } from '../../data/endgameAndExpeditions';
import { PLATINUM_TOWER_IDS } from '../../data/progressIds';
import { useCompanionMode } from '../../hooks/useCompanionMode';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { redactSpoilers, safeTitle } from '../../lib/spoiler';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type { CrisisDungeonEntry, PreCutoffGate } from '../../types/guide';
import { BossQuickCardList } from '../ui/BossQuickCardList';
import { DeckCheckbox } from '../ui/DeckCheckbox';
import {
  ArchiveTrophyIcon,
  BattleTowerIcon,
  CrisisTranceIcon,
  SigilClusterIcon,
  SummonPactIcon,
} from '../ui/GameIcons';
import { PreCutoffGateBox } from '../ui/PreCutoffGateBox';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  scheduleHideCompletedFocusHandoff,
  type NavigationRequest,
} from '../ui/tabListNav';

type EndgameTab = 'summons' | 'towers' | 'dungeons';
const ENDGAME_TABS: readonly {
  id: EndgameTab;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}[] = [
  { id: 'summons', label: 'Summon Trials (10)', icon: SummonPactIcon },
  { id: 'towers', label: 'Battle Towers (12)', icon: BattleTowerIcon },
  { id: 'dungeons', label: 'Crisis Dungeons (21)', icon: CrisisTranceIcon },
];
const ENDGAME_TAB_IDS: readonly EndgameTab[] = ENDGAME_TABS.map((t) => t.id);
const HEADING_ID = 'endgame-heading';

const BOSS_BY_ID = new Map(BESTIARY.map((b) => [b.id, b]));
const ACH_BY_ID = new Map(STEAM_ACHIEVEMENTS.map((a) => [a.id, a]));
const PLATINUM_TOWER_SET = new Set(PLATINUM_TOWER_IDS);
const PACT_DUNGEONS = CRISIS_DUNGEONS.filter(
  (dungeon): dungeon is CrisisDungeonEntry & { summonMissionLink: string } =>
    Boolean(dungeon.summonMissionLink),
);

const PACT_KEY_PRE_CUTOFF_GATE: PreCutoffGate = {
  gateId: 'gate-endgame-pact-keys',
  title: 'Archival Pact-Key Gate — Dungeon Access & Key Rules',
  cutoffSummary:
    'Live service has ended. During service, using a key without an active Pact mission cost another run, not a permanent lockout.',
  safeSummary:
    'Midgar Falls B10F clear recorded and the historical Pact-Key rule reviewed. No Crisis Dungeon clears are recorded by this gate.',
  recoveryStatus: 'weekly-recoverable',
  requiredItems: [
    {
      id: 'twr-mf-10',
      kind: 'trackable',
      label: 'Record a Midgar Falls B10F clear',
      detail: 'Clearing this floor unlocked Crisis Dungeons and the Crisis Medal Exchange.',
    },
    {
      id: 'wp-dungeon-keys',
      kind: 'watchpoint',
      label: 'Review the Dungeon Key cap and active Pact mission rule',
      detail: 'Keys replenished +3 each Monday at 05:00 JST (Sunday 20:00 UTC), up to 6 held. A clear never counted toward an inactive mission.',
    },
  ],
};

export function EndgameTrialsView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, toggleChecked, toggleReviewedWatchpoint, setHideCompleted } = useGuideProgress();
  const { playstyle } = useCompanionMode();
  const { checked, preferences } = state;
  const { spoilerSafe, hideCompleted, reviewedWatchpoints } = preferences;

  const [activeTab, setActiveTab] = useState<EndgameTab>('summons');
  const [query, setQuery] = useState('');
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const hideBtnRef = useRef<HTMLButtonElement | null>(null);

  const selectTab = useCallback((next: EndgameTab) => {
    setForcedVisibleId(null);
    setActiveTab(next);
  }, []);

  useEffect(() => {
    if (pendingNav?.view !== 'endgame') return;
    const anchor = pendingNav.anchorId;
    if (anchor?.startsWith('sum-')) setActiveTab('summons');
    else if (anchor?.startsWith('twr-')) setActiveTab('towers');
    else if (anchor?.startsWith('cd-')) setActiveTab('dungeons');
    setForcedVisibleId(anchor ?? null);
    setQuery('');
    return scheduleAnchorFocus(anchor ?? HEADING_ID, onConsumeNav, { fallbackId: HEADING_ID });
  }, [pendingNav, onConsumeNav]);

  const indexedSummons = useMemo(
    () =>
      SUMMON_TRIALS.map((s) => ({
        entry: s,
        haystack: foldSearch(
          redactSpoilers(`${s.name} ${s.element} ${s.abilities} ${s.weakness} ${s.sigils} ${s.summonWeapons}`, spoilerSafe),
        ),
      })),
    [spoilerSafe],
  );

  const indexedTowers = useMemo(
    () =>
      BATTLE_TOWERS.map((t) => ({
        entry: t,
        haystack: foldSearch(
          redactSpoilers(
            `${t.name} ${t.towerGroup} ${t.floorTarget} ${t.restrictedRoster} ${t.keyBossAndMechanics} ${t.milestoneFloors
              .map((f) => `${f.floor} ${f.boss} ${f.affinityAndSigil} ${f.battleEffect} ${f.counterStrategy}`)
              .join(' ')}`,
            spoilerSafe,
          ),
        ),
      })),
    [spoilerSafe],
  );

  const indexedDungeons = useMemo(
    () =>
      CRISIS_DUNGEONS.map((d) => ({
        entry: d,
        haystack: foldSearch(
          redactSpoilers(
            `${d.name} ${d.difficulties} ${d.summonMissionLink ?? ''} ${d.initialTrance} ${d.elementAndSigilPriority} ${d.optimalVhRoute.join(' ')} ${(d.normalHardRoute ?? []).join(' ')} ${d.sPlusTactics} ${d.keyBossesAndSigils} ${d.notableRewards}`,
            spoilerSafe,
          ),
        ),
      })),
    [spoilerSafe],
  );

  const tokens = useMemo(() => tokenizeQuery(query), [query]);
  const checkedForHide = hideCompleted ? checked : null;

  const visibleSummons = useMemo(() => {
    if (activeTab !== 'summons') return [];
    return indexedSummons
      .filter(({ entry, haystack }) => {
        if (entry.id === forcedVisibleId) return true;
        if (checkedForHide?.[entry.id]) return false;
        return matchesFoldedTokens(haystack, tokens);
      })
      .map(({ entry }) => entry);
  }, [activeTab, indexedSummons, forcedVisibleId, checkedForHide, tokens]);

  const visibleTowers = useMemo(() => {
    if (activeTab !== 'towers') return [];
    return indexedTowers
      .filter(({ entry, haystack }) => {
        if (entry.id === forcedVisibleId) return true;
        if (checkedForHide) {
          const allDone =
            Boolean(checkedForHide[entry.id]) &&
            entry.linkedAchievementIds.every((id) => Boolean(checkedForHide[id]));
          if (allDone) return false;
        }
        return matchesFoldedTokens(haystack, tokens);
      })
      .map(({ entry }) => entry);
  }, [activeTab, indexedTowers, forcedVisibleId, checkedForHide, tokens]);

  const visibleDungeons = useMemo(() => {
    if (activeTab !== 'dungeons') return [];
    return indexedDungeons
      .filter(({ entry, haystack }) => {
        if (entry.id === forcedVisibleId) return true;
        if (checkedForHide?.[entry.id]) return false;
        return matchesFoldedTokens(haystack, tokens);
      })
      .map(({ entry }) => entry);
  }, [activeTab, indexedDungeons, forcedVisibleId, checkedForHide, tokens]);

  const handleToggleItem = useCallback(
    (id: string) => {
      if (hideCompleted && id !== forcedVisibleId && !checked[id]) {
        if (activeTab === 'summons') {
          scheduleHideCompletedFocusHandoff(visibleSummons.map((s) => s.id), id, hideBtnRef.current);
        } else if (activeTab === 'dungeons') {
          scheduleHideCompletedFocusHandoff(visibleDungeons.map((d) => d.id), id, hideBtnRef.current);
        } else if (activeTab === 'towers') {
          const tower = visibleTowers.find((t) => t.id === id);
          if (tower && tower.linkedAchievementIds.every((aid) => Boolean(checked[aid]))) {
            scheduleHideCompletedFocusHandoff(visibleTowers.map((t) => t.id), id, hideBtnRef.current);
          }
        }
      }
      toggleChecked(id);
    },
    [hideCompleted, forcedVisibleId, checked, activeTab, visibleSummons, visibleDungeons, visibleTowers, toggleChecked],
  );

  return (
    <div className="space-y-4">
      <header className="deck-card space-y-3 p-5 sm:p-6">
        <p className="deck-module-line">
          <BattleTowerIcon className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden={true} />
          <span>Permanent Solo Endgame · Summons, Towers &amp; Crisis Dungeons</span>
        </p>
        <h1 id={HEADING_ID} tabIndex={-1} className="font-deck text-2xl font-bold tracking-tight sm:text-3xl">
          Summon Trials, Battle Towers &amp; Crisis Dungeons
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Tracks <strong>permanent</strong> solo endgame challenges only. Retired rotating/seasonal modes (<em>Summon Trial: Fierce</em>, <em>Singularity/Brutal Towers</em>, <em>Guild Battles</em>, <em>Dungeon/Battle Rankings</em>, and <em>Crash/Exceed Battles</em>) are excluded from permanent completion totals.
        </p>
      </header>

      <div role="tablist" aria-label="Endgame sections" className="deck-tab-tray flex flex-wrap gap-1.5 p-2.5">
        {ENDGAME_TABS.map((tab) => {
          const selected = activeTab === tab.id;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              id={`endgame-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="endgame-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(e) => handleTabListKeyDown(e, ENDGAME_TAB_IDS, activeTab, selectTab, 'endgame')}
              className={`deck-tab deck-touch inline-flex items-center gap-1.5 px-3.5 ${selected ? 'deck-btn-active' : 'deck-btn-ghost'}`}
            >
              <TabIcon className="h-4 w-4 shrink-0" aria-hidden={true} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="deck-card flex flex-wrap items-center gap-2 p-3.5">
        <input
          type="search"
          aria-label="Filter permanent endgame challenges"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by summon, weakness, sigil, character, or dungeon…"
          className="deck-control min-w-[220px] flex-1 px-3 text-sm"
        />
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
          Hide Completed
        </button>
      </div>

      <div id="endgame-panel" role="tabpanel" aria-labelledby={`endgame-tab-${activeTab}`} className="space-y-4">
        {activeTab !== 'towers' && (
          <>
            <PreCutoffGateBox
              gate={PACT_KEY_PRE_CUTOFF_GATE}
              checked={checked}
              reviewedWatchpoints={reviewedWatchpoints}
              spoilerSafe={spoilerSafe}
              onToggleTrackable={toggleChecked}
              onToggleWatchpoint={toggleReviewedWatchpoint}
            />
            <section aria-labelledby="pact-requirements-heading" className="deck-inset space-y-2 p-3.5 text-xs">
              <h2 id="pact-requirements-heading" className="font-deck text-sm font-bold">
                Archived Summon Pact Requirements
              </h2>
              <p className="text-[var(--text-secondary)]">
                These are historical mission requirements, not a clearance checklist. Record any completed dungeons on their own cards.
              </p>
              <dl className="grid gap-2 sm:grid-cols-2">
                {PACT_DUNGEONS.map((dungeon) => (
                  <div key={dungeon.id} className="deck-card p-2.5">
                    <dt className="font-semibold">
                      <SpoilerText text={dungeon.name} spoilerSafe={spoilerSafe} />
                    </dt>
                    <dd className="text-[var(--text-secondary)]">
                      <SpoilerText text={dungeon.summonMissionLink} spoilerSafe={spoilerSafe} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </>
        )}

        {activeTab === 'summons' && (
          <div className="grid gap-3 lg:grid-cols-2">
              {visibleSummons.map((s) => {
                const boss = BOSS_BY_ID.get(s.linkedBossId);
                return (
                  <article key={s.id} id={s.id} tabIndex={-1} className="deck-card space-y-3 p-4">
                    <div className="flex items-start gap-2">
                      <DeckCheckbox
                        id={`${s.id}-check`}
                        itemId={s.id}
                        checked={Boolean(checked[s.id])}
                        onToggleId={handleToggleItem}
                        ariaLabel={`Mark Summon Trial complete: ${s.name}`}
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                        <span className="deck-badge px-2 py-0.5 font-semibold">{s.kind}</span>
                        <span className="deck-badge px-2 py-0.5">{s.element}</span>
                        {s.recoveryStatus && <RecoveryBadge status={s.recoveryStatus} compact />}
                      </div>
                        <h2 className="inline-flex items-center gap-1.5 font-deck text-lg font-bold">
                          <SummonPactIcon className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden={true} />
                          {s.name}
                        </h2>
                      </div>
                    </div>
                    {s.bossQuickCard && (
                      <BossQuickCardList
                        cards={[s.bossQuickCard]}
                        spoilerSafe={spoilerSafe}
                        heading="Summon EX Quick-Card"
                      />
                    )}
                    <dl className="grid gap-2 text-xs sm:grid-cols-2">
                      <div className="deck-inset p-2.5">
                        <dt className="font-semibold">L. Abilities</dt>
                        <dd className="mt-0.5 text-[var(--text-secondary)]">{s.abilities}</dd>
                      </div>
                      <div className="deck-inset p-2.5">
                        <dt className="font-semibold">Weakness / Resistance</dt>
                        <dd className="mt-0.5 text-[var(--accent-teal-strong)]">{s.weakness} · Resist: {s.resistance}</dd>
                      </div>
                      <div className="deck-inset p-2.5">
                        <dt className="font-semibold">EX Sigils</dt>
                        <dd className="mt-0.5 font-mono text-[var(--accent-amber-strong)]">{s.sigils}</dd>
                      </div>
                      <div className="deck-inset p-2.5">
                        <dt className="font-semibold">Valid Debuffs</dt>
                        <dd className="mt-0.5 text-[var(--text-secondary)]">{s.validDebuffs}</dd>
                      </div>
                    </dl>
                    <p className="text-xs text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">Pact &amp; Ability Unlock: </strong>
                      {s.pactUnlockSteps}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">EX Tactics: </strong>
                      {s.tactics}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">Farmable Weapons: </strong>
                      {s.summonWeapons} · <span className="font-mono">{s.streamMemories}</span>
                    </p>
                    {boss && (
                      <details className="deck-inset px-2.5 py-1 text-xs">
                        <summary className="deck-touch flex cursor-pointer items-center font-deck font-bold text-[var(--accent-teal-strong)]">
                          Full Boss Notes ({boss.name})
                        </summary>
                        <div className="mt-2 space-y-1 text-[var(--text-secondary)]">
                          <p><strong className="text-[var(--text-primary)]">Status Vulnerabilities: </strong>{boss.statusVulnerabilities}</p>
                          <p><strong className="text-[var(--text-primary)]">Notes: </strong>{boss.tactics}</p>
                        </div>
                      </details>
                    )}
                  </article>
                );
              })}
          </div>
        )}

        {activeTab === 'towers' && (
          <div className="grid gap-3 lg:grid-cols-2">
            {visibleTowers.map((t) => {
              const achs = t.linkedAchievementIds
                .map((id) => ACH_BY_ID.get(id))
                .filter((a): a is NonNullable<typeof a> => Boolean(a));
              return (
                <article key={t.id} id={t.id} tabIndex={-1} className="deck-card space-y-3 p-4">
                  <div className="flex items-start gap-2">
                    <DeckCheckbox
                      id={`${t.id}-check`}
                      itemId={t.id}
                      checked={Boolean(checked[t.id])}
                      onToggleId={handleToggleItem}
                      ariaLabel={`Mark Battle Tower milestone complete: ${t.name}`}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                        <span className="deck-badge px-2 py-0.5 font-semibold">{t.towerGroup}</span>
                        <span className="deck-badge px-2 py-0.5">{t.floorTarget}</span>
                        {t.recoveryStatus && <RecoveryBadge status={t.recoveryStatus} compact />}
                        {playstyle === 'platinum' && !PLATINUM_TOWER_SET.has(t.id) && (
                          <span className="deck-badge px-2 py-0.5">Unlock Gate</span>
                        )}
                        {t.recommendedPower && <span className="text-[var(--text-muted)]">{t.recommendedPower}</span>}
                      </div>
                        <h2 className="font-deck text-lg font-bold">{t.name}</h2>
                      </div>
                    </div>
                  {t.bossQuickCards && t.bossQuickCards.length > 0 && (
                    <BossQuickCardList
                      cards={t.bossQuickCards}
                      spoilerSafe={spoilerSafe}
                      heading="Tower Wall Quick-Card"
                    />
                  )}
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Eligible Roster: </strong>
                    {t.restrictedRoster}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Unlock Gate: </strong>
                    {t.unlockRequirement}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Key Boss &amp; Mechanics: </strong>
                    <SpoilerText text={t.keyBossAndMechanics} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <details className="deck-inset group text-xs" open={t.milestoneFloors.length > 1}>
                    <summary className="deck-touch flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-deck font-bold text-[var(--accent-teal-strong)] [&::-webkit-details-marker]:hidden">
                      <span>
                        Floor-by-Floor Boss Walls ({t.milestoneFloors.map((f) => f.floor).join(' · ')})
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-secondary)] group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <ul className="space-y-2 border-t border-[var(--border-subtle)] p-2.5" role="list">
                      {t.milestoneFloors.map((fl) => (
                        <li key={fl.floor} className="deck-card space-y-1.5 p-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="inline-flex flex-wrap items-center gap-1.5 font-deck font-bold">
                              <span className="deck-badge px-1.5 py-0.5 font-mono text-[11px]">{fl.floor}</span>
                              <SpoilerText text={fl.boss} spoilerSafe={spoilerSafe} />
                            </span>
                            {fl.recommendedPower && (
                              <span className="font-mono text-[11px] text-[var(--text-muted)]">{fl.recommendedPower}</span>
                            )}
                          </div>
                          <p className="font-mono text-[11px] text-[var(--accent-teal-strong)]">
                            <SpoilerText text={fl.affinityAndSigil} spoilerSafe={spoilerSafe} />
                          </p>
                          <p className="text-[var(--text-secondary)]">
                            <strong className="text-[var(--text-primary)]">Battle Effect: </strong>
                            <SpoilerText text={fl.battleEffect} spoilerSafe={spoilerSafe} />
                          </p>
                          <p className="text-[var(--text-secondary)]">
                            <strong className="text-[var(--text-primary)]">Counter: </strong>
                            <SpoilerText text={fl.counterStrategy} spoilerSafe={spoilerSafe} allowReveal />
                          </p>
                        </li>
                      ))}
                    </ul>
                  </details>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Rewards: </strong>
                    {t.rewards}
                  </p>
                  {achs.length > 0 && (
                    <div className="deck-inset space-y-1.5 p-2.5">
                      <p className="inline-flex items-center gap-1.5 font-deck text-xs font-bold text-[var(--accent-amber-strong)]">
                        <ArchiveTrophyIcon className="h-3.5 w-3.5" aria-hidden={true} />
                        Steam Achievements
                      </p>
                      {achs.map((ach) => (
                        <div key={ach.id} className="flex items-center gap-2 text-xs">
                          <DeckCheckbox
                            checked={Boolean(checked[ach.id])}
                            onChange={() => toggleChecked(ach.id)}
                            ariaLabel={`Mark Steam achievement complete: ${safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe)}`}
                          />
                          <span className="font-semibold">{safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {activeTab === 'dungeons' && (
          <>
            <div className="deck-callout-defense flex items-start gap-2.5 p-3 text-xs sm:text-sm">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-defense-strong)]" aria-hidden="true" />
              <p>
                <strong>Archived Crisis Dungeon Rules:</strong> Midgar Falls <strong>B10F</strong> unlocked access. Each attempt cost <strong>1 Dungeon Key</strong> even on defeat. Clearing at <strong>S+ Rank</strong> awarded all F–S+ tiers at once. <strong>Summon Charges</strong>, elemental <strong>Cocktails</strong>, and <strong>Tents/Elixirs</strong> helped preserve max HP. Dungeons <strong>#1–#11</strong> had key-free <strong>Another (Criterion) Dungeons</strong>; <strong>#15–#21</strong> were Hard / Very Hard only.
              </p>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {visibleDungeons.map((d) => (
                <article key={d.id} id={d.id} tabIndex={-1} className="deck-card space-y-3 p-4">
                  <div className="flex items-start gap-2">
                    <DeckCheckbox
                      id={`${d.id}-check`}
                      itemId={d.id}
                      checked={Boolean(checked[d.id])}
                      onToggleId={handleToggleItem}
                      ariaLabel={`Mark Crisis Dungeon complete: ${d.name}`}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                        <span className="deck-badge-teal px-1.5 py-0.5 font-semibold">#{String(d.number).padStart(2, '0')}</span>
                        <span className="deck-badge px-1.5 py-0.5">{d.difficulties}</span>
                        {d.hasAnotherDungeon && <span className="deck-badge px-1.5 py-0.5">+Another</span>}
                      </div>
                      <h2 className="font-deck text-base font-bold">{d.name}</h2>
                    </div>
                  </div>
                  {d.summonMissionLink && (
                    <p className="deck-badge-amber inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold">
                      <SigilClusterIcon className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />
                      {d.summonMissionLink}
                    </p>
                  )}

                  <dl className="grid gap-2 text-xs sm:grid-cols-2">
                    <div className="deck-inset p-2.5">
                      <dt className="font-semibold text-[var(--text-primary)]">Initial Trance (VH)</dt>
                      <dd className="mt-0.5 font-mono text-[var(--text-secondary)]">{d.initialTrance}</dd>
                    </div>
                    <div className="deck-inset p-2.5">
                      <dt className="font-semibold text-[var(--text-primary)]">Element &amp; Sigil Priority</dt>
                      <dd className="mt-0.5 font-mono text-[var(--accent-teal-strong)]">
                        <SpoilerText text={d.elementAndSigilPriority} spoilerSafe={spoilerSafe} />
                      </dd>
                    </div>
                  </dl>

                  <details className="deck-inset group text-xs">
                    <summary className="deck-touch flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-deck font-bold text-[var(--text-primary)] [&::-webkit-details-marker]:hidden">
                      <span className="inline-flex items-center gap-1.5">
                        <CrisisTranceIcon className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />
                        Optimal VH S+ Route &amp; Trance Picks ({d.optimalVhRoute.length} steps)
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-secondary)] group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="space-y-2 border-t border-[var(--border-subtle)] p-3">
                      <ol className="space-y-1 text-[var(--text-primary)]">
                        {d.optimalVhRoute.map((step) => (
                          <li key={step}>
                            <SpoilerText text={step} spoilerSafe={spoilerSafe} allowReveal />
                          </li>
                        ))}
                      </ol>
                      <p className="border-t border-[var(--border-subtle)] pt-2 text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-primary)]">S+ Loadout &amp; Tactics: </strong>
                        <SpoilerText text={d.sPlusTactics} spoilerSafe={spoilerSafe} allowReveal />
                      </p>
                    </div>
                  </details>

                  {d.normalHardRoute && d.normalHardRoute.length > 0 && (
                    <details className="deck-inset group text-xs">
                      <summary className="deck-touch flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-deck font-bold text-[var(--text-primary)] [&::-webkit-details-marker]:hidden">
                        <span>
                          Normal / Hard Navigation, Chests &amp; Pact Route ({d.normalHardRoute.length} steps)
                        </span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-secondary)] group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <div className="space-y-2 border-t border-[var(--border-subtle)] p-3">
                        <ol className="space-y-1 text-[var(--text-primary)]">
                          {d.normalHardRoute.map((step) => (
                            <li key={step}>
                              <SpoilerText text={step} spoilerSafe={spoilerSafe} allowReveal />
                            </li>
                          ))}
                        </ol>
                      </div>
                    </details>
                  )}

                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Bosses &amp; Sigils: </strong>
                    <SpoilerText text={d.keyBossesAndSigils} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Key Rewards: </strong>
                    {d.notableRewards}
                  </p>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      <ScratchpadBox
        noteKey="endgame-notes"
        label="Endgame Trials & Dungeon Notes"
        placeholder="Log EX clear comps, Crisis Dungeon Trance picks, or remaining Weapon Colosseum floors…"
      />
    </div>
  );
}
