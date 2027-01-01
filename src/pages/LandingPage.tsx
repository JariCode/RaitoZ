import { useRef, useState } from 'react';
import { Controls } from '../components/landing/Controls';
import { FighterCards } from '../components/landing/FighterCards';
import { Footer } from '../components/landing/Footer';
import { Hero } from '../components/landing/Hero';
import { OPPONENTS } from '../game/fighters/opponents';
import { clearGame, loadGame } from '../storage/saveGame';
import './LandingPage.css';

interface Props {
  onStart: () => void;
  onContinue: (opponent: number) => void;
}

export function LandingPage({ onStart, onContinue }: Props) {
  const [save] = useState(loadGame);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const beaten = save?.beaten ?? 0;
  // once everyone is beaten, there is no next opponent
  const canContinue = save !== null && beaten < OPPONENTS.length;

  const restart = () => {
    clearGame();
    onStart();
  };

  return (
    <div className="landing">
      <Hero
        onStart={() => (save ? dialogRef.current?.showModal() : onStart())}
        onContinue={canContinue ? () => onContinue(beaten) : undefined}
      />
      <main>
        <FighterCards beaten={beaten} />
        <Controls />
      </main>
      <Footer />
      <dialog ref={dialogRef} aria-labelledby="restart-title">
        <h2 id="restart-title">Aloitetaanko alusta?</h2>
        <p>Nykyinen tallennus poistetaan, eikä sitä voi palauttaa.</p>
        <div className="acts">
          <button className="go alt" type="button" onClick={() => dialogRef.current?.close()}>
            Peruuta
          </button>
          <button className="go" type="button" onClick={restart}>
            Aloita alusta
          </button>
        </div>
      </dialog>
    </div>
  );
}
