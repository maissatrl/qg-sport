// Plats simples. Les quantités sont celles qu'on achète (cru, sec ou égoutté), pour une personne.
// Ingrédient : [nom, rayon, kcal et protéines pour 100 g, couleur, nom Ciqual, unité [grammes, singulier, pluriel], contient]
export const RAYONS = ['Fruits et légumes', 'Viandes et poissons', 'Frais', 'Épicerie', 'Surgelés', 'Sûrement déjà chez toi'];
export const SANS = [['porc', 'Porc'], ['viande', 'Viande'], ['poisson', 'Poisson'], ['oeuf', 'Œufs'], ['lait', 'Lait'], ['gluten', 'Gluten'], ['noix', 'Noix et cacahuètes']];
const FL = 0, VP = 1, FR = 2, EP = 3, SU = 4, PL = 5;
const I = {
  poulet: ['Filet de poulet', VP, 110, 23.4, '#e8b98a', 'Poulet, filet sans peau cru', null, ['viande']],
  dinde: ['Escalope de dinde', VP, 108, 23.7, '#e3ab86', 'Dinde, escalope crue', null, ['viande']],
  boeuf: ['Steak haché 5 %', VP, 130, 21.9, '#a8604a', 'Boeuf, steak haché 5% MG cru', null, ['viande']],
  jambon: ['Jambon blanc', VP, 115, 20.3, '#eb9f9f', 'Jambon cuit, supérieur, découenné dégraissé', [40, 'tranche', 'tranches'], ['viande', 'porc']],
  saumon: ['Pavé de saumon', VP, 193, 20.5, '#f28c6b', 'Saumon, élevage, cru', null, ['poisson']],
  cabillaud: ['Cabillaud', VP, 77, 18.1, '#e9e4da', 'Cabillaud, cru', null, ['poisson']],
  crevettes: ['Crevettes cuites', VP, 91, 20.5, '#f3a083', 'Crevette, cuite', null, ['poisson']],
  oeuf: ['Œufs', FR, 140, 12.8, '#f5c94c', 'Oeuf cru', [55, '', ''], ['oeuf']],
  fromageblanc: ['Fromage blanc nature', FR, 76, 7.3, '#f3f1ea', 'Fromage blanc, nature, 2-3% MG', null, ['lait']],
  yaourt: ['Yaourt nature', FR, 50, 3.8, '#f3f1ea', 'Yaourt ou lait fermenté, nature', [125, 'pot', 'pots'], ['lait']],
  lait: ['Lait demi-écrémé', FR, 48, 3.5, '#f3f1ea', 'Lait demi-écrémé, UHT', 'ml', ['lait']],
  soja: ['Boisson au soja nature', EP, 44, 3.4, '#efe5cd', 'Boisson au soja, nature, enrichie en calcium, préemballée', 'ml', []],
  feta: ['Feta', FR, 284, 15.1, '#f3f1ea', 'Feta, au lait de brebis 70% minimum et lait de chèvre 30% maximum', null, ['lait']],
  mozza: ['Mozzarella', FR, 227, 16.5, '#f3f1ea', 'Mozzarella au lait de vache', null, ['lait']],
  emmental: ['Emmental râpé', FR, 368, 27.6, '#f2cf74', 'Emmental ou emmenthal, râpé', null, ['lait']],
  creme: ['Crème légère', FR, 173, 3, '#f3f1ea', 'Crème 12 à 20% MG, légère, fluide, rayon frais', null, ['lait']],
  houmous: ['Houmous', FR, 258, 8.1, '#dcc08a', 'Houmous, préemballé', null, []],
  tofu: ['Tofu nature', FR, 147, 13.4, '#efe5cd', 'Tofu nature, préemballé', null, []],
  riz: ['Riz', EP, 350, 7, '#f5f0e2', 'Riz blanc, cru', null, []],
  pates: ['Pâtes', EP, 364, 12, '#eecb7c', 'Pâtes sèches, standard, crues', null, ['gluten']],
  semoule: ['Semoule', EP, 350, 11.8, '#edd08c', 'Semoule de blé dur, crue', null, ['gluten']],
  quinoa: ['Quinoa', EP, 358, 13.2, '#d8c196', 'Quinoa, cru', null, []],
  lentilles: ['Lentilles en conserve, égouttées', EP, 90, 6.8, '#93794f', 'Lentille, cuisinée, appertisée, égouttée', null, []],
  corail: ['Lentilles corail', EP, 328, 27.7, '#ee8f4f', 'Lentille corail, sèche', null, []],
  poischiches: ['Pois chiches en conserve, égouttés', EP, 122, 6.7, '#ddb56c', 'Pois chiche, appertisé, égoutté', null, []],
  haricotsrouges: ['Haricots rouges en conserve, égouttés', EP, 108, 8.3, '#94423e', 'Haricot rouge, appertisé, égoutté', null, []],
  thon: ['Thon au naturel, égoutté', EP, 143, 26.8, '#d7a78f', 'Thon, au naturel, appertisé, égoutté', null, ['poisson']],
  sardines: ['Sardines à l’huile d’olive, égouttées', EP, 202, 23.2, '#9fb0ba', "Sardine, filets sans arêtes à l'huile d'olive, appertisés, égouttés", null, ['poisson']],
  coulis: ['Coulis de tomate', EP, 46, 2, '#e25b45', 'Tomate, coulis, appertisé (purée de tomates mi-réduite à 11%)', null, []],
  coco: ['Lait de coco', EP, 199, 1.9, '#f3f1ea', 'Lait de coco', 'ml', []],
  avoine: ['Flocons d’avoine', EP, 369, 10.6, '#dfc597', "Flocons d'avoine", null, ['gluten']],
  pain: ['Pain complet', EP, 234, 8.7, '#b98a57', 'Pain complet ou intégral (à la farine T150)', null, ['gluten']],
  tortilla: ['Galettes de blé (wraps)', EP, 320, 8, '#e6cf9e', 'Tortilla souple (à garnir), à base de blé', [60, '', ''], ['gluten']],
  amandes: ['Amandes', EP, 615, 18.8, '#b57a48', 'Amande, avec peau, sans sel ajouté', null, ['noix']],
  cacahuete: ['Beurre de cacahuète', EP, 643, 22.2, '#c98f4d', "Beurre de cacahuète ou pâte d'arachide", null, ['noix']],
  chocolat: ['Chocolat noir', EP, 591, 10.4, '#6b4433', 'Chocolat noir 70 % de cacao environ, de dégustation, tablette', null, ['lait', 'noix']],
  courgette: ['Courgettes', FL, 17, 1.2, '#7dbb62', 'Courgette, chair et peau, crue', [200, '', ''], []],
  tomate: ['Tomates', FL, 19, 0.6, '#e8543f', 'Tomate sans précision, crue (aliment moyen)', [120, '', ''], []],
  carotte: ['Carottes', FL, 30, 0.8, '#f08c3a', 'Carotte, crue', [100, '', ''], []],
  poivron: ['Poivrons', FL, 23, 0.8, '#dd4f3d', 'Poivron, vert, jaune ou rouge, cru', [150, '', ''], []],
  oignon: ['Oignons', FL, 39, 1.1, '#cfa0c4', 'Oignon, cru', [100, '', ''], []],
  champignons: ['Champignons', FL, 21, 2.1, '#cdb9a0', 'Champignon de Paris ou champignon de couche, cru', null, []],
  concombre: ['Concombres', FL, 17, 0.7, '#a2d183', 'Concombre, chair et peau, cru', [300, '', ''], []],
  salade: ['Salade verte', FL, 15, 1.4, '#8ccb5e', 'Laitue, crue', null, []],
  pousses: ['Jeunes pousses d’épinard', FL, 17, 2.1, '#549a4b', 'Épinard, jeunes pousses pour salades, cru', null, []],
  avocat: ['Avocats', FL, 203, 1.6, '#b4c95e', 'Avocat, chair sans peau, sans noyau, cru', [140, '', ''], []],
  pdt: ['Pommes de terre', FL, 80, 2, '#ecd596', 'Pomme de terre, sans peau, crue', null, []],
  patatedouce: ['Patates douces', FL, 81, 1.6, '#ed8740', 'Patate douce, crue', null, []],
  banane: ['Bananes', FL, 88, 1.1, '#f6dd6b', 'Banane, chair sans peau, crue', [120, '', ''], []],
  pomme: ['Pommes', FL, 54, 0.2, '#d9574c', 'Pomme Golden, chair et peau, crue', [150, '', ''], []],
  citron: ['Citrons', FL, 24, 0.2, '#f7e25c', 'Citron, chair sans peau, sans pépins, cru', [80, '', ''], []],
  brocoli: ['Brocoli surgelé', SU, 26, 2.8, '#5da653', 'Brocoli, surgelé, cru', null, []],
  haricotsverts: ['Haricots verts surgelés', SU, 33, 1.8, '#66a955', 'Haricot vert, surgelé, cru', null, []],
  petitspois: ['Petits pois surgelés', SU, 78, 5.9, '#83c55a', 'Petits pois, surgelés, crus', null, []],
  framboises: ['Framboises, fraîches ou surgelées', SU, 48, 1.2, '#d8456b', 'Framboise, crue', null, []],
  huile: ['Huile d’olive', PL, 899, 0.2, '#c9b83f', "Huile d'olive vierge extra", [10, 'c. à soupe', 'c. à soupe'], []],
  sauce: ['Sauce soja', PL, 40, 7.2, '#5a3a2b', 'Sauce soja, préemballée', [15, 'c. à soupe', 'c. à soupe'], ['gluten']],
  miel: ['Miel', PL, 331, 0.7, '#e9a93a', 'Miel', [10, 'c. à café bombée', 'c. à café bombées'], []],
};
export const INGREDIENTS = Object.fromEntries(Object.entries(I).map(([k, [nom, rayon, kcal, prot, couleur, ciqual, unite, contient]]) => [k, { nom, rayon, kcal, prot, couleur, ciqual, unite, contient }]));

