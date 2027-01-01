import { useCallback, useRef } from 'react';
import type { Game } from 'phaser';
import { TouchControls } from '../components/hud/TouchControls';
import type { RaitoMove } from '../game/fighters/Raito';
import { PhaserGame } from '../game/PhaserGame';
import { ACTION } from '../game/scenes/FightScene';

/* opponent = zero-based index of the opponent */
export function GamePage({ opponent }: { opponent: number }) {
  const gameRef = useRef<Game>(null);
  const act = useCallback((move: RaitoMove) => {
    gameRef.current?.events.emit(ACTION, move);
  }, []);

  return (
    <main
      style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#1b0f12', userSelect: 'none', touchAction: 'manipulation' }}
    >
      <PhaserGame gameRef={gameRef} opponent={opponent} />
      <TouchControls onAction={act} />
    </main>
  );
}
