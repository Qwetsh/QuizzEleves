/* COURONNE : bandeau tourné bordé d'or poli et de perles, grands fleurons en trèfle et petits fleurons en alternance,
   cabochons sertis sur le bandeau, coiffe de velours.
   couronne({ metal, or, clair, fleurons, cassee: [rangs], gemmes: [couleurs], velours, lueur, penche })
   lueur : fêlure qui luit, avec quelques escarbilles (couronne maudite) ; cassee : fleurons brisés. Le premier fleuron regarde +z.
   Réglages ajoutés (sans eux, la couronne pilote reste la même) : bandeau (matière du bandeau : 'orTerni' noirci, 'or' éclatant),
   fleuron: 'trefle' | 'etoile' (grands fleurons à tige fine coiffée d'une étoile sertie), arches (nombre d'arches croisées au-dessus de la coiffe),
   voute (hauteur de la coiffe de velours), cimier: 'sphere' (sphère armillaire sertie) | 'etoile', etoiles (couleur des étoiles brodées sur le velours). */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const lisse = (pts, n = 3) => { let p = pts; for (let k = 0; k < n; k++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } p = q; } return p; };
/* fleuron : lame à flancs creusés qui finit en pointe ; h = hauteur */
const fleuron = (l, h) => [[-l, 0], [l, 0], [l * .55, h * .25], [l * .3, h * .55], [l * .12, h * .86], [0, h], [-l * .12, h * .86], [-l * .3, h * .55], [-l * .55, h * .25]];
const brise = (l, h) => [[-l, 0], [l, 0], [l * .55, h * .25], [l * .36, h * .45], [l * .1, h * .36], [-l * .06, h * .52], [-l * .22, h * .4], [-l * .4, h * .5], [-l * .55, h * .25]];
const feuille = (l, h) => [[-l, 0], [l * .4, 0], [l, h * .45], [l * .3, h], [-l * .2, h * .6]];

