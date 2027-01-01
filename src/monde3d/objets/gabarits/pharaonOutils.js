/* PHARAON : outils partagés par les quatre pièces du set (némès, corselet, sandales, scarabée). Ce n'est pas un gabarit.
   PHARAON : la palette (or, lapis-lazuli, turquoise, cornaline, lin), dans l'ordre des rangs de perles des colliers ousekh.
   pierre('lapis' | 'lame' | 'lin', geo) : maillage dans une matière du set (lapis moucheté d'or, étoffe lamée, lin plissé) ; matPharaon(nom) : la matière.
   nappe(f, U, V, couleur) : surface f(u, v) → [x, y, z] maillée sur les valeurs U et V (bords nets : on coupe aux changements de couleur) ;
     la normale est dU × dV (une liste à rebours retourne la face) ; couleur(u, v, p, n) → [r, g, b].
   suite(a, b, n) : n + 1 valeurs de a à b.                     colle(f, p, d) : ramène p à la distance d de la surface f.
   normale(f, p) : normale de f.                              descend(f, p, dir, pas, n, d) : suit la surface depuis p, tirée par dir.
   rangPerles(k, ou, n, r, l, couleurs)                        rang de perles tubulaires : ou(i / n) → [q, tangente, normale], l : demi-longueur.
   ruban(f, pts, d)   bande couchée sur f : rend r(t, v, h) → point (v en travers, en unités ; h au-dessus) et r.ou(t) → [q, tangente, normale].
   ecaille(pts, e, b, d) : plaquette bombée à bord biseauté, posée à plat (peu de triangles : ni dos ni tranche) ; e épaisseur, b biseau, d bombé.
   goutte(k, m, c, r, l) : perle en goutte pendue (pointe en haut, à l'origine).   cobra(k, g, s) : uræus dressé. */
import { THREE, enrichir } from '../../socle/index.js';
import { sculpte, surface, vers, uni, oeuf, os2, rgb, mele, finesse } from '../../menus/inventaire/sculpture.js';
import { matiere, piece } from '../matieres.js';
import { cadre } from '../garnitures.js';

export const PHARAON = { or: '#d8932c', orClair: '#f4c766', orSombre: '#8a5a18', lapis: '#0f2c8c', lapisSombre: '#071544', turquoise: '#0f8f8e', cornaline: '#96200a', lin: '#f4ecda', linOmbre: '#cdbb98', noir: '#15121c' };
export const TAU = Math.PI * 2;

