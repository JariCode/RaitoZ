/* Iwao's belt lift: both fighters move together, so the poses of the pair are side by side here. */
import { both, inn } from '../Fighter';
import type { Keyframe, Pose } from '../Fighter';
import { P, STANCE as RAITO } from '../raitoMoves';
import type { IwaoGrip } from '../raitoMoves';

export const GAP = 440; // distance between the fighters
/* Wide low stance, open hands in front. pn, pf = near or far palm thrust, fingers up. ft = fists. jg = the belly wobbles.
   sq = near knee points outwards in a front-facing squat. sw, sa = swing of the near arm. */
export const STANCE: Pose = P({
  px: -30,
  py: -198,
  lean: 0.24,
  yaw: 0.8,
  hyaw: 0.8,
  head: -0.12,
  nhx: 108,
  nhy: 48,
  fhx: 160,
  fhy: 8,
  nax: -172,
  nay: -30,
  na: 0.16,
  nl: 1,
  fax: 80,
  fay: -25,
  fa: 0,
  fl: 1,
  pn: 0,
  pf: 0,
  ft: 0,
  jg: 0,
  sq: 0,
  sw: 0,
  sa: 0.75,
});

/* X runs from Iwao towards RaitoZ. KP = Iwao, feet on the floor. VP = RaitoZ, feet measured from his pelvis.
   rot = the whole body turns around the pelvis. gw = hands on RaitoZ's belt. */
type Foot = [number, number];
const KP = (X: number, py: number, n: Foot, f: Foot, q: Partial<Pose> = {}): Pose => {
  const px = X + GAP / 2;
  return { ...STANCE, px, py, nax: px + n[0], nay: n[1], fax: px + f[0], fay: f[1], na: 0, fa: 0, ...q };
};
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

/* Pulls RaitoZ against the belly, lifts him off the mat and drops him on his back */
export const IWAO_HOLDS: Record<IwaoGrip, Keyframe[]> = {
  lift: [
    [
      0.3,
      KP(-124, -182, [-150, -36], [96, -25], { lean: 0.44, nhx: 130, nhy: 60, fhx: 160, fhy: 50, na: 0.3 }),
      both,
    ],
    [
      0.2,
      KP(-104, -180, [-134, -30], [92, -25], {
        lean: 0.2,
        nhx: 130,
        nhy: 70,
        fhx: 150,
        fhy: 60,
        gw: 1,
        head: -0.1,
      }),
      both,
    ],
    [
      0.36,
      KP(-100, -206, [-96, -25], [84, -25], { lean: -0.2, yaw: 0.8, hyaw: 0.8, head: 0.02, gw: 1 }),
      both,
    ],
    [
      0.24,
      KP(-100, -202, [-96, -25], [84, -25], { lean: -0.16, yaw: 0.8, hyaw: 0.8, head: 0.06, gw: 1 }),
      both,
    ],
    [0.18, KP(-100, -208, [-96, -25], [84, -25], { lean: -0.22, yaw: 0.8, hyaw: 0.8, head: 0, gw: 1 }), both],
    [
      0.18,
      KP(-76, -172, [-150, -36], [104, -25], {
        lean: 0.66,
        yaw: 0.9,
        hyaw: 0.9,
        head: -0.3,
        nhx: 140,
        nhy: 90,
        fhx: 160,
        fhy: 80,
        na: 0.3,
        gw: 0.7,
      }),
      inn,
    ],
    [
      0.9,
      KP(-84, -188, [-130, -28], [100, -25], { lean: 0.3, nhx: 100, nhy: 60, fhx: 140, fhy: 40, jg: 0.6 }),
      both,
    ],
  ],
};
export const RAITO_HELD_BY_IWAO: Record<`held-${IwaoGrip}`, Keyframe[]> = {
  'held-lift': [
    [0.3, STAND(206, { lean: 0.06 }), both],
    [0.2, STAND(150, { lean: -0.04, nhx: 70, nhy: -20, fhx: 90, fhy: -50, na: 0.4 }), both],
    [
      0.36,
      VP(122, -322, [-16, 230], [30, 222], {
        lean: -0.1,
        head: -0.1,
        nhx: 70,
        nhy: -40,
        fhx: 84,
        fhy: -70,
        na: 0.8,
        fa: 0.7,
      }),
      both,
    ],
    [
      0.24,
      VP(122, -318, [24, 222], [-10, 230], {
        lean: -0.06,
        head: -0.25,
        nhx: 80,
        nhy: -20,
        fhx: 90,
        fhy: -60,
        na: 0.5,
        fa: 0.8,
      }),
      both,
    ],
    [
      0.18,
      VP(120, -328, [-30, 226], [40, 216], {
        lean: -0.14,
        head: 0,
        nhx: 60,
        nhy: -50,
        fhx: 80,
        fhy: -76,
        na: 0.8,
        fa: 0.5,
      }),
      both,
    ],
    [
      0.18,
      VP(196, -50, [80, 186], [110, 170], {
        rot: -1.571,
        lean: 0.1,
        head: 0.3,
        nhx: 60,
        nhy: -60,
        fhx: 80,
        fhy: -50,
        na: 0.5,
        fa: 0.5,
      }),
      inn,
    ],
    [
      0.9,
      VP(200, -48, [-20, 196], [60, 170], {
        rot: -1.571,
        lean: 0.06,
        head: 0.05,
        nhx: -10,
        nhy: 120,
        fhx: 70,
        fhy: 20,
        fa: 0.3,
      }),
      both,
    ],
  ],
};
