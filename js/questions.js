// Les questions du début : une par écran, puis un plan clair. On peut y revenir depuis Profil.
import { Day, target, macros, imc, activite, pos, plain, short, plural } from './core.js';
import { store } from './store.js';
import { h, icon, btn, iconBtn, chip, seg, stepper, group, row, action, numRow, field, sheet, ask, toast } from './ui.js';
import { SANS } from './plats.js';
import { FAMILLES, prete, cetteSemaine, adapter, materielChips } from './pretes.js';
import { debutant } from './niveau.js';
import { reglage, semaine as semaineDe, valider, programmeModifiable } from './plan.js';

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

// ——— Programme de la semaine : les six séances prêtes, réparties selon l'objectif ———
const force = [['corps'], ['corps', 'corps'], ['corps', 'corps', 'corps'], ['bas', 'haut', 'bas', 'haut'], ['bas', 'haut', 'corps', 'bas', 'haut']];
const PROGRAMMES = {
  perdre: [['corps'], ['corps', 'cardio'], ['corps', 'cardio', 'corps'], ['corps', 'cardio', 'corps', 'cardio'], ['corps', 'cardio', 'bas', 'cardio', 'haut']],
  recomp: [['corps'], ['corps', 'corps'], ['corps', 'cardio', 'corps'], ['bas', 'haut', 'cardio', 'corps'], ['bas', 'haut', 'cardio', 'bas', 'haut']],
  muscle: force, masse: force,
  forme: [['corps'], ['corps', 'cardio'], ['corps', 'cardio', 'abdos'], ['corps', 'cardio', 'haut', 'bas'], ['corps', 'cardio', 'haut', 'bas', 'abdos']],
};
/** Au-delà de 5 séances, les jours en plus sont doux, placés pour couper la semaine. */
const semaine = (but, n) => { const p = PROGRAMMES[but], x = Math.min(7, Math.max(1, n)); return x < 6 ? p[x - 1] : [...p[4].slice(0, 3), 'souple', ...p[4].slice(3), ...(x > 6 ? ['souple'] : [])]; };
/** Séances d'une semaine. `lieux` : maison, salle ou deux (force en salle, cardio, abdos et étirements à la maison). */
export function programme(but, n, lieux) {
  const ids = semaine(but, n), where = ids.map(x => (lieux !== 'deux' ? lieux : ['cardio', 'abdos', 'souple'].includes(x) ? 'maison' : 'salle'));
  if (lieux === 'deux' && n > 1 && !ids.some(x => ['cardio', 'abdos'].includes(x))) where[ids.includes('corps') ? ids.lastIndexOf('corps') : ids.length - 1] = 'maison';
  // La même séance deux fois dans la semaine : une version chacune.
  return ids.map((id, i) => prete(FAMILLES.find(f => f.id === id), where[i], { masse: but === 'masse' && !debutant(), v: (cetteSemaine() + ids.slice(0, i).filter(x => x === id).length) % 2 }));
}
/** Premier palier : un peu plus que d'habitude, jamais plus que le rythme visé. */
export const depart = (actuel, vise) => Math.min(vise, Math.max(2, actuel + 1));

/** IMC, glucides et lipides, repliés : utiles à qui veut, invisibles pour les autres. */
export function details(p, t) {
  const m = macros(t), b = imc(p);
  if (!m && !b) return null;
  return h('details', { class: 'carte detail' }, h('summary', null, 'Voir le détail'),
    m && [row('Glucides', `environ ${m.glucides} g`), row('Lipides', `environ ${m.lipides} g`), h('p', { class: 'note' }, 'Des repères pour la journée, pas des chiffres à atteindre au gramme près.')],
    b && [row('IMC', short(b)), h('p', { class: 'note' }, 'Repère pour adulte : entre 18,5 et 25. L’IMC ne distingue pas le muscle du gras. Si tu prends du muscle, il peut monter alors que tout va bien. Il ne compte pas pendant une grossesse.')]);
}

