/* INVENTEUR : outils partagés par les quatre gabarits du set à vapeur (inventeurChapeau, inventeurGilet, inventeurBottes, inventeurMontre). Ce n'est pas un gabarit.
   INV : la palette du set. habiller(g) : pose les matières propres au set sur les lots nommés invCadran, invVerre, invBrocart, invSoie, invCuir.
   roue(k, m, c, n, mod, { … }) : roue dentée à bras évidés, face à +z ; n dents de module mod (rayon primitif n·mod/2). Deux roues de même module s'engrènent :
   train(k, L) les place l'une contre l'autre et cale leurs dents dans les creux.
   manometre, vis, ecrou, tuyau (coudes et brides), ressort, cuvette (oculaire de lunettes) : voir chacun. */
import { THREE, enrichir } from '../../socle/index.js';
import { finesse } from '../../menus/inventaire/sculpture.js';
import { cadre } from '../garnitures.js';

/* cz : cylindre couché, axe z, centré sur (x, y, z) (rh du côté de +z) */
export const cz = (k, m, c, rh, rb, h, n, x = 0, y = 0, z = 0) => k.cyl(m, c, rh, rb, h, n, x, y - h / 2, z, { rx: Math.PI / 2 });

export const TAU = Math.PI * 2;
export const INV = { laiton: '#c4933c', clair: '#eecb78', sombre: '#674518', cuivre: '#a25a34', cuivreClair: '#dc9a6c', acier: '#aab3bd', bleui: '#142350', cuir: '#351b0e', cuirClair: '#673a1a', fil: '#dcb98a',
  prune: '#40152f', pruneClair: '#6d2f54', pruneSombre: '#230a1b', vert: '#0c2c20', vertClair: '#1f5a43', chemise: '#eadcc0', ambre: '#ff7d12', cadran: '#ffdf9c', encre: '#2b170c', rubis: '#c8102e', suie: '#15100d' };

/* ---- matières du set ---- */
const faites = {};
const MAT = {
  // cadran d'émail éclairé par derrière : il garde sa couleur dans l'ombre
  invCadran: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .3, clearcoat: .7, clearcoatRoughness: .1 }), { cle: 'o-invCadran', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.28;' }),
  // verre fumé ambré : opaque (derrière un verre transparent, la cuisson ne montre que du sombre), une braise au fond, le bord sombre
  invVerre: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .06, clearcoat: 1, clearcoatRoughness: .02 }), { cle: 'o-invVerre',
    emission: '{vec3 V=normalize(vViewPosition);float f=clamp(dot(normal,V),0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*(.04+.42*pow(f,6.));diffuseColor.rgb*=.18+.5*f*f;}' }),
  // brocart de soie : satin à larges rayures, semis de petites roues dentées ton sur ton dans un treillis de losanges, tissé d'un fil d'or pâle ; de loin, le dessin se fond
  invBrocart: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .6, sheen: .35, sheenRoughness: .4, sheenColor: new THREE.Color('#d08ab4') }), { cle: 'o-invBrocart',
    couleur: `{vec3 p=vLoc;float px=length(fwidth(p)),A=loinPx(px,22.);vec2 q=vec2(atan(p.x,p.z)*.36,p.y),g=vec2(q.x+q.y,q.x-q.y)/.078,c=fract(g)-.5,d=vec2(c.x+c.y,c.x-c.y);
float e=px/.078*1.4,f=max(abs(c.x),abs(c.y)),li=smoothstep(.455-e,.475,f),r=length(c),a=atan(d.y,d.x),fl=1.-smoothstep(-e,e,r-.2-.055*smoothstep(-.35,.35,cos(a*9.))),co=1.-smoothstep(-e,e,r-.1),pt=1.-smoothstep(-e,e,length(abs(c)-.5)-.07);
float m=max(max(li*.55,fl*(1.-co)),pt)*A,ray=.5+.5*sin(q.x*6.28318/.055);gH=.35*m;gR=-.15*m;vec3 b=diffuseColor.rgb*(.78+.24*ray);diffuseColor.rgb=mix(b,b*1.5+vec3(.075,.04,.012),m*.8);}`,
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0014,faceDirection);' }),
  // cuir pleine fleur huilé : galets serrés, plis fins, il s'éclaircit et se patine par endroits
  invCuir: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .52, clearcoat: .3, clearcoatRoughness: .42 }), { cle: 'o-invCuir',
    couleur: `{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p)),A=loinPx(px,110.);vec2 q=plan(p,n);vec3 v=vor(q*38.+1.5*vn3(p*9.));
float ga=smoothstep(.0,.4,v.y-v.x),g=fb3(p*5.),t=smoothstep(.45,.75,fb3(p*2.6+4.));gH=.45*ga*A+.3*g;gR=.08*(1.-ga)*A+.1*t;diffuseColor.rgb*=(.9+.1*ga*A)*(.84+.26*g);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+vec3(.012,.006,.002),t*.4);}`,
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0011,faceDirection);' }),
  // soie unie : reflet doux qui glisse sur les plis
  invSoie: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, sheen: .7, sheenRoughness: .3, sheenColor: new THREE.Color('#bfffe0') }), { cle: 'o-invSoie', couleur: '{vec3 p=vLoc;float px=length(fwidth(p));gH=.5*fb3(p*18.)+.3*sin((p.x+p.y)*420.)*loinPx(px,140.);}', normale: 'normal=bosse(-vViewPosition,normal,gH,.0009,faceDirection);' }),
};
export const habiller = g => { g.traverse(o => { if (o.isMesh && MAT[o.name]) o.material = faites[o.name] ||= MAT[o.name](); }); return g; };

