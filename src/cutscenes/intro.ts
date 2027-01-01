/* Opening story: letter, belt, face, corridor and doors. */
import {
  INK,
  TAU,
  clamp,
  curve,
  inn,
  lerp,
  mix,
  out,
  both,
  pt,
  seg,
  simulate,
  solve,
} from '../game/fighters/Fighter';
import type { Pen, Pt } from '../game/fighters/Fighter';
import { B, GI, P, RED, REDLO, Raito, SKIN, WHITE, WHITELO, tieAt } from '../game/fighters/Raito';
import { backView } from '../game/fighters/raitoBack';
import { Arena, STAIRS, arenaScale, calm, figureScale, radial, rng, sprite, sprites } from '../game/arena';
import type { Draw, Scene, Stage } from './stage';

const sin = Math.sin;
const cos = Math.cos;
const box = (x: number, y: number, w: number, h: number, r = 6) => {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
};

/* ---------- 1. Invitation letter ---------- */
function sceneLetter(st: Stage, t: number) {
  const { g, pen, cam, fill, X0, Y0 } = st;
  cam(1 + t * 0.022, 0, 0, -0.03 + t * 0.004);
  fill('#2b1414');
  // table planks
  const r = rng(3);
  for (let y = -Y0 * 1.4, i = 0; y < Y0 * 1.4; y += 96, i++) {
    g.fillStyle = ['#4a2420', '#54291f', '#43201d'][i % 3];
    g.fillRect(-X0 * 1.5, y, X0 * 3, 96);
    g.strokeStyle = '#1d0c0e';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(-X0 * 1.5, y);
    g.lineTo(X0 * 1.5, y);
    g.stroke();
    g.strokeStyle = '#2f161580';
    g.lineWidth = 2.5;
    for (let j = 0; j < 4; j++) {
      const q = y + 14 + j * 20 + r() * 8;
      const a = r() * 9;
      g.beginPath();
      g.moveTo(-X0 * 1.5, q);
      g.bezierCurveTo(-X0 * 0.5, q + a, X0 * 0.4, q - a, X0 * 1.5, q + a);
      g.stroke();
    }
  }
  const fl = 1 + 0.05 * sin(t * 9) * sin(t * 5.3);
  radial(g, -170, -210, 620 * fl, [
    [0, '#ffcf8fb0'],
    [0.4, '#e8834a55'],
    [1, '#e8834a00'],
  ]);
  // the envelope slides onto the table, the seal breaks, the flap lifts, the letter slides out and unfolds
  const come = seg(t, 0.2, 1.25, out);
  const crack = seg(t, 1.7, 1.85, inn);
  const fall = seg(t, 1.95, 2.5, inn);
  const flap = Math.cos(Math.PI * seg(t, 2.05, 2.85));
  const up = seg(t, 2.85, 3.6);
  const leave = seg(t, 3.55, 4.25);
  const open = -Math.cos(Math.PI * seg(t, 3.85, 4.75));
  const w = 370;
  const h = 226;
  const T0 = -h / 2;
  const tip = 34;
  const draw = (p: Path2D, c: string, lw = 7) => {
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = lw;
    g.stroke(p);
    g.fillStyle = c;
    g.fill(p);
  };
  const shadeOf = (k: number, a: number[], b: number[]) =>
    `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join()})`; // the folding paper darkens when upright
  const ex = lerp(X0 + 440, 0, come);
  const ey = lerp(280, 62, come) + leave * (Y0 + 330);
  const er = lerp(0.75, -0.04, come) - leave * 0.25;
  const env = (f: () => void) => {
    g.save();
    g.translate(ex, ey);
    g.rotate(er);
    f();
    g.restore();
  };
  const flapAt = () => {
    const y = T0 + (tip - T0) * flap;
    const e = 1 - Math.abs(flap);
    const x = (w / 2) * (1 + 0.1 * e); // 1 = closed, -1 = open
    draw(
      new Path2D(
        `M${-w / 2},${T0} L${w / 2},${T0} L${x * 0.16},${y - 10 * flap} Q0,${y + 4 * flap} ${-x * 0.16},${y - 10 * flap} Z`,
      ),
      flap > 0 ? shadeOf(e, [240, 223, 190], [168, 128, 92]) : shadeOf(e, [214, 186, 148], [150, 110, 78]),
    );
  };
  env(() => {
    g.fillStyle = '#12060899';
    g.fillRect(-w / 2 + 14, T0 + 16, w, h);
    draw(box(-w / 2, T0, w, h, 5), '#b98f66');
    g.fillStyle = '#8f6645';
    g.fillRect(-w / 2 + 4, T0 + 4, w - 8, 46);
    if (flap <= 0) flapAt();
  });
  // letter: when folded it is as tall as one half
  const pw = 322;
  const ph = 186;
  const lx = lerp(ex, 0, leave);
  const lz = lerp(1, 1.22, leave);
  const ly = lerp(ey + T0 + 12 - up * 176, -ph * lz * 0.98, leave);
  const lr = lerp(er, 0.025, leave);
  const letter = () => {
    g.save();
    g.translate(lx, ly);
    g.rotate(lr);
    g.scale(lz, lz);
    const full = ph + ph * Math.max(0, open);
    if (leave > 0) {
      g.globalAlpha = leave;
      g.fillStyle = '#12060880';
      g.fillRect(-pw / 2 + 12, 14, pw, full);
      g.globalAlpha = 1;
    }
    draw(box(-pw / 2, 0, pw, ph, 3), '#f8ebd0', 6);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#1b0f12';
    g.font = '50px "Reggae One",Impact,sans-serif';
    g.fillText('Kumite 2027', 0, 100, pw - 36);
    g.strokeStyle = RED;
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-54, 143);
    g.quadraticCurveTo(0, 137, 54, 143);
    g.stroke();
    // the lower half turns around the fold: -1 on top of the upper half, 1 open
    const e = 1 - Math.abs(open);
    const y = ph + ph * open;
    const x = (pw / 2) * (1 + 0.13 * e);
    const q = new Path2D(`M${-pw / 2},${ph} L${pw / 2},${ph} L${x},${y} L${-x},${y} Z`);
    if (Math.abs(open) > 0.01) {
      draw(
        q,
        open < 0 ? shadeOf(e, [238, 221, 189], [172, 134, 98]) : shadeOf(e, [246, 231, 203], [186, 148, 110]),
        6,
      );
      if (open > 0) {
        g.save();
        g.clip(q);
        g.translate(0, ph);
        g.scale(1, open);
        g.fillStyle = '#8a5a3c26';
        g.fillRect(-pw / 2, 0, pw, 10);
        g.fillStyle = '#1b0f12';
        g.font = '32px "Reggae One",Impact,sans-serif';
        g.fillText('Sinut on', -34, 62);
        g.fillText('kutsuttu.', -34, 102);
        g.translate(104, 118);
        g.rotate(-0.1);
        g.fillStyle = RED;
        g.fill(box(-31, -31, 62, 62, 8));
        g.scale(0.86, 0.86);
        g.fillStyle = '#f6e7ca';
        g.fill(
          new Path2D(
            'M-22 -20 C-6 -20 10 -23 24 -28 L20 -16 L-4 12 C6 12 16 10 25 7 L18 21 L-26 23 L2 -11 L-20 -8 Z',
          ),
        );
        g.restore();
      }
    }
    g.restore();
  };
  const pocket = () =>
    env(() => {
      // envelope front: the letter comes out from behind it
      draw(
        new Path2D(
          `M${-w / 2},${T0} L-16,20 Q0,32 16,20 L${w / 2},${T0} L${w / 2},${h / 2} L${-w / 2},${h / 2} Z`,
        ),
        '#ecd9b6',
      );
      pen.poly('#dfc79d', [-w / 2 + 4, h / 2 - 4], [-14, 6], [0, -4, 14, 6], [w / 2 - 4, h / 2 - 4]);
      pen.line('#8a5a3c', 3, [-w / 2 + 4, h / 2 - 5], [-14, 6], [0, -4, 14, 6], [w / 2 - 4, h / 2 - 5]);
      if (flap > 0) flapAt();
    });
  const inside = leave <= 0;
  if (inside) {
    if (up > 0) letter();
    pocket();
  } else {
    pocket();
    letter();
  }
  // the seal splits in two and the pieces fall onto the table
  if (fall < 1)
    env(() => {
      for (const s of [-1, 1]) {
        g.save();
        g.globalAlpha = 1 - inn(fall);
        g.translate(s * (crack * 5 + fall * 120), tip - 8 + fall * fall * 150);
        g.rotate(s * (crack * 0.1 + fall * 1.3));
        g.beginPath();
        g.moveTo(0, -60);
        g.lineTo(5, -18);
        g.lineTo(-6, 6);
        g.lineTo(4, 60);
        g.lineTo(s * 70, 60);
        g.lineTo(s * 70, -60);
        g.closePath();
        if (crack > 0) g.clip();
        const q = new Path2D();
        for (let i = 0; i <= 40; i++) {
          const z = (i / 40) * TAU;
          const R = 42 + 2.6 * sin(z * 7) + 2 * sin(z * 4 + 1);
          q.lineTo(cos(z) * R, sin(z) * R);
        }
        draw(q, REDLO);
        g.fillStyle = RED;
        g.beginPath();
        g.arc(-2, -3, 34, 0, TAU);
        g.fill();
        g.strokeStyle = REDLO;
        g.lineWidth = 4;
        g.beginPath();
        g.arc(0, 0, 29, 0, TAU);
        g.stroke();
        g.fillStyle = '#f3a59a';
        g.fill(
          new Path2D(
            'M-15 -14 C-4 -14 7 -16 17 -19 L14 -11 L-3 8 C4 8 11 7 17 5 L13 15 L-18 16 L1 -8 L-14 -5 Z',
          ),
        );
        g.restore();
      }
    });
  cam();
  radial(g, 0, 0, Math.hypot(X0, Y0) * 1.05, [
    [0, '#0d060900'],
    [0.55, '#0d060900'],
    [1, '#0d0609e6'],
  ]);
}

