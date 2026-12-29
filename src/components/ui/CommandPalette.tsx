import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { runSearchWithTotal, type SearchRecord } from '../../lib/search';
import { ModalShell } from './ModalShell';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  spoilerSafe: boolean;
  onSelectResult: (record: SearchRecord) => void;
}

export function CommandPalette({
  open,
  onClose,
  spoilerSafe,
  onSelectResult,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const listboxId = useId();
  const listRef = useRef<HTMLUListElement | null>(null);
  const keyboardNavRef = useRef(false);

  const { results, totalMatches } = useMemo(
    () => (open ? runSearchWithTotal(query, spoilerSafe, 36) : { results: [], totalMatches: 0 }),
    [open, query, spoilerSafe],
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, spoilerSafe]);

  useEffect(() => {
    if (!open || !keyboardNavRef.current) return;
    keyboardNavRef.current = false;
    const el = listRef.current?.children[activeIndex];
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  const activeRecord = results[activeIndex];

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Search Ever Crisis Command Deck"
      subtitle="Jump to any Story Chapter, Character, Summon Trial, Battle Tower, Crisis Dungeon, Highwind Relic, Chocobo Region, Boss, Weapon, Materia Recipe, Exchange, or Steam Achievement."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            type="search"
            role="combobox"
            data-autofocus
            aria-autocomplete="list"
            aria-expanded={results.length > 0}
            aria-controls={results.length > 0 ? listboxId : undefined}
            aria-activedescendant={activeRecord ? `${listboxId}-opt-${activeIndex}` : undefined}
            aria-label="Search Ever Crisis Command Deck"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                keyboardNavRef.current = true;
                setActiveIndex((idx) => (results.length ? (idx + 1) % results.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                keyboardNavRef.current = true;
                setActiveIndex((idx) => (results.length ? (idx - 1 + results.length) % results.length : 0));
              } else if (e.key === 'Enter' && activeRecord) {
                e.preventDefault();
                onSelectResult(activeRecord);
                onClose();
              }
            }}
            placeholder={
              spoilerSafe
                ? 'Try “Murasame”, “Ramuh”, “Midgar Falls B100”, “Centipede”, “Debrave”, “Mythril Ore”…'
                : 'Try “Omnislash”, “Ramuh”, “Midgar Falls B100”, “Centipede”, “Debrave”, “Mythril Ore”…'
            }
            className="deck-control w-full pl-9 pr-10 text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="deck-touch absolute right-1 inline-flex items-center justify-center px-2 text-[var(--text-muted)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p role="status" aria-live="polite" className="font-mono text-xs text-[var(--text-secondary)]">
          {query.trim()
            ? totalMatches === 0
              ? 'No matching entries found.'
              : `Showing ${results.length} of ${totalMatches} matches${spoilerSafe ? ' · Spoiler-Safe ON' : ''}`
            : `Quick Campaign Jumps (${results.length} timelines)`}
        </p>

        {results.length > 0 && (
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label="Search results"
            className="max-h-[52vh] space-y-1.5 overflow-y-auto pr-1"
          >
            {results.map((rec, idx) => {
              const selected = idx === activeIndex;
              return (
                <li
                  key={`${rec.kind}-${rec.id}`}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelectResult(rec);
                    onClose();
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-[3px] border px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? 'border-[var(--accent-defense)] bg-[var(--accent-defense-soft)] shadow-[inset_3px_0_var(--signal-cyan)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="deck-badge-teal rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                        {rec.kind}
                      </span>
                      <span className="font-deck text-sm font-bold text-[var(--text-primary)]">
                        {rec.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">{rec.subtitle}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </ModalShell>
  );
}
