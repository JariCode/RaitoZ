/* Kiri, the ninja: light and sneaky, blue-grey suit, hood and mask with only the eyes showing, long red scarf, laced forearm guards
   and split-toe shoes. Smoke bomb and a strike from behind, dive kick, knife hands and slide kick. Drawn facing right, the scene mirrors the figure. */
import { INK, TAU, both, blend, cap, clamp, inn, lerp, mix, out, pt, seg, solve } from '../Fighter';
import type { Body, Ctx, Joint, Keyframe, Pose, Pt, Solved, Tones } from '../Fighter';
import { B } from '../Raito';
import { P } from '../raitoMoves';
import type { Hurt, Zone } from '../raitoMoves';
import { Rival } from '../Rival';
import type { Exchange, Puff, Stop } from '../Rival';
import { bomb, smoke } from '../../smoke';

const sin = Math.sin;
const cos = Math.cos;
const GAP = 400; // distance between the fighters

/* ---------- Colours: near side and far side ---------- */
const KGI: Tones = { lo: '#1d2c42', mid: '#3b5877', hi: '#7fa3c2' }; // suit
const KGIF: Tones = { lo: '#16202f', mid: '#293e56', hi: '#45617e' };
const DK: Tones = { lo: '#10131c', mid: '#252b3b', hi: '#57617c' }; // guards, shoes and sash
const DKF: Tones = { lo: '#0c0e15', mid: '#1a1f2c', hi: '#343b4f' };
const KSK: Tones = { lo: '#a9694a', mid: '#e2ae86', hi: '#f9d6b4' }; // skin
const KSKF: Tones = { lo: '#8a563d', mid: '#bd8c69', hi: '#d6a884' };
const SC: Tones = { lo: '#86141f', mid: '#cf2f38', hi: '#f5776c' }; // scarf
const SCF: Tones = { lo: '#5f0e18', mid: '#98202b', hi: '#b9413f' };

/* ---------- Measurements, poses and moves ---------- */
const KB: Body = {
  sw: 64,
  sd: 46,
  hw: 30,
  torso: 160,
  chest: 137,
  thigh: 133,
  shin: 129,
  upper: 95,
  fore: 91,
};

/* Low side-on stance. Hands: on, of = near and far knife hand, otherwise fists. */
const LOW: Pose = P({
  px: -16,
  py: -224,
  lean: 0.16,
  yaw: 1,
  hyaw: 0.9,
  head: -0.02,
  nhx: 52,
  nhy: 54,
  fhx: 150,
  fhy: -6,
  nax: -124,
  nay: -32,
  na: 0.24,
  nl: 1,
  fax: 94,
  fay: -25,
  fa: 0,
  fl: 1,
  on: 1,
  of: 1,
});
const pose = (o: Partial<Pose>): Pose => ({ ...LOW, ...o });
/* Smoke bomb: raises the ball and throws it at the feet */
const THROW_UP: Pose = pose({
  px: -22,
  py: -212,
  lean: -0.04,
  yaw: 0.6,
  nhx: -50,
  nhy: -116,
  fhx: 130,
  fhy: 10,
  on: 0,
});
const THROW_DOWN: Pose = pose({
  px: 10,
  py: -172,
  lean: 0.44,
  yaw: 1.3,
  head: -0.14,
  nhx: 112,
  nhy: 104,
  fhx: 60,
  fhy: 50,
  on: 0,
});
const CROUCHED: Pose = pose({ px: 0, py: -156, lean: 0.34, head: -0.1, nhx: 60, nhy: 80, fhx: 96, fhy: 20 });
/* Rises from the smoke and strikes the neck */
const RISING: Pose = pose({ px: -10, py: -150, lean: 0.34, head: -0.12, nhx: 40, nhy: 70, fhx: 96, fhy: 50 });
const ARM_UP: Pose = pose({
  px: 20,
  py: -226,
  lean: 0,
  yaw: 0.5,
  hyaw: 0.8,
  nhx: -20,
  nhy: -150,
  fhx: 128,
  fhy: -10,
  nax: -96,
  fax: 98,
});
const NECK_HIT: Pose = pose({
  px: 62,
  py: -216,
  lean: 0.24,
  yaw: 1.5,
  hyaw: 1.1,
  head: -0.06,
  nhx: 180,
  nhy: -34,
  fhx: 50,
  fhy: 30,
  nax: -70,
  nay: -42,
  na: 0.5,
  fax: 136,
});
/* Dive kick. In the air the feet are measured from the hip. */
const SPRING: Pose = pose({
  px: -20,
  py: -140,
  lean: 0.4,
  head: -0.2,
  nhx: -70,
  nhy: 110,
  fhx: 30,
  fhy: 120,
  nax: -90,
  fax: 70,
  on: 0,
  of: 0,
});
const fly = (px: number, py: number, n: [number, number], f: [number, number], q: Partial<Pose> = {}) =>
  pose({ px, py, nax: px + n[0], nay: py + n[1], fax: px + f[0], fay: py + f[1], ...q });
