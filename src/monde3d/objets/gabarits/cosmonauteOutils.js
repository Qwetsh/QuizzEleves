/* OUTILS DU SET COSMONAUTE (casque, combinaison, bottes, roche de Lune). Ce n'est pas un gabarit.
   COSMO : la palette ; le motif du set = trois filets orange / blanc / bleu (les bandes qui distinguaient le commandant sur la Lune) et l'écusson de mission inventé.
   Matières propres, posées après coup par habillerCosmo(groupe) ou pieceCosmo(nom, geo) :
     cosmoToile (toile de verre tissée), cosmoCoque (fibre de verre peinte, satinée), cosmoVisiere (film d'or poli), cosmoGomme (silicone, caoutchouc),
     cosmoRoche (basalte lunaire ; ses veines bleues luisent), cosmoVerre (verre qui ne se voit que de biais), cosmoReflet (lumière ajoutée), cosmoNuit (fond bleu où la lueur s'étale), cosmoLampe (lentille allumée), cosmoTerre (le petit reflet de la Terre).
   nappe(n, m, f) : surface en grille, f(u, v) → [point, couleur] ; sangle(pts, w, e, …) : ruban plat posé sur des points [[q, n], …] ; annele(pts, R, …) : tuyau annelé ;
   ecusson(k, r) : l'écusson brodé, face +z ; bague(k, R, …) : bague de verrouillage autour de y ; surAxe(d) : angles du kit qui couchent +y le long de d. */
import { THREE, enrichir } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { rgb, mele, fois, finesse } from '../../menus/inventaire/sculpture.js';

export const COSMO = { blanc: '#c6c4bb', creme: '#dddbd2', ombre: '#a3a5a5', gris: '#868c95', grisF: '#474c55', noir: '#16171c', acier: '#bcc3cc', or: '#f2a024', orange: '#cc4208', bleu: '#143a80', bleuC: '#2f74c8' };
const TAU = Math.PI * 2;

const M = {}, FAB = {
  cosmoToile: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .82, sheen: .3, sheenRoughness: .5, sheenColor: new THREE.Color('#ffffff') }), { cle: 'o-cosmoToile',
    couleur: '{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p)),A=loinPx(px,150.);vec2 q=plan(p,n);float w=.5+.5*sin(q.x*470.)*sin(q.y*470.);float f=fb3(p*7.);gH=.45*w*A+1.1*f;diffuseColor.rgb*=(.95+.05*w*A)*(.88+.2*f);}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0032,faceDirection);' }),
  cosmoCoque: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .36, clearcoat: .45, clearcoatRoughness: .22 }), { cle: 'o-cosmoCoque',
    couleur: '{vec3 p=vLoc;float g=fb3(p*3.),us=smoothstep(.64,.74,fb3(p*vec3(11.,15.,11.)+3.));gR=.12*g+.25*us;gH=.05*g;diffuseColor.rgb*=.95+.07*g-.07*us;}' }),
  cosmoVisiere: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 1, roughness: .07, clearcoat: 1, clearcoatRoughness: .02 }),
  cosmoGomme: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .55, clearcoat: .15, clearcoatRoughness: .5 }), { cle: 'o-cosmoGomme', couleur: '{float g=fb3(vLoc*6.);gR=.15*g;diffuseColor.rgb*=.9+.18*g;}' }),
  cosmoRoche: () => enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86 }), { cle: 'o-cosmoRoche',
    couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),g=fb3(p*16.),t=vn3(p*95.)*loinPx(px,95.),cr=smoothstep(.74,.86,vn3(p*52.+9.));gH=1.1*g+.5*t;gR=-.55*cr;diffuseColor.rgb*=(.62+.62*g+.22*(t-.5))*(1.+.7*cr);}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.01,faceDirection);', emission: '{float b=smoothstep(.16,.5,diffuseColor.b-diffuseColor.r);totalEmissiveRadiance+=diffuseColor.rgb*b*1.5;}' }),
  cosmoVerre: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .03, clearcoat: 1, transparent: true, opacity: 1, depthWrite: false }), { cle: 'o-cosmoVerre',
    emission: '{float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);diffuseColor.a=.05+.62*fr;totalEmissiveRadiance+=vec3(.5,.66,.8)*fr*.5;}' }),
  cosmoReflet: () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
  cosmoLampe: () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  cosmoTerre: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, clearcoat: 1, clearcoatRoughness: .05 }),
  // fond de nuit derrière la roche : la paroi du fond, bleu sombre, où la lueur s'étale
  cosmoNuit: () => enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, transparent: true, depthWrite: false, side: THREE.BackSide }), { cle: 'o-cosmoNuit',
    emission: '{float c=abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=mix(vec3(.006,.014,.05),diffuseColor.rgb,pow(c,2.4)*.85);diffuseColor=vec4(vec3(0.),.9);}' }),
};
const PORTE = { cosmoVerre: 'verre', cosmoReflet: 'spectre', cosmoNuit: 'spectre' };   // noms connus des porteurs : ces lots ne jettent pas d'ombre
function poserMatiere(o) { const f = FAB[o.name]; if (!f) return o; o.material = M[o.name] ||= f(); if (PORTE[o.name]) { o.castShadow = o.receiveShadow = false; o.name = PORTE[o.name]; } return o; }
export const habillerCosmo = g => { g.traverse(o => { if (o.isMesh) poserMatiere(o); }); return g; };
export function pieceCosmo(nom, geo) { const o = new THREE.Mesh(geo); o.name = nom; o.castShadow = o.receiveShadow = true; return poserMatiere(o); }

