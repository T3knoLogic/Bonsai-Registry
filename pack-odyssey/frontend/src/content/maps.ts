import { OVERWORLD_ID } from "../lib/constants";
import type { DungeonMouth } from "../lib/types";
import { T } from "./tiles";

export type TileMap = {
  id: string;
  w: number;
  h: number;
  tiles: number[];
  name: string;
};

function fill(w: number, h: number, v = 0): number[] {
  return Array(w * h).fill(v);
}

function set(m: number[], w: number, x: number, y: number, v: number) {
  if (x < 0 || y < 0 || x >= w) return;
  const i = y * w + x;
  if (i >= 0 && i < m.length) m[i] = v;
}

function get(m: number[], w: number, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= w) return T.WALL;
  const i = y * w + x;
  return i >= 0 && i < m.length ? m[i]! : T.WALL;
}

function border(m: number[], w: number, h: number, v: number = T.CLIFF) {
  for (let x = 0; x < w; x++) {
    set(m, w, x, 0, v);
    set(m, w, x, h - 1, v);
  }
  for (let y = 0; y < h; y++) {
    set(m, w, 0, y, v);
    set(m, w, w - 1, y, v);
  }
}

function rect(m: number[], w: number, x0: number, y0: number, x1: number, y1: number, v: number) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(m, w, x, y, v);
}

function ellipse(m: number[], w: number, cx: number, cy: number, rx: number, ry: number, v: number) {
  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) set(m, w, x, y, v);
    }
  }
}

function pathH(m: number[], w: number, y: number, x0: number, x1: number, v = T.PATH) {
  const a = Math.min(x0, x1);
  const b = Math.max(x0, x1);
  for (let x = a; x <= b; x++) set(m, w, x, y, v);
}

function pathV(m: number[], w: number, x: number, y0: number, y1: number, v = T.PATH) {
  const a = Math.min(y0, y1);
  const b = Math.max(y0, y1);
  for (let y = a; y <= b; y++) set(m, w, x, y, v);
}

function river(m: number[], w: number, points: [number, number][], deep = false) {
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i]!;
    const [x1, y1] = points[i + 1]!;
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / steps);
      const y = Math.round(y0 + ((y1 - y0) * s) / steps);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const t = deep || Math.abs(ox) + Math.abs(oy) === 0 ? T.WATER_DEEP : T.WATER;
          if (get(m, w, x + ox, y + oy) !== T.BRIDGE) set(m, w, x + ox, y + oy, t);
        }
      }
      set(m, w, x - 2, y, T.BANK);
      set(m, w, x + 2, y, T.BANK);
    }
  }
}

function waterfall(m: number[], w: number, x: number, yTop: number, height: number) {
  set(m, w, x, yTop, T.FALL_TOP);
  set(m, w, x - 1, yTop, T.CLIFF);
  set(m, w, x + 1, yTop, T.CLIFF);
  for (let i = 1; i < height; i++) {
    set(m, w, x, yTop + i, T.FALL_MID);
    set(m, w, x - 1, yTop + i, T.CLIFF);
    set(m, w, x + 1, yTop + i, T.CLIFF);
  }
  set(m, w, x, yTop + height, T.FALL_FOAM);
  set(m, w, x - 1, yTop + height, T.WATER);
  set(m, w, x + 1, yTop + height, T.WATER);
}

function scatter(m: number[], w: number, h: number, x0: number, y0: number, x1: number, y1: number, v: number, density: number, seed: number) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const n = ((x * 374761393 + y * 668265263 + seed) >>> 0) % 1000;
      if (n < density * 1000 && (get(m, w, x, y) === T.GRASS || get(m, w, x, y) === T.GRASS2 || get(m, w, x, y) === T.JUNGLE || get(m, w, x, y) === T.FLOOR)) {
        set(m, w, x, y, v);
      }
    }
  }
}

