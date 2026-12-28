# Final Fantasy VII: Ever Crisis — Campaign & Loadout Command Deck (`docs/SPEC.md`)

## 1. Archival Status & Scope
- **Title:** *Final Fantasy VII: Ever Crisis* (`VITE_GUIDE_SLUG=ff7-ever-crisis`)
- **Platforms Covered:** PC (Steam — 82 Official Achievements, App ID `2484110`) and Mobile (iOS / Android — in-game Achievements, Missions/Titles, Battle Badges; Square Enix Bridge cross-save rules).
- **Verified Live-Service State:** Square Enix permanently ended service across iOS, Android, and PC (Steam) on **October 6, 2026 (23:00 PDT) / October 7, 2026 (15:00 JST)** at **Ver. 4.0.10**, after completing all 7 Compilation Story Campaigns. No offline mode was released. This guide is an authoritative, complete **Ver. 4.0.10 Archival 100% Reference & Checklist** that preserves every permanent story chapter, summon, tower, dungeon, expedition, boss dossier, permanent weapon, materia synthesis recipe, exchange, and Steam achievement while explicitly distinguishing **permanent** systems from **limited/rotating** banners and events.

## 2. Bespoke Visual Identity — Shinra Temporal Holocron Command Deck
- **Palette:**
  - **Dark (default):** Temporal Indigo-Obsidian (`#070c18` canvas, `#0d1527` elevated deck card, `#142038` inset), paired with Command Stance polarity accents: **Attack Crimson/Amber** (`#f43f5e` / `#f59e0b`), **Defense Cerulean/Cyan** (`#38bdf8` / `#0ea5e9`), and **Lifestream Teal** (`#14b8a6`).
  - **Light:** Archive Blueprint Silver-Ivory (`#f2f5fa` canvas, `#ffffff` card, `#e7eef7` inset) with WCAG AA deep Crimson (`#be123c`), Cerulean (`#0369a1`), Amber (`#b45309`), and Teal (`#0f766e`).
- **Typography:** `Chakra Petch` (display/headers) + `Inter` (body) + `JetBrains Mono` (ATB, OB tiers, R. Ability math, sigils).
- **Navigation Shell:** Compact top utility bar (title, Archival Status pill, `Ctrl+K` Command Palette, Spoiler-Safe toggle, Dark/Light theme toggle, Backup/Restore, Cloud Sync) + horizontal segmented 7-station Holocron Command Ribbon (`C0`–`C6`) + in-view Multi-Timeline Saga Switcher inside `C1 Story Campaigns`.
- **Zero-Redirect Inline Walkthrough Dossiers:** Every Story Chapter card embeds collapsible inline dossiers for its verified **Boss Encounters** (weaknesses, resistances, sigils, debuff immunities, tactics), **Unlocks & Missable/Resource Alerts**, and **Mapped Steam Achievements** — never forcing the player to leave their chapter.

## 3. Interactive Tools & Validated Custom Inline SVGs
1. **Interactive R. Ability Sub-Weapon 50% Math Calculator** (`C5`): Computes exact per-slot floor-halving (`Math.floor(pts / 2)`) across the full 9-slot loadout — Main (`100%`), Offhand (`50%`), Ultimate Weapon (`100%`), 3 Sub-Weapons (`50%`), Main Gear (`100%`), and 2 Sub-Gear slots (`50%` each) — against the verified `1/5/15/25/35/45/55/65/80/100` level ladder, flagging rounding losses and truncated overflow points.
2. **3 Custom Inline SVGs** (strictly static, theme-token colored, verified at `1440×900`, `768×1024`, `390×844`):
   - `CommandStanceSigilSvg` — Attack vs. Defense Stance Gauge table & `◯ △ ✕ ◆` Sigil Break schematic.
   - `CompilationTimelineSvg` — 7-Saga Compilation chronology & story-gated system unlock flowchart.
   - `LoadoutAndOverboostSvg` — Equipment slot carry-over schematic + OB0 → OB1 → OB6 → OB10 → OB+20 milestone curve.

## 4. Trackable Schema & Cloud Sync Contract
- **Trackable Checklist IDs (`223` total, strictly `<= 500` Firestore rule cap):**
  - `42` Story Chapters (`story-ff7-01..13`, `story-cc-01..08`, `story-fs1-01..08`, `story-fs2-01..06`, `story-ac-01`, `story-doc-01..03`, `story-bc-01..03`)
  - `5` Character Quests (`cq-01..05`)
  - `16` Playable Characters (`char-01..16`)
  - `10` Permanent Summon Trials (`sum-01..10`)
  - `12` Battle Tower Milestones (`twr-mf-10`, `twr-mf-30`, `twr-mf-50`, `twr-mf-70`, `twr-mf-90`, `twr-mf-100`, `twr-col-01..06`)
  - `21` Permanent Crisis Dungeons (`cd-01..21`)
  - `14` Highwind Collection Relics (`hw-01..14`)
  - `21` Chocobo Expedition Regions (`cho-01..21`)
  - `82` Official Steam Achievements (`ach-01..82`)
- **Cloud Sync:** `/users/{userId}/guides/ff7-ever-crisis`, `schemaVersion: 2`, offline local-only fallback, Google + Email/Password Auth, 3-way conflict resolution (`Keep Local`, `Keep Cloud`, `Merge`), validated 1 MB JSON backup export/import, and hardened standalone `firestore.rules`.
- **Spoiler-Safe Mode:** ON by default, redacting late-game plot twists and spoiler bosses across all 7 Compilation sagas with global toggle + per-item click-to-reveal (`allowReveal`), never obscuring progression warnings or account-trap alerts.
