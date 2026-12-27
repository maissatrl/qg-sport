import { Day, uid, clock, plural, lengthText, commitmentTitle, proposals, bestStart, overlaps, parseLines, joinLines, lineFor, detail, num, plain,
  MUSCLES, ZONES, zoneTitle, library, tutorial, motionOf, exercisesFor, suggestion, tourner, nowMinutes } from './core.js';
import { store } from './store.js';
import { h, icon, btn, iconBtn, chip, chips, group, row, action, field, textRow, numRow, timeRow, toggle, seg, stepper, sheet, ask, toast } from './ui.js';
import { motionFigure, bodySVG, visible, zoneAt } from './draw.js';
import { train, enCours, oublier } from './player.js';
import { openLibrary, basculer, autreVersion, cetteSemaine, FAMILLES, prete, parties, minutes as compter, depense, depenseTexte } from './pretes.js';
import { prefere, memoriser, lignes as echauffer, separer, remplacer, menu } from './echauffement.js';
import { faisable, convient, ligne } from './niveau.js';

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

export function exercisePicker(place, add) {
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
export function lineEditor(lines, i, change) {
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
    action('Ajouter des exercices', () => exercisePicker(draft.place, added => change([...lines, ...added.map(ligne)])), { ic: 'plus' })];
}
const colorRow = (draft, redraw) => h('div', { class: 'rang' }, h('span', { class: 'nom' }, 'Couleur'), h('span', { class: 'couleurs' }, COLORS.map(([k, t]) =>
  h('button', { type: 'button', 'aria-label': t, 'aria-pressed': String(k === draft.color), style: { '--c': `var(--${k})` }, onclick: () => { draft.color = k; redraw(); } }, k === draft.color && icon('check')))));
const placeRow = (draft, redraw) => h('div', { class: 'rang' }, h('div', { style: { flex: 1 } }, seg('Type de séance', PLACES, draft.place || store.prefs.lieu, v => { if (basculer(draft, v)) toast(v === 'salle' ? 'J’ai mis la version en salle.' : 'J’ai mis la version maison.'); draft.place = v; store.pref('lieu', v); redraw(); })));

// ——— Séances prêtes et corps ———
const exosPour = (z, place) => exercisesFor(z, place).filter(e => faisable(e.name, place)).sort((a, b) => convient(b.name, place) - convient(a.name, place));
/** La séance prête qui couvre tous les muscles choisis, la plus ciblée d'abord. */
export function famillePour(zones, place) {
  const part = f => { const m = parties(f, place).milieu.map(l => tutorial(l.name)?.main ?? []); return zones.every(z => m.some(x => x.includes(z))) ? m.filter(x => x.some(z => zones.includes(z))).length / m.length : 0; };
  return FAMILLES.filter(f => ['haut', 'bas', 'corps', 'abdos'].includes(f.id)).map(f => [f, part(f)]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0]?.[0];
}
/** Étirements de fin qui correspondent aux muscles travaillés. */
const ETIRE = [['Étirement des hanches', ['fessiers', 'quadriceps']], ['Étirement arrière des cuisses', ['ischios', 'adducteurs']], ['Étirement des mollets', ['mollets']], ['Dos rond, dos creux', ['abdos', 'obliques', 'lombaires']],
  ['Posture de l’enfant', ['pectoraux', 'dorsaux', 'trapezes', 'epaules', 'biceps', 'triceps', 'avantBras']]];
