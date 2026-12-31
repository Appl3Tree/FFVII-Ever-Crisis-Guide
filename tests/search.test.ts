import { describe, expect, it } from 'vitest';
import { getProgressLabel } from '../src/data/achievementsAndLabels';
import { ALL_TRACKABLE_IDS } from '../src/data/progressIds';
import { getSearchIndex, runSearch, runSearchWithTotal } from '../src/lib/search';

const BANNED_SPOILER_TERMS = [
  'Rufus is revealed as the traitor',
  "President Shinra's murder",
  'Sector 7 Plate collapse',
  'Revenant Mother Alissa',
  'Sephiroth (Original)',
  'true Nibelheim memory',
  'Weiss the Immaculate',
  "Cait Sith's betrayal",
  'Bizarro-Sephiroth',
  'Sephiroth Reborn',
  "Zack's last stand",
  "Verdot's daughter",
  "Hojo's confession",
  'Jenova-SYNTHESIS',
  'Shadow Sephiroth',
  'Shadow Angeal',
  'Safer-Sephiroth',
  'Angeal Penance',
  'Genesis Avatar',
  'Heretic Hojo',
  'Nero the Sable',
  'Heartless Angel',
  'Safer Flare',
  'Omnislash',
  'Octaslash',
  "Angeal's death",
  "Aerith's death",
  'Jenova-DEATH',
  'Omega Weapon',
  'Jenova-LIFE',
  'Zirconiade',
] as const;

const KEY_TOP_HIT_QUERIES: ReadonlyArray<{
  query: string;
  titlePattern: RegExp;
  targetView: string;
  targetAnchorId?: string;
}> = [
  { query: 'Cross-Slash', titlePattern: /^Cloud$/i, targetView: 'expeditions', targetAnchorId: 'char-01' },
  { query: 'Murasame', titlePattern: /^Murasame$/i, targetView: 'armory' },
  { query: 'Centipede', titlePattern: /^Centipede$/i, targetView: 'armory' },
  { query: 'Midgar Falls B100', titlePattern: /^Midgar Falls B100$/i, targetView: 'endgame', targetAnchorId: 'twr-mf-100' },
  { query: 'Hellfire', titlePattern: /^Ifrit$/i, targetView: 'endgame', targetAnchorId: 'sum-01' },
  { query: 'Cawpine Caverns', titlePattern: /^Cawpine Caverns$/i, targetView: 'endgame', targetAnchorId: 'cd-08' },
  { query: 'Debrave', titlePattern: /^Debrave$/i, targetView: 'armory', targetAnchorId: 'mat-42' },
  { query: 'Mythril Ore', titlePattern: /^Mythril Ore$/i, targetView: 'armory', targetAnchorId: 'upg-03' },
  { query: 'The Amber Tower', titlePattern: /^The Amber Tower$/i, targetView: 'endgame', targetAnchorId: 'twr-col-01' },
  { query: 'Highwind', titlePattern: /^Highwind Airship/i, targetView: 'expeditions', targetAnchorId: 'hw-01' },
];

