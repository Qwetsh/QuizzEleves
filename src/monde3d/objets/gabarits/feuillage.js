/* COURONNE DE FEUILLAGE : anneau de rameaux tressés (ou jonc de métal perlé) garni de feuilles, de fleurs et de petites ramures ;
   un joyau au front : gemme sertie dans une monture en feuille, ou fiole au liquide lumineux tenue par des griffes.
   feuillage({ base: 'rameaux' | 'metal', bois, metal, metalNom, clair,
               feuilles: { forme: 'lierre' | 'laurier', n, couleurs: [sombre, clair], taille, dos, matiere, nervure },
               eventail: { n, taille, ouverture, couleurs, y, avance } | null, fleurs: { n, couleur, coeur, taille } | null, ramures: { couleur, hauteur } | null,
               joyau: { type: 'gemme' | 'fiole', couleur, monture, liquide } })
   lierre : feuilles à trois lobes en éventail tout autour ; laurier : feuilles fines couchées en deux rameaux qui se rejoignent au front.
   Les feuilles grandissent et se redressent vers le front (dos : taille relative à la nuque) ; eventail : gerbe de feuilles dressée derrière le joyau.
   Repère : anneau posé sur y = 0, rayon .5 (tour de tête de la couronne pilote), le joyau regarde +z. */
import { THREE, Kit } from '../../socle/index.js';
import { corne, etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const R = .5;
const lisse = (pts, n = 2) => { let p = pts; for (let k = 0; k < n; k++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } p = q; } return p; };
/* feuille de lierre : trois lobes pointus, base en cœur ; queue en (0, 0), pointe en (0, L) */
const lierre = L => lisse([[0, .08], [.16, -.02], [.42, .06], [.5, .22], [.34, .34], [.56, .58], [.3, .62], [.2, .78], [0, 1], [-.2, .78], [-.3, .62], [-.56, .58], [-.34, .34], [-.5, .22], [-.42, .06], [-.16, -.02]].map(([x, y]) => [x * L, y * L]), 2);
/* feuille de laurier : lancéolée, pointue */
const laurier = L => { const h = [], b = []; for (let i = 0; i <= 12; i++) { const t = i / 12, w = .2 * Math.sin(Math.PI * Math.min(1, t * 1.06)) ** .75 * (1 - .25 * t); h.push([w * L, t * L]); if (i && i < 12) b.push([-w * L, t * L]); } return [...h, ...b.reverse()]; };

