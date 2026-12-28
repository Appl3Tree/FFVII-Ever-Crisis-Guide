import { useState } from 'react';
import { AlertTriangle, Cloud, GitMerge, Laptop, LogOut } from 'lucide-react';
import { getProgressLabel } from '../../data/achievementsAndLabels';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ModalShell } from './ModalShell';

const NOTE_LABELS: Readonly<Record<string, string>> = {
  'hub-notes': 'Command Hub Notes',
  'campaign-notes': 'Story Campaigns Scratchpad',
  'endgame-notes': 'Endgame Trials & Dungeon Notes',
  'expedition-notes': 'Roster & Expeditions Notes',
  'bestiary-notes': 'Boss Strategy Notes',
  'armory-notes': 'Armory & Materia Forge Notes',
  'achievement-notes': 'Achievements & Archive Notes',
};

export function SyncConflictModal() {
  const { conflict: syncConflict, state, resolveConflict, signOut } = useGuideProgress();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!syncConflict) return null;

  const spoilerSafe = state.preferences.spoilerSafe;
  const localCount = Object.keys(syncConflict.localState.checked).length;
  const cloudCount = Object.keys(syncConflict.cloudState.checked).length;

  const handleChoice = async (choice: 'local' | 'cloud' | 'merge') => {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await resolveConflict(choice);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resolve sync conflict right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const ok = await signOut();
      if (!ok) setError('Could not sign out right now. Please try again.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign out right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      open={Boolean(syncConflict)}
      onClose={() => void handleSignOut()}
      title="Resolve Cloud Sync Conflict"
      subtitle="Both this device and your cloud save have progress or note differences. Pick how to reconcile them before syncing continues."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {error && (
          <div role="alert" className="deck-callout-attack flex items-start gap-2 p-3 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-attack-strong)]" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="deck-inset space-y-2 p-3.5">
            <h3 className="inline-flex items-center gap-2 font-deck text-sm font-bold text-[var(--accent-defense-strong)]">
              <Laptop className="h-4 w-4" aria-hidden="true" />
              This Device ({localCount} checked)
            </h3>
            {syncConflict.addedLocalIds.length > 0 ? (
              <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                {syncConflict.addedLocalIds.slice(0, 8).map((id) => (
                  <li key={id}>{getProgressLabel(id, spoilerSafe)}</li>
                ))}
                {syncConflict.addedLocalIds.length > 8 && (
                  <li>+{syncConflict.addedLocalIds.length - 8} more items</li>
                )}
              </ul>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">No unique checked items on this device.</p>
            )}
          </div>

          <div className="deck-inset space-y-2 p-3.5">
            <h3 className="inline-flex items-center gap-2 font-deck text-sm font-bold text-[var(--accent-teal-strong)]">
              <Cloud className="h-4 w-4" aria-hidden="true" />
              Cloud Save ({cloudCount} checked)
            </h3>
            {syncConflict.addedCloudIds.length > 0 ? (
              <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                {syncConflict.addedCloudIds.slice(0, 8).map((id) => (
                  <li key={id}>{getProgressLabel(id, spoilerSafe)}</li>
                ))}
                {syncConflict.addedCloudIds.length > 8 && (
                  <li>+{syncConflict.addedCloudIds.length - 8} more items</li>
                )}
              </ul>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">No unique checked items in cloud save.</p>
            )}
          </div>
        </div>

        {(syncConflict.differingNoteKeys.length > 0 || syncConflict.differingWatchpointIds.length > 0) && (
          <div className="deck-inset space-y-2 p-3.5 text-xs">
            <h3 className="font-deck text-sm font-bold text-[var(--accent-amber-strong)]">
              Additional Differences
            </h3>
            {syncConflict.differingNoteKeys.length > 0 && (
              <p className="text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Notes differ in: </strong>
                {syncConflict.differingNoteKeys.map((k) => NOTE_LABELS[k] ?? k).join(', ')}
              </p>
            )}
            {syncConflict.differingWatchpointIds.length > 0 && (
              <p className="text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Reviewed watchpoints differ: </strong>
                {syncConflict.differingWatchpointIds.length}{' '}
                {syncConflict.differingWatchpointIds.length === 1 ? 'watchpoint' : 'watchpoints'}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleChoice('merge')}
            className="deck-btn-primary deck-touch inline-flex items-center gap-2 px-4 text-xs"
          >
            <GitMerge className="h-4 w-4" aria-hidden="true" />
            Merge Both (Recommended)
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleChoice('local')}
            className="deck-btn-ghost deck-touch px-4 text-xs font-semibold"
          >
            Keep This Device
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleChoice('cloud')}
            className="deck-btn-ghost deck-touch px-4 text-xs font-semibold"
          >
            Keep Cloud Save
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSignOut()}
            className="deck-btn-ghost deck-touch ml-auto inline-flex items-center gap-1.5 px-3 text-xs font-semibold text-[var(--accent-attack-strong)]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out Instead
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
