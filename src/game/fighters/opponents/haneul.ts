/* Haneul, the taekwondo fighter: appearance, poses and moves. Drawn facing right, the scene mirrors him. */
import { INK, TAU, blend, both, clamp, ik, inn, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { B, P } from '../Raito';
import { gait } from '../raitoBack';
import { Rival } from '../Rival';
import type { Exchange } from '../Rival';

const sin = Math.sin;
const cos = Math.cos;

/* ---------- Colours: near side and far side ---------- */
const HGI: Tones = { lo: '#a9b1c6', mid: '#e6e9f2', hi: '#ffffff' };
const HGIF: Tones = { lo: '#8790a8', mid: '#bcc4d6', hi: '#d9deea' };
const HSK: Tones = { lo: '#a86a45', mid: '#e6ae82', hi: '#fad3ac' };
const HSKF: Tones = { lo: '#8d5838', mid: '#c48c62', hi: '#dca97e' };

/* ---------- Measurements, poses and moves ---------- */
/* Same skeleton as RaitoZ, longer legs and a narrower body */
const HB: Body = {
  sw: 54,
  sd: 38,
  hw: 26,
  torso: 160,
  chest: 138,
  thigh: 144,
  shin: 140,
  upper: 88,
  fore: 86,
};
const STANCE: Pose = P({
  px: -4,
  py: -276,
  lean: 0.03,
  yaw: 1.02,
  hyaw: 1.05,
  head: 0.05,
  nhx: 46,
  nhy: 18,
  fhx: 104,
  fhy: 32,
  nax: -72,
  nay: -36,
  na: 0.42,
  nl: 1,
  fax: 70,
  fay: -30,
  fa: 0.16,
  fl: 1,
});
const HP = (o: Partial<Pose>): Pose => ({ ...STANCE, ...o });
/* high kick, only shown in the introduction: knee up, the hip turns, toes up */
const CHAMBER = HP({
  px: 16,
  py: -292,
  lean: -0.16,
  yaw: 0.85,
  hyaw: 1.2,
  head: 0.12,
  nhx: 6,
  nhy: 54,
  fhx: 84,
  fhy: 10,
  nax: 104,
  nay: -238,
  na: -0.35,
  nl: 0.9,
  fax: 60,
  fay: -34,
  fa: 0.26,
  fl: 0.8,
});
const HIGHK = HP({
  px: 22,
  py: -298,
  lean: -0.52,
  yaw: 0.75,
  hyaw: 1.3,
  head: 0.34,
  nhx: -58,
  nhy: 96,
  fhx: 66,
  fhy: 44,
  nax: 284,
  nay: -452,
  na: -1.98,
  nl: 0.75,
  fax: 56,
  fay: -36,
  fa: 0.3,
  fl: 0.55,
});
/* On screen the near leg is Haneul's left: side, round, back and jump kick. The far one is his right: front and axe kick. */
/* side kick (yoko geri): side towards the opponent, knee to the chest, upper body leans away,
   the leg pushes out straight and level, the heel and the edge of the foot hit */
const SIDET = HP({
  px: 14,
  py: -286,
  lean: -0.06,
  yaw: 1.95,
  hyaw: 1.9,
  head: 0.05,
  nhx: 48,
  nhy: 30,
  fhx: 62,
  fhy: 0,
  nax: 24,
  nay: -140,
  na: 0.3,
  nl: 0.8,
  fax: 30,
  fay: -28,
  fa: 0.05,
  fl: -0.4,
}); // the turn: head and eyes lead
const SIDEC = HP({
  px: 24,
  py: -306,
  lean: -0.42,
  yaw: 2.8,
  hyaw: 2.8,
  head: 0.14,
  nhx: 84,
  nhy: 44,
  fhx: 52,
  fhy: 4,
  nax: 118,
  nay: -306,
  na: 0,
  nl: 1,
  fax: 24,
  fay: -26,
  fa: 0,
  fl: -0.9,
});
const SIDEK = HP({
  px: 26,
  py: -332,
  lean: -0.76,
  yaw: 2.7,
  hyaw: 2.95,
  head: 0.24,
  nhx: 104,
  nhy: 44,
  fhx: 46,
  fhy: 6,
  nax: 350,
  nay: -336,
  na: 0,
  nl: 1,
  fax: 20,
  fay: -26,
  fa: 0,
  fl: -1,
});
/* round kick to the head with the rear leg: knee up from the side, the hip turns over (back to the viewer),
   the shin whips up in an arc and the top of the foot hits */
const ROUNDC = HP({
  px: 10,
  py: -290,
  lean: -0.1,
  yaw: 1.5,
  hyaw: 1.5,
  head: 0.08,
  nhx: 0,
  nhy: 60,
  fhx: 84,
  fhy: 4,
  nax: -20,
  nay: -276,
  na: 0.9,
  nl: 0.8,
  fax: 52,
  fay: -30,
  fa: 0.12,
  fl: 0.35,
});
const ROUNDM = HP({
  px: 18,
  py: -300,
  lean: -0.36,
  yaw: 2.3,
  hyaw: 2.3,
  head: 0.24,
  nhx: -10,
  nhy: 84,
  fhx: 60,
  fhy: -6,
  nax: 160,
  nay: -318,
  na: 0.4,
  nl: 0.8,
  fax: 56,
  fay: -28,
  fa: 0.05,
  fl: -0.5,
});
const ROUNDK = HP({
  px: 22,
  py: -312,
  lean: -0.54,
  yaw: 2.75,
  hyaw: 2.75,
  head: 0.36,
  nhx: -26,
  nhy: 108,
  fhx: 52,
  fhy: -14,
  nax: 280,
  nay: -462,
  na: 0,
  nl: 1,
  fax: 54,
  fay: -27,
  fa: 0,
  fl: -1,
});
/* back kick (ushiro geri): spins with the back first, the head turns with the body, knee to the chest,
   upper body bends away and the heel drives straight back, toes down */
const BACKT = HP({
  px: 12,
  py: -286,
  lean: -0.08,
  yaw: -0.1,
  hyaw: -0.25,
  head: 0.06,
  nhx: -34,
  nhy: 52,
  fhx: 50,
  fhy: 44,
  nax: -6,
  nay: -84,
  na: 0.1,
  nl: -0.3,
  fax: 52,
  fay: -28,
  fa: 0.05,
  fl: -0.35,
});
const BACKC = HP({
  px: 22,
  py: -298,
  lean: -0.52,
  yaw: -1,
  hyaw: -1.25,
  head: 0.1,
  nhx: -52,
  nhy: 50,
  fhx: -40,
  fhy: 62,
  nax: 74,
  nay: -226,
  na: -0.9,
  nl: -0.9,
  fax: 38,
  fay: -26,
  fa: 0,
  fl: -1,
});
const BACKK = HP({
  px: 30,
  py: -312,
  lean: -0.98,
  yaw: -1.15,
  hyaw: -1.35,
  head: 0.14,
  nhx: -34,
  nhy: 70,
  fhx: -16,
  fhy: 84,
  nax: 350,
  nay: -326,
  na: -1.5,
  nl: -1,
  fax: 32,
  fay: -26,
  fa: 0,
  fl: -1,
});
/* axe kick: straight leg above the head, then the heel down */
const AXEUP = HP({
  px: 58,
  py: -300,
  lean: -0.22,
  yaw: 0.85,
  hyaw: 1.2,
  head: 0.14,
  nhx: 6,
  nhy: 70,
  fhx: 40,
  fhy: 84,
  fax: 150,
  fay: -553,
  fa: -2.6,
  fl: 0.75,
  nax: 20,
  nay: -34,
  na: 0.26,
  nl: 0.9,
});
const AXEHIT: Pose = { ...AXEUP, px: 82, py: -298, lean: -0.08, fax: 292, fay: -474, fa: -2.05 };
const FRONTC = HP({
  px: 0,
  py: -292,
  lean: -0.14,
  yaw: 0.85,
  hyaw: 0.8,
  head: 0.12,
  nhx: 16,
  nhy: 46,
  fhx: 86,
  fhy: 14,
  fax: 112,
  fay: -240,
  fa: -0.35,
  fl: 0.9,
  nax: -36,
  nay: -34,
  na: 0.26,
  nl: 0.9,
});
const kickMove = (up: Pose, hit: Pose): Keyframe[] => [
  [0.17, up, both],
  [0.085, hit, out],
  [0.1, { ...hit, lean: hit.lean - 0.02 }, both],
  [0.15, up, both],
  [0.22, STANCE, both],
];
type HaneulMove = 'back' | 'front' | 'side' | 'round' | 'axe' | 'jump' | 'jab';
const MOVES: Record<HaneulMove, Keyframe[]> = {
  back: [
    [0.13, BACKT, both],
    [0.12, BACKC, both],
    [0.08, BACKK, out],
    [0.18, { ...BACKK, lean: -1.01 }, both],
    [0.14, BACKC, both],
    [0.14, BACKT, both],
    [0.2, STANCE, both],
  ],
  front: kickMove(
    FRONTC,
    HP({
      px: -34,
      py: -292,
      lean: -0.3,
      yaw: 0.8,
      hyaw: 0.7,
      head: 0.2,
      nhx: 6,
      nhy: 58,
      fhx: 60,
      fhy: 70,
      fax: 247,
      fay: -346,
      fa: -1.72,
      fl: 0.75,
      nax: -46,
      nay: -34,
      na: 0.26,
      nl: 0.9,
    }),
  ),
  side: [
    [0.12, SIDET, both],
    [0.13, SIDEC, both],
    [0.08, SIDEK, out],
    [0.2, { ...SIDEK, lean: -0.79 }, both],
    [0.14, SIDEC, both],
    [0.13, SIDET, both],
    [0.2, STANCE, both],
  ],
  round: [
    [0.15, ROUNDC, both],
    [0.07, ROUNDM, (t) => t],
    [0.07, ROUNDK, out],
    [0.14, { ...ROUNDK, lean: -0.56, nax: 270, nay: -468 }, both],
    [0.11, ROUNDM, both],
    [0.12, ROUNDC, both],
    [0.2, STANCE, both],
  ],
  /* the heel rises, stops and drops straight down */
  axe: [
    [
      0.13,
      HP({
        px: 26,
        py: -292,
        lean: -0.1,
        yaw: 0.9,
        hyaw: 0.8,
        nhx: 20,
        nhy: 46,
        fhx: 84,
        fhy: 20,
        fax: 134,
        fay: -250,
        fa: -0.5,
        fl: 0.9,
        nax: 4,
        nay: -50,
        na: 0.3,
      }),
      both,
    ],
    [0.13, AXEUP, out],
    [0.13, { ...AXEUP, fay: -555 }, both],
    [0.06, { ...AXEUP, px: 72, fax: 236, fay: -529, fa: -2.35 }, inn],
    [0.05, AXEHIT, (t) => t],
    [0.15, { ...AXEHIT, fay: -460 }, both],
    [
      0.12,
      HP({
        px: 78,
        py: -284,
        lean: 0.02,
        nhx: 30,
        nhy: 40,
        fhx: 80,
        fhy: 60,
        fax: 262,
        fay: -196,
        fa: -0.9,
        fl: 0.9,
        nax: 10,
        nay: -38,
        na: 0.4,
      }),
      inn,
    ],
    [
      0.08,
      HP({ px: 72, py: -262, lean: 0.12, fax: 186, fay: -34, fa: -0.15, nax: 0, nay: -38, na: 0.45 }),
      out,
    ],
    [0.16, HP({ px: 40, py: -270, fax: 120, nax: -34, nay: -44 }), both],
    [0.18, STANCE, both],
  ],
  /* take-off, knee up and a kick in the air */
  jump: [
    [0.15, HP({ px: -10, py: -232, lean: 0.24, nhx: 20, nhy: 60, fhx: 80, fhy: 60 }), both],
    [
      0.14,
      HP({
        px: 36,
        py: -332,
        lean: -0.08,
        yaw: 0.85,
        hyaw: 1.2,
        nhx: 10,
        nhy: 40,
        fhx: 84,
        fhy: 10,
        nax: 116,
        nay: -290,
        na: -0.3,
        nl: 0.9,
        fax: 34,
        fay: -120,
        fa: 0.7,
      }),
      out,
    ],
    [
      0.085,
      HP({
        px: 66,
        py: -346,
        lean: -0.42,
        yaw: 0.8,
        hyaw: 1.25,
        head: 0.26,
        nhx: -50,
        nhy: 88,
        fhx: 70,
        fhy: 36,
        nax: 318,
        nay: -470,
        na: -1.9,
        nl: 0.75,
        fax: 84,
        fay: -172,
        fa: 0.55,
      }),
      out,
    ],
    [
      0.12,
      HP({
        px: 76,
        py: -338,
        lean: -0.42,
        yaw: 0.8,
        hyaw: 1.25,
        head: 0.26,
        nhx: -50,
        nhy: 88,
        fhx: 70,
        fhy: 36,
        nax: 330,
        nay: -458,
        na: -1.9,
        nl: 0.75,
        fax: 88,
        fay: -166,
        fa: 0.55,
      }),
      both,
    ],
    [0.15, HP({ px: 50, py: -262, lean: 0.16, nax: -20, fax: 118 }), inn],
    [0.3, STANCE, both],
  ],
  /* weak punch: a light straight with the front hand, no power from the body */
  jab: [
    [0.12, HP({ px: 10, lean: 0.06, fax: 96, fay: -40 }), both],
    [
      0.11,
      HP({
        px: 62,
        py: -270,
        lean: 0.12,
        yaw: 0.62,
        fhx: 170,
        fhy: -10,
        nhx: 40,
        nhy: 20,
        nax: -30,
        fax: 132,
      }),
      out,
    ],
    [
      0.06,
      HP({
        px: 62,
        py: -270,
        lean: 0.12,
        yaw: 0.62,
        fhx: 170,
        fhy: -8,
        nhx: 40,
        nhy: 20,
        nax: -30,
        fax: 132,
      }),
      both,
    ],
    [0.24, STANCE, both],
  ],
};

/* When, how far and how high each move hits */
const EXCHANGES: Record<HaneulMove, Exchange> = {
  front: { strikes: [{ at: 0.26, size: 50 }], reach: 279 },
  side: { strikes: [{ at: 0.32, size: 62 }], reach: 370 },
  back: { strikes: [{ at: 0.32, size: 64 }], reach: 353 },
  round: { strikes: [{ at: 0.28, size: 52 }], reach: 320, high: true },
  jump: { strikes: [{ at: 0.37, size: 58 }], reach: 343, high: true },
  axe: { strikes: [{ at: 0.5, until: 0.76, size: 60 }], reach: 296, above: true },
  jab: { strikes: [{ at: 0.23, size: 20 }], reach: 285, high: true, light: true },
};

/* Hit point from the ankle: forward and down */
const HIT_AT: Record<string, [number, number]> = { axe: [4, 22], round: [40, -14] };

/* ---------- Introduction ---------- */
/* Steps into the light, the feet do not slide */
function walkPose(u: number): Pose {
  const n = gait(u);
  const f = gait(u + 0.5);
  const c = cos(TAU * u);
  return HP({
    px: 0,
    py: -303 - 3 * cos(2 * TAU * (u - 0.3)),
    lean: 0.03,
    yaw: 0.75,
    hyaw: 0.8,
    head: 0.04,
    nhx: -c * 44 - 16,
    nhy: 136,
    fhx: c * 44 + 30,
    fhy: 130,
    nax: n.d * 62,
    nay: -25 - n.h * 0.9,
    na: n.l * 0.75,
    fax: f.d * 62,
    fay: -25 - f.h * 0.9,
    fa: f.l * 0.75,
  });
}

const READY: Pose = HP({
  px: 0,
  py: -304,
  lean: 0.02,
  yaw: 0.7,
  hyaw: 0.75,
  head: 0.05,
  nhx: 10,
  nhy: 70,
  fhx: 84,
  fhy: 66,
  nax: -46,
  nay: -25,
  na: 0,
  fax: 46,
  fay: -25,
  fa: 0,
});
const UPK: Pose = {
  ...HIGHK,
  px: 10,
  py: -300,
  lean: -0.46,
  nax: 176,
  nay: -512,
  na: -2.3,
  nl: 0.75,
  fax: 46,
  fay: -27,
  fa: 0.04,
  fl: 0.7,
}; // the kick he shows off, held up
const UPC: Pose = { ...CHAMBER, px: 6, py: -300, fax: 46, fay: -27, fa: 0.04, fl: 0.85 };
const VSP = HP({ nhx: 46, nhy: 40, fhx: 118, fhy: 30, yaw: 0.85 });
const WALK = 1.45; // walking time in seconds
/* [start, end, pose, easing]: stops, lifts a high kick, holds it and lowers it */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [WALK - 0.02, WALK + 0.2, READY, both],
  [1.78, 1.98, UPC, both],
  [1.98, 2.08, UPK, out],
  [2.58, 2.78, UPC, both],
  [2.78, 3.02, READY, both],
];

