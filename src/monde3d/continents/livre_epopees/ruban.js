/* LE RUBAN DU RÉCIT. La flamme de la veillée s'élève, se tisse en ruban d'or, se retourne au-dessus du Cyclope et traverse tout le ciel ; dessus défilent les héros à l'encre, minuscules en sortant du feu, immenses à l'autre bout, où ils se défont en étoiles.
   Tout se passe dans la carte graphique : la bande et les figures lisent le même tracé (uL : x, y, z, hauteur). */
import { THREE, mix, lisse, allege, enrichir, hasard, sin, mobile, etoile } from './base.js';
import { etincelles } from '../../socle/index.js';
import { Encre, DEFILE } from './silhouettes.js';
import { FEU } from './plan.js';
const NB = 120, NS = 80;
const TRACE = [[FEU[0] + .02, 1.55, FEU[1] + .05], [FEU[0] - .5, 2.55, FEU[1] - .35], [FEU[0] - 1.9, 3.5, FEU[1] - 1.2], [-3.6, 4.5, -7.4], [-9.0, 5.9, -8.5], [-14.6, 6.7, -8.9], [-18.9, 7.5, -9.2], [-20.9, 8.5, -10.5], [-19.6, 9.6, -12.2], [-15.5, 10.4, -12.8], [-9, 11.0, -12.5], [-1, 11.0, -11.8], [7, 10.9, -11.0], [14, 11.6, -10.0], [19.5, 12.9, -9.0], [23.0, 14.6, -8.2]];
export const haut = u => mix(.25, 1.0, lisse(0, .09, u)) + 1.25 * lisse(.06, .3, u) + 1.65 * lisse(.34, .56, u);
const PART = .78, BASE = .115; // part de la hauteur donnée aux figures, et ligne de sol
export function ruban() {
  const cu = new THREE.CatmullRomCurve3(TRACE.map(p => new THREE.Vector3(...p)), false, 'centripetal'); cu.arcLengthDivisions = 600; const L = cu.getLength(), P = cu.getSpacedPoints(NB), uL = P.map((p, i) => new THREE.Vector4(p.x, p.y, p.z, haut(i / NB)));
  /* p → u : une figure avance d'autant plus vite que le ruban est haut */
  const cum = [0]; for (let i = 0; i < 1000; i++) cum.push(cum[i] + L / 1000 / (haut((i + .5) / 1000) * PART)); const S = cum[1000], uS = Array.from({ length: NS + 1 }, (_, i) => { const c = i / NS * S; let j = 0; while (j < 999 && cum[j + 1] < c) j++; return (j + (c - cum[j]) / (cum[j + 1] - cum[j])) / 1000; });
  const uniforms = { uL: { value: uL }, uS: { value: new Float32Array(uS) } }, GL = `uniform vec4 uL[${NB + 1}];uniform float uS[${NS + 1}];varying vec4 vQ;
vec4 lire(float s){s=clamp(s,0.,1.)*${NB}.;int i=int(min(floor(s),${NB - 1}.));return mix(uL[i],uL[i+1],s-float(i));}
float avance(float p){p=clamp(p,0.,1.)*${NS}.;int i=int(min(floor(p),${NS - 1}.));return mix(uS[i],uS[i+1],p-float(i));}
vec3 surRuban(float u,float h,float e){vec4 a=lire(u),b=lire(u+.006),c=lire(u-.006);vec3 t=normalize(b.xyz-c.xyz),n=normalize(vec3(-t.z,0.,t.x)),k=vec3(0.,1.,0.);k=normalize(mix(normalize(k-t*dot(t,k)),k,.55));float w=smoothstep(.02,.2,u);
float o=sin(u*34.-uT*1.1)*.16+sin(u*71.-uT*1.7+h*1.5)*.05;float g=sign(dot(mat3(modelMatrix)*n,cameraPosition-(modelMatrix*vec4(a.xyz,1.)).xyz));return a.xyz+k*h*a.w+n*(e*g+o*w*a.w*.5)+vec3(0.,sin(u*21.-uT*.8)*.12*w,0.);}`, FIN = `float bout(float u,vec2 q){float n=fb3(vec3(q,uT*.25));return smoothstep(.9,1.01,u)*1.25-n+smoothstep(.035,.0,u)*.75;}`;
  /* --- la bande --- */
  const al = allege(), NU = al ? 150 : 260, NV = 4, A = [], I = []; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { A.push(i / NU, j / NV - .5, 0); if (i < NU && j < NV) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(A.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setIndex(I);
  const bande = new THREE.Mesh(g, enrichir(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), { cle: 'le-ruban', uniforms, teteV: GL, sommet: `{float u=position.x;vQ=vec4(u,position.y+.5,u*${L.toFixed(2)},lire(u).w);transformed=surRuban(u,position.y,0.);}`, tete: `varying vec4 vQ;${FIN}`,
    couleur: `{float u=vQ.x,v=vQ.y,s=vQ.z,w=vQ.w,y=v*w,px=fwidth(y)*1.2;float de=bout(u,vec2(s*1.1,y*1.6));if(de>.12)discard;
float n=fb3(vec3(s*.7,y*.9,1.)),f=vn3(vec3(s*2.,y*14.,3.));vec3 c=mix(vec3(1.,.17,.02),vec3(1.,.38,.06),smoothstep(.0,.1,u));c=mix(c,vec3(1.,.53,.13),smoothstep(.08,.4,u));c*=.86+.22*n+.07*f;c*=1.12-.55*pow(abs(v-.55)*1.75,3.);
vec2 q=vec2(s/w*2.3,(v-.5)*2.9);vec2 id=floor(q),r=fract(q)-.5;float h=h21(id+11.),d=length(r-(h22(id)-.5)*.5),ros=1.-smoothstep(.055,.075+px*.6,abs(d-.06));ros=max(ros,1.-smoothstep(.02,.035+px*.6,d));c=mix(c,vec3(.8,.24,.04),ros*step(.45,h)*.7*step(abs(v-.55),.33)*smoothstep(.15,.3,u));
float e=min(v,1.-v),bo=1.-smoothstep(.095,.1+px/w,e);float a=s/w*7.,z;if(v<.5){float t=v/.1,k=fract(a);z=max(step(k,.16),max(step(abs(t-.78),.12)*step(k,.78),max(step(abs(k-.7),.08)*step(.32,t)*step(t,.88),step(abs(t-.38),.1)*step(.36,k)*step(k,.76))));}else{float t=(1.-v)/.1,k=abs(fract(a*.5)-.5)*2.;z=step(t*1.05,k);}
vec3 cb=v<.5?mix(vec3(.62,.05,.03),vec3(1.,.72,.22),z):mix(vec3(.05,.13,.55),vec3(1.,.72,.22),z);c=mix(c,cb,bo);c=mix(c,vec3(.09,.03,.14),(1.-smoothstep(.004,.011+px/w,abs(e-.1)))*.9);c=mix(c,vec3(1.,.8,.35),1.-smoothstep(.008,.014+px/w,e));
c=mix(c,vec3(2.6,1.2,.35),smoothstep(-.16,.12,de));diffuseColor.rgb=c*mix(1.5,.96,smoothstep(.0,.2,u));}` })); bande.frustumCulled = false; bande.name = 'ruban';
  /* --- les figures : la carte graphique les pose toujours sur la face tournée vers le joueur --- */
  const PO = [], CO = [], F = [], large = DEFILE.reduce((s, d) => s + d.l + .22, 0), tours = Math.max(1, Math.round(S / large)); let x = 0; const tot = large * tours, G = DEFILE.map(d => { const T = new Encre(); d.f(T); return T; });
  for (let r = 0; r < tours; r++) DEFILE.forEach((d, n) => { const T = G[n], ph = (x + d.l / 2) / tot; x += d.l + .22; for (let i = 0; i < T.P.length; i += 3) { PO.push(T.P[i], T.P[i + 1], .022 + T.P[i + 2] * .0008); CO.push(T.C[i], T.C[i + 1], T.C[i + 2]); F.push(ph); } });
  const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(PO, 3)); gf.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); gf.setAttribute('normal', new THREE.Float32BufferAttribute(PO.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); gf.setAttribute('aF', new THREE.Float32BufferAttribute(F, 1));
  const D = 190, figs = new THREE.Mesh(gf, enrichir(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), { cle: 'le-heros', uniforms, teteV: `attribute float aF;${GL}`, sommet: `{float p=fract(aF+uT/${D}.),u0=avance(p),w=lire(u0).w,u=u0+position.x*w*${(PART / 1.45 / L).toFixed(6)};float sa=.02*abs(sin(p*${(S * 5).toFixed(1)}))*w;vQ=vec4(u,(position.y*${(PART / 1.45).toFixed(4)}+${BASE})*1.,u*${L.toFixed(2)},w);transformed=surRuban(u,-.5+${BASE}+position.y*${(PART / 1.45).toFixed(4)}+sa*.5,position.z*w*.8);}`,
    tete: `varying vec4 vQ;${FIN}`, couleur: `{float de=bout(vQ.x,vec2(vQ.z*1.1,vQ.y*vQ.w*1.6));if(de>.1||vQ.x<.02)discard;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(2.4,1.,.3),smoothstep(-.12,.1,de));}` })); figs.frustumCulled = false; figs.name = 'heros';
  /* --- au bout, les étoiles --- */
  const Gp = new THREE.Group(); Gp.add(bande, figs); const r = hasard(12), ET = Array.from({ length: 9 }, (_, i) => { const m = mobile(q => { q.eclat = 1.5; etoile(q, 'lumineux', ['#ffd257', '#fff0b8', '#ffb52e'][i % 3], 1, 0, 0, 0, .28); }), s = r(.2, .44); m.position.set(22.6 + r(-.6, 3.4), 14.8 + r(-2.0, 2.0), -8 + r(-1.5, 1.2)); Gp.add(m); return [m, s, r(0, 6)]; });
  etincelles(Gp, 22.4, 14.0, -8.3, { n: 46, couleur: '#ffc95a', taille: .17, monte: 1.8, rayon: 1.9 });
  return { groupe: Gp, maj(t) { for (const [m, s, p] of ET) { m.scale.setScalar(s * (.8 + .25 * sin(t * 1.7 + p))); m.rotation.set(.1, .5 * sin(t * .5 + p), .15 * sin(t * .8 + p * 2)); } } };
}
