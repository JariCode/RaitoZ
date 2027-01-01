/* Iwao, the sumo wrestler: huge, slow and heavy. Palm thrusts, charge, belt lift and a slow slap.
   Body kicks hardly move him, but his legs give way. Drawn facing right, the scene mirrors him. The poses of the lift are in iwaoHolds.ts. */
import { INK, TAU, both, blend, cap, clamp, ik, inn, lerp, mix, near, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Joint, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { B } from '../Raito';
import { gait } from '../raitoBack';
import { Rival } from '../Rival';
import type { Exchange, RivalParts } from '../Rival';
import { dust } from '../../grips';
import { GAP, IWAO_HOLDS, STANCE } from './iwaoHolds';

const sin = Math.sin;
const cos = Math.cos;
const BIG = 1.13; // drawn larger than RaitoZ

/* ---------- Colours: near side and far side ---------- */
const KSK: Tones = { lo: '#cc8c66', mid: '#f0be95', hi: '#ffdfbd' }; // skin
const KSKF: Tones = { lo: '#a86d4e', mid: '#cf9a74', hi: '#e8b892' };
const MW: Tones = { lo: '#38235f', mid: '#5d3f99', hi: '#8b6bc9' }; // silk belt

/* ---------- Measurements, poses and moves ---------- */
const KB: Body = {
  sw: 88,
  sd: 60,
  hw: 42,
  torso: 160,
  chest: 130,
  thigh: 112,
  shin: 104,
  upper: 100,
  fore: 94,
};
const KR = 46; // shoulder thickness
const pose = (o: Partial<Pose>): Pose => ({ ...STANCE, ...o });

/* Palm thrusts: hands take turns, the whole body steps forward. i = number of the thrust. */
const NEAR_PALM = (i: number, q: Partial<Pose> = {}) =>
  pose({
    px: 104 + i * 15,
    py: -184,
    lean: 0.36,
    yaw: 1.6,
    hyaw: 1.05,
    head: -0.24,
    nhx: 206,
    nhy: -46,
    fhx: 74,
    fhy: 34,
    pn: 1,
    pf: 1,
    nax: -76 + i * 15,
    nay: -36,
    na: 0.4,
    fax: 206 + i * 15,
    ...q,
  });
const FAR_PALM = (i: number, q: Partial<Pose> = {}) =>
  pose({
    px: 104 + i * 15,
    py: -184,
    lean: 0.34,
    yaw: 0.5,
    hyaw: 0.7,
    head: -0.2,
    nhx: 20,
    nhy: 40,
    fhx: 222,
    fhy: -40,
    pn: 1,
    pf: 1,
    nax: -76 + i * 15,
    nay: -36,
    na: 0.4,
    fax: 206 + i * 15,
    ...q,
  });
/* Charge: fists on the mat, then the full weight behind both palms */
const CROUCHED: Pose = pose({
  px: -64,
  py: -146,
  lean: 1.06,
  yaw: 0.9,
  hyaw: 0.9,
  head: -0.62,
  nhx: 34,
  nhy: 180,
  fhx: 78,
  fhy: 176,
  ft: 1,
  nax: -196,
  nay: -36,
  na: 0.4,
  fax: 14,
});
const RAMMED: Pose = pose({
  px: 120,
  py: -184,
  lean: 0.56,
  yaw: 1.15,
  hyaw: 1.05,
  head: -0.36,
  nhx: 172,
  nhy: -8,
  fhx: 194,
  fhy: -26,
  pn: 1,
  pf: 1,
  nax: -70,
  nay: -42,
  na: 0.6,
  fax: 220,
});
/* Slow slap: the open arm swings back past the viewer and around to the front.
   sw = how much the swing controls the arm, sa = its angle seen from above (0 front, 1.57 towards the viewer, 3.14 back) */
const SWING = (sa: number, q: Partial<Pose> = {}) =>
  pose({ sw: 1, sa, nhx: 108, nhy: 10, fhx: 134, fhy: 20, ...q });

/* Body kick: the belly wobbles, he does not move */
const WOBBLE: Keyframe[] = [
  [0.08, pose({ px: -44, lean: 0.3, jg: 1 }), out],
  [0.3, pose({ px: -42, lean: 0.28, jg: 1 }), both],
  [0.3, STANCE, both],
];

const MOVES: Record<string, Keyframe[]> = {
  ...IWAO_HOLDS,
  palms: [
    [
      0.24,
      pose({
        px: 50,
        py: -182,
        lean: 0.36,
        yaw: 0.5,
        hyaw: 0.7,
        nhx: 20,
        nhy: 40,
        fhx: 130,
        fhy: 10,
        pn: 1,
        pf: 1,
        nax: -110,
        nay: -40,
        na: 0.4,
        fax: 180,
      }),
      both,
    ],
    [0.1, NEAR_PALM(0), out],
    [0.1, NEAR_PALM(0, { px: 100 }), both],
    [0.1, FAR_PALM(1), out],
    [0.1, FAR_PALM(1, { px: 115 }), both],
    [0.1, NEAR_PALM(2), out],
    [0.1, NEAR_PALM(2, { px: 130 }), both],
    [0.1, FAR_PALM(3), out],
    [0.16, FAR_PALM(3, { px: 146 }), both],
    [0.3, pose({ px: 70, nax: -30, nay: -40, na: 0.3, fax: 180 }), both],
    [0.3, STANCE, both],
  ],
  charge: [
    [0.36, CROUCHED, both],
    [0.24, { ...CROUCHED, px: -76, py: -142 }, both],
    [
      0.14,
      pose({
        px: 40,
        py: -166,
        lean: 0.84,
        yaw: 1,
        hyaw: 1,
        head: -0.5,
        nhx: 110,
        nhy: 40,
        fhx: 140,
        fhy: 30,
        pn: 1,
        pf: 1,
        nax: -140,
        nay: -46,
        na: 0.6,
        fax: 140,
        fay: -40,
      }),
      inn,
    ],
    [0.07, RAMMED, out],
    [0.3, { ...RAMMED, px: 134, lean: 0.5, jg: 1 }, both],
    [0.34, pose({ px: 60, nax: -40, nay: -40, na: 0.3, fax: 170 }), both],
    [0.34, STANCE, both],
  ],
  slap: [
    [0.16, SWING(0.75, { px: -28, py: -194, lean: 0.18, yaw: 0.7 }), both],
    [0.38, SWING(2.5, { px: -30, py: -194, lean: 0.06, yaw: 0.3, hyaw: 0.6, head: 0.02 }), both],
    [0.12, SWING(2.58, { px: -34, py: -194, lean: 0.04, yaw: 0.28, hyaw: 0.6, head: 0.02 }), both],
    [
      0.2,
      SWING(0.2, {
        px: 62,
        py: -190,
        lean: 0.26,
        yaw: 1.4,
        hyaw: 1.05,
        head: -0.16,
        fhx: 70,
        fhy: 56,
        nax: -100,
        nay: -40,
        na: 0.5,
        fax: 176,
      }),
      inn,
    ],
    [
      0.16,
      SWING(-0.45, {
        px: 74,
        py: -188,
        lean: 0.32,
        yaw: 1.8,
        hyaw: 1.15,
        head: -0.18,
        fhx: 46,
        fhy: 76,
        nax: -96,
        nay: -42,
        na: 0.5,
        fax: 180,
        jg: 1,
      }),
      out,
    ],
    [
      0.26,
      SWING(0.4, {
        px: 40,
        py: -192,
        lean: 0.26,
        yaw: 1.1,
        hyaw: 0.95,
        nax: -130,
        nay: -36,
        na: 0.3,
        fax: 140,
      }),
      both,
    ],
    [0.3, STANCE, both],
  ],
  hurtBody: WOBBLE,
  push: WOBBLE,
  /* kick at the leg: the front knee gives way */
  hurtLeg: [
    [
      0.08,
      pose({
        px: -20,
        py: -150,
        lean: 0.46,
        head: 0.1,
        nhx: 90,
        nhy: 90,
        fhx: 120,
        fhy: 90,
        fax: 44,
        fay: -32,
        fa: 0.3,
        jg: 1,
      }),
      out,
    ],
    [
      0.3,
      pose({
        px: -6,
        py: -118,
        lean: 0.6,
        head: 0.12,
        nhx: 96,
        nhy: 100,
        fhx: 96,
        fhy: 86,
        fax: -16,
        fay: -40,
        fa: 0.9,
        nax: -140,
        nay: -36,
        na: 0.4,
        jg: 0.6,
      }),
      both,
    ],
    [
      0.5,
      pose({
        px: -8,
        py: -120,
        lean: 0.52,
        head: 0.06,
        nhx: 90,
        nhy: 100,
        fhx: 90,
        fhy: 86,
        fax: -16,
        fay: -40,
        fa: 0.9,
        nax: -140,
        nay: -36,
        na: 0.4,
      }),
      both,
    ],
    [0.5, STANCE, both],
  ],
  /* the hold misses: grabs the air and steps back to the stance */
  missed: [
    [
      0.16,
      pose({
        px: 40,
        py: -184,
        lean: 0.44,
        nhx: 160,
        nhy: 40,
        fhx: 190,
        fhy: 20,
        nax: -100,
        na: 0.3,
        fax: 160,
      }),
      out,
    ],
    [
      0.24,
      pose({
        px: 42,
        py: -182,
        lean: 0.48,
        nhx: 130,
        nhy: 70,
        fhx: 160,
        fhy: 50,
        nax: -100,
        na: 0.3,
        fax: 160,
      }),
      both,
    ],
    [0.4, STANCE, both],
  ],
};

/* When, how far and how high each move hits */
const EXCHANGES: Record<string, Exchange> = {
  palms: {
    strikes: [0.34, 0.54, 0.74, 0.94].map((at) => ({ at, size: 58 })),
    reach: 411,
    high: true,
    light: true,
    does: 'slapped',
  },
  charge: { strikes: [{ at: 0.81, size: 96 }], reach: 424, does: 'flung' },
  lift: { strikes: [], hold: 'front' },
  slap: { strikes: [{ at: 0.86, size: 70 }], reach: 330, high: true, does: 'reeled' },
  hit: { strikes: [], raito: 'kick' },
  leg: { strikes: [], raito: 'legkick' },
};

/* ---------- Introduction ---------- */
/* Heavy swaying steps into the light, the feet do not slide */
function walkPose(u: number): Pose {
  const n = gait(u);
  const f = gait(u + 0.5);
  const c = cos(TAU * u);
  return pose({
    px: c * 6,
    py: -212 - 3 * cos(2 * TAU * (u - 0.3)),
    lean: 0.06 + 0.05 * c,
    yaw: 0.75,
    hyaw: 0.8,
    head: -0.04,
    nhx: -c * 36 - 50,
    nhy: 160,
    fhx: c * 36 + 96,
    fhy: 150,
    nax: n.d * 62 - 20,
    nay: -25 - n.h * 0.8,
    na: n.l * 0.6,
    fax: f.d * 62 + 24,
    fay: -25 - f.h * 0.8,
    fa: f.l * 0.6,
  });
}

const READY: Pose = pose({
  px: 0,
  py: -206,
  lean: 0.04,
  yaw: 0.65,
  hyaw: 0.7,
  head: -0.02,
  nhx: -70,
  nhy: 156,
  fhx: 130,
  fhy: 140,
  nax: -86,
  fax: 84,
});
/* Takes salt and throws it */
const SALT_TAKE: Pose = pose({ ...READY, lean: 0.02, yaw: 0.5, nhx: -128, nhy: 150, fhx: 120, fhy: 120 });
const SALT_THROW: Pose = pose({
  ...READY,
  lean: 0.1,
  yaw: 1.2,
  hyaw: 0.9,
  nhx: 150,
  nhy: -110,
  fhx: 60,
  fhy: 130,
  head: -0.12,
});
/* Leg stomp, body towards the viewer: squat, one leg high to the side, stamp */
const SQUAT: Pose = pose({
  px: 0,
  py: -142,
  lean: 0.02,
  yaw: 0.16,
  hyaw: 0.16,
  head: 0.02,
  nhx: -170,
  nhy: 96,
  fhx: 170,
  fhy: 96,
  sq: 1,
  nax: -138,
  nl: -1,
  fax: 138,
  fl: 1,
});
const LEG_UP: Pose = pose({
  px: 58,
  py: -196,
  lean: 0.3,
  yaw: 0.16,
  hyaw: 0.16,
  head: -0.12,
  nhx: -100,
  nhy: 60,
  fhx: 150,
  fhy: 120,
  sq: 1,
  nax: -126,
  nay: -344,
  na: 1.3,
  nl: -1,
  fax: 104,
  fl: 1,
});
const VSP: Pose = pose({ py: -180, lean: 0.1, yaw: 0.72, head: -0.02, nhx: 80, nhy: 84, fhx: 150, fhy: 40 });
const WALK = 1.6; // walking time in seconds
const THROW = 2.24; // the salt leaves the hand
const STOMP = 4.16; // the foot hits the floor
/* [start, end, pose, easing] */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [WALK - 0.02, WALK + 0.2, READY, both],
  [1.84, 2.1, SALT_TAKE, both],
  [2.1, 2.3, SALT_THROW, inn],
  [2.62, 2.96, SQUAT, both],
  [3.1, 3.56, LEG_UP, both],
  [3.98, STOMP, SQUAT, inn],
  [4.66, 5, STANCE, both],
];

