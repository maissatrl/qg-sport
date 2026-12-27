import { Day, uid, target, num, pos, plain, short, entriesOf, builtIn, parseCiqual, searchFoods, portionOf, validCode, fetchProduct } from './core.js';
import { store } from './store.js';
import { h, icon, btn, iconBtn, group, row, action, textRow, numRow, sheet, ask, toast } from './ui.js';
import { readImage } from './ean.js';
import { openIdeas, openCourses, resteAAcheter } from './idees.js';

export const MEALS = ['Petit-déjeuner', 'Déjeuner', 'Dîner', 'Collations'];
export const mealNow = () => { const x = new Date().getHours(); return x >= 4 && x < 11 ? 0 : x >= 11 && x < 15 ? 1 : x >= 18 && x < 23 ? 2 : 3; };
const kcalOf = list => Math.round(list.reduce((t, p) => t + p.kcal, 0));

let ciqual = null, loading = null;
/** Table Ciqual, chargée une seule fois, au premier ajout. */
const loadCiqual = () => (loading ||= fetch('ciqual.tsv').then(r => { if (!r.ok) throw new Error(); return r.text(); }).then(t => { ciqual = parseCiqual(t); }).catch(() => { loading = null; }));

export function addFood(day, meal) {
  let search = '';
  sheet(api => {
    const add = portions => { store.addMeal(portions, day, meal); api.close(); toast(`Ajouté : ${MEALS[meal].toLowerCase()}.`); };
    const box = h('div', { style: { 'margin-top': '18px' } });
    const foodRow = f => h('div', { class: 'rang' }, h('button', { type: 'button', class: 'nom', style: { 'min-height': '40px' }, onclick: () => portion({ food: f, add }) }, f.name), h('span', { class: 'valeur' }, `${short(f.kcal)} kcal`),
      store.data.foods.includes(f) && iconBtn('x', `Supprimer ${f.name}`, async () => { if (await ask(`Supprimer « ${f.name} » de tes aliments ?`, [['oui', 'Supprimer', 'doux rouge']])) { store.drop('foods', f.id); fill(); } }, 'nu'));
    const fill = () => {
      const q = search.trim(), list = q ? [...searchFoods(q, entriesOf([...store.data.foods, ...builtIn])), ...searchFoods(q, ciqual || [])] : store.foods;
      box.replaceChildren(...[
        !q && group(null, [action('Scanner un paquet', () => scan(add), { ic: 'scan' }), action('Créer un aliment', () => portion({ add }), { ic: 'pen' })]),
        !q && store.data.favorites.length > 0 && group('Repas favoris', store.data.favorites.map(f => h('div', { class: 'rang' }, h('button', { type: 'button', class: 'nom', style: { 'min-height': '40px' }, onclick: () => add(f.items) }, f.name), h('span', { class: 'valeur' }, `${kcalOf(f.items)} kcal`),
          iconBtn('x', `Supprimer ${f.name}`, async () => { if (await ask('Supprimer ce repas favori ?', [['oui', 'Supprimer', 'doux rouge']])) { store.drop('favorites', f.id); fill(); } }, 'nu')))),
        !q && store.recents.length > 0 && group('Récents', store.recents.map(p => action(`${p.name}, ${short(p.grams)} g`, () => add([p]), { value: `${p.kcal} kcal` }))),
        group('Aliments, pour 100 g', [list.map(foodRow), q && action(`Créer « ${q} »`, () => portion({ name: q, add }), { ic: 'pen' })], q && !list.length && 'Rien trouvé. Essaie un mot plus simple, ou crée-le.'),
      ].filter(Boolean));
    };
    fill();
    if (!ciqual) loadCiqual().then(() => { if (api.open && search.trim()) fill(); });
    return { title: MEALS[meal], body: [h('input', { type: 'search', class: 'recherche', placeholder: 'Chercher un aliment ou un plat', 'aria-label': 'Chercher un aliment ou un plat', value: search, oninput: e => { search = e.target.value; fill(); } }), box] };
  });
}

