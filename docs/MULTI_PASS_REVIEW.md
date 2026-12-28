# Final Fantasy VII: Ever Crisis — 6-Persona Multi-Pass Review & Remediation Log

Every specialist review pass was executed independently via dedicated `reviewer` and `security-reviewer` subagents (`ECReviewFullStackPerf`, `ECReviewUxA11y`, `ECReviewCompletionist`, `ECReviewSecurity`). Every Critical, High, Medium, and Low finding was remediated and re-verified before browser QA and publishing.

---

## Pass Summary Matrix

| Pass | Specialist Role | Initial Findings | Remediation Status | Final Verdict |
| --- | --- | --- | --- | --- |
| 1 | Senior Full-Stack Developer | 1 High, 5 Medium, 2 Low | All 8 resolved | PASS |
| 2 | Principal UI/UX Designer | 2 High, 5 Medium, 1 Low | All 8 resolved | PASS |
| 3 | Veteran FF 100% Completionist & Fact-Checker | 2 Critical, 5 High, 4 Medium, 3 Low | All 14 resolved | PASS |
| 4 | Application Security Engineer | 0 Critical, 0 High, 0 Medium, 3 Low | All 3 resolved | PASS |
| 5 | Performance Engineer | 1 High, 4 Medium, 2 Low | All 7 resolved | PASS |
| 6 | QA & Accessibility Engineer | 2 High, 4 Medium, 2 Low | All 8 resolved | PASS |

---

## Pass 1 — Senior Full-Stack Developer & Pass 5 — Performance Engineer (`ECReviewFullStackPerf`)

- **[P1-H1 · High] Scope filter broken in `StoryCampaignsView`:** `visibleChapters` and `visibleCharQuests` fell through to `return hasUnfinished` / `return !checked[q.id]` even when `matchesScope(...)` returned `false`, and bypassed scope checks for `warningBanner` chapters.
  - **Fix:** Fixed `StoryCampaignsView.tsx` so `matchesScope(...)` always gates both chapters and character quests (unless explicitly `forcedVisibleId`), then applies `hideCompleted`.
- **[P1-M1 · Medium] `CommandPalette` focus restoration:** Closing via `Escape`, backdrop click, or close button did not restore focus cleanly to the invoking control, and selecting a result conflicted with `App.tsx` restoration.
  - **Fix:** Wired `lastTriggerRef` + `skipTriggerRestoreRef` + `inert` on `<main>` in `App.tsx` so close restores trigger focus while navigation hands off cleanly to the target anchor.
- **[P1-M2 · Medium] `SyncConflictModal` diff visibility & busy guard:** Modal omitted note and watchpoint conflict counts and allowed backdrop/`Escape` close mid-resolution; `signOut()` rejections were uncaught.
  - **Fix:** Added note/watchpoint diff counts, `closeBlocked={busy}` on `ModalShell`, and `try/catch` error surfacing in `SyncConflictModal.tsx` and `AuthSyncModal.tsx`.
- **[P1-M3 · Medium] `AchievementsArchiveView` deep-link visibility under `hideCompleted`:** Navigating to a completed achievement hid the target card.
  - **Fix:** Added `forcedVisibleId` override cleared on tab/filter toggles across `StoryCampaignsView`, `EndgameTrialsView`, `ExpeditionsRosterView`, and `AchievementsArchiveView`.
- **[P1-M4 · Medium] `CommandHubView` sub-tab routing & Character Quest bookmarking:** Hub buckets lacked exact `anchorId`/`saga` routing and `routeBookmark` did not cover `cq-01..05`.
  - **Fix:** Added `anchorId` to all 9 Hub buckets, extended `BOOKMARK_BY_ID` to include all `CHARACTER_QUESTS`, and hardened `isValidRouteBookmark` in `storage.ts`.
