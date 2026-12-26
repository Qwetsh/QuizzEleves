/* SORTS SUR LES PIONS : foudre, bouclier, piège, renvoi, portail, aura (bonus ou malédiction), recharge du soleil, corrosion.
   Une fabrique rend { groupe, duree, lance(c), maj(t, dt, c) }. c : { p (pieds du pion), h (sa hauteur), e (échelle selon la distance), o (options) }.
   t : secondes depuis le départ. Le groupe est posé et mis à l'échelle par index.js. */
import { THREE, Kit, U, coul, borne, lisse, BRUIT } from '../socle/index.js';
import { finir, corne, gemme, etoile } from '../plateau/pieces/formes.js';
import { onde, halo, colonne, eclair, etoffe, matiereDouce, pose, V, plan, RANG } from './briques.js';

const rebond = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);
const met = (m, k) => { m.visible = k < 1 && k >= 0; m.userData.u.k.value = borne(k); };
const rond = (n, r, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + Math.random() * 0.5; f(Math.cos(a) * r, Math.sin(a) * r, a); } };

/* --- FOUDRE : trois coups, le sol qui brûle, le pion qui saute --- */
function foudre(E) {
  const G = new THREE.Group(); const B = eclair(); const B2 = eclair({ branches: 3 }); const o1 = onde('#9fc4ff'); const o2 = onde('#ffffff'); const l = halo('#5a86ff'); const haut = halo('#7f9aff');
  const uB = { k: { value: 0 } }; const brule = pose(new THREE.Mesh(plan().rotateX(-Math.PI / 2), matiereDouce({ uniforms: uB, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*3.3,1.);}', fragmentShader: `uniform float uT,k;varying vec2 v;${BRUIT}void main(){float d=length(v),a=atan(v.y,v.x),n=fb3(vec3(v*3.,2.)),r=.42+.5*pow(vn3(vec3(cos(a)*2.6,sin(a)*2.6,4.)),1.5);float m=smoothstep(r,r*.35,d+(n-.5)*.3);float fil=pow(1.-abs(fb3(vec3(v*5.,7.))-.5)*2.,14.);float al=m*.72*smoothstep(1.,.55,k);vec3 b=mix(vec3(2.6,.9,.2),vec3(.5,1.1,3.),smoothstep(.0,.4,.4-k))*(fil*2.+.5*smoothstep(.12,.0,abs(d-r*.8)))*m*pow(1.-k,2.2);gl_FragColor=vec4(b,al);}` })), 5);
  G.add(brule, o1, o2, B, B2, l, haut); let coup = 0; const COUPS = [0, 0.13, 0.3]; const ciel = V(); const sol = V(0, 0.05, 0);
  return { groupe: G, duree: 3.4, lance(c) { coup = 0; uB.k.value = 0; brule.position.y = 0.07; c.ciel = V((Math.random() - 0.5) * 7, 24, -3 - Math.random() * 4); }, maj(t, dt, c) {
    if (coup < 3 && t >= COUPS[coup]) {
      ciel.copy(c.ciel); ciel.x += (coup - 1) * 0.8; const b = coup === 1 ? B2 : B; b.trace(ciel, sol, 7.5); const f = [1, 0.55, 1.25][coup]; E.eclaire(f * 0.75, '#a9bfff'); E.secoue(0.35 * f); E.choc(c.i, 'foudre', f); coup += 1;
      E.etincelles.lance({ x: c.p.x, y: c.p.y + 0.15, z: c.p.z }, '#bcd4ff', { n: 26, force: 7 * c.e, etale: 1.2, vie: 0.7, poids: 11, taille: 0.2 * c.e, haut: 0.8, rayon: 0.3 });
      if (coup === 1) rond(9, 1, (x, z) => E.fumee.lance({ p: { x: c.p.x + x * 0.35, y: c.p.y + 0.15, z: c.p.z + z * 0.35 }, v: V(x * 2.6 * c.e, 0.7, z * 2.6 * c.e), couleur: '#8d8398', taille: 0.36 * c.e, grossit: 1.8, vie: 1.5, opacite: 0.5, monte: 0.7, frein: 2.4 }));
      if (coup === 3) for (let i = 0; i < 6; i++) E.fumee.lance({ p: { x: c.p.x + (Math.random() - 0.5) * 0.5, y: c.p.y + 0.4 + Math.random(), z: c.p.z }, v: V(0, 0.5, 0), couleur: '#57506a', taille: 0.24, grossit: 2.4, vie: 2, opacite: 0.42, monte: 0.9 });
    }
    const vif = (a, d) => (t < a ? 0 : Math.max(0, 1 - (t - a) / d) ** 1.4 * (0.72 + 0.28 * Math.sin(t * 95))); const f1 = Math.max(t < 0.13 ? vif(0, 0.24) : 0, vif(0.3, 0.42)); const f2 = vif(0.13, 0.2);
    for (const [b, f] of [[B, f1], [B2, f2]]) { b.visible = f > 0.01; const u = b.userData.u; u.f.value = f; u.l.value = 0.42 + 0.35 * f; u.bas.value = 1; }
    met(o1, t / 0.75); o1.scale.setScalar(3.1); o1.position.y = 0.1; met(o2, (t - 0.3) / 0.55); o2.scale.setScalar(2.1); o2.position.y = 0.14;
    const f = Math.max(f1, f2); l.visible = haut.visible = f > 0.01; l.position.y = 0.5; l.userData.u.z.value = 7; l.userData.u.f.value = 0.8 * f; haut.position.copy(c.ciel || V()).multiplyScalar(0.92); haut.userData.u.z.value = 15; haut.userData.u.f.value = 1.3 * f; uB.k.value = borne(t / 3.3); brule.visible = t > 0.02;
  } };
}

/* --- BOUCLIER : une bulle à facettes jaillit, le coup y glisse, l'emblème tourne devant --- */
function bouclier(E) {
  const G = new THREE.Group(); const u = { k: { value: 0 }, a: { value: 0 }, D: { value: V(0.3, 0.6, 0.75).normalize() } };
  const B = pose(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 5), etoffe({ side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec3 n,q,e;void main(){q=normalize(position);n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: `uniform float uT,k,a;uniform vec3 D;varying vec3 n,q,e;${BRUIT}
float hexa(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
void main(){float f=pow(1.-abs(dot(normalize(n),e)),2.2);vec2 p=vec2(atan(q.x,q.z)*2.6,q.y*3.4)*1.6;vec2 s=vec2(1.,1.7320508),h=s*.5,A=mod(p,s)-h,C=mod(p-h,s)-h;vec2 g=dot(A,A)<dot(C,C)?A:C;float b=smoothstep(.40,.5,hexa(g));vec2 id=p-g;float w=vn3(vec3(id*1.7,uT*1.3));float d=acos(clamp(dot(q,D),-1.,1.));float o=exp(-pow((d-k*3.2)*4.5,2.))*(1.-k*.6);float z=smoothstep(-1.,-.55,q.y);
vec3 c=mix(vec3(.12,.5,1.5),vec3(.5,1.35,1.8),f)*(f*1.35+.10+b*(.32+.7*o)+w*w*.16)+vec3(1.1,1.9,2.4)*o*(.45+b);gl_FragColor=vec4(c*a*z,1.);}` })));
  const k = new Kit(5); k.varie = 0.02; const ecu = (s) => [[0, -0.62], [0.3, -0.4], [0.48, -0.08], [0.5, 0.42], [0.22, 0.4], [0, 0.52], [-0.22, 0.4], [-0.5, 0.42], [-0.48, -0.08], [-0.3, -0.4]].map(([x, y]) => [x * s, y * s]);
  k.plaque('metal', '#ffc552', ecu(1), 0.1, 0, 0, -0.05, { bord: 0.03 }); k.plaque('metal', '#2f6fe0', ecu(0.82), 0.06, 0, 0, 0.05, { bord: 0.02 }); k.plaque('metal', '#ffe9b0', etoile(0.24, 0.1, 4), 0.05, 0, 0.02, 0.1, { bord: 0.012 }); const M = new THREE.Group(); M.add(finir(k, { ombre: false })); M.traverse((q) => { if (q.isMesh) { q.renderOrder = RANG; q.userData.menu = false; } });
  const o1 = onde('#7fd0ff'); const l = halo('#7fc8ff'); G.add(o1, l, B, M); let fait = false;
  return { groupe: G, duree: 1.7, lance() { fait = false; }, maj(t, dt, c) {
    if (!fait) { fait = true; E.eclaire(0.35, '#cfeaff'); E.etincelles.lance({ x: c.p.x + 0.5, y: c.p.y + c.h * 0.8, z: c.p.z + 0.9 }, '#a8e0ff', { n: 24, force: 6, etale: 1, vie: 0.6, poids: 4, taille: 0.16, haut: 0, rayon: 0.4 }); }
    const a = rebond(t / 0.22); const fin = lisse(1.2, 1.7, t); B.position.y = c.h * 0.5; B.scale.setScalar(c.h * 0.72 * a * (1 + 0.16 * fin)); u.k.value = borne(t / 0.8); u.a.value = (1 - fin) * (1.05 + 0.5 * Math.max(0, 1 - t * 3)); B.rotation.y = t * 0.35;
    met(o1, t / 0.7); o1.scale.setScalar(2.6); o1.position.y = 0.08; l.visible = true; l.position.y = c.h * 0.5; l.userData.u.z.value = c.h * 2.6; l.userData.u.f.value = 0.45 * (1 - fin) * (0.6 + Math.max(0, 1 - t * 2.5));
    M.visible = t < 1.45; const s = rebond((t - 0.06) / 0.3) * (1 - lisse(1.15, 1.45, t)); M.scale.setScalar(Math.max(0.001, s * 0.72)); M.position.copy(E.vers(c, c.h * 0.86, c.h * 0.5)); M.rotation.y = E.cap(c) + (1 - borne(t / 0.45)) * 5; M.rotation.z = Math.sin(t * 26) * 0.12 * Math.max(0, 1 - t * 2.4);
  } };
}

/* --- PIÈGE : les mâchoires sortent du sol et claquent --- */
function piege(E) {
  const G = new THREE.Group(); const moitie = (g) => {
    const k = new Kit(g); k.varie = 0.04; const n = 9; const R = 1.0; const pts = Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * Math.PI; return [Math.cos(a) * R, 0, Math.sin(a) * R]; }); k.tube('metal', '#5d5666', pts, 0.085, 44, 9); k.tube('metal', '#8c8496', pts.map(([x, y, z]) => [x * 0.97, 0.07, z * 0.97]), 0.035, 44, 7);
    for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI; const x = Math.cos(a); const z = Math.sin(a); const h = 0.46 + 0.14 * (i % 2); corne(k, 'metal', '#d8d0e0', [[x, 0.02, z], [x * 1.05, h * 0.5, z * 1.05 + 0.1], [x * 1.0, h, z * 1.05 + 0.34]], 0.11, 0.006, 8, 8); /* dents penchées vers l'extérieur : une fois refermées, elles se dressent */ }
    for (const s of [-1, 1]) { k.cyl('metal', '#c98a3a', 0.13, 0.13, 0.16, 16, s * R, -0.08, 0, { rx: 0 }); k.boule('metal', '#ffd070', 0.05, s * R, 0.1, 0, { n: 10 }); }
    const m = finir(k); const P = new THREE.Group(); P.add(m); return P;
  };
  const A = moitie(3); const B = moitie(8); const T = new THREE.Group(); T.add(A, B); B.rotation.y = Math.PI; const o1 = onde('#ff5a2a'); const o2 = onde('#ffb070'); const l = halo('#ff4a1a'); G.add(T, o1, o2, l); let clac = false;
  return { groupe: G, duree: 2.1, lance() { clac = false; }, maj(t, dt, c) {
    const monte = rebond(t / 0.16); const f = t < 0.2 ? 0 : borne((t - 0.2) / 0.09); const reb = t > 0.29 ? 0.16 * Math.exp(-(t - 0.29) * 9) * Math.abs(Math.sin((t - 0.29) * 26)) : 0; const ouvre = lisse(1.2, 1.55, t); const a = (f * f - reb) * 1.18 * (1 - ouvre);
    A.rotation.set(-a, 0, 0); B.rotation.set(-a, Math.PI, 0, 'YXZ'); T.position.y = -0.5 * (1 - monte) + 0.12 - 0.9 * lisse(1.5, 1.95, t); T.scale.setScalar(0.92 + 0.12 * c.h * 0.2); T.rotation.z = t > 0.29 ? Math.sin(t * 60) * 0.05 * Math.exp(-(t - 0.29) * 6) : 0;
    if (!clac && t >= 0.28) { clac = true; E.secoue(1); E.eclaire(0.3, '#ffb48a'); E.choc(c.i, 'piege', 1); E.alerte(1); E.etincelles.lance({ x: c.p.x, y: c.p.y + 1, z: c.p.z }, '#ffb45a', { n: 40, force: 6.5, etale: 1.3, vie: 0.7, poids: 10, taille: 0.24, haut: 0.5, rayon: 0.6 }); rond(12, 1, (x, z) => E.fumee.lance({ p: { x: c.p.x + x, y: c.p.y + 0.1, z: c.p.z + z }, v: V(x * 1.9, 0.6, z * 1.9), couleur: '#b89a80', taille: 0.3, grossit: 1.9, vie: 1.2, opacite: 0.5, monte: 0.4, frein: 2.6 })); }
    met(o1, (t - 0.28) / 0.8); o1.scale.setScalar(3.6); o1.position.y = 0.1; met(o2, (t - 0.36) / 0.6); o2.scale.setScalar(2.2); o2.position.y = 0.12; l.visible = t < 1.4; l.position.y = 0.4; l.userData.u.z.value = 5; l.userData.u.f.value = 0.9 * lisse(0, 0.2, t) * (1 - lisse(0.4, 1.4, t));
  } };
}