/* ---- roues dentées ---- */
/* contour d'une roue : dents en trapèze adouci, calées sur l'angle a0 (une dent y est centrée) */
function denture(n, mod, a0) {
  const R = n * mod / 2, rt = R + mod * .92, rc = R - mod * 1.08, p = TAU / n, P = [], pt = (r, a) => P.push([Math.cos(a) * r, Math.sin(a) * r]);
  for (let i = 0; i < n; i++) { const a = a0 + i * p; pt(rc, a - .31 * p); pt(R, a - .22 * p); pt(rt, a - .13 * p); pt(rt, a + .13 * p); pt(R, a + .22 * p); pt(rc, a + .31 * p); }
  return P;
}
/* roue(…, { ep, bras, a0, clair, moyeu, axe, z }) : épaisseur, nombre de bras (0 : pleine), filet clair sur la jante, moyeu tourné, vis fendue au centre */
export function roue(k, m, c, n, mod, { ep = .018, bras = 5, a0 = 0, clair = INV.clair, moyeu = true, x = 0, y = 0, z = 0, vis: tete = INV.acier } = {}) {
  const R = n * mod / 2, ri = R - mod * 2.25, rh = Math.max(R * .24, mod * 1.15), trous = [];
  if (bras && ri > rh * 1.5) { const w = Math.max(mod * .95, R * .085), P = TAU / bras; for (let j = 0; j < bras; j++) { const b = a0 + j * P + .3, H = []; for (let i = 0; i <= 8; i++) { const d = w / 2 / ri, a = b + d + (P - 2 * d) * i / 8; H.push([Math.cos(a) * ri, Math.sin(a) * ri]); } for (let i = 4; i >= 0; i--) { const d = w / 2 / rh, a = b + d + (P - 2 * d) * i / 4; H.push([Math.cos(a) * rh, Math.sin(a) * rh]); } trous.push(H); } }
  k.pousse(x, y, z);
  k.plaque(m, c, denture(n, mod, a0), ep, 0, 0, 0, { trous, bord: Math.min(.003, mod * .16) });
  k.tore(m, clair, R - mod * 1.65, mod * .17, 0, 0, ep / 2 + mod * .1, { n: finesse(36) });
  if (moyeu) { const h = ep + mod * 1.2; k.tour(m, clair, [[rh * .98, 0], [rh * .98, ep / 2 + mod * .25], [rh * .72, ep / 2 + mod * .45], [rh * .66, h / 2 + mod * .25], [rh * .5, h / 2 + mod * .4], [.0005, h / 2 + mod * .4]], finesse(20), 0, 0, 0, { rx: Math.PI / 2 }); vis(k, tete, rh * .48, 0, 0, h / 2 + mod * .4, a0 * 3 + n); }
  k.tire(); return R;
}
/* train(k, [{ n, m, c, … }, { n, angle, … }, …], mod) : chaque roue s'engrène dans la précédente (ou dans la roue no « sur »), du côté « angle » ; rend les centres */
export function train(k, L, mod) {
  const C = [];
  L.forEach((q, i) => {
    const R = q.n * mod / 2; let x = q.x || 0, y = q.y || 0, a0 = q.a0 || 0;
    if (i) { const s = C[q.sur ?? i - 1], t = q.angle, pA = TAU / s.n, f = (((t - s.a0) / pA) % 1 + 1) % 1; x = s.x + Math.cos(t) * (s.R + R); y = s.y + Math.sin(t) * (s.R + R); a0 = t + Math.PI + (f - .5) * TAU / q.n; }
    C.push({ x, y, a0, R, n: q.n }); roue(k, q.m || 'bronze', q.c || INV.laiton, q.n, mod, { ...q, x, y, a0 });
  });
  return C;
}

