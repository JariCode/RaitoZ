/* Shared base for opponents: a fighter that also has an introduction before the match. */
import { Fighter, mix, pt, solve, stepping } from './Fighter';
import type { Body, Ctx, Keyframe, Pose, Pt, Solved } from './Fighter';
import { reactions } from './reactions';
import type { Parts } from './Raito';
import type { Hurt, RaitoMove, Zone } from './raitoMoves';

/* One blow: it can land between at and until (seconds), size = impact star */
export interface Strike {
  at: number;
  until?: number;
  size: number;
  /* These replace the same values of the whole move */
  high?: boolean;
  does?: Exchange['does'];
}

/* Places of an opponent who moves through smoke: his own, behind RaitoZ or where he was when the move started */
type Where = 'home' | 'behind' | 'same';
/* From which moment he is there, how much further from it (positive = forwards) and hidden or not */
export interface Stop {
  at: number;
  where: Where;
  dx?: number;
  hidden?: boolean;
}

/* A cloud of smoke: when it starts and where */
export interface Puff {
  at: number;
  where: Where;
  dx?: number;
}

/* reach = how far the blow lands from the attacker. high = at head height, passes over a crouching fighter.
   above = comes down from above. light = barely hurts. low = sweeps the legs, a jump avoids it.
   does = RaitoZ's reaction to a body or leg hit, when it is not the usual one. rapid, clawed, slapped and chopped cover a whole series of hits to the head, reeled is a hard kick to the head.
   raito = RaitoZ attacks with this strike and the opponent answers: blocks with the move of the same name or takes the hit.
   dodge = the opponent gets out of the way of RaitoZ's strike, it never lands.
   weak = RaitoZ blocks it by himself when he stands still. The value tells how high his arms meet it.
   check = a kick at the legs, RaitoZ blocks it with a raised shin. A sweep (low) cannot be blocked, only avoided by moving back or jumping.
   shin = hits the shins, otherwise like any kick. dust = rises at these times and distances from his place, positive = away from RaitoZ.
   hold = grabs RaitoZ: he is drawn behind the opponent or between the body and the near arm. The strikes land during the hold.
   letsGo = the hold opens without a cut and both stay where they are. */
export interface Exchange {
  strikes: Strike[];
  reach?: number;
  high?: boolean;
  above?: boolean;
  light?: boolean;
  low?: boolean;
  weak?: 'low' | 'body';
  check?: boolean;
  shin?: boolean;
  dust?: [time: number, x: number][];
  does?:
    | 'gut'
    | 'gutFar'
    | 'pushed'
    | 'buckle'
    | 'swept'
    | 'rapid'
    | 'clawed'
    | 'reeled'
    | 'slapped'
    | 'flung'
    | 'stumble'
    | 'staggered'
    | 'chopped'
    | 'tripped'
    | 'fall';
  raito?: RaitoMove;
  dodge?: boolean;
  hold?: 'front' | 'between';
  letsGo?: boolean;
}

/* Parts of an opponent when RaitoZ is drawn between them: far arm, body with the legs and head, near arm */
export type RivalParts = Partial<Record<'far' | 'body' | 'near', boolean>>;

/* One layer of a hold, from back to front: RaitoZ, his near arm again, the whole opponent, some of the parts of either one
   or a drawing of its own in the coordinates of the opponent or of the stage */
export type HoldLayer =
  | 'raito'
  | 'raitoArm'
  | 'rival'
  | RivalParts
  | { raito: Parts }
  | { rival: (g: Ctx) => void }
  | ((g: Ctx) => void);

/* Lighting of the introduction, when it is not the usual one: darkness of the hall and of the figure 0–1, strength and width of the spotlight,
   colours of the beam, of the floor in the middle and at the edge, and of the glow */
export interface Lights {
  room: number;
  on: number;
  wide: number;
  colors: readonly [string, string, string, string];
  figure: number;
}

const STEP = 110; // length of a step
const BEHIND = 90; // room for a foot or the head at the edge of the screen

/* Reactions that show pain on the face: from and until which moment, in seconds */
const PAIN: Record<string, [number, number]> = {
  hurtHead: [0, 0.45],
  hurtBody: [0, 0.45],
  hurtLeg: [0, 0.8],
  caught: [0, 0.5],
  push: [0, 0.45],
  'held-throw': [0.94, 9],
  'held-lock': [0.94, 9],
  'held-wrestle': [0.67, 9],
  'held-choke': [1.1, 9],
};