export class Haneul extends Rival {
  readonly exchanges: Record<string, Exchange> = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#a9d8ee', '#3f86b8', '#173f69', '#0f2d4f80'] as const;
  private swing = 0; // last time the kicking foot was low

  constructor() {
    super(HB, STANCE, MOVES, 400);
  }

  /* Bounces lightly at rest */
  solveAt(p: Pose, time: number, idle = 1): Solved {
    const s = {
      ...solve(HB, idle ? { ...p, py: p.py - Math.abs(sin(time * 4.2)) * 7 } : p, time * 1.2 + 2, idle),
      time,
    };
    if (this.move === 'side') s.head.x += 4 * clamp((p.yaw - 1.3) / 1.1); // the chin stays behind the shoulder
    if (this.move === 'back') {
      // knees and elbows bend the way the body faces
      const k = clamp(sin(p.hyaw) * 1.16, -1, 1);
      const e = -clamp(sin(p.yaw) * 1.18, -1, 1);
      [s.nk, s.na] = ik(s.nh, pt(p.nax, p.nay), HB.thigh, HB.shin, k);
      [s.fk, s.fa] = ik(s.fh, pt(p.fax, p.fay), HB.thigh, HB.shin, k);
      [s.ne, s.nw] = ik(s.ns, pt(s.chest.x + p.nhx, s.chest.y + p.nhy), HB.upper, HB.fore, e);
      [s.fe, s.fw] = ik(s.fs, pt(s.chest.x + p.fhx, s.chest.y + p.fhy), HB.upper, HB.fore, e);
    }
    if (this.turned(s)) s.head.x -= 10;
    return s;
  }

