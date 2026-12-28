import { memo, useId } from 'react';
import { NotebookPen } from 'lucide-react';
import type { ValidNoteKey } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { MAX_NOTE_LENGTH } from '../../lib/storage';

export const ScratchpadBox = memo(function ScratchpadBox({
  noteKey,
  label,
  placeholder,
}: {
  noteKey: ValidNoteKey;
  label: string;
  placeholder?: string;
}) {
  const { state, setNote } = useGuideProgress();
  const value = state.notes[noteKey] ?? '';
  const textareaId = useId();

  return (
    <section className="deck-card space-y-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={textareaId} className="inline-flex items-center gap-2 font-deck text-sm font-bold">
          <NotebookPen className="h-4 w-4 text-[var(--accent-teal-strong)]" aria-hidden="true" />
          {label}
        </label>
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {value.length} / {MAX_NOTE_LENGTH.toLocaleString()}
        </span>
      </div>
      <textarea
        id={textareaId}
        rows={3}
        maxLength={MAX_NOTE_LENGTH}
        value={value}
        onChange={(e) => setNote(noteKey, e.target.value)}
        placeholder={placeholder ?? 'Track wishlist weapons, OB targets, summon sigil loadouts, or personal notes…'}
        className="deck-control w-full resize-y p-3 text-sm"
      />
    </section>
  );
});
