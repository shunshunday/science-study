# FIGHTING — All-Star Arena

This is a browser platform-fighter project built with the roster size, stage count, and mode breadth of Super Smash Bros. Crusade v0.9.6 as a reference: 77 fighter slots, 78 stage slots, and up to 6 players. The fighter and stage names are reference data; all game code, procedural Canvas artwork, animations, stage geometry, and effects in this repository are independently implemented. It does not extract or bundle the original game's sprites, audio, music, or source code.

## Architecture

~~~text
fighting/
├── index.html / styles.css
├── README.md
├── src/
│   ├── main.js
│   ├── catalog/ (77 reference fighters, 78 reference stages with independent gameplay implementation)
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