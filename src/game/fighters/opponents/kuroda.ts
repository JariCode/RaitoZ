/* Kuroda, the karate fighter: appearance, poses and moves. Low wide stance, broad shoulders. Drawn facing right, the scene mirrors him. */
import { INK, TAU, blend, both, cap, inn, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Joint, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { B, P } from '../Raito';
import { gait } from '../raitoBack';
import { Rival } from '../Rival';
import type { Exchange } from '../Rival';

const sin = Math.sin;
const cos = Math.cos;

/* ---------- Colours: near side and far side ---------- */
const KGI: Tones = { lo: '#a8977a', mid: '#eadfc6', hi: '#fffaec' };
const KGIF: Tones = { lo: '#85765c', mid: '#c3b496', hi: '#dccfb2' };
const KSK: Tones = { lo: '#91543a', mid: '#cb8a5f', hi: '#efba8d' };
const KSKF: Tones = { lo: '#794530', mid: '#ab7049', hi: '#c98f64' };

/* ---------- Measurements, poses and moves ---------- */
const KB: Body = {
  sw: 74,
  sd: 48,
  hw: 36,
  torso: 160,
  chest: 138,
  thigh: 130,
  shin: 124,
  upper: 90,
  fore: 86,
};

/* guard stance: lead hand in front, rear hand ready at the hip */
const STANCE: Pose = P({
  px: -14,
  py: -212,
  lean: 0.03,
  yaw: 0.8,
  hyaw: 0.85,
  head: 0.05,
  nhx: -14,
  nhy: 78,
  fhx: 128,
  fhy: -4,
  nax: -134,
  nay: -34,
  na: 0.3,
  nl: 1,
  fax: 98,
  fay: -25,
  fa: 0,
  fl: 1,
  kw: 0,
  ex: 84,
  ey: -14,
  ga: -3.3,
});
const KP = (o: Partial<Pose>): Pose => ({ ...STANCE, ...o });
const OI = KP({
  px: 128,
  py: -202,
  lean: 0.12,
  yaw: 1.75,
  hyaw: 1.4,
  nhx: 196,
  nhy: 54,
  fhx: 26,
  fhy: 82,
  nax: 232,
  nay: -25,
  na: 0,
  fax: -8,
  fay: -34,
  fa: 0.3,
  fl: 1,
});
const OIS = KP({
  px: 44,
  py: -224,
  lean: 0.03,
  yaw: 0.9,
  hyaw: 0.95,
  nax: 36,
  nay: -44,
  na: 0.1,
  fax: 88,
  fhx: 122,
  fhy: 0,
});
const NA1 = KP({ px: -22, py: -212, lean: 0, yaw: 0.5, hyaw: 0.7, nhx: -36, nhy: 80, fhx: 126, fhy: -8 });
const NA2 = KP({
  px: 116,
  py: -190,
  lean: 0.18,
  yaw: 1.82,
  hyaw: 1.55,
  nhx: 200,
  nhy: 44,
  fhx: 18,
  fhy: 82,
  nax: -66,
  nay: -38,
  na: 0.38,
  fax: 200,
});
/* reverse punch: near leg forward, punch with the opposite (far) hand, chest turns towards the viewer */
const GY1 = KP({
  px: 70,
  py: -206,
  lean: 0.02,
  yaw: 1.6,
  hyaw: 1.25,
  nhx: 128,
  nhy: 16,
  fhx: -6,
  fhy: 82,
  nax: 186,
  nay: -25,
  na: 0,
  fax: -44,
  fay: -34,
  fa: 0.3,
});
const GY2 = KP({
  px: 106,
  py: -188,
  lean: 0.16,
  yaw: 0.35,
  hyaw: 0.6,
  nhx: -52,
  nhy: 82,
  fhx: 250,
  fhy: 48,
  nax: 206,
  nay: -25,
  na: 0,
  fax: -52,
  fay: -38,
  fa: 0.42,
});
/* uraken: elbow points at the target, fist at the opposite shoulder, forearm whips in an arc and the knuckles hit */
const UR1 = KP({
  px: 34,
  py: -214,
  lean: 0.02,
  yaw: 0.62,
  hyaw: 0.8,
  nhx: -24,
  nhy: 80,
  fax: 132,
  fay: -34,
  kw: 1,
  ex: 74,
  ey: 42,
  ga: -2.5,
});
const UR2 = KP({
  px: 84,
  py: -210,
  lean: 0.06,
  yaw: 0.4,
  hyaw: 0.7,
  nhx: -34,
  nhy: 82,
  nax: -74,
  nay: -36,
  na: 0.36,
  fax: 170,
  kw: 1,
  ex: 84,
  ey: -20,
  ga: -0.72,
});
const SH1 = KP({
  px: 10,
  py: -214,
  lean: 0.01,
  yaw: 0.4,
  hyaw: 0.65,
  nhx: -46,
  nhy: -66,
  fhx: 116,
  fhy: -10,
  fax: 112,
  fay: -32,
});
const SH2 = KP({
  px: 94,
  py: -208,
  lean: 0.1,
  yaw: 1.8,
  hyaw: 1.45,
  nhx: 190,
  nhy: -84,
  fhx: 20,
  fhy: 82,
  nax: -88,
  nay: -38,
  na: 0.4,
  fax: 172,
});
const MA1 = KP({
  px: 26,
  py: -232,
  lean: -0.06,
  yaw: 0.85,
  hyaw: 1.1,
  nhx: 16,
  nhy: 50,
  fhx: 104,
  fhy: 6,
  nax: 118,
  nay: -206,
  na: -0.35,
  nl: 0.9,
  fax: 70,
  fa: 0,
});
const MA2 = KP({
  px: 50,
  py: -238,
  lean: -0.26,
  yaw: 0.8,
  hyaw: 1.3,
  head: 0.18,
  nhx: -14,
  nhy: 70,
  fhx: 88,
  fhy: 14,
  nax: 280,
  nay: -322,
  na: -1.74,
  nl: 0.75,
  fax: 72,
  fa: 0,
  fl: 0.9,
});
/* side kick (yoko-geri): side leads, heel to the body, full weight behind it */
const YO1 = KP({
  px: 20,
  py: -240,
  lean: 0.02,
  yaw: 1.95,
  hyaw: 1.9,
  head: 0.03,
  nhx: 44,
  nhy: 44,
  fhx: 66,
  fhy: 6,
  nax: 10,
  nay: -110,
  na: 0.3,
  nl: 0.8,
  fax: 18,
  fay: -27,
  fa: 0.05,
  fl: -0.4,
});
const YO2 = KP({
  px: 44,
  py: -272,
  lean: -0.16,
  yaw: 2.6,
  hyaw: 2.6,
  head: 0.07,
  nhx: 60,
  nhy: 56,
  fhx: 50,
  fhy: 0,
  nax: 150,
  nay: -276,
  na: 0,
  nl: 1,
  fax: 18,
  fay: -26,
  fa: 0,
  fl: -0.9,
});
const YO3 = KP({
  px: 42,
  py: -277,
  lean: -0.5,
  yaw: 2.75,
  hyaw: 2.95,
  head: 0.2,
  nhx: 86,
  nhy: 70,
  fhx: 44,
  fhy: 0,
  nax: 336,
  nay: -302,
  na: 0,
  nl: 1,
  fax: 18,
  fay: -26,
  fa: 0,
  fl: -1,
});
/* axe kick (kakato-otoshi): lead leg straight up, heel drops down. Slow, therefore weak */
const KA0 = KP({
  px: 10,
  py: -226,
  lean: -0.08,
  yaw: 0.9,
  hyaw: 0.85,
  nhx: 0,
  nhy: 60,
  fhx: 84,
  fhy: 24,
  fax: 118,
  fay: -200,
  fa: -0.45,
  fl: 0.9,
  nax: -30,
  nay: -34,
  na: 0.26,
  nl: 0.9,
});
const KA1 = KP({
  px: 50,
  py: -243,
  lean: -0.24,
  yaw: 0.85,
  hyaw: 1.1,
  head: 0.14,
  nhx: -20,
  nhy: 76,
  fhx: 46,
  fhy: 78,
  fax: 138,
  fay: -470,
  fa: -2.55,
  fl: 0.75,
  nax: 14,
  nay: -32,
  na: 0.2,
  nl: 0.9,
});
const KA2: Pose = { ...KA1, px: 74, py: -240, lean: -0.08, fax: 303, fay: -376, fa: -1.95 };
const BA1 = KP({
  px: 28,
  py: -206,
  lean: 0.02,
  yaw: 0.9,
  hyaw: 1,
  nhx: 20,
  nhy: 40,
  fhx: 110,
  fhy: 4,
  nax: 60,
  nay: -50,
  na: 0.1,
  fax: 78,
  fa: 0,
});
const BA2 = KP({
  px: 50,
  py: -206,
  lean: -0.16,
  yaw: 0.95,
  hyaw: 1.25,
  head: 0.08,
  nhx: 30,
  nhy: 40,
  fhx: 96,
  fhy: 10,
  nax: 284,
  nay: -36,
  na: -0.28,
  nl: 1,
  fax: 74,
  fa: 0,
});
const UKE = KP({
  px: -26,
  py: -208,
  lean: -0.03,
  yaw: 1.05,
  hyaw: 0.95,
  nhx: -20,
  nhy: 78,
  fhx: 104,
  fhy: -40,
});
type KurodaMove = 'oi' | 'gyaku' | 'ura' | 'shuto' | 'mae' | 'yoko' | 'kirves' | 'barai' | 'uke' | 'hurtBody';
const MOVES: Record<KurodaMove, Keyframe[]> = {
  /* lunge punch (oi-zuki): rear leg steps forward and the fist on the same side punches */
  oi: [
    [0.17, OIS, both],
    [0.11, OI, out],
    [0.2, { ...OI, px: 134 }, both],
    [0.2, OIS, both],
    [0.2, STANCE, both],
  ],
  /* reverse punch (gyaku-zuki): step, hip rotation, punch with the hand opposite to the front leg */
  gyaku: [
    [0.14, OIS, both],
    [0.13, GY1, both],
    [0.1, GY2, out],
    [0.22, { ...GY2, px: 112, lean: 0.18 }, both],
    [0.2, OIS, both],
    [0.2, STANCE, both],
  ],
  /* backfist (uraken) with the lead hand */
  ura: [
    [0.17, UR1, both],
    [0.05, UR1, both],
    [0.1, UR2, (t) => t * t],
    [0.09, { ...UR2, ga: -0.55, lean: 0.08 }, both],
    [0.15, { ...UR1, ga: -2.2 }, both],
    [0.22, STANCE, both],
  ],
  /* knife hand to the neck (shuto-uchi) */
  shuto: [
    [0.17, SH1, both],
    [0.1, SH2, out],
    [0.17, { ...SH2, nhx: 178, nhy: -76 }, both],
    [0.28, STANCE, both],
  ],
  /* front kick (mae-geri): knee up, sole hits, toes up */
  mae: [
    [0.2, MA1, both],
    [0.1, MA2, out],
    [0.12, { ...MA2, lean: -0.28 }, both],
    [0.18, MA1, both],
    [0.24, STANCE, both],
  ],
  yoko: [
    [0.13, YO1, both],
    [0.14, YO2, both],
    [0.08, YO3, out],
    [0.2, { ...YO3, px: 45, lean: -0.52 }, both],
    [0.15, YO2, both],
    [0.14, YO1, both],
    [0.2, STANCE, both],
  ],
  kirves: [
    [0.22, KA0, both],
    [0.26, KA1, both],
    [0.2, { ...KA1, fay: -473 }, both],
    [0.07, { ...KA1, px: 64, fax: 226, fay: -438, fa: -2.25 }, inn],
    [0.06, KA2, (t) => t],
    [0.1, { ...KA2, px: 78, fax: 322, fay: -210, fa: -1.3 }, (t) => t],
    [
      0.1,
      KP({ px: 66, py: -206, lean: 0.12, fax: 190, fay: -32, fa: -0.1, nax: -30, nay: -38, na: 0.4 }),
      out,
    ],
    [0.3, KP({ px: 62, py: -206, lean: 0.1, fax: 190, fay: -25, nax: -34, nay: -38, na: 0.4 }), both],
    [0.3, STANCE, both],
  ],
  /* foot sweep (ashi-barai) at floor level */
  barai: [
    [0.17, BA1, both],
    [0.11, BA2, out],
    [0.12, { ...BA2, nax: 292, lean: -0.18 }, both],
    [0.17, BA1, both],
    [0.22, STANCE, both],
  ],
  /* block (uke): the forearm guides the punch aside */
  uke: [
    [0.09, KP({ px: -18, fhx: 72, fhy: 24, yaw: 0.95 }), both],
    [0.08, UKE, out],
    [0.2, { ...UKE, px: -30 }, both],
    [0.24, STANCE, both],
  ],
  /* body hit: folds forward and slides back */
  hurtBody: [
    [
      0.08,
      KP({
        px: -46,
        py: -206,
        lean: 0.36,
        yaw: 0.9,
        head: 0.26,
        nhx: 60,
        nhy: 66,
        fhx: 104,
        fhy: 60,
        nax: -154,
        fax: 76,
      }),
      out,
    ],
    [
      0.2,
      KP({
        px: -70,
        py: -198,
        lean: 0.42,
        yaw: 0.86,
        head: 0.22,
        nhx: 56,
        nhy: 78,
        fhx: 84,
        fhy: 80,
        nax: -184,
        na: 0.4,
        fax: 46,
      }),
      both,
    ],
    [
      0.26,
      KP({
        px: -42,
        py: -206,
        lean: 0.16,
        head: 0.1,
        nhx: 10,
        nhy: 70,
        fhx: 106,
        fhy: 30,
        nax: -160,
        fax: 74,
      }),
      both,
    ],
    [0.26, STANCE, both],
  ],
};

/* When, how far and how high each move hits */
const EXCHANGES: Record<Exclude<KurodaMove, 'hurtBody'> | 'hit', Exchange> = {
  oi: { strikes: [{ at: 0.28, size: 70 }], reach: 364, does: 'gut' },
  gyaku: { strikes: [{ at: 0.37, size: 74 }], reach: 402, does: 'gut' },
  ura: { strikes: [{ at: 0.32, size: 54 }], reach: 344, high: true },
  shuto: { strikes: [{ at: 0.27, size: 50 }], reach: 317, high: true },
  mae: { strikes: [{ at: 0.3, size: 60 }], reach: 308 },
  yoko: { strikes: [{ at: 0.35, size: 80 }], reach: 361, does: 'gutFar' },
  barai: { strikes: [{ at: 0.28, size: 40 }], reach: 257, low: true, does: 'fall' },
  kirves: { strikes: [{ at: 0.75, until: 0.9, size: 60 }], reach: 305, above: true }, // slow, RaitoZ has time to get away
  uke: { strikes: [], raito: 'punch' },
  hit: { strikes: [], raito: 'kick' },
};

/* Contact point from the limb that hits: forward and down */
const HIT_AT: Record<string, ['nw' | 'fw' | 'na' | 'fa', number, number]> = {
  yoko: ['na', 28, 0],
  mae: ['na', 32, -6],
  barai: ['na', 20, 0],
  kirves: ['fa', 4, 22],
  ura: ['fw', 34, -16],
  gyaku: ['fw', 34, 0],
  uke: ['fw', 6, -2],
};

/* ---------- Introduction ---------- */
/* Steps into the light, the feet do not slide */
function walkPose(u: number): Pose {
  const n = gait(u);
  const f = gait(u + 0.5);
  const c = cos(TAU * u);
  return KP({
    px: 0,
    py: -271 - 3 * cos(2 * TAU * (u - 0.3)),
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

const READY = KP({
  px: 0,
  py: -272,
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
const UPC = KP({ ...NA1, px: -20 }); // show-off punch: low stance and a straight punch
const UPK = KP({ ...NA2, px: 30, nax: -130, fax: 112 });
const VSP = KP({ nhx: 20, nhy: 44, fhx: 124, fhy: 16, yaw: 0.8 });
const WALK = 1.45; // walking time in seconds
/* [start, end, pose, easing]: stops, sinks into a low stance, punches straight, holds it and returns */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [WALK - 0.02, WALK + 0.2, READY, both],
  [1.7, 1.96, UPC, both],
  [2.02, 2.11, UPK, out],
  [2.62, 2.78, UPC, both],
  [2.78, 3.02, READY, both],
];

export class Kuroda extends Rival {
  readonly exchanges: Record<string, Exchange> = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#e6e3a4', '#8b9a4c', '#36472a', '#22301c80'] as const;
  private chest = new Path2D(); // outline of the chest, the sleeve is joined to it

  constructor() {
    super(KB, STANCE, MOVES, 400);
  }

  /* Stands still at rest, no bouncing. In the backfist the forearm rotates around the elbow. */
  solveAt(p: Pose, time: number, idle = 1): Solved {
    return {
      ...solve(KB, { ...p, gx: cos(p.ga) * KB.fore, gy: sin(p.ga) * KB.fore }, time * 0.8 + 2, idle),
      time,
    };
  }

  entrance(t: number) {
    const u = (Math.min(t, WALK) / WALK) * 1.5;
    return {
      pose: SHOW.reduce((p, [a, b, to, ease]) => blend(p, to, seg(t, a, b, ease)), walkPose(u)),
      x: (1.5 - u) * 206.7 + 14,
    };
  }

  hitPoint(s: Solved) {
    const [part, x, y] = HIT_AT[this.move ?? ''] ?? ['nw', 36, -2];
    return pt(s[part].x + x, s[part].y + y);
  }

  protected cloth() {} // the belt moves without simulation

  /* ---------- Body parts. The torso uses RaitoZ's widths, like the sample. ---------- */
  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const ch = wd(B.sw + 8, B.sd + 4, yaw) * (1 + s.b * 0.018);
    const wa = wd(53, 44, lerp(yaw, hyaw, 0.5));
    const fx = sin(yaw) * 0.72 * ch;
    const wx = sin(hyaw) * 0.62 * wa; // centre line of chest and waist
    this.at(s.pel, s.ln, () => {
      // rib cage
      const t = new Path2D();
      t.moveTo(-wa, -20);
      t.bezierCurveTo(-wa - 3, -60, -ch - 2, -80, -ch, -C + 6);
      t.quadraticCurveTo(-ch * 0.8, -C - 18, -18, -T - 7);
      t.lineTo(20, -T - 5);
      t.quadraticCurveTo(ch * 0.8, -C - 16, ch, -C + 6);
      t.bezierCurveTo(ch + 2, -80, wa + 4, -60, wa, -20);
      t.closePath();
      const q = pt(s.ns.x - s.pel.x, s.ns.y - s.pel.y);
      const S = pt(q.x * cos(s.ln) + q.y * sin(s.ln), q.y * cos(s.ln) - q.x * sin(s.ln));
      const yoke = new Path2D(); // the shoulder slopes from the collar into the sleeve
      cap(t, pt(0, -T + 6), 17, S, 36);
      this.chest = new Path2D(t);
      cap(yoke, pt(4, -T + 2), 16, pt(S.x + 5, S.y - 6), 30);
      this.shape(t, KGI, () => {
        this.poly(
          KGI.mid,
          [-ch * 0.35, -T - 10],
          [-ch * 0.75, -80, -wa * 0.35, -10],
          [wa + 10, -10],
          [ch + 10, -80],
          [ch + 10, -T],
        );
        g.fillStyle = KGI.mid;
        g.fill(yoke);
        this.poly(
          KGI.hi,
          [ch * 0.55, -C - 20],
          [ch + 6, -C - 4],
          [ch + 6, -92],
          [ch * 0.8, -96, ch * 0.86, -C + 4],
        );
        this.line(INK, 2.6, [-wa + 4, -32], [-wa * 0.5, -44, -wa * 0.3, -62]);
        this.line(INK, 2.4, [wa - 4, -34], [wa * 0.7, -44, wa * 0.62, -58]);
      });
      // the neck stays inside the collar: back collar, neck, chest skin, lapels on top
      const nx = fx * 0.35;
      const top = -T - 15;
      const lap = (a: [number, number], b: [number, number], c: [number, number], d?: number) => {
        g.lineCap = 'round';
        for (const [col, w] of [
          [INK, 20],
          [KGI.mid, 14],
        ] as const) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(...a);
          g.quadraticCurveTo(...b, ...c);
          g.stroke();
        }
        if (d) this.line(KGI.lo, 2, [a[0] + d, a[1]], [b[0] + d, b[1], c[0] + d, c[1]]);
      };
      if (yaw <= 1.85) lap([nx - 21, top], [nx, top - 16], [nx + 23, top]);
      const hx = s.head.x - s.pel.x;
      const hy = s.head.y - s.pel.y;
      const c = cos(s.ln);
      const n = sin(s.ln); // head in torso coordinates
      const r = s.ha - s.ln;
      const Q = (x: number, y: number): [number, number] => [
        hx * c + hy * n + x * cos(r) - y * sin(r),
        hy * c - hx * n + x * sin(r) + y * cos(r),
      ];
      const nb = yaw > 1.85 ? lerp(nx, hx * c + hy * n, 0.5) : nx;
      const nk = new Path2D(); // the neck starts at the nape and stays inside the collar
      nk.moveTo(...Q(-24, -34));
      nk.quadraticCurveTo(...Q(-22, -14), nb - 19, -T + 4);
      nk.lineTo(nb + 20, -T + 4);
      nk.lineTo(...Q(20, -10));
      nk.closePath();
      this.shape(nk, KSK, () => {
        this.poly(KSK.mid, [nx - 4, -T + 6], Q(0, -20), Q(30, -10), [nx + 26, -T + 6]);
      });
      g.save();
      const area = new Path2D(t);
      area.rect(nx - 34, -T - 40, 70, 48);
      g.clip(area);
      this.poly(KSK.lo, [nx - 17, -T - 6], [nx + 18, -T - 6], [fx + 2, -98]);
      this.poly(KSK.mid, [nx - 7, -T - 8], [nx + 18, -T - 8], [fx + 3, -106]);
      this.line(KSK.lo, 2.5, [nx + 4, -T + 8], [fx - 2, -118]);
      if (yaw > 1.85) {
        // back: the collar wraps the nape, centre seam
        this.poly(
          KGI.mid,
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
    // belt knot and ends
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
              for (const y of [16, 24]) this.line('#8d7f74', 1.8, [-6, l - y], [5, l - y + 3]);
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

  /* Side profile for the side kick */
  private profile(s: Solved) {
    const g = this.g; // side profile for the side kick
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
      const HA = { lo: '#4f4d52', mid: '#8b888c', hi: '#c9c6c4' };
      this.shape(
        new Path2D(
          'M31,-76 C36,-68 37,-61 36,-54 C36,-50 33,-48 34,-45 C37,-41 44,-36 47,-31 C48,-27 43,-26 38,-26 C41,-24 43,-21 42,-18 C41,-15 41,-12 41,-8 C41,0 38,10 29,13 C18,14 6,6 -3,-4 C-7,-9 -9,-14 -10,-19 L-27,-26 C-37,-40 -40,-56 -38,-68 C-34,-102 16,-112 31,-76 Z',
        ),
        KSK,
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,20 L-50,20 Z');
          F(KSK.lo + '70', 'M-44,-70 C-36,-50 -30,-40 -24,-30 L-46,-22 Z');
          F(KSK.hi, 'M-12,-95 C6,-100 20,-92 27,-79 C16,-88 2,-90 -16,-86 Z');
          F(KSK.hi, 'M12,-34 C18,-29 26,-28 31,-32 C28,-37 20,-39 12,-34 Z');
          F(KSK.hi, 'M35,-44 C38,-40 43,-36 45,-32 C41,-32 37,-36 34,-41 Z');
          F('#5d4a4470', 'M-42,-66 C-28,-74 -8,-70 -1,-60 L-2,-48 L-8,-28 L-16,-20 L-46,-20 Z');
          F(
            HA.mid,
            'M-2,-34 C2,-24 8,-20 14,-20 C20,-21 24,-26 32,-26 C38,-26 42,-26 48,-22 L48,18 L0,18 L-12,-8 Z',
          );
          F(HA.lo, 'M-12,-16 C-4,-2 10,8 22,9 L34,10 L30,18 L-10,18 Z');
          for (const d of [
            'M2,-16 C5,-8 10,-3 16,1',
            'M12,-10 C16,-3 20,3 25,7',
            'M30,-4 C31,1 31,5 29,9',
            'M36,-5 C37,0 36,4 34,8',
          ])
            L(HA.hi, 1.8, d);
          L('#9f6142', 1.6, 'M22,-68 C26,-69 30,-68 34,-66');
          L('#9f6142', 1.5, 'M19,-75 C23,-76 27,-76 31,-74');
        },
        6,
      );
      F(KSK.lo, 'M-19,-29 C-17,-32 -14,-31 -11,-28 L-8,-16 L-11,-7 L-16,-10 Z');
      F(
        '#f6ecdf',
        'M19,-43 C23,-46.500 29,-46.500 32,-44.500 C32,-42 31,-40 29,-39.500 C25,-39 21,-40.500 19,-43 Z',
      );
      g.fillStyle = '#2a160d';
      g.beginPath();
      g.ellipse(29, -42.6, 2.3, 2.9, 0, 0, TAU);
      g.fill();
      L(INK, 2.4, 'M17,-43 C22,-47.500 29,-47.500 33,-45.500');
      this.shape(
        new Path2D('M13,-50 C20,-57 29,-57 37,-52.500 L35,-47.500 C29,-50 22,-50.500 14,-46.500 Z'),
        { lo: HA.mid },
        () => L(HA.hi, 1.6, 'M17,-51 C22,-54 28,-54 33,-52'),
        3.2,
      );
      L('#7b3f29', 1.9, 'M37,-31 C34.500,-30.500 34.500,-27 37.500,-26.300');
      L('#4a2018', 2.3, 'M30,-14 C33,-15.500 37,-15.500 40,-14.500');
      L(HA.lo, 1.8, 'M28,-17 C31,-21 36,-21.500 41,-19.500');
      g.save();
      g.translate(9, 1);
      const BR = '#7b3f29';
      F(KSK.lo, 'M-9,-53 C-17,-58 -24,-52 -22,-42 C-21,-33 -17,-25 -10,-23 C-13,-32 -14,-44 -9,-53 Z');
      F(KSK.mid, 'M-3,-50 C-8,-57 -19,-55 -18.500,-44 C-18,-35 -14,-27 -9,-26 C-4,-26 -3,-30 0,-34 L2,-44 Z');
      F(KSK.hi, 'M-6,-52 C-12,-55 -17,-51 -16.500,-44 C-15,-49 -11,-51 -6,-50 Z');
      L(
        BR,
        2.2,
        'M-4,-51 C-9,-57 -19.500,-55 -19,-44 C-18.500,-34 -14,-26 -9,-25.500 C-6,-25.500 -5,-28 -4,-30',
      );
      L(BR, 1.6, 'M-7,-47 C-13,-50 -15.500,-44 -12,-37.500 C-10,-39 -8,-37 -10,-32');
      L(BR, 1.5, 'M-4,-43 C-6,-41 -6,-38 -4.500,-36');
      g.restore();
    });
  }

  private head(s: Solved) {
    const g = this.g;
    const pain = this.pain;
    if (s.p.yaw > 1.3 && this.move === 'yoko') {
      this.profile(s);
      return;
    } // the head turns before the body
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
      const BR = '#7b3f29';
      const W2 = '#9f6142';
      const HA = { lo: '#4f4d52', mid: '#8b888c', hi: '#c9c6c4' };
      // head as one shape: bald top, wide jaw
      this.shape(
        new Path2D(
          'M39,-62 C42,-84 30,-101 4,-102 C-22,-103 -38,-86 -38,-62 C-39,-47 -34,-35 -27,-26 L-14,-16 C-11,-8 -5,0 4,5 C12,10 21,13 28,12 C36,11 40,5 41,-3 C43,-11 42,-20 42,-27 C43,-34 41,-38 39,-42 C41,-47 41,-54 39,-62 Z',
        ),
        KSK,
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,20 L-50,20 Z');
          F(KSK.lo + 'b0', 'M-40,-26 L-14,-24 C-8,-17 -2,-6 8,0 C16,5 22,8 34,10 L34,18 L-40,18 Z');
          F(KSK.lo + '70', 'M-40,-70 C-36,-50 -30,-40 -24,-30 L-44,-26 Z');
          F(KSK.hi, 'M-8,-97 C10,-101 28,-94 33,-80 C22,-88 6,-91 -12,-88 Z');
          F(KSK.hi, 'M14,-74 C22,-77 32,-75 37,-69 L36,-62 C30,-65 20,-66 12,-64 Z');
          F(KSK.hi, 'M7,-34 C12,-28 18,-27 22,-31 C20,-36 14,-37 7,-34 Z');
          F(KSK.hi, 'M36,-37 C40,-36 42,-32 41,-28 C38,-29 36,-32 36,-37 Z');
          // edge of the shaved hair at the temple and nape
          F('#5d4a4470', 'M-40,-66 C-32,-72 -22,-66 -17,-58 L-19,-48 L-10,-28 L-16,-20 L-44,-22 Z');
          // forehead lines
          L(W2, 1.7, 'M10,-69 C18,-72 28,-71 36,-67');
          L(W2, 1.5, 'M13,-77 C21,-79 28,-78 34,-75');
          // beard: cheeks, chin and moustache as one shape
          F(
            HA.mid,
            'M-15,-28 C-10,-24 -5,-20 0,-19 C6,-20 11,-25 18,-25 C22,-26 25,-24 28,-24 C31,-25 36,-24 41,-22 L46,-10 L44,16 L0,16 L-16,-4 Z',
          );
          F(HA.lo, 'M-16,-24 C-10,-10 2,4 20,9 L40,9 L40,18 L-16,18 Z');
          for (const d of [
            'M-6,-14 C-2,-6 4,-1 10,2',
            'M2,-14 C5,-7 10,-3 15,-1',
            'M10,-3 C14,3 19,7 24,9',
            'M36,-5 C37,1 36,6 33,10',
            'M24,2 L25,9',
            'M30,2 L30,9',
          ])
            L(HA.hi, 1.8, d);
        },
        6,
      );
      F(KSK.lo, 'M-19,-29 C-17,-32 -14,-31 -11,-28 L-8,-16 L-11,-7 L-16,-10 Z');
      // face, centre line x = 26
      const brow = () => {
        for (const d of [
          'M1,-48 C7,-57 17,-57 25,-49 L23,-44.500 C16,-49 9,-50 2,-45 Z',
          'M29,-48.500 C33,-55.500 39,-57 44,-51 L41.500,-47.500 C37,-50 33.500,-48.500 30.500,-44.500 Z',
        ])
          this.shape(
            new Path2D(d),
            { lo: HA.mid },
            () =>
              L(
                HA.hi,
                1.6,
                d.includes('M1,') ? 'M5,-50 C10,-54 16,-53 21,-49' : 'M32,-50 C35,-53 38,-53 41,-51',
              ),
            3.2,
          );
      };
      if (pain) {
        L(INK, 2.6, 'M7,-41 C11,-38 17,-38 22,-41');
        L(INK, 2.4, 'M30,-41 C33,-38 37,-38 40,-41');
        brow();
        this.shape(
          new Path2D('M19,-14 C23,-17 32,-17 36,-14 C36,-8 32,-4 27,-4 C22,-4 19,-8 19,-14 Z'),
          { lo: '#4a1013' },
          () => F('#f6f1e6', 'M17,-16 L38,-16 L37,-12 C31,-13 24,-13 19,-12 Z'),
          3.6,
        );
      } else {
        const eye = (d: string, x: number, y: number, q: number) => {
          g.save();
          g.clip(new Path2D(d));
          F('#f6ecdf', d);
          g.fillStyle = '#3b2214';
          g.beginPath();
          g.arc(x, y, q, 0, TAU);
          g.fill();
          g.fillStyle = '#120a09';
          g.beginPath();
          g.arc(x, y, q * 0.5, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1.1, y - 1.3, 0.8, 0, TAU);
          g.fill();
          g.restore();
        };
        eye('M7.500,-42 C11,-45.500 18,-45 22.500,-40.500 C18,-38.300 11,-38.300 7.500,-42 Z', 16.5, -42, 3);
        eye(
          'M30.500,-40.500 C33,-44.500 37.500,-45 40,-42 C38,-38.600 33.500,-38.300 30.500,-40.500 Z',
          35,
          -42,
          2.8,
        );
        L(INK, 2.6, 'M6.500,-42.300 C10,-46.500 18.500,-46 23,-40.500');
        L(INK, 2.4, 'M30,-40.500 C32.500,-45.500 38,-46 40.500,-42.500');
        L(W2, 1.5, 'M9,-36.500 C13,-34.500 18,-35 21,-36.500');
        L(W2, 1.4, 'M32,-36.500 C34.500,-35 37.500,-35.500 39.500,-37');
        L(W2, 1.5, 'M4,-44 L0,-47');
        L(W2, 1.4, 'M4,-41 L0,-40');
        brow();
        L('#4a2018', 2.4, 'M19,-12.500 C22,-14 25,-14.200 28,-13.600 C31,-14.200 34,-14 36.500,-13.200');
      }
      L(BR, 1.8, 'M25.500,-47 L25,-42');
      L(BR, 1.6, 'M29,-47 L29,-43'); // tight brow gap
      // wide nose and upper edge of the moustache
      F(
        KSK.lo + '80',
        'M25,-44 C24,-38 21,-33 20,-29 C21,-25.500 26,-25 28,-25.500 C26,-31 27,-37 26.500,-43 Z',
      );
      F(KSK.hi, 'M28,-44 C28,-38 31.500,-33 32,-30 C31,-28 29,-28.500 28,-30 C27,-35 27,-40 27,-44 Z');
      L(BR, 2, 'M28.500,-43 C29,-38 33,-33 34.500,-29.500 C35.500,-26.300 33,-25 30.500,-25.300');
      L(BR, 1.9, 'M21.500,-31 C18.500,-28.500 19,-25 22.500,-24.600 C25,-25.500 28,-24.300 30.500,-25.300');
      if (!pain) {
        L(HA.lo, 1.8, 'M18,-19 C22,-22 25,-21.500 27.500,-19.500 C31,-21.500 34,-21.500 38,-18.500');
      }
      // scar across the brow, and the ear
      L('#e9b99a', 2.2, 'M15,-60 L19,-51');
      F(KSK.lo, 'M-9,-53 C-17,-58 -24,-52 -22,-42 C-21,-33 -17,-25 -10,-23 C-13,-32 -14,-44 -9,-53 Z');
      F(KSK.mid, 'M-3,-50 C-8,-57 -19,-55 -18.500,-44 C-18,-35 -14,-27 -9,-26 C-4,-26 -3,-30 0,-34 L4,-44 Z');
      F(KSK.hi, 'M-6,-52 C-12,-55 -17,-51 -16.500,-44 C-15,-49 -11,-51 -6,-50 Z');
      L(
        BR,
        2.2,
        'M-4,-51 C-9,-57 -19.500,-55 -19,-44 C-18.500,-34 -14,-26 -9,-25.500 C-6,-25.500 -5,-28 -4,-30',
      );
      L(BR, 1.6, 'M-7,-47 C-13,-50 -15.500,-44 -12,-37.500 C-10,-39 -8,-37 -10,-32');
      L(BR, 1.5, 'M-4,-43 C-6,-41 -6,-38 -4.500,-36');
    });
  }

  /* Open hand: fingers together, thumb tucked, hits with the edge of the hand */
  private blade(q: Pt, a: number, c: Tones) {
    this.at(q, a, () => {
      this.shape(
        new Path2D('M-9,-11 Q0,-15 13,-14 L44,-11 Q53,-9 53,-3 Q52,3 44,5 L14,12 Q0,13 -9,11 Z'),
        c,
        () => {
          this.poly(c.mid, [-12, -20], [58, -20], [58, 0], [14, 5], [-12, 6]);
          this.poly(c.hi, [0, -16], [48, -14], [48, -8], [10, -8]);
        },
      );
      this.line(INK, 1.7, [26, -4], [50, -4]);
      this.line(c.lo, 1.7, [24, 1], [46, 1]);
      this.shape(
        new Path2D('M4,-13 Q14,-19 23,-13 Q29,-8 26,-4 Q17,-4 8,-6 Z'),
        c,
        () => this.poly(c.mid, [2, -20], [32, -20], [32, -7], [4, -7]),
        4,
      );
    });
  }

  /* Backfist from the little-finger side: back of the hand and knuckles towards the target */
  private backFist(q: Pt, a: number, c: Tones) {
    this.at(q, a, () => {
      this.shape(
        new Path2D(
          'M-9,-12 C-2,-15 4,-19 13,-20 C26,-22 36,-17 38,-8 C41,0 41,8 37,14 C33,19 24,18 14,16 C5,15 -3,13 -9,12 Z',
        ),
        c,
        () => {
          this.poly(c.mid, [-12, -24], [44, -24], [44, 6], [20, 8], [-12, 5]);
          this.poly(c.hi, [-8, 11], [14, 14, 34, 15], [39, 4], [20, 8, -8, 4]);
        },
      );
      this.line(INK, 2.2, [13, -19], [11, -9, 17, -4], [27, -2, 28, -11]);
      this.line(INK, 1.8, [27, -3], [34, -3, 38, -7]);
      this.line(c.lo, 1.8, [32, 15], [29, 8]);
    });
  }

  /* Forearm in front of the body while the fist is at the opposite shoulder */
  private armInFront(s: Solved) {
    const g = this.g;
    if (s.p.kw < 0.05) return;
    const c = new Path2D();
    cap(c, s.fe, 44, mix(s.fe, s.fw, 1.5), 44);
    g.save();
    g.clip(c);
    this.arm(s.fs, s.fe, s.fw, KGIF, KSKF, true, false, mix(s.neck, s.chest, 0.5), true);
    g.restore();
    if (s.p.ga < -1.7 && s.p.kw > 0.6) {
      // when bent, the fist and forearm stay on top of the upper arm
      const e = s.fe;
      const w = s.fw;
      const d = Math.atan2(w.y - e.y, w.x - e.x);
      const u = mix(e, w, 0.42);
      this.limb(
        [
          [u, 21],
          [w, 14],
        ],
        KSKF,
      );
      this.backFist(w, d, KSKF);
      this.limb(
        [
          [e, 31],
          [u, 33, 1],
        ],
        KGIF,
      );
      this.folds(e, s.fs, u, KGIF);
      this.at(u, d, () => this.line(KGIF.hi, 2, [-7, -28], [-2, 0, -7, 28]));
    }
  }

  /* Sleeve and shoulder are the same cloth: removes the outline around the shoulder and keeps only a short armpit fold */
  private join(s: Solved) {
    const g = this.g;
    const S = s.ns;
    const an = Math.atan2(s.ne.y - S.y, s.ne.x - S.x);
    const R = 36;
    const low = pt(s.pel.x + sin(s.ln) * 55, s.pel.y - cos(s.ln) * 55);
    const H = pt(s.head.x + 6, s.head.y - 34);
    const P1 = (a: number) => pt(S.x + cos(a) * R, S.y + sin(a) * R);
    const d = (q: Pt) => Math.hypot(q.x - low.x, q.y - low.y);
    const k = d(P1(an + 1.5)) < d(P1(an - 1.5)) ? 1 : -1; // which end is at the armpit
    const m = new DOMMatrix().translate(s.pel.x, s.pel.y).rotate((s.ln * 180) / Math.PI);
    const c = new Path2D();
    c.addPath(this.chest, m);
    g.save();
    g.clip(c);
    g.fillStyle = KGI.mid;
    for (let i = 0; i <= 40; i++) {
      const a = an + k * (2.25 + (i / 40) * 2.6);
      const q = P1(a);
      if (Math.hypot(q.x - H.x, q.y - H.y) < 56) continue;
      g.beginPath();
      g.arc(q.x - cos(a) * 3, q.y - sin(a) * 3, 9, 0, TAU);
      g.fill();
    }
    const z = an + k * 2;
    const u = mix(s.ne, s.nw, 0.42);
    const v = new Path2D();
    const dw = Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x);
    g.fillStyle = INK;
    g.beginPath();
    g.arc(S.x + cos(z) * 37.7, S.y + sin(z) * 37.7, 1.8, 0, TAU);
    g.fill();
    g.restore();
    g.save();
    cap(v, S, 36, s.ne, 31);
    cap(v, s.ne, 31, u, 33, 1);
    g.fillStyle = KGI.lo;
    g.fill(v);
    g.clip(v);
    for (const [f, ox, oy, col] of [
      [0.86, 0.2, -0.24, KGI.mid],
      [0.2, 0.5, -0.56, KGI.hi],
    ] as const) {
      const w = new Path2D();
      const n = (
        [
          [S, 36],
          [s.ne, 31],
          [u, 33],
        ] as [Pt, number][]
      ).map(([a, b]): [Pt, number] => [pt(a.x + b * ox, a.y + b * oy), b * f]);
      for (const i of [0, 1]) cap(w, n[i][0], n[i][1], n[i + 1][0], n[i + 1][1]);
      g.fillStyle = col;
      g.fill(w);
    }
    this.folds(s.ne, S, u, KGI);
    this.at(u, dw, () => this.line(KGI.hi, 2, [-7, -28], [-2, 0, -7, 28]));
    g.restore();
  }

  private kickLeg(h: Pt, k: Pt, a: Pt, c: Tones, sk: Tones) {
    const d = Math.atan2(a.y - k.y, a.x - k.x);
    const hem = mix(k, a, 0.87);
    this.limb(
      [
        [mix(k, a, 0.6), 12],
        [a, 12],
      ],
      sk,
    );
    this.kickFoot(a, d, sk, 'edge');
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

  /* Short wide sleeves, bare forearm */
  /* nk = the sleeve starts from the collar, ura = fist turned for the backfist */
  private arm(s: Pt, e: Pt, w: Pt, c: Tones, sk: Tones, far: boolean, open: boolean, nk?: Pt, ura?: boolean) {
    // short wide sleeves, bare forearm
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const cuff = mix(e, w, 0.42);
    this.limb(
      [
        [e, 23],
        [mix(e, w, 0.5), 21],
        [w, 14],
      ],
      sk,
    );
    open ? this.blade(w, d, sk) : ura ? this.backFist(w, d, sk) : this.fist(w, d, sk, far);
    this.limb([...(nk ? ([[nk, 17]] as Joint[]) : []), [s, 36], [e, 31], [cuff, 33, 1]], c);
    this.folds(e, s, cuff, c);
    this.at(cuff, d, () => this.line(c.hi, 2, [-7, -28], [-2, 0, -7, 28]));
  }

  /* Motion lines: knife hand, backfist, axe kick and sweep */
  drawTrail(g: Ctx, s: Solved) {
    // motion lines: knife hand and sweep
    const m = this.move;
    const t = this.mt;
    let q: Path2D;
    const arc = (c: Pt, F: Pt, ry: number, len: number, t0: number) => {
      const k = (t - t0) / 0.24;
      if (k < 0 || k > 1) return;
      const x = F.x - c.x;
      const y = F.y - c.y;
      const R = Math.hypot(x, y) + 26;
      const a = Math.atan2(y, x);
      const b = len * (1 - k * 0.7);
      q = new Path2D();
      q.ellipse(c.x, c.y, R, R * ry, a, 0.04, b);
      q.ellipse(c.x, c.y, R - 26, R * ry - 16, a, b, 0.04, true);
      q.closePath();
      g.globalAlpha = 0.8 * (1 - k);
      g.fillStyle = '#fff4dd';
      g.fill(q);
      g.globalAlpha = 1;
    };
    if (m === 'shuto') arc(s.ns, pt(s.nw.x + 26, s.nw.y), 0.34, 1.5, 0.22);
    if (m === 'ura' && t > 0.25 && t < 0.46) {
      const k = (t - 0.25) / 0.21;
      const R = s.fe;
      const b = s.p.ga - 0.15;
      const a = Math.max(-2.9, b - 1.9 * (1 - k * 0.6));
      q = new Path2D();
      if (b - a > 0.25) {
        q.arc(R.x, R.y, 122, a, b);
        q.arc(R.x + 4, R.y + 4, 92, b, a + 0.1, true);
      }
      q.closePath();
      g.globalAlpha = 0.8 * (1 - k);
      g.fillStyle = '#fff4dd';
      g.fill(q);
      g.globalAlpha = 1;
    }
    if (m === 'kirves' && t > 0.7 && t < 1) {
      const k = (t - 0.7) / 0.3;
      const c = s.fh;
      const a = Math.atan2(s.fa.y - c.y, s.fa.x - c.x);
      const R = Math.hypot(s.fa.x - c.x, s.fa.y - c.y) + 18;
      const e = Math.max(-1.25, a - 1);
      q = new Path2D();
      if (a - e > 0.05) {
        q.arc(c.x, c.y, R, a - 0.05, e, true);
        q.arc(c.x - 10, c.y + 16, R - 34, e, a - 0.06);
        q.closePath();
        g.globalAlpha = 0.8 * (1 - k);
        g.fillStyle = '#fff4dd';
        g.fill(q);
        g.globalAlpha = 1;
      }
    }
    if (m === 'barai') arc(pt(s.nh.x, -30), pt(s.na.x + 20, -26), 0.16, 1.6, 0.22);
  }

  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, KGIF, KSKF, true, false);
  }

  protected forearm(s: Solved) {
    this.limb(
      [
        [s.ne, 23],
        [mix(s.ne, s.nw, 0.5), 21],
        [s.nw, 14],
      ],
      KSK,
    );
    this.fist(s.nw, Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x), KSK);
    this.limb(
      [
        [s.ne, 31],
        [mix(s.ne, s.nw, 0.42), 33, 1],
      ],
      KGI,
    );
  }

  protected paint(s: Solved) {
    const g = this.g;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x, 2, 172, 17, 0, 0, TAU);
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
    const back = this.move === 'yoko' && s.p.yaw > 1.85;
    this.arm(s.fs, s.fe, s.fw, KGIF, KSKF, true, false, mix(s.neck, s.chest, 0.5), s.p.kw > 0.5);
    this.giLeg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KGIF, KSKF);
    back ? this.kickLeg(s.nh, s.nk, s.na, KGI, KSK) : this.giLeg(s.nh, s.nk, s.na, s.p.na, s.p.nl, KGI, KSK);
    if (back) this.backSkirt(s, KGI);
    else {
      this.giSkirt(s, s.fh, s.fk, KGIF);
      this.giSkirt(s, s.nh, s.nk, KGI);
    }
    this.torso(s);
    if (!back) this.knot(s);
    this.head(s);
    this.armInFront(s);
    this.arm(s.ns, s.ne, s.nw, KGI, KSK, false, this.move === 'shuto' && this.mt > 0.08 && this.mt < 0.6);
    this.join(s);
  }
}
