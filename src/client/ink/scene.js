// "A light left on": hills, water, a small house with its lamp lit, and a boat on its way there.
// Drawn entirely in code so it can follow the page's theme and shape.
// Source: https://alanzhu.dev/ink/scene.js. Also stop painting if the motion preference changes.
import { animatePainter, createPainter } from "./painter.js";

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x, seed) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i + seed * 57) * (1 - u) + hash(i + 1 + seed * 57) * u;
};
const fbm = (x, seed) => {
  let value = 0;
  for (let i = 0, a = 0.5, f = 1; i < 5; i += 1, a *= 0.5, f *= 2.03) value += a * noise(x * f, seed + i);
  return value;
};
const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgba = (c, a = 1) => `rgba(${c.map(Math.round).join(",")},${a})`;

function layoutFor(w, h) {
  const narrow = w / h < 1.35;
  const house = Math.min(w * (narrow ? 0.15 : 0.062), h * 0.17);
  return {
    water: h * 0.73,
    house, hx: w * (narrow ? 0.72 : 0.755), hy: h * (narrow ? 0.735 : 0.725),
    boat: Math.min(w * (narrow ? 0.15 : 0.06), h * 0.15), bx: w * (narrow ? 0.25 : 0.4), by: h * (narrow ? 0.85 : 0.835),
    disc: Math.min(w, h) * (narrow ? 0.075 : 0.085), dx: w * (narrow ? 0.5 : 0.69), dy: h * (narrow ? 0.4 : 0.3),
  };
}

// Far hills first. Each layer has its own silhouette so the valley stays open around the sun or moon.
const HILLS = [
  { freq: 2.1, amp: 0.36, envelope: (u) => 0.42 + 0.7 * Math.max(0, u - 0.3) },
  { freq: 2.5, amp: 0.5, envelope: (u) => 0.35 + 0.85 * Math.max(0, u - 0.28) ** 0.8 },
  { freq: 3, amp: 0.46, envelope: (u) => 0.26 + 0.55 * Math.max(0, 0.42 - u) ** 0.9 + 0.9 * Math.max(0, u - 0.6) ** 0.85 },
  { freq: 3.6, amp: 0.42, envelope: (u) => 0.1 + 0.85 * Math.max(0, 0.3 - u) ** 0.9 + Math.max(0, u - 0.78) ** 0.9 },
];
function ridge(i, x, w, h, water) {
  const { freq, amp, envelope } = HILLS[i];
  const u = x / w;
  const f = u * freq * (w / h) * 0.52;
  const crest = 1 - Math.abs(2 * noise(f * 0.9 + i * 5.1, 20 + i) - 1);
  return water - h * amp * envelope(u) * (0.35 + 0.8 * fbm(f + i * 9.7, 3 + i) + 0.35 * crest * crest);
}

