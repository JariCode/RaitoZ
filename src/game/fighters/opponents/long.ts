/* Long, the kung fu fighter: light and quick, red silk suit with gold frogs, black sash, cloth shoes and a thick braid.
   Chain punches, tiger claws, crane kick, low sweep and double palm. Drawn facing right, the scene mirrors the figure. */
import { INK, TAU, both, blend, cap, clamp, inn, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Joint, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { B } from '../Raito';
import { P } from '../raitoMoves';
import { gait } from '../raitoBack';
import { Rival } from '../Rival';
import type { Exchange } from '../Rival';

const sin = Math.sin;
const cos = Math.cos;
const GAP = 400; // distance between the fighters

/* ---------- Colours: near side and far side ---------- */
const KGI: Tones = { lo: '#8a1220', mid: '#c9252f', hi: '#f2685c' }; // silk suit
const KGIF: Tones = { lo: '#650c18', mid: '#981a24', hi: '#bb3f3c' };
const KSK: Tones = { lo: '#b2744a', mid: '#edbd90', hi: '#ffe0ba' }; // skin
const KSKF: Tones = { lo: '#946040', mid: '#c9986e', hi: '#e2b48a' };
const WH: Tones = { lo: '#b9ad9a', mid: '#f2eadb', hi: '#ffffff' }; // cuffs and socks
const WHF: Tones = { lo: '#8f8474', mid: '#c9bfae', hi: '#ded5c5' };
const SH: Tones = { lo: '#121118', mid: '#262531', hi: '#50505f' }; // cloth shoes
const GOLD = '#f2c14e';
const GOLDLO = '#b57f22';
const SASH = '#14131a';
const HAIR = '#131017';

/* ---------- Measurements, poses and moves ---------- */
const KB: Body = {
  sw: 68,
  sd: 47,
  hw: 31,
  torso: 166,
  chest: 142,
  thigh: 134,
  shin: 130,
  upper: 97,
  fore: 93,
};

/* Light stance: front palm leads, rear hand guards the chest.
   Shape of the hands: on, of = near and far hand open, cl = tiger claws, pm = palm with the fingers up. Otherwise fists. */
const LOW: Pose = P({
  px: -14,
  py: -228,
  lean: 0.05,
  yaw: 0.95,
  hyaw: 0.85,
  head: 0.02,
  nhx: 66,
  nhy: 26,
  fhx: 152,
  fhy: -26,
  nax: -106,
  nay: -32,
  na: 0.24,
  nl: 1,
  fax: 86,
  fay: -25,
  fa: 0,
  fl: 1,
  on: 1,
  of: 1,
  cl: 0,
  pm: 1,
});
const pose = (o: Partial<Pose>): Pose => ({ ...LOW, ...o });
/* Chain punches with the far and the near fist. x = place of the hip. */
const FAR_FIST = (x: number, q: Partial<Pose> = {}) =>
  pose({
    px: x,
    py: -224,
    lean: 0.1,
    yaw: 1.1,
    hyaw: 1,
    nhx: 84,
    nhy: 14,
    fhx: 232,
    fhy: -20,
    nax: x - 118,
    nay: -34,
    na: 0.3,
    fax: x + 92,
    on: 0,
    of: 0,
    pm: 0,
    ...q,
  });
const NEAR_FIST = (x: number, q: Partial<Pose> = {}) =>
  FAR_FIST(x, { yaw: 1.25, nhx: 200, nhy: -18, fhx: 92, fhy: 12, ...q });
const CLAW_UP: Pose = pose({
  px: 70,
  py: -214,
  lean: 0.02,
  yaw: 0.7,
  nhx: -30,
  nhy: -96,
  fhx: 128,
  fhy: 20,
  nax: -50,
  fax: 170,
  cl: 1,
  pm: 0,
});
const CLAW_HIT: Pose = pose({
  px: 150,
  py: -218,
  lean: 0.18,
  yaw: 1.4,
  hyaw: 1.1,
  nhx: 176,
  nhy: -46,
  fhx: 60,
  fhy: 30,
  nax: 14,
  nay: -40,
  na: 0.5,
  fax: 232,
  cl: 1,
  pm: 0,
});
const CLAW_DOWN: Pose = { ...CLAW_HIT, lean: 0.26, nhx: 126, nhy: 76, fhx: 84, fhy: -104, yaw: 1.1 };
const CLAW_FAR_HIT: Pose = {
  ...CLAW_HIT,
  px: 164,
  lean: 0.22,
  yaw: 0.7,
  nhx: 60,
  nhy: 60,
  fhx: 172,
  fhy: -44,
};
const CLAW_FAR_DOWN: Pose = { ...CLAW_FAR_HIT, lean: 0.3, fhx: 120, fhy: 70 };
const CRANE: Pose = pose({
  px: 40,
  py: -266,
  lean: 0.02,
  yaw: 0.35,
  hyaw: 0.8,
  head: 0.04,
  nhx: -226,
  nhy: -76,
  fhx: 214,
  fhy: -90,
  nax: 96,
  nay: -196,
  na: 0.5,
  nl: 0.9,
  fax: 46,
  fa: 0,
  pm: 0,
});
const CRANE_DIP: Pose = pose({
  px: 92,
  py: -206,
  lean: 0.12,
  yaw: 0.4,
  hyaw: 0.8,
  nhx: -216,
  nhy: -40,
  fhx: 206,
  fhy: -56,
  nax: 90,
  nay: -120,
  na: 0.4,
  nl: 0.9,
  fax: 100,
  pm: 0,
});
const CRANE_KICK: Pose = pose({
  px: 160,
  py: -326,
  lean: -0.3,
  yaw: 0.6,
  hyaw: 1.15,
  head: 0.24,
  nhx: -196,
  nhy: 30,
  fhx: 130,
  fhy: -50,
  nax: 352,
  nay: -414,
  na: -1.74,
  nl: 0.75,
  fax: 120,
  fay: -116,
  fa: 0.9,
  fl: 0.9,
  pm: 0,
});
const SWEEP_DROP: Pose = pose({
  px: 74,
  py: -112,
  lean: 0.5,
  yaw: 1,
  hyaw: 0.8,
  head: -0.3,
  nhx: 60,
  nhy: 128,
  fhx: 120,
  fhy: 60,
  nax: -150,
  nay: -26,
  na: 0.2,
  fax: 104,
  fl: 0.9,
  pm: 0,
});
const SWEEP_ROUND: Pose = {
  ...SWEEP_DROP,
  px: 80,
  yaw: 0.5,
  hyaw: 0.2,
  lean: 0.34,
  nhx: -30,
  nhy: 140,
  nax: 90,
  nay: -8,
  na: 0.6,
  nl: 0.5,
};
const SWEEP_HIT: Pose = {
  ...SWEEP_DROP,
  px: 82,
  yaw: 0.7,
  hyaw: 1,
  lean: -0.14,
  head: 0.1,
  nhx: -50,
  nhy: 150,
  fhx: 120,
  fhy: 0,
  nax: 332,
  nay: -32,
  na: -0.2,
  nl: 1,
};
const PALM_LOW: Pose = pose({
  px: 58,
  py: -196,
  lean: 0.1,
  yaw: 1,
  nhx: 34,
  nhy: 74,
  fhx: 70,
  fhy: 66,
  nax: -76,
  fax: 160,
  pm: 0,
});
const PALM_HIT: Pose = pose({
  px: 166,
  py: -204,
  lean: 0.2,
  yaw: 1.2,
  hyaw: 1,
  nhx: 172,
  nhy: 10,
  fhx: 190,
  fhy: -26,
  nax: -36,
  nay: -42,
  na: 0.5,
  fax: 276,
  pm: 1,
});

const MOVES: Record<string, Keyframe[]> = {
  /* chain punches: vertical fists straight down the centre line, one pulls back while the other goes */
  chain: [
    [0.14, FAR_FIST(120, { fhx: 110 }), both],
    [0.06, FAR_FIST(124), out],
    [0.1, NEAR_FIST(142), both],
    [0.1, FAR_FIST(134), both],
    [0.1, NEAR_FIST(154), both],
    [0.1, FAR_FIST(146), both],
    [0.1, NEAR_FIST(168, { nhx: 206, lean: 0.16 }), out],
    [0.12, NEAR_FIST(170, { lean: 0.16 }), both],
    [0.32, LOW, both],
  ],
  /* tiger claws: one rakes across the face from above, the other follows */
  claw: [
    [0.18, CLAW_UP, both],
    [0.08, CLAW_HIT, out],
    [0.1, CLAW_DOWN, both],
    [0.12, CLAW_DOWN, both],
    [0.08, CLAW_FAR_HIT, out],
    [0.12, CLAW_FAR_DOWN, both],
    [0.12, CLAW_FAR_DOWN, both],
    [0.3, LOW, both],
  ],
  /* crane: one leg, arms like wings, then a jumping front kick with the sole */
  crane: [
    [0.26, CRANE, both],
    [0.14, { ...CRANE, nhy: -96, fhy: -108 }, both],
    [0.1, CRANE_DIP, both],
    [0.14, CRANE_KICK, out],
    [0.1, { ...CRANE_KICK, py: -322 }, both],
    [0.16, pose({ px: 130, py: -206, lean: 0.14, nax: 50, fax: 206 }), inn],
    [0.3, LOW, both],
  ],
  /* low sweep: drops on the front leg, hand on the mat, the straight rear leg swings round along the floor */
  sweep: [
    [0.2, SWEEP_DROP, both],
    [0.07, SWEEP_ROUND, (t) => t],
    [0.07, SWEEP_HIT, out],
    [0.16, { ...SWEEP_HIT, nax: 322 }, both],
    [0.24, SWEEP_DROP, both],
    [0.3, LOW, both],
    [0.5, LOW, both],
  ],
  /* double palm: sinks, then both palms drive into the chest from a deep lunge */
  palm: [
    [0.2, PALM_LOW, both],
    [0.09, PALM_HIT, out],
    [0.2, { ...PALM_HIT, px: 172 }, both],
    [0.34, LOW, both],
  ],
  /* hit in the body */
  hurtBody: [
    [
      0.08,
      pose({
        px: -50,
        py: -216,
        lean: 0.36,
        head: 0.26,
        nhx: 66,
        nhy: 52,
        fhx: 104,
        fhy: 48,
        nax: -136,
        fax: 50,
        pm: 0,
      }),
      out,
    ],
    [
      0.2,
      pose({
        px: -76,
        py: -208,
        lean: 0.42,
        head: 0.22,
        nhx: 56,
        nhy: 72,
        fhx: 84,
        fhy: 76,
        nax: -170,
        na: 0.4,
        fax: 26,
        pm: 0,
      }),
      both,
    ],
    [0.26, pose({ px: -44, py: -220, lean: 0.16, head: 0.1, nax: -134, fax: 48 }), both],
    [0.26, LOW, both],
  ],
};

/* When, how far and how high each move hits */
const EXCHANGES: Record<string, Exchange> = {
  chain: {
    strikes: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map((at) => ({ at, size: 44 })),
    reach: 360,
    high: true,
    light: true,
    does: 'rapid',
  },
  claw: {
    strikes: [
      { at: 0.26, size: 58 },
      { at: 0.56, size: 58 },
    ],
    reach: 370,
    high: true,
    does: 'clawed',
  },
  crane: { strikes: [{ at: 0.64, size: 84 }], reach: 384, above: true },
  sweep: { strikes: [{ at: 0.34, size: 44 }], reach: 345, low: true, does: 'swept' },
  palm: { strikes: [{ at: 0.29, size: 84 }], reach: 405, does: 'pushed' },
  hit: { strikes: [], raito: 'kick' },
};

/* Marks of the claws and arc of the sweep: from and until which moment, in seconds */
const TRAILS: Record<string, [number, number][]> = {
  claw: [
    [0.2, 0.42],
    [0.48, 0.7],
  ],
  sweep: [[0.24, 0.5]],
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
    lean: 0.01,
    yaw: 0.75,
    hyaw: 0.8,
    head: 0.03,
    nhx: -c * 34 - 4,
    nhy: 138,
    fhx: c * 34 + 40,
    fhy: 134,
    pm: 0,
    on: 0,
    of: 0,
    nax: n.d * 58,
    nay: -25 - n.h * 0.9,
    na: n.l * 0.75,
    fax: f.d * 58,
    fay: -25 - f.h * 0.9,
    fa: f.l * 0.75,
  });
}

