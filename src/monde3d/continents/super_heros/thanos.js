/* LE CLAQUEMENT DE DOIGTS : sur la ligne du crépuscule, le titan violet en armure d'or lève le gant aux six pierres et claque des doigts ; un éclair blanc,
   et la moitié de la foule massée devant lui part en cendres orangées, emportées par le vent… avant de revenir, pour le prochain claquement. */
import { THREE, U, hasard } from '../../socle/index.js';
import { PI, sin, bx, barre, perle, acteur, equipier, TITAN } from './communs.js';
const OR = '#e8b43a', P = 9, PIERRES = ['#3a7aff', '#ffd23a', '#ff2a2a', '#b04aff', '#3aff6a', '#ff8a2a'];
const fondu = u => u < .12 ? 1 : u < .34 ? 1 - (u - .12) / .22 : u < .88 ? 0 : Math.min(1, (u - .88) / .08);
/* Le gant : main dorée surdimensionnée, six pierres sur les jointures et le dos */
const gant = (q, [x, y, z]) => { q.boule('dore', OR, 1, x, y - .02, z, { sx: .09, sy: .1, sz: .08, n: 10 }); for (let i = 0; i < 4; i++) barre(q, 'dore', OR, [x - .05 + i * .033, y - .06, z + .03], [x - .055 + i * .036, y - .16, z + .05], .03, 5); barre(q, 'dore', OR, [x + .06, y - .02, z + .02], [x + .1, y - .1, z + .06], .032, 5);
  PIERRES.forEach((c, i) => perle(q, 'lumineux', c, .03, x - .05 + (i % 5) * .025, y - .06 - (i === 5 ? -.06 : 0), z - .07 - (i === 5 ? -.02 : 0), { sz: .6 })); q.cyl('dore', OR, .07, .06, .1, 10, x, y + .03, z); };
/* Cendres : chaque grain part d'un corps, à son heure, et file avec le vent */
function cendres(L) {
  const r = hasard(41), p = [], a = []; for (const [x, z, s] of L) for (let i = 0; i < 70; i++) { p.push(x + r(-.16, .16) * s, r(.05, 1.0) * s, z + r(-.1, .1) * s); a.push(r(), r(.5, 1.4), r()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(a, 3));
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.t, uPx: U.px }, vertexShader: `attribute vec3 aG;uniform float uT,uPx;varying float vA;void main(){float u=fract(uT/${P}.),q=clamp((u-.12-.18*position.y*.6-aG.x*.05)/.4,0.,1.);vA=q>0.?(1.-q)*(1.-q):0.;
    vec3 p=position+vec3(1.6*q*aG.y+.3*sin(q*9.+aG.z*6.),1.1*q*q+.4*q,-.4*q*aG.z);vec4 e=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=min(30.,.04*projectionMatrix[1][1]*uPx/-e.z)*(vA>0.?1.:0.);}`,
    fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord*2.-1.);if(d>1.||vA<.01)discard;gl_FragColor=vec4(mix(vec3(.32,.24,.2),vec3(.85,.5,.25),vA),vA);}' }));
  o.frustumCulled = false; o.renderOrder = 3; o.name = 'cendres'; return o;
}
export function thanos(k, T) {
  /* le titan : armure bleue et or, menton strié, épaulières et cimier */
  k.boule('roche', '#6f6270', 1, 0, -.05, -.75, { sx: 1.15, sy: .22, sz: .9, n: 12 });
  const n = T.ici(k), Th = acteur(T, n, { y: .1, z: -.7, s: 2.5 }, { haut: '#2c4a9c', bas: '#2c4a9c', peau: TITAN, coupe: 'aucun', pieds: OR, pas: .1, main: (q, v, m) => { if (v < 0) gant(q, m); },
    plus: (q, a) => { for (const v of [-1, 1]) { q.boule('dore', OR, .085, v * .13, .7, 0, { sy: .7, n: 10 }); bx(q, 'lisse', '#6a4a96', .012, .045, .01, v * .028, a.T - .085, .118); } q.dome('dore', OR, .14, 0, a.T + .03, -.012, { n: 12 }); for (const v of [-1, 1]) barre(q, 'dore', OR, [v * .11, a.T + .1, 0], [v * .16, a.T + .2, -.02], .04, 5); q.cyl('dore', OR, .12, .12, .06, 12, 0, .4, 0, { sz: .8 }); } }, 'gd');
  Th.d.rotation.set(-.3, 0, .25);
  const E = T.piece(Th.g, q => q.boule('lumineux', '#ffe9a8', .2, 0, 0, 0, { n: 12 }), { x: -.05, y: -.42, z: .08, s: .01, eclat: 1.8 });
  T.anime(t => { const u = t / P % 1, c = u > .05 && u < .1 ? 1 : 0; Th.g.rotation.set(-2.85 + .1 * c, 0, -.15); Th.corps.rotation.y = .08 * sin(t * .5); E.scale.setScalar(u > .08 && u < .2 ? .01 + .6 * Math.sin((u - .08) / .12 * PI) : .01); });
  /* la foule : un sur deux s'en va en cendres */
  const r = hasard(23), F = [], C = []; for (let i = 0; i < 8; i++) { const x = -2.1 + i * .6 + r(-.12, .12), z = 1.75 + (i % 2) * .5 + r(-.1, .1), o = { p: i, ch: i + 2, haut: ['#e24a3a', '#3a8ad8', '#f0c030', '#5ab04a', '#d860a8', '#f08a2a', '#7a5ad0', '#2ab0a0'][i], bas: i % 3 ? '#3a3a5a' : '#6a5040', coupe: i % 3 ? 'court' : 'long', g: i % 2 ? 'bas' : 'montre', d: i % 4 ? 'bas' : 'bouche' };
    if (i % 2) { F.push(T.piece(n, q => equipier(q, 0, 0, 0, 0, o), { x, z, ry: r(-.4, .4), s: 1.05 })); C.push([x, z, 1.05]); } else equipier(k, x, 0, z, r(-.4, .4), { ...o, s: 1.05 }); }
  T.anime(t => { const f = fondu(t / P % 1); for (const o of F) o.scale.setScalar(Math.max(.001, f)); });
  return cendres(C);
}
