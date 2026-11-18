import { describe, expect, it } from "vitest";
import { LABYRINTHS, mandatoryShards, signalCoreUnlocked } from "./labyrinths";

describe("labyrinths", () => {
  it("has 12 labyrinths with 8 core shards before Signal Core", () => {
    expect(LABYRINTHS.length).toBe(12);
    expect(mandatoryShards().length).toBe(8);
    expect(signalCoreUnlocked([])).toBe(false);
    expect(signalCoreUnlocked(mandatoryShards())).toBe(true);
  });
});