  /* In the back kick the head faces the same way as the body, away from the opponent */
  private turned(s: Solved) {
    return this.move === 'back' && s.p.yaw < -0.3;
  }

  entrance(t: number) {
    const u = (Math.min(t, WALK) / WALK) * 1.5;
    return {
      pose: SHOW.reduce((p, [a, b, to, ease]) => blend(p, to, seg(t, a, b, ease)), walkPose(u)),
      x: (1.5 - u) * 206.7 + 14,
    };
  }

  hitPoint(s: Solved) {
    if (this.move === 'jab') return pt(s.fw.x + 36, s.fw.y);
    const f = this.kickingFoot(s);
    const [x, y] = HIT_AT[this.move ?? ''] ?? [32, -6];
    return pt(f.x + x, f.y + y);
  }

  protected cloth() {} // the belt moves without simulation

  private get rightLeg() {
    return this.move === 'front' || this.move === 'axe';
  }

  private kickingFoot(s: Solved) {
    return this.rightLeg ? s.fa : s.na;
  }

  /* ---------- Body parts. The torso uses RaitoZ's widths, like the sample. ---------- */
  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const ch = wd(B.sw + 8, B.sd + 4, yaw) * (1 + s.b * 0.018);
    const wa = wd(44, 37, lerp(yaw, hyaw, 0.5));
    const fx = sin(yaw) * 0.72 * ch;
    const wx = sin(hyaw) * 0.62 * wa; // centre line of the chest and waist
    this.at(s.pel, s.ln, () => {
      // chest
      const t = new Path2D();
      t.moveTo(-wa, -20);
      t.bezierCurveTo(-wa - 3, -60, -ch - 2, -80, -ch, -C + 6);
      t.quadraticCurveTo(-ch * 0.8, -C - 18, -18, -T - 7);
      t.lineTo(20, -T - 5);
      t.quadraticCurveTo(ch * 0.8, -C - 16, ch, -C + 6);
      t.bezierCurveTo(ch + 2, -80, wa + 4, -60, wa, -20);
      t.closePath();
      this.shape(t, HGI, () => {
        this.poly(
          HGI.mid,
          [-ch * 0.35, -T - 10],
          [-ch * 0.75, -80, -wa * 0.35, -10],
          [wa + 10, -10],
          [ch + 10, -80],
          [ch + 10, -T],
        );
        this.poly(
          HGI.hi,
          [ch * 0.55, -C - 20],
          [ch + 6, -C - 4],
          [ch + 6, -92],
          [ch * 0.8, -96, ch * 0.86, -C + 4],
        );
        this.line(INK, 2.6, [-wa + 4, -32], [-wa * 0.5, -44, -wa * 0.3, -62]);
        this.line(INK, 2.4, [wa - 4, -34], [wa * 0.7, -44, wa * 0.62, -58]);
      });
      // the neck stays inside the collar: back collar, neck, skin in the neckline, lapels on top
      const nx = fx * 0.35;
      const top = -T - 15;
      const lap = (a: [number, number], b: [number, number], c: [number, number], d?: number) => {
        g.lineCap = 'round';
        for (const [col, w] of [
          [INK, 20],
          ['#23222b', 14],
        ] as const) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(...a);
          g.quadraticCurveTo(...b, ...c);
          g.stroke();
        }
        if (d) this.line('#565a70', 2, [a[0] + d, a[1]], [b[0] + d, b[1], c[0] + d, c[1]]);
      };
      if (yaw <= 1.85) lap([nx - 21, top], [nx, top - 16], [nx + 23, top]);
      const hx = s.head.x - s.pel.x;
      const hy = s.head.y - s.pel.y;
      const c = cos(s.ln);
      const n = sin(s.ln); // head in torso coordinates
      const r = s.ha - s.ln;
      const m = this.turned(s) ? -1 : 1;
      const Q = (x: number, y: number): [number, number] => [
        hx * c + hy * n + m * x * cos(r) - y * sin(r),
        hy * c - hx * n + m * x * sin(r) + y * cos(r),
      ];
      const nb = yaw > 1.85 ? lerp(nx, hx * c + hy * n, 0.5) : nx;
      const nk = new Path2D(); // the neck starts from the nape and stays inside the collar
      nk.moveTo(...Q(-24, -34));
      nk.quadraticCurveTo(...Q(-22, -14), nb - m * 19, -T + 4);
      nk.lineTo(nb + m * 20, -T + 4);
      nk.lineTo(...Q(20, -10));
      nk.closePath();
      this.shape(nk, HSK, () => {
        this.poly(HSK.mid, [nx - m * 4, -T + 6], Q(0, -20), Q(30, -10), [nx + m * 26, -T + 6]);
      });
      g.save();
      const area = new Path2D(t);
      area.rect(nx - 34, -T - 40, 70, 48);
      g.clip(area);
      this.poly(HSK.lo, [nx - 17, -T - 6], [nx + 18, -T - 6], [fx + 2, -98]);
      this.poly(HSK.mid, [nx - 7, -T - 8], [nx + 18, -T - 8], [fx + 3, -106]);
      this.line(HSK.lo, 2.5, [nx + 4, -T + 8], [fx - 2, -118]);
      if (yaw > 1.85) {
        // back: the collar goes around the nape
        this.poly(
          HGI.mid,
          [nx - 40, -T + 22],
          [nx, -T - 6, nx + 44, -T + 22],
          [fx + 16, -88],
          [fx - 14, -88],
        );
        lap([nb - 25, top + 3], [nb, top + 30], [nb + 24, top + 3]);
      } else {
        lap([nx - 21, top], [fx - 20, -138], [fx, -96], 4);
        const u = Math.min(1, Math.max(0, (yaw - 1.1) / 0.4));
        lap([nx + 23 - 16 * u, top + 6 * u], [fx + 15 - 8 * u, -134], [fx, -96], 4);
      } // the front collar stays under the chin
      g.restore();
      // black belt
      const bt = new Path2D(`M${-wa - 4},-36 Q0,-24 ${wa + 4},-36 L${wa + 5},-14 Q0,-1 ${-wa - 5},-14 Z`);
      this.shape(bt, { lo: '#14131a' }, () => {
        this.line('#4b4e62', 3, [-wa - 6, -31], [0, -19, wa + 6, -31]);
        this.line('#2b2c38', 2.4, [-wa - 6, -22], [0, -10, wa + 6, -22]);
      });
    });
    s.knot = pt(s.pel.x + wx * cos(s.ln) + 18 * sin(s.ln), s.pel.y - 18 * cos(s.ln) + wx * sin(s.ln));
  }

  /* Belt knot and ends */
  private knot(s: Solved) {
    const v = s.p.px * 0.004;
    const w = sin(s.time * 3.1);
    this.at(s.knot, 0, () => {
      for (const [d, l, k] of [
        [-0.22, 78, 1],
        [0.2, 88, 0.7],
      ])
        this.at(pt(d * 14, 4), d + w * 0.05 * k - s.ln * 0.4 + v, () => {
          this.shape(
            new Path2D(
              `M-8,-4 L8,-4 Q${10 + w * 3},${l * 0.5} 9,${l} L-9,${l} Q${-7 + w * 3},${l * 0.5} -8,-4 Z`,
            ),
            { lo: '#14131a' },
            () => {
              this.line('#4b4e62', 3, [-4, 0], [-4 + w * 3, l * 0.5, -4, l]);
              for (const y of [16, 24]) this.line('#e0b23c', 3.4, [-12, l - y], [12, l - y]);
            },
            6,
          );
        });
      this.shape(
        new Path2D('M-14,-9 Q0,-16 14,-9 L12,9 Q0,15 -12,9 Z'),
        { lo: '#14131a' },
        () => {
          this.line('#565a70', 3, [-10, -8], [0, -12, 10, -8]);
          this.line('#3a3c4b', 2.4, [-5, -10], [2, 0, 6, 11]);
        },
        6,
      );
    });
  }

  /* The head turns with the body: side profile towards the opponent */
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
      const HD = '#15141b';
      const HM = '#2a2a38';
      const HL = '#4d5068';
      this.shape(
        new Path2D(
          'M32,-72 C36,-66 37,-60 36,-54 C36,-50 33,-48 34,-45 C37,-41 43,-36 46,-31 C47,-27 42,-26 37,-26 C37,-24 41,-22 41,-19 C41,-17 38,-16 37,-15 C40,-14 40,-10 37,-8 C36,-6 38,-3 38,1 C38,7 32,10 25,9 C15,8 5,3 -3,-5 C-7,-9 -9,-14 -10,-19 L-27,-27 C-36,-40 -37,-60 -32,-76 C-20,-98 20,-98 32,-72 Z',
        ),
        HSK,
        () => {
          F(HSK.mid, 'M-50,-110 L60,-110 L60,20 L-50,20 Z');
          F(HSK.lo + 'b0', 'M-34,-26 L-10,-24 C-4,-14 4,-6 14,-2 C22,1 30,2 40,2 L40,16 L-34,16 Z');
          F(HSK.hi, 'M22,-72 C28,-72 33,-68 34,-60 L33,-55 C29,-58 25,-58 20,-56 Z');
          F(HSK.hi, 'M12,-34 C18,-29 26,-28 31,-32 C28,-37 20,-39 12,-34 Z');
          F(HSK.hi, 'M35,-44 C38,-40 42,-36 44,-32 C41,-32 37,-36 34,-41 Z');
          F('#d98a6a50', 'M6,-28 C12,-32 20,-30 22,-25 C18,-20 9,-20 6,-28 Z');
        },
        6,
      );
      F(HSK.lo, 'M-19,-29 C-17,-32 -14,-31 -11,-28 L-8,-16 L-11,-7 L-16,-10 Z');
      // eye, eyebrow, nostril and mouth from the side
      F('#fbf3e8', 'M19,-43 C23,-47 29,-47 32,-45 C32,-42 31,-40 29,-39.500 C25,-39 21,-40.500 19,-43 Z');
      g.fillStyle = '#2a160d';
      g.beginPath();
      g.ellipse(29, -43, 2.4, 3.3, 0, 0, TAU);
      g.fill();
      L(INK, 2.6, 'M17,-42.500 C22,-48.500 29,-48.500 33,-46');
      F(HD, 'M15,-50 C21,-56.500 29,-57 36,-53.500 L35,-50 C29,-53 22,-52.500 16,-48 Z');
      L('#8a4b2e', 1.9, 'M36,-31 C33.500,-30.500 33.500,-27 36.500,-26.300');
      L('#6e2c20', 2.3, 'M28,-14 C32,-16.500 35,-16.500 38,-15.500');
      L('#b5744c', 1.5, 'M31,-7 C33,-6 35,-6.300 36.500,-7');
      // hair from the forehead to the nape
      this.shape(
        new Path2D(
          'M-36,-60 C-38,-90 -16,-106 5,-106 C24,-106 38,-95 39,-82 C40,-75 39,-69 37,-63 C34,-68 30,-71 26,-72 C26,-67 23,-63 19,-61 C19,-66 17,-69 14,-71 C13,-65 11,-61 9,-58 C8,-53 8,-48 6,-43 L3,-38 L-3,-40 L-8,-29 L-12,-33 L-16,-25 L-19,-31 L-22,-23 L-28,-27 C-34,-37 -37,-47 -36,-60 Z',
        ),
        { lo: HD },
        () => {
          F(
            HM,
            'M-33,-58 C-34,-84 -14,-102 7,-102 C24,-102 34,-92 35,-82 C26,-91 8,-94 -4,-87 C-18,-80 -22,-62 -19,-38 C-27,-42 -32,-48 -33,-58 Z',
          );
          F(HL, 'M-25,-80 C-17,-95 4,-101 22,-95 C8,-96 -10,-92 -25,-80 Z');
          for (const d of [
            'M10,-90 C14,-84 15,-76 13,-67',
            'M21,-90 C26,-84 28,-77 26,-69',
            'M31,-87 C35,-81 37,-75 36,-67',
            'M-3,-84 C-7,-76 -6,-64 -3,-54',
            'M-16,-76 C-20,-64 -19,-52 -15,-41',
            'M-27,-70 C-30,-58 -28,-46 -23,-36',
          ])
            L(HL, 1.8, d);
        },
        5.5,
      );
      this.shape(
        new Path2D(
          'M5,-49 C1,-56 -8,-53 -7.500,-44 C-7,-35 -3,-28 1,-27 C6,-27 7,-33 7,-38 C9,-42 8,-46 5,-49 Z',
        ),
        { lo: HSK.mid },
        () => {},
        4.5,
      );
      L('#8a4b2e', 1.6, 'M3,-47 C-3,-50 -5,-44 -2,-38 C0,-40 2,-38 0,-32');
    });
  }

  private head(s: Solved) {
    const g = this.g;
    const pain = this.pain;
    if (s.p.yaw > 1.3 && (this.move === 'side' || this.move === 'round')) {
      this.profile(s);
      return;
    } // the head turns before the body
    this.at(
      s.head,
      s.ha,
      () => {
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
        const BR = '#8a4b2e';
        const W2 = '#b5744c';
        const HD = '#15141b';
        const HM = '#2a2a38';
        const HL = '#4d5068';
        // the head as one shape: narrow jaw, smooth nape
        this.shape(
          new Path2D(
            'M39,-62 C41,-82 30,-97 5,-98 C-19,-99 -35,-84 -36,-62 C-37,-48 -33,-36 -27,-27 L-12,-18 C-9,-10 -4,-3 4,2 C12,7 20,10 27,10 C34,10 38,5 40,-3 C42,-11 42,-20 42,-27 C43,-34 41,-38 39,-42 C41,-47 41,-54 39,-62 Z',
          ),
          HSK,
          () => {
            F(HSK.mid, 'M-50,-110 L60,-110 L60,20 L-50,20 Z');
            F(HSK.lo + 'b0', 'M-34,-26 L-14,-26 C-8,-19 -2,-8 8,-2 C16,3 22,6 32,8 L32,16 L-34,16 Z');
            F(HSK.hi, 'M14,-74 C22,-78 32,-76 37,-69 L36,-58 C30,-61 20,-62 12,-59 Z');
            F(HSK.hi, 'M7,-35 C12,-28 18,-27 22,-31 C20,-36 14,-38 7,-35 Z');
            F(HSK.hi, 'M36,-37 C40,-36 42,-32 41,-28 C38,-29 36,-32 36,-37 Z');
            F('#d98a6a50', 'M2,-30 C8,-33 15,-31 17,-27 C14,-22 5,-22 2,-30 Z');
          },
          6,
        );
        // the nape continues into the neck without a line
        F(HSK.lo, 'M-19,-29 C-17,-32 -14,-31 -11,-28 L-8,-16 L-11,-7 L-16,-10 Z');
        // face, centre line x = 26
        if (pain) {
          L(INK, 2.6, 'M7,-45 C11,-41 17,-41 22,-44');
          L(INK, 2.4, 'M30,-44 C33,-41 37,-41 40,-44');
          F(HD, 'M4,-52 C10,-55 17,-53 24,-47 L23,-44.500 C16,-49 10,-51 4,-49.500 Z');
          F(HD, 'M29,-45.500 C33,-51 37,-53 41,-51 L40.500,-48.500 C36,-50 33,-47 30,-43.500 Z');
          this.shape(
            new Path2D('M19,-14 C23,-17 32,-17 36,-14 C36,-8 32,-4 27,-4 C22,-4 19,-8 19,-14 Z'),
            { lo: '#4a1013' },
            () => {
              F('#f6f1e6', 'M17,-16 L38,-16 L37,-12 C31,-13 24,-13 19,-12 Z');
            },
            3.6,
          );
        } else {
          const eye = (d: string, x: number, y: number, q: number) => {
            g.save();
            g.clip(new Path2D(d));
            F('#fbf3e8', d);
            g.fillStyle = '#4a2a18';
            g.beginPath();
            g.arc(x, y, q, 0, TAU);
            g.fill();
            g.fillStyle = '#120a09';
            g.beginPath();
            g.arc(x, y, q * 0.5, 0, TAU);
            g.fill();
            g.fillStyle = '#fff';
            g.beginPath();
            g.arc(x + 1.1, y - 1.3, 0.9, 0, TAU);
            g.fill();
            g.restore();
          };
          eye(
            'M6.500,-43.500 C11,-47.500 18,-47 22.500,-41.500 C18,-39.300 11,-39.600 6.500,-43.500 Z',
            16,
            -43.3,
            3.3,
          );
          eye(
            'M30.500,-41.500 C33,-46.500 37.500,-47 40,-43.500 C38,-39.800 33.500,-39.300 30.500,-41.500 Z',
            35.5,
            -43.3,
            3,
          );
          L(INK, 2.6, 'M5.500,-43.800 C10,-48.500 18.500,-48 23,-41.500');
          L(INK, 2.4, 'M30,-41.500 C32.500,-47.500 38,-48 40.500,-44');
          F(HD, 'M3,-51 C9,-57.500 17,-57 25,-51.500 L24,-49 C17,-53 10,-53.500 4,-49 Z');
          F(
            HD,
            'M29.500,-50.500 C33,-55.500 37.500,-57 41.500,-54 L40.500,-51.500 C37,-53.500 33.500,-52 30.500,-48.500 Z',
          );
          L('#6e2c20', 2.3, 'M19,-11 C22,-13 25,-13.500 28,-12.800 C31,-13.500 34,-13 36.500,-12.500');
          F('#c9705a70', 'M21,-11 C25,-10.500 31,-10.500 35,-11.500 C32,-7.500 25,-7 21,-11 Z');
          L(W2, 1.5, 'M24,-5 C27,-4 30,-4 32.500,-5.500');
        }
        // straight nose
        F(
          HSK.lo + '70',
          'M25,-44 C24,-38 22,-33 21.500,-29 C22,-26 26,-25.500 28,-26 C26,-31 27,-37 26.500,-43 Z',
        );
        F(HSK.hi, 'M28,-44 C28,-38 31,-33 31.500,-30 C31,-28 29,-28.500 28,-30 C27,-35 27,-40 27,-44 Z');
        L(BR, 1.9, 'M28.500,-43 C29,-38 32,-33 33.500,-29.500 C34.500,-26.500 32.500,-25.300 30.500,-25.500');
        L(
          BR,
          1.8,
          'M22.500,-30.500 C20,-28.500 20.500,-25.500 23.500,-25 C25.500,-25.800 28,-24.500 30.500,-25.500',
        );
        // hair as one shape: from the fringe over the temple and the back of the head to the nape
        this.shape(
          new Path2D(
            'M-36,-60 C-38,-90 -16,-106 7,-106 C28,-106 42,-96 43,-82 C44,-75 43,-68 41,-62 C40,-69 37,-74 33,-77 C32,-71 28,-66 22,-63 C23,-69 22,-74 19,-78 C15,-72 10,-69 5,-67 C3,-62 2,-57 1,-50 L-2,-42 L-8,-40 L-10,-29 L-13,-33 L-16,-25 L-19,-31 L-22,-23 L-28,-27 C-34,-37 -37,-47 -36,-60 Z',
          ),
          { lo: HD },
          () => {
            F(
              HM,
              'M-33,-58 C-34,-84 -14,-102 9,-102 C26,-102 38,-94 39,-82 C30,-92 10,-94 -4,-87 C-18,-80 -22,-62 -19,-38 C-27,-42 -32,-48 -33,-58 Z',
            );
            F(HL, 'M-25,-80 C-17,-95 6,-101 26,-95 C10,-96 -10,-92 -25,-80 Z');
            for (const d of [
              'M8,-90 C11,-86 11,-79 8,-72',
              'M20,-91 C25,-86 26,-77 24,-68',
              'M32,-88 C37,-83 39,-77 39,-68',
              'M-5,-84 C-9,-76 -8,-66 -6,-56',
              'M-16,-76 C-20,-64 -19,-52 -15,-41',
              'M-27,-70 C-30,-58 -28,-46 -23,-36',
            ])
              L(HL, 1.8, d);
          },
          5.5,
        );
        // ear
        this.shape(
          new Path2D(
            'M-6,-49 C-10,-56 -19,-53 -18.500,-44 C-18,-35 -14,-28 -10,-27 C-5,-27 -4,-33 -4,-38 C-2,-42 -3,-46 -6,-49 Z',
          ),
          { lo: HSK.mid },
          () => {},
          4.5,
        );
        L(BR, 1.6, 'M-8,-47 C-14,-50 -16,-44 -13,-38 C-11,-40 -9,-38 -11,-32');
      },
      this.turned(s) ? -1 : 1,
    );
  }

  private kickLeg(h: Pt, k: Pt, a: Pt, c: Tones, sk: Tones, kind: 'edge' | 'top') {
    const d = Math.atan2(a.y - k.y, a.x - k.x);
    const hem = mix(k, a, 0.87);
    this.limb(
      [
        [mix(k, a, 0.6), 12],
        [a, 12],
      ],
      sk,
    );
    this.kickFoot(a, d, sk, kind);
    this.limb(
      [
        [h, 34],
        [k, 29],
        [hem, 29, 1],
      ],
      c,
    );
    this.folds(k, h, hem, c);
    this.at(hem, d, () => this.line(c.hi, 2, [-7, -25], [-2, 0, -7, 25]));
  }

  /* Jacket tail from behind: one flap from the belt down, no slit and nothing around the legs.
     Its lower edge is a single curve from one thigh to the other, the legs come out from under it. */
  private tail(s: Solved) {
    const w = pt(s.pel.x + sin(s.ln) * 20, s.pel.y - cos(s.ln) * 20);
    const P: Pt[] = [];
    for (const [q, r] of [
      [w, 36],
      [s.nh, 38],
      [s.fh, 38],
    ] as [Pt, number][])
      for (let i = 0; i < 32; i++) P.push(pt(q.x + cos((i / 32) * TAU) * r, q.y + sin((i / 32) * TAU) * r));
    // outer and inner side of each thigh; the kicking (near) thigh is in front of the other one except when the knee hangs behind it
    const turn = s.nk.x < s.nh.x && s.nk.y > s.nh.y ? -1 : 1;
    const side = (h: Pt, k: Pt, o: number) => {
      const e = mix(h, k, 0.44);
      const d = (40 * o) / (Math.hypot(k.x - h.x, k.y - h.y) || 1);
      const x = (k.x - h.x) * d;
      const y = (k.y - h.y) * d;
      return [pt(e.x + y, e.y - x), pt(e.x - y, e.y + x)];
    };
    const [a, c] = side(s.nh, s.nk, turn);
    const [b, d] = side(s.fh, s.fk, -turn);
    const q = mix(mix(a, b, 0.5), mix(c, d, 0.5), 1.7);
    const edge: Pt[] = [];
    for (let i = 0; i <= 16; i++) edge.push(mix(mix(a, q, i / 16), mix(q, b, i / 16), i / 16));
    P.push(...edge);
    // outline around all the points
    P.sort((u, v) => u.x - v.x || u.y - v.y);
    const half = (L: Pt[]) => {
      const o: Pt[] = [];
      for (const n of L) {
        while (o.length > 1) {
          const u = o[o.length - 2];
          const v = o[o.length - 1];
          if ((v.x - u.x) * (n.y - u.y) - (v.y - u.y) * (n.x - u.x) > 0) break;
          o.pop();
        }
        o.push(n);
      }
      o.pop();
      return o;
    };
    const p = new Path2D();
    const h = new Path2D();
    [...half(P), ...half([...P].reverse())].forEach((n, i) => (i ? p.lineTo(n.x, n.y) : p.moveTo(n.x, n.y)));
    p.closePath();
    edge.forEach((n, i) => (i ? h.lineTo(n.x, n.y) : h.moveTo(n.x, n.y)));
    this.shape(p, HGI, () => {
      const g = this.g;
      g.save();
      g.translate(7, -9);
      g.fillStyle = HGI.mid;
      g.fill(p);
      g.restore();
      g.lineCap = 'round';
      g.strokeStyle = HGI.lo;
      g.lineWidth = 17;
      g.stroke(h);
      g.strokeStyle = HGI.mid;
      g.lineWidth = 13;
      g.stroke(h); // seam
      for (const k of [0.3, 0.62]) {
        const n = edge[Math.round(k * 16)];
        const u = mix(s.pel, n, 0.35);
        const v = mix(s.pel, n, 0.72);
        this.line(HGI.lo, 3, [u.x, u.y], [(u.x + v.x) / 2 + 5, (u.y + v.y) / 2 + 3, v.x, v.y]);
      }
    });
  }

  /* The drop of the heel: an arc from top to bottom */
  private axeTrail(g: Ctx, s: Solved) {
    const t = this.mt - 0.41;
    if (this.move !== 'axe' || t < 0 || t > 0.28) return;
    const c = s.fh;
    const a = Math.atan2(s.fa.y - c.y, s.fa.x - c.x);
    const R = Math.hypot(s.fa.x - c.x, s.fa.y - c.y) + 18;
    const e = Math.max(-1.42, a - 1.1);
    const q = new Path2D();
    if (a - e < 0.05) return;
    q.arc(c.x, c.y, R, a - 0.05, e, true);
    q.arc(c.x - 10, c.y + 16, R - 34, e, a - 0.06);
    q.closePath();
    g.globalAlpha = 0.8 * (1 - t / 0.28);
    g.fillStyle = '#fff4dd';
    g.fill(q);
    g.globalAlpha = 1;
  }

  /* Motion trail of a kick: an arc around the hip */
  drawTrail(g: Ctx, s: Solved) {
    if (this.move !== null && !this.inFront) {
      this.swing = s.time;
      return;
    } // hit or held: no trail
    this.axeTrail(g, s);
    const F = this.kickingFoot(s);
    if (F.y > (this.move === 'side' ? -335 : -330)) {
      this.swing = s.time;
      return;
    }
    const k = (s.time - this.swing) / 0.2;
    if (k > 1) return;
    const c = this.rightLeg ? s.fh : s.nh;
    const x = F.x - c.x;
    const y = F.y - c.y;
    const R = Math.hypot(x, y) + 24;
    const a = Math.atan2(y, x) + 0.06;
    const e = a + 1.05 * (1 - k * 0.5);
    const q = new Path2D();
    if (this.move === 'round') {
      const b = 1.9 - k * 0.8;
      q.ellipse(c.x, c.y, R, R * 0.34, a + 0.1, 0.06, b);
      q.ellipse(c.x - 10, c.y - 4, R - 34, R * 0.34 - 20, a + 0.1, b, 0.1, true);
    } // the round kick comes around from the side
    else if (this.move === 'side' || this.move === 'back' || this.move === 'axe') return;
    else {
      q.arc(c.x, c.y, R, a, e);
      q.arc(c.x - 16, c.y + 14, R - 30, e, a + 0.02, true);
    }
    q.closePath();
    g.globalAlpha = 0.8 * (1 - k);
    g.fillStyle = '#fff4dd';
    g.fill(q);
    g.globalAlpha = 1;
  }

  protected farArm(s: Solved) {
    this.giArm(s.fs, s.fe, s.fw, HGIF, HSKF, true);
  }

  protected forearm(s: Solved) {
    this.limb(
      [
        [s.ne, 17],
        [s.nw, 12],
      ],
      HSK,
    );
    this.fist(s.nw, Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x), HSK);
    this.limb(
      [
        [s.ne, 24],
        [mix(s.ne, s.nw, 0.7), 22, 1],
      ],
      HGI,
    );
  }

  protected paint(s: Solved) {
    const g = this.g;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x, 2, 150, 16, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#1d090d99';
    for (const a of [s.na, s.fa]) {
      const k = Math.max(0, 1 + (a.y + 26) / 170);
      if (k > 0) {
        g.beginPath();
        g.ellipse(a.x + 16, 1, 46 * k, 8 * k, 0, 0, TAU);
        g.fill();
      }
    }
    if (s.p.yaw < 0) {
      // spun around: the kicking side is now behind
      this.giArm(s.ns, s.ne, s.nw, HGI, HSK);
      this.giLeg(s.nh, s.nk, s.na, s.p.na, s.p.nl, HGI, HSK);
      this.giLeg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, HGIF, HSKF);
      this.tail(s);
      this.torso(s);
      this.knot(s);
      this.head(s);
      this.giArm(s.fs, s.fe, s.fw, HGIF, HSKF, true);
      return;
    }
    const back = s.p.yaw > 1.85;
    this.farArm(s);
    this.giLeg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, HGIF, HSKF);
    back
      ? this.kickLeg(s.nh, s.nk, s.na, HGI, HSK, this.move === 'side' ? 'edge' : 'top')
      : this.giLeg(s.nh, s.nk, s.na, s.p.na, s.p.nl, HGI, HSK);
    if (back) this.tail(s);
    else {
      this.giSkirt(s, s.fh, s.fk, HGIF);
      this.giSkirt(s, s.nh, s.nk, HGI);
    }
    this.torso(s);
    if (!back) this.knot(s);
    this.head(s);
    this.giArm(s.ns, s.ne, s.nw, HGI, HSK);
  }
}