const READY: Pose = pose({
  px: 0,
  py: -284,
  lean: 0,
  yaw: 0.7,
  hyaw: 0.75,
  head: 0.03,
  nhx: 0,
  nhy: 140,
  fhx: 52,
  fhy: 136,
  nax: -30,
  nay: -25,
  na: 0,
  fax: 30,
  fay: -25,
  fa: 0,
  pm: 0,
  on: 0,
  of: 0,
});
const SALUTE: Pose = pose({
  ...READY,
  lean: 0.02,
  nhx: 104,
  nhy: 22,
  fhx: 118,
  fhy: 16,
  of: 1,
  on: 0,
  pm: 1,
});
const BOW: Pose = { ...SALUTE, px: -6, lean: 0.26, head: 0.14, nhx: 108, nhy: 12, fhx: 122, fhy: 6 };
const TIGER: Pose = pose({
  px: 0,
  py: -186,
  lean: 0.16,
  yaw: 0.6,
  head: -0.02,
  nhx: 84,
  nhy: 30,
  fhx: 170,
  fhy: -40,
  nax: -124,
  nay: -30,
  na: 0.2,
  fax: 106,
  cl: 1,
  pm: 0,
});
const TIGER_RAKE: Pose = { ...TIGER, px: 20, lean: 0.24, yaw: 0.9, nhx: 160, nhy: -36, fhx: 90, fhy: 36 };
const CRANE_SHOW: Pose = pose({
  px: 4,
  py: -278,
  lean: 0.02,
  yaw: 0.3,
  hyaw: 0.75,
  head: 0.03,
  nhx: -230,
  nhy: -76,
  fhx: 220,
  fhy: -90,
  nax: 70,
  nay: -206,
  na: 0.55,
  nl: 0.9,
  fax: 8,
  fa: 0,
  pm: 0,
});
const VSP: Pose = pose({ nhx: 70, nhy: 20, fhx: 136, fhy: -34, yaw: 0.8 });
const WALK = 1.45; // walking time in seconds
/* [start, end, pose, easing]: salutes with the fist in the palm, bows, then the tiger and the crane */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [WALK - 0.02, WALK + 0.16, READY, both],
  [1.62, 1.84, SALUTE, both],
  [1.9, 2.1, BOW, both],
  [2.2, 2.36, SALUTE, both],
  [2.42, 2.66, TIGER, both],
  [2.76, 2.9, TIGER_RAKE, out],
  [3.08, 3.4, CRANE_SHOW, both],
  [3.5, 3.64, { ...CRANE_SHOW, nhy: -50, fhy: -60 }, both],
  [3.64, 3.78, CRANE_SHOW, both],
  [3.9, 4.14, pose({ px: 0, nax: -92, fax: 96 }), both],
];