const FAB = {
  // lapis-lazuli poli : bleu profond nuagé, paillettes de pyrite dorées, veines de calcite très pâles
  lapis: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .46, clearcoat: .5, clearcoatRoughness: .22 }), { cle: 'o-pharaon-lapis',
    couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),a=fb3(p*7.),b=vn3(p*19.+a*3.);diffuseColor.rgb*=.66+.5*a+.22*b;float ve=pow(1.-abs(2.*vn3(p*6.5+a*2.)-1.),14.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.52,.82),.13*ve);vec3 vo=vor(plan(p,normalize(vLocN))*44.);float py=smoothstep(.13,.07,vo.x)*step(.8,vo.z)*loinPx(px,44.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.5,.13),py*.85);}' }),
  // émail cloisonné : pâte de verre colorée, un peu nuagée, glacée sans être un miroir
  emaux: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .56, clearcoat: .3, clearcoatRoughness: .34 }), { cle: 'o-pharaon-emaux',
    couleur: '{vec3 p=vLoc;float a=fb3(p*13.);gH=a;diffuseColor.rgb*=.8+.34*a;}', normale: 'normal=bosse(-vViewPosition,normal,gH,.012,faceDirection);' }),
  // cornaline polie : rouge profond, nuages plus clairs, la lumière entre un peu dans la pierre
  cornaline: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .16, clearcoat: 1, clearcoatRoughness: .05 }), { cle: 'o-pharaon-cornaline',
    couleur: '{vec3 p=vLoc;float a=fb3(p*8.);diffuseColor.rgb*=.6+.75*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.34,.1),.35*smoothstep(.5,.8,a));}',
    emission: '{vec3 V=normalize(vViewPosition);float fr=pow(1.-abs(dot(normal,V)),2.);totalEmissiveRadiance+=diffuseColor.rgb*(.1+.5*fr);}' }),
  // étoffe lamée d'or : fils d'or tissés serré, reflets larges et doux
  lame: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .9, roughness: .34, clearcoat: .2, clearcoatRoughness: .5 }), { cle: 'o-pharaon-lame',
    couleur: '{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p)),A=loinPx(px,150.);vec2 q=plan(p,n)*150.,c=floor(q),f=fract(q);float th=mod(c.x+c.y,2.)>.5?sin(f.x*3.1416):sin(f.y*3.1416);gH=.6*th*A+.35*vn3(p*16.);gR=.1*(1.-th)*A;diffuseColor.rgb*=(.84+.16*mix(.6,th,A))*(.9+.16*fb3(p*6.));}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0012,faceDirection);' }),
  // étoffe teinte au lapis : toile satinée, un reflet bleu clair sur les plis
  satin: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .52, sheen: .35, sheenRoughness: .3, sheenColor: new THREE.Color('#4f74e8'), clearcoat: .3, clearcoatRoughness: .35 }), { cle: 'o-pharaon-satin',
    couleur: '{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p)),A=loinPx(px,150.);vec2 q=plan(p,n)*150.,c=floor(q),f=fract(q);float th=mod(c.x+c.y,2.)>.5?sin(f.x*3.1416):sin(f.y*3.1416);gH=.6*th*A+.35*vn3(p*16.);diffuseColor.rgb*=(.8+.2*mix(.6,th,A))*(.86+.22*fb3(p*6.));}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0012,faceDirection);' }),
  // envers de l'étoffe, dans l'ombre : mat, sans reflet
  envers: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .35 }),
  // lin fin : toile serrée, blanche, à peine irrégulière
  lin: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .82, sheen: .4, sheenRoughness: .5, sheenColor: new THREE.Color('#fff8e6'), side: THREE.DoubleSide }), { cle: 'o-pharaon-lin',
    couleur: '{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p)),A=loinPx(px,210.);vec2 q=plan(p,n)*210.,c=floor(q),f=fract(q);float th=mod(c.x+c.y,2.)>.5?sin(f.x*3.1416):sin(f.y*3.1416);gH=.6*th*A+.3*vn3(p*40.);diffuseColor.rgb*=(.93+.08*th*A)*(.93+.1*fb3(p*9.));}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0009,faceDirection);' }),
};
const cache = {};
export const matPharaon = nom => cache[nom] ||= FAB[nom] ? FAB[nom]() : matiere(nom);
export function pierre(nom, geo) { const o = new THREE.Mesh(geo, matPharaon(nom)); o.name = nom; o.castShadow = o.receiveShadow = true; return o; }
/* le groupe d'un kit, avec les matières du set en plus de celles du catalogue */
export function monterPharaon(k) { const g = k.groupe(); for (const o of g.children) { o.material = matPharaon(o.name); o.castShadow = o.receiveShadow = true; } return g; }

export const suite = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
export function nappe(f, U, V, couleur) {
  const P = [], N = [], C = [], I = [], e = 1e-3, m = V.length, sg = (U.at(-1) < U[0] ? -1 : 1) * (V.at(-1) < V[0] ? -1 : 1), d = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  for (const u of U) for (const v of V) {
    const p = f(u, v), a = d(f(u + e, v), f(u - e, v)), b = d(f(u, v + e), f(u, v - e)); let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = Math.hypot(...n); n = l > 1e-14 ? n.map(q => sg * q / l) : [0, 0, 1];
    P.push(...p); N.push(...n); C.push(...couleur(u, v, p, n));
  }
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
export const normale = (f, [x, y, z], e = .004) => { const n = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...n) || 1; return n.map(q => q / l); };
export function colle(f, p, d = 0) { let q = p; for (let i = 0; i < 5; i++) { const n = normale(f, q), h = f(...q) - d; q = q.map((v, j) => v - n[j] * h); } return q; }
/* marche le long de la surface : n pas de longueur pas, tirée par dir ; rend les n + 1 points [q, normale] */
export function descend(f, p, dir, pas, n, d = 0) {
  let q = colle(f, p, d); const L = [[q, normale(f, q)]];
  for (let i = 0; i < n; i++) { const N = L.at(-1)[1], s = dir[0] * N[0] + dir[1] * N[1] + dir[2] * N[2], t = dir.map((v, j) => v - N[j] * s), l = Math.hypot(...t) || 1; q = colle(f, q.map((v, j) => v + t[j] / l * pas), d); L.push([q, normale(f, q)]); }
  return L;
}

