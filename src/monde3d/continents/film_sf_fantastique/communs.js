/* PIÈCES COMMUNES de l'île « Science-fiction et fantastique » : la boîte à outils du cinéma (kit, figurants, ampoules, faisceaux), plus la palette de la planète rouge,
   la troupe (tout ce qui bouge en un seul maillage), les halos, la bruine, les grands singes et le cheval. */
export * from '../cinema/communs.js';
import { THREE, U, Kit, hasard, coul, allege, mat, sin, barre, bx, perle, equipier } from '../cinema/communs.js';
export const SABLE = '#e39a62', SABLEF = '#b9603f', ROC = '#b5654a', ROCF = '#7a3b48', ACIER = '#c6d0df', ACIERF = '#7d89a6', COQUE = '#5d6b9c', COQUEF = '#39436f', BITUME = '#23284a', TOUR = '#333c6b', CYAN = '#57eaff', TURQ = '#22b8ac', TURQF = '#147a80', FUCHSIA = '#ff4fa8', AMBRE = '#ffb54a', NEON = '#45ff8a', CUIVRE = '#6fb79c', CUIVREF = '#4b8f80', SEPIA = '#efe0b9', SEPIAF = '#b9a47c', FUSAIN = '#4a4238', PIERRE = '#a7a58c', PIERREF = '#75796a', MOUSSE = '#5f8f56';
/* Une forme lumineuse, plus ou moins vive */
export const lum = (k, e, f) => { const a = k.eclat; k.eclat = e; f(k); k.eclat = a; return k; };
/* --- LA TROUPE : chaque pièce mobile est un os d'un même maillage. Cent mouvements, deux ou trois ordres de dessin.
   const o = T.piece(parent, q => {… on modèle dans le kit q …}, { x, y, z, ry, s }) ; puis on fait bouger o comme n'importe quel objet. --- */
