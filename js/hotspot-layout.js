export function spotWidth(spot) {
  return spot.width ?? spot.w ?? 8;
}

export function spotHeight(spot) {
  return spot.h ?? 8;
}

export function applyHotspotLayout(btn, spot) {
  const width = spotWidth(spot);
  const height = spotHeight(spot);
  const pad = spot.pad || 0;
  const clipped = spot.clipBottom != null;
  const hitX = spot.x - pad;
  const hitY = spot.y - pad;
  const hitW = width + pad * 2;
  const hitH = clipped ? Math.max(2, spot.clipBottom - spot.y) : height + pad * 2;

  btn.style.left = `${hitX}%`;
  btn.style.top = `${hitY}%`;
  btn.style.width = `${hitW}%`;
  btn.style.height = `${hitH}%`;
  btn.classList.toggle("is-clipped", clipped);
  btn.classList.toggle("has-pad", pad > 0);
  btn.classList.toggle("is-flipped", Boolean(spot.flip));

  const figure = btn.querySelector(".hotspot-figure");
  if (!figure) return;

  const img = figure.querySelector("img");
  if (clipped) {
    figure.style.left = "0";
    figure.style.top = "0";
    figure.style.width = "100%";
    figure.style.height = "100%";
    figure.style.overflow = "hidden";
    figure.style.alignItems = "start";
    if (img) {
      img.style.height = `${(height / hitH) * 100}%`;
      img.style.objectPosition = "center bottom";
    }
  } else if (pad > 0) {
    figure.style.left = `${(pad / hitW) * 100}%`;
    figure.style.top = `${(pad / hitH) * 100}%`;
    figure.style.width = `${(width / hitW) * 100}%`;
    figure.style.height = `${(height / hitH) * 100}%`;
    figure.style.overflow = "";
    figure.style.alignItems = "";
    if (img) {
      img.style.height = "";
      img.style.objectPosition = "";
    }
  } else {
    figure.style.left = "0";
    figure.style.top = "0";
    figure.style.width = "100%";
    figure.style.height = "100%";
    figure.style.overflow = "";
    figure.style.alignItems = "";
    if (img) {
      img.style.height = "";
      img.style.objectPosition = "";
    }
  }

  const transforms = [];
  if (spot.flip) transforms.push("scaleX(-1)");
  if (spot.rotate) transforms.push(`rotate(${spot.rotate}deg)`);
  figure.style.transform = transforms.join(" ");
}
