import { useCallback, useRef, useState } from 'react';
import type { Game } from 'phaser';
import { TouchControls } from '../components/hud/TouchControls';
import { VersusScreen } from '../components/screens/VersusScreen';
import { OPPONENTS } from '../game/fighters/opponents';
import type { RaitoMove } from '../game/fighters/Raito';
import { PhaserGame } from '../game/PhaserGame';
import { ACTION } from '../game/scenes/FightScene';

/* opponent = zero-based index of the opponent */
export function GamePage({ opponent }: { opponent: number }) {
  const rival = OPPONENTS[opponent];
  const [introduced, setIntroduced] = useState(!rival?.create);
  const startMatch = useCallback(() => setIntroduced(true), []);
  const gameRef = useRef<Game>(null);
  const act = useCallback((move: RaitoMove) => {
    gameRef.current?.events.emit(ACTION, move);
  }, []);

  if (!introduced) return <VersusScreen opponent={rival} onEnd={startMatch} />;

  return (
    <main
      style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#0d0609', userSelect: 'none', touchAction: 'manipulation' }}
    >
      <PhaserGame gameRef={gameRef} opponent={opponent} />
      <TouchControls onAction={act} />
    </main>
  );
}
