// Séances prêtes, la seule source de séances du site : on choisit quoi travailler, la séance arrive complète. Le temps est au choix, jamais obligatoire.
import { DATA, Day, nowMinutes, library, tutorial, parseLines, joinLines, detail, plural, lengthText } from './core.js';
import { store } from './store.js';
import { h, btn, iconBtn, chip, group, action, seg, sheet, toast } from './ui.js';
import { openBody, editBubble, lineEditor, exercisePicker, newWorkout, lancer } from './sport.js';
import { HAUT, BAS, parDefaut, prefere, memoriser, lignes as echauffer, separer, menu } from './echauffement.js';
import { MATERIEL, convient, ligne, materielTexte } from './niveau.js';

// a et b : deux versions qui alternent d'une semaine à l'autre, des grands mouvements vers les petits. Un tiret les sépare de ce qui s'ajoute avec « En faire plus ».
// avant : la version 6 du site, seulement pour reconnaître les séances déjà calées.
const L = t => { const [base, plus = ''] = t.split(' — '); return { base: base.split(', '), plus: plus ? plus.split(', ') : [] }; };
export const FAMILLES = [
  { id: 'haut', nom: 'Haut du corps', sous: 'Dos, pectoraux, épaules, bras', color: 'sky', fin: ['Posture de l’enfant', 'Dos rond, dos creux'],
    maison: {
      a: L('Pompes sur les genoux, Rowing haltère, Développé épaules haltères, Oiseau haltères, Curl biceps haltères, Extension triceps haltère — Superman, Dips sur chaise, Planche touches d’épaules, Développé haltères au sol, Élévations latérales, Rowing élastique, Curl élastique, Pompes piquées, Bird dog, Pompes, Gainage, Gainage sur le côté'),
      b: L('Pompes mains surélevées, Rowing buste penché, Développé haltères au sol, Nageur au sol, Élévations latérales, Curl marteau — Pompes serrées, Rowing élastique, Curl élastique, Dips sur chaise, Planche touches d’épaules, Extension triceps haltère, Gainage sur le côté, Pompes piquées, Bird dog, Superman, Gainage'),
      avant: L('Pompes sur les genoux, Rowing haltère, Développé épaules haltères, Oiseau haltères, Curl biceps haltères, Extension triceps haltère — Développé haltères au sol, Élévations latérales, Superman, Curl marteau, Dips sur chaise, Rowing élastique, Pompes piquées, Bird dog, Pompes, Gainage, Gainage sur le côté') },
    salle: {
      a: L('Développé couché, Tirage vertical, Développé épaules machine, Rowing à la machine, Curl au pupitre, Extension triceps à la poulie — Développé assis à la machine, Face pull, Élévations latérales, Pull-over à la poulie, Pec deck, Développé incliné haltères, Tractions assistées, Curl marteau, Oiseau haltères'),
      b: L('Développé couché, Tirage vertical à un bras, Élévations latérales, Pec deck, Curl à la poulie, Extension triceps au-dessus de la tête — Développé assis à la machine, Pull-over à la poulie, Rowing assis à la poulie, Face pull, Développé incliné haltères, Tractions assistées, Curl marteau, Oiseau haltères'),
      avant: L('Développé couché, Tirage vertical, Développé épaules machine, Rowing assis à la poulie, Curl à la poulie, Extension triceps à la poulie — Développé incliné haltères, Écarté à la poulie, Face pull, Élévations latérales, Tractions assistées, Curl marteau, Oiseau haltères') } },
  { id: 'bas', nom: 'Jambes et fessiers', sous: 'Cuisses, fessiers, mollets', color: 'peach', fin: ['Étirement des hanches', 'Étirement arrière des cuisses', 'Étirement des mollets'],
    maison: {
      a: L('Goblet squat, Pont fessier, Fente arrière, Soulevé de terre roumain (RDL), Abduction allongée, Mollets debout — Squat, Fentes latérales, Kickback au sol, Chaise contre un mur, Squat sumo, Fente bulgare'),
      b: L('Montées sur une marche, Pont fessier une jambe, Squat sumo, Soulevé de terre une jambe, Kickback au sol, Chaise contre un mur — Fentes latérales, Fente bulgare, Squat, Abduction allongée, Mollets debout, Goblet squat'),
      avant: L('Squat, Pont fessier, Fente arrière, Soulevé de terre roumain (RDL), Abduction allongée, Mollets debout — Squat sumo, Kickback au sol, Chaise contre un mur, Fente bulgare') },
    salle: {
      a: L('Presse à cuisses, Hip thrust, Leg curl assis, Leg extension, Adducteurs à la machine, Mollets assis à la machine — Abducteurs à la machine, Soulevé de terre roumain (RDL), Kickback à la poulie, Squat à la barre, Fente bulgare'),
      b: L('Hack squat, Hip thrust à la machine, Soulevé de terre roumain (RDL), Fente bulgare, Abducteurs à la machine, Mollets debout — Leg curl, Leg extension, Kickback à la poulie, Adducteurs à la machine, Presse à cuisses, Goblet squat'),
      avant: L('Presse à cuisses, Hip thrust, Leg curl, Leg extension, Abducteurs à la machine, Mollets debout — Soulevé de terre roumain (RDL), Kickback à la poulie, Squat à la barre, Squat sumo, Fente bulgare') } },
  { id: 'corps', nom: 'Corps entier', sous: 'Un peu de tout', color: 'rose', fin: ['Étirement des hanches', 'Posture de l’enfant'],
    maison: {
      a: L('Goblet squat, Pompes mains surélevées, Rowing haltère, Pont fessier, Développé épaules haltères, Planche touches d’épaules — Squat, Superman, Fente arrière, Bird dog, Curl biceps haltères, Extension triceps haltère, Gainage, Mollets debout, Dead bug'),
      b: L('Montées sur une marche, Pompes sur les genoux, Rowing buste penché, Pont fessier une jambe, Élévations latérales, Crunch vélo — Nageur au sol, Fentes latérales, Dips sur chaise, Bird dog, Curl marteau, Squat sumo, Gainage, Mollets debout'),
      avant: L('Squat, Pompes sur les genoux, Rowing haltère, Pont fessier, Développé épaules haltères, Gainage — Bird dog, Fente arrière, Curl biceps haltères, Extension triceps haltère, Mollets debout, Dead bug') },
    salle: {
      a: L('Hack squat, Tirage vertical, Développé couché, Hip thrust à la machine, Développé épaules machine, Planche touches d’épaules — Développé assis à la machine, Leg curl assis, Curl au pupitre, Extension triceps à la poulie, Crunch à la poulie, Mollets assis à la machine'),
      b: L('Presse à cuisses, Rowing à la machine, Développé assis à la machine, Leg curl assis, Élévations latérales, Crunch à la poulie — Hip thrust, Tirage vertical à un bras, Pec deck, Curl à la poulie, Extension triceps au-dessus de la tête, Mollets debout, Gainage'),
      avant: L('Presse à cuisses, Tirage vertical, Développé couché, Hip thrust, Développé épaules machine, Gainage — Leg curl, Rowing assis à la poulie, Curl à la poulie, Extension triceps à la poulie, Crunch à la poulie, Mollets debout') } },
  { id: 'abdos', nom: 'Abdos', sous: 'Ventre, côtés, bas du dos', color: 'yellow', fin: ['Dos rond, dos creux', 'Posture de l’enfant'],
    maison: {
      a: L('Gainage, Dead bug, Crunch vélo, Gainage sur le côté, Bird dog — Relevé de jambes, Mountain climber, Superman, Crunch'),
      b: L('Planche touches d’épaules, Crunch, Rotations du buste, Relevé de jambes, Superman — Dead bug, Mountain climber, Gainage sur le côté, Nageur au sol, Gainage'),
      avant: L('Gainage, Dead bug, Crunch, Gainage sur le côté, Bird dog — Relevé de jambes, Mountain climber, Superman') },
    salle: {
      a: L('Crunch à la poulie, Relevé de jambes, Gainage, Rotations du buste, Bird dog — Dead bug, Crunch vélo, Mountain climber, Superman'),
      b: L('Crunch à la poulie, Planche touches d’épaules, Crunch vélo, Gainage sur le côté, Superman — Relevé de jambes, Dead bug, Rotations du buste, Mountain climber, Gainage'),
      avant: L('Crunch à la poulie, Relevé de jambes, Gainage, Gainage sur le côté, Bird dog — Dead bug, Crunch, Mountain climber, Superman') } },
  { id: 'cardio', nom: 'Cardio', sous: 'Le cœur et le souffle', color: 'lilac', fin: ['Étirement des mollets', 'Étirement des hanches'],
    maison: {
      a: L('Jumping jacks, Pas du patineur, Montées de genoux, Mountain climber — Montées sur une marche, Corde à sauter, Burpees, Squat, Fente arrière'),
      b: L('Montées de genoux, Squat sauté, Montées sur une marche, Burpees — Jumping jacks, Pas du patineur, Corde à sauter, Mountain climber, Squat'),
      avant: L('Jumping jacks, Montées de genoux, Mountain climber, Burpees — Corde à sauter, Squat, Fente arrière') },
    salle: {
      a: L('Marche inclinée sur tapis, Rameur — Corde à sauter, Pas du patineur, Montées de genoux, Jumping jacks, Mountain climber'),
      b: L('Escalier à la machine, Vélo elliptique — Rameur, Jumping jacks, Montées de genoux, Mountain climber, Corde à sauter'),
      avant: L('Marche inclinée sur tapis, Rameur — Corde à sauter, Montées de genoux, Jumping jacks, Mountain climber') } },
  { id: 'souple', nom: 'Étirements', sous: 'Détente et récupération', color: 'mint', fin: [] },
];
// « Dos rond, dos creux » contient une virgule : cette liste s'écrit à part. Les étirements ne changent pas d'une semaine à l'autre.
const DOUCE = { base: ['Dos rond, dos creux', 'Posture de l’enfant', 'Étirement des hanches', 'Étirement arrière des cuisses', 'Étirement des mollets'], plus: [] };
FAMILLES.at(-1).maison = FAMILLES.at(-1).salle = { a: DOUCE, b: DOUCE, avant: DOUCE };
const VERSIONS = ['a', 'b', 'avant'], AVANT = 2;
/** Version de la semaine, 0 ou 1 : elle change tous les lundis. */
export const cetteSemaine = (d = Day.today) => Math.floor(Date.parse(Day.week(d)[0]) / 6048e5) % 2;
/** Exercices de base et de réserve, selon le matériel et le niveau. Ce qui manque est remplacé par la réserve. */
function contenu(f, place, v) {
  const x = f[place][VERSIONS[v]], ok = n => convient(n, place), plus = x.plus.filter(ok);
  if (v !== AVANT) { const base = x.base.map(n => (ok(n) ? n : plus.shift())).filter(Boolean); return { base, plus }; }
  const base = x.base.filter(ok);
  while (base.length < x.base.length && plus.length) base.push(plus.shift());
  return { base, plus };
}
/** Les trois parties d'une séance, toujours dans le même ordre. */
export const parties = (f, place, v = cetteSemaine()) => ({
  v,
  debut: [f.id === 'souple' ? { ...ligne('Marche tranquille'), reps: '10 min' } : { ...ligne(place === 'salle' ? 'Vélo' : 'Marche sur place rapide'), sets: 1, reps: '5 min' }],
  milieu: contenu(f, place, v).base.map(ligne), fin: f.fin.map(n => ({ ...ligne(n), sets: 1 })),
});
const toutTexte = p => joinLines([...p.debut, ...p.milieu, ...p.fin]);
const minutesDe = l => {
  const sets = l.sets ?? 1, m = /^(\d+) min/.exec(l.reps || '');
  if (m) return sets * Number(m[1]) + (sets > 1 ? sets : 0);
  const muscle = library.find(x => x.name === l.name)?.muscle;
  return sets * (muscle === 'echauffement' ? 0.75 : ['souplesse', 'cardio', 'abdos'].includes(muscle) ? 1.5 : 2.4) + 0.5;
};
/** Durée honnête : l'effort et le repos entre les séries. */
export const minutes = lines => Math.round(lines.reduce((t, l) => t + minutesDe(l), 0));
// Intensité (MET) d'après le Compendium of Physical Activities 2024, ramenée à une allure moyenne et aux pauses entre les séries.
const MET = { 'Marche tranquille': 3, 'Marche sur place rapide': 3.8, 'Marche inclinée sur tapis': 5.3, 'Vélo': 5, 'Vélo elliptique': 5, 'Escalier à la machine': 7, 'Rameur': 5.4, 'Corde à sauter': 7 };
const MET_MUSCLE = { souplesse: 2.3, cardio: 4.5, abdos: 3.8, echauffement: 3.8 };
/** Calories dépensées en plus du repos, arrondies à 10. `reel` : durée vraiment passée, si la séance est faite. Null sans poids, ou si la personne ne veut pas les voir. */
export function depense(lines, reel = null) {
  const kg = store.data.profile.weight;
  if (!(kg > 0) || store.prefs.depense === false || !lines.length) return null;
  const prevu = lines.reduce((t, l) => t + minutesDe(l), 0), total = lines.reduce((t, l) => t + ((MET[l.name] ?? MET_MUSCLE[library.find(x => x.name === l.name)?.muscle] ?? 3.5) - 1) * kg * minutesDe(l) / 60, 0);
  const part = reel === null ? 1 : Math.min(1, Math.max(0.3, reel / prevu));
  return Math.max(10, Math.round(total * part / 10) * 10);
}
/** « environ 180 kcal », ou null. */
export const depenseTexte = lines => { const k = depense(lines); return k && `environ ${k} kcal`; };
/** Une idée du temps, volontairement ouverte. */
export function environ(m) {
  if (m < 53) return `environ ${Math.max(10, Math.round(m / 5) * 5)} min`;
  const heures = Math.floor((m + 7) / 60), reste = m - heures * 60, H = `${heures} h`;
  return reste <= 5 ? `environ ${H}` : reste <= 22 ? `un peu plus ${heures === 1 ? 'd’' : 'de '}${H}` : reste <= 40 ? `environ ${H} 30` : `presque ${heures + 1} h`;
}
export const TEMPS = [[0, 'Peu importe'], [30, '30 min'], [45, '45 min'], [60, '1 h'], [75, '1 h 15'], [90, '1 h 30'], [120, '2 h et plus']];
const total = p => minutes([...p.debut, ...p.milieu, ...p.fin]);
/** Rapproche la séance du temps choisi : d'abord des exercices en plus ou en moins, puis des séries, puis des minutes de cardio ou de marche. */
export function ajuster(p, f, place, t) {
  if (!p.perso) Object.assign(p, parties(f, place, p.v));
  p.temps = t;
  if (!t) return;
  const essai = change => { const avant = structuredClone([p.debut, p.milieu]), ecart = Math.abs(total(p) - t); if (change() !== false && Math.abs(total(p) - t) < ecart) return true; [p.debut, p.milieu] = avant; return false; };
  if (total(p) > t) { while (p.milieu.length > 2 && essai(() => { p.milieu.pop(); }));
    for (let tour = 0; tour < 3; tour++) p.milieu.forEach((x, i) => essai(() => { const l = p.milieu[i], m = l.sets === 1 && /^(\d+) min$/.exec(l.reps || ''); if (!m || m[1] <= 10) return false; l.reps = `${m[1] - 5} min`; }));
    return;
  }
  for (const n of contenu(f, place, p.v).plus) if (!p.milieu.some(l => l.name === n) && !essai(() => { p.milieu.push(ligne(n)); })) break;
  for (let tour = 0; tour < 2; tour++) for (let i = 0; i < p.milieu.length; i++) essai(() => { const l = p.milieu[i]; if (!l.sets || l.sets < 2 || l.sets > 4) return false; l.sets++; });
  if (['cardio', 'souple'].includes(f.id)) for (let tour = 0; tour < 5; tour++) for (const part of ['debut', 'milieu']) p[part].forEach((x, i) => essai(() => { const l = p[part][i], m = l.sets === 1 && /^(\d+) min$/.exec(l.reps || ''); if (!m || m[1] >= 40) return false; l.reps = `${Number(m[1]) + 5} min`; }));
}
const bubble = (f, place, p) => { const all = [...p.debut, ...p.milieu, ...p.fin]; const m = minutes(all); return { name: f.nom, duration: p.temps && Math.abs(m - p.temps) < 8 ? p.temps : Math.max(15, Math.ceil((m - 5) / 15) * 15), color: f.color, exercises: joinLines(all), place }; };
function monter(f, place, v, temps, masse) {
  const p = parties(f, place, v);
  ajuster(p, f, place, temps);
  if (masse && ['haut', 'bas', 'corps'].includes(f.id)) p.milieu.slice(0, 2).forEach(l => { l.sets++; });
  return p;
}
/** Met l'échauffement choisi à la place de celui par défaut. S'il avait été rallongé pour tenir le temps demandé, le surplus reste dans la séance. */
function poser(p, f, place, ech) {
  if (f.id === 'souple' || ech === parDefaut(place)) return p;
  const [l] = p.debut, m = Number(/^(\d+) min/.exec(l.reps)[1]);
  if (m >= 15) p.milieu.unshift({ ...l, reps: `${m - 5} min` });
  else if (m >= 10) { const x = p.milieu.find(y => y.sets === 1 && /^\d+ min$/.test(y.reps)); if (x) x.reps = `${parseInt(x.reps) + m - 5} min`; }
  p.debut = echauffer(ech, p.milieu);
  return p;
}
/** Séance toute faite, avec sa version de la semaine suivante dans `autre`. `masse` : une série de plus sur les deux premiers exercices. */
export function prete(f, place, { temps = 0, masse = false, v = cetteSemaine(), ech = prefere(place) } = {}) {
  const faire = v => bubble(f, place, poser(monter(f, place, v, temps, masse), f, place, ech)), b = faire(v);
  if (f.id === 'souple') return b;
  const autre = faire(1 - v);
  return { ...b, duration: Math.max(b.duration, autre.duration), autre: autre.exercises };
}
// Noms des séances du site avant la version 6.
const ANCIENS = { corps: ['Corps entier', 'Corps entier en salle'], cardio: ['Cardio', 'Cardio en salle'], bas: ['Jambes et fessiers', 'Fessiers', 'Jambes en salle', 'Fessiers en salle'], abdos: ['Abdos', 'Abdos en salle'], souple: ['Marche et étirements'],
  haut: ['Pectoraux et triceps', 'Dos et posture', 'Bras et épaules', 'Pectoraux et triceps en salle', 'Dos et biceps en salle', 'Épaules et bras en salle'] };
