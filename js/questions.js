// Les questions du début : une par écran, puis un plan clair. On peut y revenir depuis Profil.
import { DATA, Day, clock, target, macros, imc, activite, pos, plain, short, plural, parseLines, joinLines, lineFor, library, lengthText } from './core.js';
import { DOUX } from './doux.js';
import { store } from './store.js';
import { h, icon, btn, chip, seg, stepper, group, row, action, numRow, field, toggle, sheet, ask, toast } from './ui.js';
import { SANS } from './plats.js';
import { newWorkout, freeDays, editCommitment } from './sport.js';

export const BUTS = [
  ['perdre', 'Perte de poids', 'Un peu moins de calories, des plats qui calent, du cardio et du renforcement'],
  ['recomp', 'Recomposition corporelle', 'Perdre du gras et prendre du muscle en même temps, doucement'],
  ['muscle', 'Prise de muscle', 'Un peu plus de calories, beaucoup de protéines, de la musculation'],
  ['masse', 'Prise de masse', 'Nettement plus de calories, des plats copieux, des séances plus longues'],
  ['forme', 'Garder la forme', 'Un équilibre simple entre repas et sport'],
];
export const butTitre = b => BUTS.find(x => x[0] === b)?.[1];
export const choixBut = (value, set) => h('div', { class: 'pile', style: { gap: '10px' } }, BUTS.map(([k, t, s]) => h('button', { type: 'button', class: 'carte choix-but', 'aria-pressed': String(value === k), onclick: () => set(k) }, h('span', null, h('b', null, t), h('small', null, s)), h('span', { class: 'coche' }, icon('check')))));
export const choixSans = (value, set) => h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } }, SANS.map(([k, t]) => chip(t, value.includes(k), () => set(value.includes(k) ? value.filter(x => x !== k) : [...value, k]))));

// ——— Programme de la semaine ———
const CE = 'Corps entier', CA = 'Cardio', JA = 'Jambes et fessiers', PE = 'Pectoraux et triceps', DO = 'Dos et posture', EP = 'Bras et épaules', AB = 'Abdos', DX = DOUX;
const SALLE = { [CE]: 'Corps entier en salle', [CA]: 'Cardio en salle', [JA]: 'Jambes en salle', [PE]: 'Pectoraux et triceps en salle', [DO]: 'Dos et biceps en salle', [EP]: 'Épaules et bras en salle', [AB]: 'Abdos en salle', [DX]: DOUX };
const force = [[CE], [CE, CE], [CE, CE, CE], [JA, PE, DO, CE], [JA, PE, DO, EP, CE]];
const PROGRAMMES = {
  perdre: [[CE], [CE, CA], [CE, CA, CE], [CE, CA, CE, CA], [CE, CA, JA, CA, CE]],
  recomp: [[CE], [CE, CE], [CE, CA, CE], [JA, PE, CA, CE], [JA, PE, CA, DO, CE]],
  muscle: force, masse: force,
  forme: [[CE], [CE, CA], [CE, CA, AB], [CE, CA, DO, JA], [CE, CA, DO, JA, AB]],
};
/** Au-delà de 5 séances, les jours en plus sont doux, placés pour couper la semaine. */
const semaine = (but, n) => { const p = PROGRAMMES[but], x = Math.min(7, Math.max(1, n)); return x < 6 ? p[x - 1] : [...p[4].slice(0, 3), DX, ...p[4].slice(3), ...(x > 6 ? [DX] : [])]; };
function seance(name, place, but) {
  const s = DATA.sessions.find(x => x.place === place && x.name === (place === 'salle' ? SALLE[name] : name)), plus = but === 'masse' && name !== DX;
  let extra = plus ? 2 : 0; // prise de masse : une série de plus sur les deux premiers exercices de force
  const lines = s.exercises.map(e => { const x = library.find(y => y.name === e), l = lineFor(x); if (extra && x.muscle !== 'cardio' && l.sets === 3) { extra--; l.sets++; } return l; });
  return { name: s.name, duration: s.duration + (plus ? 15 : 0), color: s.color, exercises: joinLines(lines), place };
}
/** Séances d'une semaine. `lieux` : maison, salle ou deux (force en salle, cardio, abdos et séances douces à la maison). */
export function programme(but, n, lieux) {
  const names = semaine(but, n), where = names.map(x => (lieux !== 'deux' ? lieux : [CA, AB, DX].includes(x) ? 'maison' : 'salle'));
  if (lieux === 'deux' && n > 1 && !names.some(x => [CA, AB].includes(x))) { const all = names.flatMap((x, i) => (x === CE ? [i] : [])); if (all.length) where[all[Math.floor(all.length / 2)]] = 'maison'; }
  return names.map((x, i) => seance(x, where[i], but));
}
/** Changer de lieu : une séance prête, pas encore modifiée, passe à sa version maison ou salle. */
export function autreLieu(draft, place) {
  const name = Object.keys(SALLE).find(k => [k, SALLE[k]].includes(draft.name)), from = draft.place || 'maison';
  if (!name || name === DX || from === place) return false;
  const old = DATA.sessions.find(x => x.place === from && x.name === draft.name);
  if (!old || parseLines(draft.exercises).map(l => l.name).join() !== old.exercises.join()) return false;
  const { name: title, duration, exercises } = seance(name, place, draft.duration > old.duration ? 'masse' : null);
  Object.assign(draft, { name: title, duration, exercises });
  return true;
}
/** Premier palier : un peu plus que d'habitude, jamais plus que le rythme visé. */
export const depart = (actuel, vise) => Math.min(vise, Math.max(2, actuel + 1));

