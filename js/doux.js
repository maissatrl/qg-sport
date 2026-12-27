// Séances douces : marche et étirements. Ajoutées au catalogue de l'app iPhone sans modifier ses données.
const E = (name, sets, reps, steps, avoid, main, second = [], equipment = 'Tapis') => ({ name, sets, reps, steps, avoid, main, second, equipment });
const LIST = [
  E('Marche tranquille', 1, '20 min', ['Marche dehors, ou sur un tapis de course', 'Garde un rythme où tu peux parler sans t’essouffler', 'Relâche les épaules et respire par le ventre'], 'Forcer l’allure : aujourd’hui, on récupère.', ['mollets'], ['quadriceps', 'fessiers'], 'Chaussures confortables'),
  E('Étirement des mollets', 2, '30 s par jambe', ['Pose les mains contre un mur, une jambe derrière', 'Garde le talon arrière au sol et la jambe tendue', 'Avance le bassin jusqu’à sentir le mollet s’étirer'], 'Faire des à-coups.', ['mollets'], [], 'Un mur'),
  E('Étirement des hanches', 2, '30 s par jambe', ['Pose un genou au sol, l’autre pied devant', 'Serre le fessier de la jambe arrière', 'Avance doucement le bassin, buste droit'], 'Creuser le bas du dos.', ['quadriceps'], ['fessiers']),
  E('Étirement arrière des cuisses', 2, '30 s par jambe', ['Assieds-toi, une jambe tendue et l’autre pliée', 'Penche le buste vers l’avant, dos long', 'Arrête-toi dès que ça tire, et respire'], 'Arrondir le dos pour aller plus loin.', ['ischios'], ['mollets']),
  E('Dos rond, dos creux', 2, '10', ['Mets-toi à quatre pattes, mains sous les épaules', 'Arrondis le dos en soufflant', 'Creuse-le doucement en inspirant'], 'Aller vite ou forcer sur la nuque.', ['lombaires'], ['trapezes', 'abdos']),
  E('Posture de l’enfant', 2, '30 s', ['À genoux, assieds-toi vers les talons', 'Allonge les bras devant toi, front vers le sol', 'Respire lentement et laisse le dos se relâcher'], 'Forcer si tes genoux font mal.', ['dorsaux'], ['lombaires', 'epaules']),
];
export const DOUX = 'Marche et étirements';
export default function ajouter(D) {
  D.muscles.push(['souplesse', 'Étirements']);
  for (const { name, sets, reps, ...t } of LIST) { D.exercises.push({ name, muscle: 'souplesse', sets, reps }); D.tutorials[name] = { ...t, gymOnly: false }; }
  for (const place of ['maison', 'salle']) D.sessions.push({ name: DOUX, place, color: 'mint', duration: 30, muscles: ['souplesse'], exercises: LIST.map(e => e.name) });
}
