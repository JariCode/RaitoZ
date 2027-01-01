/* The arena. The game, landing page and story scenes all draw it with the same code. */
import { INK, TAU } from './fighters/Fighter';
import type { Ctx } from './fighters/Fighter';
import { RED } from './fighters/Raito';

/* Visible area in world units. The origin is on the floor at the centre of the ring.
   edge = bottom edge of the screen, if the layer is drawn beyond it. */
export interface View {
  l: number;
  r: number;
  t: number;
  b: number;
  edge?: number;
}

const sin = Math.sin;
export type LampSpot = [number, number, number];
/* Lanterns: x, y, size */
export const LAMPS: LampSpot[] = [
  [-218, -560, 1],
  [222, -585, 0.9],
  [-420, -500, 1.15],
  [440, -520, 1.1],
  [-640, -575, 1],
  [660, -560, 1.05],
  [-860, -510, 1.1],
  [880, -530, 1.1],
  [-95, -745, 0.75],
  [105, -775, 0.7],
];
export function rng(s: number) {
  return () => ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0) >>> 0) / 4294967296;
}

/* ---------- Arena drawing ---------- */
export function radial(k: Ctx, x: number, y: number, r: number, stops: [number, string][], sy = 1) {
  k.save();
  k.translate(x, y);
  k.scale(1, sy);
  const q = k.createRadialGradient(0, 0, 0, 0, 0, r);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  k.fillStyle = q;
  k.fillRect(-r, -r, 2 * r, 2 * r);
  k.restore();
}

function person(k: Ctx, x: number, y: number, s: number, r: number, arm: boolean) {
  k.beginPath();
  k.ellipse(x, y - 52 * s, 13 * s, 16 * s, 0, 0, TAU);
  if (r > 0.72) k.ellipse(x + 2 * s, y - 70 * s, 6 * s, 6 * s, 0, 0, TAU); // hair bun
  k.fill();
  k.beginPath();
  k.moveTo(x - 34 * s, y + 30 * s);
  k.quadraticCurveTo(x - 34 * s, y - 27 * s, x - 11 * s, y - 33 * s);
  k.lineTo(x - 6 * s, y - 42 * s);
  k.lineTo(x + 6 * s, y - 42 * s);
  k.lineTo(x + 11 * s, y - 33 * s);
  k.quadraticCurveTo(x + 34 * s, y - 27 * s, x + 34 * s, y + 30 * s);
  k.fill();
  if (arm) {
    k.lineWidth = 11 * s;
    k.lineCap = k.lineJoin = 'round';
    k.strokeStyle = k.fillStyle;
    k.beginPath();
    k.moveTo(x + 24 * s, y - 18 * s);
    k.lineTo(x + 38 * s, y - 50 * s);
    k.lineTo(x + 30 * s, y - 86 * s);
    k.stroke();
    k.beginPath();
    k.arc(x + 30 * s, y - 90 * s, 8 * s, 0, TAU);
    k.fill();
  }
}

function row(
  k: Ctx,
  V: View,
  y: number,
  s: number,
  step: number,
  col: string,
  seed: number,
  arms: number,
  aisle = 0,
) {
  const r = rng(seed);
  k.fillStyle = col;
  for (let x = -1500; x < 1500; x += step * (0.8 + r() * 0.4)) {
    const a = r();
    const b = r();
    const c = r();
    if (x > V.l - 80 && x < V.r + 80 && Math.abs(x) >= aisle)
      person(k, x, y + a * 12 * s, s * (0.9 + b * 0.2), c, a < arms);
  }
}

