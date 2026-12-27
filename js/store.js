// Données de la personne, gardées sur l'appareil au même format que l'app iPhone.
import { PLATS, INGREDIENTS, SANS } from './plats.js';
import { renommer } from './nouveaux.js';
import { Day, uid, activite, busyOn, library, builtIn, parseLines, detail, norm } from './core.js';
const KEY = 'qg-sport', PREFS = 'qg-sport-reglages';
const empty = () => ({ entries: [], foods: [], favorites: [], water: {}, workouts: [], bubbles: [], logs: [], weighIns: [], commitments: [], exercises: [], profile: { sex: 'female', activity: 1.45 } });
const LISTS = ['entries', 'foods', 'favorites', 'workouts', 'bubbles', 'logs', 'weighIns', 'commitments', 'exercises'];

const day = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && Day.shift(d, 0) === d;
const n = (v, a = 0, b = 1e5) => typeof v === 'number' && v >= a && v <= b, s = v => typeof v === 'string';
const portion = p => p && s(p.name) && n(p.grams) && n(p.kcal) && n(p.protein);
const COLORS = ['rose', 'lilac', 'mint', 'peach', 'sky', 'yellow'];
const RULES = {
  entries: x => s(x.id) && day(x.day) && [0, 1, 2, 3].includes(x.meal) && portion(x.portion),
  foods: x => s(x.id) && s(x.name) && n(x.kcal) && n(x.protein),
  favorites: x => s(x.id) && s(x.name) && Array.isArray(x.items) && x.items.every(portion),
  workouts: x => s(x.id) && s(x.name) && day(x.day) && n(x.start, 0, 1439) && n(x.duration, 1, 1440) && Array.isArray(x.done) && x.done.every(day) && COLORS.includes(x.color) && s(x.exercises) && (x.fin == null || day(x.fin)) && (x.skipped == null || (Array.isArray(x.skipped) && x.skipped.every(day))) && (x.autre == null || s(x.autre)),
  bubbles: x => s(x.id) && s(x.name) && n(x.duration, 1, 1440) && COLORS.includes(x.color) && s(x.exercises),
  logs: x => s(x.workout) && day(x.day) && s(x.name) && s(x.exercises),
  weighIns: x => day(x.day) && n(x.kg, 0.1),
  commitments: x => s(x.id) && ['travail', 'cours', 'autre'].includes(x.kind) && day(x.monday) && Array.isArray(x.weekdays) && n(x.start, 0, 1440) && n(x.end, 0, 1440) && (!x.skipped || Array.isArray(x.skipped)),
  exercises: x => s(x.name) && s(x.muscle) && n(x.sets, 1, 99) && s(x.reps),
};
/** Vérifie un fichier avant de le garder. Lève une erreur s'il ne vient pas de QG Sport. */
export function clean(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !raw.profile || typeof raw.profile !== 'object') throw new Error('format');
  const d = empty();
  for (const k of LISTS) {
    if (raw[k] == null) continue;
    if (!Array.isArray(raw[k]) || !raw[k].every(x => x && typeof x === 'object' && RULES[k](x))) throw new Error('format');
    d[k] = raw[k];
  }
  for (const x of [...d.workouts, ...d.bubbles, ...d.logs]) for (const k of ['exercises', 'autre']) if (s(x[k])) x[k] = renommer(x[k]);
  for (const [k, v] of Object.entries(raw.water || {})) if (day(k) && n(v, 0, 99)) d.water[k] = v;
  const p = raw.profile;
  d.profile = { sex: p.sex === 'male' ? 'male' : 'female', activity: n(p.activity, 1, 3) ? p.activity : 1.45 };
  for (const k of ['age', 'height', 'weight', 'goal', 'manualKcal']) if (n(p[k], 0.1)) d.profile[k] = p[k];
  // Plats et courses : propres au site, absents des données de l'app iPhone.
  const but = p.but ?? raw.plats?.but, sans = raw.sans ?? raw.plats?.sans;
  if (['perdre', 'recomp', 'muscle', 'masse', 'forme'].includes(but)) d.profile.but = but;
  // seances : rythme visé ; actuel : rythme de départ ; niveau : rythme du programme en cours, depuis le jour « palier ».
  for (const [k, low] of [['seances', 1], ['actuel', 0], ['niveau', 1]]) if (Number.isInteger(p[k]) && n(p[k], low, 7)) d.profile[k] = p[k];
  if (typeof p.debutant === 'boolean') d.profile.debutant = p.debutant;
  if (Array.isArray(p.materiel)) d.profile.materiel = ['halteres', 'elastique', 'corde'].filter(k => p.materiel.includes(k));
  if (p.perso === true) d.profile.perso = true;
  if (day(p.palier)) d.profile.palier = p.palier;
  if (['maison', 'salle', 'deux'].includes(p.lieux)) d.profile.lieux = p.lieux;
  if (Array.isArray(sans)) d.sans = SANS.map(x => x[0]).filter(k => sans.includes(k));
  const c = raw.courses;
  if (c && typeof c === 'object') d.courses = {
    // { n : personnes, f : taille de ta part }
    plats: Object.fromEntries(PLATS.flatMap(x => { const v = c.plats?.[x.id], w = Number.isInteger(v) ? { n: v, f: 1 } : v; return w && Number.isInteger(w.n) && n(w.n, 1, 8) && n(w.f, 0.5, 2) ? [[x.id, { n: w.n, f: w.f }]] : []; })),
    coches: Object.fromEntries(Object.keys(INGREDIENTS).filter(k => n(c.coches?.[k], 0, 1e6)).map(k => [k, c.coches[k]])),
    extras: (Array.isArray(c.extras) ? c.extras : []).filter(e => e && s(e.id) && s(e.name)).map(e => ({ id: e.id, name: e.name, done: !!e.done })),
  };
  return d;
}