// [nom, moment, minutes, ingrédients, étapes, atouts]. Moments : matin, repas, gouter.
const P = {
  porridge: ['Porridge banane', 'matin', 8, { avoine: 50, lait: 250, banane: 120 }, ['Fais chauffer l’avoine et le lait 5 minutes en remuant.', 'Coupe la banane en rondelles.', 'Pose-la dessus. Un peu de cannelle si tu aimes.'], ['eco']],
  porridgesoja: ['Porridge soja et framboises', 'matin', 8, { avoine: 50, soja: 250, framboises: 100, miel: 10 }, ['Fais chauffer l’avoine et la boisson au soja 5 minutes.', 'Ajoute les framboises.', 'Termine avec le miel.'], []],
  bolfruits: ['Bol fromage blanc, fruits, avoine', 'matin', 5, { fromageblanc: 250, avoine: 30, framboises: 100, miel: 10 }, ['Verse le fromage blanc dans un bol.', 'Ajoute l’avoine et les framboises.', 'Termine avec le miel.'], ['froid']],
  tartinesoeufs: ['Tartines et œufs brouillés', 'matin', 10, { oeuf: 110, pain: 70, tomate: 120, huile: 5 }, ['Fais griller le pain.', 'Cuis les œufs battus à feu doux, en remuant.', 'Pose-les sur le pain, avec la tomate en tranches.'], ['eco']],
  tartineavocat: ['Tartines avocat citron', 'matin', 5, { pain: 80, avocat: 70, citron: 20 }, ['Fais griller le pain.', 'Écrase l’avocat avec le citron et un peu de sel.', 'Étale-le sur le pain.'], []],
  rizmatin: ['Riz au lait de soja et pomme', 'matin', 25, { riz: 45, soja: 300, pomme: 150, miel: 10 }, ['Cuis le riz dans la boisson au soja, à feu très doux, 20 minutes.', 'Remue souvent. Ajoute un peu d’eau si ça accroche.', 'Ajoute la pomme en dés et le miel.'], ['eco']],
  painbanane: ['Pain, cacahuète et banane', 'matin', 3, { pain: 70, cacahuete: 20, banane: 120 }, ['Fais griller le pain.', 'Étale le beurre de cacahuète.', 'Ajoute la banane en rondelles.'], []],
  bolamandes: ['Fromage blanc, banane, amandes', 'matin', 3, { fromageblanc: 250, banane: 120, amandes: 20 }, ['Verse le fromage blanc dans un bol.', 'Ajoute la banane en rondelles.', 'Parsème d’amandes.'], ['froid']],
  oeufsavocat: ['Œufs, avocat, tomate', 'matin', 10, { oeuf: 110, avocat: 70, tomate: 120, huile: 5 }, ['Cuis les œufs à la poêle avec un peu d’huile.', 'Coupe l’avocat et la tomate.', 'Sers tout ensemble, avec du poivre.'], []],
  pouletriz: ['Poulet, riz, courgettes', 'repas', 20, { poulet: 140, riz: 60, courgette: 200, huile: 10 }, ['Lance la cuisson du riz.', 'Fais dorer le poulet en morceaux, 8 à 10 minutes, jusqu’à ce qu’il soit bien cuit au centre.', 'Ajoute les courgettes en dés et laisse cuire 8 minutes.'], ['eco']],
  curry: ['Curry de poulet au lait de coco', 'repas', 25, { poulet: 140, riz: 60, coco: 80, poivron: 150, oignon: 50 }, ['Lance le riz. Fais revenir l’oignon et le poivron.', 'Ajoute le poulet en morceaux et laisse dorer 8 minutes.', 'Verse le lait de coco, ajoute du curry, et laisse mijoter 8 minutes.'], []],
  dindepatate: ['Dinde, patate douce, brocoli', 'repas', 30, { dinde: 140, patatedouce: 250, brocoli: 200, huile: 10 }, ['Coupe la patate douce en dés et enfourne-la 25 minutes à 200 °C avec l’huile.', 'Cuis le brocoli 8 minutes à l’eau.', 'Poêle la dinde 4 à 5 minutes de chaque côté, jusqu’à ce qu’elle soit bien cuite.'], []],
  wrappoulet: ['Wraps poulet crudités', 'repas', 15, { tortilla: 120, poulet: 120, salade: 50, tomate: 120, yaourt: 60, huile: 5 }, ['Coupe le poulet en lamelles et poêle-le 8 minutes, jusqu’à ce qu’il soit bien cuit.', 'Mélange le yaourt avec du sel et du poivre.', 'Garnis les galettes et roule bien serré.'], []],
  bolognaise: ['Pâtes bolognaise', 'repas', 25, { pates: 80, boeuf: 125, coulis: 150, oignon: 50, carotte: 100 }, ['Fais revenir l’oignon et la carotte en petits dés.', 'Ajoute la viande, laisse bien cuire, puis verse le coulis 10 minutes.', 'Cuis les pâtes et mélange.'], ['eco']],
  chili: ['Chili express', 'repas', 25, { boeuf: 125, haricotsrouges: 120, coulis: 150, oignon: 50, riz: 45 }, ['Lance le riz. Fais revenir l’oignon et la viande.', 'Ajoute les haricots, le coulis et un peu de cumin.', 'Laisse mijoter 15 minutes.'], ['eco']],
  steakpdt: ['Steak, pommes de terre, haricots verts', 'repas', 25, { boeuf: 125, pdt: 250, haricotsverts: 200, huile: 10 }, ['Cuis les pommes de terre 20 minutes à l’eau.', 'Cuis les haricots verts 10 minutes à l’eau.', 'Poêle le steak haché jusqu’à ce qu’il soit bien cuit au centre.'], []],
  saumonquinoa: ['Saumon, quinoa, brocoli', 'repas', 20, { saumon: 130, quinoa: 60, brocoli: 200, citron: 20 }, ['Cuis le quinoa 12 minutes, et le brocoli 8 minutes.', 'Poêle le saumon 4 à 5 minutes de chaque côté.', 'Sers avec du citron.'], []],
  cabillaudpdt: ['Cabillaud au four, pommes de terre', 'repas', 35, { cabillaud: 160, pdt: 250, tomate: 240, huile: 10, citron: 20 }, ['Coupe les pommes de terre fines et enfourne-les 15 minutes à 200 °C.', 'Ajoute les tomates, le poisson, l’huile et le citron.', 'Remets 15 minutes au four.'], []],
  patesthon: ['Pâtes au thon et tomate', 'repas', 15, { pates: 80, thon: 100, coulis: 150, oignon: 50 }, ['Lance la cuisson des pâtes.', 'Fais revenir l’oignon, puis verse le coulis.', 'Ajoute le thon et les pâtes, mélange.'], ['eco']],
  crevettesriz: ['Riz sauté aux crevettes', 'repas', 20, { crevettes: 130, riz: 60, petitspois: 80, carotte: 100, oeuf: 55, sauce: 15, huile: 5 }, ['Cuis le riz, puis égoutte-le.', 'Fais sauter la carotte et les petits pois 6 minutes.', 'Ajoute l’œuf battu, les crevettes, le riz et la sauce soja. Remue 3 minutes.'], []],
  sardinestartines: ['Tartines sardines et concombre', 'repas', 10, { pain: 100, sardines: 90, concombre: 150, citron: 20 }, ['Fais griller le pain.', 'Écrase les sardines avec le citron.', 'Étale, et sers avec le concombre.'], ['eco', 'froid']],
  omelette: ['Omelette, pommes de terre, salade', 'repas', 25, { oeuf: 165, pdt: 200, salade: 60, huile: 10 }, ['Cuis les pommes de terre en dés à la poêle, 15 minutes avec l’huile.', 'Verse les œufs battus et laisse prendre.', 'Sers avec la salade.'], ['eco']],
  shakshuka: ['Œufs à la tomate et aux poivrons', 'repas', 25, { oeuf: 110, coulis: 200, poivron: 150, oignon: 50, pain: 70, huile: 10 }, ['Fais revenir l’oignon et le poivron 8 minutes avec l’huile.', 'Verse le coulis et un peu de cumin, laisse mijoter 5 minutes.', 'Casse les œufs dedans, couvre 6 minutes. Sers avec le pain.'], ['eco']],
  jambonpates: ['Pâtes jambon champignons', 'repas', 15, { pates: 80, jambon: 80, champignons: 150, creme: 40 }, ['Lance la cuisson des pâtes.', 'Fais dorer les champignons 8 minutes.', 'Ajoute le jambon, la crème et les pâtes.'], ['eco']],
  croque: ['Croque jambon et salade', 'repas', 12, { pain: 100, jambon: 40, emmental: 30, salade: 60, tomate: 120 }, ['Garnis le pain avec le jambon et le fromage.', 'Fais dorer 3 à 4 minutes de chaque côté à la poêle.', 'Sers avec la salade et la tomate.'], []],
  saladelentilles: ['Salade lentilles feta', 'repas', 10, { lentilles: 220, feta: 50, tomate: 120, concombre: 100, huile: 10 }, ['Rince les lentilles.', 'Coupe la tomate, le concombre et la feta.', 'Mélange avec l’huile et un filet de vinaigre.'], ['froid', 'eco']],
  dahl: ['Dahl de lentilles corail', 'repas', 25, { corail: 70, coco: 80, coulis: 100, oignon: 50, riz: 45 }, ['Lance le riz. Fais revenir l’oignon avec du curry.', 'Ajoute les lentilles, le coulis et deux verres d’eau, 15 minutes.', 'Termine avec le lait de coco.'], ['eco']],
  couscouslegumes: ['Semoule, pois chiches, légumes', 'repas', 25, { semoule: 60, poischiches: 150, carotte: 100, courgette: 200, coulis: 100, huile: 10 }, ['Fais revenir la carotte et la courgette 8 minutes avec l’huile.', 'Ajoute les pois chiches, le coulis et un verre d’eau, 12 minutes.', 'Prépare la semoule et sers.'], ['eco']],
  tofusaute: ['Tofu sauté, riz, légumes', 'repas', 20, { tofu: 150, riz: 60, brocoli: 150, carotte: 100, sauce: 15, huile: 10 }, ['Lance le riz.', 'Fais dorer le tofu en dés 6 minutes avec l’huile, puis réserve-le.', 'Fais sauter les légumes 8 minutes, puis remets le tofu et la sauce soja.'], []],
  quinoabowl: ['Bol quinoa, pois chiches, avocat', 'repas', 20, { quinoa: 60, poischiches: 130, avocat: 70, tomate: 120, pousses: 40, citron: 20 }, ['Cuis le quinoa 12 minutes, puis laisse-le tiédir.', 'Coupe la tomate et l’avocat.', 'Mélange tout avec le citron.'], []],
  wraphoumous: ['Wraps houmous crudités', 'repas', 10, { tortilla: 120, houmous: 60, carotte: 100, concombre: 100, pousses: 30 }, ['Étale le houmous sur les galettes.', 'Ajoute la carotte râpée, le concombre et les pousses.', 'Roule bien serré.'], ['froid']],
  mozzapates: ['Salade de pâtes tomate mozzarella', 'repas', 15, { pates: 80, tomate: 240, mozza: 70, pousses: 40, huile: 5 }, ['Cuis les pâtes, puis passe-les sous l’eau froide.', 'Coupe les tomates et la mozzarella.', 'Mélange avec les pousses et l’huile.'], []],
  pommeamandes: ['Pomme et amandes', 'gouter', 1, { pomme: 150, amandes: 20 }, ['Lave la pomme.', 'Croque, avec les amandes à côté.'], ['froid']],
  fromagemiel: ['Fromage blanc et framboises', 'gouter', 2, { fromageblanc: 200, framboises: 80, miel: 10 }, ['Verse le fromage blanc.', 'Ajoute les framboises et le miel.'], ['froid']],
  tartinechoco: ['Pain et chocolat noir', 'gouter', 1, { pain: 40, chocolat: 15 }, ['Coupe une tranche de pain.', 'Ajoute deux carrés de chocolat.'], ['froid', 'eco']],
  smoothie: ['Smoothie banane avoine', 'gouter', 5, { banane: 120, soja: 250, avoine: 20 }, ['Mets tout dans un mixeur.', 'Mixe une minute et bois frais.'], ['froid']],
  batonnets: ['Bâtonnets de carotte et houmous', 'gouter', 5, { carotte: 150, houmous: 50 }, ['Coupe les carottes en bâtonnets.', 'Trempe dans le houmous.'], ['froid']],
  oeufsdurs: ['Œuf dur et tomate', 'gouter', 11, { oeuf: 55, tomate: 120, pain: 30 }, ['Cuis l’œuf 10 minutes à l’eau bouillante.', 'Sers avec la tomate et le pain.'], ['eco']],
};
export const PLATS = Object.entries(P).map(([id, [nom, moment, minutes, ing, etapes, atouts]]) => {
  let kcal = 0, protein = 0, grams = 0;
  const contient = new Set();
  for (const [k, g] of Object.entries(ing)) { const i = INGREDIENTS[k]; kcal += i.kcal * g / 100; protein += i.prot * g / 100; grams += g; i.contient.forEach(c => contient.add(c)); }
  return { id, nom, moment, minutes, ing, etapes, atouts, kcal: Math.round(kcal), protein: Math.round(protein), grams, contient: [...contient] };
});
export const platDe = id => PLATS.find(p => p.id === id);