- **[P1-M5 / P5-H1..M4 · High/Medium] Chunk splitting & view re-render/re-indexing regressions:** Heavy views rebuilt lowercase search strings on every keystroke and `vite.config.ts` bundled React + Firebase + Lucide together.
  - **Fix:** Added `manualChunks` (`vendor`, `firebase`) in `vite.config.ts`, precomputed memoized folded search haystacks across all views, memoized `DeckCheckbox` + `ChapterCard` + `BestiaryCard`, and isolated `hideCompleted ? checked : null` dependencies so checking items when `hideCompleted === false` does not re-filter lists.
- **[P1-L1..L2 · Low] `useGuideProgress` timer cleanup & error fallback:** Verified `debounceTimerRef` cleanup on unmount and fallback error messaging in `formatAuthError`.

---

## Pass 2 — Principal UI/UX Designer & Pass 6 — QA & Accessibility Engineer (`ECReviewUxA11y`)

- **[P2-H1 / P6-H1 · High] WCAG AA contrast failures in Dark and Light themes:** Primary CTA buttons (`.deck-btn-primary`, `#14b8a6` + dark text / light-mode button), skip link, `.deck-inset` input borders (`2.82:1`), and `.deck-btn-danger` borders (`2.05:1`) failed WCAG AA 4.5:1 text / 3:1 UI-control contrast.
  - **Fix:** Darkened light-mode primary CTA to `#0f766e` (`#f8fafc` text, `>5.3:1`), lightened dark-mode `.deck-inset` / `.deck-control` / `.deck-btn-danger` borders above `3.2:1`, and lifted muted badge/label foregrounds in `src/index.css`.
- **[P2-H2 / P6-H2 · High] Desktop nav overflow at `1440px`, sticky-header anchor occlusion, & missing modal `inert`:** Top nav ribbon clipped/crowded at `1440px`, deep-linked anchors scrolled under the sticky header at `390px`/`768px`, and background content stayed tabbable while modals were open.
  - **Fix:** Compacted station nav spacing/wrapping for clean `1440px` fit, added `scroll-padding-top` responsive to viewport height in `src/index.css`, and applied `inert` + `aria-hidden` to background chrome whenever `isModalOpen` is true in `App.tsx`.
- **[P2-M1..M5 / P6-M1..M4 · Medium] SVG text/border clipping, ARIA roles, `Load More` focus handoff, & inline-style CSP:**
  - **Fix:** Widened `LoadoutAndOverboostSvg` (`viewBox="0 0 1000 300"`) and `CommandStanceSigilSvg` (`viewBox="0 0 960 318"`) to eliminate text/border collisions; added `role="group"` + `aria-labelledby`/`aria-describedby` on all 3 SVGs; replaced dynamic `style={{ width }}` progress bars with `<progress>` / CSS-driven tracks to enforce strict `style-src 'self'` CSP; added `scheduleAnchorFocus` focus handoff on `Hide Completed` and `Load More` pagination; added arrow-key tablist navigation via `handleTabListKeyDown`; verified single `<header>`/`<main>`/`<footer>` landmark structure and single `<h1>` per station.

---

## Pass 3 — Veteran Final Fantasy 100% Completionist & Fact-Checker (`ECReviewCompletionist`)

- **[P3-C1 · Critical] Raw DOM & search leak of `Sephiroth (Original)` in `ArmoryMateriaView` (`spoilerSafe = true`):** `w.roleNotes` and `upg-09` (`progressionTier` / `farmingSources`) rendered unredacted and leaked in local filter haystacks.
  - **Fix:** Wrapped `w.roleNotes` and all `UPGRADE_MATERIALS` fields in `<SpoilerText>` and redacted all weapon/shop/material filter haystacks via `redactSpoilers(..., spoilerSafe)`.
