import { IntentSchema } from "@openfront/engine-api/Schemas";
import { cast } from "@openfront/engine-api/Ultimates";

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === "/health")
      return Response.json({ game: "Beacon Front" });
    if (/^\/room\/[A-Z0-9]{8}$/.test(u.pathname)) {
      if (
        req.headers.get("Upgrade") !== "websocket" ||
        req.headers.get("Origin") !== u.origin
      )
        return new Response("Invalid socket", { status: 403 });
      return env.ROOMS.get(env.ROOMS.idFromName(u.pathname)).fetch(req);
    }
    if (/^\/_assets\/maps\/world10000\/map\.[0-9a-f]+\.bin$/.test(u.pathname)) {
      const parts = await Promise.all(
        ["aa", "ab", "ac"].map((s) =>
          env.ASSETS.fetch(u.origin + u.pathname + ".part" + s),
        ),
      );
      if (parts.some((r) => !r.ok)) return new Response(null, { status: 404 });
      const { readable, writable } = new TransformStream();
      (async () => {
        for (const p of parts)
          await p.body.pipeTo(writable, { preventClose: true });
        await writable.close();
      })().catch(() => writable.abort());
      return new Response(readable, {
        headers: { "Content-Type": "application/octet-stream" },
      });
    }
    if (
      req.headers.get("Accept")?.includes("text/html") &&
      u.pathname.startsWith("/game/")
    )
      return env.ASSETS.fetch(u.origin + "/");
    return env.ASSETS.fetch(req);
  },
};
const id = () => crypto.randomUUID().replaceAll("-", "").slice(0, 9);
export class Room {
  seats = new Map();
  turn = 0;
  pending = [];
  running = false;
  timer;
  ended = false;
  fetch(req) {
    if (this.running || this.seats.size >= 6 || this.ended)
      return new Response("Unavailable", { status: 409 });
    const [client, s] = Object.values(new WebSocketPair());
    s.accept();
    const name = new URL(req.url).searchParams
      .get("name")
      ?.replace(/[^A-Za-z0-9 ]/g, "")
      .trim()
      .slice(0, 16);
    const seat = {
      clientID: id(),
      username: name || "Guest " + (this.seats.size + 1),
      charge: 0,
      ready: false,
      count: 0,
    };
    this.seats.set(s, seat);
    const leave = () => {
      if (!this.seats.delete(s)) return;
      if (!this.seats.size) {
        this.finish();
        return;
      }
      if (!this.running) this.lobby();
      else {
        this.pending = this.pending.filter((i) => i.clientID !== seat.clientID);
        this.pending.push({
          type: "mark_disconnected",
          clientID: seat.clientID,
          isDisconnected: true,
        });
        this.begin();
      }
    };
    s.addEventListener("close", leave);
    s.addEventListener("error", leave);
    s.addEventListener("message", ({ data }) => {
      if (!this.seats.has(s) || typeof data !== "string" || data.length > 2048)
        return;
      if (!this.running) {
        if (
          data !== "start" ||
          s !== this.seats.keys().next().value ||
          this.seats.size < 2
        )
          return;
        this.running = true;
        const info = {
          gameID: id(),
          lobbyCreatedAt: Date.now(),
          players: [...this.seats.values()].map(({ clientID, username }) => ({
            clientID,
            username,
          })),
          config: {
            gameMap: "Africa",
            gameMapSize: "Normal",
            gameMode: "Free For All",
            gameType: "Private",
            difficulty: "Easy",
            bots: 45,
            nations: "default",
            infiniteGold: false,
            infiniteTroops: false,
            instantBuild: false,
            donateGold: false,
            donateTroops: false,
            randomSpawn: false,
            disabledUnits: [],
          },
        };
        for (const [socket, p] of this.seats)
          socket.send(JSON.stringify({ info, me: p.clientID }));
        this.timer = setTimeout(() => {
          for (const [socket, p] of this.seats)
            if (!p.ready) socket.close(1000, "Loading timeout");
        }, 90000);
        return;
      }
      if (data === "ready") {
        seat.ready = true;
        this.begin();
        return;
      }
      if (!this.started || seat.count++ >= 10) return;
      try {
        const raw = JSON.parse(data);
        if (
          raw.type === "ultimate" &&
          Object.keys(raw).some((k) => k !== "type" && k !== "key")
        )
          return;
        const i = IntentSchema.parse(raw);
        if (
          [
            "mark_disconnected",
            "kick_player",
            "toggle_pause",
            "update_game_config",
            "toggle_game_start_timer",
          ].includes(i.type)
        )
          return;
        if (i.type === "ultimate") {
          const stamp = cast(seat.charge, this.turn, i.key);
          if (!stamp) return;
          seat.charge = stamp;
        }
        this.pending.push({ ...i, clientID: seat.clientID });
      } catch {}
    });
    this.lobby();
    return new Response(null, { status: 101, webSocket: client });
  }
  lobby() {
    for (const [socket] of this.seats)
      socket.send(
        JSON.stringify({
          host: socket === this.seats.keys().next().value,
          names: [...this.seats.values()].map((p) => p.username),
        }),
      );
  }
  started = false;
  begin() {
    if (this.started || [...this.seats.values()].some((p) => !p.ready)) return;
    clearTimeout(this.timer);
    this.started = true;
    this.timer = setInterval(() => {
      if (this.turn >= 36000) {
        this.finish();
        return;
      }
      const msg = JSON.stringify({
        type: "turn",
        turn: { turnNumber: this.turn++, intents: this.pending },
      });
      this.pending = [];
      for (const [s, p] of this.seats) {
        p.count = 0;
        try {
          s.send(msg);
        } catch {
          s.close();
        }
      }
    }, 100);
  }
  finish() {
    this.ended = true;
    clearInterval(this.timer);
    clearTimeout(this.timer);
    for (const s of this.seats.keys()) s.close(1000, "Match ended");
  }
}
