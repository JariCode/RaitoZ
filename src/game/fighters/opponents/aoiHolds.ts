/* Aoi's holds: both fighters move together, so the poses of the pair are side by side here. */
import { both, inn, out } from '../Fighter';
import type { Keyframe, Pose } from '../Fighter';
import { P, STANCE as RAITO } from '../raitoMoves';
import type { AoiGrip } from '../raitoMoves';

/* Upright stance, open hands ready to take the collar and the sleeve */
export const STANCE: Pose = P({
  px: -12,
  py: -232,
  lean: 0.1,
  yaw: 0.8,
  hyaw: 0.8,
  head: 0.02,
  nhx: 86,
  nhy: 26,
  fhx: 134,
  fhy: 0,
  nax: -92,
  nay: -34,
  na: 0.3,
  nl: 1,
  fax: 78,
  fay: -25,
  fa: 0,
  fl: 1,
});
export const GAP = 400; // distance between the fighters

/* X runs from Aoi (-200) towards RaitoZ (200). KP = Aoi, feet on the floor, dir -1 = turned around. VP = RaitoZ, feet measured from his pelvis.
   rot = the whole body turns around the pelvis. Grips: gj = collar and sleeve, gc = presses the shoulders down, lk = Aoi holds RaitoZ's wrist. */
type Foot = [number, number];
const from =
  (stance: Pose) =>
  (X: number, py: number, n: Foot, f: Foot, q: Partial<Pose> = {}): Pose => {
    const px = (X + GAP / 2) * (q.dir ?? 1);
    return { ...stance, px, py, nax: px + n[0], nay: n[1], fax: px + f[0], fay: f[1], na: 0, fa: 0, ...q };
  };
const KP = from(STANCE);
const VP = (X: number, py: number, n: Foot, f: Foot, q: Partial<Pose> = {}): Pose => {
  const px = GAP / 2 - X;
  return {
    ...RAITO,
    px,
    py,
    nax: px + n[0],
    nay: py + n[1],
    fax: px + f[0],
    fay: py + f[1],
    na: 0,
    fa: 0,
    ...q,
  };
};

/* RaitoZ still standing on his own feet */
const SN: Foot = [RAITO.nax - RAITO.px, RAITO.nay - RAITO.py];
const SF: Foot = [RAITO.fax - RAITO.px, RAITO.fay - RAITO.py];
const STAND = (X: number, q: Partial<Pose>) => VP(X, RAITO.py, SN, SF, { na: RAITO.na, ...q });

/* Aoi lies across RaitoZ's chest */
const PIN = (q: Partial<Pose> = {}) =>
  KP(236, -112, [-196, -22], [-172, -22], {
    lean: 1.14,
    yaw: 1,
    hyaw: 1,
    head: -0.5,
    nhx: 80,
    nhy: 60,
    fhx: 90,
    fhy: 60,
    na: 1.3,
    fa: 1.3,
    gc: 1,
    ...q,
  });
/* RaitoZ lies on his back after a shoulder throw */
const DOWN = (q: Partial<Pose> = {}) =>
  VP(-222, -50, [-18, 196], [-20, 240], {
    rot: 4.712,
    lean: 0,
    head: 0.1,
    nhx: -28,
    nhy: 160,
    fhx: 60,
    fhy: -130,
    na: 1.57,
    fa: 0.4,
    ...q,
  });
/* The free hand taps the mat n times, d seconds each way. The elbow stays on the mat. */
const TAP = (up: Pose, down: Pose, n: number, d: number) =>
  Array.from({ length: n }, (): Keyframe[] => [
    [d, up, both],
    [d, down, inn],
  ]).flat();