/* Thrown salt: a fan of grains that falls in an arc. t = time since the throw. */
function salt(g: Ctx, t: number) {
  if (t < 0 || t > 0.9) return;
  g.fillStyle = '#fffaf0';
  for (let i = 0; i < 46; i++) {
    const a = -1.15 + (((i * 37) % 46) / 46) * 1.1;
    const v = 330 + ((i * 53) % 40) * 8;
    const x = 150 + cos(a) * v * t;
    const y = -400 + sin(a) * v * t + 620 * t * t;
    if (y > 0) continue;
    g.globalAlpha = 0.95 * (1 - t / 0.9);
    g.beginPath();
    g.arc(x, y, 3 + (i % 3) * 1.3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

/* Arm of the slow slap seen from the side: it swings level around the shoulder and gets shorter when it points at the viewer */
function swingArm(s: Solved) {
  const { sw, sa } = s.p;
  const upper = sa + 0.36;
  const fore = sa - 0.36;
  const y = lerp(8, -6, clamp(1 - sa / 2.5));
  const e = pt(s.ns.x + KB.upper * 0.97 * cos(upper), s.ns.y + y + 26 * Math.abs(sin(upper)));
  const w = pt(e.x + KB.fore * 0.93 * cos(fore), e.y - 44 - 14 * Math.abs(sin(fore)));
  s.ne = mix(s.ne, e, sw);
  s.nw = mix(s.nw, w, sw);
}

/* How the open hand turns with the swing: k = weight, a = angle, w = width seen from the side, z = size */
interface Turned {
  k: number;
  a: number;
  w: number;
  z: number;
}

const turnedHand = ({ sw, sa }: Pose): Turned | null =>
  sw
    ? {
        k: sw,
        a: -1.15 - 0.28 * sa,
        w: (cos(sa) < 0 ? -1 : 1) * (0.35 + 0.65 * Math.sqrt(Math.abs(cos(sa)))),
        z: 1 + 0.22 * Math.max(0, sin(sa)) * sw,
      }
    : null;

/* Joints of the forearm */
const foreJoints = (e: Pt, w: Pt): Joint[] => [
  [e, 29],
  [mix(e, w, 0.3), 32],
  [mix(e, w, 0.8), 22],
  [w, 18],
];

export class Iwao extends Rival {
  readonly exchanges = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#f4f6fa', '#a3b0c6', '#434f69', '#262e4280'] as const;
  readonly stomps = [STOMP];
  readonly waist = [0.96, 22, 0.9, 68] as const;
  private chest = new Path2D(); // outline of the torso, the shoulder is joined to it

  constructor() {
    super(KB, STANCE, MOVES, GAP, BIG);
    this.targets.body = pt(50, -270); // front of the belly
  }

  solveAt(p: Pose, time: number, idle = 1): Solved {
    const s = { ...solve(KB, p, time * 0.6 + 2, idle), time };
    if (p.sw) swingArm(s);
    if (p.sq) s.nk = mix(s.nk, ik(s.nh, s.na, KB.thigh, KB.shin, -1)[0], p.sq);
    return s;
  }

  entrance(t: number) {
    const u = (Math.min(t, WALK) / WALK) * 1.5;
    let p = SHOW.reduce((q, [a, b, to, ease]) => blend(q, to, seg(t, a, b, ease)), walkPose(u));
    const since = t - STOMP;
    if (since > 0 && since < 0.4) p = { ...p, jg: 1 - since / 0.4, py: p.py + 10 * Math.exp(-since * 9) };
    return { pose: p, x: (1.5 - u) * 206.7 * BIG + 6 };
  }

  /* Salt in the air and dust from the stomp */
  drawEffects(g: Ctx, t: number) {
    salt(g, t - THROW);
    dust(g, -138, t - STOMP);
  }

  /* The palm that is further ahead */
  hitPoint(s: Solved): Pt {
    const q = this.move === 'palms' && s.p.fhx > s.p.nhx ? s.fw : s.nw;
    return pt(q.x + 26, q.y - (this.move === 'charge' ? 8 : 14));
  }

  /* The belly is in the way too */
  protected meets(q: Pt) {
    const { pel } = this.pose;
    return super.meets(q) || near(q, pel, pt(pel.x + 45, pel.y - 30), 90);
  }

  /* Only a kick at the leg hurts */
  protected get pain() {
    return this.move !== 'hurtBody' && this.move !== 'push' && super.pain;
  }

  protected cloth() {} // no loose cloth

  /* ---------- Body parts. The torso uses his own height. ---------- */
  /* Thick soft arm, the shoulder flows out of the torso. up = palm thrust, fingers up. */
  private arm(
    s: Pt,
    e: Pt,
    w: Pt,
    c: Tones,
    palm: boolean,
    up: number,
    fst: boolean,
    sh: Turned | null = null,
  ) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const u = Math.atan2(e.y - s.y, e.x - s.x);
    this.limb([[s, KR], [mix(s, e, 0.4), 42], [mix(s, e, 0.75), 35], ...foreJoints(e, w)], c);
    this.at(mix(s, e, 0.6), u, () => this.line(c.lo, 2.8, [-26, 24], [0, 34, 24, 20]));
    if (!sh) this.at(e, d, () => this.line(c.lo, 2.6, [4, -12], [10, 0, 6, 12]));
    this.hand(e, w, c, palm, up, fst, sh);
  }

  private hand(e: Pt, w: Pt, c: Tones, palm: boolean, up: number, fst: boolean, sh: Turned | null) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    this.at(mix(e, w, 0.93), d, () => this.line(c.lo, 2.6, [0, -15], [5, 0, 0, 15]));
    const h = pt(w.x + cos(d) * 3, w.y + sin(d) * 3);
    const z = 1.2 * (sh ? sh.z : 1);
    // the open hand turns with the swing: back of the hand in front, palm behind
    if (sh)
      this.at(
        h,
        lerp(d - 1.15 * up, sh.a, sh.k),
        () => this.grab(pt(0, 0), 0, c, sh.w < 0),
        z,
        z * lerp(1, sh.w, sh.k),
      );
    else
      this.at(
        h,
        0,
        () => {
          if (fst) this.fist(pt(0, 0), d, c, palm);
          else this.grab(pt(0, 0), d - 1.15 * up, c, palm);
        },
        z,
        z,
      );
  }

  /* Removes the outline between the near shoulder and the chest */
  private join(s: Solved) {
    const g = this.g; // removes the outline between the near shoulder and the chest
    const S = s.ns;
    const an = Math.atan2(s.ne.y - S.y, s.ne.x - S.x);
    const R = KR - 1;
    const low = pt(s.pel.x + sin(s.ln) * 50, s.pel.y - cos(s.ln) * 50);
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
      const a = an + k * (2.25 + (i / 40) * 2.5);
      const q = P1(a);
      if (Math.hypot(q.x - H.x, q.y - H.y) < 60) continue;
      g.beginPath();
      g.arc(q.x - cos(a) * 2, q.y - sin(a) * 2, 8, 0, TAU);
      g.fill();
    }
    g.restore();
    g.save();
    const v = new Path2D();
    const j = mix(s.ns, s.ne, 0.4);
    cap(v, S, KR, j, 42);
    g.clip(v);
    g.fillStyle = KSK.lo;
    g.fill(v);
    for (const [f, ox, oy, col] of [
      [0.86, 0.2, -0.24, KSK.mid],
      [0.2, 0.5, -0.56, KSK.hi],
    ] as const) {
      const w = new Path2D();
      cap(w, pt(S.x + KR * ox, S.y + KR * oy), KR * f, pt(j.x + 42 * ox, j.y + 42 * oy), 42 * f);
      g.fillStyle = col;
      g.fill(w);
    }
    g.restore();
  }

  /* Massive bare leg. Buttock and thigh are one shape, and so are the shin and the foot. */
  private leg(s: Solved, h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones) {
    const g = this.g; // massive bare leg, buttock and thigh are one shape
    const w = pt(s.pel.x + sin(s.ln) * 6, s.pel.y - cos(s.ln) * 6);
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    const L: [Pt, number][] = [
      [w, 52],
      [h, 57],
      [mix(h, k, 0.5), 54],
      [k, 40],
      [mix(k, a, 0.34), 38],
      [mix(k, a, 0.72), 25],
      [a, 18],
    ];
    const p = new Path2D();
    const f = new Path2D();
    const sx = 1.22 * Math.max(0.3, Math.abs(len)) * Math.sign(len || 1);
    for (let i = 1; i < L.length; i++) cap(p, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1]);
    f.addPath(
      new Path2D(
        'M-14,-3 C-15,4 -21,8 -20,15 Q-18,25 -6,24 L40,25 Q55,25 53,15 Q50,7 34,3 Q20,-1 14,-6 A14.5,14.5 0 0 0 -14,-3 Z',
      ),
      new DOMMatrix()
        .translate(a.x, a.y - 4)
        .rotate((ang * 180) / Math.PI)
        .scale(sx, 1.2),
    );
    // leg and foot share one outline: both are outlined first and then filled, no line at the ankle
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.stroke(p);
    g.stroke(f);
    g.fillStyle = c.lo;
    g.fill(p);
    g.fill(f);
    g.save();
    g.clip(p);
    for (const [q, ox, oy, col] of [
      [0.86, 0.2, -0.24, c.mid],
      [0.2, 0.5, -0.56, c.hi],
    ] as const) {
      const v = new Path2D();
      const m = L.map(([b, r]): [Pt, number] => [pt(b.x + r * ox, b.y + r * oy), r * q]);
      const n = col === c.hi ? m.length - 1 : m.length;
      for (let i = 1; i < n; i++) cap(v, m[i - 1][0], m[i - 1][1], m[i][0], m[i][1]);
      g.fillStyle = col;
      g.fill(v);
    }
    g.restore();
    g.save();
    g.clip(f);
    this.at(
      pt(a.x, a.y - 4),
      ang,
      () => {
        this.poly(c.mid, [-24, -20], [-16, 15], [56, 17], [56, -20]);
        this.poly(c.hi, [12, -2], [20, 3, 40, 9], [34, 3], [22, 0, 15, -5]);
        for (const x of [38, 44, 49]) this.line(INK, 1.7, [x, 10 + (x - 38) * 0.35], [x - 2, 16]);
      },
      sx,
      1.2,
    );
    g.restore();
    const v = new Path2D();
    cap(v, mix(k, a, 0.84), 15, a, 16);
    g.fillStyle = c.mid;
    g.fill(v);
    this.at(k, d, () => {
      this.line(c.lo, 2.8, [-14, 26], [2, 34, 16, 24]);
      this.line(c.lo, 2.6, [10, -20], [18, -8, 14, 6]);
    });
    this.at(mix(h, k, 0.45), d, () => this.line(c.lo, 2.6, [-24, 30], [0, 42, 24, 32]));
  }

  /* The belt passes between the legs */
  private crotch(s: Solved) {
    // the belt passes between the legs
    const c = cos(s.ln);
    const n = sin(s.ln);
    const x = sin(s.p.hyaw) * 26;
    this.limb(
      [
        [pt(s.pel.x + x * c, s.pel.y + x * n), 34],
        [pt(s.pel.x + x * 0.6, s.pel.y + 48), 22],
      ],
      MW,
    );
  }

  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw, jg } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const y2 = lerp(yaw, hyaw, 0.6);
    const j = jg * sin(s.time * 38) * 9;
    const ch = wd(104, 82, yaw) * (1 + s.b * 0.02);
    const fx = sin(yaw) * 0.66 * ch;
    const ox = sin(y2) * 30;
    const wb = wd(98, 100, y2) - ox * 0.9;
    const be = wd(100, 104, y2) + ox + j;
    const wx = sin(y2) * 0.52 * be;
    this.at(s.pel, s.ln, () => {
      const t = new Path2D();
      t.moveTo(-wb + 4, 24);
      t.bezierCurveTo(-wb - 14, -40, -ch - 8, -84, -ch, -C + 6);
      t.quadraticCurveTo(-ch * 0.8, -C - 30, -24, -T - 14);
      t.lineTo(26, -T - 12);
      t.quadraticCurveTo(ch * 0.84, -C - 26, ch, -C + 4);
      t.bezierCurveTo(ch + 12, -C + 26, ch + 12, -94, ch + 2, -88);
      t.bezierCurveTo(be - 6, -84, be + 2, -56, be, -34 + j * 0.6);
      t.bezierCurveTo(be - 2, 0, be - 26, 20, be - 60, 26);
      t.closePath();
      this.chest = t;
      this.shape(t, KSK, () => {
        this.poly(
          KSK.mid,
          [-ch * 0.5, -T - 16],
          [-ch * 0.95, -86, -wb * 0.62, 30],
          [be - 70, 30],
          [be - 14, 8, be - 10, -40],
          [be + 20, -90],
          [ch + 24, -T - 12],
        );
        this.poly(
          KSK.hi,
          [fx * 0.5 + 12, -C - 16],
          [ch * 0.7, -C - 22, ch * 0.9, -C + 10],
          [ch * 0.9, -106],
          [fx + 14, -98, fx * 0.7 + 12, -C + 8],
        );
        g.fillStyle = KSK.hi;
        g.beginPath();
        g.ellipse(lerp(wx, be, 0.42), -48 + j * 0.5, 30, 19, -0.25, 0, TAU);
        g.fill();
        // heavy soft chest over the belly
        this.line(KSK.lo, 3.2, [fx * 0.8, -C + 6], [fx * 0.95, -112, fx * 0.9, -98]);
        this.line(KSK.lo, 3.6, [fx * 0.9, -98], [lerp(fx, ch, 0.5), -76, ch + 2, -92]);
        this.line(KSK.lo, 3.6, [fx * 0.9, -98], [lerp(fx, -ch, 0.42), -70, -ch * 0.78, -100]);
        for (const x of [lerp(fx, ch, 0.56), lerp(fx, -ch, 0.42)]) {
          g.fillStyle = '#c27a62';
          g.beginPath();
          g.ellipse(x, -101, 5.5, 4, 0, 0, TAU);
          g.fill();
        }
        this.line(KSK.lo, 3, [wx, -22 + j * 0.5], [wx + 5, -16 + j * 0.5, wx + 1, -9 + j * 0.5]);
        this.line(KSK.lo, 2.6, [wx - 8, -25 + j * 0.5], [wx, -30 + j * 0.5, wx + 8, -25 + j * 0.5]); // navel
        this.line(KSK.lo, 3, [-wb + 14, -34], [-wb * 0.5, -20, -wb * 0.2, -26]);
        this.line(KSK.lo, 2.6, [-wb + 18, -54], [-wb * 0.6, -44, -wb * 0.36, -48]);
      });
      // wide silk belt under the belly
      const mw = new Path2D(
        `M${-wb - 5},-16 Q${lerp(-wb, be, 0.5)},38 ${be - 9},-5 Q${be + 3},24 ${be - 34},50 Q${lerp(-wb, be, 0.45)},74 ${-wb - 3},26 Z`,
      );
      this.shape(
        mw,
        MW,
        () => {
          g.strokeStyle = MW.mid;
          g.lineWidth = 30;
          g.stroke(new Path2D(`M${-wb * 0.6},8 Q${lerp(-wb, be, 0.5)},46 ${be + 10},6`));
          g.strokeStyle = MW.hi;
          g.lineWidth = 4;
          g.stroke(new Path2D(`M${-wb * 0.3},12 Q${lerp(-wb, be, 0.55)},34 ${be - 18},8`));
          for (const d of [14, 27]) {
            g.strokeStyle = MW.lo;
            g.lineWidth = 2.6;
            g.stroke(
              new Path2D(`M${-wb - 8},${-16 + d} Q${lerp(-wb, be, 0.5)},${38 + d} ${be + 4},${-8 + d}`),
            );
          }
        },
        7,
      );
      s.knot = pt(s.pel.x + wx * cos(s.ln) - 44 * sin(s.ln), s.pel.y + 44 * cos(s.ln) + wx * sin(s.ln));
      // neck: short and as wide as the head
      const hx = s.head.x - s.pel.x;
      const hy = s.head.y - s.pel.y;
      const c = cos(s.ln);
      const n = sin(s.ln);
      const nx = fx * 0.3;
      const hp = pt(hx * c + hy * n - 4, hy * c - hx * n - 14);
      const bx = nx - ch * 0.6;
      const by = -T - 4;
      const fx2 = nx + ch * 0.4 + 12;
      const fy = -T - 4;
      const Q = (x: number, y: number): [number, number] => {
        const r = s.ha - s.ln;
        const c = cos(r);
        const n = sin(r);
        return [hp.x + 4 + x * c - y * n, hp.y + 14 + x * n + y * c];
      };
      const up = Q(-36, -34);
      const hb = Q(-39, -12);
      const hf: [number, number] = [hp.x + 28, hp.y + 8];
      const nk = new Path2D();
      nk.moveTo(bx, by);
      nk.quadraticCurveTo(hb[0] - 4, -T - 22, hb[0], hb[1]);
      nk.lineTo(up[0], up[1]);
      nk.lineTo(hp.x + 20, hp.y - 30);
      nk.lineTo(hf[0], hf[1]);
      nk.quadraticCurveTo(hf[0] + 1, -T - 14, fx2, fy);
      nk.quadraticCurveTo(nx + 22, -T + 14, lerp(nx, fx, 0.5) + 2, -T + 20);
      nk.quadraticCurveTo(nx - 20, -T + 10, bx, by);
      nk.closePath();
      g.fillStyle = KSK.mid;
      g.fill(nk);
      g.save();
      g.clip(nk);
      this.poly(
        KSK.lo,
        [bx - 8, by + 4],
        [hb[0] - 4, -T - 22, hb[0] - 4, hb[1] - 4],
        [up[0] - 4, up[1] - 4],
        [up[0] + 9, up[1] - 4],
        [hb[0] + 10, -T - 12, bx + 26, by + 12],
      );
      this.poly(
        KSK.lo,
        [hp.x - 30, hp.y - 6],
        [hp.x + 36, hp.y - 6],
        [hp.x + 36, hp.y + 15],
        [hp.x + 4, hp.y + 24, hp.x - 30, hp.y + 4],
      );
      g.restore();
      this.line(INK, 6.5, [bx - 3, by + 1], [hb[0] - 3, -T - 22, hb[0], hb[1]], up);
      this.line(INK, 6.5, [hf[0], hf[1]], [hf[0] + 1, -T - 14, fx2 + 3, fy + 1]);
    });
  }

  /* Stiff cords hang from the front of the belt */
  private strings(s: Solved) {
    // stiff cords hang from the front of the belt
    const v = s.p.px * 0.0012;
    const c = cos(s.ln);
    const n = sin(s.ln);
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 11;
      const q = pt(s.knot.x + x * c, s.knot.y + x * n);
      this.at(q, -(i - 2) * 0.05 + 0.05 * sin(s.time * 2.6 + i * 0.5) + v, () => {
        this.line(INK, 10, [0, 0], [0, 62]);
        this.line(i % 2 ? MW.hi : MW.mid, 5.5, [0, 0], [0, 62]);
      });
    }
  }

  private head(s: Solved) {
    const g = this.g;
    const pain = this.pain;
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
      const BR = '#8a4a30';
      const W2 = '#bd7b58';
      const HD = '#121016';
      const HM = '#2b2831';
      const HL = '#565160';
      g.scale(1.13, 1.09);
      // topknot lies forward on the crown
      this.shape(
        new Path2D(
          'M-30,-88 C-34,-104 -24,-114 -10,-112 C4,-118 24,-117 31,-108 C36,-101 30,-94 20,-94 L-6,-94 L-14,-82 Z',
        ),
        { lo: HD },
        () => {
          F(HM, 'M-24,-92 C-24,-106 -10,-108 2,-109 C14,-112 26,-109 27,-104 C20,-100 4,-100 -8,-100 Z');
          L(HL, 2.4, 'M-2,-107 C8,-110 18,-109 25,-106');
          L(HL, 2, 'M-20,-98 C-20,-103 -16,-106 -12,-107');
        },
        6,
      );
      this.shape(
        new Path2D('M-17,-112 L-5,-114 L-5,-95 L-16,-93 Z'),
        { lo: '#f1e7d4' },
        () => L('#b9a98e', 2, 'M-11,-114 L-10,-94'),
        4.5,
      );
      // head as one shape: oiled hair, very full cheeks and a double chin
      this.shape(
        new Path2D(
          'M38,-64 C42,-58 42,-52 41,-47 C49,-41 53,-28 51,-13 C50,2 44,15 31,18 C12,22 -6,16 -15,4 C-22,-3 -24,-12 -23,-20 L-31,-28 C-38,-40 -41,-58 -36,-74 C-28,-99 20,-104 35,-80 Z',
        ),
        { lo: HD },
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,26 L-50,26 Z');
          F(KSK.lo + 'b0', 'M-38,-26 L-22,-24 C-20,-8 -10,3 4,9 C18,14 34,14 48,4 L48,26 L-38,26 Z');
          F(KSK.hi, 'M12,-66 C20,-71 31,-71 37,-66 L37,-57 C29,-61 20,-62 12,-59 Z');
          F(KSK.hi, 'M2,-30 C9,-20 19,-19 23,-24 C20,-34 9,-37 2,-30 Z');
          F(KSK.hi, 'M39,-36 C46,-33 48,-26 46,-19 C41,-21 38,-29 39,-36 Z');
          F(KSK.hi, 'M18,6 C23,3 32,3 37,6 C33,11 22,11 18,6 Z');
          F(
            HM,
            'M60,-76 L40,-75 C32,-80 20,-79 12,-74 C5,-69 1,-62 -1,-52 L-5,-42 L-11,-44 L-16,-26 L-56,-20 L-56,-124 L60,-124 Z',
          );
          F(HD, 'M-5,-42 L-11,-44 L-16,-26 L-56,-20 L-56,-96 C-40,-92 -34,-56 -14,-50 Z');
          for (const [a, b] of [
            [32, -84],
            [22, -87],
            [10, -86],
            [0, -82],
          ])
            L(HL, 2, `M${a},${b + 6} C${a - 14},${b - 4} ${a - 26},${b - 4} ${a - 36},${b + 10}`);
          L(HL, 2.6, 'M-6,-62 C-14,-70 -22,-70 -30,-60');
        },
        6,
      );
      if (pain) {
        L(INK, 2.8, 'M6,-41 C11,-37.500 17,-37.500 22,-41');
        L(INK, 2.6, 'M30,-41 C33,-37.500 38,-37.500 41,-41');
      } else {
        const eye = (d: string, x: number, y: number, q: number) => {
          g.save();
          g.clip(new Path2D(d));
          F('#f8f0e2', d);
          g.fillStyle = '#21130e';
          g.beginPath();
          g.arc(x, y, q, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1, y - 1, 0.9, 0, TAU);
          g.fill();
          g.restore();
        };
        eye('M7.500,-41 C12,-44.500 18,-44 22.500,-40 C18,-37.300 12,-37.300 7.500,-41 Z', 16.5, -41, 2.9);
        eye('M31,-40 C34,-44 38,-44.500 41,-41.500 C38.500,-37.500 34,-37.300 31,-40 Z', 36, -41, 2.7);
        L(INK, 2.9, 'M6,-41 C11,-45.500 18.500,-45 23,-39.800');
        L(INK, 2.7, 'M30.500,-39.800 C33.500,-45 38.500,-45.500 42,-42');
        L(W2, 1.7, 'M9,-35 C13,-32.500 18,-33 21,-35');
        L(W2, 1.5, 'M32,-35 C35,-33 38,-33 40,-35');
      }
      F(HD, 'M2,-50 C8,-57 18,-57 26,-49.500 L24,-45 C17,-50.500 10,-50.500 4,-46 Z');
      F(HD, 'M29,-49 C33,-56 40,-57 44.500,-52 L43,-47.500 C38,-51 34,-50 31,-45.500 Z');
      L(BR, 1.9, 'M26.500,-49 L26,-43');
      // full cheek lines and lips
      L(W2, 2, 'M17,-24 C11,-19 9,-12 11,-5');
      L(W2, 1.8, 'M39,-24 C43,-19 44,-13 42,-7');
      L(W2, 2.2, 'M6,9 C16,16 30,16 41,8');
      if (pain) {
        this.shape(
          new Path2D('M17,-12 C21,-15 33,-15 37,-12 C37,-5 33,-1 27,-1 C21,-1 17,-5 17,-12 Z'),
          { lo: '#4a1013' },
          () => F('#f6f1e6', 'M15,-14 L39,-14 L38,-9 C31,-10.500 23,-10.500 17,-9 Z'),
          3.6,
        );
      } else {
        F(
          '#b25c4c88',
          'M18,-9.500 C22,-12 25,-12 28,-11 C31,-12 35,-12 39,-9.500 C36,-3.500 22,-3 18,-9.500 Z',
        );
        L('#56201a', 2.6, 'M16,-8 C21,-9.500 25,-9.500 28,-9 C32,-9.500 36,-9.500 40,-8.500');
      }
      // small broad nose
      F(
        KSK.lo + '90',
        'M25,-42 C23,-36 20,-31 18,-27.500 C20,-23 26,-22.500 29,-23.500 C26,-29 27,-36 26.500,-42 Z',
      );
      F(
        KSK.hi,
        'M28,-41 C28,-36 32,-31 32.500,-28.500 C31.500,-26 29,-26.500 28,-28 C27,-33 27,-38 27,-41 Z',
      );
      L(BR, 2, 'M29,-38 C30,-34 34,-31 35.500,-27.500 C36.500,-23.800 34,-22.500 31,-23');
      L(BR, 1.9, 'M20,-28.500 C16.500,-26 17,-22.500 21.500,-22 C24.500,-23 28,-22 31,-23');
      // ear grows from the cheek
      F(
        KSK.mid,
        'M-6,-48 C-11,-57 -23,-55 -22.500,-44 C-22,-35 -17,-25 -11,-24.500 C-6,-25 -5,-29 -2,-34 L0,-44 Z',
      );
      F(KSK.hi, 'M-10,-51 C-15,-54 -20,-50 -20,-44 C-17,-48 -14,-50 -10,-50 Z');
      L(
        BR,
        2.2,
        'M-7,-50 C-12,-57 -23,-55 -22.500,-44 C-22,-34.500 -17,-25 -11.500,-24.500 C-8,-24.500 -7,-27 -6,-31',
      );
      L(BR, 1.7, 'M-10,-45 C-16,-47 -17,-41 -13,-37');
    });
  }

  /* Flat arc of the slow slap */
  drawTrail(g: Ctx, s: Solved) {
    const t = this.mt;
    if (this.move !== 'slap' || t < 0.76 || t > 1.02) return;
    const k = clamp((t - 0.84) / 0.18);
    const c = s.ns;
    const R = Math.abs(s.nw.x - c.x) + 40;
    const y = s.nw.y - 10;
    const q = new Path2D();
    q.ellipse(c.x, y, R, 46, 0, 0.1, 1.5 * (1 - k * 0.6));
    q.ellipse(c.x, y, R - 26, Math.max(2, 26 + 18 * k), 0, 1.5 * (1 - k * 0.6), 0.1, true);
    q.closePath();
    g.globalAlpha = 0.7 * (1 - k);
    g.fillStyle = '#fff4dd';
    g.fill(q);
    g.globalAlpha = 1;
  }

  /* ---------- Whole figure ---------- */
  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, KSKF, true, s.p.pf, s.p.ft > 0.5);
  }

  protected forearm(s: Solved) {
    this.limb(foreJoints(s.ne, s.nw), KSK);
    this.hand(s.ne, s.nw, KSK, false, s.p.pn, s.p.ft > 0.5, null);
  }

  private nearArm(s: Solved) {
    this.arm(s.ns, s.ne, s.nw, KSK, false, s.p.pn, s.p.ft > 0.5, turnedHand(s.p));
    this.join(s);
  }

  private shadow(s: Solved) {
    const g = this.g;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x + 10, 2, 210, 20, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#1d090d99';
    for (const a of [s.na, s.fa]) {
      const k = Math.max(0, 1 + (a.y + 26) / 170);
      if (!k) continue;
      g.beginPath();
      g.ellipse(a.x + 16, 1, 60 * k, 10 * k, 0, 0, TAU);
      g.fill();
    }
  }

  private trunk(s: Solved) {
    this.leg(s, s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KSKF);
    this.crotch(s);
    this.leg(s, s.nh, s.nk, s.na, s.p.na, s.p.nl, KSK);
    this.torso(s);
    this.strings(s);
    this.head(s);
  }

  protected paint(s: Solved) {
    this.shadow(s);
    this.farArm(s);
    this.trunk(s);
    this.nearArm(s);
  }

  /* In the lift RaitoZ is drawn between the parts */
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
