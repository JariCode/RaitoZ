/* Raito: appearance and how he moves. Measurements, poses and moves are in raitoMoves.ts. */
import {
  Fighter,
  INK,
  TAU,
  blend,
  both,
  chain,
  clamp,
  flipPose,
  lerp,
  mix,
  near,
  pt,
  seg,
  simulate,
  stepping,
} from './Fighter';
import type { Ctx, Pose, Pt, Solved, Tones } from './Fighter';
import {
  AIMED,
  AIR,
  B,
  BACK,
  CROUCH,
  FORWARD,
  GUARDS,
  HITS,
  LANDING,
  MOVES,
  REACH_EXTRA,
  STANCE,
  STEP,
  SWEPT_LANDS,
  TAKE_OFF,
  isGrip,
} from './raitoMoves';
import type { RaitoMove, RivalGrip, Threat, Zone } from './raitoMoves';
import { RAITO_HELD_BY_AOI } from './opponents/aoiHolds';
import { RAITO_HELD_BY_COBRA } from './opponents/cobraHolds';
import { RAITO_HELD_BY_IWAO } from './opponents/iwaoHolds';
import { RAITO_HELD_BY_KARHU } from './opponents/karhuHolds';
import { RAITO_HELD_BY_SINGHA } from './opponents/singhaHolds';
export { B, P, STANCE } from './raitoMoves';
export type { RaitoMove } from './raitoMoves';

const sin = Math.sin;
const cos = Math.cos;

/* ---------- Colours ---------- */
export const GI: Tones = { lo: '#12121a', mid: '#23242f', hi: '#4b4e62' }; // black gi
export const GIFAR: Tones = { lo: '#0d0d13', mid: '#181921', hi: '#33353f' }; // far side
export const SKIN: Tones = { lo: '#a5603f', mid: '#d9935f', hi: '#f6c48d' };
export const SKINFAR: Tones = { lo: '#8a4d35', mid: '#b87649', hi: '#d79a66' };
export const RED = '#c9202c';
export const REDLO = '#8c1320';
export const WHITE = '#f8f0e2';
export const WHITELO = '#c9b8a6';

/* Position of the headband knot behind the head */
export const tieAt = (s: Solved) => {
  const x = -40;
  const y = -61;
  const c = cos(s.ha);
  const n = sin(s.ha);
  return pt(s.head.x + x * c - y * n, s.head.y + x * n + y * c);
};

/* Which parts are drawn: shadow and headband, far arm, far leg, near leg, body, head, near arm */
export type Parts = Partial<Record<'sh' | 'fa' | 'fl' | 'nl' | 'bo' | 'he' | 'na', boolean>>;
export const ALL_PARTS: Parts = { sh: true, fa: true, fl: true, nl: true, bo: true, he: true, na: true };

/* Moves that carry RaitoZ backwards: room they need at the edge, more than when standing, and the time to get there */
const CARRIED: Partial<Record<RaitoMove, [room: number, time: number]>> = {
  swept: [170, SWEPT_LANDS],
  flung: [120, 0.3],
};

/* Speed at which a hit pushes him back, when it is not the usual one */
const PUSHED: Partial<Record<RaitoMove, number>> = { pushed: 1100, flung: 2000, stumble: 0 };

const TURN = 0.14; // turning around takes this long, seconds

/* What happens to RaitoZ in the opponents' holds */
const RAITO_HELD = {
  ...RAITO_HELD_BY_KARHU,
  ...RAITO_HELD_BY_AOI,
  ...RAITO_HELD_BY_SINGHA,
  ...RAITO_HELD_BY_COBRA,
  ...RAITO_HELD_BY_IWAO,
};

export class Raito extends Fighter<RaitoMove> {
  private belt = [chain(8, 12.5, -0.2), chain(7, 12.5, 0.3)];
  /* 0 = eyes closed, 1 = open. Only story scenes change this. */
  eyeOpen = 1;
  band = [chain(9, 12, -1), chain(8, 11, -1)];

  constructor() {
    super(B, STANCE, { ...MOVES, ...RAITO_HELD });
  }

  /* What the player asks for: direction -1, 0 or 1, crouching and blocking */
  go = { x: 0, down: false, guard: false };
  /* Blocks a weak blow without being asked, when he stands still */
  parry = false;
  /* Where the opponent's blow is coming from */
  threat: Threat = 'body';
  /* Place on the stage and the limits of walking */
  x = 0;
  room: [number, number] = [0, 0];
  private step = 0; // distance walked in the current step, 0–STEP
  private stride = 0; // how much of the step shows, 0–1
  private heading = 0;
  private low = 0; // 0 = standing, 1 = crouching
  shield = 0; // 0 = arms down, 1 = blocking
  private cover = GUARDS.body;
  private jolt = 0; // push of a blocked blow, 1 → 0

  /* Head and body of the opponent, measured from RaitoZ's place. Strikes are aimed at them. */
  target: Record<Zone, Pt> | null = null;
  tracking = false; // an exposed opponent is still moving back from his own strike: the aim follows him
  private aim = pt(0, 0); // how much the current strike differs from its drawn pose
  private facing = 1;
  private way: 1 | -1 = 1; // -1 = the player has turned him around
  private turning = 0; // time left of the turn
  private before: Pose = STANCE; // pose where the turn started, seen from the new side
  private blow = 1; // direction of the latest hit: 1 = from the front, -1 = from behind
  private trail: { x: number; y: number; t: number }[] = []; // path of the foot in a round kick

