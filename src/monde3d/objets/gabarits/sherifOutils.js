/* SHÉRIF : outils partagés par les quatre pièces du set (ce n'est pas un gabarit).
   SHERIF         palette : toile sable, cuir cognac, feutre brun, argent patiné, foulard rouge brique, laiton
   feutre, bandana, toileCiree, laine  matières propres au set : feutre de poil (chapeau), cotonnade à fleurettes (foulard), toile du manteau, raies du gilet
   pieceDe(mat, nom, geo)      maillage dans une de ces matières
   piqure(k, pts, fil, …)      points de fil le long d'une ligne posée [[q, n], …]
   lame(pts, w, e)             courroie ou bande plate qui suit une ligne posée [[q, n], …] : largeur 2w, épaisseur e, bords adoucis
   nappe(G, ep, couleur, …)    étoffe à deux faces, d'après une grille de points : bord de chapeau, pans de manteau, col, foulard
   applique(place, C, e)       pièce de cuir découpée (contour C étoilé autour de son centre) qui épouse la surface place(u, v) → [q, n]
   facettes(R, r, h, e, n)     étoile taillée : une arête par branche, un creux entre deux branches
   concho(k, r, { etoile })    rosace d'argent festonnée, gravée, perle ou étoile au centre ; posée face à +z dans le repère courant
   boucle(k, l, h, { etoile }) boucle ovale d'argent, cordon torsadé au bord
   lettres(texte, h, ecart)    lettres à empattements carrés (affiches de l'Ouest) : { trous, ilots, l } en contours 2D */
import { THREE, enrichir } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { cadre } from '../garnitures.js';

export const TAU = Math.PI * 2;
export const SHERIF = { toile: '#a98659', toile2: '#82633c', poussiere: '#5c4128', doublure: '#3a2616', cuir: '#5a2c10', cuirClair: '#8a4a1e', cuirSombre: '#33190b', feutre: '#50311a', feutreSombre: '#2c190d', argent: '#b9b5aa', argentClair: '#dedad0', argentSombre: '#38352f', brique: '#74200f', briqueClair: '#a83a20', sable: '#d9bd88', laiton: '#a5772c', laitonClair: '#d2a552', laitonSombre: '#2e1c0a' };

const mats = {};
/* feutre : poils ras couchés en tous sens, nuages de teinte, un voile clair au ras de la lumière */
export const feutre = () => mats.feutre ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 1, sheen: .16, sheenRoughness: .55, sheenColor: new THREE.Color('#c79a6a') }), { cle: 'o-sherif-feutre',
  couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),A=loinPx(px,190.),f=vn3(vec3(p.x*190.,p.y*120.,p.z*190.))*A,g=vn3(p*74.+f),m=fb3(p*5.);gH=.5*f+.5*g+.5*m;diffuseColor.rgb*=.6+.2*g+.16*f+.3*m;}',
  normale: 'normal=bosse(-vViewPosition,normal,gH,.0018,faceDirection);' });
/* bandana : coton rouge, fleurettes et points crème en quinconce ; le tissage reste visible de près */
export const bandana = () => mats.bandana ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .92, sheen: .1, sheenRoughness: .6, sheenColor: new THREE.Color('#ff9a7a'), side: THREE.DoubleSide }), { cle: 'o-sherif-bandana',
  couleur: `{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p));vec2 q=plan(p,n)*19.,c=floor(q);q.x+=.5*mod(c.y,2.);vec2 d=fract(q)-.5;float r=length(d),w=px*19.*.7+.012,a=atan(d.y,d.x);
float t=max(1.-smoothstep(.075-w,.075+w,r),(1.-smoothstep(.0,.05+w,abs(r-.19)-.02))*smoothstep(-.1,.5,cos(a*6.)));vec2 e=abs(fract(q+vec2(.5,.0))-.5);t=max(t,1.-smoothstep(.04-w,.04+w,length(vec2(e.x,abs(fract(q.y)-.5)))));t*=loinPx(px,24.);
float fil=vn3(p*240.)*loinPx(px,240.);gH=.5*fil;diffuseColor.rgb*=.84+.24*fil;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.6,.42)*clamp(diffuseColor.r*3.,.35,1.),t*.9);}`,
  normale: 'normal=bosse(-vViewPosition,normal,gH,.001,faceDirection);' });
