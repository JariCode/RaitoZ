import { useEffect, useState } from 'react';
import type { PointerEvent } from 'react';
import { CONTROLS, DIRECTIONS, GUARD } from '../../game/controls';
import type { Direction } from '../../game/controls';
import type { RaitoMove } from '../../game/fighters/Raito';
import './TouchControls.css';

interface Props {
  onAction: (move: RaitoMove) => void;
  onGo: (x: number, down: boolean, guard: boolean) => void; // x = -1 left, 0 still, 1 right
}

type HoldId = Direction['id'] | typeof GUARD.id;
type Id = HoldId | RaitoMove;

export function TouchControls({ onAction, onGo }: Props) {
  // held keys and buttons in the order they were pressed
  const [held, setHeld] = useState<{ source: string; id: Id }[]>([]);
  const press = (source: string, id: Id) =>
    setHeld((h) => [...h.filter((q) => q.source !== source), { source, id }]);
  const release = (source: string) => setHeld((h) => h.filter((q) => q.source !== source));
  const isOn = (id: Id) => held.some((q) => q.id === id);

  // the latest of left and right wins
  const side = held.findLast((q) => q.id === 'left' || q.id === 'right')?.id;
  const x = side === 'left' ? -1 : side === 'right' ? 1 : 0;
  const down = isOn('down');
  const guard = isOn(GUARD.id);
  useEffect(() => onGo(x, down, guard), [onGo, x, down, guard]);

  useEffect(() => {
    const keydown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const d = DIRECTIONS.find((q) => q.codes.includes(e.code));
      const c = CONTROLS.find((q) => q.code === e.code);
      const g = e.code === GUARD.code;
      if (d || g) e.preventDefault(); // the page does not scroll and a focused button is not pressed
      if (e.repeat || (!d && !c && !g)) return;
      if (c) onAction(c.move);
      if (d?.id === 'up') onAction('leap');
      press(e.code, g ? GUARD.id : d ? d.id : c!.move);
    };
    const keyup = (e: KeyboardEvent) => {
      if (e.code === GUARD.code) e.preventDefault();
      release(e.code);
    };
    const blur = () => setHeld([]);
    addEventListener('keydown', keydown);
    addEventListener('keyup', keyup);
    addEventListener('blur', blur);
    return () => {
      removeEventListener('keydown', keydown);
      removeEventListener('keyup', keyup);
      removeEventListener('blur', blur);
    };
  }, [onAction]);

  // a direction or the block stays on until the finger is lifted, even if it slides off the button
  const hold = (id: HoldId) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      if (id === 'up') onAction('leap');
      press(`touch-${id}`, id);
    },
    onLostPointerCapture: () => release(`touch-${id}`),
  });

  return (
    <nav className="touch-controls" aria-label="Liikkeet" onContextMenu={(e) => e.preventDefault()}>
      <div className="touch-directions">
        {DIRECTIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            className={`touch-light touch-${d.id}${isOn(d.id) ? ' on' : ''}`}
            aria-label={d.name}
            {...hold(d.id)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3 L21 14 H15.500 V21 H8.500 V14 H3 Z" transform={`rotate(${d.turn} 12 12)`} />
            </svg>
          </button>
        ))}
      </div>
      <div className="touch-moves">
        {CONTROLS.map((c) => (
          <button
            key={c.move}
            type="button"
            className={`touch-${c.tone}${isOn(c.move) ? ' on' : ''}`}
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
        <button type="button" className={`touch-light${guard ? ' on' : ''}`} {...hold(GUARD.id)}>
          {GUARD.label} <kbd>{GUARD.keyLabel}</kbd>
        </button>
      </div>
    </nav>
  );
}
