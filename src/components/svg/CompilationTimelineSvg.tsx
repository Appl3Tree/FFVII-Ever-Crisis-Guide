import { memo, useId } from 'react';

export const CompilationTimelineSvg = memo(function CompilationTimelineSvg({
  spoilerSafe = true,
}: {
  spoilerSafe?: boolean;
}) {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Compilation 7-Saga timeline and story-gated system unlock schematic"
      className="overflow-x-auto pb-1"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 960 276"
        role="group"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="h-auto w-full min-w-[820px] font-sans"
      >
        <title id={titleId}>Compilation 7-Saga Chronology &amp; Feature Unlock Schematic</title>
        <desc id={descId}>
          Chronological map of all 7 permanent Ever Crisis Compilation storylines (42 chapters) from The First Soldier Episode I (1992) and Episode II through Crisis Core, Before Crisis, Final Fantasy VII (Ch. 1–13), Advent Children EC, and Dirge of Cerberus EC, plus story-gated unlocks.
        </desc>

        {/* Timeline Spine */}
        <line x1="36" y1="86" x2="924" y2="86" stroke="var(--accent-teal)" strokeWidth="3" />

        {/* Node 1: FS Ep I */}
        <rect x="16" y="18" width="122" height="122" rx="10" fill="var(--bg-inset)" stroke="var(--accent-teal)" strokeWidth="1.8" />
        <text x="26" y="40" fill="var(--accent-teal-strong)" fontSize="11.5" fontWeight="700">1992 · FS EP. I</text>
        <text x="26" y="58" fill="var(--text-primary)" fontSize="12" fontWeight="700">8 Chapters</text>
        <text x="26" y="76" fill="var(--text-secondary)" fontSize="10.5">Rhadore Survey</text>
        <text x="26" y="96" fill="var(--accent-amber-strong)" fontSize="10.5" fontWeight="600">1-3: Guilds ·</text>
        <text x="26" y="111" fill="var(--accent-amber-strong)" fontSize="10.5" fontWeight="600">4-1: Roles/Cetra</text>
        <text x="26" y="126" fill="var(--text-muted)" fontSize="10">Ch.5: Young Seph.</text>

        {/* Node 2: FS Ep II */}
        <rect x="150" y="18" width="122" height="122" rx="10" fill="var(--bg-inset)" stroke="var(--accent-teal)" strokeWidth="1.8" />
        <text x="160" y="40" fill="var(--accent-teal-strong)" fontSize="11.5" fontWeight="700">FS EPISODE II</text>
        <text x="160" y="58" fill="var(--text-primary)" fontSize="12" fontWeight="700">6 Chapters</text>
        <text x="160" y="76" fill="var(--text-secondary)" fontSize="10.5">Igara &amp; Robio</text>
        <text x="160" y="96" fill="var(--accent-amber-strong)" fontSize="10.5" fontWeight="600">Ch.1: Young</text>
        <text x="160" y="111" fill="var(--accent-amber-strong)" fontSize="10.5" fontWeight="600">Angeal Unlocks</text>
        <text x="160" y="126" fill="var(--text-muted)" fontSize="10">11 Steam Ach.</text>

        {/* Node 3: Crisis Core */}
        <rect x="284" y="18" width="122" height="122" rx="10" fill="var(--bg-inset)" stroke="var(--accent-defense)" strokeWidth="1.8" />
        <text x="294" y="40" fill="var(--accent-defense-strong)" fontSize="11.5" fontWeight="700">2000–07 · CC</text>
        <text x="294" y="58" fill="var(--text-primary)" fontSize="12" fontWeight="700">8 Chapters</text>
        <text x="294" y="76" fill="var(--text-secondary)" fontSize="10.5">Zack's Saga</text>
        <text x="294" y="96" fill="var(--accent-defense-strong)" fontSize="10.5" fontWeight="600">Wutai → Banora</text>
        <text x="294" y="111" fill="var(--accent-defense-strong)" fontSize="10.5" fontWeight="600">→ Modeoheim</text>
        <text x="294" y="126" fill="var(--text-muted)" fontSize="10">15 Steam Ach.</text>

        {/* Node 4: Before Crisis */}
        <rect x="418" y="18" width="122" height="122" rx="10" fill="var(--bg-inset)" stroke="var(--accent-violet)" strokeWidth="1.8" />
        <text x="428" y="40" fill="var(--accent-violet-strong)" fontSize="11.5" fontWeight="700">2001–07 · BC EC</text>
        <text x="428" y="58" fill="var(--text-primary)" fontSize="12" fontWeight="700">3 Chapters</text>
        <text x="428" y="76" fill="var(--text-secondary)" fontSize="10.5">
          {spoilerSafe ? 'Turks vs. Avalanche' : 'Turks & Verdot'}
        </text>
        <text x="428" y="96" fill="var(--accent-violet-strong)" fontSize="10.5" fontWeight="600">Added Jul–Aug</text>
        <text x="428" y="111" fill="var(--accent-violet-strong)" fontSize="10.5" fontWeight="600">2026 (Permanent)</text>
        <text x="428" y="126" fill="var(--text-muted)" fontSize="10">0 Steam Ach.</text>

        {/* Node 5: FFVII */}
        <rect x="552" y="18" width="130" height="122" rx="10" fill="var(--bg-inset)" stroke="var(--accent-attack)" strokeWidth="2" />
        <text x="562" y="40" fill="var(--accent-attack-strong)" fontSize="11.5" fontWeight="700">0007 · FFVII MAIN</text>
        <text x="562" y="58" fill="var(--text-primary)" fontSize="12" fontWeight="700">13 Chapters</text>
        <text x="562" y="76" fill="var(--text-secondary)" fontSize="10.5">Midgar → N. Cave</text>
        <text x="562" y="96" fill="var(--accent-amber-strong)" fontSize="10.5" fontWeight="600">Ch.1: Streams</text>
        <text x="562" y="111" fill="var(--accent-amber-strong)" fontSize="10.5" fontWeight="600">
          {spoilerSafe ? 'Ch.13: Finale LB4' : 'Ch.13: Omnislash'}
        </text>
        <text x="562" y="126" fill="var(--text-muted)" fontSize="10">25 Steam Ach.</text>

        {/* Node 6: Advent Children */}
        <rect x="694" y="18" width="122" height="122" rx="10" fill="var(--bg-inset)" stroke="var(--accent-amber)" strokeWidth="1.8" />
        <text x="704" y="40" fill="var(--accent-amber-strong)" fontSize="11.5" fontWeight="700">0009 · AC EC</text>
        <text x="704" y="58" fill="var(--text-primary)" fontSize="12" fontWeight="700">1 Story Arc</text>
        <text x="704" y="76" fill="var(--text-secondary)" fontSize="10.5">Two Years Later</text>
        <text x="704" y="96" fill="var(--accent-amber-strong)" fontSize="10.5" fontWeight="600">
          {spoilerSafe ? 'Unlocks Secret' : 'Unlocks Adult'}
        </text>
        <text x="704" y="111" fill="var(--accent-amber-strong)" fontSize="10.5" fontWeight="600">Roster Unit #16</text>
        <text x="704" y="126" fill="var(--text-muted)" fontSize="10">Permanent Story</text>

        {/* Node 7: Dirge of Cerberus */}
        <rect x="828" y="18" width="116" height="122" rx="10" fill="var(--bg-inset)" stroke="var(--accent-attack)" strokeWidth="1.8" />
        <text x="838" y="40" fill="var(--accent-attack-strong)" fontSize="11.5" fontWeight="700">0010 · DOC EC</text>
        <text x="838" y="58" fill="var(--text-primary)" fontSize="12" fontWeight="700">3 Chapters</text>
        <text x="838" y="76" fill="var(--text-secondary)" fontSize="10.5">Deepground War</text>
        <text x="838" y="96" fill="var(--accent-attack-strong)" fontSize="10.5" fontWeight="600">Parts 1–3</text>
        <text x="838" y="111" fill="var(--accent-attack-strong)" fontSize="10.5" fontWeight="600">(Jan–Jun 2026)</text>
        <text x="838" y="126" fill="var(--text-muted)" fontSize="10">Permanent Story</text>

        {/* Bottom Gate Strip */}
        <rect x="16" y="156" width="928" height="104" rx="10" fill="var(--bg-card)" stroke="var(--border-strong)" strokeWidth="1.5" />
        <text x="32" y="182" fill="var(--accent-teal-strong)" fontSize="13.5" fontWeight="700">
          CRITICAL STORY-TO-ENDGAME PROGRESSION GATES (0 STAMINA STORY CHAPTERS)
        </text>
        <text x="32" y="206" fill="var(--text-primary)" fontSize="11.5">
          1. FFVII Ch. 1 (3-4) → Statstreams  |  2. FFVII Ch. 2 (4-2) → Materia Synth  |  3. FS Ch. 1 (1-3) → Guilds; (4-1) → Role Streams &amp; Cetra Tower
        </text>
        <text x="32" y="228" fill="var(--text-primary)" fontSize="12">
          4. Midgar Falls B10F → 21 Crisis Dungeons   |   5. Midgar Falls B30F → 6 Weapon Colosseums (B1–B50)   |   6. FFVII Ch. 5/6/7/8 → Yuffie / Cait / Vincent / Cid
        </text>
        <text x="32" y="248" fill="var(--text-secondary)" fontSize="11.5">
          Archival Note: All 7 Compilation campaigns (42 chapters + 5 Character Quests) concluded prior to Ver. 4.0.10 End of Service (Oct 6–7, 2026).
        </text>
      </svg>
    </div>
  );
});