describe('FFVII Ever Crisis search index, ranking & spoiler protection', () => {
  it('maintains exact safe/full parity and covers all 223 trackable IDs across 16 search kinds', () => {
    const safeA = getSearchIndex(true);
    const safeB = getSearchIndex(true);
    const fullA = getSearchIndex(false);
    const fullB = getSearchIndex(false);

    expect(safeA).toBe(safeB);
    expect(fullA).toBe(fullB);
    expect(safeA.length).toBe(fullA.length);
    expect(safeA.length).toBeGreaterThanOrEqual(540);

    const uniqueIds = new Set(safeA.map((item) => item.id));
    expect(uniqueIds.size).toBe(safeA.length);
    expect(safeA.map((item) => item.id)).toEqual(fullA.map((item) => item.id));

    for (const id of ALL_TRACKABLE_IDS) {
      expect(uniqueIds.has(id), `Trackable ID "${id}" missing from search index`).toBe(true);
    }

    const kindCounts = new Map<string, number>();
    for (const item of safeA) {
      kindCounts.set(item.kind, (kindCounts.get(item.kind) ?? 0) + 1);
    }

    expect(kindCounts.size).toBe(16);
    expect(kindCounts.get('Saga')).toBe(8);
    expect(kindCounts.get('Story Chapter')).toBe(42);
    expect(kindCounts.get('Character Quest')).toBe(5);
    expect(kindCounts.get('Character')).toBe(16);
    expect(kindCounts.get('Summon Trial')).toBe(10);
    expect(kindCounts.get('Battle Tower')).toBe(12);
    expect(kindCounts.get('Crisis Dungeon')).toBe(21);
    expect(kindCounts.get('Highwind Relic')).toBe(14);
    expect(kindCounts.get('Chocobo Region')).toBe(21);
    expect(kindCounts.get('Bestiary')).toBeGreaterThanOrEqual(45);
    expect(kindCounts.get('Weapon')).toBeGreaterThanOrEqual(95);
    expect(kindCounts.get('Materia Recipe')).toBe(59);
    expect(kindCounts.get('Shop & Exchange')).toBe(13);
    expect(kindCounts.get('Upgrade Material')).toBe(10);
    expect(kindCounts.get('Watchpoint')).toBe(9);
    expect(kindCounts.get('Steam Achievement')).toBe(82);

    const ncHits = runSearch('NeverCrisis', true, 5);
    expect(ncHits.some((h) => h.id === 'nevercrisis-server')).toBe(true);
  });

  it('returns the 8 Saga Quick Jumps targeting campaigns on empty or punctuation-only queries', () => {
    for (const q of ['', '   ', '---']) {
      const res = runSearchWithTotal(q, true);
      expect(res.totalMatches).toBe(8);
      expect(res.results).toHaveLength(8);
      expect(res.results.every((item) => item.kind === 'Saga')).toBe(true);
      expect(res.results.every((item) => item.targetView === 'campaigns')).toBe(true);
      expect(res.results.map((item) => item.targetSaga)).toEqual([
        'ff7',
        'cc',
        'fs1',
        'fs2',
        'ac',
        'doc',
        'bc',
        'character-quests',
      ]);
    }

    const capped = runSearch('', true, 4);
    expect(capped).toHaveLength(4);
  });

  it('leaks zero spoiler terms across getSearchIndex(true), runSearch(true), and all 223 progress labels', () => {
    const safeIndex = getSearchIndex(true);

    for (const term of BANNED_SPOILER_TERMS) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rawRe = new RegExp(escaped, 'i');

      for (const item of safeIndex) {
        expect(rawRe.test(`${item.title} ${item.subtitle}`), `Safe record "${item.id}" leaked "${term}"`).toBe(false);
      }

      const safeRes = runSearchWithTotal(term, true, 10);
      // "Omega Wing" (kind: "Weapon") legitimately shares tokens "omega" + "weapon" without leaking Dirge's Omega Weapon.
      const leakedSafe =
        term === 'Omega Weapon'
          ? safeRes.results.filter((i) => i.id !== 'wpn-wl-58b')
          : safeRes.results;
      expect(
        leakedSafe,
        `Query "${term}" unexpectedly matched record(s) under spoilerSafe=true: ${leakedSafe.map((i) => i.id).join(', ')}`,
      ).toHaveLength(0);

      const fullRes = runSearchWithTotal(term, false, 10);
      expect(fullRes.totalMatches, `Query "${term}" expected >=1 hit under spoilerSafe=false`).toBeGreaterThanOrEqual(1);
      if (term === 'Omega Weapon') {
        expect(fullRes.results.some((i) => i.id === 'story-doc-03')).toBe(true);
      }
    }

    expect(ALL_TRACKABLE_IDS).toHaveLength(223);
    for (const id of ALL_TRACKABLE_IDS) {
      const safeLabel = getProgressLabel(id, true);
      expect(safeLabel.length).toBeGreaterThan(0);
      expect(safeLabel).not.toBe(id);

      for (const term of BANNED_SPOILER_TERMS) {
        const rawRe = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        expect(rawRe.test(safeLabel), `getProgressLabel("${id}", true) leaked "${term}": "${safeLabel}"`).toBe(false);
      }
    }
  });

  it('ranks verified key queries accurately at #1 in both spoilerSafe and full modes', () => {
    for (const spec of KEY_TOP_HIT_QUERIES) {
      for (const spoilerSafe of [true, false]) {
        const res = runSearchWithTotal(spec.query, spoilerSafe, 10);
        expect(res.totalMatches, `No results for "${spec.query}" (spoilerSafe=${spoilerSafe})`).toBeGreaterThan(0);
        const top = res.results[0]!;
        expect(top.title, `Top hit for "${spec.query}" (spoilerSafe=${spoilerSafe})`).toMatch(spec.titlePattern);
        expect(top.targetView, `Top hit view for "${spec.query}"`).toBe(spec.targetView);
        if (spec.targetAnchorId) {
          expect(top.targetAnchorId, `Top hit anchor for "${spec.query}"`).toBe(spec.targetAnchorId);
        }
      }
    }
  });
});