const BRAID_FLOOR = -6; // lowest height of the braid
/* Root of the braid at the nape */
const braidAt = (s: Solved, x = -37, y = -48) => {
  const c = cos(s.ha);
  const n = sin(s.ha);
  return pt(s.head.x + x * c - y * n, s.head.y + x * n + y * c);
};

type Hand = 'claw' | 'palm' | 'open' | 'fist';
const handOf = (s: Solved, open: number): Hand => {
  if (s.p.cl > 0.5) return 'claw';
  if (open <= 0.5) return 'fist';
  return s.p.pm > 0.5 ? 'palm' : 'open';
};

export class Long extends Rival {
  readonly exchanges = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#fff0b4', '#eab03a', '#8c4a16', '#5c2e0c80'] as const;
  private chest = new Path2D(); // outline of the jacket, the shoulder is joined to it
  private lag = pt(0, 0); // the braid follows the head a little behind
  private clock = 0;
  private calm = 1; // how much the hands float, 0–1

  constructor() {
    super(KB, LOW, MOVES, GAP);
  }

  solveAt(p: Pose, time: number, idle = 1): Solved {
    return { ...solve(KB, p, time + 2, idle), time };
  }

  /* The hands float slowly while waiting */
  protected posture(p: Pose, dt: number): Pose {
    this.clock += dt;
    this.calm = clamp(this.calm + (this.move || this.stride ? -dt : dt) * 8);
    const w = sin(this.clock * 2.2) * this.calm;
    return super.posture({ ...p, fhy: p.fhy + w * 8, nhy: p.nhy - w * 6 }, dt);
  }

  entrance(t: number) {
    const u = (Math.min(t, WALK) / WALK) * 1.5;
    return {
      pose: SHOW.reduce((p, [a, b, to, ease]) => blend(p, to, seg(t, a, b, ease)), walkPose(u)),
      x: (1.5 - u) * 206.7 + 14,
    };
  }

