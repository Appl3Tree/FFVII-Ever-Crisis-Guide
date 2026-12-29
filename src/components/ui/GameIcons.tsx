export interface GameIconProps {
  className?: string;
  'aria-hidden'?: boolean;
}

/**
 * Multi-Era Holocron Shard (Command Hub · C0)
 * Faceted crystal holocron with 6 temporal orbit nodes and central diamond core.
 */
export function HolocronShardIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M12 2.2L20.4 7.1V16.9L12 21.8L3.6 16.9V7.1L12 2.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 2.2V7.2M20.4 7.1L16 9.7M20.4 16.9L16 14.3M12 21.8V16.8M3.6 16.9L8 14.3M3.6 7.1L8 9.7"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.55"
      />
      <path
        d="M12 6.8L16.4 12L12 17.2L7.6 12L12 6.8Z"
        fill="var(--signal-cyan)"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path d="M12 9.6L14.2 12L12 14.4L9.8 12L12 9.6Z" fill="var(--signal-amber)" />
    </svg>
  );
}

/**
 * Story Filmstrip & Tilted Buster Sword (Story Campaigns · C1)
 * Iconic tilted broadsword with dual Materia slots intersecting a chapter filmstrip frame.
 */
export function StoryCampaignIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M3 6.5H13.5M3 17.5H15.5M4.5 6.5V17.5M3 9.5H6M3 14.5H6"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
      <path
        d="M15.8 2.6L20.5 4.4L13.4 17.4L9.4 15.3L15.8 2.6Z"
        fill="var(--signal-cyan)"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <circle cx="14.1" cy="11.2" r="1.15" fill="var(--signal-amber)" />
      <circle cx="12.7" cy="13.8" r="1.15" fill="var(--signal-cyan)" />
      <path
        d="M7.6 14.5L15.1 18.4M10.8 16.4L9.1 19.7L7.3 21.1"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Battle Tower Obelisk & Summon Pact Ring (Endgame Trials · C2 & Battle Towers)
 * Tiered Midgar Falls / Colosseum spire ringed by an angled Summon Pact orbit.
 */
export function BattleTowerIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M12 2.4L15 7.2L16.4 20.8H7.6L9 7.2L12 2.4Z"
        fill="var(--signal-cyan)"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 10.2H14.4M9 14.6H15M6 20.8H18"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <ellipse
        cx="12"
        cy="12.4"
        rx="9.4"
        ry="3.6"
        transform="rotate(-22 12 12.4)"
        stroke="var(--signal-amber)"
        strokeWidth="1.5"
      />
      <path d="M12 5.2L13.4 6.8L12 8.4L10.6 6.8L12 5.2Z" fill="var(--signal-amber)" />
    </svg>
  );
}

/**
 * Summon Pact Ring & Flame Crest (Summon Trials)
 * Geometric summoning ring with 4 cardinal diamond vertices and inner summon spark.
 */
export function SummonPactIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.55" strokeDasharray="3.2 2" />
      <path
        d="M12 2.2L13.5 4.2L12 6.2L10.5 4.2L12 2.2ZM21.8 12L19.8 13.5L17.8 12L19.8 10.5L21.8 12ZM12 21.8L10.5 19.8L12 17.8L13.5 19.8L12 21.8ZM2.2 12L4.2 10.5L6.2 12L4.2 13.5L2.2 12Z"
        fill="var(--signal-amber)"
      />
      <path
        d="M12 6.8C13.8 9.2 15.6 10.7 15.6 13.1C15.6 15.2 14 16.8 12 16.8C10 16.8 8.4 15.2 8.4 13.1C8.4 11.4 9.6 10 10.5 8.8C10.9 10.1 11.5 10.4 12 10.4C12.3 9.2 12.1 7.9 12 6.8Z"
        fill="var(--signal-cyan)"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Crisis Dungeon Trance Crystal (Crisis Dungeons)
 * Tall faceted Mako Trance crystal cluster with fracture lines and floating shard.
 */