/** Quantité d'un aliment connu, ou création d'un aliment (vide, nommé ou scanné). */
function portion({ food = null, product = null, name = '', add }) {
  const f = { name: product?.name ?? name, kcal: product?.kcal != null ? plain(product.kcal) : '', protein: product?.protein != null ? plain(product.protein) : '', grams: '' };
  const serving = food?.serving ?? product?.serving, quick = serving ? [['1 portion', serving], ['2 portions', serving * 2], ['100 g', 100]] : [['50 g', 50], ['100 g', 100], ['200 g', 200]];
  const chosen = () => {
    if (food) return food;
    const k = num(f.kcal);
    if (!f.name.trim() || k === null || k > 900) return null;
    const made = { id: uid(), name: f.name.trim(), kcal: k, protein: num(f.protein) ?? 0 };
    if (product) made.barcode = product.barcode;
    if (product?.serving) made.serving = product.serving;
    return made;
  };
  sheet(api => {
    const total = h('div', { class: 'rang', role: 'status' }), ok = btn('Ajouter', () => {
      const c = chosen(), g = pos(f.grams);
      if (!c || !g) return;
      if (!food) { if (c.barcode) store.data.foods = store.data.foods.filter(x => x.barcode !== c.barcode); store.data.foods.push(c); }
      api.close(); add([portionOf(c, g)]);
    }, { cls: 'principal' });
    const update = () => { const c = chosen(), g = pos(f.grams), p = c && g && portionOf(c, g); ok.disabled = !p; total.replaceChildren(h('span', { class: 'nom' }, 'Total'), h('span', { class: 'valeur' }, p ? `${p.kcal} kcal, ${short(p.protein)} g de protéines` : '–')); };
    const grams = numRow('Quantité', f.grams, 'g ou ml', v => { f.grams = v; update(); });
    update();
    const text = !product ? 'Recopie les valeurs de l’étiquette (900 kcal maximum pour 100 g).' : !product.found ? 'Produit inconnu. Recopie l’étiquette une fois : il sera reconnu au prochain scan.' : product.kcal == null ? 'Il manque les calories : recopie-les depuis l’étiquette.' : 'Compare avec l’étiquette et corrige si besoin.';
    return {
      title: food ? food.name : product ? 'Produit scanné' : 'Nouvel aliment', left: btn('Retour', () => api.close()),
      body: [food ? group(null, [row('Pour 100 g', `${short(food.kcal)} kcal, ${short(food.protein)} g de protéines`)])
        : group(null, [textRow('Nom de l’aliment', f.name, v => { f.name = v; update(); }), numRow('Calories pour 100 g', f.kcal, 'kcal', v => { f.kcal = v; update(); }), numRow('Protéines pour 100 g', f.protein, 'g', v => { f.protein = v; update(); })], text),
      group('Combien ?', [grams, h('div', { class: 'trois' }, quick.map(([t, v]) => btn([t, !t.endsWith(' g') && h('small', null, `${short(v)} g`)].filter(Boolean).map(x => (typeof x === 'string' ? h('span', null, x) : x)).reduce((a, b) => (a.append(b), a), h('span', { style: { display: 'grid' } })), () => { f.grams = plain(v); grams.querySelector('input').value = f.grams; update(); }, { cls: 'doux' }))), total])],
      foot: ok,
    };
  });
}

