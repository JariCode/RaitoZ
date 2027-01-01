/* Shared base for fighters: skeleton, move playback and drawing helpers. */
export type Ctx = CanvasRenderingContext2D;
export interface Pt {
  x: number;
  y: number;
}

export interface Tones {
  lo: string;
  mid: string;
  hi: string;
}

/* [point, radius, flat end?] */
export type Joint = [Pt, number, number?];
/* A point or a quadratic curve (control point and end point) */
export type Seg = [number, number] | [number, number, number, number];
export interface Body {
  torso: number;
  chest: number;
  sw: number;
  sd: number;
  hw: number;
  thigh: number;
  shin: number;
  upper: number;
  fore: number;
}

/* Pose: hip (px,py), lean, twists, hands relative to the chest, ankles in the world.
   n = near (rear) side, f = far (front) side. */
export interface Pose {
  px: number;
  py: number;
  lean: number;
  yaw: number;
  hyaw: number;
  head: number;
  nhx: number;
  nhy: number;
  fhx: number;
  fhy: number;
  nax: number;
  nay: number;
  na: number;
  nl: number;
  fax: number;
  fay: number;
  fa: number;
  fl: number;
  /* Bend direction of the elbows, rotation of the whole body around the hip, 1 = faces right, -1 = left, back to the viewer */
  ned: number;
  fed: number;
  rot: number;
  dir: number;
  bk: number;
  /* Hook: weight, elbow from the shoulder and fist from the elbow */
  kw: number;
  ex: number;
  ey: number;
  gx: number;
  gy: number;
  /* Backfist: direction of the forearm from the elbow, used instead of gx and gy */
  ga: number;
  /* Round kick: weight, direction (seen from above) and rise of the thigh and of the shin */
  fk: number;
  ta: number;
  te: number;
  sa: number;
  se: number;
  /* Holds, weights 0–1: wrist, legs, chest and neck of the opponent. un, uf = hand off the chest, hn, hf = punch to the face, tp = tapping hand lifted */
  lk: number;
  gk: number;
  pk: number;
  ck: number;
  un: number;
  uf: number;
  hn: number;
  hf: number;
  tp: number;
  /* Karhu's holds: hands around RaitoZ's waist and pressing his shoulders down. roar = mouth wide open. */
  gw: number;
  gc: number;
  roar: number;
  /* Aoi's grip on the collar and the sleeve */
  gj: number;
  /* Singha: hands behind RaitoZ's neck, ceremonial headband (Varjo: championship belt) and open hands */
  gn: number;
  mk: number;
  op: number;
  /* Cobra: hands behind RaitoZ's knees, on his head, on the trapped wrist and around the ankle, and closed fists */
  gl: number;
  gh: number;
  gt: number;
  gf: number;
  pf: number;
  /* Long: near and far hand open, tiger claws, and palm with the fingers up */
  on: number;
  of: number;
  cl: number;
  pm: number;
  /* Iwao: near palm thrust (pf = far one), fists, wobbling belly, near knee outwards in a squat and weight of the arm swing (sa = its direction) */
  pn: number;
  ft: number;
  jg: number;
  sq: number;
  sw: number;
}

/* Values of the special fields when nothing special happens */
export const PLAIN = {
  ned: -1,
  fed: -1,
  rot: 0,
  dir: 1,
  bk: 0,
  kw: 0,
  ex: 20,
  ey: 0,
  gx: 60,
  gy: -3,
  ga: 0,
  fk: 0,
  ta: 1.2,
  te: 0.1,
  sa: 2.7,
  se: -0.1,
  lk: 0,
  gk: 0,
  pk: 0,
  ck: 0,
  un: 0,
  uf: 0,
  hn: 0,
  hf: 0,
  tp: 0,
  gw: 0,
  gc: 0,
  roar: 0,
  gj: 0,
  gn: 0,
  mk: 0,
  op: 0,
  gl: 0,
  gh: 0,
  gt: 0,
  gf: 0,
  pf: 0,
  on: 0,
  of: 0,
  cl: 0,
  pm: 0,
  pn: 0,
  ft: 0,
  jg: 0,
  sq: 0,
  sw: 0,
};

/* [duration in seconds, pose, easing] */
export type Keyframe = [number, Pose, (t: number) => number];

/* Pose between a and b */
export const blend = (a: Pose, b: Pose, k: number) => {
  const o = { ...b };
  for (const p of Object.keys(b) as (keyof Pose)[]) o[p] = lerp(a[p], b[p], k);
  return o;
};

/* Mirrors a pose when the fighter turns around: near and far side change places */
export const flipPose = (p: Pose): Pose => ({
  ...p,
  px: -p.px,
  lean: -p.lean,
  yaw: -p.yaw,
  hyaw: -p.hyaw,
  head: -p.head,
  nhx: -p.fhx,
  nhy: p.fhy,
  fhx: -p.nhx,
  fhy: p.nhy,
  nax: -p.fax,
  nay: p.fay,
  na: -p.fa,
  nl: -p.fl,
  fax: -p.nax,
  fay: p.nay,
  fa: -p.na,
  fl: -p.nl,
  ned: -p.fed,
  fed: -p.ned,
});

