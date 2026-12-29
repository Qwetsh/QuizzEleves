/* CONTINENT « RELIGIONS ET MYTHOLOGIES » : le jardin des récits. Les grands mythes du monde, chacun dans son décor, plus grands que nature,
   et un vallon où cinq lieux de culte partagent le même jardin. Le plan est dans religions_mythologies/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles, etincelles } from '../socle/index.js';
import { Kit, Bassins, ici, groupeA } from './religions_mythologies/outils.js';
import { OLYMPE, FORGE, ARBRE, LABY, ENFERS, CHIEN, MER, CULTES, TROIE, POMMES, TORII, ELEPHANT, BALANCE, PLUMES, STYX, EXUTOIRE, SOURCE, PEGASE, PLATS, CHEMINS, relief, sol } from './religions_mythologies/plan.js';
import { massif, paroi, escalier, forge, automate, sallePalais, trones, nuages, aigle } from './religions_mythologies/olympe.js';
import { troncMonde, racines, couronne, mondes, bifrost, ecureuil } from './religions_mythologies/arbre.js';
import { labyrinthe, porteCretoise, minotaure, ariane, thesee } from './religions_mythologies/labyrinthe.js';
import { navire, ilot, sirenes, notes, tourbillon, poseidon, jets, dauphin } from './religions_mythologies/mer.js';
import { caverne, grille, asphodeles, ponton, barque, cerbere, gamelles } from './religions_mythologies/enfers.js';
import { socles, lieu, jardin } from './religions_mythologies/cultes.js';
import { source, pegase, charSoleil, porteTroie, chevalBois, hesperides, portiques, elephantPierre, bassinLotus, pylone, balance, chat, papyrus, serpentPlumes } from './religions_mythologies/petits.js';
import { reserves, plantes, lavandes, pergola, muret, ruines, promeneurs } from './religions_mythologies/vie.js';
import { respire } from '../socle/respire.js';
const { PI } = Math;
export default { id: 'religions_mythologies', nom: 'Religions et mythologies', couleur: '#ff7a59', async construire() {
  await respire(); const ile = await creerIle({ graine: 97, bosses: 0, amplitude: -2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#7f9c4c', herbe2: '#b9b25c', foret: '#7a5a52', terre: '#8a5870', roche: '#e3aa9c', roche2: '#7a5290', sable: '#f0cfae', dalle: '#f1e2d0', pave: '#dcc3a4', mousse: '#8a9c50', cristal: '#ffb08a' },
    lacs: [{ x: MER[0], z: MER[1], rx: 5.0, rz: 4.0, y: 0, creux: 1.1 }], rivieres: [{ pts: EXUTOIRE, largeur: 3, creux: .9 }, { pts: STYX, largeur: 1.9, creux: .8 }, { pts: SOURCE, largeur: 1.0, creux: .5, chute: false }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(17), B = new Bassins(); k.eclat = 1.35;
  /* --- l'Olympe --- */
  await massif(k);
  ici(k, OLYMPE, paroi);
  await escalier(k);
  ici(k, FORGE, forge);
  ici(k, OLYMPE, sallePalais);
  ici(k, OLYMPE, trones);
  await respire(); const nu = nuages(), ai = aigle(), au = automate(); await respire(); au.groupe.position.set(FORGE[0] - .32, FORGE[2], FORGE[1] - .75); au.groupe.rotation.y = .2;
  G.add(...nu.groupes, ai.groupe, au.groupe);
  /* --- l'arbre-monde --- */
  ici(k, ARBRE, troncMonde);
  ici(k, ARBRE, racines);
  ici(k, ARBRE, couronne);
  ici(k, ARBRE, bifrost);
  await respire(); const mo = mondes(), ec = ecureuil(), ga = groupeA(ARBRE); ga.add(...mo.groupes, ec.groupe); G.add(ga);
  /* --- le labyrinthe --- */
  const fil = ici(k, LABY, labyrinthe);
  ici(k, LABY, porteCretoise);
  ici(k, LABY, minotaure);
  ici(k, LABY, ariane);
  const th = ici(k, LABY, q => thesee(q, fil)); G.add(th.groupe);
  /* --- la mer d'Ulysse --- */
  const M = [MER[0], MER[1], 0], ILE = [MER[0] + 3.2, MER[1] + .1, 0], NEPTUNE = [MER[0] - 3.15, MER[1] - 1.35, 0];
  ici(k, ILE, ilot);
  ici(k, ILE, sirenes);
  ici(k, NEPTUNE, poseidon);
  ici(k, NEPTUNE, jets);
  await respire(); const nv = navire(), no = notes(), tb = tourbillon(), da = dauphin(); await respire(); nv.groupe.position.set(M[0] - .45, 0, M[1] - .1); nv.groupe.rotation.y = .1; nv.groupe.scale.setScalar(.95); no.groupe.position.set(ILE[0], 0, ILE[1]); await respire(); tb.groupe.position.set(M[0] - 2.75, 0, M[1] + 1.45); await respire(); da.groupe.position.set(M[0] + 1.0, 0, M[1] + 2.35); da.groupe.rotation.y = -.25;
  await respire(); G.add(nv.groupe, no.groupe, tb.groupe, da.groupe);
  /* --- le passage des Enfers --- */
  ici(k, ENFERS, caverne);
  ici(k, ENFERS, grille);
  ici(k, [-15.25, -3.95, .02, 0], ponton);
  await respire(); ici(k, [CHIEN[0] + .55, CHIEN[1] + 1.55, CHIEN[2], -.15], gamelles);
  await respire(); await asphodeles(k, [[-18.8, -5.9, .1], [-18.2, -6.1, .1], [-19.2, -6.6, .1], [-16.3, -5.75, .05], [-13.4, -5.95, .1], [-16.9, -3.5, .05], [-17.9, -3.45, .05], [-13.7, -3.75, .05], [-18.8, -3.3, .05]]);
  await respire(); const ba = barque(), ce = cerbere(), gb = groupeA([-16.7, -4.72, -.13, .03]), gc = groupeA(CHIEN); gb.add(ba.groupe); gc.add(ce.groupe); G.add(gb, gc);
  /* --- le vallon des lieux de culte --- */
  ici(k, CULTES, socles, 1.08);
  ici(k, CULTES, q => lieu(q, 0), 1.08);
  ici(k, CULTES, q => lieu(q, 1), 1.08);
  ici(k, CULTES, q => lieu(q, 2), 1.08);
  ici(k, CULTES, q => lieu(q, 3), 1.08);
  ici(k, CULTES, q => lieu(q, 4), 1.08);
  ici(k, CULTES, q => jardin(q, B), 1.08);
  /* --- les petits récits --- */
  ici(k, PEGASE, q => source(q, B));
  ici(k, TROIE, porteTroie, .8);
  await respire(); ici(k, [TROIE[0] - 1.3, TROIE[1] + 1.5, TROIE[2], PI - .25], chevalBois, .92);
  ici(k, POMMES, hesperides);
  ici(k, TORII, portiques);
  ici(k, ELEPHANT, elephantPierre);
  ici(k, ELEPHANT, q => bassinLotus(q, B));
  ici(k, BALANCE, pylone);
  await respire(); ici(k, [BALANCE[0] + .75, BALANCE[1] + .95, BALANCE[2], .1], chat);
  await respire(); papyrus(k, BALANCE[0] - 1.45, BALANCE[1] + .3, 1, 2); await respire(); papyrus(k, BALANCE[0] + 1.55, BALANCE[1] - .3, .85, 3);
  ici(k, PLUMES, serpentPlumes);
  await respire(); const pe = pegase(), gp = groupeA([PEGASE[0] - .55, PEGASE[1] - .35, PEGASE[2] + .38, -.35]), cs = charSoleil(), gs = groupeA([4.6, -9.5, 9.6, .12]), bl = balance(), gl = groupeA([BALANCE[0], BALANCE[1] + .05, BALANCE[2] + 1.52, BALANCE[3]]); gp.add(pe.groupe); gs.add(cs.groupe); gs.scale.setScalar(.8); gl.add(bl.groupe); G.add(gp, gs, gl);
  /* --- la vie --- */
  await reserves(ile);
  await respire(); const PERG = [-13.75, 9.75, H(-13.75, 9.75), -.5]; ici(k, PERG, pergola, .82); ile.reserver(PERG[0], PERG[1], 1.3);
  await respire(); await muret(ile, k, [[-6.6, 12.55], [-4.2, 13.05], [-2.4, 12.75]], 4);
  await ruines(ile, k);
  await promeneurs(ile, k);
  G.add(k.groupe(), B.maille());
  await plantes(ile);
  await lavandes(ile);
  await respire(); fleurs(ile, { n: 320, couleurs: ['#ffffff', '#ffd06a', '#ff8a6a', '#c49af0'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 34, s: [.1, .28], graine: 7 });
  await respire(); lucioles(ile, { n: 40, couleur: '#ffd9a0', taille: .1, haut: 2.5 });
  await gazon(ile, { n: 9500, h: .26 });
  await respire(); eaux(ile, { couleur: '#7a6ae0', fond: '#35217e', ecume: '#ffeef4', berges: false });
  aura(ile, this.couleur);
  await respire(); etincelles(G, OLYMPE[0], OLYMPE[2] + 1.1, OLYMPE[1] + .35, { n: 16, couleur: '#ffc24a', taille: .07, monte: 1.9, rayon: .22 }); await respire(); etincelles(G, FORGE[0] + .4, FORGE[2] + .75, FORGE[1] - .85, { n: 9, couleur: '#ff9a3c', taille: .05, monte: .8, rayon: .25 });
  const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t) { d(t); nu.maj(t); ai.maj(t); au.maj(t); mo.maj(t); ec.maj(t); th.maj(t); nv.maj(t); no.maj(t); tb.maj(t); da.maj(t); ba.maj(t); ce.maj(t); pe.maj(t); cs.maj(t); bl.maj(t); }, vues: { olympe: { cible: [-5.5, 5.6, -6.6], dist: 22, az: 6, el: 22 }, arbre: { cible: [13, 5, -6], dist: 22, az: -4, el: 18 }, mer: { cible: [6.3, .8, 5.3], dist: 12, az: -6, el: 28 }, labyrinthe: { cible: [-4.15, .4, 8.4], dist: 11.5, az: 0, el: 42 }, vallon: { cible: [-14.1, 1, 5], dist: 11.5, az: 0, el: 28 } } };
} };