const TAKE_OFF: Pose = fly(0, -360, [-50, 236], [20, 228], {
  lean: 0.06,
  head: -0.3,
  nhx: 10,
  nhy: -176,
  fhx: 60,
  fhy: -170,
  na: 0.7,
  fa: 0.6,
});
const OUT_OF_SIGHT: Pose = fly(20, -1900, [-40, 226], [30, 180], {
  lean: 0.06,
  head: -0.3,
  nhx: 10,
  nhy: -176,
  fhx: 60,
  fhy: -170,
  na: 0.7,
  fa: 0.6,
});
const KICKING: Partial<Pose> = {
  lean: -0.18,
  yaw: 0.7,
  hyaw: 1.1,
  head: 0.2,
  nhx: -34,
  nhy: 84,
  fhx: 110,
  fhy: -40,
  na: -1.05,
  nl: 0.9,
  fa: 0.3,
  fl: 0.9,
};
const DIVE: Pose = fly(-560, -1500, [184, 190], [84, 100], KICKING);
const DIVE_HIT: Pose = fly(126, -562, [184, 190], [84, 100], KICKING);
const PUSH_OFF: Pose = fly(40, -640, [90, 110], [110, 96], {
  rot: -2.6,
  lean: 0.5,
  head: 0.3,
  nhx: 90,
  nhy: 96,
  fhx: 110,
  fhy: 80,
  on: 0,
  of: 0,
  na: 0,
  fa: 0,
});
const SOMERSAULT: Pose = fly(-36, -400, [70, 150], [100, 120], {
  rot: -5.5,
  lean: 0.4,
  head: 0.1,
  nhx: 60,
  nhy: 60,
  fhx: 110,
  fhy: 30,
  na: 0,
  fa: 0,
});
const LANDED: Pose = pose({
  px: -40,
  py: -150,
  rot: -TAU,
  lean: 0.4,
  head: -0.14,
  nhx: 30,
  nhy: 110,
  fhx: 100,
  fhy: 40,
  nax: -130,
  fax: 70,
});
/* Knife hands: neck, ribs, neck */
const WIND_UP: Pose = pose({
  px: 36,
  py: -214,
  lean: 0.06,
  yaw: 1.3,
  nhx: 60,
  nhy: 30,
  fhx: 40,
  fhy: -64,
  nax: -90,
  fax: 130,
});
const NECK_FAR: Pose = pose({
  px: 72,
  py: -218,
  lean: 0.14,
  yaw: 0.5,
  nhx: -10,
  nhy: 40,
  fhx: 236,
  fhy: -70,
  nax: -30,
  nay: -36,
  na: 0.4,
  fax: 186,
});
const RIBS: Pose = pose({
  px: 106,
  py: -204,
  lean: 0.24,
  yaw: 1.5,
  hyaw: 1.1,
  nhx: 200,
  nhy: 44,
  fhx: 70,
  fhy: 6,
  nax: -6,
  nay: -40,
  na: 0.5,
  fax: 208,
});
const NECK_AGAIN: Pose = pose({
  px: 134,
  py: -224,
  lean: 0.16,
  yaw: 0.5,
  nhx: 20,
  nhy: 50,
  fhx: 220,
  fhy: -84,
  nax: 10,
  nay: -38,
  na: 0.45,
  fax: 222,
});
/* Slide kick */
const SINK: Pose = pose({
  px: 30,
  py: -150,
  lean: 0.2,
  nhx: -40,
  nhy: 100,
  fhx: 110,
  fhy: 20,
  nax: -60,
  fax: 120,
});
const SLIDE: Pose = pose({
  px: 96,
  py: -50,
  lean: -0.62,
  yaw: 0.7,
  hyaw: 1,
  head: 0.5,
  nhx: -46,
  nhy: 116,
  fhx: 120,
  fhy: -10,
  nax: 344,
  nay: -52,
  na: -1.2,
  nl: 0.85,
  fax: 200,
  fay: -26,
  fa: 0,
  on: 1,
  of: 0,
});
const SLIDE_END: Pose = { ...SLIDE, px: 118, nax: 366, fax: 216 };
/* Vanishes from a kick, and is caught while rising */
const LEAN_BACK: Pose = pose({
  px: -50,
  py: -176,
  lean: 0.1,
  head: 0.06,
  nhx: 60,
  nhy: 110,
  fhx: 110,
  fhy: 30,
  nax: -160,
  fax: 56,
});
const CAUGHT: Pose = pose({
  px: -40,
  py: -208,
  lean: 0.4,
  head: 0.3,
  nhx: 70,
  nhy: 60,
  fhx: 112,
  fhy: 44,
  nax: -130,
  fax: 54,
  on: 0,
  of: 0,
});
const ON_KNEE: Pose = pose({
  px: -76,
  py: -128,
  lean: 0.44,
  head: 0.24,
  nhx: 50,
  nhy: 84,
  fhx: 80,
  fhy: 90,
  nax: -190,
  nay: -34,
  na: 0.6,
  fax: -10,
  on: 0,
  of: 0,
});

const THROW: Keyframe[] = [
  [0.17, THROW_UP, both],
  [0.1, THROW_DOWN, out],
  [0.2, CROUCHED, both],
];

