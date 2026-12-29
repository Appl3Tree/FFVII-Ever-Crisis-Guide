import { useId } from 'react';

/**
 * Compact Fractured Mako-Crystal Meteor Mark (Masthead Brand Slot)
 * Mirrors Ever Crisis's fractured crystal meteor + central geometric diamond core.
 */
export function GameEmblemMark({ className = 'h-11 w-11' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const tealGradId = `ec-mark-teal-${uid}`;
  const amberGradId = `ec-mark-amber-${uid}`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id={tealGradId} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--emblem-teal-bright)" />
          <stop offset="55%" stopColor="var(--emblem-teal)" />
          <stop offset="100%" stopColor="var(--emblem-violet)" />
        </linearGradient>
        <linearGradient id={amberGradId} x1="18" y1="8" x2="44" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--signal-amber)" />
          <stop offset="100%" stopColor="var(--emblem-teal-bright)" />
        </linearGradient>
      </defs>

      {/* Fractured Meteor Crystal Shell */}
      <path
        d="M20 7.5L28.5 11L32.5 20L27.5 31.5L17.5 36L10 29L9.5 17.5L20 7.5Z"
        fill={`url(#${tealGradId})`}
        fillOpacity="0.22"
        stroke={`url(#${tealGradId})`}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Sweeping Luminous Crystal Shards (Meteor Tail) */}
      <path
        d="M28.5 11L42 6.5L35 16.2L28.5 11Z"
        fill={`url(#${amberGradId})`}
        fillOpacity="0.72"
      />
      <path
        d="M32.5 20L44 17.5L36.2 26.2L32.5 20Z"
        fill="var(--emblem-teal)"
        fillOpacity="0.62"
      />
      <path
        d="M27.5 31.5L39.5 32.5L30.5 38.5L27.5 31.5Z"
        fill="var(--signal-amber)"
        fillOpacity="0.52"
      />
      {/* Razor Mako Horizon Slash */}
      <path
        d="M4.5 25.5L43.5 22.5"
        stroke="var(--emblem-teal-bright)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Central Geometric Diamond Core */}
      <path
        d="M20.5 14L27.5 22L20.5 30L13.5 22L20.5 14Z"
        fill="var(--bg-card)"
        fillOpacity="0.88"
        stroke="var(--emblem-teal-bright)"
        strokeWidth="1.8"
      />
      <path
        d="M20.5 17.8L24.2 22L20.5 26.2L16.8 22L20.5 17.8Z"
        fill="var(--signal-amber)"
      />
    </svg>
  );
}

/**
 * Main-Menu Title-Screen Lockup
 * Hand-crafted Fractured Mako-Crystal Meteor splitting into luminous teal-and-amber glass
 * shards around a central geometric diamond core, physically overlapped/intersected by
 * FINAL FANTASY VII · EVER CRISIS on an asymmetric briefing stage.
 */
