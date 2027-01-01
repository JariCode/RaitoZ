/* RaitoZ's holds: ties the hands to the opponent and draws the two fighters overlapping. */
import { TAU, clamp, lerp, mix, out, pt, seg, turn } from './fighters/Fighter';
import type { Ctx, Fighter, Pose, Pt } from './fighters/Fighter';
import { B } from './fighters/Raito';
import type { Parts, Raito } from './fighters/Raito';
import type { Rival, RivalParts } from './fighters/Rival';
import type { Grip, RaitoMove, RivalGrip } from './fighters/raitoMoves';

/* When the thrown fighter hits the floor, in seconds */
export const LANDS: Partial<Record<Grip | RivalGrip, number>> = {
  throw: 0.94,
  lock: 0.94,
  wrestle: 0.67,
  reverseLift: 1.44,
  slam: 1.2,
  suplex: 1.37,
  pin: 0.67,
  outerReap: 0.66,
  shoulderThrow: 0.94,
  armlock: 0.94,
  circleThrow: 1.02,
  takedown: 0.66,
  armBar: 0.66,
  keyLock: 0.66,
  triangle: 0.78,
  rearChoke: 1.18,
  ankleLock: 0.76,
  lift: 1.46,
};

/* Where the dust rises, measured from RaitoZ's pelvis. In the other holds he falls backwards and it rises at -60. */
export const DUST_AT: Partial<Record<RivalGrip, number>> = {
  suplex: 60,
  shoulderThrow: 60,
  armlock: 60,
  circleThrow: 60,
  triangle: 40,
  rearChoke: 40,
};

/* When RaitoZ taps to give up, in seconds */
export const TAPS: Partial<Record<RivalGrip, number>> = {
  armlock: 2.02,
  armBar: 1.86,
  keyLock: 1.86,
  triangle: 1.26,
  rearChoke: 1.62,
  ankleLock: 1.36,
};
const LIFTED = 0.69; // the thrown opponent is upside down from this moment on
/* Punches from the top: time and the fist that hits */
export const BLOWS: readonly { at: number; part: 'nw' | 'fw' }[] = [
  { at: 1.41, part: 'nw' },
  { at: 1.81, part: 'fw' },
];

/* Moves the near (n) or far (f) hand to q with weight k. q is in the fighter's own coordinates. */
function reach(who: Fighter<RaitoMove> | Rival, p: Pose, hand: 'n' | 'f', q: Pt, k: number): Pose {
  const { chest, pel } = who.pose;
  const u = p.rot ? turn(pel, q, -p.rot) : q;
  const v = p.rot ? turn(pel, chest, -p.rot) : chest;
  const x = u.x - v.x;
  const y = u.y - v.y;
  return hand === 'n'
    ? { ...p, nhx: lerp(p.nhx, x, k), nhy: lerp(p.nhy, y, k) }
    : { ...p, fhx: lerp(p.fhx, x, k), fhy: lerp(p.fhy, y, k) };
}

