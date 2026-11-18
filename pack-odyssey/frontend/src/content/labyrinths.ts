import type { LabyrinthDef } from "../lib/types";
import { LABYRINTHS as DATA } from "./labyrinthsData";

export const LABYRINTHS = DATA;

export function labyrinthById(id: string): LabyrinthDef | undefined {
  return LABYRINTHS.find((l) => l.id === id);
}

export function mandatoryShards(): string[] {
  return LABYRINTHS.filter((l) => !l.optional && l.id !== "signal_core").map((l) => l.shardId);
}

export function signalCoreUnlocked(shards: string[]): boolean {
  const need = mandatoryShards();
  return need.every((s) => shards.includes(s));
}
