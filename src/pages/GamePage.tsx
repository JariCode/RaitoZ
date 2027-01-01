import { Suspense, lazy, useCallback, useRef, useState } from 'react';
import type { Game } from 'phaser';
import { TouchControls } from '../components/hud/TouchControls';
import { VersusScreen } from '../components/screens/VersusScreen';
import { OPPONENTS } from '../game/fighters/opponents';
import type { RaitoMove } from '../game/fighters/Raito';
import { PhaserGame } from '../game/PhaserGame';
import { ACTION, GO, RIVAL_ACTION } from '../game/scenes/FightScene';

/* Test buttons only in development mode, the published game does not contain them */
const TestControls = import.meta.env.DEV
  ? lazy(() => import('../components/hud/TestControls').then((m) => ({ default: m.TestControls })))
  : null;

/* opponent = zero-based index of the first opponent */
export function GamePage({ opponent: first }: { opponent: number }) {
  const [opponent, setOpponent] = useState(first);
  const rival = OPPONENTS[opponent];
  const [introduced, setIntroduced] = useState(!rival?.create);
  const startMatch = useCallback(() => setIntroduced(true), []);
  const gameRef = useRef<Game>(null);
  const act = useCallback((move: RaitoMove) => {
    gameRef.current?.events.emit(ACTION, move);
  }, []);

  const go = useCallback((x: number, down: boolean, guard: boolean) => {
    gameRef.current?.events.emit(GO, { x, down, guard });
  }, []);

  if (!introduced) return <VersusScreen opponent={rival} onEnd={startMatch} />;

  return (
    <main
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        background: '#0d0609',
        userSelect: 'none',
        touchAction: 'manipulation',
      }}
    >
      <PhaserGame gameRef={gameRef} opponent={opponent} />
      <TouchControls onAction={act} onGo={go} />
      {TestControls && (
        <Suspense fallback={null}>
          <TestControls
            opponent={opponent}
            onOpponent={(next) => {
              setOpponent(next);
              setIntroduced(false);
            }}
            onIntro={() => setIntroduced(false)}
            onMove={(move) => gameRef.current?.events.emit(RIVAL_ACTION, move)}
            onAction={act}
          />
        </Suspense>
      )}
    </main>
  );
}