/** Caméra arrière, lecture sur l'appareil. L'image ne part nulle part. */
function scan(add) {
  let stream = null, busy = false, last = null, stopped = false, timer, typed = '';
  const video = h('video', { muted: true, autoplay: true }); video.setAttribute('playsinline', '');
  const status = h('p', { class: 'dim', role: 'status', style: { 'text-align': 'center', margin: '12px 0' } }, 'Ouverture de l’appareil photo…'), frame = h('div', { class: 'camera' }, video, h('i')), canvas = document.createElement('canvas');
  const stop = () => { stopped = true; clearTimeout(timer); stream?.getTracks().forEach(t => t.stop()); stream = null; };
  const found = async code => {
    if (busy) return;
    const known = store.data.foods.find(f => f.barcode === code);
    if (known) { navigator.vibrate?.(30); api.close(); return portion({ food: known, add }); }
    if (!validCode(code)) { status.textContent = 'Ce code n’est pas complet. Vérifie les chiffres.'; return; }
    busy = true; navigator.vibrate?.(30); status.textContent = 'Recherche du produit…';
    try { const product = await fetchProduct(code); if (api.open) { api.close(); portion({ product, add }); } } catch { status.textContent = 'Pas de réponse. Vérifie ta connexion, ou crée l’aliment à la main.'; last = null; setTimeout(() => { busy = false; }, 2500); }
  };
  let native = null;
  const look = async () => {
    if (stopped) return;
    if (!busy && video.videoWidth) {
      let code = null;
      const w = Math.min(960, video.videoWidth), k = w / video.videoWidth, hh = Math.round(video.videoHeight * 0.5);
      canvas.width = w; canvas.height = Math.round(hh * k);
      const c = canvas.getContext('2d', { willReadFrequently: true });
      c.drawImage(video, 0, (video.videoHeight - hh) / 2, video.videoWidth, hh, 0, 0, canvas.width, canvas.height);
      try { code = native ? (await native.detect(canvas))[0]?.rawValue : null; } catch { native = null; }
      code ||= readImage(c.getImageData(0, 0, canvas.width, canvas.height));
      if (code && code === last) found(code); // deux lectures identiques de suite
      if (code) last = code;
    }
    if (!stopped) timer = setTimeout(look, 120);
  };
  const api = sheet(a => ({
    title: 'Scanner un paquet', left: btn('Retour', () => a.close()),
    body: [frame, status, group('Ou tape le code', [textRow('Chiffres sous le code-barres', typed, v => { typed = v; }, { inputmode: 'numeric' }), action('Chercher', () => found(typed.replace(/\s/g, '')), { ic: 'scan' })], 'Produits : Open Food Facts, base collaborative. Seul le numéro du code-barres est envoyé.')],
  }), { onClose: stop });
  (async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (stopped) return stop();
      video.srcObject = stream; await video.play();
      if ('BarcodeDetector' in window) try { native = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'] }); } catch { native = null; }
      status.textContent = 'Place le code-barres dans le cadre, bien à plat.';
      look();
    } catch { stream?.getTracks().forEach(t => t.stop()); frame.remove(); if (!busy) status.textContent = 'Appareil photo indisponible ou refusé. Tu peux taper les chiffres.'; }
  })();
}

