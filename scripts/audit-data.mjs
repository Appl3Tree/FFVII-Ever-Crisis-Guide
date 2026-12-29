import fs from 'node:fs';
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

async function loadModules() {
  const entry = `
    export * as progressIds from './src/data/progressIds.ts';
    export * as campaigns from './src/data/campaignsAndRoster.ts';
    export * as endgame from './src/data/endgameAndExpeditions.ts';
    export * as armory from './src/data/bestiaryArmoryAndShops.ts';
    export * as achievements from './src/data/achievementsAndLabels.ts';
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

function walkFiles(dir, exts) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function stripComments(source, isCss = false) {
  if (isCss) {
    return source.replace(/\/\*[\s\S]*?\*\//g, '');
  }
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

function collectStrings(value, prefix, out) {
  if (typeof value === 'string') {
    out.push([prefix, value]);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collectStrings(value[i], `${prefix}[${i}]`, out);
    }
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectStrings(v, `${prefix}.${k}`, out);
    }
  }
}

function assertUniqueIds(entries, label) {
  const seen = new Set();
  for (const entry of entries) {
    check(typeof entry.id === 'string' && entry.id.length > 0, `${label}: missing id`);
    check(!seen.has(entry.id), `${label}: duplicate id "${entry.id}"`);
    seen.add(entry.id);
  }
  return seen;
}

function assertSetEquality(actualSet, expectedIterable, label) {
  const expectedSet = new Set(expectedIterable);
  for (const id of expectedSet) {
    check(actualSet.has(id), `${label}: missing expected id "${id}"`);
  }
  for (const id of actualSet) {
    check(expectedSet.has(id), `${label}: unexpected extra id "${id}"`);
  }
}

const mods = await loadModules();
const {
  ALL_STORY_CHAPTER_IDS,
  ALL_CHARACTER_QUEST_IDS,
  ALL_CHARACTER_IDS,
  ALL_SUMMON_IDS,
  ALL_TOWER_IDS,
  ALL_CRISIS_DUNGEON_IDS,
  ALL_HIGHWIND_RELIC_IDS,
  ALL_CHOCOBO_REGION_IDS,
  ALL_ACHIEVEMENT_IDS,
  ALL_TRACKABLE_IDS,
  VALID_WATCHPOINT_IDS,
} = mods.progressIds;
const {
  PITFALL_WATCHPOINTS,
  STORY_CHAPTERS,
  CHARACTER_QUESTS,
  PLAYABLE_CHARACTERS,
} = mods.campaigns;
const {
  SUMMON_TRIALS,
  BATTLE_TOWERS,
  CRISIS_DUNGEONS,
  HIGHWIND_RELICS,
  HIGHWIND_OVERVIEW,
  CHOCOBO_REGIONS,
} = mods.endgame;
const {
  BESTIARY,
  WEAPONS_REFERENCE,
  MATERIA_RECIPES,
  MATERIA_SYNTH_RULES,
  SHOPS_AND_EXCHANGES,
  UPGRADE_MATERIALS,
  R_ABILITY_LEVEL_THRESHOLDS,
  R_ABILITY_PRESETS,
} = mods.armory;
const {
  STEAM_ACHIEVEMENTS,
  PLATFORM_EDITION_MATRIX,
  getProgressLabel,
} = mods.achievements;

// 1. Exact verified counts
check(PITFALL_WATCHPOINTS.length === 8, `PITFALL_WATCHPOINTS expected 8, got ${PITFALL_WATCHPOINTS.length}`);
check(STORY_CHAPTERS.length === 42, `STORY_CHAPTERS expected 42, got ${STORY_CHAPTERS.length}`);
check(CHARACTER_QUESTS.length === 5, `CHARACTER_QUESTS expected 5, got ${CHARACTER_QUESTS.length}`);
check(PLAYABLE_CHARACTERS.length === 16, `PLAYABLE_CHARACTERS expected 16, got ${PLAYABLE_CHARACTERS.length}`);
check(SUMMON_TRIALS.length === 10, `SUMMON_TRIALS expected 10, got ${SUMMON_TRIALS.length}`);
check(BATTLE_TOWERS.length === 12, `BATTLE_TOWERS expected 12, got ${BATTLE_TOWERS.length}`);
check(CRISIS_DUNGEONS.length === 21, `CRISIS_DUNGEONS expected 21, got ${CRISIS_DUNGEONS.length}`);
check(HIGHWIND_RELICS.length === 14, `HIGHWIND_RELICS expected 14, got ${HIGHWIND_RELICS.length}`);
check(CHOCOBO_REGIONS.length === 21, `CHOCOBO_REGIONS expected 21, got ${CHOCOBO_REGIONS.length}`);
check(STEAM_ACHIEVEMENTS.length === 82, `STEAM_ACHIEVEMENTS expected 82, got ${STEAM_ACHIEVEMENTS.length}`);
check(BESTIARY.length >= 45, `BESTIARY expected >= 45, got ${BESTIARY.length}`);
check(WEAPONS_REFERENCE.length >= 95, `WEAPONS_REFERENCE expected >= 95, got ${WEAPONS_REFERENCE.length}`);
check(MATERIA_RECIPES.length === 59, `MATERIA_RECIPES expected 59, got ${MATERIA_RECIPES.length}`);
check(SHOPS_AND_EXCHANGES.length === 13, `SHOPS_AND_EXCHANGES expected 13, got ${SHOPS_AND_EXCHANGES.length}`);
check(UPGRADE_MATERIALS.length === 10, `UPGRADE_MATERIALS expected 10, got ${UPGRADE_MATERIALS.length}`);
check(
  JSON.stringify(R_ABILITY_LEVEL_THRESHOLDS) === JSON.stringify([1, 5, 15, 25, 35, 45, 55, 65, 80, 100]),
  'R_ABILITY_LEVEL_THRESHOLDS must equal [1, 5, 15, 25, 35, 45, 55, 65, 80, 100]',
);
check(R_ABILITY_PRESETS.length >= 6, `R_ABILITY_PRESETS expected >= 6, got ${R_ABILITY_PRESETS.length}`);

// Verify Crisis Dungeon difficulty & Another Dungeon parity
for (const d of CRISIS_DUNGEONS) {
  if (d.number <= 14) {
    check(d.difficulties === 'Normal / Hard / Very Hard', `Crisis Dungeon #${d.number} expected N/H/VH`);
  } else {
    check(d.difficulties === 'Hard / Very Hard', `Crisis Dungeon #${d.number} expected H/VH`);
  }
  check(
    d.hasAnotherDungeon === (d.number <= 11),
    `Crisis Dungeon #${d.number} hasAnotherDungeon expected ${d.number <= 11}, got ${d.hasAnotherDungeon}`,
  );
}
for (const num of [1, 3, 4, 9]) {
  const dungeon = CRISIS_DUNGEONS.find((d) => d.number === num);
  check(Boolean(dungeon?.summonMissionLink), `Crisis Dungeon #${num} missing summonMissionLink`);
}