export function CrisisTranceIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M12 2.2L16.8 8.6L14.8 20.8H9.2L7.2 8.6L12 2.2Z"
        fill="var(--signal-violet)"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 2.2L10.6 10.4L14.8 20.8M7.2 8.6L16.8 8.6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.7"
      />
      <path
        d="M6.4 13.2L3.4 16.2L5.5 20.8H8.4M17.6 12.6L20.6 15.8L18.5 20.8H15.6"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M19.2 4.6L20.8 6.4L19.2 8.2L17.6 6.4L19.2 4.6Z" fill="var(--signal-amber)" />
    </svg>
  );
}

/**
 * Sigil Glyph Cluster (◯ / △ / ✕ / ◇) (Bestiary · C4 & Boss Dossiers)
 * Authentic Ever Crisis 4-Sigil Stream Phase break cluster in a crisp 2×2 quadrant.
 */
export function SigilClusterIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      {/* Top-Left: Circle Sigil ◯ */}
      <circle cx="7" cy="7" r="3.4" stroke="var(--signal-amber)" strokeWidth="1.8" />
      {/* Top-Right: Triangle Sigil △ */}
      <path
        d="M17 3.6L20.6 10H13.4L17 3.6Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Bottom-Left: Cross Sigil ✕ */}
      <path
        d="M4.2 14.2L9.8 19.8M9.8 14.2L4.2 19.8"
        stroke="var(--signal-violet)"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      {/* Bottom-Right: Diamond Sigil ◇ */}
      <path
        d="M17 13.4L20.6 17L17 20.6L13.4 17L17 13.4Z"
        fill="var(--signal-cyan)"
        fillOpacity="0.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Overboost 5-Star Weapon / Materia Synth Orb (Armory & Shops · C5)
 * Chamfered blade intersecting a glowing Materia orb crowned by an Overboost star.
 */
export function OverboostArmoryIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M18.8 3.2L20.8 5.2L9.8 16.2L6.6 17.4L7.8 14.2L18.8 3.2Z"
        fill="var(--signal-cyan)"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M5.6 13.4L10.6 18.4M6.8 17.2L4.2 19.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle
        cx="16.8"
        cy="16.8"
        r="3.8"
        fill="var(--signal-violet)"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <circle cx="15.8" cy="15.8" r="1" fill="var(--signal-cyan)" />
      <path
        d="M7 2.8L7.9 5.1L10.2 6L7.9 6.9L7 9.2L6.1 6.9L3.8 6L6.1 5.1L7 2.8Z"
        fill="var(--signal-amber)"
      />
    </svg>
  );
}

/**
 * Materia Synthesis Orb (Materia Forge Section)
 * Faceted Materia sphere framed in a hexagonal synthesis crucible.
 */
export function MateriaOrbIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M12 2.4L20 7V17L12 21.6L4 17V7L12 2.4Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.65"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="5.2"
        fill="var(--signal-cyan)"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path d="M9.8 10.2C10.5 9.2 11.7 8.8 12.9 9.1" stroke="var(--signal-amber)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.4" fill="var(--signal-cyan)" />
    </svg>
  );
}

/**
 * Shinra Exchange Chip / Medal (Exchanges & Shops)
 * Octagonal chamfered currency voucher with nested diamond core.
 */
export function ExchangeChipIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M7.6 3H16.4L21 7.6V16.4L16.4 21H7.6L3 16.4V7.6L7.6 3Z"
        fill="var(--signal-amber)"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.2L16.8 12L12 16.8L7.2 12L12 7.2Z"
        stroke="var(--signal-amber)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}

/**
 * Upgrade Mythril / Synthesis Material Prism (Upgrade Materials)
 */
