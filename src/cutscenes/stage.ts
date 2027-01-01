/* Drawing surface for story scenes: coordinates and drawing helpers. */
import { Pen } from '../game/fighters/Fighter';
import type { Ctx } from '../game/fighters/Fighter';

/* One frame of a scene: t = time since the scene started, dt = since the previous frame, time = since the story started */
export type Draw = (t: number, dt: number, time: number) => void;
export interface Scene {
  duration: number;
  setup: (st: Stage) => Draw;
}

export class Stage {
  readonly pen: Pen;
  /* Half sizes of the visible area. The origin is at the centre of the screen, and a 600 x 640 area is always visible. */
  X0 = 300;
  Y0 = 320;
  /* Screen size, pixel ratio and scale. fits grows every time the size changes. */
  W = 0;
  H = 0;
  D = 1;
  U = 1;
  fits = 0;

  constructor(
    private cv: HTMLCanvasElement,
    readonly g: Ctx,
    readonly logo: HTMLElement | null,
  ) {
    this.pen = new Pen(g);
  }

  fit(W: number, H: number) {
    this.W = W;
    this.H = H;
    this.fits++;
    const D = (this.D = Math.min(devicePixelRatio || 1, 2, 2600 / Math.max(W, H)));
    this.cv.width = Math.round(W * D);
    this.cv.height = Math.round(H * D);
    this.U = Math.min(W / 600, H / 640);
    this.X0 = W / 2 / this.U;
    this.Y0 = H / 2 / this.U;
  }

  /* Camera: zoom, position and rotation */
  cam = (z = 1, x = 0, y = 0, rot = 0) => {
    const g = this.g;
    const k = this.D * this.U * z;
    g.setTransform(1, 0, 0, 1, this.cv.width / 2, this.cv.height / 2);
    g.rotate(rot);
    g.scale(k, k);
    g.translate(-x, -y);
  };

  fill = (c: string) => {
    this.g.fillStyle = c;
    this.g.fillRect(-this.X0 * 2, -this.Y0 * 2, this.X0 * 4, this.Y0 * 4);
  };
}
