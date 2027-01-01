import { useEffect } from 'react';

export function SkipButton({ onSkip }: { onSkip: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkip();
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
