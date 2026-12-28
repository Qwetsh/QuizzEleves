/* Pièces communes de l'île « Physique » : cuivre, laiton, acier bleuté, brique sombre, touches rouges et jaunes.
   Convention : la façade regarde +z ; y = 0 est le sol. GRAV : la même pesanteur pour toute l'île (chutes, pendule, montagne russe). */
import { THREE, U, coul, enrichir, hasard, allege, seg, lisse, mix, borne } from '../../socle/index.js';
import { Kit, rev, gradins, faces, nappe, tourne, barre, arche, disque, habitant, allure, buis, touffe } from '../politique_institutions/communs.js';
import { planRond, bloc, cordon, une } from '../xxe_siecle/communs.js';
const { PI, sin, cos, hypot, atan2, max, min, round, abs, sqrt } = Math;
export const GRAV = 4;
export const C = { cuivre: '#e07a3a', cuivreC: '#ffab66', cuivreF: '#96451f', laiton: '#f2ba45', laitonF: '#b27c26', acier: '#5b83b4', acierF: '#2c4670', acierC: '#b9d0e6', brique: '#9a4433', briqueF: '#6b2e28', briqueC: '#c0664a', pierre: '#d9c4a0', pierreF: '#a98f74', rouge: '#e8352a', rougeF: '#a9221f', jaune: '#ffc81e', bleu: '#2a66e0', bleuF: '#1c3f96', blanc: '#fff4e0', noir: '#262a38', verre: '#c4ecff', bois: '#b5703c', boisF: '#74452a', ceram: '#fbeed6', ardoise: '#3f5486', lueur: '#ffc26a', arc: '#6db2ff' };
/* Tige ronde entre deux points */
const HAUT = new THREE.Vector3(0, 1, 0);
export function tige(k, m, c, a, b, r = .03, r2 = r, n = 8) {
  const A = new THREE.Vector3(...a), u = new THREE.Vector3(...b).sub(A), l = u.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(HAUT, u.clone().normalize()), 'YXZ'), q = seg(n), f = (r2 / r).toFixed(2);
  return k.add(m, une(`tige${q}|${f}`, () => new THREE.CylinderGeometry(+f, 1, 1, q, 1)), c, { x: A.x + u.x / 2, y: A.y + u.y / 2, z: A.z + u.z / 2, rx: e.x, ry: e.y, rz: e.z, sx: r, sy: l, sz: r });
}
/* Repère porté par une position, une direction et un haut */
export function repere(k, p, t, h, f) { const s = new THREE.Vector3().crossVectors(t, h).normalize(), v = new THREE.Vector3().crossVectors(s, t).normalize(); k.M.push(k.M.at(-1).clone().multiply(new THREE.Matrix4().makeBasis(t, v, s).setPosition(p))); f(k); return k.tire(); }
/* Sol bâti qui suit le terrain : e = [x, z, rx, rz, carré du contour, rotation], bandes = [[de, à, matière, couleur, secteurs?, couleur2?]] */
export const dansAire = ([a, b, rx, rz, n = 2, r = 0], x, z) => { const X = x - a, Z = z - b, c = cos(r), s = sin(r); return (abs((X * c - Z * s) / rx) ** n + abs((X * s + Z * c) / rz) ** n) ** (1 / n); };
export function dallage(k, H, e, bandes, bord = C.pierre, { dy = .05, joue = .22, h = .06, m = 'pierre' } = {}) {
  const [x, z, rx, rz, n = 2, r = 0] = e, c = cos(r), s = sin(r), P = (u, a) => { const R = u / (abs(cos(a)) ** n + abs(sin(a)) ** n) ** (1 / n), X = cos(a) * R * rx, Z = sin(a) * R * rz; return [x + X * c + Z * s, z - X * s + Z * c]; };
  const part = (m, col, u0, u1, a0, a1, y) => k.add(m, nappe((v, w) => { const [X, Z] = P(u0 + (u1 - u0) * v, a0 + (a1 - a0) * w); return [X, H(X, Z) + dy + y, Z]; }, max(1, round((u1 - u0) * max(rx, rz) * 3)), max(2, round((a1 - a0) * 9)), true), col);
  k.varie = .02; for (const [u0, u1, ma, col, sect, col2] of bandes) if (sect) for (let i = 0; i < sect; i++) part(ma, i % 2 ? col2 : col, u0, u1, i / sect * 2 * PI, (i + 1) / sect * 2 * PI, 0); else part(ma, col, u0, u1, 0, 2 * PI, 0);
  const u = bandes.at(-1)[1]; part(m, bord, u, 1, 0, 2 * PI, h * .5); k.add(m, nappe((v, w) => { const [X, Z] = P(1 + v * .004, w * 2 * PI); return [X, H(X, Z) + dy + h * .5 - v * joue, Z]; }, 1, 72, true), bord); k.varie = .05;
}
/* Câble qui pend entre deux points, avec ampoules ou fanions */
export const chainette = (a, b, f, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(a[0], b[0], u), mix(a[1], b[1], u) - f * 4 * u * (1 - u), mix(a[2], b[2], u)]; });
export function guirlande(k, a, b, f = .3, n = 9, { fanions = null, couleurs = ['#ffd98a'], r = .042 } = {}) {
  const P = chainette(a, b, f, n); k.tube('lisse', C.noir, P, .009, n * 2, 3); const ry = atan2(-(b[2] - a[2]), b[0] - a[0]);
  for (let i = fanions ? 0 : 1; i < n; i++) { const p = P[i], c = couleurs[i % couleurs.length]; if (fanions) { const q = P[i + 1]; k.dans((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - .01, (p[2] + q[2]) / 2, ry, 1, () => k.plaque('tissu', c, [[-fanions * .42, 0], [fanions * .42, 0], [0, -fanions]], .012)); } else { k.boite('lisse', C.noir, .025, .03, .025, p[0], p[1] - .03, p[2]); k.boule('lumineux', c, r, p[0], p[1] - .06, p[2], { n: 7 }); } }
}
/* Mât de fête : pied de laiton, boule au sommet */
export function mat(k, x, y, z, h, c = C.acierF) { k.cyl('lisse', C.laitonF, .07, .1, .22, 9, x, y - .06, z); k.cyl('lisse', c, .026, .036, h, 8, x, y, z); k.boule('metal', C.laiton, .06, x, y + h + .03, z, { n: 9 }); }
/* Règle graduée posée : l = longueur, n = graduations */
export function regle(k, l, n, x, y, z, { c = C.blanc, p = .16, ry = 0 } = {}) { k.dans(x, y, z, ry, 1, () => { k.boite('lisse', c, l, .03, p, 0, 0, 0); for (let i = 0; i <= n; i++) k.boite('lisse', i % 5 ? C.noir : C.rouge, .014, .008, p * (i % 5 ? .4 : .75), (i / n - .5) * (l - .04), .03, p * (i % 5 ? .28 : .1)); }); }
/* Poulie à gorge, axe selon z */
export function poulie(k, x, y, z, r, c = C.rouge, l = .1) { k.dans(x, y, z, 0, 1, () => { rev(k, 'lisse', c, [[r * .72, -l / 2], [r * 1.12, -l / 2], [r * .96, 0], [r * 1.12, l / 2], [r * .72, l / 2]], 20, 0, 0, 0, { rx: PI / 2 }); for (let i = 0; i < 4; i++) k.boite('lisse', c, r * 1.6, r * .2, l * .5, 0, -r * .1, 0, 0, 0, i * PI / 4); k.cyl('metal', C.laiton, r * .22, r * .22, l * 1.5, 9, 0, -l * .75, 0, { rx: PI / 2 }); }); }
/* Cube de masse étalon : tous identiques, anneau de laiton */
export function masse(k, x, y, z, a = .4, c = C.rouge) { k.boite('lisse', c, a, a, a, x, y, z); k.boite('metal', C.laiton, a * 1.03, a * .13, a * 1.03, x, y + a * .43, z); }
/* ---------- Arcs électriques : rubans fins qui ondulent lentement, tous dans un seul maillage ---------- */
export class Arcs {
  constructor() { this.P = []; this.C = []; this.A = []; this.B = []; }
  /* de a à b ; mere = [u, graine, ampleur] : la branche part du point u de son arc */
  poser(k, a, b, { r = .03, amp = .5, graine = 1, c = C.arc, n = 26, force = 1.9, mere = null } = {}) {
    n = allege() ? n >> 1 : n; const M = k.M.at(-1), A = new THREE.Vector3(...a).applyMatrix4(M), D = new THREE.Vector3(...b).applyMatrix4(M).sub(A), t = D.clone().normalize(), s = new THREE.Vector3().crossVectors(t, HAUT).normalize(), h = new THREE.Vector3().crossVectors(s, t), q = coul(c);
    const v = (i, j) => { const u = i / n, w = j / 3 * 2 * PI, R = r * (mere ? 1 - .8 * u : .7 + .5 * sin(u * PI)); this.P.push(A.x + D.x * u + (s.x * cos(w) + h.x * sin(w)) * R, A.y + D.y * u + (s.y * cos(w) + h.y * sin(w)) * R, A.z + D.z * u + (s.z * cos(w) + h.z * sin(w)) * R); this.C.push(q.r * force, q.g * force, q.b * force); this.A.push(u, graine, amp); mere ? this.B.push(...mere, 1 - u) : this.B.push(0, 0, 0, 0); };
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) for (const [d, e] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) v(i + d, j + e);
  }
  maille() {
    const g = new THREE.BufferGeometry(), F = (n, a, t) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, t)); F('position', this.P, 3); F('normal', this.P.map(() => 0), 3); F('color', this.C, 3); F('aA', this.A, 3); F('aB', this.B, 4);
    const m = enrichir(new THREE.MeshBasicMaterial({ vertexColors: true }), { cle: 'ph-arc', teteV: `attribute vec3 aA;attribute vec4 aB;varying float vF;
float hA(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nA(float x,float t){float i=floor(x),f=x-i,j=floor(t),g=smoothstep(0.,1.,t-j);return mix(mix(hA(vec2(i,j)),hA(vec2(i+1.,j)),f),mix(hA(vec2(i,j+1.)),hA(vec2(i+1.,j+1.)),f),g)-.5;}
vec3 dA(float u,float s){float e=1.-pow(abs(2.*u-1.),2.6),t=uT*.55+s*3.7;return e*(vec3(nA(u*4.+s*9.,t),nA(u*4.+s*9.+31.,t)+.25,nA(u*4.+s*9.+67.,t))*1.25+vec3(nA(u*13.+s*5.,t*1.6),nA(u*13.+s*5.+31.,t*1.6),nA(u*13.+s*5.+67.,t*1.6))*.5);}`,
      sommet: 'transformed+=dA(aA.x,aA.y)*aA.z+aB.w*dA(aB.x,aB.y)*aB.z;vF=.78+.22*sin(uT*.9+aA.y*5.+aA.x*3.);', tete: 'varying float vF;', couleur: 'diffuseColor.rgb*=vF;' });
    const o = new THREE.Mesh(g, m); o.name = 'arcs'; o.frustumCulled = false; return o;
  }
}
/* ---------- Eaux bâties, un seul maillage. mode 0 : calme ; 1 : deux sources qui vibrent (interférences) ; 2 : eau qui court le long de v ---------- */
export class Bassins {
  constructor() { this.P = []; this.N = []; this.F = []; this.I = []; }
  nappe(k, f, nu, nv, mode, attr = (u, v) => [u, v], plus = 0) { const M = k.M.at(-1), v = new THREE.Vector3(), b = this.P.length / 3, P = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { v.set(...f(i / nu, j / nv)).applyMatrix4(M); P.push(v.x, v.y, v.z); this.F.push(...attr(i / nu, j / nv), mode, plus); if (i < nu && j < nv) { const a = i * (nv + 1) + j; I.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); this.P.push(...P); this.N.push(...g.attributes.normal.array); this.I.push(...I.map(i => i + b)); }
  /* rectangle horizontal l × p centré, repère local en unités vraies */
  plan(k, l, p, x, y, z, mode = 0, plus = 0) { this.nappe(k, (u, v) => [x + (u - .5) * l, y, z + (.5 - v) * p], 1, 1, mode, (u, v) => [(u - .5) * l, (.5 - v) * p], plus); }
  maille() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(this.F, 4)); g.setIndex(this.I);
    const m = enrichir(new THREE.MeshStandardMaterial({ roughness: .12, transparent: true, side: THREE.DoubleSide }), { cle: 'ph-eau', teteV: 'attribute vec4 aF;varying vec4 vF;', sommet: 'vF=aF;', tete: 'varying vec4 vF;', couleur: `{float px=length(fwidth(vF.xy));vec3 c;float al=.8;
if(vF.z<.5){float a=vn3(vec3(vF.xy*2.6,uT*.35)),b=vn3(vec3(vF.xy*6.+3.,uT*.5));gH=.5*a+.3*b;c=mix(vec3(.1,.5,.78),vec3(.5,.9,.98),.25+.55*a*b+.3*smoothstep(.62,.7,b));al=.62;}
else if(vF.z<1.5){vec2 p=vF.xy;float r1=length(p-vec2(-.62,0.)),r2=length(p-vec2(.62,0.)),K=15.7,W=5.6,h=cos(K*r1-W*uT)/(1.+.7*r1)+cos(K*r2-W*uT)/(1.+.7*r2);h*=.5;gH=.9*h*loinPx(px,2.6);c=mix(vec3(.01,.1,.36),vec3(.12,.55,.86),smoothstep(-.6,.25,h));c=mix(c,vec3(.8,.98,1.),smoothstep(.2,.62,h));al=.98;}
else{float a=fb3(vec3(vF.x*5.,vF.y*1.4-uT*1.5,2.)),f=smoothstep(.5,.72,a+vF.w*.22*fb3(vec3(vF.x*14.,vF.y*3.-uT*3.,7.)));c=mix(mix(vec3(.05,.36,.7),vec3(.25,.75,.95),a),vec3(.92,.98,1.),f);gH=a;gR=.4*f;al=.94;}
diffuseColor.rgb=c;diffuseColor.a=al;}`, normale: 'normal=bosse(-vViewPosition,normal,gH,.05,faceDirection);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.14;' });
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.renderOrder = 2; o.name = 'bassins'; return o;
  }
}
/* Pousse un groupe mobile dans l'île */
export const poser = (G, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.y = ry; o.scale.setScalar(s); G.add(o); return o; };
export { THREE, U, Kit, coul, hasard, allege, seg, lisse, mix, borne, rev, gradins, faces, nappe, tourne, barre, arche, disque, habitant, allure, buis, touffe, planRond, bloc, cordon, une, PI, sin, cos, hypot, atan2, max, min, round, abs, sqrt };