function wall(k: Ctx, V: View) {
  const w = V.r - V.l;
  const h = V.b - V.t;
  let q = k.createLinearGradient(0, V.t, 0, -90);
  q.addColorStop(0, '#1a0d11');
  q.addColorStop(0.5, '#43202180');
  q.addColorStop(1, '#6b3430');
  k.fillStyle = '#2a1416';
  k.fillRect(V.l, V.t, w, h);
  k.fillStyle = q;
  k.fillRect(V.l, V.t, w, h);
  // stone wall
  k.strokeStyle = '#150a0d55';
  k.lineWidth = 3;
  const r = rng(7);
  for (let y = -130, i = 0; y > V.t; y -= 58, i++) {
    k.beginPath();
    k.moveTo(V.l, y);
    k.lineTo(V.r, y);
    for (let x = -1500 + (i % 2) * 60; x < 1500; x += 120) {
      const j = x + r() * 26;
      k.moveTo(j, y);
      k.lineTo(j, y - 58);
    }
    k.stroke();
  }
  radial(k, 0, -330, 620, [
    [0, '#f2b98acc'],
    [0.45, '#c2705466'],
    [1, '#c2705400'],
  ]);
  // lit round paper wall: a bright background behind Raito
  const R = 262;
  const cx = 0;
  const cy = -318;
  k.fillStyle = '#1d0d10';
  k.beginPath();
  k.arc(cx, cy, R + 26, 0, TAU);
  k.fill();
  k.strokeStyle = '#7a3a30';
  k.lineWidth = 5;
  k.beginPath();
  k.arc(cx, cy, R + 20, 0, TAU);
  k.stroke();
  k.save();
  k.beginPath();
  k.arc(cx, cy, R, 0, TAU);
  k.clip();
  radial(k, cx, cy + 10, R * 1.08, [
    [0, '#fff1d2'],
    [0.55, '#f9d9a8'],
    [1, '#e2a071'],
  ]);
  k.strokeStyle = '#b8714f70';
  k.lineWidth = 5;
  k.beginPath();
  for (let x = -240; x <= 240; x += 80) {
    k.moveTo(x, cy - R);
    k.lineTo(x, cy + R);
  }
  for (let y = -R; y < R; y += 96) {
    k.moveTo(-R, cy + y);
    k.lineTo(R, cy + y);
  }
  k.stroke();
  k.restore();
  // pillars and beams
  for (const x of [-335, 335, -560, 560, -800, 800, -1060, 1060]) {
    const s = Math.sign(x);
    const pw = 58;
    k.fillStyle = '#20100f';
    k.fillRect(x - pw / 2, V.t, pw, -90 - V.t);
    k.fillStyle = '#713630';
    k.fillRect(s > 0 ? x - pw / 2 : x + pw / 2 - 9, V.t, 9, -90 - V.t);
    k.fillStyle = '#3a1b1a';
    k.fillRect(s > 0 ? x - pw / 2 + 9 : x + pw / 2 - 24, V.t, 15, -90 - V.t);
    k.fillStyle = '#150a0c';
    k.fillRect(x - pw / 2 - 9, -150, pw + 18, 60);
  }
  for (const [y, t] of [
    [-640, 34],
    [-880, 40],
  ]) {
    k.fillStyle = '#180b0e';
    k.fillRect(V.l, y - t, w, t);
    k.fillStyle = '#5c2a27';
    k.fillRect(V.l, y - 5, w, 5);
  }
}

function stage(k: Ctx, V: View) {
  // mist in front of the crowd, lightest around Raito
  radial(
    k,
    0,
    -170,
    430,
    [
      [0, '#f8cf9fd0'],
      [0.5, '#dc966f8c'],
      [1, '#a3574800'],
    ],
    0.5,
  );
  const F = -92;
  const E = 84;
  let q = k.createLinearGradient(0, F, 0, E);
  q.addColorStop(0, '#a75f45');
  q.addColorStop(1, '#5c2b27');
  k.fillStyle = q;
  k.fillRect(V.l, F, V.r - V.l, E - F);
  k.save();
  k.beginPath();
  k.rect(V.l, F, V.r - V.l, E - F);
  k.clip();
  radial(
    k,
    0,
    -20,
    430,
    [
      [0, '#ffdca8'],
      [0.45, '#efae79b0'],
      [1, '#c76f5000'],
    ],
    0.32,
  );
  k.strokeStyle = '#3d1a1a80';
  k.lineWidth = 3;
  k.beginPath();
  for (let i = -16; i <= 16; i++) {
    k.moveTo(i * 78, F);
    k.lineTo(i * 132, E);
  }
  k.stroke();
  k.strokeStyle = '#8f2026b0';
  k.lineWidth = 7;
  k.beginPath();
  k.ellipse(0, -2, 330, 62, 0, 0, TAU);
  k.stroke();
  k.restore();
  k.fillStyle = '#1c0c0f';
  k.fillRect(V.l, F - 5, V.r - V.l, 5);
  k.fillStyle = '#d98d62';
  k.fillRect(V.l, E, V.r - V.l, 5);
  q = k.createLinearGradient(0, E, 0, E + 260);
  q.addColorStop(0, '#5a2624');
  q.addColorStop(1, '#1d0d10');
  k.fillStyle = q;
  k.fillRect(V.l, E + 5, V.r - V.l, V.b - E);
  k.strokeStyle = '#14080b';
  k.lineWidth = 4;
  k.beginPath();
  for (let x = -1480; x < 1500; x += 92) {
    k.moveTo(x, E + 5);
    k.lineTo(x, V.b);
  }
  k.stroke();
  stairs(k, V);
}

