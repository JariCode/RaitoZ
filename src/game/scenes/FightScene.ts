/* Match view: arena, fighters and the loop. */
import { Scene } from 'phaser';
import type { GameObjects, Textures } from 'phaser';
import { INK, clamp, lerp, pt, seg } from '../fighters/Fighter';
import type { Ctx } from '../fighters/Fighter';
import type { Exchange, Rival, Stop } from '../fighters/Rival';
import { OPPONENTS } from '../fighters/opponents';
import { Raito } from '../fighters/Raito';
import type { RaitoMove } from '../fighters/Raito';
import { GRIP_X, HITS, SWEPT_LANDS, isGrip } from '../fighters/raitoMoves';
import type { Grip, RivalGrip } from '../fighters/raitoMoves';
import { BLOWS, DUST_AT, LANDS, TAPS, connect, drawHold, dust } from '../grips';
import { bomb, smoke } from '../smoke';
import { star } from '../star';
import {
  LAMPS,
  LAYERS,
  MIST_BACK,
  MIST_FRONT,
  drawGlow,
  drawLamp,
  drawMist,
  arenaScale,
  figureScale,
  lampAngle,
  lampGlow,
  mistAt,
  mistCount,
  rowShift,
  stageY,
} from '../arena';
import type { LayerName, Mist, View } from '../arena';

/* Game event that buttons and keys use to start a move */
export const ACTION = 'action';
/* Game event for walking, crouching and blocking, sent when the held keys change */
export const GO = 'go';
/* Game event that starts a move of the opponent */
export const RIVAL_ACTION = 'rival-action';
/* Game event: RaitoZ gives up in the opponent's hold. Carries the name of the hold. */
export const SUBMISSION = 'submission';

const NEAR = 300; // closest distance to the opponent
const CONTACT = 50; // a blow is aimed this far in front of RaitoZ's centre
const ARMS = 42; // blocking arms stop the blow this much earlier
const LUNGE = 90; // longest hop towards or away from RaitoZ before a blow
const EDGE = 180; // room for the fighter at the edge of the screen
const FX = -50; // Raito's position without an opponent: room for the punch and kick on the right

const BEHIND = 276; // an opponent who goes behind RaitoZ stands this far from him
const ROOM_BEHIND = 200; // RaitoZ cannot walk closer to him than this
const EXPOSED = 84; // impact star of a hit that hurts more than usual

const GRAB = 30; // a hold starts from the starting distance or at most this much further
const CATCH = 0.16; // the opponent's hands reach RaitoZ this long after the start of a hold, seconds
const APPROACH = 620; // speed of the steps before a hold, units per second
const PATIENCE = 2.5; // gives up if RaitoZ is still too far after this time, seconds
const SPACE = { left: 530, right: 650 }; // room a thrown RaitoZ needs on both sides of the centre
const CUT = 0.2; // the picture brightens in this time after a hold, seconds

interface Lamp {
  i: number;
  box: GameObjects.Container;
  glow: GameObjects.Image;
}

export class FightScene extends Scene {
  private raito!: Raito;
  private rival: Rival | null = null;
  /* Attack going on: time since it started, the next strike and how far the opponent hops to reach */
  private attack: { e: Exchange; t: number; next: number; hop: number; stop: number } | null = null;
  /* Hold going on. by = who holds, from = RaitoZ's place when it started, or how far the opponent still is from his own.
     side = how far from the centre RaitoZ was caught, blow = next strike during the hold. */
  private hold:
    | { by: 'raito'; m: Grip; from: number; blow: number }
    | { by: 'rival'; m: RivalGrip; from: number; side: number; blow: number; tapped: boolean }
    | null = null;
  /* The opponent steps close for a hold: distance walked and time. back = returns to the starting place. */
  private approach: { m: RivalGrip; x: number; t: number; back: boolean } | null = null;
  private shift = 0; // the pair is drawn this far from the centre during the opponent's hold
  private landed = false; // RaitoZ's current strike has already hit
  private slip = pt(0, 0); // an opponent hit in the middle of a hop slides back to the starting place
  private swept = false; // RaitoZ is lying on his back after a sweep
  private dark = 0; // time left of the cut after a hold
  private shake = pt(0, 0);
  private behind = 0; // place behind RaitoZ where the opponent goes through the smoke
  private fade!: GameObjects.Rectangle;
  /* Impact star: time since the hit, its size and place */
  private fx = { t: 9, size: 0, x: 0, y: 0 };
  private time0 = 0;
  private D = 0;
  private S = 1;
  private F = 1;
  private GX = 0;
  private GY = 0;
  private V: View = { l: 0, r: 0, t: 0, b: 0 };
  private img!: Record<LayerName | 'fighters', GameObjects.Image>;
  private mistBack!: GameObjects.Container;
  private lampBox!: GameObjects.Container;
  private mistFront!: GameObjects.Container;
  private lamps: Lamp[] = [];