  /* Where the strike lands: the leading fist or claw, the palms or the foot */
  hitPoint(s: Solved): Pt {
    const lead = s.nw.x > s.fw.x ? s.nw : s.fw;
    switch (this.move) {
      case 'crane':
        return pt(s.na.x + 32, s.na.y - 6);
      case 'sweep':
        return pt(s.na.x + 20, s.na.y - 4);
      case 'palm':
        return pt(s.fw.x + 22, mix(s.nw, s.fw, 0.5).y - 18);
      case 'claw':
        return pt(lead.x + 24, lead.y);
      default:
        return pt(lead.x + 36, lead.y);
    }
  }

  /* The braid trails behind the head */
  protected cloth(s: Solved) {
    const root = braidAt(s);
    if (Math.hypot(this.lag.x - root.x, this.lag.y - root.y) > 170) this.lag = root;
    this.lag = mix(this.lag, root, 0.0835);
  }

  /* ---------- Body parts. The torso uses RaitoZ's height, like the sample. ---------- */
  /* Tiger claw: spread bent fingers, -y = thumb side */
  private claw(q: Pt, a: number, c: Tones, palm: boolean) {
    this.at(q, a, () => {
      const fin = (x: number, y: number, b: number, l: number) => {
        const k = new Path2D();
        const m = pt(x + l * 0.7, y + b);
        const e = pt(x + l * 0.78 + 5, y + b + 17);
        cap(k, pt(x, y), 8, m, 7.5);
        cap(k, m, 7.5, e, 5.5);
        this.shape(
          k,
          { lo: c.mid },
          () => {
            this.line(c.hi, 2.4, [x + 2, y - 3], [m.x - 2, m.y - 4]);
          },
          5,
        );
      };
      const th = () => {
        const k = new Path2D();
        cap(k, pt(2, 10), 9, pt(14, 28), 8);
        cap(k, pt(14, 28), 8, pt(28, 30), 5.5);
        this.shape(k, { lo: c.mid }, () => this.line(c.hi, 2.2, [6, 16], [14, 26]), 5);
      };
      if (palm) th();
      fin(18, -15, -13, 26);
      fin(22, -7, -7, 31);
      fin(23, 2, 1, 31);
      fin(20, 10, 9, 26);
      this.shape(
        new Path2D('M-10,-12 Q2,-20 16,-21 Q29,-20 31,-12 L30,10 Q27,18 16,18 Q2,18 -10,12 Z'),
        c,
        () => {
          this.poly(c.mid, [-12, -24], [40, -24], [40, 6], [12, 10], [-12, 5]);
          this.poly(c.hi, [0, -20], [28, -22], [28, -15], [8, -12]);
          for (const y of [-12, -4, 4]) this.line(c.lo, 2, [22, y - 2], [19, y, 22, y + 2]);
        },
      );
    });
  }

  /* Bare wrist, hand and the white turned-up cuff */
  private cuffed(e: Pt, w: Pt, sk: Tones, far: boolean, hand: Hand) {
    const g = this.g;
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    this.limb(
      [
        [mix(e, w, 0.5), 17],
        [w, 12.5],
      ],
      sk,
    );
    if (hand === 'claw') this.claw(w, d + 0.1, sk, far);
    else if (hand === 'palm')
      this.at(w, 0, () => {
        this.grab(pt(0, 0), d - 1.25, sk, far);
        g.fillStyle = sk.mid;
        g.beginPath();
        g.arc(0, 0, 11, 0, TAU);
        g.fill();
      });
    else if (hand === 'open') this.grab(w, d, sk, far);
    else this.fist(w, d, sk, far);
    this.limb(
      [
        [mix(e, w, 0.56), 25],
        [mix(e, w, 0.72), 27, 1],
      ],
      far ? WHF : WH,
    );
  }

  /* Wide silk sleeve. nk = the sleeve continues to the neck. */
  private arm(s: Pt, e: Pt, w: Pt, c: Tones, sk: Tones, far: boolean, hand: Hand, nk?: Pt) {
    this.cuffed(e, w, sk, far, hand);
    this.limb([...(nk ? [[nk, 17] as Joint] : []), [s, 34], [e, 27], [mix(e, w, 0.6), 28, 1]], c);
    this.folds(e, s, mix(e, w, 0.72), c);
    this.at(mix(e, w, 0.6), Math.atan2(w.y - e.y, w.x - e.x), () =>
      this.line(GOLD, 3, [-8, -26], [-3, 0, -8, 26]),
    );
  }

  /* Sleeve and shoulder are the same cloth, no outline around the shoulder */
  private join(s: Solved) {
    const g = this.g;
    const S = s.ns;
    const an = Math.atan2(s.ne.y - S.y, s.ne.x - S.x);
    const R = 34;
    const low = pt(s.pel.x + sin(s.ln) * 55, s.pel.y - cos(s.ln) * 55);
    const H = pt(s.head.x + 6, s.head.y - 34);
    const P1 = (a: number) => pt(S.x + cos(a) * R, S.y + sin(a) * R);
    const d = (q: Pt) => Math.hypot(q.x - low.x, q.y - low.y);
    const k = d(P1(an + 1.5)) < d(P1(an - 1.5)) ? 1 : -1;
    const m = new DOMMatrix().translate(s.pel.x, s.pel.y).rotate((s.ln * 180) / Math.PI);
    const c = new Path2D();
    c.addPath(this.chest, m);
    g.save();
    g.clip(c);
    g.fillStyle = KGI.mid;
    for (let i = 0; i <= 40; i++) {
      const a = an + k * (2.25 + (i / 40) * 2.6);
      const q = P1(a);
      if (Math.hypot(q.x - H.x, q.y - H.y) < 54) continue;
      g.beginPath();
      g.arc(q.x - cos(a) * 3, q.y - sin(a) * 3, 9, 0, TAU);
      g.fill();
    }
    g.restore();
    g.save();
    const v = new Path2D();
    const j = mix(s.ns, s.ne, 0.5);
    cap(v, S, 34, j, 30.5);
    g.clip(v);
    g.fillStyle = KGI.lo;
    g.fill(v);
    for (const [f, ox, oy, col] of [
      [0.86, 0.2, -0.24, KGI.mid],
      [0.2, 0.5, -0.56, KGI.hi],
    ] as const) {
      const w = new Path2D();
      cap(w, pt(S.x + 34 * ox, S.y + 34 * oy), 34 * f, pt(j.x + 30 * ox, j.y + 30 * oy), 30 * f);
      g.fillStyle = col;
      g.fill(w);
    }
    g.restore();
  }

