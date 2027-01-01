/* Karhu, the Greco-Roman wrestler: muscular, wide shoulders, narrow waist and very long arms. Throws from the waist up.
   Drawn facing right, the scene mirrors him. The poses of the holds are in karhuHolds.ts. */
import { INK, TAU, both, blend, cap, inn, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { B } from '../Raito';
import { gait } from '../raitoBack';
import { Rival } from '../Rival';
import type { Exchange, RivalParts } from '../Rival';
import { GAP, KARHU_HOLDS, STANCE } from './karhuHolds';

const sin = Math.sin;
const cos = Math.cos;

/* ---------- Colours: near side and far side ---------- */
const KSK: Tones = { lo: '#a3604a', mid: '#dd9d7b', hi: '#f6cba9' };
const KSKF: Tones = { lo: '#864c3a', mid: '#bb7f61', hi: '#d9a383' };
const SG: Tones = { lo: '#1a2a59', mid: '#2f4f9b', hi: '#6188d2' };
const SGF: Tones = { lo: '#14204a', mid: '#253f7e', hi: '#41639f' };
const SHOE: Tones = { lo: '#1b1b22', mid: '#35353f', hi: '#5b5b68' };
const SHOEF: Tones = { lo: '#141419', mid: '#282830', hi: '#434350' };
const PAD: Tones = { lo: '#17171d', mid: '#2b2b34', hi: '#50505e' };

/* ---------- Measurements, poses and moves ---------- */
const KB: Body = {
  sw: 90,
  sd: 56,
  hw: 32,
  torso: 174,
  chest: 150,
  thigh: 134,
  shin: 130,
  upper: 110,
  fore: 104,
};
const KP = (o: Partial<Pose>): Pose => ({ ...STANCE, ...o });
const MOVES: Record<string, Keyframe[]> = {
  ...KARHU_HOLDS,
  /* shoulder tackle: full weight into the body */
  tackle: [
    [0.16, KP({ px: -50, py: -186, lean: 0.5 }), both],
    [
      0.16,
      KP({
        px: 70,
        py: -188,
        lean: 0.62,
        yaw: 1.1,
        hyaw: 1,
        head: -0.4,
        nhx: 30,
        nhy: 80,
        fhx: 60,
        fhy: 60,
        nax: -60,
        nay: -60,
        na: 0.7,
        fax: 150,
        fay: -34,
      }),
      both,
    ],
    [
      0.09,
      KP({
        px: 176,
        py: -206,
        lean: 0.7,
        yaw: 1.35,
        hyaw: 1.1,
        head: -0.5,
        nhx: 20,
        nhy: 86,
        fhx: 50,
        fhy: 70,
        nax: 40,
        nay: -44,
        na: 0.6,
        fax: 280,
      }),
      out,
    ],
    [
      0.22,
      KP({
        px: 182,
        py: -206,
        lean: 0.72,
        yaw: 1.35,
        hyaw: 1.1,
        head: -0.5,
        nhx: 20,
        nhy: 86,
        fhx: 50,
        fhy: 70,
        nax: 40,
        nay: -44,
        na: 0.6,
        fax: 280,
      }),
      both,
    ],
    [0.26, KP({ px: 80, py: -200, lean: 0.5, nax: -20, nay: -50, fax: 180, fay: -34 }), both],
    [0.24, STANCE, both],
  ],
  /* weak punch: slow wide swing without boxing technique */
  swing: [
    [
      0.34,
      KP({
        px: -30,
        py: -226,
        lean: 0.2,
        yaw: 0.5,
        head: -0.1,
        ned: 1,
        nhx: -130,
        nhy: -20,
        fhx: 120,
        fhy: 50,
      }),
      both,
    ],
    [
      0.22,
      KP({
        px: 20,
        py: -228,
        lean: 0.3,
        yaw: 1.5,
        hyaw: 1.2,
        head: -0.15,
        nhx: 200,
        nhy: -96,
        fhx: 70,
        fhy: 80,
        nax: -90,
        nay: -44,
        na: 0.6,
        fax: 110,
      }),
      inn,
    ],
    [
      0.2,
      KP({
        px: 26,
        py: -224,
        lean: 0.4,
        yaw: 1.75,
        hyaw: 1.3,
        head: -0.15,
        nhx: 150,
        nhy: -40,
        fhx: 50,
        fhy: 90,
        nax: -90,
        nay: -46,
        na: 0.6,
        fax: 112,
      }),
      out,
    ],
    [0.4, STANCE, both],
  ],
  /* hit in the body: heavy, hardly moves */
  hurtBody: [
    [
      0.08,
      KP({
        px: -42,
        py: -194,
        lean: 0.56,
        head: -0.1,
        nhx: 80,
        nhy: 84,
        fhx: 110,
        fhy: 70,
        nax: -136,
        fax: 62,
      }),
      out,
    ],
    [
      0.2,
      KP({
        px: -50,
        py: -192,
        lean: 0.56,
        head: -0.06,
        nhx: 76,
        nhy: 90,
        fhx: 100,
        fhy: 80,
        nax: -144,
        fax: 54,
      }),
      both,
    ],
    [0.4, STANCE, both],
  ],
  /* the hold misses: grabs the air and steps back to the stance */
  missed: [
    [
      0.16,
      KP({
        px: 60,
        py: -200,
        lean: 0.56,
        nhx: 150,
        nhy: 40,
        fhx: 170,
        fhy: 20,
        nax: -40,
        nay: -40,
        na: 0.5,
        fax: 150,
      }),
      out,
    ],
    [
      0.2,
      KP({
        px: 64,
        py: -196,
        lean: 0.6,
        nhx: 110,
        nhy: 70,
        fhx: 130,
        fhy: 50,
        nax: -40,
        nay: -40,
        na: 0.5,
        fax: 150,
      }),
      both,
    ],
    [0.34, STANCE, both],
  ],
};

/* When, how far and how high each move hits. In the reverse lift RaitoZ is between the body and the near arm. */
const EXCHANGES: Record<string, Exchange> = {
  reverseLift: { strikes: [], hold: 'between' },
  slam: { strikes: [], hold: 'front' },
  suplex: { strikes: [], hold: 'front' },
  pin: { strikes: [], hold: 'front' },
  tackle: { strikes: [{ at: 0.4, size: 80 }], reach: 326, does: 'pushed' },
  swing: { strikes: [{ at: 0.56, size: 30 }], reach: 288, high: true, light: true },
  hit: { strikes: [], raito: 'kick' },
};

/* ---------- Introduction ---------- */
/* Steps into the light, the feet do not slide */
function walkPose(u: number): Pose {
  const n = gait(u);
  const f = gait(u + 0.5);
  const c = cos(TAU * u);
  return KP({
    px: 0,
    py: -278 - 3 * cos(2 * TAU * (u - 0.3)),
    lean: 0.14,
    yaw: 0.75,
    hyaw: 0.8,
    head: -0.06,
    nhx: -c * 44 - 30,
    nhy: 186,
    fhx: c * 44 + 50,
    fhy: 176,
    nax: n.d * 62,
    nay: -25 - n.h * 0.9,
    na: n.l * 0.75,
    fax: f.d * 62,
    fay: -25 - f.h * 0.9,
    fa: f.l * 0.75,
  });
}

const READY = KP({
  px: 0,
  py: -274,
  lean: 0.08,
  yaw: 0.65,
  hyaw: 0.7,
  head: -0.04,
  nhx: -40,
  nhy: 160,
  fhx: 110,
  fhy: 150,
  nax: -66,
  nay: -25,
  na: 0,
  fax: 60,
  fay: -25,
  fa: 0,
});
const GATHER = KP({
  px: 0,
  py: -222,
  lean: 0.4,
  yaw: 0.7,
  hyaw: 0.7,
  head: -0.1,
  nhx: 20,
  nhy: 100,
  fhx: 90,
  fhy: 90,
  nax: -84,
  nay: -25,
  na: 0,
  fax: 80,
  fay: -25,
  fa: 0,
}); // gathers strength
const ROAR = KP({
  px: 0,
  py: -250,
  lean: -0.06,
  yaw: 0.45,
  hyaw: 0.5,
  head: -0.16,
  ned: 1,
  nhx: -150,
  nhy: -60,
  fhx: 166,
  fhy: -60,
  nax: -84,
  nay: -25,
  na: 0,
  fax: 80,
  fay: -25,
  fa: 0,
  roar: 1,
}); // roars with open arms
const VSP = KP({ py: -248, lean: 0.14, yaw: 0.7, head: -0.02, nhx: 70, nhy: 70, fhx: 140, fhy: 20 });
const WALK = 1.45; // walking time in seconds
/* [start, end, pose, easing]: stops, gathers strength, roars and returns */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [WALK - 0.02, WALK + 0.2, READY, both],
  [1.7, 1.96, GATHER, both],
  [2.02, 2.11, ROAR, out],
  [2.62, 2.78, GATHER, both],
  [2.78, 3.02, READY, both],
];

