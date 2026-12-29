/* LE PUBLIC : une seule troupe pour toutes les tribunes de l'île. La « vague » en fait le tour (iA.x : place dans la vague), les supporters d'un camp se lèvent quand il marque (uJ),
   et une personne sur neuf tient une écharpe au-dessus de sa tête. Tout bouge dans la carte graphique. */
import { THREE, Kit, coul, enrichir, hasard, U } from '../../socle/index.js';
import { oublier } from '../../socle/memoire.js';
import { PEAUX, POILS } from './effectif.js';
import { C, PI, allege, tige } from './communs.js';
let forme; oublier(() => { forme = undefined; });
function silhouette() { // rôles : 1 haut, 2 peau, 3 cheveux, 4 bas, 5 bras, 6 écharpe
  if (forme) return forme; const k = new Kit(1), w = '#ffffff', R = [], J = [], n = allege() ? 5 : 6; k.varie = 0; const f = (role, g, x = 0) => { const d = (k.lots.lisse?.p.length || 0) / 3; g(); for (let i = d; i < k.lots.lisse.p.length / 3; i++) { R.push(role); J.push(x); } };
  const boule = new THREE.SphereGeometry(1, 6, allege() ? 3 : 4), calotte = new THREE.SphereGeometry(1, allege() ? 5 : 7, 2, 0, 2 * PI, 0, PI / 2); f(1, () => k.cyl('lisse', w, .05, .068, .165, n, 0, .03, 0, { ouvert: true })); f(4, () => k.add('lisse', new THREE.BoxGeometry(.13, .05, .13), w, { y: .025, z: .06 })); f(2, () => k.add('lisse', boule, w, { y: .245, z: .008, sx: .064, sy: .066, sz: .064 })); f(3, () => k.add('lisse', calotte, w, { y: .25, z: -.01, sx: .071, sy: .073, sz: .071, rx: -.38 }));
  for (const s of [-1, 1]) f(5, () => { tige(k, 'lisse', w, [s * .062, .175, 0], [s * .078, .03, 0], .021, .018, 4); }, s); f(6, () => { for (let i = 0; i < 4; i++) for (const ry of [0, PI]) k.add('lisse', new THREE.PlaneGeometry(.075, .055), i % 2 ? '#6a6a6a' : w, { x: -.113 + i * .075, y: .385, z: .03, ry }); });
  const L = k.lots.lisse, g = new THREE.BufferGeometry(); for (const [m, a, s] of [['position', L.p, 3], ['normal', L.n, 3], ['color', L.c, 3], ['aR', R, 1], ['aJ', J, 1]]) g.setAttribute(m, new THREE.Float32BufferAttribute(a, s)); return forme = g;
}
export class Public {
  constructor(graine = 31) { this.L = []; this.r = hasard(graine); this.uJ = { value: new THREE.Vector2() }; }
  /* camp : 0 ou 1 (supporters), −1 : neutre ; onde : place dans la vague (0 à 1), ou −1 ; teintes : couleurs de hauts préférées */
  assoir(x, y, z, ry, { camp = -1, onde = -1, teintes = null, s = 1 } = {}) { const r = this.r, V = [C.orange, C.bleu, C.or, C.creme, C.sarcelle, C.rouge, C.violet, C.vert, C.rose, C.ciel]; this.L.push({ x, y, z, ry: ry + r(-.22, .22), s: s * r(.9, 1.1), camp, onde, c: teintes && r() < .74 ? r.de(teintes) : r.de(V), e: r() < .11 ? 1 : 0, ph: r(0, 6.28) }); }
  maille(parent) {
    const N = this.L.length, r = this.r, g = silhouette().clone(), I = { iM: [], iP: [], iC: [], iS: [] }, A = []; for (const p of this.L) { for (const [m, v] of [['iM', p.c], ['iP', r.de(PEAUX)], ['iC', r.de(POILS)], ['iS', r.de(['#2d3556', '#4a4652', '#3b5a8a', '#6a5a48', '#242638'])]]) { const c = coul(v); I[m].push(c.r, c.g, c.b); } A.push(p.onde, p.ph, p.e, p.camp); }
    for (const [m, v] of Object.entries(I)) g.setAttribute(m, new THREE.InstancedBufferAttribute(new Float32Array(v), 3)); g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4));
    const m = enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), { cle: 'collectifs-public', uniforms: { uJ: this.uJ }, teteV: 'attribute float aR,aJ;attribute vec4 iA;attribute vec3 iM,iP,iC,iS;uniform vec2 uJ;', // iA : vague, phase, écharpe, camp
      sommet: `{float R=aR;vColor.rgb=color*(R<1.5?iM:R<2.5?iP:R<3.5?iC:R<4.5?iS:iM);float d=fract(iA.x-uT/12.5),w=iA.x<0.?0.:smoothstep(0.,.03,d)*smoothstep(.13,.07,d);float j=iA.w<-.5?.5*max(uJ.x,uJ.y):iA.w<.5?uJ.x:uJ.y;w=max(w,j*(.62+.38*sin(uT*6.2+iA.y)));w=max(w,.16*max(0.,sin(uT*.9+iA.y*3.)));
float leve=max(w,iA.z*.93),b=.09*w+.012*sin(uT*1.7+iA.y);if(R>4.5&&R<5.5){float a=.35+2.45*leve,s=sin(a),c=cos(a);vec2 q=transformed.yz-vec2(.175,0.);transformed.yz=vec2(.175,0.)+vec2(c*q.x+s*q.y,-s*q.x+c*q.y);transformed.x+=aJ*.02*leve;}if(R>5.5&&iA.z<.5)transformed=vec3(0.,.1,0.);if(R<3.5||R>4.5)transformed.y+=b;transformed.x+=transformed.y*.12*sin(uT*1.3+iA.y)*iA.z;}` });
    const o = new THREE.InstancedMesh(g, m, N), O = new THREE.Object3D(); this.L.forEach((p, i) => { O.position.set(p.x, p.y, p.z); O.rotation.set(0, p.ry, 0); O.scale.setScalar(p.s); O.updateMatrix(); o.setMatrixAt(i, O.matrix); }); o.castShadow = false; o.receiveShadow = true; o.frustumCulled = false; o.name = 'public'; o.userData.vif = true; parent.add(o); return o;
  }
  /* Un camp a marqué : la joie monte vite et retombe en cinq secondes */
  joie(a, b) { this.uJ.value.set(a, b); }
}
