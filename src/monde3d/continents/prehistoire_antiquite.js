/* CONTINENT « PRÉHISTOIRE ET ANTIQUITÉ » : de gauche à droite on avance dans le temps, du Paléolithique à Rome. Les lieux sont dans
   prehistoire_antiquite/*.js, leurs places, les chemins, le relief et les sols dans prehistoire_antiquite/plan.js. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, semer, points, modele, fumee, etincelles, cascade, hasard, lisse, fbm } from '../socle/index.js';
import { Kit, C, Feux, Filets, Toile, gens, olivier, pinParasol, buissonSec } from './prehistoire_antiquite/communs.js';
import { ACRO, GROTTE, PYR, SPHINX, OBEL, LAC, NIL, AVAL, CAMP, CHEMINS, relief, sol, duTemple } from './prehistoire_antiquite/plan.js';
import { grotte, camp, peindreParoi, troupeau } from './prehistoire_antiquite/paleo.js';
import { village, champ, enclos, dolmen, alignement, transport } from './prehistoire_antiquite/neo.js';
import { pyramide, sphinx, obelisque, chadouf, crocodile, barque, papyrus, riverains } from './prehistoire_antiquite/egypte.js';
import { acropole } from './prehistoire_antiquite/temple.js';
import { aqueduc, source, arc, theatre, domus, peindreMosaique, fontaine, passants } from './prehistoire_antiquite/rome.js';
import { chantier, tamis } from './prehistoire_antiquite/fouilles.js';
import { pont, hauteurPont, visiteurs, vigne, pirogue, ibis } from './prehistoire_antiquite/abords.js';
import { respire } from '../socle/respire.js';
export default { id: 'prehistoire_antiquite', nom: 'Préhistoire et Antiquité', couleur: '#e8793a', async construire() {
  await respire(); const ile = await creerIle({ graine: 31, bosses: 0, profondeur: 11.5, lianes: .7, palette: { herbe: '#728736', herbe2: '#ad9f46', foret: '#5c6a30', terre: '#a5754a', roche: '#c99f72', roche2: '#93654c', sable: '#e6b06a', dalle: '#dcc094', pave: '#d9b384', mousse: '#84903e', cristal: '#ff9a4a' }, relief, sol, rivieres: [{ pts: NIL, largeur: 1.7, creux: .75, chute: false }, { pts: AVAL, largeur: 3.1, creux: .8 }] });
  await respire(); const G = ile.groupe, k = new Kit(7), F = new Feux(), W = new Filets(), T = new Toile(), fum = [];
  await peindreParoi(T); await peindreMosaique(T);
  grotte(k, ile, T, F); await camp(k, ile, F); await village(k, ile, fum, F); await champ(k, ile); await enclos(k, ile); await dolmen(k, ile); await alignement(k, ile); await transport(k, ile);
  await pyramide(k, ile); await sphinx(k, ile); await obelisque(k, ile); await riverains(k, ile); await crocodile(k, ile, .3, 7.7, -1.0);
  await acropole(k, ile, F); await source(k, ile, W); const bout = aqueduc(k, ile, W); arc(k, ile); theatre(k, ile); await domus(k, ile, T); await fontaine(k, ile, W); await passants(k, ile);
  await chantier(k, ile); await vigne(k, ile); await pirogue(k, ile); await pont(k, ile); await visiteurs(k, ile);
  const pt = ile.route.point; ile.route.point = t => { const p = pt(t); p.y = Math.max(p.y, hauteurPont(p.x)); return p; }; // la route passe sur le pont
  await respire(); const bras = chadouf(k, ile, -1.6, -7.55, 0), secoue = tamis(k, ile, 5.6, 7.6); await respire(); G.add(k.groupe(), F.maille(), W.maille(), T.maille());
  await respire(); cascade(G, { x: bout.x, y: bout.y, z: bout.z, dx: bout.dx, dz: bout.dz, largeur: .42, hauteur: 13, couleur: '#7fd0e6', fond: '#2a86a8', graine: 4, brume: .5 });
  await respire(); const mam = troupeau(ile), nef = barque(ile), vol = ibis(ile);
  await reserves(ile); await plantations(ile); await respire(); eaux(ile, { couleur: '#3aa7b8', fond: '#17607a', berges: false }); aura(ile, '#ff9d5a', { force: 1.1 }); const d = debris(ile, { n: 12 });
  await respire(); for (const [x, y, z, s] of fum) fumee(G, x, y, z, { taille: s, monte: 1.7, n: 12, opacite: .1, couleur: '#e9ddd0' });
  await respire(); F.L.forEach(([x, y, z, s]) => { if (s > .55) { fumee(G, x, y + .5 * s, z, { taille: .34 * s, monte: 1.5, n: 9, opacite: .08, couleur: '#e6d6c6' }); etincelles(G, x, y + .2, z, { n: 9, couleur: '#ffb04a', taille: .07, monte: 1.1, rayon: .16 }); } });
  return { ile, groupe: G, maj(t) { d(t); bras(t); secoue(t); mam(t); nef(t); vol(t); },
    vues: { temple: { cible: [ACRO.x - .3, 5.2, ACRO.z + 1], dist: 21, az: -16, el: 19 }, egypte: { cible: [-5.8, 2.2, -6.4], dist: 18.5, az: 4, el: 22 }, grotte: { cible: [GROTTE[0] + 1, 1.5, GROTTE[1] + .3], dist: 12.5, az: 6, el: 20 }, theatre: { cible: [14.4, .9, 4.4], dist: 15, az: 2, el: 34 } } };
} };
/* Rien ne pousse sur les bâtiments, les chemins, ni dans l'eau */
async function reserves(ile) {
  await respire(); for (const [x, z, r] of [[PYR.x, PYR.z, 5.1], [PYR.x - 1, PYR.z + 4.6, 1.7], [SPHINX[0], SPHINX[1], 2.1], [OBEL[0], OBEL[1], 1.2], [4.2, -2, 1.7], [6, -1.2, 1.4], [3.2, -2.6, 1.2]]) ile.reserver(x, z, r); await respire(); for (let u = -2.4; u < 3; u += 1.2) for (let v = -4.2; v < 5; v += 1.2) ile.reserver(...duTemple(u, v), 1.1);
  await respire(); for (const { p, l } of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
async function plantations(ile) {
  await respire(); const r = hasard(12), ok = (L, m = .03) => L.filter(([x, z]) => ile.dedans(x, z) > m).map(([x, z, s = 1]) => ({ x, z, s, ry: r(0, 6) })), pose = (g, L) => { semer(ile, g, L, { enfonce: .14 }); L.forEach(p => ile.reserver(p.x, p.z, .45 * p.s + .15)); };
  /* oliviers et cyprès de Grèce et de Rome, pins parasols */
  await respire(); const O = ok([[9.95, -2.6, .85], [8.6, -.75 - .4, .55], [11.3, 1.9, .7], [7.9, 5.1, .82], [6.6, 6.0, .62], [17.5, 7.6, .7], [17.4, 5.9, .7], [20.4, 1.9, .72], [20.2, -1.3, .72], [16.8, 1.2 - .1, .6]]); await respire(); [0, 1].forEach(v => pose(olivier(v), O.filter((_, i) => i % 2 === v)));
  await respire(); const CY = ok([[10.2, -12.2, 1.1], [8.6, -12.9, 1.0], [6.4, -13.1, 1.15], [4.2, -12.9, .95], [14.6, -10.4, 1.1], [16.3, -9.7, .95], [18.1, -8.4, 1.05], [10.1, -5.4, .72], [14.35, -3.35, .66], [17.55, -5.35, .7], [9.2, 1.4 + .5, .0], [2.5, -10.9, .9], [19.7, -6.9, .9], [20.9, 3.9, .7], [9.95, 6.05, .6]].filter(p => p[2])); await respire(); [0, 1].forEach(v => pose(modele('cypres', v), CY.filter((_, i) => i % 2 === v)));
  await respire(); const PI = ok([[13.1, -11.6, 1.05], [17.3, -10.4 + .3, 1], [21, -2.4, .8], [20.1, 6.1, .85], [12.0, -11.0, .0]].filter(p => p[2])); await respire(); [0, 1].forEach(v => pose(pinParasol(v), PI.filter((_, i) => i % 2 === v)));
  /* palmiers du fleuve */
  await respire(); const PA = ok([[-1.35, -9.4, 1.05], [-.95, -10.6, .9], [1.75, -8.5, .8], [-1.75, -8.1, .85], [-11.9, -6.3, 1], [-11.75, -8.4, .85], [-12.5, -7.3, 1.15], [-11.1, -11.1, .9], [-1.7, -12.1, 1.05], [-3.0, -12.8, .9], [.1, 5.9, .62], [5.0, 12.0, .72], [4.75, 6.2, .8], [-1.5, 10.6, .62], [-.55, 5.0, .5]]); await respire(); [0, 1].forEach(v => pose(modele('palmier', v), PA.filter((_, i) => i % 2 === v)));
  await respire(); const PP = ok([[-.75, -5.35, .7], [1.25, -4.6, .75], [1.45, -2.9, .7], [1.3, -6.6, .8], [-.95, -2.6, .6], [.35, 5.9, .75], [.75, 9.35, .85], [4.4, 7.4, .8], [3.6, 5.2, .7], [4.6, 9.2, .85], [.55, 10.3, .75], [-.2, 3.4, .62], [1.8, 3.1, .62], [4.35, 10.9, .7]]); await respire(); [0, 1].forEach(v => pose(papyrus(v), PP.filter((_, i) => i % 2 === v)));
  /* steppe froide : bouleaux et pins, au bord gauche ; chênes du Néolithique */
  await respire(); const BO = ok([[-20.4, -2.4, .7], [-20.7, -.4, .62], [-19.9, 3.4, .62], [-20.1, 5.7, .66], [-19.4, 7.4, .7], [-17.8, 8.6, .72]]); pose(modele('bouleau', 1), BO); await respire(); const SA = ok([[-19.7, -7.2, .8], [-18.4, -9.3, .95], [-16.6, -10.6, .9], [-14.7, -11.0, .85], [-13.1, -10.4, .72], [-20.8, -5.2, .66], [-19, 9.0, .6]]); await respire(); [0, 1].forEach(v => pose(modele('pin', v), SA.filter((_, i) => i % 2 === v)));
  await respire(); const CH = ok([[-15.6, 9.2, .6], [-10.2, 11.6, .6], [-7.2, 11.9, .55]]); pose(modele('chene', 1), CH);
  await respire(); [0, 1, 2].forEach(v => semer(ile, buissonSec(v), points(ile, { n: 14, ecart: .7, s: [.55, 1], graine: 20 + v, reserve: true, zone: v === 1 ? null : x => x > 2 || x < -10 ? 1 : .15 }), { ombre: false }));
  await respire(); cailloux(ile, { n: 46, s: [.12, .34], couleur: '#c8a27a', graine: 6 });
  await respire(); fleurs(ile, { n: 330, couleurs: ['#e2432e', '#ffd24a', '#fff2d8', '#a58ad0'], zone: (x, z) => lisse(.48, .6, fbm(x * .5 + 3, z * .5)), graine: 4, s: [.45, .75] }); await gazon(ile, { n: 11000, h: .26 });
}