// 2. 100% unique IDs & exact 223 parity with ALL_TRACKABLE_IDS and VALID_WATCHPOINT_IDS
const storyIds = assertUniqueIds(STORY_CHAPTERS, 'STORY_CHAPTERS');
const cqIds = assertUniqueIds(CHARACTER_QUESTS, 'CHARACTER_QUESTS');
const charIds = assertUniqueIds(PLAYABLE_CHARACTERS, 'PLAYABLE_CHARACTERS');
const sumIds = assertUniqueIds(SUMMON_TRIALS, 'SUMMON_TRIALS');
const twrIds = assertUniqueIds(BATTLE_TOWERS, 'BATTLE_TOWERS');
const cdIds = assertUniqueIds(CRISIS_DUNGEONS, 'CRISIS_DUNGEONS');
const hwIds = assertUniqueIds(HIGHWIND_RELICS, 'HIGHWIND_RELICS');
const choIds = assertUniqueIds(CHOCOBO_REGIONS, 'CHOCOBO_REGIONS');
const achIds = assertUniqueIds(STEAM_ACHIEVEMENTS, 'STEAM_ACHIEVEMENTS');
const wpIds = assertUniqueIds(PITFALL_WATCHPOINTS, 'PITFALL_WATCHPOINTS');

const bestiaryIds = assertUniqueIds(BESTIARY, 'BESTIARY');
const weaponIds = assertUniqueIds(WEAPONS_REFERENCE, 'WEAPONS_REFERENCE');
const materiaIds = assertUniqueIds(MATERIA_RECIPES, 'MATERIA_RECIPES');
const shopIds = assertUniqueIds(SHOPS_AND_EXCHANGES, 'SHOPS_AND_EXCHANGES');
const matIds = assertUniqueIds(UPGRADE_MATERIALS, 'UPGRADE_MATERIALS');
assertUniqueIds(R_ABILITY_PRESETS, 'R_ABILITY_PRESETS');

