import { useEffect, useRef } from 'react';
import { OPPONENTS, drawSilhouette } from '../../game/fighters/opponents';
import type { Opponent } from '../../game/fighters/opponents';

function Card({ opponent, index, won }: { opponent: Opponent; index: number; won: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const observer = new ResizeObserver(() => drawSilhouette(cv, opponent));
    observer.observe(cv);
    return () => observer.disconnect();
  }, [opponent]);

  return (
    <li className={won ? 'card won' : 'card'}>
      <canvas ref={canvasRef} role="img" aria-label={`Siluetti: ${opponent.name}`} />
      <b>{opponent.name}</b>
      <span>{opponent.boss ? 'Finaali' : `Ottelu ${index + 1}`}</span>
    </li>
  );
}

export function FighterCards({ beaten }: { beaten: number }) {
  return (
    <section className="band" id="foes">
      <div className="in">
        <h2>Kaksitoista mestaria odottaa</h2>
        <p>RaitoZ kohtaa heidät yksi kerrallaan. Hahmo paljastuu, kun olet voittanut sen.</p>
        <ol className="cards">
          {OPPONENTS.map((o, i) => (
            <Card key={o.name} opponent={o} index={i} won={i < beaten} />
          ))}
        </ol>
      </div>
    </section>
  );
}
