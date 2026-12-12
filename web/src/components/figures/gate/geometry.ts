import {
  circleRing,
  extrude,
  insetPlan,
  onTop,
  pathOf,
  planOutline,
  slabOf,
  topMatrix,
  type Flat,
  type Plan,
  type Plane,
  type Point3,
} from "@/components/iso/iso-kit";
import { FIELD_OFFSETS } from "./model";
import {
  AZIMUTH,
  BASE,
  BASE_H,
  BRIDGE_H,
  BRIDGE_TOP,
  BRIDGE_W,
  BRIDGE_Y_BACK,
  BRIDGE_Y_FRONT,
  BRIDGE_Z,
  BUSH_D,
  BUSH_W,
  CARRIAGE,
  CARRIAGE_H,
  CARRIAGE_TOP,
  CARRIAGE_Z,
  DIAL,
  DIAL_H,
  DIAL_R,
  DIAL_TOP,
  DIAL_Z,
  DOC_H,
  END_D,
  END_H,
  END_L,
  END_R,
  END_W,
  FOOT_H,
  P,
  PILLAR_D,
  PILLAR_W,
  ROD_R,
  ROD_Y,
  ROD_Z,
  SLUG_D,
  SLUG_H,
  SLUG_W,
  at,
} from "./view";

const solid = (plan: Plan, z: number, h: number, steps = 6, bevel = 0) =>
  slabOf(plan, z, h, P, steps, bevel);
const cylinder = (
  cx: number,
  cy: number,
  r: number,
  z: number,
  h: number,
  steps = 28,
) => extrude(circleRing(cx, cy, r, steps), z, h, P, { convex: true });
const ring = (cx: number, cy: number, r: number, z: number, steps = 32) =>
  onTop(circleRing(cx, cy, r, steps), z, P, true);
const segment = (a: Point3, b: Point3) => pathOf([at(a), at(b)]);
const join = (paths: string[]) => paths.join("");
const RAD = Math.PI / 180;

/** Isometric top-face matrix with text reading upright from front-left to back-right (-Y). */
function topMatrixY(point: Plane, z: number) {
  const o = at([point[0], point[1], z]);
  const u = at([point[0], point[1] - 1, z]);
  const v = at([point[0] + 1, point[1], z]);
  const f = (n: number) => Math.round(n * 1000) / 1000;
  return `matrix(${f(u[0] - o[0])} ${f(u[1] - o[1])} ${f(v[0] - o[0])} ${f(v[1] - o[1])} ${f(o[0])} ${f(o[1])})`;
}

function knurl(
  cx: number,
  cy: number,
  r: number,
  z0: number,
  z1: number,
  count: number,
) {
  const lines: string[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    if (nx * Math.cos(AZIMUTH * RAD) + ny * Math.sin(AZIMUTH * RAD) < 0.12)
      continue;
    lines.push(
      segment(
        [cx + r * nx, cy + r * ny, z0 + 0.5],
        [cx + r * nx, cy + r * ny, z1 - 0.5],
      ),
    );
  }
  return join(lines);
}

function faceRingX(x: number, cy: number, cz: number, r: number, steps = 18) {
  const pts: Flat[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    pts.push(at([x, cy + r * Math.cos(a), cz + r * Math.sin(a)]));
  }
  return pathOf(pts, true);
}

function rodAlongX(x0: number, x1: number, cy: number, cz: number, r: number) {
  const plan: Plan = { x: x0, y: cy - r, w: x1 - x0, d: r * 2, r: 0 };
  return solid(plan, cz - r, r * 2, 2);
}

/* ── 1. Base assembly ── */
const FEET: Plane[] = [
  [BASE.x + 18, BASE.y + 18],
  [BASE.x + BASE.w - 18, BASE.y + 18],
  [BASE.x + 18, BASE.y + BASE.d - 18],
  [BASE.x + BASE.w - 18, BASE.y + BASE.d - 18],
];

const BASE_SCREWS: Plane[] = [
  [BASE.x + 9, BASE.y + 9],
  [BASE.x + BASE.w - 9, BASE.y + 9],
  [BASE.x + 9, BASE.y + BASE.d - 9],
  [BASE.x + BASE.w - 9, BASE.y + BASE.d - 9],
];

