// Construit corrections-fautes.json et LISTE.md (aucune écriture en base).
// Usage : node scripts/fautes/construire.mjs <rows.json>   (rows.json : lignes avec accents rétablis)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const V = new Map(JSON.parse(readFileSync(process.argv[2], 'utf8')).V.map((r) => [r.id, r]));

const S = {
  lamantin: 'https://www.universalis.fr/encyclopedie/sireniens/',
  gow: 'https://en.wikipedia.org/wiki/Cover_system',
  sphinx: 'https://www.dc.com/characters/riddler',
  oumpah: 'https://en.wikipedia.org/wiki/Oumpah-pah',
  frantz: 'https://www.universalis.fr/encyclopedie/nicolas-frantz/',
  femmes: 'https://www.uci.org/article/uci-womens-worldtour-ferrand-prevot-a-prophet-in-her-own-land/3RiJWTiyxvqjJYK2punKwX',
  risotto: 'https://www.slate.fr/boire-manger/spaghetti-wars/recette-risotto-a-la-milanaise-al-salto-safran',
  goty: 'https://www.pcgamer.com/it-takes-two-wins-game-of-the-year-at-the-game-awards',
  fraiche: 'https://dictionnaire-academie.fr/annexes/rectifications-orthographe',
  lange: 'https://www.loc.gov/exhibitions/images-from-americas-library/about-this-exhibition/icons/dorothea-lange-migrant-mother/',
  ccp: 'https://news.arizona.edu/news/framing-legacies-center-creative-photography-turns-50',
  mep: 'https://www.universalis.fr/encyclopedie/maison-europeenne-de-la-photographie-paris/',
  boutan: 'https://en.wikipedia.org/wiki/Louis_Boutan',
  romer: 'https://observatoiredeparis.psl.eu/il-y-a-340-ans-romer-demontre.html',
  lacoste: 'https://tennisfame.com/hall-of-famers/inductees/rene-lacoste',
  atkins: 'https://www.nhm.ac.uk/discover/anna-atkins-cyanotypes-the-first-book-of-photographs',
  whatsapp: 'https://about.fb.com/news/2014/02/facebook-to-acquire-whatsapp/',
  huitre: 'https://www.dirm.sud-atlantique.developpement-durable.gouv.fr/IMG/pdf/2_5_l_ostreiculture.pdf',
};
// r(id, champs, { src, note }) ; un champ = nouveau texte complet, ou [cherché, remplacé] (une seule occurrence).
const L = []; let groupe = 'A';
const r = (id, champs, o = {}) => L.push({ id, champs, groupe, ...o });