/* Ties the hands together after both fighters have been updated. The weights come from the pose of the one who holds. */
export function connect(raito: Raito, rival: Rival, time: number) {
  if (rival.grabbing) {
    follow(raito, rival, time);
    return;
  }
  let p = raito.posed;
  const d = p.dir;
  const t = raito.elapsed;
  const lock = raito.doing === 'lock';
  // from the stage to RaitoZ's coordinates and back, and the same for the opponent
  const toRaito = (q: Pt) => pt((q.x - raito.x) * d, q.y);
  const fromRaito = (q: Pt) => pt(q.x * d + raito.x, q.y);
  const fromRival = (q: Pt) => pt(rival.gap / 2 - q.x * rival.size, q.y * rival.size);
  const toRival = (q: Pt) => pt((rival.gap / 2 - q.x) / rival.size, q.y / rival.size);
  if (p.gk) {
    // hands behind the thighs
    const o = rival.pose;
    const n = fromRival(mix(o.nh, o.nk, 0.5));
    const f = fromRival(mix(o.fh, o.fk, 0.55));
    p = reach(raito, p, 'n', toRaito(pt(n.x + 30, n.y + 8)), p.gk);
    p = reach(raito, p, 'f', toRaito(pt(f.x + 36, f.y)), p.gk);
    raito.repose(p, time);
  }
  if (p.pk) {
    // hands press the chest or punch the face
    const c = fromRival(rival.pose.chest);
    const h = fromRival(rival.pose.head);
    const face = toRaito(pt(h.x - 34, h.y - 44));
    p = reach(raito, p, 'n', toRaito(pt(c.x - 44, c.y - 44)), p.pk * (1 - p.un));
    p = reach(raito, p, 'f', toRaito(pt(c.x - 6, c.y - 52)), p.pk * (1 - p.uf));
    p = reach(raito, p, 'n', face, p.hn);
    p = reach(raito, p, 'f', face, p.hf);
    raito.repose(p, time);
  }
  if (p.lk) {
    // the wrist is between RaitoZ's hands: far fist behind it, near fist in front
    const w = fromRaito(raito.pose.fw);
    const s = rival.pose.fs;
    const q = toRival(pt(w.x - 8, w.y));
    const x = q.x - s.x;
    const y = q.y - s.y;
    const l = Math.hypot(x, y) || 1;
    // in the arm lock the arm is pulled straight, whatever its length
    const pull = lock ? lerp(1, rival.reach / l, seg(t, 1.04, 1.24)) : 1;
    rival.repose(reach(rival, rival.posed, 'f', pt(s.x + x * pull, s.y + y * pull), p.lk), time);
  }
  if (p.ck) {
    // elbow under the chin, forearm behind the neck
    const o = rival.pose;
    const s = raito.pose;
    const n = fromRival(o.neck);
    const h = fromRival(o.head);
    const k = p.ck;
    const e = toRaito(pt(n.x - 26, n.y + 16));
    const a = Math.atan2(e.y - s.ns.y, e.x - s.ns.x);
    s.ne = mix(s.ne, pt(s.ns.x + Math.cos(a) * B.upper, s.ns.y + Math.sin(a) * B.upper), k);
    s.nw = mix(s.nw, toRaito(pt(n.x + 40, n.y - 22)), k);
    const q = raito.solveAt(reach(raito, p, 'f', toRaito(pt(h.x + 34, h.y - 44)), k), time, 0);
    s.fe = q.fe;
    s.fw = q.fw;
    // the opponent holds the choking arm and taps it to give up
    const g = clamp((rival.elapsed - 0.7) / 0.3) * k;
    const to = fromRaito(mix(s.ns, s.ne, 0.86));
    const tp = rival.posed.tp;
    if (g > 0)
      rival.repose(
        reach(rival, rival.posed, 'n', toRival(pt(to.x - 10 - tp * 58, to.y - 14 + tp * 6)), g),
        time,
      );
  }
}

/* The opponent holds: the hands follow RaitoZ's legs, waist, shoulders, jacket, neck or head, or RaitoZ's wrist follows the hand */
function follow(raito: Raito, rival: Rival, time: number) {
  const r = raito.pose;
  const d = rival.posed.dir;
  const { size, waist } = rival;
  const toRival = (q: Pt) => pt(((rival.gap / 2 - raito.x - q.x) / size) * d, q.y / size);
  const toRaito = (q: Pt) => pt(rival.gap / 2 - raito.x - q.x * size * d, q.y * size);
  // point beside the line from a to b: k = how far along it, d = how far beside it
  const beside = (a: Pt, b: Pt, k: number, d: number) => {
    const m = mix(a, b, k);
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return pt(m.x - ((b.y - a.y) / l) * d, m.y + ((b.x - a.x) / l) * d);
  };
  let p = rival.posed;
  const hold = (near: Pt, far: Pt, k: number) => {
    if (!k) return;
    p = reach(rival, p, 'n', toRival(near), k);
    p = reach(rival, p, 'f', toRival(far), k);
  };
  hold(beside(r.nh, r.nk, 0.62, 26), beside(r.fh, r.fk, 0.5, 30), p.gk);
  hold(beside(r.chest, r.pel, waist[0], waist[1]), beside(r.chest, r.pel, waist[2], waist[3]), p.gw);
  hold(mix(r.ns, r.neck, 0.25), mix(r.fs, r.fe, 0.25), p.gc);
  hold(mix(mix(r.ns, r.neck, 0.55), r.pel, 0.22), mix(r.fe, r.fw, 0.25), p.gj);
  // both hands behind the neck
  const nape = pt(r.neck.x - 12 * Math.cos(r.ln), r.neck.y - 26);
  hold(pt(nape.x + 4, nape.y + 4), pt(nape.x - 6, nape.y - 4), p.gn);
  // behind the knees
  hold(mix(r.nk, r.nh, 0.2), mix(r.fk, r.fh, 0.2), p.gl);
  // both hands on the back of the head, or the near one on the trapped wrist
  const c = Math.cos(r.ha);
  const n = Math.sin(r.ha);
  const crown = pt(r.head.x + n * 70 - c * 30, r.head.y - c * 70 - n * 30);
  hold(mix(crown, pt(r.fw.x - 30, r.fw.y + 6), p.gt), pt(crown.x - 10, crown.y + 4), p.gh);
  // the ankle under the arm
  hold(pt(r.na.x - 44, r.na.y + 14), pt(r.na.x - 50, r.na.y + 4), p.gf);
  rival.repose(p, time);
  if (p.ck) {
    // the elbow under the chin, the hand behind the neck
    const s = rival.pose;
    s.ne = mix(s.ne, toRival(pt(r.neck.x + 44, r.neck.y + 8)), p.ck);
    s.nw = mix(s.nw, toRival(pt(r.neck.x - 8, r.neck.y - 26)), p.ck);
  }
  const bent = rival.pinArm(pt(r.ns.x + raito.x, r.ns.y));
  if (bent) {
    r.ne = pt(bent.elbow.x - raito.x, bent.elbow.y);
    r.nw = pt(bent.wrist.x - raito.x, bent.wrist.y);
  }
  const wrist = rival.heldWrist;
  if (wrist) {
    // the straight arm points away from the viewer, up to the opponent's chest
    r.fw = pt(wrist.x - raito.x, wrist.y);
    r.fe = mix(r.fs, r.fw, 0.52);
  } else if (p.lk) raito.repose(reach(raito, raito.posed, 'f', toRaito(rival.pose.fw), p.lk), time);
}

