// Lecture d'un EAN-13, UPC-A ou EAN-8 dans une image, sans bibliothèque extérieure.
import { validCode } from './core.js';
const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map(s => [...s].map(Number));
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** Chiffre le plus proche de 4 largeurs, et sa table (L ou G), ou null si le dessin est trop loin. */
function digit(w, i, both) {
  const total = w[i] + w[i + 1] + w[i + 2] + w[i + 3], unit = total / 7;
  let best = 9, value = null, set = 'L';
  for (let d = 0; d < 10; d++) for (const g of both ? [0, 1] : [0]) {
    let e = 0;
    for (let k = 0; k < 4; k++) e += Math.abs(w[i + k] / unit - L[d][g ? 3 - k : k]);
    if (e < best) { best = e; value = d; set = g ? 'G' : 'L'; }
  }
  return best < 1.7 ? { value, set, total } : null;
}
const even = (w, i, n, unit) => { for (let k = 0; k < n; k++) if (w[i + k] < unit * 0.35 || w[i + k] > unit * 2) return false; return true; };

/** `w` : largeurs alternées, w[0] claire. */
function decode(w) {
  for (let s = 1; s + 43 <= w.length; s += 2) {
    const unit = (w[s] + w[s + 1] + w[s + 2]) / 3;
    if (w[s - 1] < unit * 4 || !even(w, s, 3, unit)) continue;
    for (const half of [6, 4]) {
      const end = s + 3 + half * 4;
      if (end + 5 + half * 4 + 3 > w.length) continue;
      let left = '', sets = '', right = '', ok = true;
      for (let k = 0; k < half && ok; k++) { const d = digit(w, s + 3 + k * 4, half === 6); if (d && Math.abs(d.total / 7 / unit - 1) < 0.6) { left += d.value; sets += d.set; } else ok = false; }
      if (!ok || !even(w, end, 5, unit)) continue;
      for (let k = 0; k < half && ok; k++) { const d = digit(w, end + 5 + k * 4, false); if (d) right += d.value; else ok = false; }
      if (!ok || !even(w, end + 5 + half * 4, 3, unit)) continue;
      const first = half === 6 ? PARITY.indexOf(sets) : -1;
      const code = half === 6 ? (first < 0 ? '' : first + left + right) : left + right;
      if (validCode(code)) return code;
    }
  }
  return null;
}

/** Largeurs claires et foncées le long d'une ligne, seuil local pour les reflets et les ombres. */
function runs(line) {
  const n = line.length, r = Math.max(8, Math.round(n / 24)), sum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + line[i];
  let lo = 255, hi = 0;
  for (const v of line) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (hi - lo < 40) return [];
  const out = [];
  let dark = false, start = 0, prev = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - r), b = Math.min(n, i + r + 1), mean = (sum[b] - sum[a]) / (b - a);
    const diff = line[i] - (Math.min(mean, (lo + hi) / 2 + (hi - lo) * 0.3) - (hi - lo) * 0.04), now = diff < 0;
    if (now !== dark) {
      const cut = i - 1 + (i && diff !== prev ? Math.min(1, Math.max(0, prev / (prev - diff))) : 0); // bord à moins d'un pixel près
      out.push(Math.max(0.01, cut - start)); start = cut; dark = now;
    }
    prev = diff;
  }
  out.push(n - 1 - start);
  return out;
}

/** Plusieurs lignes, à l'endroit, à l'envers, et un peu inclinées. */
export function readImage({ data, width, height }) {
  const line = new Float64Array(width);
  for (const slope of [0, 0.12, -0.12, 0.25, -0.25]) for (let k = 0; k < 13; k++) {
    const y0 = height * (0.5 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.065);
    for (let x = 0; x < width; x++) {
      const y = Math.min(height - 1, Math.max(0, Math.round(y0 + (x - width / 2) * slope))), i = (y * width + x) * 4;
      line[x] = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
    }
    const w = runs(line);
    const code = decode(w) || decode([...(w.length % 2 ? w : [...w, 0.01])].reverse());
    if (code) return code;
  }
  return null;
}
