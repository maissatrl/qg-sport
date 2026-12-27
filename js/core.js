// Calculs, sans affichage. Repris de l'app iPhone : mêmes règles, mêmes noms dans les données.
import DATA from './data.js';
import ajouter from './doux.js';
import nouveaux from './nouveaux.js';
nouveaux(DATA); ajouter(DATA);
/** Même numéro que dans sw.js, affiché dans Profil. */
export const VERSION = '7';
export { DATA };

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c =>
  (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16))).toUpperCase();
export const norm = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const num = text => {
  const t = String(text ?? '').trim().replace(/,/g, '.');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const v = Number(t);
  return v < 100000 ? v : null;
};
export const pos = text => { const v = num(text); return v > 0 ? v : null; };
export const plain = v => v.toLocaleString('fr-FR', { useGrouping: false, maximumFractionDigits: 6 });
export const short = v => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
export const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const unclock = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
export const lengthText = t => { const h = Math.floor(t / 60), m = t % 60; return !h ? `${m} min` : !m ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`; };

// Un jour est stocké sous la forme "2026-12-26".
const date = d => { const [y, m, j] = d.split('-').map(Number); return new Date(y, m - 1, j, 12); };
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const Day = {
  date, key,
  get today() { return key(new Date()); },
  shift(d, n) { const x = date(d); x.setDate(x.getDate() + n); return key(x); },
  weekday: d => (date(d).getDay() + 6) % 7,
  week(d) { const m = Day.shift(d, -Day.weekday(d)); return Array.from({ length: 7 }, (_, i) => Day.shift(m, i)); },
  text: (d, o = { day: 'numeric', month: 'long' }) => date(d).toLocaleDateString('fr-FR', o),
  long: d => Day.text(d, { weekday: 'long', day: 'numeric', month: 'long' }),
  letter: d => 'LMMJVSD'[Day.weekday(d)],
  relative(d) {
    const t = Day.today;
    return d === t ? 'aujourd’hui' : d === Day.shift(t, 1) ? 'demain' : Day.text(d, { weekday: 'long', day: 'numeric', month: 'long' });
  },
};
export const nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

// Profil : Mifflin-St Jeor, déficit de 300 kcal seulement pour un adulte dont l'objectif reste dans la zone saine.
export function target(p) {
  const manual = p.manualKcal ?? null;
  if (!(p.age > 0 && p.height > 0 && p.weight > 0)) return manual === null ? null : { kcal: manual, protein: 0, need: null, goalTooLow: false, note: null };
  const basal = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  const need = basal * p.activity, meters = p.height / 100, hasGoal = p.goal != null;
  const goalTooLow = hasGoal && p.goal / (meters * meters) < 18.5;
  const adult = p.age >= 18, bmi = p.weight / (meters * meters);
  let delta = 0, note = null, perKilo = 1.6, weight = p.weight;
  if (!p.but) delta = hasGoal && p.goal < p.weight && !goalTooLow && adult ? -300 : 0; // règle de l'app iPhone
  else {
    perKilo = { perdre: 1.6, forme: 1.4 }[p.but] ?? 1.8;
    weight = Math.min(weight, 27 * meters * meters); // les protéines ne suivent pas tout le poids quand il est élevé
    const less = p.but === 'perdre' || p.but === 'recomp';
    if (!adult && p.but !== 'forme') note = 'Avant 18 ans, je garde les calories dont ton corps a besoin pour grandir. Parles-en à un médecin pour aller plus loin.';
    else if (p.but === 'perdre' && goalTooLow) note = 'Ce poids objectif est sous la zone considérée comme saine, donc je ne baisse pas les calories. Parles-en à un médecin.';
    else if (less && bmi < 20) note = 'Ton poids est déjà plutôt bas pour ta taille, donc je ne baisse pas les calories. Un médecin peut te conseiller.';
    else if (p.but === 'perdre' && hasGoal && p.goal >= p.weight) note = 'Ton poids objectif n’est pas plus bas que ton poids actuel, donc je ne baisse pas les calories.';
    else delta = { perdre: -300, recomp: -150, muscle: 200, masse: 400 }[p.but] ?? 0;
  }
  if (manual !== null && manual < basal) note = 'C’est moins que ce que ton corps dépense au repos. Parles-en à un médecin avant de descendre si bas.';
  return { kcal: manual ?? Math.round(Math.max(basal, need + delta) / 10) * 10, protein: Math.round(weight * perKilo), need: Math.round(need), goalTooLow: goalTooLow && (!p.but || p.but === 'perdre'), note };
}

/** Niveau d'activité pour un nombre de séances par semaine. Les séances douces au-delà de 5 n'ajoutent rien. */
export const activite = n => (n < 2 ? 1.3 : n < 4 ? 1.45 : 1.6);
/** Lipides et glucides en grammes : 30 % des calories en lipides, le reste en glucides. */
export function macros(t) {
  if (!t?.protein) return null;
  const five = v => Math.max(0, Math.round(v / 5) * 5), fat = t.kcal * 0.3;
  return { lipides: five(fat / 9), glucides: five((t.kcal - fat - t.protein * 4) / 4) };
}
/** IMC, pour un adulte seulement. */
export const imc = p => (p.age >= 18 && p.height > 0 && p.weight > 0 ? p.weight / (p.height / 100) ** 2 : null);

// Horaires et créneaux libres
export const KINDS = { travail: 'Travail', cours: 'Cours', autre: 'Pas libre' };
export const commitmentTitle = c => (c.name || '').trim() || KINDS[c.kind];
function commitmentOccurs(c, day) {
  if (!c.weekdays.includes(Day.weekday(day)) || (c.skipped || []).includes(day)) return false;
  const m = Day.shift(day, -Day.weekday(day));
  return c.weekly ? m >= c.monday : m === c.monday;
}
export function busyOn(commitments, day) {
  const before = Day.shift(day, -1), parts = [];
  for (const c of commitments) {
    const night = c.end < c.start;
    if (night && c.end > 0 && commitmentOccurs(c, before)) parts.push({ commitment: c, day: before, start: 0, end: c.end });
    if (commitmentOccurs(c, day)) parts.push({ commitment: c, day, start: c.start, end: night ? 1440 : c.end });
  }
  return parts.sort((a, b) => a.start - b.start);
}
const up = m => Math.floor((m + 14) / 15) * 15;
/** Un début possible par trou de la journée, avec 30 min de marge autour du travail ou des cours si ça tient. */
export function proposals(busy, duration, earliest = 360, latest = 1320, margin = 30) {
  const gaps = [];
  let cursor = earliest, afterBusy = false;
  for (const [a, b] of [...busy].sort((x, y) => x[0] - y[0])) {
    if (!(b > earliest && a < latest)) continue;
    if (a > cursor) gaps.push([cursor, a, afterBusy, true]);
    if (b >= cursor) { cursor = b; afterBusy = true; }
  }
  if (cursor < latest) gaps.push([cursor, latest, afterBusy, false]);
  return gaps.flatMap(([a, b, after, before]) => {
    const low = up(a + (after ? margin : 0)), high = b - (before ? margin : 0);
    if (high - low >= duration) return [before && !after ? Math.floor((high - duration) / 15) * 15 : low];
    const tight = up(a);
    return b - tight >= duration ? [tight] : [];
  });
}
export const overlaps = (a, b, c, d) => a < d && c < b;
export function bestStart(busy, duration, wanted = 1080, margin = 30) {
  if (!busy.some(([a, b]) => b > a && overlaps(a, b, wanted, wanted + duration))) return wanted;
  let best = null;
  for (const p of proposals(busy, duration, 360, 1320, margin)) if (best === null || Math.abs(p - wanted) < Math.abs(best - wanted)) best = p;
  return best ?? wanted;
}

// Exercices d'une séance : une ligne de texte par exercice, « Squat 3 x 10, 20 kg ».
export function lineOf(text) {
  const t = text.trim(), m = t.match(/^(.+?)\s+(\d{1,2})\s*[x×]\s*([^,]+?)(?:,\s*(\d+(?:[.,]\d+)?)\s*kg)?$/);
  return m ? { name: m[1], sets: Number(m[2]), reps: m[3], kg: m[4] ? num(m[4]) : null } : { name: t, sets: null, reps: '', kg: null };
}
export const detail = l => (l.sets === null || !l.reps ? '' : `${l.sets} x ${l.reps}${l.kg != null ? `, ${plain(l.kg)} kg` : ''}`);
export const lineText = l => (detail(l) ? `${l.name} ${detail(l)}` : l.name);
export const parseLines = text => (text || '').split(/\r?\n/).map(lineOf).filter(l => l.name);
export const joinLines = lines => lines.map(lineText).join('\n');
export function secondsOf(l) {
  const m = l.reps.match(/^(\d+)\s*(secondes?|sec|s|minutes?|min|mn)\b/);
  if (!m || !(Number(m[1]) > 0)) return null;
  return m[2].startsWith('m') ? Number(m[1]) * 60 : Number(m[1]);
}
export const twoSides = l => l.reps.includes('par ');
export const countOf = l => { if (secondsOf(l) !== null) return null; const m = l.reps.match(/^\d+/); return m ? Number(m[0]) : null; };
export const withCount = (l, n) => ({ ...l, reps: l.reps.replace(/^\d*/, String(n)) });

/** Déroulé d'une séance : où on en est, et ce qui a vraiment été fait. */
export class Run {
  constructor(text) {
    this.lines = parseLines(text);
    this.done = this.lines.map(() => 0);
    this.skipped = new Set();
    this.index = 0;
    this.finished = !this.lines.length;
  }
  /** Reprend un déroulé gardé en mémoire. */
  static reprise({ lines, done, skipped, index }) {
    const r = new Run('');
    Object.assign(r, { lines, done, skipped: new Set(skipped), index });
    r.finished = lines.every((_, i) => r.complete(i) || r.skipped.has(i));
    return r;
  }
  total(i) { return Math.max(1, this.lines[i].sets ?? 1); }
  complete(i) { return this.done[i] >= this.total(i); }
  get current() { return this.lines[this.index]; }
  get setNumber() { return Math.min(this.done[this.index] + 1, this.total(this.index)); }
  get sets() { return this.done.reduce((a, b) => a + b, 0); }
  get progress() { const all = this.lines.reduce((s, _, i) => s + this.total(i), 0); return all ? this.sets / all : 1; }
  completeSet() {
    this.done[this.index] = Math.min(this.total(this.index), this.done[this.index] + 1);
    if (this.complete(this.index)) this.advance();
  }
  skip() { this.skipped.add(this.index); this.advance(); }
  go(i) {
    if (!(i >= 0 && i < this.lines.length) || this.complete(i)) return;
    this.skipped.delete(i); this.index = i; this.finished = false;
  }
  advance() {
    const all = this.lines.map((_, i) => i), order = [...all.slice(this.index + 1), ...all.slice(0, this.index + 1)];
    const next = order.find(i => !this.complete(i) && !this.skipped.has(i));
    if (next === undefined) this.finished = true; else this.index = next;
  }
  get doneText() { return joinLines(this.lines.flatMap((l, i) => (this.done[i] ? [l.sets !== null ? { ...l, sets: this.done[i] } : l] : []))); }
  get planText() { return joinLines(this.lines); }
}

// Bibliothèque
export const MUSCLES = DATA.muscles, ZONES = DATA.zones;
export const zoneTitle = z => ZONES.find(x => x[0] === z)[1];
export const library = DATA.exercises, tutorial = name => DATA.tutorials[name], motionOf = name => DATA.motions[name];
export const lineFor = e => ({ name: e.name, sets: e.sets, reps: e.reps, kg: null });
export const sessionText = s => joinLines(s.exercises.map(n => lineFor(library.find(e => e.name === n))));
export function exercisesFor(zone, place) {
  const list = library.filter(e => !['cardio', 'souplesse', 'echauffement'].includes(e.muscle) && tutorial(e.name)?.main.includes(zone));
  const gym = list.filter(e => tutorial(e.name).gymOnly), home = list.filter(e => !tutorial(e.name).gymOnly);
  return place === 'maison' ? home : [...gym, ...home];
}
/** `tour` : semaine en cours, pour ne pas proposer toujours les mêmes exercices. */
export const tourner = (list, tour) => { const k = list.length > 3 ? tour * 2 : 0; return [...list.slice(k), ...list.slice(0, k)]; };
export function suggestion(zones, place, ok = () => true, tour = 0) {
  const per = zones.length === 1 ? 4 : zones.length < 4 ? 2 : 1, picked = [];
  for (const z of zones) {
    const already = picked.filter(e => tutorial(e.name).main.includes(z)).length;
    picked.push(...tourner(exercisesFor(z, place).filter(e => ok(e.name, place)), tour).filter(e => !picked.includes(e)).slice(0, Math.max(0, per - already)));
  }
  return picked;
}

// Recherche d'aliments
const IGNORED = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'au', 'aux', 'et', 'ou', 'en', 'un', 'une', 'avec', 'sans', 'sur', 'pour']);
export const words = text => norm(text.replace(/œ/gi, 'oe')).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  .map(w => (w.length > 3 && /[sx]$/.test(w) ? w.slice(0, -1) : w)).filter(w => w.length > 1 && !IGNORED.has(w));
export const entriesOf = foods => foods.map(food => ({ food, words: words(food.name) }));
export const builtIn = DATA.foods.map(([name, kcal, protein]) => ({ name, kcal, protein }));
export const parseCiqual = text => entriesOf(text.split('\n').flatMap(row => {
  const c = row.split('\t');
  return c.length === 4 ? [{ name: c[0], kcal: Number(c[1]), protein: Number(c[2]) }] : [];
}));
export function searchFoods(query, entries, limit = 60) {
  const wanted = words(query);
  if (!wanted.length) return [];
  return entries.flatMap(e => (wanted.every(w => e.words.some(x => x.startsWith(w)))
    ? [[e.food, e.words.length + (e.words[0]?.startsWith(wanted[0]) ? 0 : 10)]] : []))
    .sort((a, b) => a[1] - b[1]).slice(0, limit).map(x => x[0]);
}
export const portionOf = (food, grams) => ({ name: food.name, grams, kcal: Math.round(food.kcal * grams / 100), protein: Math.round(food.protein * grams / 10) / 10 });

// Codes-barres : EAN-8, UPC-A, EAN-13 ou GTIN-14, clé de contrôle comprise.
export function validCode(code) {
  if (!/^\d+$/.test(code) || ![8, 12, 13, 14].includes(code.length)) return false;
  return [...code].reverse().reduce((s, c, i) => s + Number(c) * (i % 2 ? 3 : 1), 0) % 10 === 0;
}
const plausible = (v, max) => { const n = v == null || v === '' ? NaN : Number(v); return n >= 0 && n <= max ? Math.round(n * 10) / 10 : null; };
export function parseProduct(answer, code) {
  const p = answer?.product;
  if (!p) return { barcode: code, name: '', found: false };
  const title = p.product_name_fr || p.product_name || '', brand = (p.brands || '').split(',')[0].trim(), n = p.nutriments || {};
  const name = !brand || norm(title).includes(norm(brand)) ? title : title ? `${title}, ${brand}` : brand;
  const kcal = n['energy-kcal_100g'] ?? (n.energy_100g != null ? Number(n.energy_100g) / 4.184 : null);
  return { barcode: code, name, kcal: plausible(kcal, 900), protein: plausible(n.proteins_100g, 100), serving: plausible(p.serving_quantity, 2000) || null, found: true };
}
export async function fetchProduct(code) {
  // Un EAN-13 en 2… est propre à chaque magasin : aucune base ne peut l'identifier.
  if (code.length === 13 && code[0] === '2') return { barcode: code, name: '', found: false };
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}?lc=fr&fields=product_name,product_name_fr,brands,serving_quantity,nutriments`, { signal: AbortSignal.timeout(12000) });
  if (r.status === 404) return { barcode: code, name: '', found: false };
  if (!r.ok) throw new Error('réseau');
  return parseProduct(await r.json(), code);
}
