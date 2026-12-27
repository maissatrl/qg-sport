// Séances prêtes, la seule source de séances du site : on choisit quoi travailler, la séance arrive complète. Le temps est au choix, jamais obligatoire.
import { DATA, Day, nowMinutes, library, tutorial, parseLines, joinLines, detail, plural, lengthText } from './core.js';
import { store } from './store.js';
import { h, btn, iconBtn, chip, group, action, seg, sheet, toast } from './ui.js';
import { openBody, editBubble, lineEditor, exercisePicker, newWorkout, lancer } from './sport.js';
import { MATERIEL, convient, ligne, materielTexte } from './niveau.js';

// base : la séance telle qu'elle est proposée, des grands mouvements vers les petits. plus : ce qui s'ajoute avec « En faire plus ».
export const FAMILLES = [
  { id: 'haut', nom: 'Haut du corps', sous: 'Dos, pectoraux, épaules, bras', color: 'sky', fin: ['Posture de l’enfant', 'Dos rond, dos creux'],
    maison: { base: ['Pompes sur les genoux', 'Rowing haltère', 'Développé épaules haltères', 'Oiseau haltères', 'Curl biceps haltères', 'Extension triceps haltère'], plus: ['Développé haltères au sol', 'Élévations latérales', 'Superman', 'Curl marteau', 'Dips sur chaise', 'Rowing élastique', 'Pompes piquées', 'Bird dog', 'Pompes', 'Gainage', 'Gainage sur le côté'] },
    salle: { base: ['Développé couché', 'Tirage vertical', 'Développé épaules machine', 'Rowing assis à la poulie', 'Curl à la poulie', 'Extension triceps à la poulie'], plus: ['Développé incliné haltères', 'Écarté à la poulie', 'Face pull', 'Élévations latérales', 'Tractions assistées', 'Curl marteau', 'Oiseau haltères'] } },
  { id: 'bas', nom: 'Jambes et fessiers', sous: 'Cuisses, fessiers, mollets', color: 'peach', fin: ['Étirement des hanches', 'Étirement arrière des cuisses', 'Étirement des mollets'],
    maison: { base: ['Squat', 'Pont fessier', 'Fente arrière', 'Soulevé de terre roumain', 'Abduction allongée', 'Mollets debout'], plus: ['Squat sumo', 'Kickback au sol', 'Chaise contre un mur', 'Fente bulgare'] },
    salle: { base: ['Presse à cuisses', 'Hip thrust', 'Leg curl', 'Leg extension', 'Abducteurs à la machine', 'Mollets debout'], plus: ['Soulevé de terre roumain', 'Kickback à la poulie', 'Squat à la barre', 'Squat sumo', 'Fente bulgare'] } },
  { id: 'corps', nom: 'Corps entier', sous: 'Un peu de tout', color: 'rose', fin: ['Étirement des hanches', 'Posture de l’enfant'],
    maison: { base: ['Squat', 'Pompes sur les genoux', 'Rowing haltère', 'Pont fessier', 'Développé épaules haltères', 'Gainage'], plus: ['Bird dog', 'Fente arrière', 'Curl biceps haltères', 'Extension triceps haltère', 'Mollets debout', 'Dead bug'] },
    salle: { base: ['Presse à cuisses', 'Tirage vertical', 'Développé couché', 'Hip thrust', 'Développé épaules machine', 'Gainage'], plus: ['Leg curl', 'Rowing assis à la poulie', 'Curl à la poulie', 'Extension triceps à la poulie', 'Crunch à la poulie', 'Mollets debout'] } },
  { id: 'abdos', nom: 'Abdos', sous: 'Ventre, côtés, bas du dos', color: 'yellow', fin: ['Dos rond, dos creux', 'Posture de l’enfant'],
    maison: { base: ['Gainage', 'Dead bug', 'Crunch', 'Gainage sur le côté', 'Bird dog'], plus: ['Relevé de jambes', 'Mountain climber', 'Superman'] },
    salle: { base: ['Crunch à la poulie', 'Relevé de jambes', 'Gainage', 'Gainage sur le côté', 'Bird dog'], plus: ['Dead bug', 'Crunch', 'Mountain climber', 'Superman'] } },
  { id: 'cardio', nom: 'Cardio', sous: 'Le cœur et le souffle', color: 'lilac', fin: ['Étirement des mollets', 'Étirement des hanches'],
    maison: { base: ['Jumping jacks', 'Montées de genoux', 'Mountain climber', 'Burpees'], plus: ['Corde à sauter', 'Squat', 'Fente arrière'] },
    salle: { base: ['Marche inclinée sur tapis', 'Rameur'], plus: ['Corde à sauter', 'Montées de genoux', 'Jumping jacks', 'Mountain climber'] } },
  { id: 'souple', nom: 'Étirements', sous: 'Détente et récupération', color: 'mint', fin: [],
    maison: { base: ['Dos rond, dos creux', 'Posture de l’enfant', 'Étirement des hanches', 'Étirement arrière des cuisses', 'Étirement des mollets'], plus: [] } },
];
FAMILLES.at(-1).salle = FAMILLES.at(-1).maison;
/** Exercices de base et de réserve, selon le matériel et le niveau. Ce qui manque est remplacé par la réserve. */
function contenu(f, place) {
  const ok = n => convient(n, place), base = f[place].base.filter(ok), plus = f[place].plus.filter(ok);
  while (base.length < f[place].base.length && plus.length) base.push(plus.shift());
  return { base, plus };
}
/** Les trois parties d'une séance, toujours dans le même ordre. */
export const parties = (f, place) => ({
  debut: [f.id === 'souple' ? { ...ligne('Marche tranquille'), reps: '10 min' } : { ...ligne(place === 'salle' ? 'Vélo' : 'Marche sur place rapide'), sets: 1, reps: '5 min' }],
  milieu: contenu(f, place).base.map(ligne), fin: f.fin.map(n => ({ ...ligne(n), sets: 1 })),
});
const texte = p => joinLines([...p.debut, ...p.milieu, ...p.fin]);
/** Durée honnête : l'effort et le repos entre les séries. */
export function minutes(lines) {
  return Math.round(lines.reduce((t, l) => {
    const sets = l.sets ?? 1, m = /^(\d+) min/.exec(l.reps || '');
    if (m) return t + sets * Number(m[1]) + (sets > 1 ? sets : 0);
    const e = library.find(x => x.name === l.name);
    return t + sets * (['souplesse', 'cardio', 'abdos'].includes(e?.muscle) ? 1.5 : 2.4) + 0.5;
  }, 0));
}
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
  if (!p.perso) Object.assign(p, parties(f, place));
  p.temps = t;
  if (!t) return;
  const essai = change => { const avant = structuredClone([p.debut, p.milieu]), ecart = Math.abs(total(p) - t); if (change() !== false && Math.abs(total(p) - t) < ecart) return true; [p.debut, p.milieu] = avant; return false; };
  if (total(p) > t) { while (p.milieu.length > 2 && essai(() => { p.milieu.pop(); }));
    for (let tour = 0; tour < 3; tour++) p.milieu.forEach((x, i) => essai(() => { const l = p.milieu[i], m = l.sets === 1 && /^(\d+) min$/.exec(l.reps || ''); if (!m || m[1] <= 10) return false; l.reps = `${m[1] - 5} min`; }));
    return;
  }
  for (const n of contenu(f, place).plus) if (!p.milieu.some(l => l.name === n) && !essai(() => { p.milieu.push(ligne(n)); })) break;
  for (let tour = 0; tour < 2; tour++) for (let i = 0; i < p.milieu.length; i++) essai(() => { const l = p.milieu[i]; if (!l.sets || l.sets < 2 || l.sets > 4) return false; l.sets++; });
  if (['cardio', 'souple'].includes(f.id)) for (let tour = 0; tour < 5; tour++) for (const part of ['debut', 'milieu']) p[part].forEach((x, i) => essai(() => { const l = p[part][i], m = l.sets === 1 && /^(\d+) min$/.exec(l.reps || ''); if (!m || m[1] >= 40) return false; l.reps = `${Number(m[1]) + 5} min`; }));
}
const bubble = (f, place, p) => { const all = [...p.debut, ...p.milieu, ...p.fin]; const m = minutes(all); return { name: f.nom, duration: p.temps && Math.abs(m - p.temps) < 8 ? p.temps : Math.max(15, Math.ceil((m - 5) / 15) * 15), color: f.color, exercises: joinLines(all), place }; };
/** Séance toute faite. `masse` : une série de plus sur les deux premiers exercices. */
export function prete(f, place, { temps = 0, masse = false } = {}) {
  const p = parties(f, place);
  ajuster(p, f, place, temps);
  if (masse && ['haut', 'bas', 'corps'].includes(f.id)) p.milieu.slice(0, 2).forEach(l => { l.sets++; });
  return bubble(f, place, p);
}
// Noms des séances du site avant la version 6.
const ANCIENS = { corps: ['Corps entier', 'Corps entier en salle'], cardio: ['Cardio', 'Cardio en salle'], bas: ['Jambes et fessiers', 'Fessiers', 'Jambes en salle', 'Fessiers en salle'], abdos: ['Abdos', 'Abdos en salle'], souple: ['Marche et étirements'],
  haut: ['Pectoraux et triceps', 'Dos et posture', 'Bras et épaules', 'Pectoraux et triceps en salle', 'Dos et biceps en salle', 'Épaules et bras en salle'] };
