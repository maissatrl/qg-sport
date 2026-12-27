import { Day, clock, target, lengthText, parseLines, motionOf, library, nowMinutes, plural, commitmentTitle } from './core.js';
import { store } from './store.js';
import { h, icon, btn, iconBtn, sheet } from './ui.js';
import { motionFigure } from './draw.js';
import { motDuJour, motSemaine, salut } from './mots.js';
import { editWorkout, editCommitment, lancer, reprendre, terminer, freeDays, showDay, newWorkout } from './sport.js';
import { openLibrary, bouger, depenseTexte } from './pretes.js';
import { enCours } from './player.js';
import { backup, reprendreFichier } from './profil.js';
import { addFood, mealNow } from './repas.js';
import { openQuestions } from './questions.js';
import { pretPourPlus, monter, plusTard } from './plan.js';

const HEROS = ['Montées de genoux', 'Jumping jacks', 'Squat', 'Curl biceps haltères', 'Fente arrière', 'Corde à sauter', 'Développé épaules haltères'];
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Prochaine séance pas encore faite, dans les sept jours. Celle d'aujourd'hui reste affichée même si l'heure est passée. */
function next() {
  for (let i = 0; i < 7; i++) { const day = Day.shift(Day.today, i), w = store.workouts(day).find(x => !x.done.includes(day)); if (w) return { w, day }; }
  return null;
}
const start = ({ w, day }) => lancer(store.vue(w, day), store.vue(w, day), day);

