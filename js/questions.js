// Les questions du début : une par écran, puis un plan clair. On peut y revenir depuis Profil.
import { DATA, Day, clock, target, pos, plain, plural, parseLines, joinLines, lineFor, library, lengthText } from './core.js';
import { store } from './store.js';
import { h, icon, btn, chip, seg, stepper, group, row, action, numRow, field, toggle, sheet, toast } from './ui.js';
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
const CE = 'Corps entier', CA = 'Cardio', JA = 'Jambes et fessiers', PE = 'Pectoraux et triceps', DO = 'Dos et posture', EP = 'Bras et épaules', AB = 'Abdos';
const SALLE = { [CE]: 'Corps entier en salle', [CA]: 'Cardio en salle', [JA]: 'Jambes en salle', [PE]: 'Pectoraux et triceps en salle', [DO]: 'Dos et biceps en salle', [EP]: 'Épaules et bras en salle', [AB]: 'Abdos en salle' };
const force = [[CE], [CE, CE], [CE, CE, CE], [JA, PE, DO, CE], [JA, PE, DO, EP, CE]];
const PROGRAMMES = {
  perdre: [[CE], [CE, CA], [CE, CA, CE], [CE, CA, CE, CA], [CE, CA, JA, CA, CE]],
  recomp: [[CE], [CE, CE], [CE, CA, CE], [JA, PE, CA, CE], [JA, PE, CA, DO, CE]],
  muscle: force, masse: force,
  forme: [[CE], [CE, CA], [CE, CA, AB], [CE, CA, DO, JA], [CE, CA, DO, JA, AB]],
};
export function programme(but, n, lieu) {
  return PROGRAMMES[but][Math.min(5, Math.max(1, n)) - 1].map(name => {
    const s = DATA.sessions.find(x => x.name === (lieu === 'salle' ? SALLE[name] : name));
    let extra = but === 'masse' ? 2 : 0; // prise de masse : une série de plus sur les deux premiers exercices de force
    const lines = s.exercises.map(e => { const x = library.find(y => y.name === e), l = lineFor(x); if (extra && x.muscle !== 'cardio' && l.sets === 3) { extra--; l.sets++; } return l; });
    return { name: s.name, duration: s.duration + (but === 'masse' ? 15 : 0), color: s.color, exercises: joinLines(lines), place: s.place };
  });
}
/** Répartit les séances sur les sept prochains jours, dans des trous libres, sans charger un jour déjà pris. */
export function repartir(list) {
  const days = longest => freeDays(longest, 8).slice(1).filter(d => d.best !== null && !store.workouts(d.day).length), used = new Set(), out = [];
  list.forEach((s, i) => {
    const wanted = Math.floor(i * 7 / list.length), all = days(s.duration).filter(d => !used.has(d.day)), at = d => Math.round((Day.date(d.day) - Day.date(Day.today)) / 864e5) - 1;
    const best = all.sort((a, b) => Math.abs(at(a) - wanted) - Math.abs(at(b) - wanted) || at(a) - at(b))[0];
    if (best) { used.add(best.day); out.push({ s, day: best.day, start: best.best }); }
  });
  return out.sort((a, b) => (a.day < b.day ? -1 : 1));
}

