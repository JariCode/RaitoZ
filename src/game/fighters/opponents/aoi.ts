/* Aoi, the judo fighter: broad and strong, blue judogi of thick woven cloth. Grips the jacket and throws.
   Drawn facing right, the scene mirrors the figure. The poses of the holds are in aoiHolds.ts. */
import { INK, TAU, both, blend, cap, clamp, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Joint, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { B } from '../Raito';
import { gait } from '../raitoBack';
import { Rival } from '../Rival';
import type { Exchange, HoldLayer, RivalParts } from '../Rival';
import { AOI_HOLDS, ARMLOCK_FRONT, GAP, STANCE } from './aoiHolds';

const sin = Math.sin;
const cos = Math.cos;

/* ---------- Colours: near side and far side ---------- */
const KGI: Tones = { lo: '#1a3768', mid: '#2e5ea8', hi: '#6d9cdc' }; // judogi
const KGIF: Tones = { lo: '#142a50', mid: '#234a85', hi: '#4873ad' };
const KSK: Tones = { lo: '#a4643f', mid: '#e3a878', hi: '#f9cfa4' }; // skin
const KSKF: Tones = { lo: '#875032', mid: '#c08658', hi: '#d9a274' };
const BELT = '#14131a';

/* ---------- Measurements, poses and moves ---------- */
const KB: Body = {
  sw: 84,
  sd: 58,
  hw: 38,
  torso: 164,
  chest: 139,
  thigh: 129,
  shin: 124,
  upper: 96,
  fore: 92,
};
const pose = (o: Partial<Pose>): Pose => ({ ...STANCE, ...o });
const MOVES: Record<string, Keyframe[]> = {
  ...AOI_HOLDS,
  /* weak kick: slow and light, hits with the ball of the foot */
  weak: [
    [0.28, pose({ px: 10, py: -240, lean: -0.04, nax: 96, nay: -170, na: -0.2, nl: 0.9, fax: 66 }), both],
    [
      0.16,
      pose({
        px: 62,
        py: -240,
        lean: -0.2,
        head: 0.12,
        nhx: 40,
        nhy: 40,
        fhx: 110,
        fhy: 20,
        nax: 304,
        nay: -250,
        na: -1.5,
        nl: 0.75,
        fax: 96,
        fl: 0.9,
      }),
      both,
    ],
    [
      0.1,
      pose({
        px: 62,
        py: -240,
        lean: -0.2,
        head: 0.12,
        nhx: 40,
        nhy: 40,
        fhx: 110,
        fhy: 20,
        nax: 304,
        nay: -248,
        na: -1.5,
        nl: 0.75,
        fax: 96,
        fl: 0.9,
      }),
      both,
    ],
    [0.24, pose({ px: 10, py: -238, nax: 90, nay: -150, na: -0.1, nl: 0.9, fax: 70 }), both],
    [0.26, STANCE, both],
  ],
  /* hit in the body */
  hurtBody: [
    [
      0.08,
      pose({
        px: -46,
        py: -222,
        lean: 0.38,
        head: 0.26,
        nhx: 70,
        nhy: 60,
        fhx: 106,
        fhy: 56,
        nax: -136,
        fax: 62,
      }),
      out,
    ],
    [
      0.2,
      pose({
        px: -70,
        py: -214,
        lean: 0.42,
        head: 0.22,
        nhx: 60,
        nhy: 76,
        fhx: 86,
        fhy: 76,
        nax: -166,
        na: 0.4,
        fax: 36,
      }),
      both,
    ],
    [0.26, pose({ px: -40, py: -222, lean: 0.16, head: 0.1, nax: -132, fax: 56 }), both],
    [0.26, STANCE, both],
  ],
  /* the hold misses: grabs the air and steps back to the stance */
  missed: [
    [
      0.16,
      pose({
        px: 40,
        py: -224,
        lean: 0.3,
        nhx: 130,
        nhy: 10,
        fhx: 160,
        fhy: -10,
        nax: -50,
        nay: -40,
        na: 0.5,
        fax: 130,
      }),
      out,
    ],
    [
      0.2,
      pose({
        px: 44,
        py: -222,
        lean: 0.32,
        nhx: 100,
        nhy: 40,
        fhx: 130,
        fhy: 20,
        nax: -50,
        nay: -40,
        na: 0.5,
        fax: 130,
      }),
      both,
    ],
    [0.34, STANCE, both],
  ],
};

/* When and how far each move hits */
const EXCHANGES: Record<string, Exchange> = {
  outerReap: { strikes: [], hold: 'front' },
  shoulderThrow: { strikes: [], hold: 'front' },
  armlock: { strikes: [], hold: 'front' },
  circleThrow: { strikes: [], hold: 'front' },
  weak: { strikes: [{ at: 0.43, size: 26 }], reach: 336, light: true, weak: 'low' },
  hit: { strikes: [], raito: 'kick' },
};

/* ---------- Introduction ---------- */
/* Steps into the light, the feet do not slide */
function walkPose(u: number): Pose {
  const n = gait(u);
  const f = gait(u + 0.5);
  const c = cos(TAU * u);
  return pose({
    px: 0,
    py: -270 - 3 * cos(2 * TAU * (u - 0.3)),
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

const READY = pose({
  px: 0,
  py: -272,
  lean: 0.02,
  yaw: 0.7,
  hyaw: 0.75,
  head: 0.04,
  nhx: 0,
  nhy: 134,
  fhx: 50,
  fhy: 130,
  nax: -34,
  nay: -25,
  na: 0,
  fax: 34,
  fay: -25,
  fa: 0,
});
const BOW = pose({
  px: -14,
  py: -270,
  lean: 0.78,
  yaw: 0.85,
  hyaw: 0.85,
  head: 0.18,
  nhx: 10,
  nhy: 120,
  fhx: 44,
  fhy: 116,
  nax: -34,
  nay: -25,
  na: 0,
  fax: 34,
  fay: -25,
  fa: 0,
});
const VSP = pose({ nhx: 60, nhy: 50, fhx: 126, fhy: 10, yaw: 0.8 });
const WALK = 1.45; // walking time in seconds
/* [start, end, pose, easing]: stops, bows, rises and takes the stance */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [WALK - 0.02, WALK + 0.2, READY, both],
  [1.72, 2.08, BOW, both],
  [2.36, 2.72, READY, both],
  [2.74, 2.96, pose({ px: 0, nax: -84, fax: 84 }), out],
];

/* ---------- Cloth ---------- */
/* Grain of the judogi: a small woven pattern */
let grain: CanvasPattern | null = null;
function grainOf(g: Ctx): CanvasPattern {
  if (grain) return grain;
  const tile = document.createElement('canvas');
  tile.width = tile.height = 14;
  const k = tile.getContext('2d')!;
  k.lineCap = 'round';
  k.lineWidth = 2.4;
  for (const [x, y] of [
    [0, 0],
    [7, 7],
    [14, 0],
    [0, 14],
    [14, 14],
  ]) {
    for (const [color, dy] of [
      ['#0c204a3a', 2.6],
      ['#a9c9f238', 0],
    ] as const) {
      k.strokeStyle = color;
      k.beginPath();
      k.moveTo(x - 2.5, y + dy);
      k.lineTo(x + 2.5, y + dy);
      k.stroke();
    }
  }
  grain = g.createPattern(tile, 'repeat')!;
  return grain;
}

/* Arm lock seen from the front. x = along RaitoZ's body, 0 is the centre of the stage.
   f: 0 = sits up, 1 = leans back. e: the hips lift and the arm is stretched. */
interface Lying {
  x: number;
  f: number;
  e: number;
}

const lyingAt = (t: number): Lying => {
  const u = Math.max(0, t - ARMLOCK_FRONT);
  return {
    x: lerp(92, 132, both(clamp(u / 0.2))),
    f: both(clamp(u / 0.34)),
    e: both(clamp((u - 0.4) / 0.22)),
  };
};

/* RaitoZ's wrist between Aoi's legs, against the chest */
const wristAt = (k: Lying) => pt(k.x + 2, lerp(-204, -168, k.f) + k.e * 9);

export class Aoi extends Rival {
  readonly exchanges = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#ffdbe2', '#d9708b', '#6e2542', '#45132880'] as const;
  private chest = new Path2D(); // outline of the jacket, the shoulder is joined to it

  constructor() {
    super(KB, STANCE, MOVES, GAP);
  }

  /* The elbows bend the same way when Aoi turns around */
  solveAt(p: Pose, time: number, idle = 1): Solved {
    return { ...solve(KB, { ...p, ned: -1, fed: -1 }, time + 2, idle), time };
  }

  entrance(t: number) {
    const u = (Math.min(t, WALK) / WALK) * 1.5;
    return {
      pose: SHOW.reduce((p, [a, b, to, ease]) => blend(p, to, seg(t, a, b, ease)), walkPose(u)),
      x: (1.5 - u) * 206.7 + 14,
    };
  }

  hitPoint(s: Solved) {
    return pt(s.na.x + 32, s.na.y - 6);
  }

  protected cloth() {} // no loose cloth

  /* Position in the arm lock while it is drawn from the front */
  private get lying() {
    return this.move === 'armlock' && this.mt >= ARMLOCK_FRONT ? lyingAt(this.mt) : null;
  }

  get heldWrist() {
    return this.lying && wristAt(this.lying);
  }

  /* RaitoZ goes over the back in the shoulder throws. In the arm lock Aoi steps behind him and lies down across him. */
  get layers(): HoldLayer[] {
    const k = this.lying;
    if (k)
      return [
        (g) => this.drawLying(g, k),
        'raito',
        (g) => this.drawHolding(g, k),
        'raitoArm',
        (g) => this.drawLastLeg(g, k),
      ];
    if (this.move === 'armlock' && this.mt >= 1.1) return ['rival', 'raito'];
    if (this.move === 'armlock' || this.move === 'shoulderThrow') return ['raito', 'rival'];
    return super.layers;
  }

  /* ---------- Body parts. The torso uses RaitoZ's measurements, like the sample. ---------- */
  /* Fills p with the grain of the cloth, turned to the angle a */
  private weave(p: Path2D, x = 0, y = 0, a = 0) {
    const g = this.g;
    const fill = grainOf(g);
    fill.setTransform(new DOMMatrix().translate(x, y).rotate((a * 180) / Math.PI));
    g.save();
    g.clip(p);
    g.fillStyle = fill;
    g.fill(p);
    g.restore();
  }

  /* Thick tube of cloth, the grain follows it */
  private thick(pts: Joint[], c: Tones) {
    this.limb(pts, c);
    for (let i = 1; i < pts.length; i++) {
      const [a, ra] = pts[i - 1];
      const [b, rb, flat] = pts[i];
      const p = new Path2D();
      cap(p, a, ra, b, rb, flat);
      this.weave(p, a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x));
    }
  }

  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const ch = wd(B.sw + 8, B.sd + 4, yaw) * (1 + s.b * 0.018);
    const wa = wd(70, 62, lerp(yaw, hyaw, 0.5));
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
      cap(t, pt(0, -T + 6), 17, S, 42);
      this.chest = new Path2D(t);
      cap(yoke, pt(4, -T + 2), 16, pt(S.x + 5, S.y - 6), 36);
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
      this.weave(t);
      // the neck stays inside the collar: back collar, neck, chest skin, lapels on top
      const nx = fx * 0.35;
      const top = -T - 15;
      const lap = (a: [number, number], b: [number, number], c: [number, number]) => {
        g.lineCap = 'round';
        for (const [col, w] of [
          [INK, 31],
          [KGI.mid, 24],
        ] as const) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(...a);
          g.quadraticCurveTo(...b, ...c);
          g.stroke();
        }
        for (const o of [-7, -2.3, 2.3, 7])
          this.line(KGI.lo, 1.7, [a[0] + o, a[1]], [b[0] + o, b[1], c[0] + o, c[1]]);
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
      nk.moveTo(...Q(-33, -34));
      nk.quadraticCurveTo(...Q(-33, -14), nb - 27, -T + 4);
      nk.lineTo(nb + 25, -T + 4);
      nk.lineTo(...Q(20, -10));
      nk.closePath();
      this.shape(nk, KSK, () => {
        this.poly(KSK.mid, [nx - 4, -T + 6], Q(0, -20), Q(30, -10), [nx + 26, -T + 6]);
      });
      g.save();
      const area = new Path2D(t);
      area.rect(nx - 44, -T - 42, 90, 50);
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
        lap([nx - 21, top], [fx - 20, -138], [fx, -96]);
        const u = Math.min(1, Math.max(0, (yaw - 1.1) / 0.4));
        lap([nx + 23 - 16 * u, top + 6 * u], [fx + 15 - 8 * u, -134], [fx, -96]);
      } // the front collar stays under the chin
      g.restore();
      // black belt
      const bt = new Path2D(`M${-wa - 4},-36 Q0,-24 ${wa + 4},-36 L${wa + 5},-14 Q0,-1 ${-wa - 5},-14 Z`);
      this.shape(bt, { lo: BELT }, () => {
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
      ] as const)
        this.at(pt(d * 14, 4), d + w * 0.05 * k - s.ln * 0.4 + v, () => {
          this.shape(
            new Path2D(
              `M-8,-4 L8,-4 Q${10 + w * 3},${l * 0.5} 9,${l} L-9,${l} Q${-7 + w * 3},${l * 0.5} -8,-4 Z`,
            ),
            { lo: BELT },
            () => {
              this.line('#4b4e62', 3, [-4, 0], [-4 + w * 3, l * 0.5, -4, l]);
              for (const y of [16, 24]) this.line('#8d7f74', 1.8, [-6, l - y], [5, l - y + 3]);
            },
            6,
          );
        });
      this.shape(
        new Path2D('M-14,-9 Q0,-16 14,-9 L12,9 Q0,15 -12,9 Z'),
        { lo: BELT },
        () => {
          this.line('#565a70', 3, [-10, -8], [0, -12, 10, -8]);
          this.line('#3a3c4b', 2.4, [-5, -10], [2, 0, 6, 11]);
        },
        6,
      );
    });
  }

  /* Sleeve and shoulder are the same cloth: removes the outline around the shoulder and keeps only a short fold at the armpit */
  private join(s: Solved) {
    const g = this.g;
    const S = s.ns;
    const an = Math.atan2(s.ne.y - S.y, s.ne.x - S.x);
    const R = 42;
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
    const u = mix(s.ne, s.nw, 0.6);
    const v = new Path2D();
    const dw = Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x);
    g.fillStyle = INK;
    g.beginPath();
    g.arc(S.x + cos(z) * 43.7, S.y + sin(z) * 43.7, 1.8, 0, TAU);
    g.fill();
    g.restore();
    g.save();
    const sleeve: [Pt, number][] = [
      [S, 42],
      [s.ne, 38],
      [u, 41],
    ];
    cap(v, S, 42, s.ne, 38);
    cap(v, s.ne, 38, u, 41, 1);
    g.fillStyle = KGI.lo;
    g.fill(v);
    g.clip(v);
    for (const [f, ox, oy, col] of [
      [0.86, 0.2, -0.24, KGI.mid],
      [0.2, 0.5, -0.56, KGI.hi],
    ] as const) {
      const w = new Path2D();
      const n = sleeve.map(([a, b]): [Pt, number] => [pt(a.x + b * ox, a.y + b * oy), b * f]);
      for (const i of [0, 1]) cap(w, ...n[i], ...n[i + 1]);
      g.fillStyle = col;
      g.fill(w);
    }
    for (const [a, ra, b, rb] of [
      [S, 42, s.ne, 38],
      [s.ne, 38, u, 41],
    ] as const) {
      const q = new Path2D();
      cap(q, a, ra, b, rb);
      this.weave(q, a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x));
    }
    this.folds(s.ne, S, u, KGI);
    this.at(u, dw, () => {
      this.line(KGI.hi, 2, [-7, -35], [-2, 0, -7, 35]);
      this.line(KGI.lo, 2.2, [-14, -35], [-9, 0, -14, 35]);
    });
    g.restore();
  }

  /* Wide sleeve and a hand. nk = the sleeve continues to the neck. */
  private arm(s: Pt, e: Pt, w: Pt, c: Tones, sk: Tones, far: boolean, open: boolean, nk?: Pt) {
    // wide judogi sleeves
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const cuff = mix(e, w, 0.6);
    this.limb(
      [
        [e, 27],
        [mix(e, w, 0.5), 25],
        [w, 17],
      ],
      sk,
    );
    open ? this.grab(w, d, sk, far) : this.fist(w, d, sk, far);
    this.thick([...(nk ? [[nk, 17] as Joint] : []), [s, 42], [e, 38], [cuff, 41, 1]], c);
    this.folds(e, s, cuff, c);
    this.at(cuff, d, () => {
      this.line(c.hi, 2, [-7, -35], [-2, 0, -7, 35]);
      this.line(c.lo, 2.2, [-14, -35], [-9, 0, -14, 35]);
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
      const BR = '#86482c';
      const W2 = '#b06f48';
      const HD = '#121016';
      const HM = '#2b2831';
      const HL = '#4d4957';
      g.scale(1.12, 1.06);
      // head as one shape: short ruffled black hair, broad cheeks and a heavy jaw
      this.shape(
        new Path2D(
          'M39,-62 C41,-69 42,-74 42,-78 Q48,-79 51,-84 Q46,-88 41,-89 Q46,-93 47,-99 Q40,-99 33,-97 Q35,-102 34,-106 Q26,-104 19,-101 Q17,-105 13,-108 Q8,-104 2,-102 Q-3,-105 -9,-105 Q-11,-101 -15,-98 Q-21,-100 -27,-98 Q-27,-94 -29,-90 Q-35,-89 -39,-85 Q-38,-80 -38,-76 C-39,-72 -39,-66 -38,-60 C-38,-47 -35,-36 -29,-27 L-18,-16 C-17,-6 -12,3 -5,9 C3,16 13,19 23,19 C33,19 40,14 43,6 C46,-3 46,-15 44,-25 C45,-33 43,-38 40,-42 C42,-47 42,-54 39,-62 Z',
        ),
        { lo: HD },
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,26 L-50,26 Z');
          F(KSK.lo + 'a0', 'M-38,-26 L-18,-24 C-14,-8 -5,3 8,10 C18,15 28,16 42,14 L42,26 L-38,26 Z');
          F(KSK.hi, 'M13,-69 C21,-73 31,-73 37,-68 L37,-58 C29,-62 21,-63 12,-61 Z');
          F(KSK.hi, 'M3,-33 C10,-25 18,-24 24,-29 C21,-36 11,-38 3,-33 Z');
          F(KSK.hi, 'M36,-36 C41,-35 44,-31 43,-25 C39,-26 36,-31 36,-36 Z');
          F(KSK.hi, 'M17,9 C22,5 31,5 36,9 C33,13 21,13 17,9 Z');
          // ruffled top, short fringe to the forehead, clipped sides
          F(HD + 'c8', 'M5,-68 L1,-50 L-3,-36 L-8,-42 L-14,-28 L-22,-22 L-50,-18 L-50,-80 Z');
          F(
            HD,
            'M54,-77 L43,-76 Q41,-71 36,-67 Q36,-73 33,-77 Q31,-68 24,-62 Q24,-70 21,-75 Q18,-66 11,-61 Q11,-67 9,-71 Q7,-60 2,-53 Q0,-58 -2,-62 Q-6,-53 -12,-50 Q-14,-54 -18,-57 Q-24,-50 -34,-48 L-52,-50 L-52,-122 L54,-122 Z',
          );
          F(
            HM,
            'M44,-86 Q34,-93 30,-92 Q20,-97 12,-98 Q0,-98 -10,-96 Q-24,-92 -31,-82 Q-22,-88 -15,-87 Q-20,-80 -21,-72 Q-10,-86 0,-88 Q-3,-80 -2,-73 Q8,-86 17,-88 Q15,-82 17,-77 Q26,-87 33,-86 Q33,-82 35,-79 Q38,-84 44,-86 Z',
          );
          for (const d of [
            'M40,-83 Q34,-80 31,-73',
            'M29,-90 Q21,-84 18,-72',
            'M14,-94 Q5,-87 2,-72',
            'M-2,-95 Q-12,-86 -14,-69',
            'M-16,-91 Q-25,-82 -27,-66',
          ])
            L(HL, 2, d);
        },
        6,
      );
      F(KSK.lo, 'M-26,-28 C-21,-32 -16,-31 -13,-28 L-12,-14 L-15,-5 L-22,-8 Z');
      if (pain) {
        L(INK, 2.8, 'M7,-42 C11,-38.500 17,-38.500 22,-41');
        L(INK, 2.6, 'M30,-41 C33,-38.500 37,-38.500 40,-42');
        this.shape(
          new Path2D('M17,-10 C22,-13 33,-13 38,-10 C38,-3 33,2 27,2 C21,2 17,-3 17,-10 Z'),
          { lo: '#4a1013' },
          () => F('#f6f1e6', 'M15,-12 L40,-12 L39,-7 C31,-9 24,-9 17,-7 Z'),
          3.6,
        );
      } else {
        const eye = (d: string, x: number, y: number, q: number) => {
          g.save();
          g.clip(new Path2D(d));
          F('#fbf3e8', d);
          g.fillStyle = '#24140e';
          g.beginPath();
          g.arc(x, y, q, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1, y - 1, 0.9, 0, TAU);
          g.fill();
          g.restore();
        };
        eye('M6.500,-42.500 C11,-46 18,-45 23,-40.500 C18,-38.500 11,-39 6.500,-42.500 Z', 16, -42.3, 3);
        eye(
          'M30.500,-40.500 C33.500,-45 38,-45.500 41,-42.500 C38.500,-39 34,-38.500 30.500,-40.500 Z',
          36,
          -42.3,
          2.8,
        );
        L(INK, 2.8, 'M5.500,-43 C10,-47 18,-46 23.500,-40.300');
        L(INK, 2.6, 'M30,-40.300 C33,-46 38,-46.500 42,-43');
        L(W2, 1.4, 'M9,-36.500 C14,-34.500 19,-35 22,-37');
        L('#5e2a1e', 2.5, 'M15.500,-7 C21,-9.500 25,-9.800 28,-9 C31,-9.800 35,-9.500 39,-7.500');
        L(W2, 1.6, 'M22,-1 C26,.5 31,.5 34,-1');
        L(W2, 1.7, 'M12,-21 C9,-17 8,-12 10,-8');
      }
      // straight heavy eyebrows
      F(HD, 'M2,-50 C8,-56 17,-56 26,-50 L25,-45.500 C17,-50 10,-50.500 3,-46.500 Z');
      F(HD, 'M29.500,-49.500 C34,-55 40,-56 44.500,-52 L43,-48 C38,-50.500 34,-49.500 31,-45.500 Z');
      F(
        KSK.lo + '60',
        'M25,-44 C24,-37 21,-32 18.500,-28 C20,-24 25,-23.500 28,-24 C26,-30 27,-37 26.500,-43 Z',
      );
      F(KSK.hi, 'M28,-43 C28,-37 31.500,-32 32,-29 C31,-27 29,-27.500 28,-29 C27,-34 27,-39 27,-43 Z');
      L(BR, 2, 'M29,-41 C29.500,-36 33.500,-32 35.500,-28.500 C36.500,-25 34,-23.500 31,-24');
      L(BR, 1.9, 'M20.500,-30 C17,-27 17.500,-23.500 21.500,-23 C24,-24 28,-23 31,-24');
      // ear grows from the cheek, thick from years on the mat
      F(KSK.lo, 'M-8,-54 C-16,-59 -24,-53 -22,-42 C-21,-33 -17,-25 -11,-23 Z');
      F(KSK.mid, 'M-2,-50 C-7,-58 -19,-56 -18.500,-44 C-18,-35 -14,-26 -8,-25 C-3,-25 -2,-30 1,-35 L3,-44 Z');
      F(KSK.hi, 'M-5,-52 C-11,-56 -17,-51 -16.500,-44 C-14,-49 -10,-51 -5,-50 Z');
      L(
        BR,
        2.1,
        'M-3,-51 C-8,-58 -19.500,-56 -19,-44 C-18.500,-34 -14,-25 -8,-24.500 C-5,-24.500 -4,-27 -3,-31',
      );
      L(BR, 2, 'M-6,-47 C-12,-49 -14,-43 -10,-40 C-13,-36 -9,-33 -8,-31');
    });
  }

  /* Wide trousers */
  private leg(h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones, sk: Tones) {
    this.limb(
      [
        [mix(k, a, 0.6), 15],
        [a, 14],
      ],
      sk,
    );
    this.foot(a, ang, len * 1.06, sk);
    this.ankle(k, a, 14, sk);
    const hem = mix(k, a, 0.86);
    this.limb(
      [
        [h, 41],
        [k, 35],
        [hem, 33, 1],
      ],
      c,
    );
    this.folds(k, h, hem, c);
    this.at(hem, Math.atan2(a.y - k.y, a.x - k.x), () => this.line(c.hi, 2, [-7, -29], [-2, 0, -7, 29]));
  }

  private skirt(s: Solved, h: Pt, k: Pt, c: Tones) {
    const w = pt(s.pel.x + sin(s.ln) * 20, s.pel.y - cos(s.ln) * 20);
    const e = mix(h, k, 0.46);
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    this.thick(
      [
        [w, 48],
        [h, 49],
        [e, 51 + sin(s.time * 2.1), 1],
      ],
      c,
    );
    this.at(e, d, () => {
      this.line(c.hi, 2, [-7, -45], [-2, 0, -7, 45]);
      this.line(c.lo, 2.2, [-14, -45], [-9, 0, -14, 45]);
      this.line(INK, 2.4, [-40, 8], [-26, 11, -9, 7]);
    });
  }

  /* ---------- Arm lock from the front ---------- */
  private frontHead(k: Lying) {
    const g = this.g; // front view of the head
    this.at(
      pt(k.x, -102 - lerp(150, 102, k.f) - 10 * k.e),
      0,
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
        const two = (q: (side: number) => void) => {
          for (const m of [-1, 1]) {
            g.save();
            g.scale(m, 1);
            q(m);
            g.restore();
          }
        };
        const BR = '#86482c';
        const HD = '#121016';
        const HM = '#2b2831';
        const HL = '#4d4957';
        two(() => {
          this.shape(
            new Path2D('M36,-52 C44,-60 50,-54 48,-43 C47,-34 43,-26 37,-26 Z'),
            KSK,
            () => F(KSK.mid, 'M34,-60 L50,-60 L48,-36 L36,-30 Z'),
            6,
          );
          L(BR, 2, 'M39,-48 C44,-51 45,-44 41,-38');
        });
        this.shape(
          new Path2D(
            'M0,18 C14,18 25,13 31,1 C37,-10 40,-30 40,-50 L41,-74 Q46,-80 46,-86 Q42,-89 37,-90 Q38,-97 35,-101 Q28,-99 23,-98 Q21,-104 16,-107 Q10,-103 5,-101 Q0,-106 -6,-107 Q-10,-102 -14,-99 Q-22,-102 -28,-101 Q-29,-95 -32,-91 Q-40,-91 -45,-87 Q-43,-80 -41,-74 L-40,-50 C-40,-30 -37,-10 -31,1 C-25,13 -14,18 0,18 Z',
          ),
          { lo: HD },
          () => {
            F(KSK.mid, 'M-60,-102 L60,-102 L60,26 L-60,26 Z');
            F(KSK.lo + 'a0', 'M40,-44 L40,24 L-40,24 L-40,-10 C-30,8 -14,12 2,11 C20,10 30,-8 31,-34 Z');
            F(KSK.hi, 'M-20,-70 L20,-70 L16,-60 L-16,-60 Z');
            F(KSK.hi, 'M-10,8 C-6,4 6,4 10,8 C6,13 -6,13 -10,8 Z');
            two(() => F(KSK.hi, 'M12,-32 C18,-26 26,-27 31,-32 C27,-37 17,-37 12,-32 Z'));
            two(() => F(HD + 'c8', 'M34,-76 L34,-44 L38,-34 L50,-30 L50,-80 Z'));
            F(
              HD,
              'M-54,-58 L-37,-56 Q-34,-64 -33,-70 Q-28,-62 -20,-58 Q-20,-66 -18,-72 Q-12,-62 -3,-57 Q-4,-66 -3,-72 Q4,-62 13,-58 Q12,-66 13,-72 Q20,-64 29,-61 Q30,-66 33,-70 Q35,-62 38,-56 L54,-58 L54,-122 L-54,-122 Z',
            );
            F(
              HM,
              'M-38,-84 Q-28,-94 -12,-97 Q10,-99 24,-93 Q36,-88 38,-80 Q28,-86 22,-86 Q22,-80 24,-75 Q12,-86 4,-87 Q4,-80 6,-75 Q-8,-86 -14,-86 Q-14,-80 -12,-76 Q-26,-86 -38,-84 Z',
            );
            for (const d of [
              'M-26,-92 Q-30,-82 -28,-70',
              'M-10,-96 Q-14,-84 -11,-70',
              'M8,-97 Q5,-84 8,-70',
              'M24,-92 Q22,-82 26,-70',
            ])
              L(HL, 2, d);
          },
          6,
        );
        two(() => {
          const e = 'M6.500,-41 C11,-45.500 20,-46 27,-43 C23,-38 12,-37.500 6.500,-41 Z';
          g.save();
          g.clip(new Path2D(e));
          F('#fbf3e8', e);
          g.fillStyle = '#24140e';
          g.beginPath();
          g.arc(16.5, -41.8, 3.1, 0, TAU);
          g.fill();
          g.restore();
          L(INK, 2.8, 'M6,-41 C11,-46.500 20,-47 28,-43.500');
          F(HD, 'M5,-47 C12,-54 24,-56 32,-50 L31,-46 C22,-50.500 13,-49.500 6,-43.500 Z');
          L(BR, 1.9, 'M3,-22 C7,-20 9,-23 8,-27');
          L('#b06f48', 1.7, 'M14,-20 C18,-16 19,-11 17,-7');
        });
        F(KSK.hi, 'M-3,-42 L3,-42 L4,-27 L-4,-27 Z');
        L('#5e2a1e', 2.6, 'M-13,-7 C-6,-9.500 6,-9.500 13,-7');
        L('#b06f48', 1.6, 'M-6,-1 C-2,.5 2,.5 6,-1');
      },
      lerp(1.1, 1, k.f),
      lerp(1.05, 0.82, k.f),
    );
  }

  /* Torso, collar and belt, foreshortened when leaning back */
  private frontBody(k: Lying) {
    const g = this.g; // torso, collar and belt, foreshortened when leaning back
    const T = lerp(150, 92, k.f);
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(k.x, -58, 120, lerp(20, 46, k.f), 0, 0, TAU);
    g.fill();
    this.at(pt(k.x, -102 - 10 * k.e), 0, () => {
      const Y = (q: number) => -T * q;
      const t = new Path2D();
      t.moveTo(-60, 30);
      t.bezierCurveTo(-60, Y(0.3), -76, Y(0.5), -84, Y(0.72));
      t.quadraticCurveTo(-66, Y(0.95), -24, Y(1.02));
      t.lineTo(24, Y(1.02));
      t.quadraticCurveTo(66, Y(0.95), 84, Y(0.72));
      t.bezierCurveTo(76, Y(0.5), 60, Y(0.3), 60, 30);
      t.closePath();
      this.shape(t, KGI, () => {
        this.poly(KGI.mid, [-80, 40], [-90, Y(1.1)], [90, Y(1.1)], [60, Y(0.5)], [46, 40]);
        this.poly(KGI.hi, [-84, Y(0.74)], [-60, Y(0.96)], [-46, Y(0.96)], [-70, Y(0.66)]);
      });
      this.weave(t);
      this.poly(KSK.mid, [-20, Y(1.03)], [20, Y(1.03)], [0, Y(0.55)]);
      this.poly(KSK.lo, [-18, Y(1.03)], [18, Y(1.03)], [12, Y(0.86)], [-12, Y(0.86)]);
      for (const m of [1, -1]) {
        g.lineCap = 'round';
        const x = m * 27;
        for (const [c, w] of [
          [INK, 31],
          [KGI.mid, 24],
        ] as const) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(x, Y(1.02));
          g.quadraticCurveTo(m * 22, Y(0.7), -m * 14, Y(0.34));
          g.stroke();
        }
        for (const o of [-7, -2.3, 2.3, 7])
          this.line(KGI.lo, 1.7, [x + o, Y(1.02)], [m * 22 + o, Y(0.7), -m * 14 + o, Y(0.34)]);
      }
      this.shape(new Path2D('M-62,-30 Q0,-20 62,-30 L62,-6 Q0,4 -62,-6 Z'), { lo: BELT }, () => {
        this.line('#4b4e62', 3, [-62, -25], [0, -15, 62, -25]);
        this.line('#2b2c38', 2.4, [-62, -16], [0, -6, 62, -16]);
      });
    });
  }

  /* Both hands hold RaitoZ's wrist against the chest */
  private frontArms(k: Lying) {
    const g = this.g; // both hands hold RaitoZ's wrist against the chest
    const y = -102 - lerp(150, 92, k.f) * 0.76 - 10 * k.e;
    const w = wristAt(k);
    for (const m of [1, -1]) {
      g.save();
      g.translate(k.x, 0);
      g.scale(m, 1);
      const s = pt(-76, y);
      const h = pt(-20, w.y + (m > 0 ? 18 : 34));
      const e = pt(-98, h.y + lerp(26, 4, k.f));
      this.arm(s, e, h, KGI, KSK, false, false);
      g.restore();
    }
  }

  /* Thigh over RaitoZ, shin and sole towards the viewer. m = 1 or -1: which leg. */
  private frontLeg(k: Lying, m: number) {
    const g = this.g; // thigh over RaitoZ, shin and sole towards the viewer
    const y = -102 - 10 * k.e;
    const h = pt(k.x + m * lerp(40, 62, k.f), y + 8);
    const n = pt(k.x + m * lerp(50, 70, k.f), y - lerp(34, -10, k.f));
    const a = pt(k.x + m * lerp(50, 74, k.f), lerp(-54, -40, k.f));
    this.limb(
      [
        [n, 30],
        [pt(a.x, a.y + 6), 17],
      ],
      KSK,
    );
    this.limb(
      [
        [h, 35],
        [n, 35],
        [pt(a.x, a.y - 10), 32, 1],
      ],
      KGI,
    );
    this.folds(n, h, a, KGI);
    this.line(KGI.hi, 2, [a.x - 29, a.y - 16], [a.x, a.y - 11, a.x + 29, a.y - 16]);
    this.at(
      pt(a.x, a.y + 14),
      m * 0.1,
      () => {
        // sole, heel down and toes up
        this.shape(
          new Path2D(
            'M0,34 C-13,34 -17,24 -15,12 C-14,2 -20,-10 -19,-20 C-18,-27 -12,-29 -8,-28 L12,-31 C19,-31 21,-25 20,-17 C19,-6 14,2 15,12 C17,24 13,34 0,34 Z',
          ),
          KSK,
          () => {
            this.poly(KSK.mid, [-24, -36], [24, -36], [12, 40], [-24, 40]);
            this.poly(KSK.hi, [-10, -20], [12, -23], [12, -10], [0, -6, -12, -10]);
            this.poly(KSK.hi, [-8, 16], [0, 11, 8, 16], [7, 27], [0, 30, -7, 27]);
            this.line(KSK.lo, 2, [-8, 4], [0, 0, 8, 3]);
          },
        );
        for (const [x, r] of [
          [11, 8.5],
          [1, 6.5],
          [-7, 6],
          [-14, 5.3],
        ]) {
          const p = new Path2D();
          p.arc(x, -29 + (11 - x) * 0.17, r, 0, TAU);
          this.shape(
            p,
            KSK,
            () => {
              g.fillStyle = KSK.mid;
              g.fill(p);
            },
            5,
          );
        }
      },
      m,
      1,
    );
  }

  private drawLying(g: Ctx, k: Lying) {
    this.g = g;
    this.frontBody(k);
    this.frontHead(k);
  }

  private drawHolding(g: Ctx, k: Lying) {
    this.g = g;
    this.frontArms(k);
    this.frontLeg(k, 1);
  }

  private drawLastLeg(g: Ctx, k: Lying) {
    this.g = g;
    this.frontLeg(k, -1);
  }

  /* ---------- Whole figure ---------- */
  /* The hands are closed when they hold the jacket or the wrist */
  private isOpen(s: Solved) {
    return Math.max(s.p.gj, s.p.gc, s.p.lk) <= 0.5;
  }

  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, KGIF, KSKF, true, this.isOpen(s), mix(s.neck, s.chest, 0.5));
  }

  protected forearm(s: Solved) {
    const d = Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x);
    const cuff = mix(s.ne, s.nw, 0.6);
    this.limb(
      [
        [mix(s.ne, s.nw, 0.5), 25],
        [s.nw, 17],
      ],
      KSK,
    );
    this.grab(s.nw, d, KSK, false);
    this.thick(
      [
        [s.ne, 38],
        [cuff, 41, 1],
      ],
      KGI,
    );
    this.at(cuff, d, () => {
      this.line(KGI.hi, 2, [-7, -35], [-2, 0, -7, 35]);
      this.line(KGI.lo, 2.2, [-14, -35], [-9, 0, -14, 35]);
    });
  }

  private shadow(s: Solved) {
    const g = this.g;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x, 2, 166, 17, 0, 0, TAU);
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
  }

  private trunk(s: Solved) {
    this.leg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KGIF, KSKF);
    this.leg(s.nh, s.nk, s.na, s.p.na, s.p.nl, KGI, KSK);
    this.skirt(s, s.fh, s.fk, KGIF);
    this.skirt(s, s.nh, s.nk, KGI);
    this.torso(s);
    this.knot(s);
    this.head(s);
  }

  private nearArm(s: Solved) {
    this.arm(s.ns, s.ne, s.nw, KGI, KSK, false, this.isOpen(s));
    this.join(s);
  }

  protected paint(s: Solved) {
    this.shadow(s);
    this.farArm(s);
    this.trunk(s);
    this.nearArm(s);
  }

  /* In some holds RaitoZ is drawn between the parts */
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
