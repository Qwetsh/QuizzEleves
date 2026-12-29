/* LE CAP ET SON PHARE RAYÉ : falaise à gauche du bloc d'océan, escalier taillé, maison du gardien, lanterne dont les deux faisceaux tournent lentement. */
import { THREE, Kit, T, C, geo, hasard, coul, lisse, mix, fbm, allege, rev, tourne, perche, barre, humain, corde, feuillage, TAU, PI, sin, cos, max, hypot } from './communs.js';
import { matRai } from './eau.js';
export const HC = 7.62;
const ecart = t => { const c = cos(t), s = sin(t); return .16 * sin(t * 3 + 1) + .3 * (fbm(c * 1.6 + 5, s * 1.6 + 5, 3) - .5); };
export const rayon = (t, y) => { const q = y / HC, m = y / 1.27 + .5 * fbm(cos(t) * 1.3 + 9, sin(t) * 1.3, 2), f = m - Math.floor(m); return mix(2.02, 1.42, max(0, q) ** .75) + ecart(t) * (1.15 - .5 * q) + .13 * (f < .82 ? f / .82 : (1 - f) / .18) - .06 + .16 * lisse(.12, 0, q) + .07 * sin(t * 11 + 3 * fbm(y * .7, t, 2)); };
export function falaise(k) {
  const nt = allege() ? 50 : 104, ny = allege() ? 20 : 46, P = [], K = [], c = new THREE.Color(), CO = ['#c79473', '#b27c62', '#d7ab84', '#a56f5b'].map(coul), pt = (j, i) => { const t = j / nt * TAU, y = -.2 + (HC + .2) * i / ny, r = rayon(t, y); return [cos(t) * r, y, sin(t) * r * 1.03]; }, ton = ([x, y, z]) => { const m = y / .635 + fbm(x * .5, z * .5 + 3, 2), i = ((Math.floor(m) % 4) + 4) % 4; c.copy(CO[i]).lerp(coul('#7d5e64'), .45 * lisse(.45, .75, fbm(x * .8 + 4, y * .5 + z * .8, 3))); c.lerp(coul('#5f8f4c'), .8 * lisse(HC - .55, HC - .05, y) * lisse(.35, .6, fbm(x * 2, z * 2 + y, 2))); return c.clone(); };
  const I = []; for (let i = 0; i <= ny; i++) for (let j = 0; j <= nt; j++) { const p = pt(j % nt, i); P.push(...p); K.push(ton(p)); if (i < ny && j < nt) { const a = i * (nt + 1) + j, d = a + nt + 1; I.push(a, d, a + 1, a + 1, d, d + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); { const N = g.attributes.normal; for (let i = 0; i <= ny; i++) { const a = i * (nt + 1), b = a + nt, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = hypot(x, y, z); for (const e of [a, b]) N.setXYZ(e, x / l, y / l, z / l); } } let q = 0; k.peindre('roche', g, () => K[I[q++]]);
  const D = []; for (let j = 0; j < nt; j++) { const a = pt(j, ny), b = pt(j + 1, ny); D.push(0, HC + .07, 0, b[0], HC, b[2], a[0], HC, a[2]); } k.add('mousse', geo(D), '#79a854');
}
/* Escalier : deux volées taillées dans la face avant, un palier au milieu, une main courante de corde */
const VOLEES = [[.32 * PI, .84 * PI, 0, 3.7], [.84 * PI, .3 * PI, 3.7, HC]];
export function escalier(k) {
  for (const [a, b, y0, y1] of VOLEES) { const n = 30, po = []; for (let i = 0; i <= n; i++) { const t = mix(a, b, i / n), y = mix(y0, y1, i / n), r = rayon(t, y) + .1; k.boite('pierre', i % 2 ? '#e2c19b' : '#d3ae88', .26, .5, .62, cos(t) * r, y - .44, sin(t) * r * 1.03, PI / 2 - t); if (i % 5 === 0) { const R = r + .25; po.push([cos(t) * R, y + .42, sin(t) * R * 1.03]); perche(k, T.boisF, [cos(t) * R, y, sin(t) * R * 1.03], po.at(-1), .022, .018, 'bois', 5); } } for (let i = 1; i < po.length; i++) corde(k, po[i - 1], po[i], .05, '#f0dcb0', .012); }
  const t = .86 * PI, r = rayon(t, 3.7) + .12; k.boite('pierre', '#dcb993', .8, .5, .8, cos(t) * r, 3.24, sin(t) * r, PI / 2 - t); humain(k, cos(t) * r, 3.75, sin(t) * r, -.6, { p: 2, c: T.turq, chapeau: T.rouge, d: 'montre', sac: T.corail });
}
/* La tour : bandes rouges et blanches, galerie, lanterne vitrée, coupole */
export const LANTERNE = [-.25, HC + 3.02, -.25];
export function tour(k) {
  k.dans(LANTERNE[0], HC, LANTERNE[2], 0, 1, () => {
    k.cyl('pierre', T.pierre, .66, .74, .22, 20, 0, -.02, 0); const R = y => mix(.52, .335, y / 2.6), B = 7; for (let i = 0; i < B; i++) { const a = .2 + 2.4 * i / B, b = .2 + 2.4 * (i + 1) / B; rev(k, 'platre', i % 2 ? T.rouge : T.chaux, [[R(a), a], [R(b), b]], 26); }
    rev(k, 'lisse', T.chaux, [[.335, 2.56], [.4, 2.64], [.5, 2.7], [.5, 2.76], [.22, 2.76]], 24); tourne(14, a => perche(k, T.noir, [cos(a) * .47, 2.74, sin(a) * .47], [cos(a) * .47, 2.98, sin(a) * .47], .011, .011, 'metal', 4)); for (const y of [2.87, 2.98]) k.tore('metal', T.noir, .47, .012, 0, y, 0, { rx: PI / 2, n: 26 });
    k.cyl('metal', T.rouge, .27, .28, .1, 14, 0, 2.76, 0); tourne(8, a => perche(k, T.rouge, [cos(a) * .26, 2.84, sin(a) * .26], [cos(a) * .26, 3.24, sin(a) * .26], .014, .014, 'metal', 4)); k.cyl('lumineux', '#ffe6a0', .1, .1, .24, 10, 0, 2.93, 0); k.cyl('verre', '#dff6ff', .25, .25, .38, 16, 0, 2.86, 0, { ouvert: true });
    k.cyl('metal', T.rouge, .33, .33, .05, 18, 0, 3.23, 0); k.dome('metal', T.rouge, .31, 0, 3.27, 0, { n: 18, sy: .8 }); k.boule('metal', T.laiton, .06, 0, 3.56, 0); perche(k, T.laiton, [0, 3.56, 0], [0, 3.85, 0], .012, .005);
    for (const [t, y] of [[.4, 1.0], [-.3, 1.75], [.5, 2.2]]) { const r = R(y); k.dans(sin(t) * r, y, cos(t) * r, t, 1, () => { k.boite('pierre', T.pierre, .2, .3, .06, 0, -.04, 0); k.boite('lumineux', '#ffcf86', .11, .19, .03, 0, .01, .025); }); } k.dans(sin(.35) * .52, .2, cos(.35) * .52, .35, 1, () => { k.boite('pierre', T.pierre, .36, .62, .1, 0, 0, -.01); k.boite('planches', '#2f7f8c', .24, .5, .05, 0, .02, .05); k.boule('metal', T.laiton, .018, .08, .28, .085, { n: 5 }); });
  });
  k.dans(.62, HC, .55, -.25, 1, () => { // la maison du gardien
    k.boite('pierre', T.pierre2, 1.02, .16, .74, 0, -.06, 0); k.boite('platre', T.chaux, .94, .56, .66, 0, .06, 0); k.prisme('tuile', '#c9553c', .84, .36, 1.08, 0, .61, 0, PI / 2); k.boite('pierre', '#b9604a', .14, .4, .14, -.3, .7, -.12); k.boite('planches', '#2f7f8c', .18, .38, .04, .1, .07, .335); for (const x of [-.24, .34]) { k.boite('lumineux', '#ffcf86', .14, .16, .02, x, .26, .333); k.boite('bois', T.chaux, .2, .03, .05, x, .23, .34); } });
  for (const [x, z, s] of [[-1.05, .5, .22], [-.95, -.75, .26], [.95, -.5, .24], [.2, 1.05, .16]]) feuillage(k, '#6fa04a', s, x, HC + .1, z, x * 9 | 0, { leger: true, sy: .7 });
}
/* Les faisceaux : deux rais de lumière opposés, un tour en 16 secondes */
export function faisceaux() {
  const g = new THREE.Group(), P = [], K = [], c = coul('#ffe9a8'); for (const s of [1, -1]) for (let j = 0; j < 14; j++) { const a = j / 14 * TAU, b = (j + 1) / 14 * TAU, L = 6.2, p = (t, u) => [s * mix(.28, L, u), sin(t) * mix(.1, .62, u), cos(t) * mix(.1, .62, u)]; for (const [t, u] of [[a, 0], [a, 1], [b, 1], [a, 0], [b, 1], [b, 0]]) { P.push(...p(t, u)); const w = (1 - u) * .34; K.push(c.r * w, c.g * w, c.b * w); } }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); const o = new THREE.Mesh(G, matRai()); o.renderOrder = 6; o.name = 'faisceaux'; g.add(o); g.userData.vif = true; return { groupe: g, maj(t) { g.rotation.y = -t * TAU / 16; } };
}
