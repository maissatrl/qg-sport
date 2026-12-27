// Nouveaux exercices du site, ajoutés au catalogue de l'app iPhone sans modifier ses données. Mini-tuto et animation compris.
const E = (muscle, name, sets, reps, equipment, gymOnly, main, second, steps, avoid) => ({ muscle, name, sets, reps, equipment, gymOnly, main, second, steps, avoid });
const LIST = [
  // Jambes et fessiers
  E('jambes', 'Hack squat', 4, '10', 'Machine', true, ['quadriceps', 'fessiers'], ['adducteurs'], ['Cale le dos et les épaules, pieds un peu en avant', 'Descends lentement en gardant les talons posés', 'Pousse dans tout le pied sans verrouiller les genoux'], 'Décoller le bas du dos du dossier.'),
  E('jambes', 'Leg curl assis', 3, '12', 'Machine', true, ['ischios'], ['mollets'], ['Assieds-toi, dos calé, coussin sur le bas des jambes', 'Plie les genoux en ramenant les talons sous toi', 'Remonte lentement en freinant'], 'Laisser les poids remonter d’un coup.'),
  E('jambes', 'Adducteurs à la machine', 3, '15', 'Machine', true, ['adducteurs'], [], ['Assieds-toi, dos calé, coussins à l’intérieur des genoux', 'Serre les cuisses en soufflant', 'Écarte lentement, sans dépasser ce qui est confortable'], 'Ouvrir trop grand dès le début.'),
  E('jambes', 'Mollets assis à la machine', 3, '15', 'Machine', true, ['mollets'], [], ['Assieds-toi, coussin sur les cuisses, avant du pied posé', 'Monte les talons le plus haut possible', 'Redescends lentement jusqu’à sentir l’étirement'], 'Rebondir en bas du mouvement.'),
  E('jambes', 'Goblet squat', 3, '12', 'Haltère', false, ['quadriceps', 'fessiers'], ['adducteurs', 'abdos'], ['Tiens un haltère contre ta poitrine, pieds largeur d’épaules', 'Descends comme pour t’asseoir, buste droit', 'Remonte en poussant dans les talons'], 'Laisser l’haltère t’entraîner vers l’avant.'),
  E('jambes', 'Montées sur une marche', 3, '10 par jambe', 'Marche ou petit banc stable', false, ['quadriceps', 'fessiers'], ['ischios', 'mollets'], ['Pose tout le pied sur la marche', 'Monte en poussant sur cette jambe', 'Redescends doucement en contrôlant'], 'Te propulser avec la jambe restée au sol.'),
  E('jambes', 'Fentes latérales', 3, '10 par jambe', 'Sans matériel', false, ['adducteurs', 'fessiers'], ['quadriceps'], ['Debout, fais un grand pas sur le côté', 'Plie ce genou et recule les fesses, l’autre jambe tendue', 'Pousse sur le pied pour revenir'], 'Laisser le genou partir vers l’intérieur.'),
  E('jambes', 'Soulevé de terre une jambe', 3, '10 par jambe', 'Sans matériel, haltère en option', false, ['ischios', 'fessiers'], ['lombaires'], ['Debout sur une jambe, genou un peu plié', 'Penche le buste, l’autre jambe part vers l’arrière', 'Reviens debout en serrant le fessier'], 'Arrondir le dos. Tiens-toi à un mur si tu perds l’équilibre.'),
  E('fessiers', 'Hip thrust à la machine', 4, '10', 'Machine', true, ['fessiers'], ['ischios', 'quadriceps'], ['Haut du dos contre le coussin, ceinture sur le bassin', 'Monte le bassin en serrant les fessiers', 'Garde une seconde en haut, puis redescends lentement'], 'Cambrer le bas du dos en haut.'),
  E('fessiers', 'Pont fessier une jambe', 3, '10 par jambe', 'Tapis', false, ['fessiers'], ['ischios', 'lombaires'], ['Allonge-toi sur le dos, un pied au sol, l’autre jambe tendue', 'Monte le bassin en poussant dans le talon', 'Redescends lentement, bassin bien droit'], 'Laisser le bassin tomber d’un côté.'),
  // Dos
  E('dos', 'Tirage vertical à un bras', 3, '10 par bras', 'Poulie haute et poignée', true, ['dorsaux'], ['biceps', 'trapezes'], ['Assieds-toi, une main sur la poignée', 'Tire le coude vers ta hanche', 'Remonte lentement, bras presque tendu'], 'Pencher le buste pour t’aider.'),
  E('dos', 'Rowing à la machine', 3, '10', 'Machine', true, ['dorsaux', 'trapezes'], ['biceps'], ['Assieds-toi, buste contre le coussin', 'Tire les poignées en serrant les omoplates', 'Reviens lentement, bras presque tendus'], 'Hausser les épaules.'),
  E('dos', 'Pull-over à la poulie', 3, '12', 'Poulie haute', true, ['dorsaux'], ['triceps', 'abdos'], ['Debout, buste un peu penché, mains sur la barre', 'Descends les bras presque tendus vers les cuisses', 'Remonte lentement jusqu’à hauteur du visage'], 'Plier les coudes et finir avec les triceps.'),
  E('dos', 'Rowing buste penché', 3, '10', 'Haltères', false, ['dorsaux', 'trapezes'], ['biceps', 'lombaires'], ['Penche le buste, dos plat, genoux un peu pliés', 'Tire les haltères vers les hanches', 'Redescends lentement sans arrondir le dos'], 'Te redresser à chaque répétition.'),
  E('dos', 'Nageur au sol', 3, '10', 'Tapis', false, ['trapezes', 'lombaires'], ['epaules', 'dorsaux'], ['Allonge-toi sur le ventre, bras tendus devant', 'Décolle le buste et ramène les bras vers les hanches', 'Repars vers l’avant sans poser les mains'], 'Casser la nuque en regardant devant.'),
  // Pectoraux
  E('pectoraux', 'Pec deck', 3, '12', 'Machine', true, ['pectoraux'], ['epaules'], ['Assieds-toi, dos calé, mains à hauteur de poitrine', 'Rapproche les bras devant toi en soufflant', 'Ouvre lentement sans forcer sur les épaules'], 'Ouvrir trop loin en arrière.'),
  E('pectoraux', 'Développé assis à la machine', 3, '10', 'Machine', true, ['pectoraux'], ['triceps', 'epaules'], ['Règle le siège, poignées à hauteur de poitrine', 'Pousse devant toi sans verrouiller les coudes', 'Reviens lentement, omoplates contre le dossier'], 'Décoller les épaules du dossier.'),
  E('pectoraux', 'Pompes mains surélevées', 3, '10', 'Banc bas ou chaise stable contre un mur', false, ['pectoraux'], ['triceps', 'epaules'], ['Pose les mains sur le bord, corps bien droit', 'Descends la poitrine vers le bord', 'Pousse pour revenir, ventre serré'], 'Laisser tomber le bassin.'),
  // Bras
  E('bras', 'Curl au pupitre', 3, '10', 'Pupitre et barre', true, ['biceps'], ['avantBras'], ['Pose l’arrière des bras sur le pupitre', 'Monte la barre vers les épaules', 'Redescends lentement, sans tendre à fond'], 'Décoller les bras du coussin.'),
  E('bras', 'Extension triceps au-dessus de la tête', 3, '12', 'Poulie et corde', true, ['triceps'], [], ['Dos à la poulie, corde derrière la tête', 'Tends les bras vers le haut, coudes fixes', 'Reviens lentement derrière la tête'], 'Cambrer le bas du dos.'),
  E('bras', 'Curl élastique', 3, '15', 'Élastique', false, ['biceps'], ['avantBras'], ['Bloque l’élastique sous tes pieds', 'Monte les mains vers les épaules, coudes au corps', 'Redescends en freinant l’élastique'], 'Balancer le buste.'),
  E('bras', 'Pompes serrées', 3, '8', 'Tapis', false, ['triceps', 'pectoraux'], ['epaules', 'abdos'], ['Mains sous la poitrine, moins écartées que les épaules', 'Descends, coudes le long du corps', 'Pousse pour remonter. Pose les genoux si besoin'], 'Écarter les coudes.'),
  // Abdos
  E('abdos', 'Planche touches d’épaules', 3, '10 par côté', 'Tapis', false, ['abdos'], ['epaules', 'obliques'], ['Mets-toi en planche, bras tendus, pieds écartés', 'Touche une épaule avec la main opposée', 'Repose la main, puis change de côté'], 'Balancer le bassin d’un côté à l’autre.'),
  E('abdos', 'Rotations du buste', 3, '10 par côté', 'Tapis, haltère en option', false, ['obliques'], ['abdos'], ['Assieds-toi, buste un peu en arrière, genoux pliés', 'Tourne les épaules et les mains d’un côté', 'Reviens au centre, puis tourne de l’autre côté'], 'Arrondir le dos.'),
  E('abdos', 'Crunch vélo', 3, '10 par côté', 'Tapis', false, ['abdos', 'obliques'], [], ['Allonge-toi, mains derrière la tête, jambes levées', 'Rapproche un coude du genou opposé, tends l’autre jambe', 'Change de côté lentement'], 'Tirer sur la nuque avec les mains.'),
  // Cardio
  E('cardio', 'Squat sauté', 3, '30 s', 'Sans matériel', false, ['quadriceps', 'fessiers'], ['mollets'], ['Descends en squat, buste droit', 'Saute en poussant dans les pieds', 'Retombe en douceur, genoux pliés'], 'Retomber jambes tendues.'),
  E('cardio', 'Pas du patineur', 3, '30 s', 'Sans matériel', false, ['fessiers', 'quadriceps'], ['adducteurs', 'mollets'], ['Saute sur le côté et atterris sur un pied', 'L’autre jambe passe derrière toi', 'Repars de l’autre côté, à ton rythme'], 'Laisser le genou rentrer à la réception.'),
  E('cardio', 'Escalier à la machine', 1, '15 min', 'Machine à escalier', true, ['fessiers', 'quadriceps'], ['mollets', 'ischios'], ['Tiens-toi droit et pose tout le pied', 'Monte à un rythme que tu peux garder', 'Effleure les barres, juste pour l’équilibre'], 'T’appuyer de tout ton poids sur les barres.'),
  E('cardio', 'Vélo elliptique', 1, '15 min', 'Vélo elliptique', true, ['quadriceps'], ['fessiers', 'dorsaux', 'mollets'], ['Pose les pieds à plat et tiens les poignées', 'Pousse et tire avec les bras et les jambes', 'Garde le dos droit et un souffle régulier'], 'Te pencher en avant sur l’appareil.'),
];
export const NOUVEAUX = LIST.map(e => e.name);
// Échauffement dynamique : on bouge doucement les articulations qui vont travailler.
const ECHAUFFE = [
  E('echauffement', 'Talons-fesses', 1, '30 s', 'Sans matériel', false, ['ischios'], ['mollets', 'quadriceps'], ['Trottine sur place, buste droit', 'Ramène un talon vers la fesse, puis l’autre', 'Accélère un peu quand tu te sens à l’aise'], 'Te pencher en avant.'),
  E('echauffement', 'Cercles de bras', 1, '30 s', 'Sans matériel', false, ['epaules'], ['trapezes', 'pectoraux'], ['Debout, bras tendus le long du corps', 'Fais de grands cercles, lentement', 'Change de sens à la moitié'], 'Forcer si une épaule pince.'),
  E('echauffement', 'Ouvertures de bras', 1, '30 s', 'Sans matériel', false, ['pectoraux', 'epaules'], ['trapezes'], ['Debout, ouvre grand les bras sur les côtés', 'Croise-les devant toi, comme pour te serrer', 'Alterne le bras qui passe au-dessus'], 'Lancer les bras trop fort.'),
  E('echauffement', 'Chenille', 1, '6', 'Tapis', false, ['abdos', 'ischios'], ['epaules', 'mollets'], ['Penche-toi et pose les mains au sol, genoux pliés si besoin', 'Avance les mains jusqu’à la planche', 'Reviens vers tes pieds et redresse-toi'], 'Laisser tomber le bassin en planche.'),
  E('echauffement', 'Balancements de jambe', 1, '10 par jambe', 'Un mur pour l’équilibre', false, ['fessiers', 'ischios'], ['quadriceps'], ['Tiens-toi à un mur, debout sur une jambe', 'Balance l’autre jambe d’avant en arrière', 'Augmente l’amplitude petit à petit'], 'Donner des à-coups ou cambrer le dos.'),
  E('echauffement', 'Ouvertures de hanches', 1, '10 par jambe', 'Sans matériel', false, ['adducteurs', 'fessiers'], ['quadriceps'], ['Debout, monte un genou devant toi', 'Ouvre-le sur le côté en gardant le bassin droit', 'Repose le pied et recommence'], 'Tourner tout le corps avec la jambe.'),
  E('echauffement', 'Squats lents', 1, '10', 'Sans matériel', false, ['quadriceps', 'fessiers'], ['adducteurs'], ['Pieds largeur d’épaules, descends en 3 secondes', 'Marque une petite pause en bas', 'Remonte tranquillement'], 'Descendre plus bas que ce qui est confortable.'),
  E('echauffement', 'Rotations debout', 1, '30 s', 'Sans matériel', false, ['obliques'], ['abdos', 'lombaires'], ['Debout, genoux souples, bras devant toi', 'Tourne le buste d’un côté, puis de l’autre', 'Laisse les bras suivre le mouvement'], 'Tourner vite ou bloquer les genoux.'),
];
export const DYNAMIQUES = ECHAUFFE.map(e => e.name);