const estime = () => { const { manualKcal, ...p } = store.profil; return target(p); };
/** Choisir ses calories soi-même, ou revenir à l'estimation. */
export function choisirKcal(done) {
  const p = store.data.profile, e = estime();
  let text = String(p.manualKcal ?? e?.kcal ?? 2000);
  const zone = h('div'), input = h('input', { type: 'text', inputmode: 'numeric', class: 'kcal', 'aria-label': 'Calories par jour', value: text, oninput: () => { text = input.value; montrer(); } });
  const bouge = v => { text = String(Math.min(6000, Math.max(1000, Math.round((pos(text) || 0) / 50) * 50 + v))); input.value = text; montrer(); };
  function montrer() {
    const v = pos(text), diff = e && v ? Math.round(v - e.kcal) : 0;
    zone.replaceChildren(h('p', { class: 'dim', style: { 'text-align': 'center' } }, !e ? '' : !diff ? 'C’est mon estimation.' : `${Math.abs(diff)} kcal de ${diff > 0 ? 'plus' : 'moins'} que mon estimation (${e.kcal}).`), v && target({ ...store.profil, manualKcal: v })?.note ? h('p', { class: 'alerte' }, icon('warn'), target({ ...store.profil, manualKcal: v }).note) : '');
  }
  montrer();
  sheet(api => ({
    title: 'Mes calories', left: btn('Annuler', () => api.close()),
    body: [h('div', { class: 'choix-kcal' }, iconBtn('minus', 'Moins 50', () => bouge(-50)), h('label', null, input, h('span', { class: 'dim' }, 'kcal par jour')), iconBtn('plus', 'Plus 50', () => bouge(50))), zone,
      p.manualKcal && e && h('div', { style: { 'margin-top': '20px' } }, group(null, [action('Revenir à l’estimation du site', () => { delete p.manualKcal; store.save(); api.close(); done?.(); }, { value: `${e.kcal} kcal` })]))],
    foot: btn('Valider', () => { const v = Math.round(pos(text) || 0); if (!(v >= 1000 && v <= 6000)) return toast('Choisis un nombre entre 1000 et 6000.'); if (e && v === e.kcal) delete p.manualKcal; else p.manualKcal = v; store.save(); api.close(); done?.(); }, { cls: 'principal' }),
  }));
}