  constructor() {
    super('FightScene');
  }

  create() {
    this.raito = new Raito();
    this.rival = OPPONENTS[this.registry.get('opponent') as number]?.create?.() ?? null;
    this.sprite('glow', 256, 256, drawGlow);
    this.sprite('mist', 512, 160, drawMist);
    this.sprite('lamp', 200, 280, drawLamp);

    // insertion order is drawing order
    const layer = (key: string) => {
      this.canvas(key, 1, 1);
      return this.add.image(0, 0, key).setOrigin(0);
    };
    const wall = layer('wall');
    const back = layer('back');
    const front = layer('front');
    this.mistBack = this.add.container();
    const stage = layer('stage');
    this.lampBox = this.add.container();
    const fighters = layer('fighters');
    this.mistFront = this.add.container();
    this.img = { wall, back, front, stage, fighters, shade: layer('shade') };
    this.fade = this.add.rectangle(0, 0, 1, 1, 0x0d0609).setOrigin(0).setAlpha(0);

    this.raito.x = this.home;
    this.layout();
    this.cameras.main.fadeIn(300, 13, 6, 9);
    const act = (m: RaitoMove) => this.act(m);
    const go = (g: Raito['go']) => {
      this.raito.go = g;
    };
    this.scale.on('resize', this.layout, this);
    this.game.events.on(ACTION, act);
    this.game.events.on(GO, go);
    this.game.events.on(RIVAL_ACTION, this.exchange, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.layout, this);
      this.game.events.off(ACTION, act);
      this.game.events.off(GO, go);
      this.game.events.off(RIVAL_ACTION, this.exchange, this);
    });
  }

  update(_now: number, delta: number) {
    const dt = Math.min(0.05, delta / 1000);
    this.time0 += dt;
    const e = this.attack?.e;
    const high = e?.strikes[this.attack!.next]?.high ?? e?.high;
    if (e?.check) this.raito.threat = e.shin ? 'shin' : 'leg';
    else if (e?.above) this.raito.threat = 'above';
    else if (high) this.raito.threat = 'head';
    else this.raito.threat = e?.weak ?? 'body';
    this.raito.parry = !!e?.weak;
    this.turn();
    this.aim();
    this.raito.update(dt, this.time0);
    this.rival?.update(dt, this.time0);
    this.fx.t += dt;
    this.strike(dt);
    this.hit();
    this.stepIn(dt);
    this.grip(dt);
    this.moveArena(this.time0);
    this.drawFighters();
  }

  /* Raito's starting place */
  private get home() {
    return this.rival ? -this.rival.gap / 2 : FX;
  }

  /* Left edge of the screen for a standing fighter */
  private get edge() {
    return this.V.l / this.F + EDGE;
  }

  /* An opponent goes behind RaitoZ through the smoke: the place is fixed when the cloud rises there.
     The player turns RaitoZ towards it with the direction key. Afterwards he faces his opponent again. */
  private turn() {
    const { rival, raito } = this;
    if (!rival) return;
    const away = rival.goesBehind();
    const cloud = rival.puffs.find((q) => q.where === 'behind');
    let limit = this.edge;
    if (away && cloud && rival.elapsed < cloud.at && !rival.exposed) {
      this.behind = raito.x - BEHIND;
      limit += BEHIND;
    } else if (away) limit = this.behind + ROOM_BEHIND;
    raito.room[0] = Math.min(limit, raito.room[1]);
    if (!away || (rival.spot.at && rival.spot.where === 'home' && !rival.hidden)) raito.turn(1);
    else if (raito.go.x && rival.spot.at) raito.turn(raito.go.x < 0 ? -1 : 1);
  }

  /* RaitoZ's moves. A hold needs both fighters on guard and the opponent close enough. */
  private act(m: RaitoMove) {
    const { raito, rival } = this;
    this.aim();
    if (!isGrip(m)) {
      raito.act(m);
      return;
    }
    const far = rival && rival.gap / 2 - raito.x > rival.gap + GRAB;
    if (!rival || raito.busy || raito.side < 0 || rival.busy || this.attack || this.approach || far) return;
    raito.act(m);
    rival.act(`held-${m}`);
    this.hold = { by: 'raito', m, from: raito.x, blow: 0 };
  }

  /* An attack of the opponent */
  private exchange(move: string) {
    const { rival, raito } = this;
    const e = rival?.exchanges[move];
    if (!rival || !e || rival.busy || this.approach) return;
    if (rival.goesBehind(move) && raito.x - BEHIND < this.edge) return; // no room behind RaitoZ
    if (e.hold) {
      this.approach = { m: move as RivalGrip, x: 0, t: 0, back: false };
      return;
    }
    if (e.raito) {
      // RaitoZ attacks, the opponent blocks or takes the hit
      if (raito.busy) return;
      this.act(e.raito);
      if (rival.can(move)) rival.act(move);
      return;
    }
    rival.act(move);
    this.attack = {
      e,
      t: 0,
      next: 0,
      hop: clamp(rival.gap / 2 - raito.x - (e.reach ?? 0) - CONTACT, -LUNGE, LUNGE),
      stop: 0,
    };
  }

  /* The opponent's hold: steps close, grabs and misses if RaitoZ is in the air or has moved away */
  private stepIn(dt: number) {
    const { approach: a, rival, raito } = this;
    if (!a || !rival) return;
    a.t += dt;
    const extra = rival.gap / 2 - a.x - raito.x - rival.gap; // how much too far RaitoZ still is
    let walking = false;
    if (rival.doing === a.m) {
      if (rival.elapsed < CATCH) return;
      if (extra <= GRAB && !raito.airborne && !raito.holding) {
        this.seize(a.m, extra);
        return;
      }
      rival.miss();
      a.back = true;
    } else if (rival.busy)
      a.back = true; // hit on the way
    else if (a.back) {
      walking = a.x > 0;
      a.x = Math.max(0, a.x - APPROACH * dt);
      if (!walking) this.approach = null;
    } else if (extra <= 1) rival.act(a.m);
    else if (a.t > PATIENCE) a.back = true;
    else {
      walking = true;
      a.x += Math.min(APPROACH * dt, extra);
    }
    rival.walked = a.x;
    rival.stride = clamp(rival.stride + (walking ? dt : -dt) * 10);
  }

  /* RaitoZ is caught: from now on both follow the same hold */
  private seize(m: RivalGrip, from: number) {
    const { rival, raito } = this;
    if (!rival) return;
    const side = raito.x + rival.gap / 2;
    raito.seize(m, rival.elapsed);
    raito.x = -rival.gap / 2;
    raito.update(0, this.time0);
    rival.stride = 0;
    this.shift = side;
    this.approach = null;
    this.slip = pt(0, 0);
    this.hold = { by: 'rival', m, from, side, blow: 0, tapped: false };
  }

  /* The opponent's place: hops to the right distance before the blow and back after it */
  private get rivalAt() {
    const a = this.attack;
    const x = (this.rival?.gap ?? 0) / 2;
    if (this.rival?.travels) return pt(this.placeOf(this.rival.spot), 0);
    if (this.rival?.dodging) return pt(Math.min(x, this.V.r / this.F - this.rival.behind), 0); // stays on the screen
    if (!a) return pt(x - this.slip.x - (this.approach?.x ?? 0), this.slip.y);
    const { strikes } = a.e;
    const go = seg(a.t, 0, strikes[0].at);
    const back = seg(a.t, strikes[strikes.length - 1].at + 0.24, strikes[strikes.length - 1].at + 0.5);
    const hop = a.hop - a.stop;
    return pt(
      x - hop * go * (1 - back),
      -Math.min(14, Math.abs(hop) * 0.3) * (Math.sin(go * Math.PI) + Math.sin(back * Math.PI)),
    );
  }

  /* Place of a stop or a cloud on the stage */
  private placeOf({ where, dx = 0 }: Pick<Stop, 'where' | 'dx'>) {
    return where === 'behind' ? this.behind + dx : (this.rival?.gap ?? 0) / 2 + dx;
  }

  /* Which way the opponent faces on the stage: -1 = left, 1 = right when he is behind RaitoZ */
  private get rivalSide() {
    return this.rival?.spot.where === 'behind' ? 1 : -1;
  }

  /* Tells RaitoZ where the opponent is. Strikes are not aimed at one he cannot see. */
  private aim() {
    const { rival, raito } = this;
    if (!rival) return;
    const x = (this.rivalAt.x - raito.x) * raito.side;
    const { head, body, leg } = rival.marks;
    raito.tracking = rival.exposed;
    raito.target =
      x < 0 || rival.hidden
        ? null
        : { head: pt(x - head.x, head.y), body: pt(x - body.x, body.y), leg: pt(x - leg.x, leg.y) };
  }

  /* RaitoZ's strike: hits only if the fist or foot really touches the opponent */
  private hit() {
    const { rival, raito } = this;
    const h = raito.doing ? HITS[raito.doing] : null;
    const t = raito.elapsed;
    if (!rival || !h || t < h.at || rival.dodging) {
      this.landed = false;
      return;
    }
    if (this.landed || t > h.at + 0.07) return;
    const at = this.rivalAt;
    const p = raito.hitPoint(raito.pose);
    const { side } = raito;
    const x = raito.x + p.x * side;
    // up close the limb already reaches past the opponent, so points behind the tip count too
    for (let back = 0; back <= 75; back += 25)
      if (rival.touches(pt((x - back * side - at.x) * this.rivalSide, p.y - at.y))) {
        this.landed = true;
        if (rival.parrying) {
          const q = rival.contact;
          this.fx = { t: 0, size: 30, x: at.x - q.x, y: at.y + q.y };
          return;
        } // the arm guides it aside
        if (!this.approach && !rival.travels) this.slip = pt(rival.gap / 2 - at.x, at.y); // otherwise he walks back
        this.attack = null;
        this.fx = { t: 0, size: rival.exposed ? EXPOSED : h.size, x: x - back * side, y: p.y };
        rival.takeHit(h.does);
        return;
      }
  }

  /* A hold: RaitoZ moves to its starting place, the hands are tied together and at the end both return to the start */
  private grip(dt: number) {
    const { hold: h, rival, raito } = this;
    const k = Math.exp(-dt * 12);
    this.slip.x *= k;
    this.slip.y *= k;
    this.shake = pt(0, 0);
    this.dark = Math.max(0, this.dark - dt);
    let dark = Math.max(this.dark / CUT, this.fallen());
    if (h && rival) {
      const holder = h.by === 'raito' ? raito : rival;
      const t = holder.elapsed;
      if (holder.doing !== h.m) {
        if (h.by === 'rival' && rival.exchanges[h.m].letsGo) this.letGo();
        else {
          this.release();
          dark = 1;
        }
      } else {
        const soft = h.by === 'rival' && rival.exchanges[h.m].letsGo;
        if (h.by === 'raito') raito.x = lerp(h.from, -GRIP_X, seg(t, 0, 0.17));
        else if (!soft) this.shift = lerp(h.side, this.inView(h.side), seg(t, 0.2, 0.9));
        connect(raito, rival, this.time0);
        const s = h.by === 'rival' ? rival.exchanges[h.m].strikes[h.blow] : null;
        if (s && t > s.at) {
          const q = rival.contact;
          h.blow++;
          this.fx = { t: 0, size: s.size, x: rival.gap / 2 - q.x, y: q.y };
        }
        const b = h.by === 'raito' && h.m === 'wrestle' ? BLOWS[h.blow] : null;
        const land = t - (LANDS[h.m] ?? Infinity);
        if (b && h.by === 'raito' && t > b.at) {
          const q = raito.pose[b.part];
          h.blow++;
          this.fx = { t: 0, size: 50, x: raito.x + q.x + 22, y: q.y + 18 };
        }
        const tap = h.by === 'rival' ? TAPS[h.m] : undefined;
        if (h.by === 'rival' && tap && !h.tapped && t >= tap) {
          h.tapped = true;
          this.game.events.emit(SUBMISSION, h.m);
        }
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const k = land > 0 && !still ? Math.exp(-land * 11) * 7 : 0;
        if (k > 0.1) this.shake = pt(k * Math.sin(land * 80), k * Math.cos(land * 70));
        const left = h.by === 'raito' ? raito.length(h.m) - t : rival.length(h.m) - t;
        if (!soft) dark = Math.max(dark, 1 - left / 0.16);
      }
    }
    this.fade.setAlpha(clamp(dark));
  }

  /* RaitoZ swept off his feet: a small jolt when he lands. At the end he is back in his stance behind a short cut.
     Returns how dark the picture is, 0–1. */
  private fallen() {
    const { raito } = this;
    if (raito.doing !== 'swept') {
      if (this.swept) this.dark = CUT;
      const dark = this.swept ? 1 : 0;
      this.swept = false;
      return dark;
    }
    this.swept = true;
    const land = raito.elapsed - SWEPT_LANDS;
    if (land > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const k = Math.exp(-land * 10) * 9;
      this.shake = pt(k * Math.sin(land * 80), k * Math.cos(land * 70));
    }
    return 1 - (raito.length('swept') - raito.elapsed) / 0.16;
  }

  /* The hold opens: both stay where they are, and the opponent walks back to the starting place */
  private letGo() {
    const { raito } = this;
    raito.x += this.shift;
    if (this.shift < 0) this.approach = { m: this.hold!.m as RivalGrip, x: -this.shift, t: 0, back: true };
    else this.slip = pt(-this.shift, 0);
    if (this.rival) this.rival.walked = Math.max(0, -this.shift);
    this.hold = null;
    this.shift = 0;
  }

  /* The hold is over: both return to the start behind a short cut */
  private release() {
    const { raito, rival } = this;
    raito.stop();
    rival?.stop();
    raito.x = this.home;
    raito.update(0, this.time0);
    rival?.update(0, this.time0);
    this.hold = null;
    this.shift = 0;
    this.dark = CUT;
  }

  /* Nearest place to x where a thrown RaitoZ stays on the screen */
  private inView(x: number) {
    const half = this.V.r / this.F;
    return Math.max(SPACE.left - half, Math.min(half - SPACE.right, x));
  }

  /* Checks whether the blow lands. RaitoZ is only hit if it really touches him. */
  private strike(dt: number) {
    const { attack: a, rival, raito } = this;
    if (!a || !rival) return;
    a.t += dt;
    const s = a.e.strikes[a.next];
    if (!a.next) a.stop = ARMS * (a.e.low ? raito.retreat : raito.shield); // a sweep falls short of a retreating RaitoZ
    if (!s) {
      if (!rival.busy) this.attack = null;
      return;
    }
    if (a.t < s.at) return;
    if (a.t > (s.until ?? s.at + 0.07)) {
      rival.whiffed();
      a.next++;
      return;
    }
    if ((s.high ?? a.e.high) && raito.crouching) return;
    if (a.e.low && raito.retreat > 0.5) return;
    const at = this.rivalAt;
    const face = this.rivalSide;
    const { side } = raito;
    const fromBehind = (at.x - raito.x) * side < 0;
    const blocked = raito.blocking && !a.e.low && !fromBehind; // no block stops a sweep or a blow from behind
    const p = rival.contact;
    const x = at.x + p.x * face;
    const y = at.y + p.y;
    // up close the limb already reaches past him, so points behind the tip count too.
    // Blocking arms stop the blow before the body, so a low punch may end just short of it.
    const deeper = [0, 25, 50, 75, 100, 125, 150, ...(blocked ? [-25, -50] : [])];
    for (const back of deeper) {
      const q = pt((x - back * face - raito.x) * side, y);
      if (!(a.e.low || (a.e.shin && !raito.checking) ? raito.touchesLegs(q) : raito.touches(q))) continue;
      // a stumble forwards comes only from behind
      const does = s.does ?? a.e.does;
      raito.takeHit(q, a.e.light, does === 'stumble' && !fromBehind ? 'hurtHead' : does, blocked, fromBehind);
      this.fx = { t: 0, size: s.size * (blocked ? 0.6 : 1), x: x - Math.max(0, back) * face, y };
      a.next++;
      return;
    }
  }

  private canvas(key: string, w: number, h: number) {
    if (!this.textures.exists(key)) {
      // createCanvas would force CPU drawing (willReadFrequently), so the canvas is created here
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d');
      return this.textures.addCanvas(key, c)!;
    }
    const t = this.textures.get(key) as Textures.CanvasTexture;
    t.setSize(w, h);
    return t;
  }

  private sprite(key: string, w: number, h: number, draw: (k: Ctx) => void) {
    if (this.textures.exists(key)) return;
    const t = this.canvas(key, w, h);
    draw(t.context);
    t.refresh();
  }

  private world(k: Ctx) {
    const q = this.D * this.S;
    k.setTransform(q, 0, 0, q, this.D * this.GX, this.D * this.GY);
  }

  /* Coordinates of a fighter: the same size as at the end of the intro. flip = -1 mirrors the fighter. size = larger than RaitoZ. */
  private place(k: Ctx, fx = 0, flip = 1, fy = 0, size = 1) {
    const q = this.D * this.S * this.F;
    k.setTransform(
      q * size * flip,
      0,
      0,
      q * size,
      this.D * this.GX + (fx + this.shift + this.shake.x) * q,
      this.D * this.GY + (fy + this.shake.y) * q,
    );
  }

  /* Fits everything to the screen. Layers are drawn only here: at start and when the size changes. */
  private layout() {
    const w = this.scale.width;
    const h = this.scale.height;
    const D = 1 / this.scale.zoom;
    const old = this.img.wall.texture.source[0];
    if (!w || !h || (D === this.D && w === old.width && h === old.height)) return;
    const W = w / D;
    const H = h / D;
    this.D = D;
    const S = (this.S = arenaScale(W, H));
    this.F = figureScale(W, H);
    const GX = (this.GX = W / 2);
    const GY = (this.GY = stageY(W, H));
    const V = (this.V = { l: -GX / S, r: (W - GX) / S, t: -GY / S, b: (H - GY) / S });
    const left = this.edge;
    if (this.rival) this.rival.sky = -V.t / this.F;
    this.raito.room = [left, Math.max(left, this.rival ? this.rival.gap / 2 - NEAR : V.r / this.F - EDGE)];

    for (const key of Object.keys(LAYERS) as LayerName[]) {
      const t = this.canvas(key, w, h);
      const k = t.context;
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.clearRect(0, 0, w, h);
      this.world(k);
      LAYERS[key](k, V);
      t.refresh();
      this.img[key].setTexture(key);
    }
    this.canvas('fighters', w, h);
    this.img.fighters.setTexture('fighters');

    for (const box of [this.mistBack, this.lampBox, this.mistFront]) {
      box.removeAll(true);
      box.setPosition(D * GX, D * GY).setScale(D * S);
    }
    this.fillMist(this.mistBack, MIST_BACK);
    this.fillMist(this.mistFront, MIST_FRONT);
    this.hangLamps();
    this.fade.setSize(w, h);
  }

  private hangLamps() {
    const V = this.V;
    this.lamps = [];
    LAMPS.forEach(([x, y, s], i) => {
      if (x < V.l - 120 || x > V.r + 120) return;
      const top = V.t - 20;
      const len = y - top;
      const cord = this.add
        .rectangle(0, 0, 3, Math.max(0, len - 48 * s), parseInt(INK.slice(1), 16))
        .setOrigin(0.5, 0);
      const glow = this.add.image(0, len, 'glow').setDisplaySize(300 * s, 300 * s);
      const lamp = this.add.image(0, len, 'lamp').setDisplaySize(100 * s, 140 * s);
      const box = this.add.container(x, top, [cord, glow, lamp]);
      this.lampBox.add(box);
      this.lamps.push({ i, box, glow });
    });
  }

  private fillMist(box: GameObjects.Container, m: Mist) {
    for (let i = mistCount(this.V, m); i--;)
      box.add(
        this.add
          .image(0, 0, 'mist')
          .setOrigin(0)
          .setDisplaySize(512 * m.sc, 160 * m.sc)
          .setAlpha(m.al),
      );
  }

  private moveMist(box: GameObjects.Container, m: Mist, t: number) {
    (box.list as GameObjects.Image[]).forEach((img, i) => {
      const q = mistAt(this.V, m, i, box.length, t);
      img.setPosition(q.x, q.y);
    });
  }

  private moveArena(t: number) {
    const [back, front] = rowShift(t);
    const dy = (v: number) => Math.round(v * this.D * this.S * 4) / 4;
    this.img.back.y = dy(back);
    this.img.front.y = dy(front);
    this.moveMist(this.mistBack, MIST_BACK, t);
    this.moveMist(this.mistFront, MIST_FRONT, t);
    for (const { i, box, glow } of this.lamps) {
      box.rotation = lampAngle(t, i);
      glow.alpha = lampGlow(t, i);
    }
  }

  private drawFighters() {
    const t = this.canvas('fighters', this.scale.width, this.scale.height);
    const k = t.context;
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.clearRect(0, 0, t.width, t.height);
    const { rival, raito, fx } = this;
    if (!rival) {
      this.place(k, raito.x);
      raito.draw(k);
      t.refresh();
      return;
    }
    if (this.hold) {
      const { by, m } = this.hold;
      // an opponent who grabbed from a wrong distance slides to his place
      const late =
        this.hold.by === 'rival' ? this.hold.from * (1 - seg(rival.elapsed, CATCH, CATCH + 0.17)) : 0;
      drawHold(
        k,
        raito,
        rival,
        () => this.place(k, raito.x, raito.pose.p.dir),
        () => this.place(k, rival.gap / 2 + late, -rival.pose.p.dir, 0, rival.size),
        () => this.place(k),
      );
      const land = LANDS[m];
      this.place(k);
      if (land && by === 'raito')
        dust(
          k,
          rival.gap / 2 - rival.pose.pel.x * rival.size + (m === 'wrestle' ? 70 : 60),
          raito.elapsed - land,
        );
      if (land && this.hold.by === 'rival')
        dust(k, raito.x + raito.pose.pel.x + (DUST_AT[this.hold.m] ?? -60), rival.elapsed - land);
      star(k, fx.x, fx.y, fx.size, fx.t);
      t.refresh();
      return;
    }
    const { x, y } = this.rivalAt;
    const drawRaito = () => {
      this.place(k, raito.x, raito.side);
      raito.drawTrail(k);
      raito.draw(k);
    };
    const drawRival = () => {
      if (rival.hidden) return;
      this.place(k, x, rival.pose.p.dir * this.rivalSide, y, rival.size);
      rival.draw(k);
    };
    if (!rival.hidden) {
      this.place(k, x, rival.pose.p.dir * this.rivalSide, y, rival.size);
      rival.drawTrail(k, rival.pose);
    }
    if (rival.inFront) {
      drawRaito();
      drawRival();
    } else {
      drawRival();
      drawRaito();
    }
    this.place(k);
    const ball = rival.bombAt;
    if (ball) bomb(k, x - ball.x, ball.y);
    for (const q of rival.puffs) smoke(k, this.placeOf(q), rival.elapsed - q.at);
    for (const [at, dx] of (rival.doing && rival.exchanges[rival.doing]?.dust) || [])
      dust(k, x + dx, rival.elapsed - at);
    if (raito.doing === 'swept') dust(k, raito.x + raito.pose.pel.x - 70, raito.elapsed - SWEPT_LANDS);
    star(k, fx.x, fx.y, fx.size, fx.t);
    t.refresh();
  }
}
