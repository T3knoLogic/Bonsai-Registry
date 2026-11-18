export type KeySettings = {
  keys: { up: string; down: string; left: string; right: string; talk: string; laser: string; menu: string };
};

const DEFAULT: KeySettings = {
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

export class Input {
  down = new Set<string>();
  pressed = new Set<string>();
  settings: KeySettings;

  constructor(settings: KeySettings = DEFAULT) {
    this.settings = settings;
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
  }

  setSettings(s: KeySettings) {
    this.settings = s;
  }

  bindDpad(root: HTMLElement) {
    root.querySelectorAll("button[data-key]").forEach((btn) => {
      const key = (btn as HTMLElement).dataset.key!;
      const down = (e: Event) => {
        e.preventDefault();
        this.down.add(key);
        this.pressed.add(key);
      };
      const up = (e: Event) => {
        e.preventDefault();
        this.down.delete(key);
      };
      btn.addEventListener("pointerdown", down);
      btn.addEventListener("pointerup", up);
      btn.addEventListener("pointerleave", up);
    });
  }

  onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat) return;
    this.down.add(e.code);
    this.pressed.add(e.code);
  };

  onKeyUp = (e: KeyboardEvent) => {
    this.down.delete(e.code);
  };

  consume(code: string) {
    if (!this.pressed.has(code)) return false;
    this.pressed.delete(code);
    return true;
  }

  axis() {
    const k = this.settings.keys;
    let x = 0;
    let y = 0;
    if (this.down.has(k.left)) x -= 1;
    if (this.down.has(k.right)) x += 1;
    if (this.down.has(k.up)) y -= 1;
    if (this.down.has(k.down)) y += 1;
    return { x, y };
  }
}
