/* Raito from behind: standing or walking away. */
import { INK, TAU, both, clamp, curve, lerp, mix, pt, seg } from './Fighter';
import type { Pen, Pt } from './Fighter';
import { GI, GIFAR, RED, SKINFAR, WHITE, WHITELO } from './Raito';

const sin = Math.sin;
const cos = Math.cos;

/* Foot from behind. All parts share one outline, so nothing looks like a separate piece.
   side = 1 right, -1 left. lift = how far the heel is off the floor, 0–1. */
function footBack(pen: Pen, ankle: Pt, side: number, lift: number) {
  const g = pen.g;
  const skin = SKINFAR;
  const fill = (color: string, path: Path2D) => {
    g.fillStyle = color;
    g.fill(path);
  };
  const pad = (x: number, y: number, rx: number, ry: number, angle = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, rx, Math.max(1, ry), angle, 0, TAU);
    fill('#c4835a', p);
  };

  const heel = new Path2D(
    'M-9,-22 C-9,-14 -10.500,-10 -12,-6 C-13,-2 -10.500,1 -10.500,5 C-11,10 -13,13 -12.500,18 C-12,24 -6,26.500 0,26.500 C6,26.500 12,24 12.500,18 C13,13 11,10 10.500,5 C10.500,1 13.500,0 12.500,-4 C11,-9 9,-14 9,-22 Z',
  );
  // front of the foot, seen on both sides of the heel while the foot is flat. It narrows behind the sole when the heel rises.
  const front = new Path2D();
  if (lift < 0.35) {
    const narrow = new DOMMatrix().scale(1 - lift, 1);
    front.addPath(new Path2D('M8,-2 C12,8 22,13 25,20 C26,25 21,26.500 13,26.500 L0,26 L0,0 Z'), narrow);
    front.addPath(new Path2D('M-8,0 C-11,9 -16,16 -17,22 C-17,26.500 -11,26.500 -2,26 L0,0 Z'), narrow);
  }
  // heel up: the sole is visible and the toes are lowest
  const top = 26 - 20 * lift;
  const height = 54 * lift;
  const y = (k: number) => top + height * k;
  const wide = 0.8 + 0.2 * lift;
  const sole = new Path2D();
  const toes = new Path2D();
  if (lift > 0.06) {
    sole.addPath(
      new Path2D(
        `M0,${top} C9,${top} 12.500,${y(0.15)} 11.500,${y(0.36)} C11,${y(0.55)} ${18 * wide},${y(0.66)} ${18 * wide},${y(0.84)} C${18 * wide},${y(0.98)} 9,${y(1)} -1,${y(1)} C-13,${y(1.02)} ${-19 * wide},${y(0.95)} ${-18 * wide},${y(0.78)} C${-17 * wide},${y(0.64)} -7,${y(0.56)} -8.500,${y(0.38)} C-12,${y(0.16)} -9,${top} 0,${top} Z`,
      ),
    );
    for (const [x, width, dy] of [
      [16, 3.6, -4],
      [10.5, 4, -2],
      [4.5, 4.4, -0.5],
      [-2.5, 4.8, 0],
      [-11.5, 6.3, -1],
    ]) {
      const toe = new Path2D();
      toe.ellipse(x * wide, y(1) + dy, width, 5.5, 0, 0, TAU);
      toes.addPath(toe);
    }
  }

  g.save();
  g.translate(ankle.x, ankle.y);
  g.scale(side, 1); // +x = outer side
  g.lineJoin = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 5;
  for (const part of [front, heel, toes, sole]) g.stroke(part);

  fill(skin.lo, front);
  g.save();
  g.clip(front);
  pen.poly(skin.mid, [4, -4], [17, 9, 27, 20], [12, 23]);
  g.restore();

  // ankle with its bones, Achilles tendon and heel
  fill(skin.lo, heel);
  g.save();
  g.clip(heel);
  pen.poly(skin.mid, [-5, -24], [-7, 0, -8, 10], [-7, 21, 3, 22], [15, 19], [15, -24]);
  pen.line(skin.hi, 3, [5, -18], [5, -6, 6, 2]);
  g.restore();
  pen.line(skin.lo, 1.7, [-3.5, -18], [-3, -6, -5.5, 3]);
  pen.line(skin.lo, 1.7, [3.5, -18], [3, -6, 5.5, 3]);

  if (lift <= 0.06) pen.line(skin.lo, 1.5, [-7, 19], [0, 22, 7, 19]);
  else {
    g.strokeStyle = skin.lo;
    g.lineWidth = 2;
    g.stroke(toes); // thin lines between the toes
    fill(skin.mid, toes);
    fill('#9c5a3d', sole);
    if (lift > 0.25) {
      pad(0, y(0.2), 7.5, height * 0.13);
      pad(-8, y(0.8), 7.5, height * 0.11, 0.1);
      pad(8, y(0.8), 7, height * 0.1, -0.1);
    }
  }
  g.restore();
}

