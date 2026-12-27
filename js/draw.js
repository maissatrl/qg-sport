// Le mannequin animé et le corps : dessins originaux, repris de l'app.
import { DATA } from './core.js';
const C = { near: '#E3B7A5', far: '#B0877A', gear: '#7F919E', shoe: '#EAF1F5', strong: '#4FD1C0', light: '#2E8F8A', skin: '#3A4853', muscle: '#576977', hair: '#8A9CA9' };
const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : a + (b - a) * t);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function poseAt(m, time) {
  const f = m.frames, n = f.length;
  if (n < 2) return f[0];
  const order = [...f.keys()].concat(m.loops ? [0] : [...Array(n - 1).keys()].reverse());
  const p = (time / m.beat) % (order.length - 1), i = Math.floor(p), raw = p - i;
  const t = m.loops ? raw : Math.min(1, Math.max(0, (raw - 0.12) / 0.76)), e = m.loops ? t : t * t * (3 - 2 * t);
  const a = f[order[i]], b = f[order[i + 1]], out = {};
  for (const k in a) out[k] = mix(a[k], b[k], e);
  return out;
}
const polar = ([x, y], deg, l) => [x + Math.cos(deg * Math.PI / 180) * l, y + Math.sin(deg * Math.PI / 180) * l];
/** Articulation entre a et b, du côté indiqué, et extrémité ramenée à portée. */
function joint(a, b, l1, l2, hint) {
  let d = Math.max(0.001, Math.hypot(b[0] - a[0], b[1] - a[1]));
  const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.001), l1 + l2 - 0.001);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - along * along)), s = -u[1] * hint[0] + u[0] * hint[1] >= 0 ? 1 : -1;
  return [[a[0] + u[0] * along - u[1] * h * s, a[1] + u[1] * along + u[0] * h * s], [a[0] + u[0] * d, a[1] + u[1] * d]];
}