export abstract class Rival extends Fighter<string> {
  /* Head, body and front knee at rest, RaitoZ aims at these */
  readonly targets: Record<Zone, Pt>;
  /* Length of a straight arm */
  readonly reach: number;

  /* size = how much larger than RaitoZ the figure is drawn. Poses are in its own coordinates, targets and contact on the stage.
     gap = distance between the fighters in the match. Hits and holds come for every opponent from reactions, moves can replace them. */
  constructor(
    body: Body,
    stance: Pose,
    moves: Record<string, Keyframe[]>,
    readonly gap = 366,
    readonly size = 1,
  ) {
    super(body, stance, { ...reactions(body, stance, gap, size), ...moves });
    this.reach = body.upper + body.fore - 2;
    const s = solve(body, stance, 0, 0);
    this.targets = {
      head: this.onStage(pt(s.head.x + 10, s.head.y - 30)),
      body: this.onStage(mix(s.pel, s.chest, 0.45)),
      leg: this.onStage(s.fk),
    };
  }

  /* ---------- Moving through smoke ---------- */
  protected readonly stops: Record<string, Stop[]> = {};
  protected readonly clouds: Record<string, Puff[]> = {};
  protected same: Pick<Stop, 'where' | 'dx'> = { where: 'home' }; // place where the present move started

  /* Where he is now */
  get spot(): Stop {
    const stops = this.move ? this.stops[this.move] : undefined;
    const stop = stops?.findLast((q) => this.mt >= q.at);
    if (!stop) return { at: 0, where: 'home' };
    return stop.where === 'same' ? { ...stop, ...this.same } : stop;
  }

  get hidden() {
    return !!this.spot.hidden;
  }

  /* Does the move go through the smoke? */
  get travels() {
    return !!this.move && this.move in this.stops;
  }

  /* Does the move go behind RaitoZ? */
  goesBehind(move = this.move) {
    const stops = move ? this.stops[move] : undefined;
    return !!stops?.some((q) => (q.where === 'same' ? this.same : q).where === 'behind');
  }

  /* Clouds of the present move */
  get puffs(): Puff[] {
    const clouds = this.move ? this.clouds[this.move] : undefined;
    const { where, dx = 0 } = this.same;
    return (clouds ?? []).map((q) => (q.where === 'same' ? { at: q.at, where, dx: dx + (q.dx ?? 0) } : q));
  }

  /* A smoke bomb in the air, in the figure's coordinates */
  get bombAt(): Pt | null {
    return null;
  }

  /* Would a hit hurt more than usual right now? */
  get exposed() {
    return false;
  }

  /* A strike hit nothing */
  whiffed() {}

  /* What RaitoZ aims at right now. An exposed opponent is not in his stance, so he aims at where the opponent really is. */
  get marks(): Record<Zone, Pt> {
    if (!this.exposed) return this.targets;
    const s = this.pose;
    return {
      head: this.onStage(pt(s.head.x + 10, s.head.y - 30)),
      body: this.onStage(mix(s.pel, s.chest, 0.45)),
      leg: this.onStage(s.fk),
    };
  }

  /* Height of the top of the screen above the floor */
  sky = 0;

  /* A point of the figure in the size of the stage */
  onStage(q: Pt): Pt {
    return pt(q.x * this.size, q.y * this.size);
  }

  /* How each move hits */
  readonly exchanges: Record<string, Exchange> = {};
  /* Point where the current attack hits */
  hitPoint(s: Solved): Pt {
    return s.nw;
  }

  /* The same point at the present moment on the stage, measured from his place */
  get contact() {
    return this.onStage(this.hitPoint(this.pose));
  }

  /* An attacker is drawn in front of RaitoZ */
  get inFront() {
    const e = this.move ? this.exchanges[this.move] : null;
    return !!e && !e.raito;
  }

  /* Blocking RaitoZ's strike right now */
  get parrying() {
    return !!this.move && !!this.exchanges[this.move]?.raito;
  }

  /* Getting out of the way of RaitoZ's strike right now */
  get dodging() {
    return !!this.move && !!this.exchanges[this.move]?.dodge;
  }

  /* How far behind his place he reaches, feet and head included */
  get behind() {
    const { na, fa, head } = this.pose;
    return BEHIND - Math.min(na.x, fa.x, head.x) * this.size;
  }

