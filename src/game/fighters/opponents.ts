/* Opponents in match order and their silhouettes. The list is changed only here. */
import { TAU, cap, mix, pt, solve } from './Fighter';
import type { Ctx, Pose, Pt } from './Fighter';
import { B, P } from './Raito';
import { Aoi } from './opponents/aoi';
import { Bento } from './opponents/bento';
import { Cobra } from './opponents/cobra';
import { Haneul } from './opponents/haneul';
import { Iwao } from './opponents/iwao';
import { Karhu } from './opponents/karhu';
import { Kiri } from './opponents/kiri';
import { Kuroda } from './opponents/kuroda';
import { Long } from './opponents/long';
import { RautaRane } from './opponents/rautaRane';
import { Singha } from './opponents/singha';
import { Varjo } from './opponents/varjo';
import type { Rival } from './Rival';
import { radial } from '../arena';

const sin = Math.sin;
const cos = Math.cos;

export interface Opponent {
  name: string;
  style?: string; // martial art on the versus screen
  create?: () => Rival; // the playable character, missing until it is made
  split?: number; // length of the introduction before the versus screen, in seconds
  p: Partial<Pose>; // pose, missing values come from Raito's basic stance
  x?: number; // offset on the card
  bulk?: number; // body thickness
  /* distinctive features */
  glove?: 1;
  gi?: 1;
  open?: 1;
  shorts?: 1;
  singlet?: 1;
  band?: 1;
  braid?: 1;
  topknot?: 1;
  belt?: 1; // sumo belt
  hood?: 1;
  sword?: 1; // on the back
  boss?: 1;
}

