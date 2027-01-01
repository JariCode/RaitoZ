import { useEffect, useRef } from 'react';
import { Arena, figureScale } from '../../game/arena';
import type { LampSpot } from '../../game/arena';
import { Raito } from '../../game/fighters/Raito';
import { Logo } from '../Logo';

const LAMPS: LampSpot[] = [
  [-228, -560, 1],
  [232, -585, 0.9],
  [430, -515, 1.1],
  [650, -560, 1.05],
];
const FX = -12; // Raito's offset from the centre of the ring

interface Props {
  onStart: () => void;
  onContinue?: () => void; // missing when there is nothing to continue
}

export function Hero({ onStart, onContinue }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const g = cv?.getContext('2d');
    if (!cv || !g) return;

    const arena = new Arena(LAMPS);
    const raito = new Raito();
    let size = 1; // size of Raito compared to the arena
    let time = 0;
    let last = 0;
    let raf = 0;

    const render = (dt: number) => {
      time += dt;
      raito.update(dt, time);
      arena.draw(g, time);
      arena.world(g, FX, size);
      raito.draw(g);
      arena.drawFront(g, time);
    };
    const frame = (now: number) => {
      render(Math.min(0.05, Math.max(0, (now - last) / 1000)));
      last = now;
      raf = requestAnimationFrame(frame);
    };

    const resize = new ResizeObserver(() => {
      const { clientWidth: W, clientHeight: H } = cv;
      if (!W || !H) return;
      const D = Math.min(devicePixelRatio || 1, 2, 2600 / Math.max(W, H));
      cv.width = Math.round(W * D);
      cv.height = Math.round(H * D);
      size = figureScale(W, H);
      // in portrait the logo is on top with Raito below it, in landscape Raito is on the right and the logo on the left
      const tall = W < H * 1.1;
      const S = tall ? Math.min(H / 1010, W / 560) : Math.min(H / 720, W / 1000);
      arena.layout(W, H, D, S, tall ? W / 2 : W * 0.7, H * (tall ? 0.79 : 0.84));
      render(0);
    });
    resize.observe(cv);

    // the animation runs only while the hero is visible
    const visible = new IntersectionObserver((entries) => {
      cancelAnimationFrame(raf);
      if (!entries[entries.length - 1].isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    });
    visible.observe(cv);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      visible.disconnect();
    };
  }, []);

  return (
    <header id="hero">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="RaitoZ taisteluasennossa valaistun paperiseinän edessä"
      />
      <div className="title">
        <h1>
          <Logo />
        </h1>
        <div className="acts">
          <button className="go" type="button" onClick={onStart}>
            Aloita kumite
          </button>
          {onContinue && (
            <button className="go alt" type="button" onClick={onContinue}>
              Jatka
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
