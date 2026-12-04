const SERVER_VERSION = "0.1.0-bootstrap";
const ALLOWED_ORIGIN = "https://shunshunday.github.io";
const MAX_MESSAGE_BYTES = 64 * 1024;

const RELAY_EVENTS = new Set([
  "player_state",
  "team_assignment",
  "player_hit",
  "player_eliminated",
  "cpu_hit",
  "cpu_state",
  "cpu_eliminated",
  "match_claim_victory",
  "match_finished",
  "start_match",
  "room_closed",
  "intro_ready",
  "countdown_start"
]);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({
        ok: true,
        service: "rika-kids-fps-server",
        version: SERVER_VERSION,
        durableObjects: true,
        stage: "transport-bootstrap"
      });
    }

    const match = url.pathname.match(/^\/room\/([a-z0-9-]{4,24})$/i);
    if (!match) return json({ error: "Not found" }, 404);

    const origin = request.headers.get("Origin");
    if (origin && origin !== ALLOWED_ORIGIN && !origin.startsWith("http://localhost:")) {
      return json({ error: "Origin not allowed" }, 403);
    }

    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return json({ error: "WebSocket upgrade required" }, 426);
    }

    const roomId = env.GAME_ROOMS.idFromName(match[1].toUpperCase());
    return env.GAME_ROOMS.get(roomId).fetch(request);
  }
};

export class GameRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return json({ error: "WebSocket upgrade required" }, 426);
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    const url = new URL(request.url);
    const requestedClientId = url.searchParams.get("clientId");
    const clientId = requestedClientId && /^[a-zA-Z0-9_-]{1,64}$/.test(requestedClientId)
      ? requestedClientId
      : crypto.randomUUID();

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({
      clientId,
      connectedAt: Date.now()
    });
    server.send(JSON.stringify({
      type: "server_ready",
      version: SERVER_VERSION,
      clientId,
      serverAt: Date.now()
    }));

    return new Response(null, {
      status: 101,
      webSocket: client
    });
  }

  webSocketMessage(socket, rawMessage) {
    const byteLength = typeof rawMessage === "string"
      ? new TextEncoder().encode(rawMessage).byteLength
      : rawMessage?.byteLength ?? 0;

    if (byteLength > MAX_MESSAGE_BYTES) {
      socket.close(1009, "Message too large");
      return;
    }

    let message;
    try {
      const source = typeof rawMessage === "string"
        ? rawMessage
        : new TextDecoder().decode(rawMessage);
      message = JSON.parse(source);
    } catch {
      socket.send(JSON.stringify({ type: "error", error: "Invalid JSON" }));
      return;
    }

    if (!message || typeof message !== "object" || !RELAY_EVENTS.has(message.event)) {
      socket.send(JSON.stringify({ type: "error", error: "Unsupported event" }));
      return;
    }

    const attachment = socket.deserializeAttachment() || {};
    const packet = JSON.stringify({
      type: "event",
      event: message.event,
      payload: message.payload && typeof message.payload === "object" ? message.payload : {},
      senderId: attachment.clientId || null,
      serverAt: Date.now()
    });

    for (const peer of this.ctx.getWebSockets()) {
      if (peer === socket) continue;
      try {
        peer.send(packet);
      } catch {
        // Ignore a peer that is already closing; its close event removes it.
      }
    }
  }

  webSocketClose(socket, code, reason) {
    const attachment = socket.deserializeAttachment() || {};
    const packet = JSON.stringify({
      type: "peer_left",
      clientId: attachment.clientId || null,
      serverAt: Date.now()
    });

    for (const peer of this.ctx.getWebSockets()) {
      if (peer === socket) continue;
      try {
        peer.send(packet);
      } catch {
        // Ignore closing peers.
      }
    }

    if (code !== 1000 && code !== 1001) {
      console.info("Room socket closed", { code, reason: String(reason || "").slice(0, 120) });
    }
  }

  webSocketError(socket, error) {
    console.warn("Room socket error", error?.message || String(error));
    try {
      socket.close(1011, "Socket error");
    } catch {
      // The socket may already be closed.
    }
  }
}
