import { Suspense, lazy, useCallback, useState } from 'react';
import { Logo } from './components/Logo';
import { CutscenePlayer } from './components/cutscene/CutscenePlayer';
import { INTRO } from './cutscenes/intro';
import { LandingPage } from './pages/LandingPage';

/* Phaser is only in this part, so the landing page opens without it */
const loadGamePage = () => import('./pages/GamePage');
const GamePage = lazy(() => loadGamePage().then((m) => ({ default: m.GamePage })));

type View = { name: 'landing' } | { name: 'intro' } | { name: 'game'; opponent: number };

export function App() {
  const [view, setView] = useState<View>({ name: 'landing' });
  const play = useCallback((opponent: number) => setView({ name: 'game', opponent }), []);
  const playFirst = useCallback(() => play(0), [play]);

  if (view.name === 'landing') {
    return (
      <LandingPage
        onStart={() => {
          // the game loads in the background during the story. An error surfaces only when the game is opened.
          loadGamePage().catch(() => {});
          setView({ name: 'intro' });
        }}
        onContinue={play}
      />
    );
  }
  if (view.name === 'intro') {
    return (
      <CutscenePlayer
        scenes={INTRO}
        label="Alkutarina: kutsu kumiteen saapuu, RaitoZ solmii vyönsä, avaa silmänsä, kävelee käytävää pitkin ja ovet aukeavat areenalle."
        logo={<Logo />}
        onEnd={playFirst}
      />
    );
  }
  return (
    <Suspense fallback={null}>
      <GamePage opponent={view.opponent} />
    </Suspense>
  );
}