  /* q is on the stage, measured from his place. A figure turned away is mirrored, so the point is too. */
  touches(q: Pt) {
    return this.meets(pt((q.x / this.size) * this.pose.p.dir, q.y / this.size));
  }

  /* The same in the figure's own coordinates */
  protected meets(q: Pt) {
    return super.touches(q);
  }

  /* Step towards RaitoZ before a hold: distance walked and how much of the step shows, 0–1 */
  walked = 0;
  stride = 0;
  protected posture(p: Pose, _dt: number): Pose {
    return this.stride ? stepping(p, (this.walked / STEP) % 1, this.stride, STEP) : p;
  }

  /* How RaitoZ is held right now */
  get grabbing() {
    return this.move ? this.exchanges[this.move]?.hold : undefined;
  }

  /* Where the hands hold RaitoZ's waist (gw): how far along the line from the chest to the hip and how far beside it, near and far hand */
  readonly waist: readonly [number, number, number, number] = [0.72, 40, 0.55, 44];

  /* Drawing order of the present hold */
  get layers(): HoldLayer[] {
    return this.grabbing === 'between'
      ? [{ far: true }, { body: true }, 'raito', { near: true }]
      : [{ far: true }, 'raito', { body: true, near: true }];
  }

  /* Where RaitoZ's far wrist is kept on the stage, when the opponent is drawn from the front */
  get heldWrist(): Pt | null {
    return null;
  }

  /* Elbow and wrist of RaitoZ's near arm on the stage, when the opponent bends it. shoulder = where that arm starts. */
  pinArm(_shoulder: Pt): { elbow: Pt; wrist: Pt } | null {
    return null;
  }

  /* The hold did not reach RaitoZ */
  miss() {
    this.react('missed');
  }

  /* Draws only some parts. Only opponents with holds need this. */
  drawParts(g: Ctx, q: RivalParts) {
    if (q.body) this.draw(g);
  }

  /* Motion trail of an attack, drawn behind both fighters */
  drawTrail(_g: Ctx, _s: Solved) {}

  /* RaitoZ's strike lands: interrupts whatever was going on */
  takeHit(does: Hurt) {
    this.react(this.can(does) ? does : 'hurtBody');
  }

  protected get pain() {
    const p = this.move ? PAIN[this.move] : null;
    return !!p && this.mt > p[0] && this.mt < p[1];
  }

  /* Near forearm again on top of RaitoZ's sleeve, when the opponent holds the choking arm */
  drawForearm(g: Ctx) {
    this.g = g;
    this.forearm(this.pose);
  }

  protected abstract forearm(s: Solved): void;
  /* The held far arm again on top of RaitoZ. With from, only the part from that point to the hand. */
  drawHeldArm(g: Ctx, from?: Pt) {
    this.g = g;
    const s = this.pose;
    g.save();
    if (from) this.cut(from, s.fe, s.fw);
    this.farArm(s);
    g.restore();
  }

  /* Leaves only what is beyond q in the direction from a to b */
  private cut(q: Pt, a: Pt, b: Pt) {
    const g = this.g;
    const r = Math.atan2(b.y - a.y, b.x - a.x);
    g.translate(q.x, q.y);
    g.rotate(r);
    g.beginPath();
    g.rect(0, -400, 500, 800);
    g.rotate(-r);
    g.translate(-q.x, -q.y);
    g.clip();
  }

  protected abstract farArm(s: Solved): void;

  /* Pose and distance from the spotlight when t seconds have passed in the introduction */
  abstract entrance(t: number): { pose: Pose; x: number; hidden?: boolean };
  /* Is he only a shadow until he steps into the light? */
  readonly shadowed: boolean = true;
  /* His own lighting */
  lights(_t: number): Lights | null {
    return null;
  }

  /* What shows even when the figure is in the dark */
  drawInDark(_g: Ctx, _s: Solved, _t: number) {}

  /* Times of the impact stars in the introduction, in seconds, and their centre */
  readonly impacts: readonly number[] = [];
  impactPoint(s: Solved): Pt {
    return s.chest;
  }

  /* Times in the introduction when a stomp shakes the screen, in seconds */
  readonly stomps: readonly number[] = [];
  /* What flies in the air during the introduction, in the figure's coordinates */
  drawEffects(_g: Ctx, _t: number) {}

  /* Pose and background colours on the split screen: centre, middle, edge and rays */
  abstract readonly versusPose: Pose;
  abstract readonly colors: readonly [string, string, string, string];
}