  /* Which way he faces on the stage: 1 = right, -1 = left. His own coordinates are mirrored with it. */
  get side() {
    return this.way * (this.posed?.dir ?? 1);
  }

  /* Turns around on the spot, if he is free to do it */
  turn(way: 1 | -1) {
    if (way === this.way || this.move) return;
    this.way = way;
    this.before = flipPose(this.posed);
    this.turning = TURN;
    this.step = this.stride = 0;
  }

  /* In a hold, his own or the opponent's */
  get holding() {
    return isGrip(this.move) || this.held;
  }

  private get held() {
    return !!this.move && this.move in RAITO_HELD;
  }

  get airborne() {
    return this.move === 'leap' && this.mt > TAKE_OFF && this.mt < LANDING;
  }

  private caught: Pose = STANCE; // pose where the opponent caught him, and the time of the hold then
  private caughtAt = 0;

  /* The opponent gets a hold that has already lasted t seconds. It interrupts everything. */
  seize(m: RivalGrip, t: number) {
    this.caught = this.posed;
    this.caughtAt = t;
    this.low = this.shield = this.jolt = this.step = this.stride = 0;
    this.react(`held-${m}`);
    this.mt = t;
  }

  get crouching() {
    return this.low > 0.6;
  }

  get blocking() {
    return this.shield > 0.6;
  }

  /* How fully he is stepping backwards, 0–1. Against the edge of the screen he cannot. */
  get retreat() {
    return this.step && this.heading < 0 ? this.stride : 0;
  }

  /* Is the shin what stops the coming kick? */
  private get lifts() {
    return this.threat === 'leg' || this.threat === 'shin';
  }

  /* Blocking a kick with the raised shin */
  get checking() {
    return this.blocking && this.lifts;
  }

  private get hurt() {
    return (
      this.move === 'hurtHead' ||
      this.move === 'hurtBody' ||
      this.move === 'gut' ||
      this.move === 'gutFar' ||
      this.move === 'pushed' ||
      this.move === 'buckle' ||
      this.move === 'swept' ||
      this.move === 'rapid' ||
      this.move === 'clawed' ||
      this.move === 'reeled' ||
      this.move === 'slapped' ||
      this.move === 'flung' ||
      this.move === 'stumble' ||
      this.move === 'staggered' ||
      this.move === 'chopped' ||
      this.move === 'tripped' ||
      this.move === 'fall'
    );
  }

  /* Blocking arms stop a blow too. Nothing hits him while he lies on the mat. */
  touches(q: Pt) {
    if (this.move === 'swept') return false;
    const s = this.pose;
    if (this.checking && near(q, s.fk, s.fa, 40)) return true;
    return (this.blocking && (near(q, s.fe, s.fw, 40) || near(q, s.ne, s.nw, 40))) || super.touches(q);
  }

  /* Does a low sweep at q touch the shins? */
  touchesLegs(q: Pt) {
    if (this.move === 'swept') return false;
    const s = this.pose;
    return near(q, s.nk, s.na, 34) || near(q, s.fk, s.fa, 34);
  }

  /* Takes a blow at q: the arms stop it when blocking, otherwise the reaction depends on where it lands. does = special reaction to a body or leg hit. blocked = false for a sweep or a blow from behind, which no block stops. */
  takeHit(q: Pt, light = false, does: RaitoMove = 'hurtBody', blocked = this.blocking, behind = false) {
    this.blow = behind ? -1 : 1;
    if (blocked) this.jolt = light ? 0.4 : 1;
    else if (this.airborne) this.react('fall');
    else if (does === 'rapid' || does === 'clawed' || does === 'slapped' || does === 'chopped') {
      if (this.move !== does && this.move !== 'fall') this.react(does); // one reaction covers the whole series
    } else if (does === 'reeled' || does === 'flung' || does === 'stumble' || does === 'staggered')
      this.react(does);
    else if (!light) this.react(q.y < this.pose.neck.y + 24 ? 'hurtHead' : does);
    else if (!this.move) this.react('tough');
  }

  /* Nothing interrupts a hold or waits for its end */
  act(n: RaitoMove) {
    if (!this.holding) super.act(n);
  }

  /* Aims a strike when it starts. An opponent out of reach is not followed: the strike misses. */
  protected begin() {
    this.aim = pt(0, 0);
    this.takeAim();
  }

  private takeAim() {
    const h = this.move ? HITS[this.move] : null;
    if (!h?.to || !this.target) return;
    const q = this.target[h.to];
    const [x, y] = AIMED[h.to];
    if (q.x - x <= REACH_EXTRA) this.aim = pt(q.x - x, q.y - y);
  }

  private aimed(p: Pose): Pose {
    const h = this.move ? HITS[this.move] : null;
    if (h && this.tracking && this.mt < h.at) this.takeAim();
    const k = h ? seg(this.mt, 0, h.at) * (1 - seg(this.mt, h.at + 0.14, this.length(this.move!) - 0.1)) : 0;
    if (!h || !k) return p;
    let x = this.aim.x * k;
    const y = this.aim.y * k;
    const o = { ...p };
    if (this.move === 'punch') o.nhy += y;
    else if (this.move === 'hook') o.ey += y;
    else if (this.move === 'round') {
      // the leg stays straight, only its angle changes
      const l = B.thigh + B.shin;
      const a = 0.56;
      const b = Math.asin(clamp(sin(a) - y / l, -0.9, 0.9));
      o.te += b - a;
      o.se += b - a;
      x += (cos(a) - cos(b)) * l;
    } else if (this.move !== 'side') o.fay += y; // the side kick stays level
    o.px += x;
    o.nax += x;
    o.fax += x;
    return o;
  }

