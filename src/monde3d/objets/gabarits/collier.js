/* COLLIER À BRELOQUES : cordon de cuir qui pend en U devant et remonte derrière, breloques enfilées en bas (dés, jetons, perles).
   collier({ lien, lienMat, perle, perleMat, breloques: [{ type: 'de' | 'jeton' | 'perle', u, taille, couleur, points, liseré }] })
   u : place le long du cordon (0 = au milieu devant, négatif à gauche) ; dés et jetons pendent sous le cordon.
   Repère : le bas du U devant en (0, 0), le cordon remonte vers +y derrière (z < 0). */
import { THREE, Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';
import { PI } from './joaillerie.js';

const FACES = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
/* dé à arêtes adoucies, points creusés sombres sur trois faces visibles (5 devant, 6 dessus, 3 à droite) */
export function de(k, m, c, points, s, faces = [5, 6, 3], mp = 'velours') {
  k.boite(m, c, s, s, s, 0, -s / 2, 0);
  const q = s * .26, r = s * .095, [fz, fy, fx] = faces;
  for (const [u, v] of FACES[fz]) k.boule(mp, points, r, u * q, v * q, s * .5, { n: 10, sz: .4 });
  for (const [u, v] of FACES[fy]) k.boule(mp, points, r, u * q, s * .5, v * q, { n: 10, sy: .4 });
  for (const [u, v] of FACES[fx]) k.boule(mp, points, r, s * .5, v * q, u * q, { n: 10, sx: .4 });
  return k;
}

export function collier(P = {}) {
  const o = { lien: '#6b4124', lienMat: 'cuir', perle: '#8a5a30', perleMat: 'bois', breloques: [], hauteur: 1, ...P };   // hauteur : < 1 pour un cordon plus court (les breloques prennent la place)
  const k = new Kit(97); k.varie = .04;
  const C = new THREE.CatmullRomCurve3([[0, 0, .03], [-.16, .03, .02], [-.25, .12, -.03], [-.27, .24, -.09], [-.17, .34, -.14], [0, .37, -.16], [.17, .34, -.14], [.27, .24, -.09], [.25, .12, -.03], [.16, .03, .02]].map(([x, y, z]) => new THREE.Vector3(x, y * o.hauteur, z)), true);
  k.tube(o.lienMat, o.lien, C.getSpacedPoints(60).slice(0, 60).map(v => [v.x, v.y, v.z]), .016, 120, 8, true);
  const au = u => C.getPointAt(((u % 1) + 1) % 1);
  for (const b of o.breloques) {
    const p = au(b.u), s = b.taille || .1;
    if (b.type === 'perle') { k.boule(b.mat || o.perleMat, b.couleur || o.perle, s / 2, p.x, p.y, p.z, { n: 14 }); continue; }
    k.tore('bronze', '#9a7a4a', .026, .008, p.x, p.y - .024, p.z, { ry: PI / 2, n: 12 });                        // bélière de la breloque
    if (b.type === 'de') { k.pousse(p.x, p.y - .05 - s * .5, p.z + .01, b.ry ?? .55, 1, b.rx ?? .32, b.rz ?? 0); k.dans(0, s * .5 - s * .5, 0, 0, 1, () => de(k, b.mat || 'bois', b.couleur, b.points || '#24140a', s, b.faces)); k.tire(); }
    if (b.type === 'jeton') { // jeton de jeu : disque épais, encoches claires sur la tranche, cercle au centre
      const r = s / 2, h = s * .26; k.pousse(p.x, p.y - .045 - r, p.z + .015, b.ry ?? 0, 1, PI / 2 + (b.rx ?? .15), b.rz ?? 0);
      k.cyl(b.mat || 'lisse', b.couleur, r, r, h, 28, 0, -h / 2, 0);
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.boite(b.mat || 'lisse', b.liseré || '#efe2c4', .028, h * 1.04, .018, Math.sin(a) * r * .97, -h * .52, Math.cos(a) * r * .97, a); }
      k.cyl(b.mat || 'lisse', b.liseré || '#efe2c4', r * .55, r * .55, h * 1.06, 24, 0, -h * .53, 0, { ouvert: false });
      k.cyl(b.mat || 'lisse', b.couleur, r * .45, r * .45, h * 1.1, 24, 0, -h * .55, 0);
      k.tire();
    }
  }
  const g = new THREE.Group(); g.add(monter(k)); return g;
}