/* Solved skeleton: joint positions in the world */
export interface Solved {
  p: Pose;
  b: number;
  time: number;
  ln: number;
  ha: number;
  pel: Pt;
  neck: Pt;
  chest: Pt;
  head: Pt;
  knot: Pt;
  ns: Pt;
  ne: Pt;
  nw: Pt;
  fs: Pt;
  fe: Pt;
  fw: Pt;
  nh: Pt;
  nk: Pt;
  na: Pt;
  fh: Pt;
  fk: Pt;
  fa: Pt;
  kz: number;
  az: number; // depth of the knee and ankle in a round kick, towards the viewer
}

/* ---------- Helpers ---------- */
export const TAU = Math.PI * 2;
export const INK = '#0a080c';
const sin = Math.sin;
const cos = Math.cos;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const pt = (x: number, y: number): Pt => ({ x, y });
export const mix = (a: Pt, b: Pt, t: number) => pt(lerp(a.x, b.x, t), lerp(a.y, b.y, t));
export const out = (t: number) => 1 - (1 - t) ** 3;
export const inn = (t: number) => t * t;
export const both = (t: number) => t * t * (3 - 2 * t);

/* Two-bone limb: returns the joint and the end, lengths are always preserved */
export function ik(a: Pt, t: Pt, l1: number, l2: number, dir: number): [Pt, Pt] {
  let dx = t.x - a.x;
  let dy = t.y - a.y;
  let d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 14), l1 + l2 - 0.5);
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * dir;
  return [pt(a.x + ux * m + uy * h, a.y + uy * m - ux * h), pt(a.x + ux * d, a.y + uy * d)];
}

/* Is q closer than r to the line from a to b? */
export const near = (q: Pt, a: Pt, b: Pt, r: number) => {
  const x = b.x - a.x;
  const y = b.y - a.y;
  const k = clamp(((q.x - a.x) * x + (q.y - a.y) * y) / (x * x + y * y || 1));
  return Math.hypot(a.x + x * k - q.x, a.y + y * k - q.y) < r;
};

/* Turns q around c */
export const turn = (c: Pt, q: Pt, a: number) => {
  const x = q.x - c.x;
  const y = q.y - c.y;
  return pt(c.x + x * cos(a) - y * sin(a), c.y + x * sin(a) + y * cos(a));
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/* Progress within the time range a–b */
export const seg = (t: number, a: number, b: number, e: (t: number) => number = both) =>
  e(clamp((t - a) / (b - a)));
/* Cubic curve as n points */
export function curve(a: Pt, b: Pt, c: Pt, d: Pt, n: number) {
  const o: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const s = 1 - t;
    o.push(
      pt(
        s * s * s * a.x + 3 * s * s * t * b.x + 3 * s * t * t * c.x + t * t * t * d.x,
        s * s * s * a.y + 3 * s * s * t * b.y + 3 * s * t * t * c.y + t * t * t * d.y,
      ),
    );
  }
  return o;
}

/* Pose in the middle of a step. u = part of the step walked, stride = how much of it shows, length = length of a step.
   The front foot moves during the first half and the rear foot during the second. The other one stays in place on the floor. */
export function stepping(p: Pose, u: number, stride: number, length: number): Pose {
  const front = clamp(u * 2);
  const rear = clamp(u * 2 - 1);
  const lift = (v: number) => 16 * stride * sin(Math.PI * v);
  return {
    ...p,
    py: p.py - (lift(front) + lift(rear)) * 0.25,
    fax: p.fax + (both(front) - u) * length * stride,
    fay: p.fay - lift(front),
    nax: p.nax + (both(rear) - u) * length * stride,
    nay: p.nay - lift(rear),
  };
}

