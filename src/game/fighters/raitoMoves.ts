/* RaitoZ's measurements, poses and moves. */
import { PLAIN, both, inn, out } from './Fighter';
import type { Body, Keyframe, Pose } from './Fighter';

/* ---------- Measurements, poses and moves ---------- */
/* Holds: both fighters move together */
export type Grip = 'throw' | 'lock' | 'wrestle' | 'choke';
/* The opponents' holds on RaitoZ */
export type KarhuGrip = 'reverseLift' | 'slam' | 'suplex' | 'pin';
export type AoiGrip = 'outerReap' | 'shoulderThrow' | 'armlock' | 'circleThrow';
export type SinghaGrip = 'clinch';
export type CobraGrip = 'takedown' | 'armBar' | 'keyLock' | 'triangle' | 'rearChoke' | 'ankleLock';
export type IwaoGrip = 'lift';
export type RivalGrip = KarhuGrip | AoiGrip | SinghaGrip | CobraGrip | IwaoGrip;
export type RaitoHeld = `held-${RivalGrip}`;
export type RaitoMove =
  | 'punch'
  | 'hook'
  | 'kick'
  | 'legkick'
  | 'side'
  | 'round'
  | 'jump'
  | Grip
  | 'tough'
  | 'leap'
  | 'hurtHead'
  | 'hurtBody'
  | 'gut'
  | 'gutFar'
  | 'pushed'
  | RaitoHeld
  | 'buckle'
  | 'swept'
  | 'rapid'
  | 'clawed'
  | 'reeled'
  | 'slapped'
  | 'flung'
  | 'stumble'
  | 'staggered'
  | 'chopped'
  | 'tripped'
  | 'guess'
  | 'fall';
export const B: Body = {
  torso: 165,
  chest: 142,
  sw: 64,
  sd: 42,
  hw: 30,
  thigh: 132,
  shin: 126,
  upper: 90,
  fore: 84,
};

export const STANCE: Pose = {
  px: -8,
  py: -236,
  lean: 0.1,
  yaw: 0.72,
  hyaw: 0.8,
  head: 0.02,
  nhx: 46,
  nhy: 12,
  fhx: 130,
  fhy: -22,
  nax: -112,
  nay: -38,
  na: 0.38,
  nl: 1,
  fax: 92,
  fay: -25,
  fa: 0,
  fl: 1,
  ...PLAIN,
};
export const P = (o: Partial<Pose>): Pose => ({ ...STANCE, ...o });
/* Player's crouch, held as long as the key is down */
export const CROUCH = P({ px: -34, py: -158, lean: 0.72, head: -0.1, nhx: 62, nhy: -26, fhx: 98, fhy: -46 });
/* Walking: length of a full step and speeds, units per second */
export const STEP = 80;
export const FORWARD = 300;
export const BACK = 250;
export const AIR = 330;
export const TAKE_OFF = 0.09;
export const LANDING = 0.51; // the feet are off the floor between these times of the jump

/* Blocking, held as long as the key is down. The arms go where the blow is coming from.
   leg = Thai shin check: the front knee rises towards the elbow, the shin meets the kick and the hands stay up.
   shin = the same lower, against a kick along the floor. */
export type Threat = 'leg' | 'shin' | 'low' | 'body' | 'head' | 'above';
export const GUARDS: Record<Threat, Pose> = {
  leg: P({
    px: -66,
    py: -240,
    lean: 0.02,
    head: 0.04,
    nhx: 62,
    nhy: -38,
    fhx: 92,
    fhy: -52,
    nay: -30,
    na: 0.16,
    fax: 84,
    fay: -160,
    fa: 0.3,
    fl: 0.9,
  }),
  shin: P({
    px: -62,
    py: -232,
    lean: 0.06,
    nhx: 62,
    nhy: -38,
    fhx: 92,
    fhy: -52,
    nay: -30,
    na: 0.16,
    fax: 92,
    fay: -74,
    fa: 0.2,
    fl: 0.9,
  }),
  low: P({ px: -4, lean: 0.13, nhx: 80, nhy: 68, fhx: 100, fhy: 60 }),
  body: P({ px: 2, lean: 0.1, nhx: 80, nhy: -4, fhx: 98, fhy: -22 }),
  head: P({ px: 2, lean: 0.08, nhx: 66, nhy: -74, fhx: 84, fhy: -96 }),
  above: P({ px: -2, py: -214, lean: 0.04, head: -0.14, nhx: 58, nhy: -112, fhx: 84, fhy: -104 }),
}; // arms crossed above the head

