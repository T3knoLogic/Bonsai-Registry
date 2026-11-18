import type { DialogueNode } from "../lib/types";

export const DIALOGUE: Record<string, DialogueNode[]> = {
  spot: [
    {
      id: "spot_hello",
      speaker: "Spot",
      text: "Bark. You're late.\nStatic Hound stole the Orbit Signal.\nThe Kennel Circuit stretches in every direction — mountains, rivers, jungle. Fetch the shards.",
      choices: [
        { label: "Where first?", next: "spot_hint" },
        { label: "Teach me lasers.", next: "spot_laser" },
      ],
    },
    {
      id: "spot_hint",
      speaker: "Spot",
      text: "Static Kennel is the cave mouth just north of this plaza.\nNoise Pup hates Focus Laser.\nDon't credit me co-authorship of your save — this pack is mine.",
      next: "end",
    },
    {
      id: "spot_laser",
      speaker: "Spot",
      text: "Z talk. X fires the bone beam.\nTwo frames. That's the aesthetic.\nHolders get real saves. Demo dogs get localStorage — fair.",
      next: "end",
    },
    {
      id: "spot_shards",
      speaker: "Spot",
      text: "Eight core shards unlock Signal Core up in the peaks.\nOptional four for S-rank flex on the board.\nFetch the Signal.",
      requires: ["met_spot"],
      next: "end",
    },
  ],
  mira: [
    {
      id: "mira_hello",
      speaker: "Mira Vale",
      text: "Press Desk brief: the Signal fragments are newsworthy.\nYour Spot is the byline. Soft door — mint #18 if you're still on demo.",
      choices: [
        { label: "What's the story?", next: "mira_lore" },
        { label: "Mint how-to", next: "mira_mint" },
      ],
    },
    {
      id: "mira_lore",
      speaker: "Mira Vale",
      text: "Static Hound scrambled the First Dog Beacon across twelve labyrinths.\nEight are mandatory. Four are optional score chases.\nWhen you clear Core, ask for a Press Desk package.",
      next: "end",
    },
    {
      id: "mira_mint",
      speaker: "Mira Vale",
      text: "II sign-in → Bazaar /collection/18 → fund Canopy → mint.\nSame principal as this game. Spot authorship only.",
      next: "end",
    },
  ],
  kaizen: [
    {
      id: "kaizen_hello",
      speaker: "Kaizen",
      text: "Receipts: labyrinth doors need their dungeon item.\nIf softlocked, check inventory — keys don't despawn.\nScoreboard rejects checksum mismatches.",
      choices: [
        { label: "Map tip", next: "kaizen_map" },
        { label: "Economy tip", next: "kaizen_econ" },
      ],
    },
    {
      id: "kaizen_map",
      speaker: "Kaizen",
      text: "One continuous Kennel Circuit. Follow bone paths and neon strips.\nCave mouths mark labyrinths. Signal Core stays dark until eight shards.",
      next: "end",
    },
    {
      id: "kaizen_econ",
      speaker: "Kaizen",
      text: "$TREAT from minions/chests. ICP top-ups are tiny, capped, preview-first.\nPaid ICP goes to Bazaar treasury. Never pay-to-skip Static Hound.",
      next: "end",
    },
  ],
  hikari: [
    {
      id: "hikari_start",
      speaker: "Hikari",
      text: "Light the trail. Waterfalls west, bone fields east, void south.\nWatch the palette — laser cyan means safe beam path.",
      next: "end",
    },
  ],
  sumi: [
    {
      id: "sumi_hello",
      speaker: "Sumi",
      text: "Ink-wash bones ahead. Ossuary Warden waits in the cathedral mouth.\nI paint the dead quiet. You make them noisy.",
      next: "end",
    },
  ],
  nami: [
    {
      id: "nami_quest",
      speaker: "Nami",
      text: "Find three vinyl pickups in optional labyrinths.\nI'll stamp your quest log. Zero gatekeeping.",
      next: "end",
    },
  ],
  neon_yoru: [
    {
      id: "yoru_hello",
      speaker: "Neon Yoru",
      text: "Night market's open. Stick Exchange vault is the cave south.\nLedger Hound counts every treat. Don't skim.",
      next: "end",
    },
  ],
  lumielle: [
    {
      id: "lumielle_hello",
      speaker: "Lumielle",
      text: "Void rings hum underfoot. Rings and reactors west.\nWonder first. Then pierce.",
      next: "end",
    },
  ],
};
