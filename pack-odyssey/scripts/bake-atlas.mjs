#!/usr/bin/env node
/**
 * Pack Odyssey NES atlas baker (pngjs only).
 * Generates tiles.png, enemies.png, npcs.png + JSON maps, copies into art/.
 *
 * Usage: node scripts/bake-atlas.mjs
 * (resolves pngjs from frontend/node_modules)
 *
 * Does NOT overwrite art/README.md or art/forge/pack-odyssey.profile.yaml.
 */
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FRONTEND = path.join(ROOT, "frontend");
const require = createRequire(path.join(FRONTEND, "package.json"));
const { PNG } = require("pngjs");

const PUBLIC_ART = path.join(FRONTEND, "public", "art");
const ART_TILES = path.join(ROOT, "art", "tiles");
const ART_ENEMIES = path.join(ROOT, "art", "enemies");
const ART_NPC = path.join(ROOT, "art", "npc");

/* ── NES-ish 16-color cyberpunk-bonsai palette (no purple glow spam) ── */
const C = {
  void: [0, 0, 0, 0],
  ink: [8, 14, 18, 255],
  sky: [10, 24, 32, 255],
  floor: [21, 32, 48, 255],
  floorHi: [28, 42, 58, 255],
  wall: [42, 53, 72, 255],
  wallHi: [62, 74, 96, 255],
  wallLo: [28, 36, 50, 255],
  cyan: [92, 225, 255, 255],
  cyanDim: [40, 140, 170, 255],
  teal: [26, 74, 106, 255],
  tealDeep: [14, 48, 72, 255],
  foam: [200, 240, 255, 255],
  grass: [26, 58, 40, 255],
  grass2: [33, 72, 50, 255],
  leaf: [20, 80, 40, 255],
  leafHi: [60, 140, 70, 255],
  dirt: [58, 50, 40, 255],
  dirtHi: [78, 66, 48, 255],
  sand: [106, 90, 58, 255],
  sandHi: [140, 120, 78, 255],
  stone: [74, 85, 96, 255],
  stoneWarm: [138, 122, 96, 255],
  plaza: [160, 140, 110, 255],
  plazaHi: [190, 168, 130, 255],
  snow: [216, 224, 234, 255],
  wood: [106, 74, 40, 255],
  woodLo: [58, 40, 24, 255],
  gold: [201, 168, 106, 255],
  goldHi: [232, 200, 120, 255],
  bone: [200, 184, 152, 255],
  boneLo: [150, 136, 112, 255],
  bloom: [200, 90, 70, 255],
  bloom2: [220, 170, 70, 255],
  fence: [90, 64, 48, 255],
  cave: [42, 24, 40, 255],
  voidCrack: [16, 16, 24, 255],
  neon: [92, 225, 255, 255],
  jungle: [14, 40, 24, 255],
  bank: [58, 80, 56, 255],
  cliff: [58, 68, 88, 255],
  white: [242, 242, 242, 255],
  black: [6, 8, 12, 255],
  red: [180, 48, 48, 255],
  orange: [220, 120, 48, 255],
  pink: [232, 93, 154, 255],
  softLilac: [160, 140, 180, 255], // Lumielle body only — not glow
  green: [107, 207, 127, 255],
  yellow: [255, 224, 138, 255],
  gray: [154, 164, 178, 255],
  ash: [70, 78, 88, 255],
  reactor: [200, 90, 40, 255],
  glitch: [80, 220, 160, 255],
};

function hexToRgba(hex) {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
    255,
  ];
}

function makePng(w, h) {
  const png = new PNG({ width: w, height: h, colorType: 6, inputHasAlpha: true });
  png.data.fill(0);
  return png;
}

function px(png, x, y, c) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const i = (png.width * y + x) << 2;
  png.data[i] = c[0];
  png.data[i + 1] = c[1];
  png.data[i + 2] = c[2];
  png.data[i + 3] = c[3] ?? 255;
}

function rect(png, x, y, w, h, c) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(png, x + i, y + j, c);
}

function dither(png, x, y, w, h, a, b, period = 2) {
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      px(png, x + i, y + j, (i + j) % period === 0 ? a : b);
    }
  }
}

function hline(png, x, y, w, c) {
  for (let i = 0; i < w; i++) px(png, x + i, y, c);
}
function vline(png, x, y, h, c) {
  for (let j = 0; j < h; j++) px(png, x, y + j, c);
}