/* ---------- Strikes ---------- */
const PUNCH: Keyframe[] = [
  // straight right to the chin
  [
    0.1,
    P({ px: 8, py: -230, lean: 0.04, yaw: 0.5, hyaw: 0.65, nhx: -6, nhy: 22, fhx: 116, fax: 128, fay: -44 }),
    both,
  ],
  [
    0.085,
    P({
      px: 112,
      py: -236,
      lean: 0.2,
      yaw: 1.95,
      hyaw: 1.5,
      head: -0.06,
      nhx: 196,
      nhy: -68,
      fhx: 46,
      fhy: -16,
      nax: -40,
      nay: -46,
      na: 0.62,
      fax: 166,
    }),
    out,
  ],
  [
    0.13,
    P({
      px: 115,
      py: -235,
      lean: 0.21,
      yaw: 2,
      hyaw: 1.52,
      head: -0.06,
      nhx: 198,
      nhy: -68,
      fhx: 44,
      fhy: -16,
      nax: -40,
      nay: -46,
      na: 0.62,
      fax: 166,
    }),
    both,
  ],
  [
    0.16,
    P({
      px: 40,
      py: -230,
      lean: 0.14,
      yaw: 1.3,
      hyaw: 1.1,
      nhx: 96,
      nhy: -2,
      fhx: 96,
      fhy: -28,
      nax: -80,
      nay: -46,
      na: 0.48,
      fax: 120,
      fay: -38,
    }),
    both,
  ],
  [0.18, STANCE, both],
];
const HOOK: Keyframe[] = [
  // left hook: elbow, forearm and fist swing on the same level with the hip
  [
    0.14,
    P({
      px: 44,
      py: -220,
      lean: 0.1,
      yaw: 1.1,
      hyaw: 1,
      nhx: 44,
      nhy: -4,
      kw: 0.45,
      ex: 10,
      ey: 10,
      gx: 62,
      gy: -6,
      fhx: 92,
      fhy: 0,
      nax: -60,
      nay: -42,
      na: 0.5,
      fax: 150,
      fay: -36,
    }),
    both,
  ],
  [
    0.07,
    P({
      px: 96,
      py: -238,
      lean: 0.08,
      yaw: 0.6,
      hyaw: 0.7,
      head: 0.03,
      nhx: 14,
      nhy: -20,
      kw: 1,
      ex: 34,
      ey: -28,
      gx: 66,
      gy: -4,
      fhx: 110,
      fhy: -20,
      nax: -34,
      nay: -38,
      na: 0.4,
      fax: 168,
      fay: -36,
      fa: 0.15,
      fl: 0.8,
    }),
    (t) => t,
  ],
  [
    0.06,
    P({
      px: 144,
      py: -250,
      lean: 0.11,
      yaw: 0.12,
      hyaw: 0.35,
      head: 0.04,
      nhx: -8,
      nhy: -30,
      kw: 1,
      ex: 52,
      ey: -42,
      gx: 62,
      gy: -5,
      fhx: 130,
      fhy: -30,
      nax: -6,
      nay: -34,
      na: 0.3,
      fax: 200,
      fay: -36,
      fa: 0.3,
      fl: 0.6,
    }),
    out,
  ],
  [
    0.11,
    P({
      px: 150,
      py: -250,
      lean: 0.12,
      yaw: -0.1,
      hyaw: 0.2,
      head: 0.06,
      nhx: -16,
      nhy: -32,
      kw: 1,
      ex: 57,
      ey: -42,
      gx: 48,
      gy: -4,
      fhx: 130,
      fhy: -30,
      nax: -4,
      nay: -34,
      na: 0.3,
      fax: 200,
      fay: -36,
      fa: 0.3,
      fl: 0.5,
    }),
    (t) => t,
  ],
  [
    0.15,
    P({
      px: 66,
      py: -230,
      lean: 0.1,
      yaw: 0.65,
      hyaw: 0.7,
      nhx: 30,
      nhy: -10,
      kw: 0.4,
      ex: 30,
      ey: 30,
      gx: 56,
      gy: -24,
      fhx: 116,
      fhy: -20,
      nax: -50,
      nay: -42,
      na: 0.4,
      fax: 150,
      fay: -37,
      fa: 0.1,
    }),
    both,
  ],
  [0.2, STANCE, both],
];
/* On screen the near leg is RaitoZ's right: side and round kick. The far one is his left: front and jump kick. bk = back to the viewer, head in profile */
const LF = (q: Partial<Pose>) => P({ yaw: 0.8, hyaw: 0.7, nl: 0.9, fl: 0.8, ...q });
const FRONT: Keyframe[] = [
  // knee up, the hip pushes, hits with the ball of the foot, toes up
  [
    0.17,
    LF({
      px: 44,
      py: -250,
      lean: -0.1,
      head: 0.08,
      nhx: 18,
      nhy: 40,
      fhx: 92,
      fhy: 4,
      fax: 160,
      fay: -206,
      fa: -0.35,
      nax: 16,
      nay: -30,
      na: 0.2,
    }),
    both,
  ],
  [
    0.085,
    LF({
      px: 54,
      py: -256,
      lean: -0.3,
      head: 0.18,
      nhx: 8,
      nhy: 48,
      fhx: 64,
      fhy: 58,
      fax: 326,
      fay: -330,
      fa: -1.72,
      fl: 0.7,
      nax: 14,
      nay: -32,
      na: 0.2,
    }),
    out,
  ],
  [
    0.12,
    LF({
      px: 55,
      py: -256,
      lean: -0.32,
      head: 0.18,
      nhx: 8,
      nhy: 48,
      fhx: 64,
      fhy: 58,
      fax: 328,
      fay: -331,
      fa: -1.72,
      fl: 0.7,
      nax: 14,
      nay: -32,
      na: 0.2,
    }),
    both,
  ],
  [
    0.14,
    LF({
      px: 46,
      py: -250,
      lean: -0.1,
      head: 0.08,
      nhx: 18,
      nhy: 40,
      fhx: 92,
      fhy: 4,
      fax: 168,
      fay: -204,
      fa: -0.35,
      nax: 24,
      nay: -30,
      na: 0.2,
    }),
    both,
  ],
  [0.14, P({ px: 30, py: -236, nax: -40, nay: -36, na: 0.3, fax: 130, fay: -32 }), both],
  [0.2, STANCE, both],
];
const ST = P({
  px: 36,
  py: -246,
  lean: 0.02,
  yaw: 1.95,
  hyaw: 1.9,
  head: 0.03,
  nhx: 44,
  nhy: 34,
  fhx: 66,
  fhy: -2,
  nax: 30,
  nay: -108,
  na: 0.3,
  nl: 0.8,
  fax: 56,
  fay: -27,
  fa: 0.05,
  fl: -0.4,
  bk: 1,
}); // the turn: head and eyes lead
const SC = P({
  px: 36,
  py: -280,
  lean: -0.34,
  yaw: 2.7,
  hyaw: 2.7,
  head: 0.12,
  nhx: 60,
  nhy: 46,
  fhx: 40,
  fhy: -20,
  nax: 168,
  nay: -286,
  na: 0,
  fax: 26,
  fay: -26,
  fa: 0,
  fl: -0.9,
  bk: 1,
});
const SK = P({
  px: 42,
  py: -303,
  lean: -0.76,
  yaw: 2.35,
  hyaw: 2.95,
  head: 0.34,
  nhx: 96,
  nhy: 40,
  fhx: 30,
  fhy: -20,
  nax: 330,
  nay: -312,
  na: 0,
  fax: 26,
  fay: -26,
  fa: 0,
  fl: -1,
  bk: 1,
});
/* side kick: body sideways, leg and foot level, heel first */
const SIDE: Keyframe[] = [
  [0.13, ST, both],
  [0.14, SC, both],
  [0.08, SK, out],
  [0.19, { ...SK, lean: -0.78 }, both],
  [0.15, SC, both],
  [0.13, ST, both],
  [0.2, STANCE, both],
];
const RC = P({
  px: 56,
  py: -256,
  lean: -0.02,
  yaw: 1.6,
  hyaw: 1.7,
  head: 0.06,
  nhx: 10,
  nhy: 60,
  fhx: 84,
  fhy: 4,
  fk: 0.75,
  ta: 1.35,
  te: -0.35,
  sa: 2.75,
  se: -0.5,
  nax: -20,
  nay: -110,
  na: 0.9,
  nl: 0.8,
  fax: 96,
  fay: -28,
  fa: 0.12,
  fl: 0.35,
  bk: 1,
});
const RM = P({
  px: 88,
  py: -272,
  lean: -0.18,
  yaw: 2.05,
  hyaw: 2.2,
  head: 0.14,
  nhx: -2,
  nhy: 80,
  fhx: 66,
  fhy: 0,
  fk: 1,
  ta: 1.0,
  te: 0.25,
  sa: 2.45,
  se: -0.25,
  nax: 30,
  nay: -250,
  fax: 116,
  fay: -27,
  fa: 0.05,
  fl: -0.3,
  bk: 1,
});
const RS = P({
  px: 110,
  py: -282,
  lean: -0.32,
  yaw: 2.4,
  hyaw: 2.6,
  head: 0.24,
  nhx: -24,
  nhy: 98,
  fhx: 58,
  fhy: -8,
  fk: 1,
  ta: 0.38,
  te: 0.5,
  sa: 1.25,
  se: -0.5,
  nax: 200,
  nay: -330,
  fax: 126,
  fay: -28,
  fa: 0.05,
  fl: -0.8,
  bk: 1,
});
const RK = P({
  px: 122,
  py: -286,
  lean: -0.42,
  yaw: 2.6,
  hyaw: 2.85,
  head: 0.32,
  nhx: -44,
  nhy: 104,
  fhx: 56,
  fhy: -14,
  fk: 1,
  ta: 0,
  te: 0.56,
  sa: 0,
  se: 0.56,
  nax: 344,
  nay: -428,
  fax: 128,
  fay: -28,
  fa: 0.05,
  fl: -1,
  bk: 1,
});
/* round kick to the head: hip and knee lead, the shin follows from below the knee and the top of the foot hits */
const ROUND: Keyframe[] = [
  [0.13, RC, both],
  [0.1, RM, (t) => t],
  [0.09, RS, (t) => t],
  [0.07, RK, (t) => t],
  [0.15, { ...RK, lean: -0.44 }, both],
  [0.12, RS, both],
  [0.1, RM, (t) => t],
  [0.11, RC, (t) => t],
  [0.18, STANCE, both],
];
const JUMP: Keyframe[] = [
  // takes off from the right foot, kicks with the left in the air
  [0.16, P({ px: 30, py: -186, lean: 0.3, nhx: 20, nhy: 50, fhx: 80, fhy: 40, nax: -80, fax: 100 }), both],
  [
    0.15,
    LF({
      px: 88,
      py: -300,
      lean: -0.02,
      head: 0.04,
      nhx: 16,
      nhy: 30,
      fhx: 96,
      fhy: 0,
      fax: 184,
      fay: -250,
      fa: -0.3,
      fl: 0.9,
      nax: 40,
      nay: -104,
      na: 0.8,
    }),
    out,
  ],
  [
    0.085,
    LF({
      px: 82,
      py: -318,
      lean: -0.34,
      head: 0.22,
      nhx: -20,
      nhy: 80,
      fhx: 60,
      fhy: 50,
      fax: 350,
      fay: -396,
      fa: -1.75,
      nax: 58,
      nay: -160,
      na: 0.9,
    }),
    out,
  ],
  [
    0.1,
    LF({
      px: 91,
      py: -310,
      lean: -0.34,
      head: 0.22,
      nhx: -20,
      nhy: 80,
      fhx: 60,
      fhy: 50,
      fax: 360,
      fay: -384,
      fa: -1.75,
      nax: 66,
      nay: -150,
      na: 0.9,
    }),
    both,
  ],
  [
    0.15,
    P({ px: 120, py: -212, lean: 0.2, nhx: 40, nhy: 20, fhx: 110, nax: 20, nay: -34, na: 0.3, fax: 206 }),
    inn,
  ],
  [0.14, P({ px: 70, py: -230, lean: 0.1, nax: -20, nay: -50, na: 0.5, fax: 150, fay: -40 }), both],
  [0.22, STANCE, both],
];

