# FIGHTING WebSocket server

This server is separate from GitHub Pages. GitHub Pages serves the static game; this Node.js process handles room creation, room joins, player inputs and host snapshots.

## Local start

\`\`\`sh
cd fighting/server
npm install
npm start
\`\`\`

Health check: http://localhost:8787/health

In the game lobby, set the server URL to \`ws://localhost:8787\`.

## Public deployment

Deploy this directory as a Node.js web service on a host that supports persistent WebSocket connections. Set the root directory to \`fighting/server\`, build command to \`npm install\`, start command to \`npm start\`. Set the client URL to the provider's secure WebSocket URL (\`wss://...\`). Keep the service running; a sleeping or short-lived server interrupts matches.

The relay supports up to four human slots, room IDs, host CPU-fill settings, input relay and host snapshots. The browser host runs the match simulation and publishes snapshots; this is a casual-game relay, not an authoritative anti-cheat server.