/* TOILE D'ARAIGNÉE (ingrédient) : toile tendue dans une fourche de brindille — fil de pont entre les deux pointes, rayons, spirale
   qui fléchit un peu entre les rayons —, fils épais et nacrés (lisibles en petit), perles de rosée sur les fils, petite araignée.
   ingToile({ fil, rosee, bois, boisClair, araignee, rayons, tours, gouttes })
   Repère : fourche debout dans le plan xy (pied en bas, y = 0), toile face à +z. */
import { THREE, Kit } from '../../socle/index.js';
import { corne } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { habillerIng, alea } from './ingMinerauxOutils.js';

const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
/* point de la courbe Catmull-Rom (approchée par segments) */
function surCourbe(pts, t) { const n = pts.length - 1, s = Math.min(n - 1e-6, t * n), i = Math.floor(s); return lerp(pts[i], pts[i + 1], s - i); }

export function ingToile(P = {}) {
  const o = { fil: '#8e96ca', rosee: '#b4c0ec', bois: '#5a3c22', boisClair: '#7a5634', araignee: '#2a2230', rayons: 13, tours: 7, gouttes: 26, epais: .0042, ...P };
  const k = new Kit(53); k.varie = .03; const r = alea(5), e = o.epais;
  // ---- fourche de brindille : tige au bout cassé, deux branches inégales (la gauche s'incurve, la droite fait un coude), un rameau et sa feuille ----
  const tige = [[.03, -.01, 0], [.016, .08, 0], [0, .16, 0]];
  const gauche = [[0, .16, 0], [-.09, .24, .004], [-.17, .34, .01], [-.215, .44, .014], [-.23, .52, .016]];
  const droite = [[0, .16, 0], [.1, .235, -.004], [.2, .33, -.008], [.245, .4, -.006], [.29, .45, -.01]];
  corne(k, 'ecorce', o.bois, tige, .017, .014, 8, 10);
  k.cyl('bois', '#a8845a', .0165, .0165, .004, 10, .03, -.014, 0);   // bout cassé, bois clair
  corne(k, 'ecorce', o.bois, gauche, .013, .0055, 14, 10, { bouts: true });
  corne(k, 'ecorce', o.boisClair, droite, .012, .005, 14, 10, { bouts: true });
  corne(k, 'ecorce', o.boisClair, [[.2, .33, -.008], [.245, .305, -.004], [.285, .3, .004]], .006, .003, 6, 8, { bouts: true });
  k.boule('ecorce', o.bois, .017, 0, .16, 0, { n: 12 });
  for (const [x, y] of [[-.13, .29], [.15, .28]]) k.boule('ecorce', o.bois, .011, x, y, .002, { n: 10, sx: .8 });   // nœuds
  const feuille = Array.from({ length: 20 }, (_, i) => { const t = i / 20 * Math.PI * 2, c = Math.cos(t); return [(1 - c) * .5 * .07, Math.sin(t) * .022 * Math.pow(Math.sin((1 - c) * .5 * Math.PI), .7)]; });
  k.plaque('feuille', '#5e8a30', feuille, .003, .285, .3, .006, { rz: -.35, rx: .3 });
  k.plaque('feuille', '#86b048', [[.006, -.0015], [.064, -.0015], [.064, .0015], [.006, .0015]], .0034, .285, .3, .007, { rz: -.35, rx: .3 });
  // ---- cadre : les deux branches et le fil de pont entre leurs pointes ----
  const zf = .006, sur = (c, t) => { const p = surCourbe(c, t); return [p[0], p[1], zf]; };
  const pont = [[-.222, .48, zf], [.03, .46, zf], [.268, .44, zf]];
  const hub = [.015, .335, zf + .002];
  // rayons : du moyeu vers le cadre (branche gauche, pont, branche droite)
  const N = o.rayons, bouts = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    let p; if (u < .36) p = sur(gauche, .2 + .78 * (u / .36)); else if (u < .64) p = surCourbe(pont, (u - .36) / .28); else p = sur(droite, .98 - .78 * ((u - .64) / .36));
    bouts.push(p);
  }
  bouts.push(sur(tige, .98)); // rayon vers la fourche
  const F = 'nacreIng';
  k.tube(F, o.fil, pont, e * 1.15, 16, 6);
  for (const p of bouts) k.tube(F, o.fil, [hub, p], e, 2, 6);
  // spirale : anneaux presque ronds autour du moyeu (rognés par le cadre), qui fléchissent un peu entre deux rayons
  const ordre = bouts.map((p, i) => [Math.atan2(p[1] - hub[1], p[0] - hub[0]), p]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  const lg = ordre.map(p => Math.hypot(p[0] - hub[0], p[1] - hub[1])), Rmax = Math.max(...lg) * .86, anneaux = [];
  for (let j = 1; j <= o.tours; j++) {
    const rj = Rmax * (.16 + .84 * (j / o.tours) ** 1.08), A = ordre.map((p, i) => lerp(hub, p, Math.min(rj, lg[i] * .94) / lg[i]));
    anneaux.push(A);
    for (let i = 0; i < A.length; i++) {
      const a = A[i], b = A[(i + 1) % A.length], m = lerp(a, b, .5), d = Math.hypot(m[0] - hub[0], m[1] - hub[1]) || 1;
      const flex = .008 + .004 * j / o.tours; m[0] -= (m[0] - hub[0]) / d * flex; m[1] -= (m[1] - hub[1]) / d * flex;
      k.tube(F, o.fil, [a, m, b], e * .9, 6, 6);
    }
  }
  k.boule(F, o.fil, e * 2.4, ...hub, { n: 10 });
  // ---- perles de rosée sur les fils ----
  for (let i = 0; i < o.gouttes; i++) {
    const A = anneaux[1 + Math.floor(r(0, anneaux.length - 1))], j = Math.floor(r(0, A.length)), a = A[j], b = A[(j + 1) % A.length], p = lerp(a, b, r(.2, .8));
    const rr = r(.0075, .013); k.boule(F, o.rosee, rr, p[0], p[1] - rr * .35, p[2] + .002, { n: 14, sy: 1.12 });
  }
  // ---- petite araignée, en bas à droite de la toile, pattes en accent circonflexe ----
  const ax = .1, ay = .27, az = zf + .012;
  k.boule('lisse', o.araignee, .02, ax, ay - .012, az, { n: 14, sy: 1.15 });
  k.boule('lisse', o.araignee, .012, ax - .004, ay + .016, az + .002, { n: 12 });
  k.boule('lisse', '#d84a2a', .006, ax, ay - .018, az + .018, { n: 8 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * .42, bx = ax + s * .006, by = ay + .014 - i * .006, gx = bx + s * Math.cos(a) * .032, gy = by + Math.sin(a) * .028 + .012, fx = bx + s * Math.cos(a) * .05, fy = by + Math.sin(a) * .046 - .012;
    k.tube('lisse', o.araignee, [[bx, by, az], [gx, gy, az + .008], [fx, fy, az - .002]], .0028, 8, 5);
  }
  return habillerIng(monter(k));
}
