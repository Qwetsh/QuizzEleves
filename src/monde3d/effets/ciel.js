/* LA MÉTÉO DU MONDE : nuages, pluie, vent dessiné au trait, feuilles, runes, rais de soleil, éboulis, teinte du jour.
   Chaque temps est une liste de forces (0 à 1) ; le ciel y glisse doucement. Une météo qui frappe est jouée en plein, une météo
   installée (le vent) ou annoncée (préavis) garde les mêmes éléments en sourdine. */
import { THREE, U, coul, borne, hasard, MODE, BRUIT, mat } from '../socle/index.js';
import { RUNES } from '../../data/runes.js';
import { pose, plan, etoffe, matiereDouce, V, RANG } from './briques.js';

const TAN = Math.tan(Math.PI / 12);
const RIEN = { nuages: 0, pluie: 0, vent: 0, feuilles: 0, runes: 0, rais: 0, tremble: 0, eclairs: 0, teinte: [1, 1, 1], bord: 0, brume: 0 };
export const TEMPS = {
  orage: { nuages: 1, pluie: 1, vent: 0.25, eclairs: 1, teinte: [0.5, 0.55, 0.82], bord: 0.45, brume: 0.8, cN: '#7381b8', cP: '#bcd0ff', cB: '#1d2450' },
  pluieAcide: { nuages: 0.9, pluie: 0.9, teinte: [0.78, 1.0, 0.5], bord: 0.4, brume: 0.7, cN: '#8fae4a', cP: '#b6ff4a', cB: '#2c4a18', vapeur: 1 },
  pluieMaudite: { nuages: 1, pluie: 0.45, runes: 1, teinte: [0.66, 0.46, 0.92], bord: 0.55, brume: 0.8, cN: '#a567ee', cP: '#c98aff', cB: '#30124e' },
  seisme: { tremble: 1, teinte: [1.02, 0.84, 0.66], bord: 0.4, brume: 0.3, cB: '#4a2a1c' },
  soleil: { rais: 1, teinte: [1.22, 1.08, 0.86], bord: 0, brume: 0.6, cB: '#8a5a4a' },
  ventContraire: { vent: 1, feuilles: 1, teinte: [0.9, 0.97, 1.08], bord: 0.15, brume: 0.2, cB: '#3a3a7a', dir: -1 },
  ventArriere: { vent: 1, feuilles: 1, teinte: [1.06, 1.05, 1.0], bord: 0, brume: 0.2, cB: '#4a3a7a', dir: 1 },
};
export const sourdine = (T, k, sauf = {}) => { const o = { ...T }; for (const n of ['nuages', 'pluie', 'vent', 'feuilles', 'runes', 'rais', 'tremble', 'eclairs', 'bord', 'brume', 'vapeur']) if (o[n]) o[n] *= k; o.teinte = T.teinte.map((x) => 1 + (x - 1) * k); return Object.assign(o, sauf); };

const instances = (base, n, attributs) => { const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.attributes.position = base.attributes.position; g.instanceCount = n; for (const [nom, a, k] of attributs) g.setAttribute(nom, new THREE.InstancedBufferAttribute(new Float32Array(a), k)); return g; };
const tirage = (n, k, graine) => { const r = hasard(graine); return Array.from({ length: n * k }, () => r()); };
// Boîte du monde qui suit la caméra sans entraîner ce qu'elle contient
const BOITE = 'uniform vec3 C;uniform float B;vec3 boite(vec3 p){return C+mod(p-C+B*.5,vec3(B))-B*.5;}';

