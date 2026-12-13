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
- `animation-lab.html` is a roster-wide preview page for inspecting poses and palette variants, selecting a fighter, stepping through exact stored animation-atlas cels, and exporting the selected frame as PNG.
- `cel-editor.html` is a pixel-level 56×72 workshop for drawing, undoing, saving, importing and exporting an individual fighter/action/frame cel. Saved cels replace the matching live battle frame on the same site origin.
- `src/core/match.js` and `src/catalog/stages.js` implement arena-specific hazards, including gravity wells, conveyors, vanishing/spring platforms, laser sweeps, shockwaves and meteor rain; the HUD identifies the active arena rule.
- `src/sound.js` synthesizes fighter and weapon-family timbres with layered overtones and receives each attack/special move identity.

Open `/fighting/animation-lab.html` to inspect all fighters' animation states. These sprites are procedural original artwork, not extracted sprite sheets from Crusade or other games.

Open `/fighting/cel-editor.html` to edit and save a specific pixel frame. The initial original pixel-grid sprite pass is connected to battle rendering for 16 fighters; the remaining roster still uses the procedural renderer until its own authored designs are added.


Detailed character-animation documentation: [CHARACTER-ANIMATION.md](./CHARACTER-ANIMATION.md).
