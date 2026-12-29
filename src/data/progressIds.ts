// Zero runtime imports so core entry chunk & storage.ts remain lightweight.
import type { PlaystyleMode } from '../types/guide';

function seq(prefix: string, count: number, pad = 2): readonly string[] {
  return Array.from({ length: count }, (_, i) => `${prefix}-${String(i + 1).padStart(pad, '0')}`);
}

export const STORY_FF7_IDS = seq('story-ff7', 13);
export const STORY_CC_IDS = seq('story-cc', 8);
export const STORY_FS1_IDS = seq('story-fs1', 8);
export const STORY_FS2_IDS = seq('story-fs2', 6);
export const STORY_AC_IDS = seq('story-ac', 1);
export const STORY_DOC_IDS = seq('story-doc', 3);
export const STORY_BC_IDS = seq('story-bc', 3);

export const ALL_STORY_CHAPTER_IDS: readonly string[] = [
  ...STORY_FF7_IDS,
  ...STORY_CC_IDS,
  ...STORY_FS1_IDS,
  ...STORY_FS2_IDS,
  ...STORY_AC_IDS,
  ...STORY_DOC_IDS,
  ...STORY_BC_IDS,
];

export const ALL_CHARACTER_QUEST_IDS = seq('cq', 5);
export const ALL_CHARACTER_IDS = seq('char', 16);
export const ALL_SUMMON_IDS = seq('sum', 10);

export const ALL_TOWER_IDS: readonly string[] = [
  'twr-mf-10',
  'twr-mf-30',
  'twr-mf-50',
  'twr-mf-70',
  'twr-mf-90',
  'twr-mf-100',
  'twr-col-01',
  'twr-col-02',
  'twr-col-03',
  'twr-col-04',
  'twr-col-05',
  'twr-col-06',
];

export const ALL_CRISIS_DUNGEON_IDS = seq('cd', 21);
export const ALL_HIGHWIND_RELIC_IDS = seq('hw', 14);
export const ALL_CHOCOBO_REGION_IDS = seq('cho', 21);
export const ALL_ACHIEVEMENT_IDS = seq('ach', 82);

export const ALL_TRACKABLE_IDS: readonly string[] = [
  ...ALL_STORY_CHAPTER_IDS,
  ...ALL_CHARACTER_QUEST_IDS,
  ...ALL_CHARACTER_IDS,
  ...ALL_SUMMON_IDS,
  ...ALL_TOWER_IDS,
  ...ALL_CRISIS_DUNGEON_IDS,
  ...ALL_HIGHWIND_RELIC_IDS,
  ...ALL_CHOCOBO_REGION_IDS,
  ...ALL_ACHIEVEMENT_IDS,
];

export const TRACKABLE_ID_SET: ReadonlySet<string> = new Set(ALL_TRACKABLE_IDS);

export const VALID_NOTE_KEYS = [
  'hub-notes',
  'campaign-notes',
  'endgame-notes',
  'expedition-notes',
  'bestiary-notes',
  'armory-notes',
  'achievement-notes',
] as const;

export type ValidNoteKey = (typeof VALID_NOTE_KEYS)[number];

export const VALID_WATCHPOINT_IDS = [
  'wp-eos-archive',
  'wp-bridge-link',
  'wp-red-crystals',
  'wp-dungeon-keys',
  'wp-lb-tracking',
  'wp-weapon-parts',
  'wp-stamp-budget',
  'wp-chocobo-75',
] as const;

export type ValidWatchpointId = (typeof VALID_WATCHPOINT_IDS)[number];

export function countChecked(checked: Readonly<Record<string, true>>, ids: readonly string[]): number {
  let done = 0;
  for (let i = 0; i < ids.length; i += 1) {
    if (checked[ids[i]!]) done += 1;
  }
  return done;
}

export function calcProgressPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}

export interface ProgressSummary {
  overallDone: number;
  overallTotal: number;
  overallPercent: number;
  storyDone: number;
  storyTotal: number;
  charQuestsDone: number;
  charQuestsTotal: number;
  charactersDone: number;
  charactersTotal: number;
  summonsDone: number;
  summonsTotal: number;
  towersDone: number;
  towersTotal: number;
  dungeonsDone: number;
  dungeonsTotal: number;
  highwindDone: number;
  highwindTotal: number;
  chocoboDone: number;
  chocoboTotal: number;
  achievementsDone: number;
  achievementsTotal: number;
}

