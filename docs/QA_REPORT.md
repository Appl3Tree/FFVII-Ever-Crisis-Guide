# Final Fantasy VII: Ever Crisis — Automated & Real Browser QA Report

Verified after the final edit on **Ver. 4.0.10 Archival Complete Edition** (`ff7-ever-crisis`, `223` trackable IDs).

---

## 1. Automated Repository Gates (All Green After Final Edit)

| Check | Command | Result | Summary |
| --- | --- | --- | --- |
| TypeScript Strict Check | `npm run typecheck` | PASS | `tsc -b` — 0 errors |
| ESLint | `npm run lint` | PASS | `eslint .` — 0 errors, 0 warnings |
| Unit & Component Tests | `npm test` | PASS | `4` test files, `32 / 32` tests passed (`storage`, `syncEngine`, `search`, `BackupModal`) |
| Data Integrity Audit | `npm run audit:data` | PASS | `223` unique labeled trackable IDs, `82` Steam Achievements (`66` Story + `16` Tower), `73` Bestiary dossiers, `170` permanent weapons, `59` Materia recipes, `13` exchanges, `10` upgrade families, 100% cross-reference closure |
| Missables & Spoiler Audit | `npm run audit:missables` | PASS | `8 / 8` watchpoints, Oct 6–7, 2026 Ver. 4.0.10 EoS warnings, `4 / 4` Crisis Dungeon Summon S+ links, `0` unredacted spoiler leaks across catalogs, `223` progress labels, and static JSX/filter view guards |
| Search & Ranking Audit | `npm run audit:search` | PASS | `564` indexed records (exact safe/full parity), `8` Saga Quick Jumps, `0 / 30` spoiler leaks under `spoilerSafe = true` (`30 / 30` matched under `spoilerSafe = false`), `10 / 10` top-hit queries accurate |
| Production Build & SPA Fallback | `npm run build` | PASS | `dist/index.html` + `dist/404.html`; `index` `19.19 kB` gz, `vendor` `69.17 kB` gz, lazy `firebase` `95.12 kB` gz |
| Dependency Security | `npm audit --omit=dev` | PASS | `0` vulnerabilities |

---

## 2. Real Headless Chromium QA (`vite preview`, 3 Viewports + Dark & Light Themes)

| Viewport | Layout Overflow (`scrollWidth - clientWidth`) | Nav Ribbon Status | Console / Page / Network Errors | Visual Inspection |
| --- | --- | --- | --- | --- |
| **Desktop (`1440×900`) — Dark & Light** | `0 px` | `7 / 7` station tabs visible, `0` clipped, `0` scroll overflow | `0` console, `0` page, `0` failed requests | Verified via `01-desktop-hub-dark.png`, `04-desktop-hub-light-fixed.png`, `02-desktop-campaigns-inline-dossiers.png`, `03-desktop-chocobo-21.png` |
| **Tablet (`768×1024`) — Dark** | `0 px` | Clean horizontal-scroll station ribbon | `0` console, `0` page, `0` failed requests | Verified via `05-tablet-768-hub.png` |
| **Mobile (`390×844`) — Dark** | `0 px` (Hub & Armory) | Clean horizontal-scroll station ribbon, ≥44px touch targets | `0` console, `0` page, `0` failed requests | Verified via `06-mobile-390-hub.png` |

### Verified Live Interactions
- **Zero-Redirect Inline Walkthrough Dossiers:** Opened collapsible Inline Boss Dossiers and Mapped Steam Achievements directly inside FFVII Chapter 1 and Chapter 13 cards without navigating away.
- **Spoiler-Safe Mode (`spoilerSafe = true` default):** Verified zero leaks across `CompilationTimelineSvg` (`Turks vs. Avalanche`, `Ch.13: Finale LB4`, `Unlocks Secret Roster Unit #16`), FFVII Ch. 13 boss sigil badges (redacting `Heartless Angel` / `Safer Flare` / `Safer-Sephiroth` / `Omnislash`), C4 Bestiary filter (`"safer"` → `0` hits), C5 Armory weapons & upgrade materials (`"Sephiroth (Original)"` → `0` hits), C6 Playable Roster `char-16` (`2nd Anniversary Secret Character`, zero `Octaslash` / `Young Sephiroth` leak), and Command Palette placeholder.
- **9-Slot R. Ability Calculator:** Entered `Sub-Gear 1 = 15` and `Sub-Gear 2 = 15` on top of sample loadout → verified exact independent per-slot floor math (`88 pts`, `4 odd-slot pts lost to 50% floor`, not `89 pts`).
- **21 Permanent Chocobo Regions:** Verified all `21` Chocobo region cards (`cho-01..21`) render cleanly in C6 Expeditions with official English sub-areas.
- **Global Search (`Ctrl+K`):** Opened Command Palette, typed `"Murasame"`, pressed `Enter` → jumped directly to `#wpn-wl-01` in C5 Armory.
- **Backup Export → Reset → Restore → Reload Persistence:** Checked 2 items → exported real JSON (`469` chars) → reset to `0/223` → restored pasted JSON (`Restored 2 completed items`) → reloaded page → `2/223` persisted from `localStorage`.
- **Auth & Cloud Sync Modal (Offline Fallback):** Opened modal, verified `Local-Only Mode (Offline)` state renders cleanly and closes via `Escape` with zero errors.

### Custom Inline SVG Visual Verification
- `CompilationTimelineSvg` (`svg-timeline-desktop.png`, `svg-timeline-mobile.png`): All 7 Saga cards, `1-3: Guilds · 4-1: Roles/Cetra`, and bottom unlock gate strip crisp with zero overlap or clipping.
- `CommandStanceSigilSvg` (`svg-stance-desktop.png`, `svg-stance-mobile.png`): Attack/Defense Stance panels and all 4 Sigil cards (`◯ △ ✕ ◆`) crisp with strong contrast and zero clipping.
- `LoadoutAndOverboostSvg` (`svg-loadout-desktop.png`, `svg-loadout-mobile.png`): `9-SLOT LOADOUT R. ABILITY CARRY-OVER MATH` (`+ 2 Sub-Gear Slots`) and `OB0 → OB10+20` breakpoints crisp with zero text/border collisions.
