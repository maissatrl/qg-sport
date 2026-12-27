import { DATA, Day, uid, clock, plural, lengthText, commitmentTitle, KINDS, proposals, bestStart, overlaps, parseLines, joinLines, lineFor, detail, num, plain,
  MUSCLES, ZONES, zoneTitle, library, tutorial, motionOf, sessionText, exercisesFor, suggestion, nowMinutes } from './core.js';
import { store } from './store.js';
import { h, icon, btn, iconBtn, chip, chips, group, row, action, field, textRow, numRow, timeRow, toggle, seg, stepper, sheet, ask, toast } from './ui.js';
import { motionFigure, bodySVG, zoneAt } from './draw.js';
import { train } from './player.js';
import { programme, autreLieu } from './questions.js';

const COLORS = [['rose', 'Corail'], ['lilac', 'Violet'], ['mint', 'Vert'], ['peach', 'Orange'], ['sky', 'Bleu'], ['yellow', 'Jaune']];
const PLACES = [['maison', 'Sport à la maison'], ['salle', 'Salle de sport']];
export const newWorkout = (day, start, extra = {}) => ({ id: uid(), name: '', day, start, duration: 60, weekly: false, done: [], color: 'sky', exercises: '', place: store.prefs.lieu, ...extra });
const names = text => parseLines(text).map(l => l.name).join(', ');

// ——— Mini-tuto ———
const hasGuide = name => !!tutorial(name) || !!store.exercise(name)?.tip;
export function guideBody(name) {
  const t = tutorial(name), m = motionOf(name), sex = store.sex;
  return h('div', { class: 'pile' },
    m && h('div', { class: 'scene' }, motionFigure(m)),
    t ? [h('ol', { class: 'etapes' }, t.steps.map(s => h('li', null, h('span', null, s)))),
      h('p', { class: 'alerte' }, icon('warn'), h('span', { style: { color: 'var(--ink)' } }, h('b', null, 'À éviter : '), t.avoid)),
      h('p', { class: 'dim' }, 'Matériel : ', t.equipment),
      h('div', { class: 'guide-corps' }, h('div', { svg: bodySVG(sex, false, t.main, t.second) }), h('div', { svg: bodySVG(sex, true, t.main, t.second) }),
        h('div', { class: 'legende' }, h('p', { style: { '--c': 'var(--deep)' } }, h('b', null, 'Muscles visés'), h('br'), t.main.map(zoneTitle).join(', ')),
          t.second.length > 0 && h('p', { style: { '--c': '#2e8f8a' } }, h('b', null, 'Travaillent aussi'), h('br'), t.second.map(zoneTitle).join(', '))))]
      : h('p', null, store.exercise(name)?.tip));
}
export const openGuide = name => sheet(() => ({ title: name, body: guideBody(name) }));

// ——— Choix d'exercices ———
function pickRow(e, on, toggleIt) {
  const m = motionOf(e.name), note = tutorial(e.name)?.equipment ?? e.tip;
  return h('div', { class: 'exo' },
    m && h('button', { type: 'button', class: 'apercu', 'aria-label': `Voir le mini-tuto, ${e.name}`, onclick: () => openGuide(e.name) }, motionFigure(m, true), icon('play')),
    h('button', { type: 'button', class: 'choix', 'aria-pressed': String(on), onclick: toggleIt }, h('span', null, e.name, note && h('small', null, note)), h('span', { class: 'coche' }, icon('check'))));
}
const muscleChips = (value, set) => chips(chip('Tous', !value, () => set(null)), MUSCLES.map(([k, t]) => chip(t, value === k, () => set(k))));

