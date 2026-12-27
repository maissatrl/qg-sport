import { VERSION, Day, pos, plain, plural, activite, target } from './core.js';
import { store, clean } from './store.js';
import { ouvrirProgramme, actives } from './plan.js';
import { adapter, renouveler, openMateriel } from './pretes.js';
import { materielTexte } from './niveau.js';
import { openQuestions, butTitre, details, choisirKcal } from './questions.js';
import { h, icon, btn, group, stepper, row, action, field, textRow, numRow, ask, toast, toggle } from './ui.js';

export async function backup() {
  const name = `qg-sport-${Day.today}.json`, file = new File([JSON.stringify(store.data)], name, { type: 'application/json' });
  const done = () => { store.pref('sauvegarde', Day.today); toast('Sauvegarde prête.'); };
  if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return done(); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(file), a = h('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  done();
}
async function restore(file, redraw) {
  let data;
  try { data = clean(JSON.parse(await file.text())); } catch { return toast('Ce fichier n’est pas une sauvegarde QG Sport.'); }
  const count = `${data.workouts.length} séances planifiées, ${data.entries.length} aliments notés, ${data.weighIns.length} pesées.`;
  const vide = !store.prefs.bienvenue;
  if (!await ask(vide ? 'Reprendre ces données ?' : 'Remplacer tes données actuelles ?', [['oui', vide ? 'Reprendre' : 'Remplacer', 'fort']], `Ce fichier contient ${count}${vide ? '' : ' Ce qui est ici aujourd’hui sera effacé.'}`)) return;
  store.replace(data); renouveler(); redraw(); toast('Tes données sont de retour.');
}

/** Bouton qui recharge un fichier de sauvegarde. */
export function reprendreFichier(done, label) {
  const pick = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: e => { const f = e.target.files[0]; e.target.value = ''; if (f) restore(f, done); } });
  return h('div', { style: { 'text-align': 'center' } }, pick, btn(label, () => pick.click()));
}
export function profileView(redraw) {
  const p = store.data.profile, box = h('div');
  const set = (k, v) => { if (v == null) delete p[k]; else p[k] = v; store.save(); results(); };
  const results = () => {
    const t = target(store.profil), more = details(store.profil, t);
    box.replaceChildren(...[t ? group('Mes repères', [t.need && row('Besoin estimé', `${t.need} kcal`), action('Calories par jour', () => choisirKcal(redraw), { value: `${t.kcal} kcal` }), t.protein > 0 && row('Protéines', `${t.protein} g`),
      t.note && h('p', { class: 'alerte' }, icon('warn'), t.note),
      t.goalTooLow && !t.note && h('p', { class: 'alerte' }, icon('warn'), 'Ce poids objectif est sous la zone considérée comme saine. Parles-en à un médecin avant de le viser.')], 'Estimations générales. Un médecin ou un diététicien peut les adapter à ta situation.') : group('Mes repères', [action('Calories par jour', () => choisirKcal(redraw), { value: 'Choisir' })], 'Ajoute ton âge, ta taille et ton poids pour avoir une estimation.'), more || ''].filter(Boolean));
  };
  const number = (label, k, unit, whole) => numRow(label, p[k] != null ? plain(p[k]) : '', unit, v => { let n = pos(v); if (whole && n) n = Math.floor(n) || null; set(k, n); });
  const select = (label, k, options) => field(label, h('select', { onchange: e => set(k, k === 'activity' ? Number(e.target.value) : e.target.value) }, options.map(([v, t]) => h('option', { value: String(v), selected: v === p[k] }, t))));
  const pick = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: e => { const f = e.target.files[0]; e.target.value = ''; if (f) restore(f, redraw); } });
  const poids = number('Poids actuel', 'weight', 'kg');
  poids.addEventListener('change', () => { if (p.weight) store.poidsDonne(p.weight); });
  results();
  const last = store.prefs.sauvegarde;
  return h('div', null, h('h1', { style: { margin: '0 0 16px' } }, 'Mon profil'),
    group('Mon objectif', [action(p.but ? butTitre(p.but) : 'Répondre aux questions', () => openQuestions(redraw), { ic: 'flame', value: p.but ? 'Modifier' : '' }), actives().length > 0 && action('Mon programme', () => ouvrirProgramme(), { ic: 'sport', value: plural(actives().length, 'séance') })], 'Il règle tes calories, tes protéines, tes plats et les séances conseillées.'),
    group('Moi', [textRow('Prénom (option)', store.prefs.prenom, v => store.pref('prenom', v.trim()), { maxLength: 24, autocomplete: 'given-name' }), select('Sexe (pour la formule)', 'sex', [['female', 'Femme'], ['male', 'Homme']]), number('Âge', 'age', 'ans', true), number('Taille', 'height', 'cm'), poids, number('Poids objectif (option)', 'goal', 'kg')]),
    group('Le sport en ce moment', [stepper(v => (v ? `${plural(v, 'séance')} par semaine` : 'Pas de sport'), p.actuel ?? (p.activity >= 1.6 ? 4 : p.activity >= 1.4 ? 2 : 0), { min: 0, max: 7 }, v => { p.actuel = v; set('activity', activite(v)); }),
      p.seances && action('Ce que je vise', () => openQuestions(redraw), { value: plural(p.seances, 'séance') })], 'Mets ce que tu fais vraiment aujourd’hui, pas ce que tu voudrais faire. Je m’en sers pour calculer tes calories.'),
    group('Mon entraînement', [field('Niveau', h('select', { onchange: e => { const n = adapter(x => { x.debutant = e.target.value === 'oui'; }); toast(n ? `${plural(n, 'séance')} à jour dans ton planning.` : 'C’est noté.'); } }, [['', 'À préciser'], ['oui', 'Je débute'], ['non', 'J’ai l’habitude']].filter(([v]) => v || p.debutant == null).map(([v, t]) => h('option', { value: v, selected: v === (p.debutant == null ? '' : p.debutant ? 'oui' : 'non') }, t)))),
      action('Matériel à la maison', () => openMateriel(redraw), { value: materielTexte() }),
      toggle('Calories dépensées', store.prefs.depense !== false, v => { store.pref('depense', v); })], 'Niveau et matériel changent les exercices proposés, jamais les séances que tu as modifiées. Les calories dépensées s’affichent avant et après chaque séance.'), box,
    group('Mes données', [action('Sauvegarder dans un fichier', backup, { ic: 'share' }), action('Reprendre une sauvegarde', () => pick.click(), { ic: 'down' }), pick],
      `Tout reste sur cet appareil, sans compte. Si tu effaces le site ou l’icône, tes données partent avec : pense à sauvegarder de temps en temps.${last ? ` Dernière sauvegarde le ${Day.text(last)}.` : ''}`),
    group('Le site', [row('Version', VERSION), action('Chercher une mise à jour', async () => {
      try {
        const reg = await navigator.serviceWorker?.getRegistration();
        if (!reg) return toast('Mise à jour impossible ici.');
        await reg.update(); toast(reg.installing || reg.waiting ? 'Nouvelle version trouvée. Elle arrive.' : 'Tu as la dernière version.');
      } catch { toast('Pas de réseau. Réessaie plus tard.'); }
    }, { ic: 'down' })]),
    group('Sources des aliments', [['https://doi.org/10.5281/zenodo.17550133', 'Table Ciqual 2025, Anses (CC BY 4.0)'], ['https://openfoodfacts.org', 'Open Food Facts (ODbL)']].map(([href, t]) => h('a', { class: 'rang accent', href, target: '_blank', rel: 'noopener noreferrer', style: { 'text-decoration': 'none' } }, t))));
}
