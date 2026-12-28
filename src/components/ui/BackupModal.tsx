import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AlertTriangle, CheckCircle2, Copy, Download, RotateCcw, Upload } from 'lucide-react';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import {
  createBackupModalSessionController,
  type BackupModalSessionController,
} from '../../lib/backupModalSession';
import { MAX_IMPORT_BYTES } from '../../lib/storage';
import { ModalShell } from './ModalShell';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
}

export function BackupModal({ open, onClose }: BackupModalProps) {
  const { getAuthGeneration, exportBackup, importBackup, resetAllProgress } = useGuideProgress();
  const [pasteText, setPasteText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);

  const getAuthGenRef = useRef(getAuthGeneration);
  getAuthGenRef.current = getAuthGeneration;
  const controllerRef = useRef<BackupModalSessionController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = createBackupModalSessionController(() => getAuthGenRef.current());
  }
  const resetTriggerRef = useRef<HTMLButtonElement | null>(null);
  const cancelResetRef = useRef<HTMLButtonElement | null>(null);
  const prevConfirmResetRef = useRef(false);

  const handleClose = () => {
    controllerRef.current!.closeOrUnmountSession();
    onClose();
  };

  useEffect(() => {
    const ctrl = controllerRef.current!;
    if (!open) {
      ctrl.closeOrUnmountSession();
      return undefined;
    }
    ctrl.openSession();
    setPasteText('');
    setStatusMessage(null);
    setErrorMessage(null);
    setConfirmReset(false);
    setBusy(false);
    return () => {
      ctrl.closeOrUnmountSession();
    };
  }, [open]);

  useEffect(() => {
    const prev = prevConfirmResetRef.current;
    prevConfirmResetRef.current = confirmReset;
    if (!open) return undefined;
    if (!prev && confirmReset) {
      const f = window.requestAnimationFrame(() => cancelResetRef.current?.focus());
      return () => window.cancelAnimationFrame(f);
    }
    if (prev && !confirmReset) {
      const f = window.requestAnimationFrame(() => resetTriggerRef.current?.focus());
      return () => window.cancelAnimationFrame(f);
    }
    return undefined;
  }, [open, confirmReset]);

  const handleDownload = () => {
    if (busy) return;
    setErrorMessage(null);
    setStatusMessage(null);
    let url: string | null = null;
    try {
      const text = exportBackup();
      const blob = new Blob([text], { type: 'application/json' });
      url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ff7-ever-crisis-deck-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      try {
        a.click();
      } finally {
        document.body.removeChild(a);
      }
      setStatusMessage('Backup file downloaded cleanly.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not create the backup file right now.',
      );
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  };

  const handleCopy = async () => {
    if (busy) return;
    const ctrl = controllerRef.current!;
    const ticket = ctrl.beginAsyncRead();
    setErrorMessage(null);
    setStatusMessage(null);
    let text = '';
    try {
      text = exportBackup();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not prepare your backup text right now.',
      );
      return;
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      setBusy(true);
      try {
        await navigator.clipboard.writeText(text);
        if (!ctrl.isTicketCurrent(ticket)) return;
        setStatusMessage('Backup text copied to clipboard.');
        return;
      } catch {
        if (!ctrl.isTicketCurrent(ticket)) return;
      } finally {
        if (ctrl.isTicketCurrent(ticket)) setBusy(false);
      }
    }
    if (!ctrl.isTicketCurrent(ticket)) return;
    setPasteText(text);
    setStatusMessage('Backup text placed in the box below so you can copy it manually.');
  };

  const applyImportText = (rawText: string, expectedGeneration: number) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setBusy(true);
    try {
      const { checkedCount, notesCount, persisted } = importBackup(rawText, expectedGeneration);
      if (!persisted) {
        setPasteText((prev) => (prev.trim().length > 0 ? prev : rawText));
        setErrorMessage('Your backup was loaded for this session, but browser storage could not save it.');
        return;
      }
      setStatusMessage(
        `Restored ${checkedCount} completed ${checkedCount === 1 ? 'item' : 'items'} and ${notesCount} saved ${notesCount === 1 ? 'note' : 'notes'}.`,
      );
      setPasteText('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'That backup file could not be restored.');
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || busy) return;
    setStatusMessage(null);
    setErrorMessage(null);
    if (file.size > MAX_IMPORT_BYTES) {
      setErrorMessage('That backup exceeds the 1 MB size limit.');
      return;
    }
    const ctrl = controllerRef.current!;
    const ticket = ctrl.beginAsyncRead();
    setBusy(true);
    try {
      const text = await file.text();
      if (!ctrl.isTicketCurrent(ticket)) return;
      applyImportText(text, ticket.authGeneration);
    } catch {
      if (!ctrl.isTicketCurrent(ticket)) return;
      setErrorMessage('Could not read the selected file.');
      setBusy(false);
    }
  };

  const handleReset = () => {
    if (busy) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setConfirmReset(false);
    try {
      const persisted = resetAllProgress(controllerRef.current!.getPinnedAuthGeneration());
      if (!persisted) {
        setErrorMessage('Progress was cleared for this session, but browser storage could not save the change.');
        return;
      }
      setStatusMessage('All checklist progress and notes have been cleared.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Account state changed before reset ran. Re-open this dialog to try again.',
      );
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={handleClose}
      title="Backup & Restore Progress"
      subtitle="Export a portable copy of your FFVII: Ever Crisis Command Deck checklist and notes, or restore from an earlier backup."
    >
      <div className="space-y-4">
        {statusMessage && (
          <div role="status" className="deck-callout-defense flex items-start gap-2 p-3 text-sm">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-defense-strong)]" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div role="alert" className="deck-callout-attack flex items-start gap-2 p-3 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-attack-strong)]" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <section className="deck-inset space-y-2.5 p-4">
          <h3 className="font-deck text-sm font-bold">Export Current Progress</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Saves all completed Chapters, Summons, Towers, Crisis Dungeons, Expeditions, Steam Achievements, notes, and preferences.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={handleDownload} className="deck-btn-primary deck-touch inline-flex items-center gap-2 px-4 text-xs">
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Backup File
            </button>
            <button type="button" disabled={busy} onClick={handleCopy} className="deck-btn-ghost deck-touch inline-flex items-center gap-2 px-4 text-xs font-semibold">
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy Backup Text
            </button>
          </div>
        </section>

        <section className="deck-inset space-y-3 p-4">
          <h3 className="font-deck text-sm font-bold">Restore From Backup</h3>
          <label
            className={`deck-btn-ghost deck-touch inline-flex items-center gap-2 px-4 text-xs font-semibold focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--focus-ring)] ${
              busy ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
            }`}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Choose Backup File (.json)
            <input
              type="file"
              disabled={busy}
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <div className="space-y-2">
            <label htmlFor="deck-backup-paste" className="block text-xs font-semibold text-[var(--text-secondary)]">
              Or paste backup text
            </label>
            <textarea
              id="deck-backup-paste"
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste the backup text you copied earlier…"
              className="deck-control w-full p-2.5 font-mono text-xs"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy || pasteText.trim().length === 0}
                onClick={() => applyImportText(pasteText, controllerRef.current!.getPinnedAuthGeneration())}
                className="deck-btn-primary deck-touch px-4 text-xs disabled:opacity-60"
              >
                Restore Pasted Backup
              </button>
              {pasteText.trim().length > 0 && (
                <button type="button" onClick={() => setPasteText('')} className="deck-btn-ghost deck-touch px-3 text-xs font-semibold">
                  Clear
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="deck-inset space-y-2.5 p-4">
          <h3 className="font-deck text-sm font-bold text-[var(--accent-attack-strong)]">Start Fresh</h3>
          {!confirmReset ? (
            <button
              ref={resetTriggerRef}
              type="button"
              onClick={() => setConfirmReset(true)}
              className="deck-btn-ghost deck-touch inline-flex items-center gap-2 px-4 text-xs font-semibold text-[var(--accent-attack-strong)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset All Progress
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-[var(--text-secondary)]">
                This clears every checked item and personal note in this guide. Export a backup first if you might want them later.
              </p>
              <div className="flex flex-wrap gap-2">
                <button ref={cancelResetRef} type="button" onClick={() => setConfirmReset(false)} className="deck-btn-ghost deck-touch px-4 text-xs font-semibold">
                  Cancel
                </button>
                <button type="button" onClick={handleReset} className="deck-btn-danger deck-touch px-4 text-xs">
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </ModalShell>
  );
}
