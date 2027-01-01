/* BOMBE FUMÉE : bombe ronde vernie, cerclée d'une bande de métal rivetée (une gemme sur le devant), col fileté, mèche de corde
   qui se tord et grésille (braise et étincelles), et un nuage de fumée moelleux qui s'enroule en sortant du col.
   bombeFumee({ corps, bande, bandeNom, clair, gemme, meche, braise, etincelle, fumee, fumeeClair, nuage })
   nuage : liste de bouffées [x, y, z, rayon] (repère de la bombe). Repère : bombe posée, centre de la sphère en (0, R, 0), col vers +y. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, uni, rgb, mele, pas01, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

const TAU = Math.PI * 2;
let FUMEE; const matFumee = () => FUMEE ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .95, sheen: .8, sheenRoughness: .6, sheenColor: new THREE.Color('#ffffff') });
let VERNIS; const matVernis = () => VERNIS ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .32, metalness: .2, clearcoat: .8, clearcoatRoughness: .2 });

export function bombeFumee(P = {}) {
  const o = { corps: '#262b3c', bande: '#c3ccd8', bandeNom: 'argent', clair: '#eef2f6', gemme: '#8a3ae0', meche: '#b8925a', braise: '#ff7a1a', etincelle: '#ffd25a',
    fumee: '#4a4270', fumeeClair: '#a69cc8', rayon: .17,
    nuage: [[-.02, .4, -.01, .038], [-.06, .45, -.02, .048], [-.13, .51, -.04, .07], [-.24, .5, -.05, .062], [-.19, .6, -.05, .072], [-.08, .58, -.04, .058], [-.3, .58, -.06, .048], [-.12, .66, -.06, .045]], ...P };
  const R = o.rayon, M = o.bandeNom, bc = o.bande, cl = o.clair;
  const g = new THREE.Group(), k = new Kit(113); k.varie = .03;
  // ---- corps verni ----
  k.boule('corps', o.corps, R, 0, R, 0, { n: 48 });
  // bande équatoriale rivetée et gemme sur le devant
  k.cyl(M, bc, R * 1.015, R * 1.015, R * .2, 64, 0, R - R * .1, 0, { ouvert: true });
  for (const s of [-1, 1]) k.tore(M, cl, R * 1.01, .006, 0, R + s * R * .1, 0, { rx: Math.PI / 2, n: 64 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .26; k.boule(M, cl, .011, Math.sin(a) * R * 1.03, R, Math.cos(a) * R * 1.03, { n: 8 }); }
  k.pousse(Math.sin(.5) * R * 1.03, R, Math.cos(.5) * R * 1.03, .5);
  k.tore(M, cl, .03, .008, 0, 0, .004, { n: 20 }); k.boule('gemme', o.gemme, .028, 0, 0, .01, { n: 7, sz: .65 });
  k.tire();
  // ---- col fileté ----
  const yc = R * 1.92;
  k.cyl(M, bc, R * .3, R * .36, R * .18, 28, 0, yc - R * .05, 0);
  for (let i = 0; i < 3; i++) k.tore(M, cl, R * .31, .006, 0, yc + R * .03 + i * R * .04, 0, { rx: Math.PI / 2, n: 28 });
  k.cyl(M, bc, R * .33, R * .3, R * .05, 28, 0, yc + R * .13, 0);
  // ---- mèche qui se tord, braise et étincelles ----
  const mt = [[0, yc + R * .15, 0], [.02, yc + R * .32, .01], [.06, yc + R * .45, .02], [.11, yc + R * .5, .03], [.15, yc + R * .46, .035]];
  k.tube('tissu', o.meche, mt, .012, 32, 8);
  const [ex, ey, ez] = mt.at(-1);
  k.boule('lumineux', o.braise, .018, ex, ey, ez, { n: 12 });
  k.plaque('lumineux', o.etincelle, etoile(.06, .012, 4), .004, ex + .01, ey + .01, ez + .02, { rz: .3 });
  k.plaque('lumineux', o.etincelle, etoile(.032, .007, 4), .004, ex + .07, ey + .06, ez, { rz: -.2 });
  k.plaque('lumineux', '#fff0b0', etoile(.024, .006, 4), .004, ex + .06, ey - .04, ez + .02, {});
  g.add(monter(k));
  for (const m of g.children) if (m.name === 'corps') m.material = matVernis();
  // ---- nuage de fumée : bouffées fondues en un seul volume, plus claires vers le haut ----
  const N = o.nuage, FU = rgb(o.fumee), FC = rgb(o.fumeeClair);
  const nuage = (x, y, z) => { let d = 9; for (const [a, b, c, r] of N) d = uni(d, Math.hypot(x - a, y - b, z - c) - r, .035); return d - .006 * (bruit3(x * 30, y * 30, z * 30) - .5); };
  let x0 = 9, y0 = 9, z0 = 9, x1 = -9, y1 = -9, z1 = -9; for (const [a, b, c, r] of N) { x0 = Math.min(x0, a - r); y0 = Math.min(y0, b - r); z0 = Math.min(z0, c - r); x1 = Math.max(x1, a + r); y1 = Math.max(y1, b + r); z1 = Math.max(z1, c + r); }
  const teinte = (x, y, z, nx, ny) => mele(FU, FC, pas01(-.6, .8, ny) * .7 + .3 * pas01(y0, y1, y));
  const mf = piece('lisse', sculpte(nuage, [x0 - .04, y0 - .04, z0 - .04, x1 + .04, y1 + .04, z1 + .04], .006, { couleur: teinte, ombre: .4 }));
  mf.material = matFumee(); mf.name = 'fumee'; g.add(mf);
  return g;
}
