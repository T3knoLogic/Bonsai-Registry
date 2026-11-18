# Pack Odyssey — agent guide

NES-style Orbit Spots (#18) adventure. Spot authorship only.

## Layout

- `frontend/` — Vite + Canvas2D game
- `backend/` — Motoko `pack_odyssey` + asset canister sources
- `art/` — tile/enemy/NPC atlases + forge profile
- `scripts/bake-atlas.mjs` — regenerate PNGs (pngjs)

## World

Contiguous **Kennel Circuit** (`kennel_circuit`, 160×120). Dungeon mouths → `lab:*` interiors. II derivation = Registry (`u2jsa`). ICP microtx → Bazaar treasury `j7j3j`.

Hub tile id: `packodyssey`.
