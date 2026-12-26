/* ACCESSOIRES communs au laboratoire et à l'autel : verrerie, bougies, livres, plantes séchées, flammes, gouttes, placement à l'écran. */
import { THREE, U, coul, hasard, BRUIT, enrichir } from '../../socle/index.js';
import { oublier } from '../../socle/memoire.js';
import { corne, finir, V3 } from '../../plateau/pieces/formes.js';
export { V3 };
export const OR = '#d9a441', CUIVRE = '#b5703f', FER = '#3d3742', BOIS = '#6b4226', BOIS2 = '#8a5a34', CIRE = '#f0dcae';
/* Liquide de fiole : la couleur du sommet luit de l'intérieur, plus fort sur la tranche */
let pot; export const matPotion = () => pot ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12 }), { cle: 'potion', emission: '{float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.5);float b=smoothstep(.72,.8,vn3(vLoc*vec3(17.,17.,17.)-vec3(0.,uT*.7,0.)));totalEmissiveRadiance+=diffuseColor.rgb*(.10+.55*fr+.5*b);}' });
/* Fioles : [profil du verre], ouverture en haut. h = hauteur totale, r = rayon */
const FORMES = {
  ronde: [[.02, 0], [.3, .01], [.46, .1], [.5, .26], [.45, .42], [.28, .56], [.15, .63], [.13, .86], [.17, .9], [.17, .94]],
  conique: [[.02, 0], [.48, .01], [.5, .05], [.42, .24], [.2, .58], [.13, .68], [.13, .86], [.17, .9], [.17, .94]],
  haute: [[.02, 0], [.25, .01], [.29, .06], [.29, .6], [.24, .7], [.13, .76], [.13, .88], [.17, .91], [.17, .94]],
  bocal: [[.02, 0], [.38, .01], [.43, .06], [.43, .68], [.37, .78], [.33, .8], [.33, .86], [.37, .9], [.37, .93]],
  goutte: [[.02, 0], [.22, .02], [.4, .14], [.43, .28], [.3, .48], [.12, .7], [.1, .88], [.15, .92], [.15, .95]] };
export function fiole(k, forme, couleur, h, x, y, z, { plein = .55, bouchon = true, ry = 0 } = {}) {
  const F = FORMES[forme], lim = plein, L = []; for (let i = 0; i < F.length; i++) { const [r, v] = F[i], p = F[i - 1]; if (v <= lim) L.push([r * .88, Math.max(.03, v)]); else { if (p) { const q = (lim - p[1]) / (v - p[1]); L.push([(p[0] + (r - p[0]) * q) * .88, lim]); } break; } } L.push([.001, lim]);
  k.pousse(x, y, z, ry, h); k.tour('verre', '#cfe6ff', F, 20); if (couleur) k.tour('potion', couleur, L, 18);
  const [rc] = F.at(-1); k.tore('metal', OR, rc * .93, .022, 0, .84, 0, { rx: Math.PI / 2, n: 18 }); if (bouchon) k.cyl('bois', '#b98a55', rc * .86, rc * .7, .14, 12, 0, .88, 0); return k.tire();
}
/* Bougie coulée. Rend la position de la flamme (pour flammes()) dans le repère courant du kit */
export function bougie(k, x, y, z, h = .5, r = .1, { pied = true, L = null } = {}) {
  const a = k.r(0, 6); if (pied) { k.tour('metal', OR, [[r * 1.9, 0], [r * 2, .02], [r * 1.5, .05], [r * 1.2, .06], [r * 1.35, .1], [r * 1.1, .1]], 18, x, y, z); y += .07; }
  k.tour('cire', CIRE, [[r * 1.02, 0], [r, h * .5], [r * .97, h * .96], [r * .88, h], [r * .5, h - .03], [.001, h - .035]], 14, x, y, z); for (let i = 0; i < 4; i++) { const b = a + i * 1.7, l = h * k.r(.2, .6), d = r * .98; corne(k, 'cire', CIRE, [[x + Math.cos(b) * d, y + h - .01, z + Math.sin(b) * d], [x + Math.cos(b) * d * 1.04, y + h - l * .5, z + Math.sin(b) * d * 1.04], [x + Math.cos(b) * d * 1.02, y + h - l, z + Math.sin(b) * d * 1.02]], r * .16, r * .24, 5, 6, { bouts: true }); }
  k.cyl('lisse', '#2b1a14', .008, .01, .07, 5, x, y + h - .03, z); const p = V3(x, y + h + .01, z).applyMatrix4(k.M.at(-1)); if (L) L.push([p.x, p.y, p.z, .1 + r * .6, .26 + r * 1.2]); return p;
}
let cir; export const matCire = () => cir ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), { cle: 'cire', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.3)*.32;' });
/* Laiton, cuivre, fonte : métal qui reflète une pièce imaginaire (bougies chaudes, ciel violet), car la scène n'a pas d'image d'environnement */
let lai; export const matLaiton = () => lai ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .36, metalness: .55 }), { cle: 'laiton', couleur: '{float g=fb3(vLoc*4.);gH=.5*fb3(vLoc*9.);gR=.22*g-.08;diffuseColor.rgb*=.74+.5*g;}', normale: 'normal=bosse(-vViewPosition,normal,gH,.016,faceDirection);',
  emission: '{vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);vec3 e=mix(vec3(.10,.05,.14),vec3(.42,.34,.62),smoothstep(-.4,.9,R.y));e+=vec3(2.6,1.7,.85)*pow(max(0.,dot(R,normalize(vec3(-.55,.55,.62)))),14.);e+=vec3(.9,.7,1.7)*pow(max(0.,dot(R,normalize(vec3(.5,.35,-.8)))),7.);e+=vec3(.9,.5,.2)*smoothstep(.75,.95,sin(R.x*5.+1.)*sin(R.y*6.))*.35;totalEmissiveRadiance+=diffuseColor.rgb*e*.55;}' });
