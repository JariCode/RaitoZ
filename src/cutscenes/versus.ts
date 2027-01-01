/* Introduction before a match: the opponent steps into the light, then the split versus screen. */
import { Arena, arenaScale, calm, figureScale, radial, stageY } from '../game/arena';
import { INK, TAU, clamp, inn, lerp, out, seg } from '../game/fighters/Fighter';
import { Raito } from '../game/fighters/Raito';
import { star } from '../game/star';
import type { Opponent } from '../game/fighters/opponents';
import type { Scene, Stage } from './stage';

const sin = Math.sin;
const cos = Math.cos;
const SPLIT = 3.25; // start of the split screen, unless the opponent has a longer introduction, in seconds
const VERSUS = 2.95; // length of the split screen
const CREAM = '#f8ead2';
const DARK = '#0d0609';
const WARM = ['#ffe3b0', '#ffe3b0', '#f0b27a', '#e8935a'] as const; // spotlight

/* One scene, because there is no fade between the two parts */
export const versusScenes = (o: Opponent): Scene[] => [
  { duration: (o.split ?? SPLIT) + VERSUS, setup: (st) => versus(st, o) },
];

function versus(st: Stage, o: Opponent) {
  const { g, cam, fill } = st;
  const splitAt = o.split ?? SPLIT;
  const arena = new Arena();
  const raito = new Raito();
  const rival = o.create!();
  let fits = -1;

  const text = (
    s: string,
    x: number,
    y: number,
    size: number,
    max?: number,
    align: CanvasTextAlign = 'center',
  ) => {
    g.font = `${size}px "Reggae One",Impact,sans-serif`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = size * 0.2;
    g.strokeText(s, x, y, max);
    g.fillStyle = CREAM;
    g.fillText(s, x, y, max);
  };

  /* The opponent walks into the spotlight */
  const stepIn = (t: number, time: number) => {
    const { W, H } = st;
    const size = figureScale(W, H);
    if (fits !== st.fits) {
      fits = st.fits;
      arena.layout(W, H, st.D, arenaScale(W, H), W / 2, stageY(W, H));
    }
    arena.draw(g, time);
    arena.drawFront(g, time, false);
    const own = rival.lights(t);
    const [beam, middle, rim, glow] = own?.colors ?? WARM;
    const wide = own?.wide ?? 1;
    cam();
    g.globalAlpha = own?.room ?? 0.8;
    fill(DARK);
    g.globalAlpha = 1;
    // spotlight: the origin is on the stage, and the units are those of the fighter
    arena.world(g, 0, size);
    const top = arena.V.t / size;
    const on = own?.on ?? 0.25 + 0.75 * seg(t, 0.1, 0.9);
    g.globalAlpha = on * 0.5;
    const q = g.createLinearGradient(0, top, 0, 0);
    q.addColorStop(0, beam + '00');
    q.addColorStop(0.3, beam + '66');
    q.addColorStop(1, beam + 'b0');
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(-46 * wide, top);
    g.lineTo(46 * wide, top);
    g.lineTo(210 * wide, 0);
    g.lineTo(-210 * wide, 0);
    g.fill();
    g.globalAlpha = on;
    radial(
      g,
      0,
      0,
      235 * wide,
      [
        [0, middle + 'd0'],
        [0.7, rim + '70'],
        [1, rim + '00'],
      ],
      0.17,
    );
    radial(g, 0, -260, 330 * wide, [
      [0, glow + '70'],
      [1, glow + '00'],
    ]);
    g.globalAlpha = 1;
    const { pose, x, hidden } = rival.entrance(t);
    const s = rival.solveAt(pose, time, 0);
    const shake = calm.matches
      ? 0
      : 5 * Math.max(0, ...rival.impacts.map((h) => (t > h ? Math.exp(-(t - h) * 16) : 0)));
    g.save();
    g.translate(x + shake * sin(t * 90), shake * cos(t * 80));
    g.scale(-rival.size, rival.size);
    if (!hidden) {
      rival.drawTrail(g, s);
      rival.drawPose(g, s);
    }
    rival.drawEffects(g, t);
    const at = rival.impactPoint(s);
    for (const h of rival.impacts) if (t > h) star(g, at.x, at.y, 54, t - h);
    g.restore();
    // a stomp shakes the whole picture
    const jolt = calm.matches
      ? 0
      : 7 * Math.max(0, ...rival.stomps.map((h) => (t > h ? Math.exp(-(t - h) * 8) : 0)));
    if (jolt > 0.1) {
      cam();
      const unit = g.getTransform().a;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(g.canvas, jolt * sin(t * 70) * unit, jolt * cos(t * 60) * unit);
    }
    // the fighter is a shadow until he steps into the light
    const dark = own?.figure ?? (rival.shadowed ? 0.72 * (1 - seg(t, 0.5, 1.45)) : 0);
    if (dark > 0) {
      cam();
      g.globalAlpha = dark;
      fill(DARK);
      g.globalAlpha = 1;
    }
    arena.world(g, 0, size);
    g.translate(x, 0);
    g.scale(-rival.size, rival.size);
    rival.drawInDark(g, s, t);
  };

  /* Slanted split: left and right on a wide screen, top and bottom on a tall one */
  const split = (t: number, time: number) => {
    const { X0, Y0 } = st;
    const tall = st.H > st.W;
    const k = seg(t, 0, 0.22, out);
    const hit = t - 0.34;
    const shake = hit > 0 && !calm.matches ? Math.exp(-hit * 8) * 9 : 0;
    const drift = t * 5;
    const rs = raito.pose;
    const bs = rival.solveAt(rival.versusPose, time);
    const area = (...p: [number, number][]) => {
      const a = new Path2D();
      p.forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y)));
      a.closePath();
      return a;
    };
    const X = X0 * 2;
    const Y = Y0 * 2;
    const a = tall
      ? area([-X, -Y], [X, -Y], [X, -90], [-X, 90])
      : area([-X, -Y], [110, -Y], [-110, Y], [-X, Y]);
    const b = tall ? area([-X, 90], [X, -90], [X, Y], [-X, Y]) : area([110, -Y], [X, -Y], [X, Y], [-110, Y]);
    const off = (1 - k) * (tall ? Y0 : X0) * 1.3;
    const half = (
      path: Path2D,
      s: number,
      [c0, c1, c2, rays]: readonly [string, string, string, string],
      body: () => void,
    ) => {
      cam();
      g.save();
      g.translate(tall ? 0 : s * off + shake * sin(t * 70), tall ? s * off + shake * cos(t * 60) : 0);
      g.clip(path);
      const cx = tall ? 0 : s * X0 * 0.52;
      const cy = tall ? s * Y0 * 0.5 : 0;
      fill(c2);
      radial(g, cx, cy, tall ? 470 : Math.max(460, X0 * 0.95), [
        [0, c0],
        [0.55, c1],
        [1, c2],
      ]);
      g.strokeStyle = rays;
      g.lineWidth = 5;
      for (let i = 0; i < 22; i++) {
        const v = (i / 22) * TAU + 0.1;
        const r = 250 + 40 * sin(i * 7);
        g.beginPath();
        g.moveTo(cx + cos(v) * r, cy + sin(v) * r);
        g.lineTo(cx + cos(v) * 1500, cy + sin(v) * 1500);
        g.stroke();
      }
      g.translate(cx, cy);
      body();
      g.restore();
    };
    const z = tall ? 1.75 : Math.min(2.1, X0 / 250);
    half(a, -1, ['#fff0cf', '#f0b272', '#b0603f', '#8f433040'], () => {
      g.translate(-drift - (tall ? 20 : 0), tall ? 60 : 40);
      g.scale(z, z);
      g.translate(-rs.head.x - 26, -rs.head.y + 20);
      raito.draw(g);
    });
    half(b, 1, rival.colors, () => {
      g.translate(drift + (tall ? 20 : 0), tall ? 50 : 40);
      g.scale(-z, z);
      g.translate(-bs.head.x - 26, -bs.head.y + 20);
      rival.drawPose(g, bs);
    });
    // dividing line
    cam();
    g.globalAlpha = k;
    g.lineCap = 'butt';
    for (const [c, w] of [
      [INK, 26],
      [CREAM, 12],
    ] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      if (tall) {
        g.moveTo(-X, 90);
        g.lineTo(X, -90);
      } else {
        g.moveTo(110, -Y);
        g.lineTo(-110, Y);
      }
      g.stroke();
    }
    // names
    const n = seg(t, 0.45, 0.7, out);
    const max = tall ? X0 * 1.75 : X0 * 0.86;
    const size = tall ? 58 : Math.min(64, X0 * 0.12);
    const small = tall ? 25 : 23;
    const slide = (1 - n) * 80;
    const edge = X0 - (tall ? 26 : 34);
    g.globalAlpha = n;
    const name = (s: number, y: number, who: string, style: string) => {
      const al = s < 0 ? 'left' : 'right';
      text(who, s * (edge + slide), y, size, max, al);
      text(style, s * (edge - 2 + slide), y + (tall ? 48 : 44), small, max, al);
    };
    name(-1, tall ? -Y0 + 64 : Y0 - 92, 'RaitoZ', 'Moderni jujutsu');
    name(1, tall ? Y0 - 100 : Y0 - 92, o.name, o.style ?? '');
    // VS slams into the middle
    if (hit > -0.12) {
      const q = clamp((hit + 0.12) / 0.12);
      const v = hit < 0 ? lerp(3.4, 1, inn(q)) : 1 + 0.07 * Math.exp(-hit * 9) * cos(hit * 32);
      g.save();
      g.globalAlpha = q;
      g.rotate(-0.1);
      g.scale(v, v);
      text('VS', 0, 0, tall ? 118 : 128);
      g.restore();
    }
    g.globalAlpha = 1;
  };

  return (t: number, dt: number, time: number) => {
    raito.update(dt, time);
    if (t < splitAt) stepIn(t, time);
    else split(t - splitAt, time);
    // fade to the match
    const k = 1 - (splitAt + VERSUS - t) / 0.18;
    if (k > 0) {
      cam();
      g.globalAlpha = clamp(k);
      fill(DARK);
      g.globalAlpha = 1;
    }
  };
}
