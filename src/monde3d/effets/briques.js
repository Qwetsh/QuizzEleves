/* BRIQUES D'EFFETS : bouffées, étincelles, ondes au sol, éclairs, colonnes de lumière, voile de teinte.
   Tout est fabriqué une fois à l'ouverture du plateau, puis réutilisé : rien ne se prépare au moment où un effet part.
   Les effets se peignent après le voile de teinte (ordre 60) : ils restent vifs quand le monde s'assombrit. */
import { THREE, U, coul, volutes, BRUIT, borne } from '../socle/index.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const RANG = 62; // ordre de dessin, au-dessus du voile (60)
const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
const PREMUL = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
export const pose = (m, rang = RANG) => { m.frustumCulled = false; m.renderOrder = rang; m.castShadow = false; m.userData.menu = true; return m; };
export const plan = () => new THREE.PlaneGeometry(1, 1);
export const etoffe = (options) => new THREE.ShaderMaterial({ fog: false, ...ADD, ...options, uniforms: { uT: U.t, uPx: U.px, ...options.uniforms } });
export const matiereDouce = (options) => new THREE.ShaderMaterial({ fog: false, ...PREMUL, ...options, uniforms: { uT: U.t, uPx: U.px, tV: { value: volutes() }, ...options.uniforms } });

/* Bouffées : fumée, poussière, vapeur. b.lance({ p, v, couleur, taille, grossit, vie, opacite, feu (0 fumée, 1 lumière), monte, frein }) */
export function bouffees(max = 140) {
  const q = plan(); const g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.attributes.position = q.attributes.position; g.instanceCount = 0;
  const A = new Float32Array(max * 4); const C = new Float32Array(max * 4); const D = new Float32Array(max * 3); const at = (n, a, k) => { const b = new THREE.InstancedBufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; };
  const aA = at('aA', A, 4); const aC = at('aC', C, 4); const aD = at('aD', D, 3); const Q = [];
  const m = pose(new THREE.Mesh(g, matiereDouce({
    vertexShader: 'attribute vec4 aA,aC;attribute vec3 aD;varying vec2 v;varying vec4 c;varying vec3 d;void main(){v=position.xy*2.;c=aC;d=aD;vec4 p=modelViewMatrix*vec4(aA.xyz,1.);p.xy+=position.xy*aA.w*2.;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform sampler2D tV;varying vec2 v;varying vec4 c;varying vec3 d;void main(){float l=length(v);if(l>1.)discard;float a=d.x*6.28+d.y*(d.x-.5)*3.,s=sin(a),k=cos(a);vec2 u=mat2(k,-s,s,k)*v;vec4 t=texture2D(tV,u*.17+d.x*3.7),b=texture2D(tV,u*.36+d.x*7.+(t.rb-.5)*.3);float n=t.r*.6+b.r*.4,m=smoothstep(1.,.1,l+(.5-n)*(.8+d.y*1.4))*smoothstep(1.,.6,l);float e=clamp(.5+.5*dot(v,vec2(-.6,.7))+(n-.5)*1.2,0.,1.);vec3 o=mix(c.rgb*vec3(.36,.3,.52),c.rgb*1.25,e);o=mix(o,c.rgb*(.7+1.4*m),d.z);float al=m*c.a;gl_FragColor=vec4(o*al,al*(1.-d.z));}',
  })));
  return Object.assign(m, {
    lance({ p, v = V(), couleur = '#cfc6d8', taille = 0.5, grossit = 2, vie = 1, opacite = 0.6, feu = 0, monte = 0, frein = 1.4 }) {
      const c = coul(couleur); if (Q.length >= max) Q.shift(); Q.push({ x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, r: c.r, g: c.g, b: c.b, s: taille, gr: grossit, t: 0, d: vie * (0.75 + 0.5 * Math.random()), o: opacite, f: feu, m: monte, k: frein, n: Math.random() });
    },
    vide() { Q.length = 0; g.instanceCount = 0; },
    maj(dt) {
      for (let i = Q.length - 1; i >= 0; i--) if ((Q[i].t += dt / Q[i].d) >= 1) Q.splice(i, 1);
      m.visible = Q.length > 0; g.instanceCount = Q.length; if (!Q.length) return;
      Q.forEach((q2, i) => {
        const f = Math.exp(-dt * q2.k); q2.vx *= f; q2.vz *= f; q2.vy = q2.vy * f + q2.m * dt; q2.x += q2.vx * dt; q2.y += q2.vy * dt; q2.z += q2.vz * dt;
        const e = 1 - (1 - q2.t) ** 2; A.set([q2.x, q2.y, q2.z, q2.s * (1 + q2.gr * e)], i * 4); C.set([q2.r, q2.g, q2.b, q2.o * Math.min(1, q2.t * 9) * (1 - q2.t) ** 1.3], i * 4); D.set([q2.n, q2.t, q2.f], i * 3);
      });
      aA.needsUpdate = aC.needsUpdate = aD.needsUpdate = true;
    },
  });
}

