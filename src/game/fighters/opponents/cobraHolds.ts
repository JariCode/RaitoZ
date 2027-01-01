/* Cobra's holds: both fighters move together, so the poses of the pair are side by side here. */
import { both, clamp, inn, lerp, mix, out, pt } from '../Fighter';
import type { Keyframe, Pose, Pt } from '../Fighter';
import { P, STANCE as RAITO } from '../raitoMoves';
import type { CobraGrip } from '../raitoMoves';

/* Low wide stance, open hands in front, ready to shoot for the legs */
export const STANCE: Pose = P({
  px: -12,
  py: -218,
  lean: 0.26,
  yaw: 0.8,
  hyaw: 0.8,
  head: -0.08,
  nhx: 100,
  nhy: 44,
  fhx: 146,
  fhy: 22,
  nax: -104,
  nay: -36,
  na: 0.34,
  nl: 1,
  fax: 88,
  fay: -25,
  fa: 0,
  fl: 1,
});
export const pose = (o: Partial<Pose>): Pose => ({ ...STANCE, ...o });
export const GAP = 400; // distance between the fighters

/* X runs from Cobra (-200) towards RaitoZ (200). KP = Cobra, feet on the floor, dir -1 = turned around. VP = RaitoZ, feet measured from his pelvis.
   rot = the whole body turns around the pelvis. Grips: gl = behind the knees, gh = pulls the head, gt = holds the trapped wrist,
   gf = ankle under the arm, ck = arm around the neck. pf = fists. */
type Foot = [number, number];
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
const STAND = (X: number, q: Partial<Pose> = {}) => VP(X, RAITO.py, SN, SF, { na: RAITO.na, ...q });

/* The free hand taps n times, d seconds each way */
const TAP = (up: Pose, down: Pose, n: number, d: number) =>
  Array.from({ length: n }, (): Keyframe[] => [
    [d, up, both],
    [d, down, inn],
  ]).flat();

/* From this moment on Cobra is across RaitoZ in the arm bar and the key lock and is drawn from the front, in seconds */
export const ACROSS = 1.08;
/* A moment before that Cobra steps behind him */
export const STEPS_BEHIND = 0.94;

/* ---------- Across RaitoZ, seen from the front ---------- */
const LYING_AT = -224; // RaitoZ's pelvis while he lies on his back
/* Arm bar. x = along RaitoZ's body on the stage. f: 0 = sits up, 1 = leans back. e: the hips lift and the arm is stretched. */
export interface ArmBar {
  x: number;
  f: number;
  e: number;
}

export const armBarAt = (t: number): ArmBar => {
  const u = Math.max(0, t - ACROSS);
  return {
    x: LYING_AT + lerp(-130, -92, both(clamp(u / 0.2))),
    f: both(clamp(u / 0.34)),
    e: both(clamp((u - 0.4) / 0.22)),
  };
};

/* RaitoZ's wrist between the legs, against the chest */
export const wristAt = (k: ArmBar) => pt(k.x + 2, lerp(-204, -168, k.f) + k.e * 9);

/* Key lock. d: 0 = kneels, 1 = chest down on RaitoZ. e: the elbow is lifted. */
export interface KeyLock {
  x: number;
  d: number;
  e: number;
}

export const keyLockAt = (t: number): KeyLock => {
  const u = Math.max(0, t - ACROSS);
  return { x: LYING_AT - 44, d: both(clamp(u / 0.34)), e: both(clamp((u - 0.44) / 0.26)) };
};

/* RaitoZ's arm in the key lock: the elbow is bent square, the back of the hand on the mat beside the head */
export interface BentArm {
  elbow: Pt;
  wrist: Pt;
}

export const bentArm = ({ e }: KeyLock, shoulder: Pt): BentArm => {
  const elbow = pt(shoulder.x + lerp(6, 34, e), shoulder.y + lerp(26, 8, e));
  return { elbow, wrist: pt(elbow.x - lerp(78, 82, e), elbow.y + lerp(-2, 16, e)) };
};

/* Joints of the figure-four grip: one hand on RaitoZ's wrist, the other one on the holder's own wrist */
export const figureFour = (k: KeyLock, { elbow: E, wrist: W }: BentArm) => {
  const y = lerp(-160, -124, k.d);
  const U1 = mix(W, E, 0.16);
  const sl = pt(k.x - 66, y + 6);
  const sr = pt(k.x + 66, y + 6);
  const el = pt(lerp(sl.x - 34, W.x + 40, 0.5), lerp(y + 66, -62, k.d));
  const h2 = mix(U1, el, 0.3);
  const er = pt(k.x + 50, lerp(y + 80, -14, k.d));
  return { sl, sr, el, er, h2, U1 };
};

