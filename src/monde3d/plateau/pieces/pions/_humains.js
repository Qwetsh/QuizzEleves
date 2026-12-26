/* OUTILS PARTAGÉS : aviatrice, baroudeuse, mecano, gameur, streamer (cheveux en mèches, visage expressif, lunettes, casque audio, chaussures, col de mouton, sacs). */
import { THREE, V3, borne, lisse, galet, corne, melange, pli } from './communs.js';
const RAD = Math.PI / 180, Y = .835, CR = [.165, .17, .156];
/* Volume tendu sur des anneaux fermés [[ [x,y,z], … ], …] ; boucle = le dernier anneau rejoint le premier */
export function loft(k, m, c, A, { boucle = false, t } = {}) {
  const n = A.length, r = A[0].length, P = A.flat(2), I = [], N = boucle ? n : n - 1; for (let i = 0; i < N; i++) for (let j = 0; j < r; j++) { const a = i * r + j, b = i * r + (j + 1) % r, d = (i + 1) % n * r + j, e = (i + 1) % n * r + (j + 1) % r; I.push(a, d, e, a, e, b); }
  if (!boucle) for (const [q, s] of [[0, 1], [n - 1, 0]]) { const o = [0, 0, 0]; for (const p of A[q]) for (let i = 0; i < 3; i++) o[i] += p[i] / r; const u = P.length / 3; P.push(...o); for (let j = 0; j < r; j++) { const a = q * r + j, b = q * r + (j + 1) % r; s ? I.push(u, a, b) : I.push(u, b, a); } }
  let v = 0; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, d = I[i + 2] * 3; v += P[a] * (P[b + 1] * P[d + 2] - P[b + 2] * P[d + 1]) + P[a + 1] * (P[b + 2] * P[d] - P[b] * P[d + 2]) + P[a + 2] * (P[b] * P[d + 1] - P[b + 1] * P[d]); } if (v < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return k.add(m, g, c, t);
}
const courbe = pts => new THREE.CatmullRomCurve3(pts.map(p => V3(...p)));
/* Tuyau de rayon libre : R(t, a) */
export function tuyau(k, m, c, pts, R, n = 14, rad = 12, sz = 1) { const cu = courbe(pts), F = cu.computeFrenetFrames(n), A = []; for (let i = 0; i <= n; i++) { const p = cu.getPointAt(i / n), N = F.normals[i], B = F.binormals[i]; A.push(Array.from({ length: rad }, (_, j) => { const a = j / rad * 6.28319, r = R(i / n, a, p), x = Math.cos(a) * r, y = Math.sin(a) * r * sz; return [p.x + N.x * x + B.x * y, p.y + N.y * x + B.y * y, p.z + N.z * x + B.z * y]; })); } return loft(k, m, c, A); }
/* Coussin : boîte bien ronde (dur = 3 mou … 8 net) */
export const coussin = (k, m, c, l, h, p, x = 0, y = 0, z = 0, { dur = 4, n = 4, ...t } = {}) => galet(k, m, c, d => { const q = 1 / (Math.abs(d.x) ** dur + Math.abs(d.y) ** dur + Math.abs(d.z) ** dur) ** (1 / dur); d.set(d.x * q * l / 2, d.y * q * h / 2, d.z * q * p / 2); }, x, y, z, n, t);
/* Mèche plate et pointue qui épouse le crâne ; w = demi-largeur, e = demi-épaisseur */
export function meche(k, c, pts, w, e, { n = 11, rad = 10, base = .12, centre = [0, Y, 0], ventre = .3 } = {}) {
  const cu = courbe(pts), C = V3(...centre), P = V3(), T = V3(), O = V3(), B = V3(), A = []; for (let i = 0; i <= n; i++) { const t = i / n; cu.getPoint(t, P); cu.getTangent(t, T); O.subVectors(P, C); O.addScaledVector(T, -O.dot(T)).normalize(); B.crossVectors(T, O); const f = t < ventre ? base + (1 - base) * Math.sin(t / ventre * 1.5708) : Math.max(.03, 1 - ((t - ventre) / (1 - ventre)) ** 1.7); A.push(Array.from({ length: rad }, (_, j) => { const a = j / rad * 6.28319, x = Math.cos(a) * w * f, y = Math.sin(a) * e * f ** .75; return [P.x + B.x * x + O.x * y, P.y + B.y * x + O.y * y, P.z + B.z * x + O.z * y]; })); } return loft(k, 'lisse', c, A);
}
/* Point du crâne : a = degrés autour (0 devant, + à sa gauche), f = degrés de hauteur, r = 1 à la peau */
export const crane = (a, f, r = 1) => { const c = Math.cos(f * RAD); return [Math.sin(a * RAD) * c * CR[0] * r, Y + Math.sin(f * RAD) * CR[1] * r, Math.cos(a * RAD) * c * CR[2] * r]; };
/* Mèches posées sur le crâne : L = [[w, e, [a,f,r], [a,f,r], …], …] ; teintes légèrement variées */
export function meches(k, c, L, o = {}) { L.forEach(([w, e, ...P], i) => meche(k, melange(c, i % 3 === 1 ? '#ffffff' : '#000000', i % 3 === 0 ? 0 : i % 3 === 1 ? .018 : .09), P.map(p => crane(...p)), w, e, o)); }
/* Bandeau plat qui épouse les cheveux : h = hauteur au-dessus du centre, incl = devant relevé (rad), l = largeur, g = gonflement des cheveux */
const S = (g, h, i, v, al) => { const s = Math.sin(al), c = Math.cos(al), O = [0, h + v * Math.cos(i), -v * Math.sin(i)], u = [s, c * Math.sin(i), c * Math.cos(i)], R = CR.map(q => q * g); let A = 0, B = 0, C = -1; for (let q = 0; q < 3; q++) { A += (u[q] / R[q]) ** 2; B += O[q] * u[q] / R[q] ** 2; C += (O[q] / R[q]) ** 2; } return [(-B + Math.sqrt(Math.max(0, B * B - A * C))) / A, O, u]; };
export const devant = (h, i, g) => S(g, h, i, 0, 0)[0];
export function bandeau(k, c, { h = .09, incl = .3, l = .03, e = .009, g = 1.13, m = 'lisse', n = 48 } = {}) { loft(k, m, c, Array.from({ length: n }, (_, q) => { const al = q / n * 6.28319; return [[-.5, -.6], [-.5, .55], [-.3, 1], [.3, 1], [.5, .55], [.5, -.6]].map(([v, o]) => { const [s, O, u] = S(g, h, incl, v * l, al), r = s + o * e; return [O[0] + u[0] * r, Y + O[1] + u[1] * r, O[2] + u[2] * r]; }); }), { boucle: true }); }
/* Lunettes d'aviateur relevées sur le front */
export function lunettes(k, { monture, interieur = '#3a2418', verre, reflet = '#eafcff', sangle, h = .094, incl = .34, g = 1.13, r = .052, ecart = .06, m = 'metal', pont = monture }) {
  bandeau(k, sangle, { h, incl, g, l: .032 }); const z = devant(h, incl, g) + .012; k.pousse(0, Y + h, 0, 0, 1, -incl);
  for (const s of [-1, 1]) { k.pousse(s * ecart, .004, z - .004, s * .36); k.tour('lisse', interieur, [[r * .98, -.034], [r * 1.12, -.026], [r * 1.1, -.004], [r * .9, .002]], 26, 0, 0, 0, { rx: Math.PI / 2 }); k.tour(m, monture, [[r * .98, -.008], [r * 1.14, -.004], [r * 1.16, .01], [r * 1.04, .021], [r * .86, .017], [r * .84, .006]], 30, 0, 0, 0, { rx: Math.PI / 2 }); k.boule('cristal', verre, r * .9, 0, 0, .006, { n: 22, sz: .34 }); const e = k.eclat; k.eclat = .95; k.boule('lumineux', reflet, r * .2, -r * .3, r * .34, .0215, { n: 10, sx: 1.7, sz: .22, rz: .6 }); k.boule('lumineux', reflet, r * .1, r * .32, -r * .3, .0205, { n: 8, sx: 1.6, sz: .22, rz: .6 }); k.eclat = e; k.boite(m, monture, .018, .03, .016, s * r * 1.16, -.015, -.012); k.tire(); }
  coussin(k, m, pont, .034, .016, .018, 0, .002, z + .008, { n: 2 }); k.tire();
}
/* Visage : même tête que la troupe, avec pupilles et humeur propre. humeur : sourire | coin | rire ; decide = sourcils froncés (0 … 1) */
export function minois(k, peau, { yeux = '#5a3420', sourcils = '#3a2018', y = Y, joues = '#e98a78', bouche = '#8f3f38', humeur = 'sourire', decide = 0, cils = 1, trait = '#2a1a18', epais = 1, rousseur = null }) {
  const debut = k.lots.lisse?.p.length || 0; galet(k, 'lisse', peau, d => { const b = Math.max(0, -d.y), f = Math.max(0, d.z); d.set(d.x * .163 * (1 - .3 * b * b), d.y * (.168 + .006 * f), d.z * .152 * (1 - .1 * b)); }, 0, y, 0, 12);
  /* joues : la couleur est peinte dans la peau, à bord fondu */
  { const { p, c } = k.lots.lisse, a = new THREE.Color(peau), b = new THREE.Color(melange(peau, joues, .62)), q = [b.r / a.r, b.g / a.g, b.b / a.b]; for (let i = debut; i < p.length; i += 3) { if (p[i + 2] < .04) continue; const u = (Math.abs(p[i]) - .1) / .05, w = (p[i + 1] - y + .066) / .036, f = Math.exp(-1.6 * (u * u + w * w)); if (f > .02) for (let j = 0; j < 3; j++) c[i + j] *= 1 + (q[j] - 1) * f; } }
  for (const s of [-1, 1]) { const X = s * .062; k.pousse(X, y - .018, .1395, s * .38); k.boule('lisse', '#ffffff', .038, 0, 0, -.003, { n: 20, sx: .84, sz: .3 }); k.boule('cristal', yeux, .0315, -s * .003, -.001, .0035, { n: 20, sx: .83, sz: .32 }); k.boule('cristal', melange(yeux, '#120a10', .82), .0185, -s * .003, .001, .0112, { n: 18, sx: .86, sz: .2 }); const e = k.eclat; k.eclat = 1; k.boule('lumineux', '#ffffff', .0095, .008, .013, .0138, { n: 10, sz: .4 }); k.boule('lumineux', '#ffffff', .0046, -.01, -.013, .0122, { n: 8, sz: .4 }); k.eclat = e;
    corne(k, 'lisse', trait, [[-.031, .012, .002], [-.012, .034, .009], [.014, .034, .009], [.032, .011, .002]], .0058, .0058, 10, 6, { bouts: true }); if (cils) corne(k, 'lisse', trait, [[s * .027, .02, .004], [s * .035, .025, .004], [s * .041, .034, .001]], .0052, .0016, 4, 6);
    const i = -.011 * decide, o = .006 * decide; corne(k, 'lisse', sourcils, [[-s * .032, .052 + i, .004], [0, .062 - .005 * decide, .008], [s * .033, .05 + o, .001]], (.0092 - (s > 0 ? 0 : 0)) * epais, .0062 * epais, 9, 7, { bouts: true }); k.tire();
    k.pousse(s * .097, y - .062, .108, s * .72, 1, .15); k.r(); if (rousseur) for (const [a, b] of [[-.012, .008], [.002, .014], [.012, .004]]) k.boule('lisse', rousseur, .003, a, b, .0045, { n: 6, sz: .4 }); k.tire(); galet(k, 'lisse', peau, d => { d.set(d.x * .018, d.y * .034, d.z * .024); }, s * .16, y - .018, -.004, 3); }
  k.boule('lisse', melange(peau, joues, .2), .0155, 0, y - .048, .1515, { n: 14, sy: .82 });
  if (humeur === 'rire') { k.pousse(0, y - .08, .1285, 0, 1, .46); galet(k, 'lisse', '#7c2430', d => { const c = .011 * d.x * d.x; d.set(d.x * .032, (d.y > 0 ? d.y * .005 : d.y * .024) + c, d.z * .007 - c * .35); }, 0, 0, 0, 6); galet(k, 'lisse', '#fffaf2', d => { const c = .008 * d.x * d.x; d.set(d.x * .025, (d.y > 0 ? d.y * .003 : d.y * .007) + c, d.z * .006 - c * .3); }, 0, .0002, .0035, 4); galet(k, 'lisse', '#ee7f86', d => { d.set(d.x * .015, d.y * .0065, d.z * .005); }, 0, -.0155, .003, 4); k.tire(); }
  else { const g = humeur === 'coin' ? .0075 : 0; corne(k, 'lisse', bouche, [[-.03, y - .083 - g * .35, .1268], [-.014, y - .0945, .1232], [.014, y - .0935 + g * .3, .1236], [.032, y - .081 + g, .1275]], .0054, .0054, 12, 7, { bouts: true }); }
}
/* Casque audio : c = coque, c2 = coussinets et arceau, lueur = anneau lumineux */
export function casque(k, { c, c2, lueur, arceau = c, y = Y - .008, X = .176, R = .192, haut = .196, z = -.004, m = 'lisse' }) {
  for (const s of [-1, 1]) { k.pousse(s * X, y, z, s * 1.5708 + s * -.1); /* +z = vers l'extérieur */ k.tour('lisse', c2, [[.03, -.012], [.056, -.01], [.063, .004], [.058, .02], [.04, .022]], 28, 0, 0, 0, { rx: Math.PI / 2 }); k.tour(m, c, [[.05, .014], [.057, .02], [.056, .036], [.045, .047], [.02, .05], [.001, .05]], 28, 0, 0, 0, { rx: Math.PI / 2 }); const e = k.eclat; k.eclat = 1.15; k.tore('lumineux', lueur, .037, .0045, 0, 0, .0495, { n: 28 }); k.eclat = e; k.boule('lisse', c2, .024, 0, 0, .049, { n: 18, sz: .28 }); k.boule('metal', '#dfe8f4', .0095, 0, 0, .055, { n: 12, sz: .4 }); coussin(k, 'lisse', c2, .026, .05, .018, 0, .058, .026, { n: 2 }); k.tire(); }
  const arc = (r0, r1, L, q, a = 1.2) => { const n = 26, A = []; for (let i = 0; i <= n; i++) { const t = (i / n - .5) * 2 * a, x = Math.sin(t), u = Math.cos(t); A.push([[r0, -.7], [r0, .7], [(r0 + r1) / 2, 1], [r1, .72], [r1, -.72], [(r0 + r1) / 2, -1]].map(([d, w]) => [x * (R + d), y + u * (haut + .008 + d), z + w * L / 2])); } loft(k, 'lisse', q, A); };
  arc(-.004, .014, .036, arceau, 1.36); arc(-.014, .002, .044, c2, .72);
}
/* Jambes sur mesure. c = tissu ; bas = ourlet ; peau = mollet nu (bermuda) ; chausse(x, s) = chaussure */
export function jambesSur({ k, sur }, { c, bas = .1, r0 = .073, r1 = .056, pli: P = 0, peau = null, ourlet = null, chausse, dessus = null }) {
  for (const [s, L] of [[1, 'G'], [-1, 'D']]) { const x = s * .07; sur(peau ? 'jambe' + L : pli('jambe' + L, 'pied' + L, .2), () => { tuyau(k, 'lisse', c, peau ? [[s * .058, .388, 0], [x, .3, .003], [x * 1.03, bas, .005]] : [[s * .058, .388, 0], [x, .3, .005], [x * 1.03, .2, .008], [x * 1.05, bas, .001]], (t, a) => r0 + (r1 - r0) * t + P * Math.sin(t * 34 + Math.sin(a) * 1.4) * lisse(.35, .6, t) * (.6 + .4 * Math.cos(a)), 26, 16); if (ourlet) k.tore('lisse', ourlet, r1 * .985, .0085, x * (peau ? 1.03 : 1.045), bas + .005, peau ? .005 : .002, { rx: Math.PI / 2, n: 24 }); if (dessus) dessus(x, s); });
    sur('pied' + L, () => { if (peau) tuyau(k, 'lisse', peau, [[x * 1.03, .25, .008], [x * 1.04, .165, -.002], [x * 1.05, .1, -.004], [x * 1.05, .06, -.002]], t => .043 - .008 * t + .003 * Math.sin(t * 3.1), 10, 14); chausse(x * 1.06, s); }); }
}
const dessusPied = (z, h) => { const d = borne((z - .032) / .098, -.999, .999); return .042 + (h - .026 * d) * Math.sqrt(1 - d * d); };
/* Pied commun : volume, bout renforcé, semelle, lacets */
function pied(k, x, { c, bout, semelle, lacet, h = .066, ep = .036, lisere = null, nl = 3 }) {
  galet(k, 'lisse', c, d => { d.set(d.x * .059 * (1 + .12 * d.z), d.y > 0 ? d.y * (h - .026 * d.z) : d.y * .03, d.z * .098); }, x, .042, .032, 5); if (bout) galet(k, 'lisse', bout, d => { d.set(d.x * .0585 * (1 - .1 * Math.max(0, d.z)), d.y > 0 ? d.y * .036 : d.y * .02, d.z * .047); }, x, .04, .0865, 4);
  galet(k, 'lisse', semelle, d => { const q = Math.max(-.55, Math.min(.55, d.y)); d.set(d.x * .068 * (1 + .1 * d.z), q * ep, d.z * .107); }, x, ep * .55, .032, 5); if (lisere) galet(k, 'lisse', lisere, d => { const q = Math.max(-.55, Math.min(.55, d.y)); d.set(d.x * .0695 * (1 + .1 * d.z), q * .009, d.z * .1085); }, x, ep * .62, .032, 5);
  for (let i = 0; i < nl; i++) { const z = .07 - i * .0185, y = dessusPied(z, h); corne(k, 'lisse', lacet, [[x - .029, y - .012, z + .002], [x - .012, y + .003, z], [x + .012, y + .003, z], [x + .029, y - .012, z + .002]], .0058, .0058, 6, 6, { bouts: false }); }
}
/* Botte montante lacée */
export function botte(k, x, { c, bout = melange(c, '#000000', .18), semelle, lacet, haut = .16, revers = null, fourrure = null, tours = 3 }) {
  pied(k, x, { c, bout, semelle, lacet }); k.tour('lisse', c, [[.05, .04], [.06, .07], [.06, .1], [.066, haut - .02], [.069, haut - .004], [.064, haut + .003], [.05, haut + .002]], 22, x, 0, -.004); if (revers) k.tour('lisse', revers, [[.064, haut - .03], [.0725, haut - .026], [.0735, haut - .002], [.066, haut + .006], [.055, haut + .002]], 22, x, 0, -.004);
  for (let i = 0; i < tours; i++) { const y = .1 + i * .02, r = .0625 + .0025 * i; corne(k, 'lisse', lacet, [[x - .026, y - .004, r - .013], [x - .01, y + .002, r - .001], [x + .01, y + .002, r - .001], [x + .026, y - .004, r - .013]], .0055, .0055, 6, 6); }
  if (fourrure) anneauLaine(k, fourrure, .066, .024, x, haut, -.004, 7);
}
/* Basket ; montante = hauteur de tige */
export function basket(k, x, s, { c, c2, semelle = '#ffffff', lisere = null, lacet = '#ffffff', bout = '#ffffff', haut = .118, pastille = null, chaussette = null }) {
  pied(k, x, { c, bout, semelle, lacet, ep: .044, lisere, h: .07 }); k.tour('lisse', c, [[.05, .045], [.056, .07], [.055, .095], [.057, haut - .01], [.052, haut + .002], [.04, haut - .002]], 22, x, 0, -.006); k.tore('lisse', c2, .051, .0105, x, haut - .004, -.006, { rx: Math.PI / 2, n: 24 }); if (chaussette) k.tour('lisse', chaussette, [[.04, haut - .01], [.046, haut], [.0455, haut + .02], [.038, haut + .026]], 18, x, 0, -.005);
  coussin(k, 'lisse', c2, .046, .06, .018, x, haut - .006, .05, { rx: -.32, n: 2 }); coussin(k, 'lisse', c2, .092, .05, .034, x, .07, -.05, { n: 2 }); for (const q of [-1, 1]) { coussin(k, 'lisse', c2, .014, .034, .034, x + q * .0545, .066, .02, { n: 2, rx: -.5, dur: 3 }); coussin(k, 'lisse', c2, .014, .03, .014, x + q * .0535, .064, .056, { n: 2, rx: -.6, dur: 3 }); }
  if (pastille) { k.pousse(x + s * .056, haut - .03, -.008, s * 1.5708); k.boule('lisse', pastille, .0165, 0, 0, .002, { n: 14, sz: .3 }); k.tire(); }
}
/* Laine : bourrelet bouclé */
const boucle = (u, a) => 1 + .13 * Math.sin(u + Math.sin(a * 2) * 1.2) * Math.cos(a * 3 + u * .37) + .06 * Math.sin(u * 1.7 + a * 2);
export function anneauLaine(k, c, R, r, x, y, z, nb = 9, sz = 1) { const n = 44, A = []; for (let i = 0; i < n; i++) { const a = i / n * 6.28319; A.push(Array.from({ length: 9 }, (_, j) => { const b = j / 9 * 6.28319, q = r * (1 + .12 * Math.sin(a * nb) * Math.cos(b * 2) + .07 * Math.sin(a * nb * 2 + b * 3)); return [x + Math.sin(a) * (R + Math.cos(b) * q), y + Math.sin(b) * q, z + Math.cos(a) * (R + Math.cos(b) * q) * sz]; })); } loft(k, 'lisse', c, A, { boucle: true }); }
export const laine = (k, c, pts, R, n = 60, rad = 11) => tuyau(k, 'lisse', c, pts, (t, a) => R(t) * boucle(t * n * .95, a), n, rad);
/* Point d'attache sur le buste ovale : angle a (0 devant), hauteur y */
export function surBuste(k, a, y, R, sz, f, rx = 0) { k.pousse(Math.sin(a) * R, y, Math.cos(a) * R * sz, Math.atan2(Math.sin(a) * sz, Math.cos(a)), 1, rx); f(); k.tire(); }
export function poche(k, a, y, R, sz, c, c2, { l = .05, h = .045, bouton = '#ffd070', p = .014 } = {}) { surBuste(k, a, y, R, sz, () => { coussin(k, 'lisse', c, l, h, p, 0, 0, 0, { dur: 5, n: 3 }); coussin(k, 'lisse', c2, l * 1.08, h * .38, p * 1.35, 0, h * .36, .001, { dur: 5, n: 3 }); if (bouton) k.boule('metal', bouton, .0058, 0, h * .32, p * .72, { n: 8, sz: .6 }); }); }
/* Vêtement ouvert devant. P = profil [[r, y], …] ; ouvert = angle */
export function pan(k, m, c, P, ouvert, sz = .84, n = 34) { k.add(m, new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), n, ouvert / 2, Math.PI * 2 - ouvert), c, { sz }); }
/* Repère du poignet (à employer dans sur('main…')) : y monte vers le coude */
export const auPoignet = (k, s, f) => { k.pousse(s * .212, .385, .045, 0, 1, -.3, s * .1); f(); k.tire(); };
/* Repère le long de la manche, au milieu du bras (y vers l'épaule) */
export const surManche = (k, s, y, f) => { k.pousse(s * (.186 - (y - .512) * .5), y, -.004, 0, 1, 0, s * .46); f(); k.tire(); };
/* Sac à dos rond et plein */
export function sac(k, { c, c2 = melange(c, '#ffffff', .045), sombre = melange(c, '#000000', .3), sangle, l = .23, h = .235, p = .12, y = .49, z = -.165, boucle = '#d9dfe8', bretelles = true, serre = 1 }) {
  coussin(k, 'lisse', c, l, h, p, 0, y, z, { n: 5 }); coussin(k, 'lisse', c2, l * 1.03, h * .36, p * 1.12, 0, y + h * .34, z - .003, { n: 5, dur: 3.4 }); coussin(k, 'lisse', c2, l * .66, h * .42, .05, 0, y - h * .2, z - p * .5, { n: 4 }); coussin(k, 'lisse', sombre, l * .69, h * .1, .054, 0, y - h * .02, z - p * .5 - .001, { n: 3 });
  for (const s of [-1, 1]) { coussin(k, 'lisse', c2, .05, h * .46, p * .72, s * (l / 2 + .006), y - h * .18, z + .004, { n: 3 }); coussin(k, 'lisse', sombre, .054, h * .1, p * .76, s * (l / 2 + .007), y + h * .03, z + .004, { n: 3 }); coussin(k, 'lisse', sangle, .02, h * .52, .012, s * l * .24, y + h * .2, z - p * .565, { n: 2 }); coussin(k, 'metal', boucle, .03, .022, .012, s * l * .24, y + h * .07, z - p * .6, { n: 2 }); if (bretelles) corne(k, 'lisse', sangle, [[s * .085, .63, -.09], [s * .1, .657, 0], [s * .098, .6, .098], [s * .102, .5, .117], [s * .134 * serre, .425, .075], [s * .155 * serre, .405, .0], [s * .128 * serre, .405, -.1]], .0145, .0145, 20, 7); }
  corne(k, 'lisse', sombre, [[-.03, y + h * .48, z], [-.022, y + h * .48 + .024, z], [.022, y + h * .48 + .024, z], [.03, y + h * .48, z]], .0075, .0075, 8, 6);
}
/* Genouillère bombée à bord rembourré */
export function genou(k, s, c, bord, sangle, { y = .226, z = .06 } = {}) { k.tore('lisse', sangle, .063, .008, s * .073, y - .004, .006, { rx: Math.PI / 2, n: 24 }); k.pousse(s * .073, y, z, s * .08); k.tore('lisse', bord, .032, .0085, 0, 0, .008, { n: 22, sy: 1 }); galet(k, 'lisse', c, d => { d.set(d.x * .034, d.y * .034, d.z * .022); }, 0, 0, .008, 5); k.tire(); }
/* Manche courte pleine, de l'épaule au coude (dans sur('bras…')) */
export const mancheCourte = (k, s, c, r = 1) => tuyau(k, 'lisse', c, [[s * .085, .6, 0], [s * .13, .598, -.001], [s * .166, .56, -.004], [s * .19, .5, -.005]], t => r * (t < .22 ? .069 * Math.sqrt(Math.max(.02, 1 - ((.22 - t) / .235) ** 2)) : .069 - .011 * ((t - .22) / .78)), 14, 18);