/** Prépare la semaine sans rien changer : ce qu'on garde, ce qu'on ajoute, ce qui s'arrête. */
export function preparer(list, weekly = true) {
  const demain = Day.shift(Day.today, 1), garde = [], reste = [], used = new Set();
  const actives = store.data.workouts.filter(w => w.weekly && !w.fin);
  list.forEach((s, i) => {
    const w = weekly && actives.filter(x => !garde.some(g => g.w === x) && x.name === s.name && (x.place || 'maison') === s.place).sort((a, b) => !!b.plan - !!a.plan)[0];
    if (w) garde.push({ s: w, w, day: Array.from({ length: 7 }, (_, k) => Day.shift(w.day > demain ? w.day : demain, k)).find(d => Day.weekday(d) === Day.weekday(w.day)), start: w.start });
    else reste.push([s, i]);
  });
  const stop = store.data.workouts.filter(w => w.plan && !garde.some(g => g.w === w) && (w.weekly ? !w.fin : w.day >= demain && !w.done.length)), out = new Set(stop.map(w => w.id)), ajoute = [];
  for (const [s, i] of reste) {
    const wanted = Math.floor(i * 7 / list.length), at = d => Math.round((Day.date(d.day) - Day.date(demain)) / 864e5);
    const best = freeDays(s.duration, 8, out).slice(1).filter(d => d.best !== null && !used.has(d.day) && !store.workouts(d.day).some(w => !out.has(w.id))).sort((a, b) => Math.abs(at(a) - wanted) - Math.abs(at(b) - wanted) || at(a) - at(b))[0];
    if (best) { used.add(best.day); ajoute.push({ s, day: best.day, start: best.best }); }
  }
  return { garde, ajoute, stop, weekly, manque: reste.length - ajoute.length, tout: [...garde, ...ajoute].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.start - b.start)) };
}
/** Applique une semaine préparée. Les séances déjà faites restent dans l'historique. */
export function appliquer({ garde, ajoute, stop, weekly }) {
  const demain = Day.shift(Day.today, 1);
  for (const { w } of garde) w.plan = true;
  for (const w of stop) if (w.weekly && w.day < demain) w.fin = demain; else store.data.workouts.splice(store.data.workouts.indexOf(w), 1);
  for (const { s, day, start } of ajoute) store.saveWorkout(newWorkout(day, start, { ...s, weekly, plan: true }), { from: day, day, isDone: false });
  store.save();
}
/** Deux semaines tenues : on peut proposer une séance de plus. */
export function pretPourPlus() {
  const p = store.data.profile;
  return !!p.but && p.niveau < p.seances && !!p.palier && p.palier <= Day.shift(Day.today, -14) && store.faites >= Math.ceil(p.niveau * 1.5);
}
export const plusTard = () => { store.data.profile.palier = Day.shift(Day.today, -7); store.save(); };
export async function monter() {
  const p = store.data.profile, n = p.niveau + 1, plan = preparer(programme(p.but, n, p.lieux || store.prefs.lieu), store.data.workouts.some(w => w.plan && w.weekly && !w.fin));
  const text = [plan.ajoute.length && `J’ajoute : ${plan.ajoute.map(x => `${x.s.name}, ${Day.text(x.day, { weekday: 'long' })} à ${clock(x.start)}`).join(' ; ')}.`, plan.stop.length && `J’arrête : ${plan.stop.map(w => w.name).join(', ')}.`, plan.manque && `${plural(plan.manque, 'séance')} sans créneau libre, à caler toi-même.`].filter(Boolean).join(' ');
  if (!await ask(`Passer à ${n} séances ?`, [['oui', 'On y va', 'fort']], text)) return;
  Object.assign(p, { niveau: n, palier: Day.today }); appliquer(plan); toast(`${n} séances par semaine. Belle progression !`);
}
/** IMC, glucides et lipides, repliés : utiles à qui veut, invisibles pour les autres. */
export function details(p, t) {
  const m = macros(t), b = imc(p);
  if (!m && !b) return null;
  return h('details', { class: 'carte detail' }, h('summary', null, 'Voir le détail'),
    m && [row('Glucides', `environ ${m.glucides} g`), row('Lipides', `environ ${m.lipides} g`), h('p', { class: 'note' }, 'Des repères pour la journée, pas des chiffres à atteindre au gramme près.')],
    b && [row('IMC', short(b)), h('p', { class: 'note' }, 'Repère pour adulte : entre 18,5 et 25. L’IMC ne distingue pas le muscle du gras. Si tu prends du muscle, il peut monter alors que tout va bien. Il ne compte pas pendant une grossesse.')]);
}

