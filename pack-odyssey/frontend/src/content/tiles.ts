/** Expanded Kennel Circuit tile IDs — match art/tiles atlas order. */
export const T = {
  FLOOR: 0,
  WALL: 1,
  DOOR: 2,
  SWITCH: 3,
  CHEST: 4,
  MARKER: 5,
  SPAWN: 6,
  BOSS: 7,
  GRASS: 8,
  GRASS2: 9,
  PATH: 10,
  SAND: 11,
  WATER: 12,
  WATER_DEEP: 13,
  FALL_TOP: 14,
  FALL_MID: 15,
  FALL_FOAM: 16,
  MOUNTAIN: 17,
  PEAK: 18,
  TREE: 19,
  TRUNK: 20,
  BRIDGE: 21,
  FLOWERS: 22,
  FENCE: 23,
  DUNGEON: 24,
  BONE: 25,
  VOID: 26,
  NEON: 27,
  JUNGLE: 28,
  BANK: 29,
  CLIFF: 30,
  PLAZA: 31,
} as const;

export type TileId = (typeof T)[keyof typeof T];

const SOLID = new Set<number>([
  T.WALL,
  T.WATER,
  T.WATER_DEEP,
  T.FALL_TOP,
  T.FALL_MID,
  T.FALL_FOAM,
  T.MOUNTAIN,
  T.PEAK,
  T.TREE,
  T.TRUNK,
  T.FENCE,
  T.CLIFF,
]);

const ANIMATED = new Set<number>([T.WATER, T.WATER_DEEP, T.FALL_TOP, T.FALL_MID, T.FALL_FOAM, T.NEON]);

export function isSolidTile(t: number, opts?: { labLockedDoor?: boolean }): boolean {
  if (opts?.labLockedDoor && t === T.DOOR) return true;
  return SOLID.has(t);
}

export function isAnimatedTile(t: number): boolean {
  return ANIMATED.has(t);
}

export function isWalkableFloor(t: number): boolean {
  return !isSolidTile(t) || t === T.BRIDGE || t === T.DOOR || t === T.DUNGEON;
}

/** Fallback colors if atlas not loaded */
export const TILE_FALLBACK: Record<number, string> = {
  [T.FLOOR]: "#152030",
  [T.WALL]: "#2a3548",
  [T.DOOR]: "#3d5a40",
  [T.SWITCH]: "#c9a86a",
  [T.CHEST]: "#8b6914",
  [T.MARKER]: "#5ce1ff",
  [T.SPAWN]: "#1e2a38",
  [T.BOSS]: "#6b2d6b",
  [T.GRASS]: "#1a3a28",
  [T.GRASS2]: "#214832",
  [T.PATH]: "#3a3228",
  [T.SAND]: "#6a5a3a",
  [T.WATER]: "#1a4a6a",
  [T.WATER_DEEP]: "#0e3048",
  [T.FALL_TOP]: "#4ec6e8",
  [T.FALL_MID]: "#3aa8c8",
  [T.FALL_FOAM]: "#c8f0ff",
  [T.MOUNTAIN]: "#4a5568",
  [T.PEAK]: "#d8e0ea",
  [T.TREE]: "#145028",
  [T.TRUNK]: "#3a2818",
  [T.BRIDGE]: "#6a4a28",
  [T.FLOWERS]: "#4a2848",
  [T.FENCE]: "#5a4030",
  [T.DUNGEON]: "#2a1828",
  [T.BONE]: "#c8b898",
  [T.VOID]: "#101018",
  [T.NEON]: "#5ce1ff",
  [T.JUNGLE]: "#0e2818",
  [T.BANK]: "#3a5038",
  [T.CLIFF]: "#3a4458",
  [T.PLAZA]: "#4a5560",
};