/* ---------- 2. Tying the belt ---------- */
/* Grip on the belt: elbow out, forearm slanting down, palm towards the body and thumb towards the middle */
/* h = hand, el = elbow, top = shoulder height. All for the right side, sgn mirrors to the left. */
function gripArm(pen: Pen, h: Pt, el: Pt, top: number, sgn: number) {
  const g = pen.g;
  const k = 2.7;
  const e = pt(el.x / k, el.y / k);
  const w = pt(h.x / k, h.y / k);
  const sh = pt(205 / k, top / k);
  const a = Math.atan2(w.y - e.y, w.x - e.x);
  const wr = pt(w.x - cos(a) * 16, w.y - sin(a) * 16);
  g.save();
  g.scale(sgn * k, k);
  pen.limb(
    [
      [e, 20],
      [wr, 13.5],
    ],
    SKIN,
  );
  pen.at(wr, a, () => {
    g.scale(1, -1); // mirrored on the right side: -y is the thumb side
    const t = new Path2D('M-2,-10 C3,-19 12,-26 22,-28 C30,-30 37,-28 38,-23 C38,-18 32,-16 26,-14 L8,-6 Z'); // the thumb stays behind the fist
    pen.shape(
      t,
      SKIN,
      () => {
        pen.poly(SKIN.mid, [-4, -30], [42, -32], [42, -20], [10, -12]);
        pen.line(SKIN.hi, 2.5, [14, -22], [24, -26, 32, -25]);
      },
      5,
    );
    const p = new Path2D(
      'M-8,-12 C0,-17 10,-20 20,-20 C29,-20 35,-16 36,-10 C39,-7 39,-3 37,0 C39,4 38,8 35,10 C34,16 29,19 22,19 C10,19 0,16 -8,12 Z',
    );
    pen.shape(
      p,
      SKIN,
      () => {
        pen.poly(SKIN.mid, [-12, -24], [42, -24], [42, 12], [10, 13], [-12, 8]);
        pen.poly(SKIN.hi, [6, -20], [20, -22, 30, -17], [24, -12], [12, -13, 6, -20]);
      },
      5,
    );
    pen.poly(SKIN.mid, [-18, -9.5], [0, -10.5], [0, 9], [-18, 9.5]);
    pen.line(SKIN.lo, 1.6, [2, -7], [12, -9, 20, -10]);
    pen.line(SKIN.lo, 1.6, [2, 2], [12, 1, 20, 0]);
    pen.line(SKIN.lo, 1.6, [2, 9], [12, 10, 19, 9]);
    for (const y of [-10, 0, 10]) pen.line(INK, 1.8, [25, y], [31, y + 0.5, 36, y]);
    for (const y of [-15, -5, 5, 14]) pen.line(SKIN.lo, 1.6, [21, y - 3], [18, y, 21, y + 3]);
  });
  pen.limb(
    [
      [sh, 36],
      [e, 31],
      [mix(e, wr, 0.52), 28, 1],
    ],
    GI,
  );
  pen.folds(e, sh, wr, GI);
  const c = mix(e, wr, 0.52);
  pen.at(c, a, () => pen.line(GI.hi, 2, [-7, -24], [-2, 0, -7, 24]));
  g.restore();
}