let shown = Day.today, seenToday = Day.today;
export function mealsView(redraw) {
  if (seenToday !== Day.today) { if (shown === seenToday) shown = Day.today; seenToday = Day.today; }
  const day = shown, today = Day.today, t = target(store.data.profile), sum = store.eaten(day), eaten = Math.round(sum.kcal), left = (t?.kcal ?? 0) - eaten, part = t?.kcal > 0 ? Math.max(0, left) / t.kcal : 0, L = 2 * Math.PI * 82;
  const go = n => { shown = Day.shift(shown, n); redraw(); }, glasses = store.data.water[day] || 0, s = store.summary(day);
  const water = v => { store.data.water[day] = Math.min(30, Math.max(0, v)); store.save(); };
  const card = (title, meal) => {
    const list = store.entries(day, meal), before = store.entries(Day.shift(day, -1), meal).map(e => e.portion), items = list.map(e => e.portion);
    return h('section', { class: 'carte repas' }, h('div', { class: 'titre', style: { margin: list.length ? '0 0 8px' : 0 } }, h('h2', { style: { flex: 1 } }, title), h('span', { class: 'dim' }, `${kcalOf(items)} kcal`), iconBtn('plus', `Ajouter à ${title}`, () => addFood(day, meal), 'vert')),
      list.map(e => h('div', { class: 'rang' }, h('span', { class: 'nom' }, `${e.portion.name}, ${short(e.portion.grams)} g`), h('span', { class: 'valeur' }, `${e.portion.kcal} kcal`), iconBtn('x', `Retirer ${e.portion.name}`, () => store.drop('entries', e.id), 'nu'))),
      !list.length && before.length > 0 && btn('Reprendre le repas de la veille', () => store.addMeal(before, day, meal)),
      list.length > 0 && !store.data.favorites.some(f => JSON.stringify(f.items) === JSON.stringify(items)) && btn('Garder en repas favori', () => { store.data.favorites.push({ id: uid(), name: items.map(i => i.name).join(', ').slice(0, 40), items }); store.save(); toast('Gardé dans tes favoris.'); }, { ic: 'heart' }));
  };
  return h('div', { class: 'pile' },
    h('div', { class: 'nav-date', style: { margin: '0 -6px' } }, iconBtn('left', 'Jour précédent', () => go(-1), 'nu'), h('h1', { style: { 'font-size': '1.375rem', 'text-align': 'center' } }, day === today ? 'Mes repas' : Day.long(day).replace(/^./, c => c.toUpperCase())), iconBtn('right', 'Jour suivant', () => go(1), 'nu')),
    day !== today && btn('Revenir à aujourd’hui', () => { shown = today; redraw(); }, { cls: 'doux' }),
    h('section', { class: 'carte pile', style: { 'text-align': 'center' } }, h('div', { class: 'anneau' }, h('div', { style: { position: 'static', display: 'block' }, svg: `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="82" fill="none" stroke="#111920" stroke-width="18"/>${part > 0 ? `<circle cx="100" cy="100" r="82" fill="none" stroke="#4fd1c0" stroke-width="18" stroke-linecap="round" stroke-dasharray="${part * L} ${L}"/>` : ''}</svg>` }),
      h('div', null, h('b', null, t ? Math.abs(left).toLocaleString('fr-FR') : '?'), h('span', { class: 'dim petit-texte' }, !t ? 'remplis ton profil' : left < 0 ? 'kcal au-dessus' : 'kcal restantes'))),
      h('div', null, h('p', null, `Mangé : ${eaten} kcal${t ? ` sur ${t.kcal}` : ''}`), h('p', { class: 'dim' }, `Protéines : ${Math.round(sum.protein)}${t?.protein ? ` / ${t.protein}` : ''} g`))),
    h('div', { class: 'deux' }, h('button', { type: 'button', class: 'carte raccourci', onclick: () => openIdeas(day) }, icon('repas', 'accent'), h('b', null, 'Des idées de plats'), h('small', null, 'Choisis, je m’occupe du reste')),
      h('button', { type: 'button', class: 'carte raccourci', onclick: () => openCourses(day) }, icon('panier', 'accent'), h('b', null, 'Mes courses'), h('small', null, resteAAcheter() ? `${resteAAcheter()} à prendre` : 'La liste est vide'))),
    MEALS.map(card),
    h('section', { class: 'carte rang' }, icon('drop', 'accent'), h('h2', { class: 'nom' }, `Eau : ${glasses} verre${glasses > 1 ? 's' : ''}`), h('span', { class: 'pas' }, iconBtn('minus', 'Retirer un verre', () => water(glasses - 1)), iconBtn('plus', 'Ajouter un verre', () => water(glasses + 1)))),
    group(`Semaine du ${Day.text(Day.week(day)[0])}`, [row('Jours notés', s.days), row('Moyenne par jour noté', `${s.kcal} kcal, ${s.protein} g prot.`), row('Séances faites', s.done), row('Évolution du poids', s.change === null ? 'pas assez de pesées' : `${s.change > 0 ? '+' : ''}${short(s.change)} kg`)]));
}
