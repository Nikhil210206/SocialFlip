/* The flipearn market square, drawn on canvas in one ink. Home shows it by day, the footer by night.
   Shading is made from line width only. All sizes are CSS pixels. */
const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
// Seeded, so every load draws the same square.
export const dice = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* A cut line: pts [[x, y]], width(t) in px. Swelling and thinning is what makes it read as engraved. */
function cut(c, pts, width) {
  const n = pts.length, side = [];
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = width(i / (n - 1)) / 2;
    const x = pts[i][0], y = pts[i][1], nx = -dy / d * h, ny = dx / d * h;
    if (i) c.lineTo(x + nx, y + ny); else c.moveTo(x + nx, y + ny);
    side.push([x - nx, y - ny]);
  }
  for (let i = n - 1; i >= 0; i--) c.lineTo(side[i][0], side[i][1]);
  c.closePath(); c.fill();
}

/* Sun: flat accent disc with cut rays. */
export function sun(c, { x, y, r, ink, rays = 72, reach = .55 }) {
  c.fillStyle = ink;
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  for (let i = 0; i < rays; i++) {
    const a = i / rays * TAU, long = i % 2 ? .55 : 1, from = r * 1.07, to = r * (1.07 + reach * long);
    cut(c, [[x + Math.cos(a) * from, y + Math.sin(a) * from], [x + Math.cos(a) * to, y + Math.sin(a) * to]], (t) => r * .022 * (1 - t));
  }
}

/* Cumulus: solid lit top, belly cut away by horizontal ground-coloured lines, flat base that trails off. */
export function cloud(c, { x, y, w, ink, ground, seed = 3 }) {
  const r = dice(seed), puffs = [], n = 5 + (r() * 3 | 0), h = w * .3;
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, tall = Math.sin(Math.PI * t);
    puffs.push([x + (t - .5) * w * .78, y - h * tall * (.32 + r() * .2), h * (.24 + .42 * tall * (.7 + r() * .3))]);
  }
  c.save();
  c.beginPath(); c.rect(x - w, y - h * 3, w * 2, h * 3); c.clip();
  c.beginPath(); for (const [px, py, pr] of puffs) { c.moveTo(px + pr, py); c.arc(px, py, pr, 0, TAU); }
  c.fillStyle = ink; c.fill(); c.clip();
  const gap = Math.max(2.4, w * .017);
  c.fillStyle = ground;
  for (let yy = y - h * 1.05, k = 0; yy < y; yy += gap, k++) {
    const depth = clamp((yy - (y - h * .8)) / (h * .8));
    for (const [px, py, pr] of puffs) {                        // each puff is shaded on its lower right
      const dy = yy - py; if (Math.abs(dy) > pr) continue;
      const half = Math.sqrt(pr * pr - dy * dy), from = px + half * mix(.75, -.7, clamp((dy / pr + .7) / 1.5));
      cut(c, [[from, yy], [mix(from, px + half, .5), yy], [px + half + 1, yy]], t => gap * (.12 + .62 * depth) * Math.min(1, t * 2.2));
    }
  }
  c.restore();
  c.fillStyle = ink;
  for (let i = 0; i < 3; i++) cut(c, [[x - w * (.52 - i * .09), y + i * gap * 1.3], [x, y + i * gap * 1.3], [x + w * (.56 - i * .13), y + i * gap * 1.3]], (t) => Math.max(1.1, w * .008) * Math.sin(Math.PI * clamp(t, .02, .98)));
}

/* Sizes a canvas for sharp screens, clears it and draws. */
export function plate(cv, draw) {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (!w || !h) return;
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  const c = cv.getContext('2d'); c.scale(d, d); draw(c, w, h);
}

