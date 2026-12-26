/* LE KIOSQUE-CERVEAU. Repère du cerveau : +z = avant (front), +x = gauche du corps. Deux hémisphères, sillons, quatre lobes teintés (frontal, pariétal, temporal, occipital),
   cervelet derrière et dessous, tronc cérébral qui descend au centre et devient la moelle épinière : c'est le pilier du kiosque. */
import { Kit, C, vif, tore, anneau, colonne, tourne, marches, buis, THREE, PI, sin, cos } from './communs.js';
import { ell, seg3, chaine, sculpter, poser, finir, ombreur } from './sculpt.js';
import { hasard } from '../../socle/index.js';
export const HC = 3.42; // hauteur du centre du cerveau
const T = ['#eda59a', '#efc095', '#dd8d92', '#c6a0c4'].map(c => new THREE.Color(c));
function ondes(n, k, g) { const r = hasard(g), L = []; for (let i = 0; i < n; i++) { const y = r(-1, 1), a = r(0, 2 * PI), q = Math.sqrt(1 - y * y) * k * r(.85, 1.15); L.push([q * cos(a), y * k, q * sin(a), r(0, 6.28)]); } return (x, y, z) => { let s = 0, a = 0, b = 0, c = 0; for (const o of L) { const p = o[0] * x + o[1] * y + o[2] * z + o[3], q = sin(p); s += cos(p); a += o[0] * q; b += o[1] * q; c += o[2] * q; } return Math.abs(s) / (Math.hypot(a, b, c) + 2); }; } // distance au sillon le plus proche
/* Repères de surface : sillon central (oblique en bas et en avant), scissure latérale, limite de l'occipital */
const central = (y, z) => z - (-.12 + (1.25 - y) * .5), laterale = (y, z) => y - (-.34 - (z - 1.1) * .22), occip = (y, z) => z - (-1.28 + (1 - y) * .2);
export function cerveau(k) {
  const o = ondes(9, 10.5, 5), f = (x, y, z) => o(x < 0 ? x - 3.1 : x, y, z), un = q => [ell(q * .8, .16, .05, .92, 1.16, 1.98, { k: .1 }), ell(q * .72, .1, .95, .78, .94, 1.02, { k: .2 }), ell(q * .62, .06, -1.25, .66, .84, .84, { k: .2 }), ...chaine([[q * 1.02, -.62, 1.02, .34], [q * 1.2, -.58, .3, .46], [q * 1.12, -.44, -.7, .42]], { k: .06 })];
  poser(k, 'nacre', sculpter({ min: [-1.95, -1.25, -2.2], max: [1.95, 1.5, 2.2], pas: .075, lisser: 1, leger: 1.2, F: [...un(1), ...un(-1).map(p => ({ ...p, k: .1 }))], marge: .06,
    relief: (x, y, z, d) => { if (d > .32 || d < -.3) return d; const a = Math.abs(x), g = f(x, y, z); d += .115 * Math.exp(-((g / .062) ** 2)); if (y > -.35) d += .3 * Math.exp(-((a / .08) ** 2)); if (a > .22 && y > -.25) { const c = central(y, z) / 1.12; d += .09 * Math.exp(-((c / .07) ** 2)); } if (a > .8 && z > -.75 && z < 1.35) { const l = laterale(y, z); d += .12 * Math.exp(-((l / .075) ** 2)); } return d; },
    teinte: (x, y, z, n, c) => { const a = Math.abs(x), g = f(x, y, z), i = a > .55 && laterale(y, z) < 0 && occip(y, z) > .06 ? 2 : occip(y, z) < 0 ? 3 : central(y, z) > 0 ? 0 : 1; return c.copy(T[i]).multiplyScalar(1.05 - .52 * Math.exp(-((g / .06) ** 2))); } }));
  const cc = new THREE.Color('#d9857c'); poser(k, 'nacre', sculpter({ min: [-1.3, -1.6, -2.05], max: [1.3, -.45, -.4], pas: .05, F: [...[-1, 1].map(q => ell(q * .56, -1, -1.26, .72, .46, .62, { k: .1 })), ell(0, -.98, -1.2, .3, .42, .56, { k: .06 })], relief: (x, y, z, d) => Math.abs(d) < .2 ? d + .028 * cos((y + .16 * z * z * .4) * 46) + .05 * Math.exp(-(((Math.abs(x) - .17) / .04) ** 2)) : d, teinte: (x, y, z, n, c) => c.copy(cc).multiplyScalar(.86 + .16 * cos((y + .064 * z * z) * 46 + PI)) }));
  poser(k, 'nacre', sculpter({ min: [-.6, -HC + .3, -1], max: [.6, -.4, .25], pas: .05, F: [ell(0, -.62, -.18, .36, .34, .34, { c: '#f0cfa4', k: .1 }), ell(0, -1, -.3, .43, .36, .4, { c: '#f0cfa4', k: .08 }), ...chaine([[0, -1.2, -.42, .32], [0, -1.55, -.5, .26], [0, -2, -.5, .19], [0, -HC + .32, -.5, .19]], { c: '#f3dab2', k: .1 })] }));
}
/* Rend le groupe et l'animation : des influx nerveux descendent et remontent la moelle */
export function kiosque(k, G, x, y, z) {
  k.dans(x, y, z, 0, 1, () => {
    vif(k, 'pierre', C.soub, [[2.5, -.7], [2.46, .14]], 48); vif(k, 'lisse', C.clair, [[2.46, .14], [2.54, .17], [2.54, .24], [0, .24]], 48); vif(k, 'pierre', C.pierre, [[2.1, .2], [2.08, .42]], 48); vif(k, 'lisse', C.clair, [[2.08, .42], [2.16, .44], [2.16, .52], [0, .52]], 48); anneau(k, 'lisse', C.rose, 1.5, 1.6, .015, 0, .52, 0); anneau(k, 'lisse', C.turq, .95, 1.02, .015, 0, .52, 0);
    tourne(8, a => { colonne(k, sin(a) * 1.78, .52, cos(a) * 1.78, 1.62, .105); }, PI / 8); vif(k, 'lisse', C.clair, [[1.55, 2.14], [1.96, 2.14], [2, 2.22], [2, 2.32], [2.08, 2.38], [2.08, 2.46], [1.5, 2.46], [1.5, 2.14]], 48); vif(k, 'lisse', C.corail, [[2.012, 2.24], [2.012, 2.31]], 48); tourne(16, a => k.boule('metal', C.or, .05, sin(a) * 2.05, 2.27, cos(a) * 2.05, { n: 7 }));
    tourne(8, a => k.dans(sin(a) * 1.78, 2.44, cos(a) * 1.78, a, 1, () => k.tour('lisse', C.clair, [[.11, 0], [.13, .05], [.09, .1], [.14, .2], [.1, .3], [.001, .36]], 10)), PI / 8); // boutons qui portent le cerveau
    tore(k, 'lisse', C.clair, .5, .09, 0, .56, -.0, { rx: PI / 2 }); k.dans(0, 0, 2.05, 0, 1, () => marches(k, 1.2, 1.5, .5, .75, 3));
    for (let i = 0; i < 5; i++) { const a = PI * (.62 + i * .19); k.dans(sin(a) * 1.36, .52, cos(a) * 1.36, a + PI, 1, () => { k.boite('lisse', C.clair, .62, .22, .28, 0, 0, 0); k.boite('tissu', C.corail, .6, .05, .27, 0, .22, 0); }); }
  });
  const kb = new Kit(3); cerveau(kb); const g = finir(kb, { ombre: false }); g.add(ombreur({ min: [-1.95, -1.6, -2.2], max: [1.95, 1.5, 2.2], pas: .2, F: [-1, 1].flatMap(q => [ell(q * .74, .12, 0, .9, 1.08, 1.9, { k: .2 }), ell(q * .9, -.5, .1, .5, .5, 1, { k: .2 }), ell(q * .5, -1, -1.2, .7, .42, .6, { k: .1 })]) }, .1)); g.position.set(x, y + HC, z); g.rotation.y = -1.08; G.add(g); // le front regarde vers la gauche de l'image
  const ki = new Kit(4); ki.eclat = 2.4; ki.boule('lumineux', '#7ff0e4', .06, 0, 0, 0, { n: 8 }); const I = Array.from({ length: 6 }, () => { const o = ki.groupe({ ombre: false }); return o; }); I.slice(1).forEach(o => o.children.length || o.add(I[0].children[0].clone())); I.forEach(o => g.add(o));
  return t => { I.forEach((o, i) => { const h = i % 2, u = (t * .32 + i / 6) % 1, v = h ? 1 - u : u, a = i * 1.05, r = .21 + .06 * sin(u * PI); o.position.set(cos(a) * r, -HC + .6 + v * (HC - 1.9), -.5 + sin(a) * r); }); };
}