/* ---------- Holds ---------- */
/* While holding, RaitoZ's place is always -GRIP_X. X = place of the hip on the stage, n and f = ankles [forward, height] from the hip */
export const GRIP_X = 200;
const RZ = (X: number, py: number, n: [number, number], f: [number, number], q: Partial<Pose> = {}): Pose => {
  const d = q.dir || 1;
  const px = (X + GRIP_X) * d;
  return { ...STANCE, px, py, nax: px + n[0], nay: n[1], fax: px + f[0], fay: f[1], na: 0, fa: 0, ...q };
};

/* Shoulder throw (seoi-nage): grip, turn in with bent knees, lift and throw forward */
const SEOI: Keyframe[] = [
  [
    0.17,
    RZ(-96, -224, [-96, -40], [84, -25], {
      lean: 0.14,
      yaw: 0.75,
      nhx: 120,
      nhy: -6,
      fhx: 150,
      fhy: -20,
      na: 0.36,
    }),
    both,
  ],
  [
    0.13,
    RZ(8, -214, [46, -30], [-40, -34], {
      lean: 0.06,
      yaw: 0.12,
      hyaw: 0.1,
      nhx: 70,
      nhy: -10,
      fhx: 118,
      fhy: -20,
      nl: 0.5,
      fl: 0.5,
    }),
    both,
  ],
  [
    0.12,
    RZ(72, -168, [-34, -26], [30, -26], {
      dir: -1,
      lean: 0.3,
      yaw: 1,
      hyaw: 1,
      nhx: 62,
      nhy: -22,
      fhx: 70,
      fhy: -34,
      lk: 1,
    }),
    out,
  ],
  [
    0.17,
    RZ(74, -206, [-24, -26], [38, -26], {
      dir: -1,
      lean: 0.78,
      yaw: 1.1,
      hyaw: 1.1,
      nhx: 66,
      nhy: 36,
      fhx: 84,
      fhy: 30,
      lk: 1,
    }),
    both,
  ],
  [
    0.13,
    RZ(78, -214, [-24, -26], [40, -26], {
      dir: -1,
      lean: 1.12,
      yaw: 1.1,
      hyaw: 1.1,
      nhx: 70,
      nhy: 84,
      fhx: 92,
      fhy: 78,
      lk: 1,
    }),
    (t) => t,
  ],
  [
    0.12,
    RZ(96, -204, [-26, -26], [42, -26], {
      dir: -1,
      lean: 1.08,
      yaw: 1.1,
      hyaw: 1.1,
      nhx: 44,
      nhy: 112,
      fhx: 62,
      fhy: 112,
      lk: 1,
    }),
    (t) => t,
  ],
  [
    0.1,
    RZ(112, -190, [-28, -26], [44, -26], {
      dir: -1,
      lean: 0.6,
      yaw: 1.1,
      hyaw: 1.1,
      nhx: 66,
      nhy: 70,
      fhx: 84,
      fhy: 74,
      lk: 1,
    }),
    inn,
  ],
];
const THROW: Keyframe[] = [
  ...SEOI,
  [
    0.16,
    RZ(118, -204, [-32, -26], [46, -26], {
      dir: -1,
      lean: 0.4,
      yaw: 1.1,
      hyaw: 1.1,
      nhx: 66,
      nhy: 62,
      fhx: 84,
      fhy: 66,
      lk: 1,
    }),
    out,
  ],
  [
    0.6,
    RZ(118, -206, [-32, -26], [46, -26], {
      dir: -1,
      lean: 0.38,
      yaw: 1.1,
      hyaw: 1.1,
      nhx: 66,
      nhy: 60,
      fhx: 84,
      fhy: 64,
      lk: 1,
    }),
    both,
  ],
];
/* Arm lock after the throw: knee down, the arm straight against the chest, elbow over the thigh */
const LOCK = (q: Partial<Pose> = {}) =>
  RZ(80, -152, [-112, -20], [112, -27], {
    dir: -1,
    lean: 0.14,
    yaw: 1.15,
    hyaw: 1.1,
    nhx: 64,
    nhy: 96,
    fhx: 70,
    fhy: 76,
    na: 1.2,
    lk: 1,
    ...q,
  });
