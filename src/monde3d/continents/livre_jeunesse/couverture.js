/* LA COURTEPOINTE : tout le sol de l'île est un patchwork de tissus à pois, à rayures, à carreaux et à fleurs, piqué au fil blanc ; il laisse passer la route entre deux biais de satin, déborde de la falaise et finit en pompons.
   LA MER DE SATIN : un drap bleu tendu au milieu du devant, dont les plis roulent comme des vagues et qui retombe en cascade de tissu.
   L'ÉDREDON DE L'OGRE : un second patchwork, rouge et or, posé sur le dormeur, et qui se soulève quand il respire. */
import { enrichir } from '../../socle/index.js';
import { respire } from '../../socle/respire.js';
import { THREE, J, TAS, TAU, PI, sin, cos, abs, max, min, hypot, mix, lisse, hasard, hach, coul, allege, nappe, pompon, rev } from './base.js';
import { zRoute, rive, NIVEAU, bosse, demi, poids, AXE, G0, G1 } from './plan.js';
const SOL = ['#63c06a', '#97d55c', '#35b088', '#b9de5e', '#4fc4a6', '#ff9cc0', '#ffd25e', '#74bdf2'], LIT = ['#ee4a55', '#ff8a5a', '#ffc64f', '#d84a8c', '#fff0d2', '#fb86a4', '#a85cc4', '#ff6a45'];
/* Tissu piqué : aQ.xy = place dans le patchwork (un carreau = 1), aQ.z = part du souffle */
const drap = (P, graine) => enrichir(new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide }), { cle: 'lj-drap', uniforms: { cP: { value: P.map(c => coul(c).clone()) }, uG: { value: graine } }, teteV: 'attribute vec3 aQ;varying vec2 vQ;', sommet: 'vQ=aQ.xy;transformed.y+=aQ.z*.16*sin(uT*.9);', tete: 'varying vec2 vQ;uniform vec3 cP[8];uniform float uG;',
  couleur: `{vec2 g=vQ,c=floor(g),f=fract(g);float E=1.;if(h21(c+uG)<.34){g*=2.;c=floor(g)+61.;f=fract(g);E=.5;}
float px=length(fwidth(vQ))/E,q=h21(c*1.7+uG+3.),m=h21(c*2.3+uG+9.),n=E<.9?3.:5.,A=1.-smoothstep(.1,.45,px*n),w=0.,s;vec3 a=cP[int(min(q*8.,7.))],b=mix(a,vec3(1.,.96,.88),.5);if(h21(c+uG+21.)<.3)b=mix(cP[int(min(fract(q*8.+.4)*8.,7.))],vec3(1.),.25);
if(m<.2)w=0.;else if(m<.44){vec2 d=fract(f*n+vec2(.5*mod(floor(f.y*n),2.),0.))-.5;w=1.-smoothstep(.2,.23+px*n,length(d));w=mix(.16,w,A);}
else if(m<.6){s=abs(fract((m<.52?f.x:f.x+f.y)*n)-.5);w=mix(.5,smoothstep(.24-px*n,.26+px*n,s),A);}
else if(m<.8){vec2 z=smoothstep(vec2(.24-px*n),vec2(.26+px*n),abs(fract(f*n)-.5));w=mix(.5,.5*(z.x+z.y),A);}
else{vec2 d=fract(f*(E<.9?1.:2.))-.5;float r=length(d),t=atan(d.y,d.x);w=(1.-smoothstep(0.,.02+px*2.,r-.24-.08*cos(t*5.+c.x)))*smoothstep(.07,.09+px*2.,r);}
vec2 e=min(f,1.-f)*E;float bd=min(e.x,e.y),pu=1.-pow(1.-min(1.,bd/.2),2.5),l=(1.-smoothstep(.008,.014+px*E,abs(bd-.05)))*step(.38,fract((e.x<e.y?f.y:f.x)*E*13.))*(1.-smoothstep(.02,.05,px*E));
diffuseColor.rgb=mix(a,b,w)*mix(.66,1.,smoothstep(0.,.035+px*E,bd))*(.88+.14*pu);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.95,.86),l*.9);diffuseColor.rgb*=.93+.12*vn3(vec3(vLoc.xz*2.1,3.));gH=pu*.9+.05*vn3(vec3(vQ*46.,1.))*A;}`, normale: 'normal=bosse(-vViewPosition,normal,gH,.13,faceDirection);' });
const maillage = (P, Q, I, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.name = 'drap'; return o; };
const grille = (nu, nv) => { const I = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } return I; };
const T = 2.05, RY = .16, cr = cos(RY), sr = sin(RY), place = (x, z) => [(x * cr + z * sr) / T, (z * cr - x * sr) / T]; // carreaux de deux mètres, un peu de biais
export const LARG = 1.17;
export async function courtepointe(ile, k) {
  const al = allege(), H = ile.hauteur, G = ile.groupe, m = drap(SOL, 4), NX = al ? 110 : 180, NZ = al ? 26 : 44;
  const bout = (x, s) => { let a = zRoute(x), b = s * 17; for (let i = 0; i < 22; i++) { const c = (a + b) / 2; ile.dedans(x, c) > 0 ? a = c : b = c; } return a; };
  for (const s of DEUXC) { await respire(); let x0 = 0, x1 = 0; while (x0 > -22 && s * (bout(x0, s) - zRoute(x0)) > LARG + .1) x0 -= .1; while (x1 < 22 && s * (bout(x1, s) - zRoute(x1)) > LARG + .1) x1 += .1; const P = [], Q = [];
    for (let i = 0; i <= NX; i++) { if (!(i & 15)) await respire(); const x = mix(x0, x1, i / NX), a = zRoute(x) + s * LARG, b = bout(x, s); for (let j = 0; j <= NZ; j++) { const z = mix(a, b, s > 0 ? j / NZ : 1 - j / NZ); P.push(x, H(x, z) + .04, z); Q.push(...place(x, z), 0); } } G.add(maillage(P, Q, grille(NX, NZ), m)); }
  /* le biais de satin de part et d'autre de la route */
  for (const s of DEUXC) for (let i = 0; i < 14; i++) k.fins.add('lisse', nappe((u, v) => { const x = mix(-20.7, 20.7, (i + u) / 14), a = v * PI, z = zRoute(x) + s * (LARG + .02) + cos(a) * .13; return [x, max(H(x, z), H(x, zRoute(x) + s * LARG)) + .01 + sin(a) * .085, z]; }, al ? 5 : 11, 4, false), i % 2 ? '#ff9cc0' : '#ffb6d2');
  /* le tombant, ses plis et ses pompons ; devant la mer, le satin bleu tombe plus bas */
  await respire(); const N = al ? 260 : 500, V = 10, P = [], Q = [], I = [], f = k.fins; const L = Array.from({ length: N + 1 }, (_, i) => { const a = i / N * TAU, p = ile.bord(a), n = [cos(a) / 22, sin(a) / 14], l = hypot(...n); return { x: p.x, z: p.z, y: p.y, nx: n[0] / l, nz: n[1] / l, mer: 1 - lisse(-.5, .1, rive(p.x, p.z)), a }; }); let parc = 0; for (let i = 0; i <= N; i++) { if (i) parc += hypot(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z); L[i].s = parc; }
  const long = p => 1.55 + .22 * sin(p.a * 9 + 1) + .12 * sin(p.a * 31), pt = (p, v, h) => { const c = v / .36, a = min(1, c) * PI / 2, w = max(0, v - .36) / .64, o = -.12 + 1.36 * sin(a) + .2 * w * (.6 + sin(p.s * 2.3 + .7 * sin(p.a * 7))), y = .06 - .55 * (1 - cos(a)) - h * w; return [p.x + p.nx * o, p.y + y, p.z + p.nz * o]; };
  for (let i = 0; i <= N; i++) for (let j = 0; j <= V; j++) { const p = L[i], v = j / V, h = long(p) * (1 - .96 * p.mer); P.push(...pt(p, v, h)); Q.push(...place(p.x + p.nx * h * v, p.z + p.nz * h * v), 0); if (i < N && j < V && L[i].mer < .5) { const a = i * (V + 1) + j, b = a + V + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } } G.add(maillage(P, Q, I, m));
  let d = 0; for (const p of L) { if (p.s < d || p.mer > .4) continue; d = p.s + (al ? .8 : .52); const q = pt(p, 1, long(p) * (1 - .96 * p.mer)); pompon(f, TAS[Math.round(p.s * 2) % 6], .15, q[0], q[1] - .1, q[2], Math.round(p.s)); }
  await respire(); mer(ile, L);
}
const DEUXC = [-1, 1];
/* --- Le satin --- */
function mer(ile, L) {
  const al = allege(), NR = al ? 44 : 64, NA = al ? 90 : 136, P = [], M = [], I = [], ID = new Map(), x0 = -7.2, x1 = 10.2, z0 = 5, z1 = 16;
  const bz = Array.from({ length: NA + 1 }, (_, i) => { const x = mix(x0, x1, i / NA); let a = 4, b = 17; for (let q = 0; q < 20; q++) { const c = (a + b) / 2; ile.dedans(x, c) > 0 ? a = c : b = c; } return a + .1; });
  for (let i = 0; i <= NA; i++) for (let j = 0; j <= NR; j++) { const x = mix(x0, x1, i / NA), z = mix(z0, bz[i], j / NR), d = rive(x, z); if (d > .5) continue; ID.set(i * 999 + j, P.length / 3); P.push(x, NIVEAU, z); M.push(-d, j / NR, 0); }
  for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) { const q = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => ID.get((i + a) * 999 + j + b)); if (q.every(v => v !== undefined)) I.push(q[0], q[1], q[2], q[1], q[3], q[2]); }
  const tomb = P.length / 3, T2 = L.filter(p => p.mer > .02), V = 16; T2.forEach((p, i) => { for (let j = 0; j <= V; j++) { const v = j / V, h = (3.6 + .5 * sin(p.a * 23) + .3 * sin(p.a * 51)) * p.mer ** .6, a = min(1, v / .3) * PI / 2, w = max(0, v - .3) / .7, o = 1.3 * sin(a) + .25 * w; P.push(p.x + p.nx * o, NIVEAU - .5 * (1 - cos(a)) - h * w, p.z + p.nz * o); M.push(1.5, 1, .001 + max(0, v - .22) / .78); if (i < T2.length - 1 && j < V) { const a = tomb + i * (V + 1) + j, b = a + V + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = enrichir(new THREE.MeshStandardMaterial({ roughness: .34, side: THREE.DoubleSide }), { cle: 'lj-satin', uniforms: { cA: { value: coul('#2f8fe6').clone() }, cB: { value: coul('#86d4ff').clone() } }, teteV: 'attribute vec3 aM;varying vec3 vM;', tete: 'varying vec3 vM;uniform vec3 cA,cB;',
    sommet: '{vM=aM;float w=smoothstep(.0,.8,aM.x)*step(aM.z,0.);transformed.y+=w*(.06*sin(position.z*1.9-uT*1.1+position.x*.35)+.035*sin(position.x*1.3+uT*.8+position.z*.6));if(aM.z>0.){float o=sin(position.x*3.1+sin(position.x*.9+uT*.7)*1.2);transformed.z+=aM.z*(.16*o);transformed.y+=.04*aM.z*sin(uT*1.3+position.x);}}',
    couleur: `{vec2 q=vLoc.xz;float px=length(fwidth(q)),d=vM.x,v=vM.z,a=vn3(vec3(q*.55,uT*.12)),h;if(v>0.){float o=vLoc.x*3.1+sin(vLoc.x*.9+uT*.7)*1.2;h=.5+.5*sin(o)+.22*sin(vLoc.x*8.3+v*2.);gH=h*.9;diffuseColor.rgb=mix(cA*.62,cB,.12+.7*h*(1.-.35*v));float de=abs(v-.965+.02*sin(vLoc.x*14.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),1.-smoothstep(.012,.02,de));}
else{h=.5+.5*sin(q.y*1.9-uT*1.1+q.x*.35+a*2.4);float h2=.5+.5*sin(q.y*4.3+q.x*1.1-uT*.7+a*5.);gH=h*.8+.3*h2;diffuseColor.rgb=mix(cA*.8,cB,.1+.5*h*h+.22*h2);
float u=fract(d*1.35-.0+.06*sin(uT*.8)),l=(1.-smoothstep(.02,.035+px*1.4,abs(u-.5)))*step(d,1.7)*step(.36,fract((q.x+q.y*.6)*2.1));float fe=.1+.07*abs(sin((q.x*1.0+q.y*.8)*4.2)),dn=d*min(1.,.75*px/max(length(vec2(dFdx(d),dFdy(d))),1e-5));l=max(l*.8*step(0.,d),(1.-smoothstep(fe,fe+.02+px,dn))*smoothstep(-.1-px,-.06,dn));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.99,.97),l);}gR=.2*(1.-h);}`,
    normale: 'normal=bosse(-vViewPosition,normal,gH,.09,faceDirection);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.07;' });
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.name = 'satin'; ile.groupe.add(o);
}
export const vague = (x, z, t) => NIVEAU + .06 * sin(z * 1.9 - t * 1.1 + x * .35) + .035 * sin(x * 1.3 + t * .8 + z * .6);
/* --- L'édredon : posé sur la bosse du dormeur, déborde d'un mètre sur le matelas ; revers de drap blanc du côté du menton --- */
export function edredon(ile, k) {
  const al = allege(), NX = al ? 46 : 78, NZ = al ? 34 : 60, P = [], Q = [], sol = .2, h = (x, z) => sol + bosse(x, z) + .05 * sin(x * 3.1 + z * .8) * lisse(.1, 1.2, bosse(x, z)) * lisse(3.4, 1.5, bosse(x, z)) + .03;
  for (let i = 0; i <= NX; i++) { const x = mix(G0, G1, i / NX), r = demi(x) + .75 + .14 * sin(x * 2.2), S = []; let s = 0, pz = 0, py = 0; for (let j = 0; j <= NZ; j++) { const v = 2 * j / NZ - 1, z = AXE + r * (abs(v) < .82 ? sin(v / .82 * PI / 2) * demi(x) / r * 1.002 : Math.sign(v) * mix(demi(x) / r, 1, (abs(v) - .82) / .18)), y = h(x, z) + (abs(v) > .97 ? -.02 : 0); if (j) s += hypot(z - pz, y - py); pz = z; py = y; S.push([z, y, s]); } const mi = S[NZ / 2][2]; for (const [z, y, q] of S) { P.push(x, y, z); Q.push(x / 1.72 + .3, (q - mi) / 1.72 + .5, poids(x, z)); } }
  const o = maillage(P, Q, grille(NX, NZ), drap(LIT, 11)); o.castShadow = true; ile.groupe.add(o);
  /* ourlet de satin doré tout autour, revers blanc à festons */
  const f = k.fins, bz = (x, s) => { const z = AXE + s * (demi(x) + .75 + .14 * sin(x * 2.2)); return [x, h(x, z), z]; }; for (const s of DEUXC) for (let i = 0; i < 40; i++) { const a = bz(mix(G0, G1, i / 40), s), b = bz(mix(G0, G1, (i + 1) / 40), s); f.tube('lisse', i % 2 ? J.or : '#ffd878', [a, b], .1, 1, 6); }
  const bx = s => { const z = AXE + s * (demi(G1) + .7); return [G1, h(G1, z), z]; }; for (let i = 0; i < 24; i++) f.tube('lisse', i % 2 ? J.or : '#ffd878', [bx(-1 + i / 12), bx(-1 + (i + 1) / 12)], .1, 1, 6);
  k.add('tissu', nappe((u, v) => { const a = (2 * v - 1) * 1.02, x = G0 - .25 + 1.35 * u + .1 * sin(v * 50) * u, r = demi(G0), z = AXE + sin(a * PI / 2) * r; return [x, h(x, z) + .09 + .1 * sin(u * PI), z]; }, 6, al ? 40 : 80, true), J.blanc);
  k.add('tissu', nappe((u, v) => { const a = (2 * v - 1) * 1.02, x = G0 + 1.1 + .1 * sin(v * 50) + .24 * u + .1 * abs(sin(v * 26)) * u, r = demi(G0), z = AXE + sin(a * PI / 2) * r * 1.0; return [x, h(x, z) + .09 - .03 * u, z]; }, 2, al ? 60 : 130, true), '#ffc4d8');
}
