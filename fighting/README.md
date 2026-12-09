# FIGHTING — All-Star Arena

This is a fresh browser platform-fighter project, built as an original game inspired by the broad feature scope of large crossover brawlers. It does not ship third-party character art, game code, music, or audio.

## Architecture

~~~text
fighting/
├── index.html / styles.css
├── README.md
├── src/
│   ├── main.js
│   ├── catalog/ (77 original fighters, 78 original stages)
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