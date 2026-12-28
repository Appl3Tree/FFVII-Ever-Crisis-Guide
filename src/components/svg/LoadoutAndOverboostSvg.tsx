import { memo, useId } from 'react';

export const LoadoutAndOverboostSvg = memo(function LoadoutAndOverboostSvg() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Loadout 50 percent R. Ability rounding and Overboost OB0 to OB10+20 schematic"
      className="overflow-x-auto pb-1"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1000 300"
        role="group"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="h-auto w-full min-w-[780px] font-sans"
      >
        <title id={titleId}>Loadout R. Ability Carry-Over &amp; Overboost Milestone Schematic</title>
        <desc id={descId}>
          Left side shows 100 percent R. Ability points on Main Weapon, Ultimate Weapon, and Main Gear versus floor-halved 50 percent R. Ability points on Offhand, 3 Sub-Weapons, and 2 Sub-Gear slots across the 1/5/15/25/35/45/55/65/80/100 ladder. Right side shows Overboost milestones OB0, OB1, OB6, OB10, and OB+20.
        </desc>

        {/* Left Panel: Loadout Carry-Over */}
        <rect x="12" y="14" width="476" height="272" rx="12" fill="var(--bg-inset)" stroke="var(--accent-defense)" strokeWidth="1.8" />
        <text x="28" y="40" fill="var(--accent-defense-strong)" fontSize="13.5" fontWeight="700">
          9-SLOT LOADOUT R. ABILITY CARRY-OVER MATH
        </text>

        <rect x="28" y="54" width="444" height="68" rx="8" fill="var(--bg-card)" stroke="var(--accent-teal)" strokeWidth="1.5" />
        <text x="42" y="75" fill="var(--accent-teal-strong)" fontSize="11.5" fontWeight="700">
          100% FULL R. ABILITY POINTS (UN-HALVED)
        </text>
        <text x="42" y="94" fill="var(--text-primary)" fontSize="11">
          • Main Weapon (activates 3 Support S. Materia slots + C. Ability)
        </text>
        <text x="42" y="111" fill="var(--text-primary)" fontSize="11">
          • Ultimate Weapon (6★ UC slot) · Main Gear / Costume (Arcanum)
        </text>

        <rect x="28" y="134" width="444" height="86" rx="8" fill="var(--bg-card)" stroke="var(--accent-amber)" strokeWidth="1.5" />
        <text x="42" y="155" fill="var(--accent-amber-strong)" fontSize="11.5" fontWeight="700">
          50% R. ABILITY POINTS — FLOORED PER SLOT FIRST
        </text>
        <text x="42" y="174" fill="var(--text-primary)" fontSize="11">
          • Secondary / Offhand Weapon (C. Ability active; S. slots inactive)
        </text>
        <text x="42" y="191" fill="var(--text-primary)" fontSize="11">
          • 3 Cross-Character Sub-Weapons (any hero) + 2 Sub-Gear Slots
        </text>
        <text x="42" y="208" fill="var(--accent-attack-strong)" fontSize="11" fontWeight="600">
          Rounding Trap: floor(13/2) + floor(13/2) = 6 + 6 = 12 pts (not 13)
        </text>

        <text x="28" y="244" fill="var(--text-secondary)" fontSize="11">
          Tier Ladder: Lv1 (1) · Lv2 (5) · Lv3 (15) · Lv4 (25) · Lv5 (35) · Lv6 (45)
        </text>
        <text x="28" y="264" fill="var(--text-secondary)" fontSize="11">
          Lv7 (55 cap: PATK/MATK/DEF) · Lv8 (65) · Lv9 (80) · Lv10 (100 cap: HP/Elem/Heal)
        </text>

        {/* Right Panel: Overboost Breakpoints */}
        <rect x="512" y="14" width="476" height="272" rx="12" fill="var(--bg-inset)" stroke="var(--accent-amber)" strokeWidth="1.8" />
        <text x="528" y="40" fill="var(--accent-amber-strong)" fontSize="13.5" fontWeight="700">
          OVERBOOST BREAKPOINTS (200 PARTS = +1 OB STEP)
        </text>

        <rect x="528" y="54" width="444" height="38" rx="7" fill="var(--bg-card)" stroke="var(--border-subtle)" />
        <text x="542" y="77" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">
          OB0 (Base 5★): Unlocks Lv. 80+ uncaps &amp; 2nd R. Ability at Lv. 70
        </text>

        <rect x="528" y="100" width="444" height="38" rx="7" fill="var(--bg-card)" stroke="var(--accent-teal)" strokeWidth="1.5" />
        <text x="542" y="123" fill="var(--accent-teal-strong)" fontSize="11.5" fontWeight="700">
          OB1 (1st Dupe — Biggest Spike): Upgrades C. Ability + R1 + R2
        </text>

        <rect x="528" y="146" width="444" height="38" rx="7" fill="var(--bg-card)" stroke="var(--accent-defense)" strokeWidth="1.5" />
        <text x="542" y="169" fill="var(--accent-defense-strong)" fontSize="11.5" fontWeight="700">
          OB6 (6th Dupe — Support Stop): Major C. Ability upgrade (0 R. gain)
        </text>

        <rect x="528" y="192" width="444" height="38" rx="7" fill="var(--bg-card)" stroke="var(--accent-amber)" strokeWidth="1.5" />
        <text x="542" y="215" fill="var(--accent-amber-strong)" fontSize="11.5" fontWeight="700">
          OB10 (11 Total 5★ Copies): Max C. Ability (++) + Final R1 Boost
        </text>

        <text x="528" y="250" fill="var(--accent-attack-strong)" fontSize="11" fontWeight="600">
          OB10+1..+20: +1–2 raw stats ONLY (zero C./R. Ability upgrades).
        </text>
        <text x="528" y="268" fill="var(--text-secondary)" fontSize="11">
          Convert excess gacha parts 1:1 into Rare Weapon Medals instead.
        </text>
      </svg>
    </div>
  );
});
