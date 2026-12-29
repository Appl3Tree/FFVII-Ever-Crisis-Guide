import { memo } from 'react';
import { Archive, KeyRound, Lock, RotateCcw } from 'lucide-react';
import type { RecoveryStatus } from '../../types/guide';

interface RecoverySpec {
  readonly label: string;
  readonly shortLabel: string;
  readonly badgeClass: string;
  readonly icon: 'archive' | 'permanent' | 'weekly' | 'replay';
}

const RECOVERY_SPECS: Record<RecoveryStatus, RecoverySpec> = {
  'eos-archived': {
    label: 'Permanent — Service Ended (EoS Oct 6, 2026)',
    shortLabel: 'Service Ended · Oct 6, 2026',
    badgeClass: 'deck-badge-attack',
    icon: 'archive',
  },
  'permanent-gone': {
    label: 'Permanent — Gone Forever (Irreversible)',
    shortLabel: 'Permanent — Irreversible',
    badgeClass: 'deck-badge-attack',
    icon: 'permanent',
  },
  'weekly-recoverable': {
    label: 'Recoverable via Weekly Key Reset (Not Permanent · EoS Archived)',
    shortLabel: 'Weekly Key Reset · Archived',
    badgeClass: 'deck-badge-amber',
    icon: 'weekly',
  },
  'story-replay': {
    label: 'Recoverable via 0-Stamina Replay (EoS Archived)',
    shortLabel: '0-Stamina Replay · Archived',
    badgeClass: 'deck-badge-teal',
    icon: 'replay',
  },
  'converted-seasonal': {
    label: 'Converted Permanent Story · 0 Steam Ach. (EoS Archived)',
    shortLabel: 'Converted Story · Archived',
    badgeClass: 'deck-badge-violet',
    icon: 'archive',
  },
};

export const RecoveryBadge = memo(function RecoveryBadge({
  status,
  compact = false,
  note,
}: {
  status: RecoveryStatus;
  compact?: boolean;
  note?: string;
}) {
  const spec = RECOVERY_SPECS[status];
  return (
    <span
      title={note ?? spec.label}
      aria-label={note ? `${spec.label} — ${note}` : spec.label}
      className={`${spec.badgeClass} inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold`}
    >
      {spec.icon === 'archive' && <Archive className="h-3 w-3 shrink-0" aria-hidden="true" />}
      {spec.icon === 'permanent' && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
      {spec.icon === 'weekly' && <KeyRound className="h-3 w-3 shrink-0" aria-hidden="true" />}
      {spec.icon === 'replay' && <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />}
      <span>{compact ? spec.shortLabel : spec.label}</span>
    </span>
  );
});