function exercisePicker(place, add) {
  let search = '', muscle = null;
  const picked = [];
  sheet(api => {
    const show = list => list.filter(e => (!muscle || e.muscle === muscle) && (!search.trim() || store.matches(e.name, search)));
    const one = e => pickRow(e, picked.includes(e), () => { const i = picked.indexOf(e); if (i < 0) picked.push(e); else picked.splice(i, 1); api.redraw(); });
    const results = () => [
      group('Mes exercices', [show(store.data.exercises).map(e => h('div', { class: 'rang' }, h('div', { class: 'nom' }, one(e)), iconBtn('x', `Supprimer ${e.name}`, async () => {
        if (!await ask(`Supprimer « ${e.name} » ?`, [['oui', 'Supprimer', 'doux rouge']])) return;
        store.data.exercises = store.data.exercises.filter(x => x !== e); store.save(); if (picked.includes(e)) picked.splice(picked.indexOf(e), 1); api.redraw();
      }, 'nu'))),
        action(search.trim() ? `Créer « ${search.trim()} »` : 'Créer un exercice', () => newExercise(search.trim(), muscle || 'fessiers', e => { store.data.exercises.push(e); store.save(); picked.push(e); search = ''; api.redraw(); }), { ic: 'pen' })]),
      MUSCLES.map(([k, t]) => { const list = show(library).filter(e => e.muscle === k && (place !== 'maison' || !tutorial(e.name)?.gymOnly)); return list.length > 0 && group(t, list.map(one)); }),
    ];
    const box = h('div', { style: { 'margin-top': '18px' } }, results());
    return {
      title: 'Exercices',
      right: btn(picked.length ? `Ajouter (${picked.length})` : 'Ajouter', () => { add(picked); api.close(); }, { disabled: !picked.length }),
      body: [h('div', { class: 'pile' }, h('input', { type: 'search', class: 'recherche', placeholder: 'Chercher un exercice', 'aria-label': 'Chercher un exercice', value: search, oninput: e => { search = e.target.value; box.replaceChildren(...results().flat(9).filter(Boolean)); } }),
        muscleChips(muscle, v => { muscle = v; api.redraw(); })), box],
    };
  });
}
function newExercise(name, muscle, save) {
  const e = { id: uid(), name, muscle, sets: 3, reps: '10', tip: '' };
  sheet(api => {
    const ok = btn('Créer', () => { e.name = e.name.trim(); e.reps = e.reps.replace(/,/g, ' ').trim() || '10'; api.close(); save(e); }, { disabled: !e.name.trim() });
    return {
      title: 'Nouvel exercice', left: btn('Annuler', () => api.close()), right: ok,
      body: [group(null, [textRow('Nom', e.name, v => { e.name = v; ok.disabled = !v.trim(); }),
        field('Muscle', h('select', { onchange: ev => { e.muscle = ev.target.value; } }, MUSCLES.map(([k, t]) => h('option', { value: k, selected: k === e.muscle }, t)))),
        stepper(v => `Séries : ${v}`, e.sets, { min: 1, max: 20 }, v => { e.sets = v; }),
        field('Répétitions ou durée', h('input', { type: 'text', value: e.reps, placeholder: '10 ou 30 s', oninput: ev => { e.reps = ev.target.value; } }))]),
      group('Note (option)', [textRow('Réglage de la machine, consigne…', e.tip, v => { e.tip = v; })])],
    };
  });
}
function lineEditor(lines, i, change) {
  const l = { ...lines[i] };
  let kg = l.kg != null ? plain(l.kg) : '';
  const commit = () => {
    const c = { name: l.name.trim(), sets: l.sets, reps: l.reps.replace(/,/g, ' ').trim(), kg: num(kg) || null };
    if (c.sets === null && (c.reps || c.kg)) c.sets = 1;
    if (c.sets !== null && !c.reps) c.reps = '10';
    if (c.name) { lines[i] = c; change(lines); }
  };
  sheet(api => {
    const move = to => { [lines[i], lines[to]] = [lines[to], lines[i]]; i = to; change(lines); api.redraw(); }, last = store.lastDetail(l.name);
    return {
      title: 'Exercice', left: btn('OK', () => api.close()),
      body: [group(null, [textRow('Nom', l.name, v => { l.name = v; commit(); }), stepper(v => `Séries : ${v || '–'}`, l.sets ?? 0, { min: l.sets === null ? 0 : 1, max: 20 }, v => { l.sets = v || null; commit(); }),
        field('Répétitions ou durée', h('input', { type: 'text', value: l.reps, placeholder: '10 ou 30 s', oninput: e => { l.reps = e.target.value; commit(); } })),
        numRow('Poids (option)', kg, 'kg', v => { kg = v; commit(); })], last && `Dernière fois : ${last}`),
      group(`Place dans la séance : ${i + 1} sur ${lines.length}`, [action('Monter d’un cran', () => move(i - 1), { ic: 'up', disabled: i === 0 }), action('Descendre d’un cran', () => move(i + 1), { ic: 'down', disabled: i === lines.length - 1 }),
        action('Retirer de la séance', () => { lines.splice(i, 1); change(lines); api.close(); }, { cls: 'rouge' })]),
      hasGuide(l.name) && h('section', null, h('h2', { class: 'dim', style: { margin: '0 16px 10px' } }, 'Comment faire'), guideBody(l.name))],
    };
  });
}
function exerciseRows(draft, redraw) {
  const lines = parseLines(draft.exercises), change = list => { draft.exercises = joinLines(list); redraw(); };
  return [lines.map((l, i) => action(l.name, () => lineEditor(lines, i, change), { value: detail(l) })),
    action('Ajouter des exercices', () => exercisePicker(draft.place, added => change([...lines, ...added.map(lineFor)])), { ic: 'plus' })];
}
const colorRow = (draft, redraw) => h('div', { class: 'rang' }, h('span', { class: 'nom' }, 'Couleur'), h('span', { class: 'couleurs' }, COLORS.map(([k, t]) =>
  h('button', { type: 'button', 'aria-label': t, 'aria-pressed': String(k === draft.color), style: { '--c': `var(--${k})` }, onclick: () => { draft.color = k; redraw(); } }, k === draft.color && icon('check')))));