  /* Black cloth shoe with a thin white sole */
  private shoe(q: Pt, a: number, len: number, far: boolean) {
    const g = this.g;
    this.at(
      q,
      a,
      () => {
        this.shape(
          new Path2D(
            'M-15,0 C-19,6 -21,12 -20,18 Q-18,26 -6,26 L40,26 Q56,26 54,15 Q51,6 35,3 Q22,0 15,-4 Z',
          ),
          SH,
          () => {
            if (!far) {
              this.poly(SH.mid, [-12, -8], [-10, 16], [54, 16], [54, -8]);
              this.poly(SH.hi, [14, -2], [24, 4, 44, 9], [38, 3], [22, 0, 15, -5]);
            }
            this.line(WH.mid, 7, [-22, 25], [56, 25]);
            this.line(INK, 1.8, [-22, 20.5], [56, 20.5]);
          },
        );
        g.fillStyle = (far ? WHF : WH).mid;
        g.beginPath();
        g.ellipse(0, -3, 12.5, 7, 0, 0, TAU);
        g.fill();
      },
      Math.max(0.3, Math.abs(len)) * Math.sign(len || 1),
      1,
    );
  }

  /* Loose silk trousers tied at the ankle over white socks */
  private leg(h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones, far: boolean) {
    const g = this.g;
    const d = Math.atan2(a.y - k.y, a.x - k.x);
    const hem = mix(k, a, 0.8);
    const wh = far ? WHF : WH;
    this.shoe(a, ang, len, far);
    this.limb(
      [
        [mix(k, a, 0.74), 15],
        [a, 13.5],
      ],
      wh,
    );
    g.fillStyle = wh.mid;
    g.beginPath();
    g.arc(a.x, a.y, 11.5, 0, TAU);
    g.fill();
    this.limb(
      [
        [h, 37],
        [k, 32],
        [mix(k, a, 0.5), 31],
        [hem, 20],
      ],
      c,
    );
    this.folds(k, h, hem, c);
    this.at(mix(k, a, 0.83), d, () => {
      this.shape(
        new Path2D('M-7,-20 Q-3,0 -7,20 L7,19 Q11,0 7,-19 Z'),
        { lo: '#16151d' },
        () => this.line('#4a4a5a', 2.6, [-1, -20], [3, 0, -1, 20]),
        5,
      );
      for (const y of [-14, -4, 7]) this.line(c.lo, 2.2, [-26, y * 1.4], [-16, y * 1.1, -9, y]);
    });
  }

