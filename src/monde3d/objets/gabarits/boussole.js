/* BOUSSOLE : boîtier rond de laiton à bord roulé, cadran sombre et rose des vents, aiguille taillée dans une gemme, verre bombé à reflets,
   couvercle relevé sur sa charnière (gemme en cabochon à l'intérieur), couronne et anneau de suspension.
   boussole({ metal, metalNom, clair, cadran, rose, nord, aiguille, cabochon, couvercle, rayon })
   Repère : boîtier posé à plat sur y = 0, nord (charnière du couvercle) vers -z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const verres = {};
const matVerre = op => verres[op] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .1, roughness: .03, clearcoat: 1, transparent: true, opacity: op, depthWrite: false });

export function boussole(P = {}) {
  const o = { metal: '#c9a04a', metalNom: 'bronze', clair: '#ecc874', cadran: '#17284a', rose: '#e9d6a4', nord: '#c4202c', aiguille: '#1fae5a', cabochon: '#18a456', couvercle: 1.85, rayon: .22, ...P };
  const k = new Kit(37); k.varie = .03;
  const R = o.rayon, h = .085, M = o.metalNom, mc = o.metal, cl = o.clair;
  // boîtier tourné : fond bombé, flanc, lunette roulée
  k.tour(M, mc, [[0, 0], [R * .8, .004], [R * .97, .018], [R, .04], [R, h - .02], [R + .012, h - .01], [R + .014, h + .004], [R - .01, h + .012], [R - .022, h - .004], [R - .03, h - .012]], 64);
  k.cyl('email', o.cadran, R - .03, R - .03, .006, 64, 0, h - .02, 0);
  // rose des vents : grande étoile à 4 branches, petite à 4 branches tournée, cercle gradué
  k.tore(M, cl, R - .05, .005, 0, h - .012, 0, { rx: Math.PI / 2, n: 64 });
  for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2, r0 = R - .06, r1 = R - .072 - (i % 4 ? 0 : .012); k.boite(M, cl, .006, .004, r0 - r1, Math.sin(t) * (r0 + r1) / 2, h - .014, Math.cos(t) * (r0 + r1) / 2, t); }
  k.pousse(0, h - .012, 0, 0, 1, -Math.PI / 2);
  k.plaque('email', o.rose, etoile(R * .62, R * .1, 4), .006, 0, 0, 0, { bord: .002 });
  k.plaque(M, cl, etoile(R * .42, R * .08, 4, Math.PI / 4 + Math.PI / 2), .006, 0, 0, .002, { bord: .002 });
  k.plaque('email', o.nord, [[-R * .1, R * .38], [R * .1, R * .38], [0, R * .66]], .008, 0, 0, .004, {});    // pointe du nord en rouge
  k.tire();
  // aiguille : losange de gemme, pivot doré
  k.pousse(0, h + .008, 0, -.5);
  k.boule('gemme', o.aiguille, 1, 0, 0, 0, { sx: .03, sy: .014, sz: R * .78, n: 4 });
  k.tire();
  k.cyl(M, cl, .012, .012, .02, 12, 0, h - .004, 0); k.boule(M, mc, .018, 0, h + .018, 0, { n: 12, sy: .6 });
  // verre bombé et ses reflets
  k.dome('verre', '#dfeef8', R - .02, 0, h, 0, { sy: .12, n: 48 });
  const bombe = (x, z) => h + (R - .02) * .12 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / ((R - .02) ** 2))) + .003;
  const trait = (x0, z0, x1, z1, r) => k.tube('lumineux', '#e4f0ff', Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; return [x, bombe(x, z), z]; }), r, 16, 6);
  trait(-R * .6, R * .2, -R * .15, -R * .5, .01); trait(-R * .55, R * .42, -R * .4, R * .2, .007);
  // couronne et anneau, au nord
  k.cyl(M, mc, .03, .034, .04, 16, 0, h * .5, -R - .035, { rx: Math.PI / 2 });
  k.cyl(M, cl, .022, .022, .022, 16, 0, h * .5, -R - .065, { rx: Math.PI / 2 });
  // couvercle relevé : coque bombée sur charnière, cabochon d'émeraude serti, filets
  const cv = o.couvercle; k.pousse(0, h + .004, -R - .006, 0, 1, -cv);
  k.cyl(M, cl, .016, .016, .1, 12, 0, -.05, 0, { rz: Math.PI / 2 });
  k.pousse(0, 0, R + .006, 0, 1, 0);
  k.tour(M, mc, [[0, .032], [R * .7, .027], [R * .95, .014], [R + .012, 0], [R + .012, -.012], [R - .01, -.014], [R * .9, -.004], [R * .6, .008], [0, .012]], 64);
  k.tore(M, cl, R - .03, .007, 0, -.007, 0, { rx: Math.PI / 2, n: 56 });
  k.plaque(M, cl, etoile(.09, .058, 8), .008, 0, .005, 0, { rx: Math.PI / 2, bord: .002 });
  k.tore(M, cl, .05, .012, 0, .0, 0, { rx: Math.PI / 2, n: 28 }); k.boule('gemme', o.cabochon, .046, 0, .002, 0, { n: 8, sy: -.55 });
  k.tire(); k.tire();
  // anneau de suspension
  k.tore(M, mc, .05, .011, 0, h * .5, -R - .12, { rx: 0, n: 28 });
  const g = monter(k); for (const m of g.children) if (m.name === 'verre') m.material = matVerre(.22);
  return g;
}