assertSetEquality(storyIds, ALL_STORY_CHAPTER_IDS, 'ALL_STORY_CHAPTER_IDS');
assertSetEquality(cqIds, ALL_CHARACTER_QUEST_IDS, 'ALL_CHARACTER_QUEST_IDS');
assertSetEquality(charIds, ALL_CHARACTER_IDS, 'ALL_CHARACTER_IDS');
assertSetEquality(sumIds, ALL_SUMMON_IDS, 'ALL_SUMMON_IDS');
assertSetEquality(twrIds, ALL_TOWER_IDS, 'ALL_TOWER_IDS');
assertSetEquality(cdIds, ALL_CRISIS_DUNGEON_IDS, 'ALL_CRISIS_DUNGEON_IDS');
assertSetEquality(hwIds, ALL_HIGHWIND_RELIC_IDS, 'ALL_HIGHWIND_RELIC_IDS');
assertSetEquality(choIds, ALL_CHOCOBO_REGION_IDS, 'ALL_CHOCOBO_REGION_IDS');
assertSetEquality(achIds, ALL_ACHIEVEMENT_IDS, 'ALL_ACHIEVEMENT_IDS');
assertSetEquality(wpIds, VALID_WATCHPOINT_IDS, 'VALID_WATCHPOINT_IDS');

check(ALL_TRACKABLE_IDS.length === 223, `ALL_TRACKABLE_IDS expected 223, got ${ALL_TRACKABLE_IDS.length}`);
const allCatalogTrackable = [
  ...storyIds,
  ...cqIds,
  ...charIds,
  ...sumIds,
  ...twrIds,
  ...cdIds,
  ...hwIds,
  ...choIds,
  ...achIds,
];
const allCatalogTrackableSet = new Set(allCatalogTrackable);
check(allCatalogTrackableSet.size === allCatalogTrackable.length, 'Duplicate IDs across tracked catalogs');
assertSetEquality(allCatalogTrackableSet, ALL_TRACKABLE_IDS, 'ALL_TRACKABLE_IDS global parity');

// 3. 100% progressLabels coverage for all 217 trackable IDs
for (const id of ALL_TRACKABLE_IDS) {
  const safeLbl = getProgressLabel(id, true);
  const fullLbl = getProgressLabel(id, false);
  check(typeof safeLbl === 'string' && safeLbl.length > 0 && safeLbl !== id, `Missing safe label for "${id}"`);
  check(typeof fullLbl === 'string' && fullLbl.length > 0 && fullLbl !== id, `Missing full label for "${id}"`);
}

// 4. 100% Cross-reference closure (linkedBossIds, linkedBossId, linkedAchievementIds, targetAnchorId)
const mappedAchIds = new Set();

const linkedStoryShopCoverage = new Set();
const trackableIdSet = new Set(ALL_TRACKABLE_IDS);
const watchpointIdSet = new Set(VALID_WATCHPOINT_IDS);

function assertValidPreCutoffGate(gate, label) {
  check(typeof gate.gateId === 'string' && gate.gateId.length > 0, `${label}: missing gateId`);
  check(Array.isArray(gate.requiredItems) && gate.requiredItems.length > 0, `${label}: empty requiredItems`);
  for (const item of gate.requiredItems ?? []) {
    if (item.kind === 'trackable') {
      check(trackableIdSet.has(item.id), `${label}: unknown trackable gate item "${item.id}"`);
    } else if (item.kind === 'watchpoint') {
      check(watchpointIdSet.has(item.id), `${label}: unknown watchpoint gate item "${item.id}"`);
    } else {
      check(false, `${label}: invalid gate item kind "${item.kind}"`);
    }
  }
}

