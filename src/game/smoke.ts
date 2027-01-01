/* Comic smoke and the smoke bomb. */
import { INK, TAU, clamp, out } from './fighters/Fighter';
import type { Ctx } from './fighters/Fighter';

const W = 640;
const H = 810;
let fog: Ctx | null = null; // the cloud is drawn here first, so it fades as a whole

/* One cloud with a single outline: grows from the floor at x, rises and fades in 0.58 s. t = time since it started. */
export function smoke(g: Ctx, x: number, t: number) {
  if (!fog) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    fog = c.getContext('2d')!;
  }
  const fk = fog;

  if (t < 0 || t > 0.58) return;
  const c: [number, number, number][] = [];
  for (let r = 0; r < 6; r++)
    for (let j = 0; j < 3; j++) {
      const i = r * 3 + j;
      const w = (j === 1 ? 1.28 : 0.9) + 0.2 * Math.sin(i * 5.1);
      const k = out(clamp((t - r * 0.014) / 0.14));
      if (k <= 0.02) continue;
      c.push([
        320 + ((j - 1) * (104 - r * 9) + 30 * Math.sin(i * 2.7) + (j - 1) * t * 70) * (0.5 + 0.5 * k),
        716 - r * 78 * (0.35 + 0.65 * out(clamp(t / 0.16))) - t * t * 110 - 8 * Math.sin(i * 3.3),
        68 * w * k,
      ]);
    }
  fk.clearRect(0, 0, W, H);
  for (const [d, e, col] of [
    [0, 6, INK],
    [0, 0, '#8286a0'],
    [-0.16, -0.2, '#bfc3d6'],
    [-0.32, -0.56, '#e6e9f3'],
  ] as const)
    for (const [a, b, r] of c) {
      fk.fillStyle = col;
      fk.beginPath();
      fk.arc(a + r * d, b + r * d * 1.2, Math.max(0, e >= 0 ? r + e : r * (1 + e)), 0, TAU);
      fk.fill();
    }
  g.globalAlpha = 1 - clamp((t - 0.28) / 0.3);
  g.drawImage(fk.canvas, x - 320, -750);
  g.globalAlpha = 1;
}

export function bomb(g: Ctx, x: number, y: number) {
  g.fillStyle = INK;
  g.beginPath();
  g.arc(x, y, 13, 0, TAU);
  g.fill();
  g.fillStyle = '#4a5068';
  g.beginPath();
  g.arc(x - 1, y - 1, 9.5, 0, TAU);
  g.fill();
  g.fillStyle = '#aab0c8';
  g.beginPath();
  g.arc(x - 4, y - 4, 3.2, 0, TAU);
  g.fill();
}