export function couronne(P = {}) {
  const o = { metal: '#4e3a26', or: '#d8a64e', clair: '#f0cd7c', fleurons: 10, cassee: [], gemmes: ['#c0182e', '#5a1a9a'], velours: '#3a1030', lueur: null, penche: 0, perles: '#e8dcc0',
    bandeau: 'orTerni', fleuron: 'trefle', arches: 0, voute: .62, cimier: null, etoiles: null, ...P };
  const k = new Kit(11), R = .5, H = .24; k.varie = .05;
  k.tour(o.bandeau, o.metal, [[R - .035, .03], [R + .016, .03], [R + .016, H - .03], [R - .035, H - .03]], 72);                       // bandeau noirci
  for (const y of [0, H - .042]) k.tour('or', o.or, [[R - .035, y], [R + .022, y], [R + .036, y + .021], [R + .022, y + .042], [R - .035, y + .042]], 72);   // bords d'or poli
  for (const y of [.021, H - .021]) for (let j = 0; j < 44; j++) { const a = (j + .5) / 44 * Math.PI * 2; k.boule('or', o.perles, .016, Math.sin(a) * (R + .04), y, Math.cos(a) * (R + .04), { n: 8 }); }   // perles
  for (let i = 0; i < o.fleurons; i++) {
    const a = i / o.fleurons * Math.PI * 2, grand = i % 2 === 0, l = grand ? .1 : .06, h = grand ? .42 : .22, casse = o.cassee.includes(i), c = o.gemmes[(i >> 1) % o.gemmes.length];
    k.pousse(Math.sin(a) * (R + .006), H - .01, Math.cos(a) * (R + .006), a, 1, .13);
    if (o.fleuron === 'etoile' && grand && !casse) { // tige fine coiffée d'une étoile, gemme au cœur, deux perles en épaulettes
      k.plaque('or', o.or, lisse(fleuron(l * .55, h * .66), 2), .03, 0, 0, 0, { bord: .008 });
      k.plaque('or', o.or, etoile(.1, .046, 5), .034, 0, h * .74, 0, { bord: .01 });
      k.boule('gemme', c, .032, 0, h * .74, .026, { n: 7, sz: .6 });
      for (const s of [1, -1]) k.boule('or', o.perles, .02, s * .085, .1, .004, { n: 10 });
      k.tire();
    } else {
    k.plaque(grand ? 'or' : o.bandeau, grand ? o.or : o.metal, lisse(casse ? brise(l, h) : fleuron(l, h), 2), .03, 0, 0, 0, { bord: .008 });
    if (grand && !casse) for (const s of [1, -1]) { k.plaque('or', o.or, lisse(feuille(.05, .16).map(([x, y]) => [s * x, y]), 2), .022, s * .07, .04, -.004, { rz: -s * .55, bord: .006 }); k.boule('or', o.perles, .018, s * .16, .17, 0, { n: 10 }); }
    if (!casse) k.boule('or', grand ? o.perles : o.clair, grand ? .036 : .022, 0, h + (grand ? .024 : .012), 0, { n: 14 });
    if (!grand && !casse) k.boule('gemme', o.gemmes[1 % o.gemmes.length], .022, 0, .07, .022, { n: 6, sz: .6 });
    k.tire();
    }
    if (grand) { // cabochon serti sur le bandeau, sous le grand fleuron
      k.pousse(Math.sin(a) * (R + .02), H * .5, Math.cos(a) * (R + .02), a);
      k.tore('or', o.clair, .052, .012, 0, 0, .006, { n: 24 }); if (casse) k.cyl('orTerni', '#120a10', .042, .042, .01, 20, 0, 0, .0, { rx: Math.PI / 2 }); else k.boule('gemme', c, .05, 0, 0, .012, { n: 7, sz: .55, sy: .82 }); k.tire();   // sous un fleuron brisé, la pierre est tombée
    }
  }
  if (o.velours) k.dome('velours', o.velours, R - .03, 0, .04, 0, { sy: o.voute, n: 36 });
  if (o.lueur) { // fêlure noire bordée de lumière, qui court sur le bandeau ; escarbilles qui s'en échappent
    const fente = (a0, pas) => { const p = []; let a = a0; for (let i = 0; i < pas.length; i++) { a += pas[i][0]; p.push([Math.sin(a) * (R + .02), pas[i][1], Math.cos(a) * (R + .02)]); } k.tube('orTerni', '#140a12', p, .016, 40, 6); k.tube('lumineux', o.lueur, p.map(([x, y, z]) => [x * 1.014, y, z * 1.014]), .0085, 40, 5); return p; };
    const a0 = o.cassee.length ? o.cassee[0] / o.fleurons * Math.PI * 2 + .1 : .34;   // la fêlure part du fleuron brisé
    const f = fente(a0, [[0, H + .005], [.035, H - .035], [-.05, H - .065], [.045, H - .1], [-.025, H - .13], [.055, H - .165], [-.035, H - .195], [.025, .015]]);
    fente(a0 + .03 - .045 + .04, [[0, H - .11], [.05, H - .095], [.04, H - .12]]);
    for (const [x, y, z] of [[.06, .07, .02], [.1, .14, .04], [.03, .21, .06], [.13, .03, .05], [.08, .26, .03]]) { const [px, py, pz] = f[3]; k.boule('lumineux', o.lueur, .007 + .004 * (y > .2), px + x, py + y - .1, pz + z, { n: 8 }); }
  }
  const haut = Math.max(.08 + (R - .03) * o.voute, H + .3);   // sommet des arches, juste au-dessus de la coiffe
  if (o.etoiles && o.velours) for (let i = 0; i < 14; i++) { // étoiles brodées sur la coiffe
    const a = i * 2.39996 + .3, e = .35 + .75 * ((i * .618) % 1), Rd = R - .03, n = new THREE.Vector3(Math.sin(a) * Math.cos(e) / Rd, Math.sin(e) / (Rd * o.voute), Math.cos(a) * Math.cos(e) / Rd).normalize();
    k.pousse(Math.sin(a) * Math.cos(e) * Rd, .04 + Math.sin(e) * Rd * o.voute, Math.cos(a) * Math.cos(e) * Rd, Math.atan2(n.x, n.z), 1, -Math.asin(n.y));
    k.plaque('or', o.etoiles, etoile(.034, .014, 5), .008, 0, 0, .002); k.tire();
  }
  for (let i = 0; i < o.arches; i++) { // arches croisées, perlées, qui se rejoignent sous le cimier
    const a = (i + .5) / o.arches * Math.PI, d = [Math.sin(a), Math.cos(a)], P = [];
    for (let j = 0; j <= 16; j++) { const f = j / 16 * Math.PI, r = (R + .005) * Math.cos(f) * (1 - .06 * Math.sin(f)), y = H - .02 + (haut - H + .02) * Math.sin(f) ** .8; P.push([d[0] * r, y, d[1] * r]); }
    k.tube('or', o.or, P, .026, 48, 10);
    for (let j = 1; j < 16; j++) if (j % 2) { const [x, y, z] = P[j], m = Math.hypot(x, z) || 1, f = j / 16 * Math.PI; k.boule('or', o.perles, .018, x + x / m * .022 * Math.abs(Math.cos(f)), y + .024 * Math.sin(f), z + z / m * .022 * Math.abs(Math.cos(f)), { n: 10 }); }
  }
  if (o.cimier) { // sur le sommet : sphère armillaire (anneaux croisés autour d'une gemme) ou étoile
    k.cyl('or', o.or, .04, .055, .05, 18, 0, haut - .01, 0); k.boule('or', o.clair, .04, 0, haut + .05, 0, { n: 14, sy: .6 });
    const yc = haut + .16;
    if (o.cimier === 'sphere') {
      k.boule('gemme', o.gemmes[0], .05, 0, yc, 0, { n: 8 });
      for (const [rx, rz] of [[Math.PI / 2, 0], [Math.PI / 2, Math.PI / 2.6], [Math.PI / 2, -Math.PI / 2.6]]) k.tore('or', o.or, .1, .012, 0, yc, 0, { rx, rz, ry: .5, n: 32 });
      k.tore('or', o.clair, .1, .014, 0, yc, 0, { rx: .45, n: 32 });   // écliptique
      k.boule('or', o.clair, .026, 0, yc + .125, 0, { n: 10 });
    } else { k.plaque('or', o.or, etoile(.12, .05, 5), .04, 0, yc, 0, { bord: .01 }); k.boule('gemme', o.gemmes[0], .036, 0, yc, .03, { n: 7, sz: .6 }); }
  }
  const g = new THREE.Group(), c = monter(k); c.rotation.set(o.penche * .6, 0, o.penche); g.add(c); return g;
}
