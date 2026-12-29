/* L'ORDINATEUR GÉANT DES DÉBUTS : écran cathodique bombé fait de vrais pixels, unité centrale et lecteurs de disquettes, clavier en gradins où l'on s'assoit, souris à deux boutons.
   C'est l'arrivée du message : l'écran le montre, puis sourit. Repère : centre de l'unité, façade vers +z. */
import { THREE, Kit, T, une, geo, revG, nappe, troupe, mobileIci, Voyants, robot, gens, perche, barre, plaqueG, formeG, rondi, coul, allege, hach, borne, lisse, mix, phase, PI, TAU, sin, cos, hypot, atan2, min, max, abs, round } from './communs.js';
const BO = { y: 5.05, z: .55, l: 5.0, h: 4.3 }, EL = 4.0, EH = 3.1; // moniteur : milieu, façade, taille ; écran
const bombe = (u, v) => .34 * (1 - u * u) * (1 - v * v) + .02; // u, v de -1 à 1
export function unite(k) {
  for (const x of [-2.6, 2.6]) for (const z of [-2.5, .2]) k.cyl('lisse', T.noir2, .22, .26, .2, 12, x, 0, z); k.boite('lisse', T.beige, 6.4, 2.3, 3.4, 0, .18, -1.2); k.boite('lisse', T.creme, 6.1, 2.0, .12, 0, .33, .5); k.boite('lisse', T.beige2, 6.45, .1, 3.45, 0, 1.28, -1.2);
  const f = .57; // façade : deux grands lecteurs à gauche, le petit à droite, grille, bouton
  for (const y of [.52, 1.42]) { k.boite('lisse', T.noir, 2.3, .72, .1, -1.75, y, f); k.boite('lisse', T.noir2, 1.9, .09, .06, -1.75, y + .4, f + .06); k.boite('lisse', T.noir3, .16, .42, .16, -1.75, y + .2, f + .1); k.boite('lumineux', y > 1 ? '#ff9a3a' : '#5fe89a', .12, .08, .05, -2.72, y + .1, f + .05); }
  k.boite('lisse', T.beige2, 1.5, .5, .08, .85, 1.55, f); k.boite('lisse', T.noir2, 1.2, .1, .06, .85, 1.78, f + .04); k.boite('lisse', T.beige3, .2, .1, .1, 1.35, 1.6, f + .05);
  for (let i = 0; i < 9; i++) k.boite('lisse', T.beige3, .07, .72, .05, .25 + i * .17, .56, f); k.cyl('lisse', T.beige2, .33, .33, .08, 22, 2.45, .82, f + .02, { rx: PI / 2 }); k.cyl('lisse', T.turq, .26, .26, .1, 22, 2.45, .81, f + .04, { rx: PI / 2 });
  marche(k, 2.45, .86, f + .125, .15); for (let i = 0; i < 3; i++) k.boite('lumineux', ['#5fe89a', '#ffb84a', '#6fe8de'][i], .13, .13, .05, 2.2 + i * .25, 1.72, f);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.boite('lisse', T.beige3, .05, .9, .14, s * 3.21, .8, -2.4 + i * .36);
}
/* Symbole marche / arrêt : un 1 dans un 0 (norme internationale) */
const marche = (k, x, y, z, r) => { k.add('lisse', une('arcm', () => new THREE.TorusGeometry(1, .17, 5, 18, TAU * .82).rotateZ(PI / 2 + TAU * .09)), T.blanc, { x, y, z, sx: r, sy: r, sz: r }); k.boite('lisse', T.blanc, r * .3, r * 1.0, .03, x, y + r * .25, z); };
export function moniteur(k) {
  const { y, z, l, h } = BO; k.add('lisse', revG([[1.3, 0], [1.35, .06], [1.1, .16], [1.0, .34]], 26), T.beige2, { y: 2.46, z: -1.0 });
  k.add('lisse', une('tube', () => { const S = [[1, 1, 0], [1, 1, -1.5], [.8, .78, -2.6], [.76, .74, -3.0]], P = [], R = rondi(2, 2, .16, 3); for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j < R.length; j++) { const a = R[j], b = R[(j + 1) % R.length], p = (q, s) => [q[0] * l / 2 * s[0], q[1] * h / 2 * s[1], s[2]]; const A = p(a, S[i]), B = p(b, S[i]), C = p(b, S[i + 1]), D = p(a, S[i + 1]); P.push(...A, ...C, ...B, ...A, ...D, ...C); } for (let j = 1; j + 1 < R.length; j++) { const s = S[3], p = q => [q[0] * l / 2 * s[0], q[1] * h / 2 * s[1], s[2]]; P.push(...p(R[0]), ...p(R[j + 1]), ...p(R[j])); } return geo(P); }), T.beige, { y, z });
  // façade : cadre large en bas, comme les vieux postes
  k.add('lisse', une('facade', () => { const s = new THREE.Shape(rondi(l, h, .34).map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path(rondi(EL + .12, EH + .12, .5, 5).map(p => new THREE.Vector2(p[0], p[1] + .3)).reverse())); return new THREE.ExtrudeGeometry(s, { depth: .34, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }).translate(0, 0, -.06); }), T.creme, { y, z });
  k.add('lisse', une('joue', () => { const a = rondi(EL + .12, EH + .12, .5, 5), b = rondi(EL - .06, EH - .06, .46, 5), P = []; for (let j = 0; j < a.length; j++) { const q = (j + 1) % a.length, p = (L, i, z) => [L[i][0], L[i][1], z]; P.push(...p(a, j, .34), ...p(a, q, .34), ...p(b, q, .02), ...p(a, j, .34), ...p(b, q, .02), ...p(b, j, .02)); } return geo(P); }), T.beige2, { y: y + .3, z });
  const D = coul('#0e4a44'), E = coul('#0a332f'), F = coul('#1f7a6c'), c = new THREE.Color(); k.peindre('lisse', nappe((a, b) => { const u = a * 2 - 1, v = b * 2 - 1; return [u * EL / 2, v * EH / 2, bombe(u, v)]; }, 14, 11), (x, yy) => c.copy(D).lerp(E, borne(hypot(x / 2.2, yy / 1.8)) ** 2).lerp(F, .8 * lisse(.45, 0, abs(x * .7 - yy + 1.9))), { y: y + .3, z }); // reflet en biais sur le verre
  for (const [x, c2] of [[1.35, T.turq], [1.8, T.ambre]]) { k.cyl('lisse', c2, .13, .14, .1, 14, x, y - 1.83, z + .4, { rx: PI / 2 }); k.boite('lisse', T.noir2, .03, .12, .02, x, y - 1.82, z + .46); } k.boite('lumineux', '#5fe89a', .18, .09, .04, -1.95, y - 1.82, z + .4); for (let i = 0; i < 8; i++) k.boite('lisse', T.beige2, .05, .2, .03, -.65 + i * .14, y - 1.88, z + .4);
  for (let i = 0; i < 8; i++) k.boite('lisse', T.beige3, 2.8, .05, .1, 0, y + h / 2 - .02, z - .5 - i * .2); // ouïes du dessus
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.boite('lisse', T.beige3, .06, 1.6, .1, s * l / 2, y - .6, z - .4 - i * .18);
}
/* Clavier en gradins : cinq rangées de touches, la barre d'espace devant */
export const RANGS = [0, 1, 2, 3, 4].map(i => ({ y: 1.74 - i * .2436, z: 1.35 + i * .6 }));
export function gradinsClavier(k) {
  const L = 6.7; k.add('lisse', une('joueC', () => new THREE.ExtrudeGeometry(new THREE.Shape([[.8, 0], [4.35, 0], [4.35, .42], [1.0, 1.78], [.8, 1.7]].map(p => new THREE.Vector2(...p))), { depth: 1, bevelEnabled: false }).rotateY(-PI / 2).translate(.5, 0, 0)), T.beige2, { sx: L }); // coque inclinée
  const n = 12, w = (L - .5) / n; RANGS.forEach(({ y, z }, r) => { for (let i = 0; i < n; i++) { let l = w; if (r === 4) { if (i > 2 && i < 9 && i !== 5) continue; if (i === 5) l = w * 6; } const x = -L / 2 + .25 + (i + .5) * w + (r === 4 && i === 5 ? w * .0 : 0), X = r === 4 && i === 5 ? 0 : x, c = r === 0 && i === 11 ? T.turq : r === 2 && i === 11 || r === 0 && i === 0 ? T.ambre : (i < 1 || i > 10 || r === 4 && i !== 5) ? '#8fb7ae' : T.creme; touche(k, X, y - .08, z, l - .07, .5, c); } });
  k.tube('lisse', T.noir3, [[2.6, .5, .8], [3.3, .3, 1.2], [3.7, .1, .6], [3.6, .1, -.4], [3.35, .5, -.9]], .07, 24, 7);
}
export const touche = (k, x, y, z, l, p, c, h = .3) => { k.dans(x, y, z, 0, 1, () => { const X = l / 2, Z = p / 2, a = .06, b = .05; k.add('lisse', une('tch' + l.toFixed(2) + p.toFixed(2) + h, () => { const q = new Kit(1), A = [[-X, 0, Z], [X, 0, Z], [X, 0, -Z], [-X, 0, -Z]], B = [[-X + a, h, Z - a - b], [X - a, h, Z - a - b], [X - a, h, -Z + a], [-X + a, h, -Z + a]], P = []; const f = (m, n, o, r) => P.push(...m, ...n, ...o, ...m, ...o, ...r); for (let i = 0; i < 4; i++) f(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]); f(...B); return geo(P); }), c); }); };
export function assis(k) { // assis sur les touches, face à la route
  for (const [x, r, ry, o] of [[-2.35, 1, .1, { p: 0, c: T.turq }], [-1.8, 1, -.1, { p: 3, c: '#ff8a4a', enfant: true }], [-.3, 2, .2, { p: 1, c: '#8a5be0', robe: true, ch: 1 }], [.75, 1, -.15, { p: 5, c: '#ffcb52' }], [1.9, 2, 0, { p: 2, c: '#e8493c', enfant: true }], [2.4, 2, -.3, { p: 4, c: '#2f7fe0' }]]) gens(k, x, RANGS[r].y + .27, RANGS[r].z - .1, ry, { s: 1.0, assis: true, ...o });
}
/* Images de l'écran : 16 × 12 pixels. # allumé, o ambre */
const IMAGES = {
  sourire: ['................', '................', '...##......##...', '...##......##...', '...##......##...', '................', '................', '..##........##..', '..###......###..', '...##########...', '.....######.....', '................'],
  clin: ['................', '................', '................', '................', '...##......##...', '................', '................', '..##........##..', '..###......###..', '...##########...', '.....######.....', '................'],
  lettre: ['................', '..oooooooooooo..', '..oo........oo..', '..o.oo....oo.o..', '..o...o..o...o..', '..o....oo....o..', '..o..........o..', '..o..........o..', '..o..........o..', '..oooooooooooo..', '................', '................'],
  coeur: ['................', '....oo....oo....', '...oooo..oooo...', '..oooooooooooo..', '..oooooooooooo..', '..oooooooooooo..', '...oooooooooo...', '....oooooooo....', '.....oooooo.....', '......oooo......', '.......oo.......', '................']
};
export const CYCLE = 24; // le même que celui des quatre paquets du réseau : ils arrivent, l'écran montre la lettre
export function vie(k) {
  const v = new Voyants(), px = [], pw = EL * .88 / 16, ph = EH * .9 / 12, Y = BO.y + .3; for (let j = 0; j < 12; j++) for (let i = 0; i < 16; i++) { const x = (i - 7.5) * pw, y = (5.5 - j) * ph, z = BO.z + bombe(x / EL * 2, y / EH * 2) + .025; px.push(v.lampe(q => q.add('lumineux', une('px', () => new THREE.PlaneGeometry(1, 1)), '#ffffff', { x, y: Y + y, z, sx: pw * .86, sy: ph * .86, rx: y * .12, ry: -x * -.09 }))); } v.fini(k);
  const montre = nom => IMAGES[nom].forEach((L, j) => { for (let i = 0; i < 16; i++) { const c = L[i]; v.regle(px[j * 16 + i], c === '#' ? '#6dffb0' : c === 'o' ? '#ffc04a' : '#14564c', c === '.' ? 1 : 1.35); } }); montre('sourire');
  const D = mobileIci(k, q => { q.boite('lisse', T.bleu, 1.0, .07, 1.0, 0, 0, 0); q.boite('lisse', T.alu, .5, .085, .3, .08, -.007, -.34); q.boite('lisse', T.blanc, .74, .085, .42, 0, -.007, .24); q.boite('lisse', T.noir2, .12, .09, .2, .2, -.01, -.34); }), disquette = D.children[0]; // elle entre dans le petit lecteur, volet en avant, puis ressort
  const G = new THREE.Group(); G.add(v.groupe, D);
  return { groupe: G, maj(t) { const c = ((t % CYCLE) + CYCLE) % CYCLE; montre(c > 17.5 && c < 20.5 ? 'lettre' : c >= 20.5 && c < 22.5 ? 'coeur' : (c % 5.5) > 5.2 ? 'clin' : 'sourire'); disquette.position.set(.85, 1.795, mix(1.12, .5, phase(c, 1, 4) - phase(c, 12, 15))); } };
}
/* La souris : dos rond, deux boutons, son fil rejoint l'unité */
export function souris(k) {
  const c = new THREE.Color(), A = coul(T.blanc), B = coul(T.turq), D = coul('#ffb347'), E = coul(T.noir3), dos = (x, z) => .5 * max(0, 1 - abs(x / .66) ** 2.6) ** .55 * max(0, 1 - abs(z / 1.12) ** 2.8) ** .55 * (1 + .16 * sin(z * 1.6));
  k.boite('lisse', T.beige3, 1.24, .08, 2.1, 0, 0, 0); k.peindre('lisse', une('souris', () => nappe((u, v) => { const x = -cos(v * PI) * .66, z = -cos(u * PI) * 1.12 * (1 - .1 * abs(x / .66) ** 3); return [x, .05 + dos(x, z), z]; }, 30, 26)), (x, y, z) => z < -.12 ? c.copy(abs(x) < .035 ? E : x > 0 ? B : D) : c.copy(z < -.05 ? E : A)); k.cyl('lisse', T.noir2, .12, .12, .1, 14, .05, dos(0, -.55) + .05, -.55, { rz: PI / 2 });
  k.tube('lisse', T.noir3, [[0, .2, -1.05], [.08, .1, -1.45], [-.1, .07, -1.9], [.05, .07, -2.3], [0, .07, -2.7]], .05, 22, 6);
}
