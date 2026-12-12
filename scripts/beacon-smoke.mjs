import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { WebSocket } from "ws";
const origin = process.argv[2] || "http://127.0.0.1:8787";
const url =
  origin.replace("http", "ws") +
  "/room/" +
  randomUUID().slice(0, 8).toUpperCase();
const timer = setTimeout(() => {
  throw Error("no synchronized turns");
}, 45000);
let finished = 0,
  first;
function connect(n) {
  const ws = new WebSocket(url + "?name=Guest" + n, { origin });
  const send = (key) => ws.send(JSON.stringify({ type: "ultimate", key }));
  let started = false,
    me;
  ws.on("message", (b) => {
    const m = JSON.parse(b);
    if (m.names) {
      if (m.names.length === 1 && n === 0) connect(1);
      if (m.names.length === 2 && m.host) ws.send("start");
      return;
    }
    if (m.info) {
      me = m.me;
      ws.send("ready");
      return;
    }
    const { turnNumber: t, intents } = m.turn;
    if (t === 0) {
      send("bank");
      ws.send(JSON.stringify({ type: "spawn", tile: 10, clientID: "fake" }));
    }
    if (t < 300) assert.ok(!intents.some((i) => i.type === "ultimate"));
    if (t === 300) {
      send("bank");
      send("bank");
      send("industry");
    }
    if (t >= 300 && intents.length) {
      assert.equal(intents.length, 2);
      assert.equal(new Set(intents.map((i) => i.clientID)).size, 2);
      assert.ok(intents.every((i) => i.key === "bank"));
      assert.ok(intents.some((i) => i.clientID === me));
      first ??= b.toString();
      assert.equal(b.toString(), first);
      started = true;
    }
    if (t === 312) {
      assert.ok(started);
      ws.close();
      if (++finished === 2) {
        clearTimeout(timer);
        console.log(
          "Both sockets received identical casts. Early and repeated uses rejected.",
        );
      }
    }
  });
}
connect(0);
