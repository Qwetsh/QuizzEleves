/* ÉGYPTE ANTIQUE : SOUS LE CORPS DE NOUT. La déesse du ciel, bleue et semée d'étoiles, se courbe au-dessus de l'île ; le Soleil glisse sous son ventre dans sa barque, d'est en ouest, comme le joueur. Au milieu coule le Nil. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe } from './egypte_antique/base.js';
import * as P from './egypte_antique/plan.js';
import { nout } from './egypte_antique/nout.js';
import * as PY from './egypte_antique/pyramide.js';
import * as TE from './egypte_antique/temple.js';
import * as SP from './egypte_antique/sphinx.js';
import * as N from './egypte_antique/nil.js';
import * as BA from './egypte_antique/barge.js';
import * as CO from './egypte_antique/colonnade.js';
import * as SC from './egypte_antique/sculpteur.js';
import * as EC from './egypte_antique/scribes.js';
import * as MA from './egypte_antique/marche.js';
import * as CH from './egypte_antique/champs.js';
import * as EM from './egypte_antique/embaumeur.js';
import * as PE from './egypte_antique/pesee.js';
import * as TO from './egypte_antique/tombe.js';
import * as JE from './egypte_antique/jeux.js';
import * as BO from './egypte_antique/bord.js';
import * as VI from './egypte_antique/vie.js';
export default { id: 'egypte_antique', nom: 'Égypte antique', couleur: '#19c9b4', async construire() {
  await respire(); const ile = await creerIle({ graine: 71, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#6fae3a', herbe2: '#b7cf4e', foret: '#4f9440', terre: '#c08a55', roche: '#e8a868', roche2: '#b0623c', sable: '#f0c878', neige: '#f0a679', dalle: '#f3dcae', pave: '#e2bd85', mousse: '#7fae4a', cristal: '#35e0d0' }, rivieres: [{ pts: P.NIL, largeur: P.LN, creux: .95 }, P.LIT], lacs: [] }); ile.rivieres = ile.rivieres.slice(0, 1); ile.lacs = [P.BASSIN];
  const G = ile.groupe, H = ile.hauteur, k = new Kit(37); k.eclat = 1.35; const fins = sansOmbre(k), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } };
  const point = ile.route.point; ile.route.point = t => { const p = point(t); p.y = Math.max(p.y, N.hauteurPont(p.x)); return p; }; // la route passe sur le pont flottant
  await VI.reserves(ile);
  await respire(); pose(await nout(fins, ile));
  await respire(); await ici2(k, P.PYR, q => PY.pyramide(q, respire)); ici(k, P.PYR, PY.pied); await respire(); ici(k, P.PYR, q => pose(PY.equipe(q))); ici(k, P.PYR, q => pose(PY.tailleurs(q)));
  await respire(); ici(k, P.TEMPLE, TE.pylone); ici(k, P.TEMPLE, TE.obelisques); for (const v of [-1, 1]) ici(k, [P.TEMPLE[0] + v * 3.1, P.TEMPLE[1] + 1.35, .32, 0], q => TE.colosse(q)); ici(k, P.TEMPLE, TE.parvis); ici(k, P.TEMPLE, q => pose(TE.procession(q))); ici(k, P.TEMPLE, q => TE.banderoles(q, G)); for (const v of [-1, 1]) for (const z of [-4.0, -2.85]) TE.belier(k, P.TEMPLE[0] + v * 1.15, z, -v * PI2, H(P.TEMPLE[0] + v * 1.15, z));
  await respire(); ici(k, P.SPHINX, SP.sphinx, .88); ici(k, P.SPHINX, q => pose(SP.peintre(q)), .88);
  await respire(); N.pontFlottant(k); N.cataracte(k, ile); pose(N.voilier(k)); await respire(); pose(N.faune(k, ile));
  await lieu([P.BASSIN.x, P.BASSIN.z, N.EAU, 0], null, BA.barge); await lieu([5.15, 8.3, H(5.15, 8.3), -.9], null, BA.romain);
  await lieu(P.COLONNADE, CO.colonnade, CO.peintres); await lieu(P.SCULPTEUR, q => { SC.atelier(q); SC.tabouret(q); }, SC.pose1);
  await lieu(P.ECOLE, q => { EC.ecole(q); EC.secheLinge(q, G); }, EC.classe); await lieu(P.MARCHE, MA.marche, MA.troc); await lieu(P.FOUR, MA.four, MA.boulangers, MA.poursuite);
  await lieu(P.CHAMP, CH.champ, CH.labour, CH.moisson); await lieu([-9.9, 11.1, H(-9.9, 11.1), .1], CH.greniers); await lieu([-3.85, 5.0, H(-3.85, 5.0), -.1], null, CH.chadouf);
  await lieu([8.6, 10.3, H(8.6, 10.3), -.12], JE.senet, JE.joueurs); await lieu([-8.3, 11.3, H(-8.3, 11.3), -.05], JE.comptage, JE.enfants);
  await lieu(P.EMBAUMEUR, EM.tente, EM.embaumeurs); await lieu(P.PESEE, PE.salle, PE.jugement); await lieu(P.TOMBE, TO.chambre, TO.fouilleurs, TO.baudet);
  await lieu([9.75, 13.85, -.1, .27], q => q.dans(0, 0, 0, 0, .88, () => BO.facade(q))); await lieu(P.PHARE, BO.phare, BO.rayon);
  await respire(); const F = []; ici(k, P.PESEE, q => { for (const [x, y, z, s] of PE.FEUX) F.push([...q.monde(x, y, z), s]); }); ici(k, P.FOUR, q => { F.push([...q.monde(-1.02, .14, .02), .5], [...q.monde(-.2, .08, -.55), .35], [...q.monde(.4, .08, -.55), .35]); }); pose(MA.braise(F));
  await respire(); VI.betail(k, ile); pose(VI.vol()); pose(VI.porteuses(ile));
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 260, zone: (x, z) => P.auNil(x, z) < 6.5 && P.rive(x, z) < 0 && z > -.4 || P.auNil(x, z) < 3.4, couleurs: ['#5a8cff', '#ffffff', '#ff7fb0', '#ffd84a'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 30, s: [.1, .26], graine: 7 });
  await gazon(ile, { n: 6000, h: .25 });
  await respire(); eaux(ile, { couleur: '#1fa9b4', fond: '#0f5a78', berges: false }); berges(ile, { galets: .4, roseaux: .15 });
  aura(ile, this.couleur); const d = debris(ile, { n: 12 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const PI2 = Math.PI / 2; async function ici2(k, [x, z, y, ry], f) { k.pousse(x, y, z, ry); await f(k); k.tire(); }
const VUES = {
  nout: { cible: [8, 9.2, -7.5], dist: 20, az: 0, el: 4 }, temple: { cible: [-12.3, 2.7, -5.5], dist: 15, az: 0, el: 14 }, colonnade: { cible: [-5.6, 1.7, -5.2], dist: 9.5, az: 0, el: 14 }, pyramide: { cible: [9.8, 2.2, -3.5], dist: 15, az: 0, el: 16 }, sphinx: { cible: [16.3, 1.4, -2.2], dist: 10, az: -14, el: 14 },
  sculpteur: { cible: [-15.6, 1.0, 4.9], dist: 12, az: 0, el: 24 }, champs: { cible: [-7.6, .5, 7.4], dist: 11, az: 0, el: 28 }, barge: { cible: [.2, 1.2, 7.8], dist: 10.5, az: 0, el: 18 }, pesee: { cible: [9.4, 1.0, 6.2], dist: 11.5, az: 0, el: 20 }, tombe: { cible: [16.2, .8, 6.0], dist: 8.5, az: 0, el: 18 }
};
