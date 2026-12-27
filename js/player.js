// Mode entraînement : une série à la fois, avec le repos qui démarre tout seul.
import { Day, Run, parseLines, target, secondsOf, twoSides, countOf, withCount, plural, motionOf } from './core.js';
import { store } from './store.js';
import { h, icon, btn, iconBtn, seg, stepper, weightRow, sheet, ask } from './ui.js';
import { motionFigure } from './draw.js';
import { motSerie, motRepos, motFin } from './mots.js';
import { openGuide } from './sport.js';
import { depense } from './pretes.js';
import { separer } from './echauffement.js';
import { renommer } from './nouveaux.js';

let audio;
/** Trois notes. Le son n'est permis qu'après un geste : on le prépare au démarrage. */
function ring() {
  navigator.vibrate?.([120, 80, 120]);
  if (!audio) return;
  audio.resume?.();
  [660, 880, 1175].forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.16; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.3); });
}
const show = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// Séance en cours, gardée à chaque série : si l'iPhone ferme l'app, on reprend au même endroit.
const COURS = 'qg-sport-encours';
export const oublier = () => { try { localStorage.removeItem(COURS); } catch { /* rien à oublier */ } };
export function enCours() {
  try {
    const e = JSON.parse(renommer(localStorage.getItem(COURS) || 'null'));
    if (!e || Date.now() - e.quand > 7 * 864e5) return null;
    const run = Run.reprise(e.run);
    return run.lines.length && run.lines.every(l => typeof l.name === 'string') && run.done.length === run.lines.length && run.sets && e.w?.id ? { ...e, run } : null;
  } catch { return null; }
}