function circle(png, cx, cy, r, c) {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) px(png, cx + x, cy + y, c);
    }
  }
}

function oval(png, cx, cy, rx, ry, c) {
  for (let y = -ry; y <= ry; y++) {
    for (let x = -rx; x <= rx; x++) {
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) px(png, cx + x, cy + y, c);
    }
  }
}

function outlineRect(png, x, y, w, h, c) {
  hline(png, x, y, w, c);
  hline(png, x, y + h - 1, w, c);
  vline(png, x, y, h, c);
  vline(png, x + w - 1, y, h, c);
}

function inCell(png, col, row, cell, drawFn) {
  const ox = col * cell;
  const oy = row * cell;
  const set = (x, y, c) => px(png, ox + x, oy + y, c);
  const fill = (x, y, w, h, c) => rect(png, ox + x, oy + y, w, h, c);
  drawFn({ set, fill, ox, oy, cell });
}

/* ───────────────────────── TILES (16×16, 8 cols, ids 0..31) ───────────────────────── */

function drawTile(png, id) {
  const col = id % 8;
  const row = Math.floor(id / 8);
  const cell = 16;
  inCell(png, col, row, cell, ({ set, fill }) => {
    switch (id) {
      case 0:
        fill(0, 0, 16, 16, C.floor);
        for (let i = 0; i < 16; i += 4) set(i, (i * 3) % 16, C.floorHi);
        break;
      case 1:
        fill(0, 0, 16, 16, C.wall);
        fill(0, 0, 16, 3, C.wallHi);
        fill(0, 13, 16, 3, C.wallLo);
        outlineRect(png, col * 16, row * 16, 16, 16, C.ink);
        set(3, 6, C.wallHi);
        set(10, 8, C.wallHi);
        set(6, 11, C.wallLo);
        break;
      case 2:
        fill(0, 0, 16, 16, C.floor);
        fill(3, 1, 10, 14, C.cave);
        fill(5, 3, 6, 10, C.tealDeep);
        hline(png, col * 16 + 5, row * 16 + 6, 6, C.cyan);
        hline(png, col * 16 + 6, row * 16 + 9, 4, C.cyanDim);
        set(7, 12, C.gold);
        break;
      case 3:
        fill(0, 0, 16, 16, C.floor);
        fill(4, 10, 8, 4, C.stone);
        fill(6, 4, 4, 7, C.gold);
        fill(7, 2, 2, 3, C.goldHi);
        set(7, 5, C.cyan);
        break;
      case 4:
        fill(0, 0, 16, 16, C.floor);
        fill(3, 7, 10, 7, C.wood);
        fill(3, 6, 10, 3, C.gold);
        fill(7, 8, 2, 3, C.goldHi);
        outlineRect(png, col * 16 + 3, row * 16 + 6, 10, 8, C.ink);
        break;
      case 5:
        fill(0, 0, 16, 16, C.floor);
        for (let i = 0; i < 5; i++) fill(7 - i, 2 + i, 2 + i * 2, 1, C.cyan);
        fill(7, 8, 2, 6, C.cyanDim);
        break;
      case 6:
        fill(0, 0, 16, 16, C.floor);
        outlineRect(png, col * 16 + 2, row * 16 + 2, 12, 12, C.cyanDim);
        outlineRect(png, col * 16 + 5, row * 16 + 5, 6, 6, C.cyan);
        set(7, 7, C.white);
        set(8, 8, C.white);
        break;
      case 7:
        fill(0, 0, 16, 16, C.wallLo);
        outlineRect(png, col * 16 + 1, row * 16 + 1, 14, 14, C.red);
        fill(4, 4, 8, 8, C.cave);
        circle(png, col * 16 + 8, row * 16 + 8, 2, C.orange);
        break;
      case 8:
        fill(0, 0, 16, 16, C.grass);
        for (let x = 1; x < 15; x += 2) {
          set(x, 10 - (x % 3), C.leafHi);
          set(x, 12, C.leaf);
          set(x + 1, 14, C.leafHi);
        }
        break;
      case 9:
        fill(0, 0, 16, 16, C.grass2);
        for (let x = 0; x < 16; x += 3) {
          set(x, 8 + (x % 4), C.leaf);
          set(x + 1, 11, C.leafHi);
          set(x, 14, C.bloom2);
        }
        break;
      case 10:
        fill(0, 0, 16, 16, C.dirt);
        dither(png, col * 16, row * 16, 16, 16, C.dirt, C.dirtHi, 3);
        set(4, 5, C.stoneWarm);
        set(11, 10, C.stoneWarm);
        break;
      case 11:
        fill(0, 0, 16, 16, C.sand);
        for (let y = 3; y < 14; y += 4) hline(png, col * 16 + 1, row * 16 + y, 14, C.sandHi);
        set(6, 8, C.bone);
        break;
      case 12:
        fill(0, 0, 16, 16, C.teal);
        for (let y = 2; y < 16; y += 4) {
          hline(png, col * 16 + 1, row * 16 + y, 6, C.cyanDim);
          hline(png, col * 16 + 9, row * 16 + y + 2, 5, C.foam);
        }
        break;
      case 13:
        fill(0, 0, 16, 16, C.tealDeep);
        for (let y = 3; y < 15; y += 5) hline(png, col * 16 + 2, row * 16 + y, 4, C.teal);
        set(10, 7, C.cyanDim);
        break;
      case 14:
        fill(0, 0, 16, 16, C.cliff);
        fill(4, 0, 8, 16, C.cyanDim);
        fill(5, 0, 6, 4, C.foam);
        for (let y = 5; y < 16; y += 2) {
          set(5, y, C.foam);
          set(10, y + 1, C.cyan);
        }
        break;
      case 15:
        fill(0, 0, 16, 16, C.cliff);
        fill(4, 0, 8, 16, C.teal);
        for (let y = 0; y < 16; y += 2) {
          set(5 + (y % 4), y, C.foam);
          set(9 - (y % 3), y, C.cyan);
        }
        break;
      case 16:
        fill(0, 0, 16, 16, C.teal);
        fill(2, 8, 12, 6, C.foam);
        for (let x = 1; x < 15; x += 2) set(x, 7 + (x % 3), C.white);
        fill(0, 14, 16, 2, C.cyanDim);
        break;
      case 17:
        fill(0, 0, 16, 16, C.sky);
        for (let y = 0; y < 14; y++) {
          const half = Math.floor(y / 2) + 1;
          fill(8 - half, 14 - y, half * 2, 1, y > 10 ? C.wallLo : C.cliff);
        }
        break;
      case 18:
        fill(0, 0, 16, 16, C.sky);
        for (let y = 0; y < 14; y++) {
          const half = Math.floor(y / 2) + 1;
          const c = y > 9 ? C.snow : y > 5 ? C.stone : C.cliff;
          fill(8 - half, 14 - y, half * 2, 1, c);
        }
        fill(6, 2, 4, 2, C.snow);
        break;
      case 19:
        fill(0, 0, 16, 16, C.floor);
        circle(png, col * 16 + 8, row * 16 + 7, 6, C.leaf);
        circle(png, col * 16 + 5, row * 16 + 8, 4, C.leafHi);
        circle(png, col * 16 + 11, row * 16 + 6, 3, C.jungle);
        fill(7, 12, 2, 4, C.woodLo);
        break;
      case 20:
        fill(0, 0, 16, 16, C.floor);
        fill(6, 0, 4, 16, C.wood);
        fill(5, 2, 1, 12, C.woodLo);
        fill(10, 3, 1, 10, C.dirtHi);
        set(7, 6, C.leaf);
        set(8, 10, C.leafHi);
        break;
      case 21:
        fill(0, 0, 16, 16, C.tealDeep);
        fill(0, 6, 16, 6, C.wood);
        for (let x = 1; x < 16; x += 3) vline(png, col * 16 + x, row * 16 + 6, 6, C.woodLo);
        hline(png, col * 16, row * 16 + 5, 16, C.fence);
        hline(png, col * 16, row * 16 + 12, 16, C.fence);
        break;
      case 22:
        fill(0, 0, 16, 16, C.grass);
        for (const [x, y, c] of [
          [3, 5, C.bloom],
          [8, 4, C.bloom2],
          [12, 6, C.cyan],
          [5, 10, C.goldHi],
          [10, 11, C.bloom],
        ]) {
          set(x, y, c);
          set(x + 1, y, c);
          set(x, y + 1, C.leafHi);
        }
        break;
      case 23:
        fill(0, 0, 16, 16, C.grass2);
        fill(0, 6, 16, 3, C.fence);
        for (let x = 2; x < 16; x += 4) fill(x, 3, 2, 10, C.woodLo);
        break;
      case 24:
        fill(0, 0, 16, 16, C.cliff);
        fill(2, 4, 12, 12, C.cave);
        fill(4, 6, 8, 10, C.ink);
        fill(6, 8, 4, 4, C.tealDeep);
        set(7, 10, C.cyan);
        fill(1, 14, 14, 2, C.boneLo);
        break;
      case 25:
        fill(0, 0, 16, 16, C.floor);
        fill(2, 10, 5, 3, C.bone);
        fill(8, 8, 6, 4, C.boneLo);
        set(4, 9, C.white);
        set(11, 7, C.bone);
        fill(5, 12, 8, 2, C.ash);
        break;
      case 26:
        fill(0, 0, 16, 16, C.voidCrack);
        for (let y = 0; y < 16; y++) {
          const mid = 7 + Math.sin(y * 0.7) * 2;
          set(Math.floor(mid), y, C.ink);
          set(Math.floor(mid) + 1, y, C.cyanDim);
          set(Math.floor(mid) - 1, y, C.ash);
        }
        break;
      case 27:
        fill(0, 0, 16, 16, C.floor);
        fill(0, 6, 16, 4, C.ink);
        fill(0, 7, 16, 2, C.neon);
        set(3, 7, C.white);
        set(10, 8, C.cyanDim);
        break;
      case 28:
        fill(0, 0, 16, 16, C.jungle);
        for (let x = 0; x < 16; x += 2) {
          vline(png, col * 16 + x, row * 16 + 4 + (x % 3), 10, C.leaf);
          set(x, 8, C.leafHi);
        }
        set(4, 12, C.bloom);
        set(11, 5, C.bloom2);
        break;
      case 29:
        fill(0, 0, 16, 8, C.bank);
        fill(0, 8, 16, 8, C.teal);
        hline(png, col * 16, row * 16 + 7, 16, C.dirtHi);
        for (let x = 1; x < 15; x += 3) set(x, 9, C.foam);
        break;
      case 30:
        fill(0, 0, 16, 16, C.cliff);
        for (let y = 0; y < 16; y += 4) {
          hline(png, col * 16, row * 16 + y, 16, C.wallHi);
          hline(png, col * 16 + 2, row * 16 + y + 2, 10, C.wallLo);
        }
        break;
      case 31:
        fill(0, 0, 16, 16, C.plaza);
        for (let y = 0; y < 16; y += 8) {
          for (let x = 0; x < 16; x += 8) {
            fill(x + 1, y + 1, 6, 6, C.plazaHi);
            outlineRect(png, col * 16 + x, row * 16 + y, 8, 8, C.stoneWarm);
          }
        }
        set(4, 4, C.gold);
        set(12, 12, C.gold);
        break;
      default:
        fill(0, 0, 16, 16, C.floor);
    }
  });
}