const LABEL_PLATE: Plan = {
  x: BASE.x + 18,
  y: BASE.y + BASE.d - 22,
  w: 62,
  d: 12,
  r: 2,
};

function benchRuler() {
  const y = 62;
  const minor: string[] = [];
  const major: string[] = [];
  for (let x = -100; x <= 100; x += 5) {
    const isMaj = x % 25 === 0;
    const len = isMaj ? 5.5 : 3;
    const line = segment([x, y, 0.2], [x, y + len, 0.2]);
    if (isMaj) major.push(line);
    else minor.push(line);
  }
  return {
    base: segment([-100, y, 0.2], [100, y, 0.2]),
    minor: join(minor),
    major: join(major),
    zero: segment([0, y, 0.2], [0, y + 5.5, 0.2]),
  };
}

const RULER = benchRuler();

export const BASE_ART = {
  halo: solid(BASE, -BASE_H - FOOT_H, BASE_H).fill,
  feet: FEET.map(([x, y]) => [
    cylinder(x, y, 7.2, -BASE_H - FOOT_H, 1.8),
    cylinder(x, y, 5.4, -BASE_H - FOOT_H + 1.8, FOOT_H - 1.8),
  ]),
  slab: solid(BASE, -BASE_H, BASE_H, 8, 1.6),
  groove: planOutline(insetPlan(BASE, 5), 0, P),
  screws: BASE_SCREWS.map(([x, y]) => at([x, y, 0])),
  screwRings: join(BASE_SCREWS.map(([x, y]) => ring(x, y, 2.2, 0, 16))),
  plate: solid(LABEL_PLATE, 0, 0.9, 4),
  plateLine: planOutline(insetPlan(LABEL_PLATE, 1.6), 0.9, P),
  plateScrews: [
    at([LABEL_PLATE.x + 3.5, LABEL_PLATE.y + LABEL_PLATE.d / 2, 0.9]),
    at([
      LABEL_PLATE.x + LABEL_PLATE.w - 3.5,
      LABEL_PLATE.y + LABEL_PLATE.d / 2,
      0.9,
    ]),
  ],
  plateRule: join(
    [0, 1, 2].map((row) =>
      onTop(
        [
          [LABEL_PLATE.x + 9, LABEL_PLATE.y + 3.5 + row * 2.2],
          [LABEL_PLATE.x + (row === 1 ? 38 : 49), LABEL_PLATE.y + 3.5 + row * 2.2],
        ],
        0.9,
        P,
      ),
    ),
  ),
  rulerBase: RULER.base,
  rulerMinor: RULER.minor,
  rulerMajor: RULER.major,
  rulerZero: RULER.zero,
  rawZoneLabel: topMatrix([-74, 52], 0.3, P),
  aiZoneLabel: topMatrix([58, 52], 0.3, P),
  bridgeZoneLabel: topMatrix([0, 74], 0.3, P),
};

/* ── 2. Guide frame, floor inlay, and twin rods ── */
const LEFT_BLOCK: Plan = {
  x: END_L,
  y: -END_D / 2,
  w: END_W,
  d: END_D,
  r: 2,
};
const RIGHT_BLOCK: Plan = {
  x: END_R,
  y: -END_D / 2,
  w: END_W,
  d: END_D,
  r: 2,
};
const BED: Plan = {
  x: END_L + END_W,
  y: -END_D / 2 + 4,
  w: END_R - (END_L + END_W),
  d: END_D - 8,
  r: 2,
};

function bedGrid() {
  const lines: string[] = [];
  for (let x = -90; x <= 80; x += 17) {
    lines.push(segment([x, BED.y, 0.4], [x, BED.y + BED.d, 0.4]));
  }
  lines.push(segment([0, BED.y, 0.4], [0, BED.y + BED.d, 0.4]));
  return join(lines);
}