- **[P3-C2 · Critical] Unredacted local filter haystacks & raw sigil badges in `BestiaryView`, `StoryCampaignsView`, & `EndgameTrialsView`:** `BestiaryView` included `${entry.id}` (`boss-safer-sephiroth`, etc.) in its filter haystack; raw `sigils` leaked `Heartless Angel` / `Safer Flare`; `EndgameTrialsView` filtered raw `t.keyBossAndMechanics`.
  - **Fix:** Removed `${entry.id}` from `BestiaryView` filter haystack, redacted all Bestiary/Endgame filter haystacks via `redactSpoilers(..., spoilerSafe)`, wrapped `entry.sigils` and `boss.sigils` in `<SpoilerText>`, and added static view-level spoiler checks in `scripts/audit-missables.mjs`.
- **[P3-H1 · High] `CHOCOBO_REGIONS` omitted 6 of 21 permanent regions & used placeholder Corel/Gold Saucer sub-areas:**
  - **Fix:** Expanded `CHOCOBO_REGIONS` in `src/data/endgameAndExpeditions.ts` to all **21** verified regions (`cho-01..21`, adding `Junon II/III`, `Corel I/II`, `Gold Saucer I/II`, and `Corel Prison I/II` with exact official English sub-areas), updating `ALL_TRACKABLE_IDS` to **223** across `progressIds.ts`, views, tests, audits, and docs.
- **[P3-H2 · High] `RAbilityCalculator` & `LoadoutAndOverboostSvg` omitted the 2nd `Sub-Gear` slot (8-slot vs. verified 9-slot loadout):**
  - **Fix:** Added independent `Sub-Gear 1 (50%↓)` and `Sub-Gear 2 (50%↓)` inputs with per-slot `Math.floor(pts / 2)` rounding-loss tracking in `RAbilityCalculator.tsx`, and updated `LoadoutAndOverboostSvg.tsx` & `ArmoryMateriaView.tsx` to `9-Slot Loadout` / `2 Sub-Gear Slots`.
- **[P3-H3 · High] Duplicate redaction phrase in `story-cc-08` & grammar/spoiler defect in `story-bc-02`:**
  - **Fix:** Cleaned `story-cc-08.summary` (`Zack's last stand`), fixed `story-bc-02.summary` (`Rufus is revealed as the traitor`), and added full-clause redaction in `src/lib/spoiler.ts` covering Elfe's embedded Summon Materia twist.
- **[P3-H4 · High] Self-defeating `2nd Anniversary Secret Character` clues & unredacted `CompilationTimelineSvg`:**
  - **Fix:** Passed `spoilerSafe` into `CompilationTimelineSvg` (redacting `Turks & Verdot`, `Ch.13: Omnislash`, and `Unlocks Adult`), wrapped all `PLAYABLE_CHARACTERS` fields (`origin`, `overspeedSummary`, `lb1..4`, `statBoostSummary`) in `<SpoilerText>`, and redacted `Octaslash`, `Masamune & Kotetsu`, and cross-character `Young Sephiroth` pairing hints when `spoilerSafe === true`.
- **[P3-H5 · High] Unredacted late-game Compilation plot twists & bosses across Story, Bestiary, `search.ts`, & `CommandPalette`:**
  - **Fix:** Added `spoilerSafeName` on `boss-hojo`, `boss-angeal-penance`, `boss-genesis-avatar`, and `boss-nero`; added `SPOILER_REPLACEMENTS` rules in `src/lib/spoiler.ts` covering all 4 bosses, `Shadow Angeal` / `illusory Angeal`, `Heartless Angel` / `Safer Flare`, `Omnislash`, and late-game plot clauses across FFVII Ch. 10–13, Crisis Core Ch. 5–8, First Soldier Ep. I/II, Advent Children, Dirge of Cerberus, and Before Crisis; added `spoilerSafeSubtitle`/`spoilerSafeKeywords` to `SAGA_QUICK_JUMPS` and gated `CommandPalette`'s placeholder on `spoilerSafe`.