/* ---- petite quincaillerie, dans le repère courant (face à +z) ---- */
export function vis(k, c, r, x = 0, y = 0, z = 0, a = .6) { cz(k, 'bronze', c, r * .86, r, r * .5, finesse(14), x, y, z); k.pousse(x, y, z + r * .52, 0, 1, 0, a); k.boite('email', '#1d1510', r * 1.6, r * .3, r * .1, 0, -r * .15, 0); k.tire(); }
export function ecrou(k, c, r, x = 0, y = 0, z = 0, a = 0) { k.plaque('bronze', c, Array.from({ length: 6 }, (_, i) => [Math.cos(a + i * TAU / 6) * r, Math.sin(a + i * TAU / 6) * r]), r * .7, x, y, z + r * .35, { bord: r * .12 }); k.boule('bronze', INV.acier, r * .46, x, y, z + r * .72, { n: 10, sz: .6 }); }
export const rivet = (k, c, r, q, n) => k.boule('bronze', c, r, q[0] + n[0] * r * .3, q[1] + n[1] * r * .3, q[2] + n[2] * r * .3, { n: 8 });

/* MANOMÈTRE : boîtier de laiton à lunette moletée, cadran d'émail éclairé, graduations, zone rouge, aiguille bleuie ; rayon R, aiguille à la valeur v (0 à 1) */
export function manometre(k, R, { v = .72, z = 0, couleur = INV.laiton } = {}) {
  const a = t => Math.PI * (1.25 - 1.5 * t), N = finesse(48);
  k.pousse(0, 0, z); k.tour('bronze', couleur, [[.0005, 0], [R * .9, 0], [R * .98, R * .08], [R * .98, R * .3], [R * 1.1, R * .34], [R * 1.14, R * .42], [R * 1.1, R * .52], [R * .98, R * .55], [R * .88, R * .46], [R * .86, R * .36]], N, 0, 0, 0, { rx: Math.PI / 2 });
  k.tore('bronze', INV.clair, R * 1.0, R * .035, 0, 0, R * .545, { n: N });
  for (let i = 0; i < 28; i++) { const b = i / 28 * TAU; k.boite('bronze', INV.clair, R * .05, R * .1, R * .1, Math.cos(b) * R * 1.13, Math.sin(b) * R * 1.13 - R * .05, R * .42, 0, 0, b + Math.PI / 2); }
  const zc = R * .38; cz(k, 'invCadran', INV.cadran, R * .9, R * .9, R * .03, N, 0, 0, zc - R * .03);
  const arc = (r0, r1, t0, t1, n = 14) => [...Array.from({ length: n + 1 }, (_, i) => { const b = a(t0 + (t1 - t0) * i / n); return [Math.cos(b) * r1, Math.sin(b) * r1]; }), ...Array.from({ length: n + 1 }, (_, i) => { const b = a(t1 + (t0 - t1) * i / n); return [Math.cos(b) * r0, Math.sin(b) * r0]; })];
  k.plaque('email', '#c0261c', arc(R * .6, R * .8, .76, 1), R * .02, 0, 0, zc + R * .012); k.plaque('email', INV.encre, arc(R * .78, R * .82, 0, 1, 30), R * .02, 0, 0, zc + R * .014);
  for (let i = 0; i <= 20; i++) { const b = a(i / 20), g = i % 5 === 0, l = R * (g ? .24 : .12); k.boite('email', INV.encre, R * (g ? .05 : .026), l, R * .02, Math.cos(b) * (R * .8 - l / 2), Math.sin(b) * (R * .8 - l / 2) - l / 2, zc + R * .02, 0, 0, b + Math.PI / 2); }
  k.pousse(0, 0, zc + R * .07, 0, 1, 0, a(v) - Math.PI / 2); k.plaque('email', '#7d1410', [[-R * .055, -R * .26], [-R * .075, 0], [-R * .02, R * .7], [R * .02, R * .7], [R * .075, 0], [R * .055, -R * .26]], R * .035, 0, 0, 0, { bord: R * .008 }); k.tire();
  k.boule('bronze', INV.clair, R * .12, 0, 0, zc + R * .1, { n: 12, sz: .6 });
  k.tube('lumineux', '#fff3da', Array.from({ length: 9 }, (_, i) => { const b = 2.0 + i / 8 * .9; return [Math.cos(b) * R * .7, Math.sin(b) * R * .7, zc + R * .1]; }), R * .03, 12, 5);
  k.tire();
}