const placeRow = (draft, redraw) => h('div', { class: 'rang' }, h('div', { style: { flex: 1 } }, seg('Type de séance', PLACES, draft.place || store.prefs.lieu, v => { if (autreLieu(draft, v)) toast(v === 'salle' ? 'J’ai mis la version en salle.' : 'J’ai mis la version maison.'); draft.place = v; store.pref('lieu', v); redraw(); })));

// ——— Séances prêtes et corps ———
const conseils = vue => { const p = store.data.profile; return programme(p.but, p.niveau || p.seances || 3, p.lieux === 'deux' ? 'deux' : vue).filter(s => vue === 'deux' || s.place === vue); };
export function openLibrary(choose) {
  let muscle = null;
  sheet(api => {
    const vue = store.prefs.vue || (store.data.profile.lieux === 'deux' ? 'deux' : store.prefs.lieu), place = vue === 'deux' ? store.prefs.lieu : vue, ici = s => vue === 'deux' || s.place === vue, take = b => { api.close(); choose(b); };
    const one = (s, text) => h('button', { type: 'button', class: 'seance', style: { '--c': `var(--${s.color})` }, onclick: () => take({ name: s.name, duration: s.duration, color: s.color, exercises: text, place: s.place || place }) },
      h('span', null, h('span', { class: 'tete' }, h('b', null, s.name), h('span', { class: 'dim' }, `${s.duration} min`)), h('small', null, vue === 'deux' && s.place && h('b', { class: 'accent' }, s.place === 'salle' ? 'Salle. ' : 'Maison. '), names(text) || 'Sans exercice')));
    const mine = store.data.bubbles.filter(b => (!b.place || ici(b)) && (!muscle || parseLines(b.exercises).some(l => store.exercise(l.name)?.muscle === muscle)));
    return {
      title: 'Choisir une séance',
      body: [h('div', { class: 'pile', style: { 'margin-bottom': '20px' } }, seg('Lieu', [['maison', 'Maison'], ['salle', 'Salle'], ['deux', 'Les deux']], vue, v => { store.pref('vue', v); if (v !== 'deux') store.pref('lieu', v); api.redraw(); }), muscleChips(muscle, v => { muscle = v; api.redraw(); })),
        !muscle && store.data.profile.but && conseils(vue).length > 0 && group('Conseillées pour toi', conseils(vue).filter((s, i, all) => all.findIndex(x => x.name === s.name) === i).map(s => one(s, s.exercises))),
        mine.length > 0 && group('Mes séances', mine.map(b => one(b, b.exercises))),
        group('Toutes prêtes', DATA.sessions.filter((s, i, all) => ici(s) && (vue !== 'deux' || all.findIndex(x => x.name === s.name) === i) && (!muscle || s.muscles.includes(muscle))).map(s => one(s, sessionText(s))), 'Tu pourras tout modifier. Commence léger, et arrête un exercice s’il fait mal.')],
    };
  });
}
export function openBody(choose) {
  let zones = [], picked = [], warm = true;
  sheet(api => {
    const place = store.prefs.lieu, sex = store.sex, refill = () => { picked = suggestion(zones, store.prefs.lieu); api.redraw(); };
    const flip = z => { zones = zones.includes(z) ? zones.filter(x => x !== z) : [...zones, z]; navigator.vibrate?.(8); refill(); };
    const figure = back => h('div', { 'aria-hidden': 'true' }, h('div', { svg: bodySVG(sex, back, zones), onclick: e => {
      const svg = e.currentTarget.firstElementChild, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), z = zoneAt(p.x, p.y, back, sex);
      if (z) flip(z);
    } }), h('small', { class: 'dim' }, back ? 'Dos' : 'Face'));
    return {
      title: 'Choisir mes muscles',
      body: [h('div', { class: 'pile' },
        h('div', { class: 'deux' }, seg('Corps', [['female', 'Femme'], ['male', 'Homme']], sex, v => { store.pref('corps', v); api.redraw(); }), seg('Lieu', [['maison', 'Maison'], ['salle', 'Salle']], place, v => { store.pref('lieu', v); refill(); })),
        h('div', { class: 'corps-dessin' }, figure(false), figure(true)),
        chips(ZONES.map(([k, t]) => chip(t, zones.includes(k), () => flip(k)))),
        !zones.length && h('p', { class: 'dim', style: { 'text-align': 'center', padding: '14px' } }, 'Touche ce que tu veux travailler. Je m’occupe des exercices.')),
      zones.length > 0 && h('div', { style: { 'margin-top': '20px' } }, zones.map(z => group(zoneTitle(z), exercisesFor(z, place).map(e => pickRow(e, picked.includes(e), () => { picked = picked.includes(e) ? picked.filter(x => x !== e) : [...picked, e]; api.redraw(); })))),
        group(null, [toggle('Commencer par un échauffement', warm, v => { warm = v; })]))],
      foot: picked.length > 0 && btn(`Créer la séance, ${plural(picked.length, 'exercice')}`, () => {
        const home = place === 'maison', first = library.find(e => e.name === (home ? 'Marche sur place rapide' : 'Vélo')), all = [...(warm ? [first] : []), ...picked];
        const minutes = (warm ? (home ? 5 : 15) : 0) + picked.reduce((t, e) => t + e.sets * 2 + 1, 0);
        api.close();
        choose({ name: zones.slice(0, 3).map(zoneTitle).join(', '), duration: Math.max(15, Math.ceil(minutes / 15) * 15), color: 'sky', exercises: joinLines(all.map(lineFor)), place });
      }, { cls: 'principal' }),
    };
  });
}
/** Ouvre l'éditeur sur un créneau libre du jour, avec la séance choisie. */
export function planSession(b, day = Day.today) {
  const from = day === Day.today ? Math.ceil((nowMinutes() + 5) / 15) * 15 : 0, wanted = Math.max(1080, from);
  let start = bestStart(store.occupied(day), b.duration, wanted);
  if (start < from) start = Math.min(from, 1425);
  editWorkout(newWorkout(day, Math.min(start, 1425), b), day, true);
}
export function editBubble(b) {
  const isNew = !b, d = b ? structuredClone(b) : { id: uid(), name: '', duration: 60, color: 'sky', exercises: '', place: store.prefs.lieu };
  sheet(api => {
    const ok = btn('Enregistrer', () => { d.name = d.name.trim(); store.put('bubbles', d); api.close(); toast('Séance gardée. Il ne reste qu’à la caler !'); }, { disabled: !d.name.trim() });
    return {
      title: isNew ? 'Créer ma séance' : 'Ma séance', left: btn('Annuler', () => api.close()), right: ok,
      body: [!isNew && btn('Caler dans mon planning', () => { api.close(); const { id, ...rest } = structuredClone(d); placeSession(rest); }, { cls: 'principal', ic: 'sport' }),
        h('div', { style: { height: isNew ? 0 : '18px' } }),
        group(null, [placeRow(d, api.redraw), textRow('Nom', d.name, v => { d.name = v; ok.disabled = !v.trim(); }), stepper(v => `Durée : ${v} min`, d.duration, { min: 15, max: 600, step: 15 }, v => { d.duration = v; }), colorRow(d, api.redraw)],
          isNew && 'Elle restera en haut de l’écran Sport, prête à être calée dans ta semaine.'),
        group('Exercices', exerciseRows(d, api.redraw)),
        !isNew && group(null, [action('Supprimer de mes séances', async () => { if (await ask(`Supprimer « ${d.name} » ?`, [['oui', 'Supprimer', 'doux rouge']])) { store.drop('bubbles', d.id); api.close(); } }, { cls: 'rouge' })])],
    };
  });
}
/** Les créneaux libres des sept prochains jours, pour caler une séance en deux touches. */
export function freeDays(duration, count = 7, sauf = null) {
  const today = Day.today, now = nowMinutes();
  return Array.from({ length: count }, (_, i) => Day.shift(today, i)).map(day => ({ day, busy: [...store.occupied(day, sauf), ...(day === today ? [[0, Math.min(1440, now + 10)]] : [])] })).map(({ day, busy }) => {
    // L'heure la plus proche de 18 h d'abord dans le calcul, puis un début par trou de la journée.
    const slots = proposals(busy, duration), best = slots.length ? bestStart(busy, duration) : null;
    return { day, best, slots: best === null ? [] : [...slots.filter(s => Math.abs(s - best) >= duration), best].sort((a, b) => a - b) };
  });
}
export function placeSession(b) {
  sheet(api => ({
    title: `Caler « ${b.name} »`,
    body: [h('p', { class: 'dim', style: { margin: '0 0 16px' } }, `Tes créneaux libres pour ${lengthText(b.duration)}, en évitant le travail et les cours.`),
      freeDays(b.duration).map(({ day, slots }) => group(Day.long(day), [slots.length ? h('div', { style: { padding: '10px 0' } }, h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } }, slots.map(s => chip(`${clock(s)} – ${clock(s + b.duration)}`, false, () => {
        store.saveWorkout(newWorkout(day, s, b), { from: day, day, isDone: false }); api.close(); toast(`Calée ${Day.relative(day)} à ${clock(s)}. À toi de jouer !`);
      })))) : row('Journée pleine. Repos, ça compte aussi.')]))],
  }));
}