/* --- RENVOI : un miroir d'or se dresse, le trait frappe et repart --- */
function renvoi(E) {
  const G = new THREE.Group(); const M = new THREE.Group(); const k = new Kit(6); k.varie = 0.02; k.tore('metal', '#ffc552', 1, 0.085, 0, 0, 0, { n: 56 }); k.tore('metal', '#fff0c0', 0.88, 0.025, 0, 0, 0.05, { n: 56 }); k.cyl('metal', '#7a5bd8', 0.95, 0.95, 0.05, 48, 0, 0, -0.06, { rx: Math.PI / 2 });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; k.pousse(Math.cos(a), Math.sin(a), 0.03, 0, 1, 0, a - Math.PI / 2); if (i % 2) gemme(k, '#b98aff', 0.1, 0.1, 0, 0, 0.05, { rx: Math.PI / 2, n: 8 }); else corne(k, 'metal', '#ffd97a', [[0, 0.02, 0], [0, 0.17, 0], [0, 0.34, 0]], 0.09, 0.006, 5, 8); k.tire(); }
  M.add(finir(k, { ombre: false })); const u = { k: { value: 0 }, a: { value: 1 } };
  const G2 = pose(new THREE.Mesh(new THREE.CircleGeometry(0.9, 56), new THREE.ShaderMaterial({ fog: false, uniforms: { uT: U.t, ...u }, vertexShader: 'varying vec2 v;varying vec3 e;void main(){v=position.xy/.9;vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(p.xyz)+normalMatrix*vec3(0.,0.,1.)*.2;gl_Position=projectionMatrix*p;}', fragmentShader: `uniform float uT,k;varying vec2 v;varying vec3 e;${BRUIT}void main(){float d=length(v);vec3 c=mix(vec3(.06,.03,.24),vec3(.30,.22,.85),smoothstep(-1.,1.,v.y+.5*v.x+e.x*2.));float r=pow(max(0.,1.-abs(v.x*.8+v.y*.6-.25-e.x*1.5)*4.),2.)+.5*pow(max(0.,1.-abs(v.x*.8+v.y*.6+.05-e.x*1.5)*12.),2.);c+=vec3(.8,.75,1.3)*r*.7;c+=vec3(.12,.1,.3)*fb3(vec3(v*3.,uT*.6));float o=exp(-pow((d-k*1.4)*6.,2.))*(1.-k);c+=vec3(2.2,1.6,3.)*o;c+=vec3(1.,.8,2.)*exp(-d*d*9.)*pow(1.-k,3.)*3.;c*=.75+.4*(1.-d);gl_FragColor=vec4(c,1.);}` }))); G2.position.z = 0.045; M.add(G2); M.traverse((q) => { if (q.isMesh) { q.renderOrder = RANG; q.userData.menu = false; } });
  const T = [eclair({ pas: 18, branches: 0 }), eclair({ pas: 18, branches: 0 })]; for (const b of T) b.userData.u.c.value.set('#c08aff'); const o1 = onde('#b98aff'); const l = halo('#b58aff'); G.add(M, ...T, o1, l); let etape = 0;
  return { groupe: G, duree: 1.8, lance() { etape = 0; }, maj(t, dt, c) {
    const s = rebond(t / 0.24) * (1 - lisse(1.4, 1.75, t)); const face = E.vers(c, c.h * 0.55, c.h * 0.46); const cap = E.cap(c); M.visible = s > 0.01; M.position.copy(face); M.scale.setScalar(Math.max(0.001, s * c.h * 0.5)); M.rotation.y = cap + (1 - borne(t / 0.4)) * 4.5 + 0.08 * Math.sin(t * 5); M.rotation.x = t > 0.3 ? 0.22 * Math.exp(-(t - 0.3) * 6) * Math.sin((t - 0.3) * 24) : 0;
    const loin = (x) => V(face.x + Math.cos(cap) * x + Math.sin(cap) * 5, face.y + 5, face.z - Math.sin(cap) * x + Math.cos(cap) * 5);
    if (etape === 0 && t > 0.24) { etape = 1; T[0].trace(loin(-8), face, 0.7); } if (etape === 1 && t > 0.36) { etape = 2; T[1].trace(face, loin(9), 0.7); E.eclaire(0.35, '#d9c4ff'); E.secoue(0.2); E.etincelles.lance({ x: c.p.x + face.x * c.e, y: c.p.y + face.y * c.e, z: c.p.z + face.z * c.e }, '#d0a8ff', { n: 44, force: 6, etale: 1, vie: 0.8, poids: 3, taille: 0.3, haut: 0 }); }
    const f0 = t > 0.24 ? Math.max(0, 1 - (t - 0.24) / 0.3) : 0; const f1 = t > 0.36 ? Math.max(0, 1 - (t - 0.36) / 0.45) : 0; [f0, f1].forEach((f, i) => { T[i].visible = f > 0.01; T[i].userData.u.f.value = f; T[i].userData.u.l.value = 0.34; T[i].userData.u.bas.value = 1; }); u.k.value = t < 0.36 ? 0.999 : borne((t - 0.36) / 0.7);
    met(o1, (t - 0.36) / 0.7); o1.scale.setScalar(2.8); o1.position.y = 0.08; l.visible = true; l.position.copy(face); l.userData.u.z.value = c.h * 2.8; l.userData.u.f.value = 0.35 * s + 1.1 * f1;
  } };
}

