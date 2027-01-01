/* OUTILS DU SET VIKING (heaume, broigne, bottes, marteau). Ce n'est pas un gabarit.
   VK : la palette commune. alea(graine) : tirage régulier.
   tresse(place, { A, ondes, brins, h }) : tresse à brins passant dessus-dessous, le long d'une bande ; place(u, t) → [q, n].
   billard(m, n, W, H) : entrelacs fermé qui remplit un rectangle ; noeud(courbes, h) : hauteurs alternées (dessus, dessous) à chaque croisement.
   trefle(R) : nœud à trois lobes. poserNoeud(courbes, h, place) → lignes posées.
   ruban(pts, { w, e, … }) : bande plate à arêtes douces, couchée le long d'une ligne posée [[q, n], …].
   nappe(P, nu, nv, …) : feuille épaisse paramétrée, sert aux mailles (aPl = rang et numéro de l'anneau) et aux étoffes. enMailles(geo), enPelage(geo) : leur matière.
   poils(geo, n, …) : touffes de poils plantées au hasard sur une forme sculptée. */
import { THREE, enrichir } from '../../socle/index.js';
import { rgb, mele, fois, pas01, finesse } from '../../menus/inventaire/sculpture.js';

export const VK = { acier: '#93a5bd', acier2: '#566880', bronze: '#94602a', clair: '#dba754', nielle: '#2b1a0e', cuir: '#2c1a10', cuirClair: '#472813', fourrure: '#3b3027', pointe: '#a3927c', garance: '#64160f', argent: '#cdd5de', oxyde: '#2b3038' };
const TAU = Math.PI * 2;
export const alea = g => () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hors = ([q, n], d) => [[q[0] + n[0] * d, q[1] + n[1] * d, q[2] + n[2] * d], n];

/* --- entrelacs --- */
export function tresse(place, { A, ondes, brins = 3, h = .007, n = Math.round(ondes * 16), d = 0 }) {
  return Array.from({ length: brins }, (_, b) => Array.from({ length: n + 1 }, (_, i) => { const th = TAU * (ondes * i / n + b / brins); return hors(place(A * Math.sin(th), i / n), d + h * (1 + Math.sin(2 * th))); }));
}
export function billard(m, n, W, H, { rond = .8, pas = .2 } = {}) {
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a, g = pgcd(m, n), T = 4 * m * n / g;
  const tri = (s, L) => { s = (s % (2 * L) + 2 * L) % (2 * L); let e = s <= L ? s : 2 * L - s; const c = v => v < rond ? rond / 2 + v * v / (2 * rond) : v; return e < L / 2 ? c(e) : L - c(L - e); };
  return Array.from({ length: g }, (_, j) => Array.from({ length: Math.round(T / pas) }, (_, i) => { const t = (i + .37) * pas; return [(tri(t + 1 + 2 * j, 2 * m) / (2 * m) - .5) * W, (tri(t, 2 * n) / (2 * n) - .5) * H]; }));
}
export const trefle = (R, n = 90) => [Array.from({ length: n }, (_, i) => { const t = TAU * (i + .31) / n; return [R / 3 * (Math.sin(t) + 2 * Math.sin(2 * t)), R / 3 * (Math.cos(t) - 2 * Math.cos(2 * t))]; })];
/* [[x, y], …] fermées → [[x, y, hauteur], …] : chaque brin passe dessus, puis dessous, puis dessus… */
export function noeud(courbes, h) {
  const S = [], passes = courbes.map(() => []), fils = [];
  courbes.forEach((c, k) => c.forEach((p, i) => S.push([k, i, p, c[(i + 1) % c.length]])));
  for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) { const [ka, ia, p, q] = S[a], [kb, ib, r, s] = S[b]; if (ka === kb && (ib - ia < 2 || ib - ia > courbes[ka].length - 2)) continue;
    const ux = q[0] - p[0], uy = q[1] - p[1], vx = s[0] - r[0], vy = s[1] - r[1], D = ux * vy - uy * vx; if (Math.abs(D) < 1e-12) continue;
    const t = ((r[0] - p[0]) * vy - (r[1] - p[1]) * vx) / D, w = ((r[0] - p[0]) * uy - (r[1] - p[1]) * ux) / D; if (t < 0 || t >= 1 || w < 0 || w >= 1) continue;
    const A = { s: ia + t, signe: 0 }, B = { s: ib + w, signe: 0 }; A.autre = B; B.autre = A; passes[ka].push(A); passes[kb].push(B); fils.push(A, B); }
  for (const L of passes) { L.sort((a, b) => a.s - b.s); L.forEach((p, i) => { p.suite = [L[(i + 1) % L.length], L[(i + L.length - 1) % L.length]]; }); }
  for (const d of fils) if (!d.signe) { d.signe = 1; const file = [d]; while (file.length) { const p = file.pop(); for (const q of [p.autre, ...p.suite]) if (!q.signe) { q.signe = -p.signe; file.push(q); } } }
  return courbes.map((c, k) => c.map(([x, y], i) => { const L = passes[k], N = c.length; if (L.length < 2) return [x, y, h]; let j = L.findIndex(p => p.s > i); const b = L[j < 0 ? 0 : j], a = L[((j < 0 ? 0 : j) + L.length - 1) % L.length];
    const la = ((i - a.s) % N + N) % N, lb = ((b.s - i) % N + N) % N, t = la / (la + lb || 1); return [x, y, h * (1 + a.signe + (b.signe - a.signe) * pas01(0, 1, t))]; }));
}
export const poserNoeud = (courbes, h, place, d = 0) => noeud(courbes, h).map(c => c.map(([x, y, z]) => hors(place(x, y), d + z)));