export function pieceDe(m, nom, geo) { const o = new THREE.Mesh(geo, m); o.name = nom; o.castShadow = o.receiveShadow = true; return o; }

/* piqûre : la couture de garnitures.js en grains de vingt facettes (les pièces du set en portent des centaines) */
let grain; const grainDe = () => grain ||= (() => { const g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i), p.getY(i), p.getZ(i)); return g; })();
export function piqure(k, pts, fil, { pas = .017, r = .0036, d = .0006 } = {}) {
  let reste = pas * .5;
  for (let i = 1; i < pts.length; i++) {
    const [a, na] = pts[i - 1], [b, nb] = pts[i], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t); let s = reste;
    for (; s < l; s += pas) { const q = s / l, n = na.map((v, j) => v + (nb[j] - v) * q); cadre(k, a.map((v, j) => v + t[j] * q), t, n, d); k.add('lisse', grainDe(), fil, { sx: pas * .36, sy: r, sz: r * .7 }); k.tire(); }
    reste = s - l;
  }
}

/* toile cirée du manteau : armure serrée, faux plis, usure claire sur les reliefs ; presque pas de duvet */
export const toileCiree = () => mats.toile ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .82, sheen: .12, sheenRoughness: .5, sheenColor: new THREE.Color('#e8c890') }), { cle: 'o-sherif-toile',
  couleur: '{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p)),A=loinPx(px,520.);vec2 q=plan(p,n)*230.,c=floor(q),f=fract(q);float th=mod(c.x+c.y,2.)>.5?sin(f.x*3.1416):sin(f.y*3.1416),m=fb3(p*5.),g=fb3(p*17.+4.),pl=vn3(vec3(p.x*6.,p.y*3.5,p.z*6.)+m*2.5),fi=vn3(p*vec3(150.,60.,150.))*loinPx(px,150.);gH=.16*th*A+1.1*pl+.3*g+.07*fi;gR=.1*m-.05;diffuseColor.rgb*=(.9+.1*th*A)*(.66+.5*m)*(.84+.3*g)*(.94+.1*fi);}',
  normale: 'normal=bosse(-vViewPosition,normal,gH,.0062,faceDirection);' });
/* laine rayée du gilet : fines raies claires verticales, tissage serré */
export const laine = () => mats.laine ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .95, sheen: .12, sheenRoughness: .6, sheenColor: new THREE.Color('#d9b48a') }), { cle: 'o-sherif-laine',
  couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),x=p.x*29.,f=abs(fract(x)-.5),w=px*29.,r=1.-smoothstep(.06,.1+w,f),g=abs(fract(x+.5)-.5),r2=(1.-smoothstep(.02,.05+w,g))*.45,fil=vn3(vec3(p.x*260.,p.y*260.,p.z*260.))*loinPx(px,260.);gH=.6*fil;diffuseColor.rgb*=.78+.34*fil;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.115,.055),max(r,r2)*.75);}',
  normale: 'normal=bosse(-vViewPosition,normal,gH,.0011,faceDirection);' });

const geoDe = (P, I, C) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); if (I) g.setIndex(I); g.computeVertexNormals(); return g; };
export { geoDe };