const MOVES: Record<string, Keyframe[]> = {
  /* smoke bomb: throws it at the feet, vanishes, rises behind RaitoZ and strikes with the edge of the hand */
  smoke: [
    ...THROW,
    [0.01, RISING, both],
    [0.34, RISING, both],
    [0.17, ARM_UP, both],
    [0.08, NECK_HIT, out],
    [0.16, { ...NECK_HIT, px: 66, nhy: -20 }, both],
    [0.18, RISING, both],
    [0.01, RISING, both],
    [0.44, CROUCHED, both],
    [0.34, LOW, both],
  ],
  /* springs out of sight, comes down with the sole first and pushes off into a back somersault */
  dive: [
    [0.18, SPRING, both],
    [0.1, TAKE_OFF, inn],
    [0.2, OUT_OF_SIGHT, (t) => t],
    [0.01, DIVE, both],
    [0.16, DIVE, both],
    [0.22, DIVE_HIT, (t) => t],
    [0.09, { ...DIVE_HIT, px: 132, py: -556, nax: 314, nay: -370 }, both],
    [0.2, PUSH_OFF, out],
    [0.2, SOMERSAULT, (t) => t],
    [0.11, LANDED, inn],
    [0.12, LANDED, both],
    [0.3, { ...LOW, rot: -TAU }, both],
  ],
  /* knife hands to the neck, ribs and neck, each with the other hand */
  hands: [
    [0.12, WIND_UP, both],
    [0.08, NECK_FAR, out],
    [0.1, { ...NECK_FAR, px: 78 }, both],
    [0.08, RIBS, out],
    [0.1, { ...RIBS, px: 110 }, both],
    [0.1, NECK_AGAIN, out],
    [0.14, { ...NECK_AGAIN, px: 138 }, both],
    [0.34, LOW, both],
  ],
  /* sits down on the hip and shoots the near leg along the floor */
  slide: [
    [0.16, SINK, both],
    [0.14, SLIDE, out],
    [0.18, SLIDE_END, out],
    [0.1, SLIDE_END, both],
    [0.26, SINK, both],
    [0.3, LOW, both],
  ],
  /* vanishes from a kick */
  dodge: [
    [0.14, LEAN_BACK, both],
    [0.3, CROUCHED, both],
    [0.5, CROUCHED, both],
    [0.34, LOW, both],
  ],
  /* rises behind a RaitoZ who has guessed the place */
  guess: [
    ...THROW,
    [0.01, RISING, both],
    [0.4, RISING, both],
    [0.19, { ...ARM_UP, py: -214 }, both],
    [0.27, CROUCHED, both],
    [0.3, CROUCHED, both],
    [0.01, CROUCHED, both],
    [0.5, CROUCHED, both],
    [0.34, LOW, both],
  ],
  /* hit while rising from the smoke: drops on one knee and vanishes */
  caught: [
    [0.07, CAUGHT, out],
    [0.26, ON_KNEE, both],
    [0.22, ON_KNEE, both],
    [0.01, CROUCHED, both],
    [0.5, CROUCHED, both],
    [0.34, LOW, both],
  ],
};

/* When, how far and how high each move hits */
const EXCHANGES: Record<string, Exchange> = {
  smoke: { strikes: [{ at: 1.04, size: 70 }], high: true, does: 'stumble' },
  dive: {
    strikes: [{ at: 0.87, size: 92 }],
    reach: 332,
    above: true,
    does: 'staggered',
    dust: [
      [0.2, 0],
      [1.36, 32],
    ],
  },
  hands: {
    strikes: [
      { at: 0.2, size: 46, high: true, does: 'chopped' },
      { at: 0.38, size: 46 },
      { at: 0.57, size: 46, high: true },
    ],
    reach: 353,
    light: true,
  },
  slide: {
    strikes: [{ at: 0.29, size: 58 }],
    reach: 369,
    check: true,
    shin: true,
    does: 'tripped',
    dust: [[0.22, -140]],
  },
  dodge: { strikes: [], raito: 'kick', dodge: true },
  guess: { strikes: [], raito: 'guess' },
};

/* Ways through the smoke. Small differences in dx keep the distances of the drawings. */
const STOPS: Record<string, Stop[]> = {
  smoke: [
    { at: 0.42, where: 'home', hidden: true },
    { at: 0.64, where: 'behind' },
    { at: 1.38, where: 'behind', hidden: true },
    { at: 1.76, where: 'home' },
  ],
  dodge: [
    { at: 0.2, where: 'home', hidden: true },
    { at: 0.86, where: 'home' },
  ],
  guess: [
    { at: 0.42, where: 'home', hidden: true },
    { at: 0.64, where: 'behind', dx: 6 },
    { at: 1.56, where: 'behind', dx: 6, hidden: true },
    { at: 1.98, where: 'home' },
  ],
  caught: [
    { at: 0, where: 'same' },
    { at: 0.49, where: 'same', hidden: true },
    { at: 0.91, where: 'home' },
  ],
};
const PUFFS: Record<string, Puff[]> = {
  smoke: [
    { at: 0.28, where: 'home' },
    { at: 0.5, where: 'behind' },
    { at: 1.24, where: 'behind' },
    { at: 1.6, where: 'home' },
  ],
  dodge: [
    { at: 0.08, where: 'home', dx: -20 },
    { at: 0.7, where: 'home' },
  ],
  guess: [
    { at: 0.28, where: 'home' },
    { at: 0.5, where: 'behind', dx: 6 },
    { at: 1.42, where: 'behind', dx: 6 },
    { at: 1.82, where: 'home' },
  ],
  caught: [
    { at: 0.35, where: 'same', dx: -70 },
    { at: 0.75, where: 'home' },
  ],
};
const OPEN = 0.4; // helpless this long after appearing from the smoke, seconds
const LOW_SKY = 640; // the leap is stretched above this height
const HIGH = 1300; // height of the soles at the top of the leap in the drawings

/* Streaks of the strikes: from and until which moment, in seconds */
const TRAILS: Record<string, [number, number][]> = {
  smoke: [[0.96, 1.2]],
  hands: [
    [0.13, 0.3],
    [0.31, 0.48],
    [0.49, 0.7],
  ],
  dive: [[0.66, 0.98]],
  slide: [[0.2, 0.5]],
};