// ——— Séance ———
export function editWorkout(workout, day, isNew = false) {
  const original = isNew ? null : structuredClone(workout), d = structuredClone(workout), from = day;
  d.place ||= store.prefs.lieu;
  let isDone = d.done.includes(day), kept = false;
  sheet(api => {
    const clash = store.busy(day).find(b => overlaps(b.start, b.end, d.start, d.start + d.duration));
    const slots = store.busy(day).length ? proposals(store.occupied(day, d.id), d.duration) : null, end = Math.min(1439, d.start + d.duration), last = store.lastLog(d.name.trim() || 'Séance', day);
    const save = () => store.saveWorkout(d, { original, from, day, isDone });
    const apply = b => { Object.assign(d, { name: b.name, duration: b.duration, color: b.color, exercises: b.exercises, place: b.place }); if (store.busy(day).some(x => overlaps(x.start, x.end, d.start, d.start + d.duration))) d.start = bestStart(store.occupied(day, d.id), d.duration, d.start); api.redraw(); };
    return {
      title: isNew ? 'Nouvelle séance' : 'Séance', left: btn('Annuler', () => api.close()),
      right: btn('Enregistrer', () => { save(); api.close(); toast(isDone ? 'C’est noté, bien joué !' : `Rendez-vous ${Day.relative(day)} à ${clock(d.start)}.`); }),
      body: [parseLines(d.exercises).length > 0 && btn('Commencer la séance', () => train(d.name.trim() || 'Séance', d.exercises, run => { api.close(); record(d, original, from, run); }), { cls: 'principal', ic: 'play' }),
        h('div', { style: { height: '18px' } }),
        isNew && group(null, [action('Choisir mes muscles sur le corps', () => openBody(apply), { ic: 'body' }), action('Choisir une séance prête', () => openLibrary(apply), { ic: 'list' })]),
        group(null, [placeRow(d, api.redraw), textRow('Nom (Séance par défaut)', d.name, v => { d.name = v; }),
          field('Date', h('input', { type: 'date', value: day, required: true, onchange: e => { if (e.target.value) day = e.target.value; api.redraw(); } })),
          timeRow('Début', d.start, v => { d.start = Math.min(v, 1425); api.redraw(); }),
          timeRow('Fin', end, v => { if (v <= d.start) toast('La fin doit être après le début.'); d.duration = Math.max(15, v - d.start); api.redraw(); }),
          row('Durée', lengthText(Math.min(d.duration, 1440 - d.start))),
          clash && h('p', { class: 'alerte', role: 'alert' }, icon('warn'), `Tu as « ${commitmentTitle(clash.commitment)} » de ${clock(clash.commitment.start)} à ${clock(clash.commitment.end)}.`),
          slots && h('div', { style: { padding: '10px 0' } }, h('p', { class: 'dim petit-texte', style: { 'margin-bottom': '8px' } }, slots.length ? 'Tes créneaux libres ce jour-là' : 'Aucun trou assez long ce jour-là. Raccourcis la séance ou change de jour.'),
            slots.length > 0 && chips(slots.map(s => chip(`${clock(s)} – ${clock(s + d.duration)}`, s === d.start, () => { d.start = s; api.redraw(); })))),
          colorRow(d, api.redraw), toggle('Toutes les semaines', d.weekly, v => { d.weekly = v; })]),
        group('Exercices', [exerciseRows(d, api.redraw), last && h('div', { class: 'dim petit-texte', style: { padding: '10px 0', 'white-space': 'pre-line' } }, h('b', null, `Dernière fois, le ${Day.text(last.day)}`), '\n' + last.exercises),
          toggle('Séance faite', isDone, v => { isDone = v; })], 'Touche un exercice pour régler les séries et le poids. Coche « Séance faite » pour garder tes charges en historique.'),
        group(null, [action(kept ? 'Gardée dans mes séances' : 'Garder dans mes séances', () => { store.put('bubbles', { id: uid(), name: d.name.trim() || 'Séance', duration: d.duration, color: d.color, exercises: d.exercises, place: d.place }); kept = true; api.redraw(); }, { disabled: kept }),
          !isNew && action('Dupliquer au lendemain', () => { const w = save(); store.put('workouts', { ...structuredClone(w), id: uid(), day: Day.shift(day, 1), weekly: false, done: [], plan: false }); api.close(); toast('Copiée au lendemain.'); }),
          !isNew && action('Supprimer', async () => { if (await ask(original.weekly ? 'Supprimer cette séance de toutes les semaines ?' : 'Supprimer cette séance ?', [['oui', 'Supprimer', 'doux rouge']])) { store.drop('workouts', d.id); api.close(); } }, { cls: 'rouge' })])],
    };
  });
}
/** Fin de l'entraînement : le plan garde les nouveaux poids, l'historique ce qui a vraiment été fait. */
export function record(workout, original, from, run) {
  const d = { ...structuredClone(workout), exercises: run.planText };
  store.saveWorkout(d, { original, from, day: d.weekly ? from : Day.today, isDone: true, doneText: run.doneText });
  toast('Séance enregistrée. Fierté autorisée.');
}