  /* Short jacket hem with a side slit */
  private skirt(s: Solved, h: Pt, k: Pt, c: Tones) {
    // short jacket hem with a side slit
    const w = pt(s.pel.x + sin(s.ln) * 20, s.pel.y - cos(s.ln) * 20);
    const e = mix(h, k, 0.34);
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    this.limb(
      [
        [w, 39],
        [h, 41],
        [e, 44 + sin(s.time * 2.1), 1],
      ],
      c,
    );
    this.at(e, d, () => this.line(GOLD, 3.4, [-8, -41], [-3, 0, -8, 41]));
  }

  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const ch = wd(75, 52, yaw) * (1 + s.b * 0.018);
    const wa = wd(55, 47, lerp(yaw, hyaw, 0.5));
    const fx = sin(yaw) * 0.72 * ch;
    const wx = sin(hyaw) * 0.62 * wa;
    this.at(s.pel, s.ln, () => {
      const t = new Path2D();
      t.moveTo(-wa, -18);
      t.bezierCurveTo(-wa - 3, -60, -ch - 2, -82, -ch, -C + 6);
      t.quadraticCurveTo(-ch * 0.8, -C - 18, -20, -T - 7);
      t.lineTo(22, -T - 6);
      t.quadraticCurveTo(ch * 0.8, -C - 17, ch, -C + 6);
      t.bezierCurveTo(ch + 2, -82, wa + 4, -60, wa, -18);
      t.closePath();
      const q = pt(s.ns.x - s.pel.x, s.ns.y - s.pel.y);
      const S = pt(q.x * cos(s.ln) + q.y * sin(s.ln), q.y * cos(s.ln) - q.x * sin(s.ln));
      const yoke = new Path2D();
      cap(t, pt(0, -T + 6), 17, S, 34);
      this.chest = new Path2D(t);
      cap(yoke, pt(4, -T + 2), 16, pt(S.x + 4, S.y - 5), 29);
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
        this.line(INK, 2.4, [-wa + 4, -30], [-wa * 0.5, -42, -wa * 0.3, -60]);
        this.line(INK, 2.3, [wa - 4, -32], [wa * 0.74, -42, wa * 0.66, -56]);
      });
      // neck inside the stand-up collar
      const nx = fx * 0.35;
      const hx = s.head.x - s.pel.x;
      const hy = s.head.y - s.pel.y;
      const c = cos(s.ln);
      const n = sin(s.ln);
      const r = s.ha - s.ln;
      const Q = (x: number, y: number): [number, number] => [
        hx * c + hy * n + x * cos(r) - y * sin(r),
        hy * c - hx * n + x * sin(r) + y * cos(r),
      ];
      const nk = new Path2D();
      nk.moveTo(...Q(-24, -34));
      nk.quadraticCurveTo(...Q(-23, -14), nx - 20, -T + 4);
      nk.lineTo(nx + 22, -T + 4);
      nk.lineTo(...Q(19, -8));
      nk.closePath();
      this.shape(nk, KSK, () => {
        this.poly(KSK.lo, Q(-30, -16), Q(30, -12), [nx + 26, -T - 8], [nx - 30, -T - 8]);
      });
      this.shape(
        new Path2D(
          `M${nx - 25},${-T - 13} Q${nx},${-T - 5} ${nx + 25},${-T - 12} L${nx + 28},${-T + 8} Q${nx + 4},${-T + 19} ${nx - 28},${-T + 7} Z`,
        ),
        KGI,
        () => {
          this.poly(KGI.mid, [nx - 16, -T - 20], [nx + 34, -T - 20], [nx + 34, -T + 20], [nx - 12, -T + 20]);
          this.line(GOLD, 3.4, [nx - 26, -T - 11], [nx, -T - 2, nx + 26, -T - 10]);
        },
        6,
      );
      // front closing with gold frogs
      this.line(KGI.lo, 3, [nx + 13, -T + 10], [fx * 0.8, -C + 6], [fx * 0.9, -96], [wx, -34]);
      const on = (y: number) => {
        const a = [
          [-T + 10, nx + 13],
          [-C + 6, fx * 0.8],
          [-96, fx * 0.9],
          [-34, wx],
        ];
        for (let i = 1; i < 4; i++)
          if (y <= a[i][0]) return lerp(a[i - 1][1], a[i][1], (y - a[i - 1][0]) / (a[i][0] - a[i - 1][0]));
        return wx;
      };
      for (const y of [-136, -112, -88, -64]) {
        const x = on(y);
        this.line(INK, 7, [x - 17, y + 1], [x + 15, y + 1]);
        this.line(GOLD, 3.6, [x - 16, y], [x + 14, y]);
        g.fillStyle = INK;
        g.beginPath();
        g.arc(x, y, 5.4, 0, TAU);
        g.fill();
        g.fillStyle = GOLD;
        g.beginPath();
        g.arc(x, y, 3.6, 0, TAU);
        g.fill();
      }
      // wide black sash
      this.shape(
        new Path2D(`M${-wa - 4},-40 Q0,-28 ${wa + 4},-40 L${wa + 5},-10 Q0,3 ${-wa - 5},-10 Z`),
        { lo: SASH },
        () => {
          for (const [y, l] of [
            [-35, '#55566a'],
            [-27, '#2f303d'],
            [-18, '#3c3d4c'],
          ] as const)
            this.line(l, 2.6, [-wa - 6, y], [0, y + 12, wa + 6, y]);
        },
      );
    });
    s.knot = pt(s.pel.x + wx * cos(s.ln) + 18 * sin(s.ln), s.pel.y - 18 * cos(s.ln) + wx * sin(s.ln));
  }

  /* Sash ends with gold fringe at the near hip */
  private knot(s: Solved) {
    // sash ends with gold fringe at the near hip
    const v = s.p.px * 0.003;
    const w = sin(s.time * 2.7);
    const q = pt(s.knot!.x - 20 * cos(s.ln), s.knot!.y - 20 * sin(s.ln));
    this.at(q, 0, () => {
      for (const [d, l, k] of [
        [-0.2, 92, 1],
        [0.14, 106, 0.7],
      ])
        this.at(pt(d * 14, 4), d + w * 0.06 * k - s.ln * 0.4 + v, () =>
          this.shape(
            new Path2D(
              `M-9,-4 L9,-4 Q${14 + w * 4},${l * 0.5} 13,${l} L-13,${l} Q${-8 + w * 4},${l * 0.5} -9,-4 Z`,
            ),
            { lo: SASH },
            () => {
              this.line('#4b4e62', 3, [-4, 0], [-3 + w * 4, l * 0.5, -6, l - 14]);
              this.line(GOLD, 4, [-15, l - 13], [15, l - 13]);
              for (let i = -3; i < 4; i++) this.line(GOLDLO, 2.4, [i * 4, l - 10], [i * 4, l]);
            },
            6,
          ),
        );
      this.shape(
        new Path2D('M-13,-10 Q0,-17 13,-10 L12,10 Q0,16 -12,10 Z'),
        { lo: SASH },
        () => this.line('#565a70', 3, [-9, -8], [0, -12, 9, -8]),
        6,
      );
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
      const BR = '#8a4c30';
      const W2 = '#b9774f';
      const HD = '#14121a';
      const HM = '#2a2833';
      const HL = '#555466';
      // head as one shape: black hair parted in the middle and pulled back, high cheekbones, pointed chin
      this.shape(
        new Path2D(
          'M40,-64 C44,-82 34,-99 10,-103 C-16,-106 -38,-92 -41,-66 C-42,-50 -38,-36 -31,-25 L-17,-16 C-14,-8 -8,-1 0,5 C9,12 17,17 25,17 C33,17 38,9 41,-1 C44,-10 44,-19 43,-27 C45,-34 43,-39 40,-44 C42,-50 42,-57 40,-64 Z',
        ),
        { lo: HD },
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,26 L-50,26 Z');
          F(KSK.lo + 'a0', 'M-38,-26 L-15,-24 C-10,-9 -2,0 9,7 C18,12 28,13 42,8 L42,26 L-38,26 Z');
          F(KSK.lo + '60', 'M0,-24 C8,-17 11,-9 11,-1 C4,-5 0,-12 0,-24 Z');
          F(KSK.hi, 'M19,-74 C27,-76 34,-74 38,-68 L37,-58 C29,-62 21,-63 14,-60 Z');
          F(KSK.hi, 'M4,-34 C11,-27 19,-26 24,-31 C21,-38 11,-40 4,-34 Z');
          F(KSK.hi, 'M36,-37 C41,-36 44,-32 42,-27 C38,-28 36,-32 36,-37 Z');
          F(KSK.hi, 'M19,7 C23,3 30,3 34,7 C31,12 22,12 19,7 Z');
          F(
            HD,
            'M60,-62 L41,-60 C40,-70 36,-79 27,-85 C22,-74 13,-66 2,-62 C-1,-54 -2,-46 -1,-36 L-6,-42 L-12,-26 L-52,-16 L-52,-122 L60,-122 Z',
          );
          F(
            HM,
            'M26,-90 C6,-90 -14,-80 -26,-58 C-28,-76 -12,-96 12,-98 C22,-98 32,-94 38,-84 C34,-88 30,-90 26,-90 Z',
          );
          for (const d of [
            'M25,-88 Q4,-82 -12,-60',
            'M22,-94 Q-8,-90 -25,-62',
            'M14,-99 Q-18,-96 -34,-66',
            'M-2,-60 Q-16,-52 -26,-38',
            'M-12,-62 Q-24,-52 -33,-40',
            'M29,-87 Q37,-81 40,-72',
          ])
            L(HL, 2, d);
        },
        6,
      );
      if (pain) {
        L(INK, 2.7, 'M7,-42 C11,-38.500 17,-38.500 22,-42');
        L(INK, 2.5, 'M30,-42 C33,-38.500 37,-38.500 40,-42');
        this.shape(
          new Path2D('M18,-10 C22,-13 32,-13 36,-10 C36,-4 32,0 27,0 C22,0 18,-4 18,-10 Z'),
          { lo: '#4a1013' },
          () => F('#f6f1e6', 'M16,-12 L38,-12 L37,-8 C31,-9 24,-9 18,-8 Z'),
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
        eye('M6.500,-41.500 C11,-46 18,-46 23.500,-42 C18,-38.500 11,-38 6.500,-41.500 Z', 16, -42.3, 3);
        eye(
          'M30.500,-42 C33.500,-46 38,-46.500 41,-43.500 C38.500,-39 34,-38.500 30.500,-42 Z',
          36,
          -42.5,
          2.8,
        );
        L(INK, 2.8, 'M5.500,-41.500 C10,-47 18,-47 24.500,-42.500');
        L(INK, 2.6, 'M29.500,-42 C33,-47 38,-47.500 42,-44.500');
        L(W2, 1.3, 'M9,-37 C14,-35 19,-35.500 22,-38');
        L('#6a2c20', 2.3, 'M17,-7.500 C22,-9.500 26,-9.800 28.500,-9 C31,-9.800 35,-10 38.500,-9.500');
        L(W2, 1.6, 'M23,-2 C26,-1 31,-1 34,-2.500');
        L(W2, 1.6, 'M11,-22 C8,-17 8,-12 10,-8');
      }
      // slanting eyebrows
      F(HD, 'M4,-52 C10,-57 18,-56 26,-49 L24.500,-45.500 C17,-51 11,-52 5,-49 Z');
      F(HD, 'M29.500,-48.500 C33,-55 39,-58 44,-56 L43,-52.500 C38,-53.500 34,-51 31,-45.500 Z');
      F(
        KSK.lo + '60',
        'M25,-44 C24,-37 21.500,-32 19.500,-28 C21,-24 26,-23.500 28,-24 C26,-30 27,-37 26.500,-43 Z',
      );
      F(KSK.hi, 'M28,-43 C28,-37 31.500,-32 32,-29 C31,-27 29,-27.500 28,-29 C27,-34 27,-39 27,-43 Z');
      L(BR, 1.9, 'M29,-41 C29.500,-36 33,-32 34.500,-28.500 C35.500,-25 33,-23.800 30.500,-24.200');
      L(BR, 1.8, 'M21,-29.500 C18,-27 18.500,-23.800 22,-23.400 C24.500,-24.400 28,-23.200 30.500,-24.200');
      // ear grows from the cheek, a loose strand in front of it
      F(KSK.mid, 'M-3,-48 C-7,-57 -18,-55 -17.500,-44 C-17,-35 -13,-27 -8,-26 C-3,-25 -2,-30 0,-35 L2,-44 Z');
      F(KSK.hi, 'M-5,-51 C-11,-55 -16,-51 -15.500,-44 C-14,-49 -10,-51 -5,-50 Z');
      L(
        BR,
        2.1,
        'M-3,-50 C-8,-57 -18.500,-55 -18,-44 C-17.500,-35 -13,-26 -8,-25.500 C-5,-25.500 -4,-28 -3,-31',
      );
      L(BR, 1.6, 'M-6,-47 C-12,-49 -14,-43 -10,-38');
      const w = sin(s.time * 2.9) * 2;
      L(INK, 6, `M3,-60 C0,-44 ${3 + w},-28 ${-1 + w},-10`);
      L(HM, 3, `M3,-60 C0,-44 ${3 + w},-28 ${-1 + w},-10`);
    });
  }

  /* Long braid from the nape. live = swings with the head. */
  private braid(s: Solved, live: boolean) {
    const c = cos(s.ha);
    const n = sin(s.ha);
    const R = (x: number, y: number) => pt(s.head.x + x * c - y * n, s.head.y + x * n + y * c);
    const a = R(-37, -48);
    const HD = HAIR;
    const pts = [a];
    const dx = live ? Math.max(-70, Math.min(70, (this.lag.x - a.x) * 0.9)) : 0;
    const dy = live ? Math.max(-90, Math.min(30, (this.lag.y - a.y) * 0.9)) : 0;
    const b = R(-54, -36);
    const away = Math.max(-1, Math.min(1, n * 3));
    for (let i = 1; i <= 9; i++) {
      const t = i / 9;
      const w = sin(s.time * 2.6 - i * 0.5) * 4 * t;
      const x = lerp(lerp(a.x, b.x, Math.min(1, t * 2.2)), b.x - 6 + dx, t * t) + w;
      const y =
        a.y +
        (b.y - a.y) * Math.min(1, t * 2) +
        Math.max(0, t - 0.08) * 166 * (1 - Math.min(0.7, Math.hypot(dx, dy) / 160)) +
        dy * t;
      const below = Math.max(0, y - BRAID_FLOOR); // on the floor the rest of the braid lies away from the head
      pts.push(pt(x + below * away, y - below));
    }
    for (let i = pts.length - 1; i > 0; i--) {
      const p = pts[i];
      const q = pts[i - 1];
      const an = Math.atan2(p.y - q.y, p.x - q.x);
      const z = i === 9 ? 0.55 : 1 - 0.03 * i;
      this.at(
        mix(p, q, 0.35),
        an,
        () => {
          this.shape(
            new Path2D('M-13,0 C-12,-10 -2,-13 8,-9 C13,-6 14,-2 13,0 C14,3 12,8 7,10 C-2,13 -12,10 -13,0 Z'),
            { lo: HD },
            () => {
              this.line('#4e4954', 2.2, [-8, -5], [0, -9, 8, -3]);
              this.line('#37323d', 2, [-9, 3], [0, 7, 9, 2]);
            },
            5,
          );
        },
        z * 1.14,
        z * 1.14,
      );
    }
    const k = pts[8];
    const l = pts[7];
    this.at(k, Math.atan2(k.y - l.y, k.x - l.x), () => {
      this.shape(
        new Path2D('M-5,-9 L5,-8 L5,8 L-5,9 Z'),
        { lo: KGI.mid },
        () => this.line(GOLD, 2.6, [0, -9], [0, 9]),
        4,
      );
    });
    this.at(mix(a, b, 0.2), Math.atan2(b.y - a.y, b.x - a.x), () =>
      this.shape(
        new Path2D('M-8,-12 Q0,-15 7,-10 L7,10 Q0,15 -8,12 Z'),
        { lo: KGI.mid },
        () => {
          this.line(GOLD, 3, [-1, -13], [2, 0, -1, 13]);
        },
        5,
      ),
    );
  }

  /* Marks of the claws and arc of the sweep */
  drawTrail(g: Ctx, s: Solved) {
    const m = this.move;
    const t = this.mt;
    const S = m ? TRAILS[m]?.find((q) => t > q[0] && t < q[1]) : null;
    if (!S) return;
    const k = (t - S[0]) / (S[1] - S[0]);
    g.globalAlpha = 0.75 * (1 - k);
    if (m === 'sweep') {
      const q = new Path2D();
      const R = Math.max(60, s.na.x - s.pel.x + 40);
      q.ellipse(s.pel.x, -16, R, R * 0.16, 0, 0.02, 2.6 * (1 - k * 0.5));
      q.ellipse(s.pel.x, -18, R - 36, R * 0.1, 0, 2.6 * (1 - k * 0.5), 0.05, true);
      q.closePath();
      g.fillStyle = '#fff4dd';
      g.fill(q);
    } else {
      const w = S[0] < 0.4 ? s.nw : s.fw;
      for (let i = -1; i < 2; i++) {
        const q = new Path2D();
        q.moveTo(w.x + 26 + i * 13, w.y - 4);
        q.quadraticCurveTo(w.x + 56 + i * 13, w.y - 62, w.x + 30 + i * 16, w.y - 120 * (1 - k * 0.4));
        q.quadraticCurveTo(w.x + 46 + i * 13, w.y - 60, w.x + 26 + i * 13, w.y - 4);
        g.strokeStyle = '#fff4dd';
        g.lineWidth = 5;
        g.stroke(q);
      }
    }
    g.globalAlpha = 1;
  }

  /* ---------- Whole figure ---------- */
  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, KGIF, KSKF, true, handOf(s, s.p.of), mix(s.neck, s.chest, 0.5));
  }

  /* The near hand shows the palm only when it is stretched out */
  private nearHand(s: Solved) {
    const hand = handOf(s, s.p.on);
    return hand === 'palm' && s.p.nhx < 120 ? 'open' : hand;
  }

  protected forearm(s: Solved) {
    this.cuffed(s.ne, s.nw, KSK, false, this.nearHand(s));
    this.limb(
      [
        [s.ne, 27],
        [mix(s.ne, s.nw, 0.6), 28, 1],
      ],
      KGI,
    );
  }

  private shadow(s: Solved) {
    const g = this.g;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x, 2, 156, 16, 0, 0, TAU);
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

  protected paint(s: Solved) {
    this.shadow(s);
    this.farArm(s);
    this.leg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KGIF, true);
    this.leg(s.nh, s.nk, s.na, s.p.na, s.p.nl, KGI, false);
    this.skirt(s, s.fh, s.fk, KGIF);
    this.skirt(s, s.nh, s.nk, KGI);
    this.braid(s, true);
    this.torso(s);
    this.knot(s);
    this.head(s);
    this.arm(s.ns, s.ne, s.nw, KGI, KSK, false, this.nearHand(s));
    this.join(s);
  }
}
