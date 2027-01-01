/* Singha, the Muay Thai fighter: tall, lean and sinewy, shaved head with a long braid, green silk shorts and rope-wrapped hands.
   Elbows, knees, shin kicks and the clinch. Drawn facing right, the scene mirrors the figure. The stance and the clinch are in singhaHolds.ts. */
import { INK, TAU, both, blend, cap, inn, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Pose, Pt, Solved, Tones } from '../Fighter';
import { B } from '../Raito';
import { gait } from '../raitoBack';
import { Rival } from '../Rival';
import type { Exchange, RivalParts } from '../Rival';
import { GAP, LOW, SINGHA_HOLDS, pose, tall, tallMoves } from './singhaHolds';

const sin = Math.sin;
const cos = Math.cos;

/* ---------- Colours: near side and far side ---------- */
const KSK: Tones = { lo: '#7c4325', mid: '#bb7642', hi: '#e6a76d' }; // skin
const KSKF: Tones = { lo: '#63351d', mid: '#965c33', hi: '#b87c4b' };
const SHO: Tones = { lo: '#0e4a37', mid: '#178161', hi: '#4fc295' }; // silk shorts
const SHOF: Tones = { lo: '#0a382a', mid: '#115f48', hi: '#2f8f6c' };
const ROPE: Tones = { lo: '#a3937a', mid: '#e6dac2', hi: '#fffaf0' }; // rope around the hands
const ROPEF: Tones = { lo: '#84755f', mid: '#bcae95', hi: '#d9cdb6' };
const GOLD = '#f0bb45';
const GOLDLO = '#b17a22';
const REDB = '#b92532';

/* ---------- Measurements, poses and moves ---------- */
const KB: Body = {
  sw: 68,
  sd: 46,
  hw: 30,
  torso: 174,
  chest: 150,
  thigh: 151,
  shin: 147,
  upper: 102,
  fore: 97,
};
const TEEP_UP: Pose = pose({
  px: 10,
  py: -250,
  lean: -0.08,
  yaw: 0.85,
  hyaw: 1,
  head: 0.14,
  nhx: 50,
  nhy: 0,
  fhx: 104,
  fhy: -20,
  nax: 112,
  nay: -226,
  na: -0.4,
  nl: 0.9,
  fax: 56,
});
const TEEP_HIT: Pose = pose({
  px: 38,
  py: -250,
  lean: -0.42,
  yaw: 0.8,
  hyaw: 1.25,
  head: 0.3,
  nhx: -6,
  nhy: 64,
  fhx: 84,
  fhy: 10,
  nax: 292,
  nay: -318,
  na: -1.74,
  nl: 0.75,
  fax: 60,
  fl: 0.9,
});
const TURN_STEP: Pose = pose({
  px: 62,
  py: -240,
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
  fax: 166,
  fa: -0.05,
  fl: 0.8,
});
const TURN_UP: Pose = pose({
  px: 116,
  py: -250,
  lean: -0.16,
  yaw: 2.1,
  hyaw: 2.1,
  head: 0.16,
  nhx: -10,
  nhy: 70,
  fhx: 70,
  fhy: -14,
  nax: 190,
  nay: -236,
  na: 0.5,
  nl: 0.8,
  fax: 164,
  fay: -27,
  fa: 0.05,
  fl: -0.5,
});
const ROUND_HIT: Pose = pose({
  px: 128,
  py: -256,
  lean: -0.28,
  yaw: 2.7,
  hyaw: 2.7,
  head: 0.26,
  nhx: -40,
  nhy: 104,
  fhx: 56,
  fhy: -16,
  nax: 440,
  nay: -346,
  na: 0,
  nl: 1,
  fax: 162,
  fay: -27,
  fa: 0,
  fl: -1,
});
const LOW_UP: Pose = pose({
  px: 96,
  py: -236,
  lean: -0.02,
  yaw: 0.6,
  hyaw: 0.5,
  head: 0.06,
  nhx: 70,
  nhy: -20,
  fhx: 60,
  fhy: 10,
  nax: 56,
  nay: -30,
  na: 0.2,
  fax: 130,
  fay: -128,
  fa: 0.5,
  fl: 0.9,
});
const LOW_HIT: Pose = pose({
  px: 140,
  py: -232,
  lean: -0.16,
  yaw: 0.45,
  hyaw: 0.7,
  head: 0.12,
  nhx: 84,
  nhy: -34,
  fhx: -30,
  fhy: 70,
  nax: 102,
  nay: -28,
  na: 0.1,
  nl: 0.8,
  fax: 430,
  fay: -98,
  fa: 0.5,
  fl: 1,
});
const ELBOW_BACK: Pose = pose({
  px: 70,
  py: -222,
  lean: 0.06,
  yaw: 0.3,
  hyaw: 0.5,
  head: 0.06,
  nhx: 20,
  nhy: -16,
  fhx: 96,
  fhy: -40,
  nax: -50,
  nay: -40,
  na: 0.5,
  fax: 190,
  kw: 1,
  ex: -62,
  ey: -10,
  ga: -0.5,
});
const ELBOW_HIT: Pose = pose({
  px: 178,
  py: -226,
  lean: 0.16,
  yaw: 1.5,
  hyaw: 1.3,
  head: 0.02,
  nhx: 20,
  nhy: -16,
  fhx: 60,
  fhy: -20,
  nax: 30,
  nay: -44,
  na: 0.6,
  fax: 236,
  kw: 1,
  ex: 95,
  ey: -10,
  ga: -2.72,
});
const KNEE_DOWN: Pose = pose({
  px: 30,
  py: -196,
  lean: 0.22,
  nhx: 60,
  nhy: 30,
  fhx: 110,
  fhy: 10,
  nax: -60,
  nay: -40,
  na: 0.5,
  fax: 120,
});
const KNEE_UP: Pose = pose({
  px: 150,
  py: -334,
  lean: -0.02,
  yaw: 1,
  hyaw: 1.1,
  head: 0.06,
  nhx: 30,
  nhy: 30,
  fhx: 130,
  fhy: -50,
  nax: 196,
  nay: -262,
  na: 0.5,
  nl: 0.9,
  fax: 96,
  fay: -112,
  fa: 1,
});
const KNEE_HIT: Pose = pose({
  px: 196,
  py: -352,
  lean: -0.2,
  yaw: 1,
  hyaw: 1.3,
  head: 0.2,
  nhx: -10,
  nhy: 70,
  fhx: 110,
  fhy: -30,
  nax: 258,
  nay: -300,
  na: 0.7,
  nl: 0.9,
  fax: 112,
  fay: -142,
  fa: 1.2,
});
const CROSS_HIT: Pose = pose({
  px: 124,
  py: -238,
  lean: 0.12,
  yaw: 1.5,
  hyaw: 1.35,
  head: 0.02,
  nhx: 194,
  nhy: 8,
  fhx: 58,
  fhy: -16,
  nax: -40,
  nay: -46,
  na: 0.6,
  fax: 206,
});
const UPPER_HIT: Pose = pose({
  px: 192,
  py: -250,
  lean: -0.04,
  yaw: 0.35,
  hyaw: 0.5,
  head: 0.12,
  fhx: 146,
  fhy: 22,
  nhx: 64,
  nhy: -16,
  nax: 40,
  nay: -42,
  na: 0.5,
  fax: 240,
});
const HIGH_UP: Pose = { ...TURN_UP, px: 126, py: -262, lean: -0.24, nax: 216, nay: -340, nhy: 80 };
const HIGH_HIT: Pose = {
  ...ROUND_HIT,
  px: 150,
  py: -266,
  lean: -0.52,
  head: 0.42,
  nax: 424,
  nay: -492,
  nhx: -56,
  nhy: 110,
};
const SWEEP_STEP: Pose = pose({
  px: 96,
  py: -226,
  lean: 0.02,
  yaw: 0.7,
  hyaw: 0.6,
  head: 0.06,
  nhx: 96,
  nhy: -10,
  fhx: 120,
  fhy: -10,
  nax: 20,
  nay: -36,
  na: 0.3,
  fax: 150,
  fay: -70,
  fa: 0.2,
  fl: 0.9,
});
const SWEEP_HOOK: Pose = pose({
  px: 122,
  py: -226,
  lean: -0.06,
  yaw: 0.7,
  hyaw: 0.8,
  head: 0.1,
  nhx: 130,
  nhy: 0,
  fhx: 150,
  fhy: -6,
  nax: 60,
  nay: -28,
  na: 0.1,
  fax: 366,
  fay: -44,
  fa: -0.1,
  fl: 1,
});
const SWEEP_PULL: Pose = pose({
  px: 120,
  py: -232,
  lean: 0.22,
  yaw: 1.1,
  hyaw: 0.7,
  head: 0.04,
  nhx: 160,
  nhy: 10,
  fhx: 176,
  fhy: 0,
  nax: 50,
  nay: -28,
  na: 0.1,
  fax: 214,
  fay: -96,
  fa: -0.5,
  fl: 1,
});