for (const ch of STORY_CHAPTERS) {
  check(Boolean(ch.recoveryStatus), `STORY_CHAPTERS[${ch.id}] missing recoveryStatus`);
  for (const bossId of ch.linkedBossIds ?? []) {
    check(bestiaryIds.has(bossId), `STORY_CHAPTERS[${ch.id}].linkedBossIds references unknown boss "${bossId}"`);
  }
  for (const achId of ch.linkedAchievementIds ?? []) {
    check(achIds.has(achId), `STORY_CHAPTERS[${ch.id}].linkedAchievementIds references unknown achievement "${achId}"`);
    check(!mappedAchIds.has(achId), `Duplicate achievement mapping for "${achId}" in STORY_CHAPTERS[${ch.id}]`);
    mappedAchIds.add(achId);
  }
  for (const shopId of ch.linkedShopIds ?? []) {
    check(shopIds.has(shopId), `STORY_CHAPTERS[${ch.id}].linkedShopIds references unknown shop "${shopId}"`);
    linkedStoryShopCoverage.add(shopId);
  }
  for (const unlock of ch.inlineShopUnlocks ?? []) {
    check(shopIds.has(unlock.shopId), `STORY_CHAPTERS[${ch.id}].inlineShopUnlocks references unknown shop "${unlock.shopId}"`);
    check(
      (ch.linkedShopIds ?? []).includes(unlock.shopId),
      `STORY_CHAPTERS[${ch.id}].inlineShopUnlocks shop "${unlock.shopId}" missing from linkedShopIds`,
    );
    check(unlock.recommendedBuys.length > 0, `STORY_CHAPTERS[${ch.id}].inlineShopUnlocks[${unlock.shopId}] empty recommendedBuys`);
  }
  for (const qc of ch.bossQuickCards ?? []) {
    check(bestiaryIds.has(qc.bossId), `STORY_CHAPTERS[${ch.id}].bossQuickCards references unknown boss "${qc.bossId}"`);
  }
  if (ch.preCutoffGate) {
    assertValidPreCutoffGate(ch.preCutoffGate, `STORY_CHAPTERS[${ch.id}].preCutoffGate`);
  }
}

assertSetEquality(linkedStoryShopCoverage, shopIds, 'All 13 SHOPS_AND_EXCHANGES linked inline in STORY_CHAPTERS');

for (const sum of SUMMON_TRIALS) {
  check(bestiaryIds.has(sum.linkedBossId), `SUMMON_TRIALS[${sum.id}].linkedBossId unknown boss "${sum.linkedBossId}"`);
  if (sum.bossQuickCard) {
    check(bestiaryIds.has(sum.bossQuickCard.bossId), `SUMMON_TRIALS[${sum.id}].bossQuickCard unknown boss "${sum.bossQuickCard.bossId}"`);
  }
}

for (const twr of BATTLE_TOWERS) {
  for (const achId of twr.linkedAchievementIds) {
    check(achIds.has(achId), `BATTLE_TOWERS[${twr.id}].linkedAchievementIds references unknown achievement "${achId}"`);
    check(!mappedAchIds.has(achId), `Duplicate achievement mapping for "${achId}" in BATTLE_TOWERS[${twr.id}]`);
    mappedAchIds.add(achId);
  }
  for (const qc of twr.bossQuickCards ?? []) {
    check(bestiaryIds.has(qc.bossId), `BATTLE_TOWERS[${twr.id}].bossQuickCards unknown boss "${qc.bossId}"`);
  }
}

assertSetEquality(mappedAchIds, ALL_ACHIEVEMENT_IDS, 'All 82 Steam achievements mapped across STORY_CHAPTERS (66) & BATTLE_TOWERS (16)');