/** D'où vient une séance prête que personne n'a modifiée. Rend null si elle a été personnalisée. */
export function origine(w) {
  const place = w.place || 'maison', f = FAMILLES.find(x => x.nom === w.name);
  if (f) for (const masse of [false, true]) for (const [temps] of TEMPS) if (prete(f, place, { temps, masse }).exercises === w.exercises) return { f, temps, masse };
  const id = Object.keys(ANCIENS).find(k => ANCIENS[k].includes(w.name)), old = id && DATA.sessions.find(x => x.name === w.name && x.place === place), lines = parseLines(w.exercises);
  return old && !lines.some(l => l.kg) && lines.map(l => l.name).join() === old.exercises.join() ? { f: FAMILLES.find(x => x.id === id), temps: 0, masse: false } : null;
}
/** Maison ou salle : une séance prête, pas encore modifiée, change de version. */
export function basculer(draft, place) {
  const o = (draft.place || 'maison') !== place && origine(draft);
  if (!o) return false;
  const { name, duration, exercises } = prete(o.f, place, o), change = exercises !== draft.exercises;
  Object.assign(draft, { name, duration, exercises });
  return change;
}
/** Change matériel ou niveau, puis adapte les séances prévues que personne n'a modifiées. Rend leur nombre. */
export function adapter(change) {
  const intactes = store.data.workouts.filter(w => (w.weekly ? !w.fin : w.day >= Day.today && !w.done.length)).map(w => [w, origine(w)]).filter(x => x[1]);
  change(store.data.profile);
  let n = 0;
  for (const [w, o] of intactes) { const { name, duration, exercises } = prete(o.f, w.place || 'maison', o); if (exercises !== w.exercises) { Object.assign(w, { name, duration, exercises }); n++; } }
  store.save();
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

const HAUT = ['pectoraux', 'dorsaux', 'trapezes', 'epaules', 'biceps', 'triceps', 'avantBras'], BAS = ['fessiers', 'quadriceps', 'ischios', 'adducteurs', 'mollets'];
/** Ce qu'une séance faite a vraiment travaillé : haut, bas, ou les deux. Le cardio et les étirements ne comptent pas. */
export function travail(text) {
  let haut = 0, bas = 0;
  for (const l of parseLines(text)) {
    const m = store.exercise(l.name)?.muscle, main = tutorial(l.name)?.main ?? [];
    if (m === 'cardio' || m === 'souplesse') continue;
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
    const t = done.map(w => travail(store.data.logs.find(l => l.workout === w.id && l.day === d)?.exercises || w.exercises)), haut = t.some(x => x.haut), bas = t.some(x => x.bas);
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
  sheet(api => {
    const all = [...p.debut, ...p.milieu, ...p.fin], next = contenu(f, place).plus.find(n => !p.milieu.some(l => l.name === n));
    const change = () => { p.perso = true; p.temps = 0; api.redraw(); }, m = minutes(all);
    const rows = part => p[part].map((l, i) => action(l.name, () => lineEditor(p[part], i, change), { value: detail(l) }));
    const picker = () => exercisePicker(place, added => { p.milieu.push(...added.map(ligne)); change(); });
    return {
      title: f.nom, left: btn('Retour', () => api.close()),
      body: [group('Tu as combien de temps ?', [h('div', { style: { padding: '12px 0' } }, h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } }, TEMPS.map(([t, label]) => chip(label, (p.temps || 0) === t, () => { ajuster(p, f, place, t); api.redraw(); }))))],
        p.temps && m < p.temps - 8 ? `J’arrive à ${environ(m)}. Ajoute les exercices que tu veux pour continuer.` : `Compte ${environ(m)}, à ton rythme. Rien ne t’oblige à t’arrêter là.`),
        p.debut.length > 0 && group('Pour s’échauffer', rows('debut')),
        group('La séance', [rows('milieu'), action('Ajouter un exercice de mon choix', picker, { ic: 'plus' })], 'Touche un exercice pour voir comment le faire, changer les séries ou le retirer.'),
        h('div', { class: 'deux boutons' }, btn('En faire moins', () => { if (p.milieu.length < 2) return toast('Il reste un seul exercice.'); p.milieu.pop(); change(); }, { cls: 'doux' }), btn('En faire plus', () => { if (!next) return picker(); p.milieu.push(ligne(next)); change(); toast(`Ajouté : ${next}.`); }, { cls: 'doux' })),
        p.fin.length > 0 && group('Pour finir en douceur', rows('fin'))],
      foot: btn(label, () => { if (!all.length) return toast('Ajoute au moins un exercice.'); api.close(); take(bubble(f, place, p)); }, { cls: 'principal' }),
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
        group('Tu as combien de temps ?', [h('div', { style: { padding: '12px 0' } }, h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } }, TEMPS.filter(([t]) => t < 75).map(([t, label]) => chip(label, temps === t, () => { temps = t; api.redraw(); }))))], `${plural(n, 'exercice')}, ${environ(minutes(parseLines(b.exercises)))}. Tu peux t’arrêter quand tu veux, ce qui est fait compte.`),
        group(null, [action('Choisir autre chose', () => openLibrary(go), { ic: 'list' })])],
      foot: btn('Commencer', () => go(b), { cls: 'principal', ic: 'play' }),
    };
  });
}
