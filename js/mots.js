// Mots du jour. Toujours neutres : ils parlent du geste, jamais du corps ni de ce qu'on mange.
import { Day } from './core.js';
const JOUR = ['Dix minutes, ça compte déjà.', 'Commence doucement, mais commence.', 'Une série après l’autre.', 'Rien à prouver, juste à bouger.', 'Mets ta musique, on y va.',
  'La régularité fait le gros du travail.', 'Une petite séance reste une séance.', 'Tu as déjà fait plus dur.', 'Enfile tes baskets, le reste suivra.', 'Respire, souffle, recommence.',
  'Les progrès se cachent dans les répétitions.', 'Ce soir, tu te diras merci.', 'Le repos fait partie de l’entraînement.', 'La version facile compte aussi.', 'Chaque séance te rend plus solide.',
  'Le plus dur, c’est de lancer le chrono.', 'Un verre d’eau, et c’est parti.', 'Ton rythme est le bon.', 'Aujourd’hui est un bon jour pour transpirer.', 'Tu avances, même les jours lents.',
  'Bouge pour te sentir bien, d’abord.', 'Un créneau, une séance, c’est tout.', 'Hier est passé. On joue aujourd’hui.', 'Garde la forme, garde le sourire.', 'Ta place est ici, au QG.'];
const SERIE = ['Bien joué.', 'Propre !', 'Et une de plus.', 'Belle série.', 'Tu tiens le rythme.', 'Ça, c’est fait.', 'Solide.', 'Continue comme ça.'];
const REPOS = ['Relâche les épaules, respire par le nez.', 'Bois une gorgée.', 'Secoue les bras et les jambes.', 'Souffle longuement, ton cœur ralentit.', 'Pense à la prochaine, elle est pour toi.'];
const FIN = ['Séance terminée. Bravo !', 'C’est dans la poche !', 'Voilà, tu l’as fait !', 'Beau travail !'];
const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
export const motDuJour = (day = Day.today) => pick(JOUR, Math.round(Day.date(day).getTime() / 864e5) * 7);
export const motSerie = n => pick(SERIE, n);
export const motRepos = n => pick(REPOS, n);
export const motFin = n => pick(FIN, n);
export function salut(name) {
  const h = new Date().getHours(), mot = h < 5 ? 'Encore debout' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  return name ? `${mot}, ${name}` : mot;
}
/** Phrase de la semaine, selon ce qui est prévu et fait. */
export function motSemaine(done, planned, reste, prochaine) {
  if (!planned) return prochaine ? `Rien cette semaine. Ta prochaine séance, c’est ${prochaine}.` : 'Ta semaine est libre. Cale une première séance, même courte.';
  if (done >= planned) return done > 1 ? `${done} séances prévues, ${done} faites. Semaine bouclée !` : 'Ta séance de la semaine est faite. Bravo !';
  if (!reste) return done ? `${done} sur ${planned} cette semaine, c’est déjà ça.${prochaine ? ` La suite, c’est ${prochaine}.` : ''}` : `Semaine calme.${prochaine ? ` On repart ${prochaine}.` : ' On repart quand tu veux.'}`;
  if (!done) return reste > 1 ? `Encore ${reste} séances au programme. La première lance tout.` : 'Une séance au programme. Elle t’attend.';
  return `${done} sur ${planned}. ${reste > 1 ? `Encore ${reste}` : 'Plus qu’une'}, tu y es presque.`;
}
