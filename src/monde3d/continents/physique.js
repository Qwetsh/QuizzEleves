/* CONTINENT « PHYSIQUE » : un parc d'expériences géantes que l'on visite comme une fête foraine. Tout ce qui bouge suit une loi, avec la même pesanteur partout.
   Les lieux sont dans physique/*.js ; leurs places, les chemins, la rivière et le relief dans physique/plan.js. */
import { creerIle, eaux, aura, debris, lucioles, gazon } from '../socle/index.js';
import { Kit, Arcs, Bassins } from './physique/communs.js';
import { MARE, RIVIERE, PLATS, PONT, hauteurPont, relief, sol } from './physique/plan.js';
import { bobine, eclairs } from './physique/bobine.js';
import { voie, gare, wagon, course } from './physique/montagne.js';
import { prisme, lentille } from './physique/lumiere.js';
import { aimant, rondeBoussole } from './physique/aimant.js';
import { grue, palan, levier, fleau } from './physique/grue.js';
import { cadrePendule, pendule, tubeVide, chute, dominos, socleDominos } from './physique/mecanique.js';
import { archimede, flotteurs, ondes, vibreur } from './physique/eau.js';
import { circuit, lampe } from './physique/electricite.js';
import { paraboles, fronts } from './physique/sons.js';
import { moulin, eauDuCanal, roue, rotor, RAPPORT, poteaux, pont, passerelle, rochers } from './physique/moulin.js';
import { dallages, lampadaires, fete, cloture, visiteurs, reserves, plantations, ourlet } from './physique/abords.js';
import { respire } from '../socle/respire.js';
export default { id: 'physique', nom: 'Physique', couleur: '#2f6bff', async construire() {
  await respire(); const ile = await creerIle({ graine: 63, bosses: 0, profondeur: 11.5, palette: { herbe: '#3f8f2c', herbe2: '#86b93a', foret: '#3f5a2a', terre: '#8a5a3c', roche: '#8790ac', roche2: '#3d466c', sable: '#dcb98a', dalle: '#bd6a4a', pave: '#cfa67c', mousse: '#4f9a3c', cristal: '#5aa2ff' }, relief, sol, plats: PLATS, rivieres: [{ pts: RIVIERE, largeur: 1.35, creux: .6 }], lacs: [MARE] });
  await respire(); const H = ile.hauteur, G = ile.groupe, k = new Kit(63), A = new Arcs(), W = new Bassins();
  /* ---- ce qui ne bouge pas ---- */
  await dallages(k, H);
  bobine(k, H);
  await eclairs(A, k, H);
  await voie(k, H);
  await gare(k, H);
  prisme(k, H, G);
  aimant(k, H);
  grue(k, H);
  moulin(k, H);
  await eauDuCanal(k, W);
  await poteaux(k, H);
  await pont(k, ile);
  await passerelle(k, H);
  await rochers(k, H);
  await cadrePendule(k, H);
  await tubeVide(k, H);
  await socleDominos(k, ile);
  levier(k, H);
  archimede(k, H, W);
  ondes(k, H, W);
  lentille(k, H);
  circuit(k, H);
  paraboles(k, H);
  await lampadaires(k, H);
  await fete(k, H);
  await cloture(k, H);
  await visiteurs(k, H);
  await ourlet(k, ile);
  G.add(k.groupe(), A.maille(), W.maille());
  /* ---- ce qui bouge ---- */
  await respire(); const chariot = course(ile, wagon()), pa = palan(ile), fl = fleau(ile), pe = pendule(ile), ch = chute(ile), fo = flotteurs(ile), vi = vibreur(ile), la = lampe(ile), fr = fronts(ile), bo = rondeBoussole(ile), ro = roue(ile), dy = rotor(ile), dm = dominos(ile), d = debris(ile, { n: 7 });
  const point = ile.route.point; ile.route.point = t => { const p = point(t); if (Math.abs(p.x - PONT[0]) < 2) p.y = Math.max(p.y, hauteurPont(p.x)); return p; }; // la route passe sur le pont
  /* ---- ce qui pousse, l'eau et l'air ---- */
  await reserves(ile);
  await plantations(ile);
  await gazon(ile, { n: 13500, h: .27 });
  await respire(); eaux(ile, { couleur: '#2f9fe0', fond: '#124f9a' });
  aura(ile, '#2f6bff', { force: 1.1 });
  await respire(); lucioles(ile, { n: 36, couleur: '#a8d0ff', taille: .1 });
  return { ile, groupe: G, maj(t) { d(t); chariot(t); pa(t); fl(t); pe(t); ch(t); fo(t); vi(t); la(t); fr(t); bo(t); dm(t); ro.rotation.z = -t * .5; dy.rotation.z = -t * .5 * RAPPORT; },
    vues: { bobine: { cible: [.4, 5.7, -8], dist: 25, az: 10, el: 16 }, montagne: { cible: [11.2, 3.2, -6.4], dist: 18, az: -10, el: 18 }, prisme: { cible: [11, 1, 6.2], dist: 14.5, az: -6, el: 34 }, aimant: { cible: [-5.9, .9, 4.6], dist: 11.5, az: 14, el: 34 } } };
} };
