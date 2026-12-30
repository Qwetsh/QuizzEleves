/* LA MER DES RÉCITS : une seule nappe qui suit le rivage, dessinée comme sur les miniatures : écailles de vagues cernées d'or, liseré d'écume ; elle déborde devant en rideau d'eau. */
import { cascade, enrichir } from '../../socle/index.js';
import { respire } from '../../socle/respire.js';
import { THREE, TAU, sin, hypot, max, round, coul, allege } from './base.js';
import { rive, NIVEAU } from './plan.js';
export async function mer(ile) {
  const al = allege(), NR = al ? 24 : 30, NA = al ? 110 : 150, B = [], P = [], V = [], ID = new Int32Array((NR + 1) * (NA + 1)).fill(-1), I = [], X0 = 7.5, Z0 = 10; // en éventail depuis le milieu de la mer
  for (let j = 0; j <= NA; j++) { const a = j / NA * TAU, dx = Math.cos(a), dz = sin(a); let r = 0; while (r < 12 && rive(X0 + dx * r, Z0 + dz * r) < .8 && ile.dedans(X0 + dx * r, Z0 + dz * r) > .0) r += .05; const s = ile.dedans(X0 + dx * r, Z0 + dz * r) <= .001; B.push([dx, dz, r + (s ? .05 : 0), s ? 1 : 0]); }
  for (let i = 0; i <= NR; i++) { await respire(); for (let j = 0; j <= NA; j++) { const [dx, dz, r, s] = B[j], q = (i / NR) ** .8 * r, x = X0 + dx * q, z = Z0 + dz * q; ID[i * (NA + 1) + j] = P.length / 3; P.push(x, NIVEAU, z); V.push(NIVEAU - ile.hauteur(x, z), -rive(x, z), i === NR && s ? 1 : 0); } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(200) < 0) { g.setIndex(I.map((_, i) => I[i - i % 3 + (2 - i % 3)])); g.computeVertexNormals(); }
  const m = enrichir(new THREE.MeshStandardMaterial({ roughness: .16, transparent: true }), { cle: 'le-mer', uniforms: { cE: { value: coul('#1c8fc4') }, cF: { value: coul('#15338f') }, cC: { value: coul('#5fdcd0') }, cB: { value: coul('#fffbea') }, cO: { value: coul('#ffc64a') } }, teteV: 'attribute vec3 aM;varying vec3 vM;', tete: 'varying vec3 vM;uniform vec3 cE,cF,cC,cB,cO;',
    sommet: '{float w=smoothstep(.1,.9,aM.x)*(1.-aM.z);transformed.y+=w*(.035*sin(position.x*.9+uT*1.1)+.03*sin(position.z*1.2-uT*.9+position.x*.4));vM=aM;}',
    couleur: `{vec2 q=vLoc.xz;float px=length(fwidth(q)),pr=max(vM.x,0.),d=vM.y,a=fb3(vec3(q*.5+vec2(uT*.05,uT*.03),uT*.08)),b=fb3(vec3(q*1.9+a*1.5,uT*.22));
vec3 c=mix(cC,cE,smoothstep(.02,.4,pr));c=mix(c,cF,smoothstep(.3,.9,pr)*(.5+.5*a));c*=.84+.36*b;gH=.8*b+.5*a;
vec2 u=vec2(q.x*1.25+.14*sin(uT*.5),q.y*2.3+.1*sin(uT*.6+q.x*.8));float li=0.,vu=0.;for(int k=2;k>=0;k--){float r=floor(u.y)+float(k)-1.;vec2 w=vec2(fract(u.x+.5*mod(r,2.))-.5,(u.y-r)*.5);float e=length(w*vec2(1.,1.1));if(e<.56&&w.y>-.02){li=0.;for(int n=0;n<3;n++)li=max(li,(1.-smoothstep(.012,.026+px*1.4,abs(e-(.53-float(n)*.17))))*(n==0?1.:.5));vu=e;}}
float zo=smoothstep(.75,1.5,d)*(1.-smoothstep(.03,.09,px));c=mix(c,mix(c*1.5,cO,.55),li*zo*.72);c*=mix(1.,.86+.3*vu,zo);
float dd=d+.14*(b-.5)-.05*sin(uT*.9+a*7.),l=0.;for(int i=0;i<3;i++){float f=float(i),e=.22+f*.24;l=max(l,(1.-smoothstep(.022,.034+px*1.3,abs(dd-e)))*(.8-.22*f));}
float ri=1.-smoothstep(.05,.13+px,pr+.12*(b-.5)),e=max(l*.8,ri);diffuseColor.rgb=mix(c,cB,e);diffuseColor.a=mix(mix(.35,.97,1.-exp(-pr*4.6)),.96,e)*smoothstep(-.03,.02,vM.x);gR=.5*e;}`,
    normale: 'normal=bosse(-vViewPosition,normal,gH,.05,faceDirection);', emission: '{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*.1+vec3(.3,.26,.55)*fr*.3;}' });
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.name = 'eau'; o.renderOrder = 2; ile.groupe.add(o);
  await respire(); const N = 240, mouille = i => { const p = ile.bord(i / N * TAU); return rive(p.x, p.z) < -.35; }, L = []; for (let i = 0; i <= N; i++) if (mouille(i)) L.push(ile.bord(i / N * TAU)); const n = max(1, round(L.length / 20));
  for (let i = 0; i < n; i++) { await respire(); const a = L[round(i / n * (L.length - 1))], b = L[round((i + 1) / n * (L.length - 1))], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; let dx = b.z - a.z, dz = a.x - b.x; if (dx * x + dz * z < 0) { dx = -dx; dz = -dz; } const w = hypot(dx, dz); cascade(ile.groupe, { x: x - dx / w * .1, y: NIVEAU + .02, z: z - dz / w * .1, dx, dz, largeur: w * 1.18, hauteur: 7.6 + 1.4 * sin(i * 2.1), couleur: '#2b8fd0', fond: '#1a3fa0', ecume: '#fffdf0', graine: i + 2, brume: i % 2 === 0, jet: .8 }); }
}