/* Scale of the arena in the match and the intro */
export const arenaScale = (W: number, H: number) => Math.min(H / 740, W / 600);
/* Where the fighters stand on the screen in the match and the introduction */
export const stageY = (W: number, H: number) => H * (H > W ? 0.71 : 0.82);
/* Size of a fighter compared to the arena. The intro, landing page and match share it, so he always fits the crowd and the stairs. */
export const figureScale = (W: number, H: number) => (0.45 * Math.min(W / 600, H / 640)) / arenaScale(W, H);
const AISLE = 200; // half width of the aisle between the crowd
function shade(k: Ctx, V: View) {
  const y = Math.max(168, (V.edge ?? V.b) - 150);
  // foreground crowd and dark edges
  row(k, V, y, 1.35, 84, '#0d0609', 31, 0.1, AISLE);
  const w = AISLE - 46;
  k.fillRect(V.l, y + 36, -w - V.l, V.b);
  k.fillRect(w, y + 36, V.r - w, V.b);
  const m = Math.max(V.r, -V.l);
  const q = k.createLinearGradient(-m, 0, m, 0);
  const a = m > 500 ? '#0d0609d0' : '#0d060970';
  q.addColorStop(0, a);
  q.addColorStop(0.32, '#0d060900');
  q.addColorStop(0.68, '#0d060900');
  q.addColorStop(1, a);
  k.fillStyle = q;
  k.fillRect(V.l, V.t, V.r - V.l, V.b - V.t);
}

/* Stairs from the hall floor to the stage. The stage edge is at height 84. */
export const STAIRS = { top: 84, bottom: 204, steps: 4 };
function stairs(k: Ctx, V: View) {
  const { top, bottom, steps } = STAIRS;
  const h = (bottom - top) / steps;
  const half = (y: number) => 104 + (y - top) * 0.22;
  // hall floor and the lit aisle in front of the stairs
  k.fillStyle = '#241013';
  k.fillRect(V.l, bottom, V.r - V.l, Math.max(0, V.b - bottom));
  let q = k.createLinearGradient(0, bottom, 0, bottom + 220);
  q.addColorStop(0, '#8a4a36');
  q.addColorStop(1, '#3a1a1a');
  k.fillStyle = q;
  k.beginPath();
  k.moveTo(-136, bottom);
  k.lineTo(136, bottom);
  k.lineTo(200, V.b);
  k.lineTo(-200, V.b);
  k.fill();
  // steps: bright tread and dark front edge
  for (let i = 0; i < steps; i++) {
    const y = top + i * h;
    const w = half(y);
    const v = half(y + h);
    k.fillStyle = INK;
    k.fillRect(-v - 5, y - 2, 2 * v + 10, h + 4);
    q = k.createLinearGradient(-v, 0, v, 0);
    q.addColorStop(0, '#5c2a25');
    q.addColorStop(0.5, '#96523a');
    q.addColorStop(1, '#5c2a25');
    k.fillStyle = q;
    k.fillRect(-v, y + 12, 2 * v, h - 12);
    k.fillStyle = '#e0a070';
    k.beginPath();
    k.moveTo(-w, y + 1);
    k.lineTo(w, y + 1);
    k.lineTo(v, y + 11);
    k.lineTo(-v, y + 11);
    k.fill();
  }
}