/* ---------- Cloth ribbons (belt ends, headband) ---------- */
export interface Link {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

export type Chain = Link[] & { len: number };
export function chain(n: number, len: number, dx: number): Chain {
  const a: Link[] = [];
  for (let i = 0; i < n; i++) a.push({ x: dx * i * len, y: i * len, ox: dx * i * len, oy: i * len });
  return Object.assign(a, { len });
}

export function simulate(
  c: Chain,
  ax: number,
  ay: number,
  t: number,
  h: number,
  wind: number,
  lift: number,
  ph: number,
  carry = 0.7,
) {
  // the ribbon partly follows its attachment point, so it does not tangle in fast moves
  const mx = (ax - c[0].x) * carry;
  const my = (ay - c[0].y) * carry;
  for (const q of c) {
    q.x += mx;
    q.ox += mx;
    q.y += my;
    q.oy += my;
  }
  c[0].x = c[0].ox = ax;
  c[0].y = c[0].oy = ay;
  for (let i = 1; i < c.length; i++) {
    const q = c[i];
    const vx = (q.x - q.ox) * 0.965;
    const vy = (q.y - q.oy) * 0.965;
    q.ox = q.x;
    q.oy = q.y;
    const w = wind * (1 + 0.55 * sin(t * 2.1 + ph) + 0.5 * sin(t * 4.7 - i * 0.75 + ph));
    q.x += vx + w * h * h;
    q.y += vy + (1500 - lift * (1 + 0.3 * sin(t * 3.3 - i * 0.8 + ph))) * h * h;
  }
  for (let k = 0; k < 8; k++) {
    for (let i = 2; i < c.length; i++) {
      const a = c[i - 2];
      const b = c[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const m = c.len * 1.86; // stiffness
      if (d < m) {
        const e = ((d - m) / d) * 0.5;
        const w = i === 2 ? 0 : 0.5;
        a.x += dx * e * w;
        a.y += dy * e * w;
        b.x -= dx * e * (1 - w);
        b.y -= dy * e * (1 - w);
      }
    }
    for (let i = 1; i < c.length; i++) {
      const a = c[i - 1];
      const b = c[i];
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let d = Math.hypot(dx, dy) || 1;
      let e = (d - c.len) / d;
      if (i === 1) {
        b.x -= dx * e;
        b.y -= dy * e;
      } else {
        a.x += (dx * e) / 2;
        a.y += (dy * e) / 2;
        b.x -= (dx * e) / 2;
        b.y -= (dy * e) / 2;
      }
    }
  }
}

export function cap(p: Path2D, a: Pt, ra: number, b: Pt, rb: number, flat?: number) {
  // tapered capsule
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 0.01;
  const an = Math.atan2(b.y - a.y, b.x - a.x);
  const o = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d)));
  const q = new Path2D();
  q.arc(a.x, a.y, ra, an + o, an - o + TAU);
  if (flat) {
    const x = cos(an);
    const y = sin(an);
    q.lineTo(b.x + y * rb, b.y - x * rb);
    q.quadraticCurveTo(b.x + x * 7, b.y + y * 7, b.x - y * rb, b.y + x * rb);
  } else q.arc(b.x, b.y, rb, an - o, an + o);
  q.closePath();
  p.addPath(q);
}

/* Smallest angle between the sole and the shin when the heel is lifted. A sharper one looks like a broken ankle. */
const ANKLE = 1.36;

/* Turns a foot standing on its ball steeper, when the shin leans too far over it.
   The ankle rises so that the toes stay on the floor. Returns the ankle and the angle of the foot. */
function liftHeel(hip: Pt, ankle: Pt, angle: number, B: Body): { ankle: Pt; angle: number } {
  const lifted = clamp(angle / 0.25) * clamp((ankle.y + 90) / 40);
  if (!lifted) return { ankle, angle };
  let y = ankle.y;
  let turned = angle;
  // the shin moves when the ankle rises, so the angle is refined a few times
  for (let i = 0; i < 4; i++) {
    const [knee, end] = ik(hip, pt(ankle.x, y), B.thigh, B.shin, 1);
    const shin = Math.atan2(knee.y - end.y, knee.x - end.x);
    turned = lerp(angle, Math.max(angle, Math.min(1.3, shin + ANKLE)), lifted);
    y = ankle.y + toeDepth(angle) - toeDepth(turned);
  }
  return { ankle: pt(ankle.x, y), angle: turned };
}

/* How far below the ankle the toes reach */
const toeDepth = (angle: number) => 48 * sin(angle) + 25 * cos(angle);