export function creerCielMeteo(R) {
  const G = new THREE.Group(); const l = MODE.leger; const K = { C: { value: V() }, B: { value: 30 }, uD: { value: 24 }, tps: { value: 0 }, dir: { value: 1 } };

  /* nuages : accrochés à la vue, en haut de l'image, quel que soit le regard */
  const nN = l ? 16 : 34; const r = hasard(12); const N = []; for (let i = 0; i < nN; i++) { const d = i % 3; N.push(r(), [0.72, 0.9, 1.08][d] + r(-0.12, 0.16), [2.3, 1.5, 0.92][d] * r(0.92, 1.08), r()); }
  const uN = { k: { value: 0 }, c: { value: coul('#7381b8').clone() }, fl: { value: 0 }, fx: { value: 0 }, as: { value: 1.7 }, uD: K.uD, tps: K.tps };
  const nuages = pose(new THREE.Mesh(instances(plan(), nN, [['aN', N, 4]]), matiereDouce({ uniforms: uN, vertexShader: `attribute vec4 aN;uniform float k,as,uD,tps;varying vec2 v;varying vec3 s;void main(){v=position.xy*2.;float D=uD*aN.z,h=D*${TAN.toFixed(5)},x=fract(aN.x+tps*.012*(.5+aN.w))*2.6-1.3;s=vec3(aN.w,x,aN.z);vec3 p=vec3(x*as*h,(aN.y+1.1*(1.-k))*h,-D);float z=h*(.62+.42*aN.w);p.xy+=position.xy*vec2(z*3.1,z*1.75);gl_Position=projectionMatrix*vec4(p,1.);}`,
    fragmentShader: 'uniform sampler2D tV;uniform float uT,k,fl,fx;uniform vec3 c;varying vec2 v;varying vec3 s;void main(){float l=length(v);if(l>1.)discard;vec2 u=v*vec2(.3,.19)+s.x*7.;vec4 t=texture2D(tV,u+vec2(uT*.004,0.)),b=texture2D(tV,u*2.3+(t.rb-.5)*.22-vec2(uT*.007,0.)),g=texture2D(tV,u*5.1+(b.rb-.5)*.2);float n=t.r*.52+b.r*.33+g.r*.15;float m=smoothstep(.95,.2,l+(.5-n)*1.7)*smoothstep(1.,.72,l);float e=clamp(.42+.62*v.y+(n-.5)*2.4,0.,1.);vec3 o=mix(c*vec3(.10,.08,.17),c*.6,e*e);o+=c*.42*pow(e,5.);float q=exp(-pow((s.y-fx)*1.7,2.))*fl;o+=vec3(.42,.6,1.5)*q*(.12+1.1*smoothstep(.42,.85,n));float a=m*k*.93;gl_FragColor=vec4(o*a,a);}' })), RANG);

  /* pluie */
  const nP = l ? 420 : 1300; const uP = { k: { value: 0 }, c: { value: coul('#bcd0ff').clone() }, vt: { value: V(-5, -34, 3) }, lg: { value: 1 }, ...K };
  const pluie = pose(new THREE.Mesh(instances(plan(), nP, [['aN', tirage(nP, 4, 5), 4]]), etoffe({ uniforms: uP, vertexShader: `attribute vec4 aN;uniform vec3 vt;uniform float k,uPx,lg,tps,uD;varying vec2 v;varying float a;${BOITE}void main(){v=position.xy*2.;vec3 p=boite(aN.xyz*B+vt*(tps*(.85+.3*aN.w)+aN.w*9.));vec3 d=normalize(vt);vec4 q=modelViewMatrix*vec4(p-d*position.y*lg*B*.034*(.6+.8*aN.w),1.);vec3 t=(viewMatrix*vec4(d,0.)).xyz,s=normalize(cross(t,normalize(q.xyz)));float w=max(B*.00055,1.15*-q.z/(uPx*projectionMatrix[1][1]));q.xyz+=s*position.x*2.*w;a=step(aN.w,k)*smoothstep(uD*.1,uD*.3,-q.z)*(.45+.55*aN.x);gl_Position=projectionMatrix*q;}`, fragmentShader: 'uniform vec3 c;varying vec2 v;varying float a;void main(){float y=v.y*.5+.5;gl_FragColor=vec4(c*a*(1.-abs(v.x))*smoothstep(1.,.75,y)*smoothstep(0.,.7,1.-y+.15)*.62,1.);}' })), RANG + 1);

  /* vent dessiné : de longs traits qui se déroulent, avec parfois une boucle */
  const seg = 72; const L = []; const I = []; for (let i = 0; i <= seg; i++) { const q = i / seg; const x = q < 0.2 ? q * 2.5 : q < 0.85 ? 0.5 + ((q - 0.2) / 0.65) * 0.2 : 0.7 + (q - 0.85) * 2; L.push(x, -1, 0, x, 1, 0); // plus de points là où passe la boucle
     if (i < seg) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const bande = new THREE.BufferGeometry(); bande.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); bande.setIndex(I);
  const nV = l ? 12 : 26; const uV = { k: { value: 0 }, c: { value: coul('#eaf4ff').clone() }, ...K };
  const vent = pose(new THREE.Mesh(instances(bande, nV, [['aN', tirage(nV, 4, 9), 4]]), etoffe({ side: THREE.DoubleSide, uniforms: uV, vertexShader: `attribute vec4 aN;uniform float k,tps,dir,uD;varying vec2 v;varying float a;${BOITE}
float h(float n){return fract(sin(n)*43758.5453);}
vec3 che(float s,float g,float L){float w=clamp((s-.5)/.2,0.,1.),q=6.28318*(w)*step(.45,g),r=L*(.04+.026*g);return vec3((s-.5)*L+r*sin(q)*1.25-L*.1*smoothstep(.5,.7,s)*step(.45,g),L*.035*sin(s*7.+g*20.)+r*(1.-cos(q)),L*.03*sin(s*5.+g*9.));}
void main(){float vit=.42+.2*aN.w,c=tps*vit+aN.w*7.,n=floor(c),q=fract(c);vec3 o=vec3(h(n*1.7+aN.x*91.),h(n*2.3+aN.y*57.),h(n*3.1+aN.z*73.));vec3 p0=boite(o*B);p0.y=C.y+(o.y-.32)*B*.42;float L=B*(.34+.2*o.x),s=position.x;vec3 A=che(s,o.z,L),D=che(s+.002,o.z,L)-A;A.x*=dir;D.x*=dir;vec4 e=modelViewMatrix*vec4(p0+A,1.);vec3 t=normalize((modelViewMatrix*vec4(D,0.)).xyz),w=normalize(cross(t,normalize(e.xyz)));float f=q*1.7-.35,u=(s-f)/.42;float en=smoothstep(-1.,.55,u)*smoothstep(1.,.6,u);e.xyz+=w*position.y*uD*.0042*(.35+en);v=vec2(position.y,s);a=en*smoothstep(0.,.08,s)*smoothstep(1.,.9,s)*step(aN.x*.999,k)*smoothstep(uD*.25,uD*.5,-e.z);gl_Position=projectionMatrix*e;}`,
    fragmentShader: 'uniform vec3 c;uniform float k;varying vec2 v;varying float a;void main(){float x=1.-v.x*v.x;gl_FragColor=vec4(c*a*x*(.55+.35*k),1.);}' })), RANG + 1);

  /* feuilles et pétales emportés */
  const nF = l ? 40 : 130; const uF = { k: { value: 0 }, ...K };
  const feuilles = pose(new THREE.Mesh(instances(plan(), nF, [['aN', tirage(nF, 4, 21), 4]]), new THREE.ShaderMaterial({ fog: false, side: THREE.DoubleSide, transparent: true, uniforms: uF, vertexShader: `attribute vec4 aN;uniform float k,tps,dir,uD;varying vec2 v;varying vec3 c;${BOITE}
void main(){v=position.xy*2.;float g=aN.w*40.,t=tps*(.8+.5*aN.w);vec3 p=aN.xyz*B+vec3(dir*(t*13.+2.2*sin(t*1.3+g)),-1.1*t+1.3*sin(t*2.1+g),1.4*sin(t*.9+g*2.));p=boite(p);float a=t*(3.+3.*aN.x)+g,b=t*(2.+2.*aN.y)+g*2.;mat3 X=mat3(1.,0.,0.,0.,cos(a),sin(a),0.,-sin(a),cos(a)),Y=mat3(cos(b),0.,-sin(b),0.,1.,0.,sin(b),0.,cos(b));vec3 l=Y*X*vec3(position.xy*vec2(1.,.55),.12*position.x*position.x);vec3 n=Y*X*vec3(0.,0.,1.);float s=max(.3,uD*.019)*(.7+.7*aN.y)*step(aN.x*.999,k);
vec3 q=aN.z<.34?vec3(.36,.6,.12):aN.z<.62?vec3(.95,.62,.14):aN.z<.8?vec3(.9,.28,.12):vec3(1.,.55,.72);c=q*(.45+.85*abs(dot(n,normalize(vec3(-.65,.55,.5)))));vec4 e=modelViewMatrix*vec4(p+l*s,1.);c*=smoothstep(uD*.12,uD*.3,-e.z);gl_Position=projectionMatrix*e;}`, fragmentShader: 'varying vec2 v;varying vec3 c;void main(){float w=(1.-v.x*v.x)*.9;if(abs(v.y)>w)discard;gl_FragColor=vec4(c*(.75+.4*smoothstep(.12,.05,abs(v.y))),1.);}' })), RANG + 1);

  /* runes de la pluie maudite */
  const toile = document.createElement('canvas'); toile.width = toile.height = 512; { const x = toile.getContext('2d'); x.lineCap = x.lineJoin = 'round'; const D = Object.values(RUNES); for (let i = 0; i < 16; i++) { const p = D[i % D.length].variants[0]; const a = (i % 4) * 128; const b = (i >> 2) * 128; const t = () => { x.beginPath(); p.forEach((q, j) => x[j ? 'lineTo' : 'moveTo'](a + 22 + q.x * 0.84, b + 22 + q.y * 0.84)); x.stroke(); }; x.strokeStyle = '#ffffff30'; x.lineWidth = 18; t(); x.strokeStyle = '#ffffff70'; x.lineWidth = 10; t(); x.strokeStyle = '#fff'; x.lineWidth = 4.5; t(); } }
  const tR = new THREE.CanvasTexture(toile); const nR = l ? 22 : 54; const uR = { k: { value: 0 }, m: { value: tR }, ...K };
  const runes = pose(new THREE.Mesh(instances(plan(), nR, [['aN', tirage(nR, 4, 33), 4]]), etoffe({ uniforms: uR, vertexShader: `attribute vec4 aN;uniform float k,tps,uD;varying vec2 v;varying float a;${BOITE}void main(){float i=floor(aN.w*15.99);v=(vec2(mod(i,4.),3.-floor(i/4.))+position.xy+.5)*.25;vec3 p=boite(aN.xyz*B+vec3(.6*sin(tps+aN.w*30.),-tps*(5.+3.*aN.x),0.));vec4 q=modelViewMatrix*vec4(p,1.);float w=.35*sin(tps*1.5+aN.w*50.),s=sin(w),c=cos(w);q.xy+=mat2(c,s,-s,c)*position.xy*uD*(.030+.026*aN.y);a=step(aN.x*.999,k)*(.5+.5*sin(tps*5.+aN.w*60.)*.6)*smoothstep(uD*.2,uD*.45,-q.z);gl_Position=projectionMatrix*q;}`, fragmentShader: 'uniform sampler2D m;varying vec2 v;varying float a;void main(){float t=texture2D(m,v).a;gl_FragColor=vec4((vec3(.62,.2,1.5)*t+vec3(1.3,.95,1.6)*pow(t,5.))*a*1.25,1.);}' })), RANG + 1);

  /* rais de soleil, venus du haut à gauche comme la lumière du monde */
  const uS = { k: { value: 0 }, as: { value: 1.7 } };
  const rais = pose(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), etoffe({ depthTest: false, uniforms: uS, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform float uT,k,as;varying vec2 v;${BRUIT}void main(){vec2 p=(v-vec2(-.72,1.34))*vec2(as,1.);float d=length(p),a=atan(p.y,p.x);float r=vn3(vec3(a*7.,uT*.22,1.))*.6+vn3(vec3(a*19.,uT*.35,5.))*.4;float s=smoothstep(.4,.78,r);float f=exp(-d*.62);vec3 c=vec3(1.25,.72,.24)*s*f*.62+vec3(1.7,1.05,.42)*exp(-d*d*3.)*.8+vec3(.10,.05,.01)*exp(-d*.5);gl_FragColor=vec4(c*k,1.);}` })), RANG - 1);

  /* éboulis du séisme */
  const nE = l ? 18 : 46; const pg = new THREE.IcosahedronGeometry(1, 1); { const P = pg.attributes.position; for (let i = 0; i < P.count; i++) { const h = 0.7 + 0.5 * Math.abs(Math.sin(P.getX(i) * 91 + P.getY(i) * 47 + P.getZ(i) * 31)); P.setXYZ(i, P.getX(i) * h, P.getY(i) * h * 0.8, P.getZ(i) * h); } pg.computeVertexNormals(); const c = new Float32Array(P.count * 3).fill(0.42); for (let i = 0; i < P.count; i++) { c[i * 3] = 0.42; c[i * 3 + 1] = 0.33; c[i * 3 + 2] = 0.33; } pg.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  const pierres = new THREE.InstancedMesh(pg, mat('roche'), nE); pierres.frustumCulled = false; pierres.count = 0; const Q = []; const O = new THREE.Object3D();

  const TOUS = [nuages, pluie, vent, feuilles, runes, rais]; G.add(...TOUS, pierres); for (const m of TOUS) m.visible = false;
  const etat = { ...RIEN, teinte: [1, 1, 1] }; let cible = RIEN; let vite = 3; const cN = coul('#7381b8').clone(); const cP = coul('#bcd0ff').clone(); const cB0 = R.brume.color.clone(); const cB = cB0.clone(); let eclat = 0;
  const allume = (m, u, k) => { m.visible = k > 0.004; u.value = k; };
  return {
    groupe: G, etat, nuages: uN,
    viser(T, v = 3) { const neuf = etat.nuages < 0.02 && etat.pluie < 0.02; cible = { ...RIEN, ...T }; vite = v; if (T?.cN) { cN.set(T.cN); if (neuf) uN.c.value.copy(cN); } if (T?.cP) { cP.set(T.cP); if (neuf) uP.c.value.copy(cP); } if (T?.cB) cB.set(T.cB); if (T?.dir) K.dir.value = T.dir; },
    calmer() { cible = RIEN; for (const n of Object.keys(RIEN)) etat[n] = Array.isArray(RIEN[n]) ? [1, 1, 1] : 0; Q.length = 0; this.maj(0, V(), 24, 1.7, null); R.brume.color.copy(cB0); },
    eclairer(f) { eclat = Math.max(eclat, f); uN.fx.value = Math.random() * 2.2 - 1.1; },
    eboulis(p, v) { if (Q.length < nE) Q.push({ p, v, a: Math.random() * 6, b: Math.random() * 6, w: 2 + Math.random() * 5, s: 0.1 + 0.34 * Math.random() ** 2, t: 0 }); },
    maj(dt, centre, d, aspect, teinture) {
      const k = 1 - Math.exp(-dt * vite); for (const n of Object.keys(RIEN)) if (n !== 'teinte') etat[n] += ((cible[n] || 0) - etat[n]) * k; cible.teinte.forEach((c, i) => { etat.teinte[i] += (c - etat.teinte[i]) * k; }); etat.vapeur = cible.vapeur || 0;
      K.tps.value += dt; K.uD.value = d; K.C.value.copy(centre); K.B.value = d * 1.25; uN.as.value = uS.as.value = aspect; eclat *= Math.exp(-dt * 7); uN.fl.value = eclat;
      uN.c.value.lerp(cN, k); uP.c.value.lerp(cP, k); R.brume.color.copy(cB0).lerp(cB, etat.brume);
      allume(nuages, uN.k, etat.nuages); allume(pluie, uP.k, etat.pluie); allume(vent, uV.k, etat.vent); allume(feuilles, uF.k, etat.feuilles); allume(runes, uR.k, etat.runes); allume(rais, uS.k, etat.rais);
      if (teinture) { const u = teinture.userData.u; const e = 1 + eclat * 0.5; u.c.value.setRGB(etat.teinte[0] * e, etat.teinte[1] * e, etat.teinte[2] * (1 + eclat * 0.75)); u.vi.value = borne(etat.bord); }
      for (let i = Q.length - 1; i >= 0; i--) { const q = Q[i]; q.t += dt; q.v.y -= 11 * dt; q.p.addScaledVector(q.v, dt); if (q.t > 2.2) Q.splice(i, 1); } pierres.visible = Q.length > 0; pierres.count = Q.length;
      Q.forEach((q, i) => { O.position.copy(q.p); O.rotation.set(q.a + q.t * q.w, q.b + q.t * q.w * 0.7, 0); O.scale.setScalar(q.s * borne((2.2 - q.t) * 4)); O.updateMatrix(); pierres.setMatrixAt(i, O.matrix); }); if (Q.length) pierres.instanceMatrix.needsUpdate = true;
    },
  };
}