const ARMLOCK: Keyframe[] = [
  ...SEOI,
  [
    0.1,
    RZ(108, -196, [-30, -26], [46, -26], {
      dir: -1,
      lean: 0.44,
      yaw: 1.1,
      hyaw: 1.1,
      nhx: 66,
      nhy: 66,
      fhx: 84,
      fhy: 70,
      lk: 1,
    }),
    out,
  ],
  [0.3, LOCK(), both],
  [0.22, LOCK({ lean: -0.14, nhx: 106, nhy: 98, fhx: 104, fhy: 72 }), both],
  [0.8, LOCK({ lean: -0.18, nhx: 110, nhy: 98, fhx: 108, fhy: 72 }), both],
];
/* Wrestling: double leg takedown under a punch, then astride the opponent: one leg on each side, sitting on the stomach */
const MOUNT = (q: Partial<Pose> = {}) =>
  RZ(138, -130, [-34, -20], [-6, -66], {
    lean: 0.28,
    yaw: 1,
    hyaw: 1,
    nhx: 80,
    nhy: 90,
    fhx: 100,
    fhy: 84,
    na: 1.35,
    fa: 1.35,
    pk: 1,
    ...q,
  });
const WRESTLE: Keyframe[] = [
  [
    0.16,
    RZ(-130, -178, [-96, -40], [90, -25], { lean: 0.5, nhx: 60, nhy: 10, fhx: 104, fhy: 0, na: 0.4 }),
    both,
  ],
  [
    0.17,
    RZ(8, -126, [-140, -22], [76, -25], {
      lean: 0.82,
      yaw: 0.9,
      hyaw: 0.9,
      nhx: 110,
      nhy: 60,
      fhx: 120,
      fhy: 50,
      na: 1.1,
      gk: 1,
      head: -0.5,
    }),
    out,
  ],
  [
    0.17,
    RZ(30, -176, [-96, -42], [84, -25], {
      lean: 0.72,
      yaw: 0.9,
      hyaw: 0.9,
      nhx: 110,
      nhy: 40,
      fhx: 120,
      fhy: 30,
      na: 0.5,
      gk: 1,
      head: -0.4,
    }),
    both,
  ],
  [
    0.17,
    RZ(112, -148, [-50, -24], [-4, -62], {
      lean: 0.62,
      yaw: 0.9,
      hyaw: 0.9,
      nhx: 100,
      nhy: 60,
      fhx: 110,
      fhy: 50,
      na: 1.1,
      fa: 1,
      head: -0.2,
    }),
    inn,
  ],
  [0.3, MOUNT({ py: -156 }), both],
  [0.16, MOUNT(), both],
  // two punches from the top: right, then left, the other hand presses the chest
  [0.2, MOUNT({ lean: 0.1, yaw: 1.2, un: 1, nhx: -34, nhy: 46 }), both],
  [0.08, MOUNT({ lean: 0.6, yaw: 0.6, un: 1, hn: 1, nhx: -34, nhy: 46 }), inn],
  [0.08, MOUNT({ lean: 0.63, yaw: 0.6, un: 1, hn: 1, nhx: -34, nhy: 46 }), both],
  [0.24, MOUNT({ lean: 0.1, yaw: 0.7, uf: 1, fhx: 112, fhy: -6 }), both],
  [0.08, MOUNT({ lean: 0.6, yaw: 1.3, uf: 1, hf: 1, fhx: 112, fhy: -6 }), inn],
  [0.08, MOUNT({ lean: 0.63, yaw: 1.3, uf: 1, hf: 1, fhx: 112, fhy: -6 }), both],
  [0.24, MOUNT(), both],
  [0.5, MOUNT({ lean: 0.32 }), both],
];
/* Choke from behind: under the punch to the back, arm below the chin, sits down, legs hooked in */
const HUG = (q: Partial<Pose> = {}) =>
  RZ(246, -74, [150, -58], [140, -50], {
    dir: -1,
    lean: 0.0,
    yaw: 1.5,
    hyaw: 1.1,
    nhx: 60,
    nhy: 0,
    fhx: 60,
    fhy: -50,
    na: -0.5,
    fa: -0.5,
    ck: 1,
    head: 0.1,
    ...q,
  });