const PEAU = { lumineux: 'lumineux', metal: 'metal' };
export class Troupe {
  constructor(g) { this.g = g; this.os = []; this.lots = {}; this.majs = []; }
  noeud(parent) { const o = new THREE.Object3D(); o.userData.vif = true; o.rotation.order = 'YXZ'; (parent || this.g).add(o); return o; }
  /* Repère fixe confondu avec le repère courant du kit k */
  ici(k) { const o = this.noeud(); k.M.at(-1).decompose(o.position, o.quaternion, o.scale); return o; }
  piece(parent, faire, { x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1, graine = 5, eclat = 1.6 } = {}) {
    const q = new Kit(graine), o = this.noeud(parent), b = this.os.push(o) - 1; q.varie = .03; q.eclat = eclat; faire(q); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s);
    for (const [m, l] of Object.entries(q.lots)) { const L = this.lots[PEAU[m] || 'lisse'] ||= { p: [], n: [], c: [], i: [] }; for (const n of 'pnc') for (let i = 0; i < l[n].length; i++) L[n].push(l[n][i]); for (let i = 0; i < l.p.length / 3; i++) L.i.push(b); } return o;
  }
  anime(f) { this.majs.push(f); return this; }
  maj(t) { for (const f of this.majs) f(t); }
  finir() {
    const sq = new THREE.Skeleton(this.os, this.os.map(() => new THREE.Matrix4()));
    for (const [m, l] of Object.entries(this.lots)) { const g = new THREE.BufferGeometry(), n = l.i.length, I = new Uint16Array(n * 4), W = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { I[i * 4] = l.i[i]; W[i * 4] = 255; } for (const [a, q] of [['position', l.p], ['normal', l.n], ['color', l.c]]) g.setAttribute(a, new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4, true));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, 0), 30); g.boundingBox = new THREE.Box3(new THREE.Vector3(-23, -3, -15), new THREE.Vector3(23, 14, 15)); const s = new THREE.SkinnedMesh(g, mat(m)); s.boundingSphere = g.boundingSphere.clone(); s.boundingBox = g.boundingBox.clone(); s.bind(sq, new THREE.Matrix4()); s.raycast = () => {}; s.frustumCulled = false; s.castShadow = s.receiveShadow = m !== 'lumineux'; s.userData.vif = true; s.name = 'troupe-' + m; this.g.add(s); }
    this.lots = {};
  }
}
/* --- FIGURANTS --- un corps (celui de l'équipier du cinéma) et, au besoin, un ou deux bras articulés à l'épaule. bras : 'g', 'd' ou 'gd' */
const RENTRE = [[.05, .62, 0], [.05, .56, 0]], PEAUX = ['#e8b48c', '#8a5a40', '#f2cba8', '#b87c58', '#5f3b2c', '#d99a6c'];
export function acteur(T, parent, pos, o = {}, bras = '') {
  const h = o.assis ? -.14 : 0, corps = T.piece(parent, q => equipier(q, 0, 0, 0, 0, { ...o, ...(bras.includes('g') ? { g: RENTRE } : {}), ...(bras.includes('d') ? { d: RENTRE } : {}) }), pos), r = { corps };
  for (const c of bras) { const v = c === 'g' ? -1 : 1, pe = o.peau || PEAUX[(o.p || 0) % 6]; r[c] = T.piece(corps, q => { barre(q, 'lisse', o.veste || o.haut || '#a92a45', [0, 0, 0], [v * .05, -.19, .01], .078, 6); barre(q, 'lisse', o.veste || o.haut || '#a92a45', [v * .05, -.19, .01], [v * .05, -.34, .05], .064, 6); perle(q, 'lisse', pe, .044, v * .05, -.37, .06); o.main?.(q, v, [v * .05, -.38, .06]); }, { x: v * .13, y: .69 + h }); }
  return r;
}
/* Halos : des taches de lumière douce, toutes en un seul maillage. [x, y, z, rayon, couleur, force, battement] */
export function halos(L) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap(l => l.slice(0, 3)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.flatMap(l => { const c = coul(l[4]), f = l[5] ?? .6; return [c.r * f, c.g * f, c.b * f]; }), 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(L.flatMap(l => [l[3], l[6] || 0]), 2));
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.t, uPx: U.px }, vertexShader: 'attribute vec3 color;attribute vec2 aR;uniform float uT,uPx;varying vec3 c;void main(){c=color*(aR.y>0.?.55+.45*sin(uT*aR.y+position.x*3.):1.);vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(900.,2.*aR.x*projectionMatrix[1][1]*uPx/-q.z);}', fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord*2.-1.),a=max(0.,1.-d);gl_FragColor=vec4(c*(a*a*.55+a*a*a*a*.6),1.);}' })); o.frustumCulled = false; o.renderOrder = 4; o.name = 'halos'; return o;
}
/* Bruine : filets de pluie dans une boîte [x0, x1, y0, y1, z0, z1] du repère du parent */
export function averse(n, [x0, x1, y0, y1, z0, z1], { c = '#a9c8ff', f = .5, l = .5, v = 7 } = {}) {
  const r = hasard(77), P = [], A = [], e = .009; if (allege()) n >>= 1; for (let i = 0; i < n; i++) { const x = r(x0, x1), z = r(z0, z1), h = r(), w = r(.8, 1.25); for (const [u, s] of [[-e, 0], [e, 0], [e, 1], [-e, 0], [e, 1], [-e, 1]]) { P.push(x + u, 0, z); A.push(h, s, w); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 3)); const q = coul(c);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: U.t, b: { value: new THREE.Vector4(y0, y1, l, v) }, c: { value: new THREE.Vector3(q.r * f, q.g * f, q.b * f) } }, vertexShader: 'attribute vec3 aP;uniform float uT;uniform vec4 b;varying float s;void main(){s=aP.y;float H=b.y-b.x,k=fract(aP.x-uT*b.w*aP.z/H);vec3 p=position;p.y=b.x+k*H+aP.y*b.z;p.x+=.12*aP.y*b.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 c;varying float s;void main(){gl_FragColor=vec4(c*(.25+.75*(1.-s)),1.);}' })); o.frustumCulled = false; o.renderOrder = 4; o.name = 'bruine'; return o;
}
/* --- GRAND SINGE debout ou accroupi, 1 de haut, tourné vers +z. bras : [gauche, droit] = [coude, main] (x compté vers l'extérieur) --- */
export function primate(k, { c = '#4b3530', cuir = '#a67a62', bras = [[[.3, .5, .08], [.26, .2, .2]], [[.3, .5, .08], [.26, .2, .2]]], h = 0, m = 'lisse', habit = null, assis = false } = {}) {
  const y = h; for (const v of [-1, 1]) { if (assis) { barre(k, m, habit || c, [v * .1, .34, 0], [v * .19, .34, .22], .17, 7, .13); barre(k, m, habit || c, [v * .19, .34, .22], [v * .2, .08, .2], .13, 7, .1); perle(k, 'lisse', cuir, .075, v * .2, .05, .25, { sz: 1.5, sy: .6 }); } else { barre(k, m, habit || c, [v * .1, .36 + y, -.02], [v * .19, .21 + y * .5, .13], .17, 7, .13); barre(k, m, habit || c, [v * .19, .21 + y * .5, .13], [v * .16, .05, .02], .13, 7, .1); perle(k, 'lisse', cuir, .075, v * .16, .035, .08, { sz: 1.6, sy: .5 }); } }
  k.boule(m, habit || c, .19, 0, .4 + y, -.02, { n: 10 }); k.boule(m, habit || c, .22, 0, .58 + y, .03, { n: 12, sy: 1.12, sz: .88 }); if (!habit) k.boule('lisse', cuir, .13, 0, .58 + y, .135, { n: 9, sz: .6 });
  bras.forEach(([a, b], i) => { const v = i ? 1 : -1, A = [v * a[0], a[1] + y, a[2]], B = [v * b[0], b[1] + y, b[2]]; perle(k, m, habit || c, .095, v * .19, .7 + y, .02); barre(k, m, habit || c, [v * .19, .7 + y, .02], A, .14, 7, .12); perle(k, m, c, .06, ...A); barre(k, m, c, A, B, .12, 7, .09); perle(k, 'lisse', cuir, .06, ...B); });
  k.boule(m, c, .15, 0, .89 + y, .07, { n: 11, sy: 1.05 }); k.boule('lisse', cuir, .1, 0, .86 + y, .165, { n: 9, sy: .95, sz: .8 }); k.boule('lisse', cuir, .075, 0, .82 + y, .215, { n: 8, sy: .8 }); k.boule(m, c, .1, 0, .945 + y, .175, { n: 8, sx: 1.15, sy: .35, sz: .55 });
  for (const v of [-1, 1]) { perle(k, 'lisse', '#fff3df', .02, v * .042, .905 + y, .232); perle(k, 'lisse', '#1c1216', .012, v * .042, .905 + y, .25); perle(k, 'lisse', cuir, .05, v * .155, .9 + y, .05, { sx: .5 }); perle(k, 'lisse', '#3a2622', .008, v * .02, .845 + y, .285); } bx(k, 'lisse', '#3a2622', .07, .01, .02, 0, .785 + y, .27);
}
export const os = (k, x, y, z, l, r = .03, t = {}) => { k.pousse(x, y, z, t.ry || 0, 1, t.rx || 0, t.rz || 0); barre(k, 'lisse', '#f1e4c4', [0, -l / 2, 0], [0, l / 2, 0], r * 1.7, 6); for (const v of [-1, 1]) for (const u of [-1, 1]) perle(k, 'lisse', '#f1e4c4', r * 1.35, u * r, v * l / 2, 0); k.tire(); };
/* --- CHEVAL au pas, tourné vers +z, 1,25 au garrot ; la selle est à y = 1,18. jambes = false si elles sont animées à part --- */
export function cheval(k, { c = '#7a4a30', crin = '#2e1c1a', jambes = true } = {}) {
  k.boule('lisse', c, .3, 0, .95, -.32, { n: 12, sy: 1, sz: 1.1 }); k.boule('lisse', c, .28, 0, .93, .02, { n: 12, sz: 1.6 }); k.boule('lisse', c, .28, 0, .97, .34, { n: 12, sy: 1.1 }); barre(k, 'lisse', c, [0, 1.02, .42], [0, 1.5, .78], .38, 9, .22); k.boule('lisse', c, .15, 0, 1.55, .82, { n: 10 }); barre(k, 'lisse', c, [0, 1.56, .84], [0, 1.36, 1.14], .24, 8, .15); k.boule('lisse', '#4a2c22', .085, 0, 1.35, 1.16, { n: 8 });
  for (const v of [-1, 1]) { k.cone('lisse', c, .045, .14, 6, v * .08, 1.66, .78, { rz: -v * .15 }); perle(k, 'lisse', '#1c1216', .025, v * .115, 1.55, .92); barre(k, 'lisse', '#3a2420', [v * .1, 1.42, 1.06], [v * .16, 1.3, .3], .018); if (jambes) for (const z of [-.42, .4]) jambe(k, c, v * .15, .86, z, 0); }
  for (let i = 0; i < 7; i++) perle(k, 'lisse', crin, .085, 0, 1.66 - i * .085, .72 - i * .075, { sx: .5, sy: 1.3 }); k.tube('lisse', crin, [[0, 1.08, -.6], [0, 1.02, -.78], [0, .75, -.86], [0, .5, -.84]], .06, 8, 6); bx(k, 'lisse', '#8a3a34', .5, .05, .42, 0, 1.18, .0); k.boule('lisse', '#5a3226', .2, 0, 1.23, 0, { n: 9, sy: .35, sz: 1.2 });
}
export const jambe = (k, c, x, y, z, a = 0) => { k.pousse(x, y, z, 0, 1, a); barre(k, 'lisse', c, [0, .06, 0], [0, -.4, .02], .17, 7, .1); barre(k, 'lisse', c, [0, -.4, .02], [0, -.76, -.01], .09, 6, .075); k.cyl('lisse', '#2a1c1c', .055, .065, .09, 7, 0, -.86, 0); k.tire(); };
/* Position le long d'une courbe fermée ou non, et cap (rotation autour de y) */
export const trajet = (P, ferme = true) => { const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), ferme), a = new THREE.Vector3(), d = new THREE.Vector3(); c.getLength(); return (u, o, tangage = 0) => { u -= Math.floor(u); c.getPointAt(u, a); c.getTangentAt(u, d); if (o) { o.position.copy(a); o.rotation.y = Math.atan2(d.x, d.z); if (tangage) o.rotation.x = -Math.asin(d.y) * tangage; } return a; }; };
export const phase = (t, p, d = 0) => { const u = t / p + d; return u - Math.floor(u); }, bosse = (u, a, b, e = .04) => Math.max(0, Math.min(1, (u - a) / e, (b - u) / e)), rebond = (t, v, h) => Math.abs(sin(t * v)) * h;
