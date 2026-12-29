/* LA COLLINE AUX DRAPEAUX : vingt-quatre drapeaux exacts, tous à la même hauteur d'étoffe, sur cinq rangs qui montent en tournant ; au sommet, le grand mât où chaque pays est hissé à son tour. */
import { THREE, D, PI, TAU, sin, cos, max, mix, lisse, borne, une, perche, rev, anneau, marches, tore } from './base.js';
import { COLLINE, RX, RZ, RZA, ETAGES } from './plan.js';
import { Etoffes, drapeau } from './etoffe.js';
import { respire } from '../../socle/respire.js';
export const RANGS = [ // [q de l'ellipse, drapeaux de gauche à droite]
  [.95, ['jamaique', 'chine', 'suede', 'colombie', 'australie', 'afrique_du_sud', 'seychelles']], [.745, ['etats_unis', 'botswana', 'senegal', 'royaume_uni', 'inde', 'liban']], [.565, ['canada', 'algerie', 'coree_du_sud', 'chili', 'palaos']], [.385, ['japon', 'france', 'maroc', 'grece']], [.2, ['suisse', 'nepal']]
];
export const HD = .78, MAT = 7.2, SOMMET = 4.1; const HAMPE = 1.72;
/* Murets de pierre claire, couverts d'une tablette ; volées de marches qui tournent d'un rang à l'autre */
export async function terrasses(k) {
  await respire(); k.pousse(COLLINE[0], 0, COLLINE[1]); let bas = -.2; await respire(); for (const [i, [q, y]] of ETAGES.entries()) { await respire(); const n = 60 - i * 8; for (const [b, a0, a1] of [[RZ * q, 0, PI], [RZA * q, PI, TAU]]) { await respire(); anneau(k, 'pierre', i % 2 ? D.pierre2 : D.pierre, RX * q, b, [[.1, bas], [.03, y - .06]], a0, a1, n); anneau(k, 'marbre', D.chaux, RX * q, b, [[-.2, y - .06], [.1, y - .06], [.1, y + .03], [-.2, y + .03]].slice(1), a0, a1, n); } bas = y - .15; } k.tire();
  const V = [[-.12, -.2], [.62, 1.25], [-.6, 2.2], [.72, 3.15]]; // [angle depuis +z, altitude de départ]
  await respire(); V.forEach(([a, y0], i) => { const [q, y1] = ETAGES[i], x = sin(a) * RX * q, z = cos(a) * RZ * q, ry = Math.atan2(sin(a) / RX, cos(a) / RZ), h = y1 - max(y0, .3), n = 6; k.dans(COLLINE[0] + x, max(y0, .3), COLLINE[1] + z, ry, 1, () => { marches(k, 'pierre', D.pierre2, .74, h, .78, n, .25); for (const s of [-1, 1]) { k.boite('pierre', D.pierre, .13, h + .32, .3, s * .44, -.22, .02); k.boite('marbre', D.chaux, .17, .05, .34, s * .44, h + .1, .02); k.boule('metal', D.or, .06, s * .44, h + .2, .02, { n: 8 }); } }); });
}
/* Abscisses d'un rang : on range les étoffes selon leur largeur réelle */
const places = (noms, demi) => { const l = noms.map(n => drapeau(n).L * HD), t = l.reduce((a, b) => a + b, 0), jeu = max(.1, (2 * demi + .55 - t) / (noms.length - 1)), T = t + jeu * (noms.length - 1); let x = -T / 2; return l.map(w => { const r = x; x += w + jeu; return r; }); };
export function hampes(k, V, H, rang) {
  const [q, noms] = RANGS[rang], X = places(noms, RX * q).map(v => v + (rang < 3 ? .22 : .06)); noms.forEach((nom, i) => { const u = borne(X[i] / (RX * q), -.985, .985), z = RZ * q * Math.sqrt(1 - u * u) * (rang === 4 ? .9 : 1), x = COLLINE[0] + X[i], zz = COLLINE[1] + z, y = H(x, zz);
    k.cyl('marbre', D.chaux, .085, .11, .12, 10, x, y - .03, zz); k.cyl('metal', D.orF, .05, .06, .05, 8, x, y + .09, zz); perche(k, '#f4f1ea', [x, y + .1, zz], [x, y + HAMPE, zz], .022, .017, 'lisse', 7); k.boule('metal', D.or, .045, x, y + HAMPE + .03, zz, { n: 9 });
    for (const h of [HAMPE - .06, HAMPE - .06 - HD * (drapeau(nom).L < .9 ? 1 : 1)]) k.boite('metal', D.or, .03, .02, .03, x + .02, y + h, zz);
    k.pousse(x + .035, y + HAMPE - .05 - HD, zz, .1 * sin(i * 2.1 + rang)); V.pose(k, drapeau(nom), { h: HD, ph: i * 1.7 + rang * 2.3, amp: .075, tombe: .02 }); k.tire(); });
}
/* Le sommet : rose des vents, coffre aux pavillons, grand mât blanc à la pomme d'or */
export function grandMat(k) {
  k.cyl('marbre', D.chaux, .78, .86, .16, 24, 0, 0, 0); k.cyl('marbre', '#8fb6d8', .5, .54, .12, 20, 0, .16, 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4, l = i % 2 ? .3 : .42; k.add('metal', une('ds-vent', () => new THREE.ConeGeometry(.09, 1, 4).rotateX(PI / 2).translate(0, 0, .5)), i % 2 ? D.orF : D.or, { x: 0, y: .29, z: 0, ry: a, sx: 1, sy: .3, sz: l }); }
  rev(k, 'marbre', D.chaux, [[.24, .28], [.24, .4], [.16, .46], [.13, .62]], 14); perche(k, '#fbf8f0', [0, .5, 0], [0, MAT, 0], .085, .045, 'lisse', 12); for (const y of [1.4, 2.8, 4.2]) k.cyl('metal', D.or, .09 - y * .004, .09 - y * .004, .05, 12, 0, y, 0);
  k.cyl('metal', D.orF, .1, .06, .08, 12, 0, MAT - .02, 0); k.boule('metal', D.or, .17, 0, MAT + .2, 0, { n: 18 }); tore(k, 'metal', D.orF, .175, .018, 0, MAT + .2, 0, { rx: PI / 2, n: 18 });
  const f = k.fins || k; for (const x of [.07, .1]) perche(f, D.corde, [x, .85, .02], [x, MAT - .1, .02], .008, .008, 'lisse', 4);
}
/* Le grand pavillon : les vingt-quatre drapeaux dans une seule forme, dont on ne montre qu'une tranche. Un pays toutes les 13 s : hissé, déployé, amené, plié. */
export const ORDRE = ['france', 'japon', 'canada', 'afrique_du_sud', 'jamaique', 'suisse', 'coree_du_sud', 'australie', 'senegal', 'royaume_uni', 'nepal', 'chili', 'inde', 'algerie', 'suede', 'seychelles', 'etats_unis', 'liban', 'maroc', 'colombie', 'grece', 'botswana', 'chine', 'palaos'];
export const TOUR_PAYS = 13;
export function grandPavillon(kit) {
  const E = new Etoffes(), T = [0]; for (const n of ORDRE) { E.pose(kit, drapeau(n), { h: 1, amp: .05, tombe: .012, ombre: false, ph: .6 }); T.push(E.I.length); } const m = E.maille(), g = new THREE.Group(); g.add(m); g.userData.vif = true; m.frustumCulled = false;
  const o = new Etoffes(); kit.dans(0, 0, 0, 0, 1, () => o.pose(kit, { L: 1.45, T: [] }, { h: 1 })); g.add(o.ombres());
  const HG = 2.35; let vu = -1; return { groupe: g, maj(t) { const n = Math.floor(t / TOUR_PAYS), u = t - n * TOUR_PAYS, i = ((n % 24) + 24) % 24; if (i !== vu) { m.geometry.setDrawRange(T[i], T[i + 1] - T[i]); vu = i; } const lv = lisse(.3, 2.6, u) * (1 - lisse(TOUR_PAYS - 1.9, TOUR_PAYS - .15, u)), ouv = lisse(1.1, 2.9, u) * (1 - lisse(TOUR_PAYS - 2.4, TOUR_PAYS - 1.2, u)); g.position.set(.075, mix(1.15, MAT - .1 - HG, lv), .03); g.scale.set(HG * mix(.05, 1, ouv), HG * mix(.55, 1, ouv), HG * mix(.3, 1, ouv)); } };
}