export const FRAME_BACK_ART = {
  leftBlock: solid(LEFT_BLOCK, 0, END_H, 4, 0.8),
  leftScrews: [
    at([END_L + END_W / 2, -END_D / 2 + 8, END_H]),
    at([END_L + END_W / 2, END_D / 2 - 8, END_H]),
  ],
  leftBores: join([
    faceRingX(END_L + END_W, -ROD_Y, ROD_Z, ROD_R + 1.4),
    faceRingX(END_L + END_W, ROD_Y, ROD_Z, ROD_R + 1.4),
  ]),
  bedFloor: solid(BED, 0, 0.4, 4),
  bedGrid: bedGrid(),
  backRod: rodAlongX(END_L + END_W, END_R, -ROD_Y, ROD_Z, ROD_R),
};

export const FRONT_ROD_ART = rodAlongX(
  END_L + END_W,
  END_R,
  ROD_Y,
  ROD_Z,
  ROD_R,
);

export const FRAME_FRONT_ART = {
  rightBlock: solid(RIGHT_BLOCK, 0, END_H, 4, 0.8),
  rightScrews: [
    at([END_R + END_W / 2, -END_D / 2 + 8, END_H]),
    at([END_R + END_W / 2, END_D / 2 - 8, END_H]),
  ],
  rodEnds: join([
    faceRingX(END_R + END_W, -ROD_Y, ROD_Z, ROD_R + 1.4),
    faceRingX(END_R + END_W, ROD_Y, ROD_Z, ROD_R + 1.4),
  ]),
  rodNuts: [
    at([END_R + END_W, -ROD_Y, ROD_Z]),
    at([END_R + END_W, ROD_Y, ROD_Z]),
  ],
};

/* ── 3. Sliding document carriage + 3 data slugs ── */
const BUSH_XS = [CARRIAGE.x + 8, CARRIAGE.x + CARRIAGE.w - 8 - BUSH_W];

const DOC_PLAN: Plan = {
  x: CARRIAGE.x + 6,
  y: CARRIAGE.y + 7,
  w: CARRIAGE.w - 12,
  d: CARRIAGE.d - 14,
  r: 2.5,
};

export const CARRIAGE_ART = {
  halo: solid(CARRIAGE, 0.3, 1.5).fill,
  backBushes: BUSH_XS.map((bx) =>
    solid(
      { x: bx, y: -ROD_Y - BUSH_D / 2, w: BUSH_W, d: BUSH_D, r: 2 },
      CARRIAGE_Z - 1,
      CARRIAGE_H + 5,
      4,
      0.5,
    ),
  ),
  plate: solid(CARRIAGE, CARRIAGE_Z, CARRIAGE_H, 6, 0.8),
  seat: planOutline(insetPlan(CARRIAGE, 3.5), CARRIAGE_TOP, P),
  rivets: [
    at([CARRIAGE.x + 4, CARRIAGE.y + 4, CARRIAGE_TOP]),
    at([CARRIAGE.x + CARRIAGE.w - 4, CARRIAGE.y + 4, CARRIAGE_TOP]),
    at([CARRIAGE.x + 4, CARRIAGE.y + CARRIAGE.d - 4, CARRIAGE_TOP]),
    at([
      CARRIAGE.x + CARRIAGE.w - 4,
      CARRIAGE.y + CARRIAGE.d - 4,
      CARRIAGE_TOP,
    ]),
  ],
  doc: solid(DOC_PLAN, CARRIAGE_TOP, DOC_H, 4, 0.5),
  docGroove: planOutline(insetPlan(DOC_PLAN, 2.5), CARRIAGE_TOP + DOC_H, P),
  slugs: FIELD_OFFSETS.map((fx, i) => {
    const p: Plan = {
      x: fx - SLUG_W / 2,
      y: -SLUG_D / 2,
      w: SLUG_W,
      d: SLUG_D,
      r: 2,
    };
    const names = ["NRIC", "PHONE", "CARD"] as const;
    return {
      rawLabel: names[i],
      tokenLabel: `[${names[i]}]`,
      labelMatrix: topMatrixY([fx, 0], CARRIAGE_TOP + DOC_H + SLUG_H + 0.1),
      body: solid(p, CARRIAGE_TOP + DOC_H, SLUG_H, 4, 0.4),
    };
  }),
  frontBushes: BUSH_XS.map((bx) =>
    solid(
      { x: bx, y: ROD_Y - BUSH_D / 2, w: BUSH_W, d: BUSH_D, r: 2 },
      CARRIAGE_Z - 1,
      CARRIAGE_H + 5,
      4,
      0.5,
    ),
  ),
  frontBushScrews: BUSH_XS.map((bx) =>
    at([bx + BUSH_W / 2, ROD_Y, CARRIAGE_Z + CARRIAGE_H + 4]),
  ),
};

