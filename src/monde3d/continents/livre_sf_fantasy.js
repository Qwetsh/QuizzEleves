/* FANTASY ET SCIENCE-FICTION, les romans : le bord du monde. Une tortue y porte un monde plat, un mur de glace le ferme au nord, l'herbe rouge des Martiens y pousse à l'est ; et le vent y sème les pages que les pompiers n'ont pas brûlées. */
import { creerIle, eaux, aura, debris, gazon, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre, troupe } from './livre_sf_fantasy/base.js';
import * as P from './livre_sf_fantasy/plan.js';
import { tortue, bagage } from './livre_sf_fantasy/tortue.js';
import { mur, barral } from './livre_sf_fantasy/mur.js';
import { trone } from './livre_sf_fantasy/trone.js';
import { ours } from './livre_sf_fantasy/ours.js';
import { tripodes } from './livre_sf_fantasy/tripodes.js';
import { baleine } from './livre_sf_fantasy/baleine.js';
import { sphinx } from './livre_sf_fantasy/sphinx.js';
import { pompiers, veillee } from './livre_sf_fantasy/pompiers.js';
import { horde, pages } from './livre_sf_fantasy/horde.js';
import { robot, moutons } from './livre_sf_fantasy/robots.js';
import { dragon } from './livre_sf_fantasy/dragon.js';
import { labo } from './livre_sf_fantasy/labo.js';
import { ministere } from './livre_sf_fantasy/ministere.js';
import { invisible } from './livre_sf_fantasy/invisible.js';
import { flore } from './livre_sf_fantasy/flore.js';
import { respire } from '../socle/respire.js';
export default { id: 'livre_sf_fantasy', nom: 'Fantasy et science-fiction', couleur: '#5f8dff', async construire() {
  await respire(); const ile = await creerIle({ graine: 47, bosses: 0, lianes: .5, amplitude: P.AMPLITUDE, profondeur: 11, plats: P.PLATS, lacs: [P.LAGUNE], rivieres: [{ largeur: 1.7, creux: .7, pts: P.DEVERSOIR }], relief: P.relief, sol: P.sol,
    palette: { herbe: '#2f7f9a', herbe2: '#63b5b0', foret: '#8f2f4c', terre: '#7a6684', roche: '#7177ad', roche2: '#40386e', sable: '#e6dcc8', neige: '#f2f8ff', dalle: '#aab4d6', pave: '#c9bddf', mousse: '#3f9aa0', cristal: '#8fe8ff' } });
  const G = ile.groupe, vifs = [], pose = r => { if (r?.groupe) G.add(r.groupe); if (r?.maj) vifs.push(r.maj); }; const libre0 = ile.libre; ile.libre = (x, z, r = .5) => P.sentier(x, z) > .4 + r * .5 && libre0(x, z, r);
  await respire(); const k = new Kit(31); k.eclat = 1.35; const fins = sansOmbre(k);
  const lieu = async (ou, f) => { await respire(); ici(k, ou, f); };
  pose(await mur(k, ile)); await lieu([-9.6, -7.2, ile.hauteur(-9.6, -7.2), .5], barral);
  await lieu(P.TRONE, q => pose(trone(q))); await lieu(P.OURS, q => pose(ours(q)));
  await lieu(P.TORTUE, q => pose(tortue(q))); await lieu(P.BAGAGE, q => pose(bagage(q)));
  await lieu(P.TRIPODES, q => pose(tripodes(q, (x, z) => { const X = P.TRIPODES[0] + x, Z = P.TRIPODES[1] + z; return ile.dedans(X, Z) < .06 ? null : ile.hauteur(X, Z) - P.TRIPODES[2]; })));
  await lieu(P.BALEINE, q => pose(baleine(q))); await lieu(P.SPHINX, q => pose(sphinx(q)));
  await lieu(P.POMPIERS, q => pose(pompiers(q))); await lieu(P.VEILLEE, q => pose(veillee(q))); await lieu(P.HORDE, q => pose(horde(q, (x, z) => ile.hauteur(P.HORDE[0] + x, P.HORDE[1] + z) - P.HORDE[2])));
  await lieu(P.ROBOT, q => pose(robot(q))); await lieu(P.MOUTONS, q => pose(moutons(q))); vifs.push(pages(G, ile.hauteur, P.POMPIERS[0] + 1.1, P.POMPIERS[1] + 1));
  await lieu(P.DRAGON, q => pose(dragon(q))); await lieu(P.LABO, q => pose(labo(q))); await lieu(P.MINISTERE, q => pose(ministere(q))); await lieu(P.INVISIBLE, q => pose(invisible(q)));
  for (const [ou, r] of RESERVES) ile.reserver(ou[0], ou[1], r);
  await respire(); eaux(ile, { couleur: '#2f9fd0', fond: '#123f86', berges: false });
  await respire(); flore(ile, (x, z, r) => ile.libre(x, z, r));
  cailloux(ile, { n: 46, s: [.12, .34] }); await gazon(ile, { n: 5200, h: .26 });
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  aura(ile, this.couleur); const d = debris(ile, { n: 7 });
  await respire(); troupe(G);
  const maj = t => { d(t); for (const f of vifs) f(t); }; maj(0);
  return { ile, groupe: G, maj, vues: VUES };
} };
const RESERVES = [[P.TORTUE, 4.7], [P.TRONE, 2.4], [P.OURS, 1.4], [P.BALEINE, 1.9], [P.TRIPODES, 4.2], [P.SPHINX, 2.6], [P.POMPIERS, 2.4], [P.VEILLEE, 1.7], [P.HORDE, 2.2], [P.ROBOT, 1.4], [P.MOUTONS, 2.0], [P.LABO, 1.9], [P.MINISTERE, 3.1], [P.BAGAGE, 1.1], [P.INVISIBLE, 1.6]];
const VUES = { tortue: { cible: [4.4, 5, -6.5], dist: 20, az: -8, el: 14 }, mur: { cible: [-14.4, 2.3, -5.0], dist: 13.5, az: 8, el: 14 }, tripodes: { cible: [15.4, 2.5, -6.4], dist: 15, az: -4, el: 12 }, baleine: { cible: [-5.0, 4.6, -5.6], dist: 18, az: 8, el: 8 },
  dragon: { cible: [-15.5, 1.0, 7.2], dist: 8, az: 14, el: 16 }, sphinx: { cible: [-9.4, 1.4, 7.0], dist: 9.5, az: 10, el: 14 }, pompiers: { cible: [-3.7, .8, 6.0], dist: 11, az: 6, el: 22 }, horde: { cible: [1.0, 1.2, 9.9], dist: 8, az: 12, el: 14 },
  robots: { cible: [6.1, 1.0, 8.9], dist: 10, az: 6, el: 18 }, ministere: { cible: [13.7, 1.1, 6.9], dist: 11.5, az: 0, el: 18 } };