/* courroie : section bombée à six points, fermée sur elle-même si ferme */
export function lame(pts, w, e, { ferme = false, bombe = .35 } = {}) {
  const P = [], I = [], n = pts.length, S = [[-1, 0], [-1, .62], [-.72, 1], [0, 1 + bombe], [.72, 1], [1, .62], [1, 0]], m = S.length, t = new THREE.Vector3(), N = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const a = pts[ferme ? (i - 1 + n) % n : Math.max(0, i - 1)][0], c = pts[ferme ? (i + 1) % n : Math.min(n - 1, i + 1)][0], [q, nn] = pts[i];
    t.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(); N.set(...nn); b.crossVectors(t, N).normalize(); N.crossVectors(b, t).normalize();
    for (const [u, v] of S) P.push(q[0] + b.x * u * w + N.x * v * e, q[1] + b.y * u * w + N.y * v * e, q[2] + b.z * u * w + N.z * v * e);
  }
  for (let i = 0; i < (ferme ? n : n - 1); i++) for (let j = 0; j < m; j++) { const a = i * m + j, d = i * m + (j + 1) % m, c = (i + 1) % n * m + j, f = (i + 1) % n * m + (j + 1) % m; I.push(a, d, c, c, d, f); }
  if (!ferme) for (const [o, s] of [[0, 1], [(n - 1) * m, 0]]) for (let j = 1; j < m - 1; j++) s ? I.push(o, o + j + 1, o + j) : I.push(o, o + j, o + j + 1);
  return geoDe(P, I).toNonIndexed();
}

export function applique(place, C, e = .006, anneaux = 4) {
  const P = [], I = [], n = C.length; let cu = 0, cv = 0; for (const [u, v] of C) { cu += u / n; cv += v / n; }
  const pose = (u, v, h) => { const [q, N] = place(u, v); P.push(q[0] + N[0] * h, q[1] + N[1] * h, q[2] + N[2] * h); };
  pose(cu, cv, e);
  const R = [...Array.from({ length: anneaux }, (_, j) => [(j + 1) / anneaux * .95, e]), [1, e * .55], [1.005, -.002]];
  for (const [s, h] of R) for (const [u, v] of C) pose(cu + (u - cu) * s, cv + (v - cv) * s, h);
  for (let i = 0; i < n; i++) { const b = (i + 1) % n; I.push(0, 1 + i, 1 + b); for (let j = 0; j < R.length - 1; j++) { const a = 1 + j * n + i, d = 1 + j * n + b; I.push(a, a + n, d, d, a + n, d + n); } }
  { const [q, N] = place(cu, cv), v = i => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), a = v(I[0]), t = v(I[1]).sub(a).cross(v(I[2]).sub(a)); if (t.x * N[0] + t.y * N[1] + t.z * N[2] < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; }
  return geoDe(P, I);
}
/* étoffe à deux faces : G[i][j] = point de l'endroit, l'envers à ep dessous ; bords fermés et arrondis. couleur(p, n, i, j, envers) → [r, g, b] ; sens = -1 retourne la nappe */
export function nappe(G, ep, couleur, { ferme = false, sens = 1 } = {}) {
  const n = G.length, m = G[0].length, P = [], CO = [], I = [], a = new THREE.Vector3(), b = new THREE.Vector3(), N = new THREE.Vector3(), T = n * m, tri = (x, y, z) => sens > 0 ? I.push(x, y, z) : I.push(x, z, y);
  for (const e of [0, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const p = G[i][j], i1 = ferme ? G[(i + 1) % n][j] : G[Math.min(n - 1, i + 1)][j], i0 = ferme ? G[(i - 1 + n) % n][j] : G[Math.max(0, i - 1)][j], j1 = G[i][Math.min(m - 1, j + 1)], j0 = G[i][Math.max(0, j - 1)];
    a.set(i1[0] - i0[0], i1[1] - i0[1], i1[2] - i0[2]); b.set(j1[0] - j0[0], j1[1] - j0[1], j1[2] - j0[2]); N.crossVectors(a, b).multiplyScalar(sens).normalize();
    P.push(p[0] - N.x * ep * e, p[1] - N.y * ep * e, p[2] - N.z * ep * e); CO.push(...couleur(p, e ? [-N.x, -N.y, -N.z] : [N.x, N.y, N.z], i, j, !!e));
  }
  for (let i = 0; i < (ferme ? n : n - 1); i++) for (let j = 0; j < m - 1; j++) { const p = i * m + j, q = (i + 1) % n * m + j; tri(p, q, p + 1); tri(q, q + 1, p + 1); tri(T + p, T + p + 1, T + q); tri(T + q, T + p + 1, T + q + 1); }
  for (let i = 0; i < (ferme ? n : n - 1); i++) { const q = (i + 1) % n; for (const [j, s] of [[0, 1], [m - 1, 0]]) { const A = i * m + j, B = q * m + j; if (s) { tri(A, T + A, B); tri(B, T + A, T + B); } else { tri(A, B, T + A); tri(B, T + B, T + A); } } }
  if (!ferme) for (let j = 0; j < m - 1; j++) for (const [i, s] of [[0, 1], [n - 1, 0]]) { const A = i * m + j, B = A + 1; if (s) { tri(A, B, T + A); tri(B, T + B, T + A); } else { tri(A, T + A, B); tri(B, T + A, T + B); } }
  return geoDe(P, I, CO);
}
/* resserre un contour : chaque côté reçoit m points, pour qu'il suive la surface */
export const densifie = (C, m) => C.flatMap((a, i) => { const b = C[(i + 1) % C.length]; return Array.from({ length: m }, (_, j) => [a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m]); });
/* étoile à branches droites, une pointe en haut (sens direct) */
export const etoile5 = (R, r, n = 5, x = 0, y = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });

export function facettes(R, r, h, e = .004, n = 5) {
  const C = etoile5(R, r, n), P = [], m = C.length;
  for (let i = 0; i < m; i++) { const a = C[i], b = C[(i + 1) % m]; P.push(0, 0, h, a[0], a[1], 0, b[0], b[1], 0, a[0], a[1], 0, a[0], a[1], -e, b[0], b[1], 0, b[0], b[1], 0, a[0], a[1], -e, b[0], b[1], -e); }
  return geoDe(P);
}

const AR = 'acier';
export function concho(k, r, { etoile: E = false, c = SHERIF.argent, clair = SHERIF.argentClair, sombre = SHERIF.argentSombre, lobes = 14, m = AR } = {}) {
  const C = Array.from({ length: lobes * 4 }, (_, i) => { const a = TAU * i / (lobes * 4), q = r * (.93 + .07 * Math.abs(Math.sin(a * lobes / 2))); return [Math.cos(a) * q, Math.sin(a) * q]; });
  k.plaque(m, c, C, r * .1, 0, 0, r * .05, { bord: r * .05 });
  k.cyl(m, sombre, r * .74, r * .74, r * .03, 28, 0, -r * .015, r * .155, { rx: Math.PI / 2 });
  k.tore(m, clair, r * .74, r * .055, 0, 0, r * .17, { n: 22 });
  for (let i = 0; i < lobes; i++) { const a = TAU * (i + .5) / lobes; k.boule(m, clair, r * .034, Math.cos(a) * r * .87, Math.sin(a) * r * .87, r * .15, { n: 6 }); }
  if (E) k.add(m, facettes(r * .7, r * .3, r * .26, 0), clair, { z: r * .17 });
  else { for (let i = 0; i < 10; i++) { const a = TAU * i / 10; k.boule(m, clair, r * .2, Math.cos(a) * r * .44, Math.sin(a) * r * .44, r * .17, { n: 8, sx: 1.15, sy: .42, sz: .45, rz: a }); } k.dome(m, clair, r * .24, 0, 0, r * .16, { rx: Math.PI / 2, n: 12 }); }
  return k;
}
const ovale = (a, b, n = 48) => Array.from({ length: n }, (_, i) => [Math.cos(TAU * i / n) * a, Math.sin(TAU * i / n) * b]);
export function boucle(k, l, h) {
  k.plaque(AR, SHERIF.argent, ovale(l, h), .012, 0, 0, .006, { bord: .005 });
  k.plaque(AR, SHERIF.argentSombre, ovale(l * .84, h * .8), .003, 0, 0, .0175);
  for (const f of [0, Math.PI]) k.tube(AR, SHERIF.argentClair, Array.from({ length: 168 }, (_, i) => { const a = TAU * i / 168, q = a * 26 + f; return [Math.cos(a) * (l * .92 + .0045 * Math.cos(q)), Math.sin(a) * (h * .9 + .0045 * Math.cos(q)), .018 + .0045 * Math.sin(q)]; }), .0052, 168, 5, true);
  k.add(AR, facettes(h * .74, h * .32, h * .3, 0), SHERIF.laitonClair, { z: .018 });
  for (const s of [-1, 1]) for (const [u, v, q] of [[.62, 0, 1], [.5, .24, .65], [.5, -.24, .65]]) k.boule(AR, SHERIF.argentClair, h * .1 * q, s * l * u, h * v, .019, { n: 8, sz: .6 });
  return k;
}