/* ── 4. Central Masking Gate Bridge (split back / plungers / top+front) ── */
const BACK_FOOT: Plan = {
  x: -PILLAR_W / 2 - 4,
  y: BRIDGE_Y_BACK - PILLAR_D / 2 - 4,
  w: PILLAR_W + 8,
  d: PILLAR_D + 8,
  r: 2,
};
const BACK_PILLAR: Plan = {
  x: -PILLAR_W / 2,
  y: BRIDGE_Y_BACK - PILLAR_D / 2,
  w: PILLAR_W,
  d: PILLAR_D,
  r: 2,
};
const FRONT_FOOT: Plan = {
  x: -PILLAR_W / 2 - 4,
  y: BRIDGE_Y_FRONT - PILLAR_D / 2 - 4,
  w: PILLAR_W + 8,
  d: PILLAR_D + 8,
  r: 2,
};
const FRONT_PILLAR: Plan = {
  x: -PILLAR_W / 2,
  y: BRIDGE_Y_FRONT - PILLAR_D / 2,
  w: PILLAR_W,
  d: PILLAR_D,
  r: 2,
};
const BRIDGE_BEAM: Plan = {
  x: -BRIDGE_W / 2,
  y: BRIDGE_Y_BACK - PILLAR_D / 2 - 2,
  w: BRIDGE_W,
  d: BRIDGE_Y_FRONT - BRIDGE_Y_BACK + PILLAR_D + 4,
  r: 3,
};

export const GATE_BACK_ART = {
  foot: solid(BACK_FOOT, 0, 3.5, 4, 0.5),
  pillar: solid(BACK_PILLAR, 3.5, BRIDGE_Z - 3.5, 4, 0.6),
  seam: segment(
    [PILLAR_W / 2, BRIDGE_Y_BACK, 3.5],
    [PILLAR_W / 2, BRIDGE_Y_BACK, BRIDGE_Z],
  ),
};

const DIE_YS = [-16, 0, 16] as const;

export const PLUNGER_ART = DIE_YS.map((dy) => ({
  stem: cylinder(0, dy, 2.4, BRIDGE_Z - 8, 12, 18),
  head: solid(
    { x: -6, y: dy - 5, w: 12, d: 10, r: 1.5 },
    BRIDGE_Z - 11,
    4,
    4,
    0.4,
  ),
}));