/** D'où vient une séance prête que personne n'a modifiée, et quelle version. Rend null si elle a été personnalisée. */
export function origine(w, texte = w.exercises) {
  const place = w.place || 'maison', f = FAMILLES.find(x => x.nom === w.name);
  // L'échauffement se choisit à part : il ne rend pas une séance personnalisée.
  if (f) {
    const { k, reste } = separer(parseLines(texte)), sans = joinLines(reste);
    for (const v of [0, 1, AVANT]) for (const masse of [false, true]) for (const [temps] of TEMPS) {
      const p = monter(f, place, v, temps, masse), o = { f, temps, masse, v };
      if (toutTexte(p) === texte) return { ...o, ech: f.id === 'souple' ? undefined : parDefaut(place) };
      if (f.id === 'souple' || k === parDefaut(place)) continue;
      poser(p, f, place, 'sans');
      if (toutTexte(p) === sans) return { ...o, ech: k };
    }
  }
  const id = Object.keys(ANCIENS).find(k => ANCIENS[k].includes(w.name)), old = id && DATA.sessions.find(x => x.name === w.name && x.place === place), lines = parseLines(texte);
  return old && !lines.some(l => l.kg) && lines.map(l => l.name).join() === old.exercises.join() ? { f: FAMILLES.find(x => x.id === id), temps: 0, masse: false, v: AVANT } : null;
}
/** Même recherche, sans tenir compte des poids notés. */
const modele = w => origine(w) || origine(w, joinLines(parseLines(w.exercises).map(l => ({ ...l, kg: null }))));
const actuelle = o => ({ ...o, v: o.v === AVANT ? 0 : o.v });
/** L'autre version d'une séance prête, ou null si elle n'en a pas. */
export const autreVersion = w => { const o = modele(w); return (o && prete(o.f, w.place || 'maison', actuelle(o)).autre) || null; };
/** Maison ou salle : une séance prête, pas encore modifiée, change de version. */
export function basculer(draft, place) {
  const o = (draft.place || 'maison') !== place && origine(draft);
  if (!o) return false;
  const { name, duration, exercises, autre } = prete(o.f, place, { ...actuelle(o), ech: ['dynamique', 'sans'].includes(o.ech) && o.ech !== prefere(draft.place || 'maison') ? o.ech : undefined }), change = exercises !== draft.exercises;
  Object.assign(draft, { name, duration, exercises });
  if (typeof draft.autre === 'string') draft.autre = autre;
  return change;
}
const aVenir = w => (w.weekly ? !w.fin : w.day >= Day.today && !w.done.length);
/** Change matériel ou niveau, puis adapte les séances prévues que personne n'a modifiées. Rend leur nombre. */
export function adapter(change) {
  const intactes = store.data.workouts.filter(aVenir).map(w => [w, origine(w), typeof w.autre === 'string' && origine(w, w.autre)]).filter(x => x[1] || x[2]);
  change(store.data.profile);
  let n = 0;
  for (const [w, o, o2] of intactes) {
    const place = w.place || 'maison', a = o && prete(o.f, place, actuelle(o)), b = o2 && prete(o2.f, place, actuelle(o2)), avant = w.exercises + w.autre;
    if (a && a.exercises !== w.exercises) Object.assign(w, { name: a.name, duration: a.duration, exercises: a.exercises });
    if (b) w.autre = b.exercises;
    if (avant !== w.exercises + w.autre) n++;
  }
  store.save();
  return n;
}
/** Séances calées avant les deux versions : celles que personne n'a modifiées reçoivent les nouveaux exercices. Si des poids sont notés, la séance reste, et une autre version alterne avec elle. */
export function renouveler() {
  const vus = {};
  let n = 0;
  for (const w of store.data.workouts.filter(w => aVenir(w) && w.autre === undefined).sort((a, b) => Day.weekday(a.day) - Day.weekday(b.day))) {
    const o = origine(w), m = o || modele(w), place = w.place || 'maison';
    if (!m || m.f.id === 'souple' || !(w.weekly || (o && o.v === AVANT))) continue;
    const v = m.v !== AVANT ? m.v : o && w.weekly ? (vus[m.f.id] = (vus[m.f.id] ?? -1) + 1) % 2 : 0, p = prete(m.f, place, { ...m, v });
    if (o) Object.assign(w, { name: p.name, exercises: p.exercises });
    if (w.weekly) w.autre = o ? p.autre : prete(m.f, place, { ...m, v: m.v === 1 ? 0 : 1 }).exercises;
    n++;
  }
  if (n) store.save();
  return n;
}
export const materielChips = (value, set) => h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } }, chip('Rien du tout', value?.length === 0, () => set([])),
  MATERIEL.map(([k, t]) => chip(t, value?.includes(k), () => set(value?.includes(k) ? value.filter(x => x !== k) : [...(value || []), k]))));
