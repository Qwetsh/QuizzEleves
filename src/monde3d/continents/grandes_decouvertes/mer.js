/* LA MER OCÉANE : celle de « Romans d'aventures », teinte au bleu marine des portulans ; elle suit le rivage du plan, se grave de lignes de côte couleur parchemin et déborde de l'île en rideaux d'eau. */
import { cascade, enrichir } from '../../socle/index.js';
import { respire } from '../../socle/respire.js';
import { THREE, TAU, sin, hypot, max, round, coul, allege } from './base.js';
import { rive, NIVEAU } from './plan.js';
export const houle = (x, z, t) => .035 * sin(x * .9 + t * 1.1) + .03 * sin(z * 1.2 - t * .9 + x * .4);
export async function mer(ile) {
  const al = allege(), NR = al ? 50 : 94, NA = al ? 170 : 310, B = [], P = [], V = [], ID = new Int32Array((NR + 1) * (NA + 1)).fill(-1), I = [], D = [];
  for (let j = 0; j <= NA; j++) B.push(ile.bord(j / NA * TAU));
  for (let i = 0; i <= NR; i++) { await respire(); for (let j = 0; j <= NA; j++) { const t = (i / NR) ** .85 * (i === NR ? 1.004 : 1), x = B[j].x * t, z = B[j].z * t, d = rive(x, z), k = i * (NA + 1) + j; D[k] = d; if (d > .9) continue; ID[k] = P.length / 3; P.push(x, NIVEAU, z); V.push(NIVEAU - ile.hauteur(x, z), -d, i === NR ? 1 : 0); } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, q = [a, a + 1, a + NA + 1, a + NA + 2].map(k => ID[k]); if (q[0] >= 0 && q[1] >= 0 && q[2] >= 0) I.push(q[0], q[1], q[2]); if (q[1] >= 0 && q[3] >= 0 && q[2] >= 0) I.push(q[1], q[3], q[2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = enrichir(new THREE.MeshStandardMaterial({ roughness: .12, transparent: true }), { cle: 'gd-mer', uniforms: { cE: { value: coul('#2a7fc0') }, cF: { value: coul('#12306e') }, cC: { value: coul('#7fc8dc') }, cB: { value: coul('#fff2d2') } }, teteV: 'attribute vec3 aM;varying vec3 vM;', tete: 'varying vec3 vM;uniform vec3 cE,cF,cC,cB;',
    sommet: '{float w=smoothstep(.1,.9,aM.x)*(1.-aM.z);transformed.y+=w*(.035*sin(position.x*.9+uT*1.1)+.03*sin(position.z*1.2-uT*.9+position.x*.4));vM=aM;}',
    couleur: `{vec2 q=vLoc.xz;float px=length(fwidth(q)),pr=max(vM.x,0.),d=vM.y,a=fb3(vec3(q*.5+vec2(uT*.05,uT*.03),uT*.08)),b=fb3(vec3(q*1.9+a*1.5,uT*.22));
vec3 c=mix(cC,cE,smoothstep(.02,.45,pr));c=mix(c,cF,smoothstep(.35,1.1,pr)*(.45+.55*a));c*=.8+.42*b;gH=.9*b+.5*a;
float dd=d+.14*(b-.5)-.05*sin(uT*.9+a*7.),l=0.;for(int i=0;i<4;i++){float f=float(i),e=.3+f*.34+.05*f*f;l=max(l,(1.-smoothstep(.022,.03+px*1.3,abs(dd-e)))*(.75-.17*f));}
vec2 u=vec2(q.x*.62,q.y*1.05);u.x+=.5*mod(floor(u.y),2.);vec2 id=floor(u),w=fract(u)-.5;float h=h21(id+3.),ar=abs(w.y-.08+.55*(abs(fract(w.x*2.+.5)-.5)-.25)*.55)-.0;float va=(1.-smoothstep(.018,.034+px*1.6,ar))*step(abs(w.x),.34)*step(.55,h)*smoothstep(1.5,2.1,d)*(.5+.5*sin(uT*.7+h*40.));
float ri=1.-smoothstep(.05,.13+px,pr+.12*(b-.5)),e=max(max(l*.8,va*.55),ri);
diffuseColor.rgb=mix(c,cB,e);diffuseColor.a=mix(mix(.35,.97,1.-exp(-pr*4.2)),.96,e)*smoothstep(-.03,.02,vM.x);gR=.5*e;}`,
    normale: 'normal=bosse(-vViewPosition,normal,gH,.05,faceDirection);', emission: '{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*.1+vec3(.3,.26,.55)*fr*.3;}' });
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.name = 'eau'; o.renderOrder = 2; ile.groupe.add(o);
  /* --- le rideau d'eau : tout le bord mouillé qui regarde le joueur --- */
  await respire(); const N = 240, mouille = i => { const p = ile.bord(i / N * TAU); return rive(p.x, p.z) < -.55; }, arcs = []; let c = null; for (let i = 0; i <= N; i++) { if (mouille(i)) { c ||= [i, i]; c[1] = i; } else if (c) { arcs.push(c); c = null; } } if (c) arcs.push(c);
  const chutes = []; for (const [i0, i1] of arcs) { const L = [ile.bord(i0 / N * TAU)]; let l = 0; const S = [0]; for (let i = i0 + 1; i <= i1; i++) { const p = ile.bord(i / N * TAU), q = L.at(-1); l += hypot(p.x - q.x, p.z - q.z); L.push(p); S.push(l); } const n = max(1, round(l / 3.1)); for (let i = 0; i < n; i++) { const at = s => { let j = 0; while (j < S.length - 2 && S[j + 1] < s) j++; const f = (s - S[j]) / (S[j + 1] - S[j] || 1); return [L[j].x + (L[j + 1].x - L[j].x) * f, L[j].z + (L[j + 1].z - L[j].z) * f]; }, a = at(l * i / n), b = at(l * (i + 1) / n), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; let dx = b[1] - a[1], dz = -(b[0] - a[0]); if (dx * x + dz * z < 0) { dx = -dx; dz = -dz; } const w = hypot(dx, dz); chutes.push({ x: x - dx / w * .1, z: z - dz / w * .1, dx, dz, w }); } }
  await respire(); for (const [i, h] of chutes.entries()) { await respire(); if (h.z < -5 && Math.abs(h.x) < 17) { if (i % 2) continue; } cascade(ile.groupe, { x: h.x, y: NIVEAU + .02, z: h.z, dx: h.dx, dz: h.dz, largeur: h.w * 1.16, hauteur: 7.5 + 1.5 * sin(i * 2.1), couleur: '#2a7fc0', fond: '#163a7c', ecume: '#f4fdff', graine: i + 2, brume: h.z > 0 && i % 2 === 0, jet: .8 }); }
  return o;
}
