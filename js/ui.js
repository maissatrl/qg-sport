// Petites briques d'affichage.
import { clock, unclock, num } from './core.js';
let hide, el; // message de confirmation, voir toast()
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) el.style.setProperty(a, b);
    else if (k === 'svg') el.innerHTML = v; // seulement nos propres dessins
    else if (k in el && !['list', 'type', 'width', 'height'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  // Espaces insécables avant « ? ! : » : la ponctuation ne part jamais seule à la ligne.
  el.append(...kids.flat(9).filter(x => x != null && x !== false && x !== '').map(x => (typeof x === 'string' ? x.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : x)));
  return el;
}
const I = {
  home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', sport: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>', repas: '<path d="M7 3v7a2 2 0 0 1-4 0V3M5 12v9M5 3v5M17 3c-2 1-3 4-3 7s1 3 3 3v8z"/>',
  poids: '<path d="M4 19h16M5 15l4-5 4 3 6-7"/>', profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 13 4 4L19 7"/>', play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', body: '<circle cx="12" cy="4.5" r="2"/><path d="M7 9h10M12 9v6M9 21l1-7h4l1 7M7 9l-1 6M17 9l1 6"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8v8M11 8v8M14 8v8M16.500 8v8"/>', drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', travail: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
  cours: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>', autre: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>', swap: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>', heart: '<path d="M12 20C5 15 3 12 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3-2 6-9 11z"/>', warn: '<path d="M12 4 2.500 20h19zM12 10v4M12 17h.01"/>', pen: '<path d="m4 20 1-4L16 5l3 3L8 19z"/>',
  panier: '<path d="M4 9h16l-2 11H6zM8 9l3-6M16 9l-3-6M10 13v3M14 13v3"/>', up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>', flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3 0-6 2-10z"/>',
};
export const icon = (name, cls = '') => h('span', { class: 'ic ' + cls, 'aria-hidden': 'true', svg: `<svg viewBox="0 0 24 24">${I[name]}</svg>` });
export const btn = (label, onclick, { cls = '', ic, ...rest } = {}) => h('button', { type: 'button', class: 'btn ' + cls, onclick, ...rest }, ic && icon(ic), label);
export const iconBtn = (name, label, onclick, cls = '') => h('button', { type: 'button', class: 'rond ' + cls, 'aria-label': label, onclick }, icon(name));
export const chip = (label, on, onclick) => h('button', { type: 'button', class: 'puce', 'aria-pressed': String(!!on), onclick }, label);
export const chips = (...kids) => h('div', { class: 'puces' }, ...kids);
export const group = (title, rows, foot) => h('section', { class: 'groupe' }, title && h('h2', null, title), h('div', { class: 'carte rangs' }, rows), foot && h('p', { class: 'note' }, foot));
export const row = (label, value, props) => h('div', { class: 'rang', ...props }, h('span', { class: 'nom' }, label), value != null && h('span', { class: 'valeur' }, value));
export const action = (label, onclick, { ic, value, cls = '', ...rest } = {}) => h('button', { type: 'button', class: 'rang ' + cls, onclick, ...rest }, ic && icon(ic, 'accent'), h('span', { class: 'nom' }, label), value != null && h('span', { class: 'valeur' }, value), value != null && icon('right', 'petit'));
export const field = (label, input, unit) => h('label', { class: 'rang' }, h('span', { class: 'nom' }, label), input, unit && h('span', { class: 'unite' }, unit));
export const textRow = (placeholder, value, oninput, props) => h('div', { class: 'rang' }, h('input', { type: 'text', class: 'large', placeholder, 'aria-label': placeholder, value: value || '', autocomplete: 'off', oninput: e => oninput(e.target.value), ...props }));
export const numRow = (label, value, unit, oninput, props) => field(label, h('input', { type: 'text', inputmode: 'decimal', placeholder: '–', autocomplete: 'off', value: value ?? '', oninput: e => oninput(e.target.value), ...props }), unit);
export const timeRow = (label, minutes, onchange) => field(label, h('input', { type: 'time', value: clock(minutes), required: true, onchange: e => { if (e.target.value) onchange(unclock(e.target.value)); else e.target.value = clock(minutes); } }));
export const toggle = (label, on, onchange) => h('label', { class: 'rang' }, h('span', { class: 'nom' }, label), h('input', { type: 'checkbox', role: 'switch', class: 'bascule', checked: on, onchange: e => onchange(e.target.checked) }));
export const seg = (label, options, value, onchange) => h('div', { class: 'seg', role: 'group', 'aria-label': label }, options.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: () => v !== value && onchange(v) }, t)));
/** Compteur qui se met à jour seul, sans redessiner l'écran. */
export function stepper(label, value, { min = 0, max = 999, step = 1 }, onchange) {
  const text = h('span', { class: 'nom' }), less = iconBtn('minus', 'Moins', () => set(value - step)), more = iconBtn('plus', 'Plus', () => set(value + step));
  const show = () => { text.textContent = label(value); less.disabled = value <= min; more.disabled = value >= max; };
  const set = v => { value = Math.min(max, Math.max(min, v)); show(); onchange(value); };
  show();
  return h('div', { class: 'rang', role: 'group' }, text, h('span', { class: 'pas' }, less, more));
}
/** Poids à taper, ou à ajuster avec les boutons. */
export function weightRow(kg, onchange) {
  const input = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'aucun', 'aria-label': 'Poids en kilos', value: kg ? String(kg).replace('.', ',') : '', oninput: () => onchange(num(input.value) || null) });
  const move = s => { const v = num(input.value) || 0, d = v > 20 || (v === 20 && s > 0) ? 2.5 : 1, next = Math.max(0, v + s * d); input.value = next ? String(next).replace('.', ',') : ''; onchange(next || null); };
  return h('div', { class: 'rang', role: 'group' }, h('span', { class: 'nom' }, 'Poids'), input, h('span', { class: 'unite' }, 'kg'), h('span', { class: 'pas' }, iconBtn('minus', 'Moins lourd', () => move(-1)), iconBtn('plus', 'Plus lourd', () => move(1))));
}

