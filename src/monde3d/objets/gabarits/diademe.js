/* DIADÈME : bandeau mince qui s'élève en pointe sur le front, bords d'or perlés, joyau serti sous la pointe.
   Décor au choix : pièces d'or dressées sur le bord (diadème du banquier), fêlure qui luit et gemme fendue (diadème maudit).
   diademe({ matiere, metal, or, clair, perles, hauteur, dos, pointe, gemme, joyau, pieces: { n, or, clair, ecart } | null, lueur, volutes })
   matiere : 'orTerni' (or noirci) ou 'or' ; email : couleur d'un émail incrusté le long du bandeau ; hauteur : hauteur au front, dos : hauteur à l'arrière, pointe : flèche ajoutée au milieu ;
   largeur : plus c'est grand, plus la montée vers le front est resserrée ; joyau : taille de la gemme centrale ; piecesMatiere : matière des pièces ; lueur : couleur de la fêlure (gemme fendue, escarbilles) ; volutes : rinceaux d'or de part et d'autre.
   Repère : bandeau posé sur y = 0, rayon .5 (tour de tête de la couronne pilote), la pointe regarde +z. */
import { THREE, Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';

const R = .5;
/* bandeau balayé : section rectangle aux coins arrondis (épaisseur e) dont le haut suit h(angle) et le bas b(angle) */
function bandeau(h, e, q = .009, N = 160, b = () => 0, dr = 0) {
  const prof = (H, y0) => { const p = [[0, y0]], arc = (cx, cy, a0) => { for (let s = 0; s <= 4; s++) { const a = a0 + s / 4 * Math.PI / 2; p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } };
    arc(e / 2 - q, y0 + q, -Math.PI / 2); arc(e / 2 - q, H - q, 0); arc(-e / 2 + q, H - q, Math.PI / 2); arc(-e / 2 + q, y0 + q, Math.PI); p.push([0, y0]); return p; };
  const P = [], I = [], M = prof(.1, 0).length;
  for (let i = 0; i <= N; i++) { const a = -Math.PI + i / N * Math.PI * 2; for (const [x, y] of prof(Math.max(h(a), b(a) + 2.5 * q), b(a))) P.push(Math.sin(a) * (R + dr + x), y, Math.cos(a) * (R + dr + x)); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = j + i * M, b = j + (i + 1) * M, c = j + 1 + (i + 1) * M, d = j + 1 + i * M; I.push(a, b, d, c, d, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function diademe(P = {}) {
  const o = { matiere: 'orTerni', metal: '#45321f', or: '#c8954a', clair: '#ebc474', perles: '#e8dcc0', hauteur: .28, dos: .05, pointe: .13, gemme: '#5a1a9a', joyau: .066, largeur: 6, piecesMatiere: 'bronze',
    pieces: null, medaillon: 0, email: null, lueur: null, volutes: true, ...P };
  const k = new Kit(17); k.varie = .04;
  const E = .03, h = a => o.dos + (o.hauteur - o.dos) * Math.max(0, Math.cos(a / 2)) ** o.largeur + o.pointe * Math.exp(-((a / .2) ** 2)), pos = (a, y, dr = 0) => [Math.sin(a) * (R + dr), y, Math.cos(a) * (R + dr)];
  k.add(o.matiere, bandeau(h, E), o.metal);
  if (o.email) k.add('email', bandeau(a => h(a) - .026, E * .5, .006, 160, a => Math.max(.03, h(a) - .085), E * .5), o.email);   // ruban d'émail qui suit l'arête du haut
  // bords d'or : un jonc sur l'arête du haut, un autre en bas, perles au pied
  const bord = (f, dr, r, c) => k.tube('or', c, Array.from({ length: 121 }, (_, i) => { const a = -Math.PI + i / 120 * Math.PI * 2; return pos(a, f(a), dr); }), r, 240, 8, true);
  bord(a => h(a) - .004, .002, .014, o.or); bord(() => .012, .004, .014, o.or);
  for (let j = 0; j < 46; j++) { const a = (j + .5) / 46 * Math.PI * 2; k.boule('or', o.perles, .0125, ...pos(a, .03, E / 2 + .006), { n: 8 }); }
  const yc = (o.hauteur + o.pointe) * .44;   // cœur du joyau
  const rM = o.medaillon, yj = rM ? h(0) + rM * .3 : yc;   // medaillon : grande pièce dressée sur la pointe, qui porte le joyau
  if (rM) {
    k.pousse(...pos(0, yj, .03));
    k.cyl(o.piecesMatiere, o.pieces?.or || o.or, rM, rM, .026, 40, 0, -.013, 0, { rx: Math.PI / 2 });
    for (const z of [.013, -.013]) k.tore('or', o.clair, rM * .93, rM * .085, 0, 0, z, { n: 40 });
    for (let j = 0; j < 20; j++) { const a = (j + .5) / 20 * Math.PI * 2; k.boule('or', o.perles, rM * .075, Math.cos(a) * rM * .74, Math.sin(a) * rM * .74, .014, { n: 8 }); }
    k.tire();
  } else k.boule('or', o.perles, .022, ...pos(0, h(0) + .016, 0), { n: 12 });   // perle au bout de la pointe
  if (o.volutes) for (const s of [-1, 1]) { // rinceaux d'or qui partent du joyau
    for (const [a0, a1, y0, y1, r] of [[.1, .5, yc + .02, yc + .045, .011], [.12, .38, yc - .03, yc - .045, .009]]) {
      const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = a0 + (a1 - a0) * t, y = y0 + (y1 - y0) * Math.sin(t * Math.PI) * 1.4 - (y1 - y0) * t * .4; return pos(s * a, Math.min(y, h(s * a) - .03), E / 2 + .004); });
      k.tube('or', o.or, pts, r, 24, 6); const [x, y, z] = pts.at(-1); k.boule('or', o.clair, r * 1.7, x, y, z, { n: 10 });
    }
  }
  // joyau central : sertissure perlée et gemme ; fendue si la pièce est maudite
  k.pousse(...pos(0, yj, rM ? .05 : E / 2 + .006));
  k.tore('or', o.clair, o.joyau * 1.08, o.joyau * .22, 0, 0, .004, { n: 28 });
  for (let j = 0; j < 4; j++) { const a = j / 4 * Math.PI * 2 + Math.PI / 4; k.boule('or', o.clair, o.joyau * .2, Math.cos(a) * o.joyau * .95, Math.sin(a) * o.joyau * .95, o.joyau * .4, { n: 8 }); }
  if (o.lueur) { for (const s of [-1, 1]) k.boule('gemme', o.gemme, o.joyau * .92, s * o.joyau * .1, 0, o.joyau * .1, { n: 7, sz: .55, sy: 1.15, sx: .5 }); k.boite('lumineux', o.lueur, o.joyau * .07, o.joyau * 2, o.joyau * .5, 0, -o.joyau, o.joyau * .2, 0, 0, .12); }
  else k.boule('gemme', o.gemme, o.joyau, 0, 0, o.joyau * .12, { n: 7, sz: .55, sy: 1.12 });
  k.tire();
  if (o.pieces) { // pièces d'or dressées sur le bord, de plus en plus petites vers l'arrière
    const Q = o.pieces;
    for (let j = 1; j <= Q.n; j++) for (const s of [-1, 1]) {
      const a = s * (Q.ecart ?? .3) * j, rp = (Q.taille ?? .09) - .012 * j, y = h(a) + rp * .68;
      k.pousse(...pos(a, y, -.002), a, 1, 0, s * .12 * j);
      k.cyl(o.piecesMatiere, Q.or, rp, rp, .02, 28, 0, -.01, 0, { rx: Math.PI / 2 });
      k.tore('or', Q.bord || Q.clair, rp * .88, rp * .11, 0, 0, .011, { n: 28 }); k.tore('or', Q.bord || Q.clair, rp * .88, rp * .11, 0, 0, -.011, { n: 28 });
      k.boite(Q.trou ? 'orTerni' : o.piecesMatiere, Q.trou || Q.clair, rp * .42, rp * .42, .012, 0, -rp * .21, .007, 0, 0, Math.PI / 4);   // carré au cœur de la pièce
      k.tire();
    }
  }
  if (o.lueur) { // fêlure noire bordée de lumière, du joyau vers le bas et le côté ; escarbilles
    const fente = (L, r = .015) => { const p = L.map(([a, y]) => pos(a, y, E / 2 + .006)); k.tube('orTerni', '#140a12', p, r, 40, 6); k.tube('lumineux', o.lueur, p.map(([x, y, z]) => [x * 1.02, y, z * 1.02]), r * .6, 40, 5); return p; };
    const f = fente([[.09, yc - .01], [.15, yc - .04], [.2, yc - .02], [.27, yc - .07], [.33, yc - .06], [.4, .05], [.45, .02]]);
    fente([[.2, yc - .02], [.25, yc + .03], [.31, yc + .02]], .011);
    fente([[-.08, yc + .03], [-.14, yc + .06], [-.2, h(-.2) - .01]], .011);
    fente([[.02, yc + o.joyau * 1.2], [-.015, yc + o.joyau * 1.2 + .05], [.012, yc + o.joyau * 1.2 + .1], [-.01, Math.min(h(0) - .05, yc + o.joyau * 1.2 + .16)]], .012);   // jusque dans la pointe
    for (const [i, dx, dy, dz, r] of [[2, .03, .05, .05, .009], [3, .06, .1, .07, .007], [4, .02, .14, .09, .011], [5, .07, .07, .06, .007]]) { const [x, y, z] = f[i]; k.boule('lumineux', o.lueur, r, x + dx, y + dy, z + dz, { n: 8 }); }
  }
  const g = new THREE.Group(); g.add(monter(k)); return g;
}
