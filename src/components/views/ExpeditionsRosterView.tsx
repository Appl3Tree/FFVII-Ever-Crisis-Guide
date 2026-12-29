import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { PLAYABLE_CHARACTERS } from '../../data/campaignsAndRoster';
import { CHOCOBO_REGIONS, HIGHWIND_OVERVIEW, HIGHWIND_RELICS } from '../../data/endgameAndExpeditions';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { redactSpoilers, safeTitle } from '../../lib/spoiler';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type { CharacterRole } from '../../types/guide';
import { DeckCheckbox } from '../ui/DeckCheckbox';
import { ChocoboFeatherIcon, HighwindHullIcon, RosterStreamIcon } from '../ui/GameIcons';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  scheduleHideCompletedFocusHandoff,
  type NavigationRequest,
} from '../ui/tabListNav';

type ExpTab = 'roster' | 'highwind' | 'chocobo';
const EXP_TABS: readonly {
  id: ExpTab;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}[] = [
  { id: 'roster', label: 'Playable Roster & Roles (16)', icon: RosterStreamIcon },
  { id: 'highwind', label: 'Highwind Relics (14)', icon: HighwindHullIcon },
  { id: 'chocobo', label: 'Chocobo Expeditions (21)', icon: ChocoboFeatherIcon },
];
const EXP_TAB_IDS: readonly ExpTab[] = EXP_TABS.map((t) => t.id);
const HEADING_ID = 'expeditions-heading';