function drawSource(w, h, palette, cell, at, sun) {
  const c = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, Array.isArray(v) ? v.map(parse) : typeof v === "string" ? parse(v) : v]));
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w / cell);
  canvas.height = Math.ceil(h / cell);
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.scale(1 / cell, 1 / cell);
  const { water, house: s, hx, hy, dx, dy, disc } = at;

  // Sky: only a halo, so the paper itself stays the sky.
  if (sun) {
    g.save();
    g.translate(dx, dy + disc * 0.8);
    g.scale(1, 0.72);
    const reach = Math.min(w * 0.4, h * 0.95);
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, reach);
    [[0, 0.95], [0.22, 0.7], [0.5, 0.26], [0.78, 0.06], [1, 0]].forEach(([stop, a]) => halo.addColorStop(stop, rgba(c.glow, a)));
    g.fillStyle = halo;
    g.fillRect(-reach, -reach, reach * 2, reach * 2);
    g.restore();
    g.fillStyle = rgba(c.disc);
    g.beginPath();
    g.arc(dx, dy, disc, 0, 7);
    g.fill();
  }

  HILLS.forEach((_, i) => {
    let top = Infinity;
    g.beginPath();
    g.moveTo(-9, water + 2);
    for (let x = -8; x <= w + 8; x += cell) {
      const y = ridge(i, x, w, h, water);
      top = Math.min(top, y);
      g.lineTo(x, y);
    }
    g.lineTo(w + 9, water + 2);
    const fall = g.createLinearGradient(0, top, 0, water);
    fall.addColorStop(0, rgba(mix(c.hills[i], c.dark, 0.06)));
    fall.addColorStop(0.42, rgba(c.hills[i]));
    fall.addColorStop(1, rgba(mix(c.hills[i], c.mist, [0.85, 0.8, 0.72, 0.5][i])));
    g.fillStyle = fall;
    g.fill();
  });

  // Water, with the hills mirrored into it.
  g.save();
  g.beginPath();
  g.rect(0, water, w, h - water);
  g.clip();
  const depth = g.createLinearGradient(0, water, 0, h);
  depth.addColorStop(0, rgba(c.water));
  depth.addColorStop(1, rgba(c.deep));
  g.fillStyle = depth;
  g.fillRect(0, water, w, h - water);
  g.globalAlpha = 0.4;
  g.translate(0, water * 1.55);
  g.scale(1, -0.55);
  g.drawImage(canvas, 0, 0, canvas.width, Math.floor(water / cell), 0, 0, w, water);
  g.restore();
  if (sun) {
    for (let k = 0; k < 16; k += 1) {
      const half = disc * (0.5 + hash(k) * 1.5) * (1 + k * 0.05);
      g.fillStyle = rgba(c.disc, 0.42 * (1 - k / 20));
      g.fillRect(dx - half + (hash(k + 9) - 0.5) * disc, water + ((h - water) * (k + 0.5)) / 16, half * 2, Math.max(2, h * 0.006));
    }
  }

  // The near shore.
  const x0 = hx - s * 2.1;
  g.beginPath();
  g.moveTo(x0, hy + s * 0.56);
  for (let x = x0; x <= w + 8; x += cell) {
    const u = (x - x0) / (w - x0);
    g.lineTo(x, hy + s * 0.52 - (1 - (1 - Math.min(1, u)) ** 2.4) * s * 0.55 - Math.max(0, u - 0.45) * s * 1.9 - fbm(u * 5, 41) * s * 0.16 * Math.min(1, u * 6));
  }
  g.lineTo(w + 8, hy + s * 1.25);
  g.bezierCurveTo(w * 0.93, hy + s * 0.95, hx + s, hy + s * 0.82, x0, hy + s * 0.56);
  g.fillStyle = rgba(c.shore);
  g.fill();

  // Lamplight on the hill and on the water.
  const warm = g.createRadialGradient(hx, hy, 0, hx, hy, s * 2.6);
  [[0, 0.55], [0.35, 0.2], [1, 0]].forEach(([stop, a]) => warm.addColorStop(stop, rgba(c.lamp, a)));
  g.globalCompositeOperation = "source-atop"; // never tint the empty sky
  g.fillStyle = warm;
  g.fillRect(hx - s * 3, hy - s * 3, s * 6, s * 6);
  g.globalCompositeOperation = "source-over";
  for (let k = 0; k < 10; k += 1) {
    const half = s * (0.16 + hash(k + 70) * 0.34);
    g.fillStyle = rgba(c.lamp, 0.8 * (1 - k / 12));
    g.fillRect(hx - half + (hash(k + 33) - 0.5) * s * 0.3, hy + s * (0.95 + k * 0.16), half * 2, Math.max(2, s * 0.06));
  }

  const angle = (x, y) => {
    if (y > water) return (noise(x * 0.01, 5) - 0.5) * 0.12;
    for (let i = HILLS.length - 1; i >= 0; i -= 1) {
      const top = ridge(i, x, w, h, water);
      if (y < top - 2) continue;
      const slope = Math.atan2(ridge(i, x + 14, w, h, water) - ridge(i, x - 14, w, h, water), 28);
      return slope * (1 - Math.min(1, (y - top) / (h * 0.12)) * 0.55) + (noise(x * 0.02 + y * 0.03, 8) - 0.5) * 0.5;
    }
    return -0.05 + (noise(x * 0.004 + y * 0.01, 6) - 0.5) * 0.35;
  };
  return { canvas, cell, angle, colors: c };
}

