/* FAÇADES DES CAPITALES, cinq ou six par continent, et les petits arbres qui vont avec. Repère : façade dans le plan z = 0, +z vers la rue, profondeur 0,34, pied à y = 0.
   maison(k, style, graine, dos) ; dos = version simple pour l'arrière de la tour. */
import { THREE, T, allege, coul, geo, perche, barre, rev, une, hasard, hach, gradins, nappe, contour, vitre, PI, TAU, sin, cos, abs, max, min } from './base.js';
const P = .34, NUIT = '#33415f', LUEUR = '#ffcf7a';
export const STYLES = {
  asie: [
    { l: .78, h: .62, m: 'platre', mur: '#c9412f', toit: 'courbe', tc: '#3f8f7a', nf: 3, ni: 1, cadre: '#7a2a20', colonnes: '#8f2a20' }, // Pékin : murs rouges, tuiles vernissées
    { l: .5, h: 1.02, m: 'platre', mur: '#f2cf62', toit: 'terrasse', tc: '#e0a83c', nf: 1, ni: 3, cadre: '#3f7f62', volets: '#3f7f62', balcon: '#3f7f62' }, // Hanoï : maison tube
    { l: .74, h: .78, m: 'platre', mur: '#e2a184', toit: 'chhatri', tc: '#f6e4cd', nf: 3, ni: 2, arc: 'ogive', cadre: '#fbeedd' }, // New Delhi : grès rose
    { l: .62, h: .92, m: 'lisse', mur: '#f4f1ea', toit: 'terrasse', tc: '#b9c0c9', nf: 2, ni: 3, cadre: '#6f7a88', bandeau: '#5fb0c8' }, // Tokyo, Séoul : petits immeubles
    { l: .72, h: .6, m: 'bois', mur: '#b0703a', toit: 'fleche', tc: '#e8993c', nf: 2, ni: 1, cadre: '#ffd98a', pignon: '#c23f2f' }, // Bangkok, Vientiane
    { l: .66, h: .84, m: 'platre', mur: '#7fc3c0', toit: 'dome', tc: '#2f8fb0', nf: 2, ni: 2, arc: 'ogive', cadre: '#f7ecd6' } // Tachkent, Douchanbé
  ],
  afrique: [
    { l: .76, h: .86, m: 'platre', mur: '#cf8a52', toit: 'banco', tc: '#c07a45', nf: 2, ni: 2, cadre: '#7a4526', torons: true }, // Bamako, Niamey : terre crue
    { l: .6, h: 1.0, m: 'platre', mur: '#ead3a0', toit: 'terrasse', tc: '#d9bd84', nf: 1, ni: 3, cadre: '#8a5a32', moucharabieh: '#8a5a32' }, // Le Caire
    { l: .7, h: .74, m: 'platre', mur: '#f08a5c', toit: 'pente', tc: '#c94f38', nf: 2, ni: 2, cadre: '#fff3dc', volets: '#2f8fa8', balcon: '#fff3dc' }, // Dakar, Praia
    { l: .58, h: .82, m: 'brique', mur: '#b8553c', toit: 'pignon', tc: '#8a4a3a', nf: 1, ni: 2, cadre: '#fbeedd', balcon: '#f0dcc0' }, // Antananarivo
    { l: .66, h: .96, m: 'lisse', mur: '#f7efe0', toit: 'terrasse', tc: '#e2743c', nf: 3, ni: 3, cadre: '#6f7a88', bandeau: '#4fa37a' }, // Nairobi, Kigali
    { l: .7, h: .7, m: 'platre', mur: '#fdf8ec', toit: 'dome', tc: '#fdf8ec', nf: 2, ni: 1, arc: 'plein', cadre: '#2f7fc4', volets: '#2f7fc4' } // Tunis
  ],
  europe: [
    { l: .5, h: .9, m: 'brique', mur: '#a8543f', toit: 'gradins', tc: '#5b5564', nf: 2, ni: 3, cadre: '#fbf1dc' }, // Amsterdam, Bruxelles
    { l: .78, h: .84, m: 'platre', mur: '#efe0c2', toit: 'mansarde', tc: '#6f7f96', nf: 3, ni: 3, cadre: '#ffffff', balcon: '#39404f' }, // Paris
    { l: .54, h: .92, m: 'platre', mur: '#e5a33c', toit: 'pignon', tc: '#b4532e', nf: 2, ni: 3, cadre: '#fff3dc' }, // Stockholm, Copenhague
    { l: .66, h: .8, m: 'lisse', mur: '#5f9fd0', toit: 'pente', tc: '#d0673c', nf: 2, ni: 2, cadre: '#ffffff', balcon: '#39404f', carreaux: '#dff0fb' }, // Lisbonne
    { l: .7, h: .76, m: 'platre', mur: '#f3ead9', toit: 'pente', tc: '#a8482f', nf: 3, ni: 2, cadre: '#6a4530', colombage: '#6a4530' }, // Berne
    { l: .6, h: .88, m: 'platre', mur: '#d98a9a', toit: 'bulbe', tc: '#4f9682', nf: 2, ni: 2, arc: 'plein', cadre: '#ffffff' } // Prague, Varsovie
  ],
  nord: [
    { l: .6, h: .9, m: 'brique', mur: '#b4553f', toit: 'tourelle', tc: '#4f5a70', nf: 2, ni: 3, cadre: '#fbf1dc' }, // Washington : maisons en rang
    { l: .74, h: .82, m: 'pierre', mur: '#cbb48c', toit: 'vert', tc: '#4f9f86', nf: 3, ni: 2, arc: 'ogive', cadre: '#efe2c4' }, // Ottawa : pierre et cuivre
    { l: .7, h: .74, m: 'platre', mur: '#e0457a', toit: 'terrasse', tc: '#f4c24a', nf: 2, ni: 2, arc: 'plein', cadre: '#ffe9b8', balcon: '#3a3340' }, // Mexico
    { l: .78, h: .86, m: 'platre', mur: '#7fcdb8', toit: 'terrasse', tc: '#fff3dc', nf: 3, ni: 2, arc: 'plein', cadre: '#fffaf0', colonnes: '#fffaf0', balcon: '#fffaf0' }, // La Havane
    { l: .62, h: .7, m: 'planches', mur: '#e8c84a', toit: 'pente', tc: '#c94a3a', nf: 2, ni: 1, cadre: '#ffffff', volets: '#3f8f7a', veranda: '#ffffff' } // Nassau, Belmopan
  ],
  sud: [
    { l: .6, h: .8, m: 'planches', mur: '#2f8fd0', toit: 'tole', tc: '#e8b52e', nf: 2, ni: 2, cadre: '#ffd23f', volets: '#d8402f', balcon: '#ffd23f' }, // Buenos Aires
    { l: .74, h: .76, m: 'platre', mur: '#fbf6ea', toit: 'pente', tc: '#c65a34', nf: 3, ni: 2, cadre: '#2f6fb0', balcon: '#2f6fb0' }, // Quito
    { l: .8, h: .66, m: 'lisse', mur: '#fdfdfb', toit: 'coupe', tc: '#fdfdfb', nf: 4, ni: 1, cadre: '#4f7fa8', colonnes: '#ffffff' }, // Brasilia
    { l: .56, h: .92, m: 'platre', mur: '#ef8f45', toit: 'pignon', tc: '#8a4a3a', nf: 1, ni: 3, cadre: '#fff3dc', volets: '#3f8f7a' }, // Bogota, Paramaribo
    { l: .66, h: .84, m: 'brique', mur: '#c26a48', toit: 'terrasse', tc: '#a8563c', nf: 2, ni: 3, cadre: '#fbeedd' } // Montevideo, La Paz
  ],
  oceanie: [
    { l: .76, h: .58, m: 'planches', mur: '#f6efe0', toit: 'tole', tc: '#c9503f', nf: 2, ni: 1, cadre: '#3f7f8f', veranda: '#fbf6ea' }, // Wellington
    { l: .74, h: .46, m: 'bois', mur: '#a8713f', toit: 'chaume', tc: '#d9b05a', nf: 3, ni: 1, cadre: '#6a4530', colonnes: '#8a5a38' }, // Apia : case ouverte
    { l: .66, h: .7, m: 'lisse', mur: '#e9eef0', toit: 'coupe', tc: '#d2504a', nf: 3, ni: 2, cadre: '#4f7f8f', bandeau: '#d2504a' } // Canberra
  ]
};
export function maison(k, s, g, dos = false) {
  const f = k.fins, { l, h } = s, m = s.m; k.boite(m, s.mur, l, h + .1, P, 0, -.1, -P / 2); toit(k, s, l, h, g, dos); if (dos) { for (const x of [-.2, .2]) f.boite('lisse', NUIT, .1, .16, .012, x * l, h * .45, .004); return; }
  f.boite('lisse', coul(s.mur).clone().multiplyScalar(.62), l + .015, .07, .02, 0, -.02, .006);
  const ni = s.ni, he = h / ni, w = min(.13, l / s.nf * .5), hw = min(.2, he * .56), arc = s.arc; for (let e = 0; e < ni; e++) for (let i = 0; i < s.nf; i++) {
    const x = (i - (s.nf - 1) / 2) * l / s.nf, porte = e === 0 && i === (g % s.nf), y = porte ? 0 : e * he + he * (e ? .24 : .3), H = porte ? min(.3, he * .78) : hw, c = porte ? ['#7a4526', '#2f6f7a', '#8a2f2f', '#3f6a45'][g % 4] : hach(g, e, i) < .3 ? LUEUR : NUIT;
    if (s.moucharabieh && !porte && e) { f.boite('lisse', s.moucharabieh, w * 2.1, H * 1.25, .1, x, y - .02, .05); for (let q = -2; q <= 2; q++) f.boite('lisse', '#d9a866', .008, H * 1.1, .01, x + q * w * .4, y, .104); for (const v of [.3, .7]) f.boite('lisse', '#d9a866', w * 2, .01, .01, x, y + H * 1.1 * v, .104); continue; }
    if (arc && !allege()) { f.boite('lisse', s.cadre, w + .05, H + .02, .014, x, y - .012, .006); vitre(f, 'lisse', s.cadre, w + .05, H * .0 + .0, arc, x, y + H + .008, .0135); vitre(f, 'lisse', c, w, H, arc, x, y, .015); } else { f.boite('lisse', s.cadre, w + .045, H + .045, .016, x, y - .02, .007); f.boite('lisse', c, w, H, .02, x, y, .008); if (!porte) { f.boite('lisse', s.cadre, .01, H, .024, x, y, .008); f.boite('lisse', s.cadre, w + .07, .016, .034, x, y - .03, .012); } }
    if (s.volets && !porte) for (const v of [-1, 1]) f.boite('lisse', s.volets, w * .46, H + .02, .016, x + v * (w * .76 + .012), y - .01, .012);
    if (s.balcon && !porte && e) { f.boite('lisse', s.mur, w + .14, .02, .075, x, y - .045, .037); f.boite('lisse', s.balcon, w + .14, .012, .01, x, y + .055, .072); for (let q = 0; q < 5; q++) f.boite('lisse', s.balcon, .009, .09, .009, x + (q - 2) * (w + .12) / 4, y - .03, .072); if (hach(g, i, e + 4) < .5) for (let q = 0; q < 3; q++) f.boule('lisse', ['#e8503a', '#ffb52e', '#e58fae'][(g + q) % 3], .024, x + (q - 1) * .06, y + .0, .06, { n: 5 }); }
  }
  for (let e = 1; e < ni; e++) if (!s.moucharabieh) f.boite('lisse', s.bandeau || coul(s.mur).clone().multiplyScalar(s.bandeau ? 1 : .8), l + .01, s.bandeau ? .045 : .018, .018, 0, e * he - .01, .007);
  if (s.colonnes) for (let i = 0; i < 4; i++) f.cyl('lisse', s.colonnes, .017, .02, h, 6, (i - 1.5) * l * .3, 0, .045);
  if (s.torons) for (const y of [.42, .74]) for (let i = 0; i < 5; i++) f.cyl('lisse', '#6a3f26', .011, .011, .11, 4, (i - 2) * l * .2, h * y - .055, .04, { rx: PI / 2 });
  if (s.colombage) { for (const x of [-.48, -.16, .16, .48]) f.boite('lisse', s.colombage, .022, h, .014, x * l, 0, .009); for (const y of [.5, .98]) f.boite('lisse', s.colombage, l, .024, .015, 0, h * y - .02, .009); }
  if (s.carreaux) for (let i = 0; i < 7; i++) for (const y of [.5, .95]) f.boite('lisse', s.carreaux, .035, .035, .008, (i - 3) * l * .15, h * y - .03, .006, 0, 0, PI / 4);
  if (s.veranda) { k.boite('metal', s.tc, l + .04, .016, .16, 0, h * .8, .07, 0, .3); for (const x of [-.46, 0, .46]) f.boite('lisse', s.veranda, .018, h * .8, .018, x * l, 0, .13); f.boite('lisse', s.veranda, l, .014, .012, 0, .13, .13); }
}
function toit(k, s, l, h, g, dos) {
  const f = k.fins, c = s.tc, z = -P / 2; switch (s.toit) {
    case 'pignon': k.prisme(s.m, s.mur, l, .26, P - .02, 0, h, z); for (const v of [-1, 1]) barreau(k, 'tuile', c, [v * (l / 2 + .03), h - .02], [0, h + .285], P + .08, z + .02); f.cyl('lisse', NUIT, .035, .035, .012, 8, 0, h + .07, .006, { rx: PI / 2 }); break;
    case 'gradins': { const O = [[-l / 2, 0]], n = 4, H = .34; for (let i = 0; i < n; i++) O.push([-l / 2 * (1 - i / n), H * (i + 1) / n - .02], [-l / 2 * (1 - (i + 1) / n * .9), H * (i + 1) / n - .02]); O.push(...O.map(p => [-p[0], p[1]]).reverse()); k.plaque(s.m, s.mur, O, .05, 0, h, -.022); k.prisme('ardoise', c, l * .94, .25, P - .06, 0, h, z - .02); for (let i = 0; i < n; i++) for (const v of [-1, 1]) f.boite('lisse', s.cadre, l / n * .52, .016, .062, v * l / 2 * (1 - (i + .5) / n * .95), h + H * (i + 1) / n - .02, -.022); f.boite('lisse', NUIT, .07, .1, .012, 0, h + .07, .006); break; }
    case 'pente': case 'tole': { const M = s.toit === 'tole' ? 'metal' : 'tuile'; k.dans(0, h - .01, z, PI / 2, 1, () => k.prisme(M, c, P + .16, .2, l + .05, 0, 0, 0)); if (M === 'metal' && !dos) for (let i = 0; i < 7; i++) barre(f, 'lisse', coul(c).clone().multiplyScalar(.82), [(i - 3) * l / 6.4, h + .0, .085], [(i - 3) * l / 6.4, h + .195, z], .012, .012); if (g % 3 === 0) k.boite(s.m, s.mur, .07, .2, .07, l * .3, h + .06, z - .02); break; }
    case 'mansarde': k.boite('platre', '#fff6e2', l + .04, .035, P + .05, 0, h - .01, z); gradins(k, 'metal', c, [[l / 2 + .005, P / 2 + .005, 0], [l / 2 - .05, P / 2 - .06, .2], [l / 2 - .08, P / 2 - .1, .225], [0, 0, .25]], 0, h + .02, z); if (!dos) for (const x of [-.28, 0, .28]) { f.boite('lisse', '#fff6e2', .095, .13, .1, x * l, h + .035, -.05); f.boite('lisse', NUIT, .06, .09, .012, x * l, h + .05, .002); f.dome('lisse', c, .052, x * l, h + .165, -.045, { n: 8, sy: .6 }); } for (const x of [-.44, .44]) k.boite('platre', '#d9b98a', .06, .2, .12, x * l, h + .12, z); break;
    case 'courbe': k.add('tuile', nappe((u, v) => { const a = u * 2 - 1, q = 1 - abs(v * 2 - 1); return [a * (l / 2 + .1) * (1 - .22 * q), h - .04 + .27 * q ** 1.7 + .085 * abs(a) ** 5 * (1 - q), z + (P / 2 + .13) * (v * 2 - 1)]; }, 10, 8), c); f.boite('lisse', '#e8b84a', l * .8, .025, .03, 0, h + .215, z); for (const v of [-1, 1]) f.boule('lisse', '#e8b84a', .024, v * l * .4, h + .25, z, { n: 6 }); f.boite('lisse', '#2f7f8f', l, .04, .02, 0, h - .06, .01); break;
    case 'fleche': for (const [q, y] of [[1, 0], [.72, .1], [.46, .2]]) for (const v of [-1, 1]) barreau(k, 'tuile', y === .1 ? '#3f8f6a' : c, [v * (l / 2 + .04) * q, h - .04 + y], [0, h + .24 * q + y * 1.25], P * (1.25 - y * 1.2), z + .02); k.plaque('lisse', s.pignon, [[-l * .36, 0], [l * .36, 0], [0, .27]], .02, 0, h, .0); f.cone('lisse', '#ffd23f', .02, .3, 6, 0, h + .44, z); for (const v of [-1, 1]) f.cone('lisse', '#ffd23f', .014, .13, 5, v * (l / 2 + .03), h - .05, .03, { rz: -v * .5 }); break;
    case 'dome': case 'bulbe': { k.boite(s.m, s.mur, l + .03, .05, P + .03, 0, h, z); const R = min(l, P * 2) * .3, B = s.toit === 'bulbe' ? [[R * .72, 0], [R * .72, .05], [R * 1.05, .12], [R * .95, .2], [R * .4, .3], [R * .1, .38], [.004, .46]] : [[R * .92, 0], [R * .95, .05], [R, .1], [R * .9, .19], [R * .62, .27], [R * .25, .32], [.004, .35]]; k.tour(s.toit === 'bulbe' ? 'metal' : 'lisse', c, B, 14, 0, h + .05, z + .03); f.boule('lisse', T.laiton, .018, 0, h + (s.toit === 'bulbe' ? .51 : .41), z + .03, { n: 6 }); break; }
    case 'chhatri': k.boite('platre', s.mur, l + .05, .04, P + .05, 0, h, z); for (const x of [-.36, 0, .36]) { const q = x ? .8 : 1.2; for (const a of [-1, 1]) f.cyl('lisse', s.tc, .009, .009, .1 * q, 4, x * l + a * .035 * q, h + .04, -.05); f.boite('lisse', s.tc, .1 * q, .014, .1 * q, x * l, h + .04 + .1 * q, -.06); k.dome('lisse', s.tc, .046 * q, x * l, h + .054 + .1 * q, -.06, { n: 9, sy: 1.1 }); } break;
    case 'banco': for (let i = 0; i < 5; i++) { const x = (i - 2) * l * .23, H = i === 2 ? .24 : .12; k.cone('platre', c, .06, H, 7, x, h, -.05); } k.boite('platre', c, l + .02, .06, P, 0, h - .01, z); for (const x of [-.5, .5]) k.cyl('platre', c, .035, .06, h + .12, 7, x * l * .98, -.05, -.02); break;
    case 'chaume': gradins(k, 'chaume', c, [[l / 2 + .11, P / 2 + .13, -.07], [l / 2 + .07, P / 2 + .1, .02], [l * .3, .06, .36], [l * .26, 0, .39]], 0, h, z); break;
    case 'coupe': k.boite('lisse', s.tc, l + .1, .045, P + .12, 0, h, z); k.tour('lisse', s.tc, [[.05, 0], [.12, .05], [.19, .13], [.17, .13], [.02, .06]], 14, -l * .2, h + .04, z); k.dome('lisse', s.tc, .13, l * .2, h + .045, z, { n: 12, sy: .75 }); break;
    case 'tourelle': k.boite('platre', s.cadre, l + .04, .04, P + .04, 0, h, z); { const w = l * .44; k.cyl('brique', s.mur, w / 2, w / 2, h + .06, 8, -l * .22, -.02, .0); k.cone('ardoise', c, w / 2 + .03, .3, 8, -l * .22, h + .04, .0); if (!dos) for (const y of [.12, .45, .72]) f.boite('lisse', y < .2 ? LUEUR : NUIT, w * .4, .15, .02, -l * .22, h * y, w / 2 - .012); } k.dans(0, h + .02, z, PI / 2, 1, () => k.prisme('ardoise', c, P, .16, l, 0, 0, 0)); break;
    case 'vert': gradins(k, 'metal', c, [[l / 2 + .03, P / 2 + .03, 0], [l / 2 - .1, P / 2 - .08, .24], [l / 2 - .12, 0, .3]], 0, h, z); if (!dos) for (const x of [-.25, .25]) { f.plaque('lisse', s.mur, [[-.06, 0], [.06, 0], [.06, .1], [0, .17], [-.06, .1]], .06, x * l, h, .0); f.boite('lisse', NUIT, .04, .07, .012, x * l, h + .02, .028); } k.cone('metal', c, .02, .16, 5, 0, h + .28, z); break;
    default: k.boite(s.m === 'lisse' ? 'platre' : s.m, c, l + .03, .05, P + .03, 0, h, z); k.boite('platre', c, l + .03, .09, .035, 0, h + .04, .0); if (g % 2 && !dos) { k.cyl('planches', '#a8713f', .055, .06, .1, 8, l * .22, h + .05, z); k.cone('lisse', '#7a5a4a', .065, .05, 8, l * .22, h + .15, z); } else if (!dos) { for (let i = 0; i < 4; i++) f.boite('lisse', ['#ffc53a', '#8a5fae', '#fff6e2', '#5fae7a'][(i + g) % 4], .06, .06 + .05 * (i % 2), .008, (i - 1.5) * .09, h + .15 - .05 * (i % 2), z); barre(f, 'lisse', T.creme, [-.2, h + .21, z], [.2, h + .21, z], .006); for (const x of [-.2, .2]) f.boite('lisse', '#7a5a4a', .012, .18, .012, x, h + .04, z); } }
}
/* Pan de toit posé de A (égout) à B (faîte), profond de p */
const barreau = (k, m, c, A, B, p, z) => barre(k, m, c, [A[0], A[1], z], [B[0], B[1], z], p, .035);
/* Boule de feuillage à facettes, dessous sombre ; 80 triangles */
const TOUF = q => une('pc-touffe' + q, () => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = .84 + .3 * hach(Math.round(x * 50) + q * 7, Math.round(y * 50), Math.round(z * 50)); p.setXYZ(i, x * r, y * r, z * r); } g.deleteAttribute('normal'); g.deleteAttribute('uv'); g.computeVertexNormals(); return g; });
export function touffe(k, c, r, x, y, z, q = 0, t = {}) { const a = coul(c), w = new THREE.Color(); k.peindre('feuille', TOUF((q | 0) % 4), (X, Y) => w.copy(a).multiplyScalar(.72 + .42 * (Y * .5 + .5)), { x, y, z, sx: r * (t.sx || 1), sy: r * (t.sy || .85), sz: r * (t.sz || 1), ry: q * 1.3 }); }
/* Palme : lame pliée qui retombe */
export function palme(k, c, l, w, x, y, z, a, leve = .5, bas = .55) { const n = 4, N = [], q = t => [cos(a) * l * t, leve * l * t * (1 - t) * 1.6 - bas * l * t * t, sin(a) * l * t], b = t => w * sin(PI * (.12 + .86 * t)); for (let i = 0; i < n; i++) { const s = i / n, e = (i + 1) / n, A = q(s), B = q(e), u = b(s), v = b(e), L = (p, d) => [p[0] - sin(a) * d, p[1] - abs(d) * .45, p[2] + cos(a) * d]; for (const d of [-1, 1]) { const C1 = L(A, d * u), C2 = L(B, d * v); d > 0 ? N.push(...A, ...C1, ...C2, ...A, ...C2, ...B) : N.push(...A, ...C2, ...C1, ...A, ...B, ...C2); } } k.add('feuille', geo(N), c, { x, y, z }); }
export function palmier(k, x, y, z, h = 1.6, s = 1, g = 0, c = '#5f9a3c') { const p = .16 * h; k.tube('ecorce', '#a07a4c', [[x, y - .1, z], [x + p * .25, y + h * .4, z], [x + p, y + h, z]], .055 * s, 7, 5); for (let i = 0; i < 9; i++) palme(k, i % 2 ? c : coul(c).clone().multiplyScalar(1.18), .78 * s, .13 * s, x + p, y + h, z, i / 9 * TAU + g, .55, .5 + .2 * (i % 2)); for (let i = 0; i < 4; i++) k.boule('lisse', '#8a5a2c', .055 * s, x + p + cos(i * 1.6) * .07 * s, y + h - .06, z + sin(i * 1.6) * .07 * s, { n: 6 }); }
export function arbre(k, ct, i) { const f = k.fins, tr = (h, c = '#7a5636', r = .022) => f.cyl('lisse', c, r * .7, r, h, 5, 0, -.03, 0); switch (ct) {
  case 'asie': tr(.4, '#5d3a35'); for (const [x, y, z, r] of [[0, .5, 0, .19], [.13, .42, .04, .13], [-.13, .44, 0, .14]]) touffe(f, i % 2 ? '#f4a9c4' : '#ef8fb2', r, x, y, z, i + x * 9); break;
  case 'afrique': if (i % 2) palmier(f, 0, 0, 0, .62, .42, i); else { tr(.42, '#8a6242', .02); for (const [x, y, r] of [[0, .52, .24], [.16, .46, .14], [-.16, .47, .15]]) touffe(f, '#8aa23c', r, x, y, 0, i, { sy: .42 }); } break;
  case 'europe': tr(.2); for (const [y, r] of [[.24, .11], [.4, .1], [.56, .07]]) touffe(f, '#4f8a3a', r, 0, y, 0, i + y * 9, { sy: 1.2 }); break;
  case 'nord': tr(.36); for (const [x, y, z, r] of [[0, .5, 0, .2], [.11, .4, .05, .13], [-.11, .42, 0, .13]]) touffe(f, i % 2 ? '#d8502c' : '#e8863a', r, x, y, z, i + x * 9); break;
  case 'sud': if (i % 2) palmier(f, 0, 0, 0, .55, .4, i, '#4f9a45'); else { tr(.38); for (const [x, y, z, r] of [[0, .5, 0, .2], [.12, .43, .05, .13], [-.12, .43, 0, .13]]) touffe(f, '#8f6ad0', r, x, y, z, i + x * 9); } break;
  default: palmier(f, 0, 0, 0, .5, .4, i, '#6aa83c'); } }