export function openMateriel(done) {
  let m = store.data.profile.materiel;
  sheet(api => ({ title: 'Mon matériel', left: btn('Annuler', () => api.close()),
    body: group('Tu as quoi à la maison ?', [h('div', { style: { padding: '14px 0' } }, materielChips(m, v => { m = v; api.redraw(); }))], 'Je ne te proposerai que des exercices que tu peux vraiment faire. Un tapis et une chaise suffisent pour commencer.'),
    foot: btn('Valider', () => { const n = adapter(p => { p.materiel = m; }); api.close(); done?.(); toast(n ? `${plural(n, 'séance')} à jour dans ton planning.` : 'C’est noté.'); }, { cls: 'principal', disabled: !m }) }));
}

/** Ce qu'une séance faite a vraiment travaillé : haut, bas, ou les deux. Le cardio et les étirements ne comptent pas. */
export function travail(text) {
  let haut = 0, bas = 0;
  for (const l of parseLines(text)) {
    const m = store.exercise(l.name)?.muscle, main = tutorial(l.name)?.main ?? [];
    if (['cardio', 'souplesse', 'echauffement'].includes(m)) continue;
    if (main.some(z => HAUT.includes(z))) haut++;
    if (main.some(z => BAS.includes(z))) bas++;
  }
  return { haut: haut > 1, bas: bas > 1 };
}
/** Une seule séance conseillée, et pourquoi. On laisse se reposer ce qui vient de travailler. */
export function conseil() {
  const pick = (id, why) => ({ f: FAMILLES.find(x => x.id === id), why });
  for (let i = 0; i < 7; i++) {
    const d = Day.shift(Day.today, -i), done = store.workouts(d).filter(w => w.done.includes(d));
    if (!done.length) continue;
    const quand = i === 0 ? 'aujourd’hui' : i === 1 ? 'hier' : Day.text(d, { weekday: 'long' });
    const t = done.map(w => travail(store.data.logs.find(l => l.workout === w.id && l.day === d)?.exercises || store.vue(w, d).exercises)), haut = t.some(x => x.haut), bas = t.some(x => x.bas);
    if (haut && bas) return i < 2 ? pick('souple', `Tu as travaillé tout le corps ${quand}, il récupère.`) : pick('corps', `Ta dernière séance date de ${quand}, tes muscles sont reposés.`);
    if (haut) return pick('bas', `Tu as travaillé le haut du corps ${quand}, il se repose.`);
    if (bas) return pick('haut', `Tu as travaillé les jambes ${quand}, elles se reposent.`);
  }
  return pick('corps', 'Idéal pour commencer ou pour reprendre.');
}