/* Skeleton from a pose. idle = 1 at rest (the body sways), 0 during a move. */
export function solve(B: Body, p: Pose, t: number, idle = 1): Solved {
  const b = sin(t * 2.3); // breathing
  const s = { p, b, time: t, knot: pt(0, -250) } as Solved;
  s.pel = pt(p.px + sin(t * 1.15) * 3 * idle, p.py + b * 2.6 * idle);
  const ln = p.lean + b * 0.008;
  s.ln = ln;
  const up = (k: number) => pt(s.pel.x + sin(ln) * k, s.pel.y - cos(ln) * k);
  s.neck = up(B.torso + b * 2);
  s.chest = up(B.chest + b * 2.6);
  const side = (c: Pt, w: number, y: number, k: number) =>
    pt(c.x + k * w * cos(y) * cos(ln), c.y + k * w * cos(y) * sin(ln) + -k * 4);
  s.ns = side(s.chest, B.sw, p.yaw, -1);
  s.fs = side(s.chest, B.sw, p.yaw, 1);
  const hip = up(-15);
  s.nh = side(hip, B.hw, p.hyaw, -1);
  s.fh = side(hip, B.hw, p.hyaw, 1);
  [s.ne, s.nw] = ik(s.ns, pt(s.chest.x + p.nhx, s.chest.y + p.nhy + b * 2 * idle), B.upper, B.fore, p.ned);
  [s.fe, s.fw] = ik(s.fs, pt(s.chest.x + p.fhx, s.chest.y + p.fhy + b * 3 * idle), B.upper, B.fore, p.fed);
  const nearFoot = liftHeel(s.nh, pt(p.nax, p.nay), p.rot ? 0 : p.na, B);
  const farFoot = liftHeel(s.fh, pt(p.fax, p.fay), p.rot ? 0 : p.fa, B);
  if (!p.rot) s.p = { ...p, na: nearFoot.angle, fa: farFoot.angle };
  [s.nk, s.na] = ik(s.nh, nearFoot.ankle, B.thigh, B.shin, 1);
  if (p.kw) {
    const e = pt(s.fs.x + p.ex, s.fs.y + p.ey);
    s.fe = mix(s.fe, e, p.kw);
    s.fw = mix(s.fw, pt(e.x + p.gx, e.y + p.gy), p.kw);
  } // hook: elbow and fist on the same level
  s.kz = s.az = 0;
  if (p.fk) {
    // round kick: thigh and shin swing in depth, on the viewer's side
    const v = (q: Pt, a: number, e: number, l: number) =>
      pt(q.x + cos(e) * cos(a) * l, q.y + (cos(e) * sin(a) * 0.2 - sin(e)) * l);
    const k = v(s.nh, p.ta, p.te, B.thigh);
    const a = v(k, p.sa, p.se, B.shin);
    s.kz = cos(p.te) * sin(p.ta) * B.thigh * p.fk;
    s.az = s.kz + cos(p.se) * sin(p.sa) * B.shin * p.fk;
    s.nk = mix(s.nk, k, p.fk);
    s.na = mix(s.na, a, p.fk);
  }
  [s.fk, s.fa] = ik(s.fh, farFoot.ankle, B.thigh, B.shin, 1);
  s.ha = ln * 0.35 + p.head + b * 0.01;
  s.head = pt(s.neck.x + sin(ln) * 14 + 5, s.neck.y - cos(ln) * 14);
  if (p.rot) {
    // the whole body turns around the hip: throws and lying down
    for (const k of [
      'neck',
      'chest',
      'ns',
      'fs',
      'nh',
      'fh',
      'ne',
      'nw',
      'fe',
      'fw',
      'nk',
      'na',
      'fk',
      'fa',
      'head',
    ] as const)
      s[k] = turn(s.pel, s[k], p.rot);
    s.ln += p.rot;
    s.ha += p.rot;
    s.p = { ...p, na: p.na + p.rot, fa: p.fa + p.rot };
  }
  return s;
}

/* ---------- Drawing helpers: used by fighters and story scenes ---------- */
export class Pen {
  g!: Ctx;
  constructor(g?: Ctx) {
    if (g) this.g = g;
  }

