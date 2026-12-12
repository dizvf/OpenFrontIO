import { rules, type Power, cast } from "@openfront/engine-api/Ultimates";
export class UltimatePanel {
  private el?: HTMLDetailsElement;
  private waiting = 0;
  close() {
    this.el?.remove();
    this.el = undefined;
  }
  draw(alive: boolean, last: number, tick: number, send: (key: Power) => void) {
    if (!alive) {
      this.close();
      return;
    }
    if (!this.el) {
      const el = (this.el = document.createElement("details"));
      el.style.cssText =
        "position:fixed;top:max(52px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9999;background:#102433ed;color:white;border:1px solid #6a96a4;border-radius:12px;padding:9px;font:14px system-ui;max-width:92vw;box-shadow:0 4px 18px #0015";
      el.innerHTML =
        '<summary style="cursor:pointer;text-align:center;color:#ffce79"></summary><div style="width:min(292px,80vw);margin:8px">First use locks your choice. Self only.<br>Cost 1 charge · unlock ' +
        rules.unlock / 10 +
        "s · recharge " +
        rules.recharge / 10 +
        "s</div>";
      for (const key of ["bank", "industry"] as const) {
        if (!rules[key].enabled) continue;
        const b = document.createElement("button");
        b.dataset.power = key;
        b.style.cssText =
          "display:block;text-align:left;background:#28526a;border-radius:8px;padding:10px;width:min(292px,80vw);margin:6px;white-space:normal";
        b.innerHTML =
          "<b>" +
          rules[key].name +
          "</b><br>" +
          (key === "bank"
            ? "Earn " +
              rules.interestPercent +
              "% of gold now (max " +
              rules.cap +
              ")."
            : rules.wages +
              "× worker wages, " +
              rules.recruitment * 100 +
              "% recruitment for " +
              rules.duration / 10 +
              "s.");
        b.onclick = () => {
          this.waiting = performance.now() + 1200;
          send(key);
          el.open = false;
        };
        el.append(b);
      }
      for (const type of [
        "pointerdown",
        "click",
        "touchstart",
        "wheel",
        "mousedown",
      ])
        el.addEventListener(type, (e) => e.stopPropagation());
      document.body.append(el);
    }
    const age = tick - Math.abs(last);
    const state =
      tick < rules.unlock
        ? "Locked · " + Math.ceil((rules.unlock - tick) / 10) + "s"
        : last < 0 && age < rules.duration
          ? "Active · " + Math.ceil((rules.duration - age) / 10) + "s"
          : last && age < rules.recharge
            ? "Cooling · 0/1 · " + Math.ceil((rules.recharge - age) / 10) + "s"
            : performance.now() < this.waiting
              ? "Activating…"
              : "Ready · 1/1";
    this.el.querySelector("summary")!.textContent =
      (last ? (last > 0 ? "◆ Bank" : "⚙ Industry") : "Ultimate") +
      " · " +
      state;
    for (const b of this.el.querySelectorAll("button")) {
      b.disabled =
        !cast(last, tick, b.dataset.power as Power) ||
        performance.now() < this.waiting;
      b.style.opacity = b.disabled ? ".52" : "1";
    }
  }
}