function sceneBelt(st: Stage, t: number) {
  const { g, pen, cam, fill, X0, Y0 } = st;
  const pull = seg(t, 1.25, 1.6, out);
  const rel = seg(t, 2.5, 3.1);
  const jolt = t > 1.5 ? Math.exp(-(t - 1.5) * 7) * sin((t - 1.5) * 42) * 7 : 0;
  cam(1.02 + t * 0.02, 0, jolt);
  fill('#3a1a1a');
  radial(g, 0, -60, 760, [
    [0, '#e9a26d'],
    [0.5, '#8f4534'],
    [1, '#2a1214'],
  ]);
  // torso from the front
  const br = sin(t * 2.3) * 3;
  const body = new Path2D(
    `M${-235 - br},-700 C${-250 - br},-300 -205,-120 -200,-20 C-205,60 -240,200 -262,760 L262,760 C240,200 205,60 200,-20 C205,-120 ${250 + br},-300 ${235 + br},-700 Z`,
  );
  pen.shape(
    body,
    GI,
    () => {
      pen.poly(GI.mid, [-120, -700], [-150, -200, -120, 0], [-160, 300, -170, 760], [262, 760], [262, -700]);
      pen.poly(GI.hi, [196, -700], [215, -300, 170, -60], [186, -60], [250, -300, 240, -700]);
      const lap = (a: [number, number], b: [number, number], c: [number, number]) => {
        for (const [col, w] of [
          [INK, 74],
          ['#353746', 60],
        ] as const) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.lineCap = 'butt';
          g.beginPath();
          g.moveTo(...a);
          g.quadraticCurveTo(...b, ...c);
          g.stroke();
        }
        pen.line('#62667c', 4, [a[0] + 18, a[1]], [b[0] + 18, b[1], c[0] + 18, c[1]]);
      };
      lap([-170, -720], [-60, -300], [96, 10]);
      lap([190, -720], [80, -300], [-96, 10]);
      pen.line(INK, 6, [-190, -70], [-120, -110, -90, -190]);
      pen.line(INK, 6, [186, -80], [130, -120, 110, -170]);
      pen.line(INK, 7, [10, 60], [30, 300, 16, 760]);
      pen.line(GI.hi, 4, [22, 60], [42, 300, 28, 760]);
      for (const s of [-1, 1]) {
        pen.line(INK, 6, [s * 60, 70], [s * 90, 150, s * 84, 230]);
        pen.line(INK, 6, [s * 140, 66], [s * 168, 140, s * 170, 200]);
      }
    },
    10,
  );
  // belt
  const q = lerp(8, 0, pull);
  const bt = new Path2D(
    `M-214,${-44 - q} Q0,${-22 - q} 214,${-44 - q} L216,${36 + q} Q0,${58 + q} -216,${36 + q} Z`,
  );
  pen.shape(
    bt,
    { lo: WHITE },
    () => {
      for (let i = -3; i < 4; i++) {
        g.fillStyle = i % 2 ? RED : WHITE;
        g.fillRect(i * 78 - 39, -80, 78.5, 180);
      }
      pen.poly('#3a0a1440', [-220, 22 + q], [0, 46 + q, 220, 22 + q], [220, 80], [-220, 80]);
      pen.line('#3a0a1430', 4, [-216, -4], [0, 18, 216, -4]);
    },
    10,
  );
  // belt ends: loose, pulled tight, finally hanging
  const A = (s: number) =>
    curve(
      pt(0, 6),
      pt(s * 70, lerp(-40, -6, pull)),
      pt(s * lerp(70, 150, pull), lerp(60, -10, pull)),
      pt(s * lerp(120, 236, pull), lerp(18, -16, pull)),
      8,
    );
  const hand = (s: number) => pt(s * lerp(120, 236, pull), lerp(18, -16, pull));
  const tail = (s: number) => {
    const h = hand(s);
    return A(s).concat(
      curve(
        h,
        pt(h.x + s * 14, h.y + 50),
        pt(h.x + s * (10 + 10 * sin(t * 5)), h.y + 125),
        pt(h.x + s * 4, h.y + 205),
        8,
      ).slice(1),
    );
  };
  const sw = sin(t * 4) * 8 * (1 - seg(t, 3, 4));
  const hang = (s: number) =>
    curve(pt(0, 10), pt(s * 44, 40), pt(s * (48 + sw), 150), pt(s * (36 + sw * 1.5), 330), 15);
  const rib = (s: number) => {
    const a = tail(s);
    const b = hang(s);
    return a.map((p, i) => {
      const e = clamp(rel * 1.25 - i * 0.015);
      return mix(p, b[i], both(e));
    });
  };
  const big = (c: Pt[], co: string[], lo: string[]) => {
    g.save();
    g.scale(3, 3);
    pen.ribbon(
      c.map((p) => pt(p.x / 3, p.y / 3)),
      21,
      23,
      co,
      lo,
    );
    g.restore();
  };
  big(rib(1), [WHITE, RED], [WHITELO, REDLO]);
  big(rib(-1), [RED, WHITE], [REDLO, WHITELO]);
  const z = lerp(1.35, 1, pull);
  g.save();
  g.translate(0, 8);
  g.scale(3.3 * z, 3.3 * lerp(1.2, 1, pull));
  const kp = new Path2D('M-15,-10 Q0,-17 15,-10 L13,10 Q0,16 -13,10 Z');
  pen.shape(
    kp,
    { lo: RED },
    () => {
      pen.poly(WHITE, [-18, -16], [-3, -16], [6, 18], [-18, 18]);
      pen.poly('#3a0a1433', [-18, 5], [18, 5], [18, 18], [-18, 18]);
    },
    4,
  );
  pen.line(INK, 2, [-3, -12], [6, 12]);
  g.restore();
  // the grip releases and the hands lower to the sides
  const down = seg(t, 2.5, 3.3);
  const top = -Math.max(430, Y0 + 40);
  const grip = pt(lerp(120, 236, pull), lerp(18, -16, pull));
  const bend = pt(lerp(300, 345, pull), lerp(-165, -195, pull));
  for (const s of [-1, 1]) gripArm(pen, mix(grip, pt(292, 205), down), mix(bend, pt(306, -70), down), top, s);
  cam();
  radial(g, 0, 0, Math.hypot(X0, Y0) * 1.05, [
    [0, '#0d060900'],
    [0.5, '#0d060900'],
    [1, '#0d0609d9'],
  ]);
}