/** Landmark dungeon mouths on the contiguous Kennel Circuit. */
export const DUNGEON_MOUTHS: DungeonMouth[] = [
  { labId: "static_kennel", x: 80, y: 52, label: "Static Kennel" },
  { labId: "bone_cathedral", x: 118, y: 58, label: "Bone Cathedral" },
  { labId: "jungle_canopy", x: 42, y: 48, label: "Jungle Canopy" },
  { labId: "gopro_rapids", x: 28, y: 72, label: "GoPro Rapids" },
  { labId: "stick_exchange", x: 80, y: 88, label: "Stick Exchange" },
  { labId: "red_dot_noir", x: 108, y: 92, label: "Red Dot Noir" },
  { labId: "void_yard", x: 48, y: 96, label: "Void Yard" },
  { labId: "cycle_reactor", x: 30, y: 100, label: "Cycle Reactor" },
  { labId: "astro_dock", x: 58, y: 110, label: "Astro Dock" },
  { labId: "treat_oracle", x: 120, y: 40, label: "Treat Oracle" },
  { labId: "glitch_mirror", x: 138, y: 48, label: "Glitch Mirror" },
  { labId: "signal_core", x: 100, y: 28, label: "Signal Core" },
];

export function buildKennelCircuit(): TileMap {
  const w = 160;
  const h = 120;
  const tiles = fill(w, h, T.GRASS);
  border(tiles, w, h, T.CLIFF);

  // Biome fills
  rect(tiles, w, 1, 1, 55, 70, T.JUNGLE);
  rect(tiles, w, 100, 1, 158, 55, T.SAND);
  rect(tiles, w, 1, 85, 70, 118, T.VOID);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (get(tiles, w, x, y) === T.GRASS && ((x + y) & 3) === 0) set(tiles, w, x, y, T.GRASS2);
    }
  }

  // Northern mountain range
  for (let x = 8; x < 152; x++) {
    const ridge = 8 + Math.floor(3 * Math.sin(x / 7) + 2 * Math.cos(x / 13));
    for (let y = 1; y < ridge; y++) set(tiles, w, x, y, y < 3 ? T.PEAK : T.MOUNTAIN);
  }

  // Hub plaza — Spot Station Yard center
  ellipse(tiles, w, 80, 60, 14, 10, T.PLAZA);
  rect(tiles, w, 74, 54, 86, 66, T.PLAZA);
  set(tiles, w, 80, 60, T.SPAWN);
  set(tiles, w, 84, 56, T.CHEST);
  set(tiles, w, 76, 56, T.FLOWERS);
  set(tiles, w, 78, 58, T.NEON);

  // Bone field east of hub
  rect(tiles, w, 100, 50, 130, 70, T.BONE);
  scatter(tiles, w, h, 100, 50, 130, 70, T.BONE, 0.35, 11);

  // Market strip south
  rect(tiles, w, 60, 78, 100, 98, T.PATH);
  for (let x = 62; x < 98; x += 3) set(tiles, w, x, 82, T.NEON);

  // Void cracks SW
  for (let i = 0; i < 40; i++) {
    const x = 10 + ((i * 17) % 55);
    const y = 88 + ((i * 13) % 25);
    set(tiles, w, x, y, T.VOID);
  }

  // Major roads
  pathH(tiles, w, 60, 20, 140, T.PATH);
  pathV(tiles, w, 80, 20, 110, T.PATH);
  pathH(tiles, w, 40, 80, 130, T.PATH);
  pathV(tiles, w, 42, 40, 90, T.PATH);
  pathH(tiles, w, 92, 30, 120, T.PATH);

  // River + bridges + waterfall
  river(tiles, w, [
    [20, 30],
    [35, 45],
    [50, 55],
    [55, 70],
    [48, 85],
    [40, 100],
    [55, 112],
  ]);
  set(tiles, w, 50, 55, T.BRIDGE);
  set(tiles, w, 51, 55, T.BRIDGE);
  set(tiles, w, 49, 55, T.BRIDGE);
  set(tiles, w, 42, 60, T.BRIDGE);
  waterfall(tiles, w, 36, 32, 8);

  // Secondary brook east
  river(
    tiles,
    w,
    [
      [110, 20],
      [115, 35],
      [125, 50],
      [135, 65],
      [140, 90],
    ],
    false,
  );
  set(tiles, w, 125, 50, T.BRIDGE);
  waterfall(tiles, w, 112, 18, 6);

  // Tree belts
  scatter(tiles, w, h, 8, 20, 50, 65, T.TREE, 0.12, 3);
  scatter(tiles, w, h, 8, 20, 50, 65, T.TRUNK, 0.04, 7);
  scatter(tiles, w, h, 20, 40, 55, 75, T.FLOWERS, 0.05, 19);
  scatter(tiles, w, h, 105, 55, 145, 85, T.FLOWERS, 0.04, 23);

  // Fence around hub plaza edge accents
  for (let x = 68; x <= 92; x++) {
    if (x % 4 === 0) {
      set(tiles, w, x, 50, T.FENCE);
      set(tiles, w, x, 70, T.FENCE);
    }
  }

  // Dungeon mouths
  for (const d of DUNGEON_MOUTHS) {
    set(tiles, w, d.x, d.y, T.DUNGEON);
    set(tiles, w, d.x - 1, d.y, T.PATH);
    set(tiles, w, d.x + 1, d.y, T.PATH);
    set(tiles, w, d.x, d.y + 1, T.PATH);
    // Clear solids around mouth
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        if (ox === 0 && oy === 0) continue;
        const cur = get(tiles, w, d.x + ox, d.y + oy);
        if (cur === T.MOUNTAIN || cur === T.WATER || cur === T.WATER_DEEP || cur === T.TREE || cur === T.CLIFF) {
          set(tiles, w, d.x + ox, d.y + oy, T.PATH);
        }
      }
    }
  }

  // Ensure spawn clear
  ellipse(tiles, w, 80, 60, 3, 3, T.PLAZA);
  set(tiles, w, 80, 60, T.SPAWN);

  return { id: OVERWORLD_ID, w, h, tiles, name: "Kennel Circuit" };
}