export function drawGlow(k: Ctx) {
  radial(k, 128, 128, 128, [
    [0, '#ffb27acc'],
    [0.3, '#f2644466'],
    [1, '#e0402a00'],
  ]);
}

export function drawMist(k: Ctx) {
  const r = rng(5);
  for (let i = 0; i < 26; i++) {
    const R = 34 + r() * 42;
    radial(k, 80 + r() * 352, 80 + (r() - 0.5) * 36, R, [
      [0, '#ffe3c226'],
      [1, '#ffe3c200'],
    ]);
  }
}

export function drawLamp(k: Ctx) {
  k.scale(2, 2);
  k.translate(50, 70);
  const q = k.createLinearGradient(-36, 0, 36, 0);
  q.addColorStop(0, '#8e1620');
  q.addColorStop(0.45, '#ff8a58');
  q.addColorStop(0.62, '#ff7146');
  q.addColorStop(1, '#96161f');
  k.fillStyle = q;
  k.strokeStyle = INK;
  k.lineWidth = 4;
  k.beginPath();
  k.ellipse(0, 0, 37, 46, 0, 0, TAU);
  k.fill();
  radial(
    k,
    2,
    6,
    30,
    [
      [0, '#fff0c0e0'],
      [1, '#ffb27000'],
    ],
    1.2,
  );
  k.stroke();
  k.lineWidth = 1.6;
  k.strokeStyle = '#6d101a90';
  for (let y = -34; y <= 34; y += 11) {
    const w = 37 * Math.sqrt(1 - (y / 46) ** 2);
    k.beginPath();
    k.moveTo(-w, y);
    k.quadraticCurveTo(0, y + 7, w, y);
    k.stroke();
  }
  k.fillStyle = INK;
  k.beginPath();
  k.roundRect(-20, -53, 40, 12, 3);
  k.roundRect(-18, 41, 36, 11, 3);
  k.fill();
  k.strokeStyle = RED;
  k.lineWidth = 3;
  k.beginPath();
  k.moveTo(0, 52);
  k.lineTo(0, 68);
  k.stroke();
}

/* Static layers from back to front. Raito goes between the stage and the foreground. */
export const LAYERS = {
  wall,
  back: (k: Ctx, V: View) => row(k, V, -142, 0.8, 50, '#6d3733', 11, 0.12),
  front: (k: Ctx, V: View) => row(k, V, -112, 1, 64, '#48211f', 23, 0.1),
  stage,
  shade,
};
export type LayerName = keyof typeof LAYERS;

/* ---------- Movement ---------- */
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const motion = () => (calm.matches ? 0 : 1);
/* Swaying of the crowd rows: [back row, front row] */
export const rowShift = (t: number) => [motion() * sin(t * 1.7) * 2.2, motion() * sin(t * 2.1 + 1) * 2.6];
export const lampAngle = (t: number, i: number) => motion() * sin(t * 0.9 + i * 1.9) * 0.022;
export const lampGlow = (t: number, i: number) =>
  0.85 + motion() * 0.1 * sin(t * 5.3 + i * 4) * sin(t * 3.1 + i);

/* Mist row: height, speed, size and opacity */
export interface Mist {
  y: number;
  sp: number;
  sc: number;
  al: number;
}

export const MIST_BACK: Mist = { y: -150, sp: 9, sc: 1.5, al: 0.9 };
export const MIST_FRONT: Mist = { y: 34, sp: -13, sc: 1.25, al: 0.75 };
export const mistCount = (V: View, m: Mist) => Math.ceil((V.r - V.l + 512 * m.sc) / (512 * m.sc * 0.55)) + 1;
/* Top left corner of image i in a mist row. wave = time for the vertical sway. */
export function mistAt(V: View, m: Mist, i: number, n: number, t: number) {
  const w = 512 * m.sc;
  const span = w * 0.55;
  const tot = n * span;
  const a = motion() * t;
  const wave = Math.sign(m.sp) * a;
  return {
    x: ((((i * span + a * m.sp) % tot) + tot) % tot) + V.l - w,
    y: m.y - 80 * m.sc + sin(wave * 0.35 + i * 2) * 8,
  };
}