export function ruban(f, pts, d = 0, n = 48) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), Q = c.getSpacedPoints(n).map(p => colle(f, [p.x, p.y, p.z], d)), N = Q.map(q => normale(f, q)), T = Q.map((_, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], t = b.map((v, j) => v - a[j]), l = Math.hypot(...t) || 1; return t.map(v => v / l); });
  const B = Q.map((_, i) => { const a = N[i], t = T[i]; return [a[1] * t[2] - a[2] * t[1], a[2] * t[0] - a[0] * t[2], a[0] * t[1] - a[1] * t[0]]; }), lin = (L, t) => { const x = Math.max(0, Math.min(1, t)) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i; return L[i].map((v, j) => v + (L[i + 1][j] - v) * k); };
  const r = (t, v, h = 0) => { const q = lin(Q, t), b = lin(B, t), a = lin(N, t); return q.map((x, j) => x + b[j] * v + a[j] * h); };
  r.ou = (t, v = 0) => [r(t, v), lin(T, t), lin(N, t)]; r.long = Q.slice(1).reduce((s, q, i) => s + Math.hypot(...q.map((v, j) => v - Q[i][j])), 0); return r;
}

export function ecaille(pts, e, b = .004, d = .004) {
  const n = pts.length, cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n, P = [], N = [], tri = (A, B, C, a, c, f) => { P.push(...A, ...B, ...C); N.push(...a, ...c, ...f); };
  if (pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) pts = pts.slice().reverse();
  const ext = pts.map(([x, y]) => [x, y, 0]), inn = pts.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1, k = 1 - b / l; return [cx + (x - cx) * k, cy + (y - cy) * k, e]; }), u = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  const nr = pts.map(([x, y]) => u([x - cx, y - cy, Math.hypot(x - cx, y - cy) * .9])), nc = pts.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return u([(x - cx) * 2 * d / l, (y - cy) * 2 * d / l, l]); }), c = [cx, cy, e + d];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(ext[i], ext[j], inn[j], nr[i], nr[j], nr[j]); tri(ext[i], inn[j], inn[i], nr[i], nr[j], nr[i]); tri(c, inn[i], inn[j], [0, 0, 1], nc[i], nc[j]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}

const tubeP = {}; const perleTube = n => tubeP[n] ||= new THREE.LatheGeometry([[.0005, -1], [.72, -.94], [1, -.66], [1, .66], [.72, .94], [.0005, 1]].map(p => new THREE.Vector2(...p)), n);
/* perles tubulaires côte à côte, dressées en travers du rang ; couleurs : [[matière, couleur], …] à tour de rôle */
export function rangPerles(k, ou, n, r, l, couleurs, d = 0) {
  for (let i = 0; i < n; i++) { const [q, t, nn] = ou((i + .5) / n), [m, c] = couleurs[i % couleurs.length]; cadre(k, q, t, nn, d); k.add(m, perleTube(finesse(8, 6)), c, { sx: r, sy: l, sz: r * .8 }); k.tire(); }
}
const gouttes = {}; const gouttier = n => gouttes[n] ||= new THREE.LatheGeometry([[.0005, -1], [.34, -.97], [.66, -.84], [.9, -.6], [.84, -.34], [.55, -.14], [.3, 0], [.0005, .02]].map(p => new THREE.Vector2(...p)), n);
export const goutte = (k, m, c, r, l, x = 0, y = 0, z = 0) => k.add(m, gouttier(finesse(10, 6)), c, { x, y, z, sx: r, sy: l, sz: r * .75 });

/* URÆUS : cobra dressé, capuchon ouvert face à +z, posé sur l'origine (hauteur ≈ .42 s). Corps d'or sculpté, capuchon incrusté :
   une échelle de lapis et de turquoise au milieu, deux grandes cellules de lapis et de cornaline de part et d'autre, yeux de cornaline. Dans le repère courant de k. */
