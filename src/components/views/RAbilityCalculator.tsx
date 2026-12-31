import { memo, useMemo, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { R_ABILITY_LEVEL_THRESHOLDS, R_ABILITY_PRESETS } from '../../data/bestiaryArmoryAndShops';

const GAUGE_STEP = 52;
const GAUGE_WIDTH = 44;

function parsePts(raw: string): number {
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(120, n);
}

function sanitizeInput(raw: string): string {
  if (raw.trim() === '') return '';
  return String(parsePts(raw));
}

export const RAbilityCalculator = memo(function RAbilityCalculator() {
  const [presetId, setPresetId] = useState<string>(R_ABILITY_PRESETS[0]!.id);
  const [mainWeapon, setMainWeapon] = useState('32');
  const [offhandWeapon, setOffhandWeapon] = useState('16');
  const [sub1, setSub1] = useState('24');
  const [sub2, setSub2] = useState('13');
  const [sub3, setSub3] = useState('13');
  const [ultimateWeapon, setUltimateWeapon] = useState('0');
  const [mainGear, setMainGear] = useState('10');
  const [subGear1, setSubGear1] = useState('0');
  const [subGear2, setSubGear2] = useState('0');

  const preset = R_ABILITY_PRESETS.find((p) => p.id === presetId) ?? R_ABILITY_PRESETS[0]!;

  const calc = useMemo(() => {
    const m = parsePts(mainWeapon);
    const off = parsePts(offhandWeapon);
    const s1 = parsePts(sub1);
    const s2 = parsePts(sub2);
    const s3 = parsePts(sub3);
    const uw = parsePts(ultimateWeapon);
    const mg = parsePts(mainGear);
    const sg1 = parsePts(subGear1);
    const sg2 = parsePts(subGear2);

    const offhandCarried = Math.floor(off / 2);
    const sub1Carried = Math.floor(s1 / 2);
    const sub2Carried = Math.floor(s2 / 2);
    const sub3Carried = Math.floor(s3 / 2);
    const subGear1Carried = Math.floor(sg1 / 2);
    const subGear2Carried = Math.floor(sg2 / 2);
    const total =
      m +
      offhandCarried +
      sub1Carried +
      sub2Carried +
      sub3Carried +
      uw +
      mg +
      subGear1Carried +
      subGear2Carried;

    let level = 0;
    for (let i = 0; i < preset.maxLevel; i += 1) {
      if (total >= R_ABILITY_LEVEL_THRESHOLDS[i]!) level = i + 1;
    }
    const nextThreshold = level < preset.maxLevel ? R_ABILITY_LEVEL_THRESHOLDS[level]! : null;
    const neededForNext = nextThreshold !== null ? Math.max(0, nextThreshold - total) : 0;
    const wastedOverflow = Math.max(0, total - preset.capPoints);
    const roundingLoss = (off % 2) + (s1 % 2) + (s2 % 2) + (s3 % 2) + (sg1 % 2) + (sg2 % 2);
    const currentBonus = level > 0 ? preset.levelBonuses[level - 1] : 'Inactive (0 pts)';

    return {
      mainCarried: m,
      offhandCarried,
      sub1Carried,
      sub2Carried,
      sub3Carried,
      uwCarried: uw,
      gearCarried: mg,
      subGear1Carried,
      subGear2Carried,
      total,
      level,
      nextThreshold,
      neededForNext,
      wastedOverflow,
      roundingLoss,
      currentBonus,
    };
  }, [mainWeapon, offhandWeapon, sub1, sub2, sub3, ultimateWeapon, mainGear, subGear1, subGear2, preset]);

  const resetDefaults = () => {
    setPresetId(R_ABILITY_PRESETS[0]!.id);
    setMainWeapon('32');
    setOffhandWeapon('16');
    setSub1('24');
    setSub2('13');
    setSub3('13');
    setUltimateWeapon('0');
    setMainGear('10');
    setSubGear1('0');
    setSubGear2('0');
  };

  return (
    <section className="deck-card space-y-4 p-4 sm:p-5">
      <div className="deck-module-line justify-between">
        <span>R. Ability Calculator</span>
        <span>50% Floor Per Slot · 10-Tier Ladder</span>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="inline-flex items-center gap-2 font-deck text-lg font-bold">
            <Calculator className="h-5 w-5 text-[var(--accent-teal-strong)]" aria-hidden="true" />
            R. Ability Sub-Weapon 50% Math &amp; Breakpoint Calculator
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Sub-weapons, offhand, and sub-gear halve R. Ability points and round <strong>down individually per slot</strong> before summing. Check exact tier thresholds and spot wasted overflow points.
          </p>
        </div>
        <button type="button" onClick={resetDefaults} className="deck-btn-ghost deck-touch inline-flex items-center gap-1.5 px-3 text-xs font-semibold">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Sample
        </button>
      </div>

      <label className="block space-y-1 text-xs font-semibold">
        <span>Target R. Ability Family</span>
        <select
          value={presetId}
          onChange={(e) => setPresetId(e.target.value)}
          className="deck-control w-full px-3 text-sm font-normal"
        >
          {R_ABILITY_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} (Lv. {p.maxLevel} Cap · {p.capPoints} pts)
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { id: 'r-main', label: 'Main Weapon (100%)', val: mainWeapon, set: setMainWeapon, carried: calc.mainCarried },
          { id: 'r-off', label: 'Secondary / Offhand (50%↓)', val: offhandWeapon, set: setOffhandWeapon, carried: calc.offhandCarried },
          { id: 'r-uw', label: 'Ultimate Weapon (100%)', val: ultimateWeapon, set: setUltimateWeapon, carried: calc.uwCarried },
          { id: 'r-sub1', label: 'Sub-Weapon 1 (50%↓)', val: sub1, set: setSub1, carried: calc.sub1Carried },
          { id: 'r-sub2', label: 'Sub-Weapon 2 (50%↓)', val: sub2, set: setSub2, carried: calc.sub2Carried },
          { id: 'r-sub3', label: 'Sub-Weapon 3 (50%↓)', val: sub3, set: setSub3, carried: calc.sub3Carried },
          { id: 'r-gear', label: 'Main Gear (100%)', val: mainGear, set: setMainGear, carried: calc.gearCarried },
          { id: 'r-subgear1', label: 'Sub-Gear 1 (50%↓)', val: subGear1, set: setSubGear1, carried: calc.subGear1Carried },
          { id: 'r-subgear2', label: 'Sub-Gear 2 (50%↓)', val: subGear2, set: setSubGear2, carried: calc.subGear2Carried },
        ].map((slot) => (
          <label key={slot.id} htmlFor={slot.id} className="deck-inset block space-y-1.5 p-3 text-xs font-semibold">
            <span className="flex items-center justify-between gap-2">
              <span>{slot.label}</span>
              <span className="font-mono text-[var(--accent-teal-strong)]">+{slot.carried}</span>
            </span>
            <input
              id={slot.id}
              type="number"
              min={0}
              max={120}
              value={slot.val}
              onChange={(e) => slot.set(sanitizeInput(e.target.value))}
              onBlur={() => slot.set(String(parsePts(slot.val)))}
              className="deck-control w-full px-3 font-mono text-sm font-normal"
            />
          </label>
        ))}
      </div>

      <div role="status" aria-live="polite" className="deck-gauge space-y-3 p-3.5 text-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              R. Ability Power Gauge · {preset.name}
            </p>
            <p className="font-deck text-base font-bold">
              Effective Total: <span className="font-mono text-[var(--accent-teal-strong)]">{calc.total} pts</span> ·{' '}
              <span className="font-mono text-[var(--accent-defense-strong)]">
                Lv. {calc.level} / {preset.maxLevel}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {calc.roundingLoss > 0 && (
              <span className="deck-badge-amber px-2 py-1 font-medium">
                {calc.roundingLoss} odd-slot pt{calc.roundingLoss === 1 ? '' : 's'} lost to 50% floor
              </span>
            )}
            {calc.wastedOverflow > 0 && (
              <span className="deck-badge-amber px-2 py-1 font-medium">
                +{calc.wastedOverflow} pts over {preset.capPoints}-pt cap
              </span>
            )}
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 518 70" className="h-auto w-full min-w-[518px]">
            {R_ABILITY_LEVEL_THRESHOLDS.map((threshold, index) => {
              const x = 3 + index * GAUGE_STEP;
              const prev = index === 0 ? 0 : R_ABILITY_LEVEL_THRESHOLDS[index - 1]!;
              const available = index < preset.maxLevel;
              const reached = available && calc.total >= threshold;
              const ratio =
                !available || calc.total <= prev
                  ? 0
                  : Math.min(1, (calc.total - prev) / (threshold - prev));
              const fillWidth = Math.round(ratio * (GAUGE_WIDTH - 4));
              const fillClass =
                index === preset.maxLevel - 1 && reached
                  ? 'deck-gauge-cap'
                  : reached
                    ? 'deck-gauge-full'
                    : 'deck-gauge-charge';

              return (
                <g key={threshold}>
                  <text
                    x={x + GAUGE_WIDTH / 2}
                    y="12"
                    textAnchor="middle"
                    fill={reached ? 'var(--accent-teal-strong)' : 'var(--text-muted)'}
                    fontSize="11"
                    className="font-mono"
                  >
                    L{index + 1}
                  </text>
                  <rect x={x} y="17" width={GAUGE_WIDTH} height="30" rx="2" className="deck-gauge-well" />
                  {available ? (
                    fillWidth > 0 && (
                      <rect x={x + 2} y="19" width={fillWidth} height="26" rx="1" className={fillClass} />
                    )
                  ) : (
                    <path
                      d={`M${x + 6} 41L${x + GAUGE_WIDTH - 6} 23`}
                      strokeWidth="1.5"
                      className="deck-gauge-lock"
                    />
                  )}
                  <text
                    x={x + GAUGE_WIDTH / 2}
                    y="62"
                    textAnchor="middle"
                    fill={available ? 'var(--text-secondary)' : 'var(--text-muted)'}
                    fontSize="11"
                    className="font-mono"
                  >
                    {available ? `${threshold}pt` : 'CAP'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          {calc.currentBonus ? `Current tier: ${calc.currentBonus} · ` : ''}
          Max cap: {preset.maxBonusLabel}
          {calc.nextThreshold !== null
            ? ` · Need +${calc.neededForNext} more carried pts for Lv. ${calc.level + 1} (${calc.nextThreshold} pts).`
            : ' · Maximum level reached!'}
        </p>
      </div>
    </section>
  );
});