function paint(c, m, pose, w, h, dx = 0, top = C.strong) {
  const scale = Math.min(w / 1.3, h / 1.27);
  c.save(); c.translate(dx + w / 2, h / 2 + scale * 0.565); c.scale(scale, -scale); c.lineCap = c.lineJoin = 'round';
  const line = (p, width, color) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.lineWidth = width; c.strokeStyle = color; c.stroke(); };
  const disc = (p, r, color) => { c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fillStyle = color; c.fill(); };
  const { hip } = pose, shoulder = polar(hip, pose.torso, pose.back), gS = m.front ? 0.085 : 0, gH = m.front ? 0.045 : 0;
  const S = [[shoulder[0] + gS, shoulder[1]], [shoulder[0] - gS, shoulder[1]]], H = [[hip[0] + gH, hip[1]], [hip[0] - gH, hip[1]]];
  const arms = [0, 1].map(i => joint(S[i], pose.hands[i], 0.16, 0.15, pose.elbows[i])), legs = [0, 1].map(i => joint(H[i], pose.feet[i], pose.thigh, 0.24, pose.knees[i]));
  line([[-0.62, -0.012], [0.62, -0.012]], 0.012, C.gear + '80');
  for (const [kind, x, y, z] of m.props) {
    if (kind === 'bench') { line([[x, z], [y, z]], 0.045, C.gear); line([[x + 0.03, z], [x + 0.03, 0]], 0.022, C.gear); line([[y - 0.03, z], [y - 0.03, 0]], 0.022, C.gear); }
    else if (kind === 'wall') line([[x, 0], [x, 1.05]], 0.03, C.gear);
    else if (kind === 'backrest') { const o = polar([0, 0], pose.torso + 90, 0.07); line([[hip[0] + o[0], hip[1] + o[1]], [shoulder[0] + o[0], shoulder[1] + o[1]]], 0.04, C.gear); }
    else if (kind === 'cable') { line([[x, y], arms[0][1]], 0.01, C.gear); disc([x, y], 0.025, C.gear); }
    else if (kind === 'band') line([[x, y], arms[0][1]], 0.016, C.light);
    else if (kind === 'cableToFoot') { line([[x, y], legs[0][1]], 0.01, C.gear); disc([x, y], 0.025, C.gear); }
    else if (kind === 'cables') [0.56, -0.56].forEach((s, i) => { line([[s, 0.95], arms[i][1]], 0.01, C.gear); disc([s, 0.95], 0.025, C.gear); });
    else if (kind === 'slope') line([[-0.42, -0.03], [0.42, 0.07]], 0.035, C.gear);
    else if (kind === 'pedals') { disc([0.06, 0.22], 0.1, C.gear + '99'); line([[hip[0] - 0.06, hip[1] - 0.05], [hip[0] + 0.06, hip[1] - 0.05]], 0.04, C.gear); line([[-0.07, 0.48], [0.06, 0.22], [0.26, 0.6]], 0.022, C.gear); }
    else if (kind === 'highBar') line([[-0.2, 1.04], [0.24, 1.04]], 0.022, C.gear);
    else if (kind === 'rope') { const y2 = pose.feet[0][1] > 0.06 ? -0.12 : 1.42; c.beginPath(); c.moveTo(...arms[0][1]); c.bezierCurveTo(0.36, y2, -0.36, y2, ...arms[1][1]); c.lineWidth = 0.012; c.strokeStyle = C.gear; c.stroke(); }
  }
  const leg = (i, color) => {
    line([H[i], ...legs[i]], 0.072, color);
    const f = legs[i][1];
    if (m.front) line([f, [f[0] + (i ? -0.03 : 0.03), f[1] - 0.01]], 0.045, C.shoe); else line([f, polar(f, pose.toes[i], 0.075)], 0.042, C.shoe);
  };
  const arm = (i, color) => line([S[i], ...arms[i]], 0.052, color);
  if (m.front) { leg(1, C.near); leg(0, C.near); line([S[0], S[1], H[1], H[0], S[0]], 0.075, top); c.fillStyle = top; c.fill(); }
  else { arm(1, C.far); leg(1, C.far); leg(0, C.near); line([hip, shoulder], 0.115, top); }
  line([shoulder, polar(shoulder, pose.head, 0.07)], 0.045, C.near);
  disc(polar(shoulder, pose.head, 0.145), 0.062, C.near);
  if (m.front) arm(1, C.near);
  arm(0, C.near);
  const bell = p => { line([[p[0] - 0.045, p[1]], [p[0] + 0.045, p[1]]], 0.02, C.shoe); for (const s of [-0.045, 0.045]) line([[p[0] + s, p[1] - 0.025], [p[0] + s, p[1] + 0.025]], 0.032, C.shoe); };
  const bar = p => { disc(p, 0.075, C.shoe); disc(p, 0.02, C.gear); };
  for (const [kind] of m.props) {
    if (kind === 'dumbbells') { bell(arms[0][1]); if (m.front) bell(arms[1][1]); }
    else if (kind === 'barbell') bar(arms[0][1]);
    else if (kind === 'barAtShoulders') bar([shoulder[0] - 0.03, shoulder[1] + 0.04]);
    else if (kind === 'barAtHip') bar([hip[0] + 0.01, hip[1] + 0.09]);
    else if (kind === 'plate') { const a = polar(legs[0][1], 130, 0.13), b = polar(legs[0][1], -50, 0.13); line([[a[0] + 0.035, a[1] + 0.03], [b[0] + 0.035, b[1] + 0.03]], 0.035, C.gear); }
  }
  c.restore();
}

const live = new Map();
let loop = 0;
function draw(canvas, m, time) {
  const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(3, devicePixelRatio || 1);
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
  const c = canvas.getContext('2d'), top = canvas.classList.contains('sur-vert') ? '#10232A' : C.strong; // haut foncé sur fond turquoise
  c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h);
  // « Réduire les animations » : départ et arrivée côte à côte.
  if (time === null && m.frames.length > 1) { paint(c, m, m.frames[0], w / 2, h, 0, top); paint(c, m, m.frames[1], w / 2, h, w / 2, top); } else paint(c, m, time === null ? m.frames[0] : poseAt(m, time), w, h, 0, top);
}
function tick(now) {
  for (const [canvas, m] of live) if (canvas.isConnected) draw(canvas, m, calm.matches ? null : now / 1000); else live.delete(canvas);
  loop = live.size ? requestAnimationFrame(tick) : 0;
}
/** Mouvement d'un exercice. `still` : image fixe à la moitié du mouvement. */
export function motionFigure(m, still = false, cls = '') {
  const canvas = document.createElement('canvas');
  canvas.className = 'motion ' + cls; canvas.setAttribute('aria-hidden', 'true');
  requestAnimationFrame(() => {
    if (still) { const once = new ResizeObserver(() => { if (canvas.clientWidth) { draw(canvas, m, m.beat); once.disconnect(); } }); once.observe(canvas); }
    else { live.set(canvas, m); draw(canvas, m, calm.matches ? null : performance.now() / 1000); loop ||= requestAnimationFrame(tick); }
  });
  return canvas;
}