/* Same skeleton as Raito, different poses and features. The fighters face left. */
export const OPPONENTS: Opponent[] = [
  {
    name: 'Rauta-Rane',
    style: 'Nyrkkeilijä',
    create: () => new RautaRane(),
    glove: 1,
    shorts: 1,
    p: { lean: 0.17, head: 0.12, nhx: 86, nhy: -4, fhx: 142, fhy: -34 },
  },
  {
    name: 'Haneul',
    style: 'Taekwondo',
    create: () => new Haneul(),
    gi: 1,
    x: 70,
    p: {
      px: 40,
      py: -262,
      lean: -0.72,
      head: 0.4,
      hyaw: 1.3,
      nhx: -50,
      nhy: 80,
      fhx: 60,
      fhy: 20,
      nax: 205,
      nay: -468,
      na: -0.75,
      fax: 70,
    },
  },
  {
    name: 'Kuroda',
    style: 'Karate',
    create: () => new Kuroda(),
    gi: 1,
    p: {
      px: -6,
      py: -196,
      lean: 0.04,
      yaw: 0.5,
      nhx: -62,
      nhy: 96,
      fhx: 215,
      fhy: 0,
      nax: -168,
      nay: -25,
      na: 0,
      fax: 122,
    },
    x: 20,
  },
  {
    name: 'Long',
    style: 'Kung fu',
    create: () => new Long(),
    split: 4.4,
    gi: 1,
    open: 1,
    braid: 1,
    p: {
      px: 14,
      py: -272,
      lean: -0.06,
      head: 0.06,
      nhx: 132,
      nhy: -70,
      fhx: -128,
      fhy: 34,
      nax: 78,
      nay: -196,
      na: 1.1,
      fax: 14,
    },
  },
  {
    name: 'Karhu',
    style: 'Paini',
    create: () => new Karhu(),
    bulk: 1.2,
    open: 1,
    singlet: 1,
    p: {
      px: -40,
      py: -196,
      lean: 0.78,
      head: -0.55,
      nhx: 104,
      nhy: 84,
      fhx: 140,
      fhy: 44,
      nax: -120,
      fax: 86,
    },
  },
  {
    name: 'Bento',
    style: 'Capoeira',
    create: () => new Bento(),
    split: 4.2,
    x: 10,
    p: {
      px: 20,
      py: -300,
      lean: 2.8,
      head: -0.6,
      nhx: -66,
      nhy: 124,
      fhx: 84,
      fhy: 124,
      nax: 205,
      nay: -430,
      na: -0.9,
      fax: -130,
      fay: -440,
    },
  },
  {
    name: 'Aoi',
    style: 'Judo',
    create: () => new Aoi(),
    gi: 1,
    open: 1,
    bulk: 1.1,
    p: { py: -234, lean: 0.06, nhx: 92, nhy: 34, fhx: 136, fhy: -42, nay: -25, na: 0, nax: -96 },
  },
  {
    name: 'Iwao',
    style: 'Sumo',
    create: () => new Iwao(),
    split: 5.1,
    open: 1,
    bulk: 1.62,
    topknot: 1,
    belt: 1,
    p: {
      px: -6,
      py: -204,
      lean: 0.34,
      head: -0.3,
      nhx: 108,
      nhy: 84,
      fhx: 150,
      fhy: 30,
      nax: -128,
      nay: -25,
      na: 0,
      fax: 138,
    },
  },
  {
    name: 'Singha',
    style: 'Muay thai',
    create: () => new Singha(),
    split: 5.15,
    shorts: 1,
    band: 1,
    p: {
      px: 10,
      py: -256,
      lean: -0.1,
      head: 0.1,
      nhx: 62,
      nhy: -46,
      fhx: 104,
      fhy: -64,
      nax: 84,
      nay: -172,
      na: 0.75,
      fax: 36,
    },
  },
  {
    name: 'Cobra',
    style: 'Brasilialainen jujutsu',
    create: () => new Cobra(),
    gi: 1,
    open: 1,
    p: {
      px: -20,
      py: -150,
      lean: 0.34,
      head: -0.15,
      nhx: 92,
      nhy: 60,
      fhx: 138,
      fhy: 10,
      nax: -172,
      nay: -30,
      na: 0.8,
      fax: 104,
    },
  },
  {
    name: 'Kiri',
    style: 'Ninjutsu',
    create: () => new Kiri(),
    split: 4.4,
    gi: 1,
    open: 1,
    hood: 1,
    sword: 1,
    p: {
      px: -10,
      py: -206,
      lean: 0.28,
      head: -0.12,
      nhx: 98,
      nhy: 10,
      fhx: 120,
      fhy: -50,
      nax: -150,
      nay: -30,
      na: 0.5,
      fax: 112,
    },
  },
  {
    name: 'Varjo',
    style: 'Hallitseva mestari',
    create: () => new Varjo(),
    split: 5.1,
    boss: 1,
    bulk: 1.17,
    shorts: 1,
    p: {
      px: -4,
      py: -283,
      lean: 0,
      yaw: 0.1,
      hyaw: 0.1,
      head: 0,
      nhx: 44,
      nhy: 62,
      fhx: -46,
      fhy: 50,
      nax: -66,
      nay: -25,
      na: 0,
      nl: 1,
      fax: 60,
      fay: -25,
    },
  },
];