/* --- PORTAIL : un tourbillon s'ouvre sous le pion, des anneaux montent --- */
function portail(E) {
  const G = new THREE.Group(); const u = { k: { value: 0 }, c: { value: coul('#3fc8ff').clone() }, d: { value: coul('#8a4bff').clone() } };
  const D = pose(new THREE.Mesh(plan().rotateX(-Math.PI / 2), matiereDouce({ uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*2.,1.);}', fragmentShader: `uniform float uT,k;uniform vec3 c,d;varying vec2 v;${BRUIT}void main(){float r=length(v),R=.86*k;if(r>1.)discard;float a=atan(v.y,v.x),w=a+3.4/(r+.22)-uT*5.;vec2 q=vec2(cos(w),sin(w))*r;float n=fb3(vec3(q*3.2,uT*.6)),b=pow(.5+.5*sin(w*3.),3.);float m=smoothstep(R,R-.05,r);vec3 o=mix(vec3(.015,.01,.09),mix(d,c,n)*1.5,smoothstep(.35,.8,n*.7+b*.45)*smoothstep(0.,.5,r));o+=vec3(1.4,1.8,2.2)*exp(-r*r*26.)*1.3;float an=exp(-pow((r-R)*16.,2.));o=o*m+mix(c,vec3(1.),.12)*an*1.7*step(.02,k);gl_FragColor=vec4(o,max(m*.94,an*.4));}` })), 6);
  const C = colonne('#5fc8ff'); const A = [0, 1, 2].map((i) => { const m = onde(i % 2 ? '#9a6bff' : '#6fdcff'); m.userData.u.e.value = 0.05; return m; }); const l = halo('#6fb8ff'); G.add(D, C, l, ...A); let fait = 0;
  return { groupe: G, duree: 1.5, lance() { fait = 0; }, maj(t, dt, c) {
    const k = rebond(t / 0.28) * (1 - lisse(1.05, 1.45, t)); u.k.value = k; D.visible = k > 0.01; D.position.y = 0.09; D.scale.setScalar(1.75); C.visible = k > 0.01; C.scale.set(1.25 * k + 0.01, c.h * 2.6, 1.25 * k + 0.01); C.userData.u.k.value = 0.6 * k; A.forEach((m, i) => { const q = (t * 1.5 - i * 0.24); m.visible = q > 0 && q < 1; m.position.y = 0.1 + q * c.h * 1.7; m.scale.setScalar(1.35 * (1 - 0.35 * q)); m.userData.u.k.value = 0.55 + 0.4 * q; m.userData.u.f.value = 3.4 * (1 - q); });
    l.visible = true; l.position.y = c.h * 0.4; l.userData.u.z.value = c.h * 3; l.userData.u.f.value = 0.3 * k; fait += dt * 60; while (fait > 1 && t < 1) { fait -= 1; const a = Math.random() * 6.28; E.etincelles.lance({ x: c.p.x + Math.cos(a) * 1.1, y: c.p.y + 0.1, z: c.p.z + Math.sin(a) * 1.1 }, Math.random() < 0.5 ? '#7fe0ff' : '#a880ff', { n: 1, force: 4.5, etale: 0.05, vie: 0.9, poids: -1, taille: 0.24, rayon: 0 }); }
  } };
}

/* --- AURA : bonus (rayons et étoiles qui montent) ou malédiction (anneau d'épines et volutes sombres) --- */
function aura(E) {
  const G = new THREE.Group(); const C = colonne('#ffffff'); const o1 = onde('#ffffff'); const o2 = onde('#ffffff'); const l = halo('#ffffff'); const u = { k: { value: 0 }, c: { value: new THREE.Color() }, a: { value: 1 } };
  const S = pose(new THREE.Mesh(plan().rotateX(-Math.PI / 2), etoffe({ uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*2.,1.);}', fragmentShader: `uniform float uT,k,a;uniform vec3 c;varying vec2 v;float an(float d,float r,float e){return smoothstep(e,0.,abs(d-r));}void main(){float d=length(v),t=atan(v.y,v.x);float w=t+uT*.7,z=t-uT*.45;float o=an(d,.9,.02)+an(d,.8,.012)+an(d,.42,.014);float s=abs(fract(w*8./6.28318)-.5)*2.;o+=smoothstep(.06,.0,abs(d-(.62+.17*s)))*.9*step(.44,d)*a;float p=abs(fract(z*12./6.28318)-.5);o+=step(.8,d)*step(d,.9)*smoothstep(.12,.06,p)*.7;float e=abs(fract(z*3./6.28318)-.5)*2.;o+=(1.-a)*smoothstep(.05,.0,abs(d-mix(.2,.78,e)))*.9*step(d,.8);float q=step(fract(t/6.28318+.25),k);gl_FragColor=vec4(c*(o*1.7+.12*smoothstep(1.,.2,d))*q*smoothstep(0.,.15,k),1.);}` })));
  G.add(S, C, o1, o2, l); let reste = 0; let f0 = 1;
  return { groupe: G, duree: 2.2, lance(c) { const col = coul(c.o.couleur || '#ffd27a').clone(); const m = Math.max(col.r, col.g, col.b); col.multiplyScalar(0.95 / Math.max(0.2, m)); for (const x of [C, o1, o2, l]) x.userData.u.c.value.copy(col); u.c.value.copy(col); u.a.value = c.o.ton === 'malus' ? 1 : 0; C.userData.u.m.value = c.o.ton === 'malus' ? -1 : 1; c.col = col; reste = 0; f0 = c.o.force ?? 1; }, maj(t, dt, c) {
    const malus = c.o.ton === 'malus'; const fin = 1 - lisse(1.55, 2.2, t); u.k.value = borne(t / 0.35) * (fin > 0.01 ? 1 : 0); S.visible = true; S.position.y = 0.09; S.scale.setScalar(1.55 * (0.9 + 0.1 * rebond(t / 0.4)) * (0.6 + 0.4 * fin)); S.material.opacity = fin; u.c.value.copy(c.col).multiplyScalar(fin * f0);
    C.visible = true; C.scale.set(1.05, c.h * (malus ? 1.25 : 1.9), 1.05); C.userData.u.k.value = 0.6 * lisse(0, 0.3, t) * fin * f0; met(o1, t / 0.7); o1.scale.setScalar(2.6); o1.position.y = 0.1; met(o2, (t - 0.18) / 0.8); o2.scale.setScalar(3.2); o2.position.y = 0.11; l.visible = true; l.position.y = c.h * 0.45; l.userData.u.z.value = c.h * 2.4; l.userData.u.f.value = (malus ? 0.3 : 0.3) * fin * f0;
    reste += dt * (malus ? 16 : 26); while (reste > 1 && t < 1.7) { reste -= 1; const a = Math.random() * 6.28; const r = 0.55 + 0.5 * Math.random(); if (malus) E.fumee.lance({ p: { x: c.p.x + Math.cos(a) * r * 1.2, y: c.p.y + 0.2, z: c.p.z + Math.sin(a) * r * 1.2 }, v: V(-Math.sin(a) * 1.5, 0.7, Math.cos(a) * 1.5), couleur: c.col.clone().lerp(new THREE.Color('#2a1440'), 0.5), taille: 0.3, grossit: 1.6, vie: 1.2, opacite: 0.75, monte: 0.8, feu: 0.12, frein: 0.8 }); E.etincelles.lance({ x: c.p.x + Math.cos(a) * r, y: c.p.y + 0.1 + (malus ? c.h : 0), z: c.p.z + Math.sin(a) * r }, c.col, { n: 1, force: malus ? 0.4 : 2.6, etale: 0.1, vie: 1, poids: malus ? 1.6 : -0.4, taille: 0.24, rayon: 0 }); }
  } };
}

export const SORTS = { lightning: foudre, shield: bouclier, trap: piege, reflect: renvoi, warp: portail, aura };
