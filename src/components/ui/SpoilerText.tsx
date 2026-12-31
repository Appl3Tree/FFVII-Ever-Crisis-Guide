import { memo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { redactSpoilers } from '../../lib/spoiler';

export const SpoilerText = memo(function SpoilerText({
  text,
  spoilerSafe,
  allowReveal = false,
}: {
  text: string;
  spoilerSafe: boolean;
  allowReveal?: boolean;
}) {
  const [revealed, setRevealed] = useState(false);

  if (!spoilerSafe) return <>{text}</>;
  const redacted = redactSpoilers(text, true);
  if (redacted === text) return <>{text}</>;

  if (!allowReveal) {
    return <span>{redacted}</span>;
  }

  return (
    <span className="inline">
      <span>{revealed ? text : redacted}</span>{' '}
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        aria-pressed={revealed}
        className="deck-badge inline-flex items-center gap-1 px-1.5 py-0.5 align-baseline font-sans text-[11px] font-semibold tracking-normal hover:border-[var(--accent-teal)]"
      >
        {revealed ? (
          <>
            <EyeOff className="h-3 w-3" aria-hidden="true" />
            Hide spoiler
          </>
        ) : (
          <>
            <Eye className="h-3 w-3" aria-hidden="true" />
            Reveal spoiler
          </>
        )}
      </button>
    </span>
  );
});

export const SpoilerRevealTitle = memo(function SpoilerRevealTitle({
  safeText,
  realText,
  spoilerSafe,
}: {
  safeText: string;
  realText: string;
  spoilerSafe: boolean;
}) {
  const [revealed, setRevealed] = useState(false);
  if (!spoilerSafe || safeText === realText) {
    return <>{realText}</>;
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span>{revealed ? realText : safeText}</span>
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        aria-pressed={revealed}
        className="deck-badge inline-flex items-center gap-1 px-2 py-0.5 font-sans text-xs font-semibold tracking-normal hover:border-[var(--accent-teal)]"
      >
        {revealed ? (
          <>
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            Hide spoiler
          </>
        ) : (
          <>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Plot spoiler
          </>
        )}
      </button>
    </span>
  );
});