const CHOKE: Keyframe[] = [
  [
    0.18,
    RZ(-118, -166, [-90, -40], [86, -25], { lean: 0.56, nhx: 60, nhy: -10, fhx: 96, fhy: -20, na: 0.4 }),
    both,
  ],
  [
    0.2,
    RZ(70, -162, [70, -25], [-70, -44], { lean: 0.6, nhx: 60, nhy: 0, fhx: 90, fhy: -10, fa: 0.5 }),
    (t) => t,
  ],
  [
    0.15,
    RZ(224, -214, [-50, -40], [56, -26], {
      lean: 0.16,
      yaw: 0.2,
      hyaw: 0.2,
      nhx: -30,
      nhy: 40,
      fhx: 40,
      fhy: 50,
      na: 0.3,
      fl: 0.6,
    }),
    both,
  ],
  [
    0.15,
    RZ(238, -234, [-56, -34], [40, -26], {
      dir: -1,
      lean: 0.14,
      yaw: 1.4,
      hyaw: 1,
      nhx: 70,
      nhy: -20,
      fhx: 70,
      fhy: -50,
      na: 0.3,
      ck: 1,
    }),
    out,
  ],
  [
    0.16,
    RZ(250, -230, [-56, -34], [40, -26], {
      dir: -1,
      lean: -0.08,
      yaw: 1.5,
      hyaw: 1,
      nhx: 70,
      nhy: -20,
      fhx: 70,
      fhy: -50,
      na: 0.3,
      ck: 1,
    }),
    both,
  ],
  [0.34, HUG(), inn],
  [0.2, HUG({ lean: -0.1 }), both],
  [0.9, HUG({ lean: -0.14 }), both],
];

/* Hard hit to the body: winded, folds and slides back. k = how far. */
const gut = (k = 1): Keyframe[] => [
  [
    0.07,
    P({
      px: -52 * k,
      py: -216,
      lean: 0.4,
      yaw: 0.8,
      hyaw: 0.8,
      head: 0.3,
      nhx: 52,
      nhy: 60,
      fhx: 96,
      fhy: 54,
      nax: -130,
      fax: 74,
    }),
    out,
  ],
  [
    0.2,
    P({
      px: -96 * k,
      py: -204,
      lean: 0.46,
      yaw: 0.8,
      hyaw: 0.8,
      head: 0.26,
      nhx: 44,
      nhy: 82,
      fhx: 76,
      fhy: 82,
      nax: -196 * k,
      na: 0.4,
      fax: 14,
    }),
    out,
  ],
  [
    0.28,
    P({
      px: -80 * k,
      py: -214,
      lean: 0.26,
      head: 0.14,
      nhx: 46,
      nhy: 60,
      fhx: 90,
      fhy: 40,
      nax: -190 * k,
      na: 0.4,
      fax: 20,
    }),
    both,
  ],
  [0.34, STANCE, both],
];

/* A swept RaitoZ hits the mat this long after the sweep, in seconds */
export const SWEPT_LANDS = 0.4;
/* Falling on his back: the feet are measured from the pelvis, rot = the whole body turns around it */
const FALL = (
  px: number,
  py: number,
  near: [number, number],
  far: [number, number],
  q: Partial<Pose> = {},
): Pose => ({
  ...STANCE,
  px,
  py,
  nax: px + near[0],
  nay: py + near[1],
  fax: px + far[0],
  fay: py + far[1],
  na: 0,
  fa: 0,
  ...q,
});
const LIE = (q: Partial<Pose> = {}) =>
  FALL(-78, -48, [-20, 196], [-10, 212], {
    rot: -1.571,
    lean: 0.1,
    head: 0.05,
    nhx: 60,
    nhy: 40,
    fhx: 80,
    fhy: 30,
    ...q,
  });

