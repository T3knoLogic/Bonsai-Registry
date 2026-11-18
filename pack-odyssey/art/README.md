# Pack Odyssey art

- **tiles.png** — 16×16 atlas (8 columns), IDs 0–31
- **enemies.png** / **enemies.json** — 32×32 minions + villains (2 frames)
- **npcs.png** / **npcs.json** — agent sheets

## Pipeline

1. Procedural bake (default): `node scripts/bake-atlas.mjs`
2. Hand polish in GIMP (keep pixel grid, NES-ish 16 colors)
3. Optional: nft-layer-forge Comfy bake using `forge/pack-odyssey.profile.yaml`

Runtime loads from `frontend/public/art/`.
