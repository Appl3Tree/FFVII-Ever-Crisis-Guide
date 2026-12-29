import { memo, useId } from 'react';

export const CommandStanceSigilSvg = memo(function CommandStanceSigilSvg() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Command Stance polarity and Sigil Stream Phase break schematic"
      className="overflow-x-auto pb-1"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1000 314"
        role="group"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="h-auto w-full min-w-[780px] font-sans"
      >
        <title id={titleId}>Command Stance Polarity &amp; Stream Phase Sigil Break Schematic</title>
        <desc id={descId}>
          Verified Ever Crisis combat schematic comparing Attack Stance (+25% to +50% damage, +1 to +2 bonus sigil breaks, +35% to +65% Co-op Unison) and Defense Stance (-15% to -30% incoming damage, +25% to +50% heal potency) alongside Circle (Cait Sith), Triangle (Lucia), Cross (Cid), and weapon-only Diamond sigil break rules.
        </desc>

        {/* Left Card: Attack Stance */}
        <path d="M22 14H488V148L478 158H12V24Z" fill="var(--bg-inset)" stroke="var(--accent-attack)" strokeWidth="2" />
        <text x="28" y="42" fill="var(--accent-attack-strong)" fontSize="14.5" fontWeight="700" className="font-deck">
          ATTACK STANCE (RED COMMAND GAUGE)
        </text>
        <text x="28" y="66" fill="var(--text-primary)" fontSize="11.5" fontWeight="600">
          Normal Fill: <tspan className="font-mono" fontWeight="500">+25%</tspan> DMG Dealt · +1 Matching Sigil · Co-op Unison <tspan className="font-mono" fontWeight="500">+35%</tspan>
        </text>
        <text x="28" y="88" fill="var(--text-primary)" fontSize="11.5" fontWeight="600">
          Max Gauge: <tspan className="font-mono" fontWeight="500">+50%</tspan> DMG Dealt · +2 Matching Sigil · Co-op Unison <tspan className="font-mono" fontWeight="500">+65%</tspan>
        </text>
        <text x="28" y="114" fill="var(--text-secondary)" fontSize="11">
          All C. Abilities chip sigils in Attack Stance. 3rd-slot Sigil Boost I raises
        </text>
        <text x="28" y="132" fill="var(--text-secondary)" fontSize="11">
          a 3-ATB matching Ruin/Ruinra from 3 breaks to 5 breaks at Max Gauge.
        </text>

        {/* Right Card: Defense Stance */}
        <path d="M522 14H988V148L978 158H512V24Z" fill="var(--bg-inset)" stroke="var(--accent-defense)" strokeWidth="2" />
        <text x="528" y="42" fill="var(--accent-defense-strong)" fontSize="14.5" fontWeight="700" className="font-deck">
          DEFENSE STANCE (BLUE COMMAND GAUGE)
        </text>
        <text x="528" y="66" fill="var(--text-primary)" fontSize="11.5" fontWeight="600">
          Normal Fill: <tspan className="font-mono" fontWeight="500">-15%</tspan> DMG Taken · <tspan className="font-mono" fontWeight="500">+25%</tspan> Heal · Co-op Unison <tspan className="font-mono" fontWeight="500">-25% / +35%</tspan>
        </text>
        <text x="528" y="88" fill="var(--text-primary)" fontSize="11.5" fontWeight="600">
          Max Gauge: <tspan className="font-mono" fontWeight="500">-30%</tspan> DMG Taken · <tspan className="font-mono" fontWeight="500">+50%</tspan> Heal · Co-op Unison <tspan className="font-mono" fontWeight="500">-40% / +80%</tspan>
        </text>
        <text x="528" y="114" fill="var(--text-secondary)" fontSize="11">
          Only matching sigils deplete (1 per hit, no bonus). Note: Max-Attack R.
        </text>
        <text x="528" y="132" fill="var(--text-secondary)" fontSize="11">
          Abilities turn OFF immediately upon shifting into Defense Stance.
        </text>

        {/* Bottom Band: Stream Phase 4 Sigil Types */}
        <rect x="12" y="174" width="976" height="126" rx="3" fill="var(--bg-card)" stroke="var(--border-strong)" strokeWidth="2" />
        <text x="28" y="200" fill="var(--accent-teal-strong)" fontSize="13.5" fontWeight="700" className="font-deck">
          STREAM PHASE SIGIL BREAK RULES &amp; SUPPORTER OVERSPEED (+1 BREAK, -1 ATB COST)
        </text>

        {/* Circle Sigil */}
        <rect x="28" y="214" width="224" height="72" rx="3" fill="var(--bg-inset)" stroke="var(--accent-amber)" strokeWidth="1.5" />
        <circle cx="52" cy="242" r="11" fill="none" stroke="var(--accent-amber-strong)" strokeWidth="3" />
        <text x="72" y="238" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Circle Sigil</text>
        <text x="72" y="255" fill="var(--text-secondary)" fontSize="11">3-ATB Ruin / Ruin Blow</text>
        <text x="72" y="272" fill="var(--accent-amber-strong)" fontSize="11" fontWeight="600">Overspeed: Cait Sith (+1)</text>

        {/* Triangle Sigil */}
        <rect x="268" y="214" width="224" height="72" rx="3" fill="var(--bg-inset)" stroke="var(--accent-defense)" strokeWidth="1.5" />
        <polygon points="292,230 280,252 304,252" fill="none" stroke="var(--accent-defense-strong)" strokeWidth="3" />
        <text x="314" y="238" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Triangle Sigil</text>
        <text x="314" y="255" fill="var(--text-secondary)" fontSize="11">3-ATB Ruin / Ruin Blow</text>
        <text x="314" y="272" fill="var(--accent-defense-strong)" fontSize="11" fontWeight="600">Overspeed: Lucia (+1)</text>

        {/* Cross Sigil */}
        <rect x="508" y="214" width="224" height="72" rx="3" fill="var(--bg-inset)" stroke="var(--accent-attack)" strokeWidth="1.5" />
        <line x1="523" y1="232" x2="541" y2="250" stroke="var(--accent-attack-strong)" strokeWidth="3" strokeLinecap="round" />
        <line x1="541" y1="232" x2="523" y2="250" stroke="var(--accent-attack-strong)" strokeWidth="3" strokeLinecap="round" />
        <text x="554" y="238" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Cross Sigil</text>
        <text x="554" y="255" fill="var(--text-secondary)" fontSize="11">3-ATB Ruin / Ruin Blow</text>
        <text x="554" y="272" fill="var(--accent-attack-strong)" fontSize="11" fontWeight="600">Overspeed: Cid (+1)</text>

        {/* Diamond Sigil */}
        <rect x="748" y="214" width="224" height="72" rx="3" fill="var(--bg-inset)" stroke="var(--accent-teal)" strokeWidth="1.5" />
        <polygon points="772,229 784,241 772,253 760,241" fill="none" stroke="var(--accent-teal-strong)" strokeWidth="3" />
        <text x="794" y="238" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Diamond Sigil</text>
        <text x="794" y="255" fill="var(--text-secondary)" fontSize="11">NO Materia! Weapon C. Only</text>
        <text x="794" y="272" fill="var(--accent-teal-strong)" fontSize="11" fontWeight="600">Else breaks LAST in Attack</text>
      </svg>
    </div>
  );
});
