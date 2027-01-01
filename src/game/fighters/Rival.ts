/* Shared base for opponents: a fighter that also has an introduction before the match. */
import { Fighter, mix, pt, solve } from './Fighter';
import type { Body, Ctx, Keyframe, Pose, Pt, Solved } from './Fighter';
import { reactions } from './reactions';
import type { Hurt, RaitoMove, Zone } from './raitoMoves';

/* One blow: it can land between at and until (seconds), size = impact star */
export interface Strike {
  at: number;
  until?: number;
  size: number;
}

/* reach = how far the blow lands from the attacker. high = at head height, passes over a crouching fighter.
   above = comes down from above. light = barely hurts. low = sweeps the legs, a jump avoids it.
   does = RaitoZ's reaction to a body or leg hit, when it is not the usual one.
   raito = RaitoZ attacks with this strike and the opponent answers: blocks with the move of the same name or takes the hit. */
export interface Exchange {
  strikes: Strike[];
  reach?: number;
  high?: boolean;
  above?: boolean;
  light?: boolean;
  low?: boolean;
  does?: 'gut' | 'gutFar' | 'fall';
  raito?: RaitoMove;
}

/* Reactions that show pain on the face: from and until which moment, in seconds */
const PAIN: Record<string, [number, number]> = {
  hurtHead: [0, 0.45],
  hurtBody: [0, 0.45],
  push: [0, 0.45],
  'held-throw': [0.94, 9],
  'held-lock': [0.94, 9],
  'held-wrestle': [0.67, 9],
  'held-choke': [1.1, 9],
};

export abstract class Rival extends Fighter<string> {
  /* Head and body at rest, RaitoZ aims at these */
  readonly targets: Record<Zone, Pt>;
  /* Length of a straight arm */
  readonly reach: number;

  /* gap = distance between the fighters in the match. Hits and holds come for every opponent from reactions, moves can replace them. */
  constructor(
    body: Body,
    stance: Pose,
    moves: Record<string, Keyframe[]>,
    readonly gap = 366,
  ) {
    super(body, stance, { ...reactions(body, stance, gap), ...moves });
    this.reach = body.upper + body.fore - 2;
    const s = solve(body, stance, 0, 0);
    this.targets = { head: pt(s.head.x + 10, s.head.y - 30), body: mix(s.pel, s.chest, 0.45) };
  }

  /* How each move hits */
  readonly exchanges: Record<string, Exchange> = {};
  /* Point where the current attack hits */
  hitPoint(s: Solved): Pt {
    return s.nw;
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

  /* Motion trail of an attack, drawn behind both fighters */
  drawTrail(_g: Ctx, _s: Solved) {}

  /* RaitoZ's strike lands: interrupts whatever was going on */
  takeHit(does: Hurt) {
    this.react(does);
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
    const g = this.g,
      r = Math.atan2(b.y - a.y, b.x - a.x);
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
  abstract entrance(t: number): { pose: Pose; x: number };
  /* Times of the impact stars in the introduction, in seconds, and their centre */
  readonly impacts: readonly number[] = [];
  impactPoint(s: Solved): Pt {
    return s.chest;
  }

  /* Pose and background colours on the split screen: centre, middle, edge and rays */
  abstract readonly versusPose: Pose;
  abstract readonly colors: readonly [string, string, string, string];
}