  protected posture(p: Pose, dt: number): Pose {
    p = this.aimed(p);
    if (p.dir !== this.facing) {
      // turned around: the ribbons turn too
      this.facing = p.dir;
      const k = this.pose?.knot;
      if (k) k.x = -k.x;
      for (const c of [...this.belt, ...this.band])
        for (const q of c) {
          q.x = -q.x;
          q.ox = -q.ox;
        }
    }
    if (this.held) return blend(this.caught, p, both(clamp((this.mt - this.caughtAt) / 0.14)));
    const { go } = this;
    const air = this.move === 'leap' && this.mt > TAKE_OFF && this.mt < LANDING;
    const guard = go.guard || (this.parry && !go.x && !go.down);
    const walking = !this.move && !go.down && !guard && this.low < 0.3;
    const crouch = go.down && !this.move && !(guard && this.lifts); // rises for the shin check
    this.low = clamp(this.low + (crouch ? dt : -dt) / 0.11);
    this.shield = clamp(this.shield + (guard && !this.move ? dt : -dt) / 0.09);
    this.cover = this.shield
      ? blend(this.cover, GUARDS[this.threat], Math.min(1, dt * 20))
      : GUARDS[this.threat];
    // a started step is finished before stopping, so the feet do not slide
    const finishing = walking && !go.x && this.step > 0;
    const dir = finishing ? this.heading : walking || air ? go.x * this.way : 0; // 1 = forwards
    const x = clamp(this.x + dir * this.way * dt * (air ? AIR : dir > 0 ? FORWARD : BACK), ...this.room);
    const d = (x - this.x) * this.way;
    this.x = x;
    if (walking && d) {
      const s = this.step + d;
      this.heading = dir;
      this.stride = this.step ? Math.min(1, this.stride + dt * 10) : 1;
      this.step = finishing && (s <= 0 || s >= STEP) ? 0 : (s + STEP) % STEP;
    } else {
      this.stride = Math.max(0, this.stride - dt * 10);
      if (!this.stride) this.step = 0;
    }
    if (this.hurt && this.mt < 0.25) {
      const speed = PUSHED[this.move!] ?? 300; // the hit pushes back, a tackle far
      this.x = clamp(this.x - this.way * this.blow * dt * speed * (1 - this.mt / 0.25), ...this.room);
    }
    // falls on his back or flies far: room for him at the edge of the screen
    const carried = this.move && CARRIED[this.move];
    if (carried) {
      const [edge, limit] = this.room;
      const x = Math.min(limit, edge + carried[0]);
      if (this.x < x) this.x = lerp(this.x, x, clamp(this.mt / carried[1]));
    }
    if (this.shield) p = blend(p, this.cover, both(this.shield));
    if (this.low) p = blend(p, CROUCH, both(this.low));
    if (this.jolt) {
      this.x = clamp(this.x - this.way * dt * 190 * this.jolt, ...this.room);
      p = { ...p, px: p.px - 26 * this.jolt, lean: p.lean - 0.12 * this.jolt };
      this.jolt = Math.max(0, this.jolt - dt / 0.3);
    }
    if (this.turning) {
      this.turning = Math.max(0, this.turning - dt);
      p = blend(this.before, p, both(1 - this.turning / TURN));
    }
    return this.step ? stepping(p, this.step / STEP, this.stride, STEP) : p;
  }

  /* Point where the current attack hits */
  hitPoint(s: Solved) {
    const h = this.move ? HITS[this.move] : null;
    if (!h) return pt(s.nw.x + 40, s.nw.y - 4);
    const q = s[h.part];
    const [x, y] = h.from;
    return pt(q.x + x, q.y + y);
  }

  protected cloth(s: Solved, time: number, h: number) {
    const tie = tieAt(s);
    const kn = s.knot;
    const carry = this.move === 'leap' ? 0.95 : 0.7; // no tangles in a jump
    this.belt.forEach((c, i) => {
      simulate(c, kn.x + (i ? 5 : -5), kn.y + 6, time, h, i ? 70 : -110, 0, i * 2, carry);
      if (this.holding) for (const q of c) if (q.y > -6) q.y = q.oy = -6;
    }); // stays above the floor
    this.band.forEach((c, i) =>
      simulate(c, tie.x, tie.y + i * 4, time, h, -1250 + i * 250, 650, i * 1.7, carry),
    );
  }