/* ---------- 3. Face ---------- */
const STAND = P({
  px: 0,
  py: -252,
  lean: 0.01,
  yaw: 0.62,
  hyaw: 0.62,
  head: 0.05,
  nhx: -74,
  nhy: 158,
  fhx: 84,
  fhy: 150,
  nax: -34,
  nay: -25,
  na: 0,
  fax: 34,
  fay: -25,
});
/* A separate Raito, so the headband always starts from the same position */
function makeFace(st: Stage): Draw {
  const raito = new Raito();
  const band = raito.band;
  let faceReady = false;
  return (t, dt, time) => {
    const { g, pen, cam, fill, X0, Y0 } = st;
    const { mist } = sprites();
    const tug = seg(t, 0.5, 0.75, out) * (1 - seg(t, 1.25, 1.45));
    const p = { ...STAND, head: 0.13 - 0.1 * seg(t, 1.9, 2.5) - tug * 0.07 };
    const eyeOpen = (raito.eyeOpen = seg(t, 2, 2.28, out));
    const s = solve(B, p, time);
    const tie = tieAt(s);
    const step = () =>
      band.forEach((c, i) =>
        simulate(
          c,
          tie.x,
          tie.y + i * 4,
          time,
          1 / 120,
          tug > 0.05 ? -16000 * tug : -900 + i * 200,
          tug > 0.05 ? 1500 : 520,
          i * 1.7,
        ),
      );
    if (!faceReady) {
      faceReady = true;
      for (let i = 0; i < 200; i++) step();
    }
    for (let i = Math.round(dt * 120); i > 0; i--) step();
    const z = 2.75 + t * 0.1 + 0.15 * seg(t, 2, 2.3, out);
    cam();
    fill('#1d0c0f');
    radial(g, 40, -20, 620, [
      [0, '#f0a268'],
      [0.45, '#a24a35'],
      [1, '#1d0c0f'],
    ]);
    g.globalAlpha = 0.3 + 0.7 * eyeOpen;
    radial(g, 40, -20, 420, [
      [0, '#ffe9c2'],
      [0.5, '#ffc98a80'],
      [1, '#ffc98a00'],
    ]);
    g.globalAlpha = 1;
    const m = 200;
    for (let i = -3; i < 4; i++) {
      g.globalAlpha = 0.7;
      g.drawImage(mist, i * m * 1.6 - 300 + ((t * 26) % 320), 40 + sin(i * 3) * 120, 700, 260);
    }
    g.globalAlpha = 1;
    cam(z, s.head.x - 4, s.head.y - 34);
    raito.drawPose(g, s);
    cam();
    // the shadow leaves the face as the eyes open
    const k = 1 - seg(t, 1.95, 2.35);
    if (k > 0) {
      g.globalAlpha = 0.5 * k;
      fill('#1a080c');
      g.globalAlpha = 1;
    }
    radial(g, 0, 0, Math.hypot(X0, Y0) * 1.05, [
      [0, '#0d060900'],
      [0.5, '#0d060900'],
      [1, '#0d0609e0'],
    ]);
  };
}

