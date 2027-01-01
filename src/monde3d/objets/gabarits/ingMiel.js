/* RAYON DE MIEL (ingrédient) : morceau de gâteau de cire aux alvéoles hexagonales, au contour cassé ; la plupart des alvéoles sont pleines
   d'un miel ambré, épais et brillant, quelques-unes operculées de cire pâle ; le miel déborde et coule en gouttes du bord du bas,
   une flaque luisante dessous. Rare : un éclat doré et le miel qui luit un peu.
   ingMiel({ miel, mielClair, cire, cireClair, alveole, operculees, coulures: [[x, longueur], …], flaque, eclat, vue })
   operculees : part des alvéoles fermées d'un opercule de cire.
   miel : la teinte qui domine ; alveole : rayon d'une alvéole (centre → sommet).
   Repère : le rayon est dressé, un peu penché en arrière, sa face tournée vers l'objectif ; posé au plus bas sur y ≈ 0. */
import { THREE, Kit, hasard } from '../../socle/index.js';
import { rgb, mele, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { matMiel, matCire, etincelle, camera } from './ingFloreOutils.js';

const hexa = (r, a0 = Math.PI / 6) => Array.from({ length: 6 }, (_, i) => { const a = a0 + i * Math.PI / 3; return [Math.cos(a) * r, Math.sin(a) * r]; });

export function ingMiel(P = {}) {
  const o = { miel: '#b44c00', mielClair: '#d47c04', cire: '#723c00', cireClair: '#965c08', alveole: .03, operculees: .2,
    coulures: [[-.05, .065], [.07, .038]], flaque: true, eclat: '#fff2b0', vue: { az: 20, el: 24 }, ...P };
  const r = hasard(113), rc = o.alveole, E = .05, cam = camera(o.vue);
  const g = new THREE.Group(), rayon = new THREE.Group(); g.add(rayon);
  const kc = new Kit(114), km = new Kit(115); kc.varie = .05; km.varie = .06;
  // contour cassé du morceau : ellipse bosselée
  const dedans = (x, y) => (x / .17) ** 2 + (y / .13) ** 2 + .28 * (bruit3(x * 9 + 3, y * 9, 1) - .5) < 1;
  const dx = Math.sqrt(3) * rc, dy = 1.5 * rc, cel = [];
  for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const x = (i + (j & 1) * .5) * dx, y = j * dy; if (dedans(x, y)) cel.push([x, y, j]); }
  const yBas = Math.min(...cel.map(c => c[1]));
  for (const [x, y] of cel) {
    // paroi de cire : hexagone creux (les parois voisines se recouvrent)
    kc.plaque('cire', o.cire, hexa(rc * 1.02), E, x, y, 0, { trous: [hexa(rc * .8)] });
    const p = r();
    if (p < o.operculees) kc.dome('cire', o.cireClair, rc * .78, x, y, E * .2, { rx: Math.PI / 2, sy: .3, n: 18 });          // opercule bombé
    else km.dome('miel', new THREE.Color(...mele(rgb(o.miel), rgb(o.mielClair), r(0, .4))), rc * .84, x, y, E * .2, { rx: Math.PI / 2, sy: .28, n: 20 });      // miel bombé jusque près du bord
  }
  // fond de cire qui ferme le dos
  kc.plaque('cire', o.cire, contour(cel, rc), E * .4, 0, 0, -E * .55);
  // coulures : le miel déborde du bas et pend en gouttes
  for (const [cx, Lc] of o.coulures) {
    const c = cel.filter(q => q[1] < yBas + dy * 1.2).sort((a, b) => Math.abs(a[0] - cx) - Math.abs(b[0] - cx))[0]; if (!c) continue;
    const x = c[0], y0 = c[1] - rc * .7, z = E * .42;
    km.tube('miel', o.miel, [[x, c[1], z], [x, y0, z + .004], [x + .002, y0 - Lc * .5, z + .003], [x, y0 - Lc, z]], .011, 16, 10);
    km.boule('miel', o.miel, .017, x, y0 - Lc - .006, z, { n: 18, sy: 1.25 });
    km.dome('miel', o.miel, .03, x, c[1] + .006, z - .006, { rx: Math.PI / 2, sy: .3, sx: .9, n: 18 });          // nappe qui déborde
  }
  // posé : dressé, penché en arrière, face vers l'objectif
  const gc = monter(kc); for (const m of gc.children) { m.material = matCire(); } rayon.add(gc);
  const gm = km.groupe(); for (const m of gm.children) { m.material = matMiel(); m.castShadow = true; m.receiveShadow = true; } rayon.add(gm);
  rayon.rotation.set(-.42, cam.ry - .12, 0, 'YXZ'); rayon.updateMatrixWorld(true);
  const bas = new THREE.Box3().setFromObject(rayon).min.y; rayon.position.y = -bas; rayon.updateMatrixWorld(true);
  // flaque sous la goutte la plus longue, éclat doré
  const k = new Kit(116);
  if (o.flaque) { const c0 = cel.filter(q => q[1] < yBas + dy * 1.2).sort((a, b) => Math.abs(a[0] - o.coulures[0][0]) - Math.abs(b[0] - o.coulures[0][0]))[0]; const p = new THREE.Vector3(c0[0], c0[1] - rc * .7 - o.coulures[0][1], E * .42).applyMatrix4(rayon.matrixWorld); k.dome('miel', o.miel, .05, p.x, 0, p.z + .01, { sy: .12, sz: .75, n: 28 }); }
  if (o.eclat) { k.eclat = 1.6; etincelle(k, o.eclat, .03, [.12, .3, .05], o.vue, .2); etincelle(k, o.eclat, .018, [-.17, .12, .08], o.vue, .5); }
  const gk = monter(k); for (const m of gk.children) if (m.name === 'miel') m.material = matMiel(); g.add(gk);
  return g;
}

/* contour approché du morceau : enveloppe des hexagones des alvéoles du bord (polygone par angle) */
function contour(cel, rc) {
  const pts = []; for (const [x, y] of cel) for (const [a, b] of hexa(rc * 1.02)) pts.push([x + a, y + b]);
  const n = 48, out = [];
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, u = [Math.cos(t), Math.sin(t)]; let best = 0; for (const p of pts) { const d = p[0] * u[0] + p[1] * u[1], perp = Math.abs(-p[0] * u[1] + p[1] * u[0]); if (perp < rc * .9 && d > best) best = d; } out.push([u[0] * best * .98, u[1] * best * .98]); }
  return out;
}
