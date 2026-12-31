import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const failures = [];
function check(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

const BANNED_SPOILER_QUERIES = [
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
];

const KEY_TOP_HIT_QUERIES = [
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

async function loadSearchModule() {
  const entry = `
    export { getSearchIndex, runSearch, runSearchWithTotal } from './src/lib/search.ts';
    export { ALL_TRACKABLE_IDS } from './src/data/progressIds.ts';
  `;
  const result = await esbuild.build({
    stdin: {
      contents: entry,
      resolveDir: ROOT,
      loader: 'ts',
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

const { getSearchIndex, runSearch, runSearchWithTotal, ALL_TRACKABLE_IDS } = await loadSearchModule();

const safeIndex = getSearchIndex(true);
const fullIndex = getSearchIndex(false);

check(safeIndex.length >= 540, `getSearchIndex(true).length expected >= 540, got ${safeIndex.length}`);
check(
  safeIndex.length === fullIndex.length,
  `Index length parity failed: safe (${safeIndex.length}) !== full (${fullIndex.length})`,
);

const safeIds = new Set();
for (let i = 0; i < safeIndex.length; i += 1) {
  const s = safeIndex[i];
  const f = fullIndex[i];
  check(s.id === f.id, `ID order mismatch at ${i}: "${s.id}" !== "${f.id}"`);
  check(!safeIds.has(s.id), `Duplicate search ID "${s.id}"`);
  safeIds.add(s.id);
}

for (const id of ALL_TRACKABLE_IDS) {
  check(safeIds.has(id), `Trackable ID "${id}" missing from search index`);
}

// Empty query returns 8 Saga Quick Jumps targeting campaigns
const emptySafe = runSearchWithTotal('', true);
check(
  emptySafe.totalMatches === 8 && emptySafe.results.length === 8,
  `Empty query expected 8 Saga Quick Jumps, got ${emptySafe.results.length} (total ${emptySafe.totalMatches})`,
);
for (const item of emptySafe.results) {
  check(item.kind === 'Saga' && item.targetView === 'campaigns' && Boolean(item.targetSaga), `Invalid Saga Quick Jump "${item.id}"`);
}
check(runSearch('', true, 3).length === 3, 'runSearch limit cap failed on empty query');

// 0 spoiler leaks under spoilerSafe=true, >=1 hit under spoilerSafe=false
for (const term of BANNED_SPOILER_QUERIES) {
  const rawRe = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  for (const item of safeIndex) {
    check(
      !rawRe.test(`${item.title} ${item.subtitle}`),
      `Safe search record "${item.id}" leaked "${term}"`,
    );
  }
  const safeRes = runSearchWithTotal(term, true, 10);
  const leakedSafe =
    term === 'Omega Weapon'
      ? safeRes.results.filter((x) => x.id !== 'wpn-wl-58b')
      : safeRes.results;
  check(
    leakedSafe.length === 0,
    `Query "${term}" leaked ${leakedSafe.length} record(s) under spoilerSafe=true: ${leakedSafe.map((x) => x.id).join(', ')}`,
  );
  const fullRes = runSearchWithTotal(term, false, 10);
  check(
    fullRes.totalMatches >= 1,
    `Query "${term}" returned 0 hits under spoilerSafe=false`,
  );
  if (term === 'Omega Weapon') {
    check(
      fullRes.results.some((x) => x.id === 'story-doc-03'),
      'Query "Omega Weapon" must match story-doc-03 under spoilerSafe=false',
    );
  }
}

// Top-hit accuracy in both modes
for (const spec of KEY_TOP_HIT_QUERIES) {
  for (const spoilerSafe of [true, false]) {
    const res = runSearchWithTotal(spec.query, spoilerSafe, 10);
    const top = res.results[0];
    check(
      Boolean(top && spec.titlePattern.test(top.title) && top.targetView === spec.targetView),
      `Top hit for "${spec.query}" (spoilerSafe=${spoilerSafe}) expected ${spec.titlePattern} in "${spec.targetView}", got "${top?.title}" in "${top?.targetView}"`,
    );
    if (spec.targetAnchorId) {
      check(
        top?.targetAnchorId === spec.targetAnchorId,
        `Top hit anchor for "${spec.query}" expected "${spec.targetAnchorId}", got "${top?.targetAnchorId}"`,
      );
    }
  }
}

if (failures.length > 0) {
  console.error(`\n[audit:search] FAILED with ${failures.length} error(s):`);
  for (const err of failures) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[audit:search] PASS — ${safeIndex.length} indexed records (exact safe/full parity, all ${ALL_TRACKABLE_IDS.length} trackable IDs present), 8 Saga Quick Jumps on empty query, 0/${BANNED_SPOILER_QUERIES.length} spoiler leaks under spoilerSafe=true (all ${BANNED_SPOILER_QUERIES.length} matched under spoilerSafe=false), and ${KEY_TOP_HIT_QUERIES.length}/${KEY_TOP_HIT_QUERIES.length} top-hit key queries accurate.`,
);
