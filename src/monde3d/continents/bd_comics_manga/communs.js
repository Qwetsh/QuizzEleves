/* Outils communs de l'île « BD, comics et mangas » : le trait d'encre, la trame de points, les personnages, les bulles, les fenêtres.
   LE TRAIT : k.trait = épaisseur ; chaque forme ajoutée reçoit une coque noire retournée, un peu plus grande qu'elle, rangée dans « lumineux » (aucune matière ni aucun appel de plus).
   Une forme collée à un mur n'a pas de contour vu de face : prendre alors panneau() ou fen(), qui posent un cadre d'encre derrière.
   LA TRAME : matière « trame », points de Ben-Day dont la taille suit l'ombre et dont l'écart suit la distance (jamais plus fins que huit pixels : pas de moiré). */
import { THREE, Kit as KitJeux, une as uneVille, geo, perche, coul, enrichir, allege, PI, TAU, sin, cos, hypot, min, max, abs } from '../jeux_de_societe/communs.js';
import { memoire, oublier } from '../../socle/memoire.js';
import { respire } from '../../socle/respire.js';
export * from '../jeux_de_societe/communs.js';
export { memoire, oublier };
export const E = '#17121f'; // l'encre
export const B = { // les aplats
  papier: '#fbf0d6', papier2: '#e9d7b0', blanc: '#fffaf0', rose: '#ff4fa3', rose2: '#c92f7c', rouge: '#ea3a3a', orange: '#ff8a2b', jaune: '#ffd22e', vert: '#46b058', vert2: '#2c8a4e', cyan: '#28b8e6', bleu: '#2f6fe0', nuit: '#28307a', violet: '#7a4fd0', turq: '#1fb9a8', brun: '#8a5532', brun2: '#5e3722', gris: '#b9b6c2', gris2: '#77737f', creme: '#f6dfae', saumon: '#ff9a86'
};
export const une = (cle, f) => uneVille('bd-' + cle, f); // réserve de formes commune aux îles : nos noms ont leur préfixe
const NUS = { lumineux: 1, verre: 1, feuille: 1, neige: 1 };
let S; oublier(() => { S = undefined; });
/* Sommets confondus d'une forme, et angle de chaque coin (pour la normale moyenne de la coque) */
function soude(g) {
  S ||= new WeakMap(); let r = S.get(g); if (r) return r; const p = g.attributes.position.array, n = p.length / 3, id = new Uint32Array(n), an = new Float32Array(n), M = new Map(); let nb = 0;
  for (let i = 0; i < n; i++) { const c = Math.round(p[i * 3] * 900) + 32768 + (Math.round(p[i * 3 + 1] * 900) + 32768) * 65536 + (Math.round(p[i * 3 + 2] * 900) + 32768) * 4294967296; let j = M.get(c); if (j === undefined) M.set(c, j = nb++); id[i] = j; }
  for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) { const a = (i + k) * 3, b = (i + (k + 1) % 3) * 3, c = (i + (k + 2) % 3) * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], l = Math.sqrt((ux * ux + uy * uy + uz * uz) * (vx * vx + vy * vy + vz * vz)); an[i + k] = l < 1e-12 ? 0 : Math.acos(max(-1, min(1, (ux * vx + uy * vy + uz * vz) / l))); }
  r = { id, an, nb }; S.set(g, r); return r;
}
let mTrame; oublier(() => { mTrame = undefined; });
export const matTrame = () => mTrame ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }), { cle: 'bd-trame', couleur: `{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p)),s=.35;
#if NUM_DIR_LIGHTS > 0
s=.46-.6*dot(normalize(vNormal),directionalLights[0].direction);
#endif
s=clamp(s+.16*sin(p.y*.8+p.x*.35+p.z*.3),0.,1.);float c=.03+.5*s,r=sqrt(c/3.1416);vec2 q=plan(p,n);q=vec2(q.x+q.y,q.y-q.x)*.7071;
float l=clamp(log2(.115/(max(px,1e-5)*2.2)),0.,2.),k=min(floor(l),1.),t=smoothstep(.3,.7,l-k),f=2.2*exp2(k),aa=px*.5;vec2 P=q*f,Q=P*2.;float d1=length(P-floor(P+.5))/f,d2=length(Q-floor(Q+.5))/(2.*f),ra=mix(r/f,r/(2.*f),t),rb=t*r/(2.*f);
float m=max(1.-smoothstep(ra-aa,ra+aa,d1),(1.-smoothstep(rb-aa,rb+aa,d2))*step(.01,t));m=mix(c,m,loinPx(px,2.4));vec3 b=diffuseColor.rgb;float ma=max(b.r,max(b.g,b.b)),sa=(ma-min(b.r,min(b.g,b.b)))/(ma+1e-3);
diffuseColor.rgb=mix(b*1.06,b*mix(vec3(.3),vec3(.6,.46,.72),smoothstep(.06,.35,sa)),m*.82);}` });
export class Kit extends KitJeux {
  constructor(g) { super(g); this.trait = 0; this.varie = .03; }
  add(m, g, c, t = {}) {
    const w = t.trait ?? this.trait, nom = this.table?.[m] ?? m; if (!w || NUS[nom] || allege() && w < .014) return super.add(m, g, c, t);
    if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals(); const d = this.lots[nom]?.p.length || 0; super.add(m, g, c, t);
    const { id, an, nb } = soude(g), L = this.lots[nom], n = id.length, p = L.p, q = L.n, inv = this.M.at(-1).determinant() * (t.sx ?? 1) * (t.sy ?? 1) * (t.sz ?? 1) < 0, A = new Float32Array(nb * 3), F = new Float32Array(nb).fill(1), de = i => inv ? i - i % 3 + 2 - i % 3 : i;
    for (let i = 0; i < n; i++) { const j = de(i), a = an[j], o = id[j] * 3, k = d + i * 3; A[o] += q[k] * a; A[o + 1] += q[k + 1] * a; A[o + 2] += q[k + 2] * a; }
    for (let i = 0; i < nb; i++) { const o = i * 3, l = Math.sqrt(A[o] ** 2 + A[o + 1] ** 2 + A[o + 2] ** 2) || 1; A[o] /= l; A[o + 1] /= l; A[o + 2] /= l; }
    for (let i = 0; i < n; i++) { const o = id[de(i)] * 3, k = d + i * 3, v = q[k] * A[o] + q[k + 1] * A[o + 1] + q[k + 2] * A[o + 2]; if (v < F[o / 3]) F[o / 3] = v; }
    const Z = this.lots.lumineux ||= { p: [], n: [], c: [] }, e = coul(E), P = Z.p, N = Z.n, C = Z.c;
    for (let i = 0; i < n; i += 3) for (const s of [0, 2, 1]) { const o = id[de(i + s)], k = d + (i + s) * 3, f = w / max(.5, F[o]); P.push(p[k] + A[o * 3] * f, p[k + 1] + A[o * 3 + 1] * f, p[k + 2] + A[o * 3 + 2] * f); N.push(0, 1, 0); C.push(e.r, e.g, e.b); }
    return this;
  }
  /* f() dessiné avec un autre trait (0 : sans contour) */
  avec(w, f) { const a = this.trait; this.trait = w; f(this); this.trait = a; return this; }
  /* Boîte d'encre pure : cadres, rainures, lignes */
  noir(l, h, p, x, y, z, ry = 0, rx = 0, rz = 0) { const a = this.eclat; this.eclat = 1; this.boite('lumineux', E, l, h, p, x, y, z, ry, rx, rz); this.eclat = a; return this; }
  groupe(o) { const g = super.groupe(o); for (const m of g.children) if (m.name === 'trame') m.material = matTrame(); return g; }
}
export const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
/* Pose un lieu animé : son groupe reçoit la place courante du kit */
export const placer = (k, [x, z, y, ry = 0], f, s = 1) => { let r; k.dans(x, y, z, ry, s, () => { r = f(k); }); return r; };
/* Petit kit pour un objet mobile : tout en « lisse », contour mince */
export const mobile = (g = 3, w = .02) => { const q = new Kit(g); q.trait = w; q.eclat = 1.3; return q.fondre({ platre: 'lisse', bois: 'lisse', metal: 'lisse', tissu: 'lisse' }); };
/* ---------- Collé au mur : un aplat cerné d'encre (l × h, saillie e, bas en y, face à +z) ---------- */
export const panneau = (k, m, c, l, h, e, x, y, z, w = .035, ry = 0) => k.dans(x, y, z, ry, 1, () => k.avec(0, () => { k.noir(l + 2 * w, h + 2 * w, e * .8, 0, -w, e * .4); k.boite(m, c, l, h, e, 0, 0, e * .5 + .004); }));
/* Fenêtre : encre, dormant, vitre, croisillon ; o.volets, o.appui, o.feu (allumée), o.x / o.y (nombre de carreaux) */
export function fen(k, l, h, x, y, z, ry = 0, { c = B.blanc, v = '#9fdcf5', feu = false, volets = null, appui = null, nx = 2, ny = 2, w = .03 } = {}) {
  k.dans(x, y, z, ry, 1, () => k.avec(0, () => {
    k.noir(l + 2 * w, h + 2 * w, .03, 0, -w, .015); k.boite('lisse', c, l, h, .05, 0, 0, .025); if (feu) k.boite('lumineux', '#ffd873', l - .09, h - .09, .02, 0, .045, .045); else k.boite('lisse', v, l - .09, h - .09, .02, 0, .045, .045);
    for (let i = 1; i < nx; i++) k.boite('lisse', c, .03, h - .06, .02, -l / 2 + l * i / nx, .03, .055); for (let i = 1; i < ny; i++) k.boite('lisse', c, l - .06, .03, .02, 0, h * i / ny - .015, .055);
    if (appui) { k.noir(l + .2, .09, .12, 0, -.1, .06); k.boite('lisse', appui, l + .15, .05, .13, 0, -.08, .07); }
    if (volets) for (const s of [-1, 1]) { const a = l * .5, u = s * (l / 2 + a / 2 + .02); k.noir(a + .04, h + .05, .025, u, -.025, .02); k.boite('lisse', volets, a, h, .03, u, 0, .03); for (let i = 1; i < 4; i++) k.noir(a * .72, .014, .01, u, h * i / 4, .05); }
  }));
}
/* ---------- Contours ---------- */
export const disque = (rx, ry = rx, n = 28, a0 = 0) => Array.from({ length: n }, (_, i) => [cos(a0 + i / n * TAU) * rx, sin(a0 + i / n * TAU) * ry]);
export const bouleG = (n = 12) => une('bo' + n, () => new THREE.SphereGeometry(1, n, max(5, n * .7 | 0)).toNonIndexed());
const parole = (l, h, a = -2.0, t = .45, w = .22) => { const P = [], n = 30; for (let i = 0; i < n; i++) { const u = a + w + i / (n - 1) * (TAU - 2 * w); P.push([cos(u) * l / 2 * (1 - .04 * cos(4 * u)), sin(u) * h / 2 * (1 - .04 * cos(4 * u))]); } P.push([cos(a - .12) * (l / 2 + t), sin(a - .12) * (h / 2 + t)]); return P; };
const nuage = (l, h, m = 9) => Array.from({ length: m * 6 }, (_, i) => { const u = i / (m * 6) * TAU, r = .86 + .16 * abs(sin(u * m / 2 + .4)); return [cos(u) * l / 2 * r, sin(u) * h / 2 * r]; });
export const eclat = (l, h, m = 11, creux = .62, g = 1) => Array.from({ length: m * 2 }, (_, i) => { const u = i / (m * 2) * TAU + .15, r = i % 2 ? creux * (1 + .1 * sin(i * 7.3 + g)) : 1 + .16 * sin(i * 3.7 + g * 2); return [cos(u) * l / 2 * r, sin(u) * h / 2 * r]; });
export const extrude = (cle, pts, e, bord = 0) => une('ex' + cle + e + '|' + bord, () => { const L = pts(); return new THREE.ExtrudeGeometry(new THREE.Shape(L.map(p => new THREE.Vector2(...p))), { depth: e - 2 * bord, bevelEnabled: bord > 0, bevelSize: bord, bevelOffset: -bord, bevelThickness: bord, bevelSegments: 1 }).translate(0, 0, -e / 2 + bord); });
/* Symboles de 1 de haut, centrés, à extruder */
const arcP = (cx, cy, r, a, b, n = 10, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * PI / 180; return [cx + cos(t) * r, cy + sin(t) * ry]; });
export const FORMES = {
  coeur: () => Array.from({ length: 26 }, (_, i) => { const t = i / 26 * TAU; return [.030 * 16 * sin(t) ** 3, .030 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) + .06]; }),
  etoile: () => Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, r = i % 2 ? .22 : .52; return [cos(a) * r, sin(a) * r]; }),
  barreExcl: () => [[-.08, -.12], [.08, -.12], [.16, .5], [-.16, .5]], point: () => disque(.11, .11, 14).map(([x, y]) => [x, y - .36]),
  note: () => [[.09, -.3], [.09, .18], [.22, .1], [.3, -.02], [.28, .2], [.14, .34], [.09, .5], [.02, .5], ...arcP(-.08, -.34, .18, 55, 375, 14, .13)],
  ampoule: () => [...arcP(0, .14, .33, -50, 230, 18), [-.13, -.26], [.13, -.26]], culot: () => [[-.12, -.3], [.12, -.3], [.1, -.44], [.05, -.5], [-.05, -.5], [-.1, -.44]],
  plume: () => [[0, -.52], [.05, -.3], [.21, .0], [.17, .3], [.12, .5], [-.12, .5], [-.17, .3], [-.21, 0], [-.05, -.3]], // bec de plume : l'emblème de l'île
  eclair: () => [[.12, .52], [-.24, -.06], [-.02, -.06], [-.12, -.52], [.26, .12], [.04, .12]], goutte: () => [...arcP(0, -.16, .26, -200, 20, 14), [0, .5]]
};
export const forme = (k, nom, c, h, x, y, z, e = .08, t = {}, m = 'lisse') => k.add(m, extrude('f' + nom, FORMES[nom], 1), c, { ...t, x, y, z, sx: h, sy: h, sz: e });
/* Contenu des bulles, posé sur la face avant (z = f) */
const SIGNES = {
  coeur: (k, h, f) => { forme(k, 'coeur', B.rose, h, 0, 0, f, .1); forme(k, 'coeur', '#ffb3d6', h * .3, -h * .17, h * .18, f + .05, .02, { trait: 0 }); },
  note: (k, h, f) => { forme(k, 'note', B.nuit, h, -.02, 0, f, .08); }, cri: (k, h, f) => { forme(k, 'barreExcl', B.rouge, h, 0, 0, f, .1); forme(k, 'point', B.rouge, h, 0, 0, f, .1); },
  etoiles: (k, h, f) => { for (const [x, y, s, c] of [[-.52, .1, .62, B.jaune], [.05, -.12, .78, B.orange], [.58, .16, .55, B.jaune]]) forme(k, 'etoile', c, h * s, x * h, y * h, f, .09, { rz: x * .4 }); },
  ampoule: (k, h, f) => { k.avec(k.trait, () => { forme(k, 'ampoule', '#ffe04a', h, 0, 0, f, .1); forme(k, 'culot', B.gris2, h, 0, 0, f, .09); }); for (let i = 0; i < 7; i++) { const a = PI * (-.08 + i * 1.16 / 6); k.noir(h * .16, .045, .03, cos(a) * h * .56, sin(a) * h * .56 + h * .12, f, 0, 0, a); } },
  buche: (k, h, f) => { k.add('lisse', une('cyl12', () => new THREE.CylinderGeometry(1, 1, 1, 12).toNonIndexed()), B.brun, { x: -.02, y: -h * .16, z: f, rz: PI / 2, sx: h * .2, sy: h * 1.15, sz: .05 }); k.cyl('lisse', B.creme, h * .19, h * .19, .02, 12, h * .56, -h * .16 - .01, f + .02, { rz: PI / 2 }); // la scie et la bûche : le sommeil des bandes dessinées
    k.add('lisse', extrude('scie', () => { const L = [[-.62, .1], [.5, .16], [.5, .0]]; for (let i = 0; i < 9; i++) L.push([.44 - i * .118, i % 2 ? -.02 : -.09]); return L; }, 1), '#dfe6ee', { x: -h * .05, y: h * .16, z: f + .05, rz: -.32, sx: h, sy: h, sz: .04 }); k.boite('lisse', B.rouge, h * .3, h * .26, .07, h * .52, -h * .1, f + .05, 0, 0, -.32); }
};
/* Bulle dans le plan z = 0, centrée ; type : parole, pensee, cri ; s = signe */
export function bulle(k, type, l, h, s, { a = -2.0, t = .45, c = B.blanc, hs = h * .62, dy = 0 } = {}) {
  k.add('lisse', type === 'cri' ? extrude('cri' + l + h, () => eclat(l, h, 13, .7), .2, .04) : type === 'pensee' ? extrude('pen' + l + h, () => nuage(l, h), .2, .04) : extrude('par' + l + h + a + t, () => parole(l, h, a, t), .2, .04), c);
  if (type === 'pensee') { const d = cos(a), e = sin(a); k.boule('lisse', c, .13, d * (l / 2 + .14), e * (h / 2 + .16), 0, { n: 10, sz: .7 }); k.boule('lisse', c, .075, d * (l / 2 + .36), e * (h / 2 + .42), 0, { n: 8, sz: .8 }); }
  k.pousse(0, dy, 0); k.avec(k.trait * .7, () => { SIGNES[s](k, hs, .13); k.dans(0, 0, 0, PI, 1, () => SIGNES[s](k, hs, .13)); }); k.tire();
}
/* ---------- Personnages au trait : 1,0 de haut, grosse tête, regard en points ---------- */
export const PEAU = ['#f6c9a0', '#d99c68', '#a86d45', '#7b4a2e', '#ecb58a', '#915b38'];
const BRAS = { bas: [[.17, .43, .0], [.165, .28, .04]], leve: [[.21, .66, .02], [.2, .88, .05]], devant: [[.17, .47, .1], [.09, .47, .25]], hanche: [[.25, .47, -.03], [.13, .36, .04]], montre: [[.22, .55, .07], [.38, .62, .14]], tend: [[.17, .52, .14], [.15, .55, .33]], menton: [[.18, .44, .12], [.07, .6, .19]], vole: [[.15, .7, .08], [.1, .95, .16]], dos: [[.18, .45, -.05], [.08, .38, -.14]] };
const JAMBES = { debout: [[.062, .16, 0], [.066, .04, .01], [.062, .16, 0], [.066, .04, .01]], marche: [[.06, .18, .08], [.062, .05, .15], [.06, .17, -.05], [.062, .08, -.17]], assis: [[.07, .3, .16], [.075, .08, .19], [.07, .3, .16], [.075, .08, .19]], vole: [[.05, .16, -.03], [.05, .02, -.08], [.05, .2, .07], [.05, .1, -.07]], large: [[.1, .17, .01], [.13, .04, .02], [.1, .17, .01], [.13, .04, .02]] };
export function perso(k, x, y, z, ry = 0, { s = 1, p = 0, haut = B.rouge, bas = B.bleu, chev = '#4a2a1c', coupe = 'court', g = 'bas', d = 'bas', j = 'debout', chaus = '#5a3322', robe = null, chapeau = null, cc = B.jaune, long = true, gants = null, rx = 0, w = .014, gros = 1, yeux = E, plus = null } = {}) {
  const pe = PEAU[p % 6], J = JAMBES[j], n = 7; k.pousse(x, y, z, ry, s, rx); k.avec(w, () => {
    for (const v of [0, 1]) { const q = v ? 1 : -1, G = J[v * 2], P = J[v * 2 + 1], a = [q * G[0], G[1], G[2]], b = [q * P[0], P[1], P[2]], c = robe ? pe : bas; perche(k, c, [q * .055, .34, 0], a, .056, .05, 'lisse', n); perche(k, c, a, b, .048, .042, 'lisse', n); k.boule('lisse', chaus, .062, b[0], b[1] + .005, b[2] + .03, { n: 8, sy: .66, sz: 1.5 }); }
    k.add('lisse', une('buste' + !!robe, () => new THREE.LatheGeometry((robe ? [[0, .17], [.19, .17], [.15, .34], [.12, .46], [.115, .56], [.05, .63], [0, .63]] : [[0, .28], [.105, .28], [.125, .36], [.13, .5], [.1, .59], [.045, .635], [0, .635]]).map(q => new THREE.Vector2(...q)), 12).toNonIndexed()), robe || haut, { sx: gros, sz: .82 * gros });
    for (const [q, m] of [[1, d], [-1, g]]) { const [a, b] = BRAS[m].map(u => [u[0] * q, u[1], u[2]]); perche(k, haut, [q * .1, .57, 0], a, .043, .037, 'lisse', n); perche(k, long ? haut : pe, a, b, .037, .032, 'lisse', n); k.boule('lisse', gants || pe, .044, ...b, { n: 8 }); }
    k.boule('lisse', pe, .165, 0, .8, 0, { n: 14, sy: 1.04 }); for (const q of [-1, 1]) k.boule('lisse', pe, .035, q * .165, .79, 0, { n: 6 }); k.boule('lisse', pe, .03, 0, .775, .17, { n: 6 });
    k.avec(0, () => { for (const q of [-1, 1]) k.boule('lisse', yeux, .02, q * .058, .82, .152, { n: 6, sy: 1.5, sz: .5 }); k.tore('lisse', '#7a2f2a', .042, .007, 0, .745, .152, { arc: PI, rz: PI, n: 8 }); });
    if (coupe === 'court') { k.boule('lisse', chev, .176, 0, .84, -.03, { n: 12, sy: .95 }); k.boule('lisse', chev, .07, .05, .95, .09, { n: 7, sy: .6 }); } else if (coupe === 'long') { k.boule('lisse', chev, .18, 0, .84, -.03, { n: 12 }); k.boite('lisse', chev, .3, .32, .11, 0, .5, -.1); } else if (coupe === 'chignon') { k.boule('lisse', chev, .176, 0, .84, -.03, { n: 12, sy: .95 }); k.boule('lisse', chev, .08, 0, 1.0, -.08, { n: 8 }); } else if (coupe === 'couettes') { k.boule('lisse', chev, .178, 0, .84, -.03, { n: 12 }); for (const q of [-1, 1]) { k.boule('lisse', chev, .07, q * .21, .86, -.02, { n: 8 }); k.cone('lisse', chev, .06, -.24, 7, q * .24, .82, -.02); } }
    else if (coupe === 'pics') { k.boule('lisse', chev, .172, 0, .85, -.03, { n: 10, sy: .95 }); for (const [a, b, r] of [[-.13, .93, .7], [-.05, 1.0, .25], [.06, 1.0, -.25], [.14, .92, -.75], [0, .96, 0]]) k.cone('lisse', chev, .07, .2, 5, a, b - .04, .02, { rz: r }); for (const a of [-.09, 0, .09]) k.cone('lisse', chev, .04, -.1, 4, a, .92, .13); } else if (coupe === 'afro') k.boule('lisse', chev, .23, 0, .9, -.05, { n: 12 });
    if (chapeau === 'melon') { k.cyl('lisse', cc, .2, .2, .02, 14, 0, .92, 0); k.dome('lisse', cc, .145, 0, .93, 0, { n: 12, sy: 1.1 }); } else if (chapeau === 'cow') { k.cyl('lisse', cc, .28, .27, .025, 16, 0, .92, 0, { sz: .85 }); k.cyl('lisse', cc, .12, .15, .16, 12, 0, .94, 0); } else if (chapeau === 'beret') { k.boule('lisse', cc, .19, .03, .97, -.02, { n: 12, sy: .42 }); k.cyl('lisse', cc, .012, .012, .05, 5, .03, 1.03, -.02); } else if (chapeau === 'casquette') { k.dome('lisse', cc, .182, 0, .86, -.01, { n: 12 }); k.boite('lisse', cc, .2, .025, .15, 0, .88, .19); } else if (chapeau === 'casque') { k.dome('lisse', cc, .185, 0, .85, 0, { n: 12, sy: 1.25 }); k.cyl('lisse', B.jaune, .188, .188, .035, 12, 0, .85, 0); } else if (chapeau === 'paille') { k.cone('lisse', cc, .3, .17, 14, 0, .9, 0); }
    plus?.(k);
  }); k.tire();
}
/* ---------- Arbres au trait : boules de feuillage cernées, tramées ---------- */
export function arbreBD(k, x, y, z, h, c, v = 0, type = 'rond', ry = 0) {
  const T = coul(c), cl = f => T.clone().multiplyScalar(f), n = allege() ? 8 : 12, w = k.trait; k.trait = .035; k.dans(x, y, z, ry, h, () => {
    if (type === 'flamme') { k.cyl('lisse', B.brun2, .06, .09, .5, 7, 0, -.1, 0); k.add('trame', une('flamme', () => new THREE.LatheGeometry([[0, 0], [.3, .1], [.42, .45], [.38, .95], [.24, 1.5], [.08, 1.95], [0, 2.1]].map(q => new THREE.Vector2(...q)), 14).toNonIndexed()), T, { y: .3 }); return; }
    perche(k, B.brun, [0, -.15, 0], [.05 * (v % 3 - 1), 1.1, 0], .13, .08, 'lisse', 8); for (const s of [-1, 1]) perche(k, B.brun, [0, .7, 0], [s * .34, 1.15, .08 * s], .055, .035, 'lisse', 6);
    const L = [[[0, 1.75, 0, .66], [-.5, 1.45, .12, .47], [.52, 1.5, .05, .46], [.12, 1.42, .45, .42], [.22, 2.15, -.05, .42]], [[0, 1.6, 0, .62], [.48, 1.78, -.05, .5], [-.46, 1.72, .1, .5], [-.05, 2.2, .02, .48], [.05, 1.35, .4, .4]], [[-.12, 1.9, 0, .6], [.4, 1.6, .16, .5], [-.55, 1.52, .05, .42], [.3, 2.2, -.1, .38], [-.1, 1.38, .42, .4]]][v % 3];
    L.forEach(([x, y, z, r], i) => k.add('trame', bouleG(n), cl([1, .92, 1.08, 1, 1.12][i]), { x, y, z, sx: r, sy: r * .88, sz: r })); }); k.trait = w;
}
export async function buissonBD(k, x, y, z, s, c, fl = null, ry = 0) { const n = allege() ? 7 : 10, w = k.trait; k.trait = .028; await respire(); k.dans(x, y, z, ry, s, () => { for (const [x, y, z, r] of [[0, .2, 0, .3], [.27, .14, .06, .21], [-.26, .15, .03, .22]]) k.add('trame', bouleG(n), c, { x, y, z, sx: r, sy: r * .85, sz: r }); if (fl) k.avec(0, () => { for (let i = 0; i < 9; i++) { const a = i * 2.4, d = .24 * Math.sqrt((i + .5) / 9); k.boule('lisse', fl, .045, cos(a) * d, .2 + .25 * Math.sqrt(1 - (d / .3) ** 2), sin(a) * d + .03, { n: 6 }); } }); }); k.trait = w; }
/* Fil d'encre le long de points [x, y, z] */
export const fil = (k, L, r = .012, n = 16) => k.avec(0, () => { const a = k.eclat; k.eclat = 1; k.tube('lumineux', E, L, r, n, 5); k.eclat = a; });