// Verify Armory ID prefixes match ArmoryMateriaView tab routing (wpn-, mat-, shop-, upg-)
for (const id of weaponIds) check(id.startsWith('wpn-'), `WEAPONS_REFERENCE id "${id}" must start with "wpn-"`);
for (const id of materiaIds) check(id.startsWith('mat-'), `MATERIA_RECIPES id "${id}" must start with "mat-"`);
for (const id of shopIds) check(id.startsWith('shop-'), `SHOPS_AND_EXCHANGES id "${id}" must start with "shop-"`);
for (const id of matIds) check(id.startsWith('upg-'), `UPGRADE_MATERIALS id "${id}" must start with "upg-"`);

const viewCatalogIds = {
  hub: new Set([...wpIds]),
  campaigns: new Set([...storyIds, ...cqIds]),
  endgame: new Set([...sumIds, ...twrIds, ...cdIds]),
  expeditions: new Set([...charIds, ...hwIds, ...choIds]),
  bestiary: new Set([...bestiaryIds]),
  armory: new Set([...weaponIds, ...materiaIds, ...shopIds, ...matIds]),
  achievements: new Set([...achIds]),
};

for (const ach of STEAM_ACHIEVEMENTS) {
  check(Boolean(ach.targetAnchorId), `STEAM_ACHIEVEMENTS[${ach.id}] missing targetAnchorId`);
  check(
    viewCatalogIds[ach.targetView]?.has(ach.targetAnchorId),
    `STEAM_ACHIEVEMENTS[${ach.id}].targetAnchorId "${ach.targetAnchorId}" does not resolve in view "${ach.targetView}"`,
  );
}

for (const wp of PITFALL_WATCHPOINTS) {
  if (wp.targetAnchorId) {
    check(
      viewCatalogIds[wp.targetView]?.has(wp.targetAnchorId),
      `PITFALL_WATCHPOINTS[${wp.id}].targetAnchorId "${wp.targetAnchorId}" does not resolve in view "${wp.targetView}"`,
    );
  }
}

// 5. Bestiary tactics vs. weaknesses/resistances zero-conflict check
const ELEMENTS = ['Fire', 'Ice', 'Lightning', 'Earth', 'Water', 'Wind'];
for (const foe of BESTIARY) {
  const weakEls = new Set(
    ELEMENTS.filter((el) => new RegExp(`\\b${el}\\b`, 'i').test(foe.weaknesses)),
  );
  const resEls = new Set(
    ELEMENTS.filter((el) => new RegExp(`\\b${el}\\b`, 'i').test(foe.resistances)),
  );

  // Dual-boss or variant entries (containing "·" or "variant") may list different elements per target/variant
  const isComposite = /[·]|variant|Exceed/i.test(`${foe.weaknesses} ${foe.resistances}`);
  if (!isComposite) {
    for (const el of weakEls) {
      check(
        !resEls.has(el),
        `BESTIARY[${foe.id}] (${foe.name}) lists ${el} in both weaknesses and resistances`,
      );
    }

    const tactWeakRe =
      /(?:weak(?:ness)?\s+to|exploit\s+(?:its\s+)?|takes\s+[0-9.]+x\s+|bring\s+|hammer\s+with\s+|focus\s+|melt\s+with\s+)([A-Za-z,\s/&+]+?)(?:\s+(?:damage|DPS|attacks|carries|Magic|Physical|weapons|bursts|builds|while\s+resisting|and\s+resistant)|[;,.—–]|$)/gi;
    let m;
    while ((m = tactWeakRe.exec(foe.tactics)) !== null) {
      const phrase = m[1];
      for (const el of ELEMENTS) {
        if (new RegExp(`\\b${el}\\b`, 'i').test(phrase)) {
          check(
            weakEls.has(el) && !resEls.has(el),
            `BESTIARY[${foe.id}] (${foe.name}) tactics recommends ${el} ("${m[0]}") but weaknesses="${foe.weaknesses}", resistances="${foe.resistances}"`,
          );
        }
      }
    }
  }
}