r(11442, { rep_d: 'Le termite' });
r(11503, { e: ['un jeune femelle', 'une jeune femelle'] });
r(11513, { e: 'Le lamantin est un mammifère marin herbivore, parfois appelé vache marine, comme son cousin le dugong.' }, { src: S.lamantin, note: 'Lamantin et dugong sont deux animaux différents.' });
r(11579, { e: ['serties', 'sertis'] });
r(11609, { q: "Quelle abbaye normande, bâtie sur un îlot rocheux et couronnée d'une église gothique, est célèbre dans le monde entier ?" });
r(11613, { e: ['aux XIXe', 'au XIXe'] });
r(11617, { rep_b: 'Les thermes' });
r(11653, { rep_b: 'La pagode' });
r(11692, { q: 'À quel style architectural appartiennent la Casa Batlló et la Casa Milà, construites par Gaudí à Barcelone ?' });
r(11743, { rep_c: 'La CAO simple' });
r(12109, { q: ['antihhéros', 'antihéros'] });
r(12141, { q: ['armed', 'armé'] });
r(12242, { q: 'Quel super-vilain de Batman est obsédé par les énigmes ?' }, { src: S.sphinx, note: "Le Sphinx n'est pas un homme-plante." });
r(12341, { q: 'Quel personnage de BD amérindien René Goscinny et Albert Uderzo ont-ils créé avant Astérix ?', rep_d: 'Blueberry' }, { src: S.oumpah, note: 'B et D désignaient le même personnage.' });
r(12379, { q: 'Quel scénariste britannique a écrit Watchmen et V pour Vendetta ?' });
r(12946, { rep_c: 'Un critérium' });
r(12971, { q: 'Quel coureur luxembourgeois a remporté le Tour de France en 1927 et en 1928 ?', e: 'Nicolas Frantz a gagné le Tour de France deux fois de suite, en 1927 et en 1928.' }, { src: S.frantz, note: 'Deux victoires, pas quatre, et pas dans les années 1950.' });
r(12974, { rep_d: 'Un critérium' });
r(12990, { q: 'Quelle discipline, en plein essor, compte Jeannie Longo et Pauline Ferrand-Prévot parmi ses championnes ?' }, { src: S.femmes, note: "L'année 2022 est évitée : c'est la réponse de la question 12991." });
r(12996, { q: "En quelle année le Tour de France s'est-il joué pour huit secondes, lors du dernier contre-la-montre ?" });
r(13951, { q: 'Quelle épice donne sa couleur jaune au risotto à la milanaise ?' }, { src: S.risotto, note: 'Le jaune du curry vient du curcuma (réponse B) : il y avait deux bonnes réponses.' });
r(13955, { rep_c: 'La madeleine' });
r(13968, { q: 'Quel coquillage, élevé à Marennes-Oléron, se mange souvent cru ?' }, { src: S.huitre });
r(13987, { q: ['fruit séchée', 'fruit séché'] });
r(13993, { q: ['le traditionnel tarte', 'la traditionnelle tarte'] });
r(13999, { e: ['tourbée', 'tourée'] });
r(14012, { rep_c: 'La profiterole' });
r(14066, { q: 'Quelle herbe aromatique en brins fins accompagne souvent le saumon ?' });
r(14107, { rep_d: 'La bisque' });
r(14119, { rep_b: 'La harissa' });
r(14142, { rep_c: "L'onigiri" });
r(14148, { rep_a: 'La lentille' });
r(14163, { q: ['omelette soufflé ', 'omelette soufflée '] });
r(14167, { rep_a: 'La dame blanche' });
r(14934, { q: 'Quelle console portable de Nintendo possède deux écrans ?' });
r(15090, { q: "Quel jeu de plateforme et de puzzle scandinave, élu jeu de l'année 2021, fait coopérer deux joueurs ?" }, { src: S.goty });
r(15092, { q: "Quel jeu de tir à la troisième personne d'Epic Games a popularisé le système de couverture avec Marcus Fenix ?" }, { src: S.gow, note: "Le système existait déjà en 2003 (kill.switch) : « popularisé » plutôt qu'« introduit », comme dans l'explication." });
r(15140, { q: 'Quel jeu de tir à la première personne de Valve, humoristique, oppose deux équipes avec des classes colorées ?' });
r(15209, { q: "Quel jeu de puzzle et de réflexion coopératif à deux joueurs réunit un personnage de feu et un personnage d'eau dans un temple ?" });
r(15291, { rep_b: 'Frèche', e: 'Le féminin de « frais » est « fraîche » (« fraiche » est aussi accepté depuis 1990).' }, { src: S.fraiche, note: '« Fraiche » est une forme admise : elle ne peut pas être une mauvaise réponse.' });
r(15301, { rep_b: 'serrés' }, { note: "« serrés » est l'erreur classique, et l'explication dit déjà pourquoi c'est faux." });
r(15347, { rep_a: "C'est incompréhensible" });
r(15699, { q: 'Quel poète a publié le recueil « Odes et Ballades » ?' });
r(16159, { q: ['Quel intergouvernemental', 'Quel organisme intergouvernemental'] });
r(16204, { q: 'Quel logiciel de messagerie instantanée, racheté par Facebook, a dominé les années 2010 ?' }, { src: S.whatsapp });
r(16210, { e: ['des JE', 'des JO'] });
r(17058, { q: ['Mother, Migrant', 'Migrant Mother'] }, { src: S.lange });
r(17106, { q: 'Quel photographe brésilien a réalisé de vastes reportages en noir et blanc, dont « Genesis » ?' });
r(17143, { q: "Quelle botaniste britannique publia un recueil de cyanotypes d'algues, considéré comme un des premiers livres photo ?" }, { src: S.atkins });
r(17160, { rep_a: 'La solarisation' });
r(17179, { q: "Quel photographe américain documenta l'Ouest et cofonda le Center for Creative Photography ?" }, { src: S.ccp, note: "Cofondé en 1975 avec John Schaefer ; l'explication dit déjà « cofonda »." });
r(17187, { q: 'Quel lieu parisien, installé depuis 1996 dans un hôtel particulier du Marais, est consacré à la photographie ?' }, { src: S.mep, note: "La MEP n'est ni à Bry ni un musée national." });
r(17193, { rep_a: 'Sursaturée' });
r(17219, { q: 'Quel biologiste français fut un pionnier de la photographie sous-marine dès 1893 ?', e: 'Louis Boutan prit des photographies sous-marines dès 1893 à Banyuls-sur-Mer, bien avant Cousteau.' }, { src: S.boutan, note: "Boutan n'a pas travaillé avec Cousteau, né en 1910." });
r(17234, { e: ['photothhèque', 'photothèque'] });
r(17378, { q: "Quel astronome danois montra au XVIIe siècle, grâce aux satellites de Jupiter, que la vitesse de la lumière n'est pas infinie ?", e: 'En 1676, Ole Romer montra grâce aux satellites de Jupiter que la lumière met un certain temps à nous parvenir.' }, { src: S.romer, note: "Danois, pas italien. Il n'a pas calculé la vitesse lui-même." });
r(17404, { rep_b: "L'ionisation" });
r(17511, { e: ['séchées', 'séchés'] });
r(17522, { rep_d: 'Les graminées (Poacées)', e: ['gramainées', 'graminées'] });
r(17523, { rep_b: 'Les crucifères', rep_d: 'Les graminées' });
r(17560, { e: ['gramainée', 'graminée'] });
r(17581, { q: ['Quel épice très prisé ', 'Quelle épice très prisée '] });
r(17630, { e: ['gramainées', 'graminées'] });
r(17643, { q: 'Quelle plante méditerranéenne aromatique est typique de la garrigue ?' }, { note: "« épineuse » retiré : le thym n'a pas d'épines." });
r(19146, { rep_c: 'La triple couronne' });
r(19165, { e: ['concder', 'concéder'] });
r(19196, { q: 'Quel Français a remporté Wimbledon en 1925 et 1928, et donne son nom à un célèbre polo à crocodile ?' }, { src: S.lacoste, note: "En 1946, le vainqueur est Yvon Petra." });
r(19232, { e: ['descendant et puissant', 'descendante et puissante'] });
r(19310, { q: 'Le site de Bagan, parsemé de milliers de pagodes, se trouve dans quel pays ?' });
r(19381, { q: 'Dans quelle ville se trouvent la place Navone et la villa Borghèse ?', e: 'La place Navone et la villa Borghèse sont deux lieux célèbres de Rome.' }, { note: 'Cinq questions portent déjà sur le Colisée à Rome (11532, 17902, 19246, 19264, 19305) et une sur Trevi (19272) : autre sujet choisi, même réponse.' });
r(19407, { q: ['Dans quelle ville', 'Dans quel pays'] });