const etirer = zones => ETIRE.filter(([, z]) => z.some(x => zones.includes(x))).slice(0, 3).map(([n]) => ({ ...ligne(n), sets: 1 }));
/** Version courte : un exercice par muscle à tour de rôle, trois au minimum quand il y en a assez. */
export function rapide(zones, place) {
  const out = [], lists = zones.map(z => tourner(exosPour(z, place).filter(e => convient(e.name, place)), cetteSemaine())), size = Math.max(3, Math.min(6, zones.length));
  for (let i = 0; out.length < size && lists.some(l => l[i]); i++) for (const l of lists) if (l[i] && !out.includes(l[i]) && out.length < size) out.push(l[i]);
  return out;
}
export function openBody(choose) {
  let zones = [], picked = [], warm = true, back = false;
  sheet(api => {
    const place = store.prefs.lieu, refill = () => { picked = suggestion(zones, store.prefs.lieu, convient, cetteSemaine()); api.redraw(); };
    const flip = z => { zones = zones.includes(z) ? zones.filter(x => x !== z) : [...zones, z]; navigator.vibrate?.(8); refill(); };
    // Les deux personnages partagent la même sélection.
    const figure = sex => h('div', { 'aria-hidden': 'true' }, h('div', { svg: bodySVG(sex, back, zones), onclick: e => {
      const svg = e.currentTarget.firstElementChild, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), z = zoneAt(p.x, p.y, back, sex);
      if (z) flip(z);
    } }));
    const every = [...new Set(zones.flatMap(z => exosPour(z, place)))], tous = every.length > 0 && every.every(e => picked.includes(e));
    const faire = list => {
      const all = [...echauffer(prefere(place), list), ...list.map(ligne), ...(warm ? etirer(zones) : [])];
      return { name: zones.slice(0, 3).map(zoneTitle).join(', '), duration: Math.max(15, Math.ceil((compter(all) - 5) / 15) * 15), color: 'sky', exercises: joinLines(all), place };
    };
    const prendre = b => { api.close(); choose(b); }, minutes = faire(picked).duration, courte = rapide(zones, place), complete = suggestion(zones, place, convient, cetteSemaine()), famille = famillePour(zones, place);
    const ligneSeance = (title, b) => h('button', { type: 'button', class: 'seance', style: { '--c': `var(--${b.color})` }, onclick: () => prendre(b) },
      h('span', null, h('span', { class: 'tete' }, h('b', null, title), h('span', { class: 'dim' }, lengthText(b.duration))), h('small', null, names(b.exercises))));
    return {
      title: 'Choisir mes muscles',
      body: [h('div', { class: 'pile' },
        h('div', { class: 'deux' }, seg('Côté du corps', [[false, 'Face'], [true, 'Dos']], back, v => { back = v; api.redraw(); }), seg('Lieu', [['maison', 'Maison'], ['salle', 'Salle']], place, v => { store.pref('lieu', v); refill(); })),
        h('div', { class: 'corps-dessin' }, figure('female'), figure('male')),
        chips(ZONES.map(([k, t]) => chip(t, zones.includes(k), () => { if (!zones.includes(k) && !visible(k, back)) back = !back; flip(k); }))),
        !zones.length && h('p', { class: 'dim', style: { 'text-align': 'center', padding: '14px' } }, 'Touche ce que tu veux travailler. Je m’occupe des exercices.')),
      zones.length > 0 && h('div', { style: { 'margin-top': '20px' } },
        !every.length && h('p', { class: 'carte dim' }, 'Je n’ai pas d’exercice pour ça à la maison avec ton matériel. Essaie « Salle », ou change ton matériel dans les séances prêtes.'),
        (complete.length > 1 || famille) && group('Séances toutes faites', [courte.length < complete.length && ligneSeance('Rapide', faire(courte)), complete.length > 1 && ligneSeance('Complète', faire(complete)), famille && ligneSeance(famille.nom, prete(famille, place))], 'Touche une séance pour la prendre telle quelle.'),
        every.length > 0 && h('div', { class: 'tete-choix' }, h('h2', null, 'Ou choisis tes exercices'), btn(tous ? 'Tout retirer' : 'Tout sélectionner', () => { picked = tous ? [] : [...every]; api.redraw(); }, { cls: 'doux' })),
        zones.map(z => exosPour(z, place).length > 0 && group(zoneTitle(z), exosPour(z, place).map(e => pickRow(e, picked.includes(e), () => { picked = picked.includes(e) ? picked.filter(x => x !== e) : [...picked, e]; api.redraw(); })))),
        every.length > 0 && group(null, [menu(place, prefere(place), k => { memoriser(place, k); api.redraw(); }), toggle('Étirements à la fin', warm, v => { warm = v; api.redraw(); })], minutes > 90 && 'C’est une longue séance. Rien ne t’empêche de la couper en deux jours.'))],
      foot: picked.length > 0 && btn(`Créer la séance, ${plural(picked.length, 'exercice')}, ${lengthText(minutes)}`, () => prendre(faire(picked)), { cls: 'principal' }),
    };
  });
}
/** Ouvre l'éditeur sur un créneau libre du jour, avec la séance choisie. */
export function planSession(b, day = Day.today) {
  const from = day === Day.today ? Math.ceil((nowMinutes() + 5) / 15) * 15 : 0, wanted = Math.max(store.heure, from);
  let start = bestStart(store.occupied(day), b.duration, wanted, 0);
  if (start < from) start = Math.min(from, 1425);
  editWorkout(newWorkout(day, Math.min(start, 1425), b), day, true);
}
export function editBubble(b, done) {
  const isNew = !b, d = b ? structuredClone(b) : { id: uid(), name: '', duration: 60, color: 'sky', exercises: '', place: store.prefs.lieu };
  sheet(api => {
    const ok = btn('Enregistrer', () => { d.name = d.name.trim(); store.put('bubbles', d); api.close(); done?.(d); toast('Séance gardée dans « Mes séances à moi ».'); }, { disabled: !d.name.trim() });
    return {
      title: isNew ? 'Créer ma séance' : 'Ma séance', left: btn('Annuler', () => api.close()), right: ok,
      body: [group(null, [placeRow(d, api.redraw), textRow('Nom', d.name, v => { d.name = v; ok.disabled = !v.trim(); }), stepper(v => `Durée : ${v} min`, d.duration, { min: 15, max: 600, step: 15 }, v => { d.duration = v; }), colorRow(d, api.redraw)],
          isNew && 'Tu la retrouveras dans « Mes séances à moi ».'),
        group('Exercices', exerciseRows(d, api.redraw)),
        !isNew && group(null, [action('Supprimer de mes séances', async () => { if (await ask(`Supprimer « ${d.name} » ?`, [['oui', 'Supprimer', 'doux rouge']])) { store.drop('bubbles', d.id); api.close(); done?.(d); } }, { cls: 'rouge' })])],
    };
  });
}
/** Les créneaux libres des sept prochains jours, pour caler une séance en deux touches. */
export function freeDays(duration, count = 7, sauf = null) {
  const today = Day.today, now = nowMinutes();
  return Array.from({ length: count }, (_, i) => Day.shift(today, i)).map(day => ({ day, busy: [...store.occupied(day, sauf), ...(day === today ? [[0, Math.min(1440, now + 10)]] : [])] })).map(({ day, busy }) => {
    // L'heure la plus proche de celle préférée d'abord dans le calcul, puis un début par trou de la journée.
    const slots = proposals(busy, duration, 360, 1320, 0), best = slots.length ? bestStart(busy, duration, store.heure, 0) : null;
    return { day, best, slots: best === null ? [] : [...slots.filter(s => Math.abs(s - best) >= duration), best].sort((a, b) => a - b) };
  });
}
// ——— Séance ———
export function editWorkout(workout, day, isNew = false) {
  const original = isNew ? null : store.vue(workout, day), d = store.vue(workout, day), from = day;
  d.place ||= store.prefs.lieu;
  let isDone = d.done.includes(day), kept = false;
  sheet(api => {
    const clash = store.busy(day).find(b => overlaps(b.start, b.end, d.start, d.start + d.duration));
    const slots = store.busy(day).length ? proposals(store.occupied(day, d.id), d.duration, 360, 1320, 0) : null, end = Math.min(1439, d.start + d.duration), last = store.lastLog(d.name.trim() || 'Séance', day);
    const save = () => store.saveWorkout(d, { original, from, day, isDone });
    const apply = b => { Object.assign(d, { name: b.name, duration: b.duration, color: b.color, exercises: b.exercises, place: b.place, autre: b.autre }); if (store.busy(day).some(x => overlaps(x.start, x.end, d.start, d.start + d.duration))) d.start = bestStart(store.occupied(day, d.id), d.duration, d.start, 0); api.redraw(); };
    return {
      title: isNew ? 'Nouvelle séance' : 'Séance', left: btn('Annuler', () => api.close()),
      right: btn('Enregistrer', () => { save(); api.close(); toast(isDone ? 'C’est noté, bien joué !' : `Rendez-vous ${Day.relative(day)} à ${clock(d.start)}.`); }),
      body: [parseLines(d.exercises).length > 0 && btn('Commencer la séance', () => lancer(d, original, from, () => api.close()), { cls: 'principal', ic: 'play' }),
        h('div', { style: { height: '18px' } }),
        isNew && group(null, [action('Choisir mes muscles sur le corps', () => openBody(apply), { ic: 'body' }), action('Choisir une séance prête', () => openLibrary(apply), { ic: 'list' })]),
        group(null, [placeRow(d, api.redraw), textRow('Nom (Séance par défaut)', d.name, v => { d.name = v; }),
          field('Date', h('input', { type: 'date', value: day, required: true, onchange: e => { if (e.target.value) day = e.target.value; api.redraw(); } })),
          timeRow('Début', d.start, v => { d.start = Math.min(v, 1425); api.redraw(); }),
          timeRow('Fin', end, v => { if (v <= d.start) toast('La fin doit être après le début.'); d.duration = Math.max(15, v - d.start); api.redraw(); }),
          row('Durée', lengthText(Math.min(d.duration, 1440 - d.start))),
          depenseTexte(parseLines(d.exercises)) && row('Calories dépensées', depenseTexte(parseLines(d.exercises))),
          clash && h('p', { class: 'alerte', role: 'alert' }, icon('warn'), `Tu as « ${commitmentTitle(clash.commitment)} » de ${clock(clash.commitment.start)} à ${clock(clash.commitment.end)}.`),
          slots && h('div', { style: { padding: '10px 0' } }, h('p', { class: 'dim petit-texte', style: { 'margin-bottom': '8px' } }, slots.length ? 'Tes créneaux libres ce jour-là' : 'Aucun trou assez long ce jour-là. Raccourcis la séance ou change de jour.'),
            slots.length > 0 && chips(slots.map(s => chip(`${clock(s)} – ${clock(s + d.duration)}`, s === d.start, () => { d.start = s; api.redraw(); })))),
          colorRow(d, api.redraw), toggle('Toutes les semaines', d.weekly, v => { d.weekly = v; if (v && d.autre === undefined) d.autre = autreVersion(d) ?? undefined; api.redraw(); }),
          d.weekly && (typeof d.autre === 'string' || autreVersion(d)) && toggle('Varier les exercices', typeof d.autre === 'string', v => { d.autre = v ? autreVersion(d) ?? original?.autre ?? null : null; api.redraw(); })],
          d.weekly && typeof d.autre === 'string' && `La semaine d’après : ${names(d.autre)}. Et ainsi de suite, une semaine sur deux.`),
        group(d.weekly && typeof d.autre === 'string' ? 'Exercices de cette semaine' : 'Exercices', [parseLines(d.exercises).some(l => !['souplesse', 'echauffement'].includes(store.exercise(l.name)?.muscle) && l.name !== 'Marche tranquille') && menu(d.place, separer(parseLines(d.exercises)).k, k => { d.exercises = remplacer(d.exercises, k); if (typeof d.autre === 'string') d.autre = remplacer(d.autre, k); api.redraw(); }), exerciseRows(d, api.redraw), last && h('div', { class: 'dim petit-texte', style: { padding: '10px 0', 'white-space': 'pre-line' } }, h('b', null, `Dernière fois, le ${Day.text(last.day)}`), '\n' + last.exercises),
          toggle('Séance faite', isDone, v => { isDone = v; })], 'Touche un exercice pour régler les séries et le poids. Coche « Séance faite » pour garder tes charges en historique.'),
        group(null, [action(kept ? 'Gardée dans mes séances' : 'Garder dans mes séances', () => { store.put('bubbles', { id: uid(), name: d.name.trim() || 'Séance', duration: d.duration, color: d.color, exercises: d.exercises, place: d.place }); kept = true; api.redraw(); }, { disabled: kept }),
          !isNew && action('Dupliquer au lendemain', () => { const w = store.vue(save(), day); delete w.autre; store.put('workouts', { ...w, id: uid(), day: Day.shift(day, 1), weekly: false, done: [], plan: false }); api.close(); toast('Copiée au lendemain.'); }),
          !isNew && action('Supprimer', async () => { if (await ask(original.weekly ? 'Supprimer cette séance de toutes les semaines ?' : 'Supprimer cette séance ?', [['oui', 'Supprimer', 'doux rouge']])) { store.drop('workouts', d.id); api.close(); } }, { cls: 'rouge' })])],
    };
  });
}
/** Lance le mode entraînement. La séance se garde toute seule à chaque série : voir `reprendre`. */
export async function lancer(w, original, from, after) {
  const e = enCours();
  if (e) {
    const v = await ask(`« ${e.titre} » n’est pas terminée`, [['reprendre', 'La reprendre', 'fort'], ['garder', 'L’enregistrer, puis commencer', 'doux'], ['jeter', 'La supprimer, puis commencer', 'doux rouge']]);
    if (!v) return;
    if (v === 'reprendre') return reprendre();
    oublier();
    if (v === 'garder') record(e.w, e.original, e.from, e.run, e.jour);
  }
  train(w.name.trim() || 'Séance', w.exercises, run => { after?.(); record(w, original, from, run); }, { w: structuredClone(w), original, from });
}
export function reprendre() {
  const e = enCours();
  if (e) train(e.titre, '', run => record(e.w, e.original, e.from, run, e.jour), { w: e.w, original: e.original, from: e.from }, e);
}
export async function terminer(redraw) {
  const e = enCours(), v = e && await ask('On s’arrête là ?', [['garder', 'Enregistrer ce qui est fait', 'fort'], ['jeter', 'Supprimer', 'doux rouge']], 'Ce que tu as fait compte déjà.');
  if (!v) return;
  oublier();
  if (v === 'garder') record(e.w, e.original, e.from, e.run, e.jour); else redraw();
}
/** Fin de l'entraînement : le plan garde les nouveaux poids, l'historique ce qui a vraiment été fait. */
export function record(workout, original, from, run, jour = Day.today) {
  const d = { ...structuredClone(workout), exercises: run.planText };
  store.saveWorkout(d, { original, from, day: d.weekly ? from : jour, isDone: true, doneText: run.doneText, kcal: run.kcal ?? depense(parseLines(run.doneText)) });
  toast('Séance enregistrée. Fierté autorisée.');
}