/* ───────────────────────── 32×32 creatures ───────────────────────── */

function drawCreature(png, col, row, frame, opts) {
  const cell = 32;
  inCell(png, col, row, cell, ({ fill }) => {
    const {
      body,
      belly = C.white,
      eye = C.ink,
      accent = C.cyan,
      ear = body,
      kind = "pup",
      boss = false,
    } = opts;

    const bob = frame === 1 ? 1 : 0;
    const leg = frame === 1 ? 1 : 0;
    const by = 10 + bob;

    oval(png, col * cell + 16, row * cell + 28, 8, 2, [0, 0, 0, 60]);

    if (kind === "cam") {
      fill(8, 12 + bob, 16, 12, body);
      fill(10, 14 + bob, 12, 8, C.ink);
      fill(12, 16 + bob, 8, 5, accent);
      fill(14, 17 + bob, 1, 1, C.white);
      fill(14, 24 + bob, 4, 4, C.ash);
      return;
    }

    if (kind === "bot") {
      fill(9, 8 + bob, 14, 14, body);
      fill(11, 10 + bob, 10, 8, belly);
      fill(12, 12 + bob, 3, 3, accent);
      fill(17, 12 + bob, 3, 3, accent);
      fill(10, 22 + bob + leg, 4, 5, C.ash);
      fill(18, 22 + bob + (1 - leg), 4, 5, C.ash);
      return;
    }

    fill(8, by - 4, 5, 6, ear);
    fill(19, by - 4, 5, 6, ear);
    if (boss) {
      fill(9, by - 6, 3, 3, accent);
      fill(20, by - 6, 3, 3, accent);
    }

    oval(png, col * cell + 16, row * cell + by + 4, 9, 7, body);
    oval(png, col * cell + 16, row * cell + by + 14, 10, 8, body);
    oval(png, col * cell + 16, row * cell + by + 15, 6, 5, belly);

    if (kind === "phantom") {
      fill(11, by + 2, 3, 2, accent);
      fill(18, by + 2, 3, 2, accent);
    } else if (kind === "specter") {
      fill(11, by + 2, 4, 2, C.cyan);
      fill(17, by + 2, 4, 2, C.cyan);
      fill(12, by + 2, 1, 1, C.white);
    } else {
      fill(12, by + 2, 2, 3, eye);
      fill(18, by + 2, 2, 3, eye);
      fill(12, by + 2, 1, 1, C.white);
      fill(18, by + 2, 1, 1, C.white);
    }

    fill(14, by + 6, 4, 2, belly);
    if (boss) fill(15, by + 7, 2, 1, C.red);

    fill(10, by + 20 + leg, 4, 5, body);
    fill(18, by + 20 + (1 - leg), 4, 5, body);
    fill(10, by + 24 + leg, 4, 2, C.ink);
    fill(18, by + 24 + (1 - leg), 4, 2, C.ink);

    fill(11, by + 11, 10, 2, accent);

    if (kind === "stalker") {
      for (let i = 0; i < 3; i++) {
        fill(6, by + 8 + i * 3, 1, 1, C.leafHi);
        fill(25, by + 7 + i * 3, 1, 1, C.leaf);
      }
    }
    if (kind === "hound") {
      fill(22, by + 14, 6, 3, body);
      fill(24, by + 15, 1, 1, C.gold);
    }
  });
}