  ribbon(c: Pt[], w0: number, w1: number, cols: string[], lo: string[]) {
    const g = this.g;
    const n = c.length;
    const A: Pt[] = [];
    const Z: Pt[] = [];
    for (let i = 0; i < n; i++) {
      const a = c[Math.max(0, i - 1)];
      const b = c[Math.min(n - 1, i + 1)];
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const w = lerp(w0, w1, i / (n - 1)) / 2;
      const nx = (-(b.y - a.y) / d) * w;
      const ny = ((b.x - a.x) / d) * w;
      A.push(pt(c[i].x + nx, c[i].y + ny));
      Z.push(pt(c[i].x - nx, c[i].y - ny));
    }
    const p = new Path2D();
    A.forEach((q, i) => (i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y)));
    for (let i = n; i--;) p.lineTo(Z[i].x, Z[i].y);
    p.closePath();
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.stroke(p);
    for (let i = 0; i < n - 1; i++) {
      const f = (_: number, m: number, z: string) => {
        g.fillStyle = z;
        g.beginPath();
        g.moveTo(A[i].x, A[i].y);
        g.lineTo(A[i + 1].x, A[i + 1].y);
        const u = mix(A[i + 1], Z[i + 1], m);
        const v = mix(A[i], Z[i], m);
        g.lineTo(u.x, u.y);
        g.lineTo(v.x, v.y);
        g.closePath();
        g.fill();
        g.strokeStyle = z;
        g.lineWidth = 0.7;
        g.stroke();
      };
      const k = (i >> 1) % cols.length;
      f(0, 1, cols[k]);
      f(0, 0.34, lo[k]);
    }
  }

  shape(p: Path2D, c: { lo: string }, inner: () => void, w = 7) {
    const g = this.g; // outline + shadow + highlight
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = w;
    g.stroke(p);
    g.fillStyle = c.lo;
    g.fill(p);
    g.save();
    g.clip(p);
    inner();
    g.restore();
  }

  limb(pts: Joint[], c: Tones) {
    const g = this.g; // pts: [point, radius, flat end?]
    const p = new Path2D();
    for (let i = 1; i < pts.length; i++)
      cap(p, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], pts[i][2]);
    this.shape(p, c, () => {
      for (const [k, ox, oy, col] of [
        [0.86, 0.2, -0.24, c.mid],
        [0.2, 0.5, -0.56, c.hi],
      ] as const) {
        const q = new Path2D();
        const m = pts.map(([a, r]): [Pt, number] => [pt(a.x + r * ox, a.y + r * oy), r * k]);
        for (let i = 1; i < m.length; i++) cap(q, m[i - 1][0], m[i - 1][1], m[i][0], m[i][1]);
        g.fillStyle = col;
        g.fill(q);
      }
    });
  }

  line(col: string, w: number, ...a: Seg[]) {
    const g = this.g;
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < a.length; i++) {
      const q = a[i];
      q.length === 2 ? (i ? g.lineTo(...q) : g.moveTo(...q)) : g.quadraticCurveTo(...q);
    }
    g.stroke();
  }

  poly(col: string, ...a: Seg[]) {
    const g = this.g;
    g.fillStyle = col;
    g.beginPath();
    a.forEach((q, i) => (q.length === 2 ? (i ? g.lineTo(...q) : g.moveTo(...q)) : g.quadraticCurveTo(...q)));
    g.closePath();
    g.fill();
  }

  folds(j: Pt, a: Pt, b: Pt, c: Tones) {
    // cloth folds at a joint
    const u = Math.atan2(a.y - j.y, a.x - j.x);
    const v = Math.atan2(b.y - j.y, b.x - j.x);
    let m = Math.atan2(sin(u) + sin(v), cos(u) + cos(v));
    for (const d of [-0.5, 0, 0.5])
      this.line(
        d ? INK : c.hi,
        d ? 2.6 : 2,
        [j.x + cos(m + d) * 24, j.y + sin(m + d) * 24],
        [j.x + cos(m + d) * 12, j.y + sin(m + d) * 12, j.x + cos(m + d * 3) * 5, j.y + sin(m + d * 3) * 5],
      );
  }

  at(q: Pt, a: number, f: () => void, sx = 1, sy = 1) {
    const g = this.g;
    g.save();
    g.translate(q.x, q.y);
    g.rotate(a);
    g.scale(sx, sy);
    f();
    g.restore();
  }

  /* ---------- Body parts of a fighter in a gi ---------- */
  foot(q: Pt, a: number, len: number, c: Tones) {
    this.at(
      q,
      a,
      () => {
        const p = new Path2D(
          'M-14,-3 C-15,4 -21,8 -20,15 Q-18,25 -6,24 L40,25 Q55,25 53,15 Q50,7 34,3 Q20,-1 14,-6 A14.5,14.5 0 0 0 -14,-3 Z',
        );
        this.shape(p, c, () => {
          this.poly(c.mid, [-10, -16], [-10, 14], [52, 16], [52, -16]);
          this.poly(c.hi, [4, -14], [14, 2, 40, 9], [34, 2], [14, -4, 12, -14]);
        });
        for (const x of [38, 44, 49]) this.line(INK, 1.8, [x, 10 + (x - 38) * 0.35], [x - 2, 16]);
      },
      Math.max(0.3, Math.abs(len)) * Math.sign(len || 1),
      1,
    );
  }

  /* Skin over the joint, so there is no line between the shin and the foot */
  ankle(knee: Pt, a: Pt, width: number, c: Tones) {
    const p = new Path2D();
    cap(p, mix(knee, a, 0.7), width - 1.5, a, width - 1.5);
    this.g.fillStyle = c.mid;
    this.g.fill(p);
  }

  giLeg(h: Pt, k: Pt, a: Pt, ang: number, len: number, c: Tones, sk: Tones) {
    this.limb(
      [
        [mix(k, a, 0.6), 12],
        [a, 12],
      ],
      sk,
    );
    this.foot(a, ang, len, sk);
    this.ankle(k, a, 12, sk);
    const hem = mix(k, a, 0.87);
    this.limb(
      [
        [h, 34],
        [k, 29],
        [hem, 29, 1],
      ],
      c,
    );
    this.folds(k, h, hem, c);
    const d = Math.atan2(a.y - k.y, a.x - k.x);
    this.at(hem, d, () => this.line(c.hi, 2, [-7, -25], [-2, 0, -7, 25]));
  }

  /* Local x = forearm direction, -y = thumb side.
     The right (near) hand is seen from the back, so the thumb is hidden.
     The left (far) hand is seen from the palm side: the thumb locks the fingers. */
  fist(q: Pt, a: number, c: Tones, palm?: boolean) {
    this.at(q, a, () => {
      const p = new Path2D(
        'M-9,-11 Q2,-18 14,-19 L27,-19 Q34,-18 34,-10 Q38,-6 35,-1 Q38,4 34,8 Q34,16 27,17 L12,17 Q0,15 -9,11 Z',
      );
      this.shape(p, c, () => {
        this.poly(c.mid, [-10, -22], [40, -22], [40, 9], [10, 10], [-10, 6]);
        this.poly(c.hi, [4, -22], [38, -22], [38, -12], [16, -12]);
      });
      if (palm) {
        for (const y of [-9.5, -0.5, 8.5]) this.line(INK, 2, [13, y], [33, y + 0.5]); // bent fingers
        this.line(INK, 2, [12, -4], [10, 6, 13, 15]); // fingertips in the palm
        const t = new Path2D('M-3,-15 Q7,-22 15,-15 Q22,-8 23,1 Q22,8 16,6 Q12,0 7,-4 Q0,-6 -3,-15 Z');
        this.shape(
          t,
          c,
          () => {
            this.poly(c.mid, [-4, -22], [26, -22], [26, 10], [17, 6], [8, -6]);
          },
          4.5,
        );
        this.line(INK, 1.6, [17, 1], [20, -1, 22, 1]); // nail
      } else {
        for (const y of [-10, -1, 8]) this.line(INK, 2, [24, y], [34, y]); // gaps between the knuckles
        for (const y of [-14, -5.5, 3.5]) this.line(c.lo, 2, [21, y - 2], [18, y, 21, y + 3]);
      }
    });
  }

  /* Open gripping hand, -y = thumb side */
  grab(q: Pt, a: number, c: Tones, palm: boolean) {
    this.at(q, a, () => {
      const fin = (x: number, y: number, b: number, l: number) => {
        const k = new Path2D();
        cap(k, pt(x, y), 7.5, pt(x + l * 0.55, y + b * 0.4), 7.5);
        cap(k, pt(x + l * 0.55, y + b * 0.4), 7.5, pt(x + l * 0.95, y + b + 5), 6.5);
        this.shape(
          k,
          { lo: c.mid },
          () => this.line(c.hi, 2.4, [x + 2, y - 3], [x + l * 0.5, y + b * 0.4 - 3]),
          5,
        );
      };
      const th = () => {
        const k = new Path2D();
        cap(k, pt(4, -12), 9, pt(20, -25), 8);
        cap(k, pt(20, -25), 8, pt(34, -27), 6.5);
        this.shape(k, { lo: c.mid }, () => this.line(c.hi, 2.4, [8, -15], [20, -27]), 5);
      };
      if (!palm) th();
      fin(22, 11, 9, 24);
      fin(25, 3, 8, 30);
      fin(26, -5, 7, 31);
      fin(25, -12, 5, 27);
      this.shape(
        new Path2D('M-10,-12 Q2,-19 16,-20 Q30,-20 33,-12 L32,10 Q29,19 16,19 Q2,18 -10,12 Z'),
        c,
        () => {
          this.poly(c.mid, [-12, -24], [40, -24], [40, 8], [12, 12], [-12, 6]);
          this.poly(c.hi, [0, -20], [30, -22], [30, -14], [8, -12]);
          if (palm) this.line(c.lo, 2.2, [6, -12], [14, -2, 8, 12]);
        },
      );
      if (palm) th();
      else for (const y of [-11, -4, 4, 11]) this.line(c.lo, 2, [24, y - 2], [21, y, 24, y + 2]);
    });
  }

  giArm(s: Pt, e: Pt, w: Pt, c: Tones, sk: Tones, palm?: boolean) {
    const d = Math.atan2(w.y - e.y, w.x - e.x);
    this.limb(
      [
        [e, 17],
        [w, 12],
      ],
      sk,
    );
    this.fist(w, d, sk, palm);
    const cuff = mix(e, w, 0.56);
    this.limb(
      [
        [s, 30],
        [e, 24],
        [cuff, 25, 1],
      ],
      c,
    );
    this.folds(e, s, cuff, c);
    this.at(cuff, d, () => this.line(c.hi, 2, [-7, -21], [-2, 0, -7, 21]));
  }

  /* Foot of a kicking leg seen from behind: 'edge' = heel first, sole towards the target, 'top' = pointed, sole towards the viewer */
  kickFoot(a: Pt, d: number, c: Tones, kind: 'edge' | 'top') {
    const g = this.g;
    if (kind === 'edge') {
      this.at(
        a,
        d + 1.42,
        () => {
          this.shape(
            new Path2D(
              'M-13,-14 C-15,0 -22,8 -19,18 Q-16,25 -6,24 L40,25 Q55,25 53,15 Q50,7 34,3 Q18,-3 13,-14 Z',
            ),
            c,
            () => {
              this.poly(c.mid, [-10, -16], [-22, 12], [52, 14], [52, -16]);
              this.poly(c.hi, [4, -14], [14, 2, 40, 9], [34, 2], [14, -4, 12, -14]);
            },
          );
          this.line(c.lo, 2.4, [-9, -4], [-4, 4, -8, 12]);
          for (const x of [38, 44, 49]) this.line(INK, 1.8, [x, 10 + (x - 38) * 0.35], [x - 2, 16]);
        },
        0.8,
        -1,
      );
      return;
    }
    this.at(a, d, () => {
      {
        this.shape(
          new Path2D(
            'M-14,-12 C0,-15 18,-19 40,-18 C52,-19 62,-15 65,-8 C67,0 62,8 52,11 C40,14 28,10 18,13 C10,20 -4,22 -11,16 C-16,10 -15,0 -14,-12 Z',
          ),
          c,
          () => {
            this.poly(c.mid, [-18, -24], [70, -24], [70, 4], [30, 4, 10, 12], [-18, 8]);
            this.poly(c.hi, [-14, -11], [18, -17, 44, -16], [40, -11], [18, -11, -14, -5]);
            g.fillStyle = c.hi;
            g.beginPath();
            g.ellipse(44, 1, 11, 7, -0.1, 0, TAU);
            g.ellipse(-2, 11, 8, 6, 0, 0, TAU);
            g.fill();
          },
        );
        for (const [x, y] of [
          [56, -12],
          [59, -6],
          [59, 0],
          [55, 5],
        ])
          this.line(INK, 1.8, [x - 4, y], [x + 4, y - 1]);
      }
    });
  }

  /* Jacket hem: a panel over each thigh, follows the leg during kicks too */
  giSkirt(s: Solved, h: Pt, k: Pt, c: Tones) {
    const w = pt(s.pel.x + sin(s.ln) * 20, s.pel.y - cos(s.ln) * 20);
    const e = mix(h, k, 0.46);
    const d = Math.atan2(k.y - h.y, k.x - h.x);
    this.limb(
      [
        [w, 38],
        [h, 39],
        [e, 41 + sin(s.time * 2.1), 1],
      ],
      c,
    );
    this.at(e, d, () => {
      this.line(c.hi, 2, [-7, -36], [-2, 0, -7, 36]);
      this.line(INK, 2.4, [-34, 8], [-20, 11, -9, 7]);
    });
  }

  /* Jacket hem from behind: one piece of cloth, no slit */
  backSkirt(s: Solved, c: Tones) {
    const g = this.g;
    const w = pt(s.pel.x + sin(s.ln) * 20, s.pel.y - cos(s.ln) * 20);
    const E = (h: Pt, k: Pt) => {
      const e = mix(h, k, 0.46);
      const l = Math.hypot(k.x - h.x, k.y - h.y) || 1;
      return { h, e, u: pt((k.x - h.x) / l, (k.y - h.y) / l) };
    };
    const f = E(s.fh, s.fk);
    const n = E(s.nh, s.nk);
    const corner = (a: { e: Pt; u: Pt }, b: { u: Pt }) => {
      const q = pt(-a.u.y, a.u.x);
      const m = q.x * b.u.x + q.y * b.u.y > 0 ? 41 : -41;
      return pt(a.e.x + q.x * m, a.e.y + q.y * m);
    };
    const I = corner(f, n);
    const J = corner(n, f);
    const C = mix(s.fh, s.nh, 0.5);
    const m = mix(mix(I, J, 0.5), C, 0.22);
    const parts = [f, n].map((a) => {
      const p = new Path2D();
      cap(p, w, 38, a.h, 39);
      cap(p, a.h, 39, a.e, 41, 1);
      return p;
    });
    const web = new Path2D();
    const [a, b] = (I.x - C.x) * (J.y - C.y) - (I.y - C.y) * (J.x - C.x) > 0 ? [I, J] : [J, I];
    web.moveTo(C.x, C.y);
    web.lineTo(a.x, a.y);
    web.quadraticCurveTo(m.x, m.y, b.x, b.y);
    web.closePath();
    parts.push(web);
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 7;
    for (const p of parts) g.stroke(p);
    g.fillStyle = c.mid;
    for (const p of parts) g.fill(p);
    g.save();
    const all = new Path2D();
    for (const p of parts) all.addPath(p);
    g.clip(all);
    // shadow at the rear edge of the supporting leg, light on the kicking leg
    this.line(c.lo, 26, [w.x - 38, w.y], [s.fh.x - 40, s.fh.y, f.e.x - 44, f.e.y]);
    const t = corner(n, { u: pt(-f.u.x, -f.u.y) });
    const hi = mix(n.e, t, 0.55);
    this.line(
      c.hi,
      9,
      [n.h.x + (hi.x - n.e.x), n.h.y + (hi.y - n.e.y)],
      [hi.x - n.u.x * 12, hi.y - n.u.y * 12],
    );
    const v = mix(m, C, 0.5);
    this.line(INK, 2.4, [C.x - 12, C.y + 2], [v.x, v.y, mix(I, m, 0.5).x, mix(I, m, 0.5).y - 16]);
    this.line(INK, 2.4, [C.x + 16, C.y + 4], [v.x + 12, v.y, mix(J, m, 0.5).x - 6, mix(J, m, 0.5).y - 10]); // folds of the tightening cloth
    g.restore();
  }
}

