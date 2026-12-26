/* TRIBUNES du grand stade : gradins en fer à cheval ouvert vers la route, sièges et public instanciés, voiles tendues sur mâts, écran géant.
   Tout suit la ligne E(q) : q de 0 à 1 la courbe de droite, de 1 à 2 le fond, de 2 à 3 la courbe de gauche ; r = distance à l'axe des virages. */
import { THREE, Kit, semer, hasard, mix, U, allege } from '../../socle/index.js';
import { sin, cos, PI, atan2, round, nappe, tige, pli, BLANC, BLANC2, GRIS, NUIT, BETON, JAUNE, ORANGE, VERT, CYAN, BLEU, ROUGE, ROSE, VIOLET } from './communs.js';
import { troupe } from './sportifs.js';
export const L = 3, A0 = .3; // demi-droite de la piste ; les bras du fer à cheval avancent de A0 au-delà du virage
export function E(q) { if (q <= 1) { const a = mix(A0, -PI / 2, q); return { bx: L, dx: cos(a), dz: sin(a) }; } if (q <= 2) return { bx: mix(L, -L, q - 1), dx: 0, dz: -1 }; const a = mix(-PI / 2, -PI - A0, q - 2); return { bx: -L, dx: cos(a), dz: sin(a) }; }
export const P = (q, r, y) => { const e = E(q); return [e.bx + e.dx * r, y, e.dz * r]; };
const LA = (PI / 2 + A0) * 5, LT = 2 * LA + 2 * L, qDe = s => s < LA ? s / LA : s < LA + 2 * L ? 1 + (s - LA) / (2 * L) : 2 + (s - LA - 2 * L) / LA; // s : longueur le long du rang de rayon 5
const PAS = [...Array.from({ length: 13 }, (_, i) => i / 13), 1, 1.17, 1.33, 1.5, 1.67, 1.83, 2, ...Array.from({ length: 13 }, (_, i) => 2 + (i + 1) / 13)];
const bande = (k, m, c, r1, y1, r2, y2, vers = 'dedans', a = 0, b = 3) => { const Q = [a, ...PAS.filter(q => q > a + .01 && q < b - .01), b], V = vers === 'haut' ? [0, 1, 0] : vers === 'bas' ? [0, -1, 0] : (x, y, z) => { const s = vers === 'dedans' ? -1 : 1, X = x > L ? x - L : x < -L ? x + L : 0; return [s * X, 0, s * z]; }; nappe(k, m, c, [Q.map(q => P(q, r1, y1)), Q.map(q => P(q, r2, y2))], V); };
export const BAS = { r: 4.02, y: .62, n: 7, dr: .215, dy: .175 }, HAUT = { r: 5.68, y: 2.55, n: 6, dr: .2, dy: .235 }; const FIN = HAUT.r + HAUT.n * HAUT.dr, SOMMET = HAUT.y + HAUT.n * HAUT.dy;
/* Allées qui montent entre les blocs */
const ALLEES = Array.from({ length: 11 }, (_, i) => LT * i / 10);
const TEINTES = [[CYAN, BLEU], [ORANGE, JAUNE], [VERT, '#4fb04a'], [ROSE, ROUGE], [JAUNE, ORANGE], [BLEU, CYAN], [ROUGE, ORANGE], ['#4fb04a', VERT], [VIOLET, ROSE], [CYAN, VERT]];
export function tribunes(k) {
  for (const T of [BAS, HAUT]) for (let i = 0; i < T.n; i++) { const r = T.r + i * T.dr, y = T.y + i * T.dy; bande(k, 'lisse', i % 2 ? '#d6d4d0' : BLANC, r, y, r + T.dr, y, 'haut'); if (i) bande(k, 'lisse', '#b7b5b8', r, y - T.dy, r, y); }
  /* mur du bord de piste et panneaux de couleur */
  bande(k, 'lisse', BLANC, 3.9, 0, 3.9, BAS.y + .1); bande(k, 'lisse', BLANC, 3.9, BAS.y + .1, 4.02, BAS.y + .1, 'haut'); bande(k, 'lisse', '#b7b5b8', 4.02, BAS.y + .1, 4.02, BAS.y, 'dehors');
  const np = 34; k.eclat = .95; for (let i = 0; i < np; i++) { const a = i / np * 3 + .012, b = (i + 1) / np * 3 - .012; bande(k, 'lumineux', [CYAN, BLEU, VIOLET, ROSE, ORANGE, JAUNE, VERT][i % 7], 3.885, .14, 3.885, .46, 'dedans', a, b); } k.eclat = 2.5;
  /* promenade, loges vitrées, garde-corps */
  const y1 = BAS.y + BAS.n * BAS.dy, r1 = BAS.r + BAS.n * BAS.dr; bande(k, 'lisse', BLANC2, r1 - .02, y1 - .03, HAUT.r + .06, y1 - .03, 'haut'); bande(k, 'lisse', '#b7b5b8', r1 - .02, y1 - .2, r1 - .02, y1 - .03);
  bande(k, 'lisse', NUIT, 5.66, y1 - .03, 5.66, HAUT.y - .1); k.eclat = 1.15; for (let i = 0; i < 40; i++) { const a = (i + .14) / 40 * 3, b = (i + .86) / 40 * 3; if (i % 5 !== 2) bande(k, 'lumineux', i % 3 ? '#ffd58a' : '#ffe6b8', 5.645, y1 + .09, 5.645, HAUT.y - .22, 'dedans', a, b); } k.eclat = 2.5;
  bande(k, 'lisse', BLANC, 5.52, HAUT.y - .16, 5.52, HAUT.y + .14); bande(k, 'lisse', BLANC, 5.52, HAUT.y + .14, 5.68, HAUT.y + .14, 'haut'); bande(k, 'lisse', '#9a98a4', 5.52, HAUT.y - .16, 5.7, HAUT.y - .16, 'bas'); bande(k, 'lisse', '#b7b5b8', 5.68, HAUT.y + .14, 5.68, HAUT.y, 'dehors'); bande(k, 'lisse', ORANGE, 5.51, HAUT.y - .05, 5.51, HAUT.y + .03);
  k.eclat = 1.05; for (let i = 0; i < 44; i++) if (i * 7 % 5 < 2) for (const y of [.2, 1.72]) bande(k, 'lumineux', '#ffd99a', FIN + .13, y + (i % 2) * .1, FIN + .13, y + .5 + (i % 2) * .1, 'dehors', (i + .3) / 44 * 3, (i + .7) / 44 * 3); k.eclat = 2.5;
  /* couronne et façade extérieure : voiles de béton, vitrages, lisses de couleur */
  bande(k, 'lisse', BLANC, FIN, SOMMET - .3, FIN, SOMMET + .16); bande(k, 'lisse', BLANC, FIN, SOMMET + .16, FIN + .2, SOMMET + .16, 'haut'); bande(k, 'lisse', '#46608f', FIN + .12, -.9, FIN + .12, SOMMET + .1, 'dehors'); for (const [y, h, c] of [[-.9, 1.2, BLANC2], [1.45, .16, BLANC], [2.65, .16, BLANC], [SOMMET - .22, .38, BLANC], [1.16, .1, CYAN], [2.36, .1, JAUNE]]) bande(k, 'lisse', c, FIN + .19, y, FIN + .19, y + h, 'dehors');
  for (let i = 0; i <= 44; i++) { const q = i / 44 * 3, e = E(q), ry = atan2(-e.dz, e.dx); k.dans(e.bx, 0, 0, ry, 1, () => k.plaque('lisse', BLANC, [[FIN + .1, -.9], [FIN + .62, -.9], [FIN + .5, 1.4], [FIN + .2, SOMMET + .1], [FIN + .1, SOMMET + .1]], .07)); }
  /* flancs du fer à cheval : le profil des gradins, bordé de blanc et d'une vague de couleur */
  for (const q of [0, 3]) { const e = E(q), t = q ? 1 : -1, o = .09 * t, prof = [[3.9, -.9], [3.9, BAS.y + .14], [4.02, BAS.y + .14]]; for (const T of [BAS, HAUT]) for (let i = 0; i < T.n; i++) prof.push([T.r + i * T.dr, T.y + i * T.dy + .16], [T.r + (i + 1) * T.dr, T.y + i * T.dy + .16]); prof.push([FIN + .2, SOMMET + .16], [FIN + .62, -.9]);
    k.dans(e.bx, 0, 0, atan2(-e.dz, e.dx), 1, () => { k.plaque('lisse', BLANC, prof, .16, 0, 0, -o); for (const [i, c] of [[0, CYAN], [1, JAUNE], [2, ORANGE]]) k.plaque('lisse', c, [[4.1 + i * .3, -.05], [4.36 + i * .3, -.05], [6.3 + i * .2, 2.75 - i * .02], [6.3 + i * .2, 3.15 - i * .02]], .02, 0, 0, -t * .182); k.boite('lisse', NUIT, .46, .8, .03, 6.75, 0, -t * .175); k.boite('lisse', BLANC2, .58, .06, .22, 6.75, .82, -t * .2); }); }
  /* escaliers des allées : nez de marche jaunes */
  for (const s of ALLEES.slice(1, -1)) for (const T of [BAS, HAUT]) for (let i = 0; i < T.n; i++) { const q = qDe(s), e = E(q), r = T.r + i * T.dr; k.boite('lisse', JAUNE, .025, .012, .2, e.bx + e.dx * (r + .02), T.y + i * T.dy, e.dz * (r + .02), atan2(-e.dz, e.dx)); k.boite('lisse', '#c5c3c4', T.dr * .5, T.dy * .5, .2, e.bx + e.dx * (r + T.dr * .75), T.y + i * T.dy, e.dz * (r + T.dr * .75), atan2(-e.dz, e.dx)); }
  for (const s of ALLEES.slice(1, -1)) { const q = qDe(s), e = E(q); k.dans(e.bx + e.dx * 5.64, y1 - .03, e.dz * 5.64, atan2(-e.dx, -e.dz), 1, () => { k.boite('lisse', '#171b2c', .34, .52, .03); k.boite('lisse', BLANC, .44, .05, .08, 0, .52, 0); }); }
}
/* Sièges puis public. Le public d'un même bloc porte les mêmes couleurs ; la « ola » fait le tour du stade. */
export function public_(ile, X, Y, Z) {
  const r = hasard(41), sieges = [], assis = [], debout = [], al = allege(), pas = al ? .3 : .215, ks = new Kit(2); ks.varie = 0; ks.add('lisse', new THREE.BoxGeometry(.17, .03, .13), '#ffffff', { y: .06, z: .02 }); ks.add('lisse', new THREE.BoxGeometry(.17, .15, .025), '#ffffff', { y: .12, z: -.05 });
  for (const [t, T] of [[0, BAS], [1, HAUT]]) for (let i = 0; i < T.n; i++) { const R = T.r + (i + .5) * T.dr, y = T.y + i * T.dy; for (let s = .16, n = 0; s < LT - .12; n++) {
    const q = qDe(s), e = E(q), b = ALLEES.findIndex((a, j) => s >= a && s < ALLEES[j + 1]), d = Math.min(...ALLEES.map(a => Math.abs(a - s))); s += pas * (q > 1 && q < 2 ? 1 : 5 / R); if (d < .15) continue;
    const c = TEINTES[Math.max(0, b)], p = { x: X + e.bx + e.dx * R, y: Y + y, z: Z + e.dz * R, ry: atan2(-e.dx, -e.dz) }; sieges.push({ ...p, c: (n >> 1) + i & 2 ? c[0] : c[1] });
    if (r() > (al ? .8 : .74)) continue; const m = r() < .62 ? c[r() < .7 ? 0 : 1] : r.de(['#f2f0ea', JAUNE, ROUGE, BLEU, '#5a5f75', VERT, '#f2f0ea', ORANGE]); (r() < .3 ? debout : assis).push({ ...p, ry: p.ry + r(-.25, .25), y: p.y + .06, s: r(.92, 1.1), maillot: m, phase: -s * .32 + r(-.12, .12), style: r() < .6 ? 0 : 2 });
  } }
  semer(ile, ks.groupe(), sieges, { ombre: false });
  const buste = (k, bras) => { const f = (role, J, g) => { const d = (k.lots.lisse?.p.length || 0) / 3; g(); k.marques.push([d, k.lots.lisse.p.length / 3, role, ...(J || [0, 0, 0, 0])]); }, w = '#ffffff'; f(1, null, () => k.cyl('lisse', w, .052, .07, .17, 6, 0, 0, 0)); f(2, null, () => k.add('lisse', new THREE.SphereGeometry(.062, 7, 5), w, { y: .225, z: .008 })); f(3, null, () => k.add('lisse', new THREE.SphereGeometry(.068, 7, 3, 0, 6.2832, 0, 1.45), w, { y: .235, z: -.008, rx: -.35 })); f(6, null, () => k.add('lisse', new THREE.BoxGeometry(.13, .11, .05), w, { y: .2, z: -.045 }));
    f(4, null, () => k.boite('lisse', w, .13, .05, .1, 0, 0, .07)); for (const s of [-1, 1]) if (bras) f(1, [.15, 0, .35, s > 0 ? 0 : .6], () => tige(k, 'lisse', w, [s * .06, .15, 0], [s * .11, .34, .02], .022, .018, 4)); else f(1, null, () => tige(k, 'lisse', w, [s * .065, .14, 0], [s * .06, .04, .09], .022, .02, 4)); };
  const o = { vitesse: .8, bond: .1, ombre: false }; troupe(ile.groupe, k => buste(k, false), assis, { ...o, graine: 5 }); troupe(ile.groupe, k => buste(k, true), debout, { ...o, graine: 6 }); return sieges.length;
}
/* Toiture : une voile en selle de cheval entre deux mâts */
const MATS = [.36, .62, .87, 1.24, 1.76, 2.13, 2.38, 2.64], RM = 7.2;
export const HM = 9.3;
export function toiture(k, voiles) {
  const M = MATS.map((q, i) => { const e = E(q), c = Math.min(i, MATS.length - 1 - i), h = [7.9, 8.4, 8.9, HM][c]; const pied = P(q, RM - .05, -.9), tete = P(q, RM + .22, h), avant = P(q, 4.85, 5.45 + .1 * c), arriere = P(q, RM + .12, 6.35 + .22 * c); return { q, e, h, pied, tete, avant, arriere }; });
  for (const m of M) { tige(k, 'lisse', BLANC, m.pied, m.tete, .1, .05, 10); k.boule('lumineux', '#ff5a48', .06, ...m.tete, { n: 8 }); tige(k, 'lisse', '#dfe2ea', m.arriere, m.avant, .045, .03, 7); pli(k, 'metal', '#e6e9f2', [m.avant, m.tete], .014, 4); pli(k, 'metal', '#e6e9f2', [P(m.q, 5.9, (m.avant[1] + m.arriere[1]) / 2 + .03), m.tete], .012, 4); pli(k, 'metal', '#e6e9f2', [m.tete, P(m.q, RM + .75, -.8)], .014, 4); k.cyl('lisse', BLANC2, .16, .2, .3, 10, m.pied[0], 0, m.pied[2]); }
  for (let i = 0; i + 1 < M.length; i++) { if (i === 3) continue; const a = M[i], b = M[i + 1], nu = 14, nv = 8, G = [], pt = (u, v, dy = 0) => { const q = mix(a.q, b.q, u), s = sin(PI * u), yb = mix(a.arriere[1], b.arriere[1], u), yh = mix(a.avant[1], b.avant[1], u); return P(q, mix(RM + .1, 4.85, v) + s * (.62 * v * v - .16 * (1 - v)), mix(yb, yh, v) - s * (.5 - .24 * v) + dy); }; for (let v = 0; v <= nv; v++) G.push(Array.from({ length: nu + 1 }, (_, u) => pt(u / nu, v / nv)));
    nappe(voiles, 'tissu', '#f1efe8', G, [0, 1, 0], true); for (const [v, c, w] of [[1, [ORANGE, JAUNE, CYAN][Math.min(i, 6 - i)], .028], [0, BLANC, .024]]) { const l = Array.from({ length: 13 }, (_, u) => pt(u / 12, v)); pli(k, 'lisse', c, l, w, 5); }
    /* projecteurs sous le bord intérieur */
    if (i !== 0 && i !== 6) for (const u of [.2, .4, .6, .8]) { const p = pt(u, .985, -.07), e = E(mix(a.q, b.q, u)); k.dans(p[0], p[1], p[2], atan2(-e.dx, -e.dz), 1, () => { k.boite('lisse', NUIT, .16, .1, .06, 0, -.05, 0, 0, .5); k.eclat = 1.7; k.boite('lumineux', '#fff3cf', .13, .075, .02, 0, -.05, .035, 0, .5); k.eclat = 2.5; }); } }
  /* écran géant entre les deux grands mâts du fond */
  const z = -RM + .15, y = 5.35; for (const s of [-1, 1]) for (const h of [0, 1.9]) tige(k, 'lisse', '#dfe2ea', [s * 1.44, y + .2 + h, z - .05], [s * .9, y + .2 + h, z], .05, .05, 6); k.boite('lisse', NUIT, 3.5, 2.24, .2, 0, y - .02, z); k.boite('lisse', BLANC, 3.66, .1, .3, 0, y - .1, z); k.boite('lisse', BLANC, 3.66, .1, .3, 0, y + 2.2, z); for (const s of [-1, 1]) k.boite('lisse', BLANC, .1, 2.3, .3, s * 1.8, y - .06, z); for (const s of [-1.2, -.4, .4, 1.2]) tige(k, 'metal', GRIS, [s, y - .1, z], [s, 4, z - .1], .03, .03, 5);
  return { ecran: [0, y + 1.1, z + .11, 3.36, 2.08] };
}
/* Écran : deux vues qui se relaient, chronomètre puis score avec un ballon ; chiffres à segments, aucun mot */
export function ecran(parent, X, Y, Z, l, h) {
  const m = new THREE.ShaderMaterial({ uniforms: { uT: U.t, r: { value: l / h } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT,r;varying vec2 v;
float bo(vec2 p,vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}
float seg(vec2 p,int n){float d=9.;int m=n==0?63:n==1?6:n==2?91:n==3?79:n==4?102:n==5?109:n==6?125:n==7?7:n==8?127:111;float w=.055;p.x-=p.y*.12;
 if((m&1)!=0)d=min(d,bo(p-vec2(0.,.4),vec2(.17,w)));if((m&2)!=0)d=min(d,bo(p-vec2(.2,.2),vec2(w,.17)));if((m&4)!=0)d=min(d,bo(p-vec2(.2,-.2),vec2(w,.17)));if((m&8)!=0)d=min(d,bo(p-vec2(0.,-.4),vec2(.17,w)));if((m&16)!=0)d=min(d,bo(p-vec2(-.2,-.2),vec2(w,.17)));if((m&32)!=0)d=min(d,bo(p-vec2(-.2,.2),vec2(w,.17)));if((m&64)!=0)d=min(d,bo(p,vec2(.17,w)));return d;}
float ball(vec2 p,out float pent){float d=length(p)-.36;pent=9.;for(int i=0;i<6;i++){float a=float(i)*1.2566+.3141;vec2 c=i==5?vec2(0.):vec2(cos(a),sin(a))*.33;vec2 q=p-c;float b=-1.;for(int j=0;j<5;j++){float e=float(j)*1.2566-1.5708+(i==5?3.1416:0.);b=max(b,dot(q,vec2(cos(e),sin(e)))-.1);}pent=min(pent,b);}return d;}
void main(){vec2 p=(v-.5)*vec2(r,1.)*2.;float aa=fwidth(p.y)*1.2,tt=mod(uT,14.),vue=step(7.,tt),f;vec3 c=mix(vec3(.02,.05,.20),vec3(.03,.16,.42),v.y);float ra=step(.5,fract((p.x+p.y*.6)*1.4-uT*.12));c+=ra*vec3(.0,.03,.07);
#define ON(d,k) c=mix(c,k,smoothstep(aa,-aa,d))
if(vue<.5){float s=min(tt*1.65,9.87);int n1=int(s),n2=int(fract(s)*10.),n3=int(fract(s*10.)*10.);vec3 j=vec3(1.,.80,.16);ON(seg((p-vec2(-.78,.14))/1.15,n1),j);ON(bo(p-vec2(-.36,-.30),vec2(.055)),j);ON(seg((p-vec2(.08,.14))/1.15,n2),j);ON(seg((p-vec2(.80,.14))/1.15,n3),j);float av=min(tt*1.65/9.87,1.);for(int i=0;i<3;i++){float y=-.56-.13*float(i),a=av*(1.-.05*float(i));ON(bo(p-vec2(0.,y),vec2(1.36,.012)),vec3(.5,.6,.8));ON(length(p-vec2(-1.36+2.72*a,y))-.055,i==0?vec3(1.,.35,.2):i==1?vec3(.2,.85,1.):vec3(.6,1.,.3));}}
else{ON(bo(p-vec2(-1.02,0.),vec2(.44,.72)),vec3(.95,.28,.16));ON(bo(p-vec2(1.02,0.),vec2(.44,.72)),vec3(.05,.55,.9));vec3 b=vec3(.98);ON(seg((p-vec2(-1.02,0.))/1.2,3),b);ON(seg((p-vec2(1.02,0.))/1.2,2),b);float a=uT*.7;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p-vec2(0.,.06*abs(sin(uT*3.))));float pe,d=ball(q,pe);ON(d,vec3(.95));if(d<0.)ON(max(pe,d+.02),vec3(.06,.07,.16));}
vec2 g=fract(v*vec2(r,1.)*46.)-.5;c*=.93+.14*(1.-dot(g,g)*2.);float k=smoothstep(0.,.25,tt)*smoothstep(7.,6.8,tt)+smoothstep(7.,7.25,tt)*smoothstep(14.,13.8,tt);gl_FragColor=vec4(c*(.25+.75*k)*1.12,1.);}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(l, h), m); o.position.set(X, Y, Z); o.name = 'ecran'; o.userData.vif = true; parent.add(o); return o;
}
