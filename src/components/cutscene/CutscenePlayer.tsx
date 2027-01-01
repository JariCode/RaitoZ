import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Stage } from '../../cutscenes/stage';
import type { Scene } from '../../cutscenes/stage';
import { SkipButton } from './SkipButton';
import './CutscenePlayer.css';

const FADE = 0.3; // fade between scenes, in seconds

interface Props {
  scenes: Scene[];
  label: string; // description for screen readers
  logo?: ReactNode; // the scene reveals the logo itself
  hold?: number; // how long the last image stays at the end, in seconds
  skipTop?: boolean; // moves the skip button to the top corner
  onEnd: () => void; // the story ended or was skipped
}

/* scenes and onEnd must stay the same during the whole show: a change restarts the story */
export function CutscenePlayer({ scenes, label, logo, hold = 1, skipTop = false, onEnd }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const g = cv?.getContext('2d');
    if (!cv || !g) return;

    const logoEl = logoRef.current;
    const stage = new Stage(cv, g, logoEl);
    const draws = scenes.map((s) => s.setup(stage));
    const total = scenes.reduce((sum, s) => sum + s.duration, 0);
    let time = 0;
    let last = 0;
    let raf = 0;
    let ready = false;
    let closed = false;

    const render = (dt: number) => {
      let t = Math.min(time, total);
      let i = 0;
      while (i < scenes.length - 1 && t >= scenes[i].duration) t -= scenes[i++].duration;
      const final = i === scenes.length - 1;
      if (logoEl) logoEl.style.visibility = 'hidden';
      g.globalAlpha = 1;
      draws[i](t, dt, time);
      const dark = Math.max(1 - t / FADE, final ? 0 : 1 - (scenes[i].duration - t) / FADE);
      if (dark > 0) {
        stage.cam();
        g.globalAlpha = Math.min(1, dark);
        stage.fill('#0d0609');
        g.globalAlpha = 1;
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      render(dt);
      if (time >= total + hold) onEnd();
      else raf = requestAnimationFrame(frame);
    };
    // starts the loop, and stops it while the tab is hidden
    const play = () => {
      cancelAnimationFrame(raf);
      if (closed || !ready || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = cv;
      if (!w || !h) return;
      stage.fit(w, h);
      if (ready) render(0);
    };
    resize(); // the first frame may come before the observer reports the size
    const observer = new ResizeObserver(resize);
    observer.observe(cv);
    document.addEventListener('visibilitychange', play);

    // have the font ready before the start, but do not wait for it forever
    const start = () => {
      ready = true;
      play();
    };
    const timeout = new Promise((done) => setTimeout(done, 2500));
    Promise.race([document.fonts.load('40px "Reggae One"'), timeout]).then(start, start);

    return () => {
      closed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener('visibilitychange', play);
    };
  }, [scenes, hold, onEnd]);

  return (
    <div className={skipTop ? 'cutscene skip-top' : 'cutscene'}>
      <canvas ref={canvasRef} role="img" aria-label={label} />
      {logo && (
        <div ref={logoRef} className="cutscene-logo">
          {logo}
        </div>
      )}
      <SkipButton onSkip={onEnd} />
    </div>
  );
}
