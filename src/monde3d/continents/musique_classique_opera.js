/* MUSIQUE CLASSIQUE ET OPÉRA : le soir de première, où tout peut arriver. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre, troupe } from './musique_classique_opera/base.js';
import * as P from './musique_classique_opera/plan.js';
import { socle, cage, cadre, cintres, coupole, aileGauche, aileDroite, loges, fosse, nervures, lustre, dosOpera } from './musique_classique_opera/opera.js';
import { decor, dragon, oiseleur, reine, verres, parterre, sonnerie, fantome, autresLoges, coulisses, vestiaire, fosseGens, machinistes } from './musique_classique_opera/scene.js';
import { murs, etage, mansarde, salon, poudre, perruqueFuit, pianoSuspendu, recital, grandeHarpe, chatHarpe, broderie, dosMaison } from './musique_classique_opera/salon.js';
import { rocs, sommet, eboulis, tuyauxBas, tuyauxHauts, buffet as buffetOrgue, console_, danse, roi, vapeur } from './musique_classique_opera/orgue.js';
import { gradinsO, violons1, violons2, altos, violoncelles, contrebasses, bois, cuivres, timbales, attente, chef, enfantChef } from './musique_classique_opera/orchestre.js';
import { rang, craquements, echarpe } from './musique_classique_opera/public.js';
import { plateau, quatuor, etoileB, cygneNoir, vexe, petits, rides, lune } from './musique_classique_opera/lac.js';
import { geant, cancan, pianoDroit, pierre, temoignage } from './musique_classique_opera/animaux.js';
import { canons, boum, buffet, duelGateau, barbier, figaro, walkyries, apprenti, balais, musee, virtuose, fumee } from './musique_classique_opera/gags.js';
import { partition, filet, citrouille, pantoufle } from './musique_classique_opera/bords.js';
import { arbres, orangers, massifs, lampes, bannieres } from './musique_classique_opera/vie.js';
import { respire } from '../socle/respire.js';
const VUES = {
  opera: { cible: [-10.9, 3.4, -6.5], dist: 15.5, az: 0, el: 14 }, hotel: { cible: [2.5, 2.7, -7.6], dist: 11, az: 0, el: 14 }, piano: { cible: [-.3, .9, -4.6], dist: 4.2, az: -20, el: 16 }, harpe: { cible: [-3, 2, -7], dist: 6.4, az: 0, el: 12 },
  orgue: { cible: [13, 3.7, -6.8], dist: 14.5, az: 0, el: 12 }, trolls: { cible: [12.4, 1, -5], dist: 6.6, az: 0, el: 13 }, orchestre: { cible: [-5.3, 1, 5.6], dist: 9.5, az: 0, el: 30 }, triangle: { cible: [-7.4, 1.2, 3.8], dist: 3.4, az: -14, el: 12 }, lac: { cible: [12.9, .6, 5.9], dist: 8.4, az: 20, el: 19 },
  carnaval: { cible: [-16, .9, 6], dist: 6, az: 8, el: 16 }, canons: { cible: [3.4, .6, 11.2], dist: 8.6, az: 0, el: 28 }, gateau: { cible: [2.3, .9, 6.2], dist: 4.4, az: 0, el: 16 }, barbier: { cible: [6.9, .7, 6.4], dist: 5.4, az: 0, el: 22 },
};
export default { id: 'musique_classique_opera', nom: 'Musique classique et opéra', couleur: '#ff9a6a', async construire() {
  await respire(); const ile = await creerIle({ graine: 47, bosses: 0, amplitude: 2.3, profondeur: 11.5, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#5c8a36', herbe2: '#8fae48', foret: '#3f4a2a', terre: '#a0704e', roche: '#a5877c', roche2: '#5a4058', sable: '#e2ba78', dalle: '#dcc7a4', pave: '#c9a274', mousse: '#6f8f42', cristal: '#ffb07a' }, rivieres: [{ pts: P.RUISSEAU, largeur: 1.0, creux: .4 }], lacs: [P.BASSIN] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(47); k.eclat = 1.35; await respire(); const fins = sansOmbre(k), vifs = []; k.anime = fins.anime = (g, maj) => { G.add(g); vifs.push(maj); };
  await respire(); await reserves(ile);
  /* --- l'opéra --- */
  await respire(); ici(k, P.OPERA, socle);
  await respire(); ici(k, P.OPERA, cage);
  await respire(); ici(k, P.OPERA, cadre);
  await respire(); ici(k, P.OPERA, cintres);
  await respire(); ici(k, P.OPERA, coupole);
  await respire(); ici(k, P.OPERA, aileGauche);
  await respire(); ici(k, P.OPERA, aileDroite);
  await respire(); ici(k, P.OPERA, loges);
  await respire(); ici(k, P.OPERA, fosse);
  await respire(); ici(k, P.OPERA, nervures);
  await respire(); ici(k, P.OPERA, lustre);
  await respire(); ici(k, P.OPERA, dosOpera);
  await respire(); ici(k, P.OPERA, decor);
  await respire(); ici(k, P.OPERA, dragon);
  await respire(); ici(k, P.OPERA, oiseleur);
  await respire(); ici(k, P.OPERA, reine);
  await respire(); ici(k, P.OPERA, verres);
  await respire(); ici(k, P.OPERA, parterre);
  await respire(); ici(k, P.OPERA, sonnerie);
  await respire(); ici(k, P.OPERA, fantome);
  await respire(); ici(k, P.OPERA, autresLoges);
  await respire(); ici(k, P.OPERA, coulisses);
  await respire(); ici(k, P.OPERA, vestiaire);
  await respire(); ici(k, P.OPERA, fosseGens);
  await respire(); ici(k, P.OPERA, machinistes);
  /* --- l'hôtel des compositeurs --- */
  await respire(); ici(k, P.SALON, murs);
  await respire(); ici(k, P.SALON, etage);
  await respire(); ici(k, P.SALON, mansarde);
  await respire(); ici(k, P.SALON, dosMaison);
  await respire(); ici(k, P.SALON, salon);
  await respire(); ici(k, P.SALON, poudre);
  await respire(); ici(k, P.SALON, perruqueFuit);
  await respire(); ici(k, P.SALON, pianoSuspendu);
  await respire(); ici(k, P.PIANO, recital);
  await respire(); ici(k, P.HARPE, grandeHarpe);
  await respire(); ici(k, P.HARPE, chatHarpe);
  await respire(); ici(k, P.BRODERIE, broderie);
  /* --- l'orgue-montagne --- */
  await respire(); ici(k, P.ORGUE, rocs);
  await respire(); ici(k, P.ORGUE, sommet);
  await respire(); ici(k, P.ORGUE, eboulis);
  await respire(); ici(k, P.ORGUE, tuyauxBas);
  await respire(); ici(k, P.ORGUE, tuyauxHauts);
  await respire(); ici(k, P.ORGUE, buffetOrgue);
  await respire(); ici(k, P.ORGUE, console_);
  await respire(); ici(k, P.ORGUE, danse);
  await respire(); ici(k, P.ORGUE, roi);
  await respire(); ici(k, P.ORGUE, vapeur);
  /* --- l'orchestre et son premier rang --- */
  await respire(); ici(k, P.ORCHESTRE, gradinsO);
  await respire(); ici(k, P.ORCHESTRE, violons1);
  await respire(); ici(k, P.ORCHESTRE, violons2);
  await respire(); ici(k, P.ORCHESTRE, altos);
  await respire(); ici(k, P.ORCHESTRE, violoncelles);
  await respire(); ici(k, P.ORCHESTRE, contrebasses);
  await respire(); ici(k, P.ORCHESTRE, bois);
  await respire(); ici(k, P.ORCHESTRE, cuivres);
  await respire(); ici(k, P.ORCHESTRE, timbales);
  await respire(); ici(k, P.ORCHESTRE, attente);
  await respire(); ici(k, P.ORCHESTRE, chef);
  await respire(); ici(k, P.ORCHESTRE, enfantChef);
  await respire(); ici(k, P.PUBLIC, rang);
  await respire(); ici(k, P.PUBLIC, craquements);
  /* --- le lac aux cygnes --- */
  await respire(); ici(k, P.LAC, plateau);
  await respire(); ici(k, P.LAC, quatuor);
  await respire(); ici(k, P.LAC, etoileB);
  await respire(); ici(k, P.LAC, cygneNoir);
  await respire(); ici(k, P.LAC, vexe);
  await respire(); ici(k, P.LAC, petits);
  await respire(); ici(k, P.LAC, rides);
  await respire(); ici(k, P.LUNE, lune);
  /* --- les animaux --- */
  await respire(); ici(k, P.CARNAVAL, geant);
  await respire(); ici(k, P.CARNAVAL, cancan);
  await respire(); ici(k, P.CARNAVAL, pianoDroit);
  await respire(); ici(k, P.PIERRE, pierre);
  await respire(); ici(k, P.PIERRE, temoignage);
  /* --- les petites scènes --- */
  await respire(); ici(k, P.CANONS, canons);
  await respire(); ici(k, P.CANONS, boum);
  await respire(); ici(k, P.BUFFET, buffet);
  await respire(); ici(k, P.BUFFET, duelGateau);
  await respire(); ici(k, P.BARBIER, barbier);
  await respire(); ici(k, P.BARBIER, figaro);
  await respire(); ici(k, P.WALKYRIES, walkyries);
  await respire(); ici(k, P.BALAIS, apprenti);
  await respire(); ici(k, P.BALAIS, balais);
  await respire(); ici(k, P.SINGE, musee);
  await respire(); ici(k, P.VIOLON, virtuose);
  await respire(); ici(k, P.VIOLON, fumee);
  /* --- les bords --- */
  await respire(); ici(k, P.CITROUILLE, citrouille);
  await respire(); ici(k, P.PANTOUFLE, pantoufle);
  await respire(); await filet(k, H, P.FILET);
  await respire(); echarpe(k, P.ECHARPE);
  await respire(); await partition(k, H);
  /* --- les jardins --- */
  await respire(); await lampes(k, H, P.zRoute);
  await respire(); await orangers(k, H);
  await respire(); await massifs(k, H);
  await respire(); await bannieres(k, H);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await respire(); arbres(ile);
  await respire(); fleurs(ile, { n: 300, couleurs: ['#ffffff', '#ff8a9a', '#ffd24a', '#ffb07a'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 30, s: [.1, .3], graine: 7 });
  await gazon(ile, { n: 8000, h: .26 });
  await respire(); eaux(ile, { couleur: '#2a4fa0', fond: '#141f58', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
/* Rien ne pousse sur les places, les tapis ni les chemins */
async function reserves(ile) {
  await respire(); for (const [p, r] of [[P.HARPE, 1.5], [P.PUBLIC, 1.6], [P.PIERRE, 1.7], [P.LUNE, 1.1], [P.CANONS, 1.6], [P.BUFFET, 1.4], [P.BARBIER, 1.8], [P.SINGE, 1.3], [P.VIOLON, 1.1], [P.CITROUILLE, 1.2], [P.PANTOUFLE, .8], [P.FILET, 1.5], [[-12.7, -1.4], .9], [[.6, 12.7], .9], [[2.2, 12.8], .9], [[3.9, 12.6], .9], [[5.5, 12.7], .9], [[7.2, 12.5], .9], [[8.8, 12], .9], [[10.4, 11.8], .9], [[-7.1, 12.6], .7]]) ile.reserver(p[0], p[1], r);
  await respire(); for (const [p, a, b] of [[P.OPERA, 6.4, 4.2], [P.SALON, 3.6, 2.8], [P.PIANO, 1.8, 1.7], [P.BRODERIE, 2.8, 1.6], [P.ORGUE, 4.6, 3.8], [P.ORCHESTRE, 5.5, 5.5], [P.LAC, 4.4, 3.2], [P.CARNAVAL, 2.8, 2], [P.WALKYRIES, 2.4, 1.4], [P.BALAIS, 1.9, 1.3]]) for (let x = -a; x <= a; x += 1.1) for (let z = -b; z <= b; z += 1.1) if ((x / a) ** 2 + (z / b) ** 2 < 1.05) ile.reserver(p[0] + x, p[1] + z, .8);
  await respire(); for (const { p, l } of P.CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