export function MaterialPrismIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M12 3L19.5 8.5L16.8 19.5H7.2L4.5 8.5L12 3Z"
        fill="var(--signal-cyan)"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 3V19.5M4.5 8.5L12 12.2L19.5 8.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeOpacity="0.7"
      />
      <path d="M12 9.4L14.2 12L12 14.6L9.8 12L12 9.4Z" fill="var(--signal-amber)" />
    </svg>
  );
}

/**
 * Chocobo Expedition Feather (Expeditions & Roster · C3 & Chocobo Farms)
 * Swept stylized Chocobo plume with notch and expedition compass diamond.
 */
export function ChocoboFeatherIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M19.8 4.2C14.8 4.4 9.7 7.1 7.3 12.1L9.6 12.6L6.4 14.6C5.9 16 5.6 17.3 5.5 18.5C9.5 18.2 13.7 16.4 16.6 12.9L14.5 11.7L18 10.6C19.2 8.7 19.8 6.4 19.8 4.2Z"
        fill="var(--signal-amber)"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M18.6 5.4L4.2 19.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M6.8 5.2L8.4 6.8L6.8 8.4L5.2 6.8L6.8 5.2Z" fill="var(--signal-cyan)" />
    </svg>
  );
}

/**
 * Character Growth Stream Node (Playable Roster & Roles)
 * Directly inspired by Ever Crisis's in-game Growth rail icon: 4-point diamond stream star.
 */
export function RosterStreamIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M12 3.2L15.2 8.8L20.8 12L15.2 15.2L12 20.8L8.8 15.2L3.2 12L8.8 8.8L12 3.2Z"
        fill="var(--signal-cyan)"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.2" fill="var(--signal-amber)" />
      <circle cx="12" cy="3.2" r="1.15" fill="currentColor" />
      <circle cx="20.8" cy="12" r="1.15" fill="currentColor" />
      <circle cx="12" cy="20.8" r="1.15" fill="currentColor" />
      <circle cx="3.2" cy="12" r="1.15" fill="currentColor" />
    </svg>
  );
}

/**
 * Highwind Airship Crest (Highwind Relics)
 * Swept-wing airship deck silhouette rising above a compass arc.
 */
export function HighwindHullIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M12 3.2L15.2 10.6L21.2 14L19.6 16.2L14.4 14.4L13.2 19.6L15.4 20.8H8.6L10.8 19.6L9.6 14.4L4.4 16.2L2.8 14L8.8 10.6L12 3.2Z"
        fill="var(--signal-cyan)"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path d="M12 7.2L13.3 9.2L12 11.2L10.7 9.2L12 7.2Z" fill="var(--signal-amber)" />
    </svg>
  );
}

/**
 * Ever Crisis Archival Trophy Crest (Steam Achievements & Archive · C6)
 * Crystal-winged chamfered achievement crest with central diamond star.
 */
export function ArchiveTrophyIcon({ className = 'h-4 w-4', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M6.8 3.6H17.2L15.8 12.6L12 15.6L8.2 12.6L6.8 3.6Z"
        fill="var(--signal-amber)"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M6.8 5.4H3.6L4.6 9.8L7.6 10.8M17.2 5.4H20.4L19.4 9.8L16.4 10.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 15.6V19.6M8.2 20.4H15.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="M12 6.6L13.9 9.1L12 11.6L10.1 9.1L12 6.6Z" fill="var(--signal-cyan)" />
    </svg>
  );
}

/**
 * Sharp Tactical Diamond Reticle Pointer (Active Tab & Era Strip Pointer)
 * Directly inspired by Ever Crisis's Solo Content / Home active diamond reticle.
 */
export function TacticalReticleIcon({ className = 'h-3 w-3', 'aria-hidden': ariaHidden = true }: GameIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <path
        d="M8 1.4L14.6 8L8 14.6L1.4 8L8 1.4Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M8 4.4L11.6 8L8 11.6L4.4 8L8 4.4Z" fill="var(--signal-amber)" />
    </svg>
  );
}
