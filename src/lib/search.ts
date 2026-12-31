import { STEAM_ACHIEVEMENTS } from '../data/achievementsAndLabels';
import {
  BESTIARY,
  MATERIA_RECIPES,
  SHOPS_AND_EXCHANGES,
  UPGRADE_MATERIALS,
  WEAPONS_REFERENCE,
} from '../data/bestiaryArmoryAndShops';
import {
  CHARACTER_QUESTS,
  PITFALL_WATCHPOINTS,
  PLAYABLE_CHARACTERS,
  STORY_CHAPTERS,
} from '../data/campaignsAndRoster';
import {
  BATTLE_TOWERS,
  CHOCOBO_REGIONS,
  CRISIS_DUNGEONS,
  HIGHWIND_RELICS,
  SUMMON_TRIALS,
} from '../data/endgameAndExpeditions';
import type { ActiveView, CampaignSagaId } from '../types/guide';
import { cleanSpoilerText, safeTitle } from './spoiler';
import { foldSearch } from './textSearch';

export type SearchItemKind =
  | 'Saga'
  | 'Story Chapter'
  | 'Character Quest'
  | 'Character'
  | 'Summon Trial'
  | 'Battle Tower'
  | 'Crisis Dungeon'
  | 'Highwind Relic'
  | 'Chocobo Region'
  | 'Bestiary'
  | 'Weapon'
  | 'Materia Recipe'
  | 'Shop & Exchange'
  | 'Upgrade Material'
  | 'Watchpoint'
  | 'Steam Achievement';

export interface SearchRecord {
  readonly id: string;
  readonly kind: SearchItemKind;
  readonly title: string;
  readonly subtitle: string;
  readonly targetView: ActiveView;
  readonly targetAnchorId?: string;
  readonly targetSaga?: CampaignSagaId;
}

interface IndexedSearchEntry {
  readonly record: SearchRecord;
  readonly title: string;
  readonly subtitle: string;
  readonly keywords: string;
  readonly kind: string;
  readonly paddedHaystack: string;
}

interface SagaQuickJumpSpec {
  readonly saga: CampaignSagaId;
  readonly title: string;
  readonly subtitle: string;
  readonly spoilerSafeSubtitle?: string;
  readonly keywords: string;
  readonly spoilerSafeKeywords?: string;
}

const SAGA_QUICK_JUMPS: readonly SagaQuickJumpSpec[] = [
  {
    saga: 'ff7',
    title: 'Final Fantasy VII (13 Chapters)',
    subtitle: 'Complete Main Campaign · Midgar to Northern Cave · Omnislash unlock',
    spoilerSafeSubtitle: 'Complete Main Campaign · Midgar to Northern Cave · Finale LB4 unlock',
    keywords: 'ff7 main story midgar northern cave omnislash 13 chapters',
    spoilerSafeKeywords: 'ff7 main story midgar northern cave 13 chapters',
  },
  {
    saga: 'cc',
    title: 'Crisis Core -FFVII- (8 Chapters)',
    subtitle: 'Complete Campaign · Zack Fair, Wutai, Modeoheim & Banora',
    keywords: 'crisis core cc zack fair angeal genesis wutai 8 chapters',
  },
  {
    saga: 'fs1',
    title: 'The First Soldier Ep. I (8 Chapters)',
    subtitle: 'Complete Campaign · Team Glenn, Rhadore & Young Sephiroth debut',
    keywords: 'first soldier episode 1 fs1 glenn matt lucia rhadore cetra tower guilds role stream',
  },
  {
    saga: 'fs2',
    title: 'The First Soldier Ep. II (6 Chapters)',
    subtitle: 'Complete Campaign · Young Angeal debut, Robio & Igara',
    keywords: 'first soldier episode 2 fs2 angeal masamune robio igara wutai',
  },
  {
    saga: 'ac',
    title: 'Advent Children EC Edition (1 Arc)',
    subtitle: 'Permanent Post-FFVII Arc · Two Years Later & Secret Character unlock',
    keywords: 'advent children ac two years later bahamut sin geostigma',
  },
  {
    saga: 'doc',
    title: 'Dirge of Cerberus EC Edition (3 Parts)',
    subtitle: 'Permanent Campaign · Vincent Valentine vs. Deepground',
    keywords: 'dirge of cerberus doc vincent shelke deepground azul rosso nero',
    spoilerSafeKeywords: 'dirge of cerberus doc vincent shelke deepground azul rosso',
  },
  {
    saga: 'bc',
    title: 'Before Crisis EC Edition (3 Chapters)',
    subtitle: 'Permanent Final Campaign · Turks vs. Founding Avalanche',
    keywords: 'before crisis bc turks aphromia rodd verdot elfe fuhito shears',
    spoilerSafeKeywords: 'before crisis bc turks aphromia rodd fuhito shears avalanche',
  },
  {
    saga: 'character-quests',
    title: 'Character Quests (5 Solo Stories)',
    subtitle: 'Permanent Zero-Stamina Side Stories · Cloud, Tifa, Aerith, Barret & Zack',
    keywords: 'character quests side stories cloud tifa aerith barret zack',
  },
];