const MINION_DEFS = [
  { biome: "hub", body: hexToRgba("#9aa4b2"), accent: C.cyan, kind: "pup" },
  { biome: "bone", body: C.bone, accent: C.boneLo, belly: C.white, kind: "pup" },
  { biome: "jungle", body: C.leaf, accent: C.leafHi, kind: "stalker" },
  { biome: "noir", body: C.ash, accent: C.red, kind: "phantom" },
  { biome: "market", body: C.gold, accent: C.wood, kind: "hound" },
  { biome: "oracle", body: C.stoneWarm, accent: C.goldHi, kind: "pup" },
  { biome: "void", body: C.voidCrack, accent: C.cyan, belly: C.ash, kind: "specter" },
  { biome: "reactor", body: C.reactor, accent: C.orange, kind: "bot" },
];

const BIOME_ALIAS = {
  rapids: "reactor",
  dock: "hub",
  glitch: "noir",
  core: "void",
};

const BOSS_DEFS = [
  { labId: "static_kennel", body: C.gray, accent: C.cyan, kind: "pup" },
  { labId: "bone_cathedral", body: C.bone, accent: C.red, kind: "hound" },
  { labId: "jungle_canopy", body: C.jungle, accent: C.leafHi, kind: "stalker" },
  { labId: "red_dot_noir", body: C.ink, accent: C.red, kind: "phantom" },
  { labId: "stick_exchange", body: C.gold, accent: C.wood, kind: "hound" },
  { labId: "treat_oracle", body: C.plazaHi, accent: C.goldHi, kind: "pup" },
  { labId: "void_yard", body: C.voidCrack, accent: C.cyan, kind: "specter" },
  { labId: "cycle_reactor", body: C.reactor, accent: C.orange, kind: "bot" },
  { labId: "gopro_rapids", body: C.teal, accent: C.foam, kind: "cam" },
  { labId: "astro_dock", body: C.white, accent: C.cyan, kind: "bot" },
  { labId: "glitch_mirror", body: C.glitch, accent: C.pink, kind: "phantom" },
  { labId: "signal_core", body: C.ash, accent: C.cyan, kind: "hound" },
];

