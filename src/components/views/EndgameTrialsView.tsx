import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, KeyRound, ShieldAlert, Trophy } from 'lucide-react';
import { STEAM_ACHIEVEMENTS } from '../../data/achievementsAndLabels';
import { BESTIARY } from '../../data/bestiaryArmoryAndShops';
import { BATTLE_TOWERS, CRISIS_DUNGEONS, SUMMON_TRIALS } from '../../data/endgameAndExpeditions';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { redactSpoilers, safeTitle } from '../../lib/spoiler';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import { DeckCheckbox } from '../ui/DeckCheckbox';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  scheduleHideCompletedFocusHandoff,
  type NavigationRequest,
} from '../ui/tabListNav';

type EndgameTab = 'summons' | 'towers' | 'dungeons';
const ENDGAME_TABS: readonly { id: EndgameTab; label: string }[] = [
  { id: 'summons', label: 'Summon Trials (10)' },
  { id: 'towers', label: 'Battle Towers (12)' },
  { id: 'dungeons', label: 'Crisis Dungeons (21)' },
];
const ENDGAME_TAB_IDS: readonly EndgameTab[] = ENDGAME_TABS.map((t) => t.id);
const HEADING_ID = 'endgame-heading';

const BOSS_BY_ID = new Map(BESTIARY.map((b) => [b.id, b]));
const ACH_BY_ID = new Map(STEAM_ACHIEVEMENTS.map((a) => [a.id, a]));

export function EndgameTrialsView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, toggleChecked, setHideCompleted } = useGuideProgress();
  const { checked, preferences } = state;
  const { spoilerSafe, hideCompleted } = preferences;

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
          redactSpoilers(`${t.name} ${t.towerGroup} ${t.floorTarget} ${t.restrictedRoster} ${t.keyBossAndMechanics}`, spoilerSafe),
        ),
      })),
    [spoilerSafe],
  );

  const indexedDungeons = useMemo(
    () =>
      CRISIS_DUNGEONS.map((d) => ({
        entry: d,
        haystack: foldSearch(
          redactSpoilers(`${d.name} ${d.difficulties} ${d.summonMissionLink ?? ''} ${d.keyBossesAndSigils} ${d.notableRewards}`, spoilerSafe),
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
      <header className="deck-card deck-stance-rule space-y-3 p-5 sm:p-6">
        <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-teal-strong)]">
          <span className="deck-badge-teal rounded px-2 py-0.5">C2</span>
          <span>Permanent Solo Endgame · Summons, Towers &amp; Crisis Dungeons</span>
        </p>
        <h1 id={HEADING_ID} tabIndex={-1} className="font-deck text-2xl font-bold tracking-tight sm:text-3xl">
          Summon Trials, Battle Towers &amp; Crisis Dungeons
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Tracks <strong>permanent</strong> solo endgame challenges only. Retired rotating/seasonal modes (<em>Summon Trial: Fierce</em>, <em>Singularity/Brutal Towers</em>, <em>Guild Battles</em>, <em>Dungeon/Battle Rankings</em>, and <em>Crash/Exceed Battles</em>) are excluded from permanent completion totals.
        </p>
      </header>

      <div role="tablist" aria-label="Endgame sections" className="deck-card flex flex-wrap gap-1.5 p-2.5">
        {ENDGAME_TABS.map((tab) => {
          const selected = activeTab === tab.id;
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
              className={`deck-touch px-3.5 text-xs font-semibold ${selected ? 'deck-btn-active' : 'deck-btn-ghost'}`}
            >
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
        {activeTab === 'summons' && (
          <>
            <div className="deck-callout-amber p-3 text-xs sm:text-sm">
              <strong>Dungeon Key Saver:</strong> Activate each Summon’s Pact / 2nd-Ability Mission <strong>before</strong> clearing <strong>Mako Reactor 1 (Hard S+)</strong>, <strong>La’paina Coast (N/H S+)</strong>, <strong>Padapili Sea Cave (N/H S+)</strong>, or <strong>Mt. Nibel (N/H S+)</strong> — inactive missions never track retroactively.
            </div>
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
                          <span className="deck-badge-attack rounded px-2 py-0.5 font-semibold">{s.kind}</span>
                          <span className="deck-badge-teal rounded px-2 py-0.5">{s.element}</span>
                        </div>
                        <h2 className="inline-flex items-center gap-1.5 font-deck text-lg font-bold">
                          <Flame className="h-4 w-4 text-[var(--accent-attack-strong)]" aria-hidden="true" />
                          {s.name}
                        </h2>
                      </div>
                    </div>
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
                        <summary className="deck-touch flex cursor-pointer items-center font-deck font-bold text-[var(--accent-defense-strong)]">
                          Full Bestiary Telemetry ({boss.name})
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
          </>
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
                        <span className="deck-badge-defense rounded px-2 py-0.5 font-semibold">{t.towerGroup}</span>
                        <span className="deck-badge-amber rounded px-2 py-0.5">{t.floorTarget}</span>
                        {t.recommendedPower && <span className="text-[var(--text-muted)]">{t.recommendedPower}</span>}
                      </div>
                      <h2 className="font-deck text-lg font-bold">{t.name}</h2>
                    </div>
                  </div>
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
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Rewards: </strong>
                    {t.rewards}
                  </p>
                  {achs.length > 0 && (
                    <div className="deck-inset space-y-1.5 p-2.5">
                      <p className="inline-flex items-center gap-1.5 font-deck text-xs font-bold text-[var(--accent-amber-strong)]">
                        <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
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
                <strong>Crisis Dungeon Key Rules:</strong> Unlocks after Midgar Falls <strong>B10F</strong>. Each run uses <strong>1 Dungeon Key</strong> (max 6 held; 3 replenished every Monday 05:00 JST / Sunday 20:00 UTC). Clearing at <strong>S+ Rank</strong> claims all lower rank rewards (F–S+) at once. Dungeons #1–#11 also have free-entry <strong>Another Dungeons</strong> awarding Draw Tickets.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {visibleDungeons.map((d) => (
                <article key={d.id} id={d.id} tabIndex={-1} className="deck-card space-y-2.5 p-4">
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
                        <span className="deck-badge-teal rounded px-1.5 py-0.5 font-semibold">#{String(d.number).padStart(2, '0')}</span>
                        <span className="deck-badge-defense rounded px-1.5 py-0.5">{d.difficulties}</span>
                        {d.hasAnotherDungeon && <span className="deck-badge-violet rounded px-1.5 py-0.5">+Another</span>}
                      </div>
                      <h2 className="font-deck text-base font-bold">{d.name}</h2>
                    </div>
                  </div>
                  {d.summonMissionLink && (
                    <p className="deck-badge-amber inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {d.summonMissionLink}
                    </p>
                  )}
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Bosses &amp; Sigils: </strong>
                    {d.keyBossesAndSigils}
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