function figure(k: Ctx, f: Opponent) {
  const s = solve(B, P(f.p), 0);
  const b = f.bulk || 1;
  const q = new Path2D();
  const c = (a: Pt, ra: number, z: Pt, rz: number, fl?: number) => cap(q, a, ra, z, rz, fl);
  const up = (v: number, w = 0) =>
    pt(s.pel.x + sin(s.ln) * v + cos(s.ln) * w, s.pel.y - cos(s.ln) * v + sin(s.ln) * w);
  c(up(0), 38 * b, up(118), 48 * b);
  c(s.ns, 25 * b, s.fs, 25 * b);
  c(up(140), 30 * b, up(176), 18 * b);
  c(up(160), 18 * b, pt(s.head.x + 2, s.head.y - 22), 19);
  for (const [h, n, a, an] of [
    [s.nh, s.nk, s.na, s.p.na],
    [s.fh, s.fk, s.fa, 0],
  ] as const) {
    if (f.gi) {
      c(h, 36, n, 31);
      c(n, 31, mix(n, a, 0.86), 31, 1);
      c(mix(n, a, 0.8), 13, a, 12);
    } else {
      c(h, 34 * b, n, 23 * b);
      c(n, 23 * b, a, 13 * b);
    }
    if (f.shorts) c(h, 37 * b, mix(h, n, 0.62), 38 * b, 1);
    c(a, 13, pt(a.x + cos(an) * 34 - sin(an) * 15, a.y + sin(an) * 34 + cos(an) * 15), 9);
    c(a, 13, pt(a.x - sin(an) * 14 - cos(an) * 6, a.y + cos(an) * 14 - sin(an) * 6), 11);
  }
  for (const [h, e, w] of [
    [s.ns, s.ne, s.nw],
    [s.fs, s.fe, s.fw],
  ]) {
    if (f.gi) {
      c(h, 27 * b, e, 24 * b);
      c(e, 24 * b, mix(e, w, 0.6), 25 * b, 1);
      c(e, 15, w, 12);
    } else {
      c(h, 25 * b, e, 19 * b);
      c(e, 19 * b, w, 13 * b);
    }
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const o = (l: number, a: number) => pt(w.x + cos(d + a) * l, w.y + sin(d + a) * l);
    if (f.glove) c(o(4, 0), 20, o(24, 0), 31);
    else if (f.open) {
      c(w, 13, o(18, 0), 14);
      for (const a of [-0.55, -0.2, 0.15, 0.5]) c(o(16, a), 6, o(42, a * 0.8), 5);
    } else c(o(4, 0), 15, o(18, 0), 18);
  }
  const hd = new Path2D();
  const m = new DOMMatrix().translate(s.head.x, s.head.y).rotate(s.ha * 57.3);
  hd.addPath(
    new Path2D(
      'M-8,-4 C2,6 16,10 25,8 C33,7 36,0 36,-10 L37,-24 L43,-30 L37,-46 L38,-62 C38,-84 22,-97 2,-97 C-22,-97 -38,-80 -37,-56 C-36,-36 -24,-20 -10,-18 Z',
    ),
    m,
  );
  const face = (x: number, y: number) => {
    const z = m.transformPoint(new DOMPoint(x, y));
    return pt(z.x, z.y);
  };
  if (f.braid) {
    const tail = [face(-30, -62), face(-62, -34), face(-74, 14), face(-66, 62), face(-78, 104)];
    for (let i = 1; i < tail.length; i++) c(tail[i - 1], 13 - i * 1.5, tail[i], 12 - i * 1.5);
  }
  if (f.topknot) {
    c(face(-14, -98), 13, face(-24, -112), 11);
    c(face(-24, -113), 10, face(4, -108), 9);
  }
  if (f.belt) c(up(34, 22), 62, up(74, 14), 66); // belly
  if (f.hood) {
    c(face(-4, -58), 44, face(-2, -44), 42);
    c(face(-20, -20), 30, up(160, -4), 34);
    c(face(-40, -46), 8, face(-76, -30), 5); // knot of the mask
  }
  if (f.sword) {
    c(up(28, 50), 7, up(196, -52), 8);
    c(up(204, -57), 7, up(262, -92), 8);
    c(up(192, -66), 5, up(206, -42), 5); // guard
  }
  // rim light and black figure
  k.lineJoin = 'round';
  k.fillStyle = f.boss ? '#ffcf8a' : '#ffb47c';
  k.save();
  k.translate(-4, -5);
  k.fill(q);
  k.fill(hd);
  k.restore();
  k.fillStyle = '#0b0709';
  k.fill(q);
  k.fill(hd);
  // features as faint lines
  const ln = (w: number, ...a: Pt[]) => {
    k.strokeStyle = f.boss ? '#8c1a22' : '#6e332b';
    k.lineWidth = w;
    k.lineCap = 'round';
    k.beginPath();
    a.forEach((z, i) => (i ? k.lineTo(z.x, z.y) : k.moveTo(z.x, z.y)));
    k.stroke();
  };
  if (f.gi) {
    ln(9, up(24, -40 * b), up(20, 42 * b));
    ln(6, up(20, 10), up(-26, 2));
    ln(6, up(20, 12), up(-22, 24));
    ln(5, up(158, -16), up(30, 18));
    ln(5, up(158, 24), up(70, 8));
  }
  if (f.shorts) {
    ln(8, up(20, -38 * b), up(18, 38 * b));
    for (const [h, n] of [[s.nh, s.nk]]) ln(5, mix(h, n, 0.06), mix(h, n, 0.58));
  }
  if (f.singlet) {
    ln(5, up(150, -22), up(96, -30), up(96, 20), up(150, 22));
  }
  if (f.band) {
    k.save();
    k.transform(m.a, m.b, m.c, m.d, m.e, m.f);
    k.strokeStyle = '#8a3d31';
    k.lineWidth = 8;
    k.beginPath();
    k.moveTo(-36, -60);
    k.quadraticCurveTo(0, -56, 38, -68);
    k.moveTo(-36, -60);
    k.lineTo(-62, -40);
    k.moveTo(-36, -60);
    k.lineTo(-56, -24);
    k.stroke();
    k.restore();
  }
  if (f.belt) {
    ln(16, up(8, -36 * b), up(-8, 34 * b));
    ln(13, up(-4, 24), up(-44, 30));
  }
  if (f.braid) ln(6, face(-32, -60), face(-46, -48));
  if (f.hood) {
    ln(5, face(4, -66), face(40, -68));
    ln(5, face(4, -48), face(38, -48));
  }
  if (f.sword) ln(5, up(150, -24), up(60, 30));
  if (f.boss) {
    ln(24, up(24, -44), up(24, 44));
    k.fillStyle = '#d9963f';
    const z = up(24);
    k.beginPath();
    k.ellipse(z.x, z.y, 27, 20, 0, 0, TAU);
    k.fill();
    k.fillStyle = '#8c1a22';
    k.beginPath();
    k.arc(z.x, z.y, 8, 0, TAU);
    k.fill();
  }
}