function windows(c, r, x, y, w, h, { ink, lit }) {
  const cols = Math.max(2, Math.round(w / 24)), rows = Math.max(2, Math.floor(h / 34)), ww = Math.min(11, w / cols * 0.42), hh = ww * 1.65;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const wx = x + (i + 0.5) * w / cols - ww / 2, wy = y + 14 + j * (h - 14) / rows;
    if (wy + hh > y + h) continue;
    c.fillStyle = lit && r() < 0.42 ? lit : ink; c.fillRect(wx, wy, ww, hh);
    c.fillStyle = ink; c.fillRect(wx - 2, wy + hh + 2, ww + 4, 1.4);
  }
}
/* A row of gabled houses standing on base, with one clock tower. */
export function houses(c, { x0, x1, base, low, high, wide, tower, ink, ground, lit, seed = 5 }) {
  const r = dice(seed);
  const shade = (x, top, w) => { c.fillStyle = ink; for (let y = top; y < base; y += 5) cut(c, [[x + w, y], [x + w * (0.74 + r() * 0.05), y]], (t) => 3 * (1 - t)); };
  const wall = (x, top, w) => { c.fillStyle = ground; c.fillRect(x, top, w, base - top); c.strokeStyle = ink; c.lineWidth = 1.5; c.strokeRect(x, top, w, base - top); };
  for (let x = x0 - 20; x < x1;) {
    const w = wide * (0.75 + r() * 0.6), h = mix(low, high, r()), top = base - h, kind = r();
    wall(x, top, w); shade(x, top, w); windows(c, r, x + 4, top, w * 0.72, h, { ink, lit });
    const rise = w * (kind < 0.55 ? 0.5 : 0.3), a = kind < 0.55 ? [[x - 3, top], [x + w / 2, top - rise], [x + w + 3, top]] : [[x - 3, top], [x + w * 0.16, top - rise], [x + w * 0.84, top - rise], [x + w + 3, top]];
    const roof = new Path2D(); a.forEach(([px, py], i) => (i ? roof.lineTo(px, py) : roof.moveTo(px, py))); roof.closePath(); c.fillStyle = ground; c.fill(roof);
    c.save(); c.clip(roof); c.fillStyle = ink; for (let k = 0; k < rise; k += 4.4) cut(c, [[x + w * 0.42, top - k], [x + w + 4, top - k]], (t) => 0.8 + 2.6 * t); c.restore();
    c.lineWidth = 1.8; c.strokeStyle = ink; c.stroke(roof);
    if (r() < 0.5) { const cx = x + w * 0.2; c.fillStyle = ground; c.fillRect(cx, top - rise * 0.95, 9, rise * 0.7); c.lineWidth = 1.4; c.strokeRect(cx, top - rise * 0.95, 9, rise * 0.7); }
    x += w;
  }
  if (tower) {
    const { x, w, h } = tower, top = base - h, R = w * 0.33, cy = top + w * 0.62;
    wall(x - w / 2, top, w); shade(x - w / 2, top, w);
    c.fillStyle = ground; c.strokeStyle = ink; c.lineWidth = 2; c.fillRect(x - w * 0.6, top - 7, w * 1.2, 9); c.strokeRect(x - w * 0.6, top - 7, w * 1.2, 9);
    const spire = new Path2D(); spire.moveTo(x - w * 0.54, top - 7); spire.lineTo(x, top - w * 1.35); spire.lineTo(x + w * 0.54, top - 7); spire.closePath(); c.fill(spire);
    c.save(); c.clip(spire); c.fillStyle = ink; for (let k = 0; k < w * 1.3; k += 4.6) cut(c, [[x - 2, top - 7 - k], [x + w, top - 7 - k]], (t) => 1 + 3 * t); c.restore(); c.stroke(spire);
    c.fillStyle = ink; cut(c, [[x, top - w * 1.35], [x, top - w * 1.7]], () => 2.4);
    c.beginPath(); c.arc(x, cy, R, 0, 7); c.fillStyle = lit || ground; c.fill(); c.lineWidth = 2.4; c.stroke();
    c.fillStyle = lit ? ground : ink; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; cut(c, [[x + Math.cos(a) * R * 0.76, cy + Math.sin(a) * R * 0.76], [x + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92]], () => 1.6); }
    cut(c, [[x, cy], [x - R * 0.36, cy - R * 0.36]], () => 2.6); cut(c, [[x, cy], [x + R * 0.12, cy - R * 0.68]], () => 2);
    c.fillStyle = ink; for (let k = 0; k < 3; k++) c.fillRect(x - w * 0.12, cy + R * 1.7 + k * w * 0.62, w * 0.16, w * 0.32);
  }
}

