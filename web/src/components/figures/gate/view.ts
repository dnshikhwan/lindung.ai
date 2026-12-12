import {
  iso,
  type Flat,
  type Plan,
  type Point3,
  type Projection,
} from "@/components/iso/iso-kit";

export const WIDTH = 640;
export const HEIGHT = 360;
const PAD = 30;
export const AZIMUTH = 54;

export const BASE: Plan = { x: -152, y: -82, w: 314, d: 164, r: 10 };
export const BASE_H = 10;
export const FOOT_H = 5;

export const END_L = -118;
export const END_R = 96;
export const END_W = 14;
export const END_D = 76;
export const END_H = 18;

export const ROD_Y = 24;
export const ROD_Z = 10;
export const ROD_R = 2.1;

export const CARRIAGE: Plan = { x: -46, y: -32, w: 92, d: 64, r: 4 };
export const CARRIAGE_Z = 5;
export const CARRIAGE_H = 6;
export const CARRIAGE_TOP = CARRIAGE_Z + CARRIAGE_H;
export const BUSH_W = 14;
export const BUSH_D = 12;

export const DOC_H = 3.5;
export const SLUG_W = 18;
export const SLUG_D = 40;
export const SLUG_H = 4.2;

export const BRIDGE_W = 24;
export const BRIDGE_Y_BACK = -48;
export const BRIDGE_Y_FRONT = 48;
export const PILLAR_W = 14;
export const PILLAR_D = 14;
export const BRIDGE_Z = 42;
export const BRIDGE_H = 11;
export const BRIDGE_TOP = BRIDGE_Z + BRIDGE_H;

export const DIE_DROP = 16;

export const DIAL: Flat = [134, 2];
export const DIAL_R = 16;
export const DIAL_Z = 4;
export const DIAL_H = 8;
export const DIAL_TOP = DIAL_Z + DIAL_H;

function fit(points: Point3[]): Projection {
  const unit: Projection = { origin: [0, 0], scale: 1, azimuth: AZIMUTH };
  const flat = points.map((pt) => iso(pt, unit));
  const xs = flat.map(([x]) => x);
  const ys = flat.map(([, y]) => y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const up = Math.min(...ys);
  const down = Math.max(...ys);
  const scale = Math.min(
    (WIDTH - PAD * 2) / (right - left),
    (HEIGHT - PAD * 2) / (down - up),
  );
  return {
    origin: [
      WIDTH / 2 - ((left + right) / 2) * scale,
      HEIGHT / 2 - ((up + down) / 2) * scale,
    ],
    scale,
    azimuth: AZIMUTH,
  };
}

const corners = ({ x, y, w, d }: Plan, z0: number, z1: number): Point3[] => {
  const out: Point3[] = [];
  for (const px of [x, x + w]) {
    for (const py of [y, y + d]) {
      for (const z of [z0, z1]) out.push([px, py, z]);
    }
  }
  return out;
};

export const P = fit([
  ...corners(BASE, -BASE_H - FOOT_H, 0),
  ...corners(
    {
      x: -BRIDGE_W / 2,
      y: BRIDGE_Y_BACK - PILLAR_D / 2,
      w: BRIDGE_W,
      d: BRIDGE_Y_FRONT - BRIDGE_Y_BACK + PILLAR_D,
      r: 0,
    },
    0,
    BRIDGE_TOP + 16,
  ),
]);

export const at = (point: Point3) => iso(point, P);

const ORIGIN = at([0, 0, 0]);
const minus = (a: Flat, b: Flat): Flat => [a[0] - b[0], a[1] - b[1]];
export const EX = minus(at([1, 0, 0]), ORIGIN);
export const EZ = minus(at([0, 0, 1]), ORIGIN);

const fine = (v: number) => Math.round(v * 100) / 100;
export const shift = (x: number, z = 0) =>
  `translate(${fine(EX[0] * x + EZ[0] * z)} ${fine(EX[1] * x + EZ[1] * z)})`;
