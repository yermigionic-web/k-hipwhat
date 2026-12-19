/**
 * ?debug=1 hotspot tuner.
 * Drag a hotspot to move it, Shift+drag to resize. Coordinates are logged
 * as percentages of the 1344x768 stage, ready to paste into rooms.js.
 */
export class HotspotTuner {
  constructor() {
    this.dragged = false;
    this.readout = document.createElement("div");
    this.readout.className = "debug-readout";
    this.readout.textContent = "DEBUG: drag = move · shift+drag = resize";
    document.body.appendChild(this.readout);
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
    const layer = document.getElementById("hotspot-layer");
    layer.querySelectorAll(".hotspot").forEach((el) => {
      const spot = room.hotspots.find((item) => item.id === el.dataset.id);
      if (spot) el.addEventListener("pointerdown", (event) => this.start(event, el, spot, room));
    });
  }

  start(event, el, spot, room) {
    event.preventDefault();
    const world = document.getElementById("scene-world").getBoundingClientRect();
    const origin = { x: event.clientX, y: event.clientY, spot: { ...spot } };
    const resize = event.shiftKey;
    let moved = false;
    el.setPointerCapture(event.pointerId);

    const move = (ev) => {
      const dx = ((ev.clientX - origin.x) / world.width) * 100;
      const dy = ((ev.clientY - origin.y) / world.height) * 100;
      if (Math.abs(dx) + Math.abs(dy) > 0.2) moved = true;
      if (resize) {
        spot.w = Math.max(2, origin.spot.w + dx);
        spot.h = Math.max(2, origin.spot.h + dy);
        el.style.width = `${spot.w}%`;
        el.style.height = `${spot.h}%`;
      } else {
        spot.x = origin.spot.x + dx;
        spot.y = origin.spot.y + dy;
        el.style.left = `${spot.x}%`;
        el.style.top = `${spot.y}%`;
      }
      this.show(room, spot);
    };

    const end = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      if (!moved) return;
      this.dragged = true;
      const r = (n) => Math.round(n * 10) / 10;
      console.log(
        `[hotspot] ${room.id}/${spot.id}  left: ${r(spot.x)}%, top: ${r(spot.y)}%  ` +
          `→ x: ${r(spot.x)}, y: ${r(spot.y)}, w: ${r(spot.w)}, h: ${r(spot.h)},`
      );
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }

  show(room, spot) {
    const r = (n) => (Math.round(n * 10) / 10).toFixed(1);
    this.readout.textContent =
      `${room.id}/${spot.id}\nleft: ${r(spot.x)}%  top: ${r(spot.y)}%\n` +
      `w: ${r(spot.w)}%  h: ${r(spot.h)}%  bottom: ${r(spot.y + spot.h)}%`;
  }
}