/* --- surfaces fines --- */
export function nappe(n, m, f, { retourne = false } = {}) {
  const P = [], C = [], I = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [p, c] = f(i / n, j / m); P.push(p[0], p[1], p[2]); C.push(c[0], c[1], c[2]); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; retourne ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const V = (...a) => new THREE.Vector3(...a);
/* ruban plat (sangle tissée, filet de couleur) de demi-largeur w et d'épaisseur e, posé sur les points [[q, n], …] ; couleur(t, v) → [r,g,b], v de -1 à 1 en travers */
export function sangle(pts, w, e, couleur, { leve = 0, grain = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(([q, n]) => V(q[0] + n[0] * leve, q[1] + n[1] * leve, q[2] + n[2] * leve))), N = pts.map(p => V(...p[1])), n = Math.max(6, Math.round(pts.length * 3 / grain));
  const S = [[-1, 0], [-1, 1], [-1, 1], [-.33, 1.12], [.33, 1.12], [1, 1], [1, 1], [1, 0]], lu = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = t * (pts.length - 1), a = Math.min(pts.length - 2, u | 0), nn = N[a].clone().lerp(N[a + 1], u - a).normalize(), p = c.getPoint(t), T = c.getTangent(t), B = V().crossVectors(nn, T).normalize(); nn.crossVectors(T, B).normalize(); lu.push([p, B, nn]); }
  const P = [], C = [], I = [], L = S.length;
  lu.forEach(([p, B, nn], i) => S.forEach(([v, h]) => { P.push(p.x + B.x * v * w + nn.x * h * e, p.y + B.y * v * w + nn.y * h * e, p.z + B.z * v * w + nn.z * h * e); C.push(...couleur(i / n, v)); }));
  for (let i = 0; i < n; i++) for (const j of [0, 2, 3, 4, 6]) { const a = i * L + j, b = a + L; I.push(a, b, a + 1, a + 1, b, b + 1); }
  for (const [i, s] of [[0, 1], [n, -1]]) { const a = i * L; s > 0 ? I.push(a, a + 1, a + 5, a, a + 5, a + 7) : I.push(a, a + 5, a + 1, a, a + 7, a + 5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* tissage d'une sangle : côtes fines en travers, lisières plus sombres */
export const tisse = (c, lisiere = null) => { const A = rgb(c), L = lisiere ? rgb(lisiere) : fois(A, .6); return (t, v) => Math.abs(v) > .9 ? L : A; };
/* tuyau annelé : rayon qui ondule tous les `pas`, creux sombres */
export function annele(pts, R, { pas = .026, creux = .2, couleur = COSMO.ombre, fond = COSMO.grisF, rad = 12 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), L = c.getLength(), na = Math.round(L / pas), par = finesse(5, 4), n = na * par, F = c.computeFrenetFrames(n), A = rgb(couleur), B = rgb(fond); rad = finesse(rad, 8);
  return nappe(n, rad, (u, v) => { const i = Math.round(u * n), a = v * TAU, o = .5 + .5 * Math.cos(i / par * TAU), r = R * (1 - creux * Math.pow(o, 1.6)), p = c.getPointAt(u), q = F.normals[i].clone().multiplyScalar(Math.cos(a) * r).addScaledVector(F.binormals[i], Math.sin(a) * r).add(p); return [[q.x, q.y, q.z], mele(A, B, .85 * o * o)]; });
}
const qa = new THREE.Quaternion(), ea = new THREE.Euler(), Y = V(0, 1, 0);
export const surAxe = d => { qa.setFromUnitVectors(Y, V(...d).normalize()); ea.setFromQuaternion(qa, 'YXZ'); return { rx: ea.x, ry: ea.y, rz: ea.z }; };
export const pousseAxe = (k, p, d, s = 1) => { const a = surAxe(d); return k.pousse(p[0], p[1], p[2], a.ry, s, a.rx, a.rz); };

/* --- motif du set --- */
const rond = (r, n = 40, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [dx + Math.cos(a) * r, dy + Math.sin(a) * r]; });
/* ÉCUSSON DE MISSION (inventé), brodé, face +z : un croissant de Lune, l'orbite orange d'une petite capsule qui le contourne, trois étoiles. r : rayon */
export function ecusson(k, r, { m = 'drap', fond = '#0e2f6e', bord = '#c23c06' } = {}) {
  const e = r * .07; k.cyl(m, '#081a40', r, r * 1.02, e, 40, 0, -e / 2, 0, { rx: Math.PI / 2 }); k.cyl(m, fond, r * .86, r * .86, e * .6, 40, 0, -e * .3, e * .55, { rx: Math.PI / 2 }); k.tore(m, bord, r * .97, r * .085, 0, 0, e * .5, { n: 30 });
  const cr = [], n = 22; for (let i = 0; i <= n; i++) { const a = -1.95 + 3.9 * i / n + Math.PI; cr.push([Math.cos(a) * r * .55, Math.sin(a) * r * .55]); } for (let i = n; i >= 0; i--) { const a = -1.5 + 3 * i / n + Math.PI, q = r * .46; cr.push([r * .2 + Math.cos(a) * q, Math.sin(a) * q * 1.11]); }
  k.pousse(r * .06, 0, e * 1.05, 0, 1, 0, -.45); k.plaque(m, '#f4f1e6', cr, e * .5, 0, 0, 0, { bord: e * .14 }); k.tire();
  const orb = []; for (let i = 0; i <= 26; i++) { const a = -2.5 + 4.6 * i / 26, x = Math.cos(a) * r * .74, y = Math.sin(a) * r * .3; orb.push([x * .82 - y * .57, x * .57 + y * .82, e * (1.5 + .5 * Math.sin(a * .7))]); } k.tube(m, bord, orb, r * .035, 30, 5);
  const [x, y] = orb[26]; k.plaque(m, '#ffffff', [[-r * .1, -r * .09], [r * .1, -r * .09], [0, r * .15]], e * .5, x, y, e * 1.9, { rz: 1.1 });
  for (const [a, b, q] of [[.34, -.1, .15], [.12, -.55, .1], [-.12, .62, .1]]) k.plaque(m, '#ffe7a8', etoile(r * q, r * q * .4, 4), e * .4, a * r, b * r, e * 1.1);
}
const fois2 = c => new THREE.Color(c).multiplyScalar(.45);
/* BAGUE DE VERROUILLAGE : anneau d'aluminium tourné autour de y (haut h, centré en 0), bande anodisée crantée, loquets à levier. sz : aplatissement d'avant en arrière */
export function bague(k, R, h, { couleur = COSMO.bleu, metal = COSMO.acier, crans = 36, loquets = [0], e = .03, sz = 1 } = {}) {
  const n = finesse(52, 30), H = h / 2, t = { sz };
  k.tour('argent', fois2(metal), [[R - e, H], [R - e, -H]], n, 0, 0, 0, t);
  k.tour('argent', metal, [[R - e, -H], [R + e * .55, -H], [R + e * .8, -H + e * .25], [R + e * .8, -H * .5], [R + e * .45, -H * .42]], n, 0, 0, 0, t);
  k.tour('argent', metal, [[R + e * .45, H * .42], [R + e * .8, H * .5], [R + e * .8, H - e * .25], [R + e * .55, H], [R - e, H]], n, 0, 0, 0, t);
  k.tour('cosmoCoque', couleur, [[R + e * .42, -H * .46], [R + e * .5, -H * .4], [R + e * .5, H * .4], [R + e * .42, H * .46]], n, 0, 0, 0, t);
  for (let i = 0; i < crans; i++) { const a = i / crans * TAU; k.boite('cosmoCoque', couleur, .5 * TAU * R / crans, H * .62, e * .3, Math.sin(a) * (R + e * .55), -H * .31, Math.cos(a) * (R + e * .55) * sz, a); }
  for (const a of loquets) { k.pousse(Math.sin(a) * (R + e * .8), 0, Math.cos(a) * (R + e * .8) * sz, a);
    k.boite('argent', metal, h * .95, h * 1.05, e * .7, 0, -h * .525, e * .2); k.boite('cosmoCoque', COSMO.orange, h * .5, h * .78, e * .5, 0, -h * .39, e * .62, 0, -.14); k.cyl('acierFin', COSMO.grisF, e * .16, e * .16, h * .8, 10, 0, -h * .4, e * .6, { rz: Math.PI / 2, y: 0 });
    for (const s of [1, -1]) k.cyl('acierFin', '#8b929c', e * .17, e * .17, e * .2, 6, s * h * .36, h * .36, e * .55, { rx: Math.PI / 2 }); k.tire(); }
}
/* vis à tête six pans dans le repère courant, face +z */
export const vis = (k, r, c = '#9aa1ab') => { k.cyl('acierFin', c, r, r * 1.08, r * .8, 6, 0, -r * .4, r * .2, { rx: Math.PI / 2 }); k.cyl('acierFin', '#3a3e46', r * .45, r * .45, r * .3, 6, 0, -r * .15, r * .55, { rx: Math.PI / 2 }); };
export { rond };
