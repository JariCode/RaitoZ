/* Varjo's holds are the ones of Cobra and Aoi, started from his own stance. What happens to RaitoZ is the same too. */
import type { Keyframe, Pose } from '../Fighter';
import { P } from '../raitoMoves';
import type { CobraGrip } from '../raitoMoves';
import { shoulderThrow } from './aoiHolds';
import { groundHolds } from './cobraHolds';

/* Upright and calm: front hand low, rear fist by the chin */
export const STANCE: Pose = P({
  px: -16,
  py: -250,
  lean: 0.05,
  yaw: 0.85,
  hyaw: 0.8,
  head: 0.06,
  nhx: 72,
  nhy: -14,
  fhx: 136,
  fhy: 14,
  nax: -100,
  nay: -34,
  na: 0.3,
  nl: 1,
  fax: 74,
  fay: -25,
  fa: 0,
  fl: 1,
  mk: 0,
});
export const pose = (o: Partial<Pose>): Pose => ({ ...STANCE, ...o });
export const GAP = 400; // distance between the fighters

export const VARJO_HOLDS: Record<CobraGrip | 'shoulderThrow', Keyframe[]> = {
  ...groundHolds(STANCE),
  shoulderThrow: shoulderThrow(STANCE),
};