/* --- ruban : section bombée avec une gorge au milieu (gorge > 0), ou profil donné [[u, hauteur], …] (RAIL : bords relevés, fond plat ; GALON : deux lisières) ; couleur unie ou couleur(t, u) --- */
export const RAIL = [[-1, -.5], [-1, .8], [-.95, 1], [-.84, 1], [-.79, .8], [-.77, .3], [-.76, .25], [.76, .25], [.77, .3], [.79, .8], [.84, 1], [.95, 1], [1, .8], [1, -.5]];
export const GALON = [[-1, -.5], [-1, .6], [-.9, 1], [-.74, 1], [-.7, .8], [0, 1], [.7, .8], [.74, 1], [.9, 1], [1, .6], [1, -.5]];
export function ruban(pts, { w = .012, e = .01, c = [1, 1, 1], ferme = false, gorge = 0, effile = 0, flancs = .7, profil = null } = {}) {
  const N = pts.length, prof = profil || (gorge ? [[-1, -.5], [-1, .45], [-.72, 1], [0, 1 - gorge], [.72, 1], [1, .45], [1, -.5]] : [[-1, -.5], [-1, .45], [-.68, 1], [.68, 1], [1, .45], [1, -.5]]), M = prof.length, P = [], K = [], A = [], I = [];
  const T = new THREE.Vector3(), Z = new THREE.Vector3(), X = new THREE.Vector3();
  for (let i = 0; i < N; i++) { const [q, n] = pts[i], a = pts[ferme ? (i + N - 1) % N : Math.max(0, i - 1)][0], b = pts[ferme ? (i + 1) % N : Math.min(N - 1, i + 1)][0], t = i / (N - 1);
    T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); Z.set(...n); X.crossVectors(Z, T).normalize(); const l = effile ? w * Math.min(1, .15 + pas01(0, effile, Math.min(t, 1 - t))) : w;
    prof.forEach(([u, v], j) => { P.push(q[0] + X.x * u * l + Z.x * v * e, q[1] + X.y * u * l + Z.y * v * e, q[2] + X.z * u * l + Z.z * v * e); const k = typeof c === 'function' ? c(t, u) : c, o = Math.abs(u) === 1 ? flancs : 1; K.push(k[0] * o, k[1] * o, k[2] * o); A.push(0, 0, 0, 0); }); }
  for (let i = 0; i < (ferme ? N : N - 1); i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + 1, d = ((i + 1) % N) * M + j; I.push(a, d, b, b, d, d + 1); }
  return geo(P, K, A, I);
}
function geo(P, K, A, I, N) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aPl', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
  if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g;
}