export function ExpeditionsRosterView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, toggleChecked, setHideCompleted } = useGuideProgress();
  const { checked, preferences } = state;
  const { spoilerSafe, hideCompleted } = preferences;

  const [activeTab, setActiveTab] = useState<ExpTab>('roster');
  const [roleFilter, setRoleFilter] = useState<'All' | CharacterRole>('All');
  const [terrainFilter, setTerrainFilter] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const hideBtnRef = useRef<HTMLButtonElement | null>(null);

  const selectTab = useCallback((next: ExpTab) => {
    setForcedVisibleId(null);
    setActiveTab(next);
  }, []);

  useEffect(() => {
    if (pendingNav?.view !== 'expeditions') return;
    const anchor = pendingNav.anchorId;
    if (anchor?.startsWith('char-')) setActiveTab('roster');
    else if (anchor?.startsWith('hw-')) setActiveTab('highwind');
    else if (anchor?.startsWith('cho-')) setActiveTab('chocobo');
    setForcedVisibleId(anchor ?? null);
    setQuery('');
    setRoleFilter('All');
    setTerrainFilter('All');
    return scheduleAnchorFocus(anchor ?? HEADING_ID, onConsumeNav, { fallbackId: HEADING_ID });
  }, [pendingNav, onConsumeNav]);

  const indexedChars = useMemo(
    () =>
      PLAYABLE_CHARACTERS.map((c) => {
        const displayName = safeTitle(c.name, c.spoilerSafeName, spoilerSafe);
        return {
          entry: c,
          displayName,
          haystack: foldSearch(
            redactSpoilers(`${displayName} ${c.origin} ${c.role} ${c.lb1} ${c.lb2} ${c.lb3} ${c.lb4 ?? ''} ${c.overspeedSummary}`, spoilerSafe),
          ),
        };
      }),
    [spoilerSafe],
  );

  const indexedRelics = useMemo(
    () =>
      HIGHWIND_RELICS.map((r) => ({
        entry: r,
        haystack: foldSearch(`${r.name} ${r.passiveBonus} ${r.levelSource} ${r.priorityTip}`),
      })),
    [],
  );

  const indexedRegions = useMemo(
    () =>
      CHOCOBO_REGIONS.map((r) => ({
        entry: r,
        haystack: foldSearch(`${r.name} ${r.terrain} ${r.subAreas.join(' ')} ${r.notes}`),
      })),
    [],
  );

  const tokens = useMemo(() => tokenizeQuery(query), [query]);
  const checkedForHide = hideCompleted ? checked : null;

  const visibleChars = useMemo(() => {
    if (activeTab !== 'roster') return [];
    return indexedChars
      .filter(({ entry, haystack }) => {
        if (entry.id === forcedVisibleId) return true;
        if (checkedForHide?.[entry.id]) return false;
        if (roleFilter !== 'All' && entry.role !== roleFilter) return false;
        return matchesFoldedTokens(haystack, tokens);
      })
      .map(({ entry }) => entry);
  }, [activeTab, indexedChars, forcedVisibleId, checkedForHide, roleFilter, tokens]);

  const visibleRelics = useMemo(() => {
    if (activeTab !== 'highwind') return [];
    return indexedRelics
      .filter(({ entry, haystack }) => {
        if (entry.id === forcedVisibleId) return true;
        if (checkedForHide?.[entry.id]) return false;
        return matchesFoldedTokens(haystack, tokens);
      })
      .map(({ entry }) => entry);
  }, [activeTab, indexedRelics, forcedVisibleId, checkedForHide, tokens]);

  const visibleRegions = useMemo(() => {
    if (activeTab !== 'chocobo') return [];
    return indexedRegions
      .filter(({ entry, haystack }) => {
        if (entry.id === forcedVisibleId) return true;
        if (checkedForHide?.[entry.id]) return false;
        if (terrainFilter !== 'All' && entry.terrain !== terrainFilter) return false;
        return matchesFoldedTokens(haystack, tokens);
      })
      .map(({ entry }) => entry);
  }, [activeTab, indexedRegions, forcedVisibleId, checkedForHide, terrainFilter, tokens]);

  const handleToggleItem = useCallback(
    (id: string) => {
      if (hideCompleted && id !== forcedVisibleId && !checked[id]) {
        const listIds =
          activeTab === 'roster'
            ? visibleChars.map((c) => c.id)
            : activeTab === 'highwind'
              ? visibleRelics.map((r) => r.id)
              : visibleRegions.map((r) => r.id);
        scheduleHideCompletedFocusHandoff(listIds, id, hideBtnRef.current);
      }
      toggleChecked(id);
    },
    [hideCompleted, forcedVisibleId, checked, activeTab, visibleChars, visibleRelics, visibleRegions, toggleChecked],
  );

  return (
    <div className="space-y-4">
      <header className="deck-card deck-module space-y-3 p-5 sm:p-6">
        <p className="deck-module-line">
          <span className="deck-badge-teal inline-flex items-center gap-1 px-2 py-0.5">
            <ChocoboFeatherIcon className="h-3.5 w-3.5" aria-hidden={true} />
            C3
          </span>
          <span>Account Growth · 16 Heroes (Lv. 100), Highwind (Lv. 120) &amp; Chocobo Farms</span>
        </p>
        <h1 id={HEADING_ID} tabIndex={-1} className="font-deck text-2xl font-bold tracking-tight sm:text-3xl">
          Expeditions &amp; Playable Roster
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Track all 16 playable characters (Role Streams, Overspeed, and all 47 Limit Breaks), the 14 roster-wide Highwind Collection Relic categories, and 100% Chocobo Discovery progression across 21 permanent regions.
        </p>
      </header>

      <div role="tablist" aria-label="Growth sections" className="deck-tab-tray flex flex-wrap gap-1.5 p-2.5">
        {EXP_TABS.map((tab) => {
          const selected = activeTab === tab.id;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              id={`exp-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="exp-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(e) => handleTabListKeyDown(e, EXP_TAB_IDS, activeTab, selectTab, 'exp')}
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
          aria-label="Filter roster or expeditions"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search character, Limit Break, Highwind relic, or Chocobo region…"
          className="deck-control min-w-[220px] flex-1 px-3 text-sm"
        />
        {activeTab === 'roster' && (
          <select
            aria-label="Filter by character role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'All' | CharacterRole)}
            className="deck-control px-3 text-xs font-semibold"
          >
            <option value="All">All Roles</option>
            <option value="Attacker">Attacker</option>
            <option value="Tank">Tank</option>
            <option value="Healer">Healer</option>
            <option value="Supporter">Supporter</option>
            <option value="Unknown">Unknown</option>
          </select>
        )}
        {activeTab === 'chocobo' && (
          <select
            aria-label="Filter by Chocobo terrain"
            value={terrainFilter}
            onChange={(e) => setTerrainFilter(e.target.value)}
            className="deck-control px-3 text-xs font-semibold"
          >
            <option value="All">All Terrains</option>
            <option value="Land">Land</option>
            <option value="Mountain">Mountain</option>
            <option value="River">River</option>
            <option value="River / Ocean">River / Ocean</option>
          </select>
        )}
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

      <div id="exp-panel" role="tabpanel" aria-labelledby={`exp-tab-${activeTab}`} className="space-y-4">
        {activeTab === 'roster' && (
          <div className="grid gap-3 lg:grid-cols-2">
            {visibleChars.map((c) => {
              const title = safeTitle(c.name, c.spoilerSafeName, spoilerSafe);
              return (
                <article key={c.id} id={c.id} tabIndex={-1} className="deck-card space-y-2.5 p-4">
                  <div className="flex items-start gap-2">
                    <DeckCheckbox
                      id={`${c.id}-check`}
                      itemId={c.id}
                      checked={Boolean(checked[c.id])}
                      onToggleId={handleToggleItem}
                      ariaLabel={`Mark character maxed: ${title}`}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                        <span className="deck-badge-teal rounded px-2 py-0.5 font-semibold">{c.role}</span>
                        <span className="deck-badge-defense rounded px-2 py-0.5">
                          <SpoilerText text={c.origin} spoilerSafe={spoilerSafe} />
                        </span>
                        <span className="text-[var(--text-muted)]">{c.streamNodes} nodes</span>
                      </div>
                      <h2 className="inline-flex items-center gap-1.5 font-deck text-lg font-bold">
                        <RosterStreamIcon className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden={true} />
                        {title}
                      </h2>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Overspeed / Role Stream: </strong>
                    <SpoilerText text={c.overspeedSummary} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <div className="deck-inset space-y-1 p-2.5 text-xs">
                    <p>
                      <strong className="text-[var(--text-primary)]">LB1:</strong>{' '}
                      <SpoilerText text={c.lb1} spoilerSafe={spoilerSafe} allowReveal /> ·{' '}
                      <strong className="text-[var(--text-primary)]">LB2:</strong>{' '}
                      <SpoilerText text={c.lb2} spoilerSafe={spoilerSafe} allowReveal />
                    </p>
                    <p>
                      <strong className="text-[var(--text-primary)]">LB3:</strong>{' '}
                      <SpoilerText text={c.lb3} spoilerSafe={spoilerSafe} allowReveal />
                      {c.lb4 ? (
                        <>
                          {' '}· <strong className="text-[var(--accent-amber-strong)]">LB4:</strong>{' '}
                          <SpoilerText text={c.lb4} spoilerSafe={spoilerSafe} allowReveal />
                        </>
                      ) : null}
                    </p>
                  </div>
                  <p className="font-mono text-xs text-[var(--accent-teal-strong)]">
                    <SpoilerText text={c.statBoostSummary} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Unlock: </strong>
                    <SpoilerText text={c.unlockNote} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  {c.specialRestriction && (
                    <p className="deck-callout-attack p-2 text-xs">
                      <SpoilerText text={c.specialRestriction} spoilerSafe={spoilerSafe} allowReveal />
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {activeTab === 'highwind' && (
          <>
            <section className="deck-card space-y-3 p-4">
              <h2 className="inline-flex items-center gap-2 font-deck text-base font-bold text-[var(--accent-defense-strong)]">
                <HighwindHullIcon className="h-4 w-4" aria-hidden={true} />
                Highwind Ship Upgrade Priority &amp; Rare Enemies (Max {HIGHWIND_OVERVIEW.maxShipLevel})
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">{HIGHWIND_OVERVIEW.passiveLoop}</p>
              <p className="text-xs font-semibold text-[var(--accent-teal-strong)]">
                Upgrade Priority: {HIGHWIND_OVERVIEW.upgradePriority}
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="deck-inset space-y-1 p-3 text-xs">
                  <p className="font-deck font-bold">4 Ship Parts</p>
                  {HIGHWIND_OVERVIEW.shipParts.map((p) => (
                    <p key={p.name} className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">{p.name}:</strong> {p.role}
                    </p>
                  ))}
                </div>
                <div className="deck-inset space-y-1 p-3 text-xs">
                  <p className="font-deck font-bold">3 Rare Enemies (1-Hour Timer)</p>
                  {HIGHWIND_OVERVIEW.rareEnemies.map((e) => (
                    <p key={e.name} className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">{e.name}</strong> ({e.rewardTier}): {e.notes}
                    </p>
                  ))}
                </div>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{HIGHWIND_OVERVIEW.materialsAndBoosters}</p>
            </section>

            <div className="grid gap-3 md:grid-cols-2">
              {visibleRelics.map((r) => (
                <article key={r.id} id={r.id} tabIndex={-1} className="deck-card space-y-2 p-4">
                  <div className="flex items-start gap-2">
                    <DeckCheckbox
                      id={`${r.id}-check`}
                      itemId={r.id}
                      checked={Boolean(checked[r.id])}
                      onToggleId={handleToggleItem}
                      ariaLabel={`Mark Highwind relic tracked: ${r.name}`}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-deck text-base font-bold">{r.name}</h3>
                      <p className="font-mono text-xs font-semibold text-[var(--accent-teal-strong)]">{r.passiveBonus}</p>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Leveled By: </strong>
                    {r.levelSource}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{r.priorityTip}</p>
                </article>
              ))}
            </div>
          </>
        )}

        {activeTab === 'chocobo' && (
          <>
            <div className="deck-callout-amber p-3 text-xs sm:text-sm">
              <strong>Chocobo Slot &amp; 75% Rule:</strong> Unlock all <strong>3 Expedition Slots</strong> early (500 + 1,500 Blue Crystals). Push each region to <strong>75% exploration</strong> to unlock the next zone quickly, then circle back with higher-Intellect Chocobos (Exchange stocks Ranks H through B+ up to 20,000 Medals) for 100% Discovery Items.
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {visibleRegions.map((r) => (
                <article key={r.id} id={r.id} tabIndex={-1} className="deck-card space-y-2 p-4">
                  <div className="flex items-start gap-2">
                    <DeckCheckbox
                      id={`${r.id}-check`}
                      itemId={r.id}
                      checked={Boolean(checked[r.id])}
                      onToggleId={handleToggleItem}
                      ariaLabel={`Mark Chocobo region 100% discovered: ${r.name}`}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="deck-badge-amber rounded px-2 py-0.5 font-mono text-[11px] font-semibold">
                        {r.terrain}
                      </span>
                      <h2 className="inline-flex items-center gap-1.5 font-deck text-base font-bold">
                        <ChocoboFeatherIcon className="h-4 w-4 text-[var(--accent-amber-strong)]" aria-hidden={true} />
                        {r.name}
                      </h2>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Sub-Areas: </strong>
                    {r.subAreas.join(' · ')}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{r.unlockRule}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{r.notes}</p>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      <ScratchpadBox
        noteKey="expedition-notes"
        label="Roster & Expeditions Notes"
        placeholder="Track Noble Memory targets, Chocobo Intellect rolls, or Highwind part levels…"
      />
    </div>
  );
}
