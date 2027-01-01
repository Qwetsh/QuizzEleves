/* ROIS ABSOLUS & LUMIÈRES : DU SOLEIL AUX LUMIÈRES. À gauche, la lumière d'un seul : un soleil d'or à visage humain trône sur le toit de Versailles, ouvert comme une maison de poupée, et tout tourne autour de lui. Un rai d'or en part, traverse l'île et frappe le prisme de Newton ; il s'ouvre en sept couleurs, et chacune va allumer la lanterne d'un lieu des Lumières. */
import { creerIle, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, Voiles, Bassins } from './absolutisme_lumieres/base.js';
import * as P from './absolutisme_lumieres/plan.js';
import * as PA from './absolutisme_lumieres/palais.js';
import * as JA from './absolutisme_lumieres/jardin.js';
import * as TR from './absolutisme_lumieres/treteaux.js';
import * as NE from './absolutisme_lumieres/newton.js';
import * as CH from './absolutisme_lumieres/chantier.js';
import * as BA from './absolutisme_lumieres/ballon.js';
import * as LU from './absolutisme_lumieres/lumieres.js';
import * as DE from './absolutisme_lumieres/dehors.js';
import * as FR from './absolutisme_lumieres/front.js';
import * as VI from './absolutisme_lumieres/vie.js';
export default { id: 'absolutisme_lumieres', nom: 'Rois absolus & Lumières', couleur: '#f0b429', async construire() {
  await respire(); const ile = await creerIle({ graine: 71, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, lianes: .4, racines: .5, levre: .7, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#74ab3a', herbe2: '#9cc24a', foret: '#4f8a3a', terre: '#c08a58', roche: '#d2a878', roche2: '#7a5f8a', sable: '#f6dfae', dalle: '#f2dcb4', pave: '#d8c094', mousse: '#6fa044', cristal: '#ffd24a' } });
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(71); k.eclat = 1.35; const fins = sansOmbre(k), V = new Voiles(), B = new Bassins(), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } };
  await lieu(P.PALAIS, PA.facade); await lieu(P.PALAIS, PA.galerie, PA.bal); await lieu(P.PALAIS, PA.chambre, PA.lever); await lieu(P.PALAIS, PA.theatre, PA.ballet); await lieu(P.PALAIS, null, PA.gloire);
  await lieu(P.JARDIN, q => { JA.parterres(q, B); JA.eauxParterres(q, G); JA.echelleJardin(q); }, JA.jardiniers); await lieu(P.APOLLON, q => { JA.bassin(q, B); JA.cachette(q); }, q => JA.promenade(q, G));
  await lieu(P.MOLIERE, TR.treteaux, TR.comediens, TR.public1); await lieu(P.MOUSQ, TR.taverne, TR.lames, TR.battus);
  await lieu(P.NEWTON, q => { NE.pommier(q); NE.monture(q); }, NE.savants, NE.prisme, NE.manivelle); pose(NE.rais());
  await lieu(P.CHANTIER, q => { CH.fregate(q); CH.billot(q); CH.pavillon(q, V); }, CH.charpentiers, CH.barbier); await lieu([13.3, -8.2, H(13.3, -8.2), 0], CH.fleche);
  await lieu(P.BALLON, q => BA.estrade(q, G), BA.envol); await lieu(P.CAFE, LU.cafe, LU.habitues); await lieu(P.MOZART, LU.salonRose, LU.concert); await lieu(P.ENCYCLO, LU.livre, LU.planches, LU.encyclopedistes);
  await lieu(P.CANAL, q => FR.canal(q, B), FR.gondole); await lieu(P.TULIPES, FR.champTulipes, FR.pesee); await lieu(P.MAGDEBOURG, FR.hemispheres, FR.attelages); await lieu(P.PATATES, DE.champ, DE.gardes); await lieu(P.FRANKLIN, DE.maisonnette, DE.orage);
  await respire(); VI.lanternes(k, ile); VI.flaneurs(k, ile); pose(VI.colombes()); await lieu([-17.8, -1.7, .1, .12], VI.carrosse, VI.panne);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), V.maille(), B.maille());
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 120, zone: (x, z) => z > 10 ? 1 : x > 0 ? .7 : .15, couleurs: ['#ffffff', '#ffd23a', '#e85a8a', '#7a6af0'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 18, s: [.1, .22], graine: 7 });
  await gazon(ile, { n: 2300, h: .21 });
  await respire(); aura(ile, this.couleur); const d = debris(ile, { n: 8 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  versailles: { cible: [-8.2, 3.0, -6.2], dist: 15, az: 0, el: 14 }, apollon: { cible: [-8.2, .9, 7.2], dist: 12.5, az: 0, el: 22 }, moliere: { cible: [-15.2, 1.4, 6.0], dist: 9.5, az: 6, el: 13 }, tulipes: { cible: [-1.5, .9, 8.6], dist: 11, az: 0, el: 19 },
  newton: { cible: [2.6, 3.4, -6.0], dist: 13.5, az: 14, el: 11 }, chantier: { cible: [8.9, 1.7, -5.6], dist: 12, az: 12, el: 16 }, montgolfiere: { cible: [15.9, 4.6, -4.8], dist: 16.5, az: 0, el: 9 }, cafe: { cible: [4.0, .9, 5.4], dist: 12, az: 0, el: 24 }, encyclopedie: { cible: [9.9, 1.1, 6.2], dist: 12, az: 0, el: 24 }, patates: { cible: [16.8, 1.6, 3.9], dist: 11.5, az: 4, el: 20 }
};