- **[P3-M1 · Medium] 9 fan-translated Highwind Relic names, missing `hw-01` PDEF/MDEF & 29-item note, and missing Player Lv. 20 / `Iron Metal`:**
  - **Fix:** Updated all 9 relics (`Decorative Weapon Box`, `Tome of the Cetra`, `Battle Flag`, `Tablet of Secret Arts`, `Swordsman's Shield`, `Materia Display Pedestal`, `Decorative Gear Chest`, `Blessed Bells`, `Camaraderie Earrings`) plus all cross-references, added 16-book / 29-relic + `PDEF, MDEF` detail on `hw-01`, and added `Player Lv. 20`, `Iron Metal`, `Golden Cactuar`, and `Golden Bomb` in `HIGHWIND_OVERVIEW`.
- **[P3-M2 · Medium] Guild unlock gate misplaced at First Soldier Ch. 1 Main 4-1 instead of Main 1-3 ("Ribbit"):**
  - **Fix:** Updated `story-fs1-01` (`campaignsAndRoster.ts`) and `CompilationTimelineSvg.tsx` to distinguish Guilds (`Main 1-3 "Ribbit"`) from Role Statstreams & Sealed Tower of Cetra (`Main 4-1 "A Quiet Struggle"`).
- **[P3-M3 · Medium] Zero-redirect inline guidance gaps on 12 unarchived story boss chapters & silent `0 Steam Achievements` cards:**
  - **Fix:** Expanded inline `storyPartyTip` tactics (with explicit provenance notes) on `story-ff7-05, 08, 10, 12, 13`, `story-cc-04`, `story-doc-01..03`, and `story-bc-01..03`, and added an explicit `0 Steam Achievements (Permanent Archival Story Chapter Only)` badge in `StoryCampaignsView.tsx`.
- **[P3-M4 · Medium] Missing `Omega Wing`, placeholder weapon stats, & missing OB0 Lv. 80/90 caption:**
  - **Fix:** Added `wpn-wl-58b` (`Omega Wing` — `Cryostasis++`, `Boost ATK +32 · Boost Ice Pot. +9`), replaced placeholder strings on `Nail Bat`, `Max Ray`, `Aonibi`, `Black Rifle`, and `Umbral Blade` with verified NiaMeowDB/Kamigame stats, and added the OB0 Lv. 80/90 baseline caption in `ArmoryMateriaView.tsx`.
- **[P3-L1..L3 · Low] `shop-11` official `Reawakened: LB Draw Ticket Fragment` wording, `1,710` standard Summon Memories on `Bahamut`/`Titan`/`Odin`, & removal of outdated `"SOLIDER"` Steam typo annotations on `ach-45/47/49`:** All 3 resolved.

---

## Pass 4 — Application Security Engineer (`ECReviewSecurity`)

- **Initial Result:** `0 Critical`, `0 High`, `0 Medium`, `3 Low` hardening items.
  - **[P4-L1 · Low] Uncaught `signOut()` rejections & concurrent sign-out triggers in `AuthSyncModal` / `SyncConflictModal`:** Fixed with guarded `busy` state and error reporting.
  - **[P4-L2 · Low] Production `style-src` CSP tightening (`'unsafe-inline'` only in Vite dev mode):** Fixed in `vite.config.ts` (`style-src 'self'` in production builds; zero inline `style=` attributes in JSX).
  - **[P4-L3 · Low] Strict `VITE_FIREBASE_AUTH_DOMAIN` validation before CSP `frame-src` injection:** Hardened `src/lib/firebaseAuthDomain.ts` with strict hostname regex (`SAFE_AUTH_DOMAIN_PATTERN`).
- **Verified Clean:** `firestore.rules` uid + slug regex + key/size bounds, zero `dangerouslySetInnerHTML`/`eval`/unsafe sinks, prototype-pollution-resistant JSON import/export, minimal GitHub Actions permissions (`contents: read`, `persist-credentials: false`, SHA-pinned actions), and `0` `npm audit` vulnerabilities.