function handBack(pen: Pen, q: Pt, a: number, s: number) {
  const g = pen.g;
  pen.at(q, a, () => {
    g.scale(1, s); // +y = body side (palm)
    const r2 = new Path2D('M14,2 C20,9 28,12 34,9 C38,7 37,2 33,0 L16,-4 Z');
    pen.shape(r2, { lo: SKINFAR.lo }, () => {}, 4.5); // bent ring finger
    const p = new Path2D(
      'M-9,-8 C-2,-10 6,-11 13,-10 C22,-9 31,-7 36,-3 C40,0 39,5 35,6 C30,6 26,4 21,4 C17,8 10,10 3,9 L-9,8 Z',
    );
    pen.shape(
      p,
      SKINFAR,
      () => {
        pen.poly(SKINFAR.mid, [-10, -14], [42, -14], [42, 2], [18, 2], [-10, 4]);
        pen.poly(SKINFAR.hi, [0, -9], [14, -11, 26, -6], [16, -5], [6, -5, 0, -9]);
      },
      5,
    );
    pen.poly(SKINFAR.mid, [-16, -6], [-2, -6.5], [-2, 5.5], [-16, 6]); // the wrist continues without a seam
    pen.line(SKINFAR.lo, 1.6, [17, -7], [19, -3, 18, 1]);
    pen.line(SKINFAR.lo, 1.5, [27, -5], [28, -2, 27, 2]);
  });
}

/* Step cycle: u 0–0.6 foot on the ground (front to back), 0.6–1 swing. d = 1 in front, -1 behind, h = heel height, l = visibility of the sole */
export function gait(u: number) {
  u = ((u % 1) + 1) % 1;
  if (u < 0.6) {
    const v = u / 0.6;
    const e = seg(v, 0.62, 1);
    return { d: 1 - 2 * v, h: 24 * e, l: 0.7 * e };
  }
  const v = (u - 0.6) / 0.4;
  return {
    d: -1 + 2 * both(v),
    h: 24 * (1 - v) + 34 * sin(Math.PI * v) * (1 - 0.35 * v),
    l: v < 0.2 ? 0.7 + (0.3 * v) / 0.2 : 1 - seg(v, 0.2, 0.72),
  };
}

