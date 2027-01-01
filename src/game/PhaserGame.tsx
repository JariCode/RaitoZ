import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { CANVAS, Game, Scale } from 'phaser';
import { OPPONENTS } from './fighters/opponents';
import { FightScene } from './scenes/FightScene';

/* Pixel ratio: a sharp image on dense screens, but at most 2600 pixels */
function measure(parent: HTMLElement) {
  const w = parent.clientWidth || 1;
  const h = parent.clientHeight || 1;
  const ratio = Math.min(devicePixelRatio || 1, 2, 2600 / Math.max(w, h));
  return { width: Math.round(w * ratio), height: Math.round(h * ratio), zoom: 1 / ratio };
}

interface Props {
  gameRef: RefObject<Game | null>;
  opponent: number;
}

export function PhaserGame({ gameRef, opponent }: Props) {
  const parentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = parentRef.current;
    if (!parent) return;

    let game: Game | null = null;
    let cancelled = false;

    const start = () => {
      if (cancelled) return;
      game = new Game({
        // All graphics are Canvas 2D. WebGL would have to upload the fighter image to the GPU every frame.
        type: CANVAS,
        parent,
        backgroundColor: '#1b0f12',
        banner: false,
        scale: { mode: Scale.NONE, ...measure(parent) },
        scene: [FightScene],
      });
      // the match reads the opponent from here
      game.registry.set('opponent', opponent);
      gameRef.current = game;
    };
    // Phaser cannot change the font afterwards, so the font is awaited. The game starts even if loading fails.
    document.fonts.load('24px "Reggae One"').then(start, start);

    const resize = () => {
      if (!game?.isBooted) return;
      const { width, height, zoom } = measure(parent);
      game.scale.zoom = zoom;
      game.scale.resize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(parent);

    // StrictMode runs the effect twice: the previous game and its canvas are removed here
    return () => {
      cancelled = true;
      observer.disconnect();
      gameRef.current = null;
      game?.destroy(true);
    };
  }, [gameRef, opponent]);

  const rival = OPPONENTS[opponent];
  const fighters = rival?.create ? `RaitoZ ja ${rival.name} vastakkain` : 'RaitoZ taisteluasennossa';

  return (
    <div
      ref={parentRef}
      role="img"
      aria-label={`${fighters} maanalaisessa kumite-salissa`}
      style={{ width: '100%', height: '100%', overflow: 'hidden' }}
    />
  );
}
