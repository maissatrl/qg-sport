// L'échauffement au choix : une machine, une marche, des mouvements dynamiques selon les muscles du jour, ou rien.
import { library, tutorial, parseLines, joinLines } from './core.js';
import { store } from './store.js';
import { h, field } from './ui.js';
import { ligne, faisable } from './niveau.js';

export const HAUT = ['pectoraux', 'dorsaux', 'trapezes', 'epaules', 'biceps', 'triceps', 'avantBras'], BAS = ['fessiers', 'quadriceps', 'ischios', 'adducteurs', 'mollets'];
const SALLE = [['velo', 'Vélo'], ['tapis', 'Tapis', 'Marche inclinée sur tapis'], ['escalier', 'Escalier', 'Escalier à la machine'], ['elliptique', 'Vélo elliptique'], ['rameur', 'Rameur']];
const MAISON = [['marche', 'Marche sur place', 'Marche sur place rapide'], ['corde', 'Corde à sauter']];
const AUTRES = [['dynamique', 'Dynamique'], ['sans', 'Sans échauffement']];
const TOUS = [...SALLE, ...MAISON, ...AUTRES], nomDe = ([, titre, nom]) => nom || titre;
const DYNAMIQUE = {
  haut: ['Talons-fesses', 'Cercles de bras', 'Ouvertures de bras', 'Chenille'],
  bas: ['Talons-fesses', 'Balancements de jambe', 'Ouvertures de hanches', 'Squats lents'],
  corps: ['Talons-fesses', 'Cercles de bras', 'Balancements de jambe', 'Chenille'],
  abdos: ['Talons-fesses', 'Cercles de bras', 'Rotations debout', 'Chenille'],
};
export const parDefaut = place => (place === 'salle' ? 'velo' : 'marche');
const choix = place => (place === 'salle' ? [...SALLE, ...AUTRES] : [AUTRES[0], ...MAISON.filter(x => faisable(nomDe(x), place)), AUTRES[1]]);
/** Le dernier choix de la personne pour ce lieu. */
export function prefere(place) {
  const k = store.prefs.echauffe?.[place];
  return choix(place).some(x => x[0] === k) ? k : place === 'salle' ? 'velo' : 'dynamique';
}
export const memoriser = (place, k) => store.pref('echauffe', { ...store.prefs.echauffe, [place]: k });
/** Ce que la séance travaille, pour choisir les bons mouvements. */
function zone(lines) {
  const n = z => lines.filter(l => (tutorial(l.name)?.main ?? []).some(x => z.includes(x))).length, haut = n(HAUT), bas = n(BAS);
  return haut && bas ? (haut >= 3 * bas ? 'haut' : bas >= 3 * haut ? 'bas' : 'corps') : haut ? 'haut' : bas ? 'bas' : 'abdos';
}
export function lignes(k, seance) {
  if (k === 'sans') return [];
  if (k === 'dynamique') return DYNAMIQUE[zone(seance.filter(l => store.exercise(l.name)?.muscle !== 'souplesse'))].map(ligne);
  return [{ ...ligne(nomDe(TOUS.find(x => x[0] === k))), sets: 1, reps: '5 min' }];
}
const dynamique = l => library.find(e => e.name === l.name)?.muscle === 'echauffement';
/** Sépare l'échauffement du reste. À partir de 10 minutes, une machine fait partie de la séance. */
export function separer(lines) {
  let n = 0;
  while (n < lines.length && dynamique(lines[n])) n++;
  if (n) return { k: 'dynamique', reste: lines.slice(n) };
  const [l] = lines, m = l?.sets === 1 && /^(\d+) min/.exec(l.reps), t = m && m[1] < 10 && TOUS.find(x => nomDe(x) === l.name);
  return t ? { k: t[0], reste: lines.slice(1) } : { k: 'sans', reste: lines };
}
export function remplacer(texte, k) { const { reste } = separer(parseLines(texte)); return joinLines([...lignes(k, reste), ...reste]); }
/** Menu déroulant. */
export function menu(place, k, change) {
  const list = choix(place), actuel = TOUS.find(x => x[0] === k);
  return field('Échauffement', h('select', { onchange: e => change(e.target.value) }, (list.includes(actuel) ? list : [actuel, ...list]).map(([v, t]) => h('option', { value: v, selected: v === k }, t))));
}
