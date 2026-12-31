import type {
  CharacterQuestEntry,
  PitfallWatchpoint,
  PlayableCharacterEntry,
  StoryChapterEntry,
} from '../types/guide';

export const PITFALL_WATCHPOINTS: readonly PitfallWatchpoint[] = [
  {
    id: 'wp-eos-archive',
    title: 'Ver. 4.0.10 End of Service & Archival Status',
    severity: 'Critical',
    whenItHappens: 'Permanent service shutdown on October 6, 2026 (23:00 PDT) / October 7, 2026 (15:00 JST)',
    whatToDo:
      'Official service ended across iOS, Android, and PC (Steam) with no official offline mode or story-viewer app, and Steam downloads were removed after Red Crystal sales halted on July 7–8, 2026. All 82 Steam Achievements are now permanently unobtainable. Unused paid Red Crystal refund claims remained open only in Japan through March 15, 2027 (23:59 JST; Taiwan closed October 6, 2026). Community preservation options: watch Faz Faz\'s 44-video full-story archive (~35 hours via NiaMeowDB covering FFVII, Crisis Core, First Soldier Ep. I & II, Dirge of Cerberus, all 5 Character Quests, and 23 events), or play single-player offline on Windows 10/11 x64 using the fan-made Ver. 4.0.10 local server NeverCrisis (https://github.com/DelistedCloud/NeverCrisis — requires your own complete ~47 GB Steam installation including the octo/ folder; solo clears count toward co-op missions by default, while live accounts, online Co-op, Guild Battles, Damage Challenge, Rankings, and Featured/Crossover draws remain permanently unavailable). Note on NeverCrisis differences: characters who join through the story arrive at the level of your weakest character (the original live-service rule is unknown), and non-guaranteed battle drop rates use estimates from recorded play since those odds were never in the client files.',
    targetView: 'achievements',
    targetAnchorId: 'ach-01',
    recoveryStatus: 'eos-archived',
    recoveryNote: 'Permanent — Official servers closed Oct 6/7, 2026; community preservation via Faz Faz 44-video archive & DelistedCloud/NeverCrisis.',
  },
  {
    id: 'wp-bridge-link',
    title: 'Square Enix Bridge Cross-Save & Steam Overlay Trap',
    severity: 'Critical',
    whenItHappens: 'Linking PC (Steam) and mobile (iOS / Android) save data',
    whatToDo:
      'Save data never synced via Steam Cloud. Cross-save required linking through a Square Enix Account (Square Enix Bridge) from the source device Menu -> Link Data, then importing on Steam from the Title Screen Menu -> Link Data with Steam Overlay enabled (without Steam Overlay, Link Data silently failed). Linking in the wrong direction risked overwriting progress, simultaneous logins were blocked, and VPN connections outside supported regions were banned.',
    targetView: 'achievements',
    targetAnchorId: 'ach-01',
    recoveryStatus: 'permanent-gone',
    recoveryNote: 'Permanent — Reverse-direction Square Enix Bridge overwrites could never be rolled back.',
  },
  {
    id: 'wp-red-crystals',
    title: 'Paid Red Crystal OS Lock & Mobile Daily Ad Gap',
    severity: 'Critical',
    whenItHappens: 'Switching storefronts between iOS App Store, Google Play, and Steam',
    whatToDo:
      'Free Blue Crystals carried across platforms, but paid Red Crystals stayed permanently locked to the storefront where they were purchased. Only iOS and Android offered daily ad rewards (100 free Blue Crystals per day plus ad-supported draws — roughly 3,000+ monthly Crystals missed by Steam-only accounts). During regional refund windows, uninstalling or reinstalling the app before verification completed invalidated in-app balance checks.',
    targetView: 'achievements',
    targetAnchorId: 'ach-01',
    recoveryStatus: 'permanent-gone',
    recoveryNote: 'Permanent — Paid Red Crystals stayed locked to their original OS storefront.',
  },
  {
    id: 'wp-dungeon-keys',
    title: 'Crisis Dungeon Keys vs. Active Summon Pact Missions',
    severity: 'High',
    whenItHappens: 'Before clearing Mako Reactor 1, La\'paina Coast, Padapili Sea Cave, or Mt. Nibel',
    whatToDo:
      'Dungeon Keys cap at 6 held with 3 replenished every Monday at 05:00 JST (Sunday 20:00 UTC) — spend down to 3 or fewer before reset so none overflow, and note failed runs still consume a key. Four Summon unlock chains require S+ clears in specific Crisis Dungeons while the Summon mission is actively challenged: Ifrit (Mako Reactor 1 Hard), Shiva (La\'paina Coast Normal & Hard), Ramuh (Padapili Sea Cave Normal & Hard), and Leviathan (Mt. Nibel Normal & Hard). Clearing them beforehand forces burning scarce keys on zero-bonus reruns.',
    targetView: 'endgame',
    targetAnchorId: 'sum-01',
    recoveryStatus: 'weekly-recoverable',
    recoveryNote: 'Weekly Key Delay (Not Irreversible) — Keys replenished +3 every Monday 05:00 JST (Sunday 20:00 UTC), so early un-tracked runs cost extra weekly keys rather than locking out Summon Pacts forever.',
  },
  {
    id: 'wp-lb-tracking',
    title: 'Single Limit Break Mission Tracking & Roster Restrictions',
    severity: 'High',
    whenItHappens: 'Unlocking LB2 / LB3 nodes and building endgame characters',
    whatToDo:
      'Only one Limit Break unlock mission set per character tracked progress at a time; inactive LB missions ignored battle progress. Character Roles (Attacker, Tank, Healer, Supporter, Unknown) were permanently fixed — never invest healing builds on an Attacker. Sephiroth (Original) cannot share exclusive weapons or gear with Young Sephiroth, cannot join the same Solo party formation (Co-op removes the formation lock), and requires Unknown Memories instead of standard Role Memories.',
    targetView: 'expeditions',
    targetAnchorId: 'char-01',
    recoveryStatus: 'permanent-gone',
    recoveryNote: 'Permanent — Character Roles were fixed and inactive Limit Break missions never tracked retroactively.',
  },
  {
    id: 'wp-weapon-parts',
    title: 'Character Weapon Parts, OB1/OB6/OB10 Stops & Mythril Caps',
    severity: 'High',
    whenItHappens: 'Overboosting weapons and uncapping Lv. 90–140 Mythril tiers',
    whatToDo:
      'Enable Auto-Convert in Weapons -> Armory (3-star = 1 part, 4-star = 10, 5-star = 200; 200 parts per Overboost). Hoard character-specific Weapon Parts strictly for non-wishlistable Limit Break and Crossover weapons. Command Abilities only upgrade at OB1, OB6, and OB10; past OB10 (OB+1 to OB+20), convert surplus gacha parts 1:1 into Rare Weapon Medals. Spend scarce Mythril Ore, Alloy, Refined, and High-Purity Mythril only on core main and sub weapons.',
    targetView: 'armory',
    targetAnchorId: 'wpn-wl-01',
    recoveryStatus: 'permanent-gone',
    recoveryNote: 'Permanent Material Spend — Spent Character Weapon Parts and Mythril uncaps could not be refunded.',
  },
  {
    id: 'wp-stamp-budget',
    title: '10-Pull Stamp Budgeting, Wishlist Traps & Stamina Caps',
    severity: 'High',
    whenItHappens: 'Pulling on Featured, Limit Break, or Crossover banners and farming stamina stages',
    whatToDo:
      'Never spend 300 Crystals on single pulls — only 3,000-Crystal 10-pulls award Stamps and Mako Gems. Budget 18,000 Crystals worst-case for a 6-stamp guaranteed weapon and 36,000 worst-case (avg ~27,000) for a 12-stamp Gear costume, as unfinished Stamps expire with the banner. Ultimate Weapon pity costs 300 Mako Gems (~90,000 Crystals) at a 0.31% draw rate. Always customize the 5-slot Wishlist (never wishlist the featured weapon), never spend Crystals on Stamina refills, and watch the 99 Stamina Tonic inventory cap so Gift Box overflow never expires.',
    targetView: 'armory',
    targetAnchorId: 'shop-11',
    recoveryStatus: 'permanent-gone',
    recoveryNote: 'Permanent Banner Cutoff — Unfinished Stamp cards and expired Gift Box Stamina Tonics vanished permanently.',
  },
  {
    id: 'wp-chocobo-75',
    title: 'Chocobo 75% Zone Progression & Expedition Slot Priority',
    severity: 'Advisory',
    whenItHappens: 'Early Chocobo Expedition expansion (unlocked at Player Lv. 5)',
    whatToDo:
      'Unlock Expedition Slot 2 (500 Crystals) and Slot 3 (1,500 Crystals) early for nonstop character EXP, large synthesis catalysts, and medals (assigned characters stay usable in battle). Advance each region to 75% exploration to unlock the next zone instead of stalling at 100%, and save Chocobo Medals for Mountain (Wutai / Corel / Gold Saucer) and River (Rhadore / Junon) Chocobos with high Intellect.',
    targetView: 'expeditions',
    targetAnchorId: 'cho-01',
    recoveryStatus: 'story-replay',
    recoveryNote: 'Recoverable Anytime — Regions stayed permanently open for 75% rush -> 100% completion clean-up.',
  },
];