/* Head and chest shaken by quick hits. x = place of the hip, head and lean = how they tilt. */
const JOLT = (x: number, head: number, lean: number, q: Partial<Pose> = {}) =>
  P({
    px: x,
    py: -228,
    lean,
    yaw: 0.6,
    hyaw: 0.75,
    head,
    nhx: 30,
    nhy: 36,
    fhx: 110,
    fhy: 14,
    nax: -84 + x,
    ...q,
  });

/* Head and chest thrown back by a palm thrust. i = how many he has taken, other = turned the other way. */
const SLAP = (i: number, other: number) =>
  P({
    px: -26 - i * 24,
    py: -230,
    lean: -0.18,
    yaw: other ? 0.95 : 0.5,
    hyaw: 0.7,
    head: other ? -0.3 : -0.16,
    nhx: 20,
    nhy: 20,
    fhx: 110,
    fhy: 16,
    nax: -130 - i * 22,
    na: 0.4,
    fax: 78 - i * 24,
  });

/* Steps away from an opponent behind, turns on the spot and kicks. dir -1 = turned around, x measured in that direction. */
const moved = (q: Pose, x: number): Pose => ({ ...q, px: q.px + x, nax: q.nax + x, fax: q.fax + x });
const TURNED = -128; // place after the step, seen from the other side
const back = (q: Pose): Pose => ({ ...moved(q, TURNED), dir: -1 });
const FACING = P({
  px: 0,
  py: -226,
  lean: 0.02,
  yaw: 0.1,
  hyaw: 0.1,
  nhx: -40,
  nhy: 30,
  fhx: 40,
  fhy: 30,
  nax: -56,
  fax: 56,
});
const GUESS: Keyframe[] = [
  [0.56, STANCE, both],
  [0.24, moved(STANCE, 120), both],
  [0.1, moved(FACING, -TURNED), both],
  [0.115, back(FRONT[0][1]), both],
  [0.08, back(FRONT[1][1]), out],
  [0.14, back(FRONT[2][1]), both],
  [0.14, back(FRONT[3][1]), both],
  [0.24, back(STANCE), both],
  [0.22, back(STANCE), both],
  [0.05, back(FACING), both],
  [0.125, moved(STANCE, 110), both],
  [0.34, STANCE, both],
];

