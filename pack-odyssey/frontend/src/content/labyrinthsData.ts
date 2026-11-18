import type { LabyrinthDef } from "../lib/types";

export const LABYRINTHS: LabyrinthDef[] = [
  { id: "static_kennel", name: "Static Kennel", optional: false, shardId: "shard_static", itemId: "item_static_collar", villain: "Noise Pup", floors: 2, mapFile: "lab_static_kennel.json", biome: "hub" },
  { id: "bone_cathedral", name: "Bone Cathedral Depths", optional: false, shardId: "shard_cathedral", itemId: "item_cathedral_lens", villain: "Ossuary Warden", floors: 3, mapFile: "lab_bone_cathedral.json", biome: "bone" },
  { id: "jungle_canopy", name: "Jungle Canopy Maze", optional: false, shardId: "shard_jungle", itemId: "item_vine_boots", villain: "Canopy Stalker", floors: 2, mapFile: "lab_jungle_canopy.json", biome: "jungle" },
  { id: "red_dot_noir", name: "Red Dot Noir", optional: false, shardId: "shard_noir", itemId: "item_noir_badge", villain: "Dot Phantom", floors: 2, mapFile: "lab_red_dot_noir.json", biome: "noir" },
  { id: "stick_exchange", name: "Stick Exchange Vault", optional: false, shardId: "shard_stick", itemId: "item_stick_key", villain: "Ledger Hound", floors: 2, mapFile: "lab_stick_exchange.json", biome: "market" },
  { id: "treat_oracle", name: "Treat Oracle Crypt", optional: false, shardId: "shard_oracle", itemId: "item_oracle_map", villain: "False Prophet", floors: 3, mapFile: "lab_treat_oracle.json", biome: "oracle" },
  { id: "void_yard", name: "Void Yard Rings", optional: false, shardId: "shard_void", itemId: "item_void_ring", villain: "Ring Specter", floors: 2, mapFile: "lab_void_yard.json", biome: "void" },
  { id: "cycle_reactor", name: "Cycle Hunter Reactor", optional: false, shardId: "shard_cycle", itemId: "item_cycle_pack", villain: "Burn Rate", floors: 3, mapFile: "lab_cycle_reactor.json", biome: "reactor" },
  { id: "gopro_rapids", name: "GoPro Rapids", optional: true, shardId: "shard_gopro", itemId: "item_gopro_strap", villain: "Splash Cam", floors: 2, mapFile: "lab_gopro_rapids.json", biome: "rapids" },
  { id: "astro_dock", name: "Astro Dock", optional: true, shardId: "shard_astro", itemId: "item_astro_boots", villain: "Dock Drifter", floors: 2, mapFile: "lab_astro_dock.json", biome: "dock" },
  { id: "glitch_mirror", name: "Glitch Mirror", optional: true, shardId: "shard_glitch", itemId: "item_mirror_shard", villain: "Echo Spot", floors: 2, mapFile: "lab_glitch_mirror.json", biome: "glitch" },
  { id: "signal_core", name: "Signal Core", optional: false, shardId: "shard_core", itemId: "item_first_signal", villain: "Static Hound", floors: 4, mapFile: "lab_signal_core.json", biome: "core" },
];
