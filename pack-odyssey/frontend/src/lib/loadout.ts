import type { GameSave, Loadout, TraitPair } from "./types";

export function demoTraits(): TraitPair[] {
  return [
    ["Body", "White Spot"],
    ["Outfit", "Red Cape"],
    ["Eyewear", "None"],
    ["Prop", "Bone Laser"],
    ["Neck", "Red Bandana"],
  ];
}

export function buildLoadout(traits: TraitPair[], rarityTier: string): Loadout {
  const joined = traits.map((t) => t.join("=")).join(";").toLowerCase();
  const focus = /focus|cyber|gold/.test(joined) || rarityTier === "legendary";
  const dash = /cape|trail|boots/.test(joined);
  return {
    hp: 7 + (/gold|legendary/.test(joined + rarityTier) ? 2 : 0),
    atk: focus ? 3 : 2,
    def: /collar|armor/.test(joined) ? 2 : 1,
    speed: dash ? 1.35 : 1.1,
    laserPattern: focus ? "focus" : /pierce|beam/.test(joined) ? "pierce" : "spray",
    dash,
    regionHint: /void/.test(joined) ? "void_yard" : /jungle/.test(joined) ? "jungle_fringe" : "station_yard",
  };
}

export function checksumSave(save: Omit<GameSave, "checksum">): string {
  const payload = JSON.stringify({ ...save, checksum: undefined });
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}