export class Karhu extends Rival {
  readonly exchanges = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#dcc8ec', '#8763aa', '#3b2556', '#24143880'] as const;
  private chest = new Path2D(); // outline of the chest, the shoulder is joined to it

  constructor() {
    super(KB, STANCE, MOVES, GAP);
  }

  /* The elbow bends down when the arm points back. It never stops halfway. */
  solveAt(p: Pose, time: number, idle = 1): Solved {
    return { ...solve(KB, { ...p, ned: p.ned > 0 ? 1 : -1 }, time * 0.9 + 2, idle), time };
  }

  entrance(t: number) {
    const u = (Math.min(t, WALK) / WALK) * 1.5;
    return {
      pose: SHOW.reduce((p, [a, b, to, ease]) => blend(p, to, seg(t, a, b, ease)), walkPose(u)),
      x: (1.5 - u) * 206.7 + 14,
    };
  }

  hitPoint(s: Solved) {
    return this.move === 'tackle' ? pt(s.chest.x + 52, s.chest.y + 10) : pt(s.nw.x + 36, s.nw.y);
  }

  protected cloth() {} // no loose cloth

  /* Hands are closed in the strikes and open otherwise */
  private get fists() {
    return this.move === 'swing' || this.move === 'tackle';
  }

  /* ---------- Body parts. The torso uses RaitoZ's height, like the sample. ---------- */
  /* Open wrestling hand, -y = thumb side */
  private grab(q: Pt, a: number, c: Tones, palm: boolean) {
    this.at(q, a, () => {
      const fin = (x: number, y: number, b: number, l: number) => {
        const k = new Path2D();
        cap(k, pt(x, y), 7.5, pt(x + l * 0.55, y + b * 0.4), 7.5);
        cap(k, pt(x + l * 0.55, y + b * 0.4), 7.5, pt(x + l * 0.95, y + b + 5), 6.5);
        this.shape(
          k,
          { lo: c.mid },
          () => this.line(c.hi, 2.4, [x + 2, y - 3], [x + l * 0.5, y + b * 0.4 - 3]),
          5,
        );
      };
      const th = () => {
        const k = new Path2D();
        cap(k, pt(4, -12), 9, pt(20, -25), 8);
        cap(k, pt(20, -25), 8, pt(34, -27), 6.5);
        this.shape(k, { lo: c.mid }, () => this.line(c.hi, 2.4, [8, -15], [20, -27]), 5);
      };
      if (!palm) th();
      fin(22, 11, 9, 24);
      fin(25, 3, 8, 30);
      fin(26, -5, 7, 31);
      fin(25, -12, 5, 27);
      this.shape(
        new Path2D('M-10,-12 Q2,-19 16,-20 Q30,-20 33,-12 L32,10 Q29,19 16,19 Q2,18 -10,12 Z'),
        c,
        () => {
          this.poly(c.mid, [-12, -24], [40, -24], [40, 8], [12, 12], [-12, 6]);
          this.poly(c.hi, [0, -20], [30, -22], [30, -14], [8, -12]);
          if (palm) this.line(c.lo, 2.2, [6, -12], [14, -2, 8, 12]);
        },
      );
      if (palm) th();
      else for (const y of [-11, -4, 4, 11]) this.line(c.lo, 2, [24, y - 2], [21, y, 24, y + 2]);
    });
  }

