/* LES ATELIERS DU PREMIER PLAN : la touche où naît le message, le registre à huit lampes, le robot et ses blocs, le tri, le ruban de la machine théorique.
   Les calculs sont de vrais calculs : octets(), etapesTri(), machine() servent à l'animation et à l'essai captures/.tmp/informatique_numerique/exact.mjs. */
import { THREE, Kit, T, une, geo, revG, trait, troupe, mobileIci, Voyants, sept, bit, zero, un, chiffre, piste, piste3, pattes, robot, gens, perche, barre, plaqueG, formeG, rondi, pupitre, coul, allege, hasard, hach, borne, lisse, mix, phase, doux, PI, TAU, sin, cos, hypot, atan2, min, max, abs, round } from './communs.js';
import { touche as toucheSimple } from './ordinateur.js';
/* ---------- Le registre : un octet ---------- */
export const POIDS = [128, 64, 32, 16, 8, 4, 2, 1], octet = v => POIDS.map(p => v & p ? 1 : 0), PAS = 1.6, valeurA = t => (((Math.floor(t / PAS) + 164) % 256) + 256) % 256;
const XL = i => -4.12 + i * .87;
export function registre(k) {
  k.boite('lisse', T.noir, 9.9, .56, 1.75, 0, .14, 0); k.cyl('lisse', T.noir2, .3, .3, .02, 18, -4.95, .69, 0); for (const s of [0, 2]) pattes(k, 8, 9.6, 0, 0, s ? -.86 : .86, s ? PI : 0, 1.7); // un boîtier à seize pattes
  for (let i = 0; i < 8; i++) { const x = XL(i); k.add('lisse', une('culot', () => revG([[.34, 0], [.34, .08], [.24, .12], [.24, .3], [.2, .34]], 16)), T.or, { x, y: .7, z: -.35 }); for (const y of [.86, .94]) k.tore('metal', T.cuivre2, .235, .022, x, y, -.35, { rx: PI / 2, n: 16 }); }
  pupitre(k, T.creme, 7.05, 1.0, XL(3.5), .7, .68, .85, k => { for (let i = 0; i < 8; i++) { const x = XL(i) - XL(3.5); if (i) k.boite('lisse', T.beige2, .03, .86, .02, x - .435, -.43, 0); k.boite('lisse', T.nuit, .6, .5, .03, x, -.06, 0); chiffre(k, '#7a4a1c', POIDS[i], .27, x, -.27, .012); } });
  k.boite('lisse', T.creme, .1, .32, .06, 2.62, .78, .5, 0, 0, 0); // le signe égal
  for (const y of [.86, 1.04]) k.boite('lisse', T.ambre, .3, .08, .05, 2.62, y, .55); k.boite('lisse', T.noir, .46, .5, .08, 2.62, .72, .49);
  pupitre(k, T.beige, 2.15, 1.5, 3.95, .68, .5, .32, k => { k.boite('lisse', T.noir2, 1.92, 1.22, .03, 0, -.61, 0); });
}
export function vieRegistre(k) {
  const v = new Voyants(), L = [], B = [], fond = T.nuit; const ampoule = revG([[.12, 0], [.17, .08], [.27, .22], [.32, .34], [.33, .44], [.31, .54], [.25, .64], [.15, .72], [0, .76]], 22), g = new THREE.Color();
  for (let i = 0; i < 8; i++) L.push(v.lampe(q => { q.peindre('lumineux', ampoule, (x, y, z, ny, j) => g.setScalar(abs(x + .13) < .06 && abs(y - .5) < .13 && z > 0 ? 1.7 : .42 + .58 * lisse(-.42, .42, -x * .8 + (y - .38) * .9 + z * .6)), { x: XL(i), y: 1.02, z: -.35 }); }));
  v.k.dans(XL(3.5), .7, .68, 0, 1, () => v.k.penche(0, .5 * cos(.85), 0, -.85, 0, 0, () => { for (let i = 0; i < 8; i++) B.push(bit(v, XL(i) - XL(3.5), .19, .035, .4, fond, '#ffd27a', 1.25)); }));
  let D = []; v.k.dans(3.95, .68, .5, 0, 1, () => v.k.penche(0, .75 * cos(.32), 0, -.32, 0, 0, () => { D = [-.62, 0, .62].map(x => sept(v, x, -.47, .04, .94, '#ffc24a', '#43372c', 1.45)); }));
  v.fini(k); const G = new THREE.Group(); G.add(v.groupe);
  return { groupe: G, v, L, D, maj(t) { const n = valeurA(t); octet(n).forEach((b, i) => { v.regle(L[i], b ? '#ffb63a' : '#5d7f80', b ? 1.5 : 1); B[i](b); }); D[0](n > 99 ? n / 100 | 0 : null); D[1](n > 9 ? (n / 10 | 0) % 10 : null); D[2](n % 10); } };
}
/* ---------- La touche ---------- */
const arobase = () => une('arobase', () => geo(trait([...Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [cos(a) * .19, sin(a) * .2]; })], .1, trait([[.2, .2], [.19, -.1], [.27, -.2], [.4, -.14], ...Array.from({ length: 13 }, (_, i) => { const a = -.1 + i / 12 * 5.35; return [cos(a) * .46, sin(a) * .47]; })], .1, []))));
export const CARACTERE = '@';
const signe = { '@': (k, c, h, t) => k.add('lisse', arobase(), c, { ...t, sx: h, sy: h, sz: h }), '?': (k, c, h, t) => { k.add('lisse', une('quest', () => geo(trait([[-.2, .22], [-.16, .38], [0, .46], [.17, .38], [.19, .2], [.02, .02], [.01, -.14]], .13, trait([[.01, -.34], [.01, -.38]], .15, [])))), c, { ...t, sx: h, sy: h, sz: h }); }, '#': (k, c, h, t) => k.add('lisse', une('diese', () => geo([[[-.14, -.44], [-.08, .44]], [[.1, -.44], [.16, .44]], [[-.4, -.14], [.4, -.14]], [[-.36, .16], [.42, .16]]].reduce((P, L) => trait(L, .1, P), []))), c, { ...t, sx: h, sy: h, sz: h }) };
export function clavier(k) {
  k.boite('lisse', T.beige, 5.7, .34, 4.1, 0, 0, 0); k.boite('lisse', T.beige2, 5.4, .1, 3.8, 0, .3, 0);
  const pose = (s, x, z, c, d, h = .8) => { toucheSimple(k, x, .36, z, 1.68, 1.68, c, .72); const t = { x, y: 1.095, z: z - .02, rx: -PI / 2 }; signe[s] ? signe[s](k, d, h, t) : s === 'coeur' ? k.add('lisse', formeG('coeurT', () => Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU; return [.03 * 16 * sin(a) ** 3, .03 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) + .06]; })), d, { ...t, sx: h, sy: h, sz: h }) : chiffre(k, d, s, h, t.x, t.y, t.z, { rx: t.rx }); };
  pose('7', -1.78, -.92, T.creme, T.noir3); pose('+', 0, -.92, T.creme, T.noir3); pose('#', 1.78, -.92, T.creme, T.noir3); pose('?', -1.78, .9, T.creme, T.noir3); pose('coeur', 1.78, .9, T.creme, T.rouge);
  // le caractère, son numéro et ses huit bits
  pupitre(k, T.noir, 5.3, .8, 0, .05, 2.25, .75, k => { signe['@'](k, T.turq, .5, { x: -2.3, y: 0, z: .012 }); piste3(k, T.creme, [[-1.95, 0], [-1.6, 0]], .06, .012); piste3(k, T.creme, [[-1.72, .1], [-1.58, 0], [-1.72, -.1]], .06, .012); chiffre(k, T.ambre, CARACTERE.charCodeAt(0), .46, -1.12, 0, .012); piste3(k, T.creme, [[-.75, 0], [-.4, 0]], .06, .012); piste3(k, T.creme, [[-.52, .1], [-.38, 0], [-.52, -.1]], .06, .012); octet(CARACTERE.charCodeAt(0)).forEach((b, i) => { const x = -.02 + i * .345; k.boite('lisse', b ? T.ambre2 : T.turq2, .3, .5, .02, x, -.25, 0); (b ? un : zero)(k, T.blanc, .38, x, 0, .014); }); });
}
export function vieTouche(k) {
  const K = mobileIci(k, q => { toucheSimple(q, 0, 0, 0, 1.68, 1.68, T.turq, .72); signe['@'](q, T.blanc, .95, { y: .735, z: -.02, rx: -PI / 2 }); gens(q, -.3, .72, -.1, .4, { s: 1.0, p: 1, c: '#ff8a4a', bras: 1, g: 'leve', d: 'leve' }); gens(q, .36, .72, .12, -.35, { s: .9, p: 3, c: '#ffcb52', ch: 1, robe: true, g: 'leve', d: 'leve' }); }), o = K.children[0], v = new Voyants(), a = v.lampe(q => { for (const s of [-1, 1]) { q.boite('lumineux', '#ffffff', 1.82, .05, .07, 0, .4, .9 + s * .9); q.boite('lumineux', '#ffffff', .07, .05, 1.82, s * .9, .4, .9); } }); v.fini(k);
  const G = new THREE.Group(); G.add(K, v.groupe); return { groupe: G, maj(t) { const c = ((t % 4) + 4) % 4, d = phase(c, .4, .65) - phase(c, 1.3, 1.9); o.position.set(0, .36 - .3 * d, .9); v.regle(a, d > .5 ? '#ffd070' : '#2a9a94', d > .5 ? 1.5 : 1); } };
}
/* ---------- Le tri à bulles ---------- */
export const DEPART = [[5, 2, 8, 1, 9, 4, 7, 3, 6], [7, 9, 3, 6, 1, 8, 2, 5, 4], [4, 6, 9, 2, 7, 3, 8, 1, 5]];
export function etapesTri(L) { const A = L.slice(), E = []; for (let fin = A.length - 1; fin > 0; fin--) { let bouge = false; for (let i = 0; i < fin; i++) { const ech = A[i] > A[i + 1]; E.push({ avant: A.slice(), i, ech, fin }); if (ech) { [A[i], A[i + 1]] = [A[i + 1], A[i]]; bouge = true; } } if (!bouge) break; } return { E, fini: A }; }
const PT = .62, XT = i => (i - 4) * .5;
export function socleTri(k) { k.boite('lisse', T.creme, 5.3, .18, 1.7, 0, 0, 0); k.boite('lisse', T.noir, 5.0, .1, 1.05, 0, .14, -.18); for (let i = 0; i < 9; i++) k.boite('lisse', T.noir3, .42, .03, .8, XT(i), .24, -.18); for (const s of [-1, 1]) { k.boite('lisse', T.beige2, .1, .34, 1.3, s * 2.6, .14, 0); } robot(k, 2.05 + .85, 0, .75, -.5, { s: 1.0, c2: T.ambre, bras: 'tend' }); }
export function vieTri(k) {
  const CL = Array.from({ length: 9 }, (_, i) => ['#12b5ac', '#22c79a', '#4fcf7a', '#8dd45c', '#c7d548', '#f2cf3c', '#ffb02e', '#ff8f2e', '#f56a3a'][i]), R = troupe(k, 9, q => { q.boite('lisse', '#ffffff', .38, 1, .5, 0, 0, 0); }, { teintes: CL }), P = troupe(k, 1, q => { for (const s of [-1, 1]) q.add('lisse', une('fleche', () => new THREE.ConeGeometry(.13, .24, 4).toNonIndexed()), T.rouge, { x: s * .25, y: .12, z: .42, rx: -.3 }); q.boite('lisse', T.rouge, .62, .07, .1, 0, .0, .46); }), S = DEPART.map(etapesTri), H = n => .14 * n + .1;
  const D = S.map(s => s.E.length * PT + 5.5), TT = D.reduce((a, b) => a + b, 0), G = new THREE.Group(); G.add(R.groupe, P.groupe);
  return { groupe: G, maj(t) { t = ((t % TT) + TT) % TT; let s = 0; while (t >= D[s]) t -= D[s++]; const { E, fini } = S[s], m = t - 1.5, i = Math.floor(m / PT), mont = phase(t, 0, 1.2) * (1 - phase(t, D[s] - .9, D[s] - .1)), e = m < 0 ? null : E[i], A = m < 0 ? E[0].avant : e ? e.avant : fini, u = e ? doux(borne((m / PT - i - .3) / .62)) : 0;
    A.forEach((n, j) => { let x = XT(j), z = -.18; if (e?.ech && (j === e.i || j === e.i + 1)) { const d = j === e.i ? 1 : -1; x += d * .5 * u; z += d * .42 * sin(u * PI); } R.etire(n - 1, x, .27, z, 1, max(.02, H(n) * mont), 1); });
    if (e) P.pose(0, XT(e.i) + .25, .24, 0); else P.cache(0); } };
}
/* ---------- Le robot et ses blocs : répéter 4 fois { avancer de 3 ; tourner à droite de 90° } ---------- */
const CASE = .86, COIN = [-1.5 * CASE, 1.5 * CASE]; // départ : coin avant gauche, tourné vers le fond
export function tapis(k) {
  k.boite('lisse', T.beige2, 4 * CASE + .3, .1, 4 * CASE + .3, 0, 0, 0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k.boite('lisse', (i + j) % 2 ? T.creme : '#a9ddcc', CASE - .02, .03, CASE - .02, (i - 1.5) * CASE, .09, (j - 1.5) * CASE);
  // les blocs : l'orange embrasse les deux autres
  k.dans(-2.95, 0, -.15, .3, .86, () => { const B = (c, l, y, x = 0) => { k.add('lisse', plaqueG('bl' + l, () => rondi(l, .56, .09), .34, .03), c, { x: x + l / 2, y: y + .28 }); k.boite('lisse', c, .34, .1, .3, x + .42, y - .07, 0); }; for (const x of [.25, 1.85]) k.boite('lisse', T.beige2, .16, .3, .4, x, 0, 0);
    k.pousse(0, .3, 0); B('#f0902c', 2.1, 1.74); B('#f0902c', 2.1, 0); k.boite('lisse', '#f0902c', .24, 1.7, .34, .12, .3, 0); B('#2f7fe0', 1.72, 1.16, .3); B('#2fae62', 1.72, .58, .3); const z = .18; k.tire();
    k.pousse(0, .3, z); k.add('lisse', une('boucle', () => new THREE.TorusGeometry(.15, .035, 5, 16, TAU * .78).toNonIndexed()), T.blanc, { x: .5, y: 2.02 }); k.cone('lisse', T.blanc, .09, .14, 4, .5 + .15, 1.93, .0, { rz: PI }); piste3(k, T.blanc, [[.93, 1.95], [1.09, 2.11]], .05, .003); piste3(k, T.blanc, [[.93, 2.11], [1.09, 1.95]], .05, .003); chiffre(k, T.blanc, 4, .36, 1.5, 2.03, .004);
    fleche(k, .72, 1.44, 0); chiffre(k, T.blanc, 3, .34, 1.35, 1.45, .004); piste3(k, T.blanc, [[.62, .68], [.62, .9], [.72, .97], [.86, .97]], .06, .003); k.add('lisse', une('pointeB', () => geo([0, .1, 0, 0, -.1, 0, .16, 0, 0])), T.blanc, { x: .84, y: .97, z: .003 }); chiffre(k, T.blanc, 90, .3, 1.38, .87, .004); k.tore('lisse', T.blanc, .045, .014, 1.72, 1.0, .004, { n: 10 }); k.tire(); });
}
const fleche = (k, x, y, rz) => { k.boite('lisse', T.blanc, .07, .2, .01, x, y - .17, 0, 0, 0, rz); k.add('lisse', une('pointeH', () => geo([-.12, 0, 0, .12, 0, 0, 0, .17, 0])), T.blanc, { x, y: y + .02, z: .004, rz }); };
/* Instructions exécutées, à la suite : { t0, d, quoi, tour } */
export const PROGRAMME = (() => { const L = []; let t = 1; for (let tour = 0; tour < 4; tour++) { L.push({ t0: t, d: 2.7, quoi: 'avance', tour }); t += 2.7; L.push({ t0: t, d: 1.0, quoi: 'droite', tour }); t += 1.0; } return { L, duree: t + 2.2 }; })();
/* Où est le robot après l'instant t ? cap : 0 = vers le fond, + = vers la droite */
export function robotA(t) { let x = COIN[0], z = COIN[1], cap = 0, c = null; for (const i of PROGRAMME.L) { const u = borne((t - i.t0) / i.d); if (u <= 0) break; if (u < 1) c = i; if (i.quoi === 'avance') { x += sin(cap) * 3 * CASE * u; z -= cos(cap) * 3 * CASE * u; } else cap += PI / 2 * u; } return { x, z, cap, c }; }
export function vieBlocs(k) {
  const R = mobileIci(k, q => { robot(q, 0, 0, 0, PI, { s: 1.4, c: '#fff4dc', c2: '#ff8a4a', bras: 'bas' }); q.cyl('lisse', '#2f7fe0', .035, .02, .3, 7, 0, .06, 0); }), o = R.children[0], v = new Voyants(), S = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) { const a = i * PI / 2, C = [[-1, 1], [-1, -1], [1, -1], [1, 1]][i], r = 1.5 * CASE, u = (j + .5) / 12 * 2 * r; S.push(v.lampe(q => q.boite('lumineux', '#ffffff', .09, .012, 2 * r / 12 + .01, C[0] * r + sin(a) * u, .122, C[1] * r - cos(a) * u, -a))); }
  const lam = []; v.k.dans(-2.95, .3 * .86, -.15, .3, .86, () => { for (const [y, x, l] of [[1.74, 0, 2.1], [1.16, .3, 1.72], [.58, .3, 1.72]]) lam.push(v.lampe(q => { q.boite('lumineux', '#ffffff', .1, .3, .03, x + l + .1, y + .13, 0); })); }); v.fini(k); const G = new THREE.Group(); G.add(R, v.groupe);
  return { groupe: G, maj(t) { t = ((t % PROGRAMME.duree) + PROGRAMME.duree) % PROGRAMME.duree; const { x, z, cap, c } = robotA(t); o.position.set(x, .12, z); o.rotation.y = -cap; const fin = 1 - phase(t, PROGRAMME.duree - .9, PROGRAMME.duree - .2); for (let i = 0; i < 48; i++) { const p = PROGRAMME.L[(i / 12 | 0) * 2], fait = t > p.t0 + p.d * ((i % 12) + .5) / 12; v.regle(S[i], fait ? '#2f8fff' : '#ffffff', fait ? 1.1 : .9); } const q = [!!c, c?.quoi === 'avance', c?.quoi === 'droite']; q.forEach((b, i) => v.regle(lam[i], b ? '#ffe27a' : '#8a8f84', b ? 1.5 : 1)); } };
}
/* ---------- Le ruban : une vraie machine à deux états qui ajoute 1 sans fin. Table : état → symbole lu → [écrit, déplacement, état suivant] ---------- */
export const NC = 10, TABLE = { A: { 0: [0, 1, 'A'], 1: [1, 1, 'A'], '-': ['-', -1, 'B'] }, B: { 1: [0, -1, 'B'], 0: [1, 1, 'A'], '-': ['-', 1, 'A'] } };
export function machine(pas) { const R = ['-', 0, 0, 1, 0, 1, 1, 0, 1, '-'], E = []; let p = 1, e = 'A'; for (let i = 0; i < pas; i++) { const [w, d, s] = TABLE[e][R[p]]; E.push({ p, e, lu: R[p], w, ruban: R.slice() }); R[p] = w; p += d; e = s; } return E; }
const XC = i => (i - (NC - 1) / 2) * .92, PM = 1.3;
export function ruban(k) {
  k.boite('lisse', T.beige2, 9.9, .16, 1.5, 0, 0, 0); for (const z of [-.66, .66]) k.boite('metal', T.cuivre, 9.8, .08, .07, 0, .16, z); for (const s of [-1, 1]) { k.cyl('lisse', T.noir3, .34, .34, 1.0, 18, s * 4.95, .52, -.5, { rx: PI / 2 }); k.cyl('lisse', T.or, .1, .1, 1.1, 10, s * 4.95, .52, -.55, { rx: PI / 2 }); }
  for (let i = 0; i < NC; i++) k.penche(XC(i), .3, .08, -.72, 0, 0, () => { k.boite('lisse', T.creme, .88, .84, .08, 0, -.36, 0); k.boite('lisse', T.nuit, .72, .68, .03, 0, -.28, .04); });
}
export function vieRuban(k) {
  const v = new Voyants(), C = []; for (let i = 0; i < NC; i++) v.k.dans(XC(i), .3, .08, 0, 1, () => v.k.penche(0, 0, 0, -.72, 0, 0, () => C.push(bit(v, 0, .06, .078, .56, T.nuit, '#ffd27a', 1.2)))); v.fini(k);
  const T0 = mobileIci(k, q => { for (const z of [-.66, .66]) q.boite('lisse', T.turq2, 1.0, .1, .14, 0, .24, z); for (const s of [-1, 1]) for (const z of [-.66, .66]) q.cyl('lisse', T.noir2, .1, .1, .1, 10, s * .36, .24, z, { rx: PI / 2 }); for (const s of [-1, 1]) { perche(q, T.turq, [s * .44, .3, -.66], [s * .44, 1.12, -.5], .04, .04, 'lisse', 6); perche(q, T.turq, [s * .44, .3, .66], [s * .44, .5, .66], .035, .035, 'lisse', 6); } q.boite('lisse', T.turq, 1.02, .34, .4, 0, 1.05, -.5); q.boite('lisse', T.creme, .7, .2, .03, 0, 1.12, -.29); q.cone('lisse', T.ambre, .1, -.24, 8, 0, 1.05, -.36, { rx: -.4 }); for (const s of [-1, 1]) q.boite('lisse', T.ambre, .06, .04, 1.3, s * .47, .5, .04, 0, .33); }), o = T0.children[0], e = new Voyants(), l = [0, 1].map(i => e.lampe(q => q.boule('lumineux', '#ffffff', .1, -.16 + i * .32, 1.22, -.26, { n: 10, sz: .6 }))); const g = new THREE.Group(); e.fini(new Kit(1)); o.add(e.groupe);
  const E = machine(1400), n = E.length - 1; g.add(v.groupe, T0);
  return { groupe: g, v, maj(t) { const u = (((t / PM) % n) + n) % n, i = Math.floor(u), f = u - i, a = E[i], b = E[i + 1], R = f > .45 ? b.ruban : a.ruban; o.position.x = mix(XC(a.p), XC(b.p), phase(f, .55, 1)); R.forEach((s, j) => C[j](s === '-' ? null : s)); e.regle(l[0], a.e === 'A' ? '#5fe8da' : '#2a5654', a.e === 'A' ? 1.4 : 1); e.regle(l[1], a.e === 'B' ? '#ffb83a' : '#5a452c', a.e === 'B' ? 1.4 : 1); } };
}