// 6. Static hygiene scans across existing src/, public/, index.html
const srcFiles = walkFiles(path.join(ROOT, 'src'), ['.ts', '.tsx', '.css']);
const publicFiles = walkFiles(path.join(ROOT, 'public'), ['.js', '.html', '.css']);
const indexHtml = path.join(ROOT, 'index.html');
const allStaticFiles = [
  ...srcFiles,
  ...publicFiles,
  ...(fs.existsSync(indexHtml) ? [indexHtml] : []),
];

for (const file of allStaticFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const raw = fs.readFileSync(file, 'utf8');
  const isCss = file.endsWith('.css');
  const isHtml = file.endsWith('.html');
  const cleaned = isHtml ? raw.replace(/<!--[\s\S]*?-->/g, '') : stripComments(raw, isCss);

  if (!isCss) {
    check(!/\bstyle\s*=\s*[{"']/.test(cleaned), `Inline style= detected in ${rel}`);
  }
  check(!/backdrop-blur|backdrop-filter/i.test(cleaned), `backdrop-blur/backdrop-filter detected in ${rel}`);
  check(!/\bdangerouslySetInnerHTML\b/.test(cleaned), `dangerouslySetInnerHTML detected in ${rel}`);
  check(!/\binnerHTML\b/.test(cleaned), `innerHTML detected in ${rel}`);
  check(!/AIza[0-9A-Za-z_-]{5,}|\bAIza\b/.test(raw), `Hardcoded AIza key detected in ${rel}`);
}

// 7. Zero banned developer jargon in src/data/* player-facing content
const BANNED_JARGON_RE =
  /\b(?:schemaversion|schema|boolean|array|regex|dom|hydration|payload|firebase|firestore|localstorage|json|uid|tbd|todo|placeholder|slug)\b|lorem\s+ipsum/i;

const exportedDataRoots = {
  PITFALL_WATCHPOINTS,
  STORY_CHAPTERS,
  CHARACTER_QUESTS,
  PLAYABLE_CHARACTERS,
  SUMMON_TRIALS,
  BATTLE_TOWERS,
  CRISIS_DUNGEONS,
  HIGHWIND_RELICS,
  HIGHWIND_OVERVIEW,
  CHOCOBO_REGIONS,
  BESTIARY,
  WEAPONS_REFERENCE,
  MATERIA_RECIPES,
  MATERIA_SYNTH_RULES,
  SHOPS_AND_EXCHANGES,
  UPGRADE_MATERIALS,
  R_ABILITY_PRESETS,
  STEAM_ACHIEVEMENTS,
  PLATFORM_EDITION_MATRIX,
};

const dataStrings = [];
collectStrings(exportedDataRoots, 'data', dataStrings);
for (const [loc, str] of dataStrings) {
  const m = str.match(BANNED_JARGON_RE);
  check(!m, `Banned developer jargon "${m?.[0]}" in ${loc}: "${str.slice(0, 120)}"`);
}

// 8. Zero runtime imports in src/data/progressIds.ts
const progressIdsSrc = stripComments(
  fs.readFileSync(path.join(ROOT, 'src/data/progressIds.ts'), 'utf8'),
);
const hasRuntimeImport =
  /^\s*import\s+(?!type\b)/m.test(progressIdsSrc) ||
  /^\s*export\s+(?!type\b)[\s\S]*?\bfrom\s+['"]/m.test(progressIdsSrc) ||
  /\bimport\s*\(/.test(progressIdsSrc) ||
  /\brequire\s*\(/.test(progressIdsSrc);
check(!hasRuntimeImport, 'src/data/progressIds.ts must have ZERO runtime imports');

if (failures.length > 0) {
  console.error(`\n[audit:data] FAILED with ${failures.length} error(s):`);
  for (const err of failures) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[audit:data] PASS — ${ALL_TRACKABLE_IDS.length} unique labeled trackable IDs; 100% cross-reference closure (66 Story + 16 Tower = 82 Steam Achievements, all boss & anchor links valid); ${BESTIARY.length} Bestiary dossiers (0 affinity/tactics conflicts), ${WEAPONS_REFERENCE.length} permanent weapons, ${MATERIA_RECIPES.length} Materia recipes, ${SHOPS_AND_EXCHANGES.length} shops, ${UPGRADE_MATERIALS.length} upgrade families; zero hygiene/jargon violations.`,
);