/* ---------- 4. Corridor ---------- */
/* RaitoZ's shadow on the corridor floor. The light is in front of him, so it falls towards the viewer: legs, jacket, arms and head. */
const SHADOW = new Path2D(
  'M-42,-6 Q-26,-14 -10,-6 L-6,34 L6,34 L10,-6 Q26,-14 42,-6 L60,44 Q84,50 92,70 L98,92 Q96,112 62,116 L34,120 Q38,152 0,154 Q-38,152 -34,120 L-62,116 Q-96,112 -98,92 L-92,70 Q-84,50 -60,44 Z',
);
function walkerShadow(g: CanvasRenderingContext2D) {
  const q = g.createLinearGradient(0, -10, 0, 156);
  q.addColorStop(0, '#14080ba0');
  q.addColorStop(1, '#14080b30');
  g.fillStyle = q;
  g.fill(SHADOW);
}

function sceneHall(st: Stage, t: number) {
  const { g, pen, cam, fill, X0, Y0 } = st;
  const { glow, mist, lamp: lampImg } = sprites();
  const go = t * 0.62;
  const lit = 0.75 + t * 0.09;
  const bob = sin(t * 14.4) * 2;
  cam(1 + t * 0.05, 0, bob * 0.4);
  const vx = 0;
  const vy = -70;
  fill('#14080b');
  radial(g, vx, vy, Math.max(X0, Y0) * 1.5, [
    [0, '#ffdba6'],
    [0.1, '#e69a63'],
    [0.35, '#7a3a2e'],
    [0.75, '#2b1216'],
    [1, '#14080b'],
  ]);
  const R = 2; // corridor dimensions at distance 1
  const w = 330 * R * 0.6;
  const fl = 330;
  const ce = -430 * Math.max(1, Y0 / 400);
  // corridor point on screen: x sideways, y height, z distance
  const at3 = (x: number, y: number, z: number): [number, number] => [x / z, vy + y / z];
  const NEAR = 0.2;
  const FAR = 9;
  // ceiling, walls and floor meet along the whole length
  let q = g.createLinearGradient(0, vy + ce / FAR, 0, -Y0);
  q.addColorStop(0, '#8a4836');
  q.addColorStop(0.5, '#35181a');
  q.addColorStop(1, '#1a0b0e');
  const quad = (...a: [number, number][]) => {
    g.beginPath();
    a.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v)));
    g.closePath();
    g.fill();
  };
  g.fillStyle = q;
  quad(at3(-w, ce, FAR), at3(w, ce, FAR), at3(w, ce, NEAR), at3(-w, ce, NEAR));
  for (const s of [-1, 1]) {
    q = g.createLinearGradient((s * w) / FAR, 0, s * Math.max(X0, w * 1.3), 0);
    q.addColorStop(0, '#c47a55');
    q.addColorStop(0.3, '#83432f');
    q.addColorStop(0.65, '#4a2221');
    q.addColorStop(1, '#241013');
    g.fillStyle = q;
    quad(at3(s * w, ce, FAR), at3(s * w, fl, FAR), at3(s * w, fl, NEAR), at3(s * w, ce, NEAR));
    g.fillStyle = '#1d0c0e66';
    quad(at3(s * w, 130, FAR), at3(s * w, fl, FAR), at3(s * w, fl, NEAR), at3(s * w, 130, NEAR)); // dark lower panel
    g.strokeStyle = '#1d0c0e80';
    g.lineWidth = 2.5;
    for (const y of [ce * 0.72, ce * 0.44, ce * 0.16, 130]) {
      g.beginPath();
      g.moveTo(...at3(s * w, y, FAR));
      g.lineTo(...at3(s * w, y, NEAR));
      g.stroke();
    }
  }
  // floor and the light on it
  g.fillStyle = '#3a1a1a';
  quad(at3(-w, fl, FAR), at3(w, fl, FAR), at3(w, fl, NEAR), at3(-w, fl, NEAR));
  q = g.createLinearGradient(0, vy + fl / 9, 0, Y0);
  q.addColorStop(0, '#ffd9a0');
  q.addColorStop(0.35, '#d9835399');
  q.addColorStop(1, '#d9835300');
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(-w / 12, vy + fl / 9);
  g.lineTo(w / 12, vy + fl / 9);
  g.lineTo(w * 1.1, vy + fl * 3);
  g.lineTo(-w * 1.1, vy + fl * 3);
  g.fill();
  for (let i = 14; i >= 0; i--) {
    const z = 0.55 + i * 0.62 - (go % 0.62);
    if (z < 0.5) continue;
    const k = 1 / z;
    const y = vy + fl * k;
    if (y < Y0 * 1.6) {
      g.strokeStyle = '#1d0c0e90';
      g.lineWidth = 5 * k;
      g.beginPath();
      g.moveTo(-w * k, y);
      g.lineTo(w * k, y);
      g.stroke();
    }
    const j = i + Math.floor(go / 0.62);
    if (j % 2) continue;
    // pair of pillars and a ceiling beam
    const dark = clamp((5 - z) / 4);
    const tone = (m: number) =>
      `rgb(${Math.round(lerp(128, 46, dark) * m)},${Math.round(lerp(66, 21, dark) * m)},${Math.round(lerp(50, 20, dark) * m)})`;
    const top = vy + ce * k;
    const pw = 40;
    const bh = 46;
    const back = z + 0.14; // pillar width, beam height and back edge
    for (const s of [-1, 1]) {
      g.fillStyle = tone(1.45);
      quad(
        at3(s * (w - pw), ce, z),
        at3(s * (w - pw), fl, z),
        at3(s * (w - pw), fl, back),
        at3(s * (w - pw), ce, back),
      ); // the side facing the light
      g.fillStyle = tone(0.8);
      quad(at3(s * (w - pw), ce, z), at3(s * w, ce, z), at3(s * w, fl, z), at3(s * (w - pw), fl, z));
    }
    g.fillStyle = tone(1.25);
    quad(at3(-w, ce + bh, z), at3(w, ce + bh, z), at3(w, ce + bh, back), at3(-w, ce + bh, back)); // underside of the beam
    g.fillStyle = tone(0.7);
    quad(at3(-w, ce, z), at3(w, ce, z), at3(w, ce + bh, z), at3(-w, ce + bh, z));
    for (const s of [-1, 1]) {
      const x = s * (w - 92) * k;
      const ly = vy - 205 * k;
      const a = clamp((z - 0.62) * 5);
      g.globalAlpha = a;
      g.strokeStyle = INK;
      g.lineWidth = 3 * k;
      g.beginPath();
      g.moveTo(x, top + bh * k);
      g.lineTo(x, ly - 50 * k);
      g.stroke();
      g.globalAlpha = a * 0.9;
      g.drawImage(glow, x - 170 * k, ly - 170 * k, 340 * k, 340 * k);
      g.globalAlpha = a;
      g.drawImage(lampImg, x - 58 * k, ly - 80 * k, 116 * k, 162 * k);
      g.globalAlpha = 1;
    }
  }
  g.globalAlpha = lit;
  radial(g, vx, vy + 4, 190 + t * 26, [
    [0, '#fff4dc'],
    [0.3, '#ffe0ac'],
    [1, '#ffc98a00'],
  ]);
  g.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    g.globalAlpha = 0.8;
    g.drawImage(mist, -X0 - 500 + ((i * 430 + t * 34) % (2 * X0 + 600)), 140 + (i % 2) * 50, 620, 210);
  }
  g.globalAlpha = 1;
  const s = 0.86 - t * 0.055;
  g.save();
  g.translate(0, lerp(268, 206, t / 3.7));
  g.scale(s, s);
  walkerShadow(g);
  backView(pen, t, 1);
  g.restore();
  cam();
  radial(g, 0, 0, Math.hypot(X0, Y0) * 1.05, [
    [0, '#0d060900'],
    [0.5, '#0d060900'],
    [1, '#0d0609e6'],
  ]);
}