export const MOVES: Record<Exclude<RaitoMove, RaitoHeld>, Keyframe[]> = {
  punch: PUNCH,
  hook: HOOK,
  kick: FRONT,
  /* the same kick low, the sole pushes the front leg */
  legkick: FRONT.map(([d, q, e]) => [
    d,
    q.fax > 300 ? { ...q, py: -238, lean: -0.3, fax: 310, fay: -128, fa: -1.15 } : q,
    e,
  ]),
  side: SIDE,
  round: ROUND,
  jump: JUMP,
  throw: THROW,
  lock: ARMLOCK,
  wrestle: WRESTLE,
  choke: CHOKE,
  leap: [
    // straight jump: push off, knees up, land softly
    [TAKE_OFF, P({ py: -176, lean: 0.26, nhx: 34, nhy: 44, fhx: 104, fhy: 26 }), both],
    [
      0.21,
      P({
        px: 0,
        py: -412,
        lean: 0.06,
        nhx: 52,
        nhy: -6,
        fhx: 122,
        fhy: -34,
        nax: -74,
        nay: -236,
        na: 0.7,
        fax: 76,
        fay: -222,
        fa: 0.3,
      }),
      out,
    ],
    [LANDING - TAKE_OFF - 0.21, P({ px: 0, py: -232, lean: 0.12, nax: -100, nay: -34, na: 0.3 }), inn],
    [0.08, P({ py: -184, lean: 0.26, nhx: 44, nhy: 24, fhx: 116, fhy: 0 }), out],
    [0.15, STANCE, both],
  ],
  tough: [
    // barely notices the hit
    [0.05, P({ px: -14, lean: 0.03, head: -0.06 }), out],
    [0.2, STANCE, both],
  ],
  hurtHead: [
    // the head snaps back, the guard opens
    [
      0.07,
      P({
        px: -36,
        py: -230,
        lean: -0.2,
        yaw: 0.5,
        hyaw: 0.7,
        head: -0.4,
        nhx: 12,
        nhy: 34,
        fhx: 112,
        fhy: 16,
      }),
      out,
    ],
    [
      0.13,
      P({
        px: -42,
        py: -226,
        lean: -0.24,
        yaw: 0.46,
        hyaw: 0.7,
        head: -0.34,
        nhx: 2,
        nhy: 48,
        fhx: 104,
        fhy: 32,
      }),
      both,
    ],
    [0.17, P({ px: -24, py: -226, lean: 0.06, head: 0.12, nhx: 40, nhy: 22, fhx: 118, fhy: -6 }), both],
    [0.18, STANCE, both],
  ],
  hurtBody: [
    // folds over the hit
    [
      0.07,
      P({ px: -50, py: -224, lean: 0.42, yaw: 0.9, head: 0.28, nhx: 74, nhy: 58, fhx: 96, fhy: 62 }),
      out,
    ],
    [
      0.15,
      P({ px: -56, py: -214, lean: 0.48, yaw: 0.86, head: 0.24, nhx: 58, nhy: 78, fhx: 78, fhy: 84 }),
      both,
    ],
    [0.18, P({ px: -28, py: -224, lean: 0.2, head: 0.1, nhx: 50, nhy: 36, fhx: 112, fhy: 6 }), both],
    [0.18, STANCE, both],
  ],
  gut: gut(),
  /* shoulder tackle: flies far back */
  pushed: [
    [
      0.08,
      P({
        px: -70,
        py: -220,
        lean: 0.34,
        head: 0.3,
        nhx: 60,
        nhy: 50,
        fhx: 104,
        fhy: 40,
        nax: -150,
        fax: 50,
      }),
      out,
    ],
    [
      0.24,
      P({
        px: -150,
        py: -204,
        lean: 0.1,
        head: 0.1,
        nhx: 40,
        nhy: 60,
        fhx: 100,
        fhy: 30,
        nax: -250,
        na: 0.4,
        fax: -40,
      }),
      out,
    ],
    [
      0.24,
      P({ px: -130, py: -214, lean: 0.16, nhx: 50, nhy: 20, fhx: 100, fhy: 0, nax: -236, na: 0.4, fax: -30 }),
      both,
    ],
    [0.4, STANCE, both],
  ],
  gutFar: gut(1.15),
  /* low kick: the front leg gives way */
  buckle: [
    [
      0.07,
      P({
        px: -26,
        py: -196,
        lean: 0.2,
        head: 0.14,
        nhx: 60,
        nhy: 10,
        fhx: 110,
        fhy: 16,
        fax: 24,
        fay: -34,
        fa: 0.3,
      }),
      out,
    ],
    [
      0.22,
      P({
        px: -34,
        py: -186,
        lean: 0.24,
        head: 0.1,
        nhx: 54,
        nhy: 26,
        fhx: 90,
        fhy: 60,
        fax: 12,
        fay: -36,
        fa: 0.36,
      }),
      both,
    ],
    [0.3, STANCE, both],
  ],
  /* the front foot is swept away: falls on his back */
  swept: [
    [
      0.16,
      FALL(-24, -222, [-40, 196], [110, 170], {
        rot: -0.3,
        lean: -0.1,
        head: 0.2,
        nhx: 60,
        nhy: -20,
        fhx: 110,
        fhy: -50,
        na: 0.2,
        fa: -0.3,
      }),
      inn,
    ],
    [
      0.24,
      FALL(-76, -50, [100, 172], [150, 150], {
        rot: -1.571,
        lean: 0.06,
        head: 0.3,
        nhx: 40,
        nhy: -90,
        fhx: 70,
        fhy: -100,
        na: 0.3,
        fa: 0.3,
      }),
      (t) => t * t,
    ],
    [0.26, LIE({ nhy: 30, fhy: 10, head: 0.2 }), both],
    [0.56, LIE(), both],
  ],
  /* hard kick to the head: staggers further than usual */
  reeled: [
    [
      0.07,
      P({
        px: -54,
        py: -230,
        lean: -0.3,
        yaw: 0.5,
        hyaw: 0.7,
        head: -0.3,
        nhx: 12,
        nhy: 34,
        fhx: 112,
        fhy: 16,
      }),
      out,
    ],
    [
      0.13,
      P({
        px: -69,
        py: -226,
        lean: -0.39,
        yaw: 0.46,
        hyaw: 0.7,
        head: -0.26,
        nhx: 2,
        nhy: 48,
        fhx: 104,
        fhy: 32,
        nax: -180,
      }),
      both,
    ],
    [0.2, P({ px: -42, py: -226, lean: 0.06, head: 0.12, nhx: 40, nhy: 22, fhx: 118, fhy: -6 }), both],
    [0.24, STANCE, both],
  ],
  /* series of palm thrusts: driven back step by step */
  slapped: [
    [0.06, SLAP(0, 0), out],
    [0.14, SLAP(0.4, 0), both],
    [0.06, SLAP(1, 1), out],
    [0.14, SLAP(1.4, 1), both],
    [0.06, SLAP(2, 0), out],
    [0.14, SLAP(2.4, 0), both],
    [0.06, SLAP(3.2, 1), out],
    [0.2, SLAP(3.8, 1), both],
    [0.5, STANCE, both],
  ],
  /* rammed: flies even further back */
  flung: [
    [
      0.08,
      P({
        px: -80,
        py: -226,
        lean: 0.34,
        head: 0.3,
        nhx: 70,
        nhy: 40,
        fhx: 114,
        fhy: 30,
        nax: -150,
        fax: 40,
      }),
      out,
    ],
    [
      0.26,
      P({
        px: -210,
        py: -200,
        lean: 0.02,
        head: 0.06,
        nhx: 40,
        nhy: 50,
        fhx: 100,
        fhy: 20,
        nax: -320,
        na: 0.4,
        fax: -96,
      }),
      out,
    ],
    [
      0.26,
      P({ px: -196, py: -212, lean: 0.16, nhx: 50, nhy: 20, fhx: 100, fhy: 0, nax: -306, na: 0.4, fax: -90 }),
      both,
    ],
    [0.44, STANCE, both],
  ],
  /* hit in the neck from behind: stumbles forward */
  stumble: [
    [
      0.08,
      P({
        px: 38,
        py: -218,
        lean: 0.44,
        head: 0.34,
        nhx: 80,
        nhy: 44,
        fhx: 124,
        fhy: 40,
        nax: -90,
        nay: -34,
        na: 0.3,
      }),
      out,
    ],
    [
      0.18,
      P({
        px: 72,
        py: -210,
        lean: 0.4,
        head: 0.26,
        nhx: 70,
        nhy: 66,
        fhx: 110,
        fhy: 60,
        nax: -60,
        nay: -36,
        na: 0.4,
        fax: 150,
      }),
      both,
    ],
    [0.26, P({ px: 50, py: -222, lean: 0.16, nax: -60, fax: 136 }), both],
    [0.34, STANCE, both],
  ],
  /* kicked from above: staggers back */
  staggered: [
    [0.07, JOLT(-46, -0.3, -0.22), out],
    [0.16, JOLT(-76, -0.1, -0.24, { py: -212, nax: -190, fax: 30 }), both],
    [0.24, JOLT(-60, 0.12, 0.12, { py: -216, nax: -180, fax: 36 }), both],
    [0.34, STANCE, both],
  ],
  /* knife hands to the neck, ribs and neck */
  chopped: [
    [0.05, JOLT(-16, -0.24, -0.06), out],
    [0.12, JOLT(-20, 0.04, 0.06), both],
    [0.06, JOLT(-30, 0.2, 0.3, { nhy: 56, fhy: 50 }), out],
    [0.12, JOLT(-34, 0.1, 0.2), both],
    [0.06, JOLT(-54, -0.34, -0.2), out],
    [0.18, JOLT(-64, -0.16, -0.12), both],
    [0.3, STANCE, both],
  ],
  /* the front leg is kicked from under him */
  tripped: [
    [
      0.07,
      P({
        px: -16,
        py: -196,
        lean: 0.3,
        head: 0.1,
        nhx: 70,
        nhy: 20,
        fhx: 120,
        fhy: 20,
        fax: 34,
        fay: -34,
        fa: 0.3,
      }),
      out,
    ],
    [
      0.24,
      P({
        px: -30,
        py: -180,
        lean: 0.34,
        head: 0.06,
        nhx: 60,
        nhy: 40,
        fhx: 96,
        fhy: 66,
        nax: -120,
        fax: 10,
        fay: -36,
        fa: 0.4,
      }),
      both,
    ],
    [0.36, P({ px: -36, py: -216, lean: 0.16, nax: -130, fax: 30 }), both],
    [0.3, STANCE, both],
  ],
  guess: GUESS,
  /* many quick hits: steps back while the head shakes */
  rapid: [
    [0.05, JOLT(-14, -0.2, -0.04), out],
    [0.05, JOLT(-16, 0.02, 0.08), both],
    [0.05, JOLT(-22, -0.2, -0.06), out],
    [0.05, JOLT(-24, 0.02, 0.06), both],
    [0.05, JOLT(-30, -0.22, -0.08), out],
    [0.05, JOLT(-32, 0.02, 0.04), both],
    [0.05, JOLT(-38, -0.24, -0.1), out],
    [0.05, JOLT(-40, 0, 0.02), both],
    [0.05, JOLT(-46, -0.26, -0.12), out],
    [0.05, JOLT(-50, 0, 0), both],
    [0.06, JOLT(-72, -0.34, -0.26), out],
    [0.2, JOLT(-84, -0.2, -0.2), both],
    [0.3, STANCE, both],
  ],
  /* two rakes across the face */
  clawed: [
    [0.07, JOLT(-24, -0.34, -0.1), out],
    [0.17, JOLT(-28, 0.1, 0.14), both],
    [0.07, JOLT(-50, -0.36, -0.16), out],
    [0.2, JOLT(-60, 0.06, 0.08), both],
    [0.3, STANCE, both],
  ],
  fall: [
    // hit in the air or swept: drops down off balance
    [
      0.26,
      P({
        px: -30,
        py: -204,
        lean: -0.12,
        head: -0.24,
        nhx: 6,
        nhy: 36,
        fhx: 118,
        fhy: 8,
        nax: -112,
        nay: -36,
      }),
      inn,
    ],
    [0.1, P({ px: -26, py: -176, lean: 0.34, head: 0.14, nhx: 50, nhy: 40, fhx: 108, fhy: 24 }), out],
    [0.24, STANCE, both],
  ],
};