const NPC_DEFS = [
  { id: "spot", body: C.white, accent: C.cyan, ear: C.gray },
  { id: "mira", body: hexToRgba("#c9a86a"), accent: C.goldHi, ear: hexToRgba("#a88850") },
  { id: "kaizen", body: hexToRgba("#6bcf7f"), accent: C.leafHi, ear: C.leaf },
  { id: "hikari", body: hexToRgba("#ffe08a"), accent: C.orange, ear: C.gold },
  { id: "sumi", body: hexToRgba("#9aa4b2"), accent: C.ash, ear: C.stone },
  { id: "nami", body: hexToRgba("#5ce1ff"), accent: C.foam, ear: C.teal },
  { id: "neon_yoru", body: hexToRgba("#e85d9a"), accent: C.cyan, ear: C.pink },
  { id: "lumielle", body: C.softLilac, accent: C.goldHi, ear: hexToRgba("#9080a8") },
];

function bakeTiles() {
  const png = makePng(8 * 16, 4 * 16);
  for (let id = 0; id < 32; id++) drawTile(png, id);
  return png;
}

function bakeEnemies() {
  const cols = 8;
  const cell = 32;
  const png = makePng(cols * cell, 5 * cell);

  const minions = {};
  MINION_DEFS.forEach((def, i) => {
    const f0 = i * 2;
    const f1 = i * 2 + 1;
    minions[def.biome] = [f0, f1];
    drawCreature(png, f0 % cols, Math.floor(f0 / cols), 0, { ...def, boss: false });
    drawCreature(png, f1 % cols, Math.floor(f1 / cols), 1, { ...def, boss: false });
  });
  for (const [alias, target] of Object.entries(BIOME_ALIAS)) {
    minions[alias] = [...minions[target]];
  }

  const bosses = {};
  BOSS_DEFS.forEach((def, i) => {
    const f0 = 16 + i * 2;
    const f1 = 16 + i * 2 + 1;
    bosses[def.labId] = [f0, f1];
    drawCreature(png, f0 % cols, Math.floor(f0 / cols), 0, { ...def, boss: true });
    drawCreature(png, f1 % cols, Math.floor(f1 / cols), 1, { ...def, boss: true });
  });

  return { png, json: { minions, bosses } };
}