/* TUYAU : tube de cuivre le long de pts, une bride boulonnée à chaque bout (brides : [début, fin]), colliers de laiton aux fractions données */
export function tuyau(k, c, pts, r, { brides = [1, 1], colliers = [], n = 48, clair = INV.laiton } = {}) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); k.tube('bronze', c, pts, r, finesse(n), finesse(12, 6));
  const bague = (t, R, h) => { const p = cu.getPointAt(t), d = cu.getTangentAt(t); cadre(k, p.toArray(), d.toArray(), Math.abs(d.z) > .9 ? [0, 1, 0] : [0, 0, 1]); k.tour('bronze', clair, [[r * .9, -h / 2], [R * .94, -h / 2], [R, -h * .3], [R, h * .3], [R * .94, h / 2], [r * .9, h / 2]], finesse(18), 0, 0, 0, { rz: -Math.PI / 2 }); k.tire(); };
  if (brides[0]) { bague(0, r * 1.75, r * .7); bague(.06, r * 1.3, r * .6); } if (brides[1]) { bague(1, r * 1.75, r * .7); bague(.94, r * 1.3, r * .6); }
  for (const t of colliers) bague(t, r * 1.35, r * .9);
}

/* RESSORT à boudin, vertical, de y0 à y1, autour de l'axe (x, z) */
export function ressort(k, c, R, r, y0, y1, tours, x = 0, z = 0, m = 'bronze') {
  const N = Math.round(tours * 14), P = []; for (let i = 0; i <= N; i++) { const t = i / N, a = t * tours * TAU; P.push([x + Math.cos(a) * R, y0 + r + (y1 - y0 - 2 * r) * t, z + Math.sin(a) * R]); }
  k.tube(m, c, P, r, finesse(N * 2), finesse(9, 6));
}

/* RUBAN : lanière de cuir ou galon à plat sur une ligne posée [[q, n], …] : demi-largeur w, épaisseur e, arêtes adoucies ; ferme : la ligne se referme */
export function ruban(k, m, c, pts, w, e, { ferme = false, leve = 0 } = {}) {
  const N = pts.length, S = [[-w, 0], [-w, e * .65], [-w + e * .5, e], [0, e * 1.06], [w - e * .5, e], [w, e * .65], [w, 0]], W = S.length, P = [], I = [], t = new THREE.Vector3(), n = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i < N + (ferme ? 1 : 0); i++) { const [q, nn] = pts[i % N], a = pts[ferme ? (i - 1 + N) % N : Math.max(0, i - 1)][0], b = pts[ferme ? (i + 1) % N : Math.min(N - 1, i + 1)][0];
    t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); n.set(...nn).addScaledVector(t, -t.dot(n)).normalize(); s.crossVectors(n, t);
    for (const [x, h] of S) P.push(q[0] + s.x * x + n.x * (h + leve), q[1] + s.y * x + n.y * (h + leve), q[2] + s.z * x + n.z * (h + leve)); }
  const M = P.length / 3 / W; for (let i = 0; i < M - 1; i++) for (let j = 0; j < W - 1; j++) { const a = i * W + j, b = a + W; I.push(a, b, a + 1, a + 1, b, b + 1); }
  if (!ferme) for (const [o, sens] of [[0, 1], [(M - 1) * W, -1]]) for (let j = 1; j < W - 1; j++) I.push(o, ...(sens > 0 ? [o + j, o + j + 1] : [o + j + 1, o + j]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return k.add(m, g, c);
}
/* PIQÛRE : comme couture (garnitures.js), en points très légers : une pièce du set en compte des centaines */
const POINT = new THREE.SphereGeometry(1, 4, 2);
export function piqure(k, pts, fil, { pas = .018, r = .0042, d = 0 } = {}) {
  let reste = pas / 2; for (let i = 1; i < pts.length; i++) { const [a, na] = pts[i - 1], [b] = pts[i], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...t); let s = reste; for (; s < L; s += pas) { const u = s / L; cadre(k, [a[0] + t[0] * u, a[1] + t[1] * u, a[2] + t[2] * u], t, na, d); k.add('drap', POINT, fil, { sx: pas * .34, sy: r, sz: r * .6 }); k.tire(); } reste = s - L; }
}
/* ELAGUER : ôte d'un maillage sculpté les triangles cachés (les trois sommets dans `cache`) */
export function elaguer(geo, cache) {
  const P = geo.attributes.position, I = geo.index.array, V = new Uint8Array(P.count), J = []; for (let i = 0; i < P.count; i++) V[i] = cache(P.getX(i), P.getY(i), P.getZ(i)) ? 1 : 0;
  for (let i = 0; i < I.length; i += 3) if (!(V[I[i]] && V[I[i + 1]] && V[I[i + 2]])) J.push(I[i], I[i + 1], I[i + 2]); geo.setIndex(J); return geo;
}