export function homeView(redraw, go) {
  const today = Day.today, week = Day.week(today), upcoming = next(), hasLines = upcoming && parseLines(store.vue(upcoming.w, upcoming.day).exercises).length > 0, isToday = upcoming?.day === today;
  const doneToday = store.workouts(today).filter(w => w.done.includes(today)), { done, planned } = store.weekCount(week), streak = store.streak;
  const hero = h('section', { class: 'heros' }, h('p', { class: 'jour' }, salut(store.prefs.prenom), h('span', null, Day.long(today).replace(/^./, c => c.toUpperCase()))),
    h('h1', { class: 'mot' }, doneToday.length && !isToday ? 'Séance faite. Savoure.' : motDuJour()),
    h('div', { class: 'bas' }, isToday && hasLines ? btn('C’est parti', () => start(upcoming), { cls: 'sombre', ic: 'play' }) : btn('Bouger maintenant', bouger, { cls: 'sombre', ic: 'play' }), motionFigure(motionOf(HEROS[Day.weekday(today)]), false, 'sur-vert')));

  const encours = enCours(), reste = week.filter(d => d >= today).reduce((t, d) => t + store.workouts(d).filter(w => !w.done.includes(d)).length, 0);
  const reprise = encours && h('section', { class: 'carte prochaine reprise' }, h('div', null, h('p', { class: 'quand' }, 'Séance en cours'), h('h2', null, encours.titre), h('p', { class: 'dim' }, `${encours.run.sets} sur ${encours.run.lines.reduce((t, _, i) => t + encours.run.total(i), 0)} séries faites. Rien n’est perdu.`)),
    h('div', { class: 'deux', style: { gap: '10px' } }, btn('Terminer', () => terminer(redraw), { cls: 'doux' }), btn('Reprendre', reprendre, { cls: 'fort', ic: 'play' })));
  const plan = () => {
    if (upcoming) {
      const { w, day } = upcoming, busy = store.busy(day)[0], late = isToday && w.start < nowMinutes(), lines = parseLines(store.vue(w, day).exercises);
      return h('section', { class: 'carte prochaine' }, h('div', null, h('p', { class: 'quand' }, `${isToday ? (late ? 'Aujourd’hui, dès que tu peux' : 'Aujourd’hui') : Day.relative(day).replace(/^./, c => c.toUpperCase())} à ${clock(w.start)}`.replace('peux à', 'peux. Prévue à')), h('h2', null, w.name),
        h('p', { class: 'dim' }, [lengthText(w.duration), lines.length > 0 && plural(lines.length, 'exercice'), depenseTexte(lines), busy && `${busy.commitment.name?.trim() || commitmentTitle(busy.commitment).toLowerCase()} jusqu’à ${clock(busy.commitment.end)}`].filter(Boolean).join(', '))),
      h('div', { class: 'deux', style: { gap: '10px' } }, btn('Voir la séance', () => editWorkout(w, day), { cls: 'doux' }), btn('Mon planning', () => { showDay(day); go('sport'); }, { cls: 'doux' })));
    }
    const free = freeDays(45, 4).flatMap(({ day, best }) => (best === null || (day === today && doneToday.length) ? [] : [{ day, s: best }])).slice(0, 2);
    return h('section', { class: 'carte prochaine' }, h('div', null, h('h2', null, doneToday.length ? 'Et la prochaine ?' : 'On cale une séance ?'), h('p', { class: 'dim' }, store.data.commitments.length ? 'J’ai trouvé des trous dans ton planning.' : 'Entre tes horaires, je te trouverai les bons créneaux.')),
      free.length > 0 && h('div', { class: 'deux', style: { gap: '10px' } }, free.map(({ day, s }) => btn(`${Day.relative(day).replace(/^./, c => c.toUpperCase()).replace(/ \d+ .*/, '')}, ${clock(s)}`, () => openLibrary(b => editWorkout(newWorkout(day, s, b), day, true)), { cls: 'fort' }))),
      !store.data.commitments.length && btn('Ajouter mes horaires', () => editCommitment(null, today), { cls: 'doux plein', ic: 'travail' }));
  };

  const days = h('section', { class: 'carte' }, h('div', { class: 'titre' }, h('h2', null, 'Ma semaine'), streak > 1 && h('span', { class: 'accent fort' }, `${streak} semaines d’affilée`)),
    h('div', { class: 'jours' }, week.map(d => { const list = store.workouts(d), ok = list.some(w => w.done.includes(d)); return h('button', { type: 'button', class: `${ok ? 'fait' : list.length ? 'prevu' : ''} ${d === today ? 'auj' : ''}`, 'aria-label': `${Day.long(d)}, ${ok ? 'séance faite' : list.length ? 'séance prévue' : 'rien de prévu'}`, onclick: () => { showDay(d); go('sport'); } }, Day.letter(d), h('i', null, ok ? icon('check') : String(Number(d.slice(8))))); })),
    h('p', { class: 'dim', style: { 'margin-top': '12px' } }, motSemaine(done, planned, reste, upcoming && Day.relative(upcoming.day))));

  const t = target(store.profil), eaten = Math.round(store.eaten(today).kcal), glasses = store.data.water[today] || 0;
  const water = v => { store.data.water[today] = Math.max(0, Math.min(30, v)); store.save(); };
  return h('div', { class: 'pile' }, reprise, hero, tip(redraw), rappel(redraw), pretPourPlus() && h('section', { class: 'carte prochaine' }, h('div', null, h('h2', null, `Et si on passait à ${store.data.profile.niveau + 1} séances ?`), h('p', { class: 'dim' }, 'Deux semaines bien tenues, bravo. Tu peux en ajouter une, sans obligation.')), h('div', { class: 'deux', style: { gap: '10px' } }, btn('Pas encore', plusTard, { cls: 'doux' }), btn('Voir', monter, { cls: 'fort' }))), plan(), days,
    h('div', { class: 'deux' },
      h('section', { class: 'carte' }, h('h2', null, 'Repas'), h('div', null, h('p', { class: 'grand' }, eaten.toLocaleString('fr-FR')), h('p', { class: 'dim petit-texte' }, t ? `kcal notées sur ${t.kcal.toLocaleString('fr-FR')}` : 'kcal notées')),
        t && h('div', { class: 'jauge' }, h('i', { style: { '--v': `${Math.min(100, eaten / t.kcal * 100)}%` } })), btn('Noter un repas', () => addFood(today, mealNow()), { cls: 'doux', style: { 'padding-inline': '8px' } })),
      h('section', { class: 'carte' }, h('h2', null, 'Eau'), h('div', null, h('p', { class: 'grand' }, String(glasses)), h('p', { class: 'dim petit-texte' }, glasses >= 8 ? 'verres, au top !' : `verre${glasses > 1 ? 's' : ''} aujourd’hui`)),
        h('div', { class: 'jauge' }, h('i', { style: { '--v': `${Math.min(100, glasses / 8 * 100)}%` } })), h('div', { style: { display: 'flex', 'justify-content': 'space-between' } }, iconBtn('minus', 'Retirer un verre', () => water(glasses - 1)), iconBtn('plus', 'Ajouter un verre', () => water(glasses + 1), 'vert')))),
    store.data.profile.but && store.data.profile.seances == null && h('section', { class: 'carte prochaine' }, h('div', null, h('h2', null, 'Ton plan s’améliore'), h('p', { class: 'dim' }, 'Dis-moi ton rythme actuel et celui que tu vises. J’avance avec toi, petit à petit.')), btn('Mettre à jour mon plan', () => openQuestions(), { cls: 'doux plein' })),
    !store.data.profile.but && h('section', { class: 'carte prochaine' }, h('div', null, h('h2', null, 'Un QG fait pour toi'), h('p', { class: 'dim' }, 'Quatre questions, et tes repas et tes séances s’adaptent à ton objectif.')), btn('Répondre aux questions', () => openQuestions(), { cls: 'doux plein' })));
}