// ——— Travail et cours ———
export function editCommitment(c, day, done) {
  const isNew = !c, d = c ? { ...structuredClone(c), name: commitmentTitle(c) } : { id: uid(), kind: 'autre', name: '', monday: Day.week(day)[0], weekdays: [Day.weekday(day)], weekly: true, start: 540, end: 1020, skipped: [] };
  sheet(api => ({
    title: isNew ? 'Nouvel horaire' : 'Mon horaire', left: btn('Annuler', () => api.close()),
    right: btn('Enregistrer', () => { d.name = d.name.trim(); if (!d.name) d.kind = 'autre'; store.put('commitments', d); api.close(); done?.(); toast('C’est noté. On cale le sport autour.'); }, { disabled: !d.weekdays.length || d.start === d.end }),
    body: [group('Pourquoi ?', [textRow('Boulot, cours, dentiste, enfants…', d.name, v => { d.name = v; }, { maxLength: 40, 'aria-label': 'Pourquoi ce moment est pris' })], 'Écris ce que tu veux, ou laisse vide.'),
      group(null, [timeRow('Début', d.start, v => { d.start = v; api.redraw(); }), timeRow('Fin', d.end, v => { d.end = v; api.redraw(); })], d.end < d.start ? `Se termine le lendemain à ${clock(d.end)}.` : d.end === d.start && 'Le début et la fin sont identiques.'),
      group('Jours', [h('div', { class: 'jours-choix' }, Day.week(d.monday).map((x, i) => h('button', { type: 'button', 'aria-label': Day.text(x, { weekday: 'long' }), 'aria-pressed': String(d.weekdays.includes(i)), onclick: () => { d.weekdays = d.weekdays.includes(i) ? d.weekdays.filter(y => y !== i) : [...d.weekdays, i].sort(); api.redraw(); } }, Day.letter(x)))),
        toggle('Toutes les semaines', d.weekly, v => { d.weekly = v; api.redraw(); })], d.weekly ? `À partir de la semaine du ${Day.text(d.monday)}.` : `Seulement la semaine du ${Day.text(d.monday)}. Pratique si tes horaires changent.`),
      !isNew && group(null, [d.weekly && day && action(`Annuler seulement le ${Day.long(day)}`, () => { const saved = structuredClone(c); saved.skipped = [...(saved.skipped || []), day]; store.put('commitments', saved); api.close(); toast('Une journée de libre en plus !'); }),
        action('Supprimer cet horaire', async () => { if (await ask('Supprimer cet horaire de toutes les semaines ?', [['oui', 'Supprimer', 'doux rouge']])) { store.drop('commitments', d.id); api.close(); done?.(); } }, { cls: 'rouge' })])],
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
    const col = h('div', { class: 'colonne', 'data-jour': d, onclick: e => {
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
      draggable(el, w, d, H, redraw);
      col.append(el);
    }
    if (d === today) col.append(h('div', { class: 'maintenant', style: { top: `${nowMinutes() / 60 * H}px` } }));
    return col;
  };
  const grid = h('div', { class: 'grille' + (week ? '' : ' vue-jour') + (days.includes(today) ? '' : ' loin'), onscroll: () => { scroll = grid.scrollTop / H; } },
    h('div', { class: 'heures', style: { '--h': `${H}px`, '--n': String(days.length) } }, h('div', { class: 'gout', 'aria-hidden': 'true' }, Array.from({ length: 23 }, (_, i) => h('span', { style: { top: `${(i + 1) * H}px` } }, `${i + 1} h`))), days.map(column)));
  requestAnimationFrame(() => { grid.scrollTop = (scroll ?? (week ? 6 : Math.max(0, Math.min(17, (store.workouts(shown)[0]?.start ?? 480) / 60 - 1)))) * H; });
  const add = async () => {
    const v = await ask('Ajouter à mon planning', [['sport', 'Séance de sport', 'fort'], ['travail', 'Un moment où je ne suis pas libre']]);
    const d = days.includes(today) ? today : days[0];
    if (v === 'sport') planSession({ name: '', duration: 60, exercises: '' }, d);
    if (v === 'travail') editCommitment(null, d);
  };
  const { done, planned } = store.weekCount(Day.week(shown));
  return h('div', { class: 'pile', style: { gap: '10px' } },
    h('div', { class: 'titre', style: { margin: 0 } }, h('h1', null, 'Mon planning'), iconBtn('plus', 'Ajouter', add, 'vert')),
    seg('Affichage', [[false, 'Jour'], [true, 'Semaine']], week, v => { store.pref('semaine', v); scroll = null; redraw(); }),
    h('div', { class: 'nav-date' }, iconBtn('left', week ? 'Semaine précédente' : 'Jour précédent', () => go(week ? -7 : -1), 'nu'),
      h('span', null, week ? `Semaine du ${Day.text(days[0])}` : Day.long(shown), h('small', { class: 'dim', style: { display: 'block', 'font-weight': 400 } }, planned && !store.prefs.glisse ? 'Maintiens une séance pour la déplacer' : planned ? `${done} sur ${planned} cette semaine` : 'Touche un trou pour caler une séance')),
      iconBtn('right', week ? 'Semaine suivante' : 'Jour suivant', () => go(week ? 7 : 1), 'nu')),
    h('div', null, week && h('div', { class: 'semaine' }, h('span'), h('div', { class: 'tetes' }, days.map(d => h('button', { type: 'button', class: d === today ? 'auj' : '', 'aria-label': `Ouvrir ${Day.long(d)}`, onclick: () => { showDay(d); redraw(); } }, Day.letter(d), h('b', null, String(Number(d.slice(8)))))))), grid),
    !days.includes(today) && btn('Revenir à aujourd’hui', () => { shown = today; redraw(); }, { cls: 'doux' }));
}
/** Appui long, puis glisser pour changer l'heure, et le jour en vue Semaine. À la souris, on glisse directement. */
function draggable(el, w, from, H, redraw) {
  let timer, frame, id = null, x, y, y0, top0, grid, cols, start, to, held = false, tag;
  const long = Math.min(w.duration, 1425);
  const place = () => {
    const y1 = y - y0 + grid.scrollTop - top0;
    start = Math.min(1440 - long, Math.max(0, Math.round((w.start + y1 / H * 60) / 15) * 15));
    // Une séance déjà faite garde son jour.
    const col = w.done.includes(from) ? null : cols.find(c => { const b = c.getBoundingClientRect(); return x >= b.left && x <= b.right; }), home = el.parentNode;
    if (col) to = col.dataset.jour;
    const target = cols.find(c => c.dataset.jour === to);
    el.style.top = `${start / 60 * H}px`;
    el.style.transform = target === home ? '' : `translateX(${target.getBoundingClientRect().left - home.getBoundingClientRect().left}px)`;
    tag.textContent = `${cols.length > 1 ? Day.text(to, { weekday: 'short' }) + ' ' : ''}${clock(start)} – ${clock(start + long)}`;
    tag.style.left = `${Math.min(innerWidth - 105, Math.max(105, x))}px`; tag.style.top = `${Math.max(50, y - 64)}px`;
  };
  // Près du bord, la grille défile toute seule.
  const glide = () => {
    const b = grid.getBoundingClientRect(), low = Math.min(b.bottom, document.querySelector('#onglets').getBoundingClientRect().top), up = Math.max(b.top, 0);
    const step = Math.abs(y - y0) < 12 ? 0 : y > low - 45 ? Math.min(9, (y - low + 45) / 6) : y < up + 45 ? -Math.min(9, (up + 45 - y) / 6) : 0;
    if (step) { grid.scrollTop += step; place(); }
    frame = requestAnimationFrame(glide);
  };
  const lift = () => { clearTimeout(timer); held = true; grid = el.closest('.grille'); cols = [...grid.querySelectorAll('.colonne')]; top0 = grid.scrollTop; to = from; tag = h('div', { class: 'heure-bulle' }); document.body.append(tag); el.classList.add('leve'); navigator.vibrate?.(15); place(); glide(); };
  const move = e => { if (e.pointerId !== id) return; x = e.clientX; y = e.clientY;
    if (held) place(); else if (e.pointerType === 'mouse' ? Math.abs(y - y0) > 5 : Math.hypot(y - y0, x - el.x0) > 8) { if (e.pointerType === 'mouse') lift(); else end(false); } };
  const up = e => { if (e.pointerId === id) end(true); }, cancel = e => { if (e.pointerId === id) end(false); };
  async function end(save) {
    clearTimeout(timer); cancelAnimationFrame(frame); id = null;
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel);
    if (!held) return;
    held = false; tag.remove(); el.moved = true; setTimeout(() => { el.moved = false; }, 60);
    if (!save || (start === w.start && to === from)) return redraw();
    store.pref('glisse', true);
    let all = false;
    if (w.weekly) {
      await new Promise(done => setTimeout(done, 80));
      const v = await ask(`${Day.long(to).replace(/^./, c => c.toUpperCase())} à ${clock(start)}`, [['fois', 'Seulement cette fois', 'fort'], ['tout', 'Toutes les semaines']], 'Cette séance se répète. Je la déplace…');
      if (!v) return redraw();
      all = v === 'tout';
    }
    store.moveWorkout(w, from, to, start, all);
    const clash = store.busy(to).find(b => overlaps(b.start, b.end, start, start + long));
    toast(clash ? `Déplacée à ${clock(start)}, en même temps que « ${commitmentTitle(clash.commitment)} ».` : `Déplacée ${to === from ? '' : Day.text(to, { weekday: 'long' }) + ' '}à ${clock(start)}.`);
  }
  // Posé d'avance : l'iPhone ignore ce blocage du défilement s'il arrive après le début du geste.
  el.addEventListener('touchmove', e => { if (held) e.preventDefault(); }, { passive: false });
  el.addEventListener('pointerdown', e => { if (e.button || id !== null) return; id = e.pointerId; x = el.x0 = e.clientX; y = y0 = e.clientY;
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
    timer = setTimeout(lift, 380); });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
