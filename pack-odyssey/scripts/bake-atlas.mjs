#!/usr/bin/env node
/**
 * Bake NES-style pixel atlases for Pack Odyssey (pngjs).
 * Hand-edit PNGs in art/ then re-run; nft-layer-forge can replace later.
 */
import { createWriteStream, mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUB = join(ROOT, "frontend/public/art");
const ART = join(ROOT, "art");

mkdirSync(PUB, { recursive: true });
mkdirSync(join(ART, "tiles"), { recursive: true });
mkdirSync(join(ART, "enemies"), { recursive: true });
mkdirSync(join(ART, "npc"), { recursive: true });
mkdirSync(join(ART, "forge"), { recursive: true });

const P = {
  void: [7, 16, 24, 255],
  ink: [232, 220, 200, 255],
  cyan: [92, 225, 255, 255],
  grass: [26, 58, 40, 255],
  grass2: [33, 72, 50, 255],
  path: [58, 50, 40, 255],
  sand: [106, 90, 58, 255],
  water: [26, 74, 106, 255],
  deep: [14, 48, 72, 255],
  fall: [78, 198, 232, 255],
  foam: [200, 240, 255, 255],
  rock: [74, 85, 104, 255],
  peak: [216, 224, 234, 255],
  tree: [20, 80, 40, 255],
  trunk: [58, 40, 24, 255],
  bridge: [106, 74, 40, 255],
  flower: [200, 80, 120, 255],
  fence: [90, 64, 48, 255],
  cave: [42, 24, 40, 255],
  bone: [200, 184, 152, 255],
  voidc: [16, 16, 24, 255],
  neon: [92, 225, 255, 255],
  jungle: [14, 40, 24, 255],
  bank: [58, 80, 56, 255],
  cliff: [58, 68, 88, 255],
  plaza: [74, 85, 96, 255],
  wall: [42, 53, 72, 255],
  door: [61, 90, 64, 255],
  switch: [201, 168, 106, 255],
  chest: [139, 105, 20, 255],
  spawn: [30, 42, 56, 255],
  boss: [107, 45, 107, 255],
  floor: [21, 32, 48, 255],
};

function png(w, h) {
  const img = new PNG({ width: w, height: h, filterType: -1 });
  img.data.fill(0);
  return img;
}

function setPx(img, x, y, rgba) {
  if (x < 0 || y < 0 || x >= img.width || y >= img.height) return;
  const i = (img.width * y + x) << 2;
  img.data[i] = rgba[0];
  img.data[i + 1] = rgba[1];
  img.data[i + 2] = rgba[2];
  img.data[i + 3] = rgba[3];
}

function fillRect(img, x, y, w, h, rgba) {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) setPx(img, xx, yy, rgba);
}

function drawTile(img, col, row, paint) {
  const ox = col * 16;
  const oy = row * 16;
  const put = (x, y, c) => setPx(img, ox + x, oy + y, c);
  const rect = (x, y, w, h, c) => fillRect(img, ox + x, oy + y, w, h, c);
  paint({ put, rect });
}

function savePng(img, path) {
  return new Promise((resolve, reject) => {
    img.pack().pipe(createWriteStream(path)).on("finish", resolve).on("error", reject);
  });
}