oublier(() => { pot = cir = lai = null; }); // matières refaites avec le monde suivant
export const clore = (k, o = {}) => finir(k, { ...o, matieres: { metal: matLaiton(), potion: matPotion(), cire: matCire(), ...o.matieres } });
/* Livre debout (dos vers +z) ou couché */
export function livre(k, c, l, h, p, x, y, z, { ry = 0, rz = 0, couche = false } = {}) {
  k.pousse(x, y, z, ry, 1, 0, rz); if (couche) k.pousse(0, l, 0, 0, 1, 0, -Math.PI / 2);
  k.boite('lisse', c, l, h, p); k.boite('platre', '#e9d6a6', l * .72, h * 1.004, p * .94, 0, -.002 * h, -p * .04); for (const v of [.14, .8]) k.boite('metal', OR, l * 1.05, h * .035, .012, 0, h * v, p / 2 - .003); k.boite('metal', OR, l * .5, h * .16, .012, 0, h * .45, p / 2 - .002); if (couche) k.tire(); return k.tire();
}
export const TEINTES = ['#7d2b35', '#2d4f7c', '#3d6b45', '#6a3f86', '#a5622a', '#275c63', '#8b2f56', '#54402f'];
export function rangee(k, x0, x1, y, z, hmax = .8, p = .34) { const r = k.r; for (let x = x0; x < x1 - .1;) { const l = r(.09, .19), h = hmax * r(.68, 1), pen = r() > .86 ? r(-.16, .16) : 0; livre(k, r.de(TEINTES), l, h, p * r(.85, 1), x + l / 2 + Math.abs(pen) * .3, y, z, { rz: pen }); x += l + .012 + Math.abs(pen) * h * .8; } }
/* Bouquet pendu la tête en bas. type : lavande, sauge, rose, epi */
export function bouquet(k, type, x, y, z, s = 1) {
  const r = k.r; k.pousse(x, y, z, r(0, 6), s); k.cyl('chaume', '#c9a66a', .012, .012, .35, 5, 0, -.05, 0); k.tore('chaume', '#d9b87a', .075, .024, 0, -.22, 0, { rx: Math.PI / 2, n: 12 }); k.tore('chaume', '#d9b87a', .078, .02, 0, -.255, 0, { rx: Math.PI / 2, n: 12 });
  const n = type === 'sauge' ? 8 : 10; for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / n), R = .27 * q, L = r(.75, 1.05), d = [Math.cos(a) * R, -.24 - L, Math.sin(a) * R]; corne(k, 'feuille', '#66743a', [[Math.cos(a) * .05 * q, -.05, Math.sin(a) * .05 * q], [Math.cos(a) * .06 * q, -.24, Math.sin(a) * .06 * q], d], .011, .008, 4, 4);
    const P = v => [d[0] * v, -.24 + (d[1] + .24) * v, d[2] * v];
    if (type === 'lavande') for (let j = 0; j < 6; j++) { const p = P(.62 + j * .08); k.boule('feuille', j % 2 ? '#8f62d6' : '#a884ea', .046 - j * .004, p[0], p[1], p[2], { n: 6, sy: 1.25 }); }
    if (type === 'rose') { const p = P(1); k.boule('feuille', '#d4567a', .085, ...p, { n: 8, sy: .9 }); k.boule('feuille', '#f08fa8', .05, p[0], p[1] - .05, p[2], { n: 7 }); }
    if (type === 'epi') for (let j = 0; j < 5; j++) { const p = P(.72 + j * .07); k.boule('feuille', '#e2b24a', .04, p[0], p[1], p[2], { n: 6, sy: 1.7 }); }
    if (type === 'sauge' || type === 'rose') for (let j = 0; j < (type === 'sauge' ? 6 : 2); j++) { const p = P(.35 + j * .13), b = a + j * 2.1; k.boule('feuille', j % 2 ? '#7f9a4a' : '#5f7f3e', .12, p[0] + Math.cos(b) * .07, p[1], p[2] + Math.sin(b) * .07, { n: 7, sx: .42, sy: 1.05, sz: .16, ry: -b, rz: .5 }); } }
  return k.tire();
}
/* Flammes tournées vers la caméra, un seul ordre de dessin. L = [[x, y, z, largeur, hauteur], …] */
export function flammes(L, { coeur = '#fff0b0', bord = '#ff8a24', force = 1 } = {}) {
  const q = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), u = { uT: U.t, a: { value: coul(coeur) }, b: { value: coul(bord) }, uA: { value: force } }, g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.attributes.position = q.attributes.position; g.instanceCount = L.length;
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(p => p.slice(0, 3))), 3)); g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap((p, i) => [p[3], p[4], (i * 7.31) % 50])), 3));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'attribute vec3 aP,aF;varying vec3 v;void main(){v=vec3(position.x*2.,position.y,aF.z);vec4 p=modelViewMatrix*vec4(aP,1.);float s=length(modelMatrix[1].xyz);vec3 h=normalize((modelViewMatrix*vec4(0.,1.,0.,0.)).xyz+vec3(0.,.0001,0.));p.xyz+=(vec3(1.,0.,0.)*position.x*aF.x*2.+h*position.y*aF.y)*s;gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform float uT,uA;uniform vec3 a,b;varying vec3 v;${BRUIT}void main(){float y=v.y,x=v.x;x+=(vn3(vec3(v.z,y*2.2-uT*2.4,uT*.6))-.5)*1.1*y+sin(uT*3.+v.z)*.06*y;float w=.6*sqrt(max(0.,sin(3.1416*pow(clamp(y*.98+.02,0.,1.),.62))))*(1.-.35*y),n=vn3(vec3(x*3.+v.z,y*4.-uT*4.,v.z));float d=1.-abs(x)/max(w,.001);float m=smoothstep(0.,.55,d-(n-.4)*.8*y)*smoothstep(1.,.75,y);vec3 c=mix(b,a,smoothstep(.35,.95,d+.35*(1.-y)-.2));c=mix(c,b*b*1.1,smoothstep(.16,.0,y)*.6);gl_FragColor=vec4(c*m*uA*1.9,1.);}` }));
  m.frustumCulled = false; m.renderOrder = 4; m.userData.u = u; return m;
}
/* Halo rond et doux, tourné vers la caméra (additif) */
export function lueur(taille, couleur, force = 1) { const u = { c: { value: coul(couleur).clone() }, f: { value: force }, z: { value: taille } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'uniform float z;varying vec2 v;void main(){v=position.xy*2.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*z;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float f;varying vec2 v;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(c*f*(d*d*.55+pow(d,6.)*1.2),1.);}' })); m.frustumCulled = false; m.renderOrder = 3; m.userData.u = u; return m; }
/* Rayons d'éclat qui tournent derrière un objet révélé */
export function soleil(taille, couleur) { const u = { uT: U.t, c: { value: coul(couleur).clone() }, f: { value: 0 }, z: { value: taille } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'uniform float z;varying vec2 v;void main(){v=position.xy*2.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*z;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float f,uT;varying vec2 v;void main(){float d=length(v),a=atan(v.y,v.x);float r=.5+.5*sin(a*9.+uT*.5),s=.5+.5*sin(a*14.-uT*.34+1.);float k=pow(max(0.,1.-d),1.6);gl_FragColor=vec4(c*f*k*(.18+.75*pow(r,3.)*.8+.5*pow(s,5.)+.9*pow(max(0.,1.-d*1.9),2.)),1.);}' })); m.frustumCulled = false; m.renderOrder = 2; m.userData.u = u; return m; }
/* Gerbe : gouttes ou étincelles lancées à la demande. g.lance(position, couleur, { n, force, etale, vie, poids }) puis g.maj(dt) */
export function gerbe(max = 90, etoile = false) {
  const P = new Float32Array(max * 3), C = new Float32Array(max * 3), S = new Float32Array(max), Q = Array.from({ length: max }, () => ({ v: V3(), t: 1, d: 0, g: 0, s: 0 })), g = new THREE.BufferGeometry(); let tete = 0; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.BufferAttribute(C, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: etoile ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uPx: U.px }, vertexShader: 'attribute vec3 aC;attribute float aS;uniform float uPx;varying vec3 c;void main(){c=aC;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=aS*projectionMatrix[1][1]*uPx/-q.z;}',
    fragmentShader: etoile ? 'varying vec3 c;void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float s=max(0.,1.-length(q));gl_FragColor=vec4((c+vec3(.4)*s*s)*(pow(s,3.)*1.5+s*s*.05/(q.x*q.y*9.+.035))*1.5,1.);}' : 'varying vec3 c;void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.)discard;float r=smoothstep(.45,1.,d),h=smoothstep(.34,.0,length(q-vec2(-.32,-.36)));gl_FragColor=vec4(c*(.85+.9*r)+vec3(1.4)*h,smoothstep(1.,.86,d)*(.72+.28*r));}' })); m.frustumCulled = false; m.renderOrder = 7;
  return Object.assign(m, { lance(p, couleur, { n = 24, force = 3, etale = .5, vie = .8, poids = 9, taille = .12, rayon = .1, haut = 1 } = {}) { const c = coul(couleur); for (let i = 0; i < n; i++) { const j = tete++ % max, q = Q[j], a = Math.random() * 6.283, e = Math.sqrt(Math.random()), f = force * (.55 + .6 * Math.random()); P[j * 3] = p.x + Math.cos(a) * rayon * e; P[j * 3 + 1] = p.y; P[j * 3 + 2] = p.z + Math.sin(a) * rayon * e; q.v.set(Math.cos(a) * e * etale * f, haut * f * (etoile && !haut ? 0 : 1 - .4 * e) + (haut ? 0 : (Math.random() * 2 - 1) * f * etale), Math.sin(a) * e * etale * f); q.t = 0; q.d = vie * (.6 + .6 * Math.random()); q.g = poids; q.s = taille * (.5 + Math.random()); const l = .8 + .5 * Math.random(); C.set([c.r * l, c.g * l, c.b * l], j * 3); } g.attributes.aC.needsUpdate = true; },
    maj(dt) { for (let j = 0; j < max; j++) { const q = Q[j]; if (q.t >= 1) { S[j] = 0; continue; } q.t += dt / q.d; q.v.y -= q.g * dt; if (etoile) q.v.multiplyScalar(Math.exp(-dt * 1.6)); P[j * 3] += q.v.x * dt; P[j * 3 + 1] += q.v.y * dt; P[j * 3 + 2] += q.v.z * dt; S[j] = q.s * Math.min(1, (1 - q.t) * 2.2); } g.attributes.position.needsUpdate = g.attributes.aS.needsUpdate = true; } });
}
/* Dessin sur toile → texture. f(x, L, H) dessine */
export function dessin(L, H, f) { const c = document.createElement('canvas'); c.width = L; c.height = H; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; f?.(x, L, H); t.userData = { c, x }; return t; }
/* Zone de toucher ajustée : une boîte invisible épouse l'objet, sans ses halos ni l'excès dû à son inclinaison */
export function zoneJuste(E, parent, [l, h, p], [x, y, z], o) { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p)); m.visible = false; m.position.set(x, y, z); const el = E.zone(m, o); parent.add(m); return el; }
/* Ombres et occlusion retirées là où elles ne se voient pas */
export function allege(g, ombre, contact = /^$/) { g.traverse(o => { if (!o.geometry) return; if (ombre.test(o.name)) o.castShadow = false; if (o.material.transparent || contact.test(o.name)) o.userData.menu = true; }); }
/* Astre peint : disque éclairé d'un côté, mers et cratères */
export function astre(r, clair, sombre, force = 1) { const t = dessin(1024, 512, (x, L, H) => { const q = hasard(6); x.fillStyle = clair; x.fillRect(0, 0, L, H); x.globalAlpha = .13; for (let i = 0; i < 150; i++) { x.fillStyle = i % 3 ? sombre : '#ffffff'; x.beginPath(); x.ellipse(q(0, L), q(0, H), q(8, 80), q(6, 40), q(0, 3), 0, 7); x.fill(); } x.globalAlpha = .4; for (let i = 0; i < 46; i++) { const a = q(0, L), b = q(40, H - 40), c = q(4, 17); x.fillStyle = sombre; x.beginPath(); x.arc(a, b, c, 0, 7); x.fill(); x.fillStyle = clair; x.beginPath(); x.arc(a + c * .25, b + c * .25, c * .85, 0, 7); x.fill(); } }); return new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24), new THREE.ShaderMaterial({ uniforms: { t: { value: t }, f: { value: force }, o: { value: coul(sombre) } }, vertexShader: 'varying vec2 v;varying vec3 n;void main(){v=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;uniform float f;uniform vec3 o;varying vec2 v;varying vec3 n;void main(){float l=smoothstep(-.35,.85,dot(n,normalize(vec3(-.55,.45,.6))));gl_FragColor=vec4(mix(o*.35,texture2D(t,v).rgb,l)*f*(.35+.65*l),1.);}' })); }
/* Place un objet là où l'on veut à l'écran, pour la caméra au repos d'une vue { cible, dist, az, el, fov }. r.poser(objet, x, y en pixels, distance, pixels par unité) */
export function repere(vue) {
  const c = new THREE.PerspectiveCamera(vue.fov || 30, innerWidth / innerHeight, .1, 400), a = (vue.az || 0) * Math.PI / 180, h = (vue.el ?? 12) * Math.PI / 180, d = vue.dist * Math.max(1, 1.6 / c.aspect), o = V3(...vue.cible); c.position.set(o.x + Math.sin(a) * Math.cos(h) * d, o.y + Math.sin(h) * d, o.z + Math.cos(a) * Math.cos(h) * d); c.lookAt(o); c.updateMatrixWorld();
  const T = Math.tan((vue.fov || 30) * Math.PI / 360), av = V3(0, 0, -1).applyQuaternion(c.quaternion), dr = V3(1, 0, 0).applyQuaternion(c.quaternion), ha = V3(0, 1, 0).applyQuaternion(c.quaternion);
  const r = { camera: c, d, px: q => 2 * T * q / innerHeight, point: (x, y, q = d) => c.position.clone().addScaledVector(av, q).addScaledVector(dr, (x - innerWidth / 2) * r.px(q)).addScaledVector(ha, (innerHeight / 2 - y) * r.px(q)), poser(ob, x, y, q = d, n = 100) { ob.position.copy(r.point(x, y, q)); ob.quaternion.copy(c.quaternion); ob.scale.setScalar(n * r.px(q)); return ob; } }; return r;
}
/* Glisser un objet : f.debut(), f.bouge(x, y), f.fin(x, y, simple) ; un simple toucher, ou la touche Entrée, donne simple = vrai */
export function glisser(el, f) {
  let p = null, long = false; el.style.touchAction = 'none'; el.classList.add('glisse');
  el.addEventListener('pointerdown', e => { if (e.button) return; p = [e.clientX, e.clientY]; long = false; try { el.setPointerCapture(e.pointerId); } catch { /* doigt déjà levé */ } });
  el.addEventListener('pointermove', e => { if (!p) return; if (!long && Math.hypot(e.clientX - p[0], e.clientY - p[1]) > 10) { long = true; f.debut?.(); } if (long) f.bouge?.(e.clientX, e.clientY); });
  const fin = e => { if (!p) return; p = null; if (long) f.fin?.(e.clientX, e.clientY, false); }; el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
  el.addEventListener('click', e => { if (long && e.detail) { long = false; return; } f.fin?.(e.clientX, e.clientY, true); });
}
