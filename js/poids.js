import { Day, num, pos, short, plural, parseLines, detail, countOf, secondsOf } from './core.js';
import { store } from './store.js';
import { h, btn, iconBtn, group, row, action, field, numRow, seg, sheet, ask, toast } from './ui.js';

const draft = { day: null, kg: '', waist: '' };
let range = 30, onglet = 'sport';
function chart(list, { goal = null, trend = w => w.kg, label = 'pesées', unit = 'kilos' } = {}) {
  const W = 340, H = 220, L = 34, R = 10, T = 10, B = 26, x0 = Day.date(list[0].day).getTime(), x1 = Day.date(list.at(-1).day).getTime();
  const values = [...list.map(w => w.kg), ...(goal ? [goal] : [])], lo = Math.min(...values) - 1, hi = Math.max(...values) + 1;
  const X = d => (x1 === x0 ? (L + W - R) / 2 : L + (Day.date(d).getTime() - x0) / (x1 - x0) * (W - L - R)), Y = v => T + (hi - v) / (hi - lo) * (H - T - B), f = v => v.toFixed(1);
  const step = [0.5, 1, 2, 5, 10, 20, 50].find(s => (hi - lo) / s <= 5) || 100, ticks = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  const small = { day: 'numeric', month: 'short' };
  return h('div', { role: 'img', 'aria-label': `Courbe de ${list.length} ${label}, de ${short(list[0].kg)} à ${short(list.at(-1).kg)} ${unit}`, svg: `<svg class="courbe" viewBox="0 0 ${W} ${H}">`
    + ticks.map(v => `<path d="M${L} ${f(Y(v))}H${W - R}" stroke="#2a3843"/><text x="${L - 6}" y="${f(Y(v) + 4)}" text-anchor="end">${short(v)}</text>`).join('')
    + (goal ? `<path d="M${L} ${f(Y(goal))}H${W - R}" stroke="#a3b3be" stroke-dasharray="6 5"/>` : '')
    + `<path d="${list.map((w, i) => `${i ? 'L' : 'M'}${f(X(w.day))} ${f(Y(trend(w)))}`).join('')}" fill="none" stroke="#4fd1c0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
    + list.map(w => `<circle cx="${f(X(w.day))}" cy="${f(Y(w.kg))}" r="3.500" fill="#7d93a3"/>`).join('')
    + (x1 === x0 ? `<text x="${X(list[0].day)}" y="${H - 6}" text-anchor="middle">${Day.text(list[0].day, small)}</text>` : `<text x="${L}" y="${H - 6}">${Day.text(list[0].day, small)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${Day.text(list.at(-1).day, small)}</text>`) + '</svg>' });
}
/** Progrès d'un exercice : le poids le plus lourd de chaque séance, sinon les répétitions ou la durée. */
export function progres() {
  const all = new Map();
  for (const log of store.data.logs.toSorted((a, b) => (a.day < b.day ? -1 : 1))) for (const l of parseLines(log.exercises)) {
    // L'échauffement et les étirements ne sont pas des progrès à suivre.
    if (!l.sets || ['souplesse', 'echauffement'].includes(store.exercise(l.name)?.muscle) || (l.sets === 1 && secondsOf(l) >= 60 && secondsOf(l) <= 300)) continue;
    if (!all.has(l.name)) all.set(l.name, []);
    all.get(l.name).push({ day: log.day, l });
  }
  return [...all].map(([name, list]) => {
    const kg = list.some(x => x.l.kg), secs = !kg && list.some(x => secondsOf(x.l)), min = secs && list.every(x => secondsOf(x.l) >= 60), unit = kg ? 'kg' : min ? 'min' : secs ? 's' : 'répétitions';
    const val = l => (kg ? l.kg : secs ? secondsOf(l) / (min ? 60 : 1) : countOf(l)), days = new Map();
    for (const x of list) { const v = val(x.l); if (v) days.set(x.day, Math.max(v, days.get(x.day) || 0)); }
    const points = [...days].map(([day, v]) => ({ day, kg: v }));
    return { name, list, points, unit, gain: points.length > 1 ? points.at(-1).kg - points[0].kg : 0 };
  }).sort((a, b) => (a.list.at(-1).day < b.list.at(-1).day ? 1 : a.list.at(-1).day > b.list.at(-1).day ? -1 : b.list.length - a.list.length));
}
const jourCourt = d => Day.text(d, { day: 'numeric', month: 'short' });
const openExo = x => sheet(() => ({ title: x.name, body: [x.points.length > 1 ? group('Mon évolution', [chart(x.points, { label: 'séances', unit: x.unit })], x.unit === 'kg' ? 'Le poids le plus lourd de chaque séance, en kilos.' : x.unit === 's' ? 'La durée d’une série, en secondes.' : x.unit === 'min' ? 'La durée, en minutes.' : 'Les répétitions par série.') : h('p', { class: 'carte dim', style: { 'margin-bottom': '22px' } }, 'La courbe arrive dès la deuxième fois.'),
  group('Séance par séance', x.list.toReversed().map(({ day, l }) => row(Day.text(day), detail(l))))] }));
const openLog = log => sheet(() => ({ title: log.name, body: group(Day.long(log.day), [log.kcal > 0 && store.prefs.depense !== false && row('Calories dépensées', `environ ${log.kcal} kcal`), parseLines(log.exercises).map(l => row(l.name, detail(l)))]) }));
function semaines() {
  const list = Array.from({ length: 8 }, (_, i) => Day.week(Day.shift(Day.today, (i - 7) * 7))).map(w => ({ d: w[0], n: store.weekCount(w).done })), max = Math.max(3, ...list.map(x => x.n));
  return h('div', { class: 'barres', role: 'img', 'aria-label': `Séances faites par semaine : ${list.map(x => `${jourCourt(x.d)}, ${x.n}`).join(' ; ')}` }, list.map((x, i) => h('div', null, h('span', null, x.n ? String(x.n) : ''), h('i', { style: { height: `${Math.max(3, x.n / max * 96)}px` }, class: x.n ? '' : 'vide' }), h('small', null, i === 7 ? 'en cours' : i % 2 ? '' : jourCourt(x.d)))));
}
function sportProgres(redraw) {
  const logs = store.data.logs.toSorted((a, b) => (a.day < b.day ? 1 : -1)), exos = progres(), mois = Day.today.slice(0, 7);
  let faites = 0; for (let d = `${mois}-01`; d <= Day.today; d = Day.shift(d, 1)) faites += store.workouts(d).filter(w => w.done.includes(d)).length;
  if (!logs.length && !faites && !store.data.workouts.some(w => w.done.length)) return h('p', { class: 'carte dim', style: { 'text-align': 'center', padding: '34px 20px' } }, 'Ta première séance s’affichera ici. Note tes poids pendant l’entraînement, et tu les verras monter.');
  const plus = x => (x.gain > 0 ? `+${short(x.gain)} ${x.unit === 'répétitions' ? 'rép.' : x.unit}` : x.points.length ? `${short(x.points.at(-1).kg)} ${x.unit === 'répétitions' ? 'rép.' : x.unit}` : '');
  return h('div', null, h('div', { class: 'deux', style: { 'margin-bottom': '22px' } }, [[faites, `séance${faites > 1 ? 's' : ''} ce mois-ci`], [store.streak, `semaine${store.streak > 1 ? 's' : ''} d’affilée`]].map(([n, t]) => h('section', { class: 'carte' }, h('p', { class: 'grand' }, String(n)), h('p', { class: 'dim petit-texte' }, t)))),
    group('Mes huit dernières semaines', [semaines()], 'Séances faites chaque semaine.'),
    exos.length > 0 && group('Mes exercices', exos.slice(0, tout ? 99 : 6).map(x => action(x.name, () => openExo(x), { value: h('span', x.gain > 0 ? { class: 'accent fort' } : null, plus(x)) })).concat(!tout && exos.length > 6 ? action(`Voir les ${exos.length} exercices`, () => { tout = true; redraw(); }, { ic: 'down' }) : []), 'En vert, ce que tu as gagné depuis ta première fois.'),
    logs.length > 0 && group('Mes dernières séances', logs.slice(0, 5).map(l => action(l.name, () => openLog(l), { value: jourCourt(l.day) }))));
}
let tout = false;
export function weightView(redraw) {
  return h('div', null, h('h1', { style: { margin: '0 0 16px' } }, 'Mes progrès'), h('div', { style: { 'margin-bottom': '20px' } }, seg('Voir', [['sport', 'Sport'], ['poids', 'Poids']], onglet, v => { onglet = v; redraw(); })), onglet === 'sport' ? sportProgres(redraw) : poidsView(redraw));
}
function poidsView(redraw) {
  const today = Day.today, all = store.data.weighIns, list = range ? all.filter(w => w.day >= Day.shift(today, -range)) : all;
  const ok = btn('Enregistrer', () => {
    const kg = pos(draft.kg); if (!kg) return;
    const w = { day: draft.day || today, kg }, waist = pos(draft.waist); if (waist) w.waist = waist;
    Object.assign(draft, { day: null, kg: '', waist: '' }); document.activeElement?.blur(); store.weigh(w); redraw(); toast(w.day === store.data.weighIns.at(-1).day ? 'Pesée notée. Tes repères suivent.' : 'Pesée notée.');
  }, { cls: 'fort plein', disabled: !pos(draft.kg) });
  return h('div', null,
    group('Nouvelle pesée', [field('Date', h('input', { type: 'date', max: today, value: draft.day || today, onchange: e => { draft.day = e.target.value && e.target.value <= today ? e.target.value : null; if (!draft.day) e.target.value = today; } })),
      numRow('Poids', draft.kg, 'kg', v => { draft.kg = v; ok.disabled = !pos(v); }), numRow('Tour de taille (option)', draft.waist, 'cm', v => { draft.waist = v; }), h('div', { style: { padding: '10px 0' } }, ok)]),
    group('Ma courbe', [h('div', { style: { padding: '12px 0' } }, seg('Période', [[30, '1 mois'], [90, '3 mois'], [0, 'Tout']], range, v => { range = v; redraw(); }),
      list.length ? chart(list, { goal: store.data.profile.goal, trend: w => store.trend(w.day) }) : h('p', { class: 'dim', style: { 'text-align': 'center', padding: '34px 10px' } }, all.length ? 'Pas de pesée sur cette période.' : 'Ta courbe commencera ici. Sans pression, quand tu veux.'))], 'Points : tes pesées. Courbe : moyenne sur 7 jours. Pointillés : objectif.'),
    list.length > 0 && group('Historique', list.toReversed().map(w => h('div', { class: 'rang' }, h('span', { class: 'nom' }, Day.text(w.day, { day: 'numeric', month: 'long', year: 'numeric' })), h('span', { class: 'valeur' }, `${short(w.kg)} kg${w.waist ? `, taille ${short(w.waist)} cm` : ''}`),
      iconBtn('x', `Supprimer la pesée du ${Day.text(w.day)}`, async () => { if (await ask('Supprimer cette pesée ?', [['oui', 'Supprimer', 'doux rouge']])) { store.unweigh(w.day); } }, 'nu')))));
}
