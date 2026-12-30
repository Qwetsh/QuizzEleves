/* CONTES ET LIVRES JEUNESSE : un ogre dort sous son édredon, et sa courtepointe est le pays des histoires. */
import { creerIle, aura, debris } from '../socle/index.js';
import { Kit, ici, sansOmbre, troupe } from './livre_jeunesse/base.js';
import * as P from './livre_jeunesse/plan.js';
import { courtepointe, edredon } from './livre_jeunesse/couverture.js';
import { chevet, oreillers, mobilier } from './livre_jeunesse/lit.js';
import { ogre } from './livre_jeunesse/ogre.js';
import { haricot } from './livre_jeunesse/haricot.js';
import { epices } from './livre_jeunesse/epices.js';
import { loup } from './livre_jeunesse/loup.js';
import { maxi } from './livre_jeunesse/max.js';
import { ombre } from './livre_jeunesse/pan.js';
import { requin, sirene, croco } from './livre_jeunesse/mer.js';
import { flute, breme } from './livre_jeunesse/flute.js';
import { fifi, matilda, babar } from './livre_jeunesse/enfants.js';
import { the, chenille, cartes } from './livre_jeunesse/the.js';
import { potager, momotaro } from './livre_jeunesse/jardin.js';
import { isba, genie, anansi, pois } from './livre_jeunesse/monde.js';
import { pecheVolante, nils } from './livre_jeunesse/ciel.js';
import { flore } from './livre_jeunesse/flore.js';
import { respire } from '../socle/respire.js';
export default { id: 'livre_jeunesse', nom: 'Contes et livres jeunesse', couleur: '#ff9ac0', async construire() {
  await respire(); const ile = await creerIle({ graine: 23, bosses: 0, lianes: 0, levre: 0, filons: 0, racines: .3, amplitude: P.AMPLITUDE, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#9ad88c', herbe2: '#c4e89a', foret: '#7fc08a', terre: '#e0b48c', roche: '#e6b7ae', roche2: '#8d5f86', sable: '#6fc4f0', neige: '#fff', dalle: '#e8d0e0', pave: '#f0d3b0', mousse: '#ffc0d4', cristal: '#ffd67a' } });
  const G = ile.groupe, vifs = [], pose = r => { if (r?.groupe) G.add(r.groupe); if (r?.maj) vifs.push(r.maj); };
  await respire(); const k = new Kit(37); k.eclat = 1.35; const fins = sansOmbre(k), lieu = async (ou, f, s) => { await respire(); ici(k, ou, f, s); };
  await courtepointe(ile, k); edredon(ile, k);
  await lieu(P.LIT, chevet); oreillers(k); pose(mobilier(k)); await respire(); pose(ogre(k)); await lieu(P.HARICOT, q => pose(haricot(q)));
  for (const [ou, f, s] of [[P.EPICES, epices], [P.LOUP, loup], [P.MAX, maxi], [P.OMBRE, ombre], [P.REQUIN, requin], [P.SIRENE, sirene], [P.CROCO, croco], [P.FLUTE, flute], [P.BREME, breme], [P.FIFI, fifi], [P.MATILDA, matilda], [P.BABAR, babar], [P.THE, the], [P.CHENILLE, chenille], [P.ROSIER, cartes], [P.POTAGER, potager], [P.PECHE, momotaro], [P.ISBA, isba], [[P.GENIE[0], P.GENIE[1], .24 + P.bosse(P.GENIE[0] + .2, P.GENIE[1] + .8), 0], genie, .82], [P.ANANSI, anansi], [P.POIS, pois]]) await lieu(ou, q => pose(f(q)), s);
  await respire(); pose(pecheVolante(k)); pose(nils(k)); for (const p of P.PLATS) ile.reserver(p.x, p.z, p.r * .92); for (const [x, z] of [[-7.5, 3.1], [-6.5, 4.3], [-5.5, 5.3], [-4.3, 5.8]]) ile.reserver(x, z, .7); await respire(); flore(ile, k);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  aura(ile, this.couleur); const large = Object.create(ile, { bord: { value: a => { const p = ile.bord(a); return { ...p, x: p.x * 1.12, z: p.z * 1.17 }; } }, dedans: { value: (x, z) => ile.dedans(x, z) + .14 } }), d = debris(large, { n: 7 }); // au large : la courtepointe déborde de la falaise
  await respire(); troupe(G);
  const maj = t => { d(t); for (const f of vifs) f(t); }; maj(0);
  return { ile, groupe: G, maj, vues: VUES };
} };
const VUES = {
  ogre: { cible: [-7.5, 3, -6], dist: 17, az: 8, el: 16 }, mobile: { cible: [-7.8, 8, -6], dist: 9, az: 4, el: 6 }, poucet: { cible: [10.2, 2.4, -5.6], dist: 13, az: 6, el: 14 },
  haricot: { cible: [14.6, 7.6, -7], dist: 26, az: -4, el: 8 }, epices: { cible: [-15, 1.2, 4.6], dist: 11, az: -8, el: 20 }, maximonstres: { cible: [-8.3, 1.2, 8], dist: 10, az: -20, el: 20 }, mer: { cible: [1.8, .7, 9.4], dist: 12, az: 4, el: 24 }, the: { cible: [14.6, 1.1, 5.4], dist: 11.5, az: 8, el: 20 }, place: { cible: [4.8, 1.2, 3.0], dist: 11, az: 0, el: 18 }, potager: { cible: [11, .8, 8.6], dist: 8.5, az: 8, el: 24 }
};