let cachedSafeEntries: readonly IndexedSearchEntry[] | null = null;
let cachedFullEntries: readonly IndexedSearchEntry[] | null = null;
let cachedSafeRecords: readonly SearchRecord[] | null = null;
let cachedFullRecords: readonly SearchRecord[] | null = null;

function foldRankingText(input: string): string {
  return foldSearch(input)
    .replace(/[,?!.:;()[\]{}<>+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesWordTokens(paddedHaystack: string, tokens: readonly string[]): boolean {
  const lastIdx = tokens.length - 1;
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i]!;
    const needle = i < lastIdx && tok.length <= 2 ? ` ${tok} ` : ` ${tok}`;
    if (!paddedHaystack.includes(needle)) return false;
  }
  return true;
}

function pushSanitized(
  out: IndexedSearchEntry[],
  spoilerSafe: boolean,
  record: SearchRecord,
  rawKeywords: string,
): void {
  const cleanRecord: SearchRecord = spoilerSafe
    ? {
        ...record,
        title: cleanSpoilerText(record.title, true),
        subtitle: cleanSpoilerText(record.subtitle, true),
      }
    : record;
  const cleanKeywords = spoilerSafe ? cleanSpoilerText(rawKeywords, true) : rawKeywords;
  const title = foldRankingText(cleanRecord.title);
  const subtitle = foldRankingText(cleanRecord.subtitle);
  const keywords = foldRankingText(cleanKeywords);
  const kind = foldRankingText(cleanRecord.kind);

  out.push({
    record: cleanRecord,
    title,
    subtitle,
    keywords,
    kind,
    paddedHaystack: ` ${title} ${subtitle} ${keywords} ${kind} `,
  });
}

function buildIndexedEntries(spoilerSafe: boolean): readonly IndexedSearchEntry[] {
  const out: IndexedSearchEntry[] = [];

  // 1. Saga Quick Jumps (8) — returned on empty query
  for (const s of SAGA_QUICK_JUMPS) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: `saga-${s.saga}`,
        kind: 'Saga',
        title: s.title,
        subtitle: spoilerSafe && s.spoilerSafeSubtitle ? s.spoilerSafeSubtitle : s.subtitle,
        targetView: 'campaigns',
        targetSaga: s.saga,
      },
      spoilerSafe && s.spoilerSafeKeywords ? s.spoilerSafeKeywords : s.keywords,
    );
  }

  // 2. Story Chapters (42)
  for (const ch of STORY_CHAPTERS) {
    const title = safeTitle(ch.title, ch.spoilerSafeTitle, spoilerSafe);
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: ch.id,
        kind: 'Story Chapter',
        title,
        subtitle: `${ch.sagaLabel} Ch. ${ch.chapterNumber} · ${ch.releaseDate}${ch.unlocks ? ` · Unlocks: ${ch.unlocks}` : ''}`,
        targetView: 'campaigns',
        targetAnchorId: ch.id,
        targetSaga: ch.saga,
      },
      [
        ch.id,
        ch.sagaLabel,
        `Chapter ${ch.chapterNumber}`,
        ch.summary,
        ...ch.objectives,
        ch.sigilPriority,
        ...ch.tacticalChecklist,
        ch.storyPartyTip,
        ch.warningBanner ?? '',
        ch.unlocks ?? '',
      ].join(' '),
    );
  }

  // 3. Character Quests (5)
  for (const cq of CHARACTER_QUESTS) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: cq.id,
        kind: 'Character Quest',
        title: `${cq.character}: ${cq.title}`,
        subtitle: `Character Quest · ${cq.releaseDate}`,
        targetView: 'campaigns',
        targetAnchorId: cq.id,
        targetSaga: 'character-quests',
      },
      [cq.id, cq.character, cq.title, cq.summary, cq.rewards].join(' '),
    );
  }

  // 4. Playable Characters (16)
  for (const c of PLAYABLE_CHARACTERS) {
    const name = safeTitle(c.name, c.spoilerSafeName, spoilerSafe);
    const lbHighlight = c.lb4 ? ` · LB4: ${c.lb4.split(' (')[0]}` : '';
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: c.id,
        kind: 'Character',
        title: name,
        subtitle: `${c.role} · ${c.origin} · ${c.streamNodes} Stream Nodes${lbHighlight}`,
        targetView: 'expeditions',
        targetAnchorId: c.id,
      },
      [
        c.id,
        name,
        c.origin,
        c.role,
        c.overspeedSummary,
        c.lb1,
        c.lb2,
        c.lb3,
        c.lb4 ?? '',
        c.statBoostSummary,
        c.unlockNote,
        c.specialRestriction ?? '',
      ].join(' '),
    );
  }

  // 5. Summon Trials (10)
  for (const s of SUMMON_TRIALS) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: s.id,
        kind: 'Summon Trial',
        title: s.name,
        subtitle: `${s.kind} · ${s.element} · ${s.abilities}`,
        targetView: 'endgame',
        targetAnchorId: s.id,
      },
      [
        s.id,
        s.name,
        s.kind,
        s.element,
        s.abilities,
        s.weakness,
        s.resistance,
        s.sigils,
        s.validDebuffs,
        s.pactUnlockSteps,
        s.tactics,
        s.summonWeapons,
        s.streamMemories,
      ].join(' '),
    );
  }

  // 6. Battle Towers (12)
  for (const t of BATTLE_TOWERS) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: t.id,
        kind: 'Battle Tower',
        title: t.name,
        subtitle: `${t.towerGroup} · ${t.floorTarget} · ${t.restrictedRoster}`,
        targetView: 'endgame',
        targetAnchorId: t.id,
      },
      [
        t.id,
        t.towerGroup,
        t.name,
        t.floorTarget,
        t.restrictedRoster,
        t.unlockRequirement,
        t.recommendedPower ?? '',
        t.keyBossAndMechanics,
        ...t.milestoneFloors.map(
          (f) => `${f.floor} ${f.boss} ${f.affinityAndSigil} ${f.battleEffect} ${f.counterStrategy}`,
        ),
        t.rewards,
      ].join(' '),
    );
  }

  // 7. Crisis Dungeons (21)
  for (const d of CRISIS_DUNGEONS) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: d.id,
        kind: 'Crisis Dungeon',
        title: d.name,
        subtitle: `Crisis Dungeon #${d.number} · ${d.difficulties}${d.hasAnotherDungeon ? ' · Another Dungeon' : ''}`,
        targetView: 'endgame',
        targetAnchorId: d.id,
      },
      [
        d.id,
        `Dungeon ${d.number}`,
        d.name,
        d.difficulties,
        d.summonMissionLink ?? '',
        d.initialTrance,
        d.elementAndSigilPriority,
        ...d.optimalVhRoute,
        ...(d.normalHardRoute ?? []),
        d.sPlusTactics,
        d.keyBossesAndSigils,
        d.notableRewards,
      ].join(' '),
    );
  }

  // 8. Highwind Relics (14)
  for (const hw of HIGHWIND_RELICS) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: hw.id,
        kind: 'Highwind Relic',
        title: hw.name,
        subtitle: `Highwind Collection · ${hw.passiveBonus}`,
        targetView: 'expeditions',
        targetAnchorId: hw.id,
      },
      [hw.id, 'Highwind', hw.name, hw.passiveBonus, hw.levelSource, hw.priorityTip].join(' '),
    );
  }

  // 9. Chocobo Regions (15)
  for (const cho of CHOCOBO_REGIONS) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: cho.id,
        kind: 'Chocobo Region',
        title: cho.name,
        subtitle: `Chocobo Expedition · ${cho.terrain} · ${cho.subAreas.join(', ')}`,
        targetView: 'expeditions',
        targetAnchorId: cho.id,
      },
      [cho.id, 'Chocobo', cho.name, cho.terrain, ...cho.subAreas, cho.unlockRule, cho.notes].join(' '),
    );
  }

  // 10. Bestiary (73)
  for (const b of BESTIARY) {
    const name = safeTitle(b.name, b.spoilerSafeName, spoilerSafe);
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: b.id,
        kind: 'Bestiary',
        title: name,
        subtitle: `${b.category} · Weak: ${b.weaknesses} · Sigils: ${b.sigils}`,
        targetView: 'bestiary',
        targetAnchorId: b.id,
      },
      [
        name,
        b.category,
        b.whereFound,
        b.weaknesses,
        b.resistances,
        b.sigils,
        b.validDebuffs,
        b.statusVulnerabilities,
        b.tactics,
      ].join(' '),
    );
  }

  // 11. Weapons Reference (169)
  for (const w of WEAPONS_REFERENCE) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: w.id,
        kind: 'Weapon',
        title: w.name,
        subtitle: `${w.character} · ${w.elementAndType} · ${w.sourceKind}${w.sigilNote ? ` · ${w.sigilNote}` : ''}`,
        targetView: 'armory',
        targetAnchorId: w.id,
      },
      [
        w.id,
        w.name,
        w.character,
        w.sourceKind,
        w.elementAndType,
        w.commandAbility,
        w.rAbilities,
        w.sigilNote ?? '',
        w.roleNotes,
      ].join(' '),
    );
  }

  // 12. Materia Synthesis Recipes (59)
  for (const m of MATERIA_RECIPES) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: m.id,
        kind: 'Materia Recipe',
        title: m.name,
        subtitle: `${m.category} · ATB ${m.atb} · Synth ${m.baseTime}`,
        targetView: 'armory',
        targetAnchorId: m.id,
      },
      [m.id, 'Materia', m.name, m.category, m.materials, m.effect].join(' '),
    );
  }

  // 13. Shops & Exchanges (13)
  for (const sh of SHOPS_AND_EXCHANGES) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: sh.id,
        kind: 'Shop & Exchange',
        title: sh.name,
        subtitle: `${sh.currency} · ${sh.resetOrSource}`,
        targetView: sh.id === 'shop-06' ? 'expeditions' : 'armory',
        targetAnchorId: sh.id === 'shop-06' ? 'hw-01' : sh.id,
      },
      [sh.id, sh.name, sh.currency, sh.resetOrSource, sh.keyInventory, sh.priorityAdvice].join(' '),
    );
  }

  // 14. Upgrade Materials (10)
  for (const mat of UPGRADE_MATERIALS) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: mat.id,
        kind: 'Upgrade Material',
        title: mat.name,
        subtitle: mat.progressionTier,
        targetView: 'armory',
        targetAnchorId: mat.id,
      },
      [mat.id, mat.name, mat.progressionTier, mat.farmingSources, mat.efficiencyWarning].join(' '),
    );
  }

  // 15. Pitfall Watchpoints (8)
  for (const wp of PITFALL_WATCHPOINTS) {
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: wp.id,
        kind: 'Watchpoint',
        title: wp.title,
        subtitle: `${wp.severity} Watchpoint · ${wp.whenItHappens}`,
        targetView: wp.targetView,
        targetAnchorId: wp.targetAnchorId,
      },
      [wp.id, wp.severity, wp.title, wp.whenItHappens, wp.whatToDo].join(' '),
    );
  }

  // 15b. Offline Preservation Server (DelistedCloud/NeverCrisis)
  pushSanitized(
    out,
    spoilerSafe,
    {
      id: 'nevercrisis-server',
      kind: 'Watchpoint',
      title: 'NeverCrisis — Play Ever Crisis Offline on PC',
      subtitle: 'DelistedCloud/NeverCrisis · Windows 10/11 x64 · Requires existing ~47 GB PC files (incl. octo/)',
      targetView: 'hub',
      targetAnchorId: 'nevercrisis-server',
    },
    'nevercrisis never crisis delistedcloud offline server eos october 2026 shutdown ff7ecserver.exe octo config.ini reopen_events solo_counts_as_coop',
  );

  // 16. Official Steam Achievements (82)
  // 16. Official Steam Achievements (82)
  for (const ach of STEAM_ACHIEVEMENTS) {
    const name = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
    pushSanitized(
      out,
      spoilerSafe,
      {
        id: ach.id,
        kind: 'Steam Achievement',
        title: name,
        subtitle: `Steam Achievement #${ach.number} · ${ach.category} · ${ach.requirement}`,
        targetView: ach.targetView,
        targetAnchorId: ach.targetAnchorId,
      },
      [ach.id, `#${ach.number}`, name, ach.category, ach.requirement].join(' '),
    );
  }

  return out;
}