function drawHouse(g, at, c) {
  const { house: s, hx: X, hy: Y } = at;
  const path = (points) => {
    g.beginPath();
    points.forEach(([x, y, cx, cy], i) => {
      if (cx !== undefined) g.quadraticCurveTo(X + s * cx, Y + s * cy, X + s * x, Y + s * y);
      else g[i ? "lineTo" : "moveTo"](X + s * x, Y + s * y);
    });
  };
  g.lineCap = "round";
  g.fillStyle = rgba(mix(c.shore, c.dark, 0.4));
  path([[-0.52, 0.3], [-0.5, -0.16], [0.52, -0.16], [0.54, 0.3]]);
  g.fill();
  g.fillStyle = rgba(mix(c.dark, c.shore, 0.25));
  path([[-0.76, -0.09], [-0.34, -0.48, -0.5, -0.18], [0.34, -0.48], [0.78, -0.09, 0.5, -0.18]]);
  g.fill();
  const lamp = g.createRadialGradient(X - s * 0.04, Y + s * 0.04, 0, X, Y, s * 0.36);
  lamp.addColorStop(0, rgba(c.core));
  lamp.addColorStop(1, rgba(c.lamp));
  g.fillStyle = lamp;
  g.fillRect(X - s * 0.2, Y - s * 0.07, s * 0.36, s * 0.27);
  g.strokeStyle = rgba(c.dark);
  g.lineWidth = s * 0.022;
  path([[-0.02, -0.07], [-0.02, 0.2]]);
  g.stroke();
  path([[-0.2, 0.06], [0.16, 0.06]]);
  g.stroke();

  // A pine leaning over the roof.
  const tx = X + s * 1.12;
  const ty = Y + s * 0.12;
  g.lineWidth = s * 0.07;
  g.beginPath();
  g.moveTo(tx + s * 0.06, ty + s * 0.1);
  g.bezierCurveTo(tx + s * 0.02, ty - s * 0.5, tx - s * 0.2, ty - s * 0.8, tx - s * 0.02, ty - s * 1.5);
  g.stroke();
  g.lineWidth = s * 0.032;
  for (const [ax, ay, bx, by] of [[-0.12, -0.72, -0.62, -0.92], [-0.06, -0.95, 0.42, -1.1], [-0.08, -1.2, -0.46, -1.38]]) {
    g.beginPath();
    g.moveTo(tx + ax * s, ty + ay * s);
    g.quadraticCurveTo(tx + ((ax + bx) / 2) * s, ty + by * s, tx + bx * s, ty + by * s);
    g.stroke();
  }
  g.lineWidth = s * 0.017;
  for (const [ax, ay, r] of [[-0.66, -0.9, 0.3], [-0.36, -0.88, 0.22], [0.42, -1.08, 0.3], [0.16, -1.06, 0.22], [-0.48, -1.36, 0.24], [0, -1.5, 0.3]]) {
    for (let k = 0; k < 26; k += 1) {
      const a = -Math.PI * (0.04 + (0.92 * k) / 25);
      const reach = r * s * (0.75 + hash(k + ax * 90) * 0.35);
      g.beginPath();
      g.moveTo(tx + ax * s + Math.cos(a) * r * s * 0.15, ty + ay * s);
      g.lineTo(tx + ax * s + Math.cos(a) * reach * 1.25, ty + ay * s + Math.sin(a) * reach * 0.42);
      g.stroke();
    }
  }
}

function drawBoat(canvas, size, ratio, c) {
  const w = size * 1.7;
  const h = size * 1.1;
  canvas.width = Math.ceil(w * ratio);
  canvas.height = Math.ceil(h * ratio);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const g = canvas.getContext("2d");
  g.scale(ratio * size, ratio * size);
  g.translate(0.8, 0.74);
  g.lineCap = "round";
  g.fillStyle = rgba(c.dark);
  g.strokeStyle = rgba(c.dark);
  g.beginPath();
  g.moveTo(-0.62, -0.1);
  g.quadraticCurveTo(-0.3, 0.09, 0, 0.1);
  g.quadraticCurveTo(0.4, 0.09, 0.72, -0.14);
  g.quadraticCurveTo(0.3, -0.015, -0.62, -0.1);
  g.fill();
  g.beginPath();
  g.moveTo(-0.2, 0);
  g.quadraticCurveTo(-0.2, -0.4, -0.1, -0.43);
  g.quadraticCurveTo(0.03, -0.4, 0.05, 0);
  g.fill();
  g.beginPath();
  g.ellipse(-0.085, -0.49, 0.055, 0.062, 0, 0, 7);
  g.fill();
  g.beginPath();
  g.moveTo(-0.24, -0.49);
  g.lineTo(-0.085, -0.62);
  g.lineTo(0.07, -0.49);
  g.fill();
  g.lineWidth = 0.018;
  g.beginPath();
  g.moveTo(0.02, -0.56);
  g.lineTo(-0.4, 0.2);
  g.stroke();
  g.globalAlpha = 0.28;
  g.lineWidth = 0.014;
  for (let k = 0; k < 4; k += 1) {
    g.beginPath();
    g.moveTo(-0.5 - k * 0.09, 0.14 + k * 0.055);
    g.lineTo(0.5 - k * 0.1, 0.14 + k * 0.055);
    g.stroke();
  }
}

