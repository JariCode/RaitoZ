import { useEffect, useState } from 'react';
import { CONTROLS } from '../../game/controls';
import type { RaitoMove } from '../../game/fighters/Raito';
import './TouchControls.css';

export function TouchControls({ onAction }: { onAction: (move: RaitoMove) => void }) {
  const [held, setHeld] = useState<RaitoMove[]>([]);

  useEffect(() => {
    const find = (e: KeyboardEvent) => CONTROLS.find((c) => c.code === e.code);
    const down = (e: KeyboardEvent) => {
      const c = find(e);
      if (!c || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      onAction(c.move);
      setHeld((h) => [...h, c.move]);
    };
    const up = (e: KeyboardEvent) => {
      const c = find(e);
      if (c) setHeld((h) => h.filter((m) => m !== c.move));
    };
    const blur = () => setHeld([]);
    addEventListener('keydown', down);
    addEventListener('keyup', up);
    addEventListener('blur', blur);
    return () => {
      removeEventListener('keydown', down);
      removeEventListener('keyup', up);
      removeEventListener('blur', blur);
    };
  }, [onAction]);

  return (
    <nav className="touch-controls" aria-label="Liikkeet">
      {CONTROLS.map((c) => (
        <button
          key={c.move}
          type="button"
          className={`touch-${c.tone}${held.includes(c.move) ? ' on' : ''}`}
          onPointerDown={(e) => {
            if (e.button === 0) onAction(c.move);
          }}
          // keyboard and screen reader
          onClick={(e) => {
            if (e.detail === 0) onAction(c.move);
          }}
        >
          {c.label} <kbd>{c.keyLabel}</kbd>
        </button>
      ))}
    </nav>
  );
}
