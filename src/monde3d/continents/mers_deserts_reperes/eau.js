/* L'EAU ET LA LUMIÈRE DE L'OCÉAN. Deux programmes seulement :
   matEau()   nappes (mer, bief, mare, lac salé) et faces du bloc d'océan. aP = [profondeur, sorte, voile, houle] ; sorte 0 nappe, 1 face coupée (profondeur 0..1), 2 eau très salée
   matFond()  le fond lumineux de l'océan : la lumière du jour y descend et s'éteint, rais qui dansent près de la surface, neige marine plus bas */
import { THREE, coul, enrichir, borne, lisse, mix } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
import { T } from './communs.js';
const M = memoire({}), c = v => ({ value: coul(v) });
export const matEau = () => M.e ||= enrichir(new THREE.MeshStandardMaterial({ roughness: .24, transparent: true, depthWrite: false, side: THREE.DoubleSide }), {
  cle: 'mdr-eau', uniforms: { cA: c('#8ff5e2'), cB: c('#12b3bd'), cC: c('#0a64a0'), cD: c('#0a2a72'), cE: c(T.ecume), cS: c('#a9ece4') }, teteV: 'attribute vec4 aP;varying vec4 vP;',
  sommet: 'vP=aP;if(aP.w>0.){float a=position.x,b=position.z;transformed.y+=aP.w*(.5*sin(a*1.25+b*.5+uT*.9)+.32*sin(b*2.1-a*.8-uT*1.15)+.18*sin(a*3.3+b*1.4+uT*1.7));}',
  tete: 'varying vec4 vP;uniform vec3 cA,cB,cC,cD,cE,cS;',
  couleur: `{float fa=step(.5,vP.y)*step(vP.y,1.5),se=step(1.5,vP.y);
if(fa>.5){float d=vP.x,a=vn3(vec3(vLoc.x*1.7+vLoc.z,vLoc.y*2.-uT*.1,uT*.2));vec3 k=mix(cA,cB,smoothstep(0.,.16,d));k=mix(k,cC,smoothstep(.12,.42,d));k=mix(k,cD,smoothstep(.36,.7,d));float e=1.-smoothstep(.0,.022+.012*a,d);diffuseColor.rgb=mix(k,cE,e);diffuseColor.a=max(mix(.1,.2,smoothstep(0.,.6,d))*vP.z,e*.9);gR=.3;gH=0.;}
else{vec2 q=vLoc.xz;float a=fb3(vec3(q*1.1+uT*vec2(.07,.04),uT*.1)),b=fb3(vec3(q*2.9-uT*vec2(.05,.09),uT*.2)),d=vP.x+.22*(a-.5)*smoothstep(.1,.5,vP.x);vec3 k=mix(cA,cB,smoothstep(.03,.3,d));k=mix(k,cC,smoothstep(.32,1.1,d));k=mix(k,cD,.75*smoothstep(.95,1.75,d));k=mix(k,mix(cS,cB,.35*smoothstep(.1,.6,d)),se);
float n1=abs(vn3(vec3(q*2.4+uT*.12,uT*.35))-.5),n2=abs(vn3(vec3(q*3.1-uT*.1,uT*.3+9.))-.5),ca=pow(1.-min(1.,2.6*min(n1,n2)),7.),r=(1.-smoothstep(.02,.1,vP.x+.08*(b-.5)))*.8*(1.-.5*se)*smoothstep(-.07,.0,vP.x);
diffuseColor.rgb=mix(k+.1*ca,cE,r);diffuseColor.a=max(mix(.45,.9,smoothstep(.02,.6,d))*vP.z+.1*ca,r)*smoothstep(-.06,-.01,vP.x);gH=a+.5*b;gR=.4*r;}}`,
  normale: 'normal=bosse(-vViewPosition,normal,gH,.035,faceDirection);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*(.1+.25*step(.5,vP.y)*step(vP.y,1.5));',
});
export const matFond = () => M.f ||= enrichir(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), {
  cle: 'mdr-fond', couleur: `{vec3 p=vLoc;float h=clamp(p.y/7.4,0.,1.),x=p.x+(7.4-p.y)*.32,j=smoothstep(.42,1.,h);
float r=vn3(vec3(x*1.5,uT*.12,p.z*.4))*.6+vn3(vec3(x*3.7,uT*.2+4.,1.))*.4;r=pow(smoothstep(.42,.86,r),1.5);diffuseColor.rgb+=vec3(.34,.62,.55)*r*j*j*.75;
float a=vn3(vec3(p.x*1.1+uT*.05,p.y*1.6,uT*.08+p.z));diffuseColor.rgb*=.86+.28*a;
vec3 q=vec3(p.x*7.,p.y*7.+uT*.35,p.z*7.);float s=smoothstep(.93,.99,h31(floor(q)))*(1.-smoothstep(.1,.32,length(fract(q)-.5)));diffuseColor.rgb+=vec3(.35,.5,.6)*s*(1.-j)*.3;}`
});
/* Couleur de l'eau à la profondeur d (0 surface, 1 fond de la fosse). 200 m → d ≈ .32 ; 1 000 m → d ≈ .53 : au-delà, plus aucune lumière du jour */
const ECH = [[0, '#7df3e2'], [.1, '#36d6d3'], [.22, '#169fc9'], [.32, '#0f74b4'], [.43, '#0f5aa6'], [.53, '#10479a'], [.7, '#0f367f'], [1, '#0b2560']].map(([d, v]) => [d, coul(v)]);
export function bleu(d, C = new THREE.Color()) { let i = 0; while (i < ECH.length - 2 && ECH[i + 1][0] < d) i++; const [a, A] = ECH[i], [b, B] = ECH[i + 1]; return C.copy(A).lerp(B, borne((d - a) / (b - a))); }
/* Ce qu'il reste de lumière à la profondeur d : le rouge s'éteint le premier, le bleu en dernier. Un peu de clarté gardée tout en bas, pour que l'on voie. */
export const jour = d => [mix(1, .27, lisse(.02, .46, d)), mix(1, .36, lisse(.08, .62, d)), mix(1, .66, lisse(.15, .7, d))];
/* Assombrit les couleurs d'un Kit selon la hauteur y de chaque point (repère du bloc) ; ce qui est lumineux reste tel quel */
export function eteindre(k, H, Y0 = 0, force = 1) { const f = new THREE.Color(); for (const [n, L] of Object.entries(k.lots)) { if (n === 'lumineux') continue; for (let i = 0; i < L.p.length; i += 3) { const d = borne(1 - (L.p[i + 1] + Y0) / H) * force; if (d <= 0) continue; const [r, g, b] = jour(d); bleu(d, f); const w = .1 * lisse(.05, .5, d); L.c[i] = L.c[i] * r + f.r * w; L.c[i + 1] = L.c[i + 1] * g + f.g * w; L.c[i + 2] = L.c[i + 2] * b + f.b * w; } } return k; }
/* Nappe d'eau découpée par le terrain : on garde ce qui est plus bas que le niveau y. dans(x, z) > 0 limite l'étendue. */
export function nappeEau(ile, { x0, x1, z0, z1, y, dans = () => 1, sorte = 0, voile = 1, houle = 0, pas = .18, sol = ile.hauteur }) {
  const nx = Math.ceil((x1 - x0) / pas), nz = Math.ceil((z1 - z0) / pas), P = [], A = [], I = [], S = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * pas, z = z0 + j * pas, b = ile.dedans(x, z), e = b < -.06 ? -1 : Math.max(-1, Math.min(b > .002 ? y - sol(x, z) : 1, (b + .012) * 30, dans(x, z) * 2)); S.push(e > -.06); P.push(x, y, z); A.push(e, sorte, voile, houle); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, m = k + nx + 1; if (S[k] || S[k + 1] || S[m] || S[m + 1]) I.push(k, m, k + 1, k + 1, m, m + 1); } return maillageEau(P, A, I);
}
export function maillageEau(P, A, I, ordre = 2) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); const o = new THREE.Mesh(g, matEau()); o.receiveShadow = true; o.renderOrder = ordre; o.name = 'eau'; o.userData.vif = true; return o; }
/* Petites eaux à bords droits (rigole, puits, marais salants) réunies en un seul maillage. d : profondeur vue, sorte 0 douce ou de mer, 2 très salée */
export class Eaux { constructor() { this.P = []; this.A = []; this.I = []; } poly(k, L, d = .4, sorte = 0, voile = 1) { const b = this.P.length / 3; for (const p of L) { this.P.push(...k.monde(...p)); this.A.push(d, sorte, voile, 0); } for (let i = 1; i + 1 < L.length; i++) this.I.push(b, b + i, b + i + 1); return this; } rect(k, x, y, z, l, p, d, s, v) { return this.poly(k, [[x - l / 2, y, z + p / 2], [x + l / 2, y, z + p / 2], [x + l / 2, y, z - p / 2], [x - l / 2, y, z - p / 2]], d, s, v); } maille() { return maillageEau(this.P, this.A, this.I); } }
/* Lumière des projecteurs et du phare : couleurs qui s'ajoutent, sans programme propre */
export const matRai = () => M.r ||= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