/* ---------- Introduction ---------- */
const KNEEL: Pose = pose({
  px: 0,
  py: -128,
  lean: 0.42,
  yaw: 0.8,
  head: 0.34,
  nhx: 20,
  nhy: 130,
  fhx: 96,
  fhy: 116,
  nax: -128,
  nay: -32,
  na: 0.6,
  fax: 84,
  on: 0,
  of: 0,
});
const LOOK_UP: Pose = { ...KNEEL, lean: 0.3, head: -0.14 };
const SEAL: Pose = pose({
  px: 0,
  py: -262,
  lean: 0.02,
  yaw: 0.75,
  hyaw: 0.8,
  head: 0.02,
  nhx: 78,
  nhy: 34,
  fhx: 90,
  fhy: 30,
  nax: -62,
  nay: -25,
  na: 0,
  fax: 52,
}); // palms together
const VSP: Pose = pose({ lean: 0.06, yaw: 0.8, nhx: 84, nhy: 16, fhx: 96, fhy: 12 });
const FALLS = 0.24; // falling time of the bomb
const BURST = 0.7; // the bomb hits the floor
const LEAVES = 3.7; // the second cloud
const COVERED = 0.16; // the cloud hides the figure this long after it starts
/* [start, end, pose, easing]: lifts the head, rises and puts the palms together */
const SHOW: [number, number, Pose, (t: number) => number][] = [
  [1.5, 1.72, LOOK_UP, both],
  [2, 2.3, { ...SEAL, nhx: 30, nhy: 90, fhx: 60, fhy: 92 }, both],
  [2.3, 2.46, SEAL, out],
  [3.06, 3.3, pose({ px: 0, nax: -108, fax: 110 }), both],
];

/* Middle of the neck, where the scarf is */
const neckAt = (s: Solved) => {
  const m = mix(s.neck, s.head, 0.5);
  return pt(m.x, m.y + 4);
};

export class Kiri extends Rival {
  readonly exchanges = EXCHANGES;
  readonly versusPose = VSP;
  readonly colors = ['#dcfff4', '#5fc9b6', '#1f6b6c', '#0e464a80'] as const;
  readonly shadowed = false;
  protected readonly stops = STOPS;
  protected readonly clouds = PUFFS;
  private chest = new Path2D(); // outline of the jacket, the shoulder is joined to it
  private lag = pt(0, 0); // the scarf follows the neck a little behind
  private seen = 0; // when the scarf was last drawn
  private clock = 0;
  private calm = 1; // how much the hands float, 0–1

  constructor() {
    super(KB, LOW, MOVES, GAP);
  }

  solveAt(p: Pose, time: number, idle = 1): Solved {
    return { ...solve(KB, p, time + 2, idle), time };
  }

  /* The hands float slowly while waiting. On a tall screen the leap is higher, so that it still goes out of sight. */
  protected posture(p: Pose, dt: number): Pose {
    this.clock += dt;
    this.calm = clamp(this.calm + (this.move || this.stride ? -dt : dt) * 8);
    const w = sin(this.clock * 2.2) * this.calm;
    const taller = Math.max(0, (this.sky - HIGH) / (HIGH - LOW_SKY));
    const over = this.move === 'dive' ? Math.max(0, -p.py - LOW_SKY) * taller : 0;
    return super.posture(
      { ...p, py: p.py - over, nay: p.nay - over, fay: p.fay - over, fhy: p.fhy + w * 8, nhy: p.nhy - w * 6 },
      dt,
    );
  }

  entrance(t: number) {
    return {
      pose: SHOW.reduce((p, [a, b, to, ease]) => blend(p, to, seg(t, a, b, ease)), KNEEL),
      x: 0,
      hidden: t <= BURST + COVERED || t >= LEAVES + COVERED,
    };
  }

  drawEffects(g: Ctx, t: number) {
    const k = (t - BURST) / FALLS + 1;
    if (k > 0 && k < 1) bomb(g, lerp(-210, 0, k), -16 - 640 * (1 - k * k));
    smoke(g, 0, t - BURST);
    smoke(g, 0, t - LEAVES);
  }

  private get throwing() {
    return this.move === 'smoke' || this.move === 'guess';
  }

  /* The bomb on its way from the hand to the floor */
  get bombAt() {
    const k = (this.mt - 0.25) / 0.06;
    return this.throwing && k >= 0 && k < 1 ? pt(lerp(110, 50, k), lerp(-150, -14, k)) : null;
  }

  /* Just risen from the smoke or still behind RaitoZ */
  get exposed() {
    const { at, where, hidden } = this.spot;
    return !hidden && (where !== 'home' || (at > 0 && this.mt - at < OPEN));
  }

  /* His arms never guide a strike aside, he vanishes instead */
  get parrying() {
    return false;
  }

  get dodging() {
    return this.hidden || (this.move === 'dodge' && !this.spot.at);
  }

  /* While he rises from the smoke, RaitoZ aims at where he really is */
  get marks(): Record<Zone, Pt> {
    if (!this.exposed) return this.targets;
    const s = this.pose;
    return { head: pt(s.head.x + 10, s.head.y - 30), body: mix(s.pel, s.chest, 0.45), leg: s.fk };
  }

  takeHit(does: Hurt) {
    if (!this.exposed) {
      super.takeHit(does);
      return;
    }
    this.same = { where: this.spot.where, dx: this.spot.dx };
    this.react('caught');
  }

