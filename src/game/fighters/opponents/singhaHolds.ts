/* Singha's stance and the clinch: both fighters move together, so the poses of the pair are side by side here. */
import { both, out } from '../Fighter';
import type { Keyframe, Pose } from '../Fighter';
import { P, STANCE } from '../raitoMoves';
import type { SinghaGrip } from '../raitoMoves';

export const GAP = 400; // distance between the fighters
/* The long legs lift the hips this much. The poses are drawn without it, and tall() adds it. */
const TALL = 38;
export const tall = (p: Pose): Pose => ({ ...p, py: p.py - TALL });
export const tallMoves = (moves: Record<string, Keyframe[]>) =>
  Object.fromEntries(
    Object.entries(moves).map(([name, frames]) => [
      name,
      frames.map(([d, p, ease]): Keyframe => [d, tall(p), ease]),
    ]),
  );

/* Tall stance, hands high, weight on the back leg */
export const LOW: Pose = P({
  px: -16,
  py: -240,
  lean: 0.03,
  yaw: 0.85,
  hyaw: 0.8,
  head: 0.1,
  nhx: 78,
  nhy: -28,
  fhx: 118,
  fhy: -46,
  nax: -92,
  nay: -34,
  na: 0.34,
  nl: 1,
  fax: 66,
  fay: -25,
  fa: 0,
  fl: 1,
  kw: 0,
  ex: 0,
  ey: 0,
  ga: 0,
  mk: 0,
  op: 0,
});
export const pose = (o: Partial<Pose>): Pose => ({ ...LOW, ...o });

/* Clinch: both hands lock behind the neck, the head is pulled down and the knees rise into the belly. gn = hands behind the neck. */
const LOCKED = (q: Partial<Pose> = {}) =>
  pose({
    px: 182,
    py: -238,
    lean: 0.02,
    yaw: 1,
    hyaw: 1,
    head: 0.16,
    nhx: 100,
    nhy: -20,
    fhx: 110,
    fhy: -30,
    nax: 84,
    nay: -34,
    na: 0.34,
    fax: 212,
    fa: 0,
    gn: 1,
    ...q,
  });
const NEAR_KNEE = (q: Partial<Pose> = {}) =>
  LOCKED({ px: 196, py: -250, lean: -0.2, hyaw: 1.3, nax: 236, nay: -206, na: 0.7, nl: 0.9, fax: 190, ...q });
const FAR_KNEE = (q: Partial<Pose> = {}) =>
  LOCKED({
    px: 190,
    py: -250,
    lean: -0.16,
    hyaw: 0.9,
    nax: 150,
    nay: -28,
    na: 0.1,
    fax: 244,
    fay: -206,
    fa: 0.7,
    ...q,
  });
export const SINGHA_HOLDS: Record<SinghaGrip, Keyframe[]> = {
  clinch: [
    [0.2, LOCKED({ px: 120, py: -234, lean: 0.1, gn: 0.4, fax: 170, nax: 10 }), both],
    [0.16, LOCKED(), both],
    [0.16, LOCKED({ lean: -0.06 }), both],
    [0.12, NEAR_KNEE(), out],
    [0.12, LOCKED(), both],
    [0.12, LOCKED({ lean: -0.06 }), both],
    [0.12, FAR_KNEE(), out],
    [0.12, LOCKED(), both],
    [0.12, LOCKED({ lean: -0.06 }), both],
    [0.12, NEAR_KNEE({ py: -256 }), out],
    [0.16, LOCKED(), both],
    [0.3, LOW, both],
  ],
};

/* What happens to RaitoZ at the same time: bent down by the neck, every knee lifts him a little */
const BENT = (q: Partial<Pose> = {}) =>
  P({
    px: 20,
    py: -224,
    lean: 0.66,
    yaw: 0.9,
    hyaw: 0.85,
    head: 0.3,
    nhx: 84,
    nhy: 70,
    fhx: 110,
    fhy: 60,
    nax: -120,
    na: 0.36,
    fax: 66,
    ...q,
  });
const HURT = (q: Partial<Pose> = {}) =>
  BENT({ px: 2, py: -236, lean: 0.74, head: 0.36, nax: -124, na: 0.5, ...q });
export const RAITO_HELD_BY_SINGHA: Record<`held-${SinghaGrip}`, Keyframe[]> = {
  'held-clinch': [
    [0.2, STANCE, both],
    [0.16, BENT({ lean: 0.42 }), both],
    [0.2, BENT(), both],
    [0.1, HURT(), out],
    [0.14, BENT({ px: 10 }), both],
    [0.12, BENT({ px: 10 }), both],
    [0.1, HURT({ px: -4 }), out],
    [0.14, BENT({ px: 6 }), both],
    [0.12, BENT({ px: 6 }), both],
    [0.1, HURT({ px: -10 }), out],
    [0.16, BENT({ px: -10, lean: 0.5 }), both],
    [
      0.26,
      P({ px: -40, py: -212, lean: 0.4, head: 0.2, nhx: 50, nhy: 76, fhx: 80, fhy: 76, nax: -150, fax: 40 }),
      both,
    ],
    [0.34, STANCE, both],
  ],
};
