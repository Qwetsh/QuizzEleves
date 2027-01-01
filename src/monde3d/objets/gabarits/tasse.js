/* TASSE : tasse de thé et sa soucoupe en porcelaine (filets de couleur, liseré d'or), le thé ambré dedans, le fil du sachet qui passe
   par-dessus le bord jusqu'à son étiquette (drapeau à croix, au choix), une cuillère et un sucre sur la soucoupe, deux volutes de vapeur.
   tasse({ porcelaine, filet, liseré, the, etiquette: 'croix' | 'unie' | null, etiquetteCouleur, cuillere, sucre, vapeur })
   Repère : soucoupe posée sur y = 0, tasse au centre, anse vers +x ; l'étiquette pend côté -x. */
import { THREE, Kit } from '../../socle/index.js';
import { corne } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const TAU = Math.PI * 2;
let VAPEUR; const matVapeur = () => VAPEUR ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .6, transparent: true, opacity: .62, depthWrite: false, emissive: new THREE.Color('#ffffff'), emissiveIntensity: .25 });
let THE; const matThe = () => THE ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .12, metalness: 0, clearcoat: .6 });
let PORC; const matPorcelaine = () => PORC ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .16, metalness: 0, clearcoat: 1, clearcoatRoughness: .08 });

export function tasse(P = {}) {
  const o = { porcelaine: '#f2efe8', filet: '#1f4fa8', liseré: '#d9a84e', the: '#6e300c', etiquette: 'croix', etiquetteCouleur: '#1d2f7a', cuillere: '#c3ccd8', sucre: false, vapeur: true, ...P };
  const k = new Kit(127); k.varie = .015;
  const PO = o.porcelaine, F = o.filet, Li = o.liseré;
  // ---- soucoupe : creux au centre, aile relevée ----
  k.tour('porc', PO, [[.0005, 0], [.1, 0], [.11, .008], [.16, .018], [.215, .034], [.25, .05], [.254, .056], [.246, .058], [.21, .042], [.15, .026], [.11, .02], [.0005, .019]], 64);
  k.tore('or', Li, .251, .0035, 0, .057, 0, { rx: Math.PI / 2, n: 72 });
  k.tore('porc', F, .222, .006, 0, .041, 0, { rx: Math.PI / 2, n: 72, sy: .4 });
  // ---- tasse : pied, panse évasée, lèvre ; filet bleu et liseré d'or ----
  const y0 = .02, prof = [[.0005, y0], [.062, y0], [.066, y0 + .012], [.058, y0 + .018], [.075, y0 + .035], [.11, y0 + .075], [.138, y0 + .125], [.152, y0 + .17], [.158, y0 + .2], [.154, y0 + .204], [.146, y0 + .2], [.14, y0 + .17], [.125, y0 + .125], [.098, y0 + .075], [.06, y0 + .045], [.0005, y0 + .04]];
  k.tour('porc', PO, prof, 64);
  k.tour('porc', F, [[.1395, y0 + .118], [.1475, y0 + .14], [.1535, y0 + .163], [.1495, y0 + .164], [.1435, y0 + .141], [.1355, y0 + .119]], 64);
  k.tore('or', Li, .156, .0035, 0, y0 + .203, 0, { rx: Math.PI / 2, n: 64 });
  k.tore('or', Li, .064, .003, 0, y0 + .012, 0, { rx: Math.PI / 2, n: 40 });
  // le thé
  const yt = y0 + .17;
  k.cyl('the', o.the, .139, .135, .006, 48, 0, yt - .006, 0);
  // anse en oreille
  k.tube('porc', PO, [[.134, y0 + .165, 0], [.19, y0 + .175, 0], [.225, y0 + .14, 0], [.21, y0 + .085, 0], [.165, y0 + .065, 0], [.118, y0 + .07, 0]], .013, 40, 10);
  k.boule('porc', PO, .014, .225, y0 + .14, 0, { n: 10 });
  // ---- fil du sachet par-dessus le bord, étiquette ----
  if (o.etiquette) {
    const a = Math.PI * .56, cx = Math.cos(a), cz = Math.sin(a), rb = .158;
    k.tube('tissu', '#efe6d0', [[cx * .07, yt, cz * .07], [cx * .13, yt + .03, cz * .13], [cx * rb, y0 + .207, cz * rb], [cx * (rb + .012), y0 + .17, cz * (rb + .012)], [cx * (rb + .02), y0 + .1, cz * (rb + .02)]], .0025, 32, 5);
    const ex = cx * (rb + .022), ez = cz * (rb + .022), ey = y0 + .07, w = .1, h = .072;
    k.pousse(ex, ey, ez, Math.atan2(cx, cz) + .15, 1, 0, .06);
    k.boite('papier', '#f4efe2', w + .01, h + .01, .004, 0, -h / 2 - .005, 0);
    const z1 = .003;
    if (o.etiquette === 'croix') {   // fond bleu, sautoirs blancs et rouges, croix blanche et rouge
      k.boite('email', o.etiquetteCouleur, w, h, .002, 0, -h / 2, z1);
      const diag = Math.atan2(h, w), Ld = Math.hypot(w, h) * .98;
      for (const s of [-1, 1]) { k.boite('email', '#f4f4f4', Ld, h * .2, .002, 0, -h * .1, z1 + .001, 0, 0, s * diag); k.boite('email', '#c41e2e', Ld, h * .07, .002, 0, -h * .035, z1 + .002, 0, 0, s * diag); }
      k.boite('email', '#f4f4f4', w, h * .32, .002, 0, -h * .16, z1 + .003); k.boite('email', '#f4f4f4', h * .32, h, .002, 0, -h / 2, z1 + .003);
      k.boite('email', '#c41e2e', w, h * .19, .002, 0, -h * .095, z1 + .004); k.boite('email', '#c41e2e', h * .19, h, .002, 0, -h / 2, z1 + .004);
    } else k.boite('email', o.etiquetteCouleur, w, h, .002, 0, -h / 2, z1);
    k.tire();
  }
  // ---- cuillère et sucre sur la soucoupe ----
  if (o.cuillere) {
    k.pousse(.1, .036, .08, -.75, 1, -.08);
    k.tube('argent', o.cuillere, [[-.17, .012, 0], [-.06, .006, 0], [.03, .002, 0], [.07, .0, 0]], .007, 24, 8);
    k.boule('argent', o.cuillere, 1, .11, .004, 0, { sx: .05, sy: .012, sz: .034, n: 18 });
    k.tire();
  }
  if (o.sucre) k.boite('platre', '#fbf8f0', .042, .036, .042, -.175, .028, .07, .5, .05);
  const g = monter(k);
  for (const m of g.children) { if (m.name === 'porc') m.material = matPorcelaine(); if (m.name === 'the') m.material = matThe(); }
  // ---- vapeur : deux volutes effilées ----
  if (o.vapeur) {
    const kv = new Kit(5); kv.varie = 0;
    corne(kv, 'vapeur', '#ffffff', [[-.02, yt + .06, .0], [.025, yt + .12, .01], [-.035, yt + .19, .0], [.01, yt + .25, -.01], [-.015, yt + .3, -.02]], .017, .004, 28, 10);
    corne(kv, 'vapeur', '#ffffff', [[.06, yt + .06, -.04], [.09, yt + .11, -.04], [.05, yt + .17, -.04], [.085, yt + .22, -.04]], .013, .003, 24, 10);
    const v = kv.groupe(); for (const m of v.children) { m.material = matVapeur(); m.castShadow = false; } g.add(v);
  }
  return g;
}
