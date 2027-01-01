import { useEffect } from 'react';

export function SkipButton({ onSkip }: { onSkip: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // a held key must not skip the next screen too
      if (e.key === 'Escape' && !e.repeat) onSkip();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [onSkip]);

  return (
    <button className="cutscene-skip" type="button" onClick={onSkip}>
      Ohita
    </button>
  );
}
