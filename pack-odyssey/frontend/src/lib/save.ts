import { LOCAL_SAVE_KEY } from "./constants";
import { checksumSave } from "./loadout";
import type { GameSave } from "./types";

export function rechecksum(save: GameSave): GameSave {
  const { checksum: _c, ...rest } = save;
  return { ...save, checksum: checksumSave(rest) };
}

export function loadLocalSave(): GameSave | null {
  try {
    const raw = localStorage.getItem(LOCAL_SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameSave;
  } catch {
    return null;
  }
}

export function writeLocalSave(save: GameSave): void {
  localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(rechecksum(save)));
}