/* walk = 0 standing, 1 walking */
export function backView(pen: Pen, t: number, walk: number) {
  const g = pen.g;
  const ph = t / 1.08;
  const c2 = cos(TAU * (ph - 0.05));
  const y = (v: number) => v + walk * (3 - 5 * cos(2 * TAU * (ph - 0.3)));
  const sway = walk * -4 * cos(TAU * (ph - 0.3));
  const legs = [-1, 1].map((s) => ({ s, ...gait(ph + (s > 0 ? 0.5 : 0)) })).sort((a, b) => b.d - a.d); // the leg in front is drawn first
  for (const q of legs) {
    const s = q.s;
    const l = walk * q.l;
    const h = walk * q.h;
    const d = walk * q.d;
    const sw = walk * (q.h > 1 && q.d > -1 ? sin(Math.PI * clamp((q.d + 1) / 2)) : 0);
    const a = pt(s * lerp(29, 24, walk) + sway * 0.4, -26 - d * 11 - h);
    const n = pt(s * lerp(30, 26, walk) + sway * 0.7, y(-136) - sw * 9 - d * 4);
    const hp = pt(s * 25 + sway, y(-246) + (sw > 0 ? sw * 4 : 0));
    footBack(pen, a, s, l);
    pen.limb(
      [
        [hp, 32],
        [n, 29],
        [mix(n, a, 0.9), 29, 1],
      ],
      GIFAR,
    );
    pen.line(INK, 2.5, [n.x - 13, n.y + 5], [n.x, n.y + 12, n.x + 14, n.y + 3]);
  }
  // the arms swing opposite to the legs: z = 1 in front, -1 behind
  const armAt = (s: number) => {
    const z = walk * c2 * (s > 0 ? 1 : -1);
    const sh = pt(s * 59 + sway * 0.5, y(-398));
    const e = pt(s * (85 + (z < 0 ? -5 * z : -2 * z)) + sway * 0.5, y(-310 - 8 * Math.abs(z)));
    const hd = pt(s * (z > 0 ? 84 - 13 * z : 84 - 5 * z) + sway * 0.5, y(-242 - (z > 0 ? 24 * z : -3 * z)));
    const an = Math.atan2(hd.y - e.y, hd.x - e.x);
    pen.limb(
      [
        [e, 15],
        [hd, 10.5],
      ],
      SKINFAR,
    );
    handBack(pen, hd, an, s);
    pen.limb(
      [
        [sh, 28],
        [e, 24],
        [mix(e, hd, 0.52), 24, 1],
      ],
      GIFAR,
    );
  };
  const front = c2 > 0 ? 1 : -1;
  if (walk > 0) armAt(front);
  else {
    armAt(-1);
    armAt(1);
  }
  const X = (v: number) => v + sway; // at hip level everything moves together
  const b = new Path2D(
    `M${X(-46)},${y(-270)} C${X(-56)},${y(-320)} -76,${y(-370)} ${-70 + sway * 0.4},${y(-402)} C-56,${y(-424)} -30,${y(-428)} -18,${y(-434)} L18,${y(-434)} C30,${y(-428)} 56,${y(-424)} ${70 + sway * 0.4},${y(-402)} C76,${y(-370)} ${X(56)},${y(-320)} ${X(46)},${y(-270)} C${X(62)},${y(-250)} ${X(68)},${y(-215)} ${X(70)},${y(-182)} Q${X(0)},${y(-168)} ${X(-70)},${y(-182)} C${X(-68)},${y(-215)} ${X(-62)},${y(-250)} ${X(-46)},${y(-270)} Z`,
  );
  pen.shape(b, GI, () => {
    pen.poly(GI.mid, [-34, y(-440)], [-50, y(-330), -26, y(-180)], [26, y(-180)], [50, y(-330), 34, y(-440)]);
    pen.line(INK, 2.6, [0, y(-420)], [3, y(-350), 0, y(-290)]);
    pen.line(INK, 2.5, [-40, y(-300)], [-24, y(-318), -20, y(-340)]);
    pen.line(INK, 2.5, [40, y(-300)], [24, y(-318), 20, y(-340)]);
    pen.line(INK, 2.4, [0, y(-246)], [2, y(-190)]);
  });
  g.save();
  g.translate(sway, 0);
  const bt = new Path2D(
    `M-50,${y(-278)} Q0,${y(-268)} 50,${y(-278)} L51,${y(-255)} Q0,${y(-244)} -51,${y(-255)} Z`,
  );
  pen.shape(bt, { lo: WHITE }, () => {
    for (let i = -3; i < 4; i++) {
      g.fillStyle = i % 2 ? RED : WHITE;
      g.fillRect(i * 17 - 8.5, y(-290), 17.3, 60);
    }
    pen.poly('#3a0a1438', [-60, y(-260)], [0, y(-250), 60, y(-260)], [60, y(-230)], [-60, y(-230)]);
  });
  g.restore();
  if (walk > 0) armAt(-front);
  // head from behind
  pen.limb(
    [
      [pt(0, y(-446)), 17],
      [pt(0, y(-462)), 18],
    ],
    SKINFAR,
  );
  const lap = new Path2D(
    `M-29,${y(-427)} Q0,${y(-410)} 29,${y(-427)} L23,${y(-446)} Q0,${y(-438)} -23,${y(-446)} Z`,
  );
  pen.shape(lap, { lo: '#353746' }, () => {}, 5);
  for (const s of [-1, 1]) {
    const e = new Path2D();
    e.ellipse(s * 37, y(-488), 7, 12, s * 0.15, 0, TAU);
    pen.shape(e, { lo: SKINFAR.mid }, () => {}, 5);
  }
  const hr = new Path2D(
    `M0,${y(-545)} C28,${y(-545)} 40,${y(-524)} 38,${y(-498)} C38,${y(-476)} 30,${y(-456)} 20,${y(-446)} L10,${y(-452)} L1,${y(-443)} L-9,${y(-452)} L-20,${y(-446)} C-30,${y(-456)} -38,${y(-476)} -38,${y(-498)} C-40,${y(-524)} -28,${y(-545)} 0,${y(-545)} Z`,
  );
  pen.shape(hr, { lo: '#16141c' }, () => {
    pen.line('#3a3745', 2.4, [-18, y(-536)], [-26, y(-520)]);
    for (const x of [-22, -8, 8, 22])
      pen.line('#33303c', 2.2, [x * 0.9, y(-496)], [x * 1.1, y(-474), x * 0.8, y(-456)]);
  });
  const hb = new Path2D(
    `M-40,${y(-518)} Q0,${y(-506)} 40,${y(-518)} L40,${y(-503)} Q0,${y(-491)} -40,${y(-503)} Z`,
  );
  pen.shape(
    hb,
    { lo: WHITE },
    () => pen.poly(WHITELO, [-42, y(-506)], [0, y(-495), 42, y(-506)], [42, y(-480)], [-42, y(-480)]),
    5.5,
  );
  for (const s of [-1, 1])
    pen.ribbon(
      curve(
        pt(0, y(-503)),
        pt(s * 16, y(-490)),
        pt(s * 18 + sin(t * 4 + s) * 8 - sway, y(-450)),
        pt(s * 24 + sin(t * 4 + s - 1) * 14 - sway, y(-408)),
        9,
      ),
      10,
      14,
      [s > 0 ? WHITE : WHITELO],
      [WHITELO],
    );
  const kn = new Path2D();
  kn.ellipse(0, y(-504), 9, 10, 0, 0, TAU);
  pen.shape(kn, { lo: WHITELO }, () => {}, 5);
}