let hidden = false;
const rempli = () => { const d = store.data; return d.logs.length + d.weighIns.length + d.entries.length + d.commitments.length + d.workouts.length > 0; };
/** Sur iPhone, Safari et l'icône n'ont pas les mêmes données : mieux vaut installer avant de remplir. */
function tip(redraw) {
  if (hidden || installed() || !isApple()) return null;
  return h('section', { class: 'carte installe' }, icon('share', 'accent'), h('div', { style: { flex: 1 } }, h('h2', null, 'Mets QG Sport sur ton écran d’accueil'), h('p', { class: 'dim petit-texte' }, 'Touche Partager, puis « Sur l’écran d’accueil ».', rempli() ? ' L’icône démarre vide : sauvegarde d’abord ici, puis ouvre l’icône et choisis « J’ai déjà une sauvegarde ».' : ' Fais-le avant de remplir : l’icône garde ses propres données.'),
    rempli() && btn('Sauvegarder mes données', backup, { cls: 'doux', style: { 'margin-top': '10px' } })), iconBtn('x', 'Masquer', () => { hidden = true; redraw(); }, 'nu'));
}
/** Les données ne vivent que sur l'appareil : on rappelle la sauvegarde une fois par mois, pas plus. */
function rappel(redraw) {
  const d = store.data, p = store.prefs, vieux = (x, n) => !x || x <= Day.shift(Day.today, -n);
  if (d.logs.length < 3 && d.weighIns.length < 5 && d.entries.length < 15 || !vieux(p.sauvegarde, 30) || !vieux(p.rappel, 14)) return null;
  return h('section', { class: 'carte prochaine' }, h('div', null, h('h2', null, 'Mets tes données à l’abri'), h('p', { class: 'dim' }, 'Elles sont seulement sur cet appareil. Garde une copie dans Fichiers, ça prend dix secondes.')),
    h('div', { class: 'deux', style: { gap: '10px' } }, btn('Plus tard', () => { store.pref('rappel', Day.today); redraw(); }, { cls: 'doux' }), btn('Sauvegarder', async () => { await backup(); redraw(); }, { cls: 'fort' })));
}

export function welcomeView(done) {
  let name = store.prefs.prenom || '';
  const ok = () => { store.pref('prenom', name.trim().slice(0, 24)); store.pref('bienvenue', true); done(); openQuestions(); };
  const entree = [h('form', { class: 'pile', onsubmit: e => { e.preventDefault(); ok(); } }, h('input', { class: 'recherche', type: 'text', placeholder: 'Ton prénom (option)', 'aria-label': 'Ton prénom, facultatif', autocomplete: 'given-name', maxLength: 24, value: name, oninput: e => { name = e.target.value; } }),
    h('button', { type: 'submit', class: 'btn principal' }, 'Entrer au QG')), reprendreFichier(() => { store.pref('bienvenue', true); done(); }, 'J’ai déjà une sauvegarde')];
  const box = h('div', { class: 'bienvenue' }, h('div', { class: 'scene' }, motionFigure(motionOf('Montées de genoux'), false, 'sur-vert')),
    h('div', { class: 'pile', style: { gap: '10px' } }, h('h1', null, 'Ton sport, à ton heure.'), h('p', { class: 'dim' }, 'Donne-moi les moments où tu n’es pas libre. Je te montre où caler tes séances, et je t’accompagne pendant.')));
  if (installed() || !isApple()) box.append(...entree);
  else {
    const pas = h('div', { class: 'pile' }, h('div', { class: 'carte' }, h('h2', { style: { 'margin-bottom': '12px' } }, 'D’abord, installe l’app'), h('ol', { class: 'etapes' }, ['Touche Partager, en bas ou en haut de Safari', 'Choisis « Sur l’écran d’accueil »', 'Ouvre l’icône QG Sport : on commence là-bas'].map(t => h('li', null, h('span', null, t))))),
      btn('Continuer sans installer', () => pas.replaceWith(...entree), { cls: 'plein' }), h('p', { class: 'dim petit-texte', style: { 'text-align': 'center' } }, 'Ce que tu notes ici ne suivra pas dans l’icône.'));
    box.append(pas);
  }
  return box;
}