function bakeNpcs() {
  const cols = 8;
  const cell = 32;
  const png = makePng(cols * cell, 2 * cell);
  const map = {};
  NPC_DEFS.forEach((def, i) => {
    const f0 = i * 2;
    const f1 = i * 2 + 1;
    map[def.id] = [f0, f1];
    drawCreature(png, f0 % cols, Math.floor(f0 / cols), 0, { ...def, kind: "pup", boss: false });
    drawCreature(png, f1 % cols, Math.floor(f1 / cols), 1, { ...def, kind: "pup", boss: false });
  });
  return { png, json: map };
}

function writePng(filePath, png) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const buf = PNG.sync.write(png);
  fs.writeFileSync(filePath, buf);
  return buf.length;
}

function writeJson(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const s = JSON.stringify(obj, null, 2) + "\n";
  fs.writeFileSync(filePath, s);
  return s.length;
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function main() {
  console.log("Baking Pack Odyssey NES atlases…");

  const tiles = bakeTiles();
  const tilesPublic = path.join(PUBLIC_ART, "tiles.png");
  const tilesSize = writePng(tilesPublic, tiles);
  copyFile(tilesPublic, path.join(ART_TILES, "tiles.png"));
  console.log(`  tiles.png  ${tiles.width}x${tiles.height}  ${tilesSize} bytes`);

  const { png: enemies, json: enemiesJson } = bakeEnemies();
  const enemiesPublic = path.join(PUBLIC_ART, "enemies.png");
  const enemiesSize = writePng(enemiesPublic, enemies);
  const enemiesJsonPublic = path.join(PUBLIC_ART, "enemies.json");
  writeJson(enemiesJsonPublic, enemiesJson);
  copyFile(enemiesPublic, path.join(ART_ENEMIES, "enemies.png"));
  copyFile(enemiesJsonPublic, path.join(ART_ENEMIES, "enemies.json"));
  console.log(`  enemies.png  ${enemies.width}x${enemies.height}  ${enemiesSize} bytes`);

  const { png: npcs, json: npcsJson } = bakeNpcs();
  const npcsPublic = path.join(PUBLIC_ART, "npcs.png");
  const npcsSize = writePng(npcsPublic, npcs);
  const npcsJsonPublic = path.join(PUBLIC_ART, "npcs.json");
  writeJson(npcsJsonPublic, npcsJson);
  copyFile(npcsPublic, path.join(ART_NPC, "npcs.png"));
  copyFile(npcsJsonPublic, path.join(ART_NPC, "npcs.json"));
  console.log(`  npcs.png  ${npcs.width}x${npcs.height}  ${npcsSize} bytes`);

  for (const [name, sz] of [
    ["tiles.png", tilesSize],
    ["enemies.png", enemiesSize],
    ["npcs.png", npcsSize],
  ]) {
    if (sz < 1024) throw new Error(`${name} too small (${sz} bytes)`);
  }
  console.log("Done. (profile/README left untouched)");
}

main();