export function train(title, text, finish, contexte = null, reprise = null) {
  const run = reprise?.run ?? new Run(text), seed = Math.floor(Math.random() * 50);
  let rest = null, work = null, side = 1, ended = null, lock = null, dial = null; // rest, work : heure de fin
  const started = Date.now() - (reprise?.duree || 0), jour = reprise?.jour || Day.today;
  if (run.finished && reprise) ended = Date.now();
  const garder = () => {
    if (!contexte || !run.sets) return;
    try { localStorage.setItem(COURS, JSON.stringify({ ...contexte, titre: title, jour, quand: Date.now(), duree: Date.now() - started, run: { lines: run.lines, done: run.done, skipped: [...run.skipped], index: run.index } })); } catch { /* la séance continue, sans filet */ }
  };
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; }
  const awake = async () => { if (document.visibilityState === 'visible') try { lock = await navigator.wakeLock?.request('screen'); if (!api.open) lock?.release(); } catch { /* l'écran s'éteindra normalement */ } };
  const clear = () => { rest = work = null; side = 1; };
  const setDone = () => { const enchaine = store.exercise(run.current.name)?.muscle === 'echauffement'; const avant = run.index; clear(); run.completeSet(); garder(); if (run.finished) { ended = Date.now(); ring(); } else if (!enchaine) rest = { from: Date.now(), to: Date.now() + store.prefs.repos * 1000, fini: run.index !== avant && run.lines[avant].name }; api.redraw(); };
  const beat = () => {
    const end = rest?.to ?? work;
    if (end == null) return;
    if (Date.now() < end) { if (dial) dial.textContent = show(end - Date.now()); return; }
    ring();
    if (rest) { rest = null; api.redraw(); } else { work = null; if (twoSides(run.current) && side === 1) { side = 2; api.redraw(); } else setDone(); }
  };
  const duree = () => ((ended ?? Date.now()) - started) / 60000, fini = () => { run.kcal = depense(parseLines(run.doneText), duree()); finish(run); };
  const stop = async () => {
    if (run.finished || !run.sets) return api.close();
    const v = await ask('On s’arrête là ?', [['garder', 'Enregistrer ce qui est fait', 'fort'], ['quitter', 'Quitter sans enregistrer', 'doux rouge']], 'Ce que tu as fait compte déjà.');
    if (v) api.close();
    if (v === 'garder') fini();
  };
  const figure = name => { const m = motionOf(name); return h('div', { class: 'scene' }, m ? motionFigure(m) : h('div', { class: 'motion accent', style: { display: 'grid', 'place-items': 'center' } }, h('span', { style: { 'font-size': '4rem' } }, icon('sport')))); };
  // Une case par exercice, qui se remplit à chaque série.
  const bar = () => h('div', { class: 'cases', role: 'progressbar', 'aria-label': 'Avancement de la séance', 'aria-valuenow': String(Math.round(run.progress * 100)) }, run.lines.map((_, i) => h('i', { class: i === run.index ? 'ici' : '', style: { '--v': `${run.skipped.has(i) ? 0 : run.done[i] / run.total(i) * 100}%` } })));
  const debut = run.lines.length - separer(run.lines).reste.length, genre = i => (i < debut ? 'Échauffement' : store.exercise(run.lines[i].name)?.muscle === 'souplesse' ? 'Étirement' : 'Exercice');
  /** « Exercice 2 sur 6 » : l'échauffement et les étirements se comptent à part. */
  const place = () => { const g = genre(run.index), memes = run.lines.map((_, i) => i).filter(i => genre(i) === g); return memes.length > 1 ? `${g} ${memes.indexOf(run.index) + 1} sur ${memes.length}` : g; };
  /** Un rond par série : cochée, en cours ou à venir. */
  const series = () => { const n = run.total(run.index), fait = run.done[run.index]; return n > 1 && h('div', { class: 'series' }, h('p', { class: 'fort' }, fait === n - 1 ? 'Dernière série' : `Série ${run.setNumber} sur ${n}`),
    h('div', { 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => h('span', { class: i < fait ? 'faite' : i === fait ? 'ici' : '' }, i < fait ? icon('check') : String(i + 1))))); };

  const workView = () => {
    const l = run.current, secs = secondsOf(l), count = countOf(l), last = store.lastDetail(l.name);
    const reps = h('p', { class: 'enorme' }, /^\d+$/.test(l.reps) ? plural(Number(l.reps), 'répétition') : l.reps);
    if (work) dial = h('p', { class: 'chrono', role: 'timer' }, show(work - Date.now()));
    return {
      body: [bar(), h('div', { class: 'effort' }, h('div', null, h('p', { class: 'accent fort' }, place()), h('h2', null, l.name)), figure(l.name), series(),
        secs !== null ? [work ? dial : reps, twoSides(l) && h('p', { class: 'accent fort' }, side === 1 ? 'Premier côté' : 'Change de côté')]
          : [l.reps && reps, l.sets !== null && h('div', { class: 'carte rangs' }, count !== null && stepper(v => `Répétitions : ${v}`, count, { min: 1, max: 200 }, v => { run.lines[run.index] = withCount(run.current, v); garder(); reps.textContent = run.current.reps.replace(/^(\d+)$/, '$1 répétitions'); }),
            weightRow(l.kg, v => { run.lines[run.index].kg = v; garder(); }))],
        last && h('p', { class: 'dim petit-texte' }, `Dernière fois : ${last}`),
        h('div', null, btn('Voir le mini-tuto', () => openGuide(l.name), { ic: 'play' })))],
      foot: [secs !== null && !work ? btn(side === 2 ? 'Lancer l’autre côté' : 'Lancer le chrono', () => { work = Date.now() + secs * 1000; api.redraw(); }, { cls: 'principal' }) : btn(secs === null ? 'Série faite' : 'Terminer maintenant', setDone, { cls: 'principal' }),
        btn('Passer cet exercice', () => { clear(); run.skip(); garder(); if (run.finished) ended = Date.now(); api.redraw(); })],
    };
  };
  const restView = () => {
    dial = h('p', { class: 'chrono', role: 'timer' }, show(rest.to - Date.now()));
    const shift = s => { rest.to = Math.max(Date.now(), rest.to + s * 1000); beat(); };
    const reglage = [dial, h('div', { style: { display: 'flex', gap: '10px', 'justify-content': 'center' } }, btn('− 15 s', () => shift(-15), { cls: 'doux' }), btn('+ 15 s', () => shift(15), { cls: 'doux' }))];
    return {
      body: [bar(), h('div', { class: 'effort' },
        rest.fini ? [h('div', null, h('p', { class: 'accent fort' }, icon('check', 'petit'), ` ${rest.fini} : terminé`), h('h2', null, 'On change d’exercice')), reglage,
          h('div', { class: 'carte suivant' }, h('p', { class: 'dim' }, `${place()}, ${plural(run.total(run.index), 'série')}`), h('h2', null, run.current.name), figure(run.current.name))]
          : [h('div', null, h('p', { class: 'accent fort' }, 'Repos, même exercice'), h('h2', null, motSerie(seed + run.sets)), h('p', { class: 'dim' }, motRepos(seed + run.sets))), reglage,
            h('p', { class: 'fort' }, run.current.name), series()],
        seg('Repos habituel', [[30, '30 s'], [60, '1 min'], [90, '1 min 30'], [120, '2 min']], store.prefs.repos, v => { store.pref('repos', v); rest.to = Math.max(Date.now(), rest.from + v * 1000); api.redraw(); }))],
      foot: btn(rest.fini ? 'Exercice suivant' : 'Série suivante', () => { rest = null; api.redraw(); }, { cls: 'principal' }),
    };
  };
  const endView = () => {
    const minutes = Math.max(1, Math.round(duree())), any = run.sets > 0, kcal = any && depense(parseLines(run.doneText), duree()), p = store.data.profile;
    return {
      body: h('div', { class: 'fini' }, h('div', { class: 'rond-ok' }, icon(any ? 'check' : 'flame')), h('h1', null, any ? motFin(seed) : 'Pas de série cette fois'),
        h('p', { class: 'dim' }, any ? `${plural(run.sets, 'série')} en ${minutes} min` : 'Aucun souci, tu reviens quand tu veux.'),
        kcal && h('div', { class: 'carte' }, h('p', { class: 'grand' }, `${kcal} kcal`), h('p', { class: 'dim petit-texte' }, `dépensées, à peu près.${target(p) && !p.manualKcal ? ' Ton sport est déjà compté dans tes calories du jour.' : ''}`)), any && h('div', { class: 'carte' }, run.doneText)),
      foot: btn(any ? 'Enregistrer' : 'Fermer', () => { api.close(); if (any) fini(); }, { cls: 'principal' }),
    };
  };
  const list = () => sheet(s => ({ title: 'Exercices', body: group2(s) }));
  const group2 = s => h('div', { class: 'carte rangs' }, run.lines.map((l, i) => h('button', { type: 'button', class: 'rang', disabled: run.complete(i), onclick: () => { clear(); run.go(i); garder(); s.close(); api.redraw(); } },
    h('span', { class: 'nom', style: { 'font-weight': i === run.index ? 700 : 400 } }, l.name), h('span', { class: 'valeur' }, run.complete(i) ? 'fait' : run.skipped.has(i) ? 'passé' : run.total(i) > 1 ? `${run.done[i]} sur ${plural(run.total(i), 'série')}` : 'à faire'))));

  const api = sheet(() => { dial = null; const v = run.finished ? endView() : rest ? restView() : workView(); return { title, left: run.finished ? h('span') : btn('Arrêter', () => stop()), right: !run.finished && iconBtn('list', 'Exercices', list), ...v }; },
    { cls: 'entrainement', onCancel: () => { stop(); }, onClose: () => { oublier(); clearInterval(timer); document.removeEventListener('visibilitychange', wake); lock?.release?.(); } });
  const wake = () => { beat(); awake(); }, timer = setInterval(beat, 200);
  document.addEventListener('visibilitychange', wake);
  awake();
  return api;
}