/* The shoulder throw starts both the throw and the arm lock. Varjo uses it from his own stance. */
const shoulder = (stance: Pose): Keyframe[] => {
  const KP = from(stance);
  return [
    [
      0.17,
      KP(-96, -224, [-96, -38], [84, -25], {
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
      KP(8, -214, [46, -30], [-40, -34], {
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
      KP(72, -168, [-34, -26], [30, -26], {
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
      KP(74, -206, [-24, -26], [38, -26], {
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
      KP(78, -214, [-24, -26], [40, -26], {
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
      KP(96, -204, [-26, -26], [42, -26], {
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
      KP(112, -190, [-28, -26], [44, -26], {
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
};
export const shoulderThrow = (stance: Pose): Keyframe[] => {
  const KP = from(stance);
  return [
    ...shoulder(stance),
    [
      0.16,
      KP(118, -204, [-32, -26], [46, -26], {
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
      KP(118, -206, [-32, -26], [46, -26], {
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
};
const THROWN: Keyframe[] = [
  [0.17, STAND(200, { lean: 0.06 }), both],
  [
    0.13,
    VP(184, -236, [-76, 198], [56, 210], { lean: 0.22, nhx: 70, nhy: 20, fhx: 130, fhy: -10, na: 0.5 }),
    both,
  ],
  [
    0.12,
    VP(152, -230, [-60, 194], [30, 202], {
      lean: 0.42,
      nhx: 84,
      nhy: 40,
      fhx: 120,
      fhy: 0,
      na: 0.7,
      fa: 0.3,
    }),
    both,
  ],
  [
    0.17,
    VP(104, -306, [-40, 232], [-4, 238], {
      rot: 0.8,
      lean: 0.2,
      nhx: 90,
      nhy: 40,
      fhx: 120,
      fhy: 0,
      na: 0.9,
      fa: 0.9,
    }),
    both,
  ],
  [
    0.13,
    VP(10, -388, [-26, 238], [30, 228], {
      rot: 2.1,
      lean: 0.1,
      nhx: 90,
      nhy: 10,
      fhx: 110,
      fhy: -60,
      na: 0.9,
      fa: 0.9,
    }),
    (t) => t,
  ],
  [
    0.12,
    VP(-130, -292, [10, 228], [56, 218], {
      rot: 3.55,
      lean: 0.1,
      nhx: 60,
      nhy: -20,
      fhx: 70,
      fhy: -120,
      na: 0.7,
      fa: 0.7,
    }),
    (t) => t,
  ],
  [
    0.1,
    VP(-222, -50, [-18, 196], [-20, 240], {
      rot: 4.712,
      lean: 0,
      head: 0.1,
      nhx: -26,
      nhy: 150,
      fhx: 60,
      fhy: -130,
      na: 1.57,
      fa: 0.4,
    }),
    inn,
  ],
];

/* From this moment of the arm lock on, Aoi lies across RaitoZ and is drawn from the front, in seconds */
export const ARMLOCK_FRONT = 1.3;

export const AOI_HOLDS: Record<AoiGrip, Keyframe[]> = {
  /* outer reap and hold-down: pulls RaitoZ off balance, reaps the leg backwards and presses the shoulders down */
  outerReap: [
    [0.18, KP(20, -226, [-84, -36], [70, -25], { lean: 0.12, na: 0.3, gj: 1 }), both],
    [
      0.16,
      KP(84, -234, [120, -104], [54, -25], { lean: -0.06, yaw: 0.9, hyaw: 0.9, na: -0.35, nl: 0.9, gj: 1 }),
      both,
    ],
    [
      0.16,
      KP(120, -230, [-36, -66], [50, -25], { lean: 0.5, yaw: 1.1, hyaw: 1, head: -0.1, na: 0.9, gj: 1 }),
      inn,
    ],
    [
      0.16,
      KP(168, -204, [-176, -150], [52, -25], { lean: 0.98, yaw: 1.1, hyaw: 1, head: -0.3, na: 1.7, gj: 1 }),
      (t) => t,
    ],
    [0.3, PIN({ py: -120 }), both],
    [0.2, PIN(), both],
    [0.35, PIN({ lean: 1.18, py: -109 }), both],
    [0.55, PIN(), both],
  ],
  /* shoulder throw: grips, turns in with bent knees, lifts and throws forward */
  shoulderThrow: shoulderThrow(STANCE),
  /* shoulder throw and straight on to an arm lock. From ARMLOCK_FRONT onwards Aoi is drawn from the front. */
  armlock: [
    ...shoulder(STANCE),
    [
      0.1,
      KP(108, -196, [-30, -26], [46, -26], {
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
    [
      0.28,
      KP(-34, -172, [-40, -50], [44, -50], {
        dir: -1,
        lean: 0.3,
        yaw: 0.5,
        hyaw: 0.5,
        head: -0.05,
        nhx: 44,
        nhy: 86,
        fhx: 76,
        fhy: 80,
        lk: 1,
      }),
      both,
    ],
    [1.5, KP(-34, -172, [-40, -50], [44, -50], { dir: -1, lk: 1 }), both],
  ],
  /* circle throw: drops under RaitoZ, sole against the belly and over the head */
  circleThrow: [
    [0.16, KP(30, -224, [-84, -36], [70, -25], { lean: 0.14, na: 0.3, gj: 1 }), both],
    [0.16, KP(84, -196, [-56, -30], [56, -25], { lean: -0.1, na: 0.2, gj: 1 }), both],
    [
      0.2,
      KP(112, -62, [104, -196], [116, -25], {
        lean: -0.9,
        yaw: 0.8,
        hyaw: 0.8,
        head: 0.3,
        na: -2.45,
        nl: 0.8,
        gj: 1,
      }),
      both,
    ],
    [
      0.22,
      KP(100, -46, [10, -292], [128, -25], {
        lean: -1.4,
        yaw: 0.8,
        hyaw: 0.8,
        head: 0.35,
        na: -3.05,
        nl: 0.8,
        gj: 1,
      }),
      (t) => t,
    ],
    [
      0.16,
      KP(92, -46, [-96, -262], [128, -25], {
        lean: -1.5,
        yaw: 0.8,
        hyaw: 0.8,
        head: 0.2,
        na: -3.35,
        nl: 0.8,
        gj: 0.8,
      }),
      (t) => t,
    ],
    [
      0.12,
      KP(90, -46, [20, -270], [128, -25], {
        lean: -1.5,
        yaw: 0.8,
        hyaw: 0.8,
        head: 0.2,
        nhx: 20,
        nhy: -110,
        fhx: 50,
        fhy: -100,
        na: -3,
        nl: 0.8,
      }),
      (t) => t,
    ],
    [
      0.7,
      KP(90, -46, [104, -27], [134, -25], {
        lean: -1.44,
        yaw: 0.8,
        hyaw: 0.8,
        head: 0.35,
        nhx: 70,
        nhy: -50,
        fhx: 90,
        fhy: -40,
      }),
      both,
    ],
  ],
};

/* What happens to RaitoZ at the same time */
export const RAITO_HELD_BY_AOI: Record<`held-${AoiGrip}`, Keyframe[]> = {
  'held-outerReap': [
    [0.18, STAND(206, { lean: 0.02 }), both],
    [
      0.16,
      VP(206, -236, [-70, 206], [60, 210], { lean: -0.16, nhx: 60, nhy: 0, fhx: 110, fhy: -30, na: 0.2 }),
      both,
    ],
    [
      0.16,
      VP(216, -226, [70, 190], [20, 202], {
        rot: -0.45,
        lean: -0.1,
        head: 0.1,
        nhx: 80,
        nhy: -10,
        fhx: 110,
        fhy: -40,
        na: -0.1,
      }),
      inn,
    ],
    [
      0.16,
      VP(226, -50, [150, 150], [80, 196], {
        rot: -1.571,
        lean: 0.06,
        head: 0.3,
        nhx: 60,
        nhy: -60,
        fhx: 90,
        fhy: -50,
        na: 0.3,
        fa: 0.3,
      }),
      (t) => t,
    ],
    [
      0.3,
      VP(224, -48, [-20, 196], [-10, 212], {
        rot: -1.571,
        lean: 0.1,
        head: 0.2,
        nhx: 60,
        nhy: 30,
        fhx: 80,
        fhy: 10,
      }),
      both,
    ],
    [
      0.2,
      VP(224, -48, [-20, 196], [-10, 212], {
        rot: -1.571,
        lean: 0.1,
        head: 0.05,
        nhx: 60,
        nhy: 40,
        fhx: 80,
        fhy: 30,
      }),
      both,
    ],
    [
      0.35,
      VP(224, -48, [50, 160], [-10, 212], {
        rot: -1.571,
        lean: 0.14,
        head: 0.25,
        nhx: 70,
        nhy: 30,
        fhx: 86,
        fhy: 14,
        na: 0.3,
      }),
      both,
    ],
    [
      0.55,
      VP(224, -48, [-20, 196], [-10, 212], {
        rot: -1.571,
        lean: 0.1,
        head: 0,
        nhx: 60,
        nhy: 40,
        fhx: 80,
        fhy: 30,
      }),
      both,
    ],
  ],
  'held-shoulderThrow': [...THROWN, [0.76, DOWN({ head: 0.02 }), both]],
  'held-armlock': [
    ...THROWN,
    [0.64, DOWN({ head: 0.02 }), both],
    [0.24, DOWN({ head: -0.1, lean: -0.06 }), both],
    ...TAP(
      DOWN({ head: -0.14, lean: -0.07, nhx: 46, nhy: 112 }),
      DOWN({ head: -0.12, lean: -0.07, nhx: -30, nhy: 162 }),
      4,
      0.1,
    ),
    [0.2, DOWN({ head: -0.12, lean: -0.07, nhx: -30, nhy: 162 }), both],
  ],
  'held-circleThrow': [
    [0.16, STAND(206, { lean: 0.05 }), both],
    [
      0.16,
      VP(200, -232, [-80, 196], [60, 206], { lean: 0.3, nhx: 80, nhy: 20, fhx: 120, fhy: 0, na: 0.35 }),
      both,
    ],
    [
      0.2,
      VP(226, -262, [-50, 226], [20, 232], {
        rot: 0.45,
        lean: 0.3,
        head: -0.2,
        nhx: 80,
        nhy: -20,
        fhx: 110,
        fhy: -50,
        na: 0.7,
        fa: 0.6,
      }),
      both,
    ],
    [
      0.22,
      VP(112, -352, [0, 232], [50, 216], {
        rot: 1.65,
        lean: 0.1,
        head: -0.1,
        nhx: 70,
        nhy: -70,
        fhx: 90,
        fhy: -90,
        na: 0.8,
        fa: 0.8,
      }),
      (t) => t,
    ],
    [
      0.16,
      VP(-96, -330, [30, 226], [70, 212], {
        rot: 2.95,
        lean: 0,
        head: 0.2,
        nhx: 60,
        nhy: -90,
        fhx: 80,
        fhy: -110,
        na: 0.8,
        fa: 0.8,
      }),
      (t) => t,
    ],
    [
      0.12,
      VP(-320, -50, [-10, 200], [40, 216], {
        rot: 4.712,
        lean: 0,
        head: 0.2,
        nhx: -20,
        nhy: 130,
        fhx: 60,
        fhy: -120,
        na: 1,
        fa: 0.5,
      }),
      (t) => t,
    ],
    [
      0.7,
      VP(-324, -50, [-20, 206], [-10, 222], {
        rot: 4.712,
        lean: 0,
        head: 0.05,
        nhx: -26,
        nhy: 140,
        fhx: 50,
        fhy: 60,
        na: 1,
        fa: 0.6,
      }),
      both,
    ],
  ],
};
