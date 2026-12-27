// Trois écrans : je choisis, je regarde, je fais mes courses.
import { Day, target, uid, plural } from './core.js';
import { store } from './store.js';
import { h, icon, btn, iconBtn, seg, stepper, group, sheet, ask, toast } from './ui.js';
import { INGREDIENTS, RAYONS, platDe, part, idees, quantite, achat, totaux } from './plats.js';
import { choixBut, choixSans, butTitre, openQuestions } from './questions.js';
import { MEALS, mealNow } from './repas.js';

const MOMENTS = [['matin', 'Matin'], ['repas', 'Repas'], ['gouter', 'Goûter']];
const ATOUTS = { froid: 'Sans cuisson', eco: 'Petit budget' };
const atout = p => (p.protein >= 30 ? 'Riche en protéines' : p.atouts[0] ? ATOUTS[p.atouts[0]] : p.minutes <= 10 ? 'Vite prêt' : null);

/** L'assiette : chaque couleur est un ingrédient, plus la part est grande, plus il y en a. */
function assiette(p) {
  const list = Object.entries(p.ing).filter(([k]) => INGREDIENTS[k].rayon !== 5), total = list.reduce((t, [, g]) => t + Math.sqrt(g), 0), at = a => `${(50 + 36 * Math.sin(a)).toFixed(2)} ${(50 - 36 * Math.cos(a)).toFixed(2)}`;
  let a = 0;
  const parts = list.map(([k, g]) => { const b = a + Math.sqrt(g) / total * Math.PI * 2, d = `M50 50L${at(a)}A36 36 0 ${b - a > Math.PI ? 1 : 0} 1 ${at(b)}Z`; a = b; return `<path d="${d}" fill="${INGREDIENTS[k].couleur}" stroke="#eaf1f5" stroke-width="2.500" stroke-linejoin="round"/>`; });
  return h('span', { class: 'assiette', 'aria-hidden': 'true', svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#eaf1f5"/><circle cx="50" cy="50" r="41" fill="none" stroke="#c7d3da" stroke-width="1.500"/>${parts.join('')}</svg>` });
}
const infos = p => `${p.minutes} min, ${p.kcal} kcal, ${p.protein} g de protéines`;

function reglages(done) {
  const d = { but: store.data.profile.but, sans: [...(store.data.sans || [])] };
  sheet(api => ({
    title: 'Mes goûts', left: btn('Annuler', () => api.close()),
    body: [h('h2', { class: 'question-titre', style: { margin: '0 0 12px' } }, 'Mon objectif'), choixBut(d.but, v => { d.but = v; api.redraw(); }),
      h('h2', { class: 'question-titre', style: { margin: '28px 0 12px' } }, 'Je ne mange pas de…'), choixSans(d.sans, v => { d.sans = v; api.redraw(); }),
      h('p', { class: 'note', style: { margin: '14px 0 0' } }, 'En cas d’allergie, vérifie toujours les étiquettes.')],
    foot: btn('Voir mes plats', () => { store.data.profile.but = d.but; store.data.sans = d.sans; store.save(); api.close(); done(); }, { cls: 'principal' }),
  }));
}

/** Écran 1 : trois plats, pas plus. */
export function openIdeas(day = Day.today) {
  if (!store.data.profile.but) return openQuestions(() => { if (store.data.profile.but) openIdeas(day); });
  const m = mealNow();
  let moment = m === 0 ? 'matin' : m === 3 && new Date().getHours() < 18 && new Date().getHours() >= 15 ? 'gouter' : 'repas', page = 0;
  sheet(api => {
    const but = store.data.profile.but, sans = store.data.sans || [], t = target(store.data.profile), reste = t ? t.kcal - Math.round(store.eaten(day).kcal) : null;
    const list = idees({ moment, but: t?.note ? 'forme' : but, sans, cible: t?.kcal ?? null, reste, jour: day }), pages = Math.max(1, Math.ceil(list.length / 3)), shown = list.slice(page * 3, page * 3 + 3);
    return {
      title: 'Des idées de plats',
      body: [h('div', { class: 'pile' }, seg('Moment', MOMENTS, moment, v => { moment = v; page = 0; api.redraw(); }),
        h('div', null, h('h2', { class: 'question-titre' }, { matin: 'On commence par quoi ?', repas: 'On mange quoi ?', gouter: 'Une petite faim ?' }[moment]), h('p', { class: 'dim' }, reste > 0 ? `Il te reste environ ${Math.round(reste / 10) * 10} kcal aujourd’hui.` : 'Des idées simples, pour maintenant.'), h('p', { class: 'dim petit-texte' }, `Objectif : ${butTitre(but).toLowerCase()}`)),
        shown.map(p => h('button', { type: 'button', class: 'carte plat', onclick: () => openPlat(p, day) }, assiette(p), h('span', null, h('b', null, p.nom), h('small', null, infos(p)), atout(p) && h('small', { class: 'accent' }, atout(p))), icon('right', 'petit'))),
        !list.length && h('p', { class: 'carte dim' }, 'Aucun plat ne correspond à tous tes choix pour ce moment. Essaie d’en retirer un.'),
        pages > 1 && btn('D’autres idées', () => { page = (page + 1) % pages; api.redraw(); }, { cls: 'doux plein' }),
        h('button', { type: 'button', class: 'btn', onclick: () => reglages(() => { page = 0; api.redraw(); }) }, 'Changer mon but ou mes goûts'))],
    };
  });
}

/** Écran 2 : ce qu'il faut, comment faire. */
function openPlat(p, day) {
  let n = store.data.courses?.plats[p.id]?.n || 1;
  const base = platDe(p.id).ing;
  sheet(api => {
    const qty = Object.entries(p.ing).map(([k, g]) => { const v = h('span', { class: 'valeur' }); return { el: h('div', { class: 'rang' }, h('i', { class: 'pastille', style: { '--c': INGREDIENTS[k].couleur } }), h('span', { class: 'nom' }, INGREDIENTS[k].nom), v), show: () => { v.textContent = quantite(k, g + base[k] * (n - 1)); } }; });
    const show = () => qty.forEach(q => q.show()); show();
    const there = !!store.data.courses?.plats[p.id], eat = async () => {
      const v = p.moment === 'repas' ? await ask('C’était pour quel repas ?', [[1, MEALS[1]], [2, MEALS[2]]]) : p.moment === 'matin' ? 0 : 3;
      if (v === null) return;
      store.addMeal([{ name: p.nom, grams: p.grams, kcal: p.kcal, protein: p.protein }], day, Number(v)); api.close(); toast('Noté dans tes repas. Bon appétit !');
    };
    return {
      title: p.nom, left: btn('Retour', () => api.close()),
      body: [h('div', { class: 'grande-assiette' }, assiette(p), h('p', null, infos(p)), h('p', { class: 'dim petit-texte' }, p.f === 1 ? 'Ta part' : `Ta part, ${p.f > 1 ? 'plus grande' : 'plus petite'} que la normale pour coller à tes besoins`)),
        group('Ce qu’il faut', [stepper(v => plural(v, 'personne'), n, { min: 1, max: 8 }, v => { n = v; show(); }), qty.map(q => q.el)], (p.f !== 1 ? 'Ta part est à ta taille, les autres sont normales. ' : '') + 'Quantités à peser avant cuisson. Sel, poivre et épices en plus, selon tes goûts.'),
        h('h2', { class: 'dim', style: { margin: '0 16px 10px' } }, 'Comment faire'), h('ol', { class: 'etapes' }, p.etapes.map(s => h('li', null, h('span', null, s))))],
      foot: [btn(there ? 'Mettre à jour mes courses' : 'Ajouter à mes courses', () => { liste().plats[p.id] = { n, f: p.f }; store.save(); api.close(); toast('C’est dans ta liste de courses.'); }, { cls: 'principal' }), btn('Je l’ai mangé', eat)],
    };
  });
}

// ——— Écran 3 : la liste ———
const liste = () => (store.data.courses ||= { plats: {}, coches: {}, extras: [] });
export function resteAAcheter() { const c = store.data.courses; if (!c) return 0; const t = totaux(c.plats); return Object.keys(t).filter(k => INGREDIENTS[k].rayon !== 5 && !(c.coches[k] >= t[k])).length + c.extras.filter(e => !e.done).length; }
export function openCourses(day = Day.today) {
  let extra = '';
  sheet(api => {
    const c = liste(), t = totaux(c.plats), ids = Object.keys(c.plats), empty = !ids.length && !c.extras.length, save = () => { store.save(); api.redraw(); };
    const line = (label, value, on, flip, remove) => h('div', { class: 'rang course' }, h('button', { type: 'button', class: 'nom', 'aria-pressed': String(on), onclick: flip }, h('span', { class: 'coche' }, icon('check')), h('span', { class: 'mot-course' }, label), value && h('span', { class: 'valeur' }, value)), remove && iconBtn('x', `Retirer ${label}`, remove, 'nu'));
    const add = () => { const name = extra.trim(); if (!name) return; c.extras.push({ id: uid(), name: name.slice(0, 80), done: false }); extra = ''; save(); };
    const send = async () => {
      const text = ['Mes courses', ...RAYONS.map((r, i) => { const l = Object.keys(t).filter(k => INGREDIENTS[k].rayon === i && !(c.coches[k] >= t[k])).map(k => `- ${INGREDIENTS[k].nom} : ${achat(k, t[k])}`); return l.length ? `\n${r}\n${l.join('\n')}` : null; }), c.extras.some(e => !e.done) ? `\nEn plus\n${c.extras.filter(e => !e.done).map(e => `- ${e.name}`).join('\n')}` : null].filter(Boolean).join('\n');
      if (navigator.share && navigator.maxTouchPoints > 0) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(text); toast('Liste copiée. Colle-la où tu veux.'); } catch { toast('La copie n’a pas marché ici.'); }
    };
    const left = resteAAcheter();
    return {
      title: 'Mes courses',
      body: [empty ? h('div', { class: 'carte prochaine', style: { 'text-align': 'center', 'margin-bottom': '20px' } }, h('h2', null, 'Ta liste est vide'), h('p', { class: 'dim' }, 'Choisis un plat, les ingrédients arrivent ici tout seuls.'), btn('Trouver un plat', () => { api.close(); openIdeas(day); }, { cls: 'fort plein' }))
        : h('p', { class: 'question-titre', style: { margin: '4px 0 18px' } }, left ? `Encore ${plural(left, 'article')} à prendre` : 'Tout y est. À toi de cuisiner !'),
      RAYONS.map((r, i) => { const keys = Object.keys(t).filter(k => INGREDIENTS[k].rayon === i); return keys.length > 0 && group(r, keys.map(k => line(INGREDIENTS[k].nom, achat(k, t[k]), c.coches[k] >= t[k], () => { if (c.coches[k] >= t[k]) delete c.coches[k]; else c.coches[k] = t[k]; save(); }))); }),
      group('En plus', [c.extras.map(e => line(e.name, null, e.done, () => { e.done = !e.done; save(); }, () => { c.extras = c.extras.filter(x => x !== e); save(); })),
        h('form', { class: 'rang', onsubmit: e => { e.preventDefault(); add(); } }, h('input', { type: 'text', class: 'large', placeholder: 'Ajouter autre chose', 'aria-label': 'Ajouter autre chose', autocomplete: 'off', maxLength: 80, value: extra, oninput: e => { extra = e.target.value; } }), h('button', { type: 'submit', class: 'rond', 'aria-label': 'Ajouter à la liste' }, icon('plus')))]),
      ids.length > 0 && group('Les plats de cette liste', ids.map(id => { const p = platDe(id); return h('div', { class: 'rang' }, h('button', { type: 'button', class: 'nom', style: { 'min-height': '44px' }, onclick: () => openPlat(part(p, c.plats[id].f), day) }, p.nom), h('span', { class: 'valeur' }, plural(c.plats[id].n, 'personne')), iconBtn('x', `Retirer ${p.nom}`, () => { delete c.plats[id]; save(); }, 'nu')); })),
      !empty && btn('Vider la liste', async () => { if (await ask('Vider toute la liste ?', [['oui', 'Vider', 'doux rouge']])) { store.data.courses = { plats: {}, coches: {}, extras: [] }; save(); } }, { cls: 'plein rouge' })],
      foot: !empty && left > 0 && btn('Envoyer la liste', send, { cls: 'principal', ic: 'share' }),
    };
  });
}