function getIndexedEntries(spoilerSafe: boolean): readonly IndexedSearchEntry[] {
  if (spoilerSafe) {
    if (!cachedSafeEntries) {
      cachedSafeEntries = buildIndexedEntries(true);
    }
    return cachedSafeEntries;
  }
  if (!cachedFullEntries) {
    cachedFullEntries = buildIndexedEntries(false);
  }
  return cachedFullEntries;
}

export function getSearchIndex(spoilerSafe: boolean): readonly SearchRecord[] {
  if (spoilerSafe) {
    if (!cachedSafeRecords) {
      cachedSafeRecords = getIndexedEntries(true).map((e) => e.record);
    }
    return cachedSafeRecords;
  }
  if (!cachedFullRecords) {
    cachedFullRecords = getIndexedEntries(false).map((e) => e.record);
  }
  return cachedFullRecords;
}

function scoreMatch(
  entry: IndexedSearchEntry,
  foldedQuery: string,
  tokens: readonly string[],
): number {
  let score = 0;

  if (entry.title === foldedQuery) {
    score += 1200;
  } else if (entry.title.startsWith(foldedQuery)) {
    score += 800;
  } else if (entry.title.includes(foldedQuery)) {
    score += 550;
  }

  let titleTokenHits = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i]!;
    if (entry.title.includes(tok)) {
      titleTokenHits += 1;
      score += 60;
      if (entry.title.startsWith(tok) || entry.title.includes(` ${tok}`)) {
        score += 25;
      }
    } else if (entry.subtitle.includes(tok)) {
      score += 28;
    } else if (entry.keywords.includes(tok)) {
      score += 10;
    }
  }

  if (titleTokenHits === tokens.length) {
    score += 350;
  }

  if (entry.subtitle.includes(foldedQuery)) {
    score += 160;
  } else if (entry.keywords.includes(foldedQuery)) {
    score += 80;
  }

  if (entry.kind === foldedQuery || entry.kind.includes(foldedQuery)) {
    score += 40;
  }

  // Prefer core entity records over secondary Steam achievement mirrors when tied
  if (entry.record.kind === 'Summon Trial' || entry.record.kind === 'Character') {
    score += 35;
  } else if (entry.record.kind === 'Steam Achievement') {
    score -= 20;
  }

  // Slight tie-breaker favoring concise titles
  score += Math.max(0, 60 - entry.title.length);

  return score;
}

