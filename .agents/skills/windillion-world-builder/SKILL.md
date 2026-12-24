---
name: windillion-world-builder
description: Build or modify procedural pixel-art worlds in Windillion (e.g. maldives.js, kilimanjaro.js, canyon.js, tokio.js, valleys.js, steppe.js, antarctica.js) using the project's 1:1 aliased Uint32Array raster engine and WindWorld camera/atmosphere helpers.
---

# Windillion World Builder

Use this when creating, editing, or debugging Windillion procedural worlds so you do not have to re-read full world files to recover the engine conventions.

## Architecture
- Each world is a self-contained IIFE attached to `window.<WorldName>` (e.g. `window.Maldives`, `window.Kilimanjaro`).
- Standard exports: `{ version, revision, sky, overlay, scene, show, close, update, framing, get time(), plane }`.
- Shared physics/camera/surface helpers live in `world036.js` (`window.WindWorld`):
  - `WindWorld.maximum` (`32000` m), `WindWorld.diameter` (`12742000` m)
  - `WindWorld.horizon(eye)`, `WindWorld.lens(w, h)`, `WindWorld.range(eye, slope)`, `WindWorld.atmosphere(eye, state)`
  - `WindWorld.camera`, `WindWorld.detail`, `WindWorld.surface` (`shadow`, `reflection`, `waterWake`, `particleWake`, `captureSky`, `skyReflection`)
- Cloud veil helper: `WindClouds.veil(out, w, h, haze)`.

## Procedural Pixel-Art Engine (`maldives.js` pattern)
- Render to offscreen `<canvas>` via `Uint32Array` over `ImageData.data.buffer` (ABGR little-endian packed 32-bit colors via `ink('#rrggbb')`, `inkA(col, alpha)`, `pal('...')`, `mixC(a, b, v)`).
- Core raster primitives inside `art(w, h, paint)`: `pt`, `pta`, `box`, `oval`, `line`, `poly`.
- Deterministic randomness: integer hash `Math.imul(...)` + `rng(seed)` — never `Math.random()` inside terrain/scenery generation.
- Keep `detail` quality scaling strictly to secondary silhouettes; never alter terrain samples, camera, or seed based on frame timing.

## All 10 Biomes & Wiring Points
Registered in `BIOMES` in both `index.html` and `solo.html`:
- Dedicated world modules (8): `enf` (`enf.js` / `EvergreenForest`), `sav` (`kilimanjaro.js` / `Kilimanjaro`), `grass` (`steppe.js` / `Steppe`), `crop` (`valleys.js` / `Valleys`), `urban` (`tokio.js` / `Tokio048`), `snow` (`antarctica.js` / `Antarctica`), `barren` (`canyon.js` / `GrandCanyon`), `water` (`maldives.js` / `Maldives`).
- Still using `horizons043.js` / `scenery.js` (2): `sahara` (Sahara – Dünenmeer), `pantanal` (Pantanal – Brasilien).

When adding or upgrading a world module, wire all 4 places:
1. `<script src="...">` tag + `BIOMES` entry + `.update(...)` call + `#build2067` revision check in **both** `index.html` and `solo.html`.
2. `scenery.js`: `sky`, `scene`/`backdrop`, `close`, and viewer registration (`add('Landschaften', ...)`).

## Verification
- After editing a world, run `node test-world.cjs` (if applicable) or preview in the built-in browser against the local server (`server.js`) and visually inspect `show(...)` at low, mid, and high altitude (`alt` from `0` to `32000`).