/* --- nappe : P(u, v) → [x, y, z], u et v de 0 à 1 (vue de dehors, u va vers la droite et v descend) ; couleur(u, v) ; anneaux : [en tour, en hauteur] --- */
export function nappe(P, nu, nv, { couleur = () => [1, 1, 1], anneaux = [40, 20], e = .012, dos = .45 } = {}) {
  nu = finesse(nu, 12); nv = finesse(nv, 6);
  const p = [], n = [], k = [], a = [], I = [], W = nv + 1, N = (nu + 1) * W, h = .002, U = new THREE.Vector3(), V = new THREE.Vector3();
  for (const f of [0, 1]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, q = P(u, v), a1 = P(u + h, v), a0 = P(u - h, v), b1 = P(u, Math.min(1, v + h)), b0 = P(u, Math.max(0, v - h));
    U.set(a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]); V.set(b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]); V.cross(U).normalize(); const c = couleur(u, v), s = f ? -1 : 1, d = f ? dos : 1;
    p.push(q[0] - V.x * e * f, q[1] - V.y * e * f, q[2] - V.z * e * f); n.push(V.x * s, V.y * s, V.z * s); k.push(c[0] * d, c[1] * d, c[2] * d); a.push(u * anneaux[0], v * anneaux[1], 0, 0); }
  const q = (x, y, z, w) => I.push(x, y, z, z, y, w);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const x = i * W + j; q(x, x + 1, x + W, x + W + 1); q(N + x, N + x + W, N + x + 1, N + x + W + 1); }
  for (let i = 0; i < nu; i++) { const x = i * W, y = x + nv; q(x, x + W, N + x, N + x + W); q(y, N + y, y + W, N + y + W); }
  for (let j = 0; j < nv; j++) { const y = nu * W + j; q(j, N + j, j + 1, N + j + 1); q(y, y + 1, N + y, N + y + 1); }
  return geo(p, k, a, I, n);
}
/* mailles rivées, quatre dans une : les anneaux d'un rang penchent à gauche, ceux du suivant à droite, chacun chevauche ses voisins ; les vides sont noirs */
let MAILLES;
const matMailles = () => MAILLES ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .88, roughness: .36 }), { cle: 'o-maillesViking', teteV: 'attribute vec4 aPl;varying vec4 vPl;', sommet: 'vPl=aPl;', tete: 'varying vec4 vPl;',
  couleur: `{vec2 q=vPl.xy;float px=max(length(dFdx(q)),length(dFdy(q))),A=1.-smoothstep(.22,.75,px),H=-1.,pr=0.;
for(int j=-1;j<=1;j++){float r=floor(q.y)+float(j),od=mod(r,2.),c=floor(q.x-.5*od)+.5+.5*od,s=od>.5?.8:-.8;for(int i=-1;i<=1;i++){vec2 d=vec2(q.x-c-float(i),(q.y-r-.5)*.58);float w=(length(d)-.47)/.15,k=1.-w*w;if(k>0.){k=sqrt(k);float z=.16*k+d.x*s;if(z>H){H=z;pr=k;}}}}
float m=H>-1.?(.45+.6*pr)*(.72+.55*smoothstep(-.4,.45,H)):.07;gH=A*max(H,-.55);gR=.3*(1.-pr)*A;diffuseColor.rgb*=mix(.66,m,A);}`,
  normale: 'normal=bosse(-vViewPosition,normal,gH,.03,faceDirection);' });