const MOVES = tallMoves({
  ...SINGHA_HOLDS,
  /* push kick: knee up, the whole sole pushes, the body leans back */
  teep: [
    [0.17, TEEP_UP, both],
    [0.1, TEEP_HIT, out],
    [0.16, { ...TEEP_HIT, px: 48, nax: 318, lean: -0.38 }, both],
    [0.17, TEEP_UP, both],
    [0.24, LOW, both],
  ],
  /* low kick: the shin of the front leg into the thigh */
  low: [
    [0.15, LOW_UP, both],
    [0.08, LOW_HIT, out],
    [0.13, { ...LOW_HIT, px: 142 }, both],
    [0.15, LOW_UP, both],
    [0.22, LOW, both],
  ],
  /* roundhouse: steps in, the hip turns over, the shin cuts into the ribs and the foot goes past */
  round: [
    [0.15, TURN_STEP, both],
    [0.09, TURN_UP, (t) => t],
    [0.07, ROUND_HIT, out],
    [0.14, { ...ROUND_HIT, lean: -0.3 }, both],
    [0.12, TURN_UP, both],
    [0.12, TURN_STEP, both],
    [0.22, LOW, both],
  ],
  /* head kick: the same turn, the leg rises to the head */
  high: [
    [0.15, TURN_STEP, both],
    [0.1, HIGH_UP, (t) => t],
    [0.07, HIGH_HIT, out],
    [0.13, { ...HIGH_HIT, lean: -0.54 }, both],
    [0.12, TURN_UP, both],
    [0.12, TURN_STEP, both],
    [0.22, LOW, both],
  ],
  /* sweep: hooks the front ankle with the instep, pulls it away and pushes the chest */
  sweep: [
    [0.18, SWEEP_STEP, both],
    [0.1, SWEEP_HOOK, out],
    [0.16, SWEEP_PULL, (t) => t],
    [0.14, { ...SWEEP_PULL, lean: 0.16, fax: 190, fay: -60, fa: -0.2 }, both],
    [0.3, LOW, both],
    [0.62, LOW, both],
  ],
  /* rear straight: hip and shoulder turn through the punch */
  cross: [
    [0.14, pose({ px: 30, fax: 110, yaw: 0.6 }), both],
    [0.1, CROSS_HIT, out],
    [0.1, { ...CROSS_HIT, px: 132 }, both],
    [0.28, LOW, both],
  ],
  /* uppercut with the lead hand: drops, then drives up under the chin */
  upper: [
    [
      0.17,
      pose({
        px: 110,
        py: -206,
        lean: 0.2,
        yaw: 0.7,
        head: 0,
        fhx: 96,
        fhy: 70,
        nhx: 70,
        nhy: -10,
        nax: -30,
        fax: 184,
      }),
      both,
    ],
    [0.11, UPPER_HIT, out],
    [0.12, { ...UPPER_HIT, fhy: 4 }, both],
    [0.28, LOW, both],
  ],
  /* elbow: deep step, hip and shoulder turn, the tip of the elbow slashes across the chin */
  elbow: [
    [0.2, ELBOW_BACK, both],
    [0.1, ELBOW_HIT, out],
    [0.16, { ...ELBOW_HIT, px: 184, ga: -2.6 }, both],
    [0.18, ELBOW_BACK, both],
    [0.22, LOW, both],
  ],
  /* flying knee */
  knee: [
    [0.18, KNEE_DOWN, both],
    [0.16, KNEE_UP, out],
    [0.09, KNEE_HIT, out],
    [0.12, { ...KNEE_HIT, px: 204, py: -346 }, both],
    [0.16, pose({ px: 150, py: -220, lean: 0.14, nax: 60, fax: 220 }), inn],
    [0.34, LOW, both],
  ],
  /* hit in the body */
  hurtBody: [
    [
      0.08,
      pose({
        px: -50,
        py: -228,
        lean: 0.36,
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
        py: -220,
        lean: 0.42,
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
    [0.26, pose({ px: -44, py: -232, lean: 0.16, head: 0.1, nax: -134, fax: 48 }), both],
    [0.26, LOW, both],
  ],
  /* the clinch misses: grabs the air and steps back to the stance */
  missed: [
    [
      0.16,
      pose({
        px: 50,
        py: -230,
        lean: 0.14,
        nhx: 130,
        nhy: -20,
        fhx: 150,
        fhy: -30,
        nax: -40,
        nay: -40,
        na: 0.5,
        fax: 130,
      }),
      out,
    ],
    [
      0.2,
      pose({
        px: 52,
        py: -228,
        lean: 0.16,
        nhx: 100,
        nhy: 0,
        fhx: 126,
        fhy: -16,
        nax: -40,
        nay: -40,
        na: 0.5,
        fax: 130,
      }),
      both,
    ],
    [0.34, LOW, both],
  ],
});

/* When, how far and how high each move hits. In the clinch the strikes are the three knees. */
const EXCHANGES: Record<string, Exchange> = {
  teep: { strikes: [{ at: 0.27, size: 70 }], reach: 324, does: 'pushed' },
  low: { strikes: [{ at: 0.23, size: 60 }], reach: 364, does: 'buckle', check: true },
  round: { strikes: [{ at: 0.31, size: 80 }], reach: 374, does: 'gut' },
  high: { strikes: [{ at: 0.32, size: 84 }], reach: 360, high: true },
  sweep: { strikes: [{ at: 0.28, size: 40 }], reach: 356, low: true, does: 'swept' },
  cross: { strikes: [{ at: 0.24, size: 58 }], reach: 370, high: true },
  upper: { strikes: [{ at: 0.28, size: 62 }], reach: 343 },
  elbow: { strikes: [{ at: 0.3, size: 66 }], reach: 317 },
  knee: { strikes: [{ at: 0.43, size: 80 }], reach: 347, above: true },
  clinch: {
    strikes: [
      { at: 0.64, size: 62 },
      { at: 1, size: 62 },
      { at: 1.36, size: 62 },
    ],
    hold: 'front',
    letsGo: true,
  },
  hit: { strikes: [], raito: 'kick' },
};

/* Motion trails: from and until which moment, in seconds */
const TRAILS: Record<string, [number, number]> = {
  round: [0.25, 0.5],
  high: [0.26, 0.5],
  low: [0.17, 0.4],
  elbow: [0.22, 0.44],
};

/* ---------- Introduction. mk = ceremonial headband, op = open hands. ---------- */
/* Steps into the light, the feet do not slide */
function walkPose(u: number): Pose {
  const n = gait(u);
  const f = gait(u + 0.5);
  const c = cos(TAU * u);
  return pose({
    px: 0,
    py: -284 - 3 * cos(2 * TAU * (u - 0.3)),
    lean: 0.02,
    yaw: 0.75,
    hyaw: 0.8,
    head: 0.06,
    nhx: -c * 44 - 6,
    nhy: 150,
    fhx: c * 44 + 40,
    fhy: 144,
    mk: 1,
    nax: n.d * 62,
    nay: -25 - n.h * 0.9,
    na: n.l * 0.75,
    fax: f.d * 62,
    fay: -25 - f.h * 0.9,
    fa: f.l * 0.75,
  });
}

const READY: Pose = pose({
  px: 0,
  py: -284,
  lean: 0,
  yaw: 0.7,
  hyaw: 0.75,
  head: 0.06,
  nhx: 0,
  nhy: 150,
  fhx: 56,
  fhy: 144,
  nax: -32,
  nay: -25,
  na: 0,
  fax: 32,
  fay: -25,
  fa: 0,
  mk: 1,
});
const GREET: Pose = pose({ ...READY, lean: 0.02, nhx: 84, nhy: 26, fhx: 90, fhy: 20, op: 1 });
const BOW: Pose = pose({ ...GREET, px: -6, lean: 0.34, head: 0.2, nhx: 92, nhy: 12, fhx: 98, fhy: 6 });
const WINGS_UP: Pose = pose({
  ...READY,
  px: 6,
  py: -288,
  lean: 0.1,
  yaw: 0.3,
  hyaw: 0.6,
  head: -0.04,
  nhx: -176,
  nhy: -64,
  fhx: 184,
  fhy: -70,
  nax: 34,
  nay: -176,
  na: 0.7,
  nl: 0.9,
  fax: 8,
  op: 1,
});
const WINGS_DOWN: Pose = { ...WINGS_UP, py: -280, lean: 0.16, nhx: -168, nhy: 66, fhx: 178, fhy: 60 };
const NEAR_KNEE: Pose = pose({
  ...READY,
  px: -2,
  py: -288,
  lean: -0.04,
  yaw: 0.8,
  nax: 76,
  nay: -206,
  na: 0.25,
  nl: 0.9,
  fax: 0,
});
const FAR_KNEE: Pose = pose({
  ...READY,
  px: 2,
  py: -288,
  lean: -0.04,
  yaw: 0.8,
  fax: 92,
  fay: -206,
  fa: 0.25,
  fl: 0.9,
  nax: 0,
});
const VSP = tall(pose({ mk: 1, nhx: 70, nhy: -16, fhx: 122, fhy: -30, yaw: 0.8 }));
const WALK = 1.45; // walking time in seconds
/* [start, end, pose, easing]: greets with palms together, bows, flaps the arms like a swan on one leg and walks with high knees */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [WALK - 0.02, WALK + 0.16, READY, both],
  [1.56, 1.76, GREET, both],
  [1.8, 2, BOW, both],
  [2.12, 2.3, GREET, both],
  [2.32, 2.62, WINGS_UP, both],
  [2.68, 2.9, WINGS_DOWN, both],
  [2.92, 3.16, WINGS_UP, both],
  [3.2, 3.4, WINGS_DOWN, both],
  [3.44, 3.66, NEAR_KNEE, both],
  [3.74, 3.86, READY, both],
  [3.86, 4.08, FAR_KNEE, both],
  [4.16, 4.28, READY, both],
  [4.28, 4.5, NEAR_KNEE, both],
  [4.66, 4.92, pose({ px: 0, mk: 1, nax: -80, fax: 76 }), out],
];
/* The forearms roll around each other in front of the chest during the high knees */
function rollArms(p: Pose, t: number): Pose {
  const k = seg(t, 3.4, 3.6) * (1 - seg(t, 4.5, 4.7));
  if (!k) return p;
  const a = (t - 3.4) * 9;
  return {
    ...p,
    nhx: lerp(p.nhx, 86 + 26 * cos(a), k),
    nhy: lerp(p.nhy, 18 + 30 * sin(a), k),
    fhx: lerp(p.fhx, 96 - 26 * cos(a), k),
    fhy: lerp(p.fhy, 12 - 30 * sin(a), k),
  };
}

const BRAID_FLOOR = -6; // lowest height of the braid
/* Root of the braid at the back of the crown */
const braidAt = (s: Solved, x = -32, y = -84) => {
  const c = cos(s.ha);
  const n = sin(s.ha);
  return pt(s.head.x + x * c - y * n, s.head.y + x * n + y * c);
};

export class Singha extends Rival {
  readonly exchanges = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#c9f2d8', '#3fa67c', '#12473c', '#0a2c2880'] as const;
  private chest = new Path2D(); // outline of the chest, the shoulder is joined to it
  private lag = pt(0, 0); // the braid follows the head a little behind
  private clock = 0;

  constructor() {
    super(KB, tall(LOW), MOVES, GAP);
  }

  /* kw = elbow strike with the near arm: the elbow leads and the forearm folds back. ex, ey = direction of the upper arm, ga = of the forearm. */
  solveAt(p: Pose, time: number, idle = 1): Solved {
    const s = solve(KB, { ...p, kw: 0 }, time + 2, idle);
    s.time = time;
    if (p.kw) {
      const l = Math.hypot(p.ex, p.ey) || 1;
      const elbow = pt(s.ns.x + (p.ex / l) * KB.upper, s.ns.y + (p.ey / l) * KB.upper);
      s.ne = mix(s.ne, elbow, p.kw);
      s.nw = mix(s.nw, pt(elbow.x + cos(p.ga) * KB.fore, elbow.y + sin(p.ga) * KB.fore), p.kw);
    }
    return s;
  }

  /* Light bounce on the front foot while waiting */
  protected posture(p: Pose, dt: number): Pose {
    this.clock += dt;
    if (this.move || this.stride) return super.posture(p, dt);
    return {
      ...p,
      fay: p.fay - Math.max(0, sin(this.clock * 4.4)) * 10,
      py: p.py - Math.abs(sin(this.clock * 2.2)) * 4,
    };
  }

  entrance(t: number) {
    const u = (Math.min(t, WALK) / WALK) * 1.5;
    const shown = SHOW.reduce((p, [a, b, to, ease]) => blend(p, to, seg(t, a, b, ease)), walkPose(u));
    return { pose: tall(rollArms(shown, t)), x: (1.5 - u) * 206.7 + 14 };
  }

  /* Where the strike lands: sole, shin, elbow tip, knee or fist. In straight kicks the shin hits and the foot goes past. */
  hitPoint(s: Solved): Pt {
    const nearShin = mix(s.nk, s.na, 0.55);
    const nearKnee = pt(s.nk.x + 16, s.nk.y - 18);
    switch (this.move) {
      case 'teep':
        return pt(s.na.x + 32, s.na.y - 6);
      case 'round':
        return nearShin;
      case 'high':
        return nearShin;
      case 'low':
        return mix(s.fk, s.fa, 0.55);
      case 'sweep':
        return pt(s.fa.x - 4, s.fa.y + 4);
      case 'elbow':
        return pt(s.ne.x + 20, s.ne.y - 4);
      case 'cross':
        return pt(s.nw.x + 36, s.nw.y);
      case 'upper':
        return pt(s.fw.x + 12, s.fw.y - 34);
      case 'clinch':
        return this.mt > 0.9 && this.mt < 1.2 ? pt(s.fk.x + 14, s.fk.y - 16) : nearKnee; // the second knee is the far one
      default:
        return nearKnee;
    }
  }

  /* The braid trails behind the head */
  protected cloth(s: Solved) {
    const root = braidAt(s);
    if (Math.hypot(this.lag.x - root.x, this.lag.y - root.y) > 170) this.lag = root;
    this.lag = mix(this.lag, root, 0.0835);
  }

  /* ---------- Body parts. The torso uses RaitoZ's height, like the sample. ---------- */
  /* Lean bare arm, rope around the forearm and the fist */
  private arm(s: Pt, e: Pt, w: Pt, c: Tones, r: Tones, palm: boolean, open: boolean) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const u = Math.atan2(e.y - s.y, e.x - s.x);
    const a = mix(e, w, 0.46);
    this.limb(
      [
        [s, 34],
        [mix(s, e, 0.34), 29],
        [mix(s, e, 0.58), 27],
        [e, 20],
        [mix(e, w, 0.28), 23],
        [mix(e, w, 0.75), 16],
        [w, 13],
      ],
      c,
    );
    this.at(mix(s, e, 0.5), u, () => {
      this.line(c.lo, 2.8, [-16, 8], [6, 20, 30, 8]);
      this.line(c.lo, 2.6, [-22, -20], [-6, -4, -20, 16]);
      this.line(c.hi, 2.6, [-4, -18], [12, -20, 26, -12]);
    });
    this.at(mix(e, w, 0.24), d, () => this.line(c.lo, 2.4, [-16, 7], [4, 14, 20, 6]));
    open ? this.grab(w, d, r, palm) : this.fist(w, d, r, palm);
    this.limb(
      [
        [a, 20, 1],
        [w, 15.5],
      ],
      r,
    );
    const l = Math.hypot(w.x - a.x, w.y - a.y);
    this.at(a, d, () => {
      for (let i = 0; i < 5; i++)
        this.line(r.lo, 2, [4 + i * l * 0.2, -18 + i], [1 + i * l * 0.2, 0, 6 + i * l * 0.2, 18 - i]);
      this.line(REDB, 5, [1, -18], [-3, 0, 1, 18]);
    });
  }

  /* Armband on the near upper arm */
  private armband(s: Solved) {
    const q = mix(s.ns, s.ne, 0.52);
    const u = Math.atan2(s.ne.y - s.ns.y, s.ne.x - s.ns.x);
    const w = sin(s.time * 3) * 3;
    this.at(q, u, () => {
      for (const [y, l] of [
        [-26, 30],
        [-22, 22],
      ])
        this.shape(
          new Path2D(
            `M-3,${y} Q${-8 + w},${y - l * 0.5} ${-12 + w},${y - l} L${-3 + w},${y - l - 2} Q${2 + w},${y - l * 0.5} 5,${y} Z`,
          ),
          { lo: REDB },
          () => {},
          4,
        );
      this.shape(
        new Path2D('M-8,-29 Q-4,0 -8,28 L7,27 Q11,0 7,-28 Z'),
        { lo: REDB },
        () => {
          this.line(GOLD, 3.6, [-1, -30], [3, 0, -1, 30]);
          this.line('#7d121d', 2, [-7, -28], [-3, 0, -7, 28]);
        },
        5,
      );
    });
  }

  /* Removes the outline between the near shoulder and the chest */
  private join(s: Solved) {
    const g = this.g;
    const S = s.ns;
    const an = Math.atan2(s.ne.y - S.y, s.ne.x - S.x);
    const R = 33;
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
    cap(v, S, 34, j, 29);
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

  /* Bare leg: hard calf and shin. kick = stretched foot, sole towards the viewer. */
  private leg(h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones, kick = false) {
    const d = Math.atan2(a.y - k.y, a.x - k.x);
    const u = Math.atan2(k.y - h.y, k.x - h.x);
    this.limb(
      [
        [h, 37],
        [mix(h, k, 0.5), 33],
        [k, 22],
        [mix(k, a, 0.3), 25],
        [mix(k, a, 0.7), 16],
        [a, 13],
      ],
      c,
    );
    this.at(mix(h, k, 0.72), u, () => {
      this.line(c.lo, 2.6, [-14, 10], [8, 18, 24, 2]);
      this.line(c.hi, 2.6, [-20, -20], [4, -20, 20, -12]);
    });
    this.at(k, u, () => this.line(c.lo, 2.4, [-6, -10], [6, -2, -2, 10]));
    this.at(mix(k, a, 0.32), d, () => {
      this.line(c.lo, 2.4, [-20, 10], [6, 16, 34, 5]);
      this.line(c.hi, 2.4, [-16, -13], [14, -13, 40, -8]);
    });
    if (kick) this.kickFoot(a, d, c, 'top');
    else this.foot(a, ang, len, c);
    this.ankle(k, a, 13, c);
  }

  /* Wide silk leg with a gold hem and a slit on the side */
  private shorts(s: Solved, h: Pt, k: Pt, c: Tones) {
    const w = pt(s.pel.x + sin(s.ln) * 14, s.pel.y - cos(s.ln) * 14);
    const e = mix(h, k, 0.56);
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    const f = sin(s.time * 2.1);
    this.limb(
      [
        [w, 40],
        [h, 41],
        [e, 49 + f, 1],
      ],
      c,
    );
    this.at(e, d, () => {
      this.line(GOLDLO, 13, [-9, -45], [-2, 0, -9, 45]);
      this.line(GOLD, 8, [-9, -45], [-2, 0, -9, 45]);
      this.line(REDB, 3, [-21, -42], [-15, 0, -21, 42]);
      this.line(c.lo, 2.6, [-58, 10], [-40, 16, -26, 9]);
      this.line(c.lo, 2.4, [-46, -12], [-34, -8, -26, -14]);
    });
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
        { lo: GOLDLO },
        () => {
          this.line(GOLD, 17, [-wa - 4, -7], [0, 5, wa + 8, -7]);
          this.line(REDB, 4, [-wa - 9, 3], [0, 15, wa + 9, 3]);
          if (!back)
            for (let i = -3; i < 4; i++)
              this.line(
                REDB,
                3,
                [wx + i * 13 - 3, -9 + 2 - Math.abs(i) * 1.2],
                [wx + i * 13, -3 - Math.abs(i) * 1.2, wx + i * 13 + 3, -9 + 2 - Math.abs(i) * 1.2],
              );
        },
        6,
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

  /* Ceremonial headband, worn only before the fight */
  private mongkon() {
    const g = this.g;
    const L = (c: string, w: number, d: string) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.stroke(new Path2D(d));
    };
    const b = 'M-37,-58 C-26,-71 14,-80 41,-73';
    const t = 'M-37,-58 C-48,-54 -58,-46 -66,-30';
    const u = 'M-38,-58 C-46,-48 -52,-38 -55,-20';
    for (const q of [t, u, b]) {
      L(INK, 17, q);
      L(REDB, 10, q);
    }
    g.setLineDash([5, 7]);
    g.lineCap = 'butt';
    for (const q of [t, u, b]) {
      g.strokeStyle = GOLD;
      g.lineWidth = 10;
      g.stroke(new Path2D(q));
    }
    g.setLineDash([]);
    for (const [x, y] of [
      [-67, -28],
      [-56, -17],
    ]) {
      g.fillStyle = INK;
      g.beginPath();
      g.arc(x, y, 9, 0, TAU);
      g.fill();
      g.fillStyle = GOLD;
      g.beginPath();
      g.arc(x, y, 5.5, 0, TAU);
      g.fill();
    }
  }

  /* Side profile when the back turns to the viewer */
  private profile(s: Solved) {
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
      const HD = '#131017';
      const BR = '#5e2f1a';
      this.shape(
        new Path2D(
          'M32,-76 C36,-69 37,-61 36,-54 C36,-50 33,-48 34,-45 C37,-41 43,-36 46,-31 C48,-26 42,-25 37,-25 C37,-23 42,-21 42,-18 C41,-16 38,-15 37,-14 C41,-13 41,-9 37,-7 C36,-5 38,-2 38,2 C38,8 32,11 25,10 C15,9 5,4 -3,-4 C-7,-9 -9,-14 -10,-19 L-25,-27 C-36,-40 -40,-56 -37,-69 C-32,-102 18,-110 32,-76 Z',
        ),
        KSK,
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,20 L-50,20 Z');
          F(HD + '2e', 'M26,-88 C12,-80 4,-68 2,-50 L-9,-28 L-16,-22 L-50,-18 L-50,-112 L26,-112 Z');
          F(KSK.lo + 'b0', 'M-34,-26 L-10,-24 C-4,-14 4,-6 14,-2 C22,1 30,2 40,2 L40,16 L-34,16 Z');
          F(KSK.hi, 'M-10,-94 C6,-100 20,-92 27,-79 C16,-87 2,-90 -14,-86 Z');
          F(KSK.hi, 'M22,-71 C28,-71 33,-67 34,-60 L33,-55 C29,-58 25,-58 20,-56 Z');
          F(KSK.hi, 'M12,-34 C18,-29 26,-28 31,-32 C28,-37 20,-39 12,-34 Z');
          F(KSK.hi, 'M35,-44 C38,-40 42,-36 44,-32 C41,-32 37,-36 34,-41 Z');
        },
        6,
      );
      F('#fbf0e0', 'M19,-43 C23,-47 29,-47 32,-45 C32,-42 31,-40 29,-39.500 C25,-39 21,-40.500 19,-43 Z');
      g.fillStyle = '#22120a';
      g.beginPath();
      g.ellipse(29, -43, 2.4, 3.2, 0, 0, TAU);
      g.fill();
      L(INK, 2.6, 'M17,-42.500 C22,-48.500 29,-48.500 33,-46');
      F(HD, 'M15,-50 C21,-56.500 29,-57 36,-53.500 L35,-49.500 C29,-52.500 22,-52 16,-47.500 Z');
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
      const BR = '#5e2f1a';
      const W2 = '#8f542f';
      const HD = '#131017';
      // head as one shape: shaved scalp, high cheekbones, lean jaw
      this.shape(
        new Path2D(
          'M39,-62 C42,-82 31,-98 6,-99 C-20,-100 -37,-84 -38,-62 C-38,-48 -34,-36 -28,-27 L-13,-18 C-11,-9 -5,-2 3,4 C11,10 19,14 27,14 C35,14 39,8 41,-1 C43,-10 42,-19 42,-27 C44,-34 42,-38 39,-42 C41,-47 41,-54 39,-62 Z',
        ),
        KSK,
        () => {
          F(KSK.mid, 'M-50,-114 L60,-114 L60,24 L-50,24 Z');
          F(KSK.lo + '60', 'M-44,-100 C-30,-78 -32,-50 -20,-26 L-50,-20 Z');
          F(HD + '2e', 'M34,-88 C20,-82 8,-74 3,-60 L0,-46 L-8,-36 L-14,-26 L-50,-18 L-50,-112 L34,-112 Z');
          F(KSK.lo + 'b0', 'M-36,-26 L-13,-24 C-7,-12 1,-2 12,4 C20,8 27,9 39,8 L40,22 L-36,22 Z');
          F(KSK.lo + '90', 'M4,-26 C10,-18 12,-8 10,1 L2,-4 L-8,-16 Z');
          F(KSK.hi, 'M4,-92 C18,-94 30,-86 35,-74 C24,-82 12,-84 -2,-84 Z');
          F(KSK.hi, 'M15,-69 C22,-73 31,-72 37,-67 L37,-59 C29,-63 21,-64 13,-61 Z');
          F(KSK.hi, 'M4,-34 C10,-27 18,-26 23,-31 C20,-37 11,-39 4,-34 Z');
          F(KSK.hi, 'M36,-37 C40,-36 43,-32 42,-27 C38,-28 36,-32 36,-37 Z');
          F(KSK.hi, 'M19,5 C23,1 31,1 35,5 C32,9 22,9 19,5 Z');
        },
        6,
      );
      F(KSK.lo, 'M-24,-28 C-19,-32 -14,-31 -11,-28 L-9,-15 L-12,-6 L-20,-9 Z');
      if (pain) {
        L(INK, 2.6, 'M7,-42 C11,-38.500 17,-38.500 22,-42');
        L(INK, 2.4, 'M30,-42 C33,-38.500 37,-38.500 40,-42');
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
          F('#fbf0e0', d);
          g.fillStyle = '#22120a';
          g.beginPath();
          g.arc(x, y, q, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1.1, y - 1.3, 0.9, 0, TAU);
          g.fill();
          g.restore();
        };
        eye('M7,-42.500 C11,-46.500 18,-46 22.500,-41 C18,-38.500 11,-39 7,-42.500 Z', 16, -42.5, 3.2);
        eye(
          'M30.500,-41 C33,-45.500 37.500,-46 40,-42.500 C38,-39 33.500,-38.500 30.500,-41 Z',
          35.5,
          -42.5,
          2.9,
        );
        L(INK, 2.7, 'M6,-43 C10,-47.500 18.500,-47 23,-41');
        L(INK, 2.5, 'M30,-41 C32.500,-46.500 38,-47 41,-43');
        L(W2, 1.4, 'M9,-37 C14,-35 18,-35.500 21,-37.500');
        L('#4e1d15', 2.4, 'M17,-8 C22,-10 26,-10.300 28.500,-9.500 C31,-10.300 35,-10 38,-8.500');
        L(W2, 1.6, 'M23,-2.500 C26,-1.500 31,-1.500 34,-3');
      }
      F(HD, 'M3,-50 C9,-57 18,-57 25.500,-49.500 L24,-46 C17,-51 10,-51 4,-47 Z');
      F(HD, 'M29.500,-49 C33.500,-55.500 39,-56.500 43.500,-52 L42,-48.500 C38,-51 34,-50 31,-46 Z');
      L(KSK.hi, 2.4, 'M14,-57 L18,-48'); // old scar through the eyebrow
      L(W2, 1.7, 'M11,-22 C8,-17 8,-11 11,-6');
      F(
        KSK.lo + '80',
        'M25,-45 C24,-38 21.500,-33 19.500,-29 C21,-25 26,-24.500 28,-25 C26,-31 27,-37 26.500,-44 Z',
      );
      F(KSK.hi, 'M28,-44 C28,-38 31.500,-33 32,-30 C31,-28 29,-28.500 28,-30 C27,-35 27,-40 27,-44 Z');
      L(BR, 1.9, 'M28.500,-43 C29,-38 33,-33 34.500,-29.500 C35.500,-26 33,-24.800 30.500,-25.200');
      L(BR, 1.8, 'M21,-30.500 C18,-28 18.500,-24.800 22,-24.400 C24.500,-25.400 28,-24.200 30.500,-25.200');
      // ear grows from the cheek
      F(KSK.lo, 'M-8,-53 C-16,-58 -23,-52 -21,-42 C-20,-33 -16,-25 -10,-23 Z');
      F(KSK.mid, 'M-2,-50 C-7,-57 -18,-55 -17.500,-44 C-17,-35 -13,-27 -8,-26 C-3,-26 -2,-30 1,-35 L3,-44 Z');
      F(KSK.hi, 'M-5,-52 C-11,-55 -16,-51 -15.500,-44 C-14,-49 -10,-51 -5,-50 Z');
      L(
        BR,
        2.1,
        'M-3,-51 C-8,-57 -18.500,-55 -18,-44 C-17.500,-34 -13,-26 -8,-25.500 C-5,-25.500 -4,-28 -3,-31',
      );
      L(BR, 1.6, 'M-6,-47 C-12,-50 -14.500,-44 -11,-37.500 C-9,-39 -7,-37 -9,-32');
      if (s.p.mk > 0.5) this.mongkon();
    });
  }

  /* Long braid from the back of the crown. live = swings with the head. */
  private braid(s: Solved, live: boolean) {
    const c = cos(s.ha);
    const n = sin(s.ha);
    const R = (x: number, y: number) => pt(s.head.x + x * c - y * n, s.head.y + x * n + y * c);
    const a = R(-32, -84);
    const HD = '#131017';
    const pts = [a];
    const dx = live ? Math.max(-70, Math.min(70, (this.lag.x - a.x) * 0.9)) : 0;
    const dy = live ? Math.max(-90, Math.min(30, (this.lag.y - a.y) * 0.9)) : 0;
    const b = R(-58, -82);
    const away = Math.max(-1, Math.min(1, n * 3));
    for (let i = 1; i <= 9; i++) {
      const t = i / 9;
      const w = sin(s.time * 2.6 - i * 0.5) * 4 * t;
      const x = lerp(lerp(a.x, b.x, Math.min(1, t * 2.2)), b.x - 6 + dx, t * t) + w;
      const y =
        a.y +
        (b.y - a.y) * Math.min(1, t * 2) +
        Math.max(0, t - 0.08) * 150 * (1 - Math.min(0.7, Math.hypot(dx, dy) / 160)) +
        dy * t;
      const below = Math.max(0, y - BRAID_FLOOR); // on the floor the rest of the braid lies away from the head
      pts.push(pt(x + below * away, y - below));
    }
    for (let i = pts.length - 1; i > 0; i--) {
      const p = pts[i];
      const q = pts[i - 1];
      const an = Math.atan2(p.y - q.y, p.x - q.x);
      const z = i === 9 ? 0.55 : 1 - 0.03 * i;
      this.at(
        mix(p, q, 0.35),
        an,
        () => {
          this.shape(
            new Path2D('M-13,0 C-12,-10 -2,-13 8,-9 C13,-6 14,-2 13,0 C14,3 12,8 7,10 C-2,13 -12,10 -13,0 Z'),
            { lo: HD },
            () => {
              this.line('#4e4954', 2.2, [-8, -5], [0, -9, 8, -3]);
              this.line('#37323d', 2, [-9, 3], [0, 7, 9, 2]);
            },
            5,
          );
        },
        z,
        z,
      );
    }
    const k = pts[8];
    const l = pts[7];
    this.at(k, Math.atan2(k.y - l.y, k.x - l.x), () => {
      this.shape(
        new Path2D('M-5,-9 L5,-8 L5,8 L-5,9 Z'),
        { lo: REDB },
        () => this.line(GOLD, 2.6, [0, -9], [0, 9]),
        4,
      );
    });
    this.at(mix(a, b, 0.2), Math.atan2(b.y - a.y, b.x - a.x), () =>
      this.shape(
        new Path2D('M-8,-12 Q0,-15 7,-10 L7,10 Q0,15 -8,12 Z'),
        { lo: REDB },
        () => {
          this.line(GOLD, 3, [-1, -13], [2, 0, -1, 13]);
        },
        5,
      ),
    );
  }

  /* Arc of the kick or the elbow */
  drawTrail(g: Ctx, s: Solved) {
    const m = this.move;
    const t = this.mt;
    const S = m ? TRAILS[m] : null;
    if (!S || t < S[0] || t > S[1]) return;
    const k = (t - S[0]) / (S[1] - S[0]);
    const el = m === 'elbow';
    const c = el ? s.ns : m === 'low' ? s.fh : s.nh;
    const e = el ? s.ne : m === 'low' ? s.fa : s.na;
    const R = Math.hypot(e.x - c.x, e.y - c.y) + (el ? 22 : 34);
    const a = Math.atan2(e.y - c.y, e.x - c.x);
    const b = (el ? 1.7 : 1.8) * (1 - k * 0.5);
    const q = new Path2D();
    q.ellipse(c.x, c.y, R, R * 0.34, a + 0.06, 0.05, b);
    q.ellipse(
      c.x - 8,
      c.y - 3,
      R - (el ? 20 : 34),
      Math.max(3, R * 0.34 - (el ? 12 : 20)),
      a + 0.06,
      b,
      0.08,
      true,
    );
    q.closePath();
    g.globalAlpha = 0.75 * (1 - k);
    g.fillStyle = '#fff4dd';
    g.fill(q);
    g.globalAlpha = 1;
  }

  /* ---------- Whole figure ---------- */
  private isOpen(s: Solved) {
    return s.p.op > 0.5 || s.p.gn > 0.5;
  }

  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, KSKF, ROPEF, true, this.isOpen(s));
  }

  protected forearm(s: Solved) {
    const start = mix(s.ne, s.nw, 0.46);
    const d = Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x);
    this.limb(
      [
        [s.ne, 20],
        [mix(s.ne, s.nw, 0.28), 23],
        [mix(s.ne, s.nw, 0.75), 16],
        [s.nw, 13],
      ],
      KSK,
    );
    this.fist(s.nw, d, ROPE, false);
    this.limb(
      [
        [start, 20, 1],
        [s.nw, 15.5],
      ],
      ROPE,
    );
  }

  private shadow(s: Solved) {
    const g = this.g;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x, 2, 156, 16, 0, 0, TAU);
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

  private trunk(s: Solved) {
    const back = s.p.hyaw > 1.85; // the back is towards the viewer
    this.leg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KSKF);
    this.shorts(s, s.fh, s.fk, SHOF);
    this.leg(s.nh, s.nk, s.na, s.p.na, s.p.nl, KSK, back);
    this.shorts(s, s.nh, s.nk, SHO);
    if (!back) this.braid(s, s.p.mk < 0.5);
    this.torso(s);
    if (back) this.braid(s, true);
    if (s.p.yaw > 1.75) this.profile(s);
    else this.head(s);
  }

  private nearArm(s: Solved) {
    this.arm(s.ns, s.ne, s.nw, KSK, ROPE, false, this.isOpen(s));
    this.join(s);
    this.armband(s);
  }

  protected paint(s: Solved) {
    this.shadow(s);
    this.farArm(s);
    this.trunk(s);
    this.nearArm(s);
  }

  /* In the clinch the far arm goes behind RaitoZ's neck */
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