export const STORY_CHAPTERS: readonly StoryChapterEntry[] = [
  // =========================================================================
  // FINAL FANTASY VII (13 Chapters — Complete)
  // =========================================================================
  {
    id: 'story-ff7-01',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 1,
    title: 'Flower Blooming in the Slums',
    releaseDate: 'Sep 7, 2023',
    summary:
      'Avalanche infiltrates Mako Reactors 1 and 5 in Midgar. After falling from the reactor catwalk into the Sector 5 Slums church, Cloud meets Aerith and fends off Reno and the Turks.',
    objectives: [
      'Clear the Mako Reactor 1 bombing run and defeat Scorpion Sentinel using Lightning or Ice attacks.',
      'Advance through Main Section 3 EP. 4 to unlock Character Statstreams for the entire roster.',
      'Battle Airbuster on the Sector 5 Reactor bridge and fend off Reno at the Sector 5 church.',
    ],
    sigilPriority: 'Scorpion: ✕ Cross / △ Triangle · Airbuster: ✕ Cross / ◇ Diamond · Reno: △ Triangle / ✕ Cross',
    tacticalChecklist: [
      'New System — ATB Command Stances (Attack / Defense): Tap the stance button in battle to switch your whole party between Attack Stance (boosts damage and lets every ability chip boss Sigils) and Defense Stance (cuts incoming damage and boosts healing right before a big boss attack).',
      'New System — Sigil Breaks: When a boss enters a Stream Phase, hit it in Attack Stance with abilities matching the shape above its bar (◯, △, ✕, or ◇) to stun it and cancel its big attack.',
      'Scorpion Sentinel & Airbuster: weak Lightning (+100%) & Ice (+100% on Scorpion); resist Fire (80%) — Airbuster also negates Earth (100%). Shift to Defense Stance before Tail Laser.',
      'Reno: weak Ice (+100%), resists Lightning (80%) — save Blizzard Materia for Sector 5 church and shatter Pyramid immediately.',
    ],
    storyPartyTip:
      'Story Quests cost 0 Stamina. Cloud and Barret handle Mako Reactor 1 cleanly; slot Thunder or Blizzard Materia on Cloud for 2x weakness damage against Scorpion Sentinel and Airbuster.',
    warningBanner:
      'Ver. 4.0.10 End of Service Archive: Official servers closed permanently on October 6, 2026 (23:00 PDT) / October 7, 2026 (15:00 JST) with no official offline mode. This guide works as a full archival reference; to watch the story, see Faz Faz\'s 44-video archive (~35 hours via NiaMeowDB), or to play single-player offline on Windows PC using your own existing ~47 GB Steam files (including octo/), see NeverCrisis (https://github.com/DelistedCloud/NeverCrisis). Clearing chapters with the Story Party awarded bonus First Clear Blue Crystals, while Free Party let players bypass character-level walls.',
    unlocks: 'Character Streams (Statstreams), Crisis Core Story & Another Dungeons (Main 3-4); Solo Content & Core Exchanges (Sub 1-3); Chocobo Expeditions at Player Lv. 5',
    scopes: ['story-campaign', 'steam-achievement', 'archival-note'],
    linkedBossIds: ['boss-scorpion-sentinel', 'boss-airbuster', 'boss-reno'],
    linkedAchievementIds: ['ach-01'],
    linkedShopIds: ['shop-03', 'shop-07', 'shop-08', 'shop-09', 'shop-10', 'shop-11', 'shop-12', 'shop-13'],
    levelMilestoneCallout:
      'New Systems — Character Streams, R. Abilities & Player Lv. 5 Chocobo Expeditions: Main 3-4 opens Character Streams (each hero\'s upgrade board where Memories and Pieces raise HP, attack, defense, and Limit Breaks). As you level weapons, R. Abilities (Reinforcement Abilities) grant passive stat boosts — Main Weapon, Ultimate Weapon, and Main Gear give 100% of their points, while offhand, sub-weapons, and sub-gear give half (rounded down per slot). Reaching Player Lv. 5 unlocks Chocobo Expeditions & the Chocobo Exchange — open Slots 2 (500 Crystals) and 3 (1,500 Crystals) early and push each region to 75% to unlock the next zone. All 5 Character Quests cost 0 Stamina and feed the Swordsman\'s Shield Highwind Collection Relic milestone.',
    inlineShopUnlocks: [
      {
        shopId: 'shop-03',
        milestoneGate: 'Player Lv. 5 Unlock — Chocobo Expeditions',
        recommendedBuys: [
          'Unlock Expedition Slot 2 (500 Blue Crystals) and Slot 3 (1,500 Blue Crystals) immediately for 3x passive EXP, Large Catalysts, and Medals.',
          'Buy 3 starter Rank H Chocobos (5 Medals each) to fill all slots, then bank Medals for high-Intellect Mountain & River Chocobos (Rank C+ 10,000 to B+ 20,000 Medals).',
          'Advance each region at 75% exploration instead of stalling at 100%.',
        ],
      },
      {
        shopId: 'shop-07',
        milestoneGate: 'Main 3-4 / Sub 1-3 — Core Exchange (Daily Gil Stock)',
        recommendedBuys: [
          'Check daily rotating stock for 5-star Materia Synthesis Catalysts and Microcube I / Genome Megapod X without starving weapon uncap Gil.',
        ],
      },
      {
        shopId: 'shop-12',
        milestoneGate: 'Main 3-4 / Sub 1-3 — Core Exchange (Vouchers & Rouse Medals)',
        recommendedBuys: [
          'Redeem Rouse Medals for Rousing Wizer Staff (Aerith — premier free Healer weapon) first, then Rousing Arc Sword (Zack).',
          'Save 5-Star Weapon Exchange Vouchers to hit exact OB1 or OB6 Command Ability upgrades.',
        ],
      },
      {
        shopId: 'shop-10',
        milestoneGate: 'Main 3-4 / Sub 1-3 — Core Exchange (Starter Ultimate Weapons)',
        recommendedBuys: [
          'Claim Starter Ultimate Weapons (100 Ultimate Medals each) for your core Attacker and primary Healer first to gain 100% un-halved R. Abilities in the UW slot.',
        ],
      },
      {
        shopId: 'shop-11',
        milestoneGate: 'Main 3-4 / Sub 1-3 — Core Exchange (Mako Gems & LB Tickets)',
        recommendedBuys: [
          'Only pull via 3,000-Crystal 10-pulls (never 300-Crystal singles) to accrue Stamps, 10 Mako Gems (300 pity = ~90,000 Crystals), and Reawakened: LB Draw Ticket Fragments.',
        ],
      },
      {
        shopId: 'shop-08',
        milestoneGate: 'Main 3-4 / Sub 1-3 — Core Exchange (Surplus Part Conversion)',
        recommendedBuys: [
          'Convert only excess free summon or event weapon parts into Grindstone Chunks — never spend gacha parts here.',
        ],
      },
      {
        shopId: 'shop-09',
        milestoneGate: 'Main 3-4 / Sub 1-3 — Core Exchange (OB10+ Gacha Conversion)',
        recommendedBuys: [
          'Convert surplus gacha parts past OB10 (OB+1..+20) 1:1 into Rare Weapon Medals for scarce character-specific Weapon Parts.',
        ],
      },
      {
        shopId: 'shop-13',
        milestoneGate: 'Main 3-4 / Sub 1-3 — Core Exchange (Mythril Tier Conversion)',
        recommendedBuys: [
          'Converts 4x Mythril Alloy -> 1x Refined Mythril (Lv. 130) and 4x Refined -> 1x High-Purity Mythril (Lv. 140 = 16 Alloys); spend past Lv. 120 only on core universal weapons.',
        ],
      },
    ],
    bossQuickCards: [
      {
        bossId: 'boss-scorpion-sentinel',
        bossName: 'Scorpion Sentinel',
        weakness: 'Lightning (+100%), Ice (+100%)',
        immuneOrResist: 'Fire (80% Resist)',
        mustBreakSigil: '✕ Cross / △ Triangle',
        staggerOrDebuffTrigger: 'Standard PATK/MATK/PDEF/MDEF Down · Break Target Search',
        killMoveWarning: 'Tail Laser — shift manually to Defense Stance before impact!',
      },
      {
        bossId: 'boss-airbuster',
        bossName: 'Airbuster',
        weakness: 'Lightning (+100%)',
        immuneOrResist: 'Earth (100% Immune), Fire (80% Resist)',
        mustBreakSigil: '✕ Cross / ◇ Diamond',
        staggerOrDebuffTrigger: 'All 4 ATK/DEF debuffs valid · Lightning DPS',
        killMoveWarning: 'Tankbuster beam — top up AoE HP and hold Defense Stance!',
      },
    ],
    preCutoffGate: {
      gateId: 'gate-ff7-01-foundations',
      title: 'Archival Pre-Cutoff Gate — FFVII Ch. 1 Core Exchanges, Banner Budget & Lv. 5 Chocobo Rules',
      cutoffSummary:
        'Historical Ver. 4.0.10 pre-cutoff checklist (live servers closed Oct 6, 2026) — verify Ch. 1 unlock milestones and irreversible banner/Crystal rules vs. permanent Chocobo zone progression:',
      safeSummary:
        'Safe to Advance (Archive Checklist Clear) — FFVII Ch. 1 milestone and historical banner/Chocobo rules reviewed.',
      recoveryStatus: 'eos-archived',
      requiredItems: [
        {
          id: 'story-ff7-01',
          kind: 'trackable',
          label: 'FFVII Ch. 1 Cleared (Main 3-4 Statstreams & Sub 1-3 Core Exchanges)',
          detail: 'Historical gate unlocking Character Statstreams, Crisis Core Ch. 1, Another Dungeons, and Core Exchanges.',
        },
        {
          id: 'wp-stamp-budget',
          kind: 'watchpoint',
          label: 'Review 3,000-Crystal 10-Pull Stamp & Wishlist Rule (Irreversible Banner Cutoff)',
          detail: 'Unfinished banner Stamp cards and expired Gift Box Stamina Tonics were permanently lost during live service.',
        },
        {
          id: 'wp-chocobo-75',
          kind: 'watchpoint',
          label: 'Review Player Lv. 5 Chocobo Slots 2 & 3 + 75% Zone Rule (Recoverable Anytime)',
          detail: 'Expedition Slots 2 (500) & 3 (1,500 Crystals) and 75% zone unlocks remained permanently available.',
        },
      ],
    },
    recoveryStatus: 'eos-archived',
    recoveryNote:
      'Service Ended Oct 6, 2026 (live exchanges & Steam Achievements retired); during live service, Story Party First-Clear Crystals remained replayable at 0 Stamina.',
  },
  {
    id: 'story-ff7-02',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 2,
    title: 'Under the Rotting Pizza',
    releaseDate: 'Sep 7, 2023',
    summary:
      'Cloud, Tifa, and Aerith infiltrate Don Corneo\'s mansion in Wall Market, fight through the Midgar Sewers and Train Graveyard, and race to the Sector 7 Pillar before the Sector 7 Plate collapse.',
    objectives: [
      'Complete Wall Market and defeat Abzu (Weak: Fire +100%; Resists Ice 100%) in the Midgar Sewers.',
      'Clear the Train Graveyard encounter against Eligor (Weak: Ice +100%; Resists Lightning 100%).',
      'Clear Main Section 4-2 at the Sector 7 Pillar against Reno and Rude to unlock Materia Synthesis, then clear the Chapter 2 Extra Section.',
    ],
    sigilPriority: 'Reno: △ Triangle / ✕ Cross · Rude: ◯ Circle (dungeon scaling) · Pack ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'Swap elemental Materia between zones: Fire (+100%, Ice 100% resist) for Abzu -> Ice (+100%, Lightning 100% resist) for Eligor and Reno -> Wind (+150%, Fire 80% resist) for Rude.',
      'Anchor Aerith on AoE Cure / Healing Wind across the consecutive Sewer -> Train Graveyard -> Sector 7 Pillar boss stretch.',
      'Apply PDEF/MDEF Down on Abzu and PATK Down + PDEF Up against Reno & Rude\'s physical pressure.',
    ],
    storyPartyTip:
      'Keep Aerith equipped with AoE Cure / Healing Wind for the multi-boss stretch from Abzu through the Sector 7 Pillar; bring Fire for Abzu, Ice for Eligor and Reno, and Wind for Rude.',
    warningBanner:
      'Story Party Bonus Gate: First-clearing both Main and Extra stages with the locked Story Party awards extra Blue Crystals. If a canon trio stalls, clear in Free Party first to unlock Materia Synthesis, then return once leveled.',
    unlocks: 'Materia Synthesis + ◯/△/✕ Ruin, Barrier, Manaward & Cure recipes (Main 4-2); Highwind Airship unlocks at Player Lv. 20',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-abzu', 'boss-eligor', 'boss-reno', 'boss-rude'],
    linkedAchievementIds: ['ach-02', 'ach-03'],
    linkedShopIds: ['shop-06', 'shop-07'],
    levelMilestoneCallout:
      'New System — Materia Synthesis (Main 4-2) & Player Lv. 20 Highwind Airship: Materia Synthesis lets you craft spells and ◯/△/✕ Ruin sigil-breaking materia over time, adding Catalysts to raise star rarity and bonus stats — expand to 5 slots early (100 / 300 / 500 Crystals). Upon hitting Player Lv. 20 right after FFVII Ch. 2 / First Soldier Ch. 1, upgrade Highwind Hull Lv. 6 -> Engine Lv. 6 on Day 1 to secure an 8-hour overnight idle cap!',
    inlineShopUnlocks: [
      {
        shopId: 'shop-06',
        milestoneGate: 'Player Lv. 20 Unlock — Highwind Airship (30-Min Idle Ticks)',
        recommendedBuys: [
          'Day-1 priority: Highwind Hull Lv. 6 -> Engine Lv. 6 (8-hour overnight storage cap vs. 5h base) -> Stabilizer (Paint Cans) -> Propeller (Rare discovery).',
          'Always carry ◯ / △ / ✕ / ◇ Sigils into Highwind Rare Enemy fights (1-hour expiry!) because enemy identity stays hidden until a Golden Bomb appears.',
          'Feed Astrowind into the 14 Highwind Collection Relics for permanent roster-wide stats and potency passives.',
        ],
      },
      {
        shopId: 'shop-07',
        milestoneGate: 'Main Section 4-2 — Daily Synthesis Catalyst Top-Ups',
        recommendedBuys: [
          'Buy daily 5-star Synthesis Catalysts in the Gil Exchange once Materia Synthesis opens to hit Synth Lv. 4–5 sub-stat guarantees.',
        ],
      },
    ],
    bossQuickCards: [
      {
        bossId: 'boss-abzu',
        bossName: 'Abzu',
        weakness: 'Fire (+100%)',
        immuneOrResist: 'Ice (100% Immune)',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'PDEF/MDEF Down + Fire DPS',
        killMoveWarning: 'Consecutive 3-boss stretch (Abzu -> Eligor -> Sector 7) — slot AoE Cure on Aerith!',
      },
      {
        bossId: 'boss-eligor',
        bossName: 'Eligor',
        weakness: 'Ice (+100%)',
        immuneOrResist: 'Lightning (100% Immune)',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Swap Thunder off Cloud -> Blizzard + PDEF/MDEF Down',
        killMoveWarning: 'Heavy lance hits — heal before transitioning to Reno & Rude!',
      },
      {
        bossId: 'boss-reno',
        bossName: 'Reno & Rude (Sector 7 Pillar)',
        weakness: 'Reno: Ice (+100%) · Rude: Wind (+150%)',
        immuneOrResist: 'Reno: Lightning (80% Resist) · Rude: Fire (80% Resist)',
        mustBreakSigil: '△ Triangle / ✕ Cross (Reno) · ◯ Circle (Rude)',
        keyReward: 'Main 4-2 unlocks Materia Synthesis permanently',
        staggerOrDebuffTrigger: 'PATK Down + Party PDEF Up; shatter Reno\'s Pyramid immediately',
        killMoveWarning: 'Back-to-back physical duo — hold AoE Cure on Aerith!',
      },
    ],
    preCutoffGate: {
      gateId: 'gate-ff7-02-synth',
      title: 'Archival Pre-Cutoff Gate — Main 4-2 Materia Synthesis & Irreversible Weapon Part Rules',
      cutoffSummary:
        'Historical Ver. 4.0.10 pre-cutoff checklist (live servers closed Oct 6, 2026) — verify the Main 4-2 synthesis unlock and irreversible Character Weapon Part / Mythril rules:',
      safeSummary:
        'Safe to Advance (Archive Checklist Clear) — Main 4-2 synthesis milestone and irreversible Weapon Part safeguards reviewed.',
      recoveryStatus: 'permanent-gone',
      requiredItems: [
        {
          id: 'story-ff7-02',
          kind: 'trackable',
          label: 'FFVII Ch. 2 Cleared (Main 4-2 Materia Synthesis Unlock)',
          detail: 'Unlocked ◯/△/✕ Ruin, Cure, Barrier, and Manaward synthesis recipes permanently.',
        },
        {
          id: 'wp-weapon-parts',
          kind: 'watchpoint',
          label: 'Review Character Weapon Part & Mythril Cap Safeguards (Irreversible Spend)',
          detail: 'Spent Character Weapon Parts and Lv. 90–140 Mythril uncaps could never be refunded.',
        },
      ],
    },
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-03',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 3,
    title: 'Goodbye, Midgar',
    releaseDate: 'Sep 7, 2023',
    summary:
      'The party storms Shinra Headquarters to rescue Aerith, recruits Red XIII in Hojo\'s lab, witnesses President Shinra\'s murder on the top floor, duels Rufus Shinra, and escapes down the Midgar Highway.',
    objectives: [
      'Rescue Aerith and Red XIII from Hojo\'s lab by defeating Sample: H0512 and its OPT adds.',
      'Face Rufus Shinra and Dark Nation on the Shinra Building rooftop after the top-floor crisis.',
      'Defeat Motor Ball on the Midgar Highway and clear the Chapter 3 Extra Section.',
    ],
    sigilPriority: 'Specimen H0512: △ Triangle / ◯ Circle · Rufus: △ Triangle · Motor Ball: △ Triangle / ✕ Cross / ◇ Diamond',
    tacticalChecklist: [
      'Specimen H0512 resists Lightning (80%) — pack AoE Physical sweeps for H0512-OPT adds plus Healing Esuna (Poison) for Mako Expulsion.',
      'Against Rufus & Darkstar, burn Darkstar first with Ice (+100%) to shut down Curaga, then focus Physical DPS + PATK Down on Rufus.',
      'Motor Ball is weak Lightning (+100%, resists Fire 80%) and completely immune to all 4 ATK/DEF debuffs — stack party DEF buffs and Lightning carries.',
    ],
    storyPartyTip:
      'Motor Ball resists Fire and is completely immune to all four ATK and DEF debuffs — stack Lightning damage and party defensive buffs instead of wasting ATB on Breach or Debrave.',
    unlocks: 'Midgar Escape & Early Enhancement Progression (Materia Synthesis already unlocked at Ch. 2 Main 4-2)',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-sample-h0512', 'boss-rufus', 'boss-motor-ball'],
    linkedAchievementIds: ['ach-04', 'ach-05'],
    bossQuickCards: [
      {
        bossId: 'boss-motor-ball',
        bossName: 'Motor Ball',
        weakness: 'Lightning (+100% — Physical favored: 200 PDEF vs. 600 MDEF)',
        immuneOrResist: 'Fire (80% Resist) · Immune to ALL 4 ATK/DEF debuffs!',
        mustBreakSigil: '△ Triangle / ✕ Cross / ◇ Diamond',
        staggerOrDebuffTrigger: 'Skip debuffs — stack Party MDEF Up, Fire Resist & rapid Sigil breaks',
        killMoveWarning: 'Rolling Fire — escalates rapidly if Stream Phase stalls!',
      },
      {
        bossId: 'boss-rufus',
        bossName: 'Rufus & Darkstar',
        weakness: 'Darkstar: Ice (+100%) · Rufus: Neutral',
        immuneOrResist: 'Darkstar: Lightning (80% Resist)',
        mustBreakSigil: '△ Triangle',
        staggerOrDebuffTrigger: 'Burn Darkstar first with Ice to stop Curaga · PATK/PDEF Down',
        killMoveWarning: 'Tread Softly (DEF Down) + Up in Smoke (Fatigue) physical burst!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-04',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 4,
    title: 'Cloud\'s Memories',
    releaseDate: 'Nov 19, 2023',
    summary:
      'At the Kalm inn, Cloud recounts his version of the Nibelheim mission alongside Sephiroth, scaling Mt. Nibel and confronting the beasts guarding the Nibel Reactor.',
    objectives: [
      'Follow the Kalm flashback sequence through Nibelheim and Mt. Nibel.',
      'Defeat the Mt. Nibel Dragon and Materia Keeper using Fire-focused builds.',
      'Complete the Chapter 4 Extra Section for the paired Steam Achievement.',
    ],
    sigilPriority: 'Dragon: △ Triangle / ◯ Circle (dungeon & tower scaling) · Materia Guardian: pack ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'Mt. Nibel Dragon is neutral with 500 PDEF / 500 MDEF and inflicts Poison + PDEF Down — pack Healing Esuna (Poison), PDEF/MDEF Down, and party PDEF Up.',
      'Materia Guardian (Materia Keeper) is weak Fire (+100%) and resists Lightning (80%) with heavy PATK — bring Fire Blow / Fire Magic and PATK Down.',
    ],
    storyPartyTip:
      'Materia Keeper is weak to Fire (+100%) and resists Lightning (80%). Pack Fire Blow or Fire Magic and bring Poison Esuna or party PDEF Up for the Mt. Nibel Dragon.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-dragon-nibel', 'boss-materia-keeper'],
    linkedAchievementIds: ['ach-06', 'ach-07'],
    bossQuickCards: [
      {
        bossId: 'boss-materia-keeper',
        bossName: 'Materia Guardian',
        weakness: 'Fire (+100%)',
        immuneOrResist: 'Lightning (80% Resist)',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Fire Blow / Fire Magic + PATK Down',
        killMoveWarning: 'Heavy physical cleaves & Poison from Mt. Nibel Dragon — carry Poison Esuna!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-05',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 5,
    title: 'The Wide, Wide World',
    releaseDate: 'Jan 11, 2024',
    summary:
      'Leaving Kalm behind, the party crosses the Mythril Mine, clashes with Rude and Elena, encounters the Mystery Ninja Yuffie, and moves from Under Junon straight into the Upper Junon Parade (Bottomswell has no playable boss battle in this story chapter).',
    objectives: [
      'Defeat the Mysterious Ninja (Yuffie — Weak: Fire +200%) in the wilds to unlock Yuffie as a permanent playable character.',
      'Clear the Mythril Mine clash against Rude (Weak: Wind +150%) and Elena (Weak: Fire +100%), then complete the Junon sequence.',
      'Complete the Under Junon to Upper Junon story sequence (Bottomswell is skipped in Story Mode Chapter 5) and finish the Chapter 5 Extra Section (Yuffie and Rude & Elena).',
    ],
    sigilPriority: 'Rude: ◯ Circle / ◇ Diamond (dungeon variant) · Mysterious Ninja & Elena: pack ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'Mysterious Ninja takes 3x Fire (+200%) with lower PDEF (100 vs. 200 MDEF) — physical Fire closes the recruitment duel rapidly.',
      'Mythril Mine duo: target Elena with Fire (+100%, resists Ice 80%) and Rude with Wind (+150%, resists Fire 80%) while maintaining PATK Down + PDEF Up.',
      'Bottomswell has no playable boss battle in Ever Crisis Story Mode Chapter 5 (Under Junon transitions straight to the Upper Junon Parade), so build exclusively for Yuffie and Rude & Elena.',
    ],
    storyPartyTip:
      'Pair Wind damage for Rude (+150% weak, Fire 80% resist) with Fire damage for Elena (+100% weak, Ice 80% resist) and Mysterious Ninja (+200% weak). Because Bottomswell is omitted from the Story Mode Chapter 5 route, dedicate your sub-weapons to Fire/Wind damage and PATK Down / PDEF Up.',
    unlocks: 'Yuffie Playable Debut',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-mysterious-ninja', 'boss-rude', 'boss-elena'],
    linkedAchievementIds: ['ach-08', 'ach-09'],
    bossQuickCards: [
      {
        bossId: 'boss-mysterious-ninja',
        bossName: 'Mysterious Ninja (Yuffie)',
        weakness: 'Fire (+200% / 3x — Physical favored)',
        immuneOrResist: '100 PDEF vs. 200 MDEF',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        keyReward: 'Unlocks Yuffie as a permanent playable character',
        staggerOrDebuffTrigger: 'Physical Fire (Fire Blow / Skysplitter) + PDEF Down',
        killMoveWarning: 'Fast physical combos — burst her down quickly with 3x Fire!',
      },
      {
        bossId: 'boss-rude',
        bossName: 'Rude & Elena (Mythril Mine)',
        weakness: 'Rude: Wind (+150%) · Elena: Fire (+100%)',
        immuneOrResist: 'Rude: Fire (80% Resist) · Elena: Ice (80% Resist)',
        mustBreakSigil: '◯ Circle / ◇ Diamond (Rude) · ◯ / △ / ✕ coverage',
        staggerOrDebuffTrigger: 'PATK Down + Party PDEF Up; pair Wind & Fire carriers',
        killMoveWarning: 'Avoid AoE Fire on Rude — focus Elena with Fire, then Rude with Wind!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-06',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 6,
    title: 'On the Road',
    releaseDate: 'Apr 3, 2024',
    summary:
      'Crossing the ocean on the Shinra Cargo Ship triggers a battle against Jenova-BIRTH. After passing Costa del Sol and Corel, Cait Sith joins at the Gold Saucer before Barret confronts Dyne in Corel Prison.',
    objectives: [
      'Defeat Jenova-BIRTH aboard the Cargo Ship using sustained neutral DPS and strong magic defense.',
      'Reach Costa del Sol, Mt. Corel, and the Gold Saucer to recruit Cait Sith.',
      'Resolve Barret\'s duel against Dyne in Corel Prison and clear the Chapter 6 Extra Section.',
    ],
    sigilPriority: 'Jenova-BIRTH: ◯ Circle (pack both Ruin & Ruin Blow for Fog/Fatigue) · Dyne: △ Triangle (dungeon variant)',
    tacticalChecklist: [
      'Both bosses are elementally Neutral: Jenova-BIRTH hits 4x harder with Magic (stack MATK Down + AoE MDEF Up), while Dyne hits 4x harder with Physical (PATK Down + PDEF Up).',
      'Build Barret\'s defensive sub-weapons and self-healing before locking the Corel Prison Story Party duel.',
      'In dungeon scaling, Dyne triggers Molotov Cocktail as a Final Attack at 0 HP — finish him with a Summon or Limit Break to bypass it.',
    ],
    storyPartyTip:
      'Both Jenova-BIRTH and Dyne have neutral elemental profiles. Build Barret\'s defensive weapons before entering the Corel Prison Story Party duel so he can self-sustain.',
    unlocks: 'Cait Sith Playable Debut',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-jenova-birth', 'boss-dyne'],
    linkedAchievementIds: ['ach-10', 'ach-11'],
    bossQuickCards: [
      {
        bossId: 'boss-jenova-birth',
        bossName: 'Jenova-BIRTH',
        weakness: 'Neutral (Non-Elemental)',
        immuneOrResist: 'Balanced 100 PDEF / 100 MDEF',
        mustBreakSigil: '◯ Circle (pack both ◯ Ruin & ◯ Ruin Blow)',
        staggerOrDebuffTrigger: 'MATK Down + AoE MDEF Up (4x higher MATK)',
        killMoveWarning: 'Sustained magic lasers — keep AoE MDEF Up active!',
      },
      {
        bossId: 'boss-dyne',
        bossName: 'Dyne',
        weakness: 'Neutral (Non-Elemental)',
        immuneOrResist: 'Balanced 100 PDEF / 100 MDEF',
        mustBreakSigil: '△ Triangle',
        staggerOrDebuffTrigger: 'PATK Down + Party PDEF Up (4x higher PATK)',
        killMoveWarning: 'Molotov Cocktail 0-HP Final Attack in VH — finish with LB/Summon!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-07',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 7,
    title: 'Our Hometowns',
    releaseDate: 'Jul 18, 2024',
    summary:
      'Red XIII learns the truth about his father Seto inside Cosmo Canyon\'s Cave of the Gi, and the party explores Nibelheim\'s Shinra Mansion where Vincent awakens.',
    objectives: [
      'Navigate the Cave of the Gi and defeat Gi Nattak to uncover Seto\'s sacrifice.',
      'Investigate the Shinra Mansion basement in Nibelheim, defeat Lost Number, and recruit Vincent.',
      'Clear the Chapter 7 Extra Section.',
    ],
    sigilPriority: 'Gi Nattak: ◯ Circle (dungeon scaling) · Lost Number: no fixed story sigil (pack ◯ / △ / ✕ Ruin coverage)',
    tacticalChecklist: [
      'Gi Nattak is weak Wind (+100%) and resists Earth (100%), Fire (80%), and Water (80%) — pack Wind DPS plus Fire/status cleanses for Cave of the Gi adds.',
      'Lost Number is weak Water (+100%) and immune to Lightning (100%) with balanced 100 PDEF / 100 MDEF — either Water Physical or Water Magic shreds it.',
    ],
    storyPartyTip:
      'Lost Number is weak to Water (+100%) and immune to Lightning (100% resist) with balanced 100 PDEF / 100 MDEF, letting either Water physical or Water magic carries shine.',
    unlocks: 'Vincent Playable Debut',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-gi-nattak', 'boss-lost-number'],
    linkedAchievementIds: ['ach-12', 'ach-13'],
    bossQuickCards: [
      {
        bossId: 'boss-gi-nattak',
        bossName: 'Gi Nattak',
        weakness: 'Wind (+100%)',
        immuneOrResist: 'Earth (100% Immune), Fire & Water (80% Resist)',
        mustBreakSigil: '◯ Circle (dungeon scaling)',
        staggerOrDebuffTrigger: 'Wind DPS + AoE MDEF Up vs. Fire casts',
        killMoveWarning: 'Cave of the Gi adds + Fire magic bursts — pack AoE healing!',
      },
      {
        bossId: 'boss-lost-number',
        bossName: 'Lost Number',
        weakness: 'Water (+100%)',
        immuneOrResist: 'Lightning (100% Immune) · 100 PDEF / 100 MDEF',
        mustBreakSigil: 'None (Elemental DPS check)',
        keyReward: 'Recruits Vincent as a permanent playable character',
        staggerOrDebuffTrigger: 'Water Physical or Magic + DEF Down + Leviathan',
        killMoveWarning: 'Watch Blind/Silence pressure in tower variants — pack Esuna!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-08',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 8,
    title: 'An Encounter with the Past',
    releaseDate: 'Jan 16, 2025',
    summary:
      'The party reaches Rocket Town and recruits Cid (the Tiny Bronco escape past Palmer is covered by a narration summary card rather than a playable boss battle), detours through Wutai against Rapps, and returns to the Gold Saucer where Cait Sith\'s betrayal comes to light.',
    objectives: [
      'Complete the Rocket Town story scenes to recruit Cid as a Supporter with Cross Sigil Overspeed (Palmer has no playable boss battle in Story Mode Chapter 8).',
      'Clear the Wutai arc against Rapps and survive the Gold Saucer Battle Square gauntlet.',
      'Complete the Keystone climax and the Chapter 8 Extra Section.',
    ],
    sigilPriority: 'Rapps: ◯ Circle (dungeon scaling)',
    tacticalChecklist: [
      'Palmer’s Rocket Town Tiny Bronco scene is skipped via a narration summary card with no playable boss battle in Story Mode Chapter 8, so focus your prep on Rapps and the Battle Square.',
      'Rapps is weak Wind (+100%) and resists Water (80%) with 100 PDEF / 100 MDEF — slot Aero / Aero Blow on Yuffie and Cloud (watch for Cloak of Wind physical counters in dungeon scaling).',
      'Multiple Story Party lineups rotate through this chapter; equip universal Boost HP and Boost PATK/MATK sub-weapons.',
    ],
    storyPartyTip:
      'Rapps is weak to Wind (+100%) and resists Water (80%). Because Palmer has no playable fight in Story Mode Chapter 8, pack Wind DPS for Rapps and universal Boost HP and Boost PATK/MATK sub-weapons across the rotating Story Party lineups.',
    unlocks: 'Cid Playable Debut',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-rapps'],
    linkedAchievementIds: ['ach-14', 'ach-15'],
    bossQuickCards: [
      {
        bossId: 'boss-rapps',
        bossName: 'Rapps',
        weakness: 'Wind (+100%)',
        immuneOrResist: 'Water (80% Resist) · 100 PDEF / 100 MDEF',
        mustBreakSigil: '◯ Circle (dungeon scaling)',
        staggerOrDebuffTrigger: 'Aero / Aero Blow on Yuffie & Cloud + PDEF/MDEF Down',
        killMoveWarning: 'Pause physical hits during Cloak of Wind counter in dungeon scaling!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-09',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 9,
    title: 'The Truth Revealed',
    spoilerSafeTitle: 'FFVII Chapter 9 — Ancient Ruins & Capital',
    releaseDate: 'Jul 16, 2025',
    summary:
      'Exploring the Temple of the Ancients pits the party against Red Dragon and Demon\'s Gate before the journey culminates in Aerith\'s death and the clash against Jenova-LIFE.',
    objectives: [
      'Overcome Red Dragon (Ice +200% weak, Fog Breath) inside the Temple of the Ancients.',
      'Bring non-elemental DPS against Demon\'s Gate, which resists all six elements by 80%.',
      'Defeat Jenova-LIFE at the Forgotten Capital and clear the Chapter 9 Extra Section.',
    ],
    sigilPriority: 'Red Dragon: △ Triangle · Demon Gate & Jenova-LIFE: non-elemental burst + ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'Red Dragon takes 3x Ice (+200%, resists Fire 80%) and casts Fog Breath — carry Healing Esuna (Fog) and MATK Down + MDEF Up.',
      'Demon Gate resists all 6 elements by 80% with 4x higher PATK than MATK — switch to Non-Elemental Physical DPS + PATK Down + PDEF Up.',
      'Jenova-LIFE is Neutral with 75 PDEF vs. 200 MDEF and 4x higher MATK — keep Physical Non-Elemental attackers paired with MATK Down + AoE MDEF Up.',
    ],
    storyPartyTip:
      'Demon\'s Gate resists every element by 80%, and Jenova-LIFE carries much higher MDEF (200) than PDEF (75) — swap to physical non-elemental attackers and pack Healing Esuna (Fog) for Red Dragon.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-red-dragon', 'boss-demon-gate', 'boss-jenova-life'],
    linkedAchievementIds: ['ach-16', 'ach-17'],
    bossQuickCards: [
      {
        bossId: 'boss-demon-gate',
        bossName: 'Demon Gate',
        weakness: 'Non-Elemental Physical',
        immuneOrResist: 'Resists ALL 6 Elements (80% Resist)!',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'PATK Down + PDEF Down + Party PDEF Up (4x higher PATK)',
        killMoveWarning: 'Heavy physical AoE slams — shift manually to Defense Stance!',
      },
      {
        bossId: 'boss-red-dragon',
        bossName: 'Red Dragon',
        weakness: 'Ice (+200% — Magic favored)',
        immuneOrResist: 'Fire (80% Resist) · Immune to PDEF Down',
        mustBreakSigil: '△ Triangle',
        staggerOrDebuffTrigger: 'Ice Magic + MATK/MDEF Down + Healing Esuna (Fog)',
        killMoveWarning: 'Fog Breath + Red Dragon Screech — cleanses required for casters!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-10',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 10,
    title: 'A Looming Threat',
    spoilerSafeTitle: 'FFVII Chapter 10 — Northern Crater Reckoning',
    releaseDate: 'Apr 15, 2026',
    summary:
      'Also listed as Looming Threat: trekking past Icicle Inn through the Ice Region, the party fights Elena Lv. 65 (Gaea\'s Cliff and Schizo are omitted from this story chapter) before confronting Jenova-DEATH, where the true Nibelheim memory shatters Cloud\'s mind, the Weapons awaken, and Meteor is summoned.',
    objectives: [
      'Defeat Elena Lv. 65 in Main Section 1 Ep. 4 (Endless Fields of Snow — Gaea\'s Cliff and Schizo are skipped between Main Sections 1 and 2).',
      'Overcome Jenova-DEATH Lv. 67 in Main Section 2 EP2 (Whirlwind Maze, 157,100 recommended Power) using physical-leaning neutral DPS.',
      'Survive the Main Section 3 Junon aftermath and finish the Chapter 10 Extra Section.',
    ],
    sigilPriority: 'Elena & Jenova-DEATH: pack ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'In the Ice Region, the playable story boss is Elena Lv. 65 rather than Schizo — check the stage preview for weaknesses and bring steady healing and defensive buffs.',
      'Jenova-DEATH (157,100 Power) is Neutral with 75 PDEF vs. 200 MDEF and heavy Magic damage — deploy Physical attackers, PDEF Down, MATK Down, and AoE MDEF Up.',
    ],
    storyPartyTip:
      'Gaea\'s Cliff and Schizo are omitted from Ever Crisis Story Mode Chapter 10. Check the Ice Region stage preview for Elena Lv. 65, then switch to Physical attackers with PDEF Down and AoE MDEF Up for Jenova-DEATH (200 MDEF vs. 75 PDEF, zero elemental weakness).',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-jenova-death'],
    linkedAchievementIds: ['ach-18', 'ach-19'],
    bossQuickCards: [
      {
        bossId: 'boss-jenova-death',
        bossName: 'Jenova-DEATH',
        spoilerSafeBossName: 'Whirlwind Maze Boss',
        weakness: 'Neutral (Physical favored: 75 PDEF vs. 200 MDEF)',
        immuneOrResist: 'High MDEF (200) · Heavy Magic output',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Physical DPS + PDEF Down + MATK Down + AoE MDEF Up',
        killMoveWarning: 'Main 2 EP2 (157,100 Power wall) — keep AoE MDEF Up active!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-11',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 11,
    title: 'Cloud Disappears',
    spoilerSafeTitle: 'FFVII Chapter 11 — Mideel & Huge Materia',
    releaseDate: 'Jul 1, 2026',
    summary:
      'While Cid leads the Huge Materia defense across Corel and Fort Condor, Ultimate Weapon strikes Mideel — plunging Cloud and Tifa into the Lifestream where Tifa reconstructs Cloud\'s real past.',
    objectives: [
      'Complete the Huge Materia missions across Corel and Fort Condor.',
      'Repel Ultimate Weapon during the Mideel assault.',
      'Restore Cloud\'s identity in the Lifestream sequence and clear the Chapter 11 Extra Section.',
    ],
    sigilPriority: 'Ultima Weapon: no archived fixed story sigil (pack ◯ / △ / ✕ Ruin + manual Defense Stance)',
    tacticalChecklist: [
      'Master-data Ultima Weapon is Neutral (Lightning +100% only on Vigor Great Hunt variants) with extreme 5,000 PDEF / 5,000 MDEF.',
      'Stack high-tier PDEF/MDEF Down + MATK Down (4x higher MATK than PATK) and maintain steady AoE heals.',
      'Swap manually into Defense Stance ahead of telegraphed flares so Story Party survives burst turns.',
    ],
    storyPartyTip:
      'Ultima Weapon variants carry extreme defensive walls (up to 5,000 PDEF/MDEF in endgame variants), so stack PDEF/MDEF Down debuffs, Lightning on Vigor phases, and sustained party healing.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-ultima-weapon'],
    linkedAchievementIds: ['ach-20', 'ach-21'],
    bossQuickCards: [
      {
        bossId: 'boss-ultima-weapon',
        bossName: 'Ultima Weapon',
        weakness: 'Neutral (Lightning +100% on Vigor Great Hunt variant)',
        immuneOrResist: '5,000 PDEF / 5,000 MDEF wall · 4x higher MATK',
        mustBreakSigil: '◯ / △ / ✕ Ruin + manual Defense Stance',
        staggerOrDebuffTrigger: 'High-tier PDEF/MDEF Down + MATK Down + sustained AoE heals',
        killMoveWarning: 'Telegraphed flare bursts — shift manually into Defense Stance!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-12',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 12,
    title: 'Demise of the Jenova Project',
    spoilerSafeTitle: 'FFVII Chapter 12 — Return to Midgar',
    releaseDate: 'Aug 12, 2026',
    summary:
      'Also titled Battle for the Planet (distinct from the Half-Anniversary event): Sister Ray intercepts Diamond Weapon in a story cutscene before the party parachutes into Midgar, defeats Pride and Joy Lv. 75 (replacing Proud Clod in Ever Crisis), and confronts Heretic Hojo atop the Sister Ray amid Hojo\'s confession.',
    objectives: [
      'Watch the Sister Ray vs. Diamond Weapon story cutscene (Diamond Weapon has no playable battle in Story Mode Chapter 12) and parachute into Midgar.',
      'Defeat Pride and Joy Lv. 75 (Ever Crisis’s Midgar mech boss, replacing Proud Clod) during the raid.',
      'Confront Heretic Hojo at the Sister Ray and clear the Chapter 12 Extra Section.',
    ],
    sigilPriority: 'Pride and Joy & Heretic Hojo: pack ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'Diamond Weapon is cutscene-only in Story Mode Chapter 12. Against Pride and Joy Lv. 75, guard against Beam Cannon with ATK Down, party DEF buffs, DEF Down, and manual Defense Stance.',
      'Heretic Hojo is Neutral with balanced 200 PDEF / 200 MDEF and equal PATK/MATK — anchor with Aerith or Matt carrying status cleanses and AoE DEF Up.',
    ],
    storyPartyTip:
      'Diamond Weapon has no playable battle in Story Mode Chapter 12; prepare for Pride and Joy Lv. 75 (watch Beam Cannon with ATK Down, party DEF buffs, and Defense Stance) and Heretic Hojo (neutral affinities, balanced 200 PDEF / 200 MDEF — anchor with Aerith or Matt carrying party DEF buffs and status cleanses).',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-hojo'],
    linkedAchievementIds: ['ach-22', 'ach-23'],
    bossQuickCards: [
      {
        bossId: 'boss-hojo',
        bossName: 'Heretic Hojo',
        spoilerSafeBossName: 'Sister Ray Boss',
        weakness: 'Neutral (200 PDEF / 200 MDEF)',
        immuneOrResist: 'Balanced PATK & MATK output',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'High-OB Non-Elemental DPS + DEF Down + status cleanses',
        killMoveWarning: 'Bring Aerith or Matt with AoE DEF Up and Esuna cleanses!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-ff7-13',
    saga: 'ff7',
    sagaLabel: 'Final Fantasy VII',
    chapterNumber: 13,
    title: 'The Planet\'s Answer',
    spoilerSafeTitle: 'FFVII Chapter 13 — Final Chapter',
    releaseDate: 'Sep 6, 2026',
    summary:
      'Also titled The Planet\'s End: descending into the Northern Cave (skipping a playable Jenova-SYNTHESIS battle in Story Mode Chapter 13), the party fights Sephiroth Reborn Lv. 81 (replacing Bizarro-Sephiroth in Ever Crisis) and Safer Sephiroth Lv. 82 to decide the fate of the Planet.',
    objectives: [
      'Descend into the Northern Cave (Jenova-SYNTHESIS has no playable battle in Story Mode Chapter 13; the cutscene leads straight into the penultimate boss).',
      'Defeat Sephiroth Reborn Lv. 81 (paired with Energy Core) and Safer Sephiroth Lv. 82 in Main Section 3 - EP3.',
      'Unlock Cloud\'s 4th Limit Break (Omnislash) and finish Chapter 13 EXTRA 1-1 (Sephiroth Reborn Lv. 100, Rec. 378,300 Power) and EXTRA Safer Sephiroth Lv. 100.',
    ],
    sigilPriority: 'Sephiroth Reborn (Energy Core Flame Buildup / Enshin): ✕ Cross · Safer Sephiroth Exceed Lv. 25 variant only: ◇ Diamond (Dispel ×15, Heartless Angel ×30 + damage ×15, Safer Flare ×40 + damage ×15).',
    tacticalChecklist: [
      'Jenova-SYNTHESIS is omitted as a playable fight in Story Mode Chapter 13. Against Sephiroth Reborn Lv. 81 (and EXTRA 1-1 Lv. 100 at 378,300 Rec. Power), pack ✕ Cross sigils to break Energy Core’s gauge and bring Fire defense and party defensive buffs when Sephiroth Reborn gains its Fire Damage Up buff (an enemy offense buff, not a Fire weakness).',
      'Against Safer Sephiroth Lv. 82 in Story (and Lv. 100 in EXTRA), heal immediately after 1-HP drops and shift to Defense Stance with AoE MDEF Up before Super Nova hits. (The Exceed Lv. 25 card below tracks the separate limited-time Exceed variant.)',
      'Clearing Main Section 3 - EP3 permanently unlocks Cloud\'s LB4 (Omnislash, Charge Speed 7000).',
    ],
    storyPartyTip:
      'Story Mode Chapter 13 skips Jenova-SYNTHESIS and flows straight into Sephiroth Reborn Lv. 81 (pack ✕ Cross sigils for Energy Core and defensive buffs against its Fire Damage Up buff) followed by Safer Sephiroth Lv. 82 (keep AoE healing and MDEF Up ready before Super Nova). For Chapter 13 EXTRA 1-1, build past the 378,300 Recommended Power benchmark.',
    warningBanner:
      'Finale Unlock & Shutdown Milestone: Clearing Main Section 3 - EP3 permanently unlocks Cloud\'s Lv. 1 Omnislash (Charge Speed 7000). Released September 6, 2026, this chapter completed the main FFVII campaign one month before End of Service.',
    unlocks: 'Cloud\'s 4th Limit Break: Omnislash (Main Section 3 - EP3)',
    scopes: ['story-campaign', 'steam-achievement', 'archival-note'],
    linkedBossIds: ['boss-safer-sephiroth'],
    linkedAchievementIds: ['ach-24', 'ach-25'],
    bossQuickCards: [
      {
        bossId: 'boss-safer-sephiroth',
        bossName: 'Safer Sephiroth (Exceed Lv. 25)',
        spoilerSafeBossName: 'Final Northern Cave Boss (Exceed Lv. 25)',
        weakness: 'Exceed Lv. 25 favored Lightning magic. Check the stage preview for the story fight.',
        immuneOrResist: 'Wall self-buffs PDEF/MDEF Up + Veil',
        mustBreakSigil: '◇ Diamond (×15–×40 in Exceed)',
        keyReward: 'Unlocks Cloud LB4: Omnislash (Main Section 3 - EP3)',
        staggerOrDebuffTrigger: '◇ Diamond Sigil weapons + AoE MDEF Up + MATK Down',
        killMoveWarning: 'Heartless Angel -> Supernova — instant AoE Heal + Veil + Defense Stance!',
      },
    ],
    preCutoffGate: {
      gateId: 'gate-ff7-13-finale',
      title: 'Archival Pre-Cutoff Gate — Northern Cave Finale & Ver. 4.0.10 Closure Checklist',
      cutoffSummary:
        'Historical Ver. 4.0.10 finale checklist (live servers closed Oct 6, 2026 with no offline mode) — confirm Ch. 12 completion, Limit Break mission tracking rules, and End-of-Service archive status:',
      safeSummary:
        'Safe to Advance (Archive Checklist Clear) — Pre-finale FFVII chapter and Ver. 4.0.10 archival rules reviewed.',
      recoveryStatus: 'eos-archived',
      requiredItems: [
        {
          id: 'story-ff7-12',
          kind: 'trackable',
          label: 'FFVII Ch. 12 Cleared (Midgar Raid & Sister Ray)',
          detail: 'Completes the penultimate FFVII campaign chapter.',
        },
        {
          id: 'wp-lb-tracking',
          kind: 'watchpoint',
          label: 'Review Single Limit Break Mission Tracking & Fixed Role Rules',
          detail: 'Only one active LB mission set tracked per character; Main 3-EP3 unlocked Cloud\'s Lv. 1 Omnislash.',
        },
        {
          id: 'wp-eos-archive',
          kind: 'watchpoint',
          label: 'Review Ver. 4.0.10 Oct 6/7, 2026 End of Service Closure Notice',
          detail: 'Released Sep 6, 2026; live service and Steam Achievements ended permanently Oct 6, 2026.',
        },
      ],
    },
    recoveryStatus: 'eos-archived',
    recoveryNote:
      'Final FFVII Campaign Chapter (Sep 6, 2026; Steam Achievements & live servers closed Oct 6, 2026).',
  },

  // =========================================================================
  // CRISIS CORE -FINAL FANTASY VII- (8 Chapters — Complete)
  // =========================================================================
  {
    id: 'story-cc-01',
    saga: 'cc',
    sagaLabel: 'Crisis Core -FFVII-',
    chapterNumber: 1,
    title: 'The Missing SOLDIER',
    releaseDate: 'Sep 7, 2023',
    summary:
      'SOLDIER 2nd Class Zack Fair deploys with Angeal to Wutai during Operation Tamblin, battling Behemoth, Vajradhara Wu & Tai, and Ifrit as the Mass Desertion of SOLDIERs begins.',
    objectives: [
      'Clear the opening training simulation against Behemoth.',
      'Storm Fort Tamblin, defeat Vajradhara Wu & Tai, and survive Ifrit\'s ambush.',
      'Finish the Chapter 1 Extra Section.',
    ],
    sigilPriority: 'Behemoth: ✕ Cross · Wu: △ Triangle / ◯ Circle · Tai: △ Triangle · Ifrit: ◇ Diamond',
    tacticalChecklist: [
      'Behemoth is Neutral and counters magic during Counter Stance — bring physical ✕ Cross Ruin Blow.',
      'Vajradhara Wu & Tai are weak Earth (+100%, resist Wind 80%) and ignore ATK/DEF debuffs in dungeon scaling — slot Quake / Quake Blow and party PDEF Up.',
      'Ifrit is weak Ice (+100%, negates Fire 100%) — equip Blizzard / Blizzard Blow on Zack before the ambush.',
    ],
    storyPartyTip:
      'Bring Earth attacks against Vajradhara Wu & Tai (who resist ATK/DEF debuffs in dungeon variants) and Ice attacks against Ifrit.',
    unlocks: 'Co-op Content & Co-op Medal Exchange (Sub 1-3); First Soldier Story (Main 3-6)',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-behemoth', 'boss-vajradhara', 'boss-ifrit'],
    linkedAchievementIds: ['ach-26', 'ach-27'],
    linkedShopIds: ['shop-01'],
    levelMilestoneCallout:
      'Sub 1-3 Weekly Co-op Exchange & Zero-Stamina Character Quests: Clearing Sub 1-3 opens Co-op Battles (5,000 Medals/week cap; 2x drops with friends/Guildmates) — always buy weekly Mythril Ore & Character Weapon Parts first! Also clear all 5 zero-stamina Character Quests (including Zack\'s "My Hero") for free Crystals and Swordsman\'s Shield Highwind Relic milestones.',
    inlineShopUnlocks: [
      {
        shopId: 'shop-01',
        milestoneGate: 'Crisis Core Ch. 1 Sub 1-3 — Co-op Medal Exchange (Weekly Monday Reset)',
        recommendedBuys: [
          'Buy out weekly Mythril Ore (100 Medals) and Rotating Character Weapon Parts (20 Medals) FIRST every week before Monday reset.',
          'Spend surplus weekly Co-op Medals (5,000/week earn cap; 9,999 max hold) on Microcube I / Genome Megapod X (20) and Large Catalysts Mimei/Hakuchuu (10).',
        ],
      },
    ],
    bossQuickCards: [
      {
        bossId: 'boss-behemoth',
        bossName: 'Behemoth',
        weakness: 'Neutral (Non-Elemental)',
        immuneOrResist: 'Counters Magic during Alert / Counter Stance!',
        mustBreakSigil: '✕ Cross (Physical Ruin Blow!)',
        staggerOrDebuffTrigger: 'PATK/MATK Down + Physical ✕ Cross Ruin Blow',
        killMoveWarning: 'Furious Tantrum ATK buff + Magic Counter — avoid spells during Alert!',
      },
      {
        bossId: 'boss-ifrit',
        bossName: 'Ifrit',
        weakness: 'Ice (+100%)',
        immuneOrResist: 'Fire (100% Immune) · Immune: PATK/MATK Down',
        mustBreakSigil: '◇ Diamond',
        staggerOrDebuffTrigger: 'Ice DPS drains IGNITION + PDEF/MDEF Down + Bio',
        killMoveWarning: 'Hellfire — deplete IGNITION gauge before impact!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-cc-02',
    saga: 'cc',
    sagaLabel: 'Crisis Core -FFVII-',
    chapterNumber: 2,
    title: 'A SOLDIER\'s Honor',
    releaseDate: 'Dec 14, 2023',
    summary:
      'Zack and Tseng investigate Banora Village under Sephiroth\'s assignment, uncovering Genesis\'s roots before confronting Bahamut ahead of Shinra\'s bombing cover-up.',
    objectives: [
      'Investigate Banora Village alongside Tseng and locate Genesis\'s trail.',
      'Defeat Bahamut during the Banora confrontation to complete Chapter 2.',
    ],
    sigilPriority: 'Bahamut: ◇ Diamond (EX variants ×13 / ×15)',
    tacticalChecklist: [
      'Bahamut has zero elemental weakness or resistance — run Zack\'s strongest Neutral weapon plus MATK Down and AoE MDEF Up.',
      'Shift manually into Defense Stance right before Megaflare; Chapter 2 has no Extra Section Steam Achievement.',
    ],
    storyPartyTip:
      'Note that Crisis Core Chapter 2 has no Extra Section Steam Achievement — clearing the main chapter unlocks A SOLDIER\'s Honor. Shift into Defense Stance before Megaflare.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-bahamut'],
    linkedAchievementIds: ['ach-28'],
    bossQuickCards: [
      {
        bossId: 'boss-bahamut',
        bossName: 'Bahamut',
        weakness: 'Neutral (Non-Elemental)',
        immuneOrResist: 'Zero elemental weakness or resistance',
        mustBreakSigil: '◇ Diamond',
        staggerOrDebuffTrigger: 'Zack strongest Neutral weapon + MATK Down + AoE MDEF Up',
        killMoveWarning: 'Shift manually into Defense Stance before Megaflare!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-cc-03',
    saga: 'cc',
    sagaLabel: 'Crisis Core -FFVII-',
    chapterNumber: 3,
    title: 'An Angel\'s Dream',
    releaseDate: 'Jun 5, 2024',
    summary:
      'Genesis launches an assault on the Shinra Building with waves of Genesis Copies, forcing Zack and Sephiroth to uncover the truth behind Project G.',
    objectives: [
      'Defend the Shinra Building from Genesis Copies and A-Rejector units.',
      'Uncover Hollander\'s Project G records and clear the Chapter 3 Extra Section (A-Rejector).',
    ],
    sigilPriority: 'A-Rejector: no archived fixed story sigil (pack ◯ / △ / ✕ Ruin coverage)',
    tacticalChecklist: [
      'A-Rejector is weak Wind (+100%) and completely immune to Earth (100% resist) with Magic-leaning pressure — bring Aero / Aero Blow and MATK Down.',
      'Give Zack Cure Materia plus Boost HP / PDEF sub-weapons to stabilize solo and duo Shinra Building stretches.',
    ],
    storyPartyTip:
      'A-Rejector is weak to Wind (+100%) and immune to Earth (100% resist). Zack\'s solo/duo Story Party stretches benefit from equipping a secondary weapon with Cure or Boost HP / PDEF sub-weapons.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-a-rejector'],
    linkedAchievementIds: ['ach-29', 'ach-30'],
    bossQuickCards: [
      {
        bossId: 'boss-a-rejector',
        bossName: 'A-Rejector',
        weakness: 'Wind (+100%)',
        immuneOrResist: 'Earth (100% Immune)',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Aero / Aero Blow + MATK Down + Zack Cure backup',
        killMoveWarning: 'Magic-leaning aerial strikes — keep Zack topped up in solo/duo stretches!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-cc-04',
    saga: 'cc',
    sagaLabel: 'Crisis Core -FFVII-',
    chapterNumber: 4,
    title: 'Encounters',
    releaseDate: 'Aug 7, 2024',
    summary:
      'After falling into the Sector 5 Slums church and meeting Aerith, Zack explores the slums before being summoned to the Shinra helipad to battle Bahamut Lv. 40 (there is no separate playable Bahamut Fury fight in Ever Crisis Story Mode Chapter 4).',
    objectives: [
      'Complete the Sector 5 church meeting with Aerith and the Slums market chase.',
      'Defeat Bahamut Lv. 40 on the Shinra helipad in the main arc and Bahamut in the Chapter 4 Extra Section (Bahamut Fury has no playable battle in Crisis Core Story Chapter 4).',
    ],
    sigilPriority: 'Helipad: check the stage preview · Extra: ◇ Diamond',
    tacticalChecklist: [
      'Check the helipad stage preview before choosing an element. Bring healing and non-elemental attacks if it does not list an element.',
      'For Extra Bahamut, use MATK Down and switch to Defense Stance before Megaflare.',
    ],
    storyPartyTip:
      'Give Zack a healing option for the solo helipad fight. In Extra, Manaward helps protect the party from heavy magic damage.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-bahamut'],
    linkedAchievementIds: ['ach-31', 'ach-32'],
    bossQuickCards: [
      {
        bossId: 'boss-bahamut',
        bossName: 'Bahamut (Extra)',
        weakness: 'Neutral (Non-Elemental)',
        immuneOrResist: 'Zero elemental weakness',
        mustBreakSigil: '◇ Diamond',
        staggerOrDebuffTrigger: 'Manaward / MDEF-All Guild sub-weapons + MATK Down',
        killMoveWarning: 'Megaflare-class magic bursts — shift Zack & Aerith to Defense Stance!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-cc-05',
    saga: 'cc',
    sagaLabel: 'Crisis Core -FFVII-',
    chapterNumber: 5,
    title: 'In the Snowy Mountains',
    spoilerSafeTitle: 'Crisis Core Chapter 5 — Modeoheim Mission',
    releaseDate: 'Nov 20, 2024',
    summary:
      'Deployed to Modeoheim alongside Tseng and infantryman Cloud, Zack duels Genesis and faces Angeal Penance in the tragic climax ending in Angeal\'s death and the inheritance of the Buster Sword.',
    objectives: [
      'Traverse Modeoheim and clash with Genesis inside the Mako excavation facility.',
      'Defeat Angeal Penance using Fire or Ice builds (avoiding Lightning, Earth, Water, and Wind).',
      'Complete the Chapter 5 Extra Section.',
    ],
    sigilPriority: 'Angeal Penance: ✕ Cross (Modeoheim VH variant) · Genesis: pack ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'Genesis is Neutral (100 PDEF / 100 MDEF) — keep steady DEF Down and Defense Stance on heavy magic casts.',
      'Angeal Penance is strictly weak Fire (+100%) & Ice (+100%) while resisting Lightning, Earth, Water, and Wind by 80% — lock Fire or Ice Materia before entering Story Party.',
    ],
    storyPartyTip:
      'Angeal Penance takes 2x damage from Fire and Ice (+100%) while resisting Lightning, Earth, Water, and Wind by 80% — check your Materia slots before locking Story Party.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-genesis', 'boss-angeal-penance'],
    linkedAchievementIds: ['ach-33', 'ach-34'],
    bossQuickCards: [
      {
        bossId: 'boss-angeal-penance',
        bossName: 'Angeal Penance',
        spoilerSafeBossName: 'Modeoheim Finale Boss',
        weakness: 'Fire (+100%), Ice (+100%)',
        immuneOrResist: 'Resists Lightning, Earth, Water & Wind (80% each)!',
        mustBreakSigil: '✕ Cross (Modeoheim VH)',
        staggerOrDebuffTrigger: 'PDEF/MDEF Down + Fire/Ice Resist Down vs. Lust Guard',
        killMoveWarning: 'Check Materia before locking Story Party — 4 elements lose 80% damage!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-cc-06',
    saga: 'cc',
    sagaLabel: 'Crisis Core -FFVII-',
    chapterNumber: 6,
    title: 'The Truth Behind the Project',
    spoilerSafeTitle: 'Crisis Core Chapter 6 — Nibelheim Assignment',
    releaseDate: 'Feb 12, 2025',
    summary:
      'After defending Junon and building Aerith\'s flower wagon, Zack deploys to Nibelheim with Sephiroth and Cloud — culminating in Sephiroth burning the village and the reactor duel.',
    objectives: [
      'Defend Junon and complete Zack\'s farewell scenes in Midgar.',
      'Investigate the Nibelheim Reactor and confront Sephiroth inside the reactor core.',
      'Clear the Chapter 6 Extra Section.',
    ],
    sigilPriority: 'Sephiroth: no archived fixed story sigil (pack ◯ / △ / ✕ Ruin coverage)',
    tacticalChecklist: [
      'Sephiroth is a Neutral duel (100 PDEF / 100 MDEF, equal PATK and MATK).',
      'Equip Zack\'s Twinkling Star or Cutlass for PATK/MATK/PDEF control and switch to Defense Stance on multi-hit slashes.',
    ],
    storyPartyTip:
      'Sephiroth is a neutral physical/magical duel; bring Zack\'s Twinkling Star or Cutlass for PATK/MATK/PDEF control and shift to Defense Stance for his heavy multi-hit slashes.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-sephiroth-story'],
    linkedAchievementIds: ['ach-35', 'ach-36'],
    bossQuickCards: [
      {
        bossId: 'boss-sephiroth-story',
        bossName: 'Sephiroth (Nibelheim Reactor)',
        weakness: 'Neutral (100 PDEF / 100 MDEF)',
        immuneOrResist: 'Equal PATK & MATK output',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Zack Twinkling Star / Cutlass for PATK/MATK/PDEF control',
        killMoveWarning: 'Heavy multi-hit slashes — time manual Defense Stance!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-cc-07',
    saga: 'cc',
    sagaLabel: 'Crisis Core -FFVII-',
    chapterNumber: 7,
    title: 'Awakening',
    releaseDate: 'May 14, 2025',
    summary:
      'Four years after Nibelheim, Zack breaks free from Hojo\'s tubes with a mako-poisoned Cloud, evades Shinra pursuit across Nibelheim and Gongaga, and battles Hollander\'s Angeal Copy form.',
    objectives: [
      'Escape Shinra Mansion with Cloud and fend off Genesis Copies.',
      'Defeat Hollander in Gongaga before heading toward Banora.',
      'Complete the Chapter 7 Extra Section.',
    ],
    sigilPriority: 'Hollander: no archived fixed story sigil (pack ◯ / △ / ✕ Ruin coverage)',
    tacticalChecklist: [
      'Hollander is Neutral with 4x higher PATK than MATK (100 PDEF / 100 MDEF) — bring PATK Down and party/self PDEF Up.',
      'Slot Poison/status Esuna and self-heal Cure Materia on Zack for solo Story Party segments.',
    ],
    storyPartyTip:
      'Pack Poison/status cleanses and a self-heal Materia on Zack for solo Story Party fights against Hollander.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-hollander'],
    linkedAchievementIds: ['ach-37', 'ach-38'],
    bossQuickCards: [
      {
        bossId: 'boss-hollander',
        bossName: 'Hollander',
        weakness: 'Neutral (100 PDEF / 100 MDEF)',
        immuneOrResist: '4x higher PATK than MATK',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'PATK Down + PDEF Up + Poison/status Esuna on Zack',
        killMoveWarning: 'Solo Story Party physical pressure — slot self-heal Cure Materia!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-cc-08',
    saga: 'cc',
    sagaLabel: 'Crisis Core -FFVII-',
    chapterNumber: 8,
    title: 'War of the Beasts',
    spoilerSafeTitle: 'Crisis Core Chapter 8 — Final Chapter',
    releaseDate: 'Jan 21, 2026',
    summary:
      'Zack descends into Banora Underground to confront Genesis Avatar and Genesis, then faces the Shinra Army outside Midgar in Zack\'s last stand.',
    objectives: [
      'Defeat Genesis Avatar (resists Earth, Water, and Wind by 100%) and Genesis in Banora Underground.',
      'Endure the Shinra Army climax on the Midgar outskirts.',
      'Finish the Chapter 8 Extra Section to complete all 15 Crisis Core Steam Achievements.',
    ],
    sigilPriority: 'Genesis Avatar & Genesis: no archived fixed story sigil (pack ◯ / △ / ✕ Ruin coverage)',
    tacticalChecklist: [
      'Genesis Avatar negates Earth, Water, and Wind by 100% (200 PDEF / 200 MDEF) — equip Zack with Non-Elemental (Surfer Blade) or Ice (Pressure Ridge).',
      'Carry steady healing and ATK/DEF debuffs through the multi-encounter Banora Underground -> Shinra Army climax.',
    ],
    storyPartyTip:
      'Genesis Avatar completely negates Earth, Water, and Wind (100% resist) — equip Zack with non-elemental (Surfer Blade) or Ice (Pressure Ridge) setups.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-genesis-avatar', 'boss-genesis'],
    linkedAchievementIds: ['ach-39', 'ach-40'],
    bossQuickCards: [
      {
        bossId: 'boss-genesis-avatar',
        bossName: 'Genesis Avatar',
        spoilerSafeBossName: 'Banora Underground Boss',
        weakness: 'Neutral (Non-Elemental or Fire/Ice/Lightning)',
        immuneOrResist: 'Earth, Water & Wind (100% Immune!)',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Zack Surfer Blade / Pressure Ridge + all 4 ATK/DEF debuffs',
        killMoveWarning: 'Back-to-back Banora Underground -> Shinra Army stretch — pack healing!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },

  // =========================================================================
  // THE FIRST SOLDIER — EPISODE I (8 Chapters — Complete)
  // =========================================================================
  {
    id: 'story-fs1-01',
    saga: 'fs1',
    sagaLabel: 'The First Soldier Ep. I',
    chapterNumber: 1,
    title: 'Rhadore Archipelago Survey',
    releaseDate: 'Sep 7, 2023',
    summary:
      'Opening with a Year 2000 clash between Sephiroth and Glenn before flashing back to 1992, Team Glenn (Glenn, Matt, Lucia) crash-lands on Sijad Island during a Shinra reactor survey.',
    objectives: [
      'Clear Main Section 1 EP. 3 (Ribbit) to unlock Guilds, and defeat Baloir King (weak to Earth).',
      'Finish Main Section 4 EP. 1 (A Quiet Struggle) to unlock Role Statstreams (Overspeed) and the Sealed Tower of Cetra.',
      'Complete the Chapter 1 Extra Section.',
    ],
    sigilPriority: 'Baloir King: ◯ Circle (dungeon variant)',
    tacticalChecklist: [
      'Baloir King is weak Earth (+150% / 2.5x; 200 PDEF vs. 100 MDEF) and resists Water & Wind (80%) — slot Quake or Quake Blow.',
      'Rush Main 1-3 ("Ribbit") for Guilds and Main 4-1 ("A Quiet Struggle") for Role Statstreams (Overspeed) & Midgar Falls right after FFVII Ch. 1.',
    ],
    storyPartyTip:
      'Matt\'s healing weapons carry Team Glenn comfortably through every First Soldier Episode I Story Party fight; slot Quake or Quake Blow for Baloir King.',
    warningBanner:
      'Critical Progression Gate: Clearing First Soldier Ch. 1 Main Section 1 EP. 3 (Ribbit) unlocks Guilds, and Main Section 4 EP. 1 (A Quiet Struggle) unlocks Role Statstreams (Overspeed) and the Sealed Tower of Cetra: Midgar Falls (which unlocks Crisis Dungeons at B10F and Weapon Colosseum at B30F). Prioritize this chapter right after FFVII Ch. 1.',
    unlocks: 'Guilds & Guild Exchanges (Main 1-3 "Ribbit"); Role Statstreams (Overspeed) & Sealed Tower of Cetra -> Crisis Dungeons / Crisis Exchange at B10F (Main 4-1 "A Quiet Struggle")',
    scopes: ['story-campaign', 'progression-warning', 'steam-achievement'],
    linkedBossIds: ['boss-baloir-king'],
    linkedAchievementIds: ['ach-41', 'ach-42'],
    linkedShopIds: ['shop-04', 'shop-05', 'shop-02', 'shop-06'],
    levelMilestoneCallout:
      'New System — Crisis Dungeons (B10F), Guilds (Main 1-3) & Player Lv. 20 Highwind: Join a Guild right after Main 1-3 ("Ribbit") for Materia Catalyst bonuses and passive Guild Low Medals. Clearing Main 4-1 -> Midgar Falls B10F unlocks Crisis Dungeons — multi-boss exploration runs that spend weekly Dungeon Keys and reward Crisis Medals plus Materia Synthesis recipes (Normal Rank C/A in cd-01..cd-09 unlocks Elemental Blow, Breach/Mana Breach, Debrave/Defaith, and Esuna; Hard Rank C in cd-15..cd-20 unlocks all 6 Elemental Breaches, and cd-21 unlocks Bravery). At Player Lv. 20, pair Highwind Hull Lv. 6 + Engine Lv. 6 with your Guild Highwind Bonus.',
    inlineShopUnlocks: [
      {
        shopId: 'shop-04',
        milestoneGate: 'Main 1-3 ("Ribbit") — Guild Medal Exchange',
        recommendedBuys: [
          'Join an active Guild immediately! Prioritize party-wide PDEF-All / MDEF-All defensive sub-weapons first: Umbrella, Foam Sword, Orchard Shovel, Mop, and Headphones (1,300 cumulative Guild Medals for OB10).',
        ],
      },
      {
        shopId: 'shop-05',
        milestoneGate: 'Main 1-3 ("Ribbit") — Guild Low Medal Exchange',
        recommendedBuys: [
          'Every 1 Stamina spent anywhere prints 1+ Guild Low Medal — redeem for Branding Stones, Draw Tickets, and Stamina Tonics.',
        ],
      },
      {
        shopId: 'shop-02',
        milestoneGate: 'Main 4-1 ("A Quiet Struggle") -> Midgar Falls B10F — Crisis Medal Exchange',
        recommendedBuys: [
          'Clear one-time Mythril Ore, Buster Sword (Cloud), and Buster Sword Origin (Zack) FIRST.',
          'PACT-KEY EFFICIENCY RULE (Weekly Delay, Not Irreversible): Activate Ifrit (Mako Reactor 1 H), Shiva (La\'paina N/H), Ramuh (Padapili N/H), and Leviathan (Mt. Nibel N/H) Summon Pact missions before spending Dungeon Keys (+3 replenished Mon 05:00 JST / Sun 20:00 UTC; un-tracked runs delayed progress by extra weekly keys rather than locking out Pacts forever).',
          'Clear Normal Rank C/A in early Crisis Dungeons (cd-01..cd-09) for Elemental Blow, Breach/Mana Breach, Debrave/Defaith & Esuna recipes, and Hard Rank C in cd-15..cd-20 for all 6 Elemental Breach recipes (plus Bravery in cd-21).',
        ],
      },
      {
        shopId: 'shop-06',
        milestoneGate: 'Player Lv. 20 Milestone — Highwind Airship + Guild Highwind Bonus',
        recommendedBuys: [
          'Rush Highwind Hull Lv. 6 -> Engine Lv. 6 (8h overnight cap) -> Stabilizer -> Propeller, and always pack Sigils for hidden Golden Bomb rare spawns (1h expiry!).',
        ],
      },
    ],
    bossQuickCards: [
      {
        bossId: 'boss-baloir-king',
        bossName: 'Baloir King',
        weakness: 'Earth (+150% — Magic favored: 200 PDEF vs. 100 MDEF)',
        immuneOrResist: 'Water (80% Resist), Wind (80% Resist)',
        mustBreakSigil: '◯ Circle',
        staggerOrDebuffTrigger: 'Quake Magic + all 4 ATK/DEF debuffs valid',
        killMoveWarning: 'Heavy physical stomps — anchor Team Glenn with Matt AoE heals!',
      },
    ],
    preCutoffGate: {
      gateId: 'gate-fs1-01-pact-keys',
      title: 'Archival Pact-Key Efficiency Gate — Midgar Falls B10F & Summon Pact Key-Saver Checklist',
      cutoffSummary:
        'Historical Ver. 4.0.10 Dungeon Key efficiency checklist (live servers closed Oct 6, 2026). Note: spending a Dungeon Key without an active Summon Pact mission caused a weekly key delay (+3 keys Mon 05:00 JST; max 6 held), NOT an irreversible lockout:',
      safeSummary:
        'Safe to Advance (Archive Checklist Clear) — First Soldier Ch. 1, Midgar Falls B10F, and weekly Pact-Key efficiency rules reviewed.',
      recoveryStatus: 'weekly-recoverable',
      requiredItems: [
        {
          id: 'story-fs1-01',
          kind: 'trackable',
          label: 'First Soldier Ep. I Ch. 1 Cleared (Main 1-3 Guilds & Main 4-1 Cetra Tower)',
          detail: 'Historical gate unlocking Guilds, Role Statstreams (Overspeed), and Sealed Tower of Cetra.',
        },
        {
          id: 'twr-mf-10',
          kind: 'trackable',
          label: 'Midgar Falls B10F Cleared (Behemoth · ✕ Cross · 31,100 Power)',
          detail: 'Historical gate unlocking Crisis Dungeons & the Crisis Medal Exchange.',
        },
        {
          id: 'wp-dungeon-keys',
          kind: 'watchpoint',
          label: 'Review Summon Pact Mission Key-Saver Rule (Weekly Key Delay vs. Irreversible Loss)',
          detail: 'Ifrit (cd-01 H), Shiva (cd-03 N/H), Ramuh (cd-04 N/H), and Leviathan (cd-09 N/H) required active Pact missions to avoid spending extra weekly keys.',
        },
      ],
    },
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Chapter replayable at 0 Stamina; un-tracked Dungeon Key runs cost weekly-replenishing keys (+3/week) rather than causing permanent loss (service closed Oct 6, 2026).',
  },
  {
    id: 'story-fs1-02',
    saga: 'fs1',
    sagaLabel: 'The First Soldier Ep. I',
    chapterNumber: 2,
    title: 'Rosen\'s Duty',
    releaseDate: 'Sep 7, 2023',
    summary:
      'Team Glenn meets young islander Rosen ("Eye of Rhadore") and his dog Refu before their boat capsizes and Gallonbaloir strikes.',
    objectives: [
      'Follow Team Glenn\'s survey across the archipelago alongside Rosen.',
      'Defeat Gallonbaloir (weak to Fire, Triangle Sigil) and clear the Chapter 2 Extra Section.',
    ],
    sigilPriority: 'Gallonbaloir: △ Triangle (some VH dungeon variants use ◯ Circle or ✕ Cross)',
    tacticalChecklist: [
      'Gallonbaloir is weak Fire (+100%) and resists Lightning & Water (80%) — bring Fire DPS to rapidly drain its CHARGE Force Gauge.',
      'Slot △ Triangle Ruin on Team Glenn to interrupt its Mend healing Stream Phase immediately.',
    ],
    storyPartyTip:
      'Pack Fire attacks and Triangle Ruin Materia to break Gallonbaloir\'s Stream Phase smoothly.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-gallonbaloir'],
    linkedAchievementIds: ['ach-43', 'ach-44'],
    bossQuickCards: [
      {
        bossId: 'boss-gallonbaloir',
        bossName: 'Gallonbaloir',
        weakness: 'Fire (+100%)',
        immuneOrResist: 'Lightning (80% Resist), Water (80% Resist)',
        mustBreakSigil: '△ Triangle',
        staggerOrDebuffTrigger: 'Fire DPS drains CHARGE Force Gauge + △ Ruin breaks Mend',
        killMoveWarning: 'Unbroken Mend restores boss HP + full CHARGE AoE slam!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs1-03',
    saga: 'fs1',
    sagaLabel: 'The First Soldier Ep. I',
    chapterNumber: 3,
    title: 'An Unfamiliar, Hostile Island',
    releaseDate: 'Sep 7, 2023',
    summary:
      'Surveying the Logues Ruins on the main island, Glenn, Matt, and Lucia are ambushed by Rhadoran remnants and fend off Spooky Balloon.',
    objectives: [
      'Push through Logues Ruins while fending off Rhadoran ambush squads.',
      'Defeat Spooky Balloon and finish the Chapter 3 Extra Section.',
    ],
    sigilPriority: 'Spooky Balloon: None (adapts elemental resistance via Threat Assessment I)',
    tacticalChecklist: [
      'Spooky Balloon is weak Lightning (+150%) & Wind (+150%) and immune to Earth (100%).',
      'Threat Assessment shifts resistance against your strongest element — bring both Lightning and Wind so Team Glenn pivots without losing DPS.',
    ],
    storyPartyTip:
      'Bring Lucia\'s defensive debuffs (Mad Minute) and Matt\'s AoE heal to keep Team Glenn healthy through multi-wave ruin fights.',
    unlocks: 'Summon Quests (Solo Content -> Trial of Ifrit Normal unlocks Growth -> Summons)',
    levelMilestoneCallout:
      'New System — Summons & Summon Pacts: Clearing First Soldier Ep. I Ch. 3 unlocks Summon Quests under Solo Content. Clear the initial Trial of Ifrit (Normal) first to open Growth -> Summons, then tap Start on a Summon\'s Pact mission before spending Dungeon Keys on its required Crisis Dungeons so every clear counts toward binding it. Once bound, a Summon equips in a character\'s Limit Break slot for a powerful attack when its gauge fills.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-spooky-balloon'],
    linkedAchievementIds: ['ach-45', 'ach-46'],
    bossQuickCards: [
      {
        bossId: 'boss-spooky-balloon',
        bossName: 'Spooky Balloon',
        weakness: 'Lightning (+150%), Wind (+150%)',
        immuneOrResist: 'Earth (100% Immune) · Shifts 1 elemental resist at a time',
        mustBreakSigil: 'None (Threat Assessment I element-pivot check)',
        staggerOrDebuffTrigger: 'Carry BOTH Lightning & Wind to pivot after Threat Assessment I',
        killMoveWarning: 'Mono-element teams stall hard when Threat Assessment adapts!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs1-04',
    saga: 'fs1',
    sagaLabel: 'The First Soldier Ep. I',
    chapterNumber: 4,
    title: 'Attack of the Rhadoran',
    releaseDate: 'Sep 7, 2023',
    summary:
      'Overwhelmed by the Rhadoran Army and Gallonbaloir, Team Glenn receives unexpected air-dropped reinforcement as Young Sephiroth assumes field command.',
    objectives: [
      'Hold off the Rhadoran Army assault and rematch Gallonbaloir.',
      'Complete the Chapter 4 Extra Section.',
    ],
    sigilPriority: 'Gallonbaloir: △ Triangle',
    tacticalChecklist: [
      'Repeat Fire DPS (+100% weak, avoids Lightning/Water 80% resists) to keep CHARGE depleted.',
      'Pack △ Triangle Ruin to break Mend fast while Matt anchors Team Glenn\'s heals.',
    ],
    storyPartyTip:
      'Bring Fire weapons (Lucia\'s Marine Shooter / Rose Musket or Glenn\'s Crewkicker) plus Triangle Sigil Ruin for Gallonbaloir.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-gallonbaloir'],
    linkedAchievementIds: ['ach-47', 'ach-48'],
    bossQuickCards: [
      {
        bossId: 'boss-gallonbaloir',
        bossName: 'Gallonbaloir (Rematch)',
        weakness: 'Fire (+100%)',
        immuneOrResist: 'Lightning (80% Resist), Water (80% Resist)',
        mustBreakSigil: '△ Triangle',
        staggerOrDebuffTrigger: 'Fire DPS drains CHARGE Force Gauge + △ Ruin breaks Mend',
        killMoveWarning: 'Unbroken Mend restores HP + full CHARGE AoE slam!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs1-05',
    saga: 'fs1',
    sagaLabel: 'The First Soldier Ep. I',
    chapterNumber: 5,
    title: 'A Hero\'s World',
    releaseDate: 'Sep 28, 2023',
    summary:
      'Young Sephiroth joins the active playable roster during the Cawpine Caverns raid against Mole Crawler, sharing Hojo\'s treasured photograph of "Jenova" (actually Lucrecia).',
    objectives: [
      'Unlock Young Sephiroth as a permanent playable Attacker.',
      'Clear Cawpine Caverns and defeat Mole Crawler (weak to Lightning & Earth).',
      'Finish the Chapter 5 Extra Section.',
    ],
    sigilPriority: 'Mole Crawler: None (focus elemental burst & magic defense)',
    tacticalChecklist: [
      'Mole Crawler is weak Lightning (+100%) & Earth (+100%) and resists Wind (80%), with slightly lower MDEF (200 vs. 250 PDEF).',
      'In Very Hard scaling, Mole Crawler resists PATK/MATK/PDEF Down — lean on Magic carries and party AoE MDEF Up against Tear Gas Bomb -> Blazing Ray.',
    ],
    storyPartyTip:
      'Mole Crawler is immune to all four ATK and DEF debuffs in dungeon scaling — prioritize Lightning or Earth damage and party DEF buffs.',
    unlocks: 'Young Sephiroth Playable Debut',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-mole-crawler'],
    linkedAchievementIds: ['ach-49', 'ach-50'],
    bossQuickCards: [
      {
        bossId: 'boss-mole-crawler',
        bossName: 'Mole Crawler',
        weakness: 'Lightning (+100%), Earth (+100%)',
        immuneOrResist: 'Wind (80% Resist) · Immune to ALL 4 ATK/DEF debuffs in VH!',
        mustBreakSigil: 'None (Elemental burst check)',
        staggerOrDebuffTrigger: 'Lightning / Earth Magic carries + Party AoE MDEF Up',
        killMoveWarning: 'Tear Gas Bomb (MDEF Down) -> Blazing Ray Fire burst!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs1-06',
    saga: 'fs1',
    sagaLabel: 'The First Soldier Ep. I',
    chapterNumber: 6,
    title: 'Memories of the Planet',
    releaseDate: 'Feb 8, 2024',
    summary:
      'After completing the survey and losing his locket, Sephiroth and Team Glenn defy Shinra evacuation orders to warn Rosen as a destabilized mana torrent threatens the archipelago.',
    objectives: [
      'Push back into the destabilizing island to warn Rosen.',
      'Defeat Gallonbaloir Acana (weak to Fire, Circle Sigil) and clear the Chapter 6 Extra Section.',
    ],
    sigilPriority: 'Gallonbaloir Acana: ◯ Circle (✕ Cross in Emerald & Golden Tower B40F)',
    tacticalChecklist: [
      'Gallonbaloir Acana is weak Fire (+100%) and resists Lightning (100%) & Water (80%) — pack Fire Magic and ◯ Circle Ruin.',
      'Pause attacks during its Thunderbolt / Lightning Explosion counter window and apply PATK/MATK Down.',
    ],
    storyPartyTip:
      'Equip Fire Magic (Sephiroth\'s Withering Blaze or Fire Materia) and ◯ Circle Ruin to clear Gallonbaloir Acana\'s Stream Phase.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-gallonbaloir-akena'],
    linkedAchievementIds: ['ach-51', 'ach-52'],
    bossQuickCards: [
      {
        bossId: 'boss-gallonbaloir-akena',
        bossName: 'Gallonbaloir Acana',
        weakness: 'Fire (+100%)',
        immuneOrResist: 'Lightning (100% Immune), Water (80% Resist)',
        mustBreakSigil: '◯ Circle (✕ Cross in Tower B40F)',
        staggerOrDebuffTrigger: 'Fire Magic (Withering Blaze) + PATK/MATK Down',
        killMoveWarning: 'Pause hits during Thunderbolt / Lightning Explosion counter window!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs1-07',
    saga: 'fs1',
    sagaLabel: 'The First Soldier Ep. I',
    chapterNumber: 7,
    title: 'The Boy and the Hero',
    spoilerSafeTitle: 'First Soldier Ep. I Chapter 7 — Archipelago Collapse',
    releaseDate: 'May 15, 2024',
    summary:
      'As the island fractures around them, Team Glenn battles Buno D\'rhad before a devastating misunderstanding breaks Glenn\'s trust in Young Sephiroth forever.',
    objectives: [
      'Navigate the collapsing archipelago and defeat Buno D\'rhad.',
      'Complete the Chapter 7 Extra Section.',
    ],
    sigilPriority: 'Buno D\'rhad: no archived fixed story sigil (pack ◯ / △ / ✕ Ruin coverage)',
    tacticalChecklist: [
      'Buno D\'rhad is Neutral with 300 PDEF / 300 MDEF and balanced PATK/MATK.',
      'Anchor Team Glenn with Matt\'s Centipede (AoE heal + party PDEF Up) alongside Lucia/Glenn DEF Down and high-OB Non-Elemental weapons.',
    ],
    storyPartyTip:
      'Bring Matt\'s Centipede (AoE heal + party PDEF Up) alongside Lucia and Glenn for steady Story Party survivability.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-buno-drhad'],
    linkedAchievementIds: ['ach-53', 'ach-54'],
    bossQuickCards: [
      {
        bossId: 'boss-buno-drhad',
        bossName: 'Buno D\'rhad',
        weakness: 'Neutral (300 PDEF / 300 MDEF)',
        immuneOrResist: 'Balanced PATK & MATK output',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Matt Centipede (AoE Heal + PDEF Up) + DEF Down + Non-Elemental',
        killMoveWarning: 'Sustained Story Party pressure — keep Matt\'s party PDEF Up active!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs1-08',
    saga: 'fs1',
    sagaLabel: 'The First Soldier Ep. I',
    chapterNumber: 8,
    title: 'The Hero Sephiroth',
    spoilerSafeTitle: 'First Soldier Ep. I Chapter 8 — Episode I Finale',
    releaseDate: 'May 15, 2024',
    summary:
      'Flashing forward to Fort Tamblin in Year 2000, the truth behind Rosen\'s final request is unveiled before closing with a fateful glimpse at the Edge of Creation.',
    objectives: [
      'Clear the Year 2000 Fort Tamblin finale and defeat Behemoth.',
      'Complete Episode I to unlock The Hero Sephiroth Steam Achievement (no Ch. 8 Extra achievement).',
    ],
    sigilPriority: 'Behemoth: ✕ Cross (physical ✕ Ruin Blow mandatory)',
    tacticalChecklist: [
      'Behemoth is Neutral and counters magic attacks during Counter Stance — bring physical ✕ Cross Ruin Blow and PATK Down.',
      'Clearing the main chapter finishes all Episode I Steam Achievements (no Chapter 8 Extra achievement exists).',
    ],
    storyPartyTip:
      'Behemoth counters magic during Counter Stance and uses Cross Sigils; slot Cross Ruin Blow for clean breaks.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-behemoth'],
    linkedAchievementIds: ['ach-55'],
    bossQuickCards: [
      {
        bossId: 'boss-behemoth',
        bossName: 'Behemoth',
        weakness: 'Neutral (Physical favored)',
        immuneOrResist: 'Counters Magic attacks during Counter Stance',
        mustBreakSigil: '✕ Cross (physical ✕ Ruin Blow mandatory)',
        staggerOrDebuffTrigger: 'PATK Down + physical ✕ Ruin Blow breaks',
        killMoveWarning: 'Do NOT cast Magic during Counter Stance — triggers instant counter!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },

  // =========================================================================
  // THE FIRST SOLDIER — EPISODE II (6 Chapters — Complete)
  // =========================================================================
  {
    id: 'story-fs2-01',
    saga: 'fs2',
    sagaLabel: 'The First Soldier Ep. II',
    chapterNumber: 1,
    title: 'Wutai\'s Secret',
    releaseDate: 'Oct 16, 2024',
    summary:
      'Young Angeal joins Young Sephiroth and videographer Russ Bachman on a mission into Wutai\'s Igara Forbidden Zone (Robio), where they meet Alissa Goldie and face Swordsmith Masamune.',
    objectives: [
      'Unlock Young Angeal as a permanent playable Tank.',
      'Infiltrate Robio and defeat Swordsmith Masamune.',
      'Clear the Episode II Chapter 1 Extra Section.',
    ],
    sigilPriority: 'Swordsmith Masamune: ✕ Cross (Modeoheim VH variant)',
    tacticalChecklist: [
      'Weak Ice (+100%) & Water (+100%), resists Fire (80%), with 4x higher PATK than MATK — avoid Fire and build Young Sephiroth on Ice/Water.',
      'In dungeon VH scaling, Dark Blade inflicts Pain/Great Pain and buffs Ice/Water resist — bring PATK Down and Young Angeal\'s party PDEF Up.',
    ],
    storyPartyTip:
      'Angeal excels as a physical Tank with Stalwart Integrity (party PDEF + PATK Up) — invest early in his Statstream because Episode II Story Parties revolve around Sephiroth and Angeal.',
    unlocks: 'Young Angeal Playable Debut',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-swordsmith-masamune'],
    linkedAchievementIds: ['ach-56', 'ach-57'],
    bossQuickCards: [
      {
        bossId: 'boss-swordsmith-masamune',
        bossName: 'Swordsmith Masamune',
        weakness: 'Ice (+100%), Water (+100%)',
        immuneOrResist: 'Fire (80% Resist)',
        mustBreakSigil: '✕ Cross (Modeoheim VH)',
        staggerOrDebuffTrigger: 'PATK Down + Angeal Stalwart Integrity PDEF Up',
        killMoveWarning: 'Dark Blade (4x PATK + Pain/Great Pain in VH) — avoid Fire!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs2-02',
    saga: 'fs2',
    sagaLabel: 'The First Soldier Ep. II',
    chapterNumber: 2,
    title: 'Robio\'s Hidden Truths',
    releaseDate: 'Dec 18, 2024',
    summary:
      'Deepening the investigation around Da-Chao and Igara, Sephiroth and Angeal uncover the history of the swordsmith Masamune\'s massacre and confront Cursed Demon Masamune.',
    objectives: [
      'Uncover Robio and Da-Chao\'s historical records with Russ Bachman.',
      'Defeat Cursed Demon Masamune and clear the Episode II Chapter 2 Extra Section.',
    ],
    sigilPriority: 'Cursed Demon Masamune: △ Triangle (Igara Forbidden Zone VH variant)',
    tacticalChecklist: [
      'Weak Ice (+100%) & Water (+100%), resists Fire (80%), with heavy PATK (and up to 5,000 PDEF/MDEF in top scaling).',
      'In dungeon VH scaling, Fire / Flame Forging stacks Ice/Water Resist Up — Ice or Water Resist Down (weapon or Breach Materia) is mandatory to deal weakness damage.',
    ],
    storyPartyTip:
      'Pair Angeal\'s defensive buffs with Sephiroth\'s high-potency elemental or neutral C. Abilities and keep Cure Materia on both if tackling Story Party without a dedicated Healer.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-cursed-demon-masamune'],
    linkedAchievementIds: ['ach-58', 'ach-59'],
    bossQuickCards: [
      {
        bossId: 'boss-cursed-demon-masamune',
        bossName: 'Cursed Demon Masamune',
        weakness: 'Ice (+100%), Water (+100%)',
        immuneOrResist: 'Fire (80% Resist) · Up to 5,000 PDEF/MDEF in VH',
        mustBreakSigil: '△ Triangle (Igara VH)',
        staggerOrDebuffTrigger: 'Ice or Water Resist Down (mandatory vs. Fire/Flame Forging) + PATK Down',
        killMoveWarning: 'Heavy physical slashes + Great Pain — keep Angeal PDEF Up active!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs2-03',
    saga: 'fs2',
    sagaLabel: 'The First Soldier Ep. II',
    chapterNumber: 3,
    title: 'The Arduous Path to the Blade',
    releaseDate: 'Apr 16, 2025',
    summary:
      'Inside Hodono Temple, spirits bewitch Young Sephiroth into coveting the blade Masamune while Young Angeal resists the mental pull through memories of the Buster Sword.',
    objectives: [
      'Advance through Hodono Temple and defeat Spirit Demon Masamune.',
      'Finish the Episode II Chapter 3 Extra Section.',
    ],
    sigilPriority: 'Spirit Demon Masamune: no archived fixed story sigil (pack ◯ / △ / ✕ Ruin coverage)',
    tacticalChecklist: [
      'Weak Ice (+100%) & Water (+100%), resists Fire (80%), with 4x higher PATK than MATK (100 PDEF / 100 MDEF).',
      'Keep Angeal\'s party PDEF Up active, pack status Esuna for Hodono Temple spectral debuffs, and time Defense Stance manually.',
    ],
    storyPartyTip:
      'Carry status Esuna and Defense Stance timing for Hodono Temple\'s spectral debuffs.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-spirit-demon-masamune'],
    linkedAchievementIds: ['ach-60', 'ach-61'],
    bossQuickCards: [
      {
        bossId: 'boss-spirit-demon-masamune',
        bossName: 'Spirit Demon Masamune',
        weakness: 'Ice (+100%), Water (+100%)',
        immuneOrResist: 'Fire (80% Resist) · 4x higher PATK than MATK',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Ice/Water DPS + PATK Down + Angeal party PDEF Up',
        killMoveWarning: 'Hodono Temple spectral debuffs — pack status Esuna + Defense Stance!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs2-04',
    saga: 'fs2',
    sagaLabel: 'The First Soldier Ep. II',
    chapterNumber: 4,
    title: 'Making a Choice',
    releaseDate: 'Jun 11, 2025',
    summary:
      'Tracked under Steam Achievement Making a Choice (wiki/JP release table: The Ultimate Trial): entering the palace gardens and Umbral Void, Igara\'s spirits force Sephiroth through a cruel trial involving illusory comrades before the battle against Blighted Spirit.',
    objectives: [
      'Clear the Umbral Void trials and defeat Blighted Spirit.',
      'Complete the Episode II Chapter 4 Extra Section.',
    ],
    sigilPriority: 'Blighted Spirit: no archived fixed story sigil (pack ◯ / △ / ✕ Ruin coverage)',
    tacticalChecklist: [
      'Blighted Spirit is Neutral with balanced 300 PDEF / 300 MDEF and equal PATK/MATK.',
      'Prioritize reliable PDEF/MDEF Down and your highest-OB Non-Elemental weapons over elemental Materia.',
    ],
    storyPartyTip:
      'Blighted Spirit has a neutral affinity profile; bring reliable DEF Down and high-OB weapons rather than chasing an elemental weakness.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-blighted-spirit'],
    linkedAchievementIds: ['ach-62', 'ach-63'],
    bossQuickCards: [
      {
        bossId: 'boss-blighted-spirit',
        bossName: 'Blighted Spirit',
        weakness: 'Neutral (300 PDEF / 300 MDEF)',
        immuneOrResist: 'Balanced PATK & MATK output',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'PDEF/MDEF Down + highest-OB Non-Elemental carries',
        killMoveWarning: 'Steady Umbral Void pressure — sustain HP with Angeal & Cure!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs2-05',
    saga: 'fs2',
    sagaLabel: 'The First Soldier Ep. II',
    chapterNumber: 5,
    title: 'The Supreme Trial',
    releaseDate: 'Oct 15, 2025',
    summary:
      'Pushing through the crimson corridors of Igara Sei Palace, Sephiroth relives the tribunal and defection of Glenn, Matt, and Lucia as spectral guardians close in.',
    objectives: [
      'Battle through the Igara Sei Palace spirit encounters.',
      'Complete Episode II Chapter 5 (no Chapter 5 Extra Steam Achievement).',
    ],
    sigilPriority: 'Igara Sei Palace Waves: no archived fixed story sigil (pack ◯ / △ / ✕ Ruin coverage)',
    tacticalChecklist: [
      'Neutral multi-wave spirit gauntlet — sustain HP across consecutive waves with Cure Materia / AoE healing on Angeal and Sephiroth.',
      'No Chapter 5 Extra Steam Achievement exists; clearing the main arc completes the chapter milestone.',
    ],
    storyPartyTip:
      'Stock AoE healing or strong self-sustain on Sephiroth and Angeal so consecutive palace waves never drain your HP before the final wave.',
    scopes: ['story-campaign', 'steam-achievement'],
    linkedBossIds: ['boss-blighted-spirit'],
    linkedAchievementIds: ['ach-64'],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Replayable at 0 Stamina for Story Party First-Clear Blue Crystals (Steam Achievements retired at Oct 6, 2026 shutdown).',
  },
  {
    id: 'story-fs2-06',
    saga: 'fs2',
    sagaLabel: 'The First Soldier Ep. II',
    chapterNumber: 6,
    title: 'Masamune',
    spoilerSafeTitle: 'First Soldier Ep. II Chapter 6 — Episode II Finale',
    releaseDate: 'Oct 15, 2025',
    summary:
      'Young Sephiroth claims the legendary blade Masamune after defeating Shadow Sephiroth alongside an illusory Angeal and Revenant Mother Alissa, before a haunting epilogue reveals the true nature of Igara\'s illusions.',
    objectives: [
      'Defeat Shadow Sephiroth and the illusory Angeal inside the sanctum.',
      'Overcome Revenant Mother Alissa to conclude Episode II.',
      'Clear the Episode II Chapter 6 Extra Section to complete all 11 Episode II Steam Achievements.',
    ],
    sigilPriority: 'Finale Gauntlet: pack ◯ / △ / ✕ Ruin + manual Defense Stance',
    tacticalChecklist: [
      'Stage 1 (Shadow Sephiroth & Shadow Angeal): Neutral duo — burn Shadow Sephiroth (100 PDEF/MDEF) before Shadow Angeal (200 PDEF/MDEF).',
      'Stage 2 (Revenant Mother Alissa): Neutral finale with 500 PDEF / 500 MDEF — layer Angeal PDEF Up, PATK/MATK Down, DEF Down, and manual Defense Stance.',
    ],
    storyPartyTip:
      'Bring a full defense setup (Angeal PDEF Up + MATK/PATK Down) and manual Defense Stance for the two-stage finale gauntlet.',
    warningBanner:
      'Permanent vs. Limited-Time Note: THE FIRST SOLDIER: Episode - Three Ex-SOLDIERs (Oct 1–29, 2025, set in 1999 with boss Gallonbaloir Patres) remained a limited-time Seasonal Story event and was never converted into a permanent Story Mode chapter.',
    scopes: ['story-campaign', 'steam-achievement', 'archival-note'],
    linkedBossIds: ['boss-shadow-sephiroth', 'boss-revenant-mother-alissa'],
    linkedAchievementIds: ['ach-65', 'ach-66'],
    bossQuickCards: [
      {
        bossId: 'boss-revenant-mother-alissa',
        bossName: 'Revenant Mother Alissa',
        spoilerSafeBossName: 'Episode II Final Boss',
        weakness: 'Neutral (500 PDEF / 500 MDEF)',
        immuneOrResist: 'High balanced defenses (500 PDEF / 500 MDEF)',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Angeal PDEF Up + PATK/MATK Down + DEF Down',
        killMoveWarning: 'Two-stage finale gauntlet — hold manual Defense Stance!',
      },
    ],
    recoveryStatus: 'story-replay',
    recoveryNote:
      'Permanent Story Finale (Three Ex-SOLDIERs Oct 2025 seasonal event remained permanently retired).',
  },

  // =========================================================================
  // ADVENT CHILDREN EC EDITION (1 Permanent Arc — Converted from Seasonal Event)
  // =========================================================================
  {
    id: 'story-ac-01',
    saga: 'ac',
    sagaLabel: 'Advent Children EC Edition',
    chapterNumber: 1,
    title: 'Two Years Later',
    spoilerSafeTitle: 'Advent Children EC Edition — Post-FFVII Arc',
    releaseDate: 'Sep 6, 2025 (Permanent Oct 2025)',
    summary:
      'Two years after Meteorfall, Geostigma afflicts Edge while Kadaj, Loz, and Yazoo summon Bahamut SIN and trigger a fateful rematch against Sephiroth.',
    objectives: [
      'Battle Bahamut SIN in Edge and complete the climactic showdown against Sephiroth.',
      'Clear Remembrance of Joy and Pain to unlock Sephiroth (Original) as a playable character.',
    ],
    sigilPriority: 'Bahamut SIN & Sephiroth: pack ◇ Diamond / ◯ / △ / ✕ coverage',
    tacticalChecklist: [
      'Bahamut SIN (up to 2,000 PDEF/MDEF) and Sephiroth (100 PDEF/MDEF) are both Neutral DPS checks — layer PDEF/MDEF Down + AoE MDEF/PDEF Up.',
      'Clearing Remembrance of Joy and Pain unlocks Sephiroth (Original), who cannot share gear, weapons, or Solo party slots with Young Sephiroth.',
    ],
    storyPartyTip:
      'Both Bahamut SIN and Sephiroth are neutral DPS checks; prioritize AoE MDEF/PDEF buffs and strong non-elemental carries.',
    warningBanner:
      'Permanent Event Conversion & Roster Lock: Debuted as a limited-time 2nd Anniversary Seasonal Story (Sep 6 – Oct 22, 2025) before converting to permanent Story Mode (retaining clear status without re-issuing First Clear rewards). Sephiroth (Original) cannot share weapons, gear, or party slots with Young Sephiroth, and this campaign carries no Steam Achievements.',
    unlocks: 'Sephiroth (Original) Playable Character (clear Remembrance of Joy and Pain)',
    scopes: ['story-campaign', 'progression-warning', 'archival-note'],
    linkedBossIds: ['boss-bahamut-sin', 'boss-sephiroth-story'],
    linkedAchievementIds: [],
    bossQuickCards: [
      {
        bossId: 'boss-bahamut-sin',
        bossName: 'Bahamut SIN',
        weakness: 'Neutral (Non-Elemental)',
        immuneOrResist: 'Up to 2,000 PDEF / 2,000 MDEF wall',
        mustBreakSigil: '◇ Diamond / ◯ / △ / ✕ coverage',
        keyReward: 'Unlocks Sephiroth (Original) via Remembrance of Joy and Pain',
        staggerOrDebuffTrigger: 'PDEF/MDEF Down + AoE MDEF/PDEF Up',
        killMoveWarning: 'High-potency neutral flare bursts — shift to Defense Stance!',
      },
    ],
    preCutoffGate: {
      gateId: 'gate-ac-01-roster-lock',
      title: 'Archival Roster-Lock Gate — Advent Children Dual-Attacker Separation Checklist',
      cutoffSummary:
        'Historical Ver. 4.0.10 roster-separation checklist (live servers closed Oct 6, 2026) — review the permanent weapon, gear, Unknown Memory, and Solo formation lock:',
      safeSummary:
        'Safe to Advance (Archive Checklist Clear) — Dual-Attacker separation rules and Advent Children arc reviewed.',
      recoveryStatus: 'converted-seasonal',
      requiredItems: [
        {
          id: 'wp-lb-tracking',
          kind: 'watchpoint',
          label: 'Review Sephiroth (Original) vs. Young Sephiroth Separation Rules',
          detail: 'Cannot share exclusive weapons/gear or Solo party slots; Role Stream uses Unknown Memories.',
        },
        {
          id: 'story-ac-01',
          kind: 'trackable',
          label: 'Advent Children EC Edition Cleared (Remembrance of Joy and Pain)',
          detail: 'Unlocked Sephiroth (Original) as a permanent playable character.',
        },
      ],
    },
    recoveryStatus: 'converted-seasonal',
    recoveryNote:
      'Converted Seasonal Story -> Permanent 0-Stamina Mode (kept event clears without re-issuing First Clear rewards; 0 Steam Achievements).',
  },

  // =========================================================================
  // DIRGE OF CERBERUS EC EDITION (3 Permanent Parts — Converted from Seasonal Events)
  // =========================================================================
  {
    id: 'story-doc-01',
    saga: 'doc',
    sagaLabel: 'Dirge of Cerberus EC Edition',
    chapterNumber: 1,
    title: 'Arising Crisis',
    releaseDate: 'Jan 28, 2026 (Permanent Mar 2026)',
    summary:
      'Covering Dirge of Cerberus Chapters 1–6, Deepground soldiers attack Kalm during the festival; Vincent teams up with Shelke and the WRO while clashing with Azul and encountering Rosso in story cutscenes (Rosso has no playable boss battle in Ever Crisis’s Dirge of Cerberus story).',
    objectives: [
      'Repel Deepground forces in Kalm and follow Vincent\'s alliance with the WRO.',
      'Defeat Azul the Cerulean / Arch Azul and watch the Shinra Manor confrontation with Rosso (cutscene-only in Story Mode).',
    ],
    sigilPriority: 'Arch Azul: pack ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'Arch Azul is weak Wind (+100%, 100 PDEF / 100 MDEF) — Vincent\'s Shortbarrel or Aero/Aero Blow clears the fight quickly.',
      'Rosso’s Shinra Manor confrontation resolves in a story cutscene with no playable boss battle in Story Mode, so build Vincent for Arch Azul and Deepground troop waves.',
    ],
    storyPartyTip:
      'Invest in Vincent\'s Shortbarrel (Wind) alongside Galian Roar or S1976C (AoE MATK Down) before tackling Story Party sections so his solo/duo segments and Arch Azul stay smooth. Rosso is cutscene-only across Ever Crisis’s Dirge of Cerberus Story Mode.',
    warningBanner:
      'Permanent Event Conversion: Parts 1–3 debuted as limited-time Seasonal Story events (Jan–Jun 2026) before converting into permanent Story Mode without re-awarding First Clear rewards or adding Steam Achievements.',
    scopes: ['story-campaign', 'archival-note'],
    linkedBossIds: ['boss-arch-azul'],
    linkedAchievementIds: [],
    bossQuickCards: [
      {
        bossId: 'boss-arch-azul',
        bossName: 'Arch Azul',
        weakness: 'Wind (+100%)',
        immuneOrResist: '100 PDEF / 100 MDEF',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'Vincent Shortbarrel / Aero Blow + Galian Roar MATK/PATK Down',
        killMoveWarning: 'Pair Wind DPS with party PDEF Up for Vincent\'s solo/duo stretches!',
      },
    ],
    recoveryStatus: 'converted-seasonal',
    recoveryNote:
      'Converted Seasonal Story -> Permanent 0-Stamina Mode (0 Steam Achievements; service closed Oct 6, 2026).',
  },
  {
    id: 'story-doc-02',
    saga: 'doc',
    sagaLabel: 'Dirge of Cerberus EC Edition',
    chapterNumber: 2,
    title: 'Breaking Chains',
    releaseDate: 'Mar 25, 2026 (Permanent Apr 2026)',
    summary:
      'Covering Dirge of Cerberus Chapters 6–10, the WRO assaults Deepground headquarters beneath Midgar as Vincent confronts Nero the Sable while deciphering Grimoire\'s secret reports (Rosso has no playable boss battle in Ever Crisis’s Dirge of Cerberus story).',
    objectives: [
      'Breach Deepground headquarters alongside Reeve\'s WRO assault.',
      'Defeat Nero the Sable to reach the final sanctum (Rosso’s scenes are cutscene-only in Story Mode).',
    ],
    sigilPriority: 'Nero the Sable: pack ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'Rosso has no playable boss battle in Ever Crisis’s Dirge of Cerberus Story Mode, so build Part 2 specifically around Nero the Sable.',
      'Nero the Sable is Neutral with heavy 2,000 PDEF / 2,000 MDEF and 4x higher PATK — stack PDEF/MDEF Down, PATK Down, party PDEF Up, and sustained AoE healing.',
    ],
    storyPartyTip:
      'Because Rosso is cutscene-only in Ever Crisis’s Dirge of Cerberus Story Mode, optimize Part 2 for Nero the Sable (neutral affinities, heavy 2,000 PDEF / 2,000 MDEF, high PATK — bring DEF Down, PATK Down, party PDEF Up, and sustained healing).',
    scopes: ['story-campaign', 'archival-note'],
    linkedBossIds: ['boss-nero'],
    linkedAchievementIds: [],
    bossQuickCards: [
      {
        bossId: 'boss-nero',
        bossName: 'Nero the Sable',
        spoilerSafeBossName: 'Deepground Sable Commander',
        weakness: 'Neutral (2,000 PDEF / 2,000 MDEF)',
        immuneOrResist: '4x higher PATK than MATK',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'PDEF/MDEF Down + PATK Down + sustained AoE healing',
        killMoveWarning: 'High 2,000 DEF wall & heavy physical combos — layer Party PDEF Up!',
      },
    ],
    recoveryStatus: 'converted-seasonal',
    recoveryNote:
      'Converted Seasonal Story -> Permanent 0-Stamina Mode (0 Steam Achievements; service closed Oct 6, 2026).',
  },
  {
    id: 'story-doc-03',
    saga: 'doc',
    sagaLabel: 'Dirge of Cerberus EC Edition',
    chapterNumber: 3,
    title: 'Chaos Collides',
    spoilerSafeTitle: 'Dirge of Cerberus Part 3 — Deepground Finale',
    releaseDate: 'May 27, 2026 (Permanent Jun 2026)',
    summary:
      'Covering Dirge of Cerberus Chapter 10 through the finale, Vincent unleashes Chaos to defeat playable final boss Weiss the Immaculate Lv. 35 before the Omega Weapon ending plays as a full-motion cutscene (no playable Omega Weapon boss battle in Story Mode).',
    objectives: [
      'Defeat playable final boss Weiss the Immaculate Lv. 35 inside the Mako Reactor 0 core.',
      'Watch the Omega Weapon cutscene finale to complete the Dirge of Cerberus EC Edition story arc (no playable Omega Weapon battle in Story Mode).',
    ],
    sigilPriority: 'Weiss the Immaculate: pack ◯ / △ / ✕ Ruin coverage',
    tacticalChecklist: [
      'Weiss the Immaculate Lv. 35 is the playable Dirge of Cerberus story finale (White Stance / Immaculate End; Neutral with 1,000 PDEF / 1,000 MDEF and 4x higher PATK) — pair PDEF/PATK Down and party PDEF Up with Vincent\'s Chaos Rampage (LB3).',
      'Omega Weapon has no playable boss battle in Ever Crisis Story Mode — defeating Weiss the Immaculate Lv. 35 flows directly into the ending cutscene.',
    ],
    storyPartyTip:
      'Weiss the Immaculate Lv. 35 is the final playable boss of the Dirge of Cerberus story arc (neutral with 1,000 PDEF / 1,000 MDEF and high PATK — watch White Stance and Immaculate End with PATK/PDEF Down, party PDEF Up, Vincent\'s Chaos Rampage LB3, and an AoE Healer). Omega Weapon resolves strictly in the ending cutscene.',
    scopes: ['story-campaign', 'archival-note'],
    linkedBossIds: ['boss-weiss'],
    linkedAchievementIds: [],
    bossQuickCards: [
      {
        bossId: 'boss-weiss',
        bossName: 'Weiss the Immaculate',
        spoilerSafeBossName: 'Deepground Final Commander',
        weakness: 'Neutral (1,000 PDEF / 1,000 MDEF)',
        immuneOrResist: '4x higher PATK than MATK',
        mustBreakSigil: '◯ / △ / ✕ Ruin coverage',
        staggerOrDebuffTrigger: 'PATK Down + PDEF Down + Vincent Chaos Rampage LB3',
        killMoveWarning: 'Fast physical combos — layer Party PDEF Up + Defense Stance!',
      },
    ],
    recoveryStatus: 'converted-seasonal',
    recoveryNote:
      'Converted Seasonal Story -> Permanent 0-Stamina Mode (0 Steam Achievements; service closed Oct 6, 2026).',
  },

  // =========================================================================
  // BEFORE CRISIS EC EDITION (3 Permanent Chapters — Complete)
  // =========================================================================
  {
    id: 'story-bc-01',
    saga: 'bc',
    sagaLabel: 'Before Crisis EC Edition',
    chapterNumber: 1,
    title: 'Turks Business',
    releaseDate: 'Jul 8, 2026',
    summary:
      'Turks rookies Aphromia and Rodd serve under Director Verdot against founding Avalanche leaders Elfe, Fuhito, and Shears, crossing paths with Sephiroth, Cloud, and Zack before Verdot is reassigned.',
    objectives: [
      'Follow Aphromia and Rodd through the early Shinra vs. Avalanche operations.',
      'Confront Fuhito\'s Raven forces and complete Chapter 1.',
    ],
    sigilPriority: 'Pack ◯ / △ / ✕ Ruin coverage for early Turks vs. Avalanche troop stages',
    tacticalChecklist: [
      'Use Free Party with a high-OB Neutral Attacker, dedicated AoE Healer, and ATK/DEF debuffer across the early Turks vs. Avalanche stages.',
      'Shift manually to Defense Stance before telegraphed enemy bursts and keep party HP topped up across Raven waves.',
    ],
    storyPartyTip:
      'Before Crisis Chapter 1 consists of early Turks vs. Avalanche story encounters (Fuhito does not have a playable boss battle in this story arc). Use Free Party with a high-OB neutral Attacker, AoE Healer, and DEF/ATK debuffer.',
    warningBanner:
      'Final Archival Campaign (No Steam Achievements): Before Crisis Chapters 1–3 released between July 8 and August 26, 2026 after the End of Service notice to conclude the full Compilation story, and did not add Steam Achievements.',
    scopes: ['story-campaign', 'archival-note'],
    linkedBossIds: [],
    linkedAchievementIds: [],
    recoveryStatus: 'eos-archived',
    recoveryNote: 'Final Archival Story Campaign (Jul 2026; 0 Steam Achievements; service closed Oct 6, 2026).',
  },
  {
    id: 'story-bc-02',
    saga: 'bc',
    sagaLabel: 'Before Crisis EC Edition',
    chapterNumber: 2,
    title: 'Turks Offensive',
    spoilerSafeTitle: 'Before Crisis Chapter 2 — Turks Offensive',
    releaseDate: 'Aug 5, 2026',
    summary:
      'Verdot returns to protect Aerith across Nibelheim, Wutai, Rocket Town, and Corel Reactor before Rufus is revealed as the traitor and Elfe is uncovered as Verdot\'s daughter carrying embedded Summon Materia.',
    objectives: [
      'Complete the Turks defense operations across Nibelheim, Wutai, Rocket Town, and Corel.',
      'Follow the story confrontations with Fuhito (no playable Fuhito boss battle in Story Mode) and witness Tseng succeed Verdot as Director.',
    ],
    sigilPriority: 'Pack ◯ / △ / ✕ Ruin coverage for multi-location Raven skirmishes',
    tacticalChecklist: [
      'Carry high-OB Non-Elemental DPS, PDEF/MDEF Down, PATK/MATK Down, and steady AoE healing across back-to-back multi-location Raven waves.',
      'Fuhito’s confrontations play out in story dialogue with no playable boss battle in Story Mode, so build for sustained multi-wave clears.',
    ],
    storyPartyTip:
      'Fuhito has no playable boss battle in Ever Crisis’s Before Crisis Story Mode. Pack versatile non-elemental high-OB DPS, PDEF/MDEF Down, ATK Down, and AoE healing for the multi-location skirmishes against Raven forces.',
    scopes: ['story-campaign', 'archival-note'],
    linkedBossIds: [],
    linkedAchievementIds: [],
    recoveryStatus: 'eos-archived',
    recoveryNote: 'Final Archival Story Campaign (Aug 2026; 0 Steam Achievements; service closed Oct 6, 2026).',
  },
  {
    id: 'story-bc-03',
    saga: 'bc',
    sagaLabel: 'Before Crisis EC Edition',
    chapterNumber: 3,
    title: 'Turks Encirclement',
    spoilerSafeTitle: 'Before Crisis Chapter 3 — Final Chapter',
    releaseDate: 'Aug 26, 2026',
    summary:
      'Awakening from a three-year coma, Aphromia and the Turks defy Shinra to save Verdot and Elfe; Fuhito and Zirconiade are resolved via story cutscenes (2D illustration and Lifestream orb sequence, with no playable Fuhito or Zirconiade boss battles in Story Mode) bridging directly into FFVII\'s Mako Reactor 1 bombing and Meteorfall.',
    objectives: [
      'Break Shinra\'s encirclement through the final Turks stages (Fuhito collapses in story dialogue with no playable Story Mode boss battle).',
      'Watch the Zirconiade story cutscene finale (2D illustration and orb sequence; no playable Zirconiade boss battle in Story Mode) to conclude Before Crisis EC Edition.',
    ],
    sigilPriority: 'Pack ◯ / △ / ✕ Ruin coverage for the final Turks encirclement stages',
    tacticalChecklist: [
      'Deploy a balanced Free Party trio (high-OB Neutral DPS + AoE Healer + PDEF/MDEF & ATK Down) for the final Turks encirclement stages.',
      'Neither Fuhito nor Zirconiade has a playable boss battle in Ever Crisis Story Mode Chapter 3 — both resolve in dialogue and the 2D illustration / Lifestream orb cutscene.',
    ],
    storyPartyTip:
      'Fuhito and Zirconiade are cutscene-only in Ever Crisis Before Crisis Story Mode (no playable boss battles). Run a balanced high-OB Free Party trio for the final Turks encirclement skirmishes leading into the ending.',
    scopes: ['story-campaign', 'archival-note'],
    linkedBossIds: [],
    linkedAchievementIds: [],
    recoveryStatus: 'eos-archived',
    recoveryNote: 'Final Archival Story Campaign (Aug 26, 2026; 0 Steam Achievements; service closed Oct 6, 2026).',
  },
];

export const CHARACTER_QUESTS: readonly CharacterQuestEntry[] = [
  {
    id: 'cq-01',
    character: 'Cloud',
    title: 'Memories Anew',
    releaseDate: 'Sep 7, 2023',
    summary:
      'A permanent solo character side story following Cloud\'s reflections in Midgar, offering zero-stamina narrative battles tailored to Cloud.',
    rewards: 'First Clear Blue Crystals, Character Memories, and Swordsman\'s Shield Highwind Relic milestone progress.',
    scopes: ['story-campaign'],
    recoveryStatus: 'story-replay',
    recoveryNote: 'Permanent 0-Stamina Solo Story — feeds Swordsman\'s Shield Highwind Relic.',
  },
  {
    id: 'cq-02',
    character: 'Tifa',
    title: 'A Fated Encounter',
    releaseDate: 'Sep 7, 2023',
    summary:
      'A permanent solo character side story highlighting Tifa\'s life in Sector 7 before the events of the Sector 1 reactor mission.',
    rewards: 'First Clear Blue Crystals, Character Memories, and Swordsman\'s Shield Highwind Relic milestone progress.',
    scopes: ['story-campaign'],
    recoveryStatus: 'story-replay',
    recoveryNote: 'Permanent 0-Stamina Solo Story — feeds Swordsman\'s Shield Highwind Relic.',
  },
  {
    id: 'cq-03',
    character: 'Aerith',
    title: 'A Dream Picnic',
    releaseDate: 'Sep 7, 2023',
    summary:
      'A permanent solo character side story centered on Aerith\'s quiet moments in the Sector 5 Slums and church.',
    rewards: 'First Clear Blue Crystals, Character Memories, and Swordsman\'s Shield Highwind Relic milestone progress.',
    scopes: ['story-campaign'],
    recoveryStatus: 'story-replay',
    recoveryNote: 'Permanent 0-Stamina Solo Story — feeds Swordsman\'s Shield Highwind Relic.',
  },
  {
    id: 'cq-04',
    character: 'Barret',
    title: 'A Dad\'s Struggles',
    releaseDate: 'Dec 21, 2023',
    summary:
      'A permanent solo character side story showcasing Barret balancing Avalanche duties with caring for Marlene in Sector 7.',
    rewards: 'First Clear Blue Crystals, Character Memories, and Swordsman\'s Shield Highwind Relic milestone progress.',
    scopes: ['story-campaign'],
    recoveryStatus: 'story-replay',
    recoveryNote: 'Permanent 0-Stamina Solo Story — feeds Swordsman\'s Shield Highwind Relic.',
  },
  {
    id: 'cq-05',
    character: 'Zack',
    title: 'My Hero',
    releaseDate: 'Jun 1, 2026',
    summary:
      'The fifth and final permanent Character Quest, revisiting Zack\'s SOLDIER ideals and mentorship prior to the final months of service.',
    rewards: 'First Clear Blue Crystals, Character Memories, and Swordsman\'s Shield Highwind Relic milestone progress.',
    scopes: ['story-campaign'],
    recoveryStatus: 'story-replay',
    recoveryNote: 'Permanent 0-Stamina Solo Story — feeds Swordsman\'s Shield Highwind Relic.',
  },
];

const STANDARD_PHYS_BOOSTS =
  'Lv. 100 Max Statstream: +6,024 HP / +601 PATK / +587 MATK / +586 HEAL (1,880 Memories + 520 Noble Memories + 5,546 Power / 5,552 Magic / 5,552 Healing Pieces).';
const STANDARD_HEAL_BOOSTS =
  'Lv. 100 Max Statstream: +5,974 HP / +586 PATK / +601 MATK / +601 HEAL (1,880 Memories + 520 Noble Memories + 5,546 Power / 5,552 Magic / 5,552 Healing Pieces).';
const ATTACKER_OVERSPEED =
  'Reduces C. Ability ATB cost by 1 and boosts PATK/MATK. Role Stream (29 nodes; 150 Role + 40 Role Noble Memories): -6% O. Charge, +10% all 6 Elem. Potency, +1,500 HP, +300 PATK, +300 MATK.';
const TANK_OVERSPEED =
  'Reduces C. Ability ATB cost by 1 and boosts PDEF/MDEF. Role Stream (29 nodes; 150 Role + 40 Role Noble Memories): -6% O. Charge, +20% all 6 Elem. Resistance, +1,500 HP, +18 PDEF, +18 MDEF.';
const HEALER_OVERSPEED =
  'Reduces C. Ability ATB cost by 1 and boosts Healing Potency. Role Stream (29 nodes; 150 Role + 40 Role Noble Memories): -6% O. Charge, +18% Single Heal, +9% Group Heal, +1,500 HP, +180 HEAL.';

export const PLAYABLE_CHARACTERS: readonly PlayableCharacterEntry[] = [
  {
    id: 'char-01',
    name: 'Cloud',
    origin: 'Final Fantasy VII',
    role: 'Attacker',
    overspeedSummary: ATTACKER_OVERSPEED,
    lb1: 'Cross-Slash (Charge Speed 1800 — default)',
    lb2: 'Blade Beam (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Low-Grade Steel)',
    lb3: 'Climhazzard (Charge Speed 900 — raise LB1 to Lv. 2)',
    lb4: 'Omnislash (Charge Speed 7000, Max Lv. 1 — clear FFVII Ch. 13 Main Section 3 EP3)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Starter roster (Sep 7, 2023). Noble Memories farmed in The Amber Tower.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-02',
    name: 'Barret',
    origin: 'Final Fantasy VII',
    role: 'Tank',
    overspeedSummary: TANK_OVERSPEED,
    lb1: 'Grenade Bomb (Charge Speed 1800 — default)',
    lb2: 'Mindblow (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Low-Grade Steel)',
    lb3: 'Satellite Beam (Charge Speed 900 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Starter roster (Sep 7, 2023). Noble Memories farmed in The Amber Tower.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-03',
    name: 'Tifa',
    origin: 'Final Fantasy VII',
    role: 'Attacker',
    overspeedSummary: ATTACKER_OVERSPEED,
    lb1: 'Somersault (Charge Speed 800 — default)',
    lb2: 'Waterkick (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Rose Gold)',
    lb3: 'Dolphin Blow (Charge Speed 900 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Starter roster (Sep 7, 2023). Noble Memories farmed in The Amber Tower.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-04',
    name: 'Aerith',
    origin: 'Final Fantasy VII',
    role: 'Healer',
    overspeedSummary: HEALER_OVERSPEED,
    lb1: 'Healing Wind (Charge Speed 1800 — default)',
    lb2: 'Seal Evil (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Electrum)',
    lb3: 'Breath of the Earth (Charge Speed 1200 — raise LB1 to Lv. 2; premier debuff cleanse)',
    streamNodes: 442,
    statBoostSummary: STANDARD_HEAL_BOOSTS,
    unlockNote: 'Starter roster (Sep 7, 2023). Noble Memories farmed in The Cerulean and The Golden Towers.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-05',
    name: 'Red XIII',
    origin: 'Final Fantasy VII',
    role: 'Healer',
    overspeedSummary: HEALER_OVERSPEED,
    lb1: 'Sled Fang (Charge Speed 800 — default)',
    lb2: 'Lunatic High (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Electrum)',
    lb3: 'Stardust Ray (Charge Speed 1200 — raise LB1 to Lv. 2; strips boss buffs)',
    streamNodes: 442,
    statBoostSummary: STANDARD_HEAL_BOOSTS,
    unlockNote: 'Starter roster (Sep 7, 2023). Noble Memories farmed in The Amber and The Azure Towers.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-06',
    name: 'Yuffie',
    origin: 'Final Fantasy VII',
    role: 'Attacker',
    overspeedSummary: ATTACKER_OVERSPEED,
    lb1: 'Bloodfest (Charge Speed 1800 — default)',
    lb2: 'Clear Tranquil (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Low-Grade Steel)',
    lb3: 'Landscaper (Charge Speed 900 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Added Jan 2024 (FFVII Ch. 5). Noble Memories farmed in The Cerulean and The Peridot Towers.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-07',
    name: 'Cait Sith',
    origin: 'Final Fantasy VII',
    role: 'Supporter',
    overspeedSummary:
      'Reduces C. Ability ATB cost by 1, boosts PATK/MATK, and grants +1 Circle Sigil break. Role Stream (29 nodes; 150 Role + 40 Role Noble Memories): -6% O. Charge, +60% Buff & Debuff Duration, +1,500 HP, +300 PATK, +300 MATK.',
    lb1: 'Dice (Charge Speed 1800 — default)',
    lb2: 'Toy Box (Charge Speed 800 — 10 Memories, 10k Gil, 30 Rose Gold)',
    lb3: 'Moogle Dance (Charge Speed 800 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Added Apr 2024 (FFVII Ch. 6). Noble Memories farmed in The Cerulean Tower.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-08',
    name: 'Vincent',
    origin: 'Final Fantasy VII',
    role: 'Attacker',
    overspeedSummary: ATTACKER_OVERSPEED,
    lb1: 'Berserk Dance (Charge Speed 1800 — default)',
    lb2: 'Beast Flare (Charge Speed 4000 — 10 Memories, 10k Gil, 30 Low-Grade Steel)',
    lb3: 'Chaos Rampage (Charge Speed 4000 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Added Jul 2024 (FFVII Ch. 7). Noble Memories farmed in The Golden Tower.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-09',
    name: 'Cid',
    origin: 'Final Fantasy VII',
    role: 'Supporter',
    overspeedSummary:
      'Reduces C. Ability ATB cost by 1, boosts PATK/MATK, and grants +1 Cross Sigil break. Role Stream (29 nodes; 150 Role + 40 Role Noble Memories): -6% O. Charge, +60% Buff & Debuff Duration, +1,500 HP, +300 PATK, +300 MATK.',
    lb1: 'Boost Jump (Charge Speed 1800 — default)',
    lb2: 'Dynamite (Charge Speed 800 — 10 Memories, 10k Gil, 30 Rose Gold)',
    lb3: 'Hyper Jump (Charge Speed 1800 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Added Jan 15, 2025 (FFVII Ch. 8). Noble Memories farmed in The Peridot Tower.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-10',
    name: 'Zack',
    origin: 'Crisis Core -FFVII-',
    role: 'Attacker',
    overspeedSummary: ATTACKER_OVERSPEED,
    lb1: 'Slash Combo (Charge Speed 1800 — default)',
    lb2: 'Meteor Shots (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Rose Gold)',
    lb3: 'Apocalypse (Charge Speed 900 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Starter roster (Sep 7, 2023). Noble Memories farmed in The Cerulean and The Azure Towers.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-11',
    name: 'Glenn',
    origin: 'The First Soldier',
    role: 'Tank',
    overspeedSummary: TANK_OVERSPEED,
    lb1: 'Blazing Onslaught (Charge Speed 1800 — default)',
    lb2: 'Stage of Defeat (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Low-Grade Steel)',
    lb3: 'Hell on Wheels (Charge Speed 900 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Starter roster (Sep 7, 2023). Noble Memories farmed in The Emerald Tower.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-12',
    name: 'Matt',
    origin: 'The First Soldier',
    role: 'Healer',
    overspeedSummary: HEALER_OVERSPEED,
    lb1: 'Valiant Attempt (Charge Speed 1800 — default)',
    lb2: 'Gigantic Shield (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Electrum)',
    lb3: 'Vanquishing X (Charge Speed 1200 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_HEAL_BOOSTS,
    unlockNote: 'Starter roster (Sep 7, 2023). Noble Memories farmed in The Emerald and The Peridot Towers.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-13',
    name: 'Lucia',
    origin: 'The First Soldier',
    role: 'Supporter',
    overspeedSummary:
      'Reduces C. Ability ATB cost by 1, boosts PATK/MATK, and grants +1 Triangle Sigil break. Role Stream (29 nodes; 150 Role + 40 Role Noble Memories): -6% O. Charge, +60% Buff & Debuff Duration, +1,500 HP, +300 PATK, +300 MATK.',
    lb1: 'Queen\'s Shot (Charge Speed 1800 — default)',
    lb2: 'Cerulean Raven (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Rose Gold)',
    lb3: 'Cheering Shots (Charge Speed 800 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Starter roster (Sep 7, 2023). Noble Memories farmed in The Emerald and The Golden Towers.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-14',
    name: 'Sephiroth',
    origin: 'The First Soldier (Young Sephiroth)',
    role: 'Attacker',
    overspeedSummary: ATTACKER_OVERSPEED,
    lb1: 'Astral Gate (Charge Speed 1800 — default)',
    lb2: 'Ardent Flare (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Electrum)',
    lb3: 'Heliacal Rising (Charge Speed 1000 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Added Sep 28, 2023 (First Soldier Ep. I Ch. 5). Noble Memories farmed in The Emerald Tower.',
    specialRestriction:
      'Cannot be deployed in the same party as Sephiroth (Original), and exclusive weapons/gear are strictly separated.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-15',
    name: 'Angeal',
    origin: 'The First Soldier (Young Angeal)',
    role: 'Tank',
    overspeedSummary: TANK_OVERSPEED,
    lb1: 'Heavy Assault (Charge Speed 1800 — default)',
    lb2: 'Serit Arbores (Charge Speed 1800 — 10 Memories, 10k Gil, 30 Electrum)',
    lb3: 'Ad Astra (Charge Speed 800 — raise LB1 to Lv. 2)',
    streamNodes: 442,
    statBoostSummary: STANDARD_PHYS_BOOSTS,
    unlockNote: 'Added Oct 16, 2024 (First Soldier Ep. II Ch. 1). Noble Memories farmed in The Azure Tower.',
    scopes: ['story-campaign', 'endgame-permanent'],
  },
  {
    id: 'char-16',
    name: 'Sephiroth (Original)',
    spoilerSafeName: '2nd Anniversary Secret Character',
    origin: 'Advent Children EC Edition (2nd Anniversary)',
    role: 'Unknown',
    overspeedSummary:
      'Unknown Tuning (max 10s): Grants damage immunity (gauge drops 10% each time absorbed damage exceeds 30% of max HP), sets all C. Ability ATB costs to 1, and boosts self ATK. Innate unique R. Ability: Reprieve (once-per-battle revive at 25% HP + 10s Invincible). Role Stream (29 nodes; unlocked at Lv. 10; requires Unknown Memory & Unknown Noble Memory): -6% O. Charge, +10% all 6 Elem. Potency, +1,500 HP, +300 PATK, +300 MATK.',
    lb1: 'Octaslash (Charge Speed 900 — default)',
    lb2: 'None (exclusive single-LB kit)',
    lb3: 'None (exclusive single-LB kit)',
    streamNodes: 424,
    statBoostSummary:
      '424-node Lv. 100 Statstream yielding identical final totals (+6,024 HP / +601 PATK / +587 MATK / +586 HEAL; 1,880 Memories + 520 Noble Memories + 5,546 Power / 5,552 Magic / 5,552 Healing Pieces). Memories, Noble Memories, and Unknown Memories come from his Enhancement Event rather than Colosseum of the Chosen.',
    unlockNote: 'Added Sep 6/7, 2025 (with Masamune & Kotetsu 5-star launch gifts). Unlocked by clearing Remembrance of Joy and Pain in Advent Children EC Edition.',
    specialRestriction:
      'Cannot share exclusive weapons or gear with Young Sephiroth and cannot join the same Solo party formation (Co-op lifts the formation lock). Role Stream unlocks at Lv. 10.',
    scopes: ['story-campaign', 'endgame-permanent', 'progression-warning'],
  },
];