/* ---------- Pre-rendered images ---------- */
export function sprite(w: number, h: number, f: (k: Ctx) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d')!);
  return c;
}

let images: { glow: HTMLCanvasElement; mist: HTMLCanvasElement; lamp: HTMLCanvasElement } | null = null;
export const sprites = () =>
  (images ??= {
    glow: sprite(256, 256, drawGlow),
    mist: sprite(512, 160, drawMist),
    lamp: sprite(200, 280, drawLamp),
  });

/* ---------- Arena on a plain canvas (landing page and story) ---------- */
export class Arena {
  V: View = { l: 0, r: 0, t: 0, b: 0 };
  private D = 1;
  private S = 1;
  private GX = 0;
  private GY = 0;
  private layers: Record<LayerName, HTMLCanvasElement> | null = null;

  /* Vertical shift in screen units: the camera can follow the fighter */
  shift = 0;

  constructor(private lamps: LampSpot[] = LAMPS) {}

  /* W and H in screen units, D = pixel ratio, S = scale, (GX,GY) = centre of the ring.
     pad = extra area drawn below the screen for the camera shift */
  layout(W: number, H: number, D: number, S: number, GX: number, GY: number, pad = 0) {
    this.D = D;
    this.S = S;
    this.GX = GX;
    this.GY = GY;
    const V = (this.V = {
      l: -GX / S,
      r: (W - GX) / S,
      t: -GY / S,
      b: (H + pad - GY) / S,
      edge: (H - GY) / S,
    });
    this.shift = 0;
    const draw = (name: LayerName) =>
      sprite(Math.round(W * D), Math.round((H + pad) * D), (k) => {
        this.world(k);
        LAYERS[name](k, V);
      });
    this.layers = {
      wall: draw('wall'),
      back: draw('back'),
      front: draw('front'),
      stage: draw('stage'),
      shade: draw('shade'),
    };
  }

  /* size = scale of what is drawn, 1 for the arena itself */
  world(g: Ctx, fx = 0, size = 1) {
    const q = this.D * this.S * size;
    g.setTransform(q, 0, 0, q, this.D * this.GX + fx * q, this.D * (this.GY + this.shift));
  }

  private blit(g: Ctx, name: LayerName, dy = 0) {
    if (!this.layers) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(this.layers[name], 0, Math.round((dy * this.S + this.shift) * this.D * 4) / 4);
  }

  private mistRow(g: Ctx, m: Mist, t: number) {
    const n = mistCount(this.V, m);
    const img = sprites().mist;
    g.globalAlpha = m.al;
    for (let i = 0; i < n; i++) {
      const q = mistAt(this.V, m, i, n, t);
      g.drawImage(img, q.x, q.y, 512 * m.sc, 160 * m.sc);
    }
    g.globalAlpha = 1;
  }

  /* Everything behind the fighter */
  draw(g: Ctx, t: number) {
    const V = this.V;
    const { glow, lamp } = sprites();
    const [back, front] = rowShift(t);
    this.blit(g, 'wall');
    this.blit(g, 'back', back);
    this.blit(g, 'front', front);
    this.world(g);
    this.mistRow(g, MIST_BACK, t);
    this.blit(g, 'stage');
    this.world(g);
    for (const [i, [x, y, s]] of this.lamps.entries()) {
      if (x < V.l - 120 || x > V.r + 120) continue;
      const top = V.t - 20;
      const len = y - top;
      g.save();
      g.translate(x, top);
      g.rotate(lampAngle(t, i));
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, len - 48 * s);
      g.stroke();
      g.translate(0, len);
      g.scale(s, s);
      g.globalAlpha = lampGlow(t, i);
      g.drawImage(glow, -150, -150, 300, 300);
      g.globalAlpha = 1;
      g.drawImage(lamp, -50, -70, 100, 140);
      g.restore();
    }
  }

  /* Mist and foreground in front of the fighter. crowd = false leaves the foreground out. */
  drawFront(g: Ctx, t: number, crowd = true) {
    this.world(g);
    this.mistRow(g, MIST_FRONT, t);
    if (crowd) this.blit(g, 'shade');
  }
}
