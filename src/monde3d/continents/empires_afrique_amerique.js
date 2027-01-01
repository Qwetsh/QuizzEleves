/* EMPIRES D'AFRIQUE ET D'AMÉRIQUE : DEUX RIVES D'UN MÊME OCÉAN. À gauche la terre rouge, à droite la pierre claire et le jade, et chaque lieu a son écho de l'autre côté de l'eau : la mosquée de terre et la pyramide au serpent de lumière, l'enceinte du Grand Zimbabwe et les terrasses de Machu Picchu, l'église creusée de Lalibela et la ville flottante de Tenochtitlan, l'or contre le sel et les fèves de cacao, la reine de bronze et la tête olmèque, la kora du griot et la flûte qui lui répond. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, sansOmbre, troupe } from './empires_afrique_amerique/base.js';
import * as P from './empires_afrique_amerique/plan.js';
import * as MO from './empires_afrique_amerique/mosquee.js';
import * as ZI from './empires_afrique_amerique/zimbabwe.js';
import * as LA from './empires_afrique_amerique/lalibela.js';
import * as SE from './empires_afrique_amerique/sel.js';
import * as BE from './empires_afrique_amerique/benin.js';
import * as GR from './empires_afrique_amerique/griot.js';
import * as ME from './empires_afrique_amerique/mer.js';
import * as PY from './empires_afrique_amerique/pyramide.js';
import * as BA from './empires_afrique_amerique/balle.js';
import * as AN from './empires_afrique_amerique/andes.js';
import * as TE from './empires_afrique_amerique/tenochtitlan.js';
import * as CA from './empires_afrique_amerique/cacao.js';
import * as OL from './empires_afrique_amerique/olmeque.js';
import * as JE from './empires_afrique_amerique/jeux.js';
import * as TI from './empires_afrique_amerique/tisserands.js';
import * as VI from './empires_afrique_amerique/vie.js';
export default { id: 'empires_afrique_amerique', nom: 'Empires d’Afrique et d’Amérique', couleur: '#18b7ae', async construire() {
  await respire(); const ile = await creerIle({ graine: 71, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#7fb13e', herbe2: '#b9bb4e', foret: '#4f9440', terre: '#cf6f42', roche: '#c9744e', roche2: '#8e3f34', sable: '#f4d28a', neige: '#eef4fc', dalle: '#efdcb0', pave: '#dcb98a', mousse: '#8aa84a', cristal: '#3fe0d0' }, rivieres: [{ pts: P.MER, largeur: P.LMER, creux: .95 }], lacs: [P.LAC] });
  const pt = ile.route.point; ile.route.point = t => { const p = pt(t); p.y = Math.max(p.y, P.hauteurPont(p.x)); return p; }; // la route passe sur le pont
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(71); k.eclat = 1.3; const fins = sansOmbre(k), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async ([x, z, ry = 0], y, fixe, ...anime) => { const Y = y ?? H(x, z); await respire(); if (fixe) k.dans(x, Y, z, ry, 1, () => fixe(k)); for (const f of anime) { await respire(); k.dans(x, Y, z, ry, 1, () => pose(f(k))); } };
  /* l'Afrique */
  await lieu(P.MOSQUEE, null, MO.mosquee, MO.macons); await lieu(P.BOUE, null, MO.fosse, MO.porteurs); await lieu(P.ECOLE, null, MO.ecole, MO.lecture);
  await lieu(P.ZIMBABWE, null, ZI.enceinte, ZI.batisseurs); await lieu(P.SEL, null, SE.marche, SE.peseurs);
  const yL = H(P.LALIBELA[0], P.LALIBELA[1]); await lieu(P.LALIBELA, yL, q => LA.eglise(q, ile, yL), LA.procession);
  await lieu(P.BENIN, null, q => { BE.fonderie(q); BE.fumeeFour(q, G); }, BE.flammes, BE.bronziers); await lieu(P.GRIOT, null, GR.baobab, GR.conte);
  /* la mer entre les deux */
  await respire(); ME.pont(k); await lieu(P.FLUTE, null, ME.rocher, ME.flute); pose(ME.bateaux()); pose(ME.hippo()); pose(ME.notes(H));
  /* l'Amérique */
  await lieu(P.PYRAMIDE, null, q => { PY.pyramide(q); PY.dormeur(q); PY.encens(q, G); }, PY.serpent, PY.foule); await lieu(P.BALLE, null, BA.terrain, BA.partie);
  await respire(); const yA = .14; AN.montagne(k, ile); await respire(); AN.terrasses(k, yA); AN.pontCorde(k, yA); pose(AN.lamas(yA)); pose(AN.chasqui()); pose(AN.condor());
  await lieu(P.TENO, 0, TE.ville, TE.braseros, TE.place); await respire(); TE.chinampas(k); TE.jardinier(k); await lieu([6.75, 2.75, 0], -.1, TE.rocherAigle, TE.aigle); pose(TE.canots());
  await lieu(P.CACAO, null, CA.etal, CA.foyer, CA.chocolatiers); await lieu(P.OLMEQUE, null, q => { OL.tete(q); OL.cordes(q); }, OL.tireurs);
  await lieu(P.AWALE, null, JE.awale, JE.joueurs); await lieu(P.PLUMES, null, JE.coiffe, JE.plumassiers);
  await lieu(P.KENTE, null, TI.kente, TI.tisserand); await lieu(P.METIER, null, TI.metier, TI.tisseuse);
  await respire(); VI.betail(k, ile); pose(VI.vol());
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 90, zone: (x, z) => x > 2 ? .8 : .22, couleurs: ['#ff5f9e', '#ffd23a', '#ff8a2a', '#d4382a', '#8a4fd0'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 18, s: [.1, .26], graine: 7 });
  await gazon(ile, { n: 1500, h: .25 });
  await respire(); eaux(ile, { couleur: '#18c2c8', fond: '#0a6f92', berges: false }); berges(ile, { galets: .3, roseaux: .16 });
  aura(ile, this.couleur); const d = debris(ile, { n: 5 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  mosquee: { cible: [-8.0, 2.3, -5.0], dist: 15, az: 0, el: 17 }, pyramide: { cible: [7.2, 2.0, -6.0], dist: 15, az: 0, el: 18 }, andes: { cible: [16.4, 2.9, -6.2], dist: 14.5, az: 0, el: 18 }, tenochtitlan: { cible: [11.0, .6, 5.2], dist: 13.5, az: 0, el: 27 },
  lalibela: { cible: [-12.0, -.7, 9.0], dist: 10, az: 0, el: 26 }, zimbabwe: { cible: [-16.5, 1.0, -4.4], dist: 12, az: 0, el: 24 }, sel: { cible: [-17.0, .9, 4.9], dist: 8.5, az: 0, el: 18 }, oceans: { cible: [0, .6, 5.0], dist: 14.5, az: 0, el: 24 },
  bronzes: { cible: [-7.6, .9, 5.6], dist: 8, az: -16, el: 18 }, cacao: { cible: [4.9, .8, 9.7], dist: 8, az: 0, el: 18 }
};
