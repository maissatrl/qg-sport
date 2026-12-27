// Programme de la semaine : le site propose, la personne décide. Jours, heure, trajet et chaque séance se modifient.
import { Day, clock, proposals, overlaps, plural, lengthText, commitmentTitle, parseLines } from './core.js';
import { store } from './store.js';
import { h, icon, btn, iconBtn, chip, group, action, stepper, timeRow, toggle, sheet, toast } from './ui.js';
import { newWorkout, freeDays, editCommitment } from './sport.js';
import { openLibrary } from './pretes.js';
import { programme } from './questions.js';

const demain = () => Day.shift(Day.today, 1);
const fiche = ({ name, duration, color, exercises, place }) => ({ name, duration, color, exercises, place: place || 'maison' });
const suivant = (w, from) => { const a = w.day > from ? w.day : from; return Day.shift(a, (Day.weekday(w.day) - Day.weekday(a) + 7) % 7); };
export const actives = () => store.data.workouts.filter(w => w.plan && w.weekly && !w.fin);
const permis = d => !store.prefs.jours || store.prefs.jours.includes(Day.weekday(d));

/**
 * Prépare la semaine sans rien changer : ce qu'on garde, ce qu'on ajoute, ce qui s'arrête, ce qui attend un créneau.
 * `choix` : décisions de la personne, par numéro de séance ({ s, w, day, start }, ou null si retirée).
 * `replacer` : les préférences ont changé, on cherche de nouveau un créneau aux séances déjà calées.
 */
export function preparer(list, weekly = true, { choix = new Map(), replacer = false } = {}) {
  const from = demain(), garde = [], ajoute = [], attente = [], stop = new Set(), pris = new Set(), used = new Set();
  const libres = store.data.workouts.filter(w => w.weekly && !w.fin), auto = [];
  const poser = (i, s, w, day, start) => {
    used.add(day);
    if (w && s === w && weekly && Day.weekday(day) === Day.weekday(w.day)) garde.push({ i, s, w, day, start });
    else { ajoute.push({ i, s: fiche(s), w, day, start }); if (w) stop.add(w); }
  };
  for (const [i, c] of choix) if (c?.w) pris.add(c.w);
  list.forEach((s, i) => {
    if (choix.has(i)) return;
    const w = weekly ? libres.filter(x => !pris.has(x) && x.name === s.name && (x.place || 'maison') === s.place).sort((a, b) => !!b.plan - !!a.plan)[0] : undefined;
    if (w) pris.add(w);
    auto.push([i, w || s, w]);
  });
  for (const w of store.data.workouts) if (w.plan && !pris.has(w) && (w.weekly ? !w.fin : w.day >= from && !w.done.length)) stop.add(w);
  for (const [i, c] of choix) if (c?.w && c.retire) stop.add(c.w); else if (c && !c.retire) poser(i, c.s, c.w, c.day, c.start);
  const reste = auto.filter(([i, s, w]) => { if (!w || replacer) return true; poser(i, w, w, suivant(w, from), w.start); return false; });
  const out = new Set([...stop, ...reste.map(x => x[2]).filter(Boolean)].map(w => w.id)), at = d => Math.round((Day.date(d.day) - Day.date(from)) / 864e5);
  for (const [i, s, w] of reste) {
    const wanted = w ? at({ day: suivant(w, from) }) % 7 : Math.floor(i * 7 / list.length);
    const best = freeDays(s.duration, 8, out).slice(1).filter(d => d.best !== null && permis(d.day) && !used.has(d.day) && !store.workouts(d.day).some(x => !out.has(x.id))).sort((a, b) => Math.abs(at(a) - wanted) - Math.abs(at(b) - wanted) || at(a) - at(b))[0];
    if (best) poser(i, s, w, best.day, best.best); else { attente.push({ i, s, w }); if (w) stop.add(w); }
  }
  return { garde, ajoute, attente, stop: [...stop], weekly, manque: attente.length, tout: [...garde, ...ajoute].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.start - b.start)) };
}
/** Applique une semaine préparée. Les séances déjà faites restent dans l'historique. */
export function appliquer({ garde, ajoute, stop, weekly }) {
  const from = demain();
  for (const { w, start } of garde) { w.plan = true; w.start = start; }
  for (const w of stop) if (w.weekly && w.day < from) w.fin = from; else store.data.workouts.splice(store.data.workouts.indexOf(w), 1);
  for (const { s, day, start } of ajoute) store.saveWorkout(newWorkout(day, start, { ...fiche(s), weekly, plan: true }), { from: day, day, isDone: false });
  store.save();
}

