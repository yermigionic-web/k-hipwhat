/**
 * ?debug=1 hotspot tuner.
 * Drag moves a hotspot, wheel scales it, and Shift+wheel adjusts clipBottom.
 * The copy button writes the current room layout as rooms.js-ready fields.
 */
import { applyHotspotLayout, layoutFields, spotHeight, spotWidth } from "./hotspot-layout.js";

export class HotspotTuner {
  constructor() {
    this.dragged = false;
    this.readout = document.createElement("div");
    this.readout.className = "debug-readout";
    this.readout.textContent = "DEBUG: drag = move · wheel = scale · shift+wheel = clipBottom";
    document.body.appendChild(this.readout);

    this.copyBtn = document.createElement("button");
    this.copyBtn.type = "button";
    this.copyBtn.className = "debug-copy";
    this.copyBtn.textContent = "좌표 JSON 복사";
    this.copyBtn.addEventListener("click", () => this.copyLayout());
    document.body.appendChild(this.copyBtn);

    document.body.classList.add("is-debug");
  }

  static enabled() {
    return new URLSearchParams(window.location.search).get("debug") === "1";
  }

  consumeClick() {
    if (!this.dragged) return false;
    this.dragged = false;
    return true;
  }

  attach(room) {
    this.room = room;
    const layer = document.getElementById("hotspot-layer");
    layer.querySelectorAll(".hotspot").forEach((el) => {
      const spot = room.hotspots.find((item) => item.id === el.dataset.id);
      if (!spot) return;
      el.addEventListener("pointerdown", (event) => this.start(event, el, spot, room));
      el.addEventListener(
        "wheel",
        (event) => {
          event.preventDefault();
          this.onWheel(event, el, spot, room);
        },
        { passive: false }
      );
    });
  }

  start(event, el, spot, room) {
    event.preventDefault();
    const world = document.getElementById("scene-world").getBoundingClientRect();
    const origin = { x: event.clientX, y: event.clientY, spotX: spot.x, spotY: spot.y };
    let moved = false;
    el.setPointerCapture(event.pointerId);

    const move = (ev) => {
      const dx = ((ev.clientX - origin.x) / world.width) * 100;
      const dy = ((ev.clientY - origin.y) / world.height) * 100;
      if (Math.abs(dx) + Math.abs(dy) > 0.2) moved = true;
      spot.x = origin.spotX + dx;
      spot.y = origin.spotY + dy;
      applyHotspotLayout(el, spot);
      this.show(room, spot);
    };

    const end = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      if (!moved) return;
      this.dragged = true;
      this.show(room, spot);
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }

  onWheel(event, el, spot, room) {
    const step = event.deltaY < 0 ? 1 : -1;
    if (event.shiftKey) {
      const current = spot.clipBottom ?? spot.y + spotHeight(spot);
      spot.clipBottom = Math.min(100, Math.max(spot.y + 4, current + step * 0.6));
    } else {
      const width = spotWidth(spot);
      const height = spotHeight(spot);
      const factor = step > 0 ? 1.06 : 1 / 1.06;
      const nextW = Math.max(2, width * factor);
      const nextH = Math.max(2, height * factor);
      spot.x += (width - nextW) / 2;
      spot.y += height - nextH;
      spot.width = nextW;
      spot.w = nextW;
      spot.h = nextH;
    }
    applyHotspotLayout(el, spot);
    this.show(room, spot);
  }

  show(room, spot) {
    const r = (n) => (Math.round(n * 10) / 10).toFixed(1);
    const clip = spot.clipBottom != null ? `  clipBottom: ${r(spot.clipBottom)}%` : "";
    this.readout.textContent =
      `${room.id}/${spot.id}\nleft: ${r(spot.x)}%  top: ${r(spot.y)}%\n` +
      `width: ${r(spotWidth(spot))}%  h: ${r(spotHeight(spot))}%${clip}`;
  }

  async copyLayout() {
    if (!this.room) return;
    const lines = this.room.hotspots.map((spot) => {
      const fields = layoutFields(spot);
      const body = Object.entries(fields)
        .map(([key, value]) => `${key}: ${typeof value === "string" ? JSON.stringify(value) : value}`)
        .join(", ");
      return `  { ${body} },`;
    });
    const text = `${this.room.id} hotspots:\n${lines.join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      this.copyBtn.textContent = "복사됨";
    } catch {
      this.copyBtn.textContent = "복사 실패";
      console.log(text);
    }
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => {
      this.copyBtn.textContent = "좌표 JSON 복사";
    }, 1200);
  }
}