/* ---------- 5. Doors and logo ---------- */
const LOGO_AT = 6.2;
const DW = 214;
const DT = -292;
const DB = 214; // doorway: half width, top edge, floor
/* one door leaf drawn in advance, x: 0 = hinge, DW = centre seam */
const makeLeaf = () =>
  sprite(DW * 2, (DB - DT) * 2, (k) => {
    k.scale(2, 2);
    const h = DB - DT;
    k.fillStyle = '#2c1214';
    k.fillRect(0, 0, DW, h);
    for (let i = 0; i < 5; i++) {
      const x = (i * DW) / 5;
      k.fillStyle = i % 2 ? '#57271f' : '#632e24';
      k.fillRect(x + 2, 0, DW / 5 - 4, h);
      k.fillStyle = '#84443a';
      k.fillRect(x + 2, 0, 4, h);
    }
    for (const y of [h * 0.14, h * 0.86]) {
      k.fillStyle = INK;
      k.fillRect(0, y - 22, DW, 44);
      k.fillStyle = '#2b2833';
      k.fillRect(0, y - 17, DW, 34);
      k.fillStyle = '#4b4e62';
      k.fillRect(0, y - 17, DW, 6);
      for (let i = 0; i < 5; i++) {
        const x = ((i + 0.5) * DW) / 5;
        k.fillStyle = INK;
        k.beginPath();
        k.arc(x, y + 2, 9, 0, TAU);
        k.fill();
        k.fillStyle = '#62667c';
        k.beginPath();
        k.arc(x - 1, y, 6, 0, TAU);
        k.fill();
      }
    }
    k.strokeStyle = INK;
    k.lineWidth = 9;
    k.fillStyle = RED;
    k.beginPath();
    k.arc(DW, h * 0.5, 92, Math.PI / 2, Math.PI * 1.5);
    k.closePath();
    k.fill();
    k.stroke();
    k.strokeStyle = '#f1dfc2';
    k.lineWidth = 5;
    k.beginPath();
    k.arc(DW, h * 0.5, 75, Math.PI / 2, Math.PI * 1.5);
    k.stroke();
    k.fillStyle = INK;
    k.fillRect(DW - 4, 0, 4, h);
  });
