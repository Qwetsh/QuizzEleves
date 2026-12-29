/* Outils de l'île « Monde contemporain » : ceux des autres îles, la palette, les VIVANTS (tous les personnages fixes dans un seul maillage que la carte graphique fait respirer ou danser), les objets mobiles. */
export * from '../villes_monuments/communs.js';
export { sculpter, ell, seg3, chaine, boule as bille, libre, poser, tuyau } from '../corps_humain_sante/sculpt.js';
import { THREE, Kit, une, geo, allege, coul, PI, TAU, sin, cos, max, min, round, hypot, mix, lisse, barre, perche, rev, enrichir, ancre, feuillage, hasard } from '../villes_monuments/communs.js';
import { memoire } from '../../socle/memoire.js';
const { floor } = Math;
const S = memoire({}); export const garde = (cle, f) => S[cle + (allege() ? 'a' : '')] ||= f();
/* Verre bleuté, béton clair, orange du soir, feuillage */
export const T = { verre: '#5a92b2', verre2: '#3a678c', verre3: '#a9d6e4', beton: '#eee8df', beton2: '#cfc8c2', beton3: '#a39ea6', orange: '#ff9a3a', orange2: '#e86f2c', soir: '#ffc46a', nuit: '#26304d', noir: '#24222e', acier: '#8d96a8', blanc: '#fdfbf5', bois: '#c08a58', boisF: '#7a5236', herbe: '#6fa043', herbe2: '#8fb84c', feuille: '#4f8a3c', rose: '#f27a9a', turq: '#2fb6b0', jaune: '#ffd042', rouge: '#e2473c', violet: '#7a62c8', ecran: '#bfe6ff', piste: '#d98048' };
export const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
export const fonce = (c, q = .74) => coul(c).clone().multiplyScalar(q);
export const FONDU = Object.fromEntries(['tissu', 'bois', 'planches', 'metal', 'platre', 'pierre', 'ecorce', 'chaume', 'os', 'roche', 'ardoise', 'tuile', 'cristal', 'terre', 'marbre', 'neige', 'galet', 'brique', 'feuille'].map(m => [m, 'lisse']));
/* Petites boules à peu d'étages : invisible à cette taille, deux cinquièmes de triangles en moins */
export const alleger = q => { const B = q.boule; q.boule = (m, c, r, x = 0, y = 0, z = 0, t = {}) => { const n = t.n ?? min(20, round(6 + r * 22)); if (n > 12) return B.call(q, m, c, r, x, y, z, t); const w = allege() ? max(4, round(n * .75)) : n, h = max(4, round(w * .55)); return q.add(m, une(`mcb${w}`, () => new THREE.SphereGeometry(1, w, h)), c, { ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) }); }; return q; };
/* VIVANTS : un kit à part, sans ombre, branché sur k.fins. q.vie = [phase, saut, balancement, sol] vaut pour tout ce qu'on y ajoute. */
export function vivants(k) {
  const q = alleger(new Kit(18)), P = Kit.prototype, A = []; q.M = k.M; q.eclat = k.eclat; q.vie = [0, 0, 0, 0]; q.fondre(FONDU); q.varie = .03;
  q.add = (m, ...a) => { if (m === 'lumineux' || m === 'verre') { const e = k.eclat; k.eclat = q.eclat; k.add(m, ...a); k.eclat = e; return q; } P.add.call(q, m, ...a); const n = q.lots.lisse.c.length / 3; for (let i = A.length / 4; i < n; i++) A.push(...q.vie); return q; };
  q.maille = () => { const L = q.lots.lisse, g = new THREE.BufferGeometry(), F = (n, a, t) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, t)); F('position', L.p, 3); F('normal', L.n, 3); F('color', L.c, 3); F('aV', A, 4);
    const m = new THREE.Mesh(g, enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), { cle: 'mc-vivants', teteV: 'attribute vec4 aV;', sommet: '{float w=1.6+1.1*fract(aV.x*1.37),y=max(0.,position.y-aV.w),u=fract(uT*(1.0+.25*fract(aV.x*.77))+aV.x);transformed.x+=aV.z*y*sin(uT*w+aV.x*6.);transformed.z+=aV.z*.6*y*sin(uT*w*.63+aV.x*11.);transformed.y+=aV.y*4.*u*(1.-u);}' })); m.receiveShadow = true; m.name = 'vivants'; m.userData.vif = true; m.frustumCulled = false; return m; };
  return k.fins = q;
}
/* Ce qui est posé sans vie propre dans le lot sans ombre */
export const fige = (k, f) => { const q = k.fins || k, v = q.vie; q.vie = [0, 0, 0, 0]; f(q); q.vie = v; };
/* Objet qui bouge : un petit Kit d'une seule matière, rendu en groupe */
export function mobile(f, { ombre = false, graine = 3, garder = {} } = {}) { const q = alleger(new Kit(graine)); q.eclat = 1.35; q.varie = .03; q.fondre({ ...FONDU, ...garder }); f(q); const g = q.groupe({ ombre }); g.userData.vif = true; return g; }
/* Forme qui ne fait que porter une ombre : jamais dessinée à l'écran */
export const ombre = (g, geo, t = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.position.set(t.x || 0, t.y || 0, t.z || 0); m.scale.set(t.sx || 1, t.sy || 1, t.sz || 1); m.castShadow = true; m.name = 'ombre'; g.add(m); return m; };
export const ancrer = (k, x = 0, y = 0, z = 0, ry = 0, ...enfants) => { const g = ancre(k, x, y, z, ry); g.userData.vif = true; for (const e of enfants) g.add(e); return g; };
export const vide = (...L) => { const g = new THREE.Group(); g.userData.vif = true; for (const e of L) g.add(e); return g; };
/* --- Petites formes --- */
export const tore = (k, m, c, G, r, x = 0, y = 0, z = 0, t = {}) => { const n = max(6, round((t.n || 14) * (allege() ? .7 : 1))), q = (r / G).toFixed(2), a = (t.arc || TAU).toFixed(2); return k.add(m, une(`mct${q}|${n}|${a}|${t.f || 5}`, () => new THREE.TorusGeometry(1, +q, t.f || 5, n, +a)), c, { ...t, x, y, z, sx: G * (t.sx || 1), sy: G * (t.sy || 1), sz: G }); };
export const fut = (k, m, c, r1, r0, l, n, x, y, z, t = {}) => k.cyl(m, c, r1, r0, l, n, x, y - l / 2, z + l / 2, { rx: PI / 2, ...t });
const forme = P => new THREE.Shape(P.map(p => new THREE.Vector2(...p)));
const extr = (cle, P) => une('mc-' + cle, () => new THREE.ExtrudeGeometry(forme(P()), { depth: 1, bevelEnabled: false }).translate(0, 0, -.5));
const signe = (cle, P) => (k, m, c, R, x, y, z, e = .03, t = {}) => k.add(m, extr(cle, P), c, { ...t, x, y, z, sx: R * (t.sx || 1), sy: R, sz: e });
export const etoile = signe('etoile', () => Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, r = i % 2 ? .4 : 1; return [cos(a) * r, sin(a) * r]; }));
export const coeur = signe('coeur', () => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU; return [sin(a) ** 3, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16]; }));
export const eclair = signe('eclair', () => [[.25, 1], [-.5, -.1], [-.05, -.1], [-.25, -1], [.5, .2], [.05, .2]]);
export const fleche = signe('fleche', () => [[-1, -.3], [.1, -.3], [.1, -.8], [1, 0], [.1, .8], [.1, .3], [-1, .3]]);
export const colombe = signe('colombe', () => [[-1, .1], [-.62, .3], [-.3, .22], [-.2, .75], [.12, 1], [.2, .4], [.5, .1], [1, .15], [.72, -.1], [.95, -.35], [.4, -.4], [-.1, -.45], [-.45, -.25], [-.7, .02]]);
export const disque = (k, m, c, r, x, y, z, e = .03, t = {}) => k.cyl(m, c, r, r, e, t.n || 18, x, y - e / 2, z, { rx: PI / 2, ...t });
export const carton = (l, h, r, n = 4) => { const P = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, 1.5 * PI]]) for (let i = 0; i <= n; i++) { const a = a0 + i / n * PI / 2; P.push([sx * (l / 2 - r) + cos(a) * r, sy * (h / 2 - r) + sin(a) * r]); } return P; };
export const plaquette = (k, m, c, l, h, r, e, x, y, z, t = {}) => k.add(m, une(`mcp${[l, h, r].map(v => v.toFixed(2)).join()}`, () => new THREE.ExtrudeGeometry(forme(carton(l, h, r)), { depth: 1, bevelEnabled: false }).translate(0, 0, -.5)), c, { ...t, x, y, z, sz: e });
/* Chiffres bâtons, « ? », « ! » et « x » */
const SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abfgcd'], P7 = { a: [0, 1, 1, 1], b: [1, 1, 1, .5], c: [1, .5, 1, 0], d: [0, 0, 1, 0], e: [0, .5, 0, 0], f: [0, 1, 0, .5], g: [0, .5, 1, .5] }, AUTRE = { '?': [[0, .8, .2, 1], [.2, 1, .8, 1], [.8, 1, 1, .78], [1, .78, .5, .46], [.5, .46, .5, .28], [.5, .08, .5, 0]], '!': [[.5, 1, .5, .3], [.5, .08, .5, 0]], x: [[0, .15, 1, .85], [0, .85, 1, .15]], '%': [[0, .1, 1, .9], [.05, .95, .3, .7], [.7, .3, .95, .05]], '+': [[0, .5, 1, .5], [.5, .1, .5, .9]] };
export function chiffre(k, m, c, n, h, x, y, z, e = .012, g = .17) { const L = String(n), w = h * .52; [...L].forEach((q, i) => { const X = x + (i - (L.length - 1) / 2) * w * 1.55 - w / 2; for (const [a, b, d, f] of AUTRE[q] || [...SEG[+q]].map(s => P7[s])) barre(k, m, c, [X + a * w, y - h / 2 + b * h, z], [X + d * w, y - h / 2 + f * h, z], e, h * g); }); }
export const corde = (k, a, b, creux = .1, c = '#e8d3a8', r = .012, m = 'lisse', n = 8) => k.tube(m, c, [0, .25, .5, .75, 1].map(t => [mix(a[0], b[0], t), mix(a[1], b[1], t) - creux * 4 * t * (1 - t), mix(a[2], b[2], t)]), r, n, 4);
/* Horloge : fraction de boucle, fenêtre douce, aller et retour doux */
export const tour = (t, d, ph = 0) => { const u = t / d + ph; return u - Math.floor(u); };
export const fen = (u, a, b, m = .02) => lisse(a, a + m, u) * (1 - lisse(b - m, b, u));
/* Une file de points le long d'une ligne [x, z] : position et cap à la distance s */
export const suivre = L => { const D = L.reduce((d, p, i) => (d.push(i ? d[i - 1] + hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0), d), []), tot = D.at(-1); return { tot, a(s) { s = max(0, min(tot, s)); let i = 0; while (i < L.length - 2 && D[i + 1] < s) i++; const f = (s - D[i]) / (D[i + 1] - D[i] || 1), a = L[i], b = L[i + 1]; return [mix(a[0], b[0], f), mix(a[1], b[1], f), Math.atan2(b[0] - a[0], b[1] - a[1])]; } }; };
/* Touffe de verdure basse, et jardinière garnie */
const petiteTouffe = i => garde('mc-touffe' + i, () => { const r = hasard(i * 13 + 5), P = [], C = [], o = new THREE.IcosahedronGeometry(1, 1).attributes.position, d = new THREE.Vector3(), R = v => .86 + .12 * sin(v.x * 5 + i * 2) * cos(v.y * 6 + i), cl = y => mix(.42, 1.0, lisse(-.9, .95, y)); for (let j = 0; j < o.count; j++) { d.fromBufferAttribute(o, j).normalize(); const q = cl(d.y) * .84; d.multiplyScalar(R(d)); P.push(d.x, d.y, d.z); C.push(q, q, q); }
  const n = allege() ? 24 : 58, t = new THREE.Vector3(), s = new THREE.Vector3(); for (let j = 0; j < n; j++) { const y = 1 - 1.75 * (j + .5) / n, a = j * 2.4 + r(-.3, .3), h = Math.sqrt(1 - y * y), c = new THREE.Vector3(cos(a) * h, y, sin(a) * h), e = R(c), u = cl(y) * r(.95, 1.32), l = r(.26, .42); t.set(r(-1, 1), r(-.6, 1), r(-1, 1)).addScaledVector(c, -t.dot(c)).normalize(); s.crossVectors(t, c).normalize().multiplyScalar(l * .42); const b = c.clone().multiplyScalar(e * .94).addScaledVector(t, -l * .45), f = c.clone().multiplyScalar(e * 1.12).addScaledVector(t, l * .6); for (const [q, m] of [[b.clone().sub(s), .8], [b.clone().add(s), .8], [f, 1.2]]) { P.push(q.x, q.y, q.z); C.push(u * m, u * m, u * m * .92); } }
  const g = geo(P), N = g.attributes.normal.array; for (let j = 0; j < P.length; j += 3) { const l = hypot(P[j], P[j + 1], P[j + 2]) || 1, a = [0, 1, 2].map(w => N[j + w] * .25 + P[j + w] / l), m = hypot(...a) || 1; for (let w = 0; w < 3; w++) N[j + w] = a[w] / m; } return { g, C }; });
