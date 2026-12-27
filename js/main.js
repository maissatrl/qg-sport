import { Day } from './core.js';
import { store } from './store.js';
import { h, icon } from './ui.js';
import { homeView, welcomeView } from './accueil.js';
import { sportView } from './sport.js';
import { mealsView } from './repas.js';
import { weightView } from './poids.js';
import { profileView } from './profil.js';
import { renouveler } from './pretes.js';

const TABS = [['accueil', 'Accueil', 'home', homeView], ['sport', 'Sport', 'sport', sportView], ['repas', 'Repas', 'repas', mealsView], ['poids', 'Progrès', 'poids', weightView], ['profil', 'Profil', 'profil', profileView]];
const view = document.querySelector('#vue'), nav = document.querySelector('#onglets');
const kept = sessionStorage.getItem('onglet');
let tab = TABS.some(t => t[0] === kept) ? kept : 'accueil', day = Day.today;

function draw() {
  if (!store.prefs.bienvenue) { nav.hidden = true; view.replaceChildren(welcomeView(() => { navigator.storage?.persist?.(); scrollTo(0, 0); draw(); })); return; }
  nav.hidden = false;
  const focus = view.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') || document.activeElement.textContent : null, slide = [...view.querySelectorAll('.puces')].map(p => p.scrollLeft);
  view.replaceChildren(store.problem ? h('p', { class: 'carte alerte', role: 'alert', style: { 'margin-bottom': '14px' } }, icon('warn'), store.problem) : '', TABS.find(t => t[0] === tab)[3](draw, go));
  view.querySelectorAll('.puces').forEach((p, i) => { p.scrollLeft = slide[i] || 0; });
  if (focus) [...view.querySelectorAll('button,select')].find(e => (e.getAttribute('aria-label') || e.textContent) === focus)?.focus({ preventScroll: true });
  nav.replaceChildren(...TABS.map(([id, label, ic]) => h('button', { type: 'button', 'aria-current': id === tab ? 'page' : null, onclick: () => go(id) }, icon(ic), label)));
}
function go(id) { document.activeElement?.blur(); tab = id; draw(); scrollTo(0, 0); }

history.scrollRestoration = 'manual'; // on revient toujours en haut, là où s'affiche une séance à reprendre
store.load(); renouveler();
// Pendant la frappe, on ne redessine pas le champ sous les doigts.
store.onChange(() => { if (!(view.contains(document.activeElement) && document.activeElement.matches('input'))) draw(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && day !== Day.today) { day = Day.today; draw(); } });
// Deux onglets ouverts : on reprend ce que l'autre vient d'enregistrer.
addEventListener('storage', e => { if (e.key === 'qg-sport' && !document.querySelector('dialog[open]')) { store.load(); draw(); } });
draw();

/** Mises à jour : cherchées à chaque retour dans le site, appliquées dès que rien n'est en cours. */
function surveiller() {
  const sw = navigator.serviceWorker, before = !!sw.controller;
  let ready = false, last = Date.now();
  const apply = () => {
    if (!ready || document.querySelector('dialog[open]') || document.activeElement?.matches('input,select,textarea')) return;
    ready = false; sessionStorage.setItem('onglet', tab); location.reload();
  };
  sw.addEventListener('controllerchange', () => { if (before) { ready = true; apply(); setInterval(apply, 3000); } });
  sw.register('sw.js', { updateViaCache: 'none' }).then(reg => document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    apply();
    if (Date.now() - last > 60000) { last = Date.now(); reg.update().catch(() => {}); }
  })).catch(() => {});
}
sessionStorage.removeItem('onglet');
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
if ('serviceWorker' in navigator && (!local || location.search.includes('sw=1'))) surveiller();