function door(pen: Pen, leaf: HTMLCanvasElement, s: number, th: number) {
  const g = pen.g; // turns away, the far edge gets smaller
  const n = 36;
  const vy = -20;
  const at1 = (u: number) => {
    const f = 1 / (1 + (DW * u * sin(th)) / 760);
    return [s * (DW - DW * u * cos(th)) * f, vy + (DT - vy) * f, vy + (DB - vy) * f];
  };
  for (let i = 0; i < n; i++) {
    const a = at1(i / n);
    const b = at1((i + 1) / n);
    const x = Math.min(a[0], b[0]);
    const w = Math.abs(b[0] - a[0]) + 0.8;
    const sw = leaf.width / n;
    g.save();
    g.translate(s > 0 ? x + w : x, 0);
    g.scale(s > 0 ? -1 : 1, 1);
    g.drawImage(leaf, i * sw, 0, sw, leaf.height, 0, (a[1] + b[1]) / 2, w, (a[2] + b[2] - a[1] - b[1]) / 2);
    g.restore();
  }
  const a = at1(0);
  const b = at1(1);
  pen.poly(`rgba(13,6,9,${0.55 * sin(th)})`, [a[0], a[1]], [b[0], b[1]], [b[0], b[2]], [a[0], a[2]]);
}

function makeDoors(st: Stage): Draw {
  const leaf = makeLeaf();
  const arena = new Arena();
  let fits = -1;
  return (t, _dt, time) => {
    if (fits !== st.fits) {
      // the arena is redrawn only when the size changes
      fits = st.fits;
      const S = arenaScale(st.W, st.H);
      arena.layout(
        st.W,
        st.H,
        st.D,
        S,
        st.W / 2,
        st.H / 2 + (st.Y0 * 0.3 + 145) * st.U - 30 * S,
        Math.ceil(S * 180),
      );
    }
    sceneDoors(st, leaf, arena, t, time);
  };
}

