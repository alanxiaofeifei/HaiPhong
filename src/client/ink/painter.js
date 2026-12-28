// Repaints a small source image as layered brush strokes, from broad washes to fine marks.
// Shared by alanzhu.dev and resume.alanzhu.dev; keep both copies identical.

// source: { canvas, cell, angle(x, y) } where one source pixel covers cell x cell output pixels.
// passes: broad to fine. t0..t1 is when the pass is painted; detail/keep thin out strokes on flat areas;
// hold keeps a fine pass that many pixels inside the shape, so broad strokes alone draw its edge.
export function createPainter(ctx, width, height, source, { passes, order }) {
  const { canvas, cell, angle } = source;
  const cols = canvas.width;
  const rows = canvas.height;
  const pixels = canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, cols, rows).data;
  const index = (x, y) => (Math.min(rows - 1, Math.max(0, Math.floor(y / cell))) * cols + Math.min(cols - 1, Math.max(0, Math.floor(x / cell)))) * 4;
  const light = (x, y) => {
    const i = index(x, y);
    return pixels[i] * 0.3 + pixels[i + 1] * 0.59 + pixels[i + 2] * 0.11;
  };
  let seed = 20261;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const strokes = [];
  for (const pass of passes) {
    const step = pass.size * pass.step;
    for (let gy = -step / 2; gy < height + step; gy += step) {
      for (let gx = -step; gx < width + step; gx += step * 1.25) {
        const x = gx + (random() - 0.5) * step * 1.3;
        const y = gy + (random() - 0.5) * step * 1.1;
        const i = index(x, y);
        const alpha = pixels[i + 3] / 255;
        if (alpha < 0.03) continue;
        const reach = pass.size * 0.8;
        const way = angle(x, y);
        if (pass.hold) {
          const d = pass.hold;
          if ([[d, 0], [-d, 0], [0, d], [0, -d]].some(([ox, oy]) => x + ox < 0 || y + oy < 0 || x + ox > width || y + oy > height || pixels[index(x + ox, y + oy) + 3] === 0)) continue;
        } else if (pass.size > 14) {
          // Broad strokes stay inside the shape; finer ones find the edge.
          const ex = (Math.cos(way) * pass.length * pass.size) / 2.2;
          const ey = (Math.sin(way) * pass.length * pass.size) / 2.2;
          const rim = Math.min(...[[ex, ey], [-ex, -ey], [0, -reach], [ex, ey - reach * 0.6], [-ex, -ey - reach * 0.6]].map(([ox, oy]) => pixels[index(x + ox, y + oy) + 3]));
          if (rim / 255 < alpha * 0.5) continue;
        }
        const contrast = Math.min(1, (Math.abs(light(x + reach, y) - light(x - reach, y)) + Math.abs(light(x, y + reach) - light(x, y - reach))) / 60);
        if (pass.detail && contrast < pass.detail && random() > pass.keep) continue;
        strokes.push({
          at: pass.t0 + (pass.t1 - pass.t0) * (Math.min(1, Math.max(0, order(x / width, y / height))) * 0.72 + random() * 0.28),
          x, y, r: pixels[i], g: pixels[i + 1], b: pixels[i + 2],
          alpha: pass.alpha * (alpha > 0.97 ? 1 : alpha),
          size: pass.size * (0.75 + random() * 0.5),
          length: pass.length * pass.size * (0.7 + random() * 0.6) * (1 - contrast * 0.45),
          angle: way + (random() - 0.5) * pass.wobble,
          tone: random() - 0.5,
        });
      }
    }
  }
  strokes.sort((a, b) => a.at - b.at);

  const line = (s, cos, sin, offset, reach, shade) => {
    const bend = s.tone * s.size * 0.9 + offset;
    const hx = (cos * s.length * reach) / 2;
    const hy = (sin * s.length * reach) / 2;
    ctx.strokeStyle = `rgb(${(s.r + shade) | 0},${(s.g + shade) | 0},${(s.b + shade) | 0})`;
    ctx.beginPath();
    ctx.moveTo(s.x - hx - sin * offset, s.y - hy + cos * offset);
    ctx.quadraticCurveTo(s.x - sin * bend, s.y + cos * bend, s.x + hx - sin * offset, s.y + hy + cos * offset);
    ctx.stroke();
  };
  const paint = (s) => {
    const cos = Math.cos(s.angle);
    const sin = Math.sin(s.angle);
    const shade = s.tone * 14;
    if (s.size > 14) {
      // A broad stroke is a row of hairs of uneven length, so its ends are ragged like a real brush.
      const hairs = 7;
      ctx.lineCap = "butt";
      ctx.lineWidth = (s.size / hairs) * 2.3;
      for (let k = 0; k < hairs; k += 1) {
        const drift = Math.sin((s.tone + 1) * 97 * (k + 1));
        ctx.globalAlpha = s.alpha * (0.62 + drift * 0.2);
        line(s, cos, sin, ((k + 0.5 + drift * 0.45) / hairs - 0.5) * s.size * 0.92, 0.88 + drift * 0.2, shade + drift * 5);
      }
      return;
    }
    ctx.lineCap = "round";
    ctx.globalAlpha = s.alpha;
    ctx.lineWidth = s.size;
    line(s, cos, sin, 0, 1, shade);
    if (s.size < 5) return;
    // Three bristle marks give each stroke a wet-brush grain.
    ctx.globalAlpha = s.alpha * 0.28;
    ctx.lineWidth = Math.max(0.7, s.size * 0.09);
    for (let k = -1; k <= 1; k += 1) line(s, cos, sin, (k * 0.27 + s.tone * 0.2) * s.size, 0.92, shade + k * 13);
  };

  let next = 0;
  // Paints everything due by time t (0..1); returns true when finished.
  return (t) => {
    ctx.save();
    ctx.lineCap = "round";
    while (next < strokes.length && strokes[next].at <= t) paint(strokes[next++]);
    ctx.restore();
    return next >= strokes.length;
  };
}

// Runs a painter on requestAnimationFrame. Returns a cancel function.
export function animatePainter(paint, duration, done) {
  let id = 0;
  let clock = 0;
  let last = null;
  const frame = (now) => {
    if (last !== null) clock += Math.min(50, now - last);
    last = now;
    if (paint(Math.min(1, clock / duration))) done?.();
    else id = requestAnimationFrame(frame);
  };
  id = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(id);
}
