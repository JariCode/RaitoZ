/* Match view: arena, fighters and the loop. */
import { Scene } from 'phaser';
import type { GameObjects, Textures } from 'phaser';
import { INK, clamp, lerp, pt, seg } from '../fighters/Fighter';
import type { Ctx } from '../fighters/Fighter';
import type { Exchange, Rival } from '../fighters/Rival';
import { OPPONENTS } from '../fighters/opponents';
import { Raito } from '../fighters/Raito';
import type { RaitoMove } from '../fighters/Raito';
import { GRIP_X, HITS, isGrip } from '../fighters/raitoMoves';
import type { Grip } from '../fighters/raitoMoves';
import { BLOWS, LANDS, connect, drawHold, dust } from '../grips';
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

const NEAR = 300; // closest distance to the opponent
const CONTACT = 50; // a blow is aimed this far in front of RaitoZ's centre
const ARMS = 42; // blocking arms stop the blow this much earlier
const LUNGE = 90; // longest hop towards or away from RaitoZ before a blow
const EDGE = 180; // room for the fighter at the edge of the screen
const FX = -50; // Raito's position without an opponent: room for the punch and kick on the right

const GRAB = 30; // a hold starts from the starting distance or at most this much further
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
  /* Hold going on: RaitoZ's place when it started and the next punch from the top */
  private hold: { m: Grip; from: number; blow: number } | null = null;
  private landed = false; // RaitoZ's current strike has already hit
  private slip = pt(0, 0); // an opponent hit in the middle of a hop slides back to the starting place
  private dark = 0; // time left of the cut after a hold
  private shake = pt(0, 0);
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
    const wall = layer('wall'),
      back = layer('back'),
      front = layer('front');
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
    const act = (m: RaitoMove) => this.act(m),
      go = (g: Raito['go']) => {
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
    this.raito.threat = e?.above ? 'above' : e?.high ? 'head' : 'body';
    this.aim();
    this.raito.update(dt, this.time0);
    this.rival?.update(dt, this.time0);
    this.fx.t += dt;
    this.strike(dt);
    this.hit();
    this.grip(dt);
    this.moveArena(this.time0);
    this.drawFighters();
  }

  /* Raito's starting place */
  private get home() {
    return this.rival ? -this.rival.gap / 2 : FX;
  }

  /* RaitoZ's moves. A hold needs both fighters on guard and the opponent close enough. */
  private act(m: RaitoMove) {
    const { raito, rival } = this;
    this.aim();
    if (!isGrip(m)) {
      raito.act(m);
      return;
    }
    if (!rival || raito.busy || rival.busy || this.attack || rival.gap / 2 - raito.x > rival.gap + GRAB)
      return;
    raito.act(m);
    rival.act(`held-${m}`);
    this.hold = { m, from: raito.x, blow: 0 };
  }

  /* An attack of the opponent */
  private exchange(move: string) {
    const { rival, raito } = this,
      e = rival?.exchanges[move];
    if (!rival || !e || rival.busy) return;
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

  /* The opponent's place: hops to the right distance before the blow and back after it */
  private get rivalAt() {
    const a = this.attack,
      x = (this.rival?.gap ?? 0) / 2;
    if (!a) return pt(x - this.slip.x, this.slip.y);
    const { strikes } = a.e,
      go = seg(a.t, 0, strikes[0].at),
      back = seg(a.t, strikes[strikes.length - 1].at + 0.24, strikes[strikes.length - 1].at + 0.5);
    const hop = a.hop - a.stop;
    return pt(
      x - hop * go * (1 - back),
      -Math.min(14, Math.abs(hop) * 0.3) * (Math.sin(go * Math.PI) + Math.sin(back * Math.PI)),
    );
  }

  /* Tells RaitoZ where the opponent is */
  private aim() {
    const { rival, raito } = this;
    if (!rival) return;
    const x = this.rivalAt.x - raito.x,
      { head, body } = rival.targets;
    raito.target = { head: pt(x - head.x, head.y), body: pt(x - body.x, body.y) };
  }

  /* RaitoZ's strike: hits only if the fist or foot really touches the opponent */
  private hit() {
    const { rival, raito } = this,
      h = raito.doing ? HITS[raito.doing] : null,
      t = raito.elapsed;
    if (!rival || !h || t < h.at) {
      this.landed = false;
      return;
    }
    if (this.landed || t > h.at + 0.07) return;
    const at = this.rivalAt,
      p = raito.hitPoint(raito.pose),
      x = raito.x + p.x;
    // up close the limb already reaches past the opponent, so points behind the tip count too
    for (let back = 0; back <= 75; back += 25)
      if (rival.touches(pt(at.x - x + back, p.y - at.y))) {
        this.landed = true;
        if (rival.parrying) {
          const q = rival.hitPoint(rival.pose);
          this.fx = { t: 0, size: 30, x: at.x - q.x, y: at.y + q.y };
          return;
        } // the arm guides it aside
        this.slip = pt(rival.gap / 2 - at.x, at.y);
        this.attack = null;
        rival.takeHit(h.does);
        this.fx = { t: 0, size: h.size, x: x - back, y: p.y };
        return;
      }
  }

  /* A hold: RaitoZ moves to its starting place, the hands are tied together and at the end both return to the start */
  private grip(dt: number) {
    const { hold: h, rival, raito } = this,
      k = Math.exp(-dt * 12);
    this.slip.x *= k;
    this.slip.y *= k;
    this.shake = pt(0, 0);
    this.dark = Math.max(0, this.dark - dt);
    let dark = this.dark / CUT;
    if (h && rival) {
      const t = raito.elapsed;
      if (raito.doing !== h.m) {
        rival.stop();
        rival.update(0, this.time0);
        raito.x = this.home;
        this.hold = null;
        this.dark = CUT;
        dark = 1;
      } else {
        raito.x = lerp(h.from, -GRIP_X, seg(t, 0, 0.17));
        connect(raito, rival, this.time0);
        const b = h.m === 'wrestle' ? BLOWS[h.blow] : null,
          land = t - (LANDS[h.m] ?? Infinity);
        if (b && t > b.at) {
          const q = raito.pose[b.part];
          h.blow++;
          this.fx = { t: 0, size: 50, x: raito.x + q.x + 22, y: q.y + 18 };
        }
        const s =
          land > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.exp(-land * 11) * 7 : 0;
        if (s > 0.1) this.shake = pt(s * Math.sin(land * 80), s * Math.cos(land * 70));
        dark = Math.max(dark, 1 - (raito.length(h.m) - t) / 0.16);
      }
    }
    this.fade.setAlpha(clamp(dark));
  }

  /* Checks whether the blow lands. RaitoZ is only hit if it really touches him. */
  private strike(dt: number) {
    const { attack: a, rival, raito } = this;
    if (!a || !rival) return;
    a.t += dt;
    const s = a.e.strikes[a.next];
    if (!a.next) a.stop = ARMS * raito.shield;
    if (!s) {
      if (!rival.busy) this.attack = null;
      return;
    }
    if (a.t < s.at) return;
    if (a.t > (s.until ?? s.at + 0.07)) {
      a.next++;
      return;
    }
    if (a.e.high && raito.crouching) return;
    const at = this.rivalAt,
      p = rival.hitPoint(rival.pose),
      x = at.x - p.x,
      y = at.y + p.y;
    // up close the limb already reaches past him, so points behind the tip count too.
    // Blocking arms stop the blow before the body, so a low punch may end just short of it.
    const behind = [0, 25, 50, 75, 100, 125, 150, ...(raito.blocking ? [-25, -50] : [])];
    for (const back of behind) {
      const q = pt(x + back - raito.x, y);
      if (!(a.e.low ? raito.touchesLegs(q) : raito.touches(q))) continue;
      raito.takeHit(q, a.e.light, a.e.does);
      this.fx = { t: 0, size: s.size * (raito.blocking ? 0.6 : 1), x: x + Math.max(0, back), y };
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

  /* Coordinates of a fighter: the same size as at the end of the intro. flip = -1 mirrors the fighter. */
  private place(k: Ctx, fx = 0, flip = 1, fy = 0) {
    const q = this.D * this.S * this.F;
    k.setTransform(
      q * flip,
      0,
      0,
      q,
      this.D * this.GX + (fx + this.shake.x) * q,
      this.D * this.GY + (fy + this.shake.y) * q,
    );
  }

  /* Fits everything to the screen. Layers are drawn only here: at start and when the size changes. */
  private layout() {
    const w = this.scale.width,
      h = this.scale.height,
      D = 1 / this.scale.zoom;
    const old = this.img.wall.texture.source[0];
    if (!w || !h || (D === this.D && w === old.width && h === old.height)) return;
    const W = w / D,
      H = h / D;
    this.D = D;
    const S = (this.S = arenaScale(W, H));
    this.F = figureScale(W, H);
    const GX = (this.GX = W / 2),
      GY = (this.GY = stageY(W, H));
    const V = (this.V = { l: -GX / S, r: (W - GX) / S, t: -GY / S, b: (H - GY) / S });
    const left = V.l / this.F + EDGE;
    this.raito.room = [left, Math.max(left, this.rival ? this.rival.gap / 2 - NEAR : V.r / this.F - EDGE)];

    for (const key of Object.keys(LAYERS) as LayerName[]) {
      const t = this.canvas(key, w, h),
        k = t.context;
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
      const top = V.t - 20,
        len = y - top;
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
    const [back, front] = rowShift(t),
      dy = (v: number) => Math.round(v * this.D * this.S * 4) / 4;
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
    const t = this.canvas('fighters', this.scale.width, this.scale.height),
      k = t.context;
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
      drawHold(
        k,
        raito,
        rival,
        () => this.place(k, raito.x, raito.pose.p.dir),
        () => this.place(k, rival.gap / 2, -1),
      );
      const land = LANDS[this.hold.m];
      this.place(k);
      if (land)
        dust(
          k,
          rival.gap / 2 - rival.pose.pel.x + (this.hold.m === 'wrestle' ? 70 : 60),
          raito.elapsed - land,
        );
      star(k, fx.x, fx.y, fx.size, fx.t);
      t.refresh();
      return;
    }
    const { x, y } = this.rivalAt,
      drawRaito = () => {
        this.place(k, raito.x);
        raito.drawTrail(k);
        raito.draw(k);
      },
      drawRival = () => {
        this.place(k, x, -1, y);
        rival.draw(k);
      };
    this.place(k, x, -1, y);
    rival.drawTrail(k, rival.pose);
    if (rival.inFront) {
      drawRaito();
      drawRival();
    } else {
      drawRival();
      drawRaito();
    }
    this.place(k);
    star(k, fx.x, fx.y, fx.size, fx.t);
    t.refresh();
  }
}