function sceneDoors(st: Stage, leaf: HTMLCanvasElement, arena: Arena, t: number, time: number) {
  const { g, pen, cam, fill, X0, Y0 } = st;
  const { glow, lamp: lampImg } = sprites();
  /* 0–1 Raito stands in front of the closed doors, 1–2.6 the doors open, 2.6–3.6 he walks in,
     3.6–5.5 climbs the stairs and 5.5–6 steps onto the stage */
  const th = seg(t, 1, 2.7) * 1.42;
  const gap = seg(t, 1, 1.5);
  const into = clamp((t - 2.6) / 3.4);
  const go = both(into);
  const hit = t - LOGO_AT;
  const sh = hit > 0 && !calm.matches ? Math.exp(-hit * 7) * 10 : 0;
  const zEnd = Math.max((X0 * 1.15) / DW, (Y0 * 1.15) / DB);
  const z = lerp(1 + 0.03 * seg(t, 0, 2.6), zEnd, inn(seg(t, 2.9, 4.5, (x: number) => x)));
  const ox = sh * sin(hit * 70);
  const oy = sh * cos(hit * 57);
  // foot position on screen and in the arena: the camera moves the arena so that each step lands on the stairs and the stage
  const feet = lerp(DB + 66, Y0 * 0.3 + 145, go);
  const ON_STAGE = 30;
  const linear = (x: number) => x;
  const followRaito = () => {
    const at = lerp(lerp(STAIRS.bottom, STAIRS.top, seg(t, 3.6, 5.5, linear)), ON_STAGE, seg(t, 5.5, 6));
    const S = arenaScale(st.W, st.H);
    arena.shift = (feet - (Y0 * 0.3 + 145)) * st.U - (at - ON_STAGE) * S;
  };
  // the arena through the doorway
  const open = new Path2D();
  open.rect(-DW, DT, 2 * DW, DB - DT);
  if (t > 1) {
    g.save();
    cam(z);
    g.clip(open);
    followRaito();
    arena.draw(g, time);
    arena.drawFront(g, time);
    cam();
    g.globalAlpha = 1 - seg(t, 1.7, 3.3);
    fill('#ffe7bd');
    g.globalAlpha = 1;
    g.restore();
  }
  if (z < zEnd - 0.001) {
    cam(z);
    // doors, then the wall around them
    g.save();
    g.clip(open);
    if (t <= 1) {
      g.fillStyle = INK;
      g.fillRect(-DW, DT, 2 * DW, DB - DT);
    }
    door(pen, leaf, -1, th);
    door(pen, leaf, 1, th);
    if (gap > 0 && t < 2.6) {
      const q = g.createLinearGradient(-70, 0, 70, 0);
      q.addColorStop(0, '#ffe1a800');
      q.addColorStop(0.5, '#fff2d4');
      q.addColorStop(1, '#ffe1a800');
      g.globalAlpha = gap * (1 - seg(t, 1.7, 2.6));
      g.fillStyle = q;
      g.fillRect(-70, DT, 140, DB - DT);
      g.globalAlpha = 1;
    }
    g.restore();
    const wl = new Path2D();
    wl.rect(-X0 * 1.5, -Y0 * 1.5, X0 * 3, Y0 * 1.5 + DB);
    wl.rect(-DW, DT, 2 * DW, DB - DT);
    g.fillStyle = '#2f1517';
    g.fill(wl, 'evenodd');
    g.save();
    g.clip(wl, 'evenodd');
    radial(g, -DW - 95, -120, 330, [
      [0, '#a24a35b0'],
      [1, '#a24a3500'],
    ]);
    radial(g, DW + 95, -120, 330, [
      [0, '#a24a35b0'],
      [1, '#a24a3500'],
    ]);
    g.strokeStyle = '#150a0d80';
    g.lineWidth = 3;
    const r = rng(7);
    for (let y = DB, i = 0; y > -Y0 * 1.5; y -= 58, i++) {
      g.beginPath();
      g.moveTo(-X0 * 1.5, y);
      g.lineTo(X0 * 1.5, y);
      for (let x = -1300 + (i % 2) * 60; x < 1300; x += 120) {
        const j = x + r() * 26;
        g.moveTo(j, y);
        g.lineTo(j, y - 58);
      }
      g.stroke();
    }
    g.restore();
    // door frame
    for (const [x, y, w, h] of [
      [-DW - 30, DT - 34, 30, DB - DT + 34],
      [DW, DT - 34, 30, DB - DT + 34],
      [-DW - 52, DT - 56, 2 * DW + 104, 34],
    ]) {
      g.fillStyle = INK;
      g.fillRect(x - 4, y - 4, w + 8, h + 8);
      g.fillStyle = '#4a201e';
      g.fillRect(x, y, w, h);
      g.fillStyle = '#8f4534';
      g.fillRect(x, y, w, 5);
    }
    // floor in front of the doors and the light falling on it
    g.fillStyle = '#3a1a1a';
    g.fillRect(-X0 * 1.5, DB, X0 * 3, Y0 * 2);
    g.fillStyle = INK;
    g.fillRect(-X0 * 1.5, DB - 2, X0 * 3, 5);
    g.strokeStyle = '#1d0c0e90';
    g.lineWidth = 4;
    g.beginPath();
    for (let i = -9; i <= 9; i++) {
      g.moveTo(i * 78, DB);
      g.lineTo(i * 190, DB + 420);
    }
    g.stroke();
    const l = DW * Math.min(1, 1.1 * (1 - cos(th)) + gap * 0.08);
    if (l > 1) {
      const q = g.createLinearGradient(0, DB, 0, DB + 300);
      q.addColorStop(0, '#ffdba6e0');
      q.addColorStop(1, '#ffdba600');
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(-l, DB);
      g.lineTo(l, DB);
      g.lineTo(l * 2.1, DB + 300);
      g.lineTo(-l * 2.1, DB + 300);
      g.fill();
    }
    for (const s of [-1, 1]) {
      const x = s * (DW + 66);
      g.drawImage(glow, x - 130, -250, 260, 260);
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, -Y0 * 1.5);
      g.lineTo(x, -170);
      g.stroke();
      g.drawImage(lampImg, x - 43, -182, 86, 120);
    }
  }
  // Raito is in front of the doors all the time
  cam(1, ox, oy);
  const k = lerp(0.8, (figureScale(st.W, st.H) * arenaScale(st.W, st.H)) / st.U, go);
  g.save();
  g.translate(0, feet);
  g.scale(k, k);
  g.fillStyle = '#14080b80';
  g.beginPath();
  g.ellipse(0, 0, 110, 14, 0, 0, TAU);
  g.fill();
  backView(pen, time, clamp(into * 8) * clamp((1 - into) * 6));
  g.restore();
  cam();
  g.globalAlpha = 0.5 * seg(t, LOGO_AT - 0.25, LOGO_AT + 0.15);
  fill('#0d0609');
  g.globalAlpha = 1;
  // dust from the logo impact
  if (hit > 0 && hit < 1.2) {
    const r = rng(9);
    for (let i = 0; i < 26; i++) {
      const a = r() * TAU;
      const v = 150 + r() * 260;
      const e = out(clamp(hit / 1.1));
      const z = (4 + r() * 9) * (1 - e);
      g.fillStyle = i % 3 ? '#f1dfc2' : RED;
      g.beginPath();
      g.arc(cos(a) * (120 + v * e), -Y0 * 0.38 + sin(a) * (40 + v * 0.6 * e), z, 0, TAU);
      g.fill();
    }
  }
  const el = st.logo;
  if (!el) return;
  el.style.visibility = hit > -0.16 ? 'visible' : 'hidden';
  if (hit > -0.16) {
    const e = clamp((hit + 0.16) / 0.16);
    const z = hit < 0 ? lerp(3.2, 1, inn(e)) : 1 + 0.06 * Math.exp(-hit * 9) * cos(hit * 30);
    el.style.opacity = String(e);
    el.style.transform = `translate(-50%,-50%) translate(${sh * sin(hit * 64)}px,${sh * cos(hit * 71)}px) scale(${z}) rotate(${(1 - e) * -7}deg)`;
  }
}

/* Scenes and their durations in seconds */
export const INTRO: Scene[] = [
  { duration: 6.8, setup: (st) => (t) => sceneLetter(st, t) },
  { duration: 3.9, setup: (st) => (t) => sceneBelt(st, t) },
  { duration: 3.5, setup: makeFace },
  { duration: 3.7, setup: (st) => (t) => sceneHall(st, t) },
  { duration: 8.1, setup: makeDoors },
];
