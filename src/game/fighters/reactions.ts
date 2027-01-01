/* What happens to an opponent: hits and RaitoZ's holds. The poses follow the opponent's own stance, leg length
   and distance, so every opponent gets them from here. */
import { both, inn, out } from './Fighter';
import type { Body, Keyframe, Pose } from './Fighter';
import type { Grip, Hurt } from './raitoMoves';

export type Held = `held-${Grip}`;
type Reaction = Exclude<Hurt, 'hurtLeg'> | Held;

const LEGS = 284;
const SHOULDER = 54;
const YAW = 1.02; // leg length, shoulder width and turn of the body the holds are drawn for
/* Taps the mat or the arm to give up */
const TAP = (a: Pose, b: Pose, n: number, d: number) =>
  Array.from({ length: n }, (): Keyframe[] => [
    [d, a, both],
    [d, b, inn],
  ]).flat();

/* size = how much larger the opponent is drawn: his place and height in the holds are divided by it */
export function reactions(body: Body, stance: Pose, gap: number, size = 1): Record<Reaction, Keyframe[]> {
  /* ---------- Hits: hip and feet as changes to the stance ---------- */
  const hurt = (px: number, py: number, nax: number, fax: number, q: Partial<Pose>): Pose => ({
    ...stance,
    px: stance.px + px,
    py: stance.py + py,
    nax: stance.nax + nax,
    fax: stance.fax + fax,
    ...q,
  });
  const hurtBody: Keyframe[] = [
    // folds over the hit
    [
      0.08,
      hurt(-42, 8, -26, -26, { lean: 0.4, yaw: 0.9, head: 0.3, nhx: 92, nhy: 52, fhx: 112, fhy: 62 }),
      out,
    ],
    [
      0.2,
      hurt(-68, 18, -60, -54, {
        lean: 0.44,
        yaw: 0.85,
        head: 0.26,
        nhx: 70,
        nhy: 76,
        fhx: 88,
        fhy: 84,
        na: 0.5,
      }),
      both,
    ],
    [0.26, hurt(-36, 10, -32, -30, { lean: 0.16, head: 0.1, nhx: 50, nhy: 40, fhx: 98, fhy: 44 }), both],
    [0.26, stance, both],
  ];
  const hurtHead: Keyframe[] = [
    // the head snaps back
    [
      0.08,
      hurt(-18, 2, 0, 0, { lean: -0.16, yaw: 0.6, head: -0.4, nhx: 30, nhy: 40, fhx: 96, fhy: 50 }),
      out,
    ],
    [
      0.17,
      hurt(-36, 8, -28, 0, {
        lean: -0.24,
        yaw: 0.55,
        head: -0.36,
        nhx: 20,
        nhy: 56,
        fhx: 88,
        fhy: 66,
        na: 0.5,
      }),
      both,
    ],
    [0.25, hurt(-26, 8, -24, 0, { lean: 0.08, head: 0.2, nhx: 44, nhy: 30, fhx: 98, fhy: 40 }), both],
    [0.26, stance, both],
  ];
  const push: Keyframe[] = [
    // flies back
    [
      0.09,
      hurt(-60, 14, -46, -50, { lean: 0.42, yaw: 0.9, head: 0.3, nhx: 96, nhy: 60, fhx: 116, fhy: 66 }),
      out,
    ],
    [
      0.24,
      hurt(-100, 28, -96, -86, {
        lean: 0.4,
        yaw: 0.85,
        head: 0.24,
        nhx: 80,
        nhy: 80,
        fhx: 96,
        fhy: 86,
        na: 0.55,
      }),
      out,
    ],
    [0.28, hurt(-62, 12, -58, -50, { lean: 0.14, head: 0.1, nhx: 50, nhy: 40, fhx: 98, fhy: 44 }), both],
    [0.3, stance, both],
  ];

  /* ---------- Holds ---------- */
  /* X = place of the hip on the stage, n and f = ankles [forward, down] from the hip. Shorter legs stand lower, the feet stay on the floor. */
  const k = (body.thigh + body.shin) / LEGS;
  const lift = (size - 1) * 150; // a larger body is thicker, so its hip stays higher above the mat
  const OP = (
    X: number,
    py: number,
    n: [number, number],
    f: [number, number],
    q: Partial<Pose> = {},
  ): Pose => {
    const px = (gap / 2 - X) / size;
    const y = !q.rot && py < -200 ? py + n[1] * (1 - k) : (q.rot ? py - lift : py) / size;
    // hands are measured from the shoulders, so they stay in front of wide ones too
    const o = { ...stance, ...q };
    const wide = body.sw * Math.cos(o.yaw) - SHOULDER * Math.cos(q.yaw ?? YAW);
    return {
      ...o,
      nhx: o.nhx - wide,
      fhx: o.fhx + wide,
      px,
      py: y,
      nax: px + n[0] * k,
      nay: y + n[1] * k,
      fax: px + f[0] * k,
      fay: y + f[1] * k,
      na: q.na ?? 0,
      fa: q.fa ?? 0,
    };
  };
  const SEOIO: Keyframe[] = [
    [
      0.17,
      OP(192, -274, [-76, 238], [72, 244], { lean: 0.08, nhx: 60, nhy: 10, fhx: 120, fhy: 0, na: 0.42 }),
      both,
    ],
    [
      0.13,
      OP(178, -274, [-76, 234], [56, 244], { lean: 0.22, nhx: 70, nhy: 20, fhx: 130, fhy: -10, na: 0.5 }),
      both,
    ],
    [
      0.12,
      OP(150, -264, [-60, 226], [30, 234], {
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
      OP(104, -318, [-40, 256], [-4, 262], {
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
      OP(10, -392, [-26, 262], [30, 250], {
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
      OP(-130, -292, [10, 250], [56, 240], {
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
      OP(-222, -50, [-18, 216], [-20, 262], {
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
  const DOWN = (q: Partial<Pose> = {}) =>
    OP(-222, -50, [-18, 216], [-20, 262], {
      rot: 4.712,
      lean: 0,
      head: 0.1,
      nhx: -28,
      nhy: 160,
      ned: -1,
      fhx: 60,
      fhy: -130,
      na: 1.57,
      fa: 0.4,
      ...q,
    });
  const thrown: Keyframe[] = [...SEOIO, [0.76, DOWN({ head: 0.02 }), both]];
  const locked: Keyframe[] = [
    ...SEOIO,
    [0.4, DOWN({ head: 0.02 }), both],
    [0.22, DOWN({ head: -0.1, lean: -0.06 }), both],
    ...TAP(
      DOWN({ head: -0.14, lean: -0.07, nhx: 46, nhy: 112 }),
      DOWN({ head: -0.12, lean: -0.07, nhx: -30, nhy: 162 }),
      4,
      0.1,
    ),
  ]; // the elbow stays on the mat, the forearm taps
  const PINNED = (q: Partial<Pose> = {}) =>
    OP(96, -48, [-20, 196], [-22, 216], {
      rot: -1.571,
      lean: 0.12,
      head: 0.2,
      nhx: 60,
      nhy: -20,
      fhx: 70,
      fhy: -10,
      na: 1.57,
      fa: 1.57,
      ...q,
    });
  const STRUCK = (q: Partial<Pose> = {}) => PINNED({ nhx: 46, nhy: 60, fhx: 60, fhy: 50, ...q });
  const pinned: Keyframe[] = [
    [
      0.16,
      OP(150, -268, [-96, 232], [78, 240], {
        lean: 0.12,
        yaw: 0.62,
        fhx: 168,
        fhy: -10,
        nhx: 40,
        nhy: 20,
        na: 0.4,
      }),
      out,
    ],
    [
      0.17,
      OP(142, -266, [-84, 232], [66, 240], {
        lean: 0.26,
        yaw: 0.7,
        fhx: 130,
        fhy: 40,
        nhx: 70,
        nhy: 60,
        na: 0.5,
      }),
      both,
    ],
    [
      0.17,
      OP(172, -284, [20, 246], [60, 236], {
        rot: -0.6,
        lean: 0.3,
        fhx: 110,
        fhy: 30,
        nhx: 80,
        nhy: 50,
        na: 0.4,
      }),
      both,
    ],
    [
      0.17,
      OP(104, -50, [90, 210], [110, 196], {
        rot: -1.571,
        lean: 0.1,
        head: 0.3,
        nhx: 60,
        nhy: -60,
        fhx: 80,
        fhy: -50,
        na: 0.6,
        fa: 0.6,
      }),
      inn,
    ],
    [0.3, PINNED(), both],
    [0.16, PINNED({ nhx: 70, nhy: 0 }), both],
    [0.28, STRUCK({ head: 0.16 }), both],
    [0.06, STRUCK({ head: -0.16 }), out],
    [0.26, STRUCK({ head: 0.14 }), both],
    [0.08, STRUCK({ head: 0.14 }), both],
    [0.06, STRUCK({ head: -0.2 }), out],
    [0.3, STRUCK({ head: 0.1 }), both],
    [0.5, STRUCK({ head: 0.06 }), both],
  ];
  const SAT = (q: Partial<Pose> = {}) =>
    OP(114, -50, [206, 24], [224, 24], {
      lean: -0.4,
      head: -0.05,
      yaw: 1.1,
      nhx: 36,
      nhy: 10,
      fhx: 40,
      fhy: 4,
      na: -0.9,
      fa: -0.9,
      ...q,
    });
  const choked: Keyframe[] = [
    [
      0.18,
      OP(150, -268, [-96, 232], [78, 240], {
        lean: 0.12,
        yaw: 0.62,
        fhx: 172,
        fhy: -10,
        nhx: 40,
        nhy: 20,
        na: 0.4,
      }),
      out,
    ],
    [
      0.2,
      OP(146, -268, [-92, 232], [78, 240], {
        lean: 0.14,
        yaw: 0.62,
        fhx: 160,
        fhy: 4,
        nhx: 40,
        nhy: 20,
        na: 0.4,
      }),
      both,
    ],
    [0.15, OP(150, -274, [-80, 236], [70, 246], { lean: 0.04, fhx: 110, fhy: 30, na: 0.4 }), both],
    [
      0.15,
      OP(152, -274, [-76, 238], [66, 246], { lean: -0.06, nhx: 30, nhy: -30, fhx: 60, fhy: -20, na: 0.4 }),
      both,
    ],
    [
      0.16,
      OP(160, -268, [-50, 236], [76, 240], {
        lean: -0.24,
        nhx: 34,
        nhy: -24,
        fhx: 50,
        fhy: -18,
        na: 0.3,
        fa: -0.2,
      }),
      both,
    ],
    [0.34, SAT(), inn],
    [0.2, SAT({ lean: -0.46 }), both],
    [0.2, SAT({ lean: -0.46 }), both],
    ...TAP(SAT({ lean: -0.46, tp: 1 }), SAT({ lean: -0.46, tp: 0 }), 4, 0.1),
  ];
  return {
    hurtHead,
    hurtBody,
    push,
    'held-throw': thrown,
    'held-lock': locked,
    'held-wrestle': pinned,
    'held-choke': choked,
  };
}
