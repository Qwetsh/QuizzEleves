/* Pièces communes de l'île « Chimie » : palette, kit enrichi (verre, liquide, flamme), barres, tores, statifs, laborantins, lampes-fioles, murs percés. */
import { THREE, Kit as KitSocle, coul, allege, seg, borne, enrichir } from '../../socle/index.js';
import { memoire, oublier } from '../../socle/memoire.js';
export const { PI, sin, cos, hypot, atan2, max, min, abs, sqrt, floor, round, acos, asin, tan } = Math; export const TAU = PI * 2;
export { THREE, coul, allege, seg };
export const C = {
  creme: '#f4e6cb', creme2: '#e6d2ad', creme3: '#cdb48c', pierre: '#cfc3b2', pierreF: '#9aa0ae', ardoise: '#3f6ea6', ardoiseF: '#2d4f80', ardoiseC: '#5b8cc4', cuivre: '#d9824a', cuivreF: '#a4562f', cuivreC: '#f0a86e', laiton: '#e2b04a', acier: '#aab4c4', fer: '#4b5266', bois: '#a8713f', boisF: '#6f4729', boisC: '#cf9a5e', carreau: '#eef3f4', liege: '#c79a62',
  verre: '#ddf6ff', turquoise: '#17c5cf', vert: '#4fcf3c', orange: '#ff8a1c', violet: '#9a45e0', eau: '#8fdcf4', eauP: '#bfeeff', lueur: '#ffc56a', blanc: '#f7f4ec', encre: '#2a2a44', mousse: '#6f9a4e',
};
/* --- deux programmes propres à l'île : le verre (tranches claires, reflet vertical) et le liquide (lueur, bulles qui montent) --- */
let mV, mL, mB, mF; oublier(() => { mV = mL = mB = mF = undefined; });
const verre = () => mV ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .09, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, envMapIntensity: 1.4 }), { cle: 'verre-chimie', tete: 'float gB,gK;',
  couleur: `{vec3 n=normalize(vNormal),v=normalize(vViewPosition);bool fond=!gl_FrontFacing;if(fond)n=-n;float rz=1.-clamp(dot(n,v),0.,1.),mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),sat=(mx-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/max(mx,.01);gB=pow(rz,2.7);
float a=1.-smoothstep(.0,.075,abs(n.x+.6+.12*n.y)),b=1.-smoothstep(.0,.035,abs(n.x-.7));gK=fond?0.:(a+.5*b)*(1.-smoothstep(.45,.72,abs(n.y)));
diffuseColor.a=clamp((fond?.05+.3*gB:.07+.72*gB)+.78*max(0.,sat-.28)+.62*gK,0.,.94);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.35*gB);}`, emission: 'totalEmissiveRadiance+=diffuseColor.rgb*(.1+.42*gB)+vec3(.95,1.,1.)*gK*.75;' });
const liquide = (b, cle) => enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .22, metalness: 0, envMapIntensity: .8 }), { cle: 'liquide-chimie', uniforms: { uB: { value: b } }, tete: 'uniform float uB;',
  couleur: `{vec3 p=vLoc;float px=length(fwidth(p)),f=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),2.),n=fb3(p*1.5+vec3(0.,-uT*.14*uB,uT*.05));diffuseColor.rgb*=.72+.5*n;
for(int i=0;i<2;i++){float e=i==0?3.1:6.3;vec3 q=p*e+float(i)*7.3;q.y-=uT*(i==0?1.5:2.1)*uB;vec3 c=floor(q),o=vec3(h31(c),h31(c+7.),h31(c+13.))*.5+.25;float r=.1+.15*h31(c+21.),d=length(fract(q)-o),k=smoothstep(r,r*.72,d)*step(1.-.52*uB,h31(c+31.))*loinPx(px,e);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+.1,k*(.3+.7*smoothstep(r*.45,r*.85,d)));}
diffuseColor.rgb*=1.-.3*f;}`, emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.3;' });
const SPECIALES = { vitre: verre, liquide: () => mL ||= liquide(0), bulles: () => mB ||= liquide(1), flamme: () => mF ||= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }) };
export const matiere = n => SPECIALES[n]();
const boites = memoire({});
/* Kit du socle, avec les matières de l'île, sans biseau sur les pièces fines, boules à la mesure de leur taille */
export class Kit extends KitSocle {
  boite(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { if (min(l, h, p) > .13) return super.boite(m, c, l, h, p, x, y, z, ry, rx, rz); return this.add(m, boites.u ||= new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), c, { x, y: y + h / 2, z, ry, rx, rz, sx: l, sy: h, sz: p }); }
  /* verre : pas de fond plat (invisible sur son socle, et la tranche claire y dessinait des dents) */
  tour(m, c, P, n, x, y, z, t) { if (m === 'vitre' && P.length > 1 && P[0][0] < .02 && abs(P[1][1] - P[0][1]) < 1e-4) P = P.slice(1); return super.tour(m, c, P, n, x, y, z, t); }
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) { return super.boule(m, c, r, x, y, z, { ...t, n: t.n ?? min(26, round(9 + r * 24)) }); }
  groupe(o = {}) {
    const S = {}; for (const n of Object.keys(SPECIALES)) if (this.lots[n]) { S[n] = this.lots[n]; delete this.lots[n]; } const g = super.groupe(o);
    for (const [n, l] of Object.entries(S)) { const b = new THREE.BufferGeometry(); for (const [a, q] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) b.setAttribute(a, new THREE.Float32BufferAttribute(l[q], 3)); const m = new THREE.Mesh(b, matiere(n)), clair = n === 'vitre' || n === 'flamme'; m.name = n; m.castShadow = o.ombre !== false && !clair; m.receiveShadow = !clair; if (clair) m.renderOrder = n === 'vitre' ? 2 : 3; g.add(m); }
    return g;
  }
}
const H0 = new THREE.Vector3(0, 1, 0), Q0 = new THREE.Quaternion();
/* Barre droite entre deux points : n = 0 carrée, sinon ronde à n côtés */
export function barre(k, m, c, a, b, e = .05, n = 0) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(); if (l < 1e-5) return k; const g = (n ? new THREE.CylinderGeometry(e / 2, e / 2, l, n, 1, e < .1) : new THREE.BoxGeometry(e, l, e)).applyQuaternion(Q0.setFromUnitVectors(H0, d.clone().normalize())).translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); return k.add(m, g, c); }
export const tore = (k, m, c, R, r, x = 0, y = 0, z = 0, t = {}) => k.add(m, new THREE.TorusGeometry(R, r, allege() ? 4 : r / R > .06 ? 8 : 5, seg(t.n || 26), t.arc || TAU), c, { ...t, x, y, z });
export const anneau = (k, m, c, R, r, y, t = {}) => tore(k, m, c, R, r, t.x || 0, y, t.z || 0, { rx: PI / 2, n: t.n });
export const disque = (k, m, c, R, x, y, z, n = 24) => k.add(m, new THREE.CircleGeometry(R, seg(n)).rotateX(-PI / 2), c, { x, y, z });
/* Teinte les sommets ajoutés à un lot depuis « avant » : f(x, y, z) → multiplicateur ou [r, g, b] */
export const taille = (k, m) => k.lots[m]?.p.length || 0;
export function nuancer(k, m, avant, f) { const L = k.lots[m], inv = k.M.at(-1).clone().invert(), v = new THREE.Vector3(); for (let i = avant; i < L.p.length; i += 3) { v.set(L.p[i], L.p[i + 1], L.p[i + 2]).applyMatrix4(inv); const q = f(v.x, v.y, v.z); for (let j = 0; j < 3; j++) L.c[i + j] *= Array.isArray(q) ? q[j] : q; } return k; }
/* Tube souple le long de points, tous les t.n segments */
export const tuyau = (k, m, c, P, r = .05, n = 24, rad = 7) => k.tube(m, c, P, r, n, rad);
/* --- LABORANTIN de 1,1 : blouse longue, lunettes, gants. bras = [gauche, droit] en radians --- */
export function perso(k, x, y, z, ry, { blouse = '#fbf8f0', bas = '#4a5a7a', peau = '#e0a57c', cheveux = '#4a2f22', gants = '#5fa8e8', long = false, bras = [.3, .3], tient = null, s = 1, lunettes = true, haut = null } = {}) {
  k.dans(x, y, z, ry, s, () => {
    for (const q of [-1, 1]) { barre(k, 'lisse', bas, [q * .07, .3, 0], [q * .075, .05, 0], .1, 7); k.boite('lisse', '#3a3446', .095, .07, .17, q * .078, 0, .03); }
    k.tour('tissu', blouse, [[.001, .2], [.165, .2], [.15, .4], [.128, .52], [.15, .7], [.12, .8], [.05, .84]], 14, 0, 0, 0, { sz: .8 }); k.boite('tissu', '#d5d2cc', .012, .5, .01, 0, .24, .122, 0, -.04); for (const q of [-1, 1]) k.boite('tissu', '#e2ded6', .07, .07, .02, q * .08, .36, .118, q * .3);
    k.cyl('lisse', haut || peau, .05, .06, .05, 8, 0, .8, .012); k.cyl('lisse', peau, .042, .042, .08, 8, 0, .82, 0); k.boule('lisse', peau, .125, 0, .97, 0, { n: 14, sy: 1.06 }); k.dome('lisse', cheveux, .135, 0, .985, -.016, { n: 14, rx: -.3 });
    if (long) { k.boule('lisse', cheveux, .12, 0, .91, -.055, { n: 12, sy: 1.25, sz: .75 }); }
    for (const q of [-1, 1]) k.boule('lisse', '#2a2024', .014, q * .045, .975, .118, { n: 6 });
    if (lunettes) { for (const q of [-1, 1]) { tore(k, 'lisse', '#2f7fb8', .035, .009, q * .045, .978, .124, { n: 10 }); k.boite('lisse', '#2f7fb8', .012, .02, .13, q * .122, .972, .05, q * .12); } k.boite('lisse', '#2f7fb8', .02, .012, .012, 0, .974, .13); }
    [-1, 1].forEach((q, i) => { const a = bras[i], c = [q * .19, .74 - .2 * cos(a), .19 * sin(a)], d = [c[0] - q * .02, c[1] - .19 * cos(a * 1.25), c[2] + .19 * sin(a * 1.25) + .015]; barre(k, 'tissu', blouse, [q * .13, .75, 0], c, .085, 7); barre(k, 'tissu', blouse, c, [(c[0] + d[0] * 3) / 4, (c[1] + d[1] * 3) / 4, (c[2] + d[2] * 3) / 4], .075, 7); k.boule('lisse', gants || peau, .045, ...d, { n: 7 }); if (tient && i === 1) { k.pousse(d[0], d[1], d[2] + .03); tient(k); k.tire(); } });
  });
}
export const PEAUX = ['#f0c39a', '#8a5a3c', '#e0a57c', '#c48858', '#6a4430', '#f3cfa8'], CHEVEUX = ['#4a2f22', '#1f1a22', '#c98a3c', '#7a3c22', '#2a2230', '#d9b060'];
/* Rocher mousseux */
export function roc(k, c, r, x, y, z, q = 1, t = {}) { const a = taille(k, 'roche'); k.roc('roche', c, r, x, y, z, q, t); if (t.mousse !== 0) { const L = k.lots.roche, v = coul(C.mousse); for (let i = a; i < L.p.length; i += 3) { const f = .8 * borne((L.n[i + 1] - .6) * 3.2 + .5 * sin(L.p[i] * 7) * sin(L.p[i + 2] * 6)); L.c[i] += (v.r - L.c[i]) * f; L.c[i + 1] += (v.g - L.c[i + 1]) * f; L.c[i + 2] += (v.b - L.c[i + 2]) * f; } } return k; }
/* --- ARCHITECTURE --- mur de crépi avec chaînes d'angle, soubassement et corniche ; repère : centre de la base, façade vers +z */
export function corps(k, l, h, p, { c = C.creme, base = .28, chaines = true, corniche = true, x = 0, y = 0, z = 0 } = {}) {
  k.dans(x, y, z, 0, 1, () => { k.boite('platre', c, l, h, p); k.boite('pierre', C.pierreF, l + .16, base + .2, p + .16, 0, -.2); k.boite('platre', C.creme2, l + .22, .07, p + .22, 0, base);
    if (chaines) for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0, n = floor((h - base - .1) / .24); i < n; i++) { const g = i % 2 ? .3 : .2, q = i % 2 ? .2 : .3; k.boite('platre', i % 3 ? C.creme2 : C.creme3, g, .22, q, sx * (l / 2 - g / 2 + .035), base + .09 + i * .24, sz * (p / 2 - q / 2 + .035)); }
    if (corniche) { k.boite('platre', C.creme2, l + .14, .1, p + .14, 0, h - .16); k.boite('platre', C.blanc, l + .3, .1, p + .3, 0, h - .06); } });
}
/* Fenêtre allumée posée sur une façade (plan z = 0 local, tournée vers +z) : arc en plein cintre, petits bois, appui */
export function fenetre(k, x, y, z, l = .5, h = .85, { ry = 0, c = C.lueur, arc = true, croix = 2, volets = null } = {}) {
  k.dans(x, y, z, ry, 1, () => { const r = l / 2, H = arc ? h - r : h, P = (e, b = 0) => arc ? [[-r - e, -b], [r + e, -b], ...Array.from({ length: 11 }, (_, i) => [cos(i / 10 * PI) * (r + e), H + sin(i / 10 * PI) * (r + e)])] : [[-r - e, -b], [r + e, -b], [r + e, h + e], [-r - e, h + e]];
    k.plaque('platre', C.blanc, P(.09, .02), .1, 0, 0, .02); k.plaque('lumineux', c, P(0), .03, 0, 0, .07); for (let i = 1; i < croix; i++) k.boite('lisse', C.boisF, .03, h - .03, .03, -r + l * i / croix, 0, .095); for (const q of [.34, .68]) k.boite('lisse', C.boisF, l, .03, .03, 0, H * q + .04, .095); k.boite('platre', C.creme2, l + .3, .07, .18, 0, -.09, .06);
    if (volets) for (const s of [-1, 1]) { k.boite('planches', volets, l * .52, H, .04, s * (l * .78 + .06), 0, .06); for (const q of [.15, .75]) k.boite('planches', volets, l * .5, .05, .02, s * (l * .78 + .06), H * q, .09); } });
}
export function porte(k, x, y, z, l = .62, h = 1.05, { ry = 0, c = C.ardoiseF } = {}) { k.dans(x, y, z, ry, 1, () => { const r = l / 2, H = h - r, P = e => [[-r - e, 0], [r + e, 0], ...Array.from({ length: 11 }, (_, i) => [cos(i / 10 * PI) * (r + e), H + sin(i / 10 * PI) * (r + e)])]; k.plaque('platre', C.blanc, P(.13), .14, 0, 0, .02); k.plaque('planches', c, P(0), .05, 0, 0, .075); k.plaque('lumineux', C.lueur, Array.from({ length: 11 }, (_, i) => [cos(i / 10 * PI) * (r - .07), H + .06 + sin(i / 10 * PI) * (r - .1)]), .02, 0, 0, .1); k.boite('lisse', C.boisF, .03, H, .03, 0, 0, .1); for (const s of [-1, 1]) k.boule('metal', C.laiton, .03, s * .07, H * .5, .12, { n: 8 }); }); }
/* Toit d'ardoise à deux pans avec débord, rives et faîtage de cuivre. faîte le long de z */
export function toit(k, l, h, p, x, y, z, ry = 0, c = C.ardoise) { k.dans(x, y, z, ry, 1, () => { const a = atan2(h, l / 2), L = hypot(h, l / 2) + .16; k.prisme('platre', C.creme, l - .2, h * (1 - .2 / l), p - .24, 0, -.02, 0); for (const s of [-1, 1]) { k.pousse(s * l / 4, h / 2, 0, 0, 1, 0, -s * a); k.boite('ardoise', c, L, .09, p, s * .05, -.01, 0); k.tire(); for (const q of [-1, 1]) { k.pousse(s * l / 4, h / 2, q * p / 2, 0, 1, 0, -s * a); k.boite('lisse', C.blanc, L, .13, .07, s * .05, -.06, 0); k.tire(); } } barre(k, 'metal', C.cuivre, [0, h + .06, -p / 2 - .03], [0, h + .06, p / 2 + .03], .11, 6); for (const q of [-1, 1]) k.boule('metal', C.cuivreC, .085, 0, h + .13, q * p / 2, { n: 8 }); }); }
export function cheminee(k, x, y, z, h = .8, c = '#b8684a') { k.boite('brique', c, .38, h, .34, x, y, z); k.boite('platre', C.creme2, .5, .09, .46, x, y + h, z); for (const s of [-1, 1]) k.cyl('lisse', C.cuivreF, .06, .075, .2, 8, x + s * .1, y + h + .08, z); return [x, y + h + .3, z]; }
/* Balustrade entre deux points */
export function balustrade(k, a, b, h = .42, c = C.blanc) { const d = hypot(b[0] - a[0], b[2] - a[2]), n = max(2, round(d / .24)), X = i => [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * i / n), ry = -atan2(b[2] - a[2], b[0] - a[0]), m = [0, 1, 2].map(j => (a[j] + b[j]) / 2); k.boite('platre', c, d, .07, .16, m[0], m[1], m[2], ry); k.boite('platre', c, d + .04, .07, .18, m[0], m[1] + h - .07, m[2], ry); for (let i = 0; i <= n; i++) { const p = X(i); if (i % 6 === 0 || i === n) k.boite('platre', C.creme2, .17, h + .06, .19, p[0], p[1], p[2], ry); else k.tour('platre', c, [[.035, .06], [.055, .14], [.03, .24], [.04, h - .07]], 7, ...p); } }
/* Escalier droit : du haut (z = 0) vers le bas (+z) */
export function escalier(k, x, y, z, l, h, n, pas = .24, { ry = 0, c = C.creme2, joue = true } = {}) { k.dans(x, y, z, ry, 1, () => { for (let i = 0; i < n; i++) { const H = h * (1 - (i + 1) / (n + 1)); k.boite('platre', i % 2 ? c : C.creme, l, H + .15, pas + .02, 0, -.15, (i + .5) * pas); } if (joue) for (const s of [-1, 1]) { k.plaque('platre', C.creme2, [[0, -.15], [n * pas + .06, -.15], [n * pas + .06, h / (n + 1) + .1], [0, h + .14]], .14, s * (l / 2 + .06), 0, 0, { ry: -PI / 2 }); k.boite('platre', C.blanc, .2, .3, .2, s * (l / 2 + .06), h / (n + 1) - .06, n * pas + .02); } }); }
/* Caisse et panier de fioles */
export function caisse(k, x, y, z, l = .42, h = .28, p = .34, ry = 0) { k.dans(x, y, z, ry, 1, () => { k.boite('bois', C.bois, l - .04, h - .03, p - .04, 0, .015); for (const v of [0, h - .06]) for (const s of [-1, 1]) { k.boite('bois', C.boisC, l, .06, .03, 0, v, s * (p / 2 - .005)); k.boite('bois', C.boisC, .03, .06, p, s * (l / 2 - .005), v); } for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('bois', C.boisF, .05, h, .05, a * (l / 2 - .015), 0, b * (p / 2 - .015)); }); }