/* One stall. (x, y) is the middle of its foot, w its width. goods picks what is on the counter. */
export function stall(c, { x, y, w, ink, ground, accent, stripes = 8, goods = 0, seed = 3, lit }) {
  const r = dice(seed + 1), h = w * 0.92, top = y - h, roof = w * 0.28, lip = w * 0.075, L = x - w / 2, lw = clamp(w * 0.011, 1.1, 3.4), counter = y - w * 0.34;
  c.lineJoin = "round"; c.strokeStyle = ink; c.lineWidth = lw;
  c.fillStyle = ground; c.fillRect(L + w * 0.06, top + roof * 0.6, w * 0.88, h - roof * 0.6);
  c.fillStyle = ink; const under = top + roof + lip * 0.5, gap = clamp(w * 0.021, 3, 9);          // shade under the awning
  for (let k = 0; under + k * gap < counter - w * 0.1; k++) { const t = k * gap / (counter - under); cut(c, [[L + w * 0.08, under + k * gap], [L + w * (0.92 - t * 0.25), under + k * gap]], (q) => gap * (0.72 - t * 0.62) * (1 - q * 0.35)); }
  for (const px of [L + w * 0.07, L + w * 0.93]) { c.fillStyle = ground; c.fillRect(px - lw * 1.6, top + roof * 0.5, lw * 3.2, h - roof * 0.5); c.strokeRect(px - lw * 1.6, top + roof * 0.5, lw * 3.2, h - roof * 0.5); }
  const n = goods % 4, size = w * 0.115, items = Math.floor(w * 0.8 / size);
  for (let i = 0; i < items; i++) {
    const gx = L + w * 0.1 + (i + 0.5) * (w * 0.8 / items), hot = accent && i % 3 === 1; c.fillStyle = hot ? accent : ground; c.beginPath();
    if (n === 0) { c.arc(gx, counter - size * 0.44, size * 0.46, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(gx + size * 0.44, counter - size * 1.12, size * 0.42, 0, 7); if (i < items - 1) { c.fillStyle = ground; c.fill(); c.stroke(); } }
    else if (n === 1) { const k = size * (0.9 + r() * 0.9); c.rect(gx - size * 0.42, counter - k, size * 0.84, k); c.fill(); c.stroke(); c.beginPath(); c.moveTo(gx - size * 0.42, counter - k * 0.62); c.lineTo(gx + size * 0.42, counter - k * 0.62); c.stroke(); }
    else if (n === 2) { c.roundRect(gx - size * 0.32, counter - size * 1.05, size * 0.64, size * 1.05, size * 0.16); c.fill(); c.stroke(); c.fillStyle = ink; c.fillRect(gx - size * 0.24, counter - size * 1.3, size * 0.48, size * 0.24); }
    else { c.ellipse(gx, counter - size * 0.2, size * 0.42, size * 0.22, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = ink; for (let k = -2; k <= 2; k++) cut(c, [[gx, counter - size * 0.3], [gx + k * size * 0.17, counter - size * (1.2 - Math.abs(k) * 0.13)]], (t) => lw * (1.5 - t)); }
  }
  c.fillStyle = ground; c.fillRect(L, counter, w, y - counter); c.strokeRect(L, counter, w, y - counter);
  c.fillStyle = ink; c.fillRect(L - w * 0.025, counter - lw, w * 1.05, w * 0.032);
  for (let i = 1; i < 6; i++) cut(c, [[L + w * i / 6, counter + w * 0.05], [L + w * i / 6, y]], () => lw * 0.8);
  for (let k = 0; k * gap < y - counter; k++) cut(c, [[L + w, counter + k * gap], [L + w * 0.86, counter + k * gap]], (t) => gap * 0.6 * (1 - t));
  for (let i = 0; i < stripes; i++) {                                                              // awning
    const a = i / stripes, b = (i + 1) / stripes, tx = (q) => x + (q - 0.5) * w * 0.86, bx = (q) => x + (q - 0.5) * w * 1.14, by = top + roof;
    c.beginPath(); c.moveTo(tx(a), top); c.lineTo(tx(b), top); c.lineTo(bx(b), by); c.arc((bx(a) + bx(b)) / 2, by, (bx(b) - bx(a)) / 2, 0, Math.PI); c.closePath();
    c.fillStyle = i % 2 ? ground : (lit || ink); c.fill(); c.stroke();
    if (i % 2) { c.fillStyle = ink; for (let k = 1; k < 6; k++) { const q = k / 6; cut(c, [[mix(tx(b), bx(b), q), mix(top, by, q)], [mix(mix(tx(a), bx(a), q), mix(tx(b), bx(b), q), 0.45), mix(top, by, q)]], (t) => lw * 1.3 * (1 - t)); } }
  }
}

export function bunting(c, { x0, y0, x1, y1, sag, n, size, ink, ground, accent }) {
  const at = (t) => [mix(x0, x1, t), mix(y0, y1, t) + sag * 4 * t * (1 - t)];
  c.fillStyle = ink; cut(c, Array.from({ length: 30 }, (_, i) => at(i / 29)), () => 1.6);
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at((i + 0.18) / n), [bx, by] = at((i + 0.82) / n), k = size;
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo((ax + bx) / 2, (ay + by) / 2 + k); c.closePath();
    c.fillStyle = i % 3 === 0 ? ink : i % 3 === 1 ? ground : accent; c.fill(); c.strokeStyle = ink; c.lineWidth = 1.5; c.stroke();
  }
}

/* Cobbles: rows of short arcs that grow towards you. */
export function cobbles(c, { x0, x1, top, foot, ink, ground, seed = 9, rows = 9, small = 12, big = 58 }) {
  const r = dice(seed); c.fillStyle = ground; c.fillRect(x0, top, x1 - x0, foot - top); c.fillStyle = ink; cut(c, [[x0, top], [x1, top]], () => 1.8);
  for (let k = 0; k < rows; k++) {
    const t = k / rows, s = mix(small, big, t * t), y = mix(top + 7, foot, Math.pow(t, 1.35));
    for (let x = x0 - s * (k % 2 ? 0.5 : 0); x < x1; x += s * 1.06) {
      if (r() < 0.2) continue; const pts = []; for (let i = 0; i <= 6; i++) { const q = Math.PI * (1.08 + 0.84 * i / 6); pts.push([x + s / 2 + Math.cos(q) * s * 0.45, y + s * 0.34 + Math.sin(q) * s * 0.3]); }
      cut(c, pts, (q) => Math.max(1, s * 0.075) * Math.sin(Math.PI * clamp(q * 0.8 + 0.2, 0.05, 0.98)));
    }
  }
}

/* One tram, facing right, wheels on y. Returns its length. */
export function tram(c, { x, y, h, ink, ground, accent, lit }) {
  const w = h * 3.9, top = y - h; c.strokeStyle = ink; c.lineWidth = Math.max(1.3, h * 0.03);
  for (const wx of [0.17, 0.27, 0.73, 0.83]) { c.beginPath(); c.arc(x + w * wx, y - h * 0.1, h * 0.1, 0, 7); c.fillStyle = ink; c.fill(); }
  c.beginPath(); c.roundRect(x, top + h * 0.1, w, h * 0.76, [h * 0.2, h * 0.28, h * 0.1, h * 0.06]); c.fillStyle = ground; c.fill(); c.stroke();
  c.fillStyle = ink; c.beginPath(); c.roundRect(x + h * 0.1, top, w - h * 0.28, h * 0.12, h * 0.06); c.fill();
  for (let i = 0; i < 9; i++) { c.beginPath(); c.roundRect(x + w * (0.045 + i * 0.104), top + h * 0.22, w * 0.082, h * 0.27, 2); c.fillStyle = lit || ink; c.fill(); }
  c.fillStyle = accent; c.fillRect(x + 2, top + h * 0.56, w - 4, h * 0.07);
  c.fillStyle = ink; for (let k = 0; k < 3; k++) c.fillRect(x + 3, top + h * (0.69 + k * 0.05), w - 6, 1.2);
  cut(c, [[x + w * 0.46, top], [x + w * 0.4, top - h * 0.3], [x + w * 0.5, top - h * 0.56]], () => Math.max(1.4, h * 0.03)); cut(c, [[x + w * 0.44, top - h * 0.56], [x + w * 0.56, top - h * 0.56]], () => 2);
  return w;
}

export function pigeon(c, { x, y, s, flip = 1, ink, ground }) {
  const p = (a, b) => [x + a * s * flip, y + b * s]; c.strokeStyle = ink; c.lineWidth = Math.max(1.4, s * 0.035); c.lineJoin = "round";
  const body = new Path2D(); body.moveTo(...p(-0.95, -0.22)); body.quadraticCurveTo(...p(-0.35, -0.62), ...p(0.12, -0.66)); body.quadraticCurveTo(...p(0.22, -1.06), ...p(0.44, -1.02)); body.quadraticCurveTo(...p(0.62, -0.98), ...p(0.6, -0.84)); body.lineTo(...p(0.78, -0.76)); body.lineTo(...p(0.58, -0.74)); body.quadraticCurveTo(...p(0.62, -0.2), ...p(0.1, -0.14)); body.quadraticCurveTo(...p(-0.4, -0.08), ...p(-0.95, -0.22)); body.closePath();
  c.fillStyle = ground; c.fill(body); c.save(); c.clip(body); c.fillStyle = ink; for (let i = 0; i < 9; i++) cut(c, [p(-0.9 + i * 0.05, -0.2 - i * 0.045), p(-0.2 + i * 0.05, -0.2 - i * 0.05), p(0.2, -0.3 - i * 0.03)], (t) => s * 0.04 * (1 - t * 0.7)); c.restore(); c.stroke(body);
  c.fillStyle = ink; c.beginPath(); c.arc(...p(0.48, -0.88), s * 0.035, 0, 7); c.fill(); for (const a of [0, 0.16]) cut(c, [p(a, -0.15), p(a + 0.03, 0)], () => s * 0.04);
}
