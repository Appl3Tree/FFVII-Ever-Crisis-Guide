export type ActiveView =
  | 'hub'
  | 'campaigns'
  | 'endgame'
  | 'expeditions'
  | 'bestiary'
  | 'armory'
  | 'achievements';

export type GuidePlatform = 'steam' | 'ios' | 'android';

export type GuideScopeTag =
  | 'story-campaign'
  | 'endgame-permanent'
  | 'expeditions-growth'
  | 'progression-warning'
  | 'steam-achievement'
  | 'archival-note';

export type CampaignSagaId =
  | 'ff7'
  | 'cc'
  | 'fs1'
  | 'fs2'
  | 'ac'
  | 'doc'
  | 'bc'
  | 'character-quests';

export type CharacterRole = 'Attacker' | 'Tank' | 'Healer' | 'Supporter' | 'Unknown';

export type SigilSymbol = 'Circle' | 'Triangle' | 'Cross' | 'Diamond';

export interface StoryChapterEntry {
  id: string;
  saga: CampaignSagaId;
  sagaLabel: string;
  chapterNumber: number;
  title: string;
  spoilerSafeTitle?: string;
  releaseDate: string;
  summary: string;
  objectives: readonly string[];
  sigilPriority: string;
  tacticalChecklist: readonly string[];
  storyPartyTip: string;
  warningBanner?: string;
  unlocks?: string;
  scopes: readonly GuideScopeTag[];
  linkedBossIds?: readonly string[];
  linkedAchievementIds?: readonly string[];
}

export interface CharacterQuestEntry {
  id: string;
  character: string;
  title: string;
  releaseDate: string;
  summary: string;
  rewards: string;
  scopes: readonly GuideScopeTag[];
}

export interface PlayableCharacterEntry {
  id: string;
  name: string;
  spoilerSafeName?: string;
  origin: string;
  role: CharacterRole;
  overspeedSummary: string;
  lb1: string;
  lb2: string;
  lb3: string;
  lb4?: string;
  streamNodes: number;
  statBoostSummary: string;
  unlockNote: string;
  specialRestriction?: string;
  scopes: readonly GuideScopeTag[];
}

export interface SummonTrialEntry {
  id: string;
  name: string;
  kind: 'Single Summon' | 'Double Summon';
  element: string;
  abilities: string;
  weakness: string;
  resistance: string;
  sigils: string;
  validDebuffs: string;
  pactUnlockSteps: string;
  tactics: string;
  summonWeapons: string;
  streamMemories: string;
  linkedBossId: string;
  scopes: readonly GuideScopeTag[];
}

export interface TowerFloorBreakdown {
  readonly floor: string;
  readonly boss: string;
  readonly recommendedPower?: string;
  readonly affinityAndSigil: string;
  readonly battleEffect: string;
  readonly counterStrategy: string;
}

export interface BattleTowerEntry {
  id: string;
  towerGroup: 'Sealed Tower of Cetra' | 'Weapon Colosseum';
  name: string;
  floorTarget: string;
  restrictedRoster: string;
  unlockRequirement: string;
  recommendedPower?: string;
  keyBossAndMechanics: string;
  milestoneFloors: readonly TowerFloorBreakdown[];
  rewards: string;
  linkedAchievementIds: readonly string[];
  scopes: readonly GuideScopeTag[];
}

export interface CrisisDungeonEntry {
  id: string;
  number: number;
  name: string;
  difficulties: 'Normal / Hard / Very Hard' | 'Hard / Very Hard';
  hasAnotherDungeon: boolean;
  summonMissionLink?: string;
  initialTrance: string;
  elementAndSigilPriority: string;
  optimalVhRoute: readonly string[];
  sPlusTactics: string;
  keyBossesAndSigils: string;
  notableRewards: string;
  scopes: readonly GuideScopeTag[];
}

export interface HighwindRelicEntry {
  id: string;
  name: string;
  passiveBonus: string;
  levelSource: string;
  priorityTip: string;
  scopes: readonly GuideScopeTag[];
}

export interface ChocoboRegionEntry {
  id: string;
  name: string;
  terrain: 'Land' | 'Mountain' | 'River' | 'River / Ocean';
  subAreas: readonly string[];
  unlockRule: string;
  notes: string;
  scopes: readonly GuideScopeTag[];
}

export interface BestiaryEntry {
  id: string;
  name: string;
  spoilerSafeName?: string;
  category: 'Summon Trial' | 'Story Boss' | 'Tower Boss' | 'Crisis Dungeon';
  whereFound: string;
  weaknesses: string;
  resistances: string;
  sigils: string;
  validDebuffs: string;
  statusVulnerabilities: string;
  tactics: string;
}

export interface WeaponReferenceEntry {
  id: string;
  name: string;
  character: string;
  sourceKind:
    | 'Permanent Wishlist'
    | 'Summon Quest (Free)'
    | 'Guild Exchange (Free)'
    | 'Crisis / Mission / Rouse (Free)'
    | 'Starter Ultimate Weapon';
  elementAndType: string;
  commandAbility: string;
  rAbilities: string;
  sigilNote?: string;
  roleNotes: string;
}

export interface MateriaRecipeEntry {
  id: string;
  name: string;
  category: 'Non-Elemental' | 'Elemental Magic' | 'Elemental Blow' | 'Debuff' | 'Elemental Breach' | 'Buff' | 'Healing & Esuna';
  atb: number;
  baseTime: string;
  materials: string;
  effect: string;
}

export interface ShopExchangeEntry {
  id: string;
  name: string;
  currency: string;
  resetOrSource: string;
  keyInventory: string;
  priorityAdvice: string;
}

export interface UpgradeMaterialEntry {
  id: string;
  name: string;
  progressionTier: string;
  farmingSources: string;
  efficiencyWarning: string;
}

export interface SteamAchievementEntry {
  id: string;
  number: number;
  name: string;
  spoilerSafeName?: string;
  category: 'FFVII Story' | 'Crisis Core Story' | 'First Soldier Ep. I' | 'First Soldier Ep. II' | 'Battle Towers';
  requirement: string;
  targetView: ActiveView;
  targetAnchorId?: string;
  scopes: readonly GuideScopeTag[];
}

export interface PitfallWatchpoint {
  id: string;
  title: string;
  severity: 'Critical' | 'High' | 'Advisory';
  whenItHappens: string;
  whatToDo: string;
  targetView: ActiveView;
  targetAnchorId?: string;
}

export interface GuidePreferences {
  theme: 'dark' | 'light';
  spoilerSafe: boolean;
  platform: GuidePlatform;
  activeSaga: CampaignSagaId;
  routeBookmark: string;
  hideCompleted: boolean;
  activeScopes: GuideScopeTag[];
  reviewedWatchpoints: string[];
}

export interface GuidePersistedState {
  schemaVersion: 2;
  checked: Record<string, true>;
  notes: Record<string, string>;
  preferences: GuidePreferences;
}

export interface SyncConflictInfo {
  localState: GuidePersistedState;
  cloudState: GuidePersistedState;
  addedLocalIds: string[];
  addedCloudIds: string[];
  differingNoteKeys: string[];
  differingWatchpointIds: string[];
}

export type SyncStatus = 'local-only' | 'signed-out' | 'connecting' | 'syncing' | 'synced' | 'conflict' | 'error';
