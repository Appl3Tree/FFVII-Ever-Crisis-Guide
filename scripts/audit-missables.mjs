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

const BANNED_SPOILER_TERMS = [
  'Rufus revealed as the traitor',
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
  'Safer-Sephiroth',
  "Angeal's death",
  "Aerith's death",
  'Jenova-DEATH',
  'Omega Weapon',
  "Zack's death",
  'Jenova-LIFE',
  'Zirconiade',
];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const BANNED_PATTERNS = BANNED_SPOILER_TERMS.map((term) => ({
  term,
  regex: new RegExp(escapeRegExp(term).replace(/[-]/g, '[-\\s–—·•・]+'), 'i'),
}));

async function loadModules() {
  const entry = `
    export * as spoiler from './src/lib/spoiler.ts';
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

const mods = await loadModules();
const { cleanSpoilerText, safeTitle } = mods.spoiler;
const { ALL_TRACKABLE_IDS, VALID_WATCHPOINT_IDS } = mods.progressIds;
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
  R_ABILITY_PRESETS,
} = mods.armory;
const {
  STEAM_ACHIEVEMENTS,
  PLATFORM_EDITION_MATRIX,
  getProgressLabel,
} = mods.achievements;

// 1. Watchpoints (8/8) & End of Service / Account-Trap / Resource Pitfall verification
check(PITFALL_WATCHPOINTS.length === 8, `Expected 8 PITFALL_WATCHPOINTS, got ${PITFALL_WATCHPOINTS.length}`);
for (const wpId of VALID_WATCHPOINT_IDS) {
  check(
    PITFALL_WATCHPOINTS.some((wp) => wp.id === wpId),
    `Missing required watchpoint "${wpId}"`,
  );
}

const eosWatchpoint = PITFALL_WATCHPOINTS.find((wp) => wp.id === 'wp-eos-archive');
check(
  Boolean(
    eosWatchpoint &&
      /October 6, 2026/i.test(`${eosWatchpoint.whenItHappens} ${eosWatchpoint.whatToDo}`) &&
      /October 7, 2026/i.test(`${eosWatchpoint.whenItHappens} ${eosWatchpoint.whatToDo}`) &&
      /4\.0\.10/.test(`${eosWatchpoint.title} ${eosWatchpoint.whatToDo}`),
  ),
  'wp-eos-archive must document October 6, 2026 (PDT) / October 7, 2026 (JST) Ver. 4.0.10 End of Service',
);

// Verify EoS warningBanner present on Story Chapters
const hasEosBanner = STORY_CHAPTERS.some(
  (ch) =>
    Boolean(ch.warningBanner) &&
    /October 6, 2026/i.test(ch.warningBanner) &&
    /4\.0\.10/.test(ch.warningBanner),
);
check(hasEosBanner, 'Missing Ver. 4.0.10 October 6, 2026 End of Service warningBanner in STORY_CHAPTERS');

// Verify feature-gate & account/progression warningBanners
check(
  STORY_CHAPTERS.some(
    (ch) =>
      ch.id === 'story-fs1-01' &&
      Boolean(ch.warningBanner) &&
      /Sealed Tower of Cetra/i.test(ch.warningBanner) &&
      /Role/i.test(ch.warningBanner),
  ),
  'Missing First Soldier Ch. 1 warningBanner covering Cetra Tower / Role Stream / Guild unlock gate',
);
check(
  STORY_CHAPTERS.some(
    (ch) =>
      ch.id === 'story-ff7-13' &&
      Boolean(ch.warningBanner) &&
      /Omnislash/i.test(ch.warningBanner),
  ),
  'Missing FFVII Ch. 13 warningBanner covering Omnislash unlock & EoS milestone',
);
check(
  STORY_CHAPTERS.some(
    (ch) =>
      ch.id === 'story-ac-01' &&
      Boolean(ch.warningBanner) &&
      /Young Sephiroth/i.test(ch.warningBanner),
  ),
  'Missing Advent Children warningBanner covering Sephiroth roster/weapon separation',
);

// Verify 4 Crisis Dungeon S+ Summon mission links
for (const [cdId, summonName] of [
  ['cd-01', 'Ifrit'],
  ['cd-03', 'Shiva'],
  ['cd-04', 'Ramuh'],
  ['cd-09', 'Leviathan'],
]) {
  const dungeon = CRISIS_DUNGEONS.find((d) => d.id === cdId);
  check(
    Boolean(dungeon?.summonMissionLink && new RegExp(summonName, 'i').test(dungeon.summonMissionLink)),
    `Crisis Dungeon ${cdId} must link ${summonName} Summon S+ mission`,
  );
}

// Verify PLATFORM_EDITION_MATRIX documents EoS & all 3 platforms
check(
  /October 6, 2026/i.test(PLATFORM_EDITION_MATRIX.eosSummary) &&
    /4\.0\.10/.test(PLATFORM_EDITION_MATRIX.eosSummary),
  'PLATFORM_EDITION_MATRIX.eosSummary must document Oct 6, 2026 Ver. 4.0.10 EoS',
);
check(
  PLATFORM_EDITION_MATRIX.platforms.length === 3,
  `PLATFORM_EDITION_MATRIX.platforms expected 3, got ${PLATFORM_EDITION_MATRIX.platforms.length}`,
);

// 2. Spoiler-Safe Audit across ALL catalogs & all 217 progressLabels under spoilerSafe = true
function assertNoSpoiler(text, context) {
  if (typeof text !== 'string' || !text) return;
  for (const { term, regex } of BANNED_PATTERNS) {
    if (regex.test(text)) {
      failures.push(`Spoiler leak ("${term}") in ${context}: "${text.slice(0, 140)}"`);
    }
  }
}

function scanCleanTree(value, prefix) {
  if (typeof value === 'string') {
    assertNoSpoiler(cleanSpoilerText(value, true), prefix);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanCleanTree(value[i], `${prefix}[${i}]`);
    }
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      scanCleanTree(v, `${prefix}.${k}`);
    }
  }
}

// Explicit raw spoiler-safe fields must never contain banned terms even before cleanSpoilerText
for (const ch of STORY_CHAPTERS) {
  if (ch.spoilerSafeTitle) {
    assertNoSpoiler(ch.spoilerSafeTitle, `STORY_CHAPTERS[${ch.id}].spoilerSafeTitle(raw)`);
  }
  assertNoSpoiler(safeTitle(ch.title, ch.spoilerSafeTitle, true), `STORY_CHAPTERS[${ch.id}].safeTitle`);
  for (const qc of ch.bossQuickCards ?? []) {
    if (qc.spoilerSafeBossName) {
      assertNoSpoiler(qc.spoilerSafeBossName, `STORY_CHAPTERS[${ch.id}].bossQuickCards[${qc.bossId}].spoilerSafeBossName(raw)`);
    }
    assertNoSpoiler(safeTitle(qc.bossName, qc.spoilerSafeBossName, true), `STORY_CHAPTERS[${ch.id}].bossQuickCards[${qc.bossId}].safeTitle`);
  }
}
for (const c of PLAYABLE_CHARACTERS) {
  if (c.spoilerSafeName) {
    assertNoSpoiler(c.spoilerSafeName, `PLAYABLE_CHARACTERS[${c.id}].spoilerSafeName(raw)`);
  }
  assertNoSpoiler(safeTitle(c.name, c.spoilerSafeName, true), `PLAYABLE_CHARACTERS[${c.id}].safeTitle`);
}
for (const b of BESTIARY) {
  if (b.spoilerSafeName) {
    assertNoSpoiler(b.spoilerSafeName, `BESTIARY[${b.id}].spoilerSafeName(raw)`);
  }
  assertNoSpoiler(safeTitle(b.name, b.spoilerSafeName, true), `BESTIARY[${b.id}].safeTitle`);
}
for (const ach of STEAM_ACHIEVEMENTS) {
  if (ach.spoilerSafeName) {
    assertNoSpoiler(ach.spoilerSafeName, `STEAM_ACHIEVEMENTS[${ach.id}].spoilerSafeName(raw)`);
  }
  assertNoSpoiler(safeTitle(ach.name, ach.spoilerSafeName, true), `STEAM_ACHIEVEMENTS[${ach.id}].safeTitle`);
}

scanCleanTree(
  {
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
  },
  'catalogs',
);

for (const id of ALL_TRACKABLE_IDS) {
  assertNoSpoiler(getProgressLabel(id, true), `getProgressLabel("${id}", true)`);
}

// 3. Static JSX & local-filter spoiler hygiene guard on view files
const fs = await import('node:fs');
const viewChecks = [
  {
    file: 'src/components/views/BestiaryView.tsx',
    mustNotMatch: /\$\{entry\.id\}/,
    mustMatch: /<SpoilerText\s+text=\{entry\.sigils\}/,
  },
  {
    file: 'src/components/views/StoryCampaignsView.tsx',
    mustMatch: /<SpoilerText\s+text=\{boss\.sigils\}/,
  },
  {
    file: 'src/components/ui/BossQuickCardList.tsx',
    mustMatch: /<SpoilerText\s+text=\{card\.killMoveWarning\}/,
  },
  {
    file: 'src/components/views/ArmoryMateriaView.tsx',
    mustMatch: /<SpoilerText\s+text=\{w\.roleNotes\}/,
  },
  {
    file: 'src/components/views/EndgameTrialsView.tsx',
    mustMatch: /redactSpoilers\([\s\S]*t\.keyBossAndMechanics/,
  },
  {
    file: 'src/components/views/ExpeditionsRosterView.tsx',
    mustMatch: /<SpoilerText\s+text=\{c\.lb1\}/,
  },
];
for (const vc of viewChecks) {
  const src = fs.readFileSync(path.join(ROOT, vc.file), 'utf8');
  if (vc.mustNotMatch && vc.mustNotMatch.test(src)) {
    failures.push(`View spoiler leak pattern matched in ${vc.file}: ${vc.mustNotMatch}`);
  }
  if (vc.mustMatch && !vc.mustMatch.test(src)) {
    failures.push(`View spoiler guard missing in ${vc.file}: ${vc.mustMatch}`);
  }
}

if (failures.length > 0) {
  console.error(`\n[audit:missables] FAILED with ${failures.length} error(s):`);
  for (const err of failures) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[audit:missables] PASS — 8/8 watchpoints, Ver. 4.0.10 Oct 6/7, 2026 EoS warning & platform matrix verified, 4/4 Crisis Dungeon Summon S+ links present, and 0 unredacted spoiler leaks across all catalogs & ${ALL_TRACKABLE_IDS.length} progress labels.`,
);
