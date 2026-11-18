import { describe, expect, it } from "vitest";
import { DUNGEON_MOUTHS, buildKennelCircuit, mapForRegion } from "./maps";
import { OVERWORLD_ID } from "../lib/constants";
import { T } from "./tiles";

describe("kennel circuit", () => {
  it("builds a large contiguous overworld with 12 dungeon mouths", () => {
    const m = buildKennelCircuit();
    expect(m.id).toBe(OVERWORLD_ID);
    expect(m.w).toBe(160);
    expect(m.h).toBe(120);
    expect(m.tiles.length).toBe(160 * 120);
    expect(DUNGEON_MOUTHS.length).toBe(12);
    for (const d of DUNGEON_MOUTHS) {
      expect(m.tiles[d.y * m.w + d.x]).toBe(T.DUNGEON);
    }
    const spawn = m.tiles.indexOf(T.SPAWN);
    expect(spawn).toBeGreaterThan(-1);
  });

  it("maps legacy station_yard to kennel circuit", () => {
    const m = mapForRegion("station_yard");
    expect(m.id).toBe(OVERWORLD_ID);
  });
});
