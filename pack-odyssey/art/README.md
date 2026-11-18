# Pack Odyssey art

NES-style cyberpunk-bonsai atlases for the Kennel Circuit overworld.

## Atlases

| File | Cell | Grid | Role |
|------|------|------|------|
| `tiles/tiles.png` | 16×16 | 8 columns × 4 rows (ids 0–31) | Terrain / props |
| `enemies/enemies.png` | 32×32 | 8 columns × 5 rows | Minions + bosses |
| `enemies/enemies.json` | — | — | `{ minions: { biome: [f0,f1] }, bosses: { labId: [f0,f1] } }` |
| `npc/npcs.png` | 32×32 | 8 columns × 2 rows | Agent NPCs |
| `npc/npcs.json` | — | — | `{ spot: [0,1], mira: [2,3], … }` |

Runtime copies live in `frontend/public/art/` (same filenames). Keep both trees in sync.

### Tile index (0–31)

0 floor · 1 wall · 2 door · 3 switch · 4 chest · 5 marker · 6 spawn · 7 boss pad ·  
8 grass · 9 grass2 · 10 path · 11 sand · 12 water · 13 deep · 14 fall top · 15 fall mid ·  
16 foam · 17 mountain · 18 peak · 19 canopy · 20 trunk · 21 bridge · 22 flowers · 23 fence ·  
24 dungeon mouth · 25 bone · 26 void crack · 27 neon · 28 jungle · 29 bank · 30 cliff · 31 plaza

### Enemy frames

- Minions: frames `0–15` (8 biomes × 2). Extra biomes (`rapids`, `dock`, `glitch`, `core`) alias onto those sheets in `enemies.json`.
- Bosses: frames `16–39` keyed by labyrinth id (`static_kennel`, `bone_cathedral`, …).

### NPC frames

`spot`, `mira`, `kaizen`, `hikari`, `sumi`, `nami`, `neon_yoru`, `lumielle` — each two consecutive frames.

## Procedural bake (pngjs)

```bash
cd pack-odyssey
node scripts/bake-atlas.mjs
```

Requires `pngjs` in `frontend/` (`npm i -D pngjs` if missing). Writes public + `art/` mirrors.

## GIMP edit path

1. Open `frontend/public/art/tiles.png` (or enemies/npcs) in GIMP.
2. **View → Zoom → 800%** (or higher). Set interpolation to **None** when scaling previews.
3. Enable a pixel grid: **View → Show Grid**, **Image → Configure Grid** → 16×16 (tiles) or 32×32 (sprites).
4. Paint with the Pencil tool (hard edge, 1px). Stay inside cell bounds; leave unused pixels transparent (alpha 0).
5. **File → Export As…** PNG. Check “Save color values from transparent pixels” off; preserve alpha.
6. Copy the exported file over:
   - `frontend/public/art/<name>.png`
   - `art/tiles|enemies|npc/<name>.png`
7. If you changed frame order, update the matching `.json` map.

Do **not** re-run `bake-atlas.mjs` after hand edits unless you intend to overwrite with the procedural generator.

## nft-layer-forge handoff

See [`forge/pack-odyssey.profile.yaml`](forge/pack-odyssey.profile.yaml) for canvas 16/32, layer list, `box_px` / fit / anchor, and Comfy workflow binding keys. Typical flow:

```bash
layer-forge validate --project-root . art/forge/pack-odyssey.profile.yaml
layer-forge run --profile art/forge/pack-odyssey.profile.yaml --out art/forge/out --project-root . --dry-run
```

Point NFT Matrix at `art/forge/out/pack-odyssey` (parent of per-layer folders). Composite or crop results back into the atlas cells, then refresh `frontend/public/art/`.

## Style notes

- Dark teal night floor, cyan accents, warm hub plaza stone.
- No purple glow spam (Lumielle may use a soft lilac body tint only).
- Keep silhouettes readable at native 16px / 32px.