export const GATE_TOP_FRONT_ART = {
  beam: solid(BRIDGE_BEAM, BRIDGE_Z, BRIDGE_H, 6, 1.2),
  beamGroove: planOutline(insetPlan(BRIDGE_BEAM, 3.5), BRIDGE_TOP, P),
  beamLabel: topMatrixY([0, 34], BRIDGE_TOP + 0.15),
  statusBar: segment(
    [BRIDGE_W / 2, BRIDGE_BEAM.y + 3, BRIDGE_Z + BRIDGE_H / 2],
    [BRIDGE_W / 2, BRIDGE_BEAM.y + BRIDGE_BEAM.d - 3, BRIDGE_Z + BRIDGE_H / 2],
  ),
  beamScrews: [
    at([-BRIDGE_W / 2 + 4, BRIDGE_Y_BACK, BRIDGE_TOP]),
    at([BRIDGE_W / 2 - 4, BRIDGE_Y_BACK, BRIDGE_TOP]),
    at([-BRIDGE_W / 2 + 4, BRIDGE_Y_FRONT, BRIDGE_TOP]),
    at([BRIDGE_W / 2 - 4, BRIDGE_Y_FRONT, BRIDGE_TOP]),
  ],
  collars: DIE_YS.map((dy) => cylinder(0, dy, 5.2, BRIDGE_TOP, 3.5, 22)),
  knobs: DIE_YS.map((dy) => ({
    body: cylinder(0, dy, 4.2, BRIDGE_TOP + 3.5, 6.5, 22),
    knurl: knurl(0, dy, 4.2, BRIDGE_TOP + 3.5, BRIDGE_TOP + 10, 16),
    cap: ring(0, dy, 2.5, BRIDGE_TOP + 10, 16),
  })),
  frontFoot: solid(FRONT_FOOT, 0, 3.5, 4, 0.5),
  frontFootScrews: [
    at([FRONT_FOOT.x + 3.5, FRONT_FOOT.y + FRONT_FOOT.d - 3.5, 3.5]),
    at([
      FRONT_FOOT.x + FRONT_FOOT.w - 3.5,
      FRONT_FOOT.y + FRONT_FOOT.d - 3.5,
      3.5,
    ]),
  ],
  frontPillar: solid(FRONT_PILLAR, 3.5, BRIDGE_Z - 3.5, 4, 0.6),
  frontSeam: segment(
    [PILLAR_W / 2, BRIDGE_Y_FRONT, 3.5],
    [PILLAR_W / 2, BRIDGE_Y_FRONT, BRIDGE_Z],
  ),
};

/* ── 5. Outfeed Audit Dial Gauge ── */
const DIAL_STAND: Plan = {
  x: DIAL[0] - 11,
  y: DIAL[1] - 11,
  w: 22,
  d: 22,
  r: 3,
};

function dialTicks() {
  const minor: string[] = [];
  const major: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = (-135 + (i / 12) * 270) * RAD;
    const isMaj = i % 4 === 0;
    const r0 = DIAL_R - (isMaj ? 5.2 : 3.2);
    const r1 = DIAL_R - 1.6;
    const line = segment(
      [DIAL[0] + r0 * Math.cos(a), DIAL[1] + r0 * Math.sin(a), DIAL_TOP],
      [DIAL[0] + r1 * Math.cos(a), DIAL[1] + r1 * Math.sin(a), DIAL_TOP],
    );
    if (isMaj) major.push(line);
    else minor.push(line);
  }
  return { minor: join(minor), major: join(major) };
}

const DIAL_TICKS = dialTicks();

export const DIAL_ART = {
  stand: solid(DIAL_STAND, 0, DIAL_Z, 4, 0.6),
  standScrews: [
    at([DIAL_STAND.x + 3.5, DIAL_STAND.y + 3.5, DIAL_Z]),
    at([DIAL_STAND.x + DIAL_STAND.w - 3.5, DIAL_STAND.y + 3.5, DIAL_Z]),
    at([DIAL_STAND.x + 3.5, DIAL_STAND.y + DIAL_STAND.d - 3.5, DIAL_Z]),
    at([
      DIAL_STAND.x + DIAL_STAND.w - 3.5,
      DIAL_STAND.y + DIAL_STAND.d - 3.5,
      DIAL_Z,
    ]),
  ],
  puck: cylinder(DIAL[0], DIAL[1], DIAL_R, DIAL_Z, DIAL_H, 36),
  knurl: knurl(DIAL[0], DIAL[1], DIAL_R, DIAL_Z, DIAL_TOP, 28),
  bezel: ring(DIAL[0], DIAL[1], DIAL_R - 1.4, DIAL_TOP, 36),
  face: ring(DIAL[0], DIAL[1], DIAL_R - 5.8, DIAL_TOP, 32),
  minor: DIAL_TICKS.minor,
  major: DIAL_TICKS.major,
  pivot: [at([DIAL[0], DIAL[1], DIAL_TOP])],
  label: topMatrix([DIAL[0], DIAL[1] + 5.5], DIAL_TOP, P),
  crown: cylinder(DIAL[0], DIAL[1] - DIAL_R - 2, 2.8, DIAL_Z + 2, 4, 16),
};
