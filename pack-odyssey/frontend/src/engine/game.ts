import { DEMO_SERIAL, OVERWORLD_ID, TILE, VIEW_H, VIEW_W } from "../lib/constants";
import { composeCutout, drawNpcSprite, type SpriteSheet } from "../lib/cutout";
import { buildLoadout, demoTraits, checksumSave } from "../lib/loadout";
import { rechecksum } from "../lib/save";
import type { Entity, GameSave, Loadout, TraitPair } from "../lib/types";
import { DUNGEON_MOUTHS, dungeonAt, legacySpawn, mapForRegion, type TileMap } from "../content/maps";
import { LABYRINTHS, labyrinthById, signalCoreUnlocked } from "../content/labyrinths";
import { REGION_NPCS } from "../content/shop";
import { T, isSolidTile } from "../content/tiles";
import { Input } from "./input";
import { Chiptune } from "./audio";
import { SpriteAtlas, TileAtlas, loadJson } from "./atlas";

export type GameEvents = {
  onDialog: (npcId: string) => void;
  onBossClear: (labId: string, shardId: string, itemId: string) => void;
  onPickup: (itemId: string, treats: number) => void;
  onWarpHome: () => void;
  onGameOver: () => void;
  onRegion: (region: string) => void;
};

type EnemyMaps = {
  minions: Record<string, number[]>;
  bosses: Record<string, number[]>;
};

export class Game {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  input: Input;
  audio: Chiptune;
  save: GameSave;
  loadout: Loadout;
  sheet: SpriteSheet;
  map: TileMap;
  entities: Entity[] = [];
  player!: Entity;
  camX = 0;
  camY = 0;
  frameTick = 0;
  animFrame: 0 | 1 = 0;
  running = false;
  private last = 0;
  private events: GameEvents;
  private switchOn = false;
  private labFloor = 0;
  tiles = new TileAtlas();
  enemies = new SpriteAtlas(32);
  npcs = new SpriteAtlas(32);
  private artReady = false;

  constructor(
    canvas: HTMLCanvasElement,
    input: Input,
    audio: Chiptune,
    save: GameSave,
    traits: TraitPair[],
    rarityTier: string,
    events: GameEvents,
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.input = input;
    this.audio = audio;
    this.save = migrateSave(save);
    this.loadout = buildLoadout(traits, rarityTier);
    this.sheet = composeCutout(traits);
    this.events = events;
    this.map = mapForRegion(this.save.region);
    this.bootstrapEntities();
    void this.loadArt();
  }

  static demo(canvas: HTMLCanvasElement, input: Input, audio: Chiptune, save: GameSave, events: GameEvents) {
    return new Game(canvas, input, audio, save, demoTraits(), "uncommon", events);
  }

  private async loadArt() {
    await this.tiles.load("/art/tiles.png");
    const enemyMap = await loadJson<EnemyMaps>("/art/enemies.json");
    const npcMap = await loadJson<Record<string, number[]>>("/art/npcs.json");
    const flatEnemies: Record<string, number[]> = {};
    if (enemyMap) {
      for (const [k, v] of Object.entries(enemyMap.minions ?? {})) flatEnemies[`minion:${k}`] = v;
      for (const [k, v] of Object.entries(enemyMap.bosses ?? {})) flatEnemies[`boss:${k}`] = v;
    }
    await this.enemies.load("/art/enemies.png", flatEnemies);
    await this.npcs.load("/art/npcs.png", npcMap ?? {});
    this.artReady = true;
  }

