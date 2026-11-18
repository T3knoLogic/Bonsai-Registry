export type TraitPair = [string, string];

export type ItemStack = { id: string; qty: number };

export type GameSave = {
  region: string;
  x: number;
  y: number;
  flags: string[];
  inventory: ItemStack[];
  shards: string[];
  selectedSerial: number;
  playtimeSec: number;
  bossesCleared: string[];
  checksum: string;
  hp: number;
  treats: number;
  equipped: Record<string, string>;
};

export type Loadout = {
  hp: number;
  atk: number;
  def: number;
  speed: number;
  laserPattern: "spray" | "focus" | "pierce";
  dash: boolean;
  regionHint?: string;
};

export type Facing = "n" | "s" | "e" | "w";

export type Entity = {
  id: string;
  kind: "player" | "npc" | "minion" | "boss" | "laser";
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  facing: Facing;
  frame: 0 | 1;
  anim: string;
  timer: number;
  npcId?: string;
  bossId?: string;
  dead?: boolean;
  spriteKey?: string;
};

export type LabyrinthDef = {
  id: string;
  name: string;
  optional: boolean;
  shardId: string;
  itemId: string;
  villain: string;
  floors: number;
  mapFile: string;
  biome?: string;
};

export type DialogueChoice = { label: string; next: string };
export type DialogueNode = {
  id: string;
  speaker: string;
  text: string;
  choices?: DialogueChoice[];
  next?: string;
  requires?: string[];
};

export type WarpLink = {
  dir: string;
  to: string;
  spawn: [number, number];
};

export type DungeonMouth = {
  labId: string;
  x: number;
  y: number;
  label: string;
};
