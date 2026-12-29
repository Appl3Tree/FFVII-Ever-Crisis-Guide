import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import {
  MATERIA_RECIPES,
  MATERIA_SYNTH_RULES,
  SHOPS_AND_EXCHANGES,
  UPGRADE_MATERIALS,
  WEAPONS_REFERENCE,
} from '../../data/bestiaryArmoryAndShops';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { redactSpoilers } from '../../lib/spoiler';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type { MateriaRecipeEntry, WeaponReferenceEntry } from '../../types/guide';
import { LoadoutAndOverboostSvg } from '../svg/LoadoutAndOverboostSvg';
import {
  ExchangeChipIcon,
  MateriaOrbIcon,
  MaterialPrismIcon,
  OverboostArmoryIcon,
} from '../ui/GameIcons';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import { handleTabListKeyDown, scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { RAbilityCalculator } from './RAbilityCalculator';

type ArmoryTab = 'weapons' | 'materia' | 'shops' | 'materials';
const ARMORY_TABS: readonly {
  id: ArmoryTab;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}[] = [
  { id: 'weapons', label: `Permanent Weapons (${WEAPONS_REFERENCE.length})`, icon: OverboostArmoryIcon },
  { id: 'materia', label: `Materia Synthesis (${MATERIA_RECIPES.length})`, icon: MateriaOrbIcon },
  { id: 'shops', label: `Exchanges & Idle (${SHOPS_AND_EXCHANGES.length})`, icon: ExchangeChipIcon },
  { id: 'materials', label: `Upgrade Materials (${UPGRADE_MATERIALS.length})`, icon: MaterialPrismIcon },
];
const ARMORY_TAB_IDS: readonly ArmoryTab[] = ARMORY_TABS.map((t) => t.id);
const HEADING_ID = 'armory-heading';
const PAGE_SIZE = 30;

const WEAPON_SOURCES: readonly ('All' | WeaponReferenceEntry['sourceKind'])[] = [
  'All',
  'Permanent Wishlist',
  'Summon Quest (Free)',
  'Guild Exchange (Free)',
  'Crisis / Mission / Rouse (Free)',
  'Starter Ultimate Weapon',
];

const MATERIA_CATEGORIES: readonly ('All' | MateriaRecipeEntry['category'])[] = [
  'All',
  'Non-Elemental',
  'Elemental Magic',
  'Elemental Blow',
  'Debuff',
  'Elemental Breach',
  'Buff',
  'Healing & Esuna',
];

function potencyReadout(text: string) {
  if (!text.includes('%')) return text;
  return text.split(/(\d+(?:\.\d+)?%)/).map((part, index) =>
    index % 2 === 0 ? part : (
      <span key={index} className="font-mono font-medium text-[var(--accent-teal-strong)]">{part}</span>
    ),
  );
}

export function ArmoryMateriaView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state } = useGuideProgress();
  const { spoilerSafe } = state.preferences;

  const [activeTab, setActiveTab] = useState<ArmoryTab>('weapons');
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'All' | WeaponReferenceEntry['sourceKind']>('All');
  const [diamondOnly, setDiamondOnly] = useState(false);
  const [matCategory, setMatCategory] = useState<'All' | MateriaRecipeEntry['category']>('All');
  const [weaponLimit, setWeaponLimit] = useState(PAGE_SIZE);
  const [materiaLimit, setMateriaLimit] = useState(PAGE_SIZE);
  const cancelFocusRef = useRef<(() => void) | null>(null);

  useEffect(() => () => cancelFocusRef.current?.(), []);

  useEffect(() => {
    if (pendingNav?.view !== 'armory') return;
    const anchor = pendingNav.anchorId;
    setQuery('');
    setSourceFilter('All');
    setDiamondOnly(false);
    setMatCategory('All');
    if (anchor?.startsWith('wpn-')) {
      setActiveTab('weapons');
      const idx = WEAPONS_REFERENCE.findIndex((w) => w.id === anchor);
      if (idx >= PAGE_SIZE) setWeaponLimit((prev) => Math.max(prev, idx + 12));
    } else if (anchor?.startsWith('mat-')) {
      setActiveTab('materia');
      const idx = MATERIA_RECIPES.findIndex((m) => m.id === anchor);
      if (idx >= PAGE_SIZE) setMateriaLimit((prev) => Math.max(prev, idx + 12));
    } else if (anchor?.startsWith('shop-')) {
      setActiveTab('shops');
    } else if (anchor?.startsWith('upg-')) {
      setActiveTab('materials');
    }
    return scheduleAnchorFocus(anchor ?? HEADING_ID, onConsumeNav, { fallbackId: HEADING_ID });
  }, [pendingNav, onConsumeNav]);

  const indexedWeapons = useMemo(
    () =>
      WEAPONS_REFERENCE.map((w) => ({
        entry: w,
        haystack: foldSearch(
          redactSpoilers(
            `${w.id} ${w.name} ${w.character} ${w.sourceKind} ${w.elementAndType} ${w.commandAbility} ${w.rAbilities} ${w.sigilNote ?? ''} ${w.roleNotes}`,
            spoilerSafe,
          ),
        ),
      })),
    [spoilerSafe],
  );

  const indexedMateria = useMemo(
    () =>
      MATERIA_RECIPES.map((m) => ({
        entry: m,
        haystack: foldSearch(`${m.id} ${m.name} ${m.category} ${m.materials} ${m.effect}`),
      })),
    [],
  );

  const indexedShops = useMemo(
    () =>
      SHOPS_AND_EXCHANGES.map((s) => ({
        entry: s,
        haystack: foldSearch(
          redactSpoilers(`${s.id} ${s.name} ${s.currency} ${s.resetOrSource} ${s.keyInventory} ${s.priorityAdvice}`, spoilerSafe),
        ),
      })),
    [spoilerSafe],
  );

  const indexedMaterials = useMemo(
    () =>
      UPGRADE_MATERIALS.map((u) => ({
        entry: u,
        haystack: foldSearch(
          redactSpoilers(`${u.id} ${u.name} ${u.progressionTier} ${u.farmingSources} ${u.efficiencyWarning}`, spoilerSafe),
        ),
      })),
    [spoilerSafe],
  );

  const tokens = useMemo(() => tokenizeQuery(query), [query]);

  const matchingWeapons = useMemo(() => {
    if (activeTab !== 'weapons') return [];
    return indexedWeapons
      .filter(({ entry, haystack }) => {
        if (sourceFilter !== 'All' && entry.sourceKind !== sourceFilter) return false;
        if (diamondOnly && !entry.sigilNote) return false;
        return matchesFoldedTokens(haystack, tokens);
      })
      .map(({ entry }) => entry);
  }, [activeTab, indexedWeapons, sourceFilter, diamondOnly, tokens]);

  const matchingMateria = useMemo(() => {
    if (activeTab !== 'materia') return [];
    return indexedMateria
      .filter(({ entry, haystack }) => {
        if (matCategory !== 'All' && entry.category !== matCategory) return false;
        return matchesFoldedTokens(haystack, tokens);
      })
      .map(({ entry }) => entry);
  }, [activeTab, indexedMateria, matCategory, tokens]);

  const matchingShops = useMemo(() => {
    if (activeTab !== 'shops') return [];
    return indexedShops
      .filter(({ haystack }) => matchesFoldedTokens(haystack, tokens))
      .map(({ entry }) => entry);
  }, [activeTab, indexedShops, tokens]);

  const matchingMaterials = useMemo(() => {
    if (activeTab !== 'materials') return [];
    return indexedMaterials
      .filter(({ haystack }) => matchesFoldedTokens(haystack, tokens))
      .map(({ entry }) => entry);
  }, [activeTab, indexedMaterials, tokens]);

  const pagedWeapons = useMemo(() => matchingWeapons.slice(0, weaponLimit), [matchingWeapons, weaponLimit]);
  const pagedMateria = useMemo(() => matchingMateria.slice(0, materiaLimit), [matchingMateria, materiaLimit]);

  return (
    <div className="space-y-4">
      <header className="deck-card deck-module space-y-3 p-5 sm:p-6">
        <p className="deck-module-line">
          <span className="deck-badge-teal inline-flex items-center gap-1 px-2 py-0.5">
            <OverboostArmoryIcon className="h-3.5 w-3.5" aria-hidden={true} />
            C5
          </span>
          <span>Loadout Architecture · Permanent Weapons, Materia Forge &amp; Exchanges</span>
        </p>
        <h1 id={HEADING_ID} tabIndex={-1} className="font-deck text-2xl font-bold tracking-tight sm:text-3xl">
          Armory, Materia Synthesis &amp; Exchanges
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Reference permanent wishlistable weapons, all 20 Summon Quest weapons, 15 Guild Exchange weapons, 16 Starter Ultimate Weapons, all permanent Materia Synthesis recipes, Exchange priorities, and exact R. Ability sub-weapon rounding math. Limited <strong>Limit Break</strong> and <strong>Crossover</strong> banner weapons are intentionally excluded from permanent wishlist recommendations.
        </p>
      </header>

      <RAbilityCalculator />

      <details className="deck-card px-4 py-2">
        <summary className="deck-touch flex cursor-pointer items-center font-deck text-sm font-bold text-[var(--accent-amber-strong)]">
          Expand 9-Slot Carry-Over &amp; Overboost (OB0 → OB10+20) Schematic
        </summary>
        <div className="mt-3">
          <LoadoutAndOverboostSvg />
        </div>
      </details>

      <div role="tablist" aria-label="Armory reference directories" className="deck-tab-tray flex flex-wrap gap-1.5 p-2.5">
        {ARMORY_TABS.map((tab) => {
          const selected = activeTab === tab.id;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              id={`armory-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="armory-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabListKeyDown(e, ARMORY_TAB_IDS, activeTab, setActiveTab, 'armory')}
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
          aria-label="Search Armory, Materia, Exchanges, or Materials"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setWeaponLimit(PAGE_SIZE);
            setMateriaLimit(PAGE_SIZE);
          }}
          placeholder="Search weapon, character, R. Ability, Materia recipe, exchange, or Mythril tier…"
          className="deck-control min-w-[220px] flex-1 px-3 text-sm"
        />
        {activeTab === 'weapons' && (
          <>
            <select
              aria-label="Filter weapons by source"
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value as 'All' | WeaponReferenceEntry['sourceKind']);
                setWeaponLimit(PAGE_SIZE);
              }}
              className="deck-control px-3 text-xs font-semibold"
            >
              {WEAPON_SOURCES.map((src) => (
                <option key={src} value={src}>
                  {src === 'All' ? 'All Permanent Sources' : src}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-pressed={diamondOnly}
              onClick={() => {
                setDiamondOnly((v) => !v);
                setWeaponLimit(PAGE_SIZE);
              }}
              className={`deck-touch px-3 text-xs font-semibold ${diamondOnly ? 'deck-btn-active' : 'deck-btn-ghost'}`}
            >
              <span aria-hidden="true" className="mr-1 text-[var(--accent-violet-strong)]">◇</span>
              Diamond Sigil Only
            </button>
          </>
        )}
        {activeTab === 'materia' && (
          <select
            aria-label="Filter Materia by category"
            value={matCategory}
            onChange={(e) => {
              setMatCategory(e.target.value as 'All' | MateriaRecipeEntry['category']);
              setMateriaLimit(PAGE_SIZE);
            }}
            className="deck-control px-3 text-xs font-semibold"
          >
            {MATERIA_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Materia Categories' : cat}
              </option>
            ))}
          </select>
        )}
      </div>

      <div id="armory-panel" role="tabpanel" tabIndex={0} aria-labelledby={`armory-tab-${activeTab}`} className="space-y-4">
        {activeTab === 'weapons' && (
          <>
            <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
              Showing {pagedWeapons.length} of {matchingWeapons.length} permanent weapons · R. Ability numbers below list base OB0 Lv. 80/90 points (scaling up at OB1–OB10 / Lv. 130–140).
            </p>
            <div className="grid gap-3 lg:grid-cols-2">
              {pagedWeapons.map((w) => (
                <article key={w.id} id={w.id} aria-label={w.name} tabIndex={-1} className="deck-card space-y-2 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                        <span className="deck-badge-violet rounded px-2 py-0.5 font-semibold">
                          <SpoilerText text={w.character} spoilerSafe={spoilerSafe} />
                        </span>
                        <span className="deck-badge-defense rounded px-2 py-0.5">{w.sourceKind}</span>
                        {w.sigilNote && <span className="deck-badge-teal rounded px-2 py-0.5 font-bold">{w.sigilNote}</span>}
                      </div>
                      <h2 className="inline-flex items-center gap-1.5 font-deck text-base font-bold">
                        <OverboostArmoryIcon className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden={true} />
                        {w.name}
                      </h2>
                    </div>
                    <span className="deck-badge-amber rounded px-2 py-0.5 font-mono text-xs">{w.elementAndType}</span>
                  </div>
                  <dl className="deck-inset grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 border-l-[3px] p-2.5 text-xs">
                    <dt className="font-deck font-bold">C. Ability</dt>
                    <dd className="text-[var(--text-secondary)]">{potencyReadout(w.commandAbility)}</dd>
                    <dt className="font-deck font-bold">R. Abilities</dt>
                    <dd className="font-mono text-[var(--accent-teal-strong)]">{w.rAbilities}</dd>
                  </dl>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <SpoilerText text={w.roleNotes} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                </article>
              ))}
            </div>
            {weaponLimit < matchingWeapons.length && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    const nextId = matchingWeapons[pagedWeapons.length]?.id;
                    setWeaponLimit((c) => c + PAGE_SIZE);
                    if (nextId) {
                      cancelFocusRef.current?.();
                      cancelFocusRef.current = scheduleAnchorFocus(nextId, () => {
                        cancelFocusRef.current = null;
                      });
                    }
                  }}
                  className="deck-btn-primary deck-touch px-5 text-xs"
                >
                  Load {Math.min(PAGE_SIZE, matchingWeapons.length - pagedWeapons.length)} More Weapons (
                  {matchingWeapons.length - pagedWeapons.length} remaining)
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'materia' && (
          <>
            <section className="deck-card deck-module space-y-3 p-4 text-xs">
              <h2 className="inline-flex items-center gap-2 font-deck text-base font-bold text-[var(--accent-teal-strong)]">
                <MateriaOrbIcon className="h-4 w-4" aria-hidden={true} />
                Materia Synthesis Rules, Catalysts &amp; Sub-Stat Roll Ranges
              </h2>
              <p className="text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Unlock &amp; Slots: </strong>
                {MATERIA_SYNTH_RULES.unlockGate} · {MATERIA_SYNTH_RULES.slotExpansions}
              </p>
              <p className="text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Catalysts &amp; Speedups: </strong>
                {MATERIA_SYNTH_RULES.catalystsSummary} {MATERIA_SYNTH_RULES.bookmarkAndPassRules}
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="deck-inset space-y-1 p-3">
                  <p className="font-deck font-bold">Synthesis Effect Levels (Catalysts)</p>
                  {MATERIA_SYNTH_RULES.effectLevels.map((lvl) => (
                    <p key={lvl.level} className="text-[var(--text-secondary)]">
                      <strong className="font-mono text-[var(--accent-amber-strong)]">{lvl.level}:</strong> {lvl.guarantee}
                    </p>
                  ))}
                </div>
                <div className="deck-inset space-y-1 p-3">
                  <p className="font-deck font-bold">Sub-Stat Roll Ranges (Up to 4 Slots)</p>
                  {MATERIA_SYNTH_RULES.subStatRanges.map((s) => (
                    <p key={s.stat} className="font-mono text-[11px] text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">{s.stat}:</strong> Lv1 {s.lv1} · {s.perRoll}/roll · Max {s.maxLv10}
                    </p>
                  ))}
                </div>
              </div>
              <p className="text-[var(--text-muted)]">
                Includes all 34 permanent core synthesis recipes plus 25 advanced 5★ -ra, Refined, and Faith books (originally rotated into Co-op Medal Exchange).
              </p>
            </section>

            <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
              Showing {pagedMateria.length} of {matchingMateria.length} Materia Synthesis recipes
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {pagedMateria.map((m) => (
                <article key={m.id} id={m.id} aria-label={m.name} tabIndex={-1} className="deck-card space-y-1.5 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-deck text-base font-bold">{m.name}</h3>
                    <span className="deck-badge-teal rounded px-2 py-0.5 font-mono">
                      {m.category} · {m.atb} ATB · {m.baseTime}
                    </span>
                  </div>
                  <p className="font-mono text-[var(--accent-defense-strong)]">{m.materials}</p>
                  <p className="text-[var(--text-secondary)]">{potencyReadout(m.effect)}</p>
                </article>
              ))}
            </div>
            {materiaLimit < matchingMateria.length && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    const nextId = matchingMateria[pagedMateria.length]?.id;
                    setMateriaLimit((c) => c + PAGE_SIZE);
                    if (nextId) {
                      cancelFocusRef.current?.();
                      cancelFocusRef.current = scheduleAnchorFocus(nextId, () => {
                        cancelFocusRef.current = null;
                      });
                    }
                  }}
                  className="deck-btn-primary deck-touch px-5 text-xs"
                >
                  Load {Math.min(PAGE_SIZE, matchingMateria.length - pagedMateria.length)} More Recipes (
                  {matchingMateria.length - pagedMateria.length} remaining)
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'shops' && (
          <div className="grid gap-3 lg:grid-cols-2">
            {matchingShops.map((s) => (
              <article key={s.id} id={s.id} aria-label={s.name} tabIndex={-1} className="deck-card space-y-2 p-4 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="inline-flex items-center gap-1.5 font-deck text-base font-bold">
                    <ExchangeChipIcon className="h-4 w-4 text-[var(--accent-amber-strong)]" aria-hidden={true} />
                    {s.name}
                  </h2>
                  <span className="deck-badge-amber rounded px-2 py-0.5 font-mono">{s.currency}</span>
                </div>
                <p className="text-[var(--text-muted)]">
                  <strong className="text-[var(--text-primary)]">Source / Cap: </strong>
                  {s.resetOrSource}
                </p>
                <p className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Permanent Stock: </strong>
                  {s.keyInventory}
                </p>
                <p className="deck-inset p-2.5 text-[var(--text-secondary)]">
                  <strong className="text-[var(--accent-teal-strong)]">Priority: </strong>
                  {s.priorityAdvice}
                </p>
              </article>
            ))}
          </div>
        )}

        {activeTab === 'materials' && (
          <div className="grid gap-3 lg:grid-cols-2">
            {matchingMaterials.map((u) => (
              <article key={u.id} id={u.id} aria-label={u.name} tabIndex={-1} className="deck-card space-y-2 p-4 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="inline-flex items-center gap-1.5 font-deck text-base font-bold">
                    <MaterialPrismIcon className="h-4 w-4 text-[var(--accent-defense-strong)]" aria-hidden={true} />
                    {u.name}
                  </h2>
                  <span className="deck-badge-defense rounded px-2 py-0.5 font-mono">
                    <SpoilerText text={u.progressionTier} spoilerSafe={spoilerSafe} />
                  </span>
                </div>
                <p className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Permanent Farming Sources: </strong>
                  <SpoilerText text={u.farmingSources} spoilerSafe={spoilerSafe} allowReveal />
                </p>
                <p className="deck-callout-amber p-2.5 text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Zero-Waste Rule: </strong>
                  <SpoilerText text={u.efficiencyWarning} spoilerSafe={spoilerSafe} allowReveal />
                </p>
              </article>
            ))}
          </div>
        )}
      </div>

      <ScratchpadBox
        noteKey="armory-notes"
        label="Armory & Materia Forge Notes"
        placeholder="Log 5-slot Wishlist picks, OB6/OB10 targets, or Mythril Ingot budgets…"
      />
    </div>
  );
}