/** État d'un programme en cours de réglage. */
export const reglage = (list, weekly = true) => ({ list, weekly, choix: new Map(), replacer: false, perso: false });
export const semaine = r => preparer(r.list, r.weekly, r);
export function valider(r) {
  const plan = semaine(r), n = plan.tout.length;
  appliquer(plan);
  if (n) store.data.profile.niveau = Math.min(7, n);
  if (r.perso) store.data.profile.perso = true;
  store.save();
}

/** Une séance : jour, heure, contenu. Rien n'est imposé, un conflit est seulement signalé. */
function modifier(r, item, done, isNew) {
  const c = { s: item.s, w: item.w, day: item.day || demain(), start: item.start ?? store.heure }, out = new Set([...semaine(r).stop, ...actives()].map(w => w.id));
  sheet(api => {
    const zone = h('div'), heure = timeRow('Heure de début', c.start, v => { c.start = Math.min(v, 1425); montrer(); }), autres = semaine(r).tout.filter(x => x.i !== item.i);
    const montrer = () => {
      const here = autres.filter(x => x.day === c.day).map(x => [x.start, x.start + x.s.duration]), t = store.trajet;
      const clash = store.busy(c.day).find(b => overlaps(b.start - t, b.end + t, c.start, c.start + c.s.duration)), double = here.some(([a, b]) => overlaps(a, b, c.start, c.start + c.s.duration));
      const pris = [...store.occupied(c.day, out), ...here], libre = t => !pris.some(([a, b]) => overlaps(a, b, t, t + c.s.duration));
      // Les bords des trous du planning, puis quelques heures repères quand elles sont libres.
      const slots = (pris.length ? proposals(pris, c.s.duration, 360, 1320, 0) : []);
      for (const t of [store.heure, 480, 720, 1080, 1200]) if (libre(t) && !slots.some(x => Math.abs(x - t) < 60)) slots.push(t);
      slots.sort((x, y) => x - y);
      zone.replaceChildren(...[
        clash && h('p', { class: 'alerte' }, icon('warn'), `Trop proche de « ${commitmentTitle(clash.commitment)} » (${clock(clash.start)} – ${clock(clash.end % 1440)}${t ? `, ${lengthText(t)} de trajet` : ''}). Tu peux quand même garder cette heure.`),
        double && h('p', { class: 'alerte' }, icon('warn'), 'Tu as déjà une autre séance à cette heure-là.'),
        h('div', { style: { padding: '10px 0' } }, h('p', { class: 'dim petit-texte', style: { 'margin-bottom': '8px' } }, slots.length ? 'Tes créneaux libres ce jour-là' : 'Pas de trou assez long ce jour-là.'),
          h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } }, slots.map(s => chip(clock(s), s === c.start, () => { c.start = s; heure.querySelector('input').value = clock(s); montrer(); }))))].filter(Boolean));
    };
    montrer();
    return {
      title: isNew ? 'Ajouter une séance' : 'Modifier', left: btn('Annuler', () => api.close()),
      body: [group('Séance', [action(c.s.name, () => openLibrary(b => { c.s = fiche(b); api.redraw(); }), { value: 'Changer' })], `${lengthText(c.s.duration)}, ${plural(parseLines(c.s.exercises).length, 'exercice')}.`),
        group('Jour', [h('div', { style: { padding: '12px 0' } }, h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } }, Array.from({ length: 7 }, (_, k) => Day.shift(demain(), k)).map(d => chip(Day.text(d, { weekday: 'short', day: 'numeric' }), d === c.day, () => { c.day = d; api.redraw(); }))))]),
        h('h2', { class: 'dim', style: { margin: '0 16px 10px' } }, 'Heure'), group(null, [heure, zone]),
        !isNew && group(null, [action('Retirer de mon programme', () => { r.choix.set(item.i, item.w ? { w: item.w, retire: true } : null); r.perso = true; api.close(); done(); }, { cls: 'rouge' })])],
      foot: btn('Valider', () => { if (isNew || c.s !== item.s) r.perso = true; r.choix.set(item.i, c); api.close(); done(); }, { cls: 'principal' }),
    };
  });
}
const JOURS = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
/** Horaires pris qui comptent encore : ceux de chaque semaine, et ceux de cette semaine ou des suivantes. */
const horaires = () => store.data.commitments.filter(c => c.weekly || c.monday >= Day.week(Day.today)[0]);
const quand = c => {
  const d = [...c.weekdays].sort(), suite = d.length > 2 && d.at(-1) - d[0] === d.length - 1, nom = k => JOURS[k].toLowerCase();
  return `${suite ? `${nom(d[0])} à ${nom(d.at(-1))}` : d.map(nom).join(' ')}, ${clock(c.start)} à ${clock(c.end)}${c.weekly ? '' : ' (une seule semaine)'}`.replace(/^./, x => x.toUpperCase());
};
const horairesRows = done => [horaires().map(c => action(h('span', null, commitmentTitle(c), h('small', { class: 'dim', style: { display: 'block' } }, quand(c))), () => editCommitment(c, null, done), { value: '' })),
  action('Ajouter un horaire', () => editCommitment(null, Day.today, done), { ic: 'plus' })];
