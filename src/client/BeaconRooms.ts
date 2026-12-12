export let room: { socket: WebSocket; me: string; gameID: string } | undefined;
export function mountRooms() {
  const bar = document.createElement("div");
  bar.className = "in-[.in-game]:hidden in-[.page-open]:hidden";
  bar.style.cssText =
    "background:#102433;color:white;text-align:center;padding:7px;font:13px system-ui;position:relative;z-index:72";
  bar.innerHTML = `<button style="color:#ffca68;font-weight:bold;padding:6px 12px">◆ Beacon Front · Private room</button>
 <a style="text-decoration:underline" href="https://github.com/dizvf/OpenFrontIO/blob/main/docs/BEACON.md" target="_blank" rel="noopener">Source & credits</a>
 <div>© OpenFront and Contributors · © OpenFront LLC and contributors · © 2024 WarFront.io Team · © TERRON.io</div>`;
  document.querySelector("desktop-nav-bar")?.after(bar);
  const dialog = document.createElement("dialog");
  dialog.style.cssText =
    "margin:auto;width:min(360px,95vw);background:#102433;color:white;border-radius:18px;padding:22px;font:16px system-ui;line-height:1.6";
  dialog.innerHTML = `<button style="float:right">Close</button><strong style="color:#ffca68">Africa · Free for all</strong><p>2–6 players · 45 bots · 60 min limit</p>
 <input placeholder="Your name" maxlength="16"><input placeholder="Room code" maxlength="8"><button>Create</button> <button>Join</button><p></p><button hidden>Start match</button>`;
  document.body.append(dialog);
  const [name, code] = dialog.querySelectorAll("input");
  for (const input of [name, code])
    input.style.cssText =
      "background:white;color:#102433;width:100%;margin:8px 0;padding:8px;border-radius:6px";
  const [close, create, join, start] = dialog.querySelectorAll("button");
  for (const b of [create, join, start])
    b.style.cssText =
      "padding:8px 16px;background:#246681;border-radius:8px;margin:8px 0";
  const status = dialog.querySelectorAll("p")[1];
  let ws: WebSocket | undefined;
  bar.querySelector("button")!.onclick = () => dialog.showModal();
  document.addEventListener("beacon-room", () => dialog.showModal());
  close.onclick = () => dialog.close();
  dialog.onclose = () => {
    ws?.close();
    ws = undefined;
  };
  create.onclick = () => {
    code.value = crypto.randomUUID().slice(0, 8).toUpperCase();
    connect();
  };
  join.onclick = () => connect();
  function connect() {
    const key = code.value.trim().toUpperCase();
    if (!/^[A-Z0-9]{8}$/.test(key)) {
      status.textContent = "Enter an 8 character code";
      return;
    }
    ws?.close();
    const s = (ws = new WebSocket(
      (location.protocol === "https:" ? "wss://" : "ws://") +
        location.host +
        "/room/" +
        key +
        "?name=" +
        encodeURIComponent(name.value),
    ));
    status.textContent = "Connecting…";
    start.hidden = true;
    s.onclose = () => {
      if (ws === s) {
        status.textContent = "Room unavailable";
        start.hidden = true;
      }
    };
    start.onclick = () => s.send("start");
    s.onmessage = (e) => {
      if (s !== ws) return;
      const { info, names, host, me } = JSON.parse(e.data);
      if (!info) {
        status.textContent = "Code " + key + " • " + names.join(" · ");
        start.hidden = !host || names.length < 2;
        return;
      }
      room = { socket: s, me, gameID: info.gameID };
      ws = undefined;
      dialog.close();
      s.onclose = () => {
        if (room?.socket === s) {
          room = undefined;
          alert("Room closed. Return to the menu to start a new match.");
          location.assign("/");
        }
      };
      document.dispatchEvent(
        new CustomEvent("join-lobby", {
          detail: {
            gameID: info.gameID,
            gameStartInfo: info,
            source: "singleplayer",
          },
        }),
      );
    };
  }
}