export abstract class Fighter<M extends string> extends Pen {
  pose!: Solved; // latest pose, set by update
  posed!: Pose; // the pose it was solved from
  protected move: M | null = null;
  private next: M | null = null;
  private start: Pose; // pose the current move starts from
  private last: Pose;
  protected mt = 0;
  private acc = 0;
  private ready = false;

  constructor(
    private body: Body,
    private stance: Pose,
    private moves: Record<M, Keyframe[]>,
  ) {
    super();
    this.start = this.last = stance;
  }

  /* Fighter appearance */
  protected abstract paint(s: Solved): void;
  /* One simulation step for the cloth (h seconds) */
  protected abstract cloth(s: Solved, time: number, h: number): void;

  get busy() {
    return this.move !== null;
  }

  /* Move going on and its time */
  get doing() {
    return this.move;
  }

  get elapsed() {
    return this.mt;
  }

  can(n: string) {
    return n in this.moves;
  }

  /* Full length of a move in seconds */
  length(n: M) {
    return this.moves[n].reduce((a, q) => a + q[0], 0);
  }

  /* Ends the move at once and returns to the stance */
  stop() {
    this.move = this.next = null;
    this.mt = 0;
    this.start = this.last = this.stance;
  }

  /* Called when a move starts */
  protected begin() {}