/**
 * Page qui glisse par-dessus. `build(api)` rend { title, left, right, body, foot }.
 * api.redraw() la redessine en gardant la position, api.close() la ferme.
 */
export function sheet(build, { cls = '', onCancel, onClose } = {}) {
  const box = h('dialog', { class: 'feuille ' + cls });
  const api = {
    box, open: true,
    redraw() {
      // Sur iPhone, redessiner fermerait l'horloge ou le calendrier ouvert : on attend que la personne ait fini.
      const live = document.activeElement;
      clearTimeout(api.wait);
      if (box.contains(live) && live.matches('input[type=time],input[type=date]')) {
        if (!live.late) { live.late = true; live.addEventListener('blur', () => { live.late = false; api.wait = setTimeout(() => api.open && api.redraw(), 250); }, { once: true }); }
        return;
      }
      const y = box.querySelector('.corps')?.scrollTop || 0, focus = box.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') || document.activeElement.textContent : null, x = [...box.querySelectorAll('.puces')].map(p => p.scrollLeft);
      const v = build(api);
      if (!api.open) return;
      const title = h('h1', { tabIndex: -1 }, v.title);
      box.replaceChildren(h('header', null, h('div', null, v.left ?? btn('Fermer', () => api.close())), title, h('div', null, v.right)), h('div', { class: 'corps' }, v.body), v.foot ? h('footer', null, v.foot) : '', ...(el && el.parentNode === box ? [el] : []));
      box.querySelector('.corps').scrollTop = y;
      box.querySelectorAll('.puces').forEach((p, i) => { p.scrollLeft = x[i] || 0; });
      if (focus) [...box.querySelectorAll('button,input,select')].find(e => (e.getAttribute('aria-label') || e.textContent) === focus)?.focus({ preventScroll: true });
    },
    close() { if (!api.open) return; api.open = false; box.close(); box.classList.add('part'); setTimeout(() => box.remove(), 220); if (!document.querySelector('dialog[open]')) document.body.classList.remove('fige'); onClose?.(); },
  };
  box.addEventListener('cancel', e => { if (e.target !== box) return; e.preventDefault(); onCancel ? onCancel(api) : api.close(); });
  document.body.append(box);
  api.redraw();
  document.body.classList.add('fige');
  box.showModal();
  box.querySelector('h1')?.focus({ preventScroll: true });
  return api;
}
/** Question courte avec quelques réponses. Rend la valeur choisie, ou null. */
export const ask = (title, options, text) => new Promise(done => {
  // On répond dès le toucher : certains navigateurs signalent la fermeture avec du retard.
  const end = v => { if (box.open) box.close(); box.remove(); done(v); };
  const box = h('dialog', { class: 'question', 'aria-label': title, onclose: () => end(null), onclick: e => { if (e.target === box) end(null); } },
    h('div', { class: 'carte' }, h('h2', null, title), text && h('p', null, text), options.map(([v, label, cls]) => btn(label, () => end(v), { cls: 'plein ' + (cls || 'doux') })), btn('Annuler', () => end(null), { cls: 'plein' })));
  document.body.append(box); box.showModal();
});
export function toast(text) {
  el ||= document.querySelector('#annonce'); // gardé : redessiner une fenêtre peut le retirer de la page
  const top = [...document.querySelectorAll('dialog[open]')].at(-1);
  (top || document.body).append(el);
  el.textContent = text; el.classList.add('vu'); clearTimeout(hide);
  hide = setTimeout(() => { el.classList.remove('vu'); if (el.parentNode !== document.body) document.body.append(el); }, 2600);
}
