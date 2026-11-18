import { SETTINGS_KEY } from "./constants";

export type Settings = {
  muted: boolean;
  keys: { up: string; down: string; left: string; right: string; talk: string; laser: string; menu: string };
};

export const DEFAULT_SETTINGS: Settings = {
  muted: false,
  keys: {
    up: "ArrowUp",
    down: "ArrowDown",
    left: "ArrowLeft",
    right: "ArrowRight",
    talk: "KeyZ",
    laser: "KeyX",
    menu: "Escape",
  },
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS, keys: { ...DEFAULT_SETTINGS.keys } };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS, keys: { ...DEFAULT_SETTINGS.keys } };
  }
}

export function saveSettings(s: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}