  /* ---------- Body parts ---------- */
  private torso(s: Solved, back: boolean) {
    const g = this.g;
    const { yaw, hyaw } = s.p;
    const T = B.torso + s.b * 2;
    const C = B.chest;
    const wd = (w: number, d: number, y: number) => Math.hypot(w * cos(y), d * sin(y));
    const ch = wd(B.sw + 8, B.sd + 4, yaw) * (1 + s.b * 0.018);
    const wa = wd(44, 37, lerp(yaw, hyaw, 0.5));
    const hp = wd(52, 44, hyaw);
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
      this.shape(t, GI, () => {
        this.poly(
          GI.mid,
          [-ch * 0.35, -T - 10],
          [-ch * 0.75, -80, -wa * 0.35, -10],
          [wa + 10, -10],
          [ch + 10, -80],
          [ch + 10, -T],
        );
        this.poly(
          GI.hi,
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
          ['#353746', 14],
        ] as const) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(...a);
          g.quadraticCurveTo(...b, ...c);
          g.stroke();
        }
        if (d) this.line('#62667c', 2, [a[0] + d, a[1]], [b[0] + d, b[1], c[0] + d, c[1]]);
      };
      if (!back) lap([nx - 21, top], [nx, top - 16], [nx + 23, top]);
      const hx = s.head.x - s.pel.x;
      const hy = s.head.y - s.pel.y;
      const c = cos(s.ln);
      const n = sin(s.ln); // head in torso coordinates
      const nb = back ? lerp(nx, hx * c + hy * n, 0.5) : nx;
      this.limb(
        [
          [pt(nb, -T - 4), 18],
          [pt(hx * c + hy * n - 2, hy * c - hx * n - 16), back ? 17 : 20],
        ],
        SKIN,
      );
      g.save();
      const area = new Path2D(t);
      area.rect(nx - 34, -T - 40, 70, 48);
      g.clip(area);
      if (back) {
        // the collar goes around the nape, seam in the middle
        this.poly(GI.mid, [nx - 40, -T + 22], [nx, -T - 6, nx + 44, -T + 22], [nx + 30, -88], [nx - 28, -88]);
        lap([nb - 25, top + 3], [nb, top + 30], [nb + 24, top + 3]);
        this.line(GI.hi, 2, [nb, -T + 22], [nb - 4, -100, wx * 0.2, -44]);
      } else {
        this.poly(SKIN.lo, [nx - 17, -T - 6], [nx + 18, -T - 6], [fx + 2, -98]);
        this.poly(SKIN.mid, [nx - 7, -T - 8], [nx + 18, -T - 8], [fx + 3, -106]);
        this.line(SKIN.lo, 2.5, [nx + 4, -T + 8], [fx - 2, -118]);
        lap([nx - 21, top], [fx - 16, -120], [wx + 22, -22], 4);
        lap([nx + 23, top], [fx + 10, -112], [wx - 20, -22], 4);
      }
      g.restore();
      // red and white belt
      const bt = new Path2D(`M${-wa - 4},-36 Q0,-24 ${wa + 4},-36 L${wa + 5},-13 Q0,0 ${-wa - 5},-13 Z`);
      this.shape(bt, { lo: WHITE }, () => {
        const n = 9;
        for (let i = 0; i < n; i++) {
          const u = (x: number) => wx + (wa + 12) * sin(Math.max(-1.57, Math.min(1.57, x)));
          const a = (i - n / 2) * 0.42;
          const x0 = u(a);
          const x1 = u(a + 0.42);
          if (x1 - x0 < 3) continue;
          g.fillStyle = i % 2 ? WHITE : RED;
          g.fillRect(x0, -44, x1 - x0 + 0.5, 50);
        }
        this.poly('#3a0a1438', [-wa - 8, -16], [0, -4, wa + 8, -16], [wa + 8, 4], [-wa - 8, 4]);
      });
    });
    s.knot = pt(s.pel.x + wx * cos(s.ln) + 18 * sin(s.ln), s.pel.y - 18 * cos(s.ln) + wx * sin(s.ln));
  }

  private knot(s: Solved) {
    this.at(s.knot, s.ln, () => {
      const p = new Path2D('M-15,-9 Q0,-16 15,-9 L13,9 Q0,15 -13,9 Z');
      this.shape(
        p,
        { lo: RED },
        () => {
          this.poly(WHITE, [-16, -14], [-3, -14], [6, 16], [-16, 16]);
          this.poly('#3a0a1433', [-16, 4], [16, 4], [16, 16], [-16, 16]);
        },
        6,
      );
      this.line(INK, 2.2, [-3, -11], [6, 11]);
    });
  }

  private head(s: Solved) {
    const g = this.g;
    const pain = this.hurt && this.mt < 0.36;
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
      const BR = '#6b3422'; // soft brush inside the face
      // hair: combed back, hairline under the headband
      const hair = new Path2D(
        'M36,-66 C40,-80 36,-92 26,-97 C20,-103 8,-105 -2,-102 C-16,-101 -29,-93 -35,-81 C-41,-72 -41,-60 -39,-50 C-40,-41 -37,-32 -33,-24 L-35,-16 L-27,-19 L-25,-12 L-18,-17 C-12,-20 -8,-26 -6,-34 L0,-60 Z',
      );
      this.shape(
        hair,
        { lo: '#16141c' },
        () => {
          F(
            '#2a2732',
            'M36,-70 C38,-86 28,-95 12,-98 C-8,-100 -24,-92 -31,-76 C-18,-88 0,-90 14,-86 C24,-83 32,-78 36,-70 Z',
          );
          L('#4a4757', 2, 'M28,-88 C12,-96 -8,-95 -20,-86');
          L('#4a4757', 1.8, 'M30,-81 C16,-88 -2,-88 -16,-80');
          L('#3a3745', 1.8, 'M-34,-52 C-34,-42 -31,-34 -26,-27');
          L('#3a3745', 1.8, 'M-27,-52 C-27,-43 -24,-35 -19,-29');
        },
        6,
      );
      // three-quarter view of the face: centre line x = 27, nose between the eyes
      const f = new Path2D(
        'M-8,-66 C-9,-50 -9,-38 -7,-27 C-6,-15 -3,-7 4,-2 C10,4 16,8 24,8 C31,8 35,3 37,-4 C38,-10 40,-17 41,-25 C42,-31 41,-36 39,-41 C40,-46 41,-52 40,-60 L39,-67 L-4,-62 Z',
      );
      this.shape(
        f,
        SKIN,
        () => {
          F(SKIN.mid, 'M1,-78 C0,-56 2,-38 7,-25 C11,-14 19,-4 29,8 L50,8 L50,-78 Z');
          F('#e7a873', 'M9,-36 C12,-29 17,-27 22,-30 C21,-34 16,-37 9,-36 Z');
          F('#e7a873', 'M36,-37 C39,-37 41,-33 40,-28 C38,-28 36,-31 36,-37 Z');
          F('#e7a873', 'M22,-60 C26,-62 33,-62 37,-60 L36,-54 C32,-51 27,-51 24,-54 Z');
          // eye sockets
          F('#b9724a66', 'M6,-50 C12,-55 22,-53 25,-46 C22,-40 10,-38 6,-43 Z');
          F('#b9724a66', 'M30,-47 C33,-53 39,-53 41,-48 L40,-41 C36,-39 32,-41 30,-47 Z');
          // stubble follows the jawline, moustache and chin beard
          F(
            '#5a382b73',
            'M-10,-34 C-4,-28 2,-22 8,-19 C13,-17 16,-20 19,-23 C23,-25 32,-25 36,-22 C38,-20 40,-20 44,-24 L42,10 L2,10 L-12,-10 Z',
          );
          F(
            '#3e2a25c8',
            'M18,-16.500 C20,-21 24,-22.500 28,-21.500 C32,-22.500 35,-21 37,-17 C34,-18.500 31,-18.500 28,-18 C25,-18.500 21,-18.500 18,-16.500 Z',
          );
          F(
            '#3e2a25c8',
            'M19,-6 C22,-8 25,-7 28.500,-7 C31,-7 33,-7.500 35,-7 C36,-2 32,8 25,8 C19,7 17,0 19,-6 Z',
          );
          L('#98908f', 0.9, 'M24,-3 L24.500,3');
          L('#98908f', 0.9, 'M28,-3 L28,4');
          L('#98908f', 0.9, 'M31.500,-4 L31,2');
        },
        6,
      );
      // mouth
      if (pain)
        this.shape(
          new Path2D('M20,-15 C24,-19 33,-19 37,-15 C37,-8 33,-4 28,-4 C23,-4 20,-9 20,-15 Z'),
          { lo: '#4a1013' },
          () => F('#f6f1e6', 'M18,-17 L39,-17 L38,-13 C32,-14 25,-14 20,-13 Z'),
          3.6,
        );
      else {
        F('#b06a50', 'M21.500,-13 C25,-12.500 31,-12.500 35,-13.500 C33,-9.500 24,-9 21.500,-13 Z');
        L(
          '#3b1a14',
          2,
          'M20,-13.500 C23,-13.800 26,-14.500 28.500,-13.800 C31,-14.500 33.500,-14.300 36,-14',
        );
      }
      // lines: cheek, corner of the eye, under the eye
      L('#9a5a3c', 1.5, 'M20.500,-27 C17.500,-24 16.500,-21 16,-17');
      L('#9a5a3c', 1.3, 'M4,-45 L0,-47');
      L('#9a5a3c', 1.3, 'M4,-43 L0,-42');
      L('#9a5a3c', 1.3, 'M10,-37.500 C14,-35.500 18,-36 21,-38');
      // eyes
      const eye = (d: string, x: number, y: number, r: number) => {
        const e = new Path2D(d);
        g.save();
        g.clip(e);
        F('#f6ecdf', d);
        g.fillStyle = '#4a2817';
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
        g.fillStyle = '#120a09';
        g.beginPath();
        g.arc(x, y, r * 0.55, 0, TAU);
        g.fill();
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(x + 1, y - 1.3, 0.9, 0, TAU);
        g.fill();
        g.restore();
      };
      const eyeOpen = pain ? 0 : this.eyeOpen;
      if (eyeOpen < 0.97) {
        L('#9a5a3c', 1.3, 'M8,-45 C12,-49 18,-49 22.500,-45');
        L('#9a5a3c', 1.2, 'M32,-45 C34,-48.500 37,-48.500 39.500,-45.500');
      }
      g.save();
      g.translate(0, -41.5);
      g.scale(1, Math.max(0.04, eyeOpen));
      g.translate(0, 41.5);
      eye(
        'M8,-43.500 C11,-48 18,-48.500 22.500,-43.500 C19,-40.500 12,-40.500 8,-43.500 Z',
        16.5,
        -44.3,
        3.3,
      );
      eye(
        'M31.500,-43.500 C33.500,-47.500 37.500,-47.500 39.500,-44 C38,-41 34,-41 31.500,-43.500 Z',
        36,
        -44.3,
        2.9,
      );
      L(INK, 2.2, 'M7,-43.500 C11,-48.500 18,-49 23,-43.500');
      L(INK, 2, 'M31,-43.500 C33.500,-48 37.500,-48 40,-44.500');
      g.restore();
      L(BR, 1.1, 'M10,-41.500 C14,-40 18,-40 21.500,-42');
      L(BR, 1.1, 'M33,-41.700 C35,-40.500 37,-40.500 38.500,-41.700');
      // eyebrows
      F('#1d181c', 'M4,-50 C9,-56 17,-56 25,-50 L24.500,-47.500 C17,-52 10,-52.500 4,-50 Z');
      F('#1d181c', 'M30,-48 C32,-53 37,-55 41,-53 L40,-51 C36,-51.500 33,-49.500 30.500,-46.500 Z');
      // nose: soft shadow, bridge and tip
      F('#b9724a80', 'M25,-46 C25,-39 23,-34 22,-30 C23,-27 26,-26.500 28,-27 C26,-32 27,-39 28,-46 Z');
      F(
        '#efb683',
        'M28,-44 C29,-38 31,-34 32,-31 C31,-29 29,-29.500 28.500,-31 C27.500,-35 27.500,-40 28,-44 Z',
      );
      L(
        BR,
        1.8,
        'M29.600,-39.500 C31,-36.500 34.400,-33.500 34.800,-30.500 C34.800,-28 32.500,-27 30.500,-27.200',
      );
      L(
        BR,
        1.8,
        'M23.500,-31.500 C21.500,-29.500 22,-26.800 24.500,-26.800 C26,-27.300 27,-26 28.500,-26 C29.500,-26 30,-26.700 30.500,-27.200',
      );
      // temple, sideburn and ear
      F('#1b181f', 'M-10,-66 L5,-66 C5,-58 3,-51 2,-44 C1,-37 -1,-32 -5,-29 L-11,-36 Z');
      for (const x of [-3, -0.2, 2.4]) L('#8f8b93', 1.2, `M${x},-57 L${x - 1.8},${-43 + x}`);
      const e = new Path2D(
        'M-7,-47 C-11,-53 -18,-50 -17,-43 C-17,-36 -14,-30 -10,-29 C-6,-29 -6,-34 -5,-38 C-4,-42 -5,-45 -7,-47 Z',
      );
      this.shape(e, { lo: SKIN.mid }, () => {}, 4.5);
      L('#9a5a3c', 1.6, 'M-9,-45 C-13,-47 -14,-43 -13,-39 C-10,-41 -9,-37 -11,-34');
      // headband
      const h = new Path2D('M-38,-68 Q0,-64 39,-77 L41,-63 Q2,-51 -38,-55 Z');
      this.shape(
        h,
        { lo: WHITE },
        () => {
          this.poly(WHITELO, [-40, -60], [2, -56, 42, -68], [42, -50], [-40, -50]);
          g.fillStyle = RED;
          g.beginPath();
          g.ellipse(27, -67, 5.5, 6, 0, 0, TAU);
          g.fill();
        },
        5.5,
      );
      const n = new Path2D('M-45,-69 Q-36,-73 -34,-63 Q-34,-52 -43,-53 Q-49,-60 -45,-69 Z');
      this.shape(n, { lo: WHITELO }, () => {}, 5);
    });
  }

  /* Side profile, when the body turns its back to the viewer */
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
      this.shape(
        new Path2D(
          'M32,-72 C36,-66 37,-60 36,-54 C36,-50 33,-48 34,-45 C37,-41 43,-36 46,-31 C47,-27 42,-26 37,-26 C37,-24 41,-22 41,-19 C41,-17 38,-16 37,-15 C40,-14 40,-10 37,-8 C36,-6 38,-3 38,1 C38,7 32,10 25,9 C15,8 5,3 -3,-5 C-7,-9 -9,-14 -10,-19 L-27,-27 C-36,-40 -37,-60 -32,-76 C-20,-98 20,-98 32,-72 Z',
        ),
        SKIN,
        () => {
          F(SKIN.mid, 'M-50,-110 L60,-110 L60,20 L-50,20 Z');
          F(SKIN.lo + 'b0', 'M-34,-26 L-10,-24 C-4,-14 4,-6 14,-2 C22,1 30,2 40,2 L40,16 L-34,16 Z');
          F('#e7a873', 'M12,-34 C18,-29 26,-28 31,-32 C28,-37 20,-39 12,-34 Z');
          F('#efb683', 'M35,-44 C38,-40 42,-36 44,-32 C41,-32 37,-36 34,-41 Z');
          // stubble on the jawline, moustache and chin beard
          F(
            '#5a382b80',
            'M-12,-34 C-4,-27 4,-21 12,-19 C18,-21 24,-25 32,-25 C38,-25 42,-24 46,-22 L44,14 L0,14 L-14,-10 Z',
          );
          F('#3e2a25c8', 'M22,-16 C25,-21 31,-24 40,-23 L41,-18 C34,-18.500 28,-17.500 22,-16 Z');
          F('#3e2a25c8', 'M26,-6 C30,-8 35,-7 40,-7 L40,10 L27,10 C23,5 23,-1 26,-6 Z');
          L('#98908f', 0.9, 'M31,-3 L31,4');
          L('#98908f', 0.9, 'M34.500,-3 L34.500,3');
        },
        6,
      );
      F(SKIN.lo, 'M-19,-29 C-17,-32 -14,-31 -11,-28 L-8,-16 L-11,-7 L-16,-10 Z');
      // eye, its corner, lines, nostril and mouth from the side
      F('#f6ecdf', 'M19,-43 C23,-47 29,-47 32,-45 C32,-42 31,-40 29,-39.500 C25,-39 21,-40.500 19,-43 Z');
      g.fillStyle = '#2a160d';
      g.beginPath();
      g.ellipse(29, -43, 2.4, 3.1, 0, 0, TAU);
      g.fill();
      L(INK, 2.4, 'M17,-43 C22,-48.500 29,-48.500 33,-46');
      F('#1d181c', 'M14,-50 C21,-55.500 29,-55.500 36,-52 L35,-48.500 C29,-51 22,-51 15,-47.500 Z');
      L('#9a5a3c', 1.4, 'M15,-44 L11,-46');
      L('#9a5a3c', 1.4, 'M15,-42 L11,-41');
      L('#9a5a3c', 1.5, 'M28,-27 C25,-24 24,-21 24,-18');
      L('#6b3422', 1.9, 'M36,-31 C33.500,-30.500 33.500,-27 36.500,-26.300');
      L('#3b1a14', 2.2, 'M28,-14 C32,-16 35,-16 38,-15.500');
      // hair combed back and sideburn
      this.shape(
        new Path2D(
          'M35,-68 C39,-80 36,-92 26,-97 C20,-103 8,-105 -2,-102 C-16,-101 -29,-93 -35,-81 C-41,-72 -41,-60 -39,-50 C-40,-41 -37,-32 -33,-24 L-35,-16 L-27,-19 L-25,-12 L-18,-17 L-15,-24 L-8,-28 L-2,-34 L4,-40 L8,-62 Z',
        ),
        { lo: '#16141c' },
        () => {
          F(
            '#2a2732',
            'M36,-70 C38,-86 28,-95 12,-98 C-8,-100 -24,-92 -31,-76 C-18,-88 0,-90 14,-86 C24,-83 32,-78 36,-70 Z',
          );
          L('#4a4757', 2, 'M28,-88 C12,-96 -8,-95 -20,-86');
          L('#4a4757', 1.8, 'M30,-81 C16,-88 -2,-88 -16,-80');
          L('#3a3745', 1.8, 'M-34,-50 C-34,-42 -31,-34 -26,-27');
          L('#3a3745', 1.8, 'M-27,-50 C-27,-43 -24,-35 -19,-27');
          L('#3a3745', 1.8, 'M-19,-50 C-18,-43 -16,-37 -12,-31');
          for (const x of [3, 5.5]) L('#8f8b93', 1.2, `M${x},-54 L${x - 1.5},-42`);
        },
        5.5,
      );
      this.shape(
        new Path2D(
          'M3,-47 C-1,-54 -10,-51 -9.500,-43 C-9,-35 -5,-28 -1,-27 C4,-27 5,-33 5,-37 C7,-41 6,-44 3,-47 Z',
        ),
        { lo: SKIN.mid },
        () => {},
        4.5,
      );
      L('#9a5a3c', 1.6, 'M1,-45 C-5,-48 -7,-42 -4,-37 C-2,-39 0,-37 -2,-31');
      // headband and the knot behind
      this.shape(
        new Path2D('M-38,-68 Q0,-66 38,-73 L39,-60 Q2,-53 -38,-55 Z'),
        { lo: WHITE },
        () => {
          this.poly(WHITELO, [-40, -60], [2, -58, 42, -65], [42, -50], [-40, -50]);
          g.fillStyle = RED;
          g.beginPath();
          g.ellipse(36, -66, 3.5, 5.5, 0, 0, TAU);
          g.fill();
        },
        5.5,
      );
      this.shape(
        new Path2D('M-45,-69 Q-36,-73 -34,-63 Q-34,-52 -43,-53 Q-49,-60 -45,-69 Z'),
        { lo: WHITELO },
        () => {},
        5,
      );
    });
  }

  /* Left hook: the forearm turns towards the viewer on the same level as the elbow */
  private hookFore(s: Solved) {
    const g = this.g;
    const d = Math.atan2(s.fw.y - s.fe.y, s.fw.x - s.fe.x);
    const cuff = mix(s.fe, s.fw, 0.6);
    const k = 1.3 - 0.3 * Math.min(1, Math.hypot(s.fw.x - s.fe.x, s.fw.y - s.fe.y) / 80); // a shorter forearm = the fist is closer
    this.limb(
      [
        [s.fe, 17],
        [s.fw, 13 * k],
      ],
      SKINFAR,
    );
    g.save();
    g.translate(s.fw.x, s.fw.y);
    g.scale(k, k);
    this.fist(pt(0, 0), d, SKINFAR);
    g.restore();
    this.limb(
      [
        [s.fe, 29],
        [cuff, 25 * k, 1],
      ],
      GIFAR,
    );
    this.at(cuff, d, () => this.line(GIFAR.hi, 2, [-7, -20 * k], [-2, 0, -7, 20 * k]));
  }

  /* Kicking leg from behind: 'edge' = side kick with the heel, 'top' = round kick with the top of the foot. Without h only the shin is drawn. */
  private backKick(h: Pt | null, k: Pt, a: Pt, kind: 'edge' | 'top', kz = 0, az = 0) {
    const g = this.g;
    const K = 1 + kz * 0.0012;
    const A = 1 + az * 0.0012;
    const d = Math.atan2(a.y - k.y, a.x - k.x);
    const hem = mix(k, a, 0.87);
    this.limb(
      [
        [mix(k, a, 0.6), 12 * A],
        [a, 12 * A],
      ],
      SKIN,
    );
    if (kind === 'edge') {
      // heel first, toes away from the viewer
      this.at(a, d, () => {
        const p = new Path2D(
          'M-13,-13 C-2,-15 8,-20 17,-21 Q25,-21 25,-12 L26,14 Q26,23 17,23 C8,22 -2,15 -13,13 Z',
        );
        this.shape(p, SKIN, () => {
          this.poly(SKIN.mid, [-16, -26], [30, -26], [30, 8], [6, 10, -16, 6]);
          this.poly(SKIN.hi, [-12, -12], [6, -15, 18, -20], [18, -12], [4, -10, -12, -7]);
          this.line(SKIN.lo, 2.4, [17, -17], [14, 0, 17, 18]);
        });
        this.line(SKIN.lo, 2.2, [-6, -6], [2, -4, 6, 2]);
      });
    } else {
      g.save();
      g.translate(a.x, a.y);
      g.scale(A, A);
      this.kickFoot(pt(0, 0), d, SKIN, kind);
      g.restore();
    }
    if (h) {
      this.limb(
        [
          [h, 34],
          [k, 29 * K],
          [hem, 29 * A, 1],
        ],
        GI,
      );
      this.folds(k, h, hem, GI);
    } else
      this.limb(
        [
          [k, 29 * K],
          [hem, 29 * A, 1],
        ],
        GI,
      );
    this.at(hem, d, () => this.line(GI.hi, 2, [-7, -25], [-2, 0, -7, 25]));
  }

  protected paint(s: Solved) {
    this.parts(s, ALL_PARTS);
  }

  private parts(s: Solved, q: Parts) {
    const g = this.g;
    if (q.sh) {
      // shadows on the floor
      g.fillStyle = '#2b0f1255';
      g.beginPath();
      g.ellipse(s.pel.x, 2, 170, 17, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#1d090d99';
      for (const [a] of [[s.na], [s.fa]]) {
        const k = Math.max(0, 1 + (a.y + 26) / 170);
        if (k > 0) {
          g.beginPath();
          g.ellipse(a.x + 16, 1, 46 * k, 8 * k, 0, 0, TAU);
          g.fill();
        }
      }
      this.ribbon(this.band[1], 9, 13, [WHITELO], ['#a08e80']);
      this.ribbon(this.band[0], 10, 15, [WHITE], [WHITELO]);
    }
    const back = s.p.bk > 0.5 && s.p.yaw > 1.85;
    const round = s.p.fk > 0.5; // back = back to the viewer
    const ends = () => {
      this.ribbon(this.belt[1], 15, 17, [WHITE, RED], [WHITELO, REDLO]);
      this.ribbon(this.belt[0], 15, 18, [RED, WHITE], [REDLO, WHITELO]);
    };
    if (q.fa) this.giArm(s.fs, s.fe, s.fw, GIFAR, SKINFAR, true);
    if (back) ends(); // the belt ends stay behind the body
    if (q.fl) this.giLeg(s.fh, s.fk, s.fa, s.p.fa, s.p.fl, GIFAR, SKINFAR);
    if (q.nl) {
      if (back && (s.na.y < -180 || round))
        this.backKick(s.nh, s.nk, s.na, this.move === 'side' ? 'edge' : 'top', s.kz, s.az);
      else this.nearLeg(s);
    }
    if (back && q.fl && q.nl) this.backSkirt(s, GI);
    else {
      if (q.fl) this.giSkirt(s, s.fh, s.fk, GIFAR);
      if (q.nl) this.giSkirt(s, s.nh, s.nk, GI);
    }
    if (q.bo) {
      this.torso(s, back);
      if (!back) {
        ends();
        this.knot(s);
      }
    }
    if (q.he) {
      if (s.p.bk > 0.35) this.profile(s);
      else this.head(s);
    }
    if (back && q.nl && round && s.p.sa > 0.9) this.backKick(null, s.nk, s.na, 'top', s.kz, s.az); // a bent shin is on the viewer's side
    if (s.p.kw > 0.5) this.hookFore(s);
    if (q.na) this.giArm(s.ns, s.ne, s.nw, GI, SKIN);
  }

  private nearLeg(s: Solved) {
    this.giLeg(s.nh, s.nk, s.na, s.p.na, s.p.nl, GI, SKIN);
  }

  /* ---------- Drawing in parts: in a hold the opponent is between them ---------- */
  drawParts(g: Ctx, q: Parts) {
    this.g = g;
    this.parts(this.pose, q);
  }

  drawNearLeg(g: Ctx) {
    this.g = g;
    this.nearLeg(this.pose);
  }

  /* Near arm around the opponent's neck: the forearm goes behind it, the upper arm in front */
  drawForearm(g: Ctx) {
    this.g = g;
    const s = this.pose;
    const cuff = mix(s.ne, s.nw, 0.56);
    this.limb(
      [
        [s.ne, 17],
        [s.nw, 12],
      ],
      SKINFAR,
    );
    this.fist(s.nw, Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x), SKINFAR);
    this.limb(
      [
        [s.ne, 24],
        [cuff, 25, 1],
      ],
      GIFAR,
    );
  }

  drawUpperArm(g: Ctx) {
    this.g = g;
    const s = this.pose;
    this.limb(
      [
        [s.ns, 30],
        [s.ne, 25],
      ],
      GI,
    );
    this.at(mix(s.ns, s.ne, 0.72), Math.atan2(s.ne.y - s.ns.y, s.ne.x - s.ns.x), () => {
      this.line(INK, 2.6, [-6, 16], [2, 6, 0, -4]);
      this.line(GI.hi, 2, [8, 14], [12, 4, 9, -4]);
    });
  }

  /* Motion trail of the round kick */
  drawTrail(g: Ctx) {
    if (this.move !== 'round') {
      this.trail = [];
      return;
    }
    const t = this.mt;
    const s = this.pose;
    if (t < 0.24) this.trail = [];
    else if (t < 0.41) this.trail.push({ x: s.na.x + 10, y: s.na.y - 4, t });
    const q = this.trail.filter((p) => t - p.t < 0.22);
    const n = q.length;
    if (n < 3) return;
    for (const [c, w] of [
      [INK, 40],
      ['#fff4dd', 30],
      ['#f2b56b', 10],
    ] as const) {
      g.strokeStyle = c;
      g.lineCap = 'round';
      for (let i = 1; i < n; i++) {
        g.lineWidth = Math.max(0.5, (w * i) / n - (c === INK ? 0 : 2));
        g.beginPath();
        g.moveTo(q[i - 1].x, q[i - 1].y);
        g.lineTo(q[i].x, q[i].y);
        g.stroke();
      }
    }
  }
}