export function feuillage(P = {}) {
  const o = { base: 'rameaux', bois: '#6b4a2a', metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f8',
    feuilles: { forme: 'lierre', n: 16, couleurs: ['#4f8a2c', '#8cc443'], taille: .2, dos: .5, matiere: 'lisse', nervure: '#c8e68a' }, eventail: null, fleurs: null, ramures: null,
    joyau: { type: 'gemme', couleur: '#3fbf4a', monture: '#c9a24a' }, ...P };
  const k = new Kit(29); k.varie = .06;
  const F = o.feuilles, pos = (a, y, dr = 0) => [Math.sin(a) * (R + dr), y, Math.cos(a) * (R + dr)];
  const front = a => Math.max(0, Math.cos(a / 2)) ** 3, taille = a => F.taille * ((F.dos ?? .5) + (1 - (F.dos ?? .5)) * front(a));   // 1 au front, 0 à la nuque
  if (o.base === 'rameaux') { // trois rameaux tressés qui font le tour
    for (let s = 0; s < 3; s++) { const p = []; for (let i = 0; i < 120; i++) { const t = i / 120, a = t * Math.PI * 2, f = s * 2.094 + t * Math.PI * 2 * 7; p.push(pos(a, .05 + .02 * Math.sin(f), .022 * Math.cos(f))); } k.tube('bois', s === 1 ? o.bois : '#8a6440', p, .019, 360, 8, true); }
  } else { // jonc de métal poli, perlé dessus et dessous
    const H = .09;
    k.tour(o.metalNom, o.metal, [[R - .02, 0], [R + .012, 0], [R + .02, .012], [R + .02, H - .012], [R + .012, H], [R - .02, H], [R - .02, 0]], 72);
    for (const y of [.006, H - .006]) for (let j = 0; j < 48; j++) { const a = (j + .5) / 48 * Math.PI * 2; k.boule(o.metalNom, o.clair, .011, ...pos(a, y, .022), { n: 8 }); }
  }
  /* une feuille : plaque sur le repère courant (face à +z, pointe vers +y), nervure claire */
  const feuille = (L, c, rz, rx) => {
    k.pousse(0, 0, 0, 0, 1, rx, rz);
    if (F.forme === 'lierre') { k.plaque(F.matiere, c, lierre(L), .014, 0, 0, 0, { bord: .005 }); k.tube(F.matiere, F.nervure, [[0, 0, .01], [0, L * .45, .013], [0, L * .9, .011]], .0045, 8, 5); for (const s of [-1, 1]) k.tube(F.matiere, F.nervure, [[0, L * .3, .012], [s * L * .22, L * .45, .011], [s * L * .4, L * .55, .01]], .0035, 6, 4); }
    else { k.plaque(F.matiere, c, laurier(L), .014, 0, 0, 0, { bord: .005 }); k.tube(F.matiere, F.nervure, [[0, 0, .01], [0, L * .5, .013], [0, L * .9, .011]], .004, 8, 5); }
    k.tire();
  };
  if (F.forme === 'lierre') { // deux rangs en éventail : le rang du fond, sombre et dressé ; le rang de devant, clair et penché
    for (const [rang, n, inc, L, dr] of [[0, F.n, .08, F.taille, .0], [1, F.n - 2, .3, F.taille * .8, .03]]) for (let i = 0; i < n; i++) {
      const a = (i + rang * .5) / n * Math.PI * 2, devant = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < (o.eventail ? .3 : .2); if (devant && (rang || o.eventail)) continue;
      k.pousse(...pos(a, F.y ?? .05, dr), a); feuille(taille(a) * L / F.taille, F.couleurs[(i + rang) % 2], (i % 3 - 1) * .3, inc + .5 * (1 - front(a))); k.tire();
    }
  } else { // laurier : deux rameaux partis de la nuque, pointes vers le front
    for (const s of [-1, 1]) for (let i = 0; i < F.n; i++) {
      const a = s * (2.75 - i / F.n * 2.45), f = front(a);
      for (const [b, dy, c] of [[.55 + .8 * f, (F.y ?? .045) + .015, 0], [-.25 + .5 * f, F.y ?? .03, 1]]) { k.pousse(...pos(a, dy, .022), a); feuille(taille(a) * (c ? .85 : 1), F.couleurs[(i + c) % 2], s * (Math.PI / 2 - b), .25); k.tire(); }
    }
  }
  if (o.eventail) { // gerbe dressée derrière le joyau
    const Q = o.eventail, ouv = Q.ouverture ?? 1.2;
    for (let i = 0; i < Q.n; i++) { const u = Q.n > 1 ? i / (Q.n - 1) * 2 - 1 : 0; k.pousse(...pos(u * .12, Q.y ?? .06, Q.avance ?? .012), u * .12); feuille(Q.taille * (1 - .3 * Math.abs(u)), (Q.couleurs || F.couleurs)[i % 2], -u * ouv, .12 + .25 * Math.abs(u)); k.tire(); }
  }
  if (o.ramures) { // petites ramures de bois, de part et d'autre du front
    const Q = o.ramures, H = Q.hauteur ?? .34;
    for (const s of [-1, 1]) {
      k.pousse(...pos(s * .62, .05, -.005), s * .62);
      corne(k, 'bois', Q.couleur, [[0, 0, 0], [s * .05, H * .3, 0], [s * .12, H * .6, -.03], [s * .15, H * .85, -.06], [s * .12, H, -.08]], .034, .012, 12, 7, { bouts: true });   // merrain
      corne(k, 'bois', Q.couleur, [[s * .04, H * .24, 0], [s * .03, H * .36, .07], [s * .0, H * .44, .11]], .018, .008, 6, 6, { bouts: true });   // andouiller de devant
      corne(k, 'bois', Q.couleur, [[s * .11, H * .55, -.025], [s * .05, H * .72, .0], [s * .02, H * .8, .01]], .016, .007, 6, 6, { bouts: true });
      corne(k, 'bois', Q.couleur, [[s * .15, H * .8, -.055], [s * .22, H * .9, -.04], [s * .26, H * .94, -.03]], .013, .006, 6, 6, { bouts: true });
      k.tire();
    }
  }
  if (o.fleurs) { // petites fleurs blanches à cœur jaune, posées sur le feuillage
    const Q = o.fleurs, angles = [-.32, .32, -.95, .95, 1.7, -1.7, 2.6].slice(0, Q.n);
    for (const [i, a] of angles.entries()) {
      const r = (Q.taille ?? .052) * (1 - .12 * (i > 1)), y = .1 + .04 * (i % 2);
      k.pousse(...pos(a, y, .07), a, 1, .35, (i % 3 - 1) * .4);
      for (let j = 0; j < 5; j++) { const b = j / 5 * Math.PI * 2; k.boule('lisse', Q.couleur, r * .55, Math.cos(b) * r * .62, Math.sin(b) * r * .62, 0, { sx: 1, sy: .62, sz: .3, rz: b, n: 12 }); }
      k.boule('lisse', Q.coeur, r * .34, 0, 0, r * .16, { n: 10, sz: .7 });
      k.tire();
    }
  }
  const J = o.joyau;
  if (J?.type === 'gemme') { // gemme dans une monture d'or en forme de feuille
    k.pousse(...pos(0, .07, .05));
    k.plaque('bronze', J.monture, lisse([[0, -.11], [.08, -.04], [.09, .05], [.04, .13], [0, .17], [-.04, .13], [-.09, .05], [-.08, -.04]], 2), .022, 0, .0, 0, { bord: .008 });
    k.tore('or', J.monture, .058, .012, 0, .03, .016, { n: 24, sy: 1.25 });
    k.boule('gemme', J.couleur, .056, 0, .03, .02, { n: 7, sz: .55, sy: 1.3 });
    for (const s of [-1, 1]) k.plaque('bronze', J.monture, lisse([[0, 0], [.07, .03], [.11, .08], [.05, .07]].map(([x, y]) => [s * x, y]), 2), .016, s * .06, -.07, -.004, { bord: .005 });
    k.tire();
  } else if (J?.type === 'fiole') { // fiole ronde au liquide lumineux, col d'argent, bouchon, griffes
    const r = J.taille ?? .075, yb = .085;
    k.pousse(...pos(0, J.y ?? .02, .03 + r * .55));
    k.boule('cristal', J.liquide, r * .9, 0, yb, 0, { n: 28, sy: .95 });
    k.eclat = 1.6; k.boule('lumineux', J.lueur || J.liquide, r * .45, 0, yb - .01, r * .4, { n: 12, sz: .5 }); k.eclat = 2.5;
    for (const [x, y, q] of [[.3, .25, .14], [-.15, .45, .1], [.1, .55, .08]]) k.boule('lumineux', '#e8fff6', r * q, r * x, yb + r * (y - .2), r * .86, { n: 8 });   // bulles
    k.cyl(o.metalNom, o.metal, .026, .03, .05, 16, 0, yb + r * .75, 0);
    k.cyl('bois', '#9a6a3c', .022, .02, .035, 12, 0, yb + r * .75 + .05, 0);
    k.tore(o.metalNom, o.clair, .03, .008, 0, yb + r * .78, 0, { rx: Math.PI / 2, n: 16 });
    for (let j = 0; j < 4; j++) { const b = j / 4 * Math.PI * 2 + Math.PI / 4; k.tube(o.metalNom, o.metal, [[Math.sin(b) * r * .2, yb - r * 1.05, Math.cos(b) * r * .2], [Math.sin(b) * r * .9, yb - r * .5, Math.cos(b) * r * .9], [Math.sin(b) * r * .98, yb + r * .15, Math.cos(b) * r * .98]], .009, 10, 5); }
    k.boule(o.metalNom, o.metal, .02, 0, yb - r * 1.02, 0, { n: 10 });
    k.plaque('lumineux', '#ffffff', etoile(.02, .005, 4), .003, -r * .35, yb + r * .4, r * .82);
    k.tire();
  }
  const g = new THREE.Group(); g.add(monter(k)); return g;
}
