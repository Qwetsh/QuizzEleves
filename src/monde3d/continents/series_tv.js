/* CONTINENT « SÉRIES TÉLÉ » : une ville-studio de fin d'après-midi où chaque coin est le décor d'une série, avec l'envers du décor. Motifs dessinés pour le jeu : aucun acteur, logo ni costume repris.
   Le plan est dans series_tv/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles } from '../socle/index.js';
import { Kit, Voiles, Bassins, ici, sansOmbre } from './series_tv/outils.js';
import { IMMEUBLE, FONTAINE, PORTE, SCENARIO, SOUCOUPE, TRONE, VILLE, VOISINE, TABLE, EPEE, CANAPE, CABINE, SAS, BAQUET, BERCEAU, PLATEAU, LOGE, LINGE, BRANCARD, ENVERS, LAC, RUISSEAU, PLATS, relief, sol } from './series_tv/plan.js';
import * as imm from './series_tv/immeuble.js';
import * as app from './series_tv/appartements.js';
import * as sitcom from './series_tv/sitcoms.js';
import * as clins from './series_tv/clinsDoeil.js';
import * as tro from './series_tv/trone.js';
import * as por from './series_tv/porte.js';
import * as vil from './series_tv/ville.js';
import * as tab from './series_tv/table.js';
import * as per from './series_tv/perdus.js';
import * as sou from './series_tv/soucoupe.js';
import * as pla from './series_tv/plateau.js';
import * as pet from './series_tv/petits.js';
import * as vie from './series_tv/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'series_tv', nom: 'Séries télé', couleur: '#a855f7', async construire() {
  await respire(); const ile = await creerIle({ graine: 23, bosses: 0, amplitude: -2.3, profondeur: 11, plats: PLATS, relief, sol, palette: { herbe: '#76a84c', herbe2: '#b2b45a', foret: '#6f8f4e', terre: '#6d6480', roche: '#a287b4', roche2: '#594a86', sable: '#ffd9a0', neige: '#f3f7ff', dalle: '#f0c3b4', pave: '#d9b8b0', mousse: '#86a856', cristal: '#ff6fd0' }, lacs: [{ x: LAC[0], z: LAC[1], rx: 3.1, rz: 2.25, y: 0, creux: .9 }], rivieres: [{ pts: RUISSEAU, largeur: 1.5, creux: .6 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(17), V = new Voiles(), B = new Bassins(), M = []; k.eclat = 1.35; await respire(); k.fondre({ ardoise: 'pierre', terre: 'platre', os: 'lisse', chaume: 'tissu', ecorce: 'bois' }); await respire(); const fins = sansOmbre(k); await respire(); vie.reserves(ile);
  const mobile = (o, [x, z, y, ry = 0], dx = 0, dy = 0, dz = 0, r = 0) => { const c = Math.cos(ry), s = Math.sin(ry); o.groupe.position.add({ x: x + dx * c + dz * s, y: y + dy, z: z - dx * s + dz * c }); o.groupe.rotation.y += ry + r; G.add(o.groupe); M.push(o); return o; };
  /* --- l'immeuble --- */
  await respire(); ici(k, IMMEUBLE, imm.gros);
  await respire(); ici(k, IMMEUBLE, imm.tele);
  await respire(); ici(k, IMMEUBLE, q => app.piece6(q, 'friends', (a, z) => { app.colocs(a, z); sitcom.amis(a); }));
  await respire(); ici(k, IMMEUBLE, q => app.piece6(q, 'bigbang', (a, z) => { app.savants(a, z); sitcom.bigbang(a); }));
  await respire(); ici(k, IMMEUBLE, q => app.piece6(q, 'seinfeld', sitcom.seinfeld));
  await respire(); ici(k, IMMEUBLE, q => app.piece6(q, 'himym', sitcom.himym));
  await respire(); ici(k, IMMEUBLE, q => app.piece6(q, 'simpsons', (a, z) => { app.famille(a, z); sitcom.simpsons(a); }));
  await respire(); ici(k, IMMEUBLE, q => app.piece6(q, 'malcolm', sitcom.malcolm));
  await respire(); ici(k, IMMEUBLE, app.cage);
  await respire(); ici(k, IMMEUBLE, app.demenageurs);
  await respire(); { const [qx, qy] = app.PIECES.simpsons; await respire(); mobile(imm.programmes(), IMMEUBLE, ...imm.TELE); await respire(); mobile(app.course(), IMMEUBLE, qx, qy, 0); await respire(); mobile(app.pivot(), IMMEUBLE, .02, imm.ETAGES[0] + .62, -.12); }
  /* --- le trône --- */
  await respire(); ici(k, TRONE, tro.trone);
  await respire(); ici(k, TRONE, q => tro.mur(q, H, TRONE));
  await respire(); ici(k, TRONE, tro.radiateur);
  await respire(); mobile(tro.dragon(), TRONE, tro.RADIATEUR[0], .74, tro.RADIATEUR[1], .3);
  await respire(); mobile(tro.gardien(), TRONE, -3.6, 0, 2.05, .75);
  /* --- la porte --- */
  await respire(); ici(k, PORTE, por.anneau);
  await respire(); ici(k, PORTE, por.equipe);
  await respire(); mobile(por.eau(), PORTE, 0, por.CY, -.26);
  await respire(); mobile(por.sac(), PORTE);
  /* --- la petite ville, et son envers --- */
  await respire(); ici(k, VILLE, vil.grande);
  await respire(); ici(k, VILLE, q => vil.enfants(q, H, VILLE));
  await respire(); ici(k, VOISINE, vil.petite);
  await respire(); ici(k, VOISINE, q => vil.recherche(q, H, VOISINE));
  await respire(); vil.abords(k, H);
  await respire(); vil.velo(k, '#e0453c', -12.7, H(-12.7, 9.75), 9.75, .5); await respire(); vil.velo(k, '#4d8fe0', -16.7, H(-16.7, 9.0), 9.0, 2.5); await respire(); vil.velo(k, '#ffc548', -12.45, H(-12.45, 8.5), 8.5, -.3);
  await respire(); mobile(vil.message(), VILLE);
  await respire(); mobile(vil.gaufre(), VILLE, 1.7, .68, 2.5);
  await respire(); mobile(vil.envers(), ENVERS);
  /* --- la table ronde et l'épée --- */
  await respire(); ici(k, TABLE, tab.table);
  await respire(); ici(k, EPEE, tab.rocher);
  await respire(); mobile(tab.exploit(), EPEE);
  /* --- les naufragés --- */
  await respire(); k.dans(LAC[0], -.02, LAC[1], 0, 1, () => per.ilot(k));
  await respire(); per.plageIci(k, H, LAC);
  await respire(); mobile(per.ours(), [LAC[0], LAC[1], .26], .25, 0, .12, .1);
  await respire(); mobile(per.couvercle(), [LAC[0], LAC[1], H(LAC[0] + per.TRAPPE[0], LAC[1] + per.TRAPPE[1])], per.TRAPPE[0], 0, per.TRAPPE[1], .1);
  /* --- la soucoupe --- */
  await respire(); k.dans(SOUCOUPE[0], .14, SOUCOUPE[1], 0, 1, () => sou.champ(k, (x, z) => H(x, z), SOUCOUPE));
  await respire(); mobile(sou.vaisseau(), SOUCOUPE);
  await respire(); mobile(sou.envol(), SOUCOUPE);
  /* --- le plateau et la loge --- */
  await respire(); ici(k, PLATEAU, pla.cafe);
  await respire(); mobile(pla.perchiste(), PLATEAU, -2.75, 0, 1.95, 1.95);
  await respire(); mobile(pla.camera(), PLATEAU);
  await respire(); ici(k, LOGE, q => sitcom.studio(q, app.manoir, '#5a4478', '#735061'), .85);
  await respire(); { const o = app.main(); o.groupe.scale.multiplyScalar(.85); mobile(o, LOGE, 0, .055, .96); }
  /* --- les petites scènes --- */
  await respire(); ici(k, SCENARIO, q => sitcom.studio(q, app.enquete, '#647f70', '#9c6f4a'), .83);
  await respire(); ici(k, CANAPE, clins.campingCar);
  await respire(); ici(k, CABINE, pet.cabine);
  await respire(); ici(k, SAS, pet.sas);
  await respire(); mobile(pet.chaussure(), SAS);
  await respire(); ici(k, BERCEAU, pet.gouter);
  await respire(); mobile(pet.berceau(), BERCEAU, .42);
  await respire(); ici(k, BAQUET, pet.bain);
  await respire(); mobile(pet.piece(), BAQUET);
  await respire(); ici(k, LINGE, q => pet.linge(q, V));
  await respire(); ici(k, BRANCARD, q => sitcom.studio(q, app.bureau, '#cfd5dc', '#a8a0a8'), .72);
  await respire(); { const o = app.gelee(); o.groupe.scale.multiplyScalar(.72); mobile(o, BRANCARD, -.98 * .72, .6 * .72, .34 * .72); }
  await respire(); ici(k, FONTAINE, q => pet.fontaine(q, B));
  await respire(); mobile(pet.danseurs(), FONTAINE);
  /* Les clins d'œil sont des accessoires, hors de la route des socles. */
  await respire(); clins.exterieurs(k, ile);
  await respire(); vie.regie(k, H);
  await respire(); vie.fondVert(k, H);
  await respire(); mobile(vie.ventilateur(), [-5.6, 12.1, H(-5.6, 12.1), .05], -1.75, .0, .55);
  await respire(); vie.rires(k, H);
  await respire(); vie.doublure(k, H);
  await respire(); vie.lampes(ile, k);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), V.maille(), B.maille());
  /* --- verdure, eau, air --- */
  await respire(); vie.vegetation(ile, [LAC[0] - .75, .2, LAC[1] - .3]);
  await respire(); fleurs(ile, { n: 280, couleurs: ['#ff9fc4', '#ffffff', '#c9a6ff', '#ffd24a'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 22, s: [.1, .3], graine: 7 });
  await gazon(ile, { n: 9000, h: .25 });
  await respire(); eaux(ile, { couleur: '#35c6cc', fond: '#137a9a', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); lucioles(ile, { n: 34, couleur: '#ffd0f0', taille: .09, haut: 2.4 });
  return { ile, groupe: G, maj(t) { d(t); for (const m of M) m.maj(t); }, vues: {
    immeuble: { cible: [-2.8, 5.7, -6.5], dist: 28, az: 0, el: 12 },
    friends: { cible: [-5.74, 3.65, -7.0], dist: 6.7, az: 0, el: 12 },
    bigbang: { cible: [.14, 3.65, -7.0], dist: 6.7, az: 0, el: 12 },
    himym: { cible: [-5.74, 1.5, -6.75], dist: 7.3, az: 0, el: 15 },
    simpsons: { cible: [.14, 1.5, -6.75], dist: 7.3, az: 0, el: 15 },
    seinfeld: { cible: [-5.74, 6.05, -7.35], dist: 6.7, az: 0, el: 10 },
    malcolm: { cible: [.14, 6.05, -7.35], dist: 6.7, az: 0, el: 10 },
    sherlock: { cible: [-10.5, 1.05, -5.4], dist: 6.8, az: 5, el: 20 },
    office: { cible: [6.1, .95, -4.15], dist: 6.2, az: 0, el: 19 },
    trone: { cible: [14.0, 2.2, -4.6], dist: 15, az: -10, el: 18 },
    porte: { cible: [-13.6, 2.0, -5.0], dist: 15.5, az: 6, el: 18 },
    ville: { cible: [-15.0, 1.2, 7.0], dist: 13, az: 4, el: 26 },
    envers: { cible: [-14.9, -4.6, 12.1], dist: 10.5, az: -6, el: 4 },
    table: { cible: [-7.0, .8, 6.6], dist: 12, az: 6, el: 34 },
    epee: { cible: [1.0, .9, 10.7], dist: 8.5, az: -12, el: 22 },
    fond_vert: { cible: [-5.6, .9, 12.1], dist: 7, az: 8, el: 18 },
    naufrages: { cible: [6.4, .9, 8.9], dist: 10, az: -8, el: 28 },
    soucoupe: { cible: [7.0, 2.9, -6.4], dist: 14, az: 6, el: 12 },
    camping_car: { cible: [.1, .8, 3.9], dist: 6.8, az: -8, el: 25 },
    cabine: { cible: [9.3, .9, 3.0], dist: 8.2, az: -8, el: 24 },
    plateau: { cible: [13.8, 1.0, 6.6], dist: 10, az: -6, el: 24 },
    loge: { cible: [18.4, 1.0, 4.8], dist: 7.5, az: 22, el: 18 } } };
} };
