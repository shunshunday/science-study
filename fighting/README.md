# FIGHTING — 2D Platform Fighter

## Directory layout

~~~text
fighting/
├── index.html
├── styles.css
├── README.md
├── src/
│   ├── main.js                 # Game loop, match flow and local/online orchestration
│   ├── ui.js                   # Menus, slot setup and fighter selection
│   ├── data/characters.js      # 12 fighter definitions and move names
│   ├── game/
│   │   ├── physics.js          # Movement, attacks, damage, knockback and stocks
│   │   ├── ai.js               # CPU levels 1–9
│   │   ├── stage.js            # Stage geometry and blast bounds
│   │   └── renderer.js         # Canvas drawing and effects
│   └── net/client.js           # Browser WebSocket client
└── server/
    ├── index.js                # Node.js WebSocket room relay
    ├── package.json
    └── README.md
~~~

## Local CPU match

No server or install is required for CPU play. Serve the repository root with any static HTTP server, then open /fighting/. For example, from the repository root:

~~~sh
python -m http.server 8000
~~~

Open http://localhost:8000/fighting/. Opening the HTML as a file URL is not supported because the game uses ES modules.

## Local online server

~~~sh
cd fighting/server
npm install
npm start
~~~

Set the lobby server URL to ws://localhost:8787. Create a room and share its ID; other browsers join using that ID.

## Publish online

GitHub Pages hosts only the static client. Deploy fighting/server as a persistent Node.js service separately (install command npm install, start command npm start), then enter its secure WebSocket URL (wss://...) in the lobby. The server also exposes /health.

The current online transport is a casual host-snapshot relay: the host browser simulates the match and sends snapshots while other clients send their inputs. It is not a server-authoritative anti-cheat design.