import { memo } from 'react';
import { Check } from 'lucide-react';

interface DeckCheckboxProps {
  id?: string;
  itemId?: string;
  checked: boolean;
  onChange?: () => void;
  onToggleId?: (id: string) => void;
  ariaLabel: string;
}

export const DeckCheckbox = memo(function DeckCheckbox({
  id,
  itemId,
  checked,
  onChange,
  onToggleId,
  ariaLabel,
}: DeckCheckboxProps) {
  const handleChange = () => {
    if (onToggleId && itemId !== undefined) onToggleId(itemId);
    else onChange?.();
  };

  return (
    <span className="deck-touch relative inline-flex shrink-0 items-center justify-center">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        aria-label={ariaLabel}
        className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
      />
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 items-center justify-center rounded-[3px] border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus-ring)] ${
          checked
            ? 'border-[var(--accent-teal)] bg-[var(--accent-teal)] text-[var(--on-command)]'
            : 'border-[var(--border-control)] bg-[var(--bg-card)] text-transparent'
        }`}
      >
        <Check className="h-3.5 w-3.5 stroke-[3]" />
      </span>
    </span>
  );
});
