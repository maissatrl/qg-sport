// Matériel et niveau : ils décident des exercices proposés. Sans réponse, on ne retire rien.
import { library, tutorial, lineFor } from './core.js';
import { store } from './store.js';

export const MATERIEL = [['halteres', 'Haltères'], ['elastique', 'Élastique'], ['corde', 'Corde à sauter']];
/** Exercices techniques ou exigeants, gardés pour plus tard quand on débute. */
const EXIGEANT = ['Burpees', 'Pompes', 'Pompes piquées', 'Fente bulgare', 'Squat à la barre', 'Tractions assistées', 'Soulevé de terre roumain (RDL)', 'Relevé de jambes', 'Développé couché', 'Développé incliné haltères', 'Mountain climber', 'Pompes serrées', 'Squat sauté', 'Soulevé de terre une jambe'];
const besoin = name => {
  const q = tutorial(name)?.equipment || '';
  return /option/.test(q) ? null : /halt[eè]re/i.test(q) ? 'halteres' : /^Élastique/.test(q) ? 'elastique' : q === 'Corde' ? 'corde' : null;
};
export const faisable = (name, place) => {
  if (place !== 'maison') return true;
  const b = besoin(name), m = store.data.profile.materiel;
  return !tutorial(name)?.gymOnly && !(b && m && !m.includes(b));
};
export const debutant = () => store.data.profile.debutant === true;
export const convient = (name, place) => faisable(name, place) && !(debutant() && EXIGEANT.includes(name));
/** Séries et durées proposées. Quand on débute : une série de moins, et 20 secondes au lieu de 30. */
export function ligne(x) {
  const e = typeof x === 'string' ? library.find(y => y.name === x) : x, l = lineFor(e);
  if (!debutant() || ['souplesse', 'echauffement'].includes(e.muscle)) return l;
  return { ...l, sets: l.sets > 2 ? l.sets - 1 : l.sets, reps: l.reps.replace(/^30 s/, '20 s') };
}
export const materielTexte = () => {
  const m = store.data.profile.materiel;
  return !m ? 'À préciser' : m.length ? MATERIEL.filter(([k]) => m.includes(k)).map(x => x[1]).join(', ') : 'Aucun';
};