  /* Where the strike lands: edge of the hand or the sole */
  hitPoint(s: Solved): Pt {
    if (this.move === 'dive') return pt(s.na.x + 26, s.na.y + 20);
    if (this.move === 'slide') return pt(s.na.x + 26, s.na.y - 6);
    const w = s.nw.x > s.fw.x ? s.nw : s.fw;
    return pt(w.x + 46, w.y);
  }

  protected cloth() {} // the scarf moves when it is drawn, so it works in the introduction too

  /* ---------- Body parts. The torso uses RaitoZ's height, like the sample. ---------- */
  /* Knife hand: four fingers straight and together, slim thumb beside them, -y = thumb side */
  private blade(q: Pt, a: number, c: Tones, palm: boolean) {
    const g = this.g;
    this.at(q, a, () => {
      // knife hand: four fingers straight and together, slim thumb beside them, -y = thumb side
      const th = (y: number, skin?: boolean) => {
        const k = new Path2D();
        cap(k, pt(4, y), 7, pt(19, y - 6), 5.6);
        cap(k, pt(19, y - 6), 5.6, pt(33, y - 6.5), 4.4);
        this.shape(k, { lo: c.mid }, () => this.line(c.hi, 1.8, [12, y - 6], [20, y - 9, 31, y - 9]), 4.5);
        if (skin) {
          g.fillStyle = c.mid;
          g.beginPath();
          g.ellipse(3, y + 1, 9, 6.5, 0, 0, TAU);
          g.fill();
        }
      };
      if (!palm) th(-9); // back of the hand towards the viewer: the thumb is behind it
      this.shape(
        new Path2D(
          'M-10,-11 Q4,-16 20,-15 L49,-13.500 Q57,-13 57,-8 L62,-7 Q67,-3 62,1 L60,3 Q60,8 53,8 Q51,13 44,13 L20,15 Q2,15 -10,11 Z',
        ),
        c,
        () => {
          this.poly(c.mid, [-12, -20], [68, -20], [68, 5], [20, 9], [-12, 5]);
          this.poly(c.hi, [2, -13], [50, -12], [50, -9], [6, -9]);
          for (const [y, x] of [
            [-7, 58],
            [0.5, 61],
            [7.5, 54],
          ])
            this.line(c.lo, 1.7, [27, y], [x, y]);
          if (!palm) for (const y of [-10, -3, 4, 10]) this.line(c.lo, 1.5, [21, y - 2], [23, y, 21, y + 2]);
        },
        6,
      );
      if (palm) th(-3, true);
    });
  }

  /* Sleeve to the elbow, laced guard on the forearm. nk = the sleeve continues to the neck. */
  private arm(s: Pt, e: Pt, w: Pt, c: Tones, sk: Tones, dk: Tones, far: boolean, open: boolean, nk?: Pt) {
    // sleeve to the elbow, laced guard on the forearm
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    this.limb(
      [
        [mix(e, w, 0.6), 15],
        [w, 12.5],
      ],
      sk,
    );
    if (open) this.blade(w, d, sk, far);
    else this.fist(w, d, sk, far);
    this.limb(
      [
        [mix(e, w, 0.1), 21],
        [mix(e, w, 0.88), 17.5, 1],
      ],
      dk,
    );
    this.at(e, d, () => {
      const q = far ? SCF.mid : SC.mid;
      for (let i = 0; i < 4; i++) {
        const x = 34 + i * 11;
        this.line(INK, 4.4, [x, -9], [x + 8, 9]);
        this.line(q, 2.6, [x, -9], [x + 8, 9]);
        this.line(q, 2.6, [x + 8, -9], [x, 9]);
      }
    });
    this.limb([...(nk ? [[nk, 17] as Joint] : []), [s, 32], [e, 26], [mix(e, w, 0.24), 25, 1]], c);
    this.folds(e, s, w, c);
  }

  /* Sleeve and shoulder are the same cloth, no outline around the shoulder */
  private join(s: Solved) {
    const g = this.g; // sleeve and shoulder are the same cloth, no outline around the shoulder
    const S = s.ns;
    const an = Math.atan2(s.ne.y - S.y, s.ne.x - S.x);
    const R = 32;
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
    cap(v, S, 32, j, 29);
    g.clip(v);
    g.fillStyle = KGI.lo;
    g.fill(v);
    for (const [f, ox, oy, col] of [
      [0.86, 0.2, -0.24, KGI.mid],
      [0.2, 0.5, -0.56, KGI.hi],
    ] as const) {
      const w = new Path2D();
      cap(w, pt(S.x + 32 * ox, S.y + 32 * oy), 32 * f, pt(j.x + 29 * ox, j.y + 29 * oy), 29 * f);
      g.fillStyle = col;
      g.fill(w);
    }
    g.restore();
  }