  private bootstrapEntities() {
    this.entities = [];
    const spawn = this.findTile(T.SPAWN) ?? { x: this.save.x / TILE, y: this.save.y / TILE };
    this.player = {
      id: "player",
      kind: "player",
      x: this.save.x || spawn.x * TILE,
      y: this.save.y || spawn.y * TILE,
      vx: 0,
      vy: 0,
      hp: this.save.hp ?? this.loadout.hp,
      maxHp: this.loadout.hp,
      facing: "s",
      frame: 0,
      anim: "idle",
      timer: 0,
    };
    this.entities.push(this.player);

    for (const npc of REGION_NPCS) {
      if (npc.region !== this.save.region) continue;
      this.entities.push({
        id: npc.id,
        kind: "npc",
        x: npc.x * TILE,
        y: npc.y * TILE,
        vx: 0,
        vy: 0,
        hp: 1,
        maxHp: 1,
        facing: "s",
        frame: 0,
        anim: "idle",
        timer: 0,
        npcId: npc.id,
        spriteKey: npc.id,
      });
    }

    if (this.save.region.startsWith("lab:")) {
      this.spawnMinions();
      const bossPad = this.findTile(T.BOSS);
      if (bossPad && this.labFloor > 0) {
        const labId = this.save.region.replace(/^lab:/, "").split("#")[0]!;
        const lab = labyrinthById(labId);
        this.entities.push({
          id: "boss",
          kind: "boss",
          x: bossPad.x * TILE,
          y: bossPad.y * TILE,
          vx: 0,
          vy: 0,
          hp: 8 + this.labFloor * 2,
          maxHp: 8 + this.labFloor * 2,
          facing: "s",
          frame: 0,
          anim: "idle",
          timer: 0,
          bossId: lab?.villain ?? "Villain",
          spriteKey: `boss:${labId}`,
        });
      }
    }
  }

  private spawnMinions() {
    const labId = this.save.region.replace(/^lab:/, "").split("#")[0]!;
    const lab = labyrinthById(labId);
    const biome = lab?.biome ?? "hub";
    for (let i = 0; i < 4; i++) {
      this.entities.push({
        id: `minion_${i}`,
        kind: "minion",
        x: (4 + i * 3) * TILE,
        y: (4 + (i % 2) * 4) * TILE,
        vx: 0,
        vy: 0,
        hp: 2,
        maxHp: 2,
        facing: "s",
        frame: 0,
        anim: "idle",
        timer: 0,
        spriteKey: `minion:${biome}`,
      });
    }
  }

  findTile(v: number) {
    for (let i = 0; i < this.map.tiles.length; i++) {
      if (this.map.tiles[i] === v) {
        return { x: i % this.map.w, y: Math.floor(i / this.map.w) };
      }
    }
    return null;
  }

  solid(tx: number, ty: number) {
    if (tx < 0 || ty < 0 || tx >= this.map.w || ty >= this.map.h) return true;
    const t = this.map.tiles[ty * this.map.w + tx]!;
    const labLocked =
      this.save.region.startsWith("lab:") && !this.switchOn && this.labFloor === 0 && t === T.DOOR;
    return isSolidTile(t, { labLockedDoor: labLocked });
  }

  blocked(px: number, py: number) {
    const pts: [number, number][] = [
      [px + 6, py + 8],
      [px + 24, py + 8],
      [px + 6, py + 28],
      [px + 24, py + 28],
    ];
    return pts.some(([x, y]) => this.solid(Math.floor(x / TILE), Math.floor(y / TILE)));
  }