function ouvrirHoraires(done) {
  sheet(api => ({ title: 'Mes horaires', left: btn('Retour', () => api.close()), body: group(null, horairesRows(() => { api.redraw(); done(); }), 'Travail, cours, rendez-vous… Je cale tes séances autour.') }));
}
/** Préférences et liste modifiable. Seules les listes se redessinent, pour ne pas fermer l'horloge pendant le choix. `debut` : premières questions, on demande aussi les horaires. */
export function programmeModifiable(r, debut = false) {
  const liste = h('div');
  const changer = () => { r.replacer = true; montrer(); montrerPris(); };
  const pris = h('div'), exemple = h('p', { class: 'note', style: { margin: '-12px 16px 22px' } });
  function montrerPris() {
    pris.replaceChildren(debut ? group('Quand n’es-tu pas libre ?', horairesRows(changer), 'Travail, cours, rendez-vous… Je cale tes séances autour.')
      : group(null, [action('Mes horaires ont changé', () => ouvrirHoraires(changer), { value: 'Modifier' })], 'Je tiens compte de ce qui est déjà dans ton planning.'));
    const c = horaires().find(x => x.end > x.start && x.end + store.trajet < 1440);
    exemple.textContent = !store.trajet ? 'Je peux caler une séance juste après tes horaires.' : c ? `Exemple : « ${commitmentTitle(c)} » finit à ${clock(c.end)}, donc séance possible dès ${clock(c.end + store.trajet)}.` : 'Je laisse ce temps libre avant et après tes horaires.';
  }
  const ligne = (x, placee) => h('button', { type: 'button', class: 'seance', style: { '--c': `var(--${x.s.color})` }, onclick: () => modifier(r, x, montrer) },
    h('span', null, h('b', null, x.s.name), h('small', placee ? null : { class: 'accent' }, placee ? `${Day.text(x.day, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase())} à ${clock(x.start)}, ${lengthText(x.s.duration)}` : 'Pas de créneau trouvé. Touche pour choisir.')), icon('pen', 'accent petit crayon'));
  function montrer() {
    const plan = semaine(r), autres = store.data.workouts.filter(w => w.weekly && !w.fin && !w.plan && !plan.garde.some(g => g.w === w) && !plan.stop.includes(w)).length;
    liste.replaceChildren(group('Ton programme', [plan.tout.map(x => ligne(x, true)), plan.attente.map(x => ligne(x, false)),
      action('Ajouter une séance', () => openLibrary(b => modifier(r, { i: Math.max(r.list.length - 1, ...r.choix.keys()) + 1, s: fiche(b), day: freeDays(b.duration, 8).slice(1).find(d => permis(d.day) && !plan.tout.some(x => x.day === d.day))?.day }, montrer, true)), { ic: 'plus' }),
      toggle('Répéter toutes les semaines', r.weekly, v => { r.weekly = v; montrer(); })],
      ['Touche une séance pour changer le jour, l’heure ou le contenu.', autres > 0 && ` Tu as aussi ${plural(autres, 'autre')} ${autres > 1 ? 'séances' : 'séance'} toutes les semaines : je n’y touche pas.`].filter(Boolean).join('')));
  }
  const jours = h('div', { class: 'puces', style: { margin: 0, padding: 0, 'flex-wrap': 'wrap' } });
  const montrerJours = () => jours.replaceChildren(...JOURS.map((t, k) => chip(t, permis(Day.week(Day.today)[k]), () => {
    const now = store.prefs.jours || [0, 1, 2, 3, 4, 5, 6], next = now.includes(k) ? now.filter(x => x !== k) : [...now, k].sort();
    if (!next.length) return toast('Garde au moins un jour.');
    store.pref('jours', next); montrerJours(); changer();
  })));
  montrer(); montrerJours(); montrerPris();
  return [group('Quand veux-tu faire du sport ?', [
    h('div', { style: { padding: '12px 0' } }, h('p', { style: { 'margin-bottom': '10px' } }, 'Les jours possibles'), jours),
    timeRow('Plutôt vers quelle heure ?', store.heure, v => { store.pref('heure', Math.min(v, 1380)); changer(); })]),
  pris,
  group('Combien de temps pour aller au sport ?', [stepper(v => (v ? lengthText(v) : 'Aucun trajet'), store.trajet, { min: 0, max: 120, step: 15 }, v => { store.pref('trajet', v); changer(); })]), exemple,
  liste];
}
/** Le programme déjà calé, à changer quand on veut. */
export function ouvrirProgramme({ titre = 'Mon programme', intro, r = reglage(actives()), apres } = {}) {
  sheet(api => ({
    title: titre, left: btn('Annuler', () => api.close()),
    body: [intro && h('p', { class: 'dim', style: { margin: '4px 0 18px' } }, intro), programmeModifiable(r)],
    foot: btn('Enregistrer', () => { valider(r); apres?.(); api.close(); toast('Ton programme est à jour.'); }, { cls: 'principal' }),
  }));
}

/** Deux semaines tenues : on peut proposer une séance de plus. */
export function pretPourPlus() {
  const p = store.data.profile;
  return !!p.but && p.niveau < p.seances && !!p.palier && p.palier <= Day.shift(Day.today, -14) && store.faites >= Math.ceil(p.niveau * 1.5);
}
export const plusTard = () => { store.data.profile.palier = Day.shift(Day.today, -7); store.save(); };
/** Une séance de plus. Un programme personnalisé est gardé tel quel, avec une séance ajoutée. */
export function monter() {
  const p = store.data.profile, n = p.niveau + 1, now = actives();
  let list = programme(p.but, n, p.lieux || store.prefs.lieu);
  if (p.perso && now.length) { const left = now.map(w => w.name), plus = list.find(s => { const i = left.indexOf(s.name); if (i < 0) return true; left.splice(i, 1); return false; }) || list[0]; list = [...now, plus]; }
  ouvrirProgramme({ titre: `Passer à ${n} séances`, intro: 'Voici ma proposition. Change ce que tu veux avant d’enregistrer.', r: reglage(list, now.length > 0), apres: () => { p.palier = Day.today; store.save(); } });
}