// Corps : repère de 150 x 500, une moitié décrite, l'autre en reflet.
const STOPS = {
  male: [[0, 1], [70, 1.08], [95, 1.13], [130, 1.1], [175, 1.06], [230, 1], [300, 1.02], [385, 1.04], [500, 1]],
  female: [[0, 1], [70, 0.86], [95, 0.88], [130, 0.88], [172, 0.82], [232, 1.06], [270, 1.04], [330, 0.96], [385, 0.92], [500, 0.92]],
};
function widthAt(y, sex) {
  const s = STOPS[sex];
  for (let i = 1; i < s.length; i++) if (y <= s[i][0]) { const t = (y - s[i - 1][0]) / (s[i][0] - s[i - 1][0]); return s[i - 1][1] + (s[i][1] - s[i - 1][1]) * t * t * (3 - 2 * t); }
  return 1;
}
function smooth(p, k = 0.16) {
  const n = p.length, f = v => v.toFixed(2);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += `C${f(b[0] + (c[0] - a[0]) * k)} ${f(b[1] + (c[1] - a[1]) * k)} ${f(c[0] - (e[0] - b[0]) * k)} ${f(c[1] - (e[1] - b[1]) * k)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + 'Z';
}
const shape = (pts, sex, side) => smooth(pts.map(([x, y]) => [x * widthAt(y, sex) * side, y]));
const cache = {};
const pathsFor = sex => (cache[sex] ||= (() => {
  const right = DATA.body.trunk.map(([x, y]) => [x * widthAt(y, sex), y]);
  const all = list => list.map(([z, pts]) => ({ zone: z, d: [shape(pts, sex, -1), shape(pts, sex, 1)] }));
  return { trunk: smooth([...right, ...right.toReversed().map(([x, y]) => [-x, y])]), arms: [shape(DATA.body.arm, sex, -1), shape(DATA.body.arm, sex, 1)], front: all(DATA.body.front), back: all(DATA.body.back) };
})());
let clip = 0;
export function bodySVG(sex, back, strong = [], light = []) {
  const p = pathsFor(sex), id = 'tete' + ++clip, path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  return `<svg viewBox="-75 0 150 500" aria-hidden="true">${sex === 'female' ? `<ellipse cx="0" cy="7.5" rx="9" ry="7.5" fill="${C.hair}"/>` : ''}`
    + p.arms.map(d => path(d, C.skin)).join('') + path(p.trunk, C.skin) + `<ellipse cx="0" cy="31.5" rx="15.5" ry="21.5" fill="${C.skin}"/>`
    + `<clipPath id="${id}"><rect x="-30" y="0" width="60" height="${back ? (sex === 'female' ? 48 : 42) : 23}"/></clipPath><ellipse cx="0" cy="31.5" rx="16.7" ry="22.7" fill="${C.hair}" clip-path="url(#${id})"/>`
    + (back ? p.back : p.front).map(s => s.d.map(d => path(d, strong.includes(s.zone) ? C.strong : light.includes(s.zone) ? C.light : C.muscle)).join('')).join('') + '</svg>';
}
/** Un muscle se voit-il de ce côté du corps ? */
export const visible = (zone, back) => (back ? DATA.body.back : DATA.body.front).some(([z]) => z === zone);
let probe;
/** Muscle touché, avec une tolérance autour des petites zones. */
export function zoneAt(x, y, back, sex) {
  probe ||= document.createElement('canvas').getContext('2d');
  const list = back ? pathsFor(sex).back : pathsFor(sex).front, px = Math.abs(x);
  for (const s of list) s.p2d ||= new Path2D(s.d[1]);
  for (let r = 0; r <= 14; r += 3.5) for (const s of list) for (let k = 0; k < (r ? 8 : 1); k++)
    if (probe.isPointInPath(s.p2d, px + r * Math.cos(k * Math.PI / 4), y + r * Math.sin(k * Math.PI / 4))) return s.zone;
  return null;
}