export function openQuestions(done = () => {}) {
  const p = store.data.profile, d = { but: p.but || null, sex: p.sex, age: p.age ? String(p.age) : '', height: p.height ? plain(p.height) : '', weight: p.weight ? plain(p.weight) : '', goal: p.goal ? plain(p.goal) : '', lieux: p.lieux || store.prefs.lieu, actuel: p.actuel ?? 0, seances: p.seances || 3, debutant: p.debutant ?? !(p.actuel > 0), materiel: p.materiel, sans: [...(store.data.sans || [])] };
  let step = 0, r = null, placed = false;
  const save = () => {
    const age = Math.floor(pos(d.age) || 0);
    if (!p.niveau || p.actuel !== d.actuel || p.seances !== d.seances) Object.assign(p, { niveau: depart(Math.max(d.actuel, Math.floor(store.faites / 2)), d.seances), palier: Day.today });
    adapter(x => { x.debutant = d.debutant; if (d.lieux !== 'salle' && d.materiel) x.materiel = d.materiel; });
    Object.assign(p, { but: d.but, sex: d.sex, lieux: d.lieux, actuel: d.actuel, seances: d.seances, activity: activite(d.actuel) });
    for (const [k, v] of [['age', age], ['height', pos(d.height)], ['weight', pos(d.weight)]]) if (v) p[k] = v; else delete p[k];
    if (d.but === 'perdre' && pos(d.goal)) p.goal = pos(d.goal); else if (d.but !== 'forme' || !pos(d.goal)) delete p.goal;
    store.data.sans = d.sans;
    store.pref('vue', d.lieux); if (d.lieux !== 'deux') store.pref('lieu', d.lieux); store.pref('repos', { muscle: 90, recomp: 90, masse: 120 }[d.but] || 60); store.save(); if (p.weight) store.poidsDonne(p.weight);
  };
  sheet(api => {
    const go = n => { const avant = step; step = n; if (n === 5 && avant === 4) { save(); placed = false; r = reglage(programme(d.but, p.niveau, d.lieux), r?.weekly ?? true); } api.redraw(); api.box.querySelector('.corps').scrollTop = 0; };
    const head = (t, s) => h('div', { style: { margin: '14px 0 20px' } }, h('h2', { class: 'question-titre' }, t), s && h('p', { class: 'dim', style: { 'margin-top': '4px' } }, s));
    const steps = [
      () => [head('Quel est ton objectif ?', 'Tes repas et tes séances vont s’adapter.'), choixBut(d.but, v => { d.but = v; api.redraw(); })],
      () => [head('Parle-moi de toi', 'Pour calculer tes besoins. Tout reste sur ton appareil.'), group(null, [field('Sexe (pour la formule)', h('select', { onchange: e => { d.sex = e.target.value; } }, [['female', 'Femme'], ['male', 'Homme']].map(([v, t]) => h('option', { value: v, selected: v === d.sex }, t)))),
        numRow('Âge', d.age, 'ans', v => { d.age = v; }), numRow('Taille', d.height, 'cm', v => { d.height = v; }), numRow('Poids actuel', d.weight, 'kg', v => { d.weight = v; }), d.but === 'perdre' && numRow('Poids objectif (option)', d.goal, 'kg', v => { d.goal = v; })], 'Tu peux laisser vide : tu auras quand même des plats et un programme, mais pas de calories personnalisées.')],
      () => [head('Où veux-tu t’entraîner ?', 'Je choisis des exercices que tu peux vraiment faire.'), group('Lieu', [h('div', { class: 'rang' }, h('div', { style: { flex: 1 } }, seg('Lieu', [['maison', 'Maison'], ['salle', 'Salle'], ['deux', 'Les deux']], d.lieux, v => { d.lieux = v; api.redraw(); })))], d.lieux === 'deux' && 'La musculation surtout en salle, le reste à la maison. Tu pourras changer le lieu de chaque séance.'),
        d.lieux !== 'salle' && group('Tu as quoi à la maison ?', [h('div', { style: { padding: '14px 0' } }, materielChips(d.materiel, v => { d.materiel = v; api.redraw(); }))], 'Un tapis et une chaise suffisent pour commencer.'),
        group('Ton niveau', [h('div', { class: 'rang' }, h('div', { style: { flex: 1 } }, seg('Niveau', [[true, 'Je débute'], [false, 'J’ai l’habitude']], d.debutant, v => { d.debutant = v; api.redraw(); })))], d.debutant ? 'Des exercices simples et moins de séries. Tu changeras quand tu te sentiras à l’aise.' : 'Tous les exercices, avec les séries complètes.')],
      () => [head('À quel rythme ?', 'Mieux vaut peu de séances, mais tenues.'),
        group('Aujourd’hui, tu en fais combien ?', [stepper(v => (v ? `${plural(v, 'séance')} par semaine` : 'Pas encore de sport'), d.actuel, { min: 0, max: 7 }, v => { d.actuel = v; })], 'Tes calories partent de là, pas de ce que tu vises.'),
        group('Et tu voudrais en faire combien ?', [stepper(v => `${plural(v, 'séance')} par semaine`, d.seances, { min: 1, max: 7 }, v => { d.seances = v; })], 'Au-dessus de 5, les jours en plus sont doux : marche et étirements. En cas de douleur, de grossesse ou de problème de santé, demande d’abord l’avis d’un médecin.')],
      () => [head('Tu ne manges pas de…', 'Si tu manges de tout, ne touche rien.'), choixSans(d.sans, v => { d.sans = v; api.redraw(); }), h('p', { class: 'note', style: { margin: '16px 0 0' } }, 'En cas d’allergie, vérifie toujours les étiquettes.')],
      reperes, plan,
    ];
    async function commencer(n) {
      if (n === p.niveau || (r.choix.size && !await ask(`Commencer à ${plural(n, 'séance')} ?`, [['oui', 'Refaire la proposition', 'fort']], 'Je refais une proposition : les séances que tu viens de modifier seront remplacées. Ton heure et tes jours restent.'))) return;
      Object.assign(p, { niveau: n, palier: Day.today }); store.save(); r = reglage(programme(d.but, n, d.lieux), r.weekly); api.redraw();
    }
    function reperes() {
      const t = target(store.profil), diff = t?.need ? t.kcal - t.need : 0;
      return [head('Voici tes repères', `${butTitre(d.but)}. Tout se change, maintenant ou plus tard.`),
        t ? group('Par jour', [action('Calories', () => choisirKcal(api.redraw), { value: `${t.kcal} kcal` }), t.protein > 0 && row('Protéines', `${t.protein} g`), t.note && h('p', { class: 'alerte' }, icon('warn'), t.note)], p.manualKcal ? `C’est ton choix.${estime() ? ` Mon estimation : ${estime().kcal} kcal.` : ''}` : t.need && 'Touche le chiffre pour mettre le tien. ' + (Math.abs(diff) < 20 ? 'Autant que ce que ton corps dépense.' : `${Math.abs(Math.round(diff / 10) * 10)} kcal de ${diff > 0 ? 'plus' : 'moins'} que ce que ton corps dépense. C’est une estimation, pas une règle.`))
          : h('p', { class: 'carte dim', style: { 'margin-bottom': '22px' } }, 'Ajoute ton âge, ta taille et ton poids dans Profil pour voir tes calories.'),
        details(store.profil, t),
        group('Séances par semaine', [h('div', { class: 'paliers' }, Array.from({ length: p.seances }, (_, i) => i + 1).map(n => h('button', { type: 'button', class: n === p.niveau ? 'ici' : '', disabled: placed, 'aria-pressed': String(n === p.niveau), 'aria-label': `Commencer à ${plural(n, 'séance')} par semaine`, onclick: () => commencer(n) }, h('b', null, String(n)), n === p.niveau ? 'je commence' : n === p.seances ? 'mon objectif' : '')))],
          `Touche le nombre par lequel tu veux commencer.${p.niveau < p.seances ? ' Après deux semaines bien tenues, je te propose d’en ajouter une.' : ''}`)];
    }
    function plan() {
      return [head('On cale tes séances', 'C’est une proposition. Change tout ce que tu veux avant de valider.'),
        placed ? h('p', { class: 'carte', style: { 'margin-bottom': '22px' } }, h('b', { class: 'accent' }, 'C’est calé ! '), 'Tes séances t’attendent dans ton planning.')
          : programmeModifiable(r, true)];
    }
    const next = step === 6 ? [!placed && btn('Caler ces séances', () => { if (!semaineDe(r).tout.length) return toast('Ajoute au moins une séance.'); if (!r.perso) delete p.perso; valider(r); placed = true; toast('Programme calé. À toi de jouer !'); api.redraw(); api.box.querySelector('.corps').scrollTop = 0; }, { cls: 'principal' }), btn(placed ? 'C’est parti' : 'Sans les séances', () => { api.close(); done(); }, { cls: placed ? 'principal' : '' })]
      : btn('Continuer', () => {
        if (step === 1) for (const [v, a, b, t] of [[d.age, 10, 110, 'Vérifie ton âge.'], [d.height, 100, 230, 'Vérifie ta taille, en centimètres.'], [d.weight, 25, 300, 'Vérifie ton poids, en kilos.'], [d.but === 'perdre' ? d.goal : '', 25, 300, 'Vérifie ton poids objectif.']]) if (v.trim() && !(pos(v) >= a && pos(v) <= b)) return toast(t);
        if (step === 2 && d.lieux !== 'salle' && !d.materiel) return toast('Dis-moi ton matériel, même si tu n’as rien.');
        go(step + 1);
      }, { cls: 'principal', disabled: !d.but });
    return { title: step < 5 ? `Question ${step + 1} sur 5` : step === 5 ? 'Tes repères' : 'Ton programme', left: step ? btn('Retour', () => go(step - 1)) : btn('Plus tard', () => { api.close(); done(); }), body: [h('div', { class: 'progres', 'aria-hidden': 'true' }, h('i', { style: { '--v': `${(step + 1) * 100 / 7}%` } })), steps[step]()], foot: next };
  });
}
