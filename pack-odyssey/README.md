# Pack Odyssey

NES-style Orbit Spots (#18) adventure on ICP. **Fetch the Signal.**

## Live (mainnet)

| | |
|--|--|
| **Play** | https://uhyag-aiaaa-aaaau-ahjsa-cai.icp0.io/ |
| Motoko | `us7rl-baaaa-aaaau-ahjrq-cai` |
| ICP microtx payee | Bazaar treasury `j7j3j-2iaaa-aaaau-agwla-cai` |
| Hub tile | `packodyssey` |

## Kennel Circuit (v0.2)

One **contiguous scrolling overworld** (160×120 tiles) with grass, jungle, rivers, waterfalls, mountains, bone fields, void cracks, neon market strip, and **12 dungeon mouths**. Labyrinths remain interior maps with themed floors and upgraded minion/villain sprites.

## Art pipeline

```bash
cd frontend && npm install
node ../scripts/bake-atlas.mjs   # or: npm run bake:art
```

Hand-edit `frontend/public/art/*.png` in GIMP (pixel grid). Optional Comfy handoff: `art/forge/pack-odyssey.profile.yaml` (nft-layer-forge).

## Dev

```bash
cd frontend && npm run dev
```

## Deploy assets

```bash
cd frontend && npm run build
rm -rf ../backend/assets && mkdir -p ../backend/assets && cp -a dist/. ../backend/assets/
cd ../backend && dfx deploy frontend --network ic
```