export function cobra(k, g, s = 1, { pas = .0058 } = {}) {
  const P = PHARAON, OR = rgb(P.or), CL = rgb(P.orClair), SO = rgb(P.orSombre);
  const f = (x, y, z) => {
    let d = os2(x, y, z, [0, -.02, .0], [0, .07, .05], .04, .034);
    d = uni(d, os2(x, y, z, [0, .07, .05], [0, .2, .078], .034, .028), .03); d = uni(d, os2(x, y, z, [0, .2, .078], [0, .345, .07], .028, .026), .02);
    const c = .075 + .02 * Math.exp(-(((y - .2) / .1) ** 2)) - 1.6 * x * x;                                       // le capuchon se bombe et ses bords reculent
    d = uni(d, oeuf(x, y - .195, (z - c) * 1, .102, .145, .024), .018);
    d = uni(d, oeuf(x, y - .362, z - .105, .044, .032, .072), .03);                                               // tête
    d = uni(d, oeuf(Math.abs(x) - .026, y - .382, z - .125, .014, .012, .03), .012);                              // arcades
    if (z > .1 && y > .3) d += .006 * Math.exp(-(((y - .352) / .005) ** 2));                                     // gueule
    return Math.max(d, -.004 - y);
  };
  const geo = sculpte(f, [-.13, -.06, -.07, .13, .42, .2], pas / s, { couleur: (x, y, z, nx, ny, nz) => mele(mele(OR, CL, .35 * Math.max(0, ny)), SO, nz < -.2 ? .25 * (.5 + .5 * Math.sin(y * 260)) : 0), ombre: .5 });
  geo.applyMatrix4(k.M.at(-1).clone().multiply(new THREE.Matrix4().makeScale(s, s, s))); g.add(piece('or', geo));
  k.pousse(0, 0, 0, 0, s);
  const face = (x, y) => surface(f, [x, y, .4], [0, 0, -1]);
  const pose = (x, y, h, m, c, pts, e, rz = 0) => { const [q, n] = face(x, y), v = vers(n); k.pousse(q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h, v.ry, 1, v.rx, rz); k.add(m, ecaille(pts, e, .003, .005), c); k.tire(); };
  const echelon = w => [[-w, -.0085], [w, -.0085], [w, .0085], [-w, .0085]];
  for (let i = 0; i < 9; i++) { const y = .075 + i * .0265; pose(0, y, .001, i % 2 ? 'emaux' : 'lapis', i % 2 ? P.turquoise : P.lapis, echelon(.016 - .0005 * Math.abs(i - 4)), .006); }
  for (const c of [1, -1]) { // cellules du capuchon : lapis en haut, cornaline au milieu, turquoise en bas
    const cel = (y0, y1, m, col) => { const pts = [], L = y => .084 * Math.sqrt(Math.max(0, 1 - ((y - .195) / .132) ** 2)); for (let i = 0; i <= 6; i++) { const y = y0 + (y1 - y0) * i / 6; pts.push([c * (.026), y]); } for (let i = 6; i >= 0; i--) { const y = y0 + (y1 - y0) * i / 6; pts.push([c * Math.max(.028, L(y)), y]); }
      const n = 7, T = []; for (let i = 0; i < 7; i++) for (let j = 0; j <= 3; j++) { const a = pts[i], b = pts[13 - i], x = a[0] + (b[0] - a[0]) * j / 3, y = a[1]; const [q, nn] = face(x, y); T.push([q, nn]); }
      const G = new THREE.BufferGeometry(), P3 = [], N3 = [], I = []; for (const [q, nn] of T) { P3.push(q[0] + nn[0] * .0035, q[1] + nn[1] * .0035, q[2] + nn[2] * .0035); N3.push(...nn); }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j, b = a + 1, d = a + 4, e = d + 1; c > 0 ? I.push(a, b, e, a, e, d) : I.push(a, e, b, a, d, e); }
      G.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N3, 3)); G.setIndex(I); k.add(m, G, col); };
    cel(.212, .31, 'lapis', P.lapis); cel(.148, .204, 'emaux', P.cornaline); cel(.085, .14, 'emaux', P.turquoise);
    const [q] = surface(f, [c * .2, .368, .138], [-c, 0, 0]); k.boule('gemme', P.cornaline, .0115, q[0] - c * .003, q[1], q[2], { n: 10 }); k.tore('or', P.orClair, .012, .003, q[0], q[1], q[2], { ry: Math.PI / 2, n: 12 });
  }
  k.tire(); return f;
}
