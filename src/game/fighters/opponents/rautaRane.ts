/* Rauta-Rane, the boxer: appearance, poses and moves. Drawn facing right, the scene mirrors him. */
import { INK, TAU, blend, both, inn, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { B, P } from '../Raito';
import { gait } from '../raitoBack';
import { Rival } from '../Rival';
import type { Exchange } from '../Rival';

const sin = Math.sin;
const cos = Math.cos;

/* ---------- Colours: near side and far side ---------- */
const RSK: Tones = { lo: '#a65a48', mid: '#dc9877', hi: '#f5c8aa' };
const RSKF: Tones = { lo: '#8a4a3c', mid: '#bd7d62', hi: '#dba286' };
const GLV: Tones = { lo: '#861019', mid: '#cf2430', hi: '#f2696a' };
const GLVF: Tones = { lo: '#6b0d16', mid: '#a81c27', hi: '#cc4a4e' };
const SHO: Tones = { lo: '#8f5c10', mid: '#dd9e2a', hi: '#f7cf6c' };
const SHOF: Tones = { lo: '#6e460c', mid: '#b57d1e', hi: '#d9a744' };
const BOOT: Tones = { lo: '#b9a894', mid: '#f2e8d8', hi: '#ffffff' };
const BOOTF: Tones = { lo: '#948573', mid: '#cbbda9', hi: '#e6dccb' };

/* ---------- Poses and moves ---------- */
const STANCE: Pose = P({
  px: -6,
  py: -230,
  lean: 0.17,
  yaw: 0.78,
  hyaw: 0.8,
  head: 0.08,
  nhx: 66,
  nhy: -14,
  fhx: 122,
  fhy: -34,
  nax: -106,
  nay: -36,
  na: 0.34,
  fax: 90,
});
const RP = (o: Partial<Pose>): Pose => ({ ...STANCE, ...o });
/* Hooks and uppercuts step close: wind-up, the glove swings in an arc, hit, follow-through and back to guard.
   Lead = front (far) hand, rear = back (near) hand. */
type Curved = 'hookLead' | 'hookRear' | 'upperLead' | 'upperRear';
type RaneMove = 'combo' | Curved;
const WIND = 0.15;
const SWING = 0.05;
const LAND = 0.06;
const HIT = WIND + SWING + LAND;
const curved = (wind: Pose, mid: Pose, hit: Pose, end: Partial<Pose>): Keyframe[] => [
  [WIND, wind, both],
  [SWING, mid, (t) => t],
  [LAND, hit, out],
  [0.12, { ...hit, ...end }, both],
  [0.17, RP({ px: 22, lean: 0.18, fax: 116, fay: -36 }), both],
  [0.2, STANCE, both],
];
const MOVES: Record<RaneMove, Keyframe[]> = {
  /* straight with the front hand and straight with the rear hand */
  combo: [
    [0.09, RP({ px: -14, lean: 0.13, yaw: 0.6 }), both],
    [0.07, RP({ px: 12, lean: 0.2, yaw: 0.3, hyaw: 0.6, fhx: 214, fhy: -44, nhx: 52, nhy: -22 }), out],
    [0.05, RP({ px: 13, lean: 0.2, yaw: 0.3, hyaw: 0.6, fhx: 215, fhy: -44, nhx: 52, nhy: -22 }), both],
    [0.1, RP({ px: 2, lean: 0.16, yaw: 0.7, fhx: 110, fhy: -36, nhx: 50, nhy: -16 }), both],
    [
      0.09,
      RP({
        px: 34,
        py: -224,
        lean: 0.27,
        yaw: 1.95,
        hyaw: 1.5,
        head: -0.06,
        nhx: 212,
        nhy: -34,
        fhx: 58,
        fhy: -24,
        nax: -98,
        nay: -46,
        na: 0.62,
      }),
      out,
    ],
    [
      0.13,
      RP({
        px: 36,
        py: -223,
        lean: 0.28,
        yaw: 2,
        hyaw: 1.52,
        head: -0.06,
        nhx: 213,
        nhy: -34,
        fhx: 56,
        fhy: -24,
        nax: -98,
        nay: -46,
        na: 0.62,
      }),
      both,
    ],
    [
      0.14,
      RP({
        px: 12,
        lean: 0.2,
        yaw: 1.3,
        hyaw: 1.1,
        nhx: 104,
        nhy: -14,
        fhx: 98,
        fhy: -30,
        nax: -104,
        nay: -42,
        na: 0.46,
      }),
      both,
    ],
    [0.18, STANCE, both],
  ],
  /* hooks: the arm comes level from the side to the jaw */
  hookLead: curved(
    RP({
      px: 2,
      py: -222,
      lean: 0.16,
      yaw: 1.25,
      hyaw: 1,
      fhx: 84,
      fhy: -10,
      nhx: 62,
      nhy: -30,
      fax: 112,
      fay: -42,
    }),
    RP({
      px: 34,
      py: -224,
      lean: 0.2,
      yaw: 0.7,
      hyaw: 0.7,
      fhx: 134,
      fhy: -36,
      nhx: 56,
      nhy: -32,
      nax: -92,
      fax: 130,
      fay: -30,
    }),
    RP({
      px: 56,
      py: -228,
      lean: 0.2,
      yaw: 0.1,
      hyaw: 0.4,
      fhx: 156,
      fhy: -46,
      nhx: 48,
      nhy: -30,
      nax: -78,
      fax: 134,
    }),
    { yaw: -0.05, fhx: 150, fhy: -47 },
  ),
  hookRear: curved(
    RP({
      px: 0,
      py: -222,
      lean: 0.14,
      yaw: 0.4,
      hyaw: 0.6,
      nhx: -34,
      nhy: 4,
      fhx: 100,
      fhy: -36,
      fax: 112,
      fay: -42,
    }),
    RP({
      px: 34,
      py: -222,
      lean: 0.2,
      yaw: 1.2,
      hyaw: 1.05,
      nhx: 80,
      nhy: -34,
      fhx: 72,
      fhy: -36,
      nax: -90,
      nay: -42,
      na: 0.5,
      fax: 130,
      fay: -30,
    }),
    RP({
      px: 60,
      py: -226,
      lean: 0.23,
      yaw: 1.95,
      hyaw: 1.5,
      head: -0.04,
      nhx: 152,
      nhy: -46,
      fhx: 52,
      fhy: -32,
      nax: -72,
      nay: -46,
      na: 0.62,
      fax: 134,
    }),
    { yaw: 2.05, nhx: 147, nhy: -47 },
  ),
  /* uppercuts: knees bend, the glove drops and drives up under the chin, elbow low */
  upperLead: curved(
    RP({
      px: 6,
      py: -198,
      lean: 0.26,
      yaw: 1.1,
      hyaw: 0.95,
      fhx: 78,
      fhy: 66,
      nhx: 62,
      nhy: -26,
      fax: 112,
      fay: -42,
    }),
    RP({
      px: 38,
      py: -202,
      lean: 0.25,
      yaw: 0.7,
      hyaw: 0.7,
      fhx: 128,
      fhy: 58,
      nhx: 56,
      nhy: -28,
      nax: -92,
      fax: 130,
      fay: -30,
    }),
    RP({
      px: 56,
      py: -232,
      lean: 0.16,
      yaw: 0.2,
      hyaw: 0.5,
      fhx: 152,
      fhy: -30,
      nhx: 48,
      nhy: -28,
      nax: -78,
      fax: 134,
    }),
    { py: -238, lean: 0.13, fhx: 144, fhy: -62 },
  ),
  upperRear: curved(
    RP({
      px: 4,
      py: -196,
      lean: 0.27,
      yaw: 0.5,
      hyaw: 0.65,
      nhx: -6,
      nhy: 84,
      fhx: 98,
      fhy: -32,
      fax: 112,
      fay: -42,
    }),
    RP({
      px: 40,
      py: -200,
      lean: 0.27,
      yaw: 1.2,
      hyaw: 1.05,
      nhx: 84,
      nhy: 74,
      fhx: 70,
      fhy: -34,
      nax: -90,
      nay: -42,
      na: 0.5,
      fax: 130,
      fay: -30,
    }),
    RP({
      px: 66,
      py: -232,
      lean: 0.18,
      yaw: 1.85,
      hyaw: 1.45,
      head: -0.02,
      nhx: 142,
      nhy: -30,
      fhx: 50,
      fhy: -30,
      nax: -70,
      nay: -48,
      na: 0.66,
      fax: 134,
    }),
    { py: -238, lean: 0.15, nhx: 134, nhy: -62 },
  ),
};

/* When, how far and how high each move hits */
const EXCHANGES: Record<RaneMove, Exchange> = {
  combo: {
    strikes: [
      { at: 0.16, size: 46 },
      { at: 0.4, size: 58 },
    ],
    reach: 301,
    high: true,
  },
  hookLead: { strikes: [{ at: HIT, size: 54 }], reach: 279, high: true },
  hookRear: { strikes: [{ at: HIT, size: 60 }], reach: 283, high: true },
  upperLead: { strikes: [{ at: HIT, size: 54 }], reach: 242, high: true },
  upperRear: { strikes: [{ at: HIT, size: 60 }], reach: 252, high: true },
};

/* ---------- Introduction ---------- */
/* Steps into the light, the feet do not slide */
function walkPose(u: number): Pose {
  const n = gait(u);
  const f = gait(u + 0.5);
  const c = cos(TAU * u);
  return RP({
    px: 0,
    py: -271 - 3 * cos(2 * TAU * (u - 0.3)),
    lean: 0.05,
    yaw: 0.7,
    hyaw: 0.8,
    head: 0.1,
    nhx: -c * 46 - 14,
    nhy: 118,
    fhx: c * 46 + 34,
    fhy: 112,
    nax: n.d * 62,
    nay: -25 - n.h * 0.9,
    na: n.l * 0.75,
    fax: f.d * 62,
    fay: -25 - f.h * 0.9,
    fa: f.l * 0.75,
  });
}

const READY: Pose = RP({
  px: 0,
  py: -274,
  lean: 0.03,
  yaw: 0.6,
  hyaw: 0.6,
  head: 0.16,
  nhx: 34,
  nhy: 42,
  fhx: 150,
  fhy: 40,
  nax: -46,
  nay: -25,
  na: 0,
  fax: 46,
  fay: -25,
});
const CLASH: Pose = { ...READY, nhx: 62, nhy: 30, fhx: 118, fhy: 30, lean: 0.07, head: 0.1 };
const VSP = RP({ nhx: 62, nhy: 44, fhx: 136, fhy: 22, lean: 0.1 }); // gloves lower, the face is visible

/* Same skeleton as RaitoZ, wider shoulders and longer upper arms */
const BODY: Body = { ...B, sw: 74, hw: 33, upper: 92 };
const WALK = 1.55; // walking time in seconds

export class RautaRane extends Rival {
  readonly exchanges: Record<string, Exchange> = EXCHANGES;
  readonly impacts = [2, 2.46];
  readonly versusPose = VSP;
  readonly colors = ['#f0584e', '#b3202a', '#5c0e18', '#3a081080'] as const;

  constructor() {
    super(BODY, STANCE, MOVES);
  }

  /* Breathes at his own pace */
  solveAt(p: Pose, time: number, idle = 1): Solved {
    const s = { ...solve(BODY, p, time * 1.12 + 2, idle), time };
    this.levelArm(s);
    return s;
  }

  /* In a hook the shoulder rises and the arm swings level: the elbow is at the height of the fist, never above it */
  private levelArm(s: Solved) {
    if (!this.move?.startsWith('hook')) return;
    const t = this.mt;
    const k = seg(t, WIND * 0.4, WIND + SWING) * (1 - seg(t, HIT + 0.12, HIT + 0.3));
    const [a, w, e] = this.lead ? [s.fs, s.fw, s.fe] : [s.ns, s.nw, s.ne];
    a.y -= 24 * k;
    e.x = lerp(e.x, w.x - 76, k);
    e.y = lerp(e.y, w.y + 5, k);
  }

  private get lead() {
    return this.move !== null && (this.move.endsWith('Lead') || (this.move === 'combo' && this.mt < 0.3));
  }

  /* Centre of the punching glove */
  private gloveAt(s: Solved) {
    const [e, w] = this.lead ? [s.fe, s.fw] : [s.ne, s.nw];
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    return pt(w.x + cos(d) * 18, w.y + sin(d) * 18);
  }

  hitPoint(s: Solved) {
    const q = this.gloveAt(s);
    return this.move?.startsWith('upper') ? pt(q.x + 12, q.y - 22) : pt(q.x + 22, q.y);
  }

  /* Walks in, then clashes his gloves together twice */
  entrance(t: number) {
    const u = (Math.min(t, WALK) / WALK) * 1.5;
    const c1 = seg(t, 1.85, 2, inn) * (1 - seg(t, 2.06, 2.26));
    const c2 = seg(t, 2.32, 2.46, inn) * (1 - seg(t, 2.56, 2.85));
    return {
      pose: blend(blend(walkPose(u), READY, seg(t, WALK - 0.02, WALK + 0.2)), CLASH, Math.max(c1, c2)),
      x: (1.5 - u) * 206.7,
    };
  }

  impactPoint(s: Solved) {
    return pt(s.chest.x + 114, s.chest.y + 24);
  }

  protected cloth() {} // no loose cloth

  /* ---------- Body parts ---------- */
  /* -y = thumb side */
  private glove(q: Pt, a: number, c: Tones, palm: boolean) {
    this.at(q, a, () => {
      this.shape(
        new Path2D('M-26,-15 L-3,-18 L-3,18 L-26,15 Z'),
        BOOT,
        () => {
          this.poly(BOOT.mid, [-28, -20], [0, -20], [0, 8], [-28, 7]);
        },
        6,
      );
      this.line('#b9a894', 2, [-20, -13], [-18, 0, -20, 13]);
      this.line('#b9a894', 2, [-12, -14], [-10, 0, -12, 14]);
      const th = () => {
        const t = new Path2D(
          palm
            ? 'M-2,-17 C4,-29 18,-34 30,-29 C39,-25 40,-14 31,-10 C22,-7 14,-10 8,-6 C0,-4 -5,-9 -2,-17 Z'
            : 'M-2,-12 C2,-27 16,-35 29,-32 C37,-30 39,-23 34,-18 L8,-8 Z',
        );
        this.shape(
          t,
          c,
          () => {
            this.poly(c.mid, [-6, -38], [42, -38], [42, -18], [14, -14], [-6, -10]);
            this.line(c.hi, 4, [10, -25], [18, -29, 26, -27]);
          },
          6,
        );
      };
      if (!palm) th();
      const p = new Path2D(
        'M-4,-17 C2,-25 18,-29 33,-26 C49,-23 57,-10 56,3 C55,19 43,27 27,27 C12,27 0,23 -4,17 Z',
      );
      this.shape(p, c, () => {
        this.poly(c.mid, [-6, -32], [60, -32], [60, 8], [34, 18], [-6, 8]);
        this.poly(c.hi, [10, -23], [28, -28, 44, -18], [38, -12], [24, -19, 12, -16]);
      });
      if (palm) {
        this.line(INK, 2.6, [22, -4], [18, 8, 24, 22]);
        this.line(c.lo, 2.2, [30, -2], [46, -4, 53, 4]);
        this.line(c.lo, 2.2, [28, 10], [42, 10, 50, 14]);
        th();
      } else {
        this.line(c.lo, 2.4, [40, -20], [46, -4, 42, 18]);
      }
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
        const so = new Path2D('M-19,18 L53,18 Q58,26 48,27 L-14,27 Q-21,26 -19,18 Z');
        this.shape(so, { lo: '#1b1a22' }, () => {}, 4);
      },
      Math.max(0.3, Math.abs(len)) * Math.sign(len || 1),
      1,
    );
  }

  private leg(h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones, b: Tones) {
    const g = this.g;
    this.limb(
      [
        [h, 38],
        [k, 26],
        [mix(k, a, 0.34), 26],
        [mix(k, a, 0.8), 16],
      ],
      c,
    );
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    this.at(k, d, () => {
      this.line(c.lo, 2.6, [-8, -14], [2, -18, 9, -10]);
      this.line(c.lo, 2.4, [-6, 12], [3, 14, 9, 6]);
    });
    // high boxing boot: foot, shaft on top of it and the seam hidden
    this.boot(a, ang, len, b);
    const top = mix(k, a, 0.5);
    const e = Math.atan2(top.y - a.y, top.x - a.x);
    const fl = Math.sign(len || 1);
    this.limb(
      [
        [a, 14],
        [mix(k, a, 0.72), 20],
        [top, 23, 1],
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
          this.line('#8c1320', 2.8, [13 + i * 6.5, -5 + i * 4.5], [23 + i * 6.5, -7 + i * 5.5]);
      },
      fl,
      1,
    );
    this.at(a, e, () => {
      for (let i = 0; i < 4; i++)
        this.line('#8c1320', 2.8, [12 + i * 11, (7 + i) * 1], [15 + i * 11, (18 + i) * 1]);
      this.line(
        '#8c1320',
        5,
        [Math.hypot(top.x - a.x, top.y - a.y) - 7, -19],
        [Math.hypot(top.x - a.x, top.y - a.y) - 3, 0, Math.hypot(top.x - a.x, top.y - a.y) - 7, 19],
      );
    });
  }

  private shorts(s: Solved, h: Pt, k: Pt, c: Tones) {
    const w = pt(s.pel.x + sin(s.ln) * 16, s.pel.y - cos(s.ln) * 16);
    const e = mix(h, k, 0.66);
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    this.limb(
      [
        [w, 44],
        [h, 44],
        [e, 46 + sin(s.time * 2.3), 1],
      ],
      c,
    );
    this.at(e, d, () => {
      this.line('#1b1a22', 9, [-10, -38], [-5, 0, -10, 38]);
      this.line(INK, 2.4, [-46, 10], [-30, 14, -18, 8]);
      this.line(INK, 2.4, [-44, -14], [-30, -10, -20, -16]);
    });
  }

  private arm(s: Pt, e: Pt, w: Pt, c: Tones, gl: Tones, palm: boolean) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const wr = pt(w.x - cos(d) * 10, w.y - sin(d) * 10);
    this.limb(
      [
        [s, 34],
        [mix(s, e, 0.55), 26],
        [e, 21],
        [mix(e, w, 0.3), 23],
        [wr, 15],
      ],
      c,
    );
    const u = Math.atan2(e.y - s.y, e.x - s.x);
    this.at(mix(s, e, 0.5), u, () => {
      this.line(c.lo, 2.6, [-20, 16], [-2, 24, 18, 13]);
      this.line(c.lo, 2.4, [-26, -10], [-18, 2, -24, 14]);
    });
    this.glove(wr, d, gl, palm);
  }

  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const ch = wd(84, 54, yaw) * (1 + s.b * 0.02);
    const wa = wd(56, 47, lerp(yaw, hyaw, 0.5));
    const fx = sin(yaw) * 0.7 * ch;
    const wx = sin(hyaw) * 0.6 * wa;
    const V = cos(yaw);
    this.at(s.pel, s.ln, () => {
      const t = new Path2D();
      t.moveTo(-wa - 2, -6);
      t.bezierCurveTo(-wa - 8, -56, -ch - 4, -84, -ch, -C + 6);
      t.quadraticCurveTo(-ch * 0.8, -C - 22, -22, -T - 12);
      t.lineTo(24, -T - 10);
      t.quadraticCurveTo(ch * 0.8, -C - 20, ch, -C + 6);
      t.bezierCurveTo(ch + 6, -84, wa + 12, -50, wa + 3, -6);
      t.closePath();
      this.shape(t, RSK, () => {
        this.poly(
          RSK.mid,
          [-ch * 0.4, -T - 14],
          [-ch * 0.8, -86, -wa * 0.45, 0],
          [wa + 16, 0],
          [ch + 12, -80],
          [ch + 12, -T - 10],
        );
        this.poly(
          RSK.hi,
          [fx * 0.5 + 10, -C - 16],
          [ch * 0.7, -C - 20, ch * 0.92, -C + 14],
          [ch * 0.84, -96],
          [fx + 8, -92, fx * 0.7 + 8, -C + 8],
        );
        // chest muscles, stomach and sides
        this.line(RSK.lo, 3, [fx * 0.8, -C - 2], [fx, -110, fx, -90]);
        this.line(RSK.lo, 3.4, [fx, -90], [lerp(fx, ch, 0.55), -74, ch * 0.97, -98]);
        if (V > -0.3) this.line(RSK.lo, 3.4, [fx, -90], [lerp(fx, -ch, 0.5), -70, -ch * 0.84, -96]);
        this.line(RSK.lo, 2.6, [lerp(fx, wx, 0.5), -66], [wx + 2, -44, wx, -30]);
        this.line(RSK.lo, 2.4, [wx - 22, -54], [wx - 10, -49, wx - 5, -52]);
        this.line(RSK.lo, 2.4, [wx + 8, -52], [wx + 18, -49, wx + 28, -55]);
        for (const i of [0, 1])
          this.line(
            RSK.lo,
            2.4,
            [wa * 0.72 + i * 4, -58 + i * 14],
            [wa * 0.86 + i * 3, -62 + i * 14, wa + 2, -70 + i * 14],
          );
        for (const [x, y] of [
          [-7, -104],
          [4, -100],
          [-2, -112],
          [9, -108],
          [0, -94],
        ])
          this.line('#9a5b3c', 1.8, [fx * 0.95 + x, y], [fx * 0.95 + x + 2, y + 6]);
      });
      // neck
      const hx = s.head.x - s.pel.x;
      const hy = s.head.y - s.pel.y;
      const c = cos(s.ln);
      const n = sin(s.ln);
      const nx = fx * 0.3;
      const hp = pt(hx * c + hy * n - 4, hy * c - hx * n - 14);
      // the neck continues into the shoulders as trapezius: outline only on the sides, no edge over the chest
      const bx = nx - ch * 0.5;
      const by = -T - 9;
      const fx2 = nx + ch * 0.34 + 8;
      const fy = -T - 9;
      const Q = (x: number, y: number): [number, number] => {
        const r = s.ha - s.ln;
        const c = cos(r);
        const n = sin(r);
        return [hp.x + 4 + x * c - y * n, hp.y + 14 + x * n + y * c];
      };
      const up = Q(-29, -29);
      const hb = Q(-27, -10);
      const hf = [hp.x + 21, hp.y + 8];
      const nk = new Path2D();
      nk.moveTo(bx, by);
      nk.quadraticCurveTo(hb[0] - 1, -T - 16, hb[0], hb[1]);
      nk.lineTo(up[0], up[1]);
      nk.lineTo(hp.x + 20, hp.y - 30);
      nk.lineTo(hf[0], hf[1]);
      nk.quadraticCurveTo(hf[0] + 1, -T - 14, fx2, fy);
      nk.quadraticCurveTo(nx + 22, -T + 10, lerp(nx, fx, 0.5) + 2, -T + 17);
      nk.quadraticCurveTo(nx - 20, -T + 8, bx, by);
      nk.closePath();
      g.fillStyle = RSK.mid;
      g.fill(nk);
      g.save();
      g.clip(nk);
      this.poly(
        RSK.lo,
        [bx - 8, by + 4],
        [hb[0] - 4, -T - 16, hb[0] - 4, hb[1] - 4],
        [up[0] - 4, up[1] - 4],
        [up[0] + 9, up[1] - 4],
        [hb[0] + 10, -T - 12, bx + 26, by + 12],
      );
      this.poly(
        RSK.lo,
        [hp.x - 22, hp.y - 6],
        [hp.x + 30, hp.y - 6],
        [hp.x + 30, hp.y + 13],
        [hp.x + 4, hp.y + 20, hp.x - 22, hp.y + 4],
      );
      g.restore(); // shadow of the chin
      this.line(INK, 6.5, [bx - 3, by + 1], [hb[0] - 1, -T - 16, hb[0], hb[1]], up);
      this.line(INK, 6.5, [hf[0], hf[1]], [hf[0] + 1, -T - 14, fx2 + 3, fy + 1]);
      const jx = lerp(nx, fx, 0.5) + 2; // throat hollow, neck muscle and collarbones
      this.line(RSK.lo, 2.8, [hp.x - 6, hp.y + 18], [jx - 10, -T - 4, jx - 3, -T + 14]);
      this.line(RSK.lo, 2.4, [hf[0] - 6, hp.y + 20], [jx + 9, -T, jx + 5, -T + 14]);
      this.line(RSK.lo, 3, [jx - 7, -T + 18], [lerp(jx, -ch, 0.35), -T + 10, lerp(jx, -ch, 0.66), -T + 13]);
      this.line(RSK.lo, 3, [jx + 8, -T + 18], [lerp(jx, ch, 0.45), -T + 9, lerp(jx, ch, 0.72), -T + 13]);
      // waistband
      const bt = new Path2D(`M${-wa - 5},-34 Q0,-22 ${wa + 6},-34 L${wa + 7},-6 Q0,7 ${-wa - 6},-6 Z`);
      this.shape(bt, { lo: '#1b1a22' }, () => {
        this.line('#4b4e62', 3, [-wa - 8, -29], [0, -17, wa + 8, -29]);
      });
      this.line('#f2e8d8', 3.4, [wx - 5, -14], [wx - 16, 4, wx - 10, 16]);
      this.line('#f2e8d8', 3.4, [wx + 5, -14], [wx + 12, 6, wx + 4, 20]);
    });
  }

  private head(s: Solved, pain: boolean) {
    const g = this.g;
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
      const BR = '#713226';
      const W2 = '#99503d';
      g.scale(1.04, 1);
      // the whole head is one shape: one outline, the hair grows from the scalp without its own edge
      this.shape(
        new Path2D(
          'M40,-62 C42,-82 30,-98 5,-99 C-20,-100 -38,-85 -39,-62 C-39,-48 -35,-36 -29,-27 L-12,-17 C-9,-9 -5,-3 2,1 C10,7 18,10 27,10 C36,10 41,5 42,-4 C44,-12 43,-20 43,-27 C44,-34 42,-38 40,-42 C42,-47 42,-54 40,-62 Z',
        ),
        RSK,
        () => {
          F(RSK.mid, 'M-50,-110 L60,-110 L60,20 L-50,20 Z');
          F(RSK.lo + 'b0', 'M-34,-26 L-14,-26 C-8,-20 -4,-10 6,-3 C14,3 22,7 34,9 L34,16 L-34,16 Z');
          const HR = '#8a4724';
          const HD = '#6b3419';
          const HL = '#ad6434';
          F(
            HR + '70',
            'M12,-82 C12,-74 9,-68 6,-62 L4,-44 C3,-38 0,-35 -4,-34 L-8,-16 L-30,-12 L-50,-30 L-50,-110 L20,-110 Z',
          ); // fade at the temple
          F(
            HR,
            'M46,-79 C36,-85 27,-84 20,-81 C14,-79 9,-77 7,-73 C7,-67 3,-64 1,-59 L-1,-46 L-7,-40 L-13,-28 L-20,-20 L-50,-16 L-50,-110 L46,-110 Z',
          );
          F(HD, 'M-50,-110 L-30,-92 C-31,-74 -27,-52 -15,-28 L-22,-16 L-50,-16 Z');
          F(HL, 'M33,-88 C22,-95 4,-96 -9,-91 C-16,-88 -20,-83 -22,-78 C-10,-87 12,-91 33,-88 Z');
          for (const [x, y, i, j] of [
            [36, -83, 2, 5],
            [29, -84, 1, 5],
            [22, -82, 0, 5],
            [15, -80, -1, 5],
            [9, -76, -1, 5],
            [6, -69, -2, 5],
            [2, -62, 0, 6],
            [0, -54, 0, 6],
          ])
            L(HR, 2.4, `M${x},${y} l${i},${j}`);
          for (const [x, y] of [
            [-6, -80],
            [6, -85],
            [18, -87],
            [-14, -70],
            [-5, -68],
            [-20, -58],
            [-10, -57],
            [-25, -46],
            [-16, -76],
            [28, -88],
            [-22, -34],
          ])
            L(HD, 1.6, `M${x},${y} l3,5`);
          F('#eab08f', 'M14,-76 C22,-80 32,-78 37,-70 L36,-60 C30,-64 20,-65 12,-62 Z');
          F('#eab08f', 'M8,-36 C12,-28 18,-26 23,-30 C21,-35 15,-38 8,-36 Z');
          F('#eab08f', 'M37,-38 C41,-37 43,-32 42,-27 C39,-28 37,-32 37,-38 Z');
          F('#b5644c70', 'M5,-51 C12,-56 22,-54 25,-46 C21,-39 9,-38 5,-44 Z');
          F('#b5644c70', 'M30,-47 C33,-53 40,-53 42,-48 L41,-41 C36,-39 32,-41 30,-47 Z');
          F(
            '#7c3f2466',
            'M-12,-34 C-4,-28 2,-22 8,-19 C13,-16 17,-19 20,-22 C24,-24 33,-24 37,-21 C40,-19 42,-20 46,-24 L46,14 L0,14 L-14,-8 Z',
          );
          F('#c9574f55', 'M24,-34 C28,-36 34,-34 35,-29 C33,-26 26,-26 23,-29 Z');
        },
        6,
      );
      // nape: the hair thins out into the neck, no line between head and neck
      F(RSK.lo, 'M-24,-30 C-20,-33 -15,-32 -12,-29 L-8.500,-15 L-12,-6 L-21.500,-10 Z');
      for (const [x, y] of [
        [-24, -32],
        [-20, -33],
        [-16, -33],
        [-22, -29],
      ])
        L('#6b3419', 2.2, `M${x},${y} l1,6`);
      L(W2, 1.6, 'M12,-72 C19,-75 27,-75 34,-72');
      L(W2, 1.5, 'M13,-66 C20,-69 28,-69 35,-66');
      L(W2, 1.7, 'M20,-27 C16,-24 14,-20 14,-15');
      L(W2, 1.5, 'M9,-37 C14,-34.500 18,-35 22,-37.500');
      if (pain) {
        // eyes closed, mouthguard visible
        L(INK, 2.6, 'M8,-46 C12,-42 18,-42 23,-45');
        L(INK, 2.4, 'M31,-45 C34,-42 38,-42 41,-45');
        L(W2, 1.6, 'M10,-50 L21,-47');
        L(W2, 1.6, 'M33,-47 L40,-50');
        this.shape(
          new Path2D('M17,-15 C22,-20 33,-20 39,-15 C40,-7 35,-1 28,-1 C21,-1 17,-7 17,-15 Z'),
          { lo: '#4a1013' },
          () => {
            F('#f6f1e6', 'M16,-15 C22,-20 34,-20 40,-15 L39,-11 C33,-13 23,-13 17,-11 Z');
          },
          4,
        );
      } else {
        const eye = (d: string, x: number, y: number, q: number) => {
          g.save();
          g.clip(new Path2D(d));
          F('#f6ecdf', d);
          g.fillStyle = '#4f7f8c';
          g.beginPath();
          g.arc(x, y, q, 0, TAU);
          g.fill();
          g.fillStyle = '#120a09';
          g.beginPath();
          g.arc(x, y, q * 0.52, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1, y - 1.3, 0.8, 0, TAU);
          g.fill();
          g.restore();
        };
        eye('M8,-43.500 C12,-47 18,-47 22.500,-43 C19,-40.500 12,-40.500 8,-43.500 Z', 16.8, -43.8, 3);
        eye(
          'M31.500,-43 C34,-46.500 38,-46.500 40.500,-43.500 C38.500,-41 34,-41 31.500,-43 Z',
          36.5,
          -43.8,
          2.7,
        );
        L(INK, 2.4, 'M7,-44 C11,-48 18,-48 23,-43');
        L(INK, 2.2, 'M31,-43 C34,-47.500 38,-47.500 41,-44.500');
        L(BR, 1.1, 'M10,-41.500 C14,-40 18,-40 21.500,-41.500');
        F('#a6544855', 'M21,-13 C25,-12.500 32,-12.500 37,-13.500 C34,-9 25,-8.500 21,-13 Z');
        L('#4a1a16', 2.4, 'M18,-12 C22,-14.500 26,-15 29,-14 C32,-15 36,-14.500 39,-13');
        L(W2, 1.5, 'M24,-7 C28,-5.500 32,-5.500 35,-7.500');
      }
      // eyebrows, a scar in the left one
      F('#7a3f22', 'M4,-49 C9,-57 17,-57 26,-49.500 L25,-46.500 C17,-52 10,-52 4,-49 Z');
      F('#7a3f22', 'M30,-47 C33,-53 38,-55 43,-52 L42,-49.500 C37,-51 33,-49 31,-45.500 Z');
      L('#f0bfa2', 2.4, 'M14,-59 L18,-49');
      L(W2, 1, 'M16,-59 L20,-49');
      // broken nose: crooked bridge, wide tip
      F('#b5644c80', 'M25,-46 C23,-41 26,-37 22,-31 C22,-27 26,-26 29,-26.500 C27,-32 30,-37 27,-41 Z');
      F('#efb997', 'M28,-46 C26,-41 31,-38 31,-34 C33,-31 32,-28.500 29,-29.500 C26,-34 28,-38 26.500,-42 Z');
      L(BR, 2, 'M29,-46 C27.500,-41.500 33,-39 33,-35 C37,-32 37.500,-28 33,-26.500');
      L(
        BR,
        2,
        'M23,-32 C19.500,-30 19.500,-26 23,-25.500 C25,-26.500 27,-25 29,-25 C31,-25 32,-26 33,-26.500',
      );
      L(BR, 1.6, 'M26.500,-41 L31,-39.500');
      // cauliflower ear: outline only on the outer edge, the front edge grows from the cheek
      const ear = 'M-6,-50 C-11,-57 -21,-53 -20,-44 C-20,-35 -15,-28 -10,-27';
      F(RSK.mid, ear + ' C-5,-27 -4,-33 -4,-38 C-2,-42 -3,-47 -6,-50 Z');
      L(INK, 2.4, ear);
      F('#c9796a', 'M-9,-49 C-15,-52 -18,-46 -16,-41 C-12,-43 -13,-37 -10,-35 C-7,-38 -7,-45 -9,-49 Z');
      L(BR, 1.5, 'M-9,-46 C-13,-47 -14,-42 -12,-39 C-9,-40 -9,-35 -11,-32');
    });
  }

  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, RSKF, GLVF, true);
  }

  protected forearm(s: Solved) {
    const d = Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x);
    const wr = pt(s.nw.x - cos(d) * 10, s.nw.y - sin(d) * 10);
    this.limb(
      [
        [s.ne, 21],
        [mix(s.ne, s.nw, 0.3), 23],
        [wr, 15],
      ],
      RSK,
    );
    this.glove(wr, d, GLV, false);
  }

  protected paint(s: Solved) {
    const g = this.g;
    const pain = this.pain;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x, 2, 172, 17, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#1d090d99';
    for (const a of [s.na, s.fa]) {
      const k = Math.max(0, 1 + (a.y + 26) / 170);
      g.beginPath();
      g.ellipse(a.x + 16, 1, 48 * k, 8 * k, 0, 0, TAU);
      g.fill();
    }
    this.farArm(s);
    this.leg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, RSKF, BOOTF);
    this.leg(s.nh, s.nk, s.na, s.p.na, s.p.nl, RSK, BOOT);
    this.shorts(s, s.fh, s.fk, SHOF);
    this.shorts(s, s.nh, s.nk, SHO);
    this.torso(s);
    this.head(s, pain);
    this.arm(s.ns, s.ne, s.nw, RSK, GLV, false);
  }
}