const passesFor = (k) => [
  { size: 46 * k, step: 0.6, length: 2.6, wobble: 0.35, alpha: 0.75, t0: 0, t1: 0.34 },
  { size: 22 * k, step: 0.55, length: 2.4, wobble: 0.3, alpha: 0.85, t0: 0.2, t1: 0.62 },
  { size: 10 * k, step: 0.62, length: 2.4, wobble: 0.3, alpha: 0.9, t0: 0.45, t1: 0.9, detail: 0.16, keep: 0.35 },
  { size: 5 * k, step: 0.75, length: 2.4, wobble: 0.25, alpha: 0.95, t0: 0.7, t1: 1, detail: 0.22, keep: 0.06 },
];

// Paints into a .ink-scene element: <canvas data-layer="paint">, <canvas data-layer="boat">, <i class="ink-lamp">.
// options: palette, duration (0 = finished at once), sun, moored (the boat has arrived).
export function paintScene(host, { palette, duration = 2600, sun = true, moored = false }) {
  const w = host.clientWidth;
  const h = host.clientHeight;
  if (!w || !h) return () => {};
  const old = host.querySelector('[data-layer="paint"]');
  const canvas = document.createElement("canvas");
  canvas.dataset.layer = "paint";
  const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4e6 / (w * h)));
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  old.after(canvas); // a new theme is painted over the old picture

  const at = layoutFor(w, h);
  const source = drawSource(w, h, palette, w < 700 ? 2 : 3, at, sun);
  const g = canvas.getContext("2d");
  g.scale(ratio, ratio);
  const paint = createPainter(g, w, h, source, {
    passes: passesFor(Math.max(0.5, Math.min(1, w / 1440 + 0.12))),
    order: (u, v) => Math.hypot(u - 0.42, (v + 0.1) * 0.8) / 1.1, // the ink settles outward from the signature
  });

  const boat = host.querySelector('[data-layer="boat"]');
  drawBoat(boat, at.boat, ratio, source.colors);
  const shore = at.hx - at.house * 2.1 - at.boat * 0.9;
  boat.style.left = `${(moored ? shore : at.bx) - at.boat * 0.8}px`;
  boat.style.top = `${(moored ? at.hy + at.house * 0.62 : at.by) - at.boat * 0.74}px`;
  host.style.setProperty("--voyage", `${Math.max(0, shore - at.bx)}px`);
  const lamp = host.querySelector(".ink-lamp");
  lamp.style.left = `${at.hx}px`;
  lamp.style.top = `${at.hy + at.house * 0.06}px`;
  lamp.style.width = `${at.house * 4.4}px`;

  const finish = () => {
    old.remove();
    host.dataset.painted = "true";
  };
  if (!duration) {
    paint(1);
    drawHouse(g, at, source.colors);
    finish();
    return () => {};
  }
  let fadeFrame;
  const stopPainter = animatePainter(paint, duration, () => {
    finish();
    // The house fades in last, then its lamp.
    const layer = document.createElement("canvas");
    layer.width = canvas.width;
    layer.height = canvas.height;
    const ink = layer.getContext("2d");
    ink.scale(ratio, ratio);
    drawHouse(ink, at, source.colors);
    let left = 26;
    const fade = () => {
      left -= 1;
      g.globalAlpha = left ? 0.12 : 1;
      g.drawImage(layer, 0, 0, w, h);
      if (left) fadeFrame = requestAnimationFrame(fade);
    };
    fade();
  });
  return () => {
    stopPainter();
    cancelAnimationFrame(fadeFrame);
  };
}

// Paints a scene and keeps it right when the theme or the width changes.
export function mountScene(host, { palettes, isDark, ...options }) {
  let cancel = paintScene(host, { ...options, palette: palettes[isDark() ? "dark" : "light"] });
  let width = host.clientWidth;
  let dark = isDark();
  let timer = 0;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const repaint = (duration) => {
    cancel();
    const layers = host.querySelectorAll('[data-layer="paint"]');
    for (const layer of [...layers].slice(0, -1)) layer.remove();
    cancel = paintScene(host, { ...options, duration: still.matches ? 0 : duration, palette: palettes[dark ? "dark" : "light"] });
  };
  still.addEventListener("change", () => { if (still.matches) repaint(0); });
  new MutationObserver(() => {
    if (isDark() === dark) return;
    dark = isDark();
    repaint(1400);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("resize", () => {
    // Phone toolbars change only the height; ignore those.
    if (host.clientWidth === width) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      width = host.clientWidth;
      repaint(0);
    }, 180);
  }, { passive: true });
}