/* Card image at the canvas's own size */
export function drawSilhouette(c: HTMLCanvasElement, f: Opponent) {
  const w = c.clientWidth;
  const h = c.clientHeight;
  const d = Math.min(devicePixelRatio || 1, 2);
  if (!w) return;
  c.width = w * d;
  c.height = h * d;
  const k = c.getContext('2d')!;
  const u = (w * d) / 480;
  k.setTransform(u, 0, 0, u, 240 * u, 515 * u);
  const [a, b, e] = f.boss ? ['#e0473f', '#9c1a24', '#3c0a12'] : ['#e39a68', '#8f4534', '#331417'];
  k.fillStyle = e;
  k.fillRect(-240, -520, 480, 620);
  radial(k, 0, -250, 430, [
    [0, b],
    [1, b + '00'],
  ]);
  k.fillStyle = a;
  k.beginPath();
  k.arc(0, -262, 186, 0, TAU);
  k.fill();
  k.save();
  k.clip();
  k.strokeStyle = b + '80';
  k.lineWidth = 4;
  k.beginPath();
  for (let x = -180; x < 200; x += 60) {
    k.moveTo(x, -460);
    k.lineTo(x, -70);
  }
  for (let y = -420; y < -70; y += 72) {
    k.moveTo(-190, y);
    k.lineTo(190, y);
  }
  k.stroke();
  k.restore();
  k.fillStyle = '#1d0b0e';
  k.fillRect(-240, -34, 480, 130);
  k.fillStyle = b;
  k.fillRect(-240, -36, 480, 4);
  k.fillStyle = '#0006';
  k.beginPath();
  k.ellipse(0, 2, 170, 15, 0, 0, TAU);
  k.fill();
  k.save();
  k.scale(-0.84, 0.84);
  k.translate(-(f.x || 0) - 10, 0);
  figure(k, f);
  k.restore();
  radial(
    k,
    -60,
    10,
    260,
    [
      [0, '#ffd9b02e'],
      [1, '#ffd9b000'],
    ],
    0.3,
  );
}
