/* CAPE : grande cape d'étoffe posée sur des épaules invisibles, ouverte devant sur sa doublure, plis qui s'évasent jusqu'à l'ourlet,
   capuche levée (creux sombre) ou rabattue dans le dos, fermoir au cou. Bord qui s'effiloche en fumée, au choix.
   cape({ etoffe, etoffe2, doublure, bord, matiere: 'tissu' | 'velours' | 'chatoyant', doublureMatiere: 'tissu' | 'velours' | 'miroir',
          capuche: 'levee' | 'rabattue' | null, col: col montant évasé derrière la nuque, longueur, evase, ouverture, fumee: couleur | null, fermoir: { metal, clair, gemme } })
   Repère : ourlet vers y = longueur, épaules vers y = .9, devant vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, uni, moins, oeuf, os2, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece, matiere } from '../matieres.js';

/* sépare une géométrie sculptée en deux selon un test sur le centre de chaque triangle (endroit / envers) */
function partager(geo, envers) {
  const p = geo.attributes.position.array, I = geo.index.array, A = [], B = [];
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; (envers((p[a] + p[b] + p[c]) / 3, (p[a + 1] + p[b + 1] + p[c + 1]) / 3, (p[a + 2] + p[b + 2] + p[c + 2]) / 3) ? B : A).push(I[i], I[i + 1], I[i + 2]); }
  return [A, B].map(L => { const g = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color']) g.setAttribute(n, geo.attributes[n]); g.setIndex(L); return g; });
}
let chatoyant; const matChatoyant = () => chatoyant ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .38, metalness: .35, iridescence: .9, iridescenceIOR: 1.5, iridescenceThicknessRange: [220, 560], sheen: .35, sheenRoughness: .4, sheenColor: new THREE.Color('#bcd8ff'), envMapIntensity: .7 });

