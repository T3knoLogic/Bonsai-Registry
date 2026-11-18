import { OVERWORLD_ID } from "../lib/constants";

export type ShopItem = {
  id: string;
  name: string;
  cost: number;
  kind: "accessory" | "consumable" | "cosmetic";
  desc: string;
  stat?: string;
};

export const SHOP_CATALOG: ShopItem[] = [
  { id: "acc_beam_lens", name: "Beam Lens", cost: 120, kind: "accessory", desc: "+1 ATK laser focus", stat: "atk" },
  { id: "acc_trail_boots", name: "Trail Boots", cost: 150, kind: "accessory", desc: "+speed on bone trails", stat: "speed" },
  { id: "acc_signal_collar", name: "Signal Collar", cost: 200, kind: "accessory", desc: "+1 DEF, treat magnet range", stat: "def" },
  { id: "con_treat_pack", name: "Treat Pack x3", cost: 40, kind: "consumable", desc: "Heal stack" },
  { id: "cos_gold_bandana", name: "Gold Bandana", cost: 300, kind: "cosmetic", desc: "Flex only — no pay-to-win" },
  { id: "cos_crt_filter", name: "CRT Scarf", cost: 80, kind: "cosmetic", desc: "Scanline drip" },
];

/** Agents seated across Kennel Circuit landmarks (tile coords). */
export const REGION_NPCS = [
  { id: "spot", name: "Spot", color: "#f2f2f2", x: 78, y: 58, region: OVERWORLD_ID, graph: "spot" },
  { id: "mira", name: "Mira Vale", color: "#c9a86a", x: 84, y: 56, region: OVERWORLD_ID, graph: "mira" },
  { id: "kaizen", name: "Kaizen", color: "#6bcf7f", x: 74, y: 64, region: OVERWORLD_ID, graph: "kaizen" },
  { id: "hikari", name: "Hikari", color: "#ffe08a", x: 86, y: 64, region: OVERWORLD_ID, graph: "hikari" },
  { id: "sumi", name: "Sumi", color: "#9aa4b2", x: 116, y: 56, region: OVERWORLD_ID, graph: "sumi" },
  { id: "nami", name: "Nami", color: "#5ce1ff", x: 82, y: 86, region: OVERWORLD_ID, graph: "nami" },
  { id: "neon_yoru", name: "Neon Yoru", color: "#e85d9a", x: 90, y: 90, region: OVERWORLD_ID, graph: "neon_yoru" },
  { id: "lumielle", name: "Lumielle", color: "#b794f6", x: 46, y: 98, region: OVERWORLD_ID, graph: "lumielle" },
] as const;