export const enMailles = g => { const o = new THREE.Mesh(g, matMailles()); o.name = 'maille'; o.castShadow = o.receiveShadow = true; return o; };

/* pelage : mèches couchées dans la hauteur, racines sombres ; sans reflet (la fourrure du catalogue blanchit sur un poil sombre) */
let PELAGE;
const matPelage = () => PELAGE ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), { cle: 'o-pelageViking',
  couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),A=loinPx(px,130.),m=fb3(p*vec3(30.,9.,30.)),s=mix(.5,vn3(p*vec3(130.,26.,130.)+m*4.),A);gH=.8*m+.5*s;diffuseColor.rgb*=.42+.62*m+.5*s;}',
  normale: 'normal=bosse(-vViewPosition,normal,gH,.006,faceDirection);' });
export const enPelage = g => { const o = new THREE.Mesh(g, matPelage()); o.name = 'pelage'; o.castShadow = o.receiveShadow = true; return o; };
/* --- poils : n touffes effilées plantées sur les sommets d'une forme sculptée ; sens(p, n) → où la mèche se couche (leve : elle s'écarte au moins d'autant de la peau) ; base, bout : [r, g, b] ; garde(p, n) : où il en pousse --- */
export function poils(forme, n, { L = .08, w = .012, base, bout, graine = 1, tombe = .35, leve = .32, garde = () => true, sens = (p, m) => m } = {}) {
  const r = alea(graine), G = forme.attributes.position, Nn = forme.attributes.normal, P = [], K = [], A = [], I = [], d = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), rangs = [0, .38, .74], C0 = base, C1 = bout;
  n = finesse(n * 4) / 4 | 0;
  for (let t = 0, essais = 0; t < n && essais < n * 6; essais++) {
    const i = r() * G.count | 0, p = [G.getX(i), G.getY(i), G.getZ(i)], m = [Nn.getX(i), Nn.getY(i), Nn.getZ(i)]; if (!garde(p, m)) continue; t++;
    d.set(...sens(p, m)).normalize(); x.set(...m); d.addScaledVector(x, leve - Math.min(leve, d.dot(x))); d.x += (r() - .5) * .55; d.y += (r() - .5) * .55; d.z += (r() - .5) * .55; d.normalize(); x.set(m[0], m[1], m[2]).cross(d); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize(); y.crossVectors(d, x);
    const l = L * (.6 + .7 * r()), g = w * (.7 + .6 * r()), teint = .72 + .5 * r(), b = P.length / 3, clair = .55 + .45 * r(), en = s => [p[0] - m[0] * .012 + d.x * l * s, p[1] - m[1] * .012 + d.y * l * s - tombe * l * s * s, p[2] - m[2] * .012 + d.z * l * s];
    for (const s of rangs) { const q = en(s), e = g * (1 - s * .8), c = fois(mele(C0, C1, s * clair), teint * (.55 + .5 * s)); for (let j = 0; j < 3; j++) { const a = TAU * j / 3, u = Math.cos(a) * e, v = Math.sin(a) * e * .6; P.push(q[0] + x.x * u + y.x * v, q[1] + x.y * u + y.y * v, q[2] + x.z * u + y.z * v); K.push(...c); A.push(0, 0, 0, 0); } }
    P.push(...en(1)); K.push(...fois(mele(C0, C1, clair), teint)); A.push(0, 0, 0, 0);
    for (let h = 0; h < 2; h++) for (let j = 0; j < 3; j++) { const a1 = b + h * 3 + j, a2 = b + h * 3 + (j + 1) % 3; I.push(a1, a2, a1 + 3, a1 + 3, a2, a2 + 3); } for (let j = 0; j < 3; j++) I.push(b + 6 + j, b + 6 + (j + 1) % 3, b + 9);
  }
  return geo(P, K, A, I);
}
