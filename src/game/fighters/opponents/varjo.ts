/* Varjo, the reigning champion: tall and powerful, pale, long silver hair and a grey beard, scar over the eye, black flame tattoo on the near arm,
   ring on a chain. Mixes the styles of everyone before. Drawn facing right, the scene mirrors the figure. The stance and the holds are in varjoHolds.ts. */
import { INK, TAU, both, blend, cap, clamp, inn, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { ALL_PARTS, B } from '../Raito';
import { gait } from '../raitoBack';
import type { Hurt } from '../raitoMoves';
import { Rival } from '../Rival';
import type { Exchange, HoldLayer, Lights, RivalParts } from '../Rival';
import { ACROSS, STEPS_BEHIND, armBarAt, bentArm, figureFour, keyLockAt, wristAt } from './cobraHolds';
import type { ArmBar, BentArm, KeyLock } from './cobraHolds';
import { GAP, STANCE, VARJO_HOLDS, pose } from './varjoHolds';

const sin = Math.sin;
const cos = Math.cos;

/* ---------- Colours: near side and far side ---------- */
const KSK: Tones = { lo: '#96604f', mid: '#dca98b', hi: '#f9d8bf' }; // skin
const KSKF: Tones = { lo: '#744a3e', mid: '#b1836b', hi: '#cfa48a' };
const SHO: Tones = { lo: '#101018', mid: '#252534', hi: '#52526c' }; // shorts
const SHOF: Tones = { lo: '#0b0b11', mid: '#1a1a26', hi: '#343447' };
const GLV: Tones = { lo: '#0f0f16', mid: '#2b2b3a', hi: '#666680' }; // gloves
const GLVF: Tones = { lo: '#0b0b10', mid: '#1e1e29', hi: '#3e3e50' };
const SIL: Tones = { lo: '#8b90a4', mid: '#c8ccda', hi: '#f6f8fd' }; // hair
const VIO = '#6f4bc0';
const VIOLO = '#3c2675';
const GOLD = '#f0bb45';
const GOLDLO = '#a8721d';
const GOLDHI = '#ffe9a6';

/* ---------- Measurements, poses and moves ---------- */
const KB: Body = {
  sw: 79,
  sd: 54,
  hw: 33,
  torso: 175,
  chest: 151,
  thigh: 140,
  shin: 136,
  upper: 105,
  fore: 100,
};

/* Boxing series */
const JAB: Pose = pose({
  px: 78,
  py: -246,
  lean: 0.1,
  yaw: 0.4,
  hyaw: 0.6,
  fhx: 232,
  fhy: -22,
  nhx: 62,
  nhy: -22,
  nax: -62,
  nay: -36,
  na: 0.36,
  fax: 158,
});
const CROSS_HIT: Pose = pose({
  px: 104,
  py: -246,
  lean: 0.14,
  yaw: 1.5,
  hyaw: 1.35,
  head: 0.02,
  nhx: 214,
  nhy: -20,
  fhx: 58,
  fhy: -24,
  nax: -44,
  nay: -46,
  na: 0.6,
  fax: 180,
});
const DIP: Pose = pose({
  px: 140,
  py: -216,
  lean: 0.22,
  yaw: 0.8,
  head: 0,
  fhx: 96,
  fhy: 86,
  nhx: 70,
  nhy: -20,
  nax: -4,
  nay: -40,
  na: 0.5,
  fax: 214,
});
const UPPERCUT: Pose = pose({
  px: 196,
  py: -258,
  lean: -0.03,
  yaw: 0.35,
  hyaw: 0.5,
  head: 0.1,
  fhx: 160,
  fhy: -16,
  nhx: 64,
  nhy: -16,
  nax: 46,
  nay: -42,
  na: 0.5,
  fax: 246,
});
/* Round kicks: steps in, the back turns to the viewer and the leg rises */
const TURN_IN: Pose = pose({
  px: 62,
  py: -250,
  lean: 0.06,
  yaw: 1.4,
  hyaw: 1.4,
  head: 0.06,
  nhx: 40,
  nhy: 10,
  fhx: 100,
  fhy: -20,
  nax: -70,
  nay: -60,
  na: 0.7,
  nl: 0.9,
  fax: 166,
  fa: -0.05,
  fl: 0.8,
});
const TURN_OVER: Pose = pose({
  px: 122,
  py: -268,
  lean: -0.24,
  yaw: 2.1,
  hyaw: 2.1,
  head: 0.16,
  nhx: -10,
  nhy: 80,
  fhx: 70,
  fhy: -14,
  nax: 186,
  nay: -236,
  na: 0.5,
  nl: 0.8,
  fax: 164,
  fay: -27,
  fa: 0.05,
  fl: -0.5,
});
const HEAD_KICK: Pose = pose({
  px: 146,
  py: -274,
  lean: -0.5,
  yaw: 2.7,
  hyaw: 2.7,
  head: 0.4,
  nhx: -56,
  nhy: 110,
  fhx: 56,
  fhy: -16,
  nax: 392,
  nay: -478,
  na: 0,
  nl: 1,
  fax: 162,
  fay: -27,
  fa: 0,
  fl: -1,
});
const TURN_OVER_LOW: Pose = { ...TURN_OVER, px: 118, py: -262, lean: -0.16 };
const RIB_KICK: Pose = {
  ...HEAD_KICK,
  px: 132,
  py: -268,
  lean: -0.28,
  head: 0.26,
  nax: 420,
  nay: -330,
  nhx: -40,
};

/* Front kick */
const KNEE_UP: Pose = pose({
  px: 14,
  py: -262,
  lean: -0.08,
  yaw: 0.85,
  hyaw: 1,
  head: 0.14,
  nhx: 50,
  nhy: 10,
  fhx: 104,
  fhy: -20,
  nax: 112,
  nay: -226,
  na: -0.4,
  nl: 0.9,
  fax: 60,
});
const PUSH_KICK: Pose = pose({
  px: 50,
  py: -262,
  lean: -0.4,
  yaw: 0.8,
  hyaw: 1.25,
  head: 0.3,
  nhx: -6,
  nhy: 70,
  fhx: 84,
  fhy: 10,
  nax: 296,
  nay: -320,
  na: -1.74,
  nl: 0.75,
  fax: 66,
  fl: 0.9,
});
/* Low kick */
const SWING_IN: Pose = pose({
  px: 96,
  py: -250,
  lean: -0.02,
  yaw: 0.6,
  hyaw: 0.5,
  head: 0.06,
  nhx: 70,
  nhy: -16,
  fhx: 60,
  fhy: 14,
  nax: 56,
  nay: -30,
  na: 0.2,
  fax: 130,
  fay: -128,
  fa: 0.5,
  fl: 0.9,
});
const THIGH_KICK: Pose = pose({
  px: 150,
  py: -248,
  lean: -0.16,
  yaw: 0.45,
  hyaw: 0.7,
  head: 0.12,
  nhx: 84,
  nhy: -30,
  fhx: -30,
  fhy: 76,
  nax: 112,
  nay: -28,
  na: 0.1,
  nl: 0.8,
  fax: 430,
  fay: -98,
  fa: 0.5,
  fl: 1,
});
/* Flying knee */
const CROUCH_DOWN: Pose = pose({
  px: 30,
  py: -200,
  lean: 0.24,
  nhx: 60,
  nhy: 40,
  fhx: 110,
  fhy: 20,
  nax: -60,
  nay: -40,
  na: 0.5,
  fax: 120,
});
const TAKE_OFF: Pose = pose({
  px: 140,
  py: -340,
  lean: -0.02,
  yaw: 1,
  hyaw: 1.1,
  head: 0.06,
  nhx: 30,
  nhy: 40,
  fhx: 130,
  fhy: -50,
  nax: 178,
  nay: -256,
  na: 0.5,
  nl: 0.9,
  fax: 90,
  fay: -112,
  fa: 1,
});
const FLYING_KNEE: Pose = pose({
  px: 196,
  py: -356,
  lean: -0.2,
  yaw: 1,
  hyaw: 1.3,
  head: 0.2,
  nhx: -10,
  nhy: 70,
  fhx: 110,
  fhy: -30,
  nax: 246,
  nay: -292,
  na: 0.7,
  nl: 0.9,
  fax: 112,
  fay: -138,
  fa: 1.2,
});

const MOVES: Record<string, Keyframe[]> = {
  ...VARJO_HOLDS,
  /* two straights and an uppercut with the front hand */
  combo: [
    [0.13, JAB, out],
    [0.06, { ...JAB, px: 82 }, both],
    [0.1, CROSS_HIT, out],
    [0.07, { ...CROSS_HIT, px: 108 }, both],
    [0.15, DIP, both],
    [0.11, UPPERCUT, out],
    [0.13, { ...UPPERCUT, fhy: -26 }, both],
    [0.34, STANCE, both],
  ],
  /* front kick: knee up, the whole sole pushes */
  teep: [
    [0.17, KNEE_UP, both],
    [0.1, PUSH_KICK, out],
    [0.16, { ...PUSH_KICK, px: 58, nax: 318, lean: -0.37 }, both],
    [0.17, KNEE_UP, both],
    [0.26, STANCE, both],
  ],
  /* front shin into the thigh */
  low: [
    [0.15, SWING_IN, both],
    [0.08, THIGH_KICK, out],
    [0.13, { ...THIGH_KICK, px: 152 }, both],
    [0.15, SWING_IN, both],
    [0.24, STANCE, both],
  ],
  /* roundhouse to the ribs: the hip turns over, the leg stays level */
  round: [
    [0.15, TURN_IN, both],
    [0.09, TURN_OVER_LOW, (t) => t],
    [0.07, RIB_KICK, out],
    [0.13, { ...RIB_KICK, lean: -0.3 }, both],
    [0.12, TURN_OVER_LOW, both],
    [0.12, TURN_IN, both],
    [0.24, STANCE, both],
  ],
  /* the same turn with the straight leg rising to the head */
  high: [
    [0.15, TURN_IN, both],
    [0.1, TURN_OVER, (t) => t],
    [0.07, HEAD_KICK, out],
    [0.13, { ...HEAD_KICK, lean: -0.52 }, both],
    [0.12, TURN_OVER, both],
    [0.12, TURN_IN, both],
    [0.24, STANCE, both],
  ],
  /* flying knee */
  knee: [
    [0.18, CROUCH_DOWN, both],
    [0.16, TAKE_OFF, out],
    [0.09, FLYING_KNEE, out],
    [0.12, { ...FLYING_KNEE, px: 204, py: -350 }, both],
    [0.16, pose({ px: 150, py: -228, lean: 0.14, nax: 50, fax: 210 }), inn],
    [0.36, STANCE, both],
  ],
  /* hit right after a big kick that missed: staggers far */
  caught: [
    [
      0.06,
      pose({
        px: -50,
        py: -238,
        lean: 0.38,
        head: 0.26,
        nhx: 66,
        nhy: 52,
        fhx: 104,
        fhy: 56,
        nax: -136,
        fax: 50,
      }),
      out,
    ],
    [
      0.22,
      pose({
        px: -84,
        py: -226,
        lean: 0.44,
        head: 0.22,
        nhx: 56,
        nhy: 72,
        fhx: 84,
        fhy: 80,
        nax: -184,
        na: 0.4,
        fax: 20,
      }),
      both,
    ],
    [0.3, pose({ px: -50, py: -242, lean: 0.18, head: 0.1, nax: -144, fax: 46 }), both],
    [0.28, STANCE, both],
  ],
  /* the hold misses: grabs the air and steps back to the stance */
  missed: [
    [
      0.16,
      pose({
        px: 40,
        py: -234,
        lean: 0.34,
        head: -0.06,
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
        py: -232,
        lean: 0.36,
        head: -0.06,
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

/* When, how far and how high each move hits. In the takedown the strikes are the two punches from the top. */
const EXCHANGES: Record<string, Exchange> = {
  combo: {
    strikes: [
      { at: 0.14, size: 50 },
      { at: 0.3, size: 56 },
      { at: 0.55, size: 84 },
    ],
    reach: 340,
    high: true,
  },
  teep: { strikes: [{ at: 0.28, size: 70 }], reach: 324, does: 'pushed' },
  low: { strikes: [{ at: 0.23, size: 60 }], reach: 352, does: 'buckle', check: true },
  round: { strikes: [{ at: 0.31, size: 80 }], reach: 354, does: 'gut' },
  high: { strikes: [{ at: 0.32, size: 88 }], reach: 318, high: true, does: 'reeled' },
  knee: { strikes: [{ at: 0.43, size: 84 }], reach: 320, above: true, does: 'reeled' },
  shoulderThrow: { strikes: [], hold: 'front' },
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
  hit: { strikes: [], raito: 'kick' },
};
const BIG = ['round', 'high', 'knee']; // these leave him open when they miss
const OPEN = 0.75; // how long, in seconds

/* ---------- Introduction ---------- */
/* Steps into the light, the feet do not slide */
function walkPose(u: number): Pose {
  // steps into the light, feet do not slide
  const n = gait(u);
  const f = gait(u + 0.5);
  const c = cos(TAU * u);
  return pose({
    px: 0,
    py: -302 - 3 * cos(2 * TAU * (u - 0.3)),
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
  py: -304,
  lean: 0.01,
  yaw: 0.7,
  hyaw: 0.75,
  head: 0.04,
  nhx: -46,
  nhy: 160,
  fhx: 66,
  fhy: 152,
  nax: -40,
  nay: -25,
  na: 0,
  fax: 40,
  fay: -25,
  fa: 0,
  mk: 1,
}); // mk = championship belt
const CHIN: Pose = { ...READY, lean: -0.03, head: -0.12 };
const PUMP: Pose = { ...READY, lean: 0.05, head: 0.1, nhx: 84, nhy: 34, fhx: 112, fhy: 38 }; // fist into the palm
const VSP: Pose = pose({ nhx: 76, nhy: -6, fhx: 140, fhy: -10, yaw: 0.8, lean: 0.08, mk: 1 });
const APPEARS = 2; // starts walking, in seconds
const ARRIVES = 3.6;
/* [start, end, pose, easing]: stops, lifts the chin and hits the fist into the palm */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [ARRIVES - 0.02, ARRIVES + 0.2, READY, both],
  [3.95, 4.15, CHIN, both],
  [4.35, 4.5, PUMP, out],
];

export class Varjo extends Rival {
  readonly exchanges = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#b79cf0', '#54309a', '#150a2c', '#0a051a90'] as const;
  readonly impacts = [4.49];
  private chest = new Path2D(); // outline of the chest, the shoulder is joined to it
  private hair = new Path2D(); // outline of the loose hair
  private lag = pt(0, 0); // the hair follows the head a little behind
  private seen = 0; // when the hair was last drawn
  private open = 0; // time left of being open after a kick that missed
  private pinned: BentArm = { elbow: pt(0, 0), wrist: pt(0, 0) }; // RaitoZ's bent arm in the key lock, on the stage

  constructor() {
    super(KB, STANCE, MOVES, GAP);
  }

  solveAt(p: Pose, time: number, idle = 1): Solved {
    return { ...solve(KB, { ...p, ned: -1, fed: -1 }, time + 2, idle), time };
  }

  protected posture(p: Pose, dt: number): Pose {
    this.open = Math.max(0, this.open - dt);
    return super.posture(p, dt);
  }

  /* ---------- Introduction ---------- */
  entrance(t: number) {
    const u = clamp((t - APPEARS) / (ARRIVES - APPEARS)) * 1.5;
    const walking: Pose = { ...walkPose(u), mk: 1 };
    return {
      pose: SHOW.reduce((p, [a, b, to, ease]) => blend(p, to, seg(t, a, b, ease)), walking),
      x: (1.5 - u) * 206.7 + 14,
      hidden: t <= APPEARS - 0.02,
    };
  }

  /* The lanterns go out one by one, then a violet light comes on */
  lights(t: number): Lights {
    const gone = 0.28 * seg(t, 0.5, 0.56) + 0.26 * seg(t, 0.95, 1.01) + 0.3 * seg(t, 1.4, 1.46);
    const on = seg(t, 2.3, 3.1);
    return {
      room: Math.min(0.97, gone + 0.13 * seg(t, 1.4, 1.46)) - 0.14 * on,
      on,
      wide: 1.25,
      colors: ['#cbb4ff', '#d9c8ff', '#8e6bd0', '#8a62d8'],
      figure: t > APPEARS - 0.02 ? 0.96 * (1 - seg(t, 2.5, 3.5)) : 0,
    };
  }

  /* Cold eyes before the light comes on, they blink once */
  drawInDark(g: Ctx, s: Solved, t: number) {
    const e = seg(t, 1.7, 1.85) * (1 - seg(t, 2.9, 3.3));
    if (!e || (t > 2.22 && t < 2.3)) return;
    g.globalAlpha = e;
    for (const [x, w, tilt] of [
      [16, 6.9, -0.3],
      [35.5, 6.1, 0.3],
    ]) {
      const q = pt(s.head.x + x * 0.98, s.head.y - 42);
      const glow = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, 29);
      glow.addColorStop(0, '#bfe6ff90');
      glow.addColorStop(1, '#bfe6ff00');
      g.fillStyle = glow;
      g.fillRect(q.x - 29, q.y - 29, 58, 58);
      g.fillStyle = '#eaf8ff';
      g.beginPath();
      g.ellipse(q.x, q.y, w, 3.3, -tilt, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  impactPoint(s: Solved) {
    return s.fw;
  }

  /* ---------- Match ---------- */
  /* A big kick that hits nothing leaves him open for a moment */
  whiffed() {
    if (this.move && BIG.includes(this.move)) this.open = OPEN;
  }

  get exposed() {
    return this.open > 0;
  }

  takeHit(does: Hurt) {
    if (!this.exposed) {
      super.takeHit(does);
      return;
    }
    this.open = 0;
    this.react('caught');
  }

  /* Where the strike lands: sole, shin, knee or fist. In straight kicks the shin hits and the foot goes past. */
  hitPoint(s: Solved): Pt {
    switch (this.move) {
      case 'teep':
        return pt(s.na.x + 32, s.na.y - 6);
      case 'low':
        return mix(s.fk, s.fa, 0.55);
      case 'round':
        return mix(s.nk, s.na, 0.55);
      case 'high':
        return mix(s.nk, s.na, 0.55);
      case 'knee':
        return pt(s.nk.x + 16, s.nk.y - 18);
      case 'takedown': {
        // the first punch comes from the near hand and the second from the far one
        const fist = this.mt < 1.45 ? s.nw : s.fw;
        return pt(fist.x + 14, fist.y + 12);
      }
      default: {
        if (this.mt > 0.4) return pt(s.fw.x + 12, s.fw.y - 34);
        const w = s.nw.x > s.fw.x ? s.nw : s.fw;
        return pt(w.x + 36, w.y);
      }
    }
  }

  protected cloth() {} // the hair moves when it is drawn, so it works in the introduction too

  /* ---------- Holds ---------- */
  get heldWrist() {
    return this.move === 'armBar' && this.mt >= ACROSS ? wristAt(armBarAt(this.mt)) : null;
  }

  pinArm(shoulder: Pt) {
    if (this.move !== 'keyLock' || this.mt < ACROSS) return null;
    this.pinned = bentArm(keyLockAt(this.mt), shoulder);
    return this.pinned;
  }

  /* RaitoZ stays between the legs: the far one is behind him and the near one in front */
  get layers(): HoldLayer[] {
    const m = this.move;
    const t = this.mt;
    if (m === 'shoulderThrow') return ['raito', 'rival']; // RaitoZ goes over the back
    if (m === 'armBar' || m === 'keyLock') {
      if (t >= ACROSS)
        return m === 'armBar' ? this.armBarLayers(armBarAt(t)) : this.keyLockLayers(keyLockAt(t));
      if (t > STEPS_BEHIND) return ['rival', 'raito'];
    }
    if (m === 'rearChoke') return this.pose.p.ck > 0.5 ? this.chokeLayers() : ['rival', 'raito'];
    if ((m === 'triangle' || m === 'ankleLock') && t > 0.5)
      return [
        this.own((s) => {
          this.farArm(s);
          this.farLeg(s);
          this.upper(s);
        }),
        'raito',
        this.own((s) => {
          if (m === 'triangle' && t > 0.74) this.lockedShin(s);
          this.nearLeg(s);
          this.nearArm(s);
        }),
      ];
    return [
      this.own((s) => {
        this.shadow(s);
        this.farArm(s);
        if (t > 0.16) this.farLeg(s);
      }),
      'raito',
      this.own((s) => {
        if (t <= 0.16) this.farLeg(s);
        this.lowerNear(s);
        this.nearArm(s);
      }),
    ];
  }

  /* A layer drawn in Varjo's own coordinates */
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
      this.stage(() => {
        const { sr, er, h2 } = figureFour(k, this.pinned);
        this.arm(sr, er, h2, false, false);
      }),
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
      this.own((s) => this.nearArm(s)),
      { raito: { he: true } },
      'raitoArm',
      this.own((s) => this.nearLeg(s)),
    ];
  }

  /* ---------- Body parts. The torso uses RaitoZ's height, like the sample. ---------- */
  private fill = (c: string, d: string) => {
    const g = this.g;
    g.fillStyle = c;
    g.fill(new Path2D(d));
  };

  private mark = (c: string, w: number, d: string) => {
    const g = this.g;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.stroke(new Path2D(d));
  };

  /* Hard black flames around the arm, from the shoulder to the glove */
  private tattoo(s: Pt, e: Pt, w: Pt) {
    const g = this.g;
    const A = (p: Pt, q: Pt, r: number, l: number, f: () => void) => {
      const u = Math.atan2(q.y - p.y, q.x - p.x);
      const c = new Path2D();
      cap(c, p, r, q, l);
      g.save();
      g.clip(c);
      this.at(p, u, f);
      g.restore();
    };
    const T = '#1b1a26e0';
    A(s, e, 35, 22, () => {
      for (const [x, y, z] of [
        [-24, -34, 1],
        [10, -36, 1.1],
        [44, -34, 0.9],
      ])
        this.poly(
          T,
          [x, y],
          [x + 34 * z, y + 16, x + 22 * z, y + 40],
          [x + 40 * z, y + 30, x + 58 * z, y + 8],
          [x + 44 * z, y + 6, x + 40 * z, y - 2],
        );
      for (const [x, z] of [
        [-10, 1],
        [30, 1.1],
        [66, 0.8],
      ])
        this.poly(T, [x, 38], [x + 6, 12, x + 34 * z, 6], [x + 22 * z, 18, x + 30 * z, 38]);
    });
    A(e, w, 23, 15, () => {
      for (const x of [-4, 28]) this.poly(T, [x, -26], [x + 12, -4, x + 44, 2], [x + 22, -10, x + 30, -26]);
      for (const x of [10, 40]) this.poly(T, [x, 24], [x + 8, 6, x + 36, 4], [x + 22, 12, x + 24, 24]);
    });
  }

  /* Glove from the middle of the forearm to the wrist */
  private cuff(e: Pt, w: Pt, gl: Tones) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const a = mix(e, w, 0.66);
    this.limb(
      [
        [a, 20, 1],
        [w, 16.5],
      ],
      gl,
    );
    this.at(a, d, () => {
      this.line(VIO, 5, [3, -19], [-1, 0, 3, 19]);
      this.line(gl.hi, 2, [10, -15], [7, 0, 10, 15]);
    });
  }

  /* Powerful bare arm and a black glove. plain = without the tattoo. */
  private arm(s: Pt, e: Pt, w: Pt, far: boolean, open: boolean, plain = false) {
    // powerful bare arm and a black glove
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    const u = Math.atan2(e.y - s.y, e.x - s.x);
    const gl = far ? GLVF : GLV;
    const C = far ? KSKF : KSK;
    this.limb(
      [
        [s, 37],
        [mix(s, e, 0.34), 32],
        [mix(s, e, 0.58), 30],
        [e, 22],
        [mix(e, w, 0.28), 26],
        [mix(e, w, 0.75), 18],
        [w, 14],
      ],
      C,
    );
    this.at(mix(s, e, 0.5), u, () => {
      this.line(C.lo, 2.8, [-16, 9], [6, 22, 32, 9]);
      this.line(C.lo, 2.6, [-24, -22], [-6, -4, -22, 18]);
      this.line(C.hi, 2.6, [-4, -20], [12, -23, 28, -13]);
    });
    this.at(mix(e, w, 0.24), d, () => this.line(C.lo, 2.4, [-16, 8], [4, 16, 22, 7]));
    if (!far && !plain) this.tattoo(s, e, w);
    open ? this.grab(w, d, C, far) : this.fist(w, d, gl, far);
    this.cuff(e, w, gl);
  }

  /* No outline between the near shoulder and the chest */
  private join(s: Solved) {
    const g = this.g; // removes the outline between the near shoulder and the chest
    const S = s.ns;
    const an = Math.atan2(s.ne.y - S.y, s.ne.x - S.x);
    const R = 36;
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
    g.fillStyle = KSK.mid;
    for (let i = 0; i <= 40; i++) {
      const a = an + k * (2.25 + (i / 40) * 2.5);
      const q = P1(a);
      if (Math.hypot(q.x - H.x, q.y - H.y) < 56) continue;
      g.beginPath();
      g.arc(q.x - cos(a) * 2, q.y - sin(a) * 2, 8, 0, TAU);
      g.fill();
    }
    g.restore();
    g.save();
    const v = new Path2D();
    const j = mix(s.ns, s.ne, 0.32);
    cap(v, S, 37, j, 32);
    g.clip(v);
    g.fillStyle = KSK.lo;
    g.fill(v);
    for (const [f, ox, oy, col] of [
      [0.86, 0.2, -0.24, KSK.mid],
      [0.2, 0.5, -0.56, KSK.hi],
    ] as const) {
      const w = new Path2D();
      cap(w, pt(S.x + 36 * ox, S.y + 36 * oy), 36 * f, pt(j.x + 32 * ox, j.y + 32 * oy), 32 * f);
      g.fillStyle = col;
      g.fill(w);
    }
    g.restore();
    this.tattoo(s.ns, s.ne, s.nw);
    this.cuff(s.ne, s.nw, GLV);
    if (!this.isOpen(s)) this.fist(s.nw, Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x), GLV, false);
  }

  /* Bare leg and foot with one shared outline. kick = stretched foot, sole towards the viewer. */
  private leg(h: Pt, k: Pt, a: Pt, ang: number, len: number, sk: Tones, kick = false) {
    const g = this.g; // bare leg and foot with one shared outline
    const d = Math.atan2(a.y - k.y, a.x - k.x);
    const u = Math.atan2(k.y - h.y, k.x - h.x);
    const L: [Pt, number][] = [
      [h, 39],
      [mix(h, k, 0.5), 36],
      [k, 25],
      [mix(k, a, 0.3), 29],
      [mix(k, a, 0.7), 18],
      [a, 14],
    ];
    const p = new Path2D();
    const f = new Path2D();
    const sx = 1.08 * Math.max(0.3, Math.abs(len)) * Math.sign(len || 1);
    for (let i = 1; i < L.length; i++) cap(p, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1]);
    if (kick)
      f.addPath(
        new Path2D(
          'M-14,-13 C0,-16 18,-20 40,-19 C52,-20 62,-16 65,-8 C67,0 62,8 52,11 C40,14 28,11 18,14 C10,20 -4,22 -11,16 C-16,10 -15,0 -14,-13 Z',
        ),
        new DOMMatrix().translate(a.x, a.y).rotate((d * 180) / Math.PI),
      );
    else
      f.addPath(
        new Path2D(
          'M-14,-3 C-15,4 -21,8 -20,15 Q-18,25 -6,24 L40,25 Q55,25 53,15 Q50,7 34,3 Q20,-1 14,-6 A14.5,14.5 0 0 0 -14,-3 Z',
        ),
        new DOMMatrix()
          .translate(a.x, a.y - 2)
          .rotate((ang * 180) / Math.PI)
          .scale(sx, 1.08),
      );
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.stroke(p);
    g.stroke(f);
    g.fillStyle = sk.lo;
    g.fill(p);
    g.fill(f);
    g.save();
    g.clip(p);
    for (const [q, ox, oy, col] of [
      [0.86, 0.2, -0.24, sk.mid],
      [0.2, 0.5, -0.56, sk.hi],
    ] as const) {
      const v = new Path2D();
      const m = L.map(([b, r]): [Pt, number] => [pt(b.x + r * ox, b.y + r * oy), r * q]);
      const n = col === sk.hi ? m.length - 1 : m.length;
      for (let i = 1; i < n; i++) cap(v, m[i - 1][0], m[i - 1][1], m[i][0], m[i][1]);
      g.fillStyle = col;
      g.fill(v);
    }
    g.restore();
    g.save();
    g.clip(f);
    if (kick)
      this.at(a, d, () => {
        this.poly(sk.mid, [-18, -24], [70, -24], [70, 5], [30, 5, 10, 13], [-18, 9]);
        this.poly(sk.hi, [20, -17], [44, -17], [40, -12], [20, -12]);
        for (const [x, y] of [
          [56, -12],
          [59, -6],
          [59, 0],
          [55, 5],
        ])
          this.line(INK, 1.8, [x - 4, y], [x + 4, y - 1]);
      });
    else
      this.at(
        pt(a.x, a.y - 2),
        ang,
        () => {
          this.poly(sk.mid, [-24, -20], [-16, 15], [56, 17], [56, -20]);
          this.poly(sk.hi, [12, -2], [20, 3, 40, 9], [34, 3], [22, 0, 15, -5]);
          for (const x of [38, 44, 49]) this.line(INK, 1.7, [x, 10 + (x - 38) * 0.35], [x - 2, 16]);
        },
        sx,
        1.08,
      );
    g.restore();
    const v = new Path2D();
    cap(v, mix(k, a, 0.86), 12, a, 12.5);
    g.fillStyle = sk.mid;
    g.fill(v);
    this.at(mix(h, k, 0.72), u, () => {
      this.line(sk.lo, 2.6, [-14, 11], [8, 20, 24, 3]);
      this.line(sk.hi, 2.6, [-20, -22], [4, -22, 20, -14]);
    });
    this.at(k, u, () => this.line(sk.lo, 2.4, [-6, -10], [6, -2, -2, 10]));
    this.at(mix(k, a, 0.32), d, () => this.line(sk.lo, 2.4, [-20, 11], [6, 18, 34, 6]));
  }

  /* Shorts: seat and leg are one cloth, violet side panel with a gold edge */
  private shorts(s: Solved, h: Pt, k: Pt, c: Tones) {
    // fight shorts: seat and leg are one cloth, violet side panel with a gold edge
    const w = pt(s.pel.x + sin(s.ln) * 12, s.pel.y - cos(s.ln) * 12);
    const e = mix(h, k, 0.58);
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    const f = sin(s.time * 2.1);
    this.limb(
      [
        [w, 43],
        [h, 45],
        [mix(h, k, 0.3), 46],
        [e, 47 + f, 1],
      ],
      c,
    );
    this.at(e, d, () => {
      this.line(GOLDLO, 8, [-6, -46], [0, 0, -6, 46]);
      this.line(c === SHOF ? GOLDLO : GOLD, 4.5, [-6, -46], [0, 0, -6, 46]);
      this.line(c.hi, 2.4, [-50, 12], [-34, 18, -20, 10]);
      this.line(c.lo, 3, [-44, -10], [-32, -5, -20, -12]);
      if (c !== SHOF) {
        this.poly(VIOLO, [-64, -9], [-8, -20], [-5, 6], [-64, 3]);
        this.poly(VIO, [-64, -7], [-8, -16], [-6, -4], [-64, -2]);
      }
    });
  }

  /* Championship belt, worn only in the introduction. wa = width of the waist, wx = its centre line. */
  private champBelt(wa: number, wx: number) {
    const g = this.g; // championship belt, worn only in the introduction
    this.shape(
      new Path2D(`M${-wa - 12},-34 Q0,-20 ${wa + 12},-34 L${wa + 14},2 Q0,18 ${-wa - 14},2 Z`),
      { lo: '#14131a' },
      () => {
        this.line('#3d3c4e', 3, [-wa - 10, -28], [0, -14, wa + 10, -28]);
        for (const x of [-44, 44]) {
          g.fillStyle = GOLDLO;
          g.beginPath();
          g.ellipse(wx + x, -10, 11, 14, 0, 0, TAU);
          g.fill();
          g.fillStyle = GOLD;
          g.beginPath();
          g.ellipse(wx + x + 1, -12, 8, 11, 0, 0, TAU);
          g.fill();
        }
      },
      6,
    );
    const o = (r: number, c: string) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(wx + 2, -9, r * 1.14, r, 0, 0, TAU);
      g.fill();
    };
    o(33.5, INK);
    o(30, GOLDLO);
    g.fillStyle = GOLD;
    g.beginPath();
    g.ellipse(wx + 3, -11, 29, 26, 0, 0, TAU);
    g.fill();
    o(20, GOLDLO);
    o(17.5, '#2b1b52');
    g.fillStyle = GOLDHI;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - TAU / 4;
      const r = i % 2 ? 5.5 : 14;
      g.lineTo(wx + 2 + cos(a) * r, -9 + sin(a) * r);
    }
    g.closePath();
    g.fill();
    this.line(GOLDHI, 3, [wx - 22, -24], [wx - 10, -34, wx + 8, -34]);
  }

  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const back = yaw > 1.85;
    const ch = wd(92, 62, yaw) * (1 + s.b * 0.02);
    const wa = wd(54, 47, lerp(yaw, hyaw, 0.5));
    const fx = sin(yaw) * 0.7 * ch;
    const wx = sin(hyaw) * 0.6 * wa;
    this.at(s.pel, s.ln, () => {
      const t = new Path2D();
      t.moveTo(-wa - 2, 8);
      t.bezierCurveTo(-wa - 2, -46, -ch - 4, -84, -ch, -C + 6);
      t.quadraticCurveTo(-ch * 0.8, -C - 22, -20, -T - 12);
      t.lineTo(22, -T - 11);
      t.quadraticCurveTo(ch * 0.8, -C - 21, ch, -C + 6);
      t.bezierCurveTo(ch + 4, -84, wa + 2, -46, wa + 2, 8);
      t.closePath();
      this.chest = t;
      this.shape(t, KSK, () => {
        this.poly(
          KSK.mid,
          [-ch * 0.45, -T - 16],
          [-ch * 0.85, -86, -wa * 0.5, 10],
          [wa + 26, 10],
          [ch + 14, -80],
          [ch + 14, -T - 12],
        );
        if (back) {
          this.line(KSK.lo, 3, [0, -C], [-6, -80, 0, -20]);
          this.line(KSK.lo, 3, [-ch * 0.5, -C + 4], [-ch * 0.1, -104, -ch * 0.42, -86]);
          this.line(KSK.lo, 3, [ch * 0.5, -C + 4], [ch * 0.16, -104, ch * 0.46, -86]);
          this.line(KSK.hi, 3, [ch * 0.66, -C + 2], [ch * 0.8, -104, ch * 0.6, -70]);
        } else {
          this.poly(
            KSK.hi,
            [fx * 0.5 + 10, -C - 12],
            [ch * 0.7, -C - 16, ch * 0.92, -C + 12],
            [ch * 0.84, -108],
            [fx + 8, -100, fx * 0.7 + 8, -C + 8],
          );
          this.line(KSK.lo, 3.2, [fx * 0.7, -C + 4], [fx * 0.9, -118, fx * 0.9, -102]);
          this.line(KSK.lo, 3.6, [fx * 0.9, -102], [lerp(fx, ch, 0.5), -86, ch * 0.97, -110]);
          this.line(KSK.lo, 3.6, [fx * 0.9, -102], [lerp(fx, -ch, 0.4), -84, -ch * 0.8, -108]);
          const ab = (y: number) => lerp(fx * 0.9, wx, Math.min(1, (y + 104) / 70));
          this.line(KSK.lo, 2.8, [ab(-98), -98], [ab(-60), -60, ab(-26), -26]);
          for (const y of [-82, -64, -46])
            this.line(
              KSK.lo,
              2.6,
              [ab(y) - wa * 0.46, y - 5],
              [ab(y) - 4, y + 4, ab(y) + 1, y - 1],
              [ab(y) + wa * 0.24, y + 4, ab(y) + wa * 0.4, y - 5],
            );
          this.line(
            KSK.lo,
            2.6,
            [ab(-76) - wa * 0.6, -84],
            [ab(-50) - wa * 0.44, -54, ab(-30) - wa * 0.3, -26],
          );
          for (const y of [-80, -62])
            this.line(KSK.hi, 2.4, [ab(y) + 4, y - 9], [ab(y) + wa * 0.16, y - 6, ab(y) + wa * 0.3, y - 11]);
        }
      });
      if (s.p.mk > 0.5) this.champBelt(wa, wx);
      else
        this.shape(
          new Path2D(`M${-wa - 7},-20 Q0,-8 ${wa + 7},-20 L${wa + 9},8 Q0,20 ${-wa - 9},8 Z`),
          { lo: VIOLO },
          () => {
            this.line(VIO, 15, [-wa - 4, -6], [0, 6, wa + 8, -6]);
            this.line(GOLD, 4, [-wa - 9, -17], [0, -5, wa + 9, -17]);
            this.line(GOLDLO, 4, [-wa - 9, 5], [0, 17, wa + 9, 5]);
          },
          6,
        );
      // neck flows into the shoulders
      const hx = s.head.x - s.pel.x;
      const hy = s.head.y - s.pel.y;
      const c = cos(s.ln);
      const n = sin(s.ln);
      const nx = fx * 0.3 * (back ? 0.2 : 1);
      const hp = pt(hx * c + hy * n - 4, hy * c - hx * n - 14);
      const bx = nx - ch * 0.55;
      const by = -T - 3;
      const fx2 = nx + ch * 0.36 + 8;
      const fy = -T - 4;
      const Q = (x: number, y: number): [number, number] => {
        const r = s.ha - s.ln;
        const c = cos(r);
        const n = sin(r);
        return [hp.x + 4 + x * c - y * n, hp.y + 14 + x * n + y * c];
      };
      const up = Q(-28, -34);
      const hb = Q(-28, -12);
      const hf = [hp.x + 21, hp.y + 8];
      const nk = new Path2D();
      nk.moveTo(bx, by);
      nk.quadraticCurveTo(hb[0] - 3, -T - 18, hb[0], hb[1]);
      nk.lineTo(up[0], up[1]);
      nk.lineTo(hp.x + 20, hp.y - 30);
      nk.lineTo(hf[0], hf[1]);
      nk.quadraticCurveTo(hf[0] + 1, -T - 12, fx2, fy);
      nk.quadraticCurveTo(nx + 22, -T + 10, lerp(nx, fx, 0.5) + 2, -T + 17);
      nk.quadraticCurveTo(nx - 20, -T + 8, bx, by);
      nk.closePath();
      g.fillStyle = KSK.mid;
      g.fill(nk);
      g.save();
      g.clip(nk);
      this.poly(
        KSK.lo,
        [bx - 8, by + 4],
        [hb[0] - 4, -T - 16, hb[0] - 4, hb[1] - 4],
        [up[0] - 4, up[1] - 4],
        [up[0] + 8, up[1] - 4],
        [hb[0] + 8, -T - 8, bx + 22, by + 12],
      );
      if (!back)
        this.poly(
          KSK.lo,
          [hp.x - 26, hp.y - 6],
          [hp.x + 32, hp.y - 6],
          [hp.x + 32, hp.y + 13],
          [hp.x + 4, hp.y + 20, hp.x - 26, hp.y + 4],
        );
      g.restore();
      if (!back) this.line(KSK.lo, 2.4, [hp.x + 2, hp.y + 20], [nx + 8, -T + 2, nx + 12, -T + 12]);
      this.line(INK, 6.5, [bx - 3, by + 1], [hb[0] - 3, -T - 18, hb[0], hb[1]], up);
      this.line(INK, 6.5, [hf[0], hf[1]], [hf[0] + 1, -T - 12, fx2 + 3, fy + 1]);
      if (!back) {
        // signet ring on a thin chain
        const X = fx * 0.72 + 2;
        const Y = -C + 26;
        this.line(INK, 4.6, [hb[0] + 12, -T - 9], [X - 20, -C + 8, X, Y]);
        this.line(INK, 4.6, [hf[0] - 2, -T - 8], [X + 12, -C + 4, X, Y]);
        this.line(GOLD, 2.2, [hb[0] + 12, -T - 9], [X - 20, -C + 8, X, Y]);
        this.line(GOLD, 2.2, [hf[0] - 2, -T - 8], [X + 12, -C + 4, X, Y]);
        g.lineWidth = 8.5;
        g.strokeStyle = INK;
        g.beginPath();
        g.ellipse(X, Y + 10, 9.5, 10.5, 0, 0, TAU);
        g.stroke();
        g.lineWidth = 4.2;
        g.strokeStyle = GOLD;
        g.stroke();
        for (const [a, b, c] of [
          [10, 7.5, INK],
          [7.6, 5.2, GOLD],
          [4.4, 2.8, '#8c1a22'],
        ] as const) {
          g.fillStyle = c;
          g.beginPath();
          g.ellipse(X, Y + 21, a, b, 0, 0, TAU);
          g.fill();
        }
      }
    });
  }

  /* Silver hair: a loose mass down to the shoulder blades that lags behind the head */
  private mane(s: Solved) {
    const g = this.g;
    const c = cos(s.ha);
    const n = sin(s.ha);
    const R = (x: number, y: number) => pt(s.head.x + x * c - y * n, s.head.y + x * n + y * c);
    const a = R(-16, -66);
    const b = R(-36, -34);
    const p: Pt[] = [a, b];
    const N = 8;

    if (Math.hypot(this.lag.x - b.x, this.lag.y - b.y) > 170) this.lag = b;
    this.lag = mix(this.lag, b, 1 - Math.exp(-clamp(s.time - this.seen, 0, 0.1) * 10.46));
    this.seen = s.time;

    const dx = clamp((this.lag.x - b.x) * 0.9, -80, 80);
    const dy = clamp((this.lag.y - b.y) * 0.9, -90, 90);
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      p.push(
        pt(
          b.x - 4 * t - 22 * sin(t * 2.2) * 0.5 + dx * t * t + sin(s.time * 2.3 - i * 0.5) * 5 * t,
          b.y + t * 122 * (1 - Math.min(0.6, Math.hypot(dx, dy) / 190)) + dy * t,
        ),
      );
    }
    const W = [30, 33, 37, 39, 39, 37, 33, 27, 18, 6];
    const nr = (i: number) => {
      const q = p[Math.max(0, i - 1)];
      const r = p[Math.min(N + 1, i + 1)];
      const l = Math.hypot(r.x - q.x, r.y - q.y) || 1;
      return pt(-(r.y - q.y) / l, (r.x - q.x) / l);
    };
    const S = (i: number, f: number): [number, number] => {
      const m = nr(i);
      return [p[i].x + m.x * W[i] * f, p[i].y + m.y * W[i] * f];
    };
    const o = new Path2D();
    const edge = (f: number, d: number) => {
      for (let j = 0; j < p.length - 1; j++) {
        const i = d > 0 ? j : p.length - 1 - j;
        const q = S(i, f);
        const v = S(i + d, f);
        o.quadraticCurveTo(...q, (q[0] + v[0]) / 2, (q[1] + v[1]) / 2);
      }
    };
    o.moveTo(...S(0, 0));
    edge(1, 1);
    o.lineTo(p[N + 1].x - 4, p[N + 1].y + 10);
    edge(-1, -1);
    o.closePath();
    const st = (f: number, w: number, col: string) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      for (let i = 0; i < p.length; i++) g.lineTo(...S(i, f));
      g.stroke();
    };
    this.hair = o;
    this.shape(o, SIL, () => {
      st(-0.1, 50, SIL.mid);
      st(-0.6, 8, SIL.hi);
      st(0.66, 2.6, '#6c7187');
      st(0.34, 2.6, '#7d8297');
      st(0, 2.4, '#7d8297');
      st(-0.34, 2.4, '#7d8297');
    });
  }

  /* No outline between the swept hair and the loose hair at the back */
  private hairJoin(s: Solved) {
    const g = this.g; // no outline between the swept hair and the loose hair at the back
    g.save();
    g.clip(this.hair);
    this.at(s.head, s.ha, () => {
      for (const [c, w, d] of [
        [SIL.mid, 15, 'M-33,-95 C-46,-80 -48,-50 -36,-14'],
        ['#7d8297', 2, 'M-28,-76 C-38,-62 -44,-44 -46,-16'],
        ['#7d8297', 2, 'M-20,-56 C-30,-44 -36,-28 -38,-6'],
        [SIL.hi, 4, 'M-36,-82 C-44,-68 -50,-50 -54,-26'],
      ] as const)
        this.mark(c, w, d);
    });
    g.restore();
  }

  /* Side profile when the back turns to the viewer */
  private profile(s: Solved) {
    const g = this.g; // side profile when the back turns to the viewer
    this.at(s.head, s.ha, () => {
      const F = this.fill;
      const L = this.mark;
      const BR = '#8a4f3e';
      this.shape(
        new Path2D(
          'M33,-78 C36,-69 37,-61 36,-54 C36,-50 33,-48 34,-45 C37,-41 43,-36 46,-31 C48,-26 42,-25 37,-25 C37,-23 42,-21 42,-18 C41,-16 38,-15 37,-14 C41,-13 41,-9 37,-7 C36,-5 38,-2 38,2 C38,8 32,11 25,10 C15,9 5,4 -3,-4 C-7,-9 -9,-14 -10,-19 L-25,-24 C-40,-38 -44,-56 -41,-70 C-35,-107 20,-114 33,-78 Z',
        ),
        KSK,
        () => {
          F(KSK.mid, 'M-50,-116 L60,-116 L60,20 L-50,20 Z');
          F(KSK.lo + 'b0', 'M-34,-26 L-10,-24 C-4,-14 4,-6 14,-2 C22,1 30,2 40,2 L40,16 L-34,16 Z');
          F('#5b5e6e', 'M-12,-25 L-4,-25 C0,-16 8,-9 18,-8 C21,-14 28,-17 37,-17 L44,-17 L44,18 L-14,18 Z');
          F(KSK.mid, 'M26,-13 C30,-16 36,-16 40,-15 L40,-7 L34,-6 C30,-7 27,-9 26,-13 Z');
          F(KSK.hi, 'M12,-34 C18,-29 26,-28 31,-32 C28,-37 20,-39 12,-34 Z');
          F(KSK.hi, 'M35,-44 C38,-40 42,-36 44,-32 C41,-32 37,-36 34,-41 Z');
          F(SIL.mid, 'M36,-82 C22,-78 12,-68 8,-52 L-2,-50 L-9,-28 L-14,-18 L-60,-14 L-60,-120 L36,-120 Z');
          F(SIL.hi, 'M28,-90 C8,-94 -16,-84 -28,-62 C-28,-84 -8,-100 12,-98 C20,-97 26,-94 28,-90 Z');
          for (const d of ['M30,-84 Q2,-82 -20,-50', 'M26,-94 Q-14,-92 -34,-54', 'M14,-72 Q-6,-62 -24,-34'])
            L('#7d8297', 2, d);
        },
        6,
      );
      F('#fbf0e0', 'M19,-43 C23,-47 29,-47 32,-45 C32,-42 31,-40 29,-39.500 C25,-39 21,-40.500 19,-43 Z');
      g.fillStyle = '#1d3140';
      g.beginPath();
      g.ellipse(29, -43, 2.4, 3.2, 0, 0, TAU);
      g.fill();
      L(INK, 2.6, 'M17,-42.500 C22,-48.500 29,-48.500 33,-46');
      F('#4b4e5e', 'M15,-50 C21,-56.500 29,-57 36,-53.500 L35,-49.500 C29,-52.500 22,-52 16,-47.500 Z');
      L(BR, 1.9, 'M36,-31 C33.500,-30.500 33.500,-26.500 36.500,-25.800');
      L('#6a2c20', 2.3, 'M28,-13 C32,-15.500 35,-15.500 38,-14.500');
      F(KSK.mid, 'M5,-50 C0,-57 -11,-55 -10.500,-44 C-10,-35 -6,-27 -1,-26 C4,-26 5,-30 8,-34 L10,-44 Z');
      F(KSK.hi, 'M2,-52 C-4,-55 -9,-51 -8.500,-44 C-7,-49 -3,-51 2,-50 Z');
      L(BR, 2.1, 'M4,-51 C-1,-57 -11.500,-55 -11,-44 C-10.500,-34 -6,-26 -1,-25.500 C2,-25.500 3,-28 4,-30');
      L(BR, 1.6, 'M1,-47 C-5,-50 -7.500,-44 -4,-37.500 C-2,-39 0,-37 -2,-32');
    });
  }

  private head(s: Solved) {
    const g = this.g;
    const pain = this.pain;
    if (s.p.yaw > 1.75) {
      this.profile(s);
      return;
    }
    this.at(s.head, s.ha, () => {
      const F = this.fill;
      const L = this.mark;
      const BR = '#8a4f3e';
      const W2 = '#b0745c';
      const BW = '#3a3c4a';
      // head as one shape: silver hair swept straight back, hollow cheeks, strong jaw
      this.shape(
        new Path2D(
          'M40,-64 C44,-84 34,-103 9,-106 C-18,-108 -40,-94 -43,-67 C-44,-50 -40,-34 -32,-22 L-15,-16 C-13,-8 -7,0 2,6 C10,13 18,17 27,17 C36,17 41,9 42,-1 C44,-10 44,-19 43,-27 C45,-34 43,-39 40,-44 C42,-50 42,-57 40,-64 Z',
        ),
        KSK,
        () => {
          F(KSK.mid, 'M-50,-112 L60,-112 L60,26 L-50,26 Z');
          F(KSK.lo + 'a0', 'M-38,-26 L-15,-24 C-10,-9 -2,0 9,7 C18,12 28,13 42,8 L42,26 L-38,26 Z');
          F(KSK.lo + '90', 'M2,-26 C9,-18 12,-8 12,2 C4,-3 -3,-12 -6,-22 Z');
          F(KSK.lo + '80', 'M39,-24 C36,-18 36,-10 38,-4 L48,-6 L48,-26 Z');
          F(
            '#5b5e6e',
            'M-16,-26 L-8,-24 C-4,-15 3,-9 11,-7 C15,-13 23,-16 29,-15 C35,-16 40,-13 41,-9 L48,-8 L48,24 L-10,24 Z',
          );
          F(KSK.mid, 'M17,-10 C22,-12.500 33,-13 39,-11 L38,-5 C34,-2 23,-2 18,-5 Z');
          F('#7d8193', 'M16,8 C22,3 33,3 37,7 C33,13 22,14 16,8 Z');
          F(KSK.hi, 'M15,-76 C24,-79 33,-77 38,-70 L37,-59 C29,-63 21,-64 13,-61 Z');
          F(KSK.hi, 'M4,-34 C11,-27 19,-26 24,-31 C21,-38 11,-40 4,-34 Z');
          F(KSK.hi, 'M36,-37 C41,-36 44,-32 42,-27 C38,-28 36,-32 36,-37 Z');
          F(
            SIL.mid,
            'M60,-66 L41,-66 C39,-74 35,-80 28,-85 C22,-78 12,-74 3,-66 C-2,-58 -3,-48 -2,-36 L-7,-42 L-12,-26 L-16,-15 L-54,-12 L-54,-122 L60,-122 Z',
          );
          F(
            SIL.hi,
            'M28,-92 C6,-94 -14,-84 -27,-60 C-29,-80 -12,-99 12,-101 C24,-101 34,-96 39,-85 C35,-89 32,-91 28,-92 Z',
          );
          for (const d of [
            'M26,-87 Q4,-84 -14,-58',
            'M24,-95 Q-8,-93 -28,-60',
            'M14,-102 Q-20,-98 -37,-66',
            'M1,-64 Q-16,-54 -28,-34',
            'M30,-88 Q37,-82 41,-72',
          ])
            L('#7d8297', 2, d);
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
          F('#fbf3ec', d);
          g.fillStyle = '#5d8fae';
          g.beginPath();
          g.arc(x, y, q + 0.5, 0, TAU);
          g.fill();
          g.fillStyle = '#14202a';
          g.beginPath();
          g.arc(x, y, q * 0.55, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1.1, y - 1.2, 0.9, 0, TAU);
          g.fill();
          g.restore();
        };
        eye('M7,-42.500 C11,-46.500 18,-46 22.500,-41 C18,-38.500 11,-39 7,-42.500 Z', 16, -42.4, 3.1);
        eye(
          'M30.500,-41 C33,-45.500 37.500,-46 40,-42.500 C38,-39 33.500,-38.500 30.500,-41 Z',
          35.5,
          -42.4,
          2.8,
        );
        L(INK, 2.8, 'M6,-43 C10,-47.500 18.500,-47 23,-41');
        L(INK, 2.6, 'M30,-41 C32.500,-46.500 38,-47 41,-43');
        L(W2, 1.4, 'M9,-37 C14,-35 18,-35.500 21,-37.500');
        L('#6a2c20', 2.5, 'M18,-8 C22,-9.500 26,-9.800 28.500,-9 C31,-9.800 34,-10.500 38,-11.500');
      }
      F(BW, 'M1,-52 C8,-60 18,-59 27,-49 L25,-43.500 C17,-50 9,-50 2,-46.500 Z');
      F(BW, 'M29,-48.500 C33,-58 40,-60 45,-54 L43.500,-48.500 C39,-51 34.500,-49.500 31,-43.500 Z');
      for (const d of ['M17,-64 C15,-58 15,-54 14,-49', 'M13,-37 C12,-33 12,-29 11,-25']) {
        L('#9c5245', 4, d);
        L('#ffe3d2', 1.8, d);
      } // old scar through the brow and the cheek
      F(
        KSK.lo + '80',
        'M25,-45 C24,-38 21.500,-33 19.500,-29 C21,-25 26,-24.500 28,-25 C26,-31 27,-37 26.500,-44 Z',
      );
      F(KSK.hi, 'M28,-44 C28,-38 31.500,-33 32,-30 C31,-28 29,-28.500 28,-30 C27,-35 27,-40 27,-44 Z');
      L(BR, 1.9, 'M28.500,-43 C29,-38 33,-33 34.500,-29.500 C35.500,-26 33,-24.800 30.500,-25.200');
      L(BR, 1.8, 'M21,-30.500 C18,-28 18.500,-24.800 22,-24.400 C24.500,-25.400 28,-24.200 30.500,-25.200');
      // ear grows from the cheek
      F(KSK.mid, 'M-2,-49 C-7,-57 -18,-55 -17.500,-44 C-17,-35 -13,-27 -8,-26 C-3,-25 -2,-30 1,-35 L3,-44 Z');
      F(KSK.hi, 'M-5,-51 C-11,-55 -16,-51 -15.500,-44 C-14,-49 -10,-51 -5,-50 Z');
      L(
        BR,
        2.1,
        'M-3,-50 C-8,-57 -18.500,-55 -18,-44 C-17.500,-35 -13,-26 -8,-25.500 C-5,-25.500 -4,-28 -3,-31',
      );
      L(BR, 1.6, 'M-6,-47 C-12,-49 -14,-43 -10,-38');
    });
  }

  /* Arc of the round kicks and the uppercut */
  drawTrail(g: Ctx, s: Solved) {
    // arc of the head kick and the uppercut
    const m = this.move;
    const t = this.mt;
    if ((m === 'high' || m === 'round') && t > 0.26 && t < 0.5) {
      const k = (t - 0.26) / 0.24;
      const c = s.nh;
      const e = s.na;
      const R = Math.hypot(e.x - c.x, e.y - c.y) + 34;
      const a = Math.atan2(e.y - c.y, e.x - c.x);
      const b = 1.8 * (1 - k * 0.5);
      const q = new Path2D();
      q.ellipse(c.x, c.y, R, R * 0.34, a + 0.06, 0.05, b);
      q.ellipse(c.x - 8, c.y - 3, R - 34, Math.max(3, R * 0.34 - 20), a + 0.06, b, 0.08, true);
      q.closePath();
      g.globalAlpha = 0.75 * (1 - k);
      g.fillStyle = '#fff4dd';
      g.fill(q);
      g.globalAlpha = 1;
    }
    if (m === 'combo' && t > 0.53 && t < 0.74) {
      const k = (t - 0.53) / 0.21;
      const w = s.fw;
      const q = new Path2D();
      q.moveTo(w.x + 30, w.y - 10);
      q.quadraticCurveTo(w.x + 50, w.y + 90, w.x - 60, w.y + 150 * (1 - k * 0.4));
      q.quadraticCurveTo(w.x + 20, w.y + 84, w.x + 4, w.y - 4);
      g.globalAlpha = 0.7 * (1 - k);
      g.fillStyle = '#fff4dd';
      g.fill(q);
      g.globalAlpha = 1;
    }
  }

  /* ---------- Arm bar from the front ---------- */
  /* Front view of the head, origin at the chin line */
  private faceFront() {
    const g = this.g; // front view of the head, origin at the chin line
    const F = this.fill;
    const L = this.mark;
    const two = (q: (m: number) => void) => {
      for (const m of [-1, 1]) {
        g.save();
        g.scale(m, 1);
        q(m);
        g.restore();
      }
    };
    const BR = '#8a4f3e';
    const W2 = '#b0745c';
    const BW = '#3a3c4a';
    this.shape(
      new Path2D(
        'M0,-112 C-34,-112 -52,-88 -54,-54 C-56,-26 -62,-4 -52,16 C-40,22 -30,12 -26,0 L26,0 C30,12 40,22 52,16 C62,-4 56,-26 54,-54 C52,-88 34,-112 0,-112 Z',
      ),
      SIL,
      () => {
        F(SIL.mid, 'M-44,-110 L60,-110 L60,0 L40,24 L-44,-8 Z');
        two(() => {
          L('#7d8297', 2, 'M46,-62 C49,-36 52,-16 46,10');
          L('#7d8297', 2, 'M40,-50 C43,-30 44,-14 38,4');
        });
      },
    );
    two(() => {
      this.shape(
        new Path2D('M35,-52 C43,-60 48,-54 46,-43 C45,-34 41,-26 35,-26 Z'),
        KSK,
        () => F(KSK.mid, 'M32,-60 L48,-60 L46,-36 L34,-30 Z'),
        6,
      );
      L(BR, 2, 'M38,-48 C42,-51 43,-44 39,-38');
    });
    this.shape(
      new Path2D(
        'M0,19 C12,19 22,13 28,1 C35,-12 39,-30 39,-50 C40,-82 30,-104 0,-106 C-30,-104 -40,-82 -39,-50 C-39,-30 -35,-12 -28,1 C-22,13 -12,19 0,19 Z',
      ),
      KSK,
      () => {
        F(KSK.mid, 'M-60,-112 L60,-112 L60,26 L-60,26 Z');
        F(KSK.hi, 'M-20,-71 L20,-71 L15,-61 L-15,-61 Z');
        two(() => {
          F(KSK.hi, 'M12,-33 C18,-27 25,-28 30,-33 C26,-38 17,-38 12,-33 Z');
          F(KSK.lo + '80', 'M38,-32 C30,-24 24,-18 22,-10 L40,-4 Z');
        });
        F(
          '#5b5e6e',
          'M-42,-30 L-36,-30 C-33,-18 -24,-14 -14,-16 C-6,-19 6,-19 14,-16 C24,-14 33,-18 36,-30 L42,-30 L42,26 L-42,26 Z',
        );
        F(KSK.mid, 'M-13,-10 C-6,-13 6,-13 13,-10 C10,-3 -10,-3 -13,-10 Z');
        F('#7d8193', 'M-12,6 C-5,2 5,2 12,6 C10,15 -10,15 -12,6 Z');
        F(
          SIL.mid,
          'M-60,-44 L-38,-44 C-37,-60 -30,-72 -18,-79 C-8,-84 8,-84 18,-79 C30,-72 37,-60 38,-44 L60,-44 L60,-124 L-60,-124 Z',
        );
        F(SIL.hi, 'M-26,-90 C-14,-100 6,-102 20,-96 C10,-94 -6,-92 -16,-82 Z');
        two(() => {
          for (const d of [
            'M6,-83 C10,-92 12,-98 12,-106',
            'M18,-79 C26,-86 28,-94 27,-102',
            'M29,-70 C36,-76 38,-84 38,-90',
          ])
            L('#7d8297', 2, d);
        });
      },
      6,
    );
    two((m) => {
      {
        const e = 'M6.500,-41 C11,-47 20,-47.500 27,-43.500 C23,-37 12,-36.500 6.500,-41 Z';
        g.save();
        g.clip(new Path2D(e));
        F('#fbf3ec', e);
        g.fillStyle = '#5d8fae';
        g.beginPath();
        g.arc(16.5, -42, 3.7, 0, TAU);
        g.fill();
        g.fillStyle = '#14202a';
        g.beginPath();
        g.arc(16.5, -42, 1.8, 0, TAU);
        g.fill();
        g.restore();
        L(INK, 2.9, 'M6,-41 C11,-48 20,-48.500 28,-44');
      }
      F(BW, 'M4,-47 C12,-57 24,-60 32,-52 L30.500,-47 C22,-52.500 13,-50.500 5,-42.500 Z');
      if (m > 0)
        for (const d of ['M21,-66 C19,-60 19,-54 18,-49', 'M17,-36 C16,-31 16,-27 14,-22']) {
          L('#9c5245', 4, d);
          L('#ffe3d2', 1.8, d);
        }
      L(BR, 1.9, 'M3,-22 C7,-20 9,-23 8,-27');
    });
    F(KSK.hi, 'M-3,-42 L3,-42 L4,-27 L-4,-27 Z');
    L('#6a2c20', 2.6, 'M-12,-7.500 C-5,-9.500 5,-9.500 12,-7.500');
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

  /* Bare torso and waistband, foreshortened when leaning back */
  private frontBody(k: ArmBar) {
    const g = this.g; // bare torso and waistband, foreshortened when leaning back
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
      this.chest = t;
      this.shape(t, KSK, () => {
        this.poly(KSK.mid, [-62, 40], [-76, Y(1.1)], [90, Y(1.1)], [66, Y(0.5)], [52, 40]);
        this.poly(KSK.hi, [8, Y(0.94)], [40, Y(0.98), 62, Y(0.84)], [50, Y(0.66)], [26, Y(0.62), 8, Y(0.7)]);
        for (const m of [-1, 1]) this.line(KSK.lo, 3.4, [m * 3, Y(0.6)], [m * 34, Y(0.5), m * 62, Y(0.66)]);
        this.line(KSK.lo, 3, [0, Y(0.95)], [1, Y(0.6), 0, -32]);
        for (const q of [0.42, 0.28])
          for (const m of [-1, 1])
            this.line(KSK.lo, 2.6, [m * 5, Y(q)], [m * 16, Y(q) + 4, m * 26, Y(q) - 3]);
      });
      // the seat of the shorts below the waistband
      g.save();
      g.clip(t);
      g.fillStyle = SHO.mid;
      g.fillRect(-80, -14, 160, 60);
      g.restore();
      this.shape(
        new Path2D('M-54,-30 Q0,-20 54,-30 L54,-4 Q0,6 -54,-4 Z'),
        { lo: VIOLO },
        () => {
          this.line(VIO, 14, [-60, -17], [0, -7, 60, -17]);
          this.line(GOLD, 4, [-60, -27], [0, -17, 60, -27]);
          this.line(GOLDLO, 4, [-60, -7], [0, 3, 60, -7]);
        },
        6,
      );
    });
  }

  /* Both hands hold RaitoZ's wrist against the chest */
  private frontArms(k: ArmBar) {
    const g = this.g; // both hands hold RaitoZ's wrist against the chest
    const y = -102 - lerp(150, 92, k.f) * 0.76 - 10 * k.e;
    const w = wristAt(k);
    for (const m of [1, -1]) {
      g.save();
      g.translate(k.x, 0);
      g.scale(m, 1);
      const s = pt(-68, y);
      const h = pt(-20, w.y + (m > 0 ? 18 : 34));
      const e = pt(-90, h.y + lerp(26, 4, k.f));
      this.arm(s, e, h, false, false, m > 0);
      g.restore();
    }
    const c = new Path2D();
    c.addPath(this.chest, new DOMMatrix().translate(k.x, -102 - 10 * k.e));
    g.save();
    g.clip(c);
    g.lineCap = 'round';
    g.lineWidth = 11;
    g.strokeStyle = KSK.mid; // the shoulder flows into the chest
    for (const m of [1, -1]) {
      g.save();
      g.translate(k.x, y);
      g.scale(m, 1);
      g.beginPath();
      g.arc(-68, 0, 36, -1.75, -0.02);
      g.stroke();
      g.restore();
    }
    g.restore();
  }

  /* Thigh over RaitoZ, shin and sole towards the viewer. m = 1 or -1: which leg. */
  private frontLeg(k: ArmBar, m: number) {
    const g = this.g;
    const y = -102 - 10 * k.e;
    const a = pt(k.x + m * lerp(54, 76, k.f), lerp(-50, -40, k.f));
    // he sits with his legs towards the viewer, so the whole opening of the leg of the shorts shows
    const o = pt(k.x + m * lerp(52, 72, k.f), y - lerp(22, 2, k.f));
    const ring = (rx: number, ry: number) => {
      const r = new Path2D();
      r.ellipse(o.x, o.y, rx, ry, m * 0.12, 0, TAU);
      return r;
    };
    // cloth from the seat to the opening
    this.limb(
      [
        [pt(k.x + m * 30, y + 4), 36],
        [pt(o.x - m * 4, o.y - 2), 43],
      ],
      SHO,
    );
    this.shape(
      ring(46, 42),
      SHO,
      () => {
        g.fillStyle = SHO.mid;
        g.fill(ring(46, 42));
        this.poly(
          VIO,
          [o.x + m * 24, o.y - 50],
          [o.x + m * 60, o.y - 50],
          [o.x + m * 60, o.y + 8],
          [o.x + m * 30, o.y],
        );
      },
      6,
    );
    for (const [c, w] of [
      [GOLDLO, 8],
      [GOLD, 4.5],
    ] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke(ring(38, 34));
    }
    g.fillStyle = '#08070b'; // inside of the leg of the shorts
    g.fill(ring(34, 30));
    // the thigh comes out of the opening towards the viewer, then the knee and the shin
    const n = pt(o.x + m * 1, o.y + 7);
    this.limb(
      [
        [n, 24],
        [mix(n, a, 0.5), 23],
        [pt(a.x, a.y + 6), 16],
      ],
      KSK,
    );
    this.line(KSK.lo, 2.4, [n.x - 11, n.y + 9], [n.x, n.y + 17, n.x + 11, n.y + 9]);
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
    const g = this.g; // hips and back behind RaitoZ
    const y = lerp(-160, -124, k.d);
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(k.x, -50, 130, 30, 0, 0, TAU);
    g.fill();
    for (const m of [-1, 1]) {
      const h = pt(k.x + m * 34, y - 34);
      const n = pt(k.x + m * 74, -62);
      this.limb(
        [
          [h, 34],
          [n, 27],
        ],
        KSKF,
      );
      this.limb(
        [
          [h, 38],
          [mix(h, n, 0.62), 37, 1],
        ],
        SHOF,
      );
    }
    const t = new Path2D();
    t.moveTo(k.x - 84, y + 34);
    t.bezierCurveTo(k.x - 96, y - 26, k.x - 62, y - 66, k.x - 44, y - 76);
    t.quadraticCurveTo(k.x, y - 92, k.x + 44, y - 76);
    t.bezierCurveTo(k.x + 62, y - 66, k.x + 96, y - 26, k.x + 84, y + 34);
    t.closePath();
    this.shape(t, KSK, () => {
      g.fillStyle = KSK.mid;
      g.fillRect(k.x - 60, y - 100, 160, 140);
      this.poly(KSK.hi, [k.x - 84, y - 14], [k.x - 58, y - 54], [k.x - 46, y - 50], [k.x - 66, y - 8]);
      this.line(KSK.lo, 3, [k.x, y - 70], [k.x + 3, y - 30, k.x, y + 10]);
    });
    this.shape(
      new Path2D(
        `M${k.x - 60},${y - 62} Q${k.x},${y - 84} ${k.x + 60},${y - 62} L${k.x + 66},${y - 44} Q${k.x},${y - 64} ${k.x - 66},${y - 44} Z`,
      ),
      { lo: VIOLO },
      () => {
        this.line(VIO, 10, [k.x - 62, y - 52], [k.x, y - 73, k.x + 62, y - 52]);
        this.line(GOLD, 3, [k.x - 60, y - 58], [k.x, y - 80, k.x + 60, y - 58]);
      },
      6,
    );
  }

  /* Chest, head and the other arm on top of RaitoZ */
  private lyingTop(k: KeyLock) {
    const g = this.g;
    const y = lerp(-160, -124, k.d);
    const { sl, el, h2, U1 } = figureFour(k, this.pinned);
    this.arm(sl, el, U1, false, false, true);
    this.at(h2, Math.PI - 0.1, () => this.fist(pt(-20, 0), 0, GLV, false)); // the other hand closes on his own wrist
    const t = new Path2D();
    t.moveTo(k.x - 70, y - 28);
    t.quadraticCurveTo(k.x, y - 52, k.x + 70, y - 28);
    t.quadraticCurveTo(k.x + 74, y + 20, k.x + 40, y + 34);
    t.lineTo(k.x - 40, y + 34);
    t.quadraticCurveTo(k.x - 74, y + 20, k.x - 70, y - 28);
    t.closePath();
    g.fillStyle = KSK.mid;
    g.fill(t);
    for (const m of [-1, 1])
      this.line(KSK.lo, 3, [k.x + m * 30, y - 22], [k.x + m * 46, y - 4, k.x + m * 44, y + 24]);
    this.at(pt(k.x - 4, y + 2 + 4 * k.e), -0.06, () => this.faceFront(), 1.02, 0.94);
  }

  /* Triangle: the far shin over RaitoZ's nape towards the viewer, the ankle in the bend of the near knee */
  private lockedShin(s: Solved) {
    // far shin over RaitoZ's nape towards the viewer, ankle in the bend of the near knee
    const a = mix(s.nk, s.na, 0.34);
    a.y += 30;
    const k = s.fk;
    this.limb(
      [
        [k, 25],
        [mix(k, a, 0.3), 28],
        [mix(k, a, 0.7), 18],
        [a, 14],
      ],
      KSK,
    );
    this.foot(a, 0.75, 0.86, KSK);
    this.ankle(k, a, 14, KSK);
  }

  /* ---------- Whole figure ---------- */
  /* The hands are open only when they grab */
  private isOpen(s: Solved) {
    return s.p.gl > 0.3 || (s.p.gh > 0.3 && s.p.gt <= 0.5);
  }

  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, true, this.isOpen(s));
  }

  private nearArm(s: Solved) {
    this.arm(s.ns, s.ne, s.nw, false, this.isOpen(s));
    this.join(s);
  }

  protected forearm(s: Solved) {
    const { ne: e, nw: w } = s;
    this.limb(
      [
        [e, 22],
        [mix(e, w, 0.28), 26],
        [mix(e, w, 0.75), 18],
        [w, 14],
      ],
      KSK,
    );
    this.tattoo(s.ns, e, w);
    this.grab(w, Math.atan2(w.y - e.y, w.x - e.x), KSK, false);
    this.cuff(e, w, GLV);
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

  private farLeg(s: Solved) {
    this.leg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KSKF);
  }

  private nearLeg(s: Solved) {
    this.leg(s.nh, s.nk, s.na, s.p.na, s.p.nl, KSK, s.p.hyaw > 1.85);
    this.shorts(s, s.nh, s.nk, SHO);
  }

  /* Body and head without the near leg. The hair is in front of the body when the back turns to the viewer. */
  private upper(s: Solved) {
    this.shorts(s, s.fh, s.fk, SHOF);
    this.trunk(s);
  }

  private lowerNear(s: Solved) {
    this.shorts(s, s.fh, s.fk, SHOF);
    this.nearLeg(s);
    this.trunk(s);
  }

  private trunk(s: Solved) {
    const back = s.p.hyaw > 1.85;
    if (!back) this.mane(s);
    this.torso(s);
    if (back) this.mane(s);
    this.head(s);
    this.hairJoin(s);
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