export function GameTitleLockup() {
  const uid = useId().replace(/:/g, '');
  const meteorFillId = `ec-meteor-fill-${uid}`;
  const shardTealId = `ec-shard-teal-${uid}`;
  const shardAmberId = `ec-shard-amber-${uid}`;
  const slashGradId = `ec-slash-grad-${uid}`;
  const coreGlowId = `ec-core-glow-${uid}`;

  return (
    <div className="ec-title-stage">
      {/* Asymmetric Fractured Mako-Crystal Meteor Artwork Layer */}
      <div className="ec-title-emblem" aria-hidden="true">
        <svg
          viewBox="0 0 600 228"
          fill="none"
          focusable="false"
          className="ec-title-emblem-svg"
        >
          <defs>
            <radialGradient id={coreGlowId} cx="28%" cy="49%" r="44%">
              <stop offset="0%" stopColor="var(--emblem-teal-bright)" stopOpacity="0.34" />
              <stop offset="48%" stopColor="var(--emblem-teal)" stopOpacity="0.14" />
              <stop offset="100%" stopColor="var(--emblem-teal)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={meteorFillId} x1="48" y1="22" x2="296" y2="204" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--emblem-teal-bright)" stopOpacity="0.36" />
              <stop offset="45%" stopColor="var(--emblem-teal)" stopOpacity="0.24" />
              <stop offset="100%" stopColor="var(--emblem-violet)" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id={shardTealId} x1="170" y1="30" x2="565" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--emblem-teal-bright)" stopOpacity="0.72" />
              <stop offset="60%" stopColor="var(--emblem-teal)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--emblem-teal)" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id={shardAmberId} x1="190" y1="38" x2="520" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--signal-amber)" stopOpacity="0.76" />
              <stop offset="65%" stopColor="var(--signal-amber)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--signal-amber)" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id={slashGradId} x1="12" y1="122" x2="588" y2="122" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--emblem-teal-bright)" stopOpacity="0" />
              <stop offset="18%" stopColor="var(--emblem-teal-bright)" stopOpacity="0.95" />
              <stop offset="56%" stopColor="var(--signal-amber)" stopOpacity="0.88" />
              <stop offset="88%" stopColor="var(--emblem-teal)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--emblem-teal)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Soft Mako Atmospheric Halo behind Fractured Core */}
          <ellipse cx="176" cy="112" rx="200" ry="102" fill={`url(#${coreGlowId})`} />

          {/* Tilted Buster-Blade Energy Silhouette cutting behind Meteor (Real EC Logo Homage) */}
          <path
            d="M114 8L142 16L108 176L84 168L114 8Z"
            fill="var(--emblem-teal)"
            fillOpacity="0.16"
            stroke="var(--emblem-teal)"
            strokeOpacity="0.48"
            strokeWidth="1.2"
          />
          <circle cx="110" cy="134" r="3.4" stroke="var(--emblem-teal-bright)" strokeOpacity="0.7" strokeWidth="1.3" />
          <circle cx="106" cy="148" r="3.4" stroke="var(--signal-amber)" strokeOpacity="0.75" strokeWidth="1.3" />
          <path d="M74 165L118 178M94 172L86 212" stroke="var(--emblem-stroke)" strokeOpacity="0.42" strokeWidth="2" strokeLinecap="round" />

          {/* Fractured Mako-Crystal Meteor Main Faceted Body (Asymmetric Left-of-Center) */}
          <g strokeLinejoin="round">
            {/* Upper-Left Crystal Plate */}
            <path
              d="M158 24L228 48L188 94L114 78L158 24Z"
              fill={`url(#${meteorFillId})`}
              stroke="var(--emblem-teal-bright)"
              strokeOpacity="0.62"
              strokeWidth="1.4"
            />
            {/* Lower-Left Crystal Plate */}
            <path
              d="M104 88L178 104L148 176L86 142L104 88Z"
              fill={`url(#${meteorFillId})`}
              stroke="var(--emblem-teal)"
              strokeOpacity="0.56"
              strokeWidth="1.35"
            />
            {/* Lower-Center Fractured Wedge */}
            <path
              d="M188 118L254 140L212 198L156 184L188 118Z"
              fill="var(--emblem-violet)"
              fillOpacity="0.16"
              stroke="var(--emblem-violet)"
              strokeOpacity="0.54"
              strokeWidth="1.3"
            />
            {/* Upper-Right Splitting Facet */}
            <path
              d="M238 52L308 74L266 112L202 96L238 52Z"
              fill="var(--emblem-teal)"
              fillOpacity="0.18"
              stroke="var(--emblem-teal-bright)"
              strokeOpacity="0.52"
              strokeWidth="1.25"
            />
          </g>

          {/* Splitting Luminous Teal & Amber Glass Shards (Meteor Tail Sweep) */}
          <g strokeLinejoin="round">
            <path
              d="M254 44L418 14L332 62L254 44Z"
              fill={`url(#${shardAmberId})`}
              stroke="var(--signal-amber)"
              strokeOpacity="0.65"
              strokeWidth="1.15"
            />
            <path
              d="M294 68L522 36L406 86L294 68Z"
              fill={`url(#${shardTealId})`}
              stroke="var(--emblem-teal-bright)"
              strokeOpacity="0.55"
              strokeWidth="1.15"
            />
            <path
              d="M324 94L572 78L442 114L324 94Z"
              fill={`url(#${shardTealId})`}
              fillOpacity="0.72"
            />
            <path
              d="M276 138L494 148L374 166L276 138Z"
              fill={`url(#${shardAmberId})`}
              fillOpacity="0.68"
              stroke="var(--signal-amber)"
              strokeOpacity="0.48"
              strokeWidth="1"
            />
            <path
              d="M232 186L416 196L302 212L232 186Z"
              fill={`url(#${shardTealId})`}
              fillOpacity="0.5"
            />
            {/* Detached Floating Glass Splinters */}
            <polygon points="448,26 488,20 462,38" fill="var(--signal-amber)" fillOpacity="0.72" />
            <polygon points="502,60 548,54 518,70" fill="var(--emblem-teal-bright)" fillOpacity="0.68" />
            <polygon points="452,162 496,158 468,174" fill="var(--signal-amber)" fillOpacity="0.52" />
            <polygon points="62,56 96,46 82,70" fill="var(--emblem-teal-bright)" fillOpacity="0.5" />
            <polygon points="48,158 76,152 66,174" fill="var(--signal-amber)" fillOpacity="0.46" />
          </g>

          {/* Outer Octagonal/Diamond Orbital Calibration Arc */}
          <path
            d="M174 14L272 112L174 210L76 112L174 14Z"
            stroke="var(--emblem-stroke)"
            strokeOpacity="0.32"
            strokeWidth="1.2"
            strokeDasharray="6 5"
          />

          {/* Central Geometric Diamond Core (Intersection Focal Point) */}
          <path
            d="M174 62L224 112L174 162L124 112L174 62Z"
            fill="var(--bg-card)"
            fillOpacity="0.58"
            stroke="var(--emblem-teal-bright)"
            strokeWidth="2.1"
          />
          <path
            d="M174 76L210 112L174 148L138 112L174 76Z"
            stroke="var(--signal-amber)"
            strokeOpacity="0.88"
            strokeWidth="1.45"
          />
          <path
            d="M174 92L194 112L174 132L154 112L174 92Z"
            fill="var(--emblem-teal-bright)"
            fillOpacity="0.35"
            stroke="var(--emblem-teal-bright)"
            strokeWidth="1.2"
          />
          {/* Crisp 4-Point Starlight Glint at Core Center */}
          <path
            d="M174 96L177.2 108.8L190 112L177.2 115.2L174 128L170.8 115.2L158 112L170.8 108.8L174 96Z"
            fill="var(--signal-amber)"
            fillOpacity="0.9"
          />

          {/* Razor Mako-Teal & Amber Horizontal Energy Cut (Intersects Wordmark & Sub-Bar) */}
          <path
            d="M16 122H584"
            stroke={`url(#${slashGradId})`}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M64 126.5H490"
            stroke="var(--emblem-teal-bright)"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Overlapping Semantic Title Wordmark Lockup */}
      <div className="ec-title-wordmark">
        <p className="ec-title-kicker font-mono text-[11px] font-medium uppercase tracking-[0.22em]">
          <span className="ec-diamond-pip" aria-hidden="true" />
          Shinra Temporal Holocron · 6-Era Compilation Archive
        </p>

        <h1 className="ec-title-heading font-deck">
          <span className="ec-title-main">FINAL FANTASY VII</span>{' '}
          <span className="ec-title-slash" aria-hidden="true">
            <span className="ec-title-slash-core" />
          </span>
          <span className="ec-title-sub">EVER CRISIS</span>
        </h1>

        <p className="ec-title-deckline font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
          Campaign, Endgame &amp; Loadout Command Deck · 7 Sagas · 223 Tracked Milestones
        </p>
      </div>
    </div>
  );
}