  start() {
    this.running = true;
    this.last = performance.now();
    const loop = (t: number) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (t - this.last) / 1000);
      this.last = t;
      this.update(dt);
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
  }

  update(dt: number) {
    this.frameTick += dt;
    if (this.frameTick > 0.25) {
      this.frameTick = 0;
      this.animFrame = this.animFrame === 0 ? 1 : 0;
    }
    this.save.playtimeSec += dt;

    const axis = this.input.axis();
    const speed = 60 * this.loadout.speed * dt * TILE * 0.08;
    let nx = this.player.x + axis.x * speed;
    let ny = this.player.y + axis.y * speed;
    if (axis.x || axis.y) {
      this.player.anim = "walk";
      this.player.frame = this.animFrame;
      if (Math.abs(axis.x) > Math.abs(axis.y)) this.player.facing = axis.x > 0 ? "e" : "w";
      else this.player.facing = axis.y > 0 ? "s" : "n";
    } else {
      this.player.anim = "idle";
      this.player.frame = this.animFrame;
    }
    if (!this.blocked(nx, this.player.y)) this.player.x = nx;
    if (!this.blocked(this.player.x, ny)) this.player.y = ny;

    this.camX = Math.max(0, Math.min(this.map.w * TILE - VIEW_W, this.player.x - VIEW_W / 2));
    this.camY = Math.max(0, Math.min(this.map.h * TILE - VIEW_H, this.player.y - VIEW_H / 2));

    if (this.input.consume(this.input.settings.keys.talk)) this.tryInteract();
    if (this.input.consume(this.input.settings.keys.laser)) this.fireLaser();

    this.tryDoors();
    this.trySwitch();
    this.updateLasers(dt);
    this.updateEnemies(dt);

    this.save.x = this.player.x;
    this.save.y = this.player.y;
    this.save.hp = this.player.hp;
  }

  tryDoors() {
    const tx = Math.floor((this.player.x + 16) / TILE);
    const ty = Math.floor((this.player.y + 16) / TILE);
    const t = this.map.tiles[ty * this.map.w + tx];

    // Overworld dungeon mouths
    if (this.save.region === OVERWORLD_ID && t === T.DUNGEON) {
      const mouth = dungeonAt(tx, ty);
      if (mouth) {
        if (mouth.labId === "signal_core" && !signalCoreUnlocked(this.save.shards)) {
          this.audio.sfx("hurt");
          return;
        }
        this.warp(`lab:${mouth.labId}`, 2 * TILE, 9 * TILE);
      }
      return;
    }

    if (t !== T.DOOR) return;

    if (this.save.region.startsWith("lab:")) {
      const labId = this.save.region.replace(/^lab:/, "").split("#")[0]!;
      const lab = labyrinthById(labId);
      if (!this.switchOn && this.labFloor === 0) return;
      if (lab && this.labFloor + 1 < lab.floors) {
        this.warp(`lab:${labId}#${this.labFloor + 1}`, 2 * TILE, 9 * TILE);
      } else {
        // exit to overworld near mouth
        const mouth = mouthFor(labId);
        this.warp(OVERWORLD_ID, (mouth.x + 1) * TILE, (mouth.y + 1) * TILE);
      }
    }
  }

  trySwitch() {
    const tx = Math.floor((this.player.x + 16) / TILE);
    const ty = Math.floor((this.player.y + 16) / TILE);
    const i = ty * this.map.w + tx;
    if (this.map.tiles[i] === T.SWITCH) {
      this.switchOn = true;
    }
    if (this.map.tiles[i] === T.CHEST) {
      this.map.tiles[i] = this.save.region === OVERWORLD_ID ? T.PLAZA : T.PATH;
      this.events.onPickup("con_treat_pack", 15);
      this.save.treats = (this.save.treats ?? 0) + 15;
      const inv = this.save.inventory.find((x) => x.id === "con_treat_pack");
      if (inv) inv.qty += 1;
      else this.save.inventory.push({ id: "con_treat_pack", qty: 1 });
      this.audio.sfx("pickup");
    }
  }

  tryInteract() {
    for (const e of this.entities) {
      if (e.kind !== "npc" || !e.npcId) continue;
      const dx = Math.abs(e.x - this.player.x);
      const dy = Math.abs(e.y - this.player.y);
      if (dx < 28 && dy < 28) {
        this.audio.sfx("talk");
        this.events.onDialog(e.npcId);
        return;
      }
    }
  }

  fireLaser() {
    this.audio.sfx("laser");
    this.player.anim = "laser";
    const dir = this.player.facing;
    this.entities.push({
      id: `laser_${Math.random()}`,
      kind: "laser",
      x: this.player.x + 12,
      y: this.player.y + 14,
      vx: dir === "e" ? 180 : dir === "w" ? -180 : 0,
      vy: dir === "s" ? 180 : dir === "n" ? -180 : 0,
      hp: 1,
      maxHp: 1,
      facing: dir,
      frame: 0,
      anim: "fly",
      timer: 0.45,
    });
  }

  updateLasers(dt: number) {
    for (const e of this.entities) {
      if (e.kind !== "laser" || e.dead) continue;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.timer -= dt;
      e.frame = this.animFrame;
      if (e.timer <= 0) e.dead = true;
      for (const t of this.entities) {
        if ((t.kind !== "minion" && t.kind !== "boss") || t.dead) continue;
        if (Math.abs(t.x - e.x) < 20 && Math.abs(t.y - e.y) < 20) {
          const dmg = this.loadout.atk;
          t.hp -= Math.max(1, dmg - (t.kind === "boss" ? 1 : 0));
          e.dead = true;
          if (t.hp <= 0) {
            t.dead = true;
            if (t.kind === "minion") {
              this.save.treats = (this.save.treats ?? 0) + 5;
              this.audio.sfx("pickup");
            }
            if (t.kind === "boss") {
              const labId = this.save.region.replace(/^lab:/, "").split("#")[0]!;
              const lab = labyrinthById(labId);
              if (lab) {
                if (!this.save.bossesCleared.includes(lab.id)) this.save.bossesCleared.push(lab.id);
                if (!this.save.shards.includes(lab.shardId)) this.save.shards.push(lab.shardId);
                this.save.inventory.push({ id: lab.itemId, qty: 1 });
                this.events.onBossClear(lab.id, lab.shardId, lab.itemId);
                this.audio.sfx("clear");
                const mouth = mouthFor(lab.id);
                setTimeout(() => {
                  this.warp(OVERWORLD_ID, (mouth.x + 1) * TILE, (mouth.y + 2) * TILE);
                  this.events.onWarpHome();
                }, 600);
              }
            }
          }
        }
      }
    }
    this.entities = this.entities.filter((e) => !e.dead);
  }

  updateEnemies(dt: number) {
    for (const e of this.entities) {
      if ((e.kind !== "minion" && e.kind !== "boss") || e.dead) continue;
      e.timer += dt;
      e.frame = this.animFrame;
      if (e.timer > 0.6) {
        e.timer = 0;
        const dx = Math.sign(this.player.x - e.x);
        const dy = Math.sign(this.player.y - e.y);
        const nx = e.x + dx * 8;
        const ny = e.y + dy * 8;
        if (!this.blocked(nx, e.y)) e.x = nx;
        if (!this.blocked(e.x, ny)) e.y = ny;
        e.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "e" : "w") : dy > 0 ? "s" : "n";
      }
      if (Math.abs(e.x - this.player.x) < 18 && Math.abs(e.y - this.player.y) < 18) {
        this.player.hp -= dt * 1.2;
        this.player.anim = "hurt";
        if (this.player.hp <= 0) {
          this.player.hp = 0;
          this.events.onGameOver();
        }
      }
    }
  }

  warp(region: string, x: number, y: number) {
    if (region.startsWith("lab:")) {
      const labId = region.replace(/^lab:/, "").split("#")[0]!;
      if (labId === "signal_core" && !signalCoreUnlocked(this.save.shards)) {
        this.audio.sfx("hurt");
        return;
      }
      const parts = region.split("#");
      this.labFloor = parts[1] ? Number(parts[1]) : 0;
    } else {
      this.labFloor = 0;
      this.switchOn = false;
      const legacy = legacySpawn(region);
      if (legacy && region !== OVERWORLD_ID) {
        region = legacy.region;
        x = legacy.x;
        y = legacy.y;
      }
    }
    this.save.region = region;
    this.save.x = x;
    this.save.y = y;
    this.map = mapForRegion(region);
    this.bootstrapEntities();
    this.player.x = x;
    this.player.y = y;
    this.audio.startRegionLoop(region.length);
    this.events.onRegion(region);
  }

  healFromTreat() {
    const inv = this.save.inventory.find((i) => i.id === "con_treat_pack");
    if (!inv || inv.qty <= 0) return false;
    inv.qty -= 1;
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + 3);
    this.save.hp = this.player.hp;
    this.audio.sfx("pickup");
    return true;
  }

  draw() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#0b1020";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    for (let y = 0; y < this.map.h; y++) {
      for (let x = 0; x < this.map.w; x++) {
        const t = this.map.tiles[y * this.map.w + x]!;
        const sx = x * TILE - this.camX;
        const sy = y * TILE - this.camY;
        if (sx < -TILE || sy < -TILE || sx > VIEW_W || sy > VIEW_H) continue;
        this.tiles.draw(ctx, t, sx, sy, this.animFrame);
      }
    }

    for (const e of this.entities) {
      const sx = e.x - this.camX;
      const sy = e.y - this.camY;
      if (e.kind === "player") {
        this.sheet.draw(ctx, sx, sy, e.facing, e.anim, e.frame);
      } else if (e.kind === "npc") {
        if (this.artReady && e.spriteKey && this.npcs.map[e.spriteKey]) {
          this.npcs.draw(ctx, e.spriteKey, e.frame, sx, sy);
        } else {
          const npc = REGION_NPCS.find((n) => n.id === e.npcId);
          drawNpcSprite(ctx, sx, sy, npc?.color ?? "#ccc", e.frame);
        }
      } else if (e.kind === "minion" || e.kind === "boss") {
        const key = e.spriteKey ?? (e.kind === "boss" ? "boss:static_kennel" : "minion:hub");
        if (this.artReady && this.enemies.map[key]) {
          this.enemies.draw(ctx, key, e.frame, sx, sy, e.facing === "w");
        } else if (e.kind === "minion") {
          // upgraded procedural fallback
          ctx.fillStyle = "#5a2a2a";
          ctx.fillRect(sx + 6, sy + 8 + e.frame, 20, 18);
          ctx.fillStyle = "#e85d5d";
          ctx.fillRect(sx + 10, sy + 12, 3, 3);
          ctx.fillRect(sx + 18, sy + 12, 3, 3);
          ctx.fillStyle = "#1a1010";
          ctx.fillRect(sx + 12, sy + 18, 8, 3);
        } else {
          ctx.fillStyle = "#3a1a4a";
          ctx.fillRect(sx, sy + e.frame, 30, 30);
          ctx.fillStyle = "#5ce1ff";
          ctx.fillRect(sx + 6, sy + 8, 5, 5);
          ctx.fillRect(sx + 18, sy + 8, 5, 5);
          ctx.fillStyle = "#c62828";
          ctx.fillRect(sx + 8, sy + 20, 14, 4);
        }
      } else if (e.kind === "laser") {
        ctx.fillStyle = this.loadout.laserPattern === "focus" ? "#fff59d" : "#5ce1ff";
        ctx.fillRect(
          sx,
          sy,
          e.facing === "e" || e.facing === "w" ? 10 + e.frame * 4 : 3,
          e.facing === "n" || e.facing === "s" ? 10 + e.frame * 4 : 3,
        );
      }
    }

    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, VIEW_W, 14);
    ctx.fillStyle = "#e8dcc8";
    ctx.font = "8px monospace";
    const place = this.save.region === OVERWORLD_ID ? "Kennel Circuit" : this.save.region.replace(/^lab:/, "");
    ctx.fillText(
      `HP ${Math.ceil(this.player.hp)}/${this.player.maxHp}  $T ${this.save.treats ?? 0}  Shards ${this.save.shards.length}  ${place}`,
      4,
      10,
    );
  }
}

function mouthFor(labId: string) {
  return DUNGEON_MOUTHS.find((d) => d.labId === labId) ?? { labId, x: 80, y: 60, label: labId };
}

function migrateSave(save: GameSave): GameSave {
  if (save.region === OVERWORLD_ID) return save;
  const legacy = legacySpawn(save.region);
  if (legacy) {
    return { ...save, region: legacy.region, x: legacy.x, y: legacy.y };
  }
  if (!save.region.startsWith("lab:")) {
    return { ...save, region: OVERWORLD_ID, x: 80 * TILE, y: 60 * TILE };
  }
  return save;
}

export function freshDemoSave(): GameSave {
  return rechecksum({
    region: OVERWORLD_ID,
    x: 80 * TILE,
    y: 60 * TILE,
    flags: [],
    inventory: [{ id: "con_treat_pack", qty: 2 }],
    shards: [],
    selectedSerial: DEMO_SERIAL,
    playtimeSec: 0,
    bossesCleared: [],
    checksum: "",
    hp: 7,
    treats: 50,
    equipped: {},
  });
}

export function allLabyrinthIds(): string[] {
  return LABYRINTHS.map((l) => l.id);
}

void checksumSave;