export function buildLabyrinthMap(labId: string, floor = 0): TileMap {
  const w = 18;
  const h = 14;
  const tiles = fill(w, h, T.FLOOR);
  border(tiles, w, h, T.WALL);

  const theme =
    labId.includes("jungle") || labId.includes("gopro")
      ? T.JUNGLE
      : labId.includes("void") || labId.includes("cycle")
        ? T.VOID
        : labId.includes("bone") || labId.includes("oracle")
          ? T.BONE
          : labId.includes("noir") || labId.includes("glitch")
            ? T.NEON
            : labId.includes("astro") || labId.includes("signal")
              ? T.PLAZA
              : T.FLOOR;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) set(tiles, w, x, y, theme);
  }

  // Corridors
  for (let y = 2; y < h - 2; y += 2) for (let x = 2; x < w - 2; x++) set(tiles, w, x, y, T.PATH);
  for (let x = 2; x < w - 2; x += 2) for (let y = 2; y < h - 2; y++) set(tiles, w, x, y, T.PATH);

  for (let i = 0; i < 10; i++) {
    const x = 3 + ((i * 3 + floor * 2) % (w - 6));
    const y = 3 + ((i * 5 + floor) % (h - 6));
    set(tiles, w, x, y, T.WALL);
  }

  set(tiles, w, 2, h - 3, T.SPAWN);
  set(tiles, w, w - 3, 2, T.SWITCH);
  set(tiles, w, 4, 4, T.CHEST);
  if (floor === 0) set(tiles, w, w - 2, 5, T.DOOR);
  else set(tiles, w, w - 3, h - 3, T.BOSS);
  set(tiles, w, 8, 8, T.MARKER);

  return { id: `lab:${labId}`, w, h, tiles, name: labId };
}

/** Legacy stub regions redirect into overworld near matching mouths. */
const LEGACY_TO_OVERWORLD: Record<string, [number, number]> = {
  station_yard: [80, 60],
  bone_cathedral_approach: [114, 58],
  jungle_fringe: [44, 48],
  stick_exchange: [80, 86],
  void_yard_overworld: [50, 96],
  treat_oracle_approach: [118, 42],
};

export function legacySpawn(region: string): { region: string; x: number; y: number } | null {
  const p = LEGACY_TO_OVERWORLD[region];
  if (!p) return null;
  return { region: OVERWORLD_ID, x: p[0] * 16, y: p[1] * 16 };
}

export function mapForRegion(region: string): TileMap {
  if (region === OVERWORLD_ID || region === "station_yard" || LEGACY_TO_OVERWORLD[region]) {
    return buildKennelCircuit();
  }
  if (region.startsWith("lab:")) {
    const raw = region.slice(4);
    const [id, floorStr] = raw.split("#");
    return buildLabyrinthMap(id!, floorStr ? Number(floorStr) : 0);
  }
  return buildKennelCircuit();
}

export function dungeonAt(tx: number, ty: number): DungeonMouth | undefined {
  return DUNGEON_MOUTHS.find((d) => d.x === tx && d.y === ty);
}
