import { Day, num, pos, short } from './core.js';
import { store } from './store.js';
import { h, btn, iconBtn, group, row, field, numRow, seg, ask, toast } from './ui.js';

const draft = { day: null, kg: '', waist: '' };
let range = 30;
function chart(list) {
  const goal = store.data.profile.goal, W = 340, H = 220, L = 34, R = 10, T = 10, B = 26, x0 = Day.date(list[0].day).getTime(), x1 = Day.date(list.at(-1).day).getTime();
  const values = [...list.map(w => w.kg), ...(goal ? [goal] : [])], lo = Math.min(...values) - 1, hi = Math.max(...values) + 1;
  const X = d => (x1 === x0 ? (L + W - R) / 2 : L + (Day.date(d).getTime() - x0) / (x1 - x0) * (W - L - R)), Y = v => T + (hi - v) / (hi - lo) * (H - T - B), f = v => v.toFixed(1);
  const step = [0.5, 1, 2, 5, 10, 20, 50].find(s => (hi - lo) / s <= 5) || 100, ticks = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  const small = { day: 'numeric', month: 'short' };
  return h('div', { role: 'img', 'aria-label': `Courbe de ${list.length} pesées, de ${short(list[0].kg)} à ${short(list.at(-1).kg)} kilos`, svg: `<svg class="courbe" viewBox="0 0 ${W} ${H}">`
    + ticks.map(v => `<path d="M${L} ${f(Y(v))}H${W - R}" stroke="#2a3843"/><text x="${L - 6}" y="${f(Y(v) + 4)}" text-anchor="end">${short(v)}</text>`).join('')
    + (goal ? `<path d="M${L} ${f(Y(goal))}H${W - R}" stroke="#a3b3be" stroke-dasharray="6 5"/>` : '')
    + `<path d="${list.map((w, i) => `${i ? 'L' : 'M'}${f(X(w.day))} ${f(Y(store.trend(w.day)))}`).join('')}" fill="none" stroke="#4fd1c0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
    + list.map(w => `<circle cx="${f(X(w.day))}" cy="${f(Y(w.kg))}" r="3.500" fill="#7d93a3"/>`).join('')
    + (x1 === x0 ? `<text x="${X(list[0].day)}" y="${H - 6}" text-anchor="middle">${Day.text(list[0].day, small)}</text>` : `<text x="${L}" y="${H - 6}">${Day.text(list[0].day, small)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${Day.text(list.at(-1).day, small)}</text>`) + '</svg>' });
}
export function weightView(redraw) {
  const today = Day.today, all = store.data.weighIns, list = range ? all.filter(w => w.day >= Day.shift(today, -range)) : all;
  const ok = btn('Enregistrer', () => {
    const kg = pos(draft.kg); if (!kg) return;
    const w = { day: draft.day || today, kg }, waist = pos(draft.waist); if (waist) w.waist = waist;
    Object.assign(draft, { day: null, kg: '', waist: '' }); document.activeElement?.blur(); store.weigh(w); redraw(); toast('Pesée notée. C’est la tendance qui compte.');
  }, { cls: 'fort plein', disabled: !pos(draft.kg) });
  return h('div', null, h('h1', { style: { margin: '0 0 16px' } }, 'Mon poids'),
    group('Nouvelle pesée', [field('Date', h('input', { type: 'date', max: today, value: draft.day || today, onchange: e => { draft.day = e.target.value && e.target.value <= today ? e.target.value : null; if (!draft.day) e.target.value = today; } })),
      numRow('Poids', draft.kg, 'kg', v => { draft.kg = v; ok.disabled = !pos(v); }), numRow('Tour de taille (option)', draft.waist, 'cm', v => { draft.waist = v; }), h('div', { style: { padding: '10px 0' } }, ok)]),
    group('Ma courbe', [h('div', { style: { padding: '12px 0' } }, seg('Période', [[30, '1 mois'], [90, '3 mois'], [0, 'Tout']], range, v => { range = v; redraw(); }),
      list.length ? chart(list) : h('p', { class: 'dim', style: { 'text-align': 'center', padding: '34px 10px' } }, all.length ? 'Pas de pesée sur cette période.' : 'Ta courbe commencera ici. Sans pression, quand tu veux.'))], 'Points : tes pesées. Courbe : moyenne sur 7 jours. Pointillés : objectif.'),
    list.length > 0 && group('Historique', list.toReversed().map(w => h('div', { class: 'rang' }, h('span', { class: 'nom' }, Day.text(w.day, { day: 'numeric', month: 'long', year: 'numeric' })), h('span', { class: 'valeur' }, `${short(w.kg)} kg${w.waist ? `, taille ${short(w.waist)} cm` : ''}`),
      iconBtn('x', `Supprimer la pesée du ${Day.text(w.day)}`, async () => { if (await ask('Supprimer cette pesée ?', [['oui', 'Supprimer', 'doux rouge']])) { store.data.weighIns = store.data.weighIns.filter(x => x.day !== w.day); store.save(); } }, 'nu')))));
}