  /* Seat and trouser leg are one cloth, wrapped shin and split-toe shoe one shape */
  private leg(s: Solved, h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones, dk: Tones) {
    const g = this.g; // seat and trouser leg are one cloth, wrapped shin and split-toe shoe one shape
    const w = pt(s.pel.x + sin(s.ln) * 6, s.pel.y - cos(s.ln) * 6);
    const d = Math.atan2(a.y - k.y, a.x - k.x);
    const L: [Pt, number][] = [
      [mix(k, a, 0.2), 24],
      [mix(k, a, 0.6), 20],
      [a, 15],
    ];
    const p = new Path2D();
    const f = new Path2D();
    const sx = 1.06 * Math.max(0.3, Math.abs(len)) * Math.sign(len || 1);
    for (let i = 1; i < L.length; i++) cap(p, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1]);
    f.addPath(
      new Path2D(
        'M-14,-3 C-15,4 -21,8 -20,15 Q-18,25 -6,24 L40,25 Q55,25 53,15 Q50,7 34,3 Q20,-1 14,-6 A14.5,14.5 0 0 0 -14,-3 Z',
      ),
      new DOMMatrix()
        .translate(a.x, a.y - 1)
        .rotate((ang * 180) / Math.PI)
        .scale(sx, 1.02),
    );
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.stroke(p);
    g.stroke(f);
    g.fillStyle = dk.lo;
    g.fill(p);
    g.fill(f);
    g.save();
    g.clip(p);
    for (const [q, ox, oy, col] of [
      [0.86, 0.2, -0.24, dk.mid],
      [0.2, 0.5, -0.56, dk.hi],
    ] as const) {
      const v = new Path2D();
      const m = L.map(([b, r]): [Pt, number] => [pt(b.x + r * ox, b.y + r * oy), r * q]);
      for (let i = 1; i < (col === dk.hi ? 2 : 3); i++) cap(v, m[i - 1][0], m[i - 1][1], m[i][0], m[i][1]);
      g.fillStyle = col;
      g.fill(v);
    }
    this.at(k, d, () => {
      for (let i = 0; i < 5; i++)
        this.line(dk.hi, 2.4, [46 + i * 15, 26], [54 + i * 15, 0, 50 + i * 15, -26]);
    });
    g.restore();
    g.save();
    g.clip(f);
    this.at(
      pt(a.x, a.y - 1),
      ang,
      () => {
        this.poly(dk.mid, [-24, -20], [-16, 15], [56, 17], [56, -20]);
        this.poly(dk.hi, [14, -1], [22, 4, 42, 9], [36, 3], [24, 1, 16, -4]);
        this.line(INK, 2.6, [54, 14], [44, 13, 37, 9]);
        this.line(dk.hi, 2.4, [-18, 19], [50, 20]);
      },
      sx,
      1.02,
    );
    g.restore();
    const v = new Path2D();
    cap(v, mix(k, a, 0.86), 12, a, 12.5);
    g.fillStyle = dk.mid;
    g.fill(v);
    this.limb(
      [
        [w, 38],
        [h, 42],
        [mix(h, k, 0.5), 39],
        [k, 34],
        [mix(k, a, 0.34), 31, 1],
      ],
      c,
    );
    this.folds(k, h, a, c);
    this.at(mix(k, a, 0.35), d, () => this.line(dk.mid, 7, [0, -30], [7, 0, 0, 30]));
  }

  /* Short jacket hem over the trousers */
  private skirt(s: Solved, h: Pt, k: Pt, c: Tones) {
    // short jacket hem over the trousers
    const w = pt(s.pel.x + sin(s.ln) * 20, s.pel.y - cos(s.ln) * 20);
    const e = mix(h, k, 0.3);
    this.limb(
      [
        [w, 39],
        [h, 43],
        [e, 46 + sin(s.time * 2.1), 1],
      ],
      c,
    );
  }

  private torso(s: Solved) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const ch = wd(70, 50, yaw) * (1 + s.b * 0.018);
    const wa = wd(52, 45, lerp(yaw, hyaw, 0.5));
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
      cap(t, pt(0, -T + 6), 17, S, 32);
      this.chest = new Path2D(t);
      cap(yoke, pt(4, -T + 2), 16, pt(S.x + 4, S.y - 5), 27);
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
        // crossed jacket over a dark undershirt
        this.poly(DK.mid, [-14, -T - 8], [fx * 0.55 - 2, -C + 22], [26, -T - 8]);
        this.line(INK, 13, [28, -T - 4], [fx * 0.6 + 10, -C + 12], [wx - 22, -40]);
        this.line(KGI.lo, 8, [28, -T - 4], [fx * 0.6 + 10, -C + 12], [wx - 22, -40]);
        this.line(INK, 13, [-16, -T - 4], [fx * 0.5 - 6, -C + 20], [wx + 12, -40]);
        this.line(KGI.hi, 7.5, [-16, -T - 4], [fx * 0.5 - 6, -C + 20], [wx + 12, -40]);
      });
      // dark sash
      this.shape(
        new Path2D(`M${-wa - 4},-42 Q0,-30 ${wa + 4},-42 L${wa + 5},-10 Q0,3 ${-wa - 5},-10 Z`),
        DK,
        () => {
          for (const [y, l] of [
            [-37, DK.hi],
            [-28, DK.mid],
            [-18, DK.mid],
          ] as const)
            this.line(l, y === -37 ? 2.6 : 5, [-wa - 6, y], [0, y + 12, wa + 6, y]);
        },
      );
    });
    s.knot = pt(s.pel.x + wx * cos(s.ln) + 18 * sin(s.ln), s.pel.y - 18 * cos(s.ln) + wx * sin(s.ln));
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
      // hood and mask as one shape
      this.shape(
        new Path2D(
          'M43,-62 C46,-84 34,-105 8,-107 C-22,-109 -44,-91 -46,-62 C-47,-42 -43,-22 -36,-4 L-30,16 L26,20 C36,16 41,6 43,-4 C46,-10 47,-17 47,-22 C50,-28 48,-36 44,-42 Z',
        ),
        KGI,
        () => {
          F(KGI.mid, 'M-26,-112 C-44,-70 -30,-30 -16,24 L60,24 L60,-112 Z');
          F(KGI.hi, 'M10,-101 C26,-100 37,-88 39,-72 C30,-84 18,-92 2,-94 Z');
          F(KGI.hi, 'M30,-27 C38,-27 43,-24 44,-19 C38,-18 33,-20 30,-27 Z');
          L(KGI.lo, 2.6, 'M28,-16 C14,-8 -6,-10 -26,-24');
          L(KGI.lo, 2.6, 'M34,-6 C20,4 0,4 -22,-8');
          L(KGI.lo, 2.4, 'M-10,-96 C-26,-84 -33,-66 -32,-46');
          L(KGI.lo, 2.4, 'M-14,-62 C-20,-50 -20,-38 -16,-28');
        },
      );
      // opening for the eyes
      const slit =
        'M-5,-58 C10,-66 30,-66 44,-60 C47,-54 47,-44 45,-37 C32,-30 10,-30 -3,-36 C-8,-43 -8,-51 -5,-58 Z';
      L(INK, 6, slit);
      F(KSK.mid, slit);
      g.save();
      g.clip(new Path2D(slit));
      F(KSK.lo + 'b0', 'M-10,-70 L50,-70 L50,-57 C32,-62 12,-62 -4,-53 Z');
      F(KSK.hi, 'M28,-44 C29,-38 32,-34 34,-30 L29,-30 C27,-35 27,-40 28,-44 Z');
      F(KSK.hi, 'M2,-37 C9,-34 18,-34 24,-36 L22,-31 L2,-32 Z');
      F(KSK.lo + '90', 'M25,-46 C24,-39 22,-34 20,-30 L26,-30 C26,-36 27,-41 26.500,-45 Z');
      g.restore();
      if (pain) {
        L(INK, 3, 'M5,-45 C10,-41 17,-41 23,-45');
        L(INK, 2.8, 'M30,-45 C34,-41 38,-41 42,-45');
      } else {
        const eye = (d: string, x: number, y: number, q: number) => {
          g.save();
          g.clip(new Path2D(d));
          F('#fdf6ea', d);
          g.fillStyle = '#1c1310';
          g.beginPath();
          g.arc(x, y, q, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x + 1.1, y - 1.1, 1, 0, TAU);
          g.fill();
          g.restore();
        };
        eye('M5,-46 C11,-50 18,-49 24.500,-43.500 C18,-39.500 10,-40 5,-46 Z', 16.5, -45, 3.3);
        eye(
          'M30,-43.500 C34,-48.500 39,-49.500 43,-46.500 C40,-40.500 35,-39.500 30,-43.500 Z',
          36.3,
          -44.8,
          3,
        );
        L(INK, 3.2, 'M3.500,-46.500 C10,-51 18,-50 25.500,-43.500');
        L(INK, 3, 'M29,-43.500 C33,-49.500 39,-50.500 44,-47.500');
      }
      F('#17131a', 'M1,-56 C9,-61 19,-59 27,-50 L25,-46.500 C17,-54 9,-55 2,-52 Z');
      F('#17131a', 'M29.500,-49.500 C33,-57 40,-60 45,-58 L44.500,-54 C39,-55 34.500,-52.500 31,-46.500 Z');
      // knot of the hood at the back
      this.shape(
        new Path2D('M-46,-58 C-54,-62 -62,-56 -60,-49 C-56,-45 -50,-46 -45,-50 Z'),
        KGI,
        () => F(KGI.mid, 'M-62,-64 L-44,-64 L-44,-52 L-62,-54 Z'),
        5,
      );
    });
  }

  /* Two long tails that lag behind the body */
  private scarf(s: Solved) {
    const g = this.g;
    const a = neckAt(s);
    const c = cos(s.ln);
    const n = sin(s.ln);
    a.x -= 26 * c - 4 * n;
    a.y -= 26 * n + 4 * c;

    if (Math.hypot(this.lag.x - a.x, this.lag.y - a.y) > 190) this.lag = a;
    this.lag = mix(this.lag, a, 1 - Math.exp(-clamp(s.time - this.seen, 0, 0.1) * 9.05));
    this.seen = s.time;

    const dx = clamp((this.lag.x - a.x) * 1.2, -110, 110);
    const dy = clamp((this.lag.y - a.y) * 1.3, -150, 150);
    for (const [len, ph, col, up] of [
      [196, 0, SCF, -16],
      [232, 1.3, SC, 0],
    ] as const) {
      const p: Pt[] = [];
      const N = 12;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const w = sin(s.time * 4.2 - i * 0.62 + ph) * 15 * t;
        const sag = Math.abs(dx) + Math.abs(dy) > 60 ? 0.3 : 1;
        p.push(
          pt(a.x - len * 0.86 * t + dx * t + w * 0.2, a.y + up * t + t * t * len * 0.46 * sag + w + dy * t),
        );
      }
      const o = new Path2D();
      const W = (i: number) => lerp(13, 21, i / N) * (1 + 0.14 * sin(s.time * 3.1 - i * 0.8 + ph));
      const nr = (i: number) => {
        const q = p[Math.max(0, i - 1)];
        const r = p[Math.min(N, i + 1)];
        const l = Math.hypot(r.x - q.x, r.y - q.y) || 1;
        return pt(-(r.y - q.y) / l, (r.x - q.x) / l);
      };
      for (let i = 0; i <= N; i++) {
        const m = nr(i);
        o.lineTo(p[i].x + m.x * W(i), p[i].y + m.y * W(i));
      }
      o.lineTo(p[N].x + (p[N].x - p[N - 1].x) * -0.7, p[N].y + (p[N].y - p[N - 1].y) * -0.7);
      for (let i = N; i >= 0; i--) {
        const m = nr(i);
        o.lineTo(p[i].x - m.x * W(i), p[i].y - m.y * W(i));
      }
      o.closePath();
      this.shape(o, col, () => {
        for (const [f, w, k] of [
          [0.25, 1.35, col.mid],
          [0.62, 0.3, col.hi],
        ] as const) {
          g.strokeStyle = k;
          g.lineCap = 'butt';
          g.lineWidth = 17 * w;
          g.beginPath();
          for (let i = 0; i <= N; i++) {
            const m = nr(i);
            g.lineTo(p[i].x + m.x * W(i) * f, p[i].y + m.y * W(i) * f);
          }
          g.stroke();
        }
      });
    }
  }

  /* Thick folds of the scarf over the edge of the hood */
  private collar(s: Solved) {
    const a = neckAt(s);
    this.at(a, s.ln * 0.7 + s.p.head * 0.3, () => {
      // thick folds over the edge of the hood
      this.shape(
        new Path2D(
          'M-38,-14 C-42,2 -38,18 -24,23 C-4,31 22,30 36,20 C44,12 43,-2 36,-9 C20,2 -16,0 -38,-14 Z',
        ),
        SC,
        () => {
          this.poly(SC.mid, [-30, -20], [-34, 6, -16, 14], [10, 22, 46, 12], [46, -20]);
          this.poly(SC.hi, [2, 0], [22, 2, 36, -6], [38, 0], [24, 8, 4, 6]);
          this.line(SC.lo, 3, [-36, 2], [-8, 20, 40, 8]);
          this.line(SC.lo, 2.4, [-26, 16], [-4, 24, 20, 21]);
        },
      );
    });
  }

  /* Arcs of the knife hands, streaks of the dive and the slide */
  drawTrail(g: Ctx, s: Solved) {
    const m = this.move;
    const t = this.mt;
    const S = m ? TRAILS[m]?.find((q) => t > q[0] && t < q[1]) : null;
    if (!S) return;
    const k = (t - S[0]) / (S[1] - S[0]);
    const q = new Path2D();
    g.globalAlpha = 0.7 * (1 - k);
    g.fillStyle = '#fff4dd';
    if (m === 'dive')
      for (const o of [-34, 0, 34]) {
        const a = s.na;
        const l = 300 * (1 - k * 0.5);
        q.moveTo(a.x + o, a.y - o * 0.6);
        q.lineTo(a.x + o - l * 0.52 - 5, a.y - o * 0.6 - l * 0.85);
        q.lineTo(a.x + o + 7, a.y - o * 0.6 - 6);
      }
    else if (m === 'slide')
      for (const o of [0, 16]) {
        q.moveTo(s.na.x, -8 - o);
        q.lineTo(s.na.x - 260 * (1 - k * 0.4), -12 - o);
        q.lineTo(s.na.x, -15 - o);
      }
    else {
      const w = s.nw.x > s.fw.x ? s.nw : s.fw;
      const low = m === 'hands' && S[0] > 0.3 && S[0] < 0.4;
      const u = low ? 0.5 : 1;
      q.moveTo(w.x + 50, w.y + 6);
      q.quadraticCurveTo(w.x + 46, w.y - 110 * u, w.x - 70, w.y - 136 * u * (1 - k * 0.3));
      q.quadraticCurveTo(w.x + 16, w.y - 96 * u, w.x + 18, w.y + 4);
    }
    g.fill(q);
    g.globalAlpha = 1;
  }

  /* ---------- Whole figure ---------- */
  protected farArm(s: Solved) {
    this.arm(s.fs, s.fe, s.fw, KGIF, KSKF, DKF, true, s.p.of > 0.5, mix(s.neck, s.chest, 0.5));
  }

  private nearArm(s: Solved) {
    this.arm(s.ns, s.ne, s.nw, KGI, KSK, DK, false, s.p.on > 0.5);
  }

  protected forearm(s: Solved) {
    this.arm(mix(s.ne, s.nw, 0.1), s.ne, s.nw, KGI, KSK, DK, false, s.p.on > 0.5);
  }

  /* The shadow fades when he is high up */
  private shadow(s: Solved) {
    const g = this.g;
    const up = clamp(1 + (Math.max(s.na.y, s.fa.y) + 40) / 700);
    g.globalAlpha = up;
    g.fillStyle = '#2b0f1255';
    g.beginPath();
    g.ellipse(s.pel.x, 2, 146 * up, 15 * up, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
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
    this.scarf(s);
    this.farArm(s);
    if (this.throwing && this.mt < 0.25) bomb(this.g, s.nw.x + 8, s.nw.y - 16);
    this.leg(s, s.fh, s.fk, s.fa, s.p.fa, s.p.fl, KGIF, DKF);
    this.leg(s, s.nh, s.nk, s.na, s.p.na, s.p.nl, KGI, DK);
    this.skirt(s, s.fh, s.fk, KGIF);
    this.skirt(s, s.nh, s.nk, KGI);
    this.torso(s);
    this.head(s);
    this.collar(s);
    this.nearArm(s);
    this.join(s);
  }
}
