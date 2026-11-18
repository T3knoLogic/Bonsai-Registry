export class Chiptune {
  private ctx: AudioContext | null = null;
  muted = false;

  private ac() {
    if (!this.ctx) this.ctx = new AudioContext();
    return this.ctx;
  }

  startRegionLoop(_seed: number) {
    /* soft ambient tick — keep lightweight */
  }

  sfx(kind: "laser" | "hurt" | "pickup" | "talk" | "clear") {
    if (this.muted) return;
    try {
      const ctx = this.ac();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      const now = ctx.currentTime;
      const freqs: Record<string, number> = {
        laser: 880,
        hurt: 140,
        pickup: 660,
        talk: 420,
        clear: 520,
      };
      o.frequency.value = freqs[kind] ?? 440;
      o.type = kind === "laser" ? "square" : "triangle";
      g.gain.setValueAtTime(0.04, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      o.start(now);
      o.stop(now + 0.13);
    } catch {
      /* ignore autoplay blocks */
    }
  }
}
