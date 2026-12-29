/* LE PUBLIC : des dizaines de supporters légers, chacun fait de quelques pièces communes (jambes, buste, tête, coiffure, bras). Ils sautent, agitent un bras, tapent des mains ou font la ola. */
import { THREE, PI, TAU, sin, cos, abs, max, hasard, lot, fut, sous, K, D2, PEAU, allege } from './outils.js';
import { pois } from './gens.js';
const M = new THREE.Matrix4(), A = new THREE.Matrix4(), B = new THREE.Matrix4(), R = new THREE.Matrix4(), HAUTS = ['#ffcf1f', '#ff6fae', '#2a9be0', '#ff8226', '#7a4fd0', '#37b46a', '#fdf6e6', '#e8433a', '#1fb6b2'], BASC = ['#3d5a94', '#6b5a48', '#2f4668', '#e4cf9f', '#54424e'], CHEV = ['#3a2418', '#7a4a26', '#c98a3c', '#1f1a20', '#b8b2ac', '#a8452a'];
const buste = k => { k.add('lisse', fut([[.4, .1, .082], [.52, .099, .078], [.63, .11, .076], [.71, .036, .034]], { n: 7, haut: false }), '#ffffff'); };
const DESSIN = {
  jambes: k => { for (const v of D2) { k.cyl('lisse', '#ffffff', .052, .04, .4, 5, v * .052, .03, 0, { ouvert: 1 }); k.boule('lisse', '#5a4a4a', 1, v * .054, .03, .025, { n: 5, sx: .045, sy: .032, sz: .072 }); } },
  buste, pois: k => { buste(k); k.pousse(0, .58, -.09); pois()(k); k.tire(); },
  tete: k => { k.boule('lisse', '#ffffff', .137, 0, .855, 0, { n: 11, sy: 1.03 }); for (const v of D2) { k.boule('lisse', '#1d1720', 1, v * .05, .875, .124, { n: 4, sx: .018, sy: .025, sz: .013 }); k.boule('lisse', '#ffffff', .026, v * .138, .85, 0, { n: 5 });  } k.boule('lisse', '#7a1f2a', 1, 0, .8, .118, { n: 5, sx: .036, sy: .026, sz: .016 }); k.boule('lisse', '#f4d0b8', .018, 0, .845, .14, { n: 5 }); },
  cheveux: k => { k.boule('lisse', '#ffffff', 1, 0, .885, -.022, { n: 10, sx: .148, sy: .132, sz: .137 }); k.boule('lisse', '#ffffff', .05, .06, .99, .05, { n: 6 }); },
  long: k => { k.boule('lisse', '#ffffff', 1, 0, .885, -.022, { n: 10, sx: .15, sy: .132, sz: .137 }); k.boule('lisse', '#ffffff', 1, 0, .8, -.08, { n: 9, sx: .13, sy: .16, sz: .075 }); },
  bob: k => { k.tour('lisse', '#ffffff', [[.205, .0], [.2, .012], [.146, .045], [.138, .115], [0, .135]], 12, 0, .885, -.01); k.cyl('lisse', '#6b6b78', .146, .15, .02, 12, 0, .935, -.01); },
  casquette: k => { k.dome('lisse', '#ffffff', .15, 0, .885, -.005, { n: 11, sy: .82 }); k.boule('lisse', '#d8d8e0', 1, 0, .9, .14, { n: 7, sx: .08, sy: .012, sz: .065 }); },
  bras: k => { k.cyl('lisse', '#ffffff', .036, .026, .27, 5, 0, -.28, 0, { ouvert: 1 }); k.boule('lisse', '#ffffff', .037, 0, -.3, 0, { n: 5 }); },
  fanion: k => { k.cyl('lisse', '#fff2d8', .009, .009, .42, 4, 0, -.68, 0); k.plaque('lisse', '#ffffff', [[0, -.66], [.24, -.57], [0, -.47]], .012); }
};
export class Foule {
  constructor(g = 4) { this.P = []; this.r = hasard(g); }
  /* o : { s, c (haut), b (bas), p (peau), coif: cheveux|long|bob|casquette, cc (sa couleur), f: 'saute'|'agite'|'bat'|'ola'|'pose', drap, pois, ph } */
  ajoute(k, x, y, z, ry = 0, o = {}) { const r = this.r, s = o.s ?? .92 + .12 * r(), q = r(), coif = o.coif ?? (q < .34 ? 'cheveux' : q < .55 ? 'long' : q < .78 ? 'bob' : 'casquette'), c = o.c ?? HAUTS[r() * 9 | 0]; this.P.push({ M: k.M.at(-1).clone().multiply(A.makeRotationY(ry).setPosition(x, y, z)).multiply(B.makeScale(s, s, s)), c, b: o.b ?? BASC[r() * 5 | 0], p: PEAU[o.p ?? (r() * 5 | 0)], coif, cc: o.cc ?? (coif === 'bob' ? ['#ffcf1f', '#ffffff', '#ff8fb8', '#8fd8f0'][r() * 4 | 0] : coif === 'casquette' ? HAUTS[r() * 9 | 0] : CHEV[r() * 6 | 0]), f: o.f ?? ['saute', 'agite', 'bat', 'agite'][r() * 4 | 0], drap: o.drap ?? null, pois: o.pois ?? r() < .12, ph: o.ph ?? r() * 6.3, x }); return this; }
  fini() { const P = this.P, G = sous(), n = P.length, L = this.L = {}, faire = (nom, Q, t) => { if (!Q.length) return; const l = lot(DESSIN[nom], Q.length, { teintes: Q.map(t), varie: 0 }); G.add(l.groupe); L[nom] = { l, Q }; };
    faire('jambes', P, p => p.b); faire('buste', P.filter(p => !p.pois), p => p.c); faire('pois', P.filter(p => p.pois), () => '#ffffff'); faire('tete', P, p => p.p); for (const c of ['cheveux', 'long', 'bob', 'casquette']) faire(c, P.filter(p => p.coif === c), p => p.cc); faire('bras', [...P, ...P], p => p.p); faire('fanion', P.filter(p => p.drap), p => p.drap); this.n = n; this.groupe = G; return this; }
  maj(t) { const { L, P, n } = this;
    for (const p of P) { let y = 0, a = .25, b = 0, d = .25, e = 0, w = 0; const T = t * 5 + p.ph;
      if (p.f === 'saute') { const s = max(0, sin(T)); y = .11 * s; a = d = 2.5 + .35 * s; } else if (p.f === 'ola') { const s = max(0, sin(t * 1.5 - p.ph)) ** 3; y = .09 * s; a = d = .3 + 2.5 * s; b = e = .5 * (1 - s); } else if (p.f === 'bat') { const s = .5 + .5 * sin(T * 1.6); a = d = -.12 - .34 * s; b = e = 1.5; y = .015 * s; } else if (p.f === 'agite') { d = 2.55 + .4 * sin(T); y = .02 * abs(sin(T * .5)); w = .06 * sin(T * .5); } else { a = d = .3; b = e = 0; w = .03 * sin(T * .3); }
      p.m = (p.m ||= new THREE.Matrix4()).copy(p.M).multiply(A.makeRotationZ(w).setPosition(0, y, 0)); p.a = a; p.b2 = b; p.d = d; p.e = e; }
    for (const nom in L) { const { l, Q } = L[nom]; Q.forEach((p, i) => { if (nom === 'jambes') { l.met(i, p.m); return; } if (nom === 'bras' || nom === 'fanion') { const v = nom === 'fanion' || i >= n ? 1 : -1, a = v > 0 ? p.d : p.a, b = v > 0 ? p.e : p.b2; M.copy(p.m).multiply(A.makeRotationZ(v * a).setPosition(v * .108, .645, 0)).multiply(R.makeRotationX(-b)); l.met(i, M); } else l.met(i, p.m); }); l.fini(); } }
}