// --- tiles 8 cols × 4 rows = 32 ---
const tiles = png(8 * 16, 4 * 16);
const tilePainters = [
  ({ rect }) => rect(0, 0, 16, 16, P.floor),
  ({ rect }) => {
    rect(0, 0, 16, 16, P.wall);
    rect(2, 2, 12, 12, [26, 34, 48, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.door);
    rect(5, 2, 6, 12, [20, 40, 28, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.floor);
    rect(4, 4, 8, 8, P.switch);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.floor);
    rect(3, 5, 10, 8, P.chest);
    rect(5, 3, 6, 3, [180, 140, 40, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.floor);
    rect(6, 6, 4, 4, P.cyan);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.spawn);
    rect(7, 7, 2, 2, P.cyan);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.boss);
    rect(4, 4, 8, 8, [60, 20, 70, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.grass);
    rect(3, 4, 2, 2, [40, 90, 50, 255]);
    rect(10, 9, 2, 2, [40, 90, 50, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.grass2);
    rect(6, 6, 3, 2, [50, 100, 60, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.path);
    rect(0, 7, 16, 2, [70, 60, 48, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.sand);
    rect(4, 4, 1, 1, [120, 100, 70, 255]);
    rect(11, 10, 1, 1, [120, 100, 70, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.water);
    rect(2, 4, 12, 2, [40, 100, 140, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.deep);
    rect(3, 8, 10, 2, [20, 70, 100, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.cliff);
    rect(6, 0, 4, 16, P.fall);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.cliff);
    rect(5, 0, 6, 16, [58, 180, 210, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.water);
    rect(2, 10, 12, 4, P.foam);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.rock);
    rect(0, 10, 16, 6, [50, 58, 72, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.rock);
    rect(2, 2, 12, 6, P.peak);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.grass);
    rect(3, 2, 10, 8, P.tree);
    rect(7, 10, 2, 5, P.trunk);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.grass);
    rect(6, 4, 4, 10, P.trunk);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.water);
    rect(0, 6, 16, 4, P.bridge);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.grass);
    rect(4, 8, 2, 2, P.flower);
    rect(10, 5, 2, 2, [255, 200, 80, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.grass);
    rect(2, 4, 2, 10, P.fence);
    rect(12, 4, 2, 10, P.fence);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.path);
    rect(2, 2, 12, 12, P.cave);
    rect(6, 6, 4, 8, [10, 8, 14, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.sand);
    rect(3, 5, 10, 4, P.bone);
    rect(5, 3, 6, 2, P.bone);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.voidc);
    rect(4, 4, 8, 2, [40, 40, 60, 255]);
    rect(6, 8, 4, 4, [30, 20, 50, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.floor);
    rect(0, 6, 16, 3, P.neon);
    rect(0, 7, 16, 1, [200, 255, 255, 255]);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.jungle);
    rect(2, 2, 4, 6, P.tree);
    rect(10, 8, 4, 5, P.tree);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.bank);
    rect(0, 10, 16, 6, P.water);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.cliff);
    rect(0, 0, 16, 4, P.rock);
  },
  ({ rect }) => {
    rect(0, 0, 16, 16, P.plaza);
    rect(1, 1, 14, 14, [90, 100, 112, 255]);
    rect(6, 6, 4, 4, [110, 120, 130, 255]);
  },
];

for (let i = 0; i < 32; i++) {
  const col = i % 8;
  const row = Math.floor(i / 8);
  drawTile(tiles, col, row, tilePainters[i] || (({ rect }) => rect(0, 0, 16, 16, P.floor)));
}

// --- enemies 8 cols, several rows: minions (8 biomes × 2 frames) + bosses (12 × 2) ---
const enemyCols = 8;
const minionBiomes = ["hub", "bone", "jungle", "noir", "market", "oracle", "void", "reactor"];
const bosses = [
  "static_kennel",
  "bone_cathedral",
  "jungle_canopy",
  "red_dot_noir",
  "stick_exchange",
  "treat_oracle",
  "void_yard",
  "cycle_reactor",
  "gopro_rapids",
  "astro_dock",
  "glitch_mirror",
  "signal_core",
];
const enemyRows = 2 + 3; // 16 minion cells = 2 rows; 24 boss cells = 3 rows
const enemies = png(enemyCols * 32, enemyRows * 32);

const minionColors = {
  hub: [180, 80, 80],
  bone: [210, 190, 160],
  jungle: [60, 140, 70],
  noir: [40, 40, 55],
  market: [220, 160, 60],
  oracle: [160, 120, 200],
  void: [80, 60, 120],
  reactor: [255, 100, 40],
};

function drawMinion(img, idx, rgb, frame) {
  const col = idx % enemyCols;
  const row = Math.floor(idx / enemyCols);
  const ox = col * 32;
  const oy = row * 32;
  const bob = frame ? 1 : 0;
  fillRect(img, ox + 6, oy + 8 + bob, 20, 18, [...rgb, 255]);
  fillRect(img, ox + 8, oy + 4 + bob, 16, 10, [rgb[0] + 20, rgb[1] + 20, rgb[2] + 20, 255]);
  fillRect(img, ox + 10, oy + 10 + bob, 3, 3, [20, 10, 10, 255]);
  fillRect(img, ox + 18, oy + 10 + bob, 3, 3, [20, 10, 10, 255]);
  fillRect(img, ox + 12, oy + 18 + bob, 8, 3, [10, 5, 5, 255]);
  // ear tufts
  fillRect(img, ox + 8, oy + 2 + bob, 4, 4, [...rgb, 255]);
  fillRect(img, ox + 20, oy + 2 + bob, 4, 4, [...rgb, 255]);
  if (frame) fillRect(img, ox + 24, oy + 14, 6, 2, P.cyan);
}

const minionMap = {};
minionBiomes.forEach((b, i) => {
  const f0 = i * 2;
  const f1 = i * 2 + 1;
  drawMinion(enemies, f0, minionColors[b], 0);
  drawMinion(enemies, f1, minionColors[b], 1);
  minionMap[b] = [f0, f1];
});

function drawBoss(img, idx, hue, frame, finalBoss = false) {
  const col = idx % enemyCols;
  const row = Math.floor(idx / enemyCols);
  const ox = col * 32;
  const oy = row * 32;
  const bob = frame ? 1 : 0;
  const body = finalBoss ? [30, 20, 40, 255] : [hue[0], hue[1], hue[2], 255];
  fillRect(img, ox + 2, oy + 4 + bob, 28, 26, body);
  fillRect(img, ox + 6, oy + 8 + bob, 20, 14, [body[0] + 30, body[1] + 20, body[2] + 30, 255]);
  fillRect(img, ox + 8, oy + 10 + bob, 5, 5, P.cyan);
  fillRect(img, ox + 19, oy + 10 + bob, 5, 5, P.cyan);
  fillRect(img, ox + 10, oy + 20 + bob, 12, 4, [200, 40, 40, 255]);
  // horns / ears
  fillRect(img, ox + 4, oy + bob, 5, 6, body);
  fillRect(img, ox + 23, oy + bob, 5, 6, body);
  if (frame) {
    fillRect(img, ox + 1, oy + 14, 4, 2, P.cyan);
    fillRect(img, ox + 27, oy + 14, 4, 2, P.cyan);
  }
}

const bossHues = [
  [90, 40, 40],
  [180, 170, 140],
  [30, 90, 40],
  [50, 50, 70],
  [160, 110, 40],
  [120, 80, 160],
  [40, 30, 70],
  [200, 80, 30],
  [40, 120, 160],
  [80, 90, 140],
  [160, 60, 140],
  [20, 10, 30],
];

const bossMap = {};
bosses.forEach((id, i) => {
  const base = 16 + i * 2; // after 16 minion frames
  drawBoss(enemies, base, bossHues[i], 0, id === "signal_core");
  drawBoss(enemies, base + 1, bossHues[i], 1, id === "signal_core");
  bossMap[id] = [base, base + 1];
});

// --- NPCs 8 × 2 frames ---
const npcIds = ["spot", "mira", "kaizen", "hikari", "sumi", "nami", "neon_yoru", "lumielle"];
const npcColors = [
  [242, 242, 242],
  [201, 168, 106],
  [107, 207, 127],
  [255, 224, 138],
  [154, 164, 178],
  [92, 225, 255],
  [232, 93, 154],
  [183, 148, 246],
];
const npcs = png(8 * 32, 2 * 32);
const npcMap = {};

npcIds.forEach((id, i) => {
  const rgb = npcColors[i];
  for (let frame = 0; frame < 2; frame++) {
    const idx = i + frame * 8;
    const col = idx % 8;
    const row = Math.floor(idx / 8);
    const ox = col * 32;
    const oy = row * 32;
    const bob = frame ? 1 : 0;
    fillRect(npcs, ox + 8, oy + 10 + bob, 16, 16, [...rgb, 255]);
    fillRect(npcs, ox + 9, oy + 2 + bob, 14, 12, [...rgb, 255]);
    fillRect(npcs, ox + 9, oy + 2 + bob, 4, 4, [40, 40, 40, 255]);
    fillRect(npcs, ox + 19, oy + 2 + bob, 4, 4, [40, 40, 40, 255]);
    fillRect(npcs, ox + 12, oy + 8 + bob, 2, 2, [20, 20, 20, 255]);
    fillRect(npcs, ox + 18, oy + 8 + bob, 2, 2, [20, 20, 20, 255]);
    fillRect(npcs, ox + 12, oy + 16 + bob, 8, 2, [30, 30, 30, 255]);
  }
  npcMap[id] = [i, i + 8];
});

const tilePath = join(PUB, "tiles.png");
const enemyPath = join(PUB, "enemies.png");
const npcPath = join(PUB, "npcs.png");

await savePng(tiles, tilePath);
await savePng(enemies, enemyPath);
await savePng(npcs, npcPath);

writeFileSync(join(PUB, "enemies.json"), JSON.stringify({ minions: minionMap, bosses: bossMap }, null, 2));
writeFileSync(join(PUB, "npcs.json"), JSON.stringify(npcMap, null, 2));

for (const [src, dest] of [
  [tilePath, join(ART, "tiles/tiles.png")],
  [enemyPath, join(ART, "enemies/enemies.png")],
  [npcPath, join(ART, "npc/npcs.png")],
]) {
  copyFileSync(src, dest);
}
copyFileSync(join(PUB, "enemies.json"), join(ART, "enemies/enemies.json"));
copyFileSync(join(PUB, "npcs.json"), join(ART, "npc/npcs.json"));

writeFileSync(
  join(ART, "forge/pack-odyssey.profile.yaml"),
  `# Pack Odyssey — nft-layer-forge style profile (tiles + sprites)
# Bake with: node scripts/bake-atlas.mjs
# Or point Comfy/layer-forge at art/forge and export layers/<Tile|Enemy|Npc>/*.png
name: pack-odyssey
canvas:
  tiles: { w: 16, h: 16 }
  sprites: { w: 32, h: 32 }
layers:
  - Terrain
  - Water
  - Props
  - DungeonMouth
  - MinionBody
  - MinionEyes
  - BossBody
  - BossGlow
  - NpcBody
  - NpcAccent
notes: |
  GIMP: edit frontend/public/art/*.png (indexed NES palette preferred).
  Re-run bake only when regenerating from this script; hand edits should be saved in place.
`,
);

writeFileSync(
  join(ART, "README.md"),
  `# Pack Odyssey art

- **tiles.png** — 16×16 atlas (8 columns), IDs 0–31
- **enemies.png** / **enemies.json** — 32×32 minions + villains (2 frames)
- **npcs.png** / **npcs.json** — agent sheets

## Pipeline

1. Procedural bake (default): \`node scripts/bake-atlas.mjs\`
2. Hand polish in GIMP (keep pixel grid, NES-ish 16 colors)
3. Optional: nft-layer-forge Comfy bake using \`forge/pack-odyssey.profile.yaml\`

Runtime loads from \`frontend/public/art/\`.
`,
);

console.log("baked", tilePath, enemyPath, npcPath);
for (const p of [tilePath, enemyPath, npcPath]) {
  const { statSync } = await import("node:fs");
  console.log(p, statSync(p).size);
}
