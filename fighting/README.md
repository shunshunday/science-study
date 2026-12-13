# FIGHTING — All-Star Arena

This is a browser platform-fighter project built with the roster size, stage count, and mode breadth of Super Smash Bros. Crusade v0.9.6 as a reference: 78 fighter slots, 78 stage slots, and up to 6 players. The fighter and stage names are reference data; all game code, procedural Canvas artwork, animations, stage geometry, and effects in this repository are independently implemented. It does not extract or bundle the original game's sprites, audio, music, or source code.

## Architecture

~~~text
fighting/
├── index.html / styles.css
├── README.md
├── src/
│   ├── main.js
│   ├── catalog/ (78 reference fighter profiles, 78 reference stages with independent gameplay implementation)
│   ├── core/ (physics, match rules, items, hazards)
│   ├── ai/ (CPU levels 1–9)
│   ├── render/ (Canvas renderer)
│   └── net/ (WebSocket client)
└── server/ (Node.js room relay)
~~~

## Local play

Use any static file server from repository root; do not open file:// directly.

~~~sh
python -m http.server 8000
~~~

Open http://localhost:8000/fighting/ . CPU matches run entirely in the browser.

## Online play

~~~sh
cd fighting/server
npm install
npm start
~~~

Set the lobby URL to ws://localhost:8787. For public online play, deploy fighting/server as a persistent Node.js WebSocket service and enter its wss:// URL in the browser lobby. GitHub Pages cannot host the Node.js WebSocket process.

The relay uses host-run simulation and client input forwarding for casual matches. It is not an authoritative anti-cheat architecture.

## Character art and animation

- `src/render/fighter-visuals.js` contains individual silhouette, outfit, headgear, weapon, wing, tail, and species descriptors for the full roster.
- `src/render/fighter-animation.js` maps simulation state to 71 atlas states, including sixteen distinct normal-attack clips, four special directions, walk/run/dash, get-up actions, launch, respawn, victory, and KO. The sprite layer has 1,248 character-specific normal-attack pose tracks and 312 move-aware special pose tracks.
- `src/render/fighter-sprite.js` draws crisp low-resolution pixel-art sprites with articulated limbs, signature weapons, species-specific silhouettes, and per-character FX families. The same renderer is used in matches, portraits, and character select. The form catalog includes Solo Climbers, Marth playstyles, Classic Game & Watch, Auraless Lucario, Smash Mega Man/Little Mac, Shantae transformations, and Greymon.
- `animation-lab.html` is a roster-wide preview page for inspecting poses and palette variants, stepping through exact animation samples, exporting a selected cel, and building a complete 2,272-cell work sheet for the selected fighter.
- `cel-editor.html` is a pixel-level 72×92 workshop matching the renderer's native drawing buffer. It imports 32-frame strips (2,304×92 / 72×2,944) or a full 71-state × 32-frame fighter atlas (2,304×6,532), and exports PNG or a game-bundled JavaScript asset module. Legacy 56×72 strips are accepted and nearest-neighbor scaled into the native frame. Individual cels and full atlases are consumed by live battle rendering.
- `src/core/match.js` and `src/catalog/stages.js` implement arena-specific hazards, including gravity wells, conveyors, vanishing/spring platforms, laser sweeps, shockwaves and meteor rain; the HUD identifies the active arena rule.
- `src/sound.js` synthesizes fighter and weapon-family timbres with layered overtones and receives each attack/special move identity.

### Full-frame art workflow

1. Open `/fighting/animation-lab.html`, search for a fighter, and choose **全2,272コマの作業用シートを書き出す**. The output is a 32-column × 71-row PNG (2,304×6,532 pixels), in the exact state order used by `SPRITE_FRAME_STATES`.
2. Redraw each 72×92 cell independently in a pixel-art editor. Keep the cell order and dimensions unchanged; every column is one sample from 0–31 and every row is one animation state.
3. Open `/fighting/cel-editor.html`, select the same fighter, and choose **全2,272コマPNGを一括取込**. The selected fighter's full atlas will be used by live battle rendering. Smaller 32-frame action strips can be imported separately.
4. Choose **ゲーム同梱JSを書き出す**. Replace `fighting/src/render/hand-drawn-cel-assets.js` with the generated module and commit it to the development branch. This bundles the PNG data for every user/device; browser-local storage alone is only a local override. **全アトラスPNG出力** exports an imported full atlas without conversion.

The 72×92 frame size is a project-native technical standard chosen to preserve the renderer's full source resolution; it is not claimed to be Crusade's internal sprite size. The animation-lab work sheet is a procedural starting/reference sheet, not a hand-drawn finished asset. The source contains 78 hand-specified low-resolution base character glyphs; the 32-frame, 4×8 per-fighter SVG atlases now build on each fighter's own glyph and palette and are generated on demand. Their action samples are still generated pose previews, not individually hand-painted cels. The legacy Mario 32-cel PNG remains in the repository for compatibility, but is no longer the only roster sheet. In battle, explicitly imported individual PNG cels and full atlases take priority; otherwise, generated fighter-specific pixel-cel sheets and the full-body renderer provide the fallback. The complete set of 177,216 independently authored animation frames across 78 fighters is still unfinished, and Crusade-level visual parity has not been established.


Detailed character-animation documentation: [CHARACTER-ANIMATION.md](./CHARACTER-ANIMATION.md).