/* LETTRES d'affiche : empattements carrés, fûts gras. Chaque contour est simple (il sert de trou dans une plaque) ; l'œil du R revient en îlot. */
const S = (() => { const G = [], D = [], N = 30; for (let i = 0; i <= N; i++) { const t = i / N, h = t < .5, a = h ? .35 + (Math.PI * 1.5 - .35) * t * 2 : Math.PI / 2 - (Math.PI * 1.5 - .35) * (t - .5) * 2, x = .38 + Math.cos(a) * .23, y = (h ? .69 : .31) + Math.sin(a) * .19, dx = -Math.sin(a) * .23 * (h ? 1 : -1), dy = Math.cos(a) * .19 * (h ? 1 : -1), l = Math.hypot(dx, dy), w = .1 + .035 * Math.exp(-(((t - .5) / .16) ** 2)); G.push([x - dy / l * w, y + dx / l * w]); D.push([x + dy / l * w, y - dx / l * w]); } return [...G, ...D.reverse()]; })();
const LETTRES = {
  S: [.76, S],
  H: [.92, [[0, 0], [.42, 0], [.42, .14], [.34, .14], [.34, .42], [.58, .42], [.58, .14], [.5, .14], [.5, 0], [.92, 0], [.92, .14], [.82, .14], [.82, .86], [.92, .86], [.92, 1], [.5, 1], [.5, .86], [.58, .86], [.58, .58], [.34, .58], [.34, .86], [.42, .86], [.42, 1], [0, 1], [0, .86], [.1, .86], [.1, .14], [0, .14]]],
  E: [.78, [[0, 0], [.78, 0], [.78, .32], [.66, .32], [.62, .15], [.34, .15], [.34, .43], [.45, .43], [.45, .33], [.56, .33], [.56, .67], [.45, .67], [.45, .57], [.34, .57], [.34, .85], [.62, .85], [.66, .68], [.78, .68], [.78, 1], [0, 1], [0, .86], [.1, .86], [.1, .14], [0, .14]]],
  R: [.9, [[0, 0], [.44, 0], [.44, .14], [.34, .14], [.34, .43], [.42, .43], [.58, 0], [.9, 0], [.9, .14], [.81, .14], [.68, .48], [.77, .57], [.81, .71], [.78, .86], [.7, .96], [.56, 1], [0, 1], [0, .86], [.1, .86], [.1, .14], [0, .14]], [[.34, .57], [.48, .57], [.55, .62], [.57, .71], [.55, .8], [.48, .86], [.34, .86]]],
  I: [.44, [[0, 0], [.44, 0], [.44, .14], [.34, .14], [.34, .86], [.44, .86], [.44, 1], [0, 1], [0, .86], [.1, .86], [.1, .14], [0, .14]]],
  F: [.76, [[0, 0], [.46, 0], [.46, .14], [.34, .14], [.34, .43], [.45, .43], [.45, .33], [.56, .33], [.56, .67], [.45, .67], [.45, .57], [.34, .57], [.34, .85], [.6, .85], [.64, .68], [.76, .68], [.76, 1], [0, 1], [0, .86], [.1, .86], [.1, .14], [0, .14]]],
};
export function lettres(texte, h, ecart = .16) {
  const l = [...texte].reduce((s, c) => s + LETTRES[c][0], 0) + ecart * (texte.length - 1), trous = [], ilots = []; let x = -l / 2;
  for (const c of texte) { const [w, C, ilot] = LETTRES[c], pose = Q => Q.map(([a, b]) => [(x + a) * h, (b - .5) * h]); trous.push(pose(C)); if (ilot) ilots.push(pose(ilot)); x += w + ecart; }
  return { trous, ilots, l: l * h };
}
export { etoile };