export function openQuestions(done = () => {}) {
  const p = store.data.profile, d = { but: p.but || null, sex: p.sex, age: p.age ? String(p.age) : '', height: p.height ? plain(p.height) : '', weight: p.weight ? plain(p.weight) : '', goal: p.goal ? plain(p.goal) : '', lieu: store.prefs.lieu, seances: p.seances || 3, sans: [...(store.data.sans || [])] };
  let step = 0, weekly = true, placed = false;
  const save = () => {
    const age = Math.floor(pos(d.age) || 0);
    Object.assign(p, { but: d.but, sex: d.sex, seances: d.seances, activity: d.seances < 2 ? 1.3 : d.seances < 4 ? 1.45 : 1.6 });
    for (const [k, v] of [['age', age], ['height', pos(d.height)], ['weight', pos(d.weight)]]) if (v) p[k] = v; else delete p[k];
    if (d.but === 'perdre' && pos(d.goal)) p.goal = pos(d.goal); else if (d.but !== 'forme' || !pos(d.goal)) delete p.goal;
    store.data.sans = d.sans;
    store.pref('lieu', d.lieu); store.pref('repos', { muscle: 90, recomp: 90, masse: 120 }[d.but] || 60); store.save();
  };
  sheet(api => {
    const go = n => { step = n; if (n === 4) save(); api.redraw(); api.box.querySelector('.corps').scrollTop = 0; };
    const head = (t, s) => h('div', { style: { margin: '14px 0 20px' } }, h('h2', { class: 'question-titre' }, t), s && h('p', { class: 'dim', style: { 'margin-top': '4px' } }, s));
    const steps = [
      () => [head('Quel est ton objectif ?', 'Tes repas et tes séances vont s’adapter.'), choixBut(d.but, v => { d.but = v; api.redraw(); })],
      () => [head('Parle-moi de toi', 'Pour calculer tes besoins. Tout reste sur ton appareil.'), group(null, [field('Sexe (pour la formule)', h('select', { onchange: e => { d.sex = e.target.value; } }, [['female', 'Femme'], ['male', 'Homme']].map(([v, t]) => h('option', { value: v, selected: v === d.sex }, t)))),
        numRow('Âge', d.age, 'ans', v => { d.age = v; }), numRow('Taille', d.height, 'cm', v => { d.height = v; }), numRow('Poids actuel', d.weight, 'kg', v => { d.weight = v; }), d.but === 'perdre' && numRow('Poids objectif (option)', d.goal, 'kg', v => { d.goal = v; })], 'Tu peux laisser vide : tu auras quand même des plats et un programme, mais pas de calories personnalisées.')],
      () => [head('Et côté sport ?', 'Mieux vaut peu de séances, mais tenues.'), group('Où ?', [h('div', { class: 'rang' }, h('div', { style: { flex: 1 } }, seg('Lieu', [['maison', 'À la maison'], ['salle', 'En salle']], d.lieu, v => { d.lieu = v; api.redraw(); })))]), group('Combien de fois ?', [stepper(v => `${plural(v, 'séance')} par semaine`, d.seances, { min: 1, max: 5 }, v => { d.seances = v; })], 'En cas de douleur, de grossesse ou de problème de santé, demande d’abord l’avis d’un médecin.')],
      () => [head('Tu ne manges pas de…', 'Si tu manges de tout, ne touche rien.'), choixSans(d.sans, v => { d.sans = v; api.redraw(); }), h('p', { class: 'note', style: { margin: '16px 0 0' } }, 'En cas d’allergie, vérifie toujours les étiquettes.')],
      plan,
    ];
    function plan() {
      const t = target(p), slots = repartir(programme(d.but, d.seances, d.lieu)), diff = t?.need ? t.kcal - t.need : 0;
      return [head('Ton plan est prêt', butTitre(d.but)),
        t ? group('Tes repères par jour', [row('Calories', `${t.kcal} kcal`), row('Protéines', `${t.protein} g`), t.note && h('p', { class: 'alerte' }, icon('warn'), t.note)], t.need && !p.manualKcal && (Math.abs(diff) < 20 ? 'Autant que ce que ton corps dépense.' : `${Math.abs(Math.round(diff / 10) * 10)} kcal de ${diff > 0 ? 'plus' : 'moins'} que ce que ton corps dépense. C’est une estimation, pas une règle.`))
          : h('p', { class: 'carte dim', style: { 'margin-bottom': '22px' } }, 'Ajoute ton âge, ta taille et ton poids dans Profil pour voir tes calories.'),
        placed ? h('p', { class: 'carte', style: { 'margin-bottom': '22px' } }, h('b', { class: 'accent' }, 'C’est calé ! '), 'Tes séances t’attendent dans ton planning.')
          : [group('Ton programme', [slots.map(({ s, day, start }) => h('div', { class: 'seance', style: { '--c': `var(--${s.color})` } }, h('span', null, h('b', null, s.name), h('small', null, `${Day.text(day, { weekday: 'long', day: 'numeric', month: 'long' })}, ${clock(start)}, ${lengthText(s.duration)}, ${plural(parseLines(s.exercises).length, 'exercice')}`)))), slots.length > 0 && toggle('Répéter toutes les semaines', weekly, v => { weekly = v; })],
            slots.length ? 'Tu pourras tout déplacer ou modifier.' : 'Tes prochains jours sont déjà pris. Tu trouveras tes séances conseillées dans Sport.'),
          group('Tu travailles ou tu as cours ?', [action('Ajouter mes horaires', () => editCommitment(null, Day.today, () => api.redraw()), { ic: 'travail' })], 'Les séances se placeront autour.')]];
    }
    const next = step === 4 ? [!placed && repartir(programme(d.but, d.seances, d.lieu)).length > 0 && btn('Caler ces séances', () => { for (const { s, day, start } of repartir(programme(d.but, d.seances, d.lieu))) store.saveWorkout(newWorkout(day, start, { ...s, weekly }), { from: day, day, isDone: false }); placed = true; toast('Programme calé. À toi de jouer !'); api.redraw(); }, { cls: 'principal' }), btn(placed ? 'C’est parti' : 'Sans les séances', () => { api.close(); done(); }, { cls: placed ? 'principal' : '' })]
      : btn('Continuer', () => {
        if (step === 1) for (const [v, a, b, t] of [[d.age, 10, 110, 'Vérifie ton âge.'], [d.height, 100, 230, 'Vérifie ta taille, en centimètres.'], [d.weight, 25, 300, 'Vérifie ton poids, en kilos.'], [d.but === 'perdre' ? d.goal : '', 25, 300, 'Vérifie ton poids objectif.']]) if (v.trim() && !(pos(v) >= a && pos(v) <= b)) return toast(t);
        go(step + 1);
      }, { cls: 'principal', disabled: !d.but });
    return { title: step < 4 ? `Question ${step + 1} sur 4` : 'Ton plan', left: step ? btn('Retour', () => go(step - 1)) : btn('Plus tard', () => { api.close(); done(); }), body: [h('div', { class: 'progres', 'aria-hidden': 'true' }, h('i', { style: { '--v': `${(step + 1) * 20}%` } })), steps[step]()], foot: next };
  });
}