  /* Does a blow at q touch the head, body or thighs? q is measured from the fighter's place. */
  touches(q: Pt) {
    const s = this.pose;
    const top = pt(s.head.x + 4 + sin(s.ha) * 60, s.head.y - cos(s.ha) * 60);
    return (
      near(q, s.head, top, 54) ||
      near(q, s.pel, s.neck, 66) ||
      near(q, s.pel, s.nk, 44) ||
      near(q, s.pel, s.fk, 44)
    );
  }

  /* Starts a move from the present pose. A move pressed during another one waits for its turn. */
  act(n: M) {
    if (this.move) {
      this.next = n;
      return;
    }
    this.move = n;
    this.mt = 0;
    this.start = this.last;
    this.begin();
  }

  /* Interrupts everything and starts a move from the present pose, for example when hit */
  protected react(n: M) {
    this.move = n;
    this.next = null;
    this.mt = 0;
    const { rot } = this.last;
    this.start = { ...this.last, rot: rot - TAU * Math.round(rot / TAU) }; // a full turn is the same as none
    this.begin();
  }

  update(dt: number, time: number) {
    const h = 1 / 120;
    const knot = this.pose?.knot;
    this.pose = this.nextPose(dt, time);
    if (knot) this.pose.knot = knot; // the knot position updates when drawing
    if (!this.ready) {
      this.ready = true;
      for (let i = 0; i < 240; i++) this.cloth(this.pose, time, h);
    }
    for (this.acc += dt; this.acc > h; this.acc -= h) this.cloth(this.pose, time, h);
  }

