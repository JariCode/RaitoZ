/* Cobra, the Brazilian jiu-jitsu fighter: lean and supple, grey gi, curly hair tied back, cobra tattoos. Takes the fight to the ground.
   Drawn facing right, the scene mirrors the figure. The poses of the holds are in cobraHolds.ts. */
import { INK, TAU, both, blend, cap, clamp, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Joint, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { ALL_PARTS, B } from '../Raito';
import { gait } from '../raitoBack';
import { Rival } from '../Rival';
import type { Exchange, HoldLayer, RivalParts } from '../Rival';
import { ACROSS, COBRA_HOLDS, GAP, STANCE, STEPS_BEHIND, pose } from './cobraHolds';

const sin = Math.sin;
const cos = Math.cos;

/* ---------- Colours: near side and far side ---------- */
const KGI: Tones = { lo: '#5d636c', mid: '#9aa1aa', hi: '#d3d8dd' }; // gi
const KGIF: Tones = { lo: '#4a4f57', mid: '#7b828b', hi: '#a3a9b1' };
const KSK: Tones = { lo: '#7c452b', mid: '#b97a50', hi: '#dda577' }; // skin
const KSKF: Tones = { lo: '#65371f', mid: '#99613d', hi: '#b67e56' };
const BELT = '#14131a';

/* ---------- Measurements, poses and moves ---------- */
const KB: Body = {
  sw: 74,
  sd: 50,
  hw: 33,
  torso: 166,
  chest: 142,
  thigh: 134,
  shin: 130,
  upper: 99,
  fore: 95,
};
const MOVES: Record<string, Keyframe[]> = {
  ...COBRA_HOLDS,
  /* weak jab: only the arm, slow */
  jab: [
    [0.24, pose({ px: 10, fhx: 104, fhy: 0, nhx: 70, nhy: 0, fax: 96, pf: 1 }), both],
    [
      0.16,
      pose({
        px: 42,
        py: -222,
        lean: 0.2,
        yaw: 0.5,
        head: -0.06,
        fhx: 246,
        fhy: -24,
        nhx: 60,
        nhy: 4,
        nax: -64,
        fax: 124,
        pf: 1,
      }),
      both,
    ],
    [
      0.1,
      pose({
        px: 42,
        py: -222,
        lean: 0.2,
        yaw: 0.5,
        head: -0.06,
        fhx: 246,
        fhy: -22,
        nhx: 60,
        nhy: 4,
        nax: -64,
        fax: 124,
        pf: 1,
      }),
      both,
    ],
    [0.18, pose({ px: 20, fhx: 110, fhy: 0, nhx: 70, nhy: 0, pf: 1 }), both],
    [0.2, STANCE, both],
  ],
  /* hit in the body */
  hurtBody: [
    [
      0.08,
      pose({
        px: -46,
        py: -216,
        lean: 0.4,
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
        py: -208,
        lean: 0.44,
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
    [0.26, pose({ px: -40, py: -218, lean: 0.2, head: 0.1, nax: -132, fax: 56 }), both],
    [0.26, STANCE, both],
  ],
  /* the hold misses: grabs the air and steps back to the stance */
  missed: [
    [
      0.16,
      pose({
        px: 40,
        py: -204,
        lean: 0.5,
        head: -0.2,
        nhx: 130,
        nhy: 30,
        fhx: 160,
        fhy: 14,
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
        py: -202,
        lean: 0.52,
        head: -0.2,
        nhx: 104,
        nhy: 50,
        fhx: 136,
        fhy: 34,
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

/* When and how far each move hits. In the takedown the strikes are the two punches from the top. */
const EXCHANGES: Record<string, Exchange> = {
  takedown: {
    strikes: [
      { at: 1.3, size: 46 },
      { at: 1.6, size: 46 },
    ],
    hold: 'front',
  },
  armBar: { strikes: [], hold: 'front' },
  keyLock: { strikes: [], hold: 'front' },
  triangle: { strikes: [], hold: 'front' },
  rearChoke: { strikes: [], hold: 'front' },
  ankleLock: { strikes: [], hold: 'front' },
  jab: { strikes: [{ at: 0.38, size: 24 }], reach: 310, light: true, weak: 'body' },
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
    py: -282 - 3 * cos(2 * TAU * (u - 0.3)),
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

const READY: Pose = pose({
  px: 0,
  py: -284,
  lean: 0.04,
  yaw: 0.7,
  hyaw: 0.75,
  head: 0.02,
  nhx: -4,
  nhy: 138,
  fhx: 54,
  fhy: 132,
  nax: -38,
  nay: -25,
  na: 0,
  fax: 38,
  fay: -25,
  fa: 0,
});
/* Low, the hands up like a raised hood */
const HOOD = (x: number, q: Partial<Pose> = {}): Pose =>
  pose({
    px: x,
    py: -196,
    lean: 0.3,
    yaw: 0.55,
    head: -0.1,
    nhx: 62,
    nhy: 6,
    fhx: 128,
    fhy: -34,
    nax: -112,
    nay: -30,
    na: 0.2,
    fax: 104,
    fay: -25,
    fa: 0,
    ...q,
  });
const VSP: Pose = pose({ py: -226, lean: 0.16, head: 0, nhx: 66, nhy: 26, fhx: 128, fhy: -14, yaw: 0.75 });
const WALK = 1.45; // walking time in seconds
/* [start, end, pose, easing]: stops, sinks low, sways from side to side and strikes like a snake */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [WALK - 0.02, WALK + 0.2, READY, both],
  [1.62, 1.9, HOOD(-26), both],
  [1.9, 2.2, HOOD(26, { lean: 0.38, head: 0.04 }), both],
  [2.2, 2.5, HOOD(-26, { lean: 0.24, head: -0.14 }), both],
  [2.5, 2.72, HOOD(34, { lean: 0.42, nhx: 110, nhy: 14, fhx: 160, fhy: -20 }), both],
];

/* ---------- Cloth and hair ---------- */
/* Grain of the gi: a small woven pattern */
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
      ['#3a404a34', 2.6],
      ['#ffffff30', 0],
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

/* Curls on the outline of the head: place and radius. Locks: curls inside it. */
const CURLS = [
  [40, -82, 9],
  [35, -94, 10],
  [24, -101, 11],
  [10, -105, 12],
  [-5, -105, 12],
  [-19, -99, 12],
  [-30, -88, 12],
  [-37, -74, 12],
  [-38, -59, 11],
  [-34, -45, 10],
];
const LOCKS = [
  [30, -88],
  [17, -93],
  [3, -95],
  [-11, -92],
  [-22, -82],
  [-29, -68],
  [-29, -54],
  [20, -80],
  [6, -83],
  [-8, -79],
  [-17, -67],
  [33, -77],
  [-20, -54],
];

/* ---------- Holds seen from the front. x = along RaitoZ's body on the stage, up = away from the viewer. ---------- */
const LYING_AT = -224; // RaitoZ's pelvis while he lies on his back
/* Arm bar. f: 0 = sits up, 1 = leans back. e: the hips lift and the arm is stretched. */
interface ArmBar {
  x: number;
  f: number;
  e: number;
}

const armBarAt = (t: number): ArmBar => {
  const u = Math.max(0, t - ACROSS);
  return {
    x: LYING_AT + lerp(-130, -92, both(clamp(u / 0.2))),
    f: both(clamp(u / 0.34)),
    e: both(clamp((u - 0.4) / 0.22)),
  };
};

/* RaitoZ's wrist between Cobra's legs, against the chest */
const wristAt = (k: ArmBar) => pt(k.x + 2, lerp(-204, -168, k.f) + k.e * 9);
/* Key lock. d: 0 = kneels, 1 = chest down on RaitoZ. e: the elbow is lifted. */
interface KeyLock {
  x: number;
  d: number;
  e: number;
}

const keyLockAt = (t: number): KeyLock => {
  const u = Math.max(0, t - ACROSS);
  return { x: LYING_AT - 44, d: both(clamp(u / 0.34)), e: both(clamp((u - 0.44) / 0.26)) };
};

export class Cobra extends Rival {
  readonly exchanges = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#f6f0c0', '#a8b25a', '#475224', '#2a321480'] as const;
  private chest = new Path2D(); // outline of the jacket, the shoulder is joined to it
  private pinned = { elbow: pt(0, 0), wrist: pt(0, 0) }; // RaitoZ's bent arm in the key lock, on the stage

  constructor() {
    super(KB, STANCE, MOVES, GAP);
  }

  /* The elbows bend the same way when Cobra turns around */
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

  /* The jab lands with the front fist. From the top the first punch comes from the near hand and the second from the far one. */
  hitPoint(s: Solved): Pt {
    if (this.move !== 'takedown') return pt(s.fw.x + 30, s.fw.y);
    const fist = this.mt < 1.45 ? s.nw : s.fw;
    return pt(fist.x + 14, fist.y + 12);
  }

  protected cloth() {} // no loose cloth

  /* ---------- Holds ---------- */
  get heldWrist() {
    return this.move === 'armBar' && this.mt >= ACROSS ? wristAt(armBarAt(this.mt)) : null;
  }

  /* Key lock: the elbow is bent square, the back of the hand on the mat beside the head */
  pinArm(shoulder: Pt) {
    if (this.move !== 'keyLock' || this.mt < ACROSS) return null;
    const { e } = keyLockAt(this.mt);
    const elbow = pt(shoulder.x + lerp(6, 34, e), shoulder.y + lerp(26, 8, e));
    this.pinned = { elbow, wrist: pt(elbow.x - lerp(78, 82, e), elbow.y + lerp(-2, 16, e)) };
    return this.pinned;
  }

  /* RaitoZ stays between the legs: the far one is behind him and the near one in front */
  get layers(): HoldLayer[] {
    const m = this.move;
    const t = this.mt;
    if (m === 'armBar' || m === 'keyLock') {
      if (t >= ACROSS)
        return m === 'armBar' ? this.armBarLayers(armBarAt(t)) : this.keyLockLayers(keyLockAt(t));
      if (t > STEPS_BEHIND) return ['rival', 'raito'];
    }
    if (m === 'rearChoke') return this.pose.p.ck > 0.5 ? this.chokeLayers() : ['rival', 'raito'];
    const behind = this.own((s) => {
      this.shadow(s);
      this.farArm(s);
      if (t > 0.16) this.farLeg(s);
    });
    if ((m === 'triangle' || m === 'ankleLock') && t > 0.5)
      return [
        behind,
        this.own((s) => this.upper(s)),
        'raito',
        this.own((s) => {
          if (m === 'triangle' && t > 0.74) this.lockedShin(s);
          this.nearLeg(s);
          this.nearArm(s);
        }),
      ];
    return [
      behind,
      'raito',
      this.own((s) => {
        if (t <= 0.16) this.farLeg(s);
        this.lowerNear(s);
        this.nearArm(s);
      }),
    ];
  }

  /* A layer drawn in Cobra's own coordinates */
  private own(draw: (s: Solved) => void): HoldLayer {
    return {
      rival: (g) => {
        this.g = g;
        draw(this.pose);
      },
    };
  }

  /* A layer drawn in the coordinates of the stage */
  private stage(draw: () => void): HoldLayer {
    return (g) => {
      this.g = g;
      draw();
    };
  }

  private armBarLayers(k: ArmBar): HoldLayer[] {
    return [
      this.stage(() => {
        this.frontBody(k);
        this.frontHead(k);
      }),
      'raito',
      this.stage(() => {
        this.frontArms(k);
        this.frontLeg(k, 1);
      }),
      'raitoArm',
      this.stage(() => this.frontLeg(k, -1)),
    ];
  }

  /* RaitoZ's bent arm goes through the grip */
  private keyLockLayers(k: KeyLock): HoldLayer[] {
    return [
      this.stage(() => this.lyingBack(k)),
      { raito: { ...ALL_PARTS, na: false } },
      this.stage(() => this.lyingFarArm(k)),
      'raitoArm',
      this.stage(() => this.lyingTop(k)),
    ];
  }

  /* The choking arm goes under the chin, before RaitoZ's head */
  private chokeLayers(): HoldLayer[] {
    return [
      this.own((s) => {
        this.shadow(s);
        this.farArm(s);
        this.farLeg(s);
        this.upper(s);
      }),
      { raito: { ...ALL_PARTS, he: false, na: false } },
      this.own((s) => this.arm(s.ns, s.ne, s.nw, KGI, KSK, false, false)),
      { raito: { he: true } },
      'raitoArm',
      this.own((s) => this.nearLeg(s)),
    ];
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
    const wa = wd(58, 50, lerp(yaw, hyaw, 0.5));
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
      cap(t, pt(0, -T + 6), 17, S, 37);
      this.chest = new Path2D(t);
      cap(yoke, pt(4, -T + 2), 16, pt(S.x + 5, S.y - 6), 31);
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
      nk.moveTo(...Q(-25, -34));
      nk.quadraticCurveTo(...Q(-24, -14), nb - 20, -T + 4);
      nk.lineTo(nb + 21, -T + 4);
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
    const R = 37;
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
    const u = mix(s.ne, s.nw, 0.4);
    const v = new Path2D();
    const dw = Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x);
    g.fillStyle = INK;
    g.beginPath();
    g.arc(S.x + cos(z) * 38.7, S.y + sin(z) * 38.7, 1.8, 0, TAU);
    g.fill();
    g.restore();
    g.save();
    const sleeve: [Pt, number][] = [
      [S, 37],
      [s.ne, 31],
      [u, 33],
    ];
    cap(v, S, 37, s.ne, 31);
    cap(v, s.ne, 31, u, 33, 1);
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
      [S, 37, s.ne, 31],
      [s.ne, 31, u, 33],
    ] as const) {
      const q = new Path2D();
      cap(q, a, ra, b, rb);
      this.weave(q, a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x));
    }
    this.folds(s.ne, S, u, KGI);
    this.at(u, dw, () => {
      this.line(KGI.hi, 2, [-7, -28], [-2, 0, -7, 28]);
      this.line(KGI.lo, 2.2, [-14, -28], [-9, 0, -14, 28]);
    });
    g.restore();
  }

  /* Sleeve to the elbow, the bare forearm shows the tattoo. open = null: the hand is out of sight.
     nk = the sleeve continues to the neck. */
  private arm(s: Pt, e: Pt, w: Pt, c: Tones, sk: Tones, far: boolean, open: boolean | null, nk?: Pt) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const cuff = mix(e, w, 0.4);
    this.limb(
      [
        [e, 21],
        [mix(e, w, 0.45), 20],
        [w, 13.5],
      ],
      sk,
    );
    this.tattoo(e, w);
    if (open) this.grab(w, d, sk, far);
    else if (open === false) this.fist(w, d, sk, far);
    this.thick([...(nk ? [[nk, 17] as Joint] : []), [s, 37], [e, 31], [cuff, 33, 1]], c);
    this.folds(e, s, cuff, c);
    this.at(cuff, d, () => {
      this.line(c.hi, 2, [-7, -28], [-2, 0, -7, 28]);
      this.line(c.lo, 2.2, [-14, -28], [-9, 0, -14, 28]);
    });
  }

  /* Cobra tattoo winding around the forearm, hood towards the wrist */
  private tattoo(e: Pt, w: Pt) {
    const g = this.g;
    const L = Math.hypot(w.x - e.x, w.y - e.y);
    this.at(e, Math.atan2(w.y - e.y, w.x - e.x), () => {
      const a = L * 0.5;
      const b = L * 0.94;
      g.save();
      const c = new Path2D();
      c.rect(a - 4, -19, b - a + 6, 38);
      g.clip(c);
      for (const [col, q] of [
        ['#16302b', 8],
        ['#3f7a68', 3.4],
      ] as const) {
        g.strokeStyle = col;
        g.lineWidth = q;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(a - 8, 12);
        g.quadraticCurveTo(a + 2, 14, a + 6, 2);
        g.quadraticCurveTo(a + 10, -14, a + 18, -4);
        g.quadraticCurveTo(a + 23, 7, a + 30, 1);
        g.stroke();
      }
      g.fillStyle = '#16302b';
      g.fill(
        new Path2D(
          `M${a + 24},3 Q${a + 28},-11 ${a + 38},-7 L${a + 46},0 L${a + 38},8 Q${a + 29},12 ${a + 24},3 Z`,
        ),
      );
      g.fillStyle = '#e9c75a';
      g.beginPath();
      g.arc(a + 37, -2.5, 1.7, 0, TAU);
      g.arc(a + 37, 3.5, 1.7, 0, TAU);
      g.fill();
      g.restore();
    });
  }

  private curl(x: number, y: number, r: number, c: string, w: number) {
    const g = this.g;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y, r, -2.7, 0.9);
    g.stroke();
  }

  /* Curly hair tied at the back. k = size. */
  private puff(x: number, y: number, k: number) {
    const p = new Path2D();
    for (const [a, b, r] of [
      [0, 0, 15],
      [-14, -7, 12],
      [-16, 8, 12],
      [-4, 15, 12],
      [-25, 2, 11],
      [-20, 20, 10],
    ]) {
      p.moveTo(x + a * k + r * k, y + b * k);
      p.arc(x + a * k, y + b * k, r * k, 0, TAU);
    }
    this.shape(
      p,
      { lo: '#131013' },
      () => {
        for (const [a, b] of [
          [-3, -2],
          [-14, -6],
          [-16, 8],
          [-4, 13],
          [-25, 3],
          [-20, 20],
        ])
          this.curl(x + a * k, y + b * k, 6.5 * k, '#473f48', 2.4);
      },
      6,
    );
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
      const BR = '#5a2c1c';
      const W2 = '#8a5133';
      const HD = '#131013';
      const HM = '#2a242b';
      const HL = '#473f48';
      g.scale(1.04, 1.05);
      this.puff(-50, -62, 1);
      // head as one shape: black curls pulled back, lean cheeks, narrow chin
      const o = new Path2D(
        'M39,-66 C42,-60 42,-53 40,-46 C43,-40 45,-34 44,-26 C45,-16 44,-6 41,3 C37,12 31,17 23,17 C13,17 5,13 -2,6 C-9,-1 -14,-9 -16,-18 L-28,-30 C-36,-42 -40,-58 -36,-76 L0,-100 L36,-90 Z',
      );
      for (const [x, y, r] of CURLS) {
        o.moveTo(x + r, y);
        o.arc(x, y, r, 0, TAU);
      }
      this.shape(
        o,
        { lo: HD },
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,26 L-50,26 Z');
          F(KSK.lo + 'b0', 'M-38,-26 L-15,-24 C-11,-9 -3,1 9,8 C18,13 28,14 42,10 L42,26 L-38,26 Z');
          F(KSK.lo + '80', 'M-2,-22 C6,-16 10,-10 12,-3 C5,-6 0,-12 -2,-22 Z');
          F(KSK.hi, 'M12,-70 C20,-74 31,-74 37,-69 L37,-59 C29,-63 20,-64 11,-61 Z');
          F(KSK.hi, 'M3,-34 C10,-27 18,-26 24,-30 C21,-37 11,-39 3,-34 Z');
          F(KSK.hi, 'M36,-37 C41,-36 44,-32 43,-27 C39,-28 36,-32 36,-37 Z');
          // stubble and a short goatee
          F('#2a181a50', 'M-14,-22 C-8,-6 2,2 12,2 C16,-4 15,-11 20,-13 L39,-12 L44,-4 L40,22 L0,22 Z');
          F(HD + 'e0', 'M18,6 C22,3 33,3 37,6 C38,13 33,20 26,20 C20,19 16,13 18,6 Z');
          F(
            HD,
            'M60,-78 L42,-76 C34,-80 24,-80 15,-75 C5,-70 1,-62 0,-52 L-1,-36 L-7,-42 L-12,-28 L-20,-24 L-56,-20 L-56,-124 L60,-124 Z',
          );
          for (const [x, y] of LOCKS) {
            this.curl(x, y, 8, HM, 5);
            this.curl(x, y, 6.5, HL, 2.2);
          }
        },
        6,
      );
      if (pain) {
        L(INK, 2.8, 'M7,-42 C11,-38.500 17,-38.500 22,-41');
        L(INK, 2.6, 'M30,-41 C33,-38.500 37,-38.500 40,-42');
        this.shape(
          new Path2D('M17,-10 C22,-13 33,-13 38,-10 C38,-4 33,0 27,0 C21,0 17,-4 17,-10 Z'),
          { lo: '#4a1013' },
          () => F('#f6f1e6', 'M15,-12 L40,-12 L39,-7 C31,-9 24,-9 17,-7 Z'),
          3.6,
        );
      } else {
        const eye = (d: string, x: number, y: number, q: number) => {
          g.save();
          g.clip(new Path2D(d));
          F('#fbf3e8', d);
          g.fillStyle = '#2c3a1c';
          g.beginPath();
          g.arc(x, y, q, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1, y - 1, 0.9, 0, TAU);
          g.fill();
          g.restore();
        };
        eye('M6.500,-42 C10,-46.500 18,-46.500 23,-40.500 C18,-37.500 11,-38 6.500,-42 Z', 16, -42.3, 3.3);
        eye(
          'M30.500,-40.500 C33,-46 38,-46.500 41,-42.500 C38.500,-38 34,-37.500 30.500,-40.500 Z',
          36,
          -42.3,
          3,
        );
        L(INK, 3, 'M5,-42.500 C10,-48 18,-47.500 23.500,-40.300');
        L(INK, 2.8, 'M30,-40.300 C33,-47.500 38,-48 42,-43.500');
        L(W2, 1.5, 'M9,-36 C14,-33.500 19,-34 22,-36.500');
        L('#4a2018', 2.5, 'M16,-7 C21,-9 25,-9.500 28,-8.700 C31,-9.500 36,-10.500 40,-12.500');
        L(W2, 1.7, 'M22,-1.500 C26,0 31,0 34,-2');
        L(W2, 1.7, 'M12,-21 C9,-17 8,-12 10,-8');
      }
      // arched eyebrows, scar through the front one
      F(HD, 'M2,-51 C8,-58 17,-58 26,-50.500 L25,-46.500 C17,-52 10,-52.500 3,-47.500 Z');
      F(HD, 'M29.500,-50 C34,-57 40,-58 44,-53 L42.500,-49.500 C38,-52.500 34,-51.500 31,-46.500 Z');
      L(KSK.hi, 2.2, 'M37.500,-59 L35.500,-47');
      F(
        KSK.lo + '70',
        'M25,-44 C24,-37 21,-32 18.500,-28 C20,-24 25,-23.500 28,-24 C26,-30 27,-37 26.500,-43 Z',
      );
      F(KSK.hi, 'M28,-43 C28,-37 31.500,-32 32,-29 C31,-27 29,-27.500 28,-29 C27,-34 27,-39 27,-43 Z');
      L(BR, 2, 'M29,-41 C29.500,-36 33.500,-32 35.500,-28.500 C36.500,-25 34,-23.500 31,-24');
      L(BR, 1.9, 'M20.500,-30 C17,-27 17.500,-23.500 21.500,-23 C24,-24 28,-23 31,-24');
      // ear grows from the cheek
      F(KSK.mid, 'M-2,-48 C-6,-57 -17,-56 -17,-45 C-17,-36 -13,-27 -8,-26 C-3,-25 -2,-30 1,-35 L3,-44 Z');
      F(KSK.hi, 'M-5,-51 C-10,-55 -15,-51 -15,-45 C-13,-49 -10,-51 -5,-50 Z');
      L(BR, 2.1, 'M-3,-50 C-8,-57 -17.500,-55 -17,-45 C-17,-36 -13,-26 -8,-25.500 C-5,-25.500 -4,-28 -3,-32');
      L(BR, 1.9, 'M-6,-46 C-11,-48 -12,-42 -9,-39 C-12,-36 -9,-33 -8,-31');
    });
  }

  /* Gi trousers */
  private leg(h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones, sk: Tones) {
    this.limb(
      [
        [mix(k, a, 0.6), 13],
        [a, 12.5],
      ],
      sk,
    );
    this.foot(a, ang, len, sk);
    this.ankle(k, a, 12.5, sk);
    const hem = mix(k, a, 0.86);
    this.limb(
      [
        [h, 37],
        [k, 31],
        [hem, 29, 1],
      ],
      c,
    );
    this.folds(k, h, hem, c);
    this.at(hem, Math.atan2(a.y - k.y, a.x - k.x), () => this.line(c.hi, 2, [-7, -25], [-2, 0, -7, 25]));
  }

  private skirt(s: Solved, h: Pt, k: Pt, c: Tones) {
    const w = pt(s.pel.x + sin(s.ln) * 20, s.pel.y - cos(s.ln) * 20);
    const e = mix(h, k, 0.46);
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    this.thick(
      [
        [w, 41],
        [h, 43],
        [e, 45 + sin(s.time * 2.1), 1],
      ],
      c,
    );
    this.at(e, d, () => {
      this.line(c.hi, 2, [-7, -39], [-2, 0, -7, 39]);
      this.line(c.lo, 2.2, [-14, -39], [-9, 0, -14, 39]);
      this.line(INK, 2.4, [-34, 8], [-22, 11, -9, 7]);
    });
  }

  /* Triangle: the far shin over RaitoZ's nape towards the viewer, the ankle in the bend of the near knee */
  private lockedShin(s: Solved) {
    const a = mix(s.nk, s.na, 0.34);
    a.y += 30;
    const k = s.fk;
    const hem = mix(k, a, 0.72);
    this.limb(
      [
        [mix(k, a, 0.5), 13],
        [a, 12.5],
      ],
      KSK,
    );
    this.foot(a, 0.75, 0.8, KSK);
    this.ankle(k, a, 12.5, KSK);
    this.limb(
      [
        [k, 30],
        [hem, 27, 1],
      ],
      KGI,
    );
    this.at(hem, Math.atan2(a.y - k.y, a.x - k.x), () => this.line(KGI.hi, 2, [-7, -23], [-2, 0, -7, 23]));
  }

  /* ---------- Arm bar from the front ---------- */
  /* Front view of the head, origin at the chin line */
  private faceFront() {
    const g = this.g;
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
    const BR = '#5a2c1c';
    const W2 = '#8a5133';
    const HD = '#131013';
    const HM = '#2a242b';
    const HL = '#473f48';
    this.puff(10, -110, 0.9);
    two(() => {
      this.shape(
        new Path2D('M35,-52 C43,-60 48,-54 46,-43 C45,-34 41,-26 35,-26 Z'),
        KSK,
        () => F(KSK.mid, 'M32,-60 L48,-60 L46,-36 L34,-30 Z'),
        6,
      );
      L(BR, 2, 'M38,-48 C42,-51 43,-44 39,-38');
    });
    const o = new Path2D(
      'M0,18 C11,18 21,12 27,0 C34,-12 38,-30 38,-50 L38,-80 L0,-100 L-38,-80 L-38,-50 C-38,-30 -34,-12 -27,0 C-21,12 -11,18 0,18 Z',
    );
    for (const m of [-1, 1])
      for (const [x, y, r] of [
        [38, -66, 9],
        [38, -80, 10],
        [30, -93, 11],
        [17, -101, 12],
        [2, -104, 12],
      ]) {
        o.moveTo(m * x + r, y);
        o.arc(m * x, y, r, 0, TAU);
      }
    this.shape(
      o,
      { lo: HD },
      () => {
        F(KSK.mid, 'M-60,-112 L60,-112 L60,26 L-60,26 Z');
        F(KSK.lo + 'a0', 'M40,-44 L40,24 L-40,24 L-40,-10 C-28,8 -14,12 2,11 C18,10 28,-8 30,-34 Z');
        F(KSK.hi, 'M-20,-71 L20,-71 L15,-61 L-15,-61 Z');
        two(() => F(KSK.hi, 'M12,-33 C18,-27 25,-28 30,-33 C26,-38 17,-38 12,-33 Z'));
        F('#2a181a50', 'M-34,-22 C-26,-8 -18,-14 -12,-14 L12,-14 C18,-14 26,-8 34,-22 L30,24 L-30,24 Z');
        F(HD + 'e0', 'M-11,5 C-5,1.500 5,1.500 11,5 C12,13 6,20 0,20 C-6,20 -12,13 -11,5 Z');
        F(
          HD,
          'M-60,-40 L-37,-40 C-37,-54 -33,-68 -22,-75 C-10,-81 10,-81 22,-75 C33,-68 37,-54 37,-40 L60,-40 L60,-124 L-60,-124 Z',
        );
        for (const m of [-1, 1])
          for (const [x, y] of [
            [35, -62],
            [33, -77],
            [23, -88],
            [9, -93],
          ]) {
            this.curl(m * x, y, 8, HM, 5);
            this.curl(m * x, y, 6.5, HL, 2.2);
          }
      },
      6,
    );
    two((m) => {
      const e = 'M6.500,-41 C11,-47 20,-47.500 27,-43.500 C23,-37 12,-36.500 6.500,-41 Z';
      g.save();
      g.clip(new Path2D(e));
      F('#fbf3e8', e);
      g.fillStyle = '#2c3a1c';
      g.beginPath();
      g.arc(16.5, -42, 3.4, 0, TAU);
      g.fill();
      g.restore();
      L(INK, 2.9, 'M6,-41 C11,-48 20,-48.500 28,-44');
      F(HD, 'M5,-48 C12,-56 24,-58 31,-51 L30,-47.500 C22,-52.500 13,-51.500 6,-44.500 Z');
      if (m < 0) L(KSK.hi, 2.2, 'M22,-59 L20,-47');
      L(BR, 1.9, 'M3,-22 C7,-20 9,-23 8,-27');
      L(W2, 1.7, 'M14,-20 C17,-16 18,-11 16,-7');
    });
    F(KSK.hi, 'M-3,-42 L3,-42 L4,-27 L-4,-27 Z');
    L('#4a2018', 2.6, 'M-13,-7 C-6,-9.500 6,-9.500 14,-9');
    L(W2, 1.6, 'M-6,-1.500 C-2,0 2,0 6,-1.500');
  }

  private frontHead(k: ArmBar) {
    this.at(
      pt(k.x, -102 - lerp(150, 102, k.f) - 10 * k.e),
      0,
      () => this.faceFront(),
      lerp(1.05, 0.96, k.f),
      lerp(1.05, 0.82, k.f),
    );
  }

  /* Torso, collar and belt, foreshortened when leaning back */
  private frontBody(k: ArmBar) {
    const g = this.g;
    const T = lerp(150, 92, k.f);
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(k.x, -58, 120, lerp(20, 46, k.f), 0, 0, TAU);
    g.fill();
    this.at(pt(k.x, -102 - 10 * k.e), 0, () => {
      const Y = (q: number) => -T * q;
      const t = new Path2D();
      t.moveTo(-50, 30);
      t.bezierCurveTo(-50, Y(0.3), -66, Y(0.5), -74, Y(0.72));
      t.quadraticCurveTo(-66, Y(0.95), -24, Y(1.02));
      t.lineTo(24, Y(1.02));
      t.quadraticCurveTo(66, Y(0.95), 74, Y(0.72));
      t.bezierCurveTo(66, Y(0.5), 50, Y(0.3), 50, 30);
      t.closePath();
      this.shape(t, KGI, () => {
        this.poly(KGI.mid, [-80, 40], [-90, Y(1.1)], [90, Y(1.1)], [60, Y(0.5)], [46, 40]);
        this.poly(KGI.hi, [-74, Y(0.74)], [-60, Y(0.96)], [-46, Y(0.96)], [-70, Y(0.66)]);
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
      this.shape(new Path2D('M-52,-30 Q0,-20 52,-30 L52,-6 Q0,4 -52,-6 Z'), { lo: BELT }, () => {
        this.line('#4b4e62', 3, [-62, -25], [0, -15, 62, -25]);
        this.line('#2b2c38', 2.4, [-62, -16], [0, -6, 62, -16]);
      });
    });
  }

  /* Both hands hold RaitoZ's wrist against the chest */
  private frontArms(k: ArmBar) {
    const g = this.g;
    const y = -102 - lerp(150, 92, k.f) * 0.76 - 10 * k.e;
    const w = wristAt(k);
    for (const m of [1, -1]) {
      g.save();
      g.translate(k.x, 0);
      g.scale(m, 1);
      const s = pt(-68, y);
      const h = pt(-20, w.y + (m > 0 ? 18 : 34));
      const e = pt(-90, h.y + lerp(26, 4, k.f));
      this.arm(s, e, h, KGI, KSK, false, false);
      g.restore();
    }
  }

  /* Thigh over RaitoZ, shin and sole towards the viewer. m = 1 or -1: which leg. */
  private frontLeg(k: ArmBar, m: number) {
    const g = this.g;
    const y = -102 - 10 * k.e;
    const h = pt(k.x + m * lerp(40, 62, k.f), y + 8);
    const n = pt(k.x + m * lerp(50, 70, k.f), y - lerp(34, -10, k.f));
    const a = pt(k.x + m * lerp(50, 74, k.f), lerp(-54, -40, k.f));
    this.limb(
      [
        [n, 26],
        [pt(a.x, a.y + 6), 15],
      ],
      KSK,
    );
    this.limb(
      [
        [h, 32],
        [n, 31],
        [pt(a.x, a.y - 10), 28, 1],
      ],
      KGI,
    );
    this.folds(n, h, a, KGI);
    this.line(KGI.hi, 2, [a.x - 25, a.y - 16], [a.x, a.y - 11, a.x + 25, a.y - 16]);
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

  /* ---------- Key lock from the front: lies chest down across RaitoZ ---------- */
  /* Hips and back behind RaitoZ */
  private lyingBack(k: KeyLock) {
    const g = this.g;
    const y = lerp(-160, -124, k.d);
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(k.x, -50, 130, 30, 0, 0, TAU);
    g.fill();
    for (const m of [-1, 1])
      this.limb(
        [
          [pt(k.x + m * 34, y - 34), 36],
          [pt(k.x + m * 74, -62), 30],
        ],
        KGIF,
      );
    const t = new Path2D();
    t.moveTo(k.x - 84, y + 34);
    t.bezierCurveTo(k.x - 96, y - 26, k.x - 62, y - 66, k.x - 44, y - 76);
    t.quadraticCurveTo(k.x, y - 92, k.x + 44, y - 76);
    t.bezierCurveTo(k.x + 62, y - 66, k.x + 96, y - 26, k.x + 84, y + 34);
    t.closePath();
    this.shape(t, KGI, () => {
      g.fillStyle = KGI.mid;
      g.fillRect(k.x - 60, y - 100, 160, 140);
      this.poly(KGI.hi, [k.x - 84, y - 14], [k.x - 58, y - 54], [k.x - 46, y - 50], [k.x - 66, y - 8]);
    });
    this.weave(t);
    this.shape(
      new Path2D(
        `M${k.x - 60},${y - 62} Q${k.x},${y - 84} ${k.x + 60},${y - 62} L${k.x + 66},${y - 44} Q${k.x},${y - 64} ${k.x - 66},${y - 44} Z`,
      ),
      { lo: BELT },
      () => this.line('#4b4e62', 3, [k.x - 60, y - 56], [k.x, y - 77, k.x + 60, y - 56]),
      6,
    );
  }

  /* Joints of the figure-four grip: one hand on RaitoZ's wrist, the other one on Cobra's own wrist */
  private figureFour(k: KeyLock) {
    const y = lerp(-160, -124, k.d);
    const W = this.pinned.wrist;
    const E = this.pinned.elbow;
    const U1 = mix(W, E, 0.16);
    const sl = pt(k.x - 66, y + 6);
    const sr = pt(k.x + 66, y + 6);
    const el = pt(lerp(sl.x - 34, W.x + 40, 0.5), lerp(y + 66, -62, k.d));
    const h2 = mix(U1, el, 0.3);
    const er = pt(k.x + 50, lerp(y + 80, -14, k.d));
    return { sl, sr, el, er, h2, U1 };
  }

  /* The arm that goes under RaitoZ's bent arm. Its hand is drawn later, on top of his own wrist. */
  private lyingFarArm(k: KeyLock) {
    const { sr, er, h2 } = this.figureFour(k);
    this.arm(sr, er, h2, KGI, KSK, false, null);
  }

  /* Chest, head and the other arm on top of RaitoZ */
  private lyingTop(k: KeyLock) {
    const g = this.g;
    const y = lerp(-160, -124, k.d);
    const { sl, el, er, h2, U1 } = this.figureFour(k);
    this.arm(sl, el, U1, KGI, KSK, false, false);
    // the hand that came under RaitoZ's arm closes on his own wrist
    this.at(h2, Math.atan2(h2.y - er.y, h2.x - er.x), () => this.fist(pt(-16, 0), 0, KSK, false));
    const t = new Path2D();
    t.moveTo(k.x - 70, y - 28);
    t.quadraticCurveTo(k.x, y - 52, k.x + 70, y - 28);
    t.quadraticCurveTo(k.x + 74, y + 20, k.x + 40, y + 34);
    t.lineTo(k.x - 40, y + 34);
    t.quadraticCurveTo(k.x - 74, y + 20, k.x - 70, y - 28);
    t.closePath();
    g.fillStyle = KGI.mid;
    g.fill(t);
    this.weave(t);
    for (const m of [-1, 1]) {
      g.lineCap = 'round';
      for (const [c, w] of [
        [INK, 27],
        [KGI.mid, 20],
      ] as const) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(k.x + m * 30, y - 30);
        g.quadraticCurveTo(k.x + m * 26, y + 4, k.x + m * 6, y + 28);
        g.stroke();
      }
    }
    this.at(pt(k.x - 4, y + 2 + 4 * k.e), -0.06, () => this.faceFront(), 1.02, 0.94);
  }

  /* ---------- Whole figure ---------- */
  /* The hands are closed in the locks and in the punches */
  private isOpen(s: Solved) {
    return Math.max(s.p.ck, s.p.gf, s.p.gt, s.p.pf) <= 0.5;
  }

  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, KGIF, KSKF, true, this.isOpen(s), mix(s.neck, s.chest, 0.5));
  }

  protected forearm(s: Solved) {
    const d = Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x);
    const cuff = mix(s.ne, s.nw, 0.4);
    this.limb(
      [
        [s.ne, 21],
        [mix(s.ne, s.nw, 0.45), 20],
        [s.nw, 13.5],
      ],
      KSK,
    );
    this.tattoo(s.ne, s.nw);
    this.grab(s.nw, d, KSK, false);
    this.thick(
      [
        [s.ne, 31],
        [cuff, 33, 1],
      ],
      KGI,
    );
    this.at(cuff, d, () => {
      this.line(KGI.hi, 2, [-7, -28], [-2, 0, -7, 28]);
      this.line(KGI.lo, 2.2, [-14, -28], [-9, 0, -14, 28]);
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
      if (!k) continue;
      g.beginPath();
      g.ellipse(a.x + 16, 1, 46 * k, 8 * k, 0, 0, TAU);
      g.fill();
    }
  }

  private farLeg(s: Solved) {
    this.leg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KGIF, KSKF);
  }

  private nearLeg(s: Solved) {
    this.leg(s.nh, s.nk, s.na, s.p.na, s.p.nl, KGI, KSK);
    this.skirt(s, s.nh, s.nk, KGI);
  }

  /* Body and head without the near leg */
  private upper(s: Solved) {
    this.skirt(s, s.fh, s.fk, KGIF);
    this.torso(s);
    this.knot(s);
    this.head(s);
  }

  /* Near leg, body and head */
  private lowerNear(s: Solved) {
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
    this.farLeg(s);
    this.lowerNear(s);
    this.nearArm(s);
  }

  drawParts(g: Ctx, q: RivalParts) {
    this.g = g;
    const s = this.pose;
    if (q.far) this.farArm(s);
    if (q.body) {
      this.shadow(s);
      this.farLeg(s);
      this.lowerNear(s);
    }
    if (q.near) this.nearArm(s);
  }
}