export function openLibrary(choose) {
  sheet(api => {
    const place = store.prefs.lieu, take = b => { api.close(); choose(b); }, c = conseil(), mine = store.data.bubbles.length;
    return {
      title: 'Séances prêtes',
      body: [seg('Lieu', [['maison', 'Maison'], ['salle', 'Salle']], place, v => { store.pref('lieu', v); api.redraw(); }),
        h('button', { type: 'button', class: 'carte conseil', onclick: () => openPrete(c.f, place, take) }, h('small', { class: 'accent' }, 'Pour toi en ce moment'), h('b', null, c.f.nom), h('small', { class: 'dim' }, c.why)),
        h('h2', { class: 'familles-titre' }, 'Tu veux travailler quoi ?'),
        h('div', { class: 'familles' }, FAMILLES.map(f => h('button', { type: 'button', class: 'carte', style: { '--c': `var(--${f.color})` }, onclick: () => openPrete(f, place, take) }, h('b', null, f.nom), h('small', { class: 'dim' }, f.sous)))),
        group(null, [place === 'maison' && action('Mon matériel', () => openMateriel(api.redraw), { ic: 'sport', value: materielTexte() }), action('Choisir des muscles précis', () => openBody(take), { ic: 'body' }), action('Mes séances à moi', () => openMine(take, api.redraw), { ic: 'heart', value: mine ? String(mine) : 'Créer' })])],
    };
  });
}
function openPrete(f, place, take, label = 'Choisir cette séance') {
  const p = parties(f, place);
  let ech = prefere(place);
  const regler = t => { ajuster(p, f, place, t); if (!p.perso) poser(p, f, place, ech); };
  regler(0);
  sheet(api => {
    const all = [...p.debut, ...p.milieu, ...p.fin], next = contenu(f, place, p.v).plus.find(n => !p.milieu.some(l => l.name === n));
    const change = () => { p.perso = true; p.temps = 0; api.redraw(); }, m = minutes(all);
    const rows = part => p[part].map((l, i) => action(l.name, () => lineEditor(p[part], i, change), { value: detail(l) }));
    const picker = () => exercisePicker(place, added => { p.milieu.push(...added.map(ligne)); change(); });
    return {
      title: f.nom, left: btn('Retour', () => api.close()),
      body: [group('Tu as combien de temps ?', [h('div', { style: { padding: '12px 0' } }, h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } }, TEMPS.map(([t, label]) => chip(label, (p.temps || 0) === t, () => { regler(t); api.redraw(); }))))],
        p.temps && m < p.temps - 8 ? `J’arrive à ${environ(m)}. Ajoute les exercices que tu veux pour continuer.` : `Compte ${environ(m)}${depense(all) ? ` et ${depense(all)} kcal dépensées` : ''}, à ton rythme. Rien ne t’oblige à t’arrêter là.${store.data.profile.weight ? '' : ' Ajoute ton poids dans Profil pour voir les calories dépensées.'}`),
        group('Pour s’échauffer', [f.id !== 'souple' && menu(place, ech, k => { ech = k; memoriser(place, k); if (p.perso) p.debut = echauffer(k, p.milieu); else regler(p.temps); api.redraw(); }), rows('debut')], f.id !== 'souple' && ech === 'dynamique' && 'Des mouvements choisis pour ce que tu vas travailler. Ils s’enchaînent sans repos.'),
        group('La séance', [rows('milieu'), action('Ajouter un exercice de mon choix', picker, { ic: 'plus' }),
          f.id !== 'souple' && action('Voir d’autres exercices', () => { const t = p.temps; Object.assign(p, parties(f, place, 1 - p.v), { perso: false }); regler(t); api.redraw(); toast('Voilà l’autre version.'); }, { ic: 'swap' })],
          `Touche un exercice pour voir comment le faire, changer les séries ou le retirer.${p.perso || f.id === 'souple' ? '' : ' Si tu répètes la séance, les exercices changent une semaine sur deux.'}`),
        h('div', { class: 'deux boutons' }, btn('En faire moins', () => { if (p.milieu.length < 2) return toast('Il reste un seul exercice.'); p.milieu.pop(); change(); }, { cls: 'doux' }), btn('En faire plus', () => { if (!next) return picker(); p.milieu.push(ligne(next)); change(); toast(`Ajouté : ${next}.`); }, { cls: 'doux' })),
        p.fin.length > 0 && group('Pour finir en douceur', rows('fin'))],
      foot: btn(label, () => { if (!all.length) return toast('Ajoute au moins un exercice.'); api.close(); take(p.perso ? bubble(f, place, p) : prete(f, place, { temps: p.temps, v: p.v, ech })); }, { cls: 'principal' }),
    };
  });
}
function openMine(take, done) {
  sheet(api => {
    const refresh = () => { api.redraw(); done(); };
    return {
      title: 'Mes séances à moi', left: btn('Retour', () => api.close()),
      body: [store.data.bubbles.length > 0 && group(null, store.data.bubbles.map(b => h('div', { class: 'rang mienne' },
        h('button', { type: 'button', class: 'seance', style: { '--c': `var(--${b.color})` }, onclick: () => { const { id, ...rest } = structuredClone(b); api.close(); take(rest); } },
          h('span', null, h('b', null, b.name), h('small', null, `${lengthText(b.duration)}, ${plural(parseLines(b.exercises).length, 'exercice')}`))),
        iconBtn('pen', `Modifier ${b.name}`, () => editBubble(b, refresh), 'nu'))), 'Touche une séance pour la choisir, ou le crayon pour la modifier.'),
      !store.data.bubbles.length && h('p', { class: 'dim', style: { margin: '6px 16px 18px' } }, 'Crée une séance avec tes exercices, et retrouve-la ici quand tu veux.'),
      group(null, [action('Créer une séance', () => editBubble(null, refresh), { ic: 'plus' })])],
    };
  });
}