/* Onde ronde posée au sol (ou dressée). u.k : avancée 0 à 1 */
export function onde(couleur = '#ffffff') {
  const u = { k: { value: 0 }, c: { value: coul(couleur).clone() }, f: { value: 1 }, e: { value: 0.1 }, st: { value: 0 } };
  const m = pose(new THREE.Mesh(plan().rotateX(-Math.PI / 2), etoffe({ side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*2.,1.);}', fragmentShader: `uniform float k,f,e,st;uniform vec3 c;varying vec2 v;${BRUIT}void main(){float d=length(v),r=.12+.86*(1.-pow(1.-k,2.6)),a=atan(v.y,v.x);float n=vn3(vec3(cos(a)*3.,sin(a)*3.,k*4.));float w=e*(1.2-k),q=(d-r)/w;float o=exp(-q*q*3.)+.32*smoothstep(-.6,0.,d-r)*step(d,r)*(.5+n);o*=mix(1.,step(.5,fract(a*st*.159155)),step(.5,st));gl_FragColor=vec4(c*o*f*pow(1.-k,1.4)*smoothstep(1.,.94,d),1.);}` })));
  m.visible = false; m.userData.u = u; return m;
}

/* Halo rond tourné vers la caméra */
export function halo(couleur = '#ffffff') {
  const u = { c: { value: coul(couleur).clone() }, f: { value: 0 }, z: { value: 1 } };
  const m = pose(new THREE.Mesh(plan(), etoffe({ uniforms: u, vertexShader: 'uniform float z;varying vec2 v;void main(){v=position.xy*2.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*z;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float f;varying vec2 v;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(c*f*(d*d*.5+pow(d,6.)*1.6),1.);}' })));
  m.visible = false; m.userData.u = u; return m;
}

/* Colonne de lumière dressée, large en bas. u.k : force ; u.m : sens du défilement */
export function colonne(couleur = '#ffffff') {
  const u = { c: { value: coul(couleur).clone() }, k: { value: 0 }, m: { value: 1 } };
  const m = pose(new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1, 1, 40, 1, true).translate(0, 0.5, 0), etoffe({ side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT,k,m;uniform vec3 c;varying vec2 v;${BRUIT}void main(){float a=v.x*6.28318;vec3 q=vec3(cos(a),sin(a),0.)*5.;float n=vn3(q+vec3(0.,0.,v.y*2.2-uT*2.4*m)),l=vn3(q*2.4+vec3(0.,0.,uT*.5));gl_FragColor=vec4(c*pow(1.-v.y,1.7)*(.2+.7*n*n+.9*smoothstep(.55,.95,l))*smoothstep(0.,.03,v.y)*k,1.);}` })));
  m.visible = false; m.userData.u = u; return m;
}

/* Éclair : un tronc et des branches, toujours tournés vers la caméra, dessinés d'un seul coup */
export function eclair({ pas = 40, branches = 5, brin = 14 } = {}) {
  const n = pas + 1 + branches * (brin + 1); const P = new Float32Array(n * 6); const T = new Float32Array(n * 6); const S = new Float32Array(n * 6); const I = [];
  let d = 0; for (const c of [pas, ...Array(branches).fill(brin)]) { for (let i = 0; i < c; i++) { const k = (d + i) * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } d += c + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aT', new THREE.BufferAttribute(T, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 3)); g.setIndex(I);
  const u = { f: { value: 0 }, l: { value: 1 }, c: { value: coul('#8fb0ff').clone() }, bas: { value: 1 } };
  const m = pose(new THREE.Mesh(g, etoffe({ side: THREE.DoubleSide, uniforms: u, vertexShader: 'attribute vec3 aT,aS;uniform float l;varying vec3 v;void main(){v=aS;vec4 p=modelViewMatrix*vec4(position,1.);vec3 t=normalize((modelViewMatrix*vec4(aT,0.)).xyz+vec3(0.,1e-5,0.)),s=normalize(cross(t,normalize(p.xyz)));p.xyz+=s*aS.x*aS.y*l;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float f,bas;uniform vec3 c;varying vec3 v;void main(){float x=abs(v.x),a=max(0.,1.-x);vec3 o=vec3(1.)*pow(a,14.)*9.+c*(pow(a,3.)*2.2+pow(a,1.4)*.3);gl_FragColor=vec4(o*f*(.35+.65*v.y)*smoothstep(bas+.02,bas-.02,1.-v.z),1.);}' })));
  m.visible = false; const p = []; const q = V(); const t = V();
  const ecrire = (o, L, large, fort) => L.forEach((a, i) => { t.copy(L[Math.min(L.length - 1, i + 1)]).sub(L[Math.max(0, i - 1)]); for (const s of [0, 1]) { const k = (o + i) * 2 + s; P.set([a.x, a.y, a.z], k * 3); T.set([t.x, t.y, t.z], k * 3); S.set([s ? 1 : -1, large(i / (L.length - 1)) * fort, a.w], k * 3); } });
  const zigzag = (a, b, c, jeu) => { // déplacement du milieu, comme la vraie foudre
    const L = new Array(c + 1); L[0] = a.clone(); L[c] = b.clone(); const f = (i, j, e) => { if (j - i < 2) return; const k = (i + j) >> 1; L[k] = L[i].clone().lerp(L[j], (k - i) / (j - i)); L[k].x += (Math.random() - 0.5) * e; L[k].z += (Math.random() - 0.5) * e; L[k].y += (Math.random() - 0.5) * e * 0.35; f(i, k, e * 0.62); f(k, j, e * 0.62); }; f(0, c, jeu); return L;
  };
  return Object.assign(m, { userData: { ...m.userData, u }, trace(haut, bas, jeu) {
    const L = zigzag(haut, bas, pas, jeu); L.forEach((a, i) => { a.w = i / pas; p[i] = a; }); ecrire(0, L, (k) => 1 - 0.35 * k, 1); let o = pas + 1; const H = haut.distanceTo(bas);
    for (let b = 0; b < branches; b++) { const i = Math.floor(pas * (0.4 + 0.5 * Math.random())); const e = H * (0.08 + 0.13 * Math.random()); const a = Math.random() * 6.28; q.copy(bas).sub(haut).normalize(); const fin = L[i].clone().add(V(Math.cos(a) * e * 0.85, q.y * e, Math.sin(a) * e * 0.6)); const B = zigzag(L[i], fin, brin, e * 0.5); B.forEach((x) => { x.w = i / pas; }); ecrire(o, B, (k) => 1 - 0.8 * k, 0.5); o += brin + 1; }
    for (const n2 of ['position', 'aT', 'aS']) g.attributes[n2].needsUpdate = true;
  } });
}

/* Voile de teinte : multiplie tout ce qui est déjà peint (ciel compris) par une couleur. Au-delà de 1, il éclaire. */
export function teinture() {
  const u = { c: { value: new THREE.Color(1, 1, 1) }, vi: { value: 0 } };
  const m = pose(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform vec3 c;uniform float vi;varying vec2 v;void main(){float d=smoothstep(.35,1.45,length(v));gl_FragColor=vec4(c*(1.-vi*d),1.);}' })), 60);
  m.visible = false; m.userData.u = u; return m;
}
export { borne };