/* Draws both fighters. asRaito, asRival and asStage set the coordinates of each one and of the stage. */
export function drawHold(
  g: Ctx,
  raito: Raito,
  rival: Rival,
  asRaito: () => void,
  asRival: () => void,
  asStage: () => void,
) {
  const m = raito.doing;
  const t = raito.elapsed;
  const R = (draw: () => void) => {
    asRaito();
    draw();
  };
  const O = () => {
    asRival();
    rival.draw(g);
  };
  const part = (q: Parts) => R(() => raito.drawParts(g, q));
  const rivalPart = (q: RivalParts) => {
    asRival();
    rival.drawParts(g, q);
  };
  if (rival.grabbing) {
    for (const layer of rival.layers) {
      if (layer === 'raito') R(() => raito.draw(g));
      else if (layer === 'raitoArm') part({ na: true });
      else if (layer === 'rival') O();
      else if (typeof layer === 'function') {
        asStage();
        layer(g);
      } else if ('raito' in layer) part(layer.raito);
      else if ('rival' in layer) {
        asRival();
        layer.rival(g);
      } else rivalPart(layer);
    }
  } else if (m === 'wrestle' && t > 0.2) {
    // astride from the start: the opponent stays between RaitoZ's far and near leg, the far arm reaches round the legs
    const lifts = t < LANDS.wrestle!;
    part({ sh: true, fl: true, fa: lifts });
    O();
    part({ fa: !lifts, nl: true, bo: true, he: true, na: true });
  } else if (m === 'choke') {
    if (t < 0.53) {
      R(() => raito.draw(g));
      O();
      return;
    }
    part({ sh: true, fl: true, bo: true, he: true, fa: true, nl: t < 0.9 });
    R(() => raito.drawForearm(g));
    O();
    R(() => raito.drawUpperArm(g));
    if (t > 0.72) {
      asRival();
      rival.drawForearm(g);
    }
    if (t >= 0.9) R(() => raito.drawNearLeg(g));
  } else if ((m === 'throw' || m === 'lock') && raito.posed.lk > 0.5) {
    const s = raito.pose;
    const rest: Parts = { nl: true, bo: true, he: true };
    if (t < LIFTED) {
      // the arm comes over the shoulder, below the head
      O();
      part({ sh: true, fa: true, fl: true, nl: true, bo: true });
      asRival();
      rival.drawHeldArm(g);
      part({ he: true });
    } else if (t > 1.1) {
      // kneeling: the held hand in front of RaitoZ's body, the cut is under the near fist
      part({ sh: true, fa: true, fl: true });
      O();
      part(rest);
      const d = Math.atan2(s.nw.y - s.ne.y, s.nw.x - s.ne.x);
      asRival();
      rival.drawHeldArm(
        g,
        pt(
          (rival.gap / 2 - raito.x - (s.nw.x + Math.cos(d) * 14) * raito.posed.dir) / rival.size,
          (s.nw.y + Math.sin(d) * 14) / rival.size,
        ),
      );
    } else {
      part({ sh: true, fa: true });
      O();
      part({ fl: true, ...rest });
    }
    part({ na: true });
  } else {
    O();
    R(() => raito.draw(g));
  }
}

/* Dust when the back hits the mat. t = time since the landing. */
export function dust(g: Ctx, x: number, t: number) {
  if (t < 0 || t > 0.5) return;
  const k = out(t / 0.5);
  g.globalAlpha = 0.75 * (1 - t / 0.5);
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#ffe9c8' : '#f3c79a';
      g.beginPath();
      g.ellipse(
        x + s * (70 + k * (60 + i * 34)),
        -6 - k * (8 + i * 9),
        (16 + i * 3) * (0.5 + k * 0.7),
        (10 + i * 2) * (0.5 + k * 0.7),
        0,
        0,
        TAU,
      );
      g.fill();
    }
  g.globalAlpha = 1;
}