  /* Bare thick arm, the shoulder flows out of the torso */
  private arm(s: Pt, e: Pt, w: Pt, c: Tones, palm: boolean) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const u = Math.atan2(e.y - s.y, e.x - s.x);
    this.limb(
      [
        [s, 43],
        [mix(s, e, 0.32), 37],
        [mix(s, e, 0.55), 35],
        [e, 23],
        [mix(e, w, 0.28), 29],
        [mix(e, w, 0.7), 19],
        [w, 15],
      ],
      c,
    );
    this.at(mix(s, e, 0.5), u, () => {
      this.line(c.lo, 3, [-20, 10], [4, 26, 34, 10]);
      this.line(c.lo, 2.8, [-26, -26], [-6, -6, -24, 22]);
      this.line(c.hi, 3, [-6, -24], [14, -26, 30, -15]);
    }); // deltoid, biceps and triceps
    this.at(mix(e, w, 0.3), d, () => {
      this.line(c.lo, 2.6, [-18, 8], [4, 18, 34, 6]);
      this.line(c.lo, 2.2, [-14, -12], [8, -4, 40, -4]);
    });
    this.fists ? this.fist(w, d, c, palm) : this.grab(w, d, c, palm);
    this.at(w, d, () => this.line(c.lo, 2.4, [-9, -12], [-6, 0, -9, 12]));
  }

  /* Removes the outline between the near shoulder and the chest */
  private join(s: Solved) {
    const g = this.g;
    const S = s.ns;
    const an = Math.atan2(s.ne.y - S.y, s.ne.x - S.x);
    const R = 42;
    const low = pt(s.pel.x + sin(s.ln) * 55, s.pel.y - cos(s.ln) * 55);
    const H = pt(s.head.x + 6, s.head.y - 34);
    const P1 = (a: number) => pt(S.x + cos(a) * R, S.y + sin(a) * R);
    const d = (q: Pt) => Math.hypot(q.x - low.x, q.y - low.y);
    const k = d(P1(an + 1.5)) < d(P1(an - 1.5)) ? 1 : -1;
    const m = new DOMMatrix().translate(s.pel.x, s.pel.y).rotate((s.ln * 180) / Math.PI);
    const c = new Path2D();
    c.addPath(this.chest, m);
    g.save();
    g.clip(c);
    g.fillStyle = KSK.mid;
    for (let i = 0; i <= 40; i++) {
      const a = an + k * (2.3 + (i / 40) * 2.5);
      const q = P1(a);
      if (Math.hypot(q.x - H.x, q.y - H.y) < 60) continue;
      g.beginPath();
      g.arc(q.x - cos(a) * 2, q.y - sin(a) * 2, 8, 0, TAU);
      g.fill();
    }
    g.restore();
    g.save();
    const v = new Path2D();
    const j = mix(s.ns, s.ne, 0.3);
    cap(v, S, 43, j, 37);
    g.clip(v);
    g.fillStyle = KSK.lo;
    g.fill(v);
    for (const [f, ox, oy, col] of [
      [0.86, 0.2, -0.24, KSK.mid],
      [0.2, 0.5, -0.56, KSK.hi],
    ] as const) {
      const w = new Path2D();
      cap(w, pt(S.x + 42 * ox, S.y + 42 * oy), 42 * f, pt(j.x + 37 * ox, j.y + 37 * oy), 37 * f);
      g.fillStyle = col;
      g.fill(w);
    }
    g.restore();
  }

  /* Bare leg, knee pad and wrestling shoe */
  private leg(h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones, b: Tones) {
    const g = this.g;
    this.limb(
      [
        [h, 40],
        [mix(h, k, 0.45), 39],
        [k, 26],
        [mix(k, a, 0.34), 29],
        [mix(k, a, 0.85), 16],
      ],
      c,
    );
    this.at(mix(h, k, 0.62), Math.atan2(k.y - h.y, k.x - h.x), () => {
      this.line(c.lo, 2.8, [-14, 6], [8, 16, 26, 2]);
      this.line(c.lo, 2.4, [-8, -16], [12, -14, 24, -6]);
    });
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    this.boot(a, ang, len, b);
    const top = mix(k, a, 0.62);
    const e = Math.atan2(top.y - a.y, top.x - a.x);
    const fl = Math.sign(len || 1);
    this.limb(
      [
        [a, 15],
        [mix(k, a, 0.78), 21],
        [top, 24, 1],
      ],
      b,
    );
    this.at(
      a,
      ang,
      () => {
        g.fillStyle = b.mid;
        g.beginPath();
        g.ellipse(1, 8, 14, 9, 0, 0, TAU);
        g.fill();
        for (let i = 0; i < 3; i++)
          this.line('#e9e2d2', 2.6, [13 + i * 6.5, -5 + i * 4.5], [23 + i * 6.5, -7 + i * 5.5]);
      },
      fl,
      1,
    );
    this.at(a, e, () => {
      for (let i = 0; i < 3; i++) this.line('#e9e2d2', 2.6, [12 + i * 11, 7 + i], [15 + i * 11, 18 + i]);
    });
    const p = new Path2D();
    const q = mix(h, k, 0.84);
    const r = mix(k, a, 0.2);
    cap(p, q, 30, k, 28, 0);
    cap(p, k, 28, r, 28, 1);
    this.shape(p, PAD, () => {
      g.fillStyle = PAD.mid;
      const z = new Path2D();
      cap(z, pt(q.x + 6, q.y - 6), 26, pt(k.x + 6, k.y - 6), 27);
      g.fill(z);
      this.at(k, d, () => this.line(PAD.hi, 4, [-10, -18], [6, -22, 14, -10]));
    });
  }

  private boot(q: Pt, a: number, len: number, c: Tones) {
    this.at(
      q,
      a,
      () => {
        this.shape(
          new Path2D(
            'M-16,-6 C-18,4 -21,8 -18,19 L-17,24 L50,24 C56,20 55,12 47,8 C36,3 24,0 17,-8 C8,-16 -10,-16 -16,-6 Z',
          ),
          c,
          () => {
            this.poly(c.mid, [-10, -34], [-10, 14], [58, 16], [58, -34]);
            this.poly(c.hi, [4, -30], [10, -4, 38, 9], [30, 0], [18, -6, 14, -30]);
          },
        );
        this.shape(
          new Path2D('M-19,18 L53,18 Q58,26 48,27 L-14,27 Q-21,26 -19,18 Z'),
          { lo: '#d9d0bd' },
          () => {},
          4,
        );
      },
      Math.max(0.3, Math.abs(len)) * Math.sign(len || 1),
      1,
    );
  }

  /* Tight leg of the singlet */
  private shorts(s: Solved, h: Pt, k: Pt, c: Tones) {
    const w = pt(s.pel.x + sin(s.ln) * 18, s.pel.y - cos(s.ln) * 18);
    const e = mix(h, k, 0.5);
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    this.limb(
      [
        [w, 42],
        [h, 43],
        [e, 42, 1],
      ],
      c,
    );
    this.at(e, d, () => {
      this.line('#f2e8d8', 6, [-8, -36], [-3, 0, -8, 36]);
      this.line(c.lo, 2.4, [-44, 12], [-30, 16, -18, 10]);
    });
  }

  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const ch = wd(108, 70, yaw) * (1 + s.b * 0.02);
    const wa = wd(60, 52, lerp(yaw, hyaw, 0.5));
    const fx = sin(yaw) * 0.7 * ch;
    const wx = sin(hyaw) * 0.6 * wa;
    this.at(s.pel, s.ln, () => {
      const t = new Path2D();
      t.moveTo(-wa - 2, 8);
      t.bezierCurveTo(-wa - 6, -46, -ch - 4, -84, -ch, -C + 6);
      t.quadraticCurveTo(-ch * 0.8, -C - 26, -22, -T - 14);
      t.lineTo(24, -T - 12);
      t.quadraticCurveTo(ch * 0.8, -C - 24, ch, -C + 6);
      t.bezierCurveTo(ch + 4, -84, wa + 6, -46, wa + 2, 8);
      t.closePath();
      this.chest = t;
      this.shape(t, KSK, () => {
        this.poly(
          KSK.mid,
          [-ch * 0.45, -T - 16],
          [-ch * 0.85, -86, -wa * 0.5, 10],
          [wa + 26, 10],
          [ch + 14, -80],
          [ch + 14, -T - 12],
        );
        this.poly(
          KSK.hi,
          [fx * 0.5 + 12, -C - 18],
          [ch * 0.7, -C - 22, ch * 0.92, -C + 12],
          [ch * 0.84, -106],
          [fx + 10, -100, fx * 0.7 + 10, -C + 8],
        );
        this.line(KSK.lo, 3, [fx * 0.7, -C + 2], [fx * 0.9, -118, fx * 0.9, -104]);
        this.line(KSK.lo, 3.2, [fx * 0.9, -104], [lerp(fx, ch, 0.5), -88, ch * 0.97, -112]);
        this.line(KSK.lo, 3.2, [fx * 0.9, -104], [lerp(fx, -ch, 0.4), -86, -ch * 0.8, -110]); // chest muscles
        // singlet: deep neckline, straps and wide arm holes
        const sg = new Path2D();
        const n = fx * 0.35;
        sg.moveTo(-wa - 30, 20);
        sg.lineTo(-ch - 10, -70);
        sg.quadraticCurveTo(-ch * 0.72, -96, -ch * 0.52, -T - 8);
        sg.lineTo(-ch * 0.52 + 22, -T - 16);
        sg.quadraticCurveTo(lerp(-ch * 0.4, fx, 0.5), -84, fx * 0.9, -78);
        sg.quadraticCurveTo(lerp(fx, ch, 0.5), -84, lerp(n, ch, 0.48), -T - 10);
        sg.lineTo(lerp(n, ch, 0.48) + 22, -T - 2);
        sg.quadraticCurveTo(ch * 0.86, -104, ch + 14, -76);
        sg.lineTo(wa + 40, 20);
        sg.closePath();
        g.fillStyle = SG.lo;
        g.fill(sg);
        g.save();
        g.clip(sg);
        this.poly(
          SG.mid,
          [-ch * 0.5, -T - 20],
          [-ch * 0.7, -70, -wa * 0.5, 14],
          [wa + 40, 14],
          [ch + 20, -T],
        );
        this.poly(
          SG.hi,
          [wa * 0.5, -84],
          [ch * 0.9, -86],
          [wa + 12, -40],
          [wa * 0.86, 0],
          [wa * 0.62, 0],
          [wa * 0.86, -46, wa * 0.5, -84],
        );
        this.line(SG.lo, 2.6, [lerp(fx, wx, 0.4), -68], [wx, -40, wx, -8]);
        for (const y of [-52, -34, -16])
          this.line(SG.lo, 2.4, [wx - 22, y - 3], [wx - 6, y + 4, wx + 18, y - 2]);
        g.restore();
        g.strokeStyle = '#f2e8d8';
        g.lineWidth = 6;
        g.stroke(sg);
      });
      this.poly(SG.mid, [-wa * 0.5, -2], [wa - 3, -2], [wa - 3, 16], [-wa * 0.5, 16]);
      this.poly(SG.lo, [-wa + 5, -2], [-wa * 0.5 + 1, -2], [-wa * 0.5 + 1, 16], [-wa + 5, 16]); // one-piece singlet: no edge at the hips
      // neck: wide and short, flows into the shoulders
      const hx = s.head.x - s.pel.x;
      const hy = s.head.y - s.pel.y;
      const c = cos(s.ln);
      const n = sin(s.ln);
      const nx = fx * 0.3;
      const hp = pt(hx * c + hy * n - 4, hy * c - hx * n - 14);
      const bx = nx - ch * 0.56;
      const by = -T - 7;
      const fx2 = nx + ch * 0.36 + 10;
      const fy = -T - 7;
      const Q = (x: number, y: number): [number, number] => {
        const r = s.ha - s.ln;
        const c = cos(r);
        const n = sin(r);
        return [hp.x + 4 + x * c - y * n, hp.y + 14 + x * n + y * c];
      };
      const up = Q(-33, -34);
      const hb = Q(-33, -12);
      const hf: [number, number] = [hp.x + 22, hp.y + 8];
      const nk = new Path2D();
      nk.moveTo(bx, by);
      nk.quadraticCurveTo(hb[0] - 2, -T - 20, hb[0], hb[1]);
      nk.lineTo(up[0], up[1]);
      nk.lineTo(hp.x + 20, hp.y - 30);
      nk.lineTo(hf[0], hf[1]);
      nk.quadraticCurveTo(hf[0] + 1, -T - 14, fx2, fy);
      nk.quadraticCurveTo(nx + 22, -T + 10, lerp(nx, fx, 0.5) + 2, -T + 17);
      nk.quadraticCurveTo(nx - 20, -T + 8, bx, by);
      nk.closePath();
      g.fillStyle = KSK.mid;
      g.fill(nk);
      g.save();
      g.clip(nk);
      this.poly(
        KSK.lo,
        [bx - 8, by + 4],
        [hb[0] - 4, -T - 20, hb[0] - 4, hb[1] - 4],
        [up[0] - 4, up[1] - 4],
        [up[0] + 9, up[1] - 4],
        [hb[0] + 10, -T - 12, bx + 26, by + 12],
      );
      this.poly(
        KSK.lo,
        [hp.x - 26, hp.y - 6],
        [hp.x + 30, hp.y - 6],
        [hp.x + 30, hp.y + 15],
        [hp.x + 4, hp.y + 22, hp.x - 26, hp.y + 4],
      );
      g.restore();
      this.line(INK, 6.5, [bx - 3, by + 1], [hb[0] - 1, -T - 20, hb[0], hb[1]], up);
      this.line(INK, 6.5, [hf[0], hf[1]], [hf[0] + 1, -T - 14, fx2 + 3, fy + 1]);
    });
  }

  private head(s: Solved) {
    const g = this.g;
    const pain = this.pain;
    const roar = s.p.roar > 0.5;
    this.at(s.head, s.ha, () => {
      const F = (c: string, d: string) => {
        g.fillStyle = c;
        g.fill(new Path2D(d));
      };
      const L = (c: string, w: number, d: string) => {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.stroke(new Path2D(d));
      };
      const BR = '#7a3d2a';
      const W2 = '#a9624b';
      const HR = { lo: '#6f5136', mid: '#9a7650', hi: '#c29c6e' };
      g.scale(1.08, 1.06);
      // head as one shape: cropped hair, long face and a square jaw
      this.shape(
        new Path2D(
          'M39,-62 C42,-82 31,-97 6,-98 C-20,-99 -36,-84 -37,-62 C-38,-48 -34,-36 -28,-27 L-15,-16 C-13,-7 -9,1 -3,7 C4,14 14,19 24,19 C34,19 40,15 42,7 C45,-2 44,-14 43,-24 C44,-33 42,-38 40,-42 C42,-47 42,-54 39,-62 Z',
        ),
        KSK,
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,26 L-50,26 Z');
          F(KSK.lo + 'b0', 'M-36,-26 L-15,-24 C-11,-10 -4,2 8,10 C18,16 28,17 40,16 L40,26 L-36,26 Z');
          F(KSK.hi, 'M12,-72 C20,-77 31,-76 37,-69 L37,-59 C29,-63 20,-64 12,-62 Z');
          F(KSK.hi, 'M5,-34 C11,-28 18,-27 22,-31 C20,-36 12,-38 5,-34 Z');
          F(KSK.hi, 'M36,-37 C40,-36 42,-32 42,-27 C38,-28 36,-32 36,-37 Z');
          F(KSK.hi, 'M17,8 C22,4 31,4 36,8 C33,13 21,13 17,8 Z');
          F(KSK.lo + '60', 'M2,-26 C6,-16 6,-4 0,6 L-8,0 L-12,-18 Z');
          // short cropped hair, the hairline fades into the skin
          F(
            HR.mid + '66',
            'M44,-76 C32,-80 20,-79 11,-75 C8,-68 5,-62 3,-54 L0,-42 L-8,-36 L-14,-22 L-50,-16 L-50,-112 L44,-112 Z',
          );
          F(
            HR.mid,
            'M44,-82 C32,-85 20,-84 10,-80 C6,-72 3,-65 0,-56 L-4,-44 L-11,-36 L-17,-26 L-50,-20 L-50,-112 L44,-112 Z',
          );
          F(HR.lo, 'M-50,-112 L-27,-94 C-32,-74 -27,-50 -17,-26 L-50,-18 Z');
          F(HR.hi, 'M30,-89 C20,-95 4,-96 -9,-91 C-17,-87 -21,-82 -23,-76 C-10,-86 12,-91 30,-89 Z');
          for (const [x, y] of [
            [22, -88],
            [12, -86],
            [2, -82],
            [-6, -76],
            [-14, -68],
            [-4, -66],
            [-12, -56],
            [-20, -58],
            [-16, -44],
            [-24, -46],
            [-22, -34],
          ])
            L(HR.lo, 1.5, `M${x},${y} l3,4`);
          L(W2, 1.8, 'M12,-68 C20,-71 28,-70 35,-67');
          L(W2, 1.6, 'M14,-61 C20,-64 28,-63 34,-60');
        },
        6,
      );
      F(KSK.lo, 'M-24,-28 C-19,-32 -14,-31 -11,-28 L-9,-15 L-12,-5 L-20,-9 Z');
      if (pain) {
        L(INK, 2.6, 'M7,-41 C11,-38 17,-38 22,-41');
        L(INK, 2.4, 'M30,-41 C33,-38 37,-38 40,-41');
      } else {
        const eye = (d: string, x: number, y: number, q: number) => {
          g.save();
          g.clip(new Path2D(d));
          F('#f6ecdf', d);
          g.fillStyle = '#55788c';
          g.beginPath();
          g.arc(x, y, q, 0, TAU);
          g.fill();
          g.fillStyle = '#120a09';
          g.beginPath();
          g.arc(x, y, q * 0.5, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1, y - 1.2, 0.8, 0, TAU);
          g.fill();
          g.restore();
        };
        eye(
          'M8.500,-41.500 C12,-44 18,-43.500 22,-40.500 C18,-38.300 12,-38.300 8.500,-41.500 Z',
          16.5,
          -41.3,
          2.7,
        );
        eye(
          'M31,-40.500 C33.500,-43.500 37,-44 39.500,-41.500 C37.500,-38.500 34,-38.300 31,-40.500 Z',
          35.5,
          -41.3,
          2.5,
        );
        L(INK, 2.6, 'M7,-41.800 C11,-45 18.500,-44.500 22.500,-40.300');
        L(INK, 2.4, 'M30.500,-40.300 C33,-44.500 37.500,-45 40.500,-42');
        L(W2, 1.5, 'M9,-36.500 C13,-34.500 18,-35 21,-36.500');
      }
      // heavy brow ridge
      F(KSK.lo + 'aa', 'M2,-45 C8,-50 18,-50 25,-44 L23,-41 C17,-45 9,-45 4,-41 Z');
      F(HR.lo, 'M2,-47 C8,-54 18,-54 26,-47 L24,-43.500 C17,-48.500 10,-48.500 4,-44 Z');
      F(
        HR.lo,
        'M29,-46.500 C33,-53 39,-53.500 43.500,-49.500 L41.500,-46 C37.500,-49 34,-47.500 31,-43.500 Z',
      );
      L(W2, 1.7, 'M19,-27 C14,-23 12,-18 13,-13');
      L(W2, 1.6, 'M37,-26 C40,-22 41,-18 40,-14');
      if (pain || roar) {
        this.shape(
          new Path2D('M16,-15 C20,-19 34,-19 39,-15 C40,-5 35,3 28,3 C20,3 16,-5 16,-15 Z'),
          { lo: '#4a1013' },
          () => {
            F('#f6f1e6', 'M14,-18 L41,-18 L40,-11 C33,-13 23,-13 16,-11 Z');
            F('#b5403f', 'M19,-2 C24,-6 33,-6 37,-2 L34,5 L20,5 Z');
          },
          3.6,
        );
      } else {
        F('#a6544855', 'M19,-11 C24,-10 32,-10 38,-11.500 C35,-6.500 23,-6 19,-11 Z');
        L('#4a1a16', 2.5, 'M17,-10.500 C21,-12.500 25,-13 28,-12.200 C31,-13 35,-12.500 39,-11.500');
        L(W2, 1.6, 'M22,-3.500 C26,-2 31,-2 35,-4');
      }
      // wide flat nose
      F(
        '#b5644c70',
        'M25,-43 C23,-38 21,-33 19,-29.500 C20,-25.500 26,-25 28.500,-25.500 C26,-31 27,-37 26.500,-43 Z',
      );
      F(
        KSK.hi,
        'M28,-43 C28,-38 32,-34 32.500,-31 C31.500,-28.500 29,-29 28,-30.500 C27,-35 27,-40 27,-43 Z',
      );
      L(BR, 2, 'M28.500,-42 C29,-37 34,-33 35,-29.500 C36,-26 33,-24.800 30.500,-25.200');
      L(BR, 1.9, 'M21,-31 C17.500,-28.500 18,-24.700 22,-24.400 C25,-25.500 28,-24.300 30.500,-25.200');
      L(BR, 1.7, 'M26,-46 L25.500,-41');
      // cauliflower ear grows from the cheek, no outline of its own in front
      F(KSK.lo, 'M-8,-53 C-17,-58 -25,-52 -23,-42 C-22,-33 -18,-24 -10,-22 Z');
      F(
        KSK.mid,
        'M-2,-50 C-8,-57 -20,-55 -19.500,-44 C-19,-35 -14,-26 -8,-25.500 C-3,-26 -2,-30 1,-35 L3,-45 Z',
      );
      F(
        '#c9796a',
        'M-8,-49 C-14,-52 -17.500,-46 -15.500,-40 C-12,-42 -12,-36 -9,-34 C-6,-38 -6,-45 -8,-49 Z',
      );
      L(
        BR,
        2.2,
        'M-3,-51 C-9,-57 -20.500,-55 -20,-44 C-19.500,-34 -14,-25.500 -8.500,-25 C-5.500,-25 -4,-28 -3,-31',
      );
      L(BR, 1.6, 'M-8,-46 C-13,-47 -14,-42 -11,-39 C-8,-40 -8,-35 -10,-32');
    });
  }

  /* Motion trail of the swing */
  drawTrail(g: Ctx, s: Solved) {
    const t = this.mt;
    if (this.move !== 'swing' || t < 0.4 || t > 0.72) return;
    const k = Math.min(1, Math.max(0, (t - 0.5) / 0.22));
    const c = s.ns;
    const x = s.nw.x - c.x;
    const y = s.nw.y - c.y;
    const R = Math.hypot(x, y) + 30;
    const a = Math.atan2(y, x);
    const q = new Path2D();
    q.ellipse(c.x, c.y, R, R * 0.3, a, 0.05, 1.5 * (1 - k * 0.6));
    q.ellipse(c.x, c.y, R - 28, Math.max(2, R * 0.3 - 18), a, 1.5 * (1 - k * 0.6), 0.05, true);
    q.closePath();
    g.globalAlpha = 0.7 * (1 - k);
    g.fillStyle = '#fff4dd';
    g.fill(q);
    g.globalAlpha = 1;
  }

  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, KSKF, true);
  }

  protected forearm(s: Solved) {
    this.limb(
      [
        [s.ne, 23],
        [mix(s.ne, s.nw, 0.28), 29],
        [mix(s.ne, s.nw, 0.7), 19],
        [s.nw, 15],
      ],
      KSK,
    );
    this.grab(s.nw, Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x), KSK, false);
  }

  private shadow(s: Solved) {
    const g = this.g;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x, 2, 180, 18, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#1d090d99';
    for (const a of [s.na, s.fa]) {
      const k = Math.max(0, 1 + (a.y + 26) / 170);
      if (k > 0) {
        g.beginPath();
        g.ellipse(a.x + 16, 1, 50 * k, 8 * k, 0, 0, TAU);
        g.fill();
      }
    }
  }

  private trunk(s: Solved) {
    this.leg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KSKF, SHOEF);
    this.leg(s.nh, s.nk, s.na, s.p.na, s.p.nl, KSK, SHOE);
    this.shorts(s, s.fh, s.fk, SGF);
    this.shorts(s, s.nh, s.nk, SG);
    this.torso(s);
    this.head(s);
  }

  private nearArm(s: Solved) {
    this.arm(s.ns, s.ne, s.nw, KSK, false);
    this.join(s);
  }

  protected paint(s: Solved) {
    this.shadow(s);
    this.farArm(s);
    this.trunk(s);
    this.nearArm(s);
  }

  /* In his own holds RaitoZ is drawn between the parts */
  drawParts(g: Ctx, q: RivalParts) {
    this.g = g;
    const s = this.pose;
    if (q.far) this.farArm(s);
    if (q.body) {
      this.shadow(s);
      this.trunk(s);
    }
    if (q.near) this.nearArm(s);
  }
}