export function openQuestions(done = () => {}) {
  const p = store.data.profile, d = { but: p.but || null, sex: p.sex, age: p.age ? String(p.age) : '', height: p.height ? plain(p.height) : '', weight: p.weight ? plain(p.weight) : '', goal: p.goal ? plain(p.goal) : '', lieux: p.lieux || store.prefs.lieu, actuel: p.actuel ?? 0, seances: p.seances || 3, sans: [...(store.data.sans || [])] };
  let step = 0, weekly = true, placed = false;
  const save = () => {
    const age = Math.floor(pos(d.age) || 0);
    if (!p.niveau || p.actuel !== d.actuel || p.seances !== d.seances) Object.assign(p, { niveau: depart(Math.max(d.actuel, Math.floor(store.faites / 2)), d.seances), palier: Day.today });
    Object.assign(p, { but: d.but, sex: d.sex, lieux: d.lieux, actuel: d.actuel, seances: d.seances, activity: activite(d.actuel) });
    for (const [k, v] of [['age', age], ['height', pos(d.height)], ['weight', pos(d.weight)]]) if (v) p[k] = v; else delete p[k];
    if (d.but === 'perdre' && pos(d.goal)) p.goal = pos(d.goal); else if (d.but !== 'forme' || !pos(d.goal)) delete p.goal;
    store.data.sans = d.sans;
    store.pref('vue', d.lieux); if (d.lieux !== 'deux') store.pref('lieu', d.lieux); store.pref('repos', { muscle: 90, recomp: 90, masse: 120 }[d.but] || 60); store.save();
  };
  sheet(api => {
    const go = n => { step = n; if (n === 4) save(); api.redraw(); api.box.querySelector('.corps').scrollTop = 0; };
    const head = (t, s) => h('div', { style: { margin: '14px 0 20px' } }, h('h2', { class: 'question-titre' }, t), s && h('p', { class: 'dim', style: { 'margin-top': '4px' } }, s));
    const steps = [
      () => [head('Quel est ton objectif ?', 'Tes repas et tes séances vont s’adapter.'), choixBut(d.but, v => { d.but = v; api.redraw(); })],
      () => [head('Parle-moi de toi', 'Pour calculer tes besoins. Tout reste sur ton appareil.'), group(null, [field('Sexe (pour la formule)', h('select', { onchange: e => { d.sex = e.target.value; } }, [['female', 'Femme'], ['male', 'Homme']].map(([v, t]) => h('option', { value: v, selected: v === d.sex }, t)))),
        numRow('Âge', d.age, 'ans', v => { d.age = v; }), numRow('Taille', d.height, 'cm', v => { d.height = v; }), numRow('Poids actuel', d.weight, 'kg', v => { d.weight = v; }), d.but === 'perdre' && numRow('Poids objectif (option)', d.goal, 'kg', v => { d.goal = v; })], 'Tu peux laisser vide : tu auras quand même des plats et un programme, mais pas de calories personnalisées.')],
      () => [head('Et côté sport ?', 'Mieux vaut peu de séances, mais tenues.'), group('Où ?', [h('div', { class: 'rang' }, h('div', { style: { flex: 1 } }, seg('Lieu', [['maison', 'Maison'], ['salle', 'Salle'], ['deux', 'Les deux']], d.lieux, v => { d.lieux = v; api.redraw(); })))], d.lieux === 'deux' && 'La musculation surtout en salle, le reste à la maison. Tu pourras changer le lieu de chaque séance.'),
        group('Aujourd’hui, tu en fais combien ?', [stepper(v => (v ? `${plural(v, 'séance')} par semaine` : 'Pas encore de sport'), d.actuel, { min: 0, max: 7 }, v => { d.actuel = v; })], 'Tes calories partent de là, pas de ce que tu vises.'),
        group('Et tu voudrais en faire combien ?', [stepper(v => `${plural(v, 'séance')} par semaine`, d.seances, { min: 1, max: 7 }, v => { d.seances = v; })], 'Au-dessus de 5, les jours en plus sont doux : marche et étirements. En cas de douleur, de grossesse ou de problème de santé, demande d’abord l’avis d’un médecin.')],
      () => [head('Tu ne manges pas de…', 'Si tu manges de tout, ne touche rien.'), choixSans(d.sans, v => { d.sans = v; api.redraw(); }), h('p', { class: 'note', style: { margin: '16px 0 0' } }, 'En cas d’allergie, vérifie toujours les étiquettes.')],
      plan,
    ];
    const semaineDuPlan = () => preparer(programme(d.but, p.niveau, d.lieux), weekly);
    function plan() {
      const t = target(store.profil), diff = t?.need ? t.kcal - t.need : 0, plan = semaineDuPlan(), suite = Array.from({ length: p.seances - p.niveau }, (_, i) => p.niveau + 1 + i);
      const autres = store.data.workouts.filter(w => w.weekly && !w.fin && !w.plan && !plan.garde.some(g => g.w === w)).length;
      return [head('Ton plan est prêt', butTitre(d.but)),
        t ? group('Tes repères par jour', [row('Calories', `${t.kcal} kcal`), t.protein > 0 && row('Protéines', `${t.protein} g`), t.note && h('p', { class: 'alerte' }, icon('warn'), t.note)], t.need && !p.manualKcal && (Math.abs(diff) < 20 ? 'Autant que ce que ton corps dépense.' : `${Math.abs(Math.round(diff / 10) * 10)} kcal de ${diff > 0 ? 'plus' : 'moins'} que ce que ton corps dépense. C’est une estimation, pas une règle.`))
          : h('p', { class: 'carte dim', style: { 'margin-bottom': '22px' } }, 'Ajoute ton âge, ta taille et ton poids dans Profil pour voir tes calories.'),
        details(store.profil, t),
        group('Ton rythme', [h('div', { class: 'paliers' }, h('span', { class: 'ici' }, h('b', null, String(p.niveau)), 'pour commencer'), suite.slice(0, -1).map(n => h('span', null, h('b', null, String(n)))), suite.length > 0 && h('span', null, h('b', null, String(p.seances)), 'ton objectif'))],
          suite.length ? 'Séances par semaine. Après deux semaines bien tenues, je te propose d’en ajouter une. Tes calories suivront.' : 'Séances par semaine.'),
        placed ? h('p', { class: 'carte', style: { 'margin-bottom': '22px' } }, h('b', { class: 'accent' }, 'C’est calé ! '), 'Tes séances t’attendent dans ton planning.')
          : [group('Ton programme', [plan.tout.map(({ s, w, day, start }) => h('div', { class: 'seance', style: { '--c': `var(--${s.color})` } }, h('span', null, h('b', null, s.name), h('small', null, `${Day.text(day, { weekday: 'long', day: 'numeric', month: 'long' })}, ${clock(start)}, ${lengthText(s.duration)}${d.lieux === 'deux' && s.place !== 'salle' ? ', à la maison' : ''}${w ? ', déjà calée' : ''}`)))), plan.tout.length > 0 && toggle('Répéter toutes les semaines', weekly, v => { weekly = v; api.redraw(); })],
            [plan.tout.length ? 'Tu pourras tout déplacer ou modifier.' : 'Tes prochains jours sont déjà pris. Tu trouveras tes séances conseillées dans Sport.', plan.tout.length > 0 && plan.manque > 0 && ` ${plural(plan.manque, 'séance')} sans créneau libre cette semaine.`, plan.stop.length > 0 && ' Cette semaine remplace ton programme d’avant.', autres > 0 && ` Tu as aussi ${plural(autres, 'autre')} ${autres > 1 ? 'séances' : 'séance'} toutes les semaines : je n’y touche pas.`].filter(Boolean).join('')),
          group('Tu travailles ou tu as cours ?', [action('Ajouter mes horaires', () => editCommitment(null, Day.today, () => api.redraw()), { ic: 'travail' })], 'Les séances se placeront autour.')]];
    }
    const next = step === 4 ? [!placed && semaineDuPlan().tout.length > 0 && btn('Caler ces séances', () => { appliquer(semaineDuPlan()); placed = true; toast('Programme calé. À toi de jouer !'); api.redraw(); }, { cls: 'principal' }), btn(placed ? 'C’est parti' : 'Sans les séances', () => { api.close(); done(); }, { cls: placed ? 'principal' : '' })]
      : btn('Continuer', () => {
        if (step === 1) for (const [v, a, b, t] of [[d.age, 10, 110, 'Vérifie ton âge.'], [d.height, 100, 230, 'Vérifie ta taille, en centimètres.'], [d.weight, 25, 300, 'Vérifie ton poids, en kilos.'], [d.but === 'perdre' ? d.goal : '', 25, 300, 'Vérifie ton poids objectif.']]) if (v.trim() && !(pos(v) >= a && pos(v) <= b)) return toast(t);
        go(step + 1);
      }, { cls: 'principal', disabled: !d.but });
    return { title: step < 4 ? `Question ${step + 1} sur 4` : 'Ton plan', left: step ? btn('Retour', () => go(step - 1)) : btn('Plus tard', () => { api.close(); done(); }), body: [h('div', { class: 'progres', 'aria-hidden': 'true' }, h('i', { style: { '--v': `${(step + 1) * 20}%` } })), steps[step]()], foot: next };
  });
}