export function getProgressSummary(checked: Readonly<Record<string, true>>): ProgressSummary {
  const storyDone = countChecked(checked, ALL_STORY_CHAPTER_IDS);
  const charQuestsDone = countChecked(checked, ALL_CHARACTER_QUEST_IDS);
  const charactersDone = countChecked(checked, ALL_CHARACTER_IDS);
  const summonsDone = countChecked(checked, ALL_SUMMON_IDS);
  const towersDone = countChecked(checked, ALL_TOWER_IDS);
  const dungeonsDone = countChecked(checked, ALL_CRISIS_DUNGEON_IDS);
  const highwindDone = countChecked(checked, ALL_HIGHWIND_RELIC_IDS);
  const chocoboDone = countChecked(checked, ALL_CHOCOBO_REGION_IDS);
  const achievementsDone = countChecked(checked, ALL_ACHIEVEMENT_IDS);
  const overallDone =
    storyDone +
    charQuestsDone +
    charactersDone +
    summonsDone +
    towersDone +
    dungeonsDone +
    highwindDone +
    chocoboDone +
    achievementsDone;
  const overallTotal = ALL_TRACKABLE_IDS.length;
  return {
    overallDone,
    overallTotal,
    overallPercent: calcProgressPercent(overallDone, overallTotal),
    storyDone,
    storyTotal: ALL_STORY_CHAPTER_IDS.length,
    charQuestsDone,
    charQuestsTotal: ALL_CHARACTER_QUEST_IDS.length,
    charactersDone,
    charactersTotal: ALL_CHARACTER_IDS.length,
    summonsDone,
    summonsTotal: ALL_SUMMON_IDS.length,
    towersDone,
    towersTotal: ALL_TOWER_IDS.length,
    dungeonsDone,
    dungeonsTotal: ALL_CRISIS_DUNGEON_IDS.length,
    highwindDone,
    highwindTotal: ALL_HIGHWIND_RELIC_IDS.length,
    chocoboDone,
    chocoboTotal: ALL_CHOCOBO_REGION_IDS.length,
    achievementsDone,
    achievementsTotal: ALL_ACHIEVEMENT_IDS.length,
  };
}

export const STORY_PLAYSTYLE_CHAPTER_IDS: readonly string[] = ALL_STORY_CHAPTER_IDS;

export const PLATINUM_STORY_CHAPTER_IDS: readonly string[] = [
  ...STORY_FF7_IDS,
  ...STORY_CC_IDS,
  ...STORY_FS1_IDS,
  ...STORY_FS2_IDS,
];

export const PLATINUM_TOWER_IDS: readonly string[] = [
  'twr-mf-50',
  'twr-mf-70',
  'twr-mf-90',
  'twr-mf-100',
  'twr-col-01',
  'twr-col-02',
  'twr-col-03',
  'twr-col-04',
  'twr-col-05',
  'twr-col-06',
];

export const STORY_MODE_TRACKABLE_IDS: readonly string[] = [
  ...ALL_STORY_CHAPTER_IDS,
  ...ALL_CHARACTER_QUEST_IDS,
];

export const PLATINUM_MODE_TRACKABLE_IDS: readonly string[] = [
  ...PLATINUM_STORY_CHAPTER_IDS,
  ...PLATINUM_TOWER_IDS,
  ...ALL_ACHIEVEMENT_IDS,
];

export interface PlaystyleProgressSummary {
  readonly mode: PlaystyleMode;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly done: number;
  readonly total: number;
  readonly percent: number;
}

export function getPlaystyleTrackableIds(mode: PlaystyleMode): readonly string[] {
  switch (mode) {
    case 'story':
      return STORY_MODE_TRACKABLE_IDS;
    case 'platinum':
      return PLATINUM_MODE_TRACKABLE_IDS;
    case '100%':
      return ALL_TRACKABLE_IDS;
  }
}

export function getPlaystyleProgressSummary(
  checked: Readonly<Record<string, true>>,
  mode: PlaystyleMode,
  summary?: ProgressSummary,
): PlaystyleProgressSummary {
  let done: number;
  let total: number;

  if (mode === 'story') {
    done = summary
      ? summary.storyDone + summary.charQuestsDone
      : countChecked(checked, STORY_MODE_TRACKABLE_IDS);
    total = STORY_MODE_TRACKABLE_IDS.length;
    return {
      mode,
      label: 'Story / Casual · Zero Missables',
      shortLabel: 'Story / Casual',
      description:
        'Tracks all 42 Compilation Story Chapters + 5 Character Quests (47 narrative milestones) while keeping every permanent progression gate, exchange unlock, and account watchpoint visible.',
      done,
      total,
      percent: calcProgressPercent(done, total),
    };
  }

  if (mode === 'platinum') {
    done = countChecked(checked, PLATINUM_MODE_TRACKABLE_IDS);
    total = PLATINUM_MODE_TRACKABLE_IDS.length;
    return {
      mode,
      label: 'Platinum / Steam (82 Archival)',
      shortLabel: 'Steam 82',
      description:
        'Tracks the 35 Achievement-bearing Story Chapters (FFVII, CC, FS Ep. I & II), 10 Achievement Battle Towers, and all 82 official Steam Achievements (127 milestones; excludes non-achievement AC/DoC/BC arcs & Crisis Dungeons).',
      done,
      total,
      percent: calcProgressPercent(done, total),
    };
  }

  done = summary ? summary.overallDone : countChecked(checked, ALL_TRACKABLE_IDS);
  total = ALL_TRACKABLE_IDS.length;
  return {
    mode,
    label: 'True 100% Archive',
    shortLabel: 'True 100%',
    description:
      'Tracks all 223 permanent Ver. 4.0.10 milestones across 7 Story Sagas, Character Quests, 16 Lv. 100 Roster Streams, 10 Summon Trials, 12 Battle Towers, 21 Crisis Dungeons, 14 Highwind Relics, 21 Chocobo Regions, and 82 Steam Achievements.',
    done,
    total,
    percent: calcProgressPercent(done, total),
  };
}