export function quantite(k, g) {
  const u = INGREDIENTS[k].unite;
  if (!Array.isArray(u)) return `${Math.round(g / 5) * 5} ${u || 'g'}`;
  const n = Math.max(0.25, Math.round(g / u[0] * 4) / 4), whole = Math.floor(n), part = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[n - whole] || '';
  return `${whole || ''}${part}${u[1] ? ` ${n >= 2 ? u[2] : u[1]}` : ''}`;
}
/** Au magasin, on n'achète pas une demi-tomate. */
export const achat = (k, g) => { const u = INGREDIENTS[k].unite; return Array.isArray(u) ? quantite(k, Math.ceil(g / u[0] - 0.01) * u[0]) : `${Math.ceil(g / 10) * 10} ${u || 'g'}`; };

const ENTIERS = ['oeuf', 'tortilla'];
/** Le plat pour une part plus petite ou plus grande : quantités, calories et protéines recalculées. */
export function part(p, f) {
  const ing = Object.fromEntries(Object.entries(p.ing).map(([k, g]) => { const u = INGREDIENTS[k].unite; return [k, ENTIERS.includes(k) ? Math.max(1, Math.round(g * f / u[0])) * u[0] : g * f]; }));
  let kcal = 0, protein = 0, grams = 0;
  for (const [k, g] of Object.entries(ing)) { kcal += INGREDIENTS[k].kcal * g / 100; protein += INGREDIENTS[k].prot * g / 100; grams += g; }
  return { ...p, f, ing, kcal: Math.round(kcal), protein: Math.round(protein), grams: Math.round(grams) };
}
const PART = { matin: [0.25, 250], repas: [0.33, 380], gouter: [0.1, 130] };
const VERT = new Set(Object.keys(INGREDIENTS).filter(k => INGREDIENTS[k].kcal < 60 && [FL, SU].includes(INGREDIENTS[k].rayon)));
const hasard = text => { let x = 7; for (const c of text) x = (x * 31 + c.charCodeAt(0)) % 9973; return x / 9973; };
/** Ce que chaque but favorise : protéines, légumes (ça cale) ou plats denses (faciles à manger en quantité). */
const GOUT = { perdre: { prot: 2, vert: 1.1, dense: -0.35 }, recomp: { prot: 3.2, vert: 0.5, dense: 0 }, muscle: { prot: 3.6, vert: 0, dense: 0.15 }, masse: { prot: 1.2, vert: -0.3, dense: 0.8 }, forme: { prot: 0.8, vert: 0.4, dense: 0 } };
/** Plats pour ce moment, à la bonne taille de part, du plus adapté au moins adapté. Un peu de changement chaque jour. */
export function idees({ moment, but = 'forme', sans = [], cible = null, reste = null, jour = '' }) {
  const [share, mini] = PART[moment], g = GOUT[but];
  const vise = cible ? Math.max(mini, reste === null ? cible * share : Math.min(cible * share, reste)) : null;
  return PLATS.filter(p => p.moment === moment && !p.contient.some(c => sans.includes(c))).map(p => {
    const f = vise ? Math.min(1.75, Math.max(0.75, Math.round(vise / p.kcal * 4) / 4)) : 1, q = part(p, f);
    const vert = Object.entries(p.ing).reduce((t, [k, v]) => t + (VERT.has(k) ? v : 0), 0) / p.grams;
    const note = p.protein * 4 / p.kcal * g.prot + vert * g.vert + Math.min(2, p.kcal / p.grams) * g.dense - (vise ? Math.abs(q.kcal - vise) / vise : 0) + hasard(jour + p.id) * 0.3;
    return { q, note };
  }).sort((a, b) => b.note - a.note).map(x => x.q);
}
/** Additionne les ingrédients des plats choisis : ta part, et une part normale pour les autres. */
export function totaux(plats) {
  const t = {};
  for (const [id, { n, f }] of Object.entries(plats)) { const p = platDe(id); if (!p) continue; const mine = part(p, f).ing; for (const [k, g] of Object.entries(p.ing)) t[k] = (t[k] || 0) + mine[k] + g * (n - 1); }
  return t;
}