export function cape(P = {}) {
  const o = { etoffe: '#1a1828', etoffe2: '#34304e', doublure: '#4a2378', bord: null, matiere: 'velours', doublureMatiere: 'velours', capuche: 'levee', col: false, longueur: -.95, evase: .3, ouverture: .26, fumee: null,
    fermoir: { metal: 'argent', clair: '#d8dee8', gemme: '#8a4fe0' }, ...P };
  const E1 = rgb(o.etoffe), E2 = rgb(o.etoffe2), DB = rgb(o.doublure), BD = o.bord && rgb(o.bord), FU = o.fumee && rgb(o.fumee), ep = .03;
  const bas = (a, x, z) => o.longueur + .035 * Math.sin(a * 7 + 1) + (o.fumee ? .16 * (bruit3(x * 7 + 3, z * 7, 2) - .5) + .1 * Math.max(0, Math.sin(a * 13)) : 0);
  /* volume extérieur : épaules arrondies, puis un cône plissé qui s'évase */
  const S = (x, y, z) => {
    const a = Math.atan2(x, z);
    let d = uni(oeuf(x, y - .62, z + .01, .45, .38, .31), Math.max((Math.hypot(x, z * 1.18 + .02) - .37 - o.evase * Math.max(0, .72 - y)) * .9, y - .7), .14);
    return d - .028 * Math.sin(a * 8 + .6 + 1.5 * bruit3(x * 3, y * 2, z * 3)) * pas01(.55, -.4, y);
  };
  const H = (x, y, z) => oeuf(x, y - 1.13, z + .04, .23, .27, .26);          // tête de la capuche levée
  const ouvert = (x, y, z) => Math.max(Math.abs(x) - .025 - o.ouverture * pas01(.8, o.longueur, y) - .05 * pas01(.86, .96, y), -z);
  const f = (x, y, z) => {
    const s = S(x, y, z), a = Math.atan2(x, z);
    let d = Math.max(s, -s - ep, bas(a, x, z) - y);
    d = moins(d, os2(x, y, z, [0, .84, .02], [0, 1.5, .02], .16, .22), .03);   // encolure
    d = moins(d, ouvert(x, y, z), .015);
    if (o.capuche === 'levee') { // capuche : coque autour d'une tête absente, visage ouvert, pointe dans le dos
      const h = uni(H(x, y, z), os2(x, y, z, [0, 1.26, -.12], [0, 1.08, -.36], .07, .015), .06);
      let c = Math.max(h, -h - ep); c = moins(c, Math.max(Math.hypot(x * 1.05, (y - 1.1) * .82) - .17, -z - .02), .03); c = Math.max(c, .86 - y);
      d = uni(d, c, .05);
    }
    if (o.col) { const a = Math.atan2(x, -z), r = .19 + .42 * Math.max(0, y - .84) ** 1.2; let c = Math.abs(Math.hypot(x, z + .04) - r) - .016; c = Math.max(c, .84 - y, y - 1.2 + .06 * Math.abs(Math.sin(a * 3)) + .1 * (a / 1.9) ** 2, Math.abs(a) - 1.9); d = uni(d, c, .03); }
    if (o.capuche === 'rabattue') { const Y = y - .86, Z = z + .26; let c = Math.hypot(Math.hypot(x * .82, Y * 1.3) - .18, Z * 1.1) - .065; c = Math.max(c, Y - .2, -Y - .2, z + .08); d = uni(d, c - .006 * Math.sin(x * 40), .04); }
    return d;
  };
  const envers = (x, y, z) => { if (o.col && y > .9 && z < .1) { const r = .19 + .42 * Math.max(0, y - .84) ** 1.2; if (Math.abs(Math.hypot(x, z + .04) - r) < .03) return Math.hypot(x, z + .04) < r; } const s = S(x, y, z); if (o.capuche === 'levee' && y > .86) { const h = H(x, y, z); if (h < .04) return h < -ep * .5; } return s < -ep * .5 && y < .98; };
  const teinte = (x, y, z, nx, ny) => {
    const a = Math.atan2(x, z), hb = y - bas(a, x, z);
    if (envers(x, y, z)) { const c = o.capuche === 'levee' && y > .9 && H(x, y, z) < .02 ? fois(DB, .25) : mele(DB, fois(DB, 1.3), .3 * Math.max(0, ny)); return c; }
    let c = mele(E1, E2, .3 + .5 * bruit3(x * 4, y * 3, z * 4)); c = mele(c, fois(E2, 1.25), .35 * Math.max(0, ny));
    if (BD && (hb < .05 || Math.abs(ouvert(x, y, z)) < .03)) return BD;
    if (FU) c = mele(c, FU, .9 * pas01(.35, 0, hb));
    return c;
  };
  const g = new THREE.Group(), geo = sculpte(f, [-.86, o.longueur - .2, -.72, .86, 1.44, .52], .011, { couleur: teinte, ombre: .65 });
  const [dehors, dedans] = partager(geo, envers);
  const m = n => n === 'chatoyant' ? matChatoyant() : matiere(n);
  for (const [gg, n] of [[dehors, o.matiere], [dedans, o.doublureMatiere]]) { const me = new THREE.Mesh(gg, m(n)); me.name = n; me.castShadow = me.receiveShadow = true; g.add(me); }
  const k = new Kit(91); k.varie = .03;
  if (o.fumee) { // volutes de fumée qui s'échappent de l'ourlet : chapelets de boules fondues qui s'enroulent et s'amincissent
    const r = k.r, B = []; for (let i = 0; i < 9; i++) { const a = -2.5 + i * .62 + r(-.15, .15), R = .7 + r(0, .06); let x = Math.sin(a) * R, z = Math.cos(a) * R * .85, y = o.longueur + r(-.04, .04);
      for (let j = 0; j < 7; j++) { const t = j / 6; B.push([x, y, z, .055 * (1 - t * .75)]); const w = (i % 2 ? 1 : -1) * (j * .9); x += Math.sin(a) * .03 + Math.cos(w) * .035; z += Math.cos(a) * .03 + Math.sin(w) * .02; y -= .035; } }
    const fu = (x, y, z) => { let d = 9; for (const [a, b, c, rr] of B) { if (Math.abs(x - a) > .2 || Math.abs(z - c) > .2) continue; const q = Math.hypot(x - a, y - b, z - c) - rr; d = d > 8 ? q : uni(d, q, .035); } return Math.min(d, .2); };
    g.add(piece('velours', sculpte(fu, [-.95, o.longueur - .4, -.8, .95, o.longueur + .12, .9], .009, { couleur: (x, y, z) => mele(FU, fois(FU, 1.45), pas01(o.longueur, o.longueur - .3, y)), ombre: .3 })));
  }
  { // fermoir au cou : deux plaques reliées par une chaînette, gemme au milieu
    const F = o.fermoir, y = .86, z = .3;
    for (const s of [1, -1]) { k.pousse(s * .1, y, z - .02, s * .35, 1, -.25); k.cyl(F.metal, F.clair, .045, .045, .016, 24, 0, 0, 0, { rx: Math.PI / 2 }); k.tore(F.metal, F.clair, .04, .007, 0, 0, .01, { n: 24 }); k.tire(); }
    k.tube(F.metal, F.clair, [[-.1, y - .02, z + .0], [0, y - .05, z + .03], [.1, y - .02, z]], .008, 12, 6);
    if (F.gemme) { k.pousse(0, y - .05, z + .045, 0, 1, -.2); k.tore(F.metal, F.clair, .042, .011, 0, 0, 0, { n: 24 }); k.boule('gemme', F.gemme, .04, 0, 0, .006, { n: 7, sz: .6 }); k.tire(); }
  }
  g.add(monter(k)); return g;
}