/* The holds, started from the given stance. Cobra and Varjo use them. */
export const groundHolds = (stance: Pose): Record<CobraGrip, Keyframe[]> => {
  const KP = (X: number, py: number, n: Foot, f: Foot, q: Partial<Pose> = {}): Pose => {
    const px = (X + GAP / 2) * (q.dir ?? 1);
    return { ...stance, px, py, nax: px + n[0], nay: n[1], fax: px + f[0], fay: f[1], na: 0, fa: 0, ...q };
  };
  /* Takedown: drops under the hands, shoulder into the hips, both arms around the legs */
  const TAKEDOWN: Keyframe[] = [
    [
      0.16,
      KP(-100, -176, [-96, -40], [92, -25], {
        lean: 0.72,
        yaw: 0.9,
        hyaw: 0.9,
        head: -0.4,
        nhx: 110,
        nhy: 60,
        fhx: 140,
        fhy: 40,
        na: 0.5,
      }),
      both,
    ],
    [
      0.14,
      KP(56, -150, [-150, -34], [70, -26], {
        lean: 1.05,
        yaw: 1,
        hyaw: 1,
        head: -0.6,
        nhx: 120,
        nhy: 60,
        fhx: 130,
        fhy: 50,
        na: 0.7,
      }),
      out,
    ],
    [
      0.14,
      KP(92, -172, [-96, -42], [84, -25], {
        lean: 1,
        yaw: 1,
        hyaw: 1,
        head: -0.5,
        nhx: 120,
        nhy: 70,
        fhx: 130,
        fhy: 60,
        na: 0.7,
        gl: 1,
      }),
      both,
    ],
    [
      0.22,
      KP(196, -150, [-50, -24], [-4, -62], {
        lean: 0.7,
        yaw: 0.9,
        hyaw: 0.9,
        head: -0.2,
        nhx: 100,
        nhy: 60,
        fhx: 110,
        fhy: 50,
        na: 1.1,
        fa: 1,
        gl: 0.5,
      }),
      (t) => t,
    ],
  ];
  /* Astride: RaitoZ stays between the far and the near leg */
  const ASTRIDE = (q: Partial<Pose> = {}) =>
    KP(262, -134, [-36, -20], [-6, -68], {
      lean: 0.3,
      yaw: 1,
      hyaw: 1,
      head: 0.1,
      nhx: 60,
      nhy: 60,
      fhx: 110,
      fhy: 30,
      na: 1.35,
      fa: 1.35,
      ...q,
    });
  /* Kneeling beside RaitoZ */
  const BESIDE = (q: Partial<Pose> = {}) =>
    KP(286, -150, [-40, -50], [44, -50], {
      lean: 0.3,
      yaw: 0.5,
      hyaw: 0.5,
      head: 0,
      nhx: 44,
      nhy: 86,
      fhx: 76,
      fhy: 80,
      ...q,
    });
  /* Triangle: the hips are up against RaitoZ's shoulders. His head and one arm stay between the thighs:
   the far shin is across the nape and its ankle in the bend of the near knee, which closes the lock. */
  const LOCKED = (q: Partial<Pose> = {}) =>
    KP(66, -86, [186, -204], [140, -168], {
      lean: -1.5,
      yaw: 0.9,
      hyaw: 0.9,
      head: 0.75,
      nhx: 150,
      nhy: -10,
      fhx: 164,
      fhy: -4,
      na: -0.35,
      nl: 0.9,
      fa: -0.2,
      fl: 0.9,
      gh: 1,
      gt: 1,
      ...q,
    });
  /* Sits behind RaitoZ, the legs hooked in and the arm under his chin */
  const CHOKE = (q: Partial<Pose> = {}) =>
    KP(262, -74, [166, -64], [156, -56], {
      dir: -1,
      lean: -0.02,
      yaw: 1.3,
      hyaw: 1,
      nhx: 60,
      nhy: 0,
      fhx: 60,
      fhy: 34,
      na: -0.5,
      nl: 0.9,
      fa: -0.5,
      fl: 0.9,
      ck: 1,
      head: 0.1,
      ...q,
    });
  /* Squeezes the ankle under the arm */
  const SQUEEZE = (q: Partial<Pose> = {}) =>
    KP(64, -54, [150, -92], [140, -40], {
      lean: -0.5,
      yaw: 0.95,
      hyaw: 0.95,
      head: 0.3,
      na: -0.3,
      nl: 0.9,
      fa: -0.9,
      fl: 0.9,
      gf: 1,
      ...q,
    });

  const GOES_ACROSS: Keyframe[] = [
    ...TAKEDOWN,
    [0.16, ASTRIDE({ lean: 0.4 }), both],
    [0.14, KP(276, -176, [24, -142], [-6, -66], { lean: 0.24, yaw: 0.8, hyaw: 0.8, na: 0.3, fa: 1.2 }), both],
    [0.12, BESIDE(), both],
    [1.7, BESIDE(), both],
  ];

  return {
    /* takedown and two punches from the top */
    takedown: [
      ...TAKEDOWN,
      [0.3, ASTRIDE({ lean: 0.5, pf: 1 }), both],
      [0.24, ASTRIDE({ pf: 1, lean: 0.1, nhx: -10, nhy: -40 }), both],
      [0.1, ASTRIDE({ pf: 1, lean: 0.62, nhx: 84, nhy: 120 }), inn],
      [0.2, ASTRIDE({ pf: 1, lean: 0.1, nhx: 60, nhy: 30, fhx: 20, fhy: -50 }), both],
      [0.1, ASTRIDE({ pf: 1, lean: 0.62, nhx: 20, nhy: 60, fhx: 84, fhy: 118 }), inn],
      [0.5, ASTRIDE({ lean: 0.3, pf: 1 }), both],
    ],
    /* takedown, then around to the side: the straight arm between the legs (juji-gatame) or the bent arm against the mat (ude-garami) */
    armBar: GOES_ACROSS,
    keyLock: GOES_ACROSS,
    /* triangle choke: pulls RaitoZ down between the legs */
    triangle: [
      [0.18, KP(0, -216, [-86, -36], [76, -25], { lean: 0.14, na: 0.3, gh: 1 }), both],
      [
        0.18,
        KP(64, -214, [-64, -34], [140, -190], {
          lean: -0.2,
          yaw: 0.9,
          hyaw: 1,
          na: 0.4,
          fa: -1,
          fl: 0.9,
          gh: 1,
        }),
        both,
      ],
      [
        0.24,
        KP(60, -80, [96, -27], [150, -206], {
          lean: -0.95,
          yaw: 0.9,
          hyaw: 0.9,
          head: 0.5,
          fa: -0.9,
          fl: 0.9,
          gh: 1,
        }),
        inn,
      ],
      [
        0.18,
        KP(64, -80, [96, -236], [140, -180], {
          lean: -1.4,
          yaw: 0.9,
          hyaw: 0.9,
          head: 0.7,
          na: -0.9,
          nl: 0.9,
          fa: -0.5,
          fl: 0.9,
          gh: 1,
          gt: 0.6,
        }),
        both,
      ],
      [0.24, LOCKED(), both],
      [0.24, LOCKED({ py: -92, nay: -196 }), both],
      [1.1, LOCKED({ py: -94, nay: -192 }), both],
    ],
    /* rear choke: ducks under the punch, steps behind, arm under the chin and sits down */
    rearChoke: [
      [
        0.18,
        KP(-100, -166, [-90, -40], [86, -25], { lean: 0.56, nhx: 60, nhy: -10, fhx: 96, fhy: -20, na: 0.4 }),
        both,
      ],
      [
        0.2,
        KP(80, -162, [70, -25], [-70, -44], { lean: 0.6, nhx: 60, nhy: 0, fhx: 90, fhy: -10, fa: 0.5 }),
        (t) => t,
      ],
      [
        0.15,
        KP(236, -214, [-50, -40], [56, -26], {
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
        KP(262, -232, [-56, -34], [40, -26], {
          dir: -1,
          lean: 0.1,
          yaw: 1.3,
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
        KP(268, -226, [-56, -34], [40, -26], {
          dir: -1,
          lean: -0.08,
          yaw: 1.3,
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
      [0.34, CHOKE(), inn],
      [0.2, CHOKE({ lean: -0.08 }), both],
      [1.2, CHOKE({ lean: -0.1 }), both],
    ],
    /* straight ankle lock: sits down, squeezes the ankle under the arm and leans back */
    ankleLock: [
      [0.16, KP(-20, -190, [-86, -36], [88, -25], { lean: 0.3, na: 0.36 }), both],
      [
        0.18,
        KP(40, -96, [70, -27], [160, -34], {
          lean: -0.2,
          yaw: 0.9,
          hyaw: 0.9,
          head: 0.2,
          nhx: 110,
          nhy: 60,
          fhx: 130,
          fhy: 80,
          fa: -0.6,
          fl: 0.9,
        }),
        inn,
      ],
      [
        0.16,
        KP(50, -58, [110, -70], [150, -50], {
          lean: -0.3,
          yaw: 0.9,
          hyaw: 0.9,
          head: 0.2,
          nhx: 120,
          nhy: 60,
          fhx: 130,
          fhy: 70,
          na: -0.4,
          nl: 0.9,
          fa: -0.7,
          fl: 0.9,
        }),
        both,
      ],
      [0.26, SQUEEZE({ lean: -0.36 }), both],
      [0.26, SQUEEZE(), both],
      [0.24, SQUEEZE({ lean: -0.7, py: -58 }), both],
      [1.1, SQUEEZE({ lean: -0.76, py: -60 }), both],
    ],
  };
};

export const COBRA_HOLDS = groundHolds(STANCE);

/* ---------- What happens to RaitoZ at the same time ---------- */
const TAKEN_DOWN: Keyframe[] = [
  [0.24, STAND(200), both],
  [0.06, STAND(204, { lean: 0.3 }), both],
  [
    0.14,
    VP(216, -226, [30, 190], [70, 186], {
      lean: 0.5,
      head: 0.2,
      nhx: 70,
      nhy: 60,
      fhx: 100,
      fhy: 40,
      na: -0.1,
    }),
    both,
  ],
  [
    0.22,
    VP(226, -50, [140, 120], [120, 170], {
      rot: -1.571,
      lean: 0.1,
      head: 0.3,
      nhx: 60,
      nhy: -40,
      fhx: 90,
      fhy: -50,
      na: 0.3,
      fa: 0.3,
    }),
    (t) => t,
  ],
];
/* On his back, head away from Cobra */
const ON_BACK = (q: Partial<Pose> = {}) =>
  VP(224, -48, [-20, 196], [-10, 212], {
    rot: -1.571,
    lean: 0.1,
    head: 0.05,
    nhx: 60,
    nhy: 40,
    fhx: 80,
    fhy: 30,
    ...q,
  });
/* Protects his face with both arms */
const COVER = (q: Partial<Pose> = {}) => ON_BACK({ nhx: 80, nhy: -20, fhx: 100, fhy: -40, ...q });
/* On his knees, the head between Cobra's thighs */
const TRAPPED = (q: Partial<Pose> = {}) =>
  VP(262, -146, [-128, 122], [-96, 122], {
    lean: 1.6,
    yaw: 1,
    hyaw: 1,
    head: -0.3,
    nhx: 10,
    nhy: 112,
    fhx: 146,
    fhy: 48,
    na: 1.3,
    fa: 1.3,
    ...q,
  });
/* Sits in front of Cobra */
const SEATED = (q: Partial<Pose> = {}) =>
  VP(158, -50, [186, 24], [206, 24], {
    lean: -0.3,
    head: 0.1,
    yaw: 1,
    hyaw: 1,
    nhx: 56,
    nhy: 16,
    fhx: 66,
    fhy: 6,
    na: -0.5,
    fa: -0.5,
    ...q,
  });
/* On his back, one leg caught */
const CAUGHT = (q: Partial<Pose> = {}) =>
  VP(190, -48, [56, 236], [0, 170], {
    rot: -1.571,
    lean: 0.1,
    head: 0.14,
    nhx: 60,
    nhy: 30,
    fhx: 80,
    fhy: 10,
    ...q,
  });

export const RAITO_HELD_BY_COBRA: Record<`held-${CobraGrip}`, Keyframe[]> = {
  'held-takedown': [
    ...TAKEN_DOWN,
    [0.5, COVER(), both],
    [0.14, COVER(), both],
    [0.06, ON_BACK({ head: 0.3, nhx: 60, nhy: 10, fhx: 80, fhy: -10 }), out],
    [0.24, COVER({ head: 0.1 }), both],
    [0.06, ON_BACK({ head: 0.32, nhx: 60, nhy: 10, fhx: 80, fhy: -10 }), out],
    [0.5, ON_BACK(), both],
  ],
  'held-armBar': [
    ...TAKEN_DOWN,
    [0.2, COVER(), both],
    [0.5, ON_BACK(), both],
    [0.5, ON_BACK(), both],
    ...TAP(ON_BACK({ nhx: 46, nhy: 112, head: -0.04 }), ON_BACK({ nhx: 10, nhy: 150, head: -0.02 }), 4, 0.11),
  ],
  'held-keyLock': [
    ...TAKEN_DOWN,
    [0.2, COVER(), both],
    [0.5, ON_BACK(), both],
    [0.5, ON_BACK({ fhx: 90, fhy: -60 }), both],
    ...TAP(
      ON_BACK({ fhx: 100, fhy: -70, head: -0.06 }),
      ON_BACK({ fhx: 84, fhy: -20, head: -0.02 }),
      4,
      0.11,
    ),
  ],
  'held-triangle': [
    [0.18, STAND(204, { lean: 0.06 }), both],
    [
      0.18,
      VP(204, -230, [-76, 200], [56, 204], { lean: 0.34, nhx: 80, nhy: 30, fhx: 120, fhy: 10, na: 0.4 }),
      both,
    ],
    [
      0.24,
      VP(244, -164, [-124, 134], [-70, 138], {
        lean: 1.15,
        head: -0.2,
        nhx: 50,
        nhy: 110,
        fhx: 130,
        fhy: 20,
        na: 1,
        fa: 0.9,
      }),
      inn,
    ],
    [0.18, TRAPPED({ lean: 1.45 }), both],
    [0.24, TRAPPED(), both],
    [0.24, TRAPPED({ head: -0.2 }), both],
    ...TAP(
      TRAPPED({ lean: 1.62, head: -0.14, nhx: 16, nhy: 72 }),
      TRAPPED({ lean: 1.62, head: -0.1, nhx: 10, nhy: 120 }),
      5,
      0.11,
    ),
  ],
  'held-rearChoke': [
    [
      0.18,
      VP(206, -232, [-90, 198], [84, 207], {
        lean: 0.12,
        yaw: 0.62,
        fhx: 160,
        fhy: -24,
        nhx: 40,
        nhy: 20,
        na: 0.4,
      }),
      out,
    ],
    [
      0.2,
      VP(204, -232, [-88, 198], [84, 207], {
        lean: 0.14,
        yaw: 0.62,
        fhx: 150,
        fhy: -6,
        nhx: 40,
        nhy: 20,
        na: 0.4,
      }),
      both,
    ],
    [0.15, VP(204, -236, [-80, 202], [76, 211], { lean: 0.04, fhx: 110, fhy: 20, na: 0.4 }), both],
    [
      0.15,
      VP(206, -236, [-76, 204], [70, 211], { lean: -0.06, nhx: 44, nhy: -20, fhx: 60, fhy: -20, na: 0.4 }),
      both,
    ],
    [
      0.16,
      VP(212, -232, [-50, 204], [76, 206], {
        lean: -0.2,
        nhx: 44,
        nhy: -24,
        fhx: 56,
        fhy: -18,
        na: 0.3,
        fa: -0.2,
      }),
      both,
    ],
    [0.34, SEATED(), inn],
    [0.2, SEATED({ lean: -0.66, head: 0.24 }), both],
    [0.24, SEATED({ lean: -0.66, head: 0.24 }), both],
    ...TAP(
      SEATED({ lean: -0.66, head: 0.2, nhx: 84, nhy: 40 }),
      SEATED({ lean: -0.66, head: 0.24 }),
      4,
      0.12,
    ),
  ],
  'held-ankleLock': [
    [0.34, STAND(200, { lean: 0.06 }), both],
    [
      0.16,
      VP(204, -214, [-60, 182], [110, 160], {
        rot: -0.3,
        lean: -0.06,
        head: 0.2,
        nhx: 60,
        nhy: -20,
        fhx: 110,
        fhy: -50,
        na: 0.2,
        fa: -0.3,
      }),
      both,
    ],
    [
      0.26,
      VP(204, -50, [80, 206], [30, 160], {
        rot: -1.571,
        lean: 0.06,
        head: 0.3,
        nhx: 40,
        nhy: -90,
        fhx: 70,
        fhy: -100,
      }),
      (t) => t * t,
    ],
    [0.3, CAUGHT(), both],
    [0.3, CAUGHT({ head: 0.1, fhy: 30 }), both],
    ...TAP(
      CAUGHT({ lean: 0.2, head: 0.34, nhx: 46, nhy: 112 }),
      CAUGHT({ lean: 0.18, head: 0.3, nhx: -20, nhy: 150 }),
      5,
      0.11,
    ),
  ],
};
