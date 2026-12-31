/* ROBE : longue robe d'étoffe sur un porteur invisible (torse.js), jupe évasée plissée jusqu'aux pieds, manches en cloche doublées,
   étole qui descend des épaules à l'ourlet, ourlet et poignets brodés, ceinture d'étoffe nouée, capuche rabattue, broche.
   robe({ etoffe, etoffe2, etole, doublure, broderie, clair, longueur, evase, manche: { L, a, evase }, etoiles, capuche, ceinture, broche: 'chouette' | 'etoile' | null, gemme,
         camail: { couleur, bord } (pèlerine sur les épaules) })
   Repère : ourlet vers y = longueur, épaules vers y = .9, poitrine vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, surface, vers, uni, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { corps, encolure, jupe, manche, ceinturer, poser, etoffe } from './torse.js';

const ovale = (a, b, n = 28, dy = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [Math.cos(t) * a, dy + Math.sin(t) * b]; });

export function robe(P = {}) {
  const o = { etoffe: '#e4e6ee', etoffe2: '#aeb2c4', etole: '#6a3aa8', doublure: '#4a2378', broderie: '#d9b25a', clair: '#f4dc93', longueur: -1.25, evase: .2, manche: {}, camail: null,
    etoiles: true, capuche: true, ceinture: '#6a3aa8', broche: 'chouette', gemme: '#8a4fe0', ...P };
  const T = etoffe(rgb(o.etoffe), rgb(o.etoffe2), 4), ET = rgb(o.etole), DB = rgb(o.doublure), BR = rgb(o.broderie);
  const M = [1, -1].map(s => manche(s, { L: .8, a: .27, av: .16, r0: .14, r1: .13, evase: .14, ...o.manche }));
  const CA = o.camail && rgb(o.camail.couleur), CB = o.camail && rgb(o.camail.bord), basCam = (x, z) => .5 + .1 * Math.min(1, Math.abs(x) / .3) ** 2 + .06 * pas01(.1, -.2, z) + .012 * Math.sin(Math.atan2(x, z) * 16);
  const camail = (x, y, z) => moins(Math.max(corps(x, y, z) - .075, basCam(x, z) - y), encolure(x, y, z) - .01, .03);
  const bas = a => o.longueur + .02 * Math.sin(a * 10);
  const tronc = (x, y, z) => {
    const a = Math.atan2(x, z);
    let d = corps(x, y, z) - .035;
    d = uni(d, jupe(x, y, z, .31, o.evase) - .03 * Math.sin(a * 10 + 1) * pas01(.2, -.5, y), .08);
    d = Math.max(d, bas(a) - y);
    d = moins(d, encolure(x, y, z), .04);
    return d - .006 * (bruit3(x * 6, y * 4, z * 6) - .5);
  };
  const capuche = (x, y, z) => { // capuche rabattue : un bourrelet d'étoffe dans le dos, sous la nuque
    const Z = z + .2, Y = y - .82; let d = Math.hypot(Math.hypot(x * .9, Y * 1.1) - .17, Z) - .07; return Math.max(d, -z - .02 - .5 * Y + 0 * x, Y - .24, -Y - .12);
  };
  const f = (x, y, z) => { let d = uni(tronc(x, y, z), Math.min(M[0].f(x, y, z), M[1].f(x, y, z)), .05); if (o.capuche) d = uni(d, capuche(x, y, z), .04); if (o.camail) d = Math.min(d, camail(x, y, z)); return d; };
  const etole = (x, y) => Math.abs(Math.abs(x) - .1 - .06 * pas01(.3, o.longueur, y)) < .055;           // deux bandes de part et d'autre du milieu
  const teinte = (x, y, z, nx, ny) => {
    if (o.camail && camail(x, y, z) < .008 && corps(x, y, z) > .05) { const e = y - basCam(x, z); return e < .04 || encolure(x, y, z) < .03 ? CB : mele(CA, fois(CA, 1.3), .35 * Math.max(0, ny)); }
    for (const m of M) { const t = m.t(x, y, z); if (t > .5 && t < 1.3 && m.f(x, y, z) < tronc(x, y, z) - .002) { if (t > .97) return fois(DB, .8); if (t > .84) return mele(BR, fois(BR, 1.2), .3 * Math.max(0, ny)); return T(x, y, z, ny); } }
    if (o.capuche && capuche(x, y, z) < tronc(x, y, z) - .002) return mele(DB, fois(DB, 1.3), .3 * Math.max(0, ny));
    const a = Math.atan2(x, z); if (y < bas(a) + .045) return BR; if (y < bas(a) + .085) return ET;
    if (z > 0 && y < .97 && etole(x, y)) { const e = Math.abs(Math.abs(x) - .1 - .06 * pas01(.3, o.longueur, y)); return e > .042 ? BR : mele(ET, fois(ET, 1.25), .3 * Math.max(0, ny)); }
    return T(x, y, z, ny);
  };
  const g = new THREE.Group(); g.userData.manches = M;
  g.add(piece('tissu', sculpte(f, [-.9, o.longueur - .04, -.62, .9, 1.06, .66], .012, { couleur: teinte, ombre: .6 })));
  const k = new Kit(71); k.varie = .03;
  if (o.ceinture) { const yc = .3, C = rgb(o.ceinture); // ceinture d'étoffe nouée, deux pans
    g.add(piece('tissu', sculpte(ceinturer(tronc, [0, 1, 0], yc, .034, .012), [-.42, yc - .05, -.33, .42, yc + .05, .35], .008, { couleur: (x, y, z, nx, ny) => mele(C, fois(C, 1.3), .35 * Math.max(0, ny)), ombre: .4 })));
    poser(k, tronc, [-.1, yc, .6], [0, 0, -1], .02); k.boule('tissu', o.ceinture, .045, 0, 0, 0, { n: 14, sz: .6 });
    for (const s of [1, -1]) { k.pousse(0, -.02, .01, 0, 1, 0, s * .2); k.boite('tissu', o.ceinture, .05, .26, .02, 0, -.27, 0); k.boite('or', o.broderie, .052, .03, .024, 0, -.28, 0); k.tire(); }
    k.tire();
  }
  if (o.etoiles) for (const s of [1, -1]) for (const y of (o.camail ? [.3, 0, -.3, -.6, -.9] : [.75, .5, .05, -.25, -.55])) { const x = s * (.1 + .06 * pas01(.3, o.longueur, y)); poser(k, tronc, [x, y, .9], [0, 0, -1], .004); k.plaque('or', o.clair, etoile(.04, .016, 5), .008, 0, 0, 0, { bord: .002 }); k.tire(); }
  if (o.camail) for (const [x, y] of [[-.3, .66], [.3, .66], [-.2, .58], [.2, .58], [-.36, .78], [.36, .78]]) { poser(k, camail, [x, y, .9], [0, 0, -1], .004); k.plaque('or', o.clair, etoile(.032, .013, 5), .008, 0, 0, 0, { bord: .002 }); k.tire(); }
  if (o.broche === 'chouette') { // chouette d'or aux yeux de gemme
    poser(k, o.camail ? camail : tronc, [0, .7, .6], [0, 0, -1], .012); k.pousse(0, 0, 0, 0, 1.35);
    k.plaque('or', o.broderie, ovale(.06, .075, 28, -.01), .02, 0, 0, 0, { bord: .005 });
    for (const s of [1, -1]) { k.plaque('or', o.broderie, [[s * .02, .045], [s * .062, .045], [s * .058, .1]], .018, 0, 0, 0, { bord: .003 }); k.tore('or', o.clair, .022, .006, s * .026, .025, .014, { n: 16 }); k.boule('gemme', o.gemme, .018, s * .026, .025, .016, { n: 6, sz: .6 }); }
    k.plaque('or', o.clair, [[-.012, .004], [.012, .004], [0, -.02]], .01, 0, 0, .016);
    for (let i = 0; i < 3; i++) k.tore('or', o.clair, .016, .004, (i - 1) * .022, -.045, .014, { n: 12, arc: Math.PI, rz: Math.PI });
    k.tire(); k.tire();
  }
  if (o.broche === 'etoile') { poser(k, tronc, [0, .78, .6], [0, 0, -1], .012); k.plaque('or', o.broderie, etoile(.075, .032, 8), .02, 0, 0, 0, { bord: .004 }); k.boule('gemme', o.gemme, .032, 0, 0, .014, { n: 6, sz: .6 }); k.tire(); }
  g.add(monter(k)); return g;
}