/* Touffe : grosse, c'est celle du socle ; petite, une version à cent quarante triangles */
export const touffe = (k, c, r, x, y, z, q = 0) => { if (r > .27) return feuillage(k, c, r, x, y, z, q, { leger: true }); const { g, C } = petiteTouffe(((floor(q) % 4) + 4) % 4); k.add('feuille', g, c, { x, y, z, ry: q * 1.7, sx: r, sy: r * .88, sz: r }); const L = k.lots.feuille?.c; if (L) for (let i = 0; i < C.length; i++) L[L.length - C.length + i] *= C[i]; return k; };
export const VERTS = ['#5f9a3a', '#7fae44', '#4a8238', '#9cbc4e'];
export function haie(k, x, y, z, l, r = .16, q = 0, fleur = null) { const n = max(1, round(l / (r * 1.7))); for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * l / n; touffe(k, VERTS[(i + q) % 4], r * (1 + .25 * sin(i * 2.3 + q)), X, y + r * .55, z + .03 * sin(i * 5 + q), i + q); if (fleur && i % 2) k.boule('lisse', fleur, r * .24, X + r * .3, y + r * 1.25, z + r * .5, { n: 5 }); } }
/* Petit arbre taillé en boule, pour toits et bacs */
export function arbret(k, x, y, z, h = .9, c = VERTS[0], q = 0) { perche(k, '#7a5638', [x, y, z], [x + .02, y + h * .55, z], h * .05, h * .035, 'ecorce', 5); touffe(k, c, h * .34, x, y + h * .72, z, q); touffe(k, coul(c).clone().offsetHSL(.01, .02, .05), h * .22, x + h * .17, y + h * .6, z + h * .1, q + 1); }