const listeners = new Set();
export const store = {
  data: empty(), prefs: { lieu: 'maison', repos: 60, semaine: true, prenom: '', objectif: 3, bienvenue: false },
  problem: null,
  load() {
    let text = null;
    try { text = localStorage.getItem(KEY); Object.assign(this.prefs, JSON.parse(localStorage.getItem(PREFS) || '{}')); } catch { this.problem = 'Le navigateur bloque l’enregistrement. Quitte la navigation privée pour garder tes données.'; }
    if (!text) return;
    try { this.data = clean(JSON.parse(text)); if (!this.prefs.poidsSuivi && this.data.profile.weight) this.suivrePoids(); this.pref('poidsSuivi', true); } catch {
      // On met les données illisibles de côté au lieu de les écraser.
      try { localStorage.setItem(`${KEY}-illisible-${Date.now()}`, text); } catch { /* plus de place */ }
      this.problem = 'Tes données n’ont pas pu être lues. Une copie a été conservée.';
    }
  },
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); this.problem = null; } catch { this.problem = 'La dernière modification n’a pas été enregistrée.'; }
    listeners.forEach(f => f());
  },
  pref(k, v) { this.prefs[k] = v; try { localStorage.setItem(PREFS, JSON.stringify(this.prefs)); } catch { /* sans gravité */ } },
  onChange(f) { listeners.add(f); },
  replace(raw) { this.data = clean(raw); this.save(); },
  /** Séances cochées ces 14 derniers jours. */
  get faites() { let t = 0; for (let i = 0; i < 14; i++) { const d = Day.shift(Day.today, -i); t += this.workouts(d).filter(w => w.done.includes(d)).length; } return t; },
  /** Séances par semaine en ce moment : ce qui est noté, sans descendre sous ce que la personne a déclaré. */
  get rythme() { return Math.min(7, Math.max(this.data.profile.actuel ?? 0, Math.floor(this.faites / 2))); },
  /** Profil pour les calculs : l'activité suit le rythme réel, pas celui qu'on vise. */
  get profil() { const p = this.data.profile; return p.actuel == null ? p : { ...p, activity: activite(this.rythme) }; },
  get sex() { return this.data.profile.sex; },

  put(list, item) { const i = this.data[list].findIndex(x => x.id === item.id); if (i < 0) this.data[list].push(item); else this.data[list][i] = item; this.save(); },
  drop(list, id) { this.data[list] = this.data[list].filter(x => x.id !== id); this.save(); },

  // Repas
  entries(d, meal) { return this.data.entries.filter(e => e.day === d && (meal === undefined || e.meal === meal)); },
  eaten(d) { return this.entries(d).reduce((t, e) => ({ kcal: t.kcal + e.portion.kcal, protein: t.protein + e.portion.protein }), { kcal: 0, protein: 0 }); },
  addMeal(portions, d, meal) { this.data.entries.push(...portions.map(portion => ({ id: uid(), day: d, meal, portion }))); this.save(); },
  get recents() { const seen = new Set(); return this.data.entries.toReversed().map(e => e.portion).filter(p => !seen.has(p.name) && seen.add(p.name)).slice(0, 6); },
  get foods() { return [...this.data.foods, ...builtIn].sort((a, b) => a.name.localeCompare(b.name, 'fr')); },

  // Sport
  workouts(d) { return this.data.workouts.filter(w => (w.weekly ? d >= w.day && !(w.fin && d >= w.fin) && Day.weekday(d) === Day.weekday(w.day) && !w.skipped?.includes(d) : d === w.day)).sort((a, b) => a.start - b.start); },
  /** Semaine de l'autre version ? `exercises` sert la semaine de `w.day`, `autre` la suivante, puis on recommence. */
  alterne(w, d, debut = w.day) { return !!w.weekly && typeof w.autre === 'string' && Math.round((Date.parse(d) - Date.parse(debut)) / 6048e5) % 2 !== 0; },
  /** Copie de la séance telle qu'elle est ce jour-là : `exercises` contient la bonne version. */
  vue(w, d) { const c = structuredClone(w); if (this.alterne(w, d)) [c.exercises, c.autre] = [w.autre, w.exercises]; return c; },
  /** Déplace la séance du jour `from`. Répétée : seulement cette fois, ou (`all`) cette semaine et les suivantes. Le passé ne bouge pas. */
  moveWorkout(w, from, to, start, all = false) {
    const list = this.data.workouts, gap = d => Day.shift(d, Math.round((Date.parse(to) - Date.parse(from)) / 864e5));
    const logs = (id, test) => { for (const l of this.data.logs) if (l.workout === w.id && test(l.day)) Object.assign(l, { workout: id, day: gap(l.day) }); };
    if (w.plan) this.data.profile.perso = true;
    if (!w.weekly || (all && from === w.day)) {
      logs(w.id, () => true);
      Object.assign(w, { day: to, start, done: w.done.map(gap) });
      if (w.skipped) w.skipped = w.skipped.map(gap);
    } else if (all) {
      const next = { ...this.vue(w, from), id: uid(), day: to, start, done: w.done.filter(d => d >= from).map(gap), skipped: (w.skipped || []).filter(d => d >= from).map(gap) };
      logs(next.id, d => d >= from);
      w.done = w.done.filter(d => d < from); w.fin = from; list.push(next);
    } else {
      const once = { ...this.vue(w, from), id: uid(), day: to, start, weekly: false, plan: false, done: w.done.includes(from) ? [to] : [] };
      delete once.skipped; delete once.fin; delete once.autre;
      logs(once.id, d => d === from);
      w.done = w.done.filter(d => d !== from); w.skipped = [...(w.skipped || []), from]; list.push(once);
    }
    this.save();
  },
  busy(d) { return busyOn(this.data.commitments, d); },
  /** Heure préférée. Une demi-heure reste libre avant et après chaque horaire pris, voir `occupied`. */
  get heure() { return this.prefs.heure ?? 1080; },
  occupied(d, except) { const t = 30; return [...this.busy(d).map(b => [Math.max(0, b.start - t), Math.min(1440, b.end + t)]), ...this.workouts(d).filter(w => (except instanceof Set ? !except.has(w.id) : w.id !== except)).map(w => [w.start, w.start + w.duration])]; },
  setLog(log, workout, d) { this.data.logs = this.data.logs.filter(l => !(l.workout === workout && l.day === d)); if (log) this.data.logs.push(log); },
  lastLog(name, before) { return this.data.logs.filter(l => l.name === name && l.day < before).sort((a, b) => (a.day < b.day ? 1 : -1))[0]; },
  exercise(name) { return [...this.data.exercises, ...library].find(e => e.name === name); },
  lastDetail(name) {
    for (const log of this.data.logs.toSorted((a, b) => (a.day < b.day ? 1 : -1))) {
      const l = parseLines(log.exercises).find(x => x.name === name);
      if (l && detail(l)) return `${detail(l)}, le ${Day.text(log.day)}`;
    }
    return null;
  },
  weekCount(week) {
    let done = 0, planned = 0;
    for (const d of week) for (const w of this.workouts(d)) { planned++; if (w.done.includes(d)) done++; }
    return { done, planned };
  },
  /** Semaines d'affilée avec au moins une séance faite. La semaine en cours ne casse rien. */
  get streak() {
    let d = Day.today, count = 0;
    if (this.weekCount(Day.week(d)).done) count++;
    for (d = Day.shift(d, -7); this.weekCount(Day.week(d)).done; d = Day.shift(d, -7)) count++;
    return count;
  },
  /**
   * Enregistre une séance. `original` : version d'avant (ou null), `from` : jour où elle a été ouverte, `day` : jour choisi,
   * `doneText` : ce qui a vraiment été fait, au sortir de l'entraînement.
   */
  saveWorkout(draft, { original = null, from, day: to, isDone, doneText = null, kcal = null }) {
    const w = structuredClone(draft);
    w.name = w.name.trim() || 'Séance';
    w.start = Math.min(w.start, 1425);
    w.duration = Math.min(w.duration, 1440 - w.start);
    w.day = w.weekly && original?.weekly && to === from ? original.day : to;
    if (w.fin && w.day >= w.fin) delete w.fin;
    w.done = w.done.filter(d => d !== from && d !== to);
    if (isDone) w.done.push(to);
    // Ce qui a été réglé vaut pour la version de ce jour-là : on la remet à sa place.
    if (!w.weekly) delete w.autre;
    else if (w.day !== to && this.alterne(w, to)) [w.exercises, w.autre] = [w.autre, w.exercises];
    const i = this.data.workouts.findIndex(x => x.id === w.id);
    if (i < 0) this.data.workouts.push(w); else this.data.workouts[i] = w;
    if (from !== to) this.setLog(null, w.id, from);
    // Une séance déjà faite et non modifiée garde l'historique du mode entraînement.
    const keep = doneText === null && isDone && to === from && draft.exercises === original?.exercises && this.data.logs.some(l => l.workout === w.id && l.day === to);
    if (!keep) {
      const text = doneText ?? draft.exercises;
      this.setLog(isDone && text.trim() ? { workout: w.id, day: to, name: w.name, exercises: text, ...(kcal && { kcal }) } : null, w.id, to);
    }
    this.save();
    return w;
  },

  // Poids
  weigh(w) { this.data.weighIns = [...this.data.weighIns.filter(x => x.day !== w.day), w].sort((a, b) => (a.day < b.day ? -1 : 1)); this.suivrePoids(); this.save(); },
  unweigh(d) { this.data.weighIns = this.data.weighIns.filter(x => x.day !== d); this.suivrePoids(); this.save(); },
  /** Le profil suit la pesée la plus récente : les calories restent justes. */
  suivrePoids() { const last = this.data.weighIns.at(-1); if (last) this.data.profile.weight = last.kg; },
  /** Poids donné dans le profil ou les questions : il devient la pesée du jour, s'il a changé. */
  poidsDonne(kg) { if (kg >= 25 && kg <= 300 && this.data.weighIns.at(-1)?.kg !== kg) this.weigh({ ...this.data.weighIns.find(x => x.day === Day.today), day: Day.today, kg }); },
  trend(d) { const a = Day.shift(d, -6), list = this.data.weighIns.filter(w => w.day >= a && w.day <= d); return list.reduce((t, w) => t + w.kg, 0) / Math.max(1, list.length); },
  summary(d) {
    const week = Day.week(d), eaten = this.data.entries.filter(e => week.includes(e.day)), days = new Set(eaten.map(e => e.day)).size, w = this.data.weighIns;
    const now = w.findLast(x => week.includes(x.day)), before = w.findLast(x => x.day < week[0]);
    return { days, kcal: days ? Math.floor(eaten.reduce((t, e) => t + e.portion.kcal, 0) / days) : 0, protein: days ? Math.floor(eaten.reduce((t, e) => t + e.portion.protein, 0) / days) : 0, done: this.weekCount(week).done, change: now && before ? now.kg - before.kg : null };
  },
  matches: (text, query) => norm(text).includes(norm(query.trim())),
};