// ——— Travail et cours ———
export function editCommitment(c, day, done) {
  const isNew = !c, d = c ? structuredClone(c) : { id: uid(), kind: 'travail', name: '', monday: Day.week(day)[0], weekdays: [Day.weekday(day)], weekly: true, start: 540, end: 1020, skipped: [] };
  sheet(api => ({
    title: isNew ? 'Nouvel horaire' : 'Mon horaire', left: btn('Annuler', () => api.close()),
    right: btn('Enregistrer', () => { store.put('commitments', d); api.close(); done?.(); toast('C’est noté. On cale le sport autour.'); }, { disabled: !d.weekdays.length || d.start === d.end }),
    body: [group(null, [h('div', { class: 'rang' }, h('div', { style: { flex: 1 } }, seg('Type', Object.entries(KINDS), d.kind, v => { d.kind = v; api.redraw(); }))), textRow('Nom (option)', d.name, v => { d.name = v; })]),
      group(null, [timeRow('Début', d.start, v => { d.start = v; api.redraw(); }), timeRow('Fin', d.end, v => { d.end = v; api.redraw(); })], d.end < d.start ? `Se termine le lendemain à ${clock(d.end)}.` : d.end === d.start && 'Le début et la fin sont identiques.'),
      group('Jours', [h('div', { class: 'jours-choix' }, Day.week(d.monday).map((x, i) => h('button', { type: 'button', 'aria-label': Day.text(x, { weekday: 'long' }), 'aria-pressed': String(d.weekdays.includes(i)), onclick: () => { d.weekdays = d.weekdays.includes(i) ? d.weekdays.filter(y => y !== i) : [...d.weekdays, i].sort(); api.redraw(); } }, Day.letter(x)))),
        toggle('Toutes les semaines', d.weekly, v => { d.weekly = v; api.redraw(); })], d.weekly ? `À partir de la semaine du ${Day.text(d.monday)}.` : `Seulement la semaine du ${Day.text(d.monday)}. Pratique si tes horaires changent.`),
      !isNew && group(null, [d.weekly && action(`Annuler seulement le ${Day.long(day)}`, () => { const saved = structuredClone(c); saved.skipped = [...(saved.skipped || []), day]; store.put('commitments', saved); api.close(); toast('Une journée de libre en plus !'); }),
        action('Supprimer cet horaire', async () => { if (await ask('Supprimer cet horaire de toutes les semaines ?', [['oui', 'Supprimer', 'doux rouge']])) { store.drop('commitments', d.id); api.close(); } }, { cls: 'rouge' })])],
  }));
}