groupe = 'B';
r(11579, { q: 'Quel assemblage de morceaux de verre coloré orne les rosaces des cathédrales gothiques ?' }, { note: "Le vitrail n'est pas un matériau." });
r(12946, { q: 'De quel type de course fait partie Milan-San Remo, disputée en une seule journée ?' }, { note: 'La réponse « classique » était dans la question.' });
r(12974, { q: "En quoi consiste le prologue d'un grand tour ?" }, { note: 'Question mal construite.' });
r(14012, { q: 'Quel dessert français de forme allongée est fait de pâte à choux garnie de crème et glacée au chocolat ?' }, { note: 'La religieuse (réponse A) convenait aussi.' });
r(14148, { q: 'Quel légume vert à petites graines rondes, en gousse, se consomme frais, écossé ou en conserve ?' }, { note: 'La fève (réponse D) convenait aussi.' });
r(19232, { q: 'Comment appelle-t-on, au badminton, une frappe puissante dirigée du haut vers le bas ?' }, { note: 'La réponse « smash » était dans la question (« smashé »).' });

const NOM = { q: 'Question', rep_a: 'Réponse A', rep_b: 'Réponse B', rep_c: 'Réponse C', rep_d: 'Réponse D', e: 'Explication' };
const out = [], pb = [];
for (const x of L) {
  const row = V.get(x.id), champs = {};
  if (!row) { pb.push(`${x.id} absente`); continue; }
  for (const [c, v] of Object.entries(x.champs)) {
    let nouveau = v;
    if (Array.isArray(v)) {
      if (row[c].split(v[0]).length !== 2) { pb.push(`${x.id} ${c} : « ${v[0]} » introuvable ou multiple`); continue; }
      nouveau = row[c].replace(v[0], v[1]);
    }
    if (nouveau === row[c]) pb.push(`${x.id} ${c} : identique`);
    if (row[`${c}_en`]) pb.push(`${x.id} ${c} : texte anglais à revoir`);
    champs[c] = { ancien: row[c], nouveau };
  }
  const f = { ...row, ...Object.fromEntries(Object.entries(champs).map(([c, y]) => [c, y.nouveau])) };
  const reps = ['rep_a', 'rep_b', 'rep_c', 'rep_d'].map((k) => f[k].toLowerCase());
  if (new Set(reps).size !== 4) pb.push(`${x.id} : réponses en double`);
  if (x.groupe === 'A' && 'q' in champs && f.q.toLowerCase().includes(reps[f.correcte - 1].replace(/^(l'|le |la |les |un |une )/, ''))) pb.push(`${x.id} : réponse dans la question`);
  out.push({ id: x.id, subject: row.subject, groupe: x.groupe, champs, bonne: `${'ABCD'[f.correcte - 1]} (${f[`rep_${'abcd'[f.correcte - 1]}`]})`, ...(x.note && { note: x.note }), ...(x.src && { source: x.src }) });
}
writeFileSync(join(here, 'corrections-fautes.json'), JSON.stringify(out, null, 1) + '\n');
const bloc = (x) => [`### ${x.id} · ${x.subject}`, '', ...Object.entries(x.champs).flatMap(([c, y]) => [`- ${NOM[c]}`, `  - Ancien : ${y.ancien}`, `  - Nouveau : ${y.nouveau}`]), `- Bonne réponse, inchangée : ${x.bonne}`, ...(x.note ? [`- Raison : ${x.note}`] : []), ...(x.source ? [`- Source : ${x.source}`] : []), ''].join('\n');
const A = out.filter((x) => x.groupe === 'A'), B = out.filter((x) => x.groupe === 'B');
writeFileSync(join(here, 'LISTE.md'), `# Fautes des questions : ancien et nouveau texte\n\nLots A et B appliqués en base le 23/12/2026. « Ancien » est le texte une fois les accents rétablis.\nLes colonnes anglaises de ces questions sont vides : rien à traduire.\nLa lettre de la bonne réponse ne change jamais.\n\n## Lot A : les remarques de la relecture (${A.length} questions)\n\n${A.map(bloc).join('\n')}\n## Lot B : proposé en plus, au choix (${B.length} questions)\n\nCes défauts ont été vus sur les mêmes questions, mais ne figuraient pas dans la relecture.\n\n${B.map(bloc).join('\n')}`);
console.log(`A ${A.length}, B ${B.length}`, pb.length ? pb : 'aucun problème');