// Animations. x2 : même position pour les deux côtés du corps.
const x2 = v => [v, v];
const pose = ({ hip, torso, head = torso, feet, hands, elbows = x2([-1, -0.3]), knees = x2([1, 0.2]), toes = x2(-12), thigh = 0.25 }) => ({ back: 0.3, elbows, feet, hands, head, hip, knees, thigh, toes, torso });
const M = (frames, props = [], { beat = 1.3, front = false, loops = false } = {}) => ({ beat, front, loops, props, frames: frames.map(pose) });
const debout = { hip: [0, 0.517], torso: 90, feet: x2([0, 0.03]) }, haut = x2([0, 1]), assis = { hip: [-0.05, 0.3], torso: 92, feet: x2([0.2, 0.03]), knees: haut }, siege = ['bench', -0.16, 0.06, 0.22];
const face = { torso: 90, knees: [[1, 0], [-1, 0]], toes: [0, 0] }, dos = { torso: 180, hip: [0, 0.07], knees: haut };
const deux = ([x, y]) => [[x, y], [-x, y]];
const mouvements = D => {
  const copie = (name, change = m => m) => change(structuredClone(D.motions[name])), envers = m => { m.frames.reverse(); return m; };
  const planche = { hip: [-0.04, 0.24], torso: 16, feet: x2([-0.51, 0.06]), knees: x2([0, -1]), toes: x2(-70) };
  return {
    'Talons-fesses': M([{ ...debout, hands: [[0.12, 0.66], [-0.08, 0.58]] }, { ...debout, feet: [[-0.2, 0.36], [0, 0.03]], toes: [-100, -12], hands: [[-0.08, 0.58], [0.12, 0.66]] }, { ...debout, hands: [[-0.08, 0.58], [0.12, 0.66]] }, { ...debout, feet: [[0, 0.03], [-0.2, 0.36]], toes: [-12, -100], hands: [[0.12, 0.66], [-0.08, 0.58]] }], [], { beat: 0.25, loops: true }),
    'Cercles de bras': M([[0.02, 0.51], [0.3, 0.82], [0.02, 1.12], [-0.29, 0.82]].map(p => ({ ...debout, hands: x2(p), elbows: x2([0, -1]) })), [], { beat: 0.55, loops: true }),
    'Ouvertures de bras': M([{ ...face, hip: [0, 0.517], feet: deux([0.1, 0.03]), hands: deux([0.385, 0.84]), elbows: deux([1, -0.5]) }, { ...face, hip: [0, 0.517], feet: deux([0.1, 0.03]), hands: [[-0.07, 0.74], [0.07, 0.7]], elbows: deux([1, -0.5]) }], [], { front: true, beat: 0.9 }),
    'Chenille': M([{ hip: [-0.4, 0.517], torso: 90, feet: x2([-0.4, 0.03]), hands: x2([-0.37, 0.5]) }, { hip: [-0.46, 0.49], torso: -48, feet: x2([-0.4, 0.03]), hands: x2([-0.16, 0.02]), elbows: x2([1, 0.2]) }, { hip: [0.05, 0.24], torso: 16, feet: x2([-0.4, 0.06]), knees: x2([0, -1]), toes: x2(-70), hands: x2([0.36, 0.02]), elbows: x2([-1, -0.2]) }], [], { beat: 1.2 }),
    'Balancements de jambe': M([{ ...debout, feet: [[0.3, 0.19], [0, 0.03]], toes: [20, -12], hands: [[-0.05, 0.52], [0.24, 0.66]] }, { ...debout, feet: [[-0.28, 0.15], [0, 0.03]], toes: [-50, -12], hands: [[-0.05, 0.52], [0.24, 0.66]] }], [['wall', 0.3]], { beat: 0.9 }),
    'Ouvertures de hanches': M([{ ...face, hip: [0, 0.517], feet: deux([0.06, 0.03]), hands: deux([0.1, 0.52]), elbows: deux([1, -0.4]) }, { ...face, hip: [0, 0.517], feet: [[0.06, 0.32], [-0.06, 0.03]], knees: [[1, 0.6], [-1, 0]], hands: deux([0.1, 0.52]), elbows: deux([1, -0.4]) }, { ...face, hip: [0, 0.517], feet: [[0.24, 0.3], [-0.06, 0.03]], knees: [[1, 1], [-1, 0]], hands: deux([0.1, 0.52]), elbows: deux([1, -0.4]) }], [], { front: true, beat: 0.8 }),
    'Squats lents': copie('Squat', m => { m.beat = 2; return m; }),
    'Rotations debout': M([{ ...face, hip: [0, 0.517], feet: deux([0.1, 0.03]), hands: [[0.37, 0.72], [0.16, 0.7]], elbows: [[1, -0.5], [0, -1]] }, { ...face, hip: [0, 0.517], feet: deux([0.1, 0.03]), hands: [[-0.16, 0.7], [-0.37, 0.72]], elbows: [[0, -1], [-1, -0.5]] }], [], { front: true, beat: 0.9 }),
    'Hack squat': M([{ hip: [-0.12, 0.51], torso: 112, feet: x2([0.1, 0.07]), hands: x2([-0.1, 0.72]), elbows: x2([1, -0.4]) }, { hip: [-0.04, 0.29], torso: 112, feet: x2([0.1, 0.07]), hands: x2([-0.02, 0.5]), elbows: x2([1, -0.4]), knees: x2([1, 0.6]) }], [['backrest'], ['bench', 0, 0.26, 0.02]]),
    'Leg curl assis': copie('Leg extension', envers),
    'Adducteurs à la machine': copie('Abducteurs à la machine', envers),
    'Mollets assis à la machine': M([{ ...assis, hands: x2([0.12, 0.42]) }, { ...assis, feet: x2([0.21, 0.09]), toes: x2(-50), hands: x2([0.12, 0.45]) }], [siege]),
    'Goblet squat': M([{ ...debout, hands: x2([0.11, 0.72]), elbows: x2([-0.2, -1]) }, { hip: [-0.17, 0.27], torso: 66, feet: x2([0, 0.03]), hands: x2([0.09, 0.5]), elbows: x2([-0.2, -1]) }], [['dumbbells']]),
    'Montées sur une marche': M([{ hip: [-0.06, 0.505], torso: 84, feet: [[0.17, 0.175], [-0.08, 0.03]], hands: [[-0.1, 0.56], [0.1, 0.6]] }, { hip: [0.13, 0.655], torso: 88, feet: [[0.17, 0.175], [0.11, 0.175]], hands: [[0.24, 0.8], [0.06, 0.68]] }], [['bench', 0.04, 0.34, 0.12]]),
    'Fentes latérales': M([{ ...face, hip: [0, 0.44], feet: deux([0.26, 0.03]), hands: deux([0.05, 0.6]), elbows: deux([1, -0.6]) }, { ...face, hip: [0.15, 0.31], feet: deux([0.26, 0.03]), hands: [[0.2, 0.46], [0.1, 0.46]], elbows: deux([1, -0.6]) }], [], { front: true }),
    'Soulevé de terre une jambe': M([{ ...debout, hands: x2([0.03, 0.5]) }, { hip: [-0.02, 0.5], torso: 10, feet: [[0, 0.03], [-0.48, 0.52]], toes: [-12, -80], knees: [[1, 0.2], [0, -1]], hands: x2([0.26, 0.25]), elbows: x2([-1, 0]) }]),
    'Hip thrust à la machine': copie('Hip thrust', m => { m.props.push(['bench', -0.46, -0.18, 0.06]); return m; }),
    'Pont fessier une jambe': copie('Pont fessier', m => { m.frames.forEach((f, i) => { f.feet[0] = i ? [0.38, 0.45] : [0.42, 0.3]; f.toes[0] = 60; }); return m; }),
    'Tirage vertical à un bras': copie('Tirage vertical', m => { m.frames.forEach(f => { f.hands[1] = [0.12, 0.42]; f.elbows[1] = [-1, -0.3]; }); return m; }),
    'Rowing à la machine': M([{ ...assis, torso: 84, hands: x2([0.27, 0.56]) }, { ...assis, torso: 86, hands: x2([0.06, 0.5]) }], [['cable', 0.52, 0.52], siege, ['bench', 0.1, 0.17, 0.4]]),
    'Pull-over à la poulie': M([{ ...debout, hip: [-0.06, 0.505], torso: 70, hands: x2([0.32, 0.88]), elbows: x2([0, -1]) }, { ...debout, hip: [-0.06, 0.505], torso: 74, hands: x2([0.13, 0.5]), elbows: x2([0.6, -0.6]) }], [['cable', 0.5, 1.12]]),
    'Rowing buste penché': M([{ hip: [-0.12, 0.47], torso: 24, feet: x2([0, 0.03]), hands: x2([0.17, 0.29]), elbows: x2([-1, 0.4]) }, { hip: [-0.12, 0.47], torso: 24, feet: x2([0, 0.03]), hands: x2([0.03, 0.47]), elbows: x2([-1, 1]) }], [['dumbbells']]),
    'Nageur au sol': M([{ ...dos, torso: 168, feet: x2([0.48, 0.08]), knees: x2([0, -1]), hands: x2([-0.59, 0.2]), elbows: x2([0, 1]), toes: x2(-10) }, { ...dos, torso: 164, feet: x2([0.48, 0.08]), knees: x2([0, -1]), hands: x2([0, 0.2]), elbows: x2([0, 1]), toes: x2(-10) }]),
    'Pec deck': M([{ ...face, hip: [0, 0.3], thigh: 0.07, feet: deux([0.06, 0.05]), hands: deux([0.375, 0.64]), elbows: deux([1, -1]) }, { ...face, hip: [0, 0.3], thigh: 0.07, feet: deux([0.06, 0.05]), hands: deux([0.03, 0.52]), elbows: deux([1, -0.2]) }], [['bench', -0.16, 0.16, 0.24]], { front: true }),
    'Développé assis à la machine': M([{ ...assis, hands: x2([0.09, 0.56]) }, { ...assis, hands: x2([0.23, 0.57]), elbows: x2([-0.2, -1]) }], [['backrest'], siege, ['cable', 0.52, 0.56]]),
    'Pompes mains surélevées': M([{ hip: [-0.045, 0.305], torso: 33, feet: x2([-0.45, 0.05]), knees: x2([0, -1]), toes: x2(-70), hands: x2([0.36, 0.22]) }, { hip: [-0.015, 0.25], torso: 22, feet: x2([-0.45, 0.05]), knees: x2([0, -1]), toes: x2(-70), hands: x2([0.36, 0.22]), elbows: x2([-1, 0.6]) }], [['bench', 0.27, 0.54, 0.18]]),
    'Curl au pupitre': M([{ ...assis, torso: 82, hands: x2([0.23, 0.41]), elbows: x2([0.2, -1]) }, { ...assis, torso: 82, hands: x2([0.15, 0.64]), elbows: x2([0.4, -1]) }], [siege, ['bench', 0.05, 0.17, 0.4], ['barbell']]),
    'Extension triceps au-dessus de la tête': copie('Extension triceps haltère', m => { m.props = [['cable', -0.5, 0.4]]; return m; }),
    'Curl élastique': copie('Curl biceps haltères', m => { m.props = [['band', 0, 0.02]]; return m; }),
    'Pompes serrées': copie('Pompes', m => { m.frames.forEach(f => { f.hands = x2([0.21, 0.02]); f.elbows = x2([-1, 0.1]); }); return m; }),
    'Planche touches d’épaules': M([{ ...planche, hands: x2([0.27, 0.02]), elbows: x2([-1, -0.2]) }, { ...planche, hands: [[0.2, 0.26], [0.27, 0.02]], elbows: [[0.2, -1], [-1, -0.2]] }]),
    'Rotations du buste': M([{ hip: [0, 0.07], torso: 122, feet: x2([0.26, 0.05]), knees: haut, hands: x2([0.1, 0.3]), elbows: x2([0, -1]) }, { hip: [0, 0.07], torso: 122, feet: x2([0.26, 0.05]), knees: haut, hands: x2([-0.06, 0.13]), elbows: x2([-1, -0.4]) }]),
    'Crunch vélo': M([{ ...dos, torso: 152, feet: [[0.2, 0.28], [0.47, 0.17]], toes: [20, 40], hands: x2([-0.37, 0.24]), elbows: x2([0.4, 1]) }, { ...dos, torso: 152, feet: [[0.47, 0.17], [0.2, 0.28]], toes: [40, 20], hands: x2([-0.37, 0.24]), elbows: x2([0.4, 1]) }], [], { beat: 1 }),
    'Squat sauté': M([{ hip: [-0.17, 0.27], torso: 60, feet: x2([0, 0.03]), hands: x2([0.2, 0.5]) }, { hip: [0, 0.6], torso: 90, feet: x2([0, 0.115]), toes: x2(-60), hands: x2([-0.08, 0.6]) }], [], { beat: 0.6 }),
    'Pas du patineur': M([{ ...face, hip: [0.16, 0.42], feet: [[0.24, 0.03], [0.28, 0.13]], knees: [[1, 0], [-0.4, -1]], hands: [[0.32, 0.5], [0.12, 0.44]], elbows: deux([1, -0.6]) }, { ...face, hip: [-0.16, 0.42], feet: [[-0.28, 0.13], [-0.24, 0.03]], knees: [[0.4, -1], [-1, 0]], hands: [[-0.12, 0.44], [-0.32, 0.5]], elbows: deux([1, -0.6]) }], [], { front: true, beat: 0.7 }),
    'Escalier à la machine': M([{ hip: [0, 0.6], torso: 84, feet: [[0.12, 0.26], [-0.02, 0.12]], hands: x2([0.24, 0.72]), elbows: x2([-0.3, -1]) }, { hip: [0, 0.6], torso: 84, feet: [[-0.02, 0.12], [0.12, 0.26]], hands: x2([0.24, 0.72]), elbows: x2([-0.3, -1]) }], [['bench', -0.12, 0.08, 0.06], ['bench', 0.05, 0.25, 0.2]], { beat: 0.7 }),
    'Vélo elliptique': M([{ hip: [0, 0.6], torso: 88, feet: [[0.17, 0.16], [-0.17, 0.16]], hands: [[0.12, 0.78], [0.27, 0.8]], elbows: x2([-0.3, -1]) }, { hip: [0, 0.6], torso: 88, feet: [[-0.17, 0.16], [0.17, 0.16]], hands: [[0.27, 0.8], [0.12, 0.78]], elbows: x2([-0.3, -1]) }], [['bench', -0.3, 0.3, 0.1]], { beat: 0.8 }),
  };
};
/** Ancien nom → nom actuel. Les données déjà notées suivent, voir `clean` dans store.js. */
export const renommer = t => t.replace(/Soulevé de terre roumain(?! \(RDL\))/g, 'Soulevé de terre roumain (RDL)');
export default function ajouter(D) {
  for (const e of D.exercises) e.name = renommer(e.name);
  for (const s of D.sessions) s.exercises = s.exercises.map(renommer);
  for (const o of [D.tutorials, D.motions]) for (const k of Object.keys(o)) if (renommer(k) !== k) { o[renommer(k)] = o[k]; delete o[k]; }
  D.muscles.push(['echauffement', 'Échauffement']);
  const m = mouvements(D);
  for (const { muscle, name, sets, reps, ...t } of [...LIST, ...ECHAUFFE]) { D.exercises.push({ name, muscle, sets, reps }); D.tutorials[name] = t; D.motions[name] = m[name]; }
}