/** Sans rien planifier : une séance conseillée, et on commence. */
export function bouger() {
  let temps = 30;
  const c = conseil();
  sheet(api => {
    const place = store.prefs.lieu, b = prete(c.f, place, { temps }), n = parseLines(b.exercises).length;
    const go = x => { api.close(); lancer(newWorkout(Day.today, Math.min(1425, Math.floor(nowMinutes() / 5) * 5), x), null, Day.today); };
    return {
      title: 'Bouger maintenant',
      body: [seg('Lieu', [['maison', 'Maison'], ['salle', 'Salle']], place, v => { store.pref('lieu', v); api.redraw(); }),
        h('div', { class: 'carte conseil' }, h('small', { class: 'accent' }, 'Pour toi en ce moment'), h('b', null, c.f.nom), h('small', { class: 'dim' }, c.why),
          h('small', { style: { 'margin-top': '10px' } }, parseLines(b.exercises).map(l => l.name).join(', '))),
        group('Tu as combien de temps ?', [h('div', { style: { padding: '12px 0' } }, h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } }, TEMPS.filter(([t]) => t < 75).map(([t, label]) => chip(label, temps === t, () => { temps = t; api.redraw(); }))))], `${plural(n, 'exercice')}, ${environ(minutes(parseLines(b.exercises)))}${depense(parseLines(b.exercises)) ? ` et ${depense(parseLines(b.exercises))} kcal dépensées` : ''}. Tu peux t’arrêter quand tu veux, ce qui est fait compte.`),
        group(null, [c.f.id !== 'souple' && menu(place, prefere(place), k => { memoriser(place, k); api.redraw(); }), action('Choisir autre chose', () => openLibrary(go), { ic: 'list' })])],
      foot: btn('Commencer', () => go(b), { cls: 'principal', ic: 'play' }),
    };
  });
}