// ——— Planning ———
function lanes(list) {
  const out = [];
  let cluster = [], end = -1;
  const flush = () => { const n = Math.max(0, ...cluster.map(c => c.lane + 1)); cluster.forEach(c => { c.lanes = n; }); out.push(...cluster); cluster = []; };
  for (const w of list) {
    if (w.start >= end) { flush(); end = -1; }
    const used = cluster.filter(c => c.w.start + c.w.duration > w.start).map(c => c.lane);
    let lane = 0; while (used.includes(lane)) lane++;
    cluster.push({ w, lane }); end = Math.max(end, w.start + w.duration);
  }
  flush();
  return out;
}
let shown = Day.today, scroll = null, seenToday = Day.today;
export const showDay = d => { shown = d; store.pref('semaine', false); scroll = null; };
export function sportView(redraw) {
  if (seenToday !== Day.today) { if (shown === seenToday) shown = Day.today; seenToday = Day.today; }
  const week = store.prefs.semaine, days = week ? Day.week(shown) : [shown], H = week ? 40 : 58, today = Day.today;
  const go = n => { shown = Day.shift(shown, n); redraw(); };
  const column = d => {
    const col = h('div', { class: 'colonne', onclick: e => {
      if (e.target !== col) return;
      const start = Math.min(1410, Math.max(0, Math.floor((e.clientY - col.getBoundingClientRect().top) / H * 2) * 30));
      editWorkout(newWorkout(d, start), d, true);
    } });
    const place = (el, a, len) => { el.style.top = `${a / 60 * H}px`; el.style.height = `${Math.max(14, len / 60 * H - 1)}px`; return el; };
    for (const b of store.busy(d)) {
      const c = b.commitment, t = commitmentTitle(c), hours = `${clock(c.start)} – ${clock(c.end)}`;
      col.append(place(h('button', { type: 'button', class: 'bloc occupe', 'aria-label': `${t}, ${hours}`, onclick: () => editCommitment(c, b.day) }, week && icon(c.kind), t, !week && h('small', null, hours)), b.start, b.end - b.start));
    }
    for (const { w, lane, lanes: n } of lanes(store.workouts(d))) {
      const done = w.done.includes(d), clash = store.busy(d).some(b => overlaps(b.start, b.end, w.start, w.start + w.duration)), hours = `${clock(w.start)} – ${clock(w.start + w.duration)}`;
      const el = place(h('button', { type: 'button', class: `bloc${done ? ' fait' : ''}`, 'aria-label': `${w.name}, ${hours}${done ? ', faite' : ''}${clash ? ', en même temps que tes horaires' : ''}`, onclick: () => { if (!el.moved) editWorkout(w, d); } },
        (done ? '✓ ' : '') + (clash && !week ? '⚠︎ ' : '') + w.name, !week && h('small', null, hours)), w.start, w.duration);
      el.style.setProperty('--c', `var(--${w.color})`); el.style.left = `${lane / n * 100}%`; el.style.width = `${100 / n}%`;
      if (!week) draggable(el, w, H, redraw);
      col.append(el);
    }
    if (d === today) col.append(h('div', { class: 'maintenant', style: { top: `${nowMinutes() / 60 * H}px` } }));
    return col;
  };
  const grid = h('div', { class: 'grille' + (week ? '' : ' vue-jour'), onscroll: () => { scroll = grid.scrollTop / H; } },
    h('div', { class: 'heures', style: { '--h': `${H}px`, '--n': String(days.length) } }, h('div', { class: 'gout', 'aria-hidden': 'true' }, Array.from({ length: 23 }, (_, i) => h('span', { style: { top: `${(i + 1) * H}px` } }, `${i + 1} h`))), days.map(column)));
  requestAnimationFrame(() => { grid.scrollTop = (scroll ?? (week ? 6 : Math.max(0, Math.min(17, (store.workouts(shown)[0]?.start ?? 480) / 60 - 1)))) * H; });
  const add = async () => {
    const v = await ask('Ajouter à mon planning', [['sport', 'Séance de sport', 'fort'], ['travail', 'Travail ou cours']]);
    const d = days.includes(today) ? today : days[0];
    if (v === 'sport') planSession({ name: '', duration: 60, exercises: '' }, d);
    if (v === 'travail') editCommitment(null, d);
  };
  const { done, planned } = store.weekCount(Day.week(shown));
  return h('div', { class: 'pile', style: { gap: '10px' } },
    h('div', { class: 'titre', style: { margin: 0 } }, h('h1', null, 'Mon planning'), iconBtn('plus', 'Ajouter', add, 'vert')),
    seg('Affichage', [[false, 'Jour'], [true, 'Semaine']], week, v => { store.pref('semaine', v); scroll = null; redraw(); }),
    chips(btn('Mes muscles', () => openBody(b => planSession(b, days.includes(today) ? today : days[0])), { cls: 'fort', ic: 'body' }), btn('Séances prêtes', () => openLibrary(b => planSession(b, days.includes(today) ? today : days[0])), { cls: 'doux', ic: 'list' }), btn('Créer', () => editBubble(), { cls: 'doux', ic: 'plus' }),
      store.data.bubbles.map(b => h('button', { type: 'button', class: 'btn', style: { background: `var(--${b.color})`, color: 'var(--on)' }, onclick: () => editBubble(b) }, b.name))),
    h('div', { class: 'nav-date' }, iconBtn('left', week ? 'Semaine précédente' : 'Jour précédent', () => go(week ? -7 : -1), 'nu'),
      h('span', null, week ? `Semaine du ${Day.text(days[0])}` : Day.long(shown), h('small', { class: 'dim', style: { display: 'block', 'font-weight': 400 } }, planned ? `${done} sur ${planned} cette semaine` : 'Touche un trou pour caler une séance')),
      iconBtn('right', week ? 'Semaine suivante' : 'Jour suivant', () => go(week ? 7 : 1), 'nu')),
    h('div', null, week && h('div', { class: 'semaine' }, h('span'), h('div', { class: 'tetes' }, days.map(d => h('button', { type: 'button', class: d === today ? 'auj' : '', 'aria-label': `Ouvrir ${Day.long(d)}`, onclick: () => { showDay(d); redraw(); } }, Day.letter(d), h('b', null, String(Number(d.slice(8)))))))), grid),
    !days.includes(today) && btn('Revenir à aujourd’hui', () => { shown = today; redraw(); }, { cls: 'doux' }));
}
/** Appui long, puis glisser pour changer l'heure. */
function draggable(el, w, H, redraw) {
  let timer, y0, start, held = false;
  const label = el.querySelector('small');
  const end = save => { clearTimeout(timer); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); el.removeEventListener('touchmove', block);
    if (!held) return; held = false; el.classList.remove('leve'); el.moved = true; setTimeout(() => { el.moved = false; }, 60);
    if (save && start !== w.start) { w.start = start; store.save(); toast(`Déplacée à ${clock(start)}.`); } else redraw(); };
  const block = e => { if (held) e.preventDefault(); };
  const move = e => { if (!held) { if (Math.abs(e.clientY - y0) > 8) end(false); return; } start = Math.min(1440 - Math.min(w.duration, 1425), Math.max(0, w.start + Math.round((e.clientY - y0) / H * 4) * 15)); el.style.top = `${start / 60 * H}px`; if (label) label.textContent = `${clock(start)} – ${clock(start + w.duration)}`; };
  const up = () => end(true), cancel = () => end(false);
  el.addEventListener('pointerdown', e => { if (e.button) return; y0 = e.clientY; start = w.start; addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); el.addEventListener('touchmove', block, { passive: false });
    timer = setTimeout(() => { held = true; el.classList.add('leve'); navigator.vibrate?.(15); }, 380); });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