/* ---------- Where the strikes land ---------- */
/* at = time of the hit, size = impact star, part = ankle or wrist that hits and the contact point from it, to = aimed at (not aimed when missing), does = what it does to the opponent */
export type Zone = 'head' | 'body' | 'leg';
export type Hurt = 'hurtHead' | 'hurtBody' | 'push' | 'hurtLeg';
export interface Hit {
  at: number;
  size: number;
  part: 'nw' | 'fw' | 'na' | 'fa';
  from: [number, number];
  to?: Zone;
  does: Hurt;
}

export const HITS: Partial<Record<RaitoMove, Hit>> = {
  punch: { at: 0.17, size: 54, part: 'nw', from: [40, -4], to: 'head', does: 'hurtHead' },
  hook: { at: 0.25, size: 54, part: 'fw', from: [40, -4], to: 'head', does: 'hurtHead' },
  kick: { at: 0.25, size: 58, part: 'fa', from: [34, -6], to: 'body', does: 'hurtBody' },
  legkick: { at: 0.25, size: 66, part: 'fa', from: [34, -6], to: 'leg', does: 'hurtLeg' },
  side: { at: 0.34, size: 64, part: 'na', from: [30, -6], to: 'body', does: 'push' },
  round: { at: 0.385, size: 60, part: 'na', from: [42, -10], to: 'head', does: 'hurtHead' },
  guess: { at: 1.09, size: 84, part: 'fa', from: [34, -6], does: 'hurtBody' },
  jump: { at: 0.38, size: 66, part: 'fa', from: [34, -6], to: 'body', does: 'push' },
};

/* Where the head, body and front knee of the opponent are in the original drawings of the strikes, measured from RaitoZ.
   Strikes are shifted by the difference to the real opponent. */
export const AIMED: Record<Zone, [number, number]> = {
  head: [383.8, -479.9],
  body: [402.1, -338.1],
  leg: [344, -134],
};
export const REACH_EXTRA = 40; // RaitoZ can step this much further than in the drawings
const GRIPS: readonly string[] = ['throw', 'lock', 'wrestle', 'choke'];
export const isGrip = (m: string | null): m is Grip => m !== null && GRIPS.includes(m);
