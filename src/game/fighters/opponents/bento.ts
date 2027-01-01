/* Bento, the capoeira fighter: young, lithe and always moving, bleached curls, white trousers and a twisted cord belt.
   Spinning heel kick, kick from one hand, high round kick, push kick, sweep and a cartwheel dodge. Drawn facing right, the scene mirrors the figure. */
import { INK, TAU, both, blend, cap, clamp, inn, lerp, mix, out, pt, solve } from '../Fighter';
import type { Body, Ctx, Joint, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { B } from '../Raito';
import { P } from '../raitoMoves';
import { Rival } from '../Rival';
import type { Exchange } from '../Rival';

const sin = Math.sin;
const cos = Math.cos;
const GAP = 400; // distance between the fighters

/* ---------- Colours: near side and far side ---------- */
const KSK: Tones = { lo: '#532c1c', mid: '#87502f', hi: '#b87a4d' }; // skin
const KSKF: Tones = { lo: '#42230f', mid: '#6b3e24', hi: '#8c5936' };
const KTR: Tones = { lo: '#b9ae9c', mid: '#f3ecdf', hi: '#ffffff' }; // trousers
const KTRF: Tones = { lo: '#8d8375', mid: '#c9bfaf', hi: '#ded5c6' };
const HD = '#8a5a1c'; // curls: shadow, middle and light
const HM = '#dda83f';
const HL = '#ffe08a';
const GRN = '#2f9a5b'; // cord belt and wrist ribbons
const YEL = '#f4c838';
const BLU = '#2b62b8';
const CORD = [GRN, YEL, BLU];

/* ---------- Measurements and the base step ---------- */
const KB: Body = {
  sw: 70,
  sd: 47,
  hw: 30,
  torso: 168,
  chest: 144,
  thigh: 138,
  shin: 133,
  upper: 98,
  fore: 94,
};

/* Near leg back, near arm guards the face. op = open hands. */
const BASE: Pose = P({
  px: -10,
  py: -212,
  lean: 0.24,
  yaw: 0.85,
  hyaw: 0.75,
  head: -0.06,
  nhx: 104,
  nhy: -18,
  fhx: 34,
  fhy: 96,
  nax: -128,
  nay: -34,
  na: 0.34,
  nl: 1,
  fax: 78,
  fay: -25,
  fa: 0,
  fl: 1,
  rot: 0,
  op: 1,
});
const pose = (o: Partial<Pose>): Pose => ({ ...BASE, ...o });
const SWAY_LOW: Pose = pose({
  px: -22,
  py: -196,
  lean: 0.2,
  yaw: 0.35,
  hyaw: 0.35,
  head: -0.02,
  nhx: 30,
  nhy: 60,
  fhx: 96,
  fhy: 40,
  nax: -78,
  nay: -27,
  na: 0.1,
  fax: 62,
  fa: 0,
});
const SWAY_BACK: Pose = pose({
  px: -6,
  py: -212,
  lean: 0.24,
  yaw: 0.45,
  hyaw: 0.6,
  nhx: -20,
  nhy: 104,
  fhx: 128,
  fhy: -24,
  nax: 66,
  nay: -25,
  na: 0,
  fax: -124,
  fay: -34,
  fa: 0.34,
});
/* The base step never stops: step back, low middle, other leg back. At 0 seconds it is in the base pose. */
function ginga(t: number): Pose {
  const k = (1 - cos(t * 3.3)) / 2;
  const p = k < 0.5 ? blend(BASE, SWAY_LOW, both(k * 2)) : blend(SWAY_LOW, SWAY_BACK, both(k * 2 - 1));
  const lift = Math.abs(sin(t * 3.3)) * 14;
  return { ...p, nay: p.nay - lift * (k < 0.5 ? 0.3 : 1), fay: p.fay - lift * (k < 0.5 ? 1 : 0.3) };
}

/* ---------- Handstands and cartwheels ---------- */
type Spot = [x: number, y: number];
/* Places of the feet and hands on the stage */
interface Spots {
  n: Spot;
  f: Spot;
  nh: Spot;
  fh: Spot;
}

/* Body turned by rot: the places are converted into the body's own coordinates */
function upsideDown(px: number, py: number, rot: number, at: Spots, more: Partial<Pose> = {}): Pose {
  const c = cos(-rot);
  const n = sin(-rot);
  const local = ([x, y]: Spot) => pt((x - px) * c - (y - py) * n, (x - px) * n + (y - py) * c);
  const nearFoot = local(at.n);
  const farFoot = local(at.f);
  const nearHand = local(at.nh);
  const farHand = local(at.fh);
  return pose({
    px,
    py,
    rot,
    lean: 0,
    yaw: 0.12,
    hyaw: 0.12,
    head: 0,
    nhx: nearHand.x,
    nhy: nearHand.y + KB.chest,
    fhx: farHand.x,
    fhy: farHand.y + KB.chest,
    nax: px + nearFoot.x,
    nay: py + nearFoot.y,
    na: 0,
    nl: 0.9,
    fax: px + farFoot.x,
    fay: py + farFoot.y,
    fa: 0,
    fl: 0.9,
    ...more,
  });
}

/* Cartwheel in four poses. d = 1 forwards, -1 backwards, start = place of the start, size = how far it goes. */
function cartwheel(start: number, d: number, size = 1): Pose[] {
  const X = (x: number) => start + x * d * size;
  const at = ([x, y]: Spot): Spot => [X(x), y];
  const spots = (footA: Spot, footB: Spot, handA: Spot, handB: Spot): Spots =>
    d > 0
      ? { n: at(footA), f: at(footB), nh: at(handA), fh: at(handB) }
      : { n: at(footB), f: at(footA), nh: at(handB), fh: at(handA) };
  return [
    upsideDown(X(60), -196, d * 1.5, spots([-170, -330], [90, -25], [200, -14], [226, -14])),
    upsideDown(X(200), -322, d * Math.PI, spots([330, -545], [70, -545], [236, -12], [164, -12]), {
      na: d * -0.5,
      fa: d * 0.5,
    }),
    upsideDown(X(340), -196, d * (TAU - 1.5), spots([330, -25], [570, -330], [180, -14], [204, -14])),
    pose({ px: X(420), py: -214, nax: X(420) - 104, fax: X(420) + 92, rot: d * TAU }),
  ];
}

/* ---------- Poses and moves ---------- */
/* Spinning heel kick. dir -1 = facing away, x mirrored. */
const SPIN_TURN: Pose = pose({
  dir: -1,
  px: -70,
  py: -200,
  lean: 0.95,
  yaw: 0.9,
  hyaw: 0.8,
  head: 0.5,
  nhx: 60,
  nhy: 120,
  fhx: 80,
  fhy: 110,
  nax: -130,
  nay: -32,
  na: 0.2,
  fax: -40,
  fay: -25,
});
const SPIN_LOW: Pose = pose({
  dir: -1,
  px: -116,
  py: -222,
  lean: 1.95,
  yaw: 0.9,
  hyaw: 0.8,
  head: 1.5,
  nhx: 4,
  nhy: 146,
  fhx: 40,
  fhy: 146,
  nax: -334,
  nay: -64,
  na: 1.5,
  nl: 0.9,
  fax: -110,
  fay: -25,
  fa: 0,
});
const SPIN_RISE: Pose = {
  ...SPIN_LOW,
  px: -116,
  py: -228,
  lean: 2.05,
  head: 1.6,
  nhx: 0,
  nhy: 132,
  fhx: 36,
  fhy: 132,
  nax: -394,
  nay: -190,
  na: 1.9,
  nl: 0.9,
  fax: -116,
};
const SPIN_HIGH: Pose = {
  ...SPIN_LOW,
  px: -112,
  py: -232,
  lean: 2.15,
  head: 1.7,
  nhx: -6,
  nhy: 122,
  fhx: 30,
  fhy: 122,
  nax: -352,
  nay: -404,
  na: 2.3,
  fax: -120,
};
const SPIN_TOP: Pose = { ...SPIN_HIGH, px: -108, lean: 2.1, nax: -228, nay: -494, na: 2.9 };
const SPIN_DOWN: Pose = {
  ...SPIN_LOW,
  px: -90,
  py: -214,
  lean: 1.5,
  head: 0.9,
  nhx: 30,
  nhy: 150,
  fhx: 60,
  fhy: 140,
  nax: 60,
  nay: -170,
  na: 0.9,
  fax: -106,
};

/* Kick from one hand, the other hand guards the face */
const HAND_DOWN: Pose = cartwheel(-95, 1)[0];
const HAND_STAND: Pose = upsideDown(
  110,
  -322,
  2.75,
  { n: [82, -570], f: [-38, -500], nh: [158, -12], fh: [64, -20] },
  { na: -0.3, fa: 0.3 },
);
const HAND_KICK: Pose = upsideDown(
  106,
  -318,
  3.2,
  { n: [394, -412], f: [-84, -470], nh: [132, -12], fh: [186, -150] },
  { na: 0.5, fa: 0.5, nl: 1 },
);
const HAND_KICK_END: Pose = upsideDown(
  106,
  -318,
  3.24,
  { n: [398, -394], f: [-90, -460], nh: [132, -12], fh: [186, -150] },
  { na: 0.5, fa: 0.5, nl: 1 },
);
/* High round kick */
const ROUND_LOAD: Pose = pose({
  px: 62,
  py: -234,
  lean: 0.06,
  yaw: 1.4,
  hyaw: 1.4,
  head: 0.06,
  nhx: 40,
  nhy: 10,
  fhx: 100,
  fhy: -20,
  nax: -70,
  nay: -60,
  na: 0.7,
  nl: 0.9,
  fax: 150,
  fa: -0.05,
  fl: 0.8,
});
const ROUND_RISE: Pose = pose({
  px: 100,
  py: -244,
  lean: -0.24,
  yaw: 2.1,
  hyaw: 2.1,
  head: 0.16,
  nhx: -10,
  nhy: 80,
  fhx: 70,
  fhy: -14,
  nax: 196,
  nay: -310,
  na: 0.5,
  nl: 0.8,
  fax: 146,
  fay: -27,
  fa: 0.05,
  fl: -0.5,
});
const ROUND_HIT: Pose = pose({
  px: 130,
  py: -248,
  lean: -0.5,
  yaw: 2.7,
  hyaw: 2.7,
  head: 0.42,
  nhx: -56,
  nhy: 110,
  fhx: 56,
  fhy: -16,
  nax: 362,
  nay: -424,
  na: 0,
  nl: 1,
  fax: 144,
  fay: -27,
  fa: 0,
  fl: -1,
});
/* Push kick */
const PUSH_LOAD: Pose = pose({
  px: 10,
  py: -238,
  lean: -0.08,
  hyaw: 1,
  head: 0.14,
  nhx: 50,
  nhy: 20,
  fhx: 104,
  fhy: -20,
  nax: 112,
  nay: -216,
  na: -0.4,
  nl: 0.9,
  fax: 56,
});
const PUSH_HIT: Pose = pose({
  px: 44,
  py: -236,
  lean: -0.42,
  yaw: 0.8,
  hyaw: 1.25,
  head: 0.3,
  nhx: -20,
  nhy: 90,
  fhx: 84,
  fhy: 10,
  nax: 296,
  nay: -306,
  na: -1.74,
  nl: 0.75,
  fax: 64,
  fl: 0.9,
});
/* Sweep */
const SWEEP_STEP: Pose = pose({
  px: 36,
  py: -206,
  lean: -0.06,
  yaw: 0.6,
  hyaw: 0.7,
  head: 0.1,
  nhx: -40,
  nhy: 110,
  fhx: 60,
  fhy: 60,
  nax: 96,
  nay: -92,
  na: 0.2,
  nl: 1,
  fax: 86,
});
const SWEEP_DROP: Pose = pose({
  px: 60,
  py: -112,
  lean: -0.5,
  yaw: 0.6,
  hyaw: 0.7,
  head: 0.2,
  nhx: -100,
  nhy: 150,
  fhx: -20,
  fhy: 156,
  nax: 150,
  nay: -46,
  na: 0.1,
  nl: 1,
  fax: 94,
  fl: 0.9,
});
const SWEEP_REACH: Pose = {
  ...SWEEP_DROP,
  px: 74,
  py: -94,
  lean: -0.72,
  nhx: -92,
  nhy: 120,
  fhx: -20,
  fhy: 130,
  nax: 190,
  nay: -12,
  na: 0.1,
  nl: 0.7,
};
const SWEEP_HIT: Pose = {
  ...SWEEP_REACH,
  px: 80,
  py: -90,
  lean: -0.8,
  nhx: -96,
  nhy: 112,
  fhx: -26,
  fhy: 122,
  nax: 334,
  nay: -34,
  na: -0.3,
  nl: 1,
};
const DODGE = cartwheel(-10, -1, 0.72);

const MOVES: Record<string, Keyframe[]> = {
  /* spinning heel kick: turns away, hands on the mat, the straight leg swings up and over */
  compasso: [
    [0.18, SPIN_TURN, both],
    [0.11, SPIN_LOW, (t) => t],
    [0.05, SPIN_RISE, (t) => t],
    [0.05, SPIN_HIGH, (t) => t],
    [0.1, SPIN_TOP, (t) => t],
    [0.14, SPIN_DOWN, (t) => t],
    [0.14, pose({ px: -10, nax: -150, nay: -60 }), both],
    [0.2, BASE, both],
  ],
  /* kick from one hand: the upper leg whips down into the head */
  batido: [
    [0.2, HAND_DOWN, both],
    [0.16, HAND_STAND, both],
    [0.1, HAND_KICK, inn],
    [0.14, HAND_KICK_END, out],
    [0.16, HAND_STAND, both],
    [0.18, HAND_DOWN, both],
    [0.24, BASE, both],
  ],
  /* high round kick: back to the viewer, instep to the head */
  martelo: [
    [0.15, ROUND_LOAD, both],
    [0.1, ROUND_RISE, (t) => t],
    [0.08, ROUND_HIT, out],
    [0.13, { ...ROUND_HIT, lean: -0.53 }, both],
    [0.12, ROUND_RISE, both],
    [0.12, ROUND_LOAD, both],
    [0.22, BASE, both],
  ],
  /* push kick: the whole sole into the chest */
  front: [
    [0.17, PUSH_LOAD, both],
    [0.1, PUSH_HIT, out],
    [0.16, { ...PUSH_HIT, px: 54, nax: 318, lean: -0.38 }, both],
    [0.17, PUSH_LOAD, both],
    [0.24, BASE, both],
  ],
  /* sweep: leans back on the hands, the leg hooks the ankle */
  sweep: [
    [0.13, SWEEP_STEP, both],
    [0.11, SWEEP_DROP, both],
    [0.04, SWEEP_REACH, (t) => t],
    [0.06, SWEEP_HIT, out],
    [0.16, { ...SWEEP_HIT, nax: 324 }, both],
    [0.18, SWEEP_DROP, both],
    [0.18, SWEEP_STEP, both],
    [0.24, BASE, both],
    [0.44, BASE, both],
  ],
  /* cartwheel backwards, away from the kick */
  dodge: [
    [0.1, DODGE[0], both],
    [0.17, DODGE[1], (t) => t],
    [0.17, DODGE[2], (t) => t],
    [0.16, DODGE[3], both],
    [
      0.3,
      pose({
        px: -190,
        py: -196,
        lean: 0.2,
        yaw: 0.4,
        nhx: 30,
        nhy: 60,
        fhx: 96,
        fhy: 40,
        nax: -250,
        nay: -44,
        fax: -110,
        rot: -TAU,
      }),
      both,
    ],
    [0.3, pose({ rot: -TAU }), both],
  ],
  /* weak punch */
  weak: [
    [0.26, pose({ px: 6, fax: 96, op: 0, nhx: 70, nhy: 10, fhx: 80, fhy: 10 }), both],
    [
      0.16,
      pose({
        px: 50,
        py: -216,
        lean: 0.22,
        yaw: 0.5,
        head: -0.06,
        fhx: 246,
        fhy: -24,
        nhx: 60,
        nhy: 10,
        nax: -60,
        fax: 130,
        op: 0,
      }),
      both,
    ],
    [
      0.1,
      pose({
        px: 50,
        py: -216,
        lean: 0.22,
        yaw: 0.5,
        head: -0.06,
        fhx: 246,
        fhy: -20,
        nhx: 60,
        nhy: 10,
        nax: -60,
        fax: 130,
        op: 0,
      }),
      both,
    ],
    [0.18, pose({ px: 20, fhx: 110, fhy: 10, op: 0 }), both],
    [0.2, BASE, both],
  ],
  /* hit in the body */
  hurtBody: [
    [
      0.08,
      pose({
        px: -50,
        py: -206,
        lean: 0.42,
        head: 0.26,
        nhx: 66,
        nhy: 52,
        fhx: 104,
        fhy: 48,
        nax: -136,
        fax: 50,
      }),
      out,
    ],
    [
      0.2,
      pose({
        px: -76,
        py: -200,
        lean: 0.46,
        head: 0.22,
        nhx: 56,
        nhy: 72,
        fhx: 84,
        fhy: 76,
        nax: -170,
        na: 0.4,
        fax: 26,
      }),
      both,
    ],
    [0.26, pose({ px: -44, py: -206, lean: 0.24, head: 0.1, nax: -134, fax: 48 }), both],
    [0.26, BASE, both],
  ],
};

/* When, how far and how high each move hits */
const EXCHANGES: Record<string, Exchange> = {
  compasso: { strikes: [{ at: 0.38, size: 86 }], reach: 380, high: true, does: 'reeled' },
  batido: { strikes: [{ at: 0.46, size: 80 }], reach: 418, above: true, does: 'reeled' },
  martelo: { strikes: [{ at: 0.33, size: 84 }], reach: 392, high: true, does: 'reeled' },
  front: { strikes: [{ at: 0.27, size: 70 }], reach: 328, does: 'pushed' },
  sweep: { strikes: [{ at: 0.34, size: 44 }], reach: 354, low: true, does: 'swept' },
  weak: { strikes: [{ at: 0.42, size: 24 }], reach: 356, high: true, light: true, weak: 'body' },
  dodge: { strikes: [], raito: 'kick', dodge: true },
  hit: { strikes: [], raito: 'kick' },
};

/* Arc of the kicking leg: from and until which moment, in seconds */
const TRAILS: Record<string, [number, number]> = {
  compasso: [0.3, 0.56],
  batido: [0.38, 0.62],
  martelo: [0.26, 0.5],
};

/* ---------- Introduction ---------- */
const ENTER = cartwheel(-440, 1, 1.05);
const STAND_SHOW: Pose = upsideDown(
  10,
  -322,
  Math.PI,
  { n: [150, -510], f: [-150, -480], nh: [46, -12], fh: [-26, -12] },
  { na: -0.4, fa: 0.4 },
);
const STAND_START: Pose = upsideDown(-50, -196, 1.5, {
  n: [-250, -330],
  f: [-20, -25],
  nh: [90, -14],
  fh: [116, -14],
});
/* Cartwheel into the light, ginga, handstand and back to the ginga */
const SHOW: Keyframe[] = [
  [0.01, pose({ px: -470, nax: -570, fax: -380 }), both],
  [0.2, pose({ px: -440, nax: -540, fax: -350 }), both],
  [0.2, ENTER[0], both],
  [0.24, ENTER[1], (t) => t],
  [0.24, ENTER[2], (t) => t],
  [0.2, ENTER[3], both],
  [0.16, pose({ rot: TAU }), both],
  [0.45, { ...SWAY_BACK, rot: TAU }, both],
  [0.45, pose({ rot: TAU }), both],
  [0, pose({}), both],
  [0.22, STAND_START, both],
  [0.24, STAND_SHOW, both],
  [0.5, { ...STAND_SHOW, rot: Math.PI + 0.05 }, both],
  [0.24, STAND_START, both],
  [0.24, BASE, both],
  [0.45, SWAY_BACK, both],
  [2, BASE, both],
];
const VSP: Pose = pose({ py: -226, lean: 0.1, head: 0, nhx: 96, nhy: -6, fhx: 134, fhy: 40, yaw: 0.75 });

/* Curls: [x, y, radius] on the edge of the hair and the rings inside it */
const CURLS = [
  [38, -76, 8],
  [32, -86, 9],
  [22, -94, 10],
  [9, -98, 10],
  [-5, -98, 10],
  [-18, -93, 10],
  [-29, -84, 10],
  [-36, -72, 9],
];
const RINGS = [
  [30, -83],
  [20, -89],
  [8, -92],
  [-5, -91],
  [-17, -86],
  [-27, -77],
  [-32, -65],
  [13, -80],
  [0, -80],
  [-12, -75],
  [-21, -65],
  [-28, -54],
  [25, -76],
  [-15, -56],
];

/* Joints of the forearm */
const foreJoints = (e: Pt, w: Pt): Joint[] => [
  [e, 18.5],
  [mix(e, w, 0.28), 21],
  [mix(e, w, 0.75), 14.5],
  [w, 12],
];

export class Bento extends Rival {
  readonly exchanges = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#c8eefc', '#3c9cd0', '#164a78', '#0c2c4c80'] as const;
  private chest = new Path2D(); // outline of the torso, the shoulder is joined to it
  private clock = 0; // time of the base step

  constructor() {
    super(KB, BASE, MOVES, GAP);
  }

  /* A full turn is the same as none. The heels settle already while the body turns upright, so the feet do not jump at the end. */
  solveAt(p: Pose, time: number, idle = 1): Solved {
    const rot = p.rot - TAU * Math.round(p.rot / TAU);
    const q = { ...p, rot, ned: -1, fed: -1 };
    const settled = clamp(1 - Math.abs(rot) / 0.5);
    if (rot && settled) {
      const upright = solve(KB, { ...q, rot: 0 }, time + 2, idle);
      q.na = lerp(p.na, upright.p.na, settled);
      q.fa = lerp(p.fa, upright.p.fa, settled);
      q.nay = lerp(p.nay, upright.na.y, settled);
      q.fay = lerp(p.fay, upright.fa.y, settled);
    }
    return { ...solve(KB, q, time + 2, idle), time };
  }

  /* Rocks from one foot to the other while waiting */
  protected get idlePose() {
    return ginga(this.clock);
  }

  /* Every move ends in the base pose, where the step starts again */
  protected posture(p: Pose, dt: number): Pose {
    this.clock = this.move ? 0 : this.clock + dt;
    return super.posture(p, dt);
  }

  entrance(t: number) {
    let from = BASE;
    for (const [d, to, ease] of SHOW) {
      if (t < d) return { pose: blend(from, to, ease(t / d)), x: 0 };
      t -= d;
      from = to;
    }
    return { pose: BASE, x: 0 };
  }

  /* Where the strike lands: heel, instep, sole or fist. A turned figure is mirrored. */
  hitPoint(s: Solved): Pt {
    const d = s.p.dir;
    const a = s.na;
    switch (this.move) {
      case 'weak':
        return pt((s.fw.x + 30) * d, s.fw.y);
      case 'compasso':
        return pt((a.x - 20) * d, a.y - 14);
      case 'front':
        return pt((a.x + 32) * d, a.y - 6);
      case 'martelo':
        return pt((a.x + 30) * d, a.y - 12);
      case 'batido':
        return pt((a.x + 24) * d, a.y - 4);
      default:
        return pt((a.x + 20) * d, a.y - 4);
    }
  }

  protected cloth() {}

  /* ---------- Body parts. The torso uses RaitoZ's height, like the sample. ---------- */
  /* Hand and the colourful ribbons at the wrist */
  private hand(e: Pt, w: Pt, c: Tones, palm: boolean, open: boolean) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    if (open) this.grab(w, d, c, palm);
    else this.fist(w, d, c, palm);
    this.at(mix(e, w, 0.84), d, () => {
      for (const [x, color] of [
        [-6, GRN],
        [1, YEL],
        [8, BLU],
      ] as const) {
        this.line(INK, 7, [x, -14], [x + 4, 0, x, 14]);
        this.line(color, 4, [x, -13], [x + 4, 0, x, 13]);
      }
    });
  }

  /* Lean bare arm */
  private arm(s: Pt, e: Pt, w: Pt, c: Tones, palm: boolean, open: boolean) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const u = Math.atan2(e.y - s.y, e.x - s.x);
    this.limb([[s, 32], [mix(s, e, 0.34), 27], [mix(s, e, 0.58), 25], ...foreJoints(e, w)], c);
    this.at(mix(s, e, 0.5), u, () => {
      this.line(c.lo, 2.8, [-16, 8], [6, 19, 30, 7]);
      this.line(c.lo, 2.6, [-22, -18], [-6, -4, -20, 15]);
      this.line(c.hi, 2.6, [-4, -17], [12, -19, 26, -11]);
    });
    this.at(mix(e, w, 0.24), d, () => this.line(c.lo, 2.4, [-16, 7], [4, 14, 20, 6]));
    this.hand(e, w, c, palm, open);
  }

  /* Removes the outline between the near shoulder and the chest */
  private join(s: Solved) {
    const g = this.g; // removes the outline between the near shoulder and the chest
    const S = s.ns;
    const an = Math.atan2(s.ne.y - S.y, s.ne.x - S.x);
    const R = 31;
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
      const a = an + k * (2.25 + (i / 40) * 2.5);
      const q = P1(a);
      if (Math.hypot(q.x - H.x, q.y - H.y) < 56) continue;
      g.beginPath();
      g.arc(q.x - cos(a) * 2, q.y - sin(a) * 2, 8, 0, TAU);
      g.fill();
    }
    g.restore();
    g.save();
    const v = new Path2D();
    const j = mix(s.ns, s.ne, 0.32);
    cap(v, S, 32, j, 27);
    g.clip(v);
    g.fillStyle = KSK.lo;
    g.fill(v);
    for (const [f, ox, oy, col] of [
      [0.86, 0.2, -0.24, KSK.mid],
      [0.2, 0.5, -0.56, KSK.hi],
    ] as const) {
      const w = new Path2D();
      cap(w, pt(S.x + 33 * ox, S.y + 33 * oy), 33 * f, pt(j.x + 29 * ox, j.y + 29 * oy), 29 * f);
      g.fillStyle = col;
      g.fill(w);
    }
    g.restore();
  }

  /* Loose white trousers, bare feet. Seat and leg are one piece of cloth. */
  private leg(s: Solved, h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones, sk: Tones, kick = false) {
    // loose white trousers, bare feet; seat and leg are one piece of cloth
    const d = Math.atan2(a.y - k.y, a.x - k.x);
    const hem = mix(k, a, 0.84);
    this.limb(
      [
        [mix(k, a, 0.6), 14],
        [a, 12.5],
      ],
      sk,
    );
    if (kick) this.kickFoot(a, d, sk, 'top');
    else this.foot(a, ang, len, sk);
    this.ankle(k, a, 12.5, sk);
    const w = pt(s.pel.x + sin(s.ln) * 10, s.pel.y - cos(s.ln) * 10);
    this.limb(
      [
        [w, 38],
        [h, 39],
        [mix(h, k, 0.5), 34.5],
        [k, 29],
        [hem, 31, 1],
      ],
      c,
    );
    this.folds(k, h, hem, c);
    this.at(hem, d, () => {
      this.line(GRN, 4, [-12, -28], [-7, 0, -12, 28]);
      this.line(YEL, 3, [-18, -28], [-13, 0, -18, 28]);
    });
    this.at(mix(h, k, 0.5), Math.atan2(k.y - h.y, k.x - h.x), () =>
      this.line(c.lo, 2.4, [-20, 16], [0, 20, 18, 12]),
    );
  }

  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const back = yaw > 1.85;
    const ch = wd(81, 54, yaw) * (1 + s.b * 0.02);
    const wa = wd(47, 42, lerp(yaw, hyaw, 0.5));
    const fx = sin(yaw) * 0.7 * ch;
    const wx = sin(hyaw) * 0.6 * wa;
    this.at(s.pel, s.ln, () => {
      const t = new Path2D();
      t.moveTo(-wa - 2, 8);
      t.bezierCurveTo(-wa - 2, -46, -ch - 4, -84, -ch, -C + 6);
      t.quadraticCurveTo(-ch * 0.8, -C - 20, -20, -T - 10);
      t.lineTo(22, -T - 9);
      t.quadraticCurveTo(ch * 0.8, -C - 19, ch, -C + 6);
      t.bezierCurveTo(ch + 4, -84, wa + 2, -46, wa + 2, 8);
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
        if (back) {
          this.line(KSK.lo, 3, [0, -C], [-6, -80, 0, -20]);
          this.line(KSK.lo, 3, [-ch * 0.5, -C + 4], [-ch * 0.1, -104, -ch * 0.42, -86]);
          this.line(KSK.lo, 3, [ch * 0.5, -C + 4], [ch * 0.16, -104, ch * 0.46, -86]);
          this.line(KSK.hi, 3, [ch * 0.66, -C + 2], [ch * 0.8, -104, ch * 0.6, -70]);
        } else {
          this.poly(
            KSK.hi,
            [fx * 0.5 + 10, -C - 12],
            [ch * 0.7, -C - 16, ch * 0.92, -C + 12],
            [ch * 0.84, -108],
            [fx + 8, -102, fx * 0.7 + 8, -C + 8],
          );
          this.line(KSK.lo, 3, [fx * 0.7, -C + 4], [fx * 0.9, -118, fx * 0.9, -104]);
          this.line(KSK.lo, 3.2, [fx * 0.9, -104], [lerp(fx, ch, 0.5), -90, ch * 0.97, -110]);
          this.line(KSK.lo, 3.2, [fx * 0.9, -104], [lerp(fx, -ch, 0.4), -88, -ch * 0.8, -108]);
          const ab = (y: number) => lerp(fx * 0.9, wx, Math.min(1, (y + 104) / 70));
          this.line(KSK.lo, 2.8, [ab(-98), -98], [ab(-60), -60, ab(-26), -26]); // abdominal muscles
          for (const y of [-82, -64, -46])
            this.line(
              KSK.lo,
              2.5,
              [ab(y) - wa * 0.46, y - 5],
              [ab(y) - 4, y + 4, ab(y) + 1, y - 1],
              [ab(y) + wa * 0.24, y + 4, ab(y) + wa * 0.4, y - 5],
            );
          this.line(
            KSK.lo,
            2.6,
            [ab(-76) - wa * 0.6, -84],
            [ab(-50) - wa * 0.44, -54, ab(-30) - wa * 0.3, -26],
          );
          for (const y of [-80, -62])
            this.line(KSK.hi, 2.4, [ab(y) + 4, y - 9], [ab(y) + wa * 0.16, y - 6, ab(y) + wa * 0.3, y - 11]);
        }
      });
      // wide waistband
      this.shape(
        new Path2D(`M${-wa - 7},-20 Q0,-8 ${wa + 7},-20 L${wa + 9},8 Q0,20 ${-wa - 9},8 Z`),
        { lo: KTR.lo },
        () => {
          this.line(KTR.mid, 24, [-wa - 4, -5], [0, 7, wa + 8, -5]);
          this.line(INK, 15, [-wa - 9, -8], [0, 4, wa + 9, -8]);
          g.setLineDash([9, 18]);
          g.lineCap = 'butt';
          for (const [c, q] of [
            [GRN, 0],
            [YEL, 9],
            [BLU, 18],
          ] as const) {
            g.lineDashOffset = -q;
            g.strokeStyle = c;
            g.lineWidth = 9.5;
            g.beginPath();
            g.moveTo(-wa - 9, -8);
            g.quadraticCurveTo(0, 4, wa + 9, -8);
            g.stroke();
          }
          g.setLineDash([]);
        },
        6,
      );
      s.knot = pt(
        s.pel.x + (wx - 16) * cos(s.ln) + 8 * sin(s.ln),
        s.pel.y - 8 * cos(s.ln) + (wx - 16) * sin(s.ln),
      );
      // neck flows into the shoulders
      const hx = s.head.x - s.pel.x;
      const hy = s.head.y - s.pel.y;
      const c = cos(s.ln);
      const n = sin(s.ln);
      const nx = fx * 0.3 * (back ? 0.2 : 1);
      const hp = pt(hx * c + hy * n - 4, hy * c - hx * n - 14);
      const bx = nx - ch * 0.5;
      const by = -T - 3;
      const fx2 = nx + ch * 0.34 + 8;
      const fy = -T - 4;
      const Q = (x: number, y: number): [number, number] => {
        const r = s.ha - s.ln;
        const c = cos(r);
        const n = sin(r);
        return [hp.x + 4 + x * c - y * n, hp.y + 14 + x * n + y * c];
      };
      const up = Q(-27, -34);
      const hb = Q(-26, -12);
      const hf: [number, number] = [hp.x + 19, hp.y + 8];
      const nk = new Path2D();
      nk.moveTo(bx, by);
      nk.quadraticCurveTo(hb[0] - 1, -T - 14, hb[0], hb[1]);
      nk.lineTo(up[0], up[1]);
      nk.lineTo(hp.x + 20, hp.y - 30);
      nk.lineTo(hf[0], hf[1]);
      nk.quadraticCurveTo(hf[0] + 1, -T - 10, fx2, fy);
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
        [hb[0] - 4, -T - 16, hb[0] - 4, hb[1] - 4],
        [up[0] - 4, up[1] - 4],
        [up[0] + 8, up[1] - 4],
        [hb[0] + 8, -T - 8, bx + 22, by + 12],
      );
      if (!back)
        this.poly(
          KSK.lo,
          [hp.x - 26, hp.y - 6],
          [hp.x + 30, hp.y - 6],
          [hp.x + 30, hp.y + 13],
          [hp.x + 4, hp.y + 20, hp.x - 26, hp.y + 4],
        );
      g.restore();
      if (!back) this.line(KSK.lo, 2.4, [hp.x + 2, hp.y + 20], [nx + 8, -T + 2, nx + 12, -T + 12]);
      this.line(INK, 6.5, [bx - 3, by + 1], [hb[0] - 1, -T - 14, hb[0], hb[1]], up);
      this.line(INK, 6.5, [hf[0], hf[1]], [hf[0] + 1, -T - 10, fx2 + 3, fy + 1]);
    });
  }

  /* Cord ends hang from the near hip */
  private cord(s: Solved) {
    // cord ends hang from the near hip
    const v = s.p.px * 0.002;
    const w = sin(s.time * 3.2);
    this.at(pt(s.knot.x, s.knot.y), 0, () => {
      for (const [d, l, k] of [
        [-0.14, 92, 1],
        [0.16, 78, 0.7],
      ]) {
        const lying = Math.acos(clamp((-s.knot.y - 12) / (l + 17))); // near the mat the ends settle along it
        this.at(pt(d * 20, 4), lerp(d + w * 0.1 * k + v, -lying, clamp(lying * 3)), () => {
          this.line(INK, 13, [0, 0], [4 + w * 3, l * 0.5, 0, l]);
          for (let i = 0; i < 9; i++)
            this.line(CORD[i % 3], 7.5, [i < 8 ? w * 0.3 : 0, (i * l) / 9], [0, ((i + 1) * l) / 9]);
          this.shape(
            new Path2D(`M-6,${l} L6,${l} L9,${l + 17} L-9,${l + 17} Z`),
            { lo: YEL },
            () => this.line(HD, 1.8, [-2, l + 3], [-3, l + 16]),
            4,
          );
        });
      }
      this.shape(
        new Path2D('M-11,-9 Q0,-15 11,-9 L10,9 Q0,14 -10,9 Z'),
        { lo: GRN },
        () => {
          this.line(YEL, 5, [-9, 4], [9, -6]);
          this.line(BLU, 3.4, [-9, -3], [2, -10]);
        },
        5,
      );
    });
  }

  /* One ring of a curl */
  private ring(x: number, y: number, r: number, color: string, width: number) {
    const g = this.g;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y, r, -2.7, 1.2);
    g.stroke();
  }

  /* Side profile, when the back turns to the viewer */
  private profile(s: Solved) {
    const g = this.g; // side profile when the back turns to the viewer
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
      const DK = '#1d1210';
      const BR = '#3c1d10';
      const o = new Path2D(
        'M32,-76 C36,-69 37,-61 36,-54 C36,-50 33,-48 34,-45 C37,-41 43,-36 46,-31 C48,-26 42,-25 37,-25 C37,-23 42,-21 42,-18 C41,-16 38,-15 37,-14 C41,-13 41,-9 37,-7 C36,-5 38,-2 38,2 C38,8 32,11 25,10 C15,9 5,4 -3,-4 C-7,-9 -9,-14 -10,-19 L-25,-27 C-36,-40 -40,-56 -37,-69 C-32,-102 18,-110 32,-76 Z',
      );
      for (const [x, y, q] of CURLS) {
        o.moveTo(x - 8 + q, y);
        o.arc(x - 8, y, q, 0, TAU);
      }
      this.shape(
        o,
        KSK,
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,20 L-50,20 Z');
          F(KSK.lo + 'b0', 'M-34,-26 L-10,-24 C-4,-14 4,-6 14,-2 C22,1 30,2 40,2 L40,16 L-34,16 Z');
          F(KSK.hi, 'M-10,-94 C6,-100 20,-92 27,-79 C16,-87 2,-90 -14,-86 Z');
          F(KSK.hi, 'M22,-71 C28,-71 33,-67 34,-60 L33,-55 C29,-58 25,-58 20,-56 Z');
          F(KSK.hi, 'M12,-34 C18,-29 26,-28 31,-32 C28,-37 20,-39 12,-34 Z');
          F(KSK.hi, 'M35,-44 C38,-40 42,-36 44,-32 C41,-32 37,-36 34,-41 Z');
          F(
            HM,
            'M44,-78 L30,-76 C22,-76 14,-70 11,-60 L9,-48 L4,-54 L-2,-36 L-12,-26 L-56,-20 L-56,-124 L44,-124 Z',
          );
          for (const [x, y] of RINGS) {
            this.ring(x - 8, y, 7, HD, 2.6);
            this.ring(x - 9, y - 1.5, 4.5, HL, 2);
          }
        },
        6,
      );
      F('#fbf0e0', 'M19,-43 C23,-47 29,-47 32,-45 C32,-42 31,-40 29,-39.500 C25,-39 21,-40.500 19,-43 Z');
      g.fillStyle = '#22120a';
      g.beginPath();
      g.ellipse(29, -43, 2.4, 3.2, 0, 0, TAU);
      g.fill();
      L(INK, 2.6, 'M17,-42.500 C22,-48.500 29,-48.500 33,-46');
      F(DK, 'M15,-50 C21,-56.500 29,-57 36,-53.500 L35,-49.500 C29,-52.500 22,-52 16,-47.500 Z');
      L(BR, 1.9, 'M36,-31 C33.500,-30.500 33.500,-26.500 36.500,-25.800');
      L('#4e1d15', 2.3, 'M28,-13 C32,-15.500 35,-15.500 38,-14.500');
      F(KSK.lo, 'M-1,-53 C-9,-58 -16,-52 -14,-42 C-13,-33 -9,-25 -2,-23 C-5,-32 -6,-44 -1,-53 Z');
      F(KSK.mid, 'M5,-50 C0,-57 -11,-55 -10.500,-44 C-10,-35 -6,-27 -1,-26 C4,-26 5,-30 8,-34 L10,-44 Z');
      F(KSK.hi, 'M2,-52 C-4,-55 -9,-51 -8.500,-44 C-7,-49 -3,-51 2,-50 Z');
      L(BR, 2.1, 'M4,-51 C-1,-57 -11.500,-55 -11,-44 C-10.500,-34 -6,-26 -1,-25.500 C2,-25.500 3,-28 4,-30');
      L(BR, 1.6, 'M1,-47 C-5,-50 -7.500,-44 -4,-37.500 C-2,-39 0,-37 -2,-32');
    });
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
      const BR = '#3c1d10';
      const W2 = '#5f351f';
      const DK = '#1d1210';
      // head as one shape: short bleached curls, round cheeks, broad smile
      const o = new Path2D(
        'M39,-64 C42,-58 42,-52 40,-45 C43,-38 45,-33 43,-25 C44,-16 43,-6 40,2 C37,11 32,16 25,16 C15,16 6,12 -2,5 C-9,-1 -14,-9 -16,-18 L-28,-28 C-35,-38 -39,-54 -37,-72 L0,-98 L37,-84 Z',
      );
      for (const [x, y, q] of CURLS) {
        o.moveTo(x + q, y);
        o.arc(x, y, q, 0, TAU);
      }
      this.shape(
        o,
        { lo: HD },
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,26 L-50,26 Z');
          F(KSK.lo + 'a0', 'M-38,-26 L-15,-24 C-10,-9 -2,0 9,7 C18,12 28,13 42,9 L42,26 L-38,26 Z');
          F(KSK.hi, 'M14,-68 C22,-72 31,-72 37,-67 L37,-58 C29,-62 21,-63 13,-60 Z');
          F(KSK.hi, 'M4,-33 C11,-26 19,-25 24,-29 C21,-37 11,-39 4,-33 Z');
          F(KSK.hi, 'M36,-36 C41,-35 44,-31 42,-26 C38,-27 36,-31 36,-36 Z');
          F(KSK.hi, 'M19,7 C23,4 30,4 34,7 C31,11 22,11 19,7 Z');
          F(
            HM,
            'M60,-72 L41,-71 C34,-75 24,-74 16,-69 C7,-64 3,-58 1,-48 L-2,-36 L-7,-42 L-12,-30 L-20,-26 L-56,-20 L-56,-124 L60,-124 Z',
          );
          F(HD + '70', 'M-2,-36 L-7,-42 L-12,-30 L-20,-26 L-56,-20 L-56,-84 C-38,-80 -30,-56 -12,-50 Z');
          for (const [x, y] of RINGS) {
            this.ring(x, y, 7, HD, 2.6);
            this.ring(x - 1, y - 1.5, 4.5, HL, 2);
          }
        },
        6,
      );
      if (pain) {
        L(INK, 2.7, 'M7,-42 C11,-38.500 17,-38.500 22,-42');
        L(INK, 2.5, 'M30,-42 C33,-38.500 37,-38.500 40,-42');
        this.shape(
          new Path2D('M18,-10 C22,-13 32,-13 36,-10 C36,-4 32,0 27,0 C22,0 18,-4 18,-10 Z'),
          { lo: '#4a1013' },
          () => F('#f6f1e6', 'M16,-12 L38,-12 L37,-8 C31,-9 24,-9 18,-8 Z'),
          3.6,
        );
      } else {
        const eye = (d: string, x: number, y: number, q: number) => {
          g.save();
          g.clip(new Path2D(d));
          F('#fff8ec', d);
          g.fillStyle = '#2a140a';
          g.beginPath();
          g.arc(x, y, q, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1.1, y - 1.2, 1, 0, TAU);
          g.fill();
          g.restore();
        };
        eye(
          'M6.500,-41.500 C10,-47.500 18,-47.500 23,-41 C18,-37.500 11,-37.500 6.500,-41.500 Z',
          15.5,
          -42.5,
          3.5,
        );
        eye('M30.500,-41 C33,-47 38,-47.500 41,-42.500 C38.500,-38 34,-37.500 30.500,-41 Z', 36, -42.7, 3.2);
        L(INK, 2.8, 'M5.500,-41.500 C9.500,-48.500 18.500,-48.500 23.500,-41');
        L(INK, 2.6, 'M30,-41 C32.500,-48 38.500,-48.500 42,-43');
        // wide grin
        this.shape(
          new Path2D('M14,-12 C21,-9.500 32,-9.500 39,-13 C38,-4 33,1 27,1 C20,1 15,-4 14,-12 Z'),
          { lo: '#4a1013' },
          () => F('#fdf8ee', 'M12,-14 L41,-15 L38,-6 C31,-3.500 22,-3.500 16,-6 Z'),
          3.2,
        );
        L(W2, 2, 'M10,-15 C11,-13 12,-12 14,-11.500');
        L(W2, 1.7, 'M11,-22 C8,-17 7,-12 9,-7');
      }
      F(DK, 'M3,-52 C9,-59 18,-59 25.500,-52 L24,-48.500 C17,-53 10,-53 4,-48.500 Z');
      F(DK, 'M29.500,-51.500 C33.500,-58 39,-59 43.500,-54 L42,-50.500 C38,-53.500 34,-53 31,-48.500 Z');
      F(
        KSK.lo + '80',
        'M25,-44 C24,-37 21,-32 18,-28 C19.500,-23.500 25,-23 28,-23.500 C26,-30 27,-37 26.500,-43 Z',
      );
      F(KSK.hi, 'M28,-43 C28,-37 31.500,-32 32,-29 C31,-27 29,-27.500 28,-29 C27,-34 27,-39 27,-43 Z');
      L(BR, 1.9, 'M29,-41 C29.500,-36 33.500,-32 35.500,-28.500 C36.500,-24.800 34,-23.300 31,-23.800');
      L(BR, 1.8, 'M20.500,-29.500 C17,-27 17.500,-23.300 21.500,-22.800 C24,-23.800 28,-22.800 31,-23.800');
      // ear grows from the cheek, small gold ring
      F(KSK.mid, 'M-2,-48 C-6,-57 -17,-56 -17,-45 C-17,-36 -13,-27 -8,-26 C-3,-25 -2,-30 1,-35 L3,-44 Z');
      F(KSK.hi, 'M-5,-51 C-10,-55 -15,-51 -15,-45 C-13,-49 -10,-51 -5,-50 Z');
      L(BR, 2.1, 'M-3,-50 C-8,-57 -17.500,-55 -17,-45 C-17,-36 -13,-26 -8,-25.500 C-5,-25.500 -4,-28 -3,-32');
      L(BR, 1.7, 'M-6,-46 C-11,-48 -12,-42 -9,-38');
      g.strokeStyle = YEL;
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(-9, -22, 4.5, 0, TAU);
      g.stroke();
    });
  }

  /* Arc of the kicking leg */
  drawTrail(g: Ctx, s: Solved) {
    const m = this.move;
    const t = this.mt;
    const S = m ? TRAILS[m] : null;
    if (!S || t < S[0] || t > S[1]) return;
    const k = (t - S[0]) / (S[1] - S[0]);
    const c = s.nh;
    const R = Math.hypot(s.na.x - c.x, s.na.y - c.y) + 18;
    const a = Math.atan2(s.na.y - c.y, s.na.x - c.x);
    const w = 1.1 * (1 - k * 0.6) * (m === 'compasso' ? -1 : m === 'batido' ? -1 : 1);
    const q = new Path2D();
    q.arc(c.x, c.y, R, a, a + w, w < 0);
    q.arc(c.x + (m === 'martelo' ? 0 : 4), c.y + 6, R - 34 * (1 - k), a + w, a, w > 0);
    q.closePath();
    g.globalAlpha = 0.7 * (1 - k);
    g.fillStyle = '#fff4dd';
    g.fill(q);
    g.globalAlpha = 1;
  }

  /* ---------- Whole figure ---------- */
  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, KSKF, true, s.p.op > 0.5);
  }

  protected forearm(s: Solved) {
    this.limb(foreJoints(s.ne, s.nw), KSK);
    this.hand(s.ne, s.nw, KSK, false, s.p.op > 0.5);
  }

  private shadow(s: Solved) {
    const g = this.g;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x, 2, 150, 16, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#1d090d99';
    for (const a of [s.na, s.fa]) {
      const k = Math.max(0, 1 + (a.y + 26) / 170);
      if (!k) continue;
      g.beginPath();
      g.ellipse(a.x + 16, 1, 46 * k, 8 * k, 0, 0, TAU);
      g.fill();
    }
  }

  protected paint(s: Solved) {
    this.shadow(s);
    this.farArm(s);
    this.leg(s, s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KTRF, KSKF);
    this.leg(s, s.nh, s.nk, s.na, s.p.na, s.p.nl, KTR, KSK, s.p.hyaw > 1.85);
    this.torso(s);
    this.cord(s);
    if (s.p.yaw > 1.75) this.profile(s);
    else this.head(s);
    this.arm(s.ns, s.ne, s.nw, KSK, false, s.p.op > 0.5);
    this.join(s);
  }
}