export function runSearchWithTotal(
  query: string,
  spoilerSafe = true,
  limit = 40,
): { results: SearchRecord[]; totalMatches: number } {
  const safeLimit = Math.max(0, limit);
  const entries = getIndexedEntries(spoilerSafe);
  const foldedQuery = foldRankingText(query);

  if (!foldedQuery) {
    const sagas: SearchRecord[] = [];
    for (let i = 0; i < entries.length; i += 1) {
      const rec = entries[i]!.record;
      if (rec.kind === 'Saga') {
        sagas.push(rec);
      }
    }
    return {
      results: sagas.slice(0, safeLimit),
      totalMatches: sagas.length,
    };
  }

  const tokens = foldedQuery.split(' ').filter(Boolean);
  const scored: Array<{ record: SearchRecord; score: number; order: number }> = [];

  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i]!;
    if (!matchesWordTokens(entry.paddedHaystack, tokens)) continue;
    scored.push({
      record: entry.record,
      score: scoreMatch(entry, foldedQuery, tokens),
      order: i,
    });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.order - b.order;
  });

  return {
    results: scored.slice(0, safeLimit).map((s) => s.record),
    totalMatches: scored.length,
  };
}

export function runSearch(
  query: string,
  spoilerSafe = true,
  limit = 40,
): SearchRecord[] {
  return runSearchWithTotal(query, spoilerSafe, limit).results;
}