  draw(g: Ctx) {
    this.drawPose(g, this.pose);
  }

  /* Draws a given pose without playing moves */
  drawPose(g: Ctx, s: Solved) {
    this.g = g;
    this.paint(s);
  }

  /* Skeleton for a pose at the given time */
  solveAt(p: Pose, time: number, idle = 1): Solved {
    return solve(this.body, p, time, idle);
  }

  /* Solves the present moment again with a changed pose, for example when the hands are tied to the opponent */
  repose(p: Pose, time: number) {
    const k = this.pose.knot;
    this.pose = this.solveAt(p, time, 0);
    this.pose.knot = k;
    this.posed = p;
    return this.pose;
  }

  /* Changes the pose of a move or stance, for example while walking */
  protected posture(p: Pose, _dt: number): Pose {
    return p;
  }

  private nextPose(dt: number, time: number) {
    this.last = this.currentPose(dt);
    const p = (this.posed = this.posture(this.last, dt));
    return this.solveAt(p, time, this.move ? 0 : 1);
  }

  /* Pose while no move is going on. At the end of a move it must be the stance. */
  protected get idlePose(): Pose {
    return this.stance;
  }

  private currentPose(dt: number): Pose {
    if (!this.move) return this.idlePose;
    this.mt += dt;
    let t = this.mt;
    let from = this.start;
    for (const [d, to, e] of this.moves[this.move]) {
      if (to.dir !== from.dir) from = { ...flipPose(from), dir: to.dir };
      if (t < d) return blend(from, to, e(t / d));
      t -= d;
      from = to;
    }
    this.move = this.next;
    this.next = null;
    this.mt = 0;
    this.start = this.stance;
    if (this.move) this.begin();
    return this.stance;
  }
}
