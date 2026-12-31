/* LA COLLINE MAUVE DU CRÉPUSCULE : sur la crête, un banc et un réverbère allumé ; le couple danse les claquettes, elle en robe jaune, lui en chemise blanche et cravate, et elle tournoie de temps en temps.
   Derrière, la grande toile peinte du studio, tenue par des étais : le ciel rose et mauve où les étoiles s'allument, le soleil qui se couche, la ville qui scintille en contrebas. Repère : le haut de la colline, la vue vers +z. */
import { THREE, U, PI, TAU, sin, abs, bx, barre, lum, acteur, lisse, phase, jupon, cravate } from './communs.js';
import { lisserPoints } from '../../socle/index.js';
export function colline(k, T) {
  const n = T.ici(k);
  k.dans(-1.05, 0, -.2, .45, 1, () => { for (let i = 0; i < 3; i++) bx(k, 'bois', '#7a4a2e', 1.25, .045, .1, 0, .4, -.13 + i * .12); for (let i = 0; i < 2; i++) bx(k, 'bois', '#7a4a2e', 1.25, .09, .04, 0, .55 + i * .14, -.25, 0, -.12); for (const v of [-1, 1]) { barre(k, 'metal', '#2a2a3a', [v * .55, 0, .1], [v * .55, .42, .05], .05); barre(k, 'metal', '#2a2a3a', [v * .55, 0, -.18], [v * .55, .8, -.28], .05); } });
  k.tour('metal', '#25303e', [[.17, 0], [.17, .12], [.11, .2], [.075, .5], [.055, 2.35], [.09, 2.42]], 10, .95, 0, -.45); lum(k, 2.6, q => q.boule('lumineux', '#ffe2a0', .21, .95, 2.65, -.45, { n: 14, sy: 1.25 })); k.cone('metal', '#25303e', .19, .16, 10, .95, 2.86, -.45); k.tore('metal', '#25303e', .12, .02, .95, 2.42, -.45, { rx: PI / 2, n: 12 });
  /* le couple : elle en robe jaune à jupe ample, lui en chemise blanche, cravate et pantalon gris */
  const mia = acteur(T, n, { x: .32, z: .3, s: 1.35 }, { haut: '#ffcc22', bas: '#f2cba8', p: 2, ch: 0, coupe: 'long', pieds: '#ffcc22' }, 'gd'), jm = jupon(T, mia.corps, '#ffcc22', { r: .3, h: .37 });
  const seb = acteur(T, n, { x: -.32, z: .3, s: 1.35 }, { haut: '#f6f4ee', bas: '#3c3c4c', p: 0, ch: 1, pieds: '#2a2024', plus: q => cravate(q, '#2a2a3a') }, 'gd');
  T.anime(t => { const u = phase(t, 9), tour = lisse(.72, .92, u) * TAU * 2, w = t * 5.2; mia.corps.position.y = .05 * abs(sin(w)); seb.corps.position.y = .05 * abs(sin(w + 1.6)); mia.corps.rotation.y = -.65 + .25 * sin(t * 1.3) + tour; seb.corps.rotation.y = .65 + .25 * sin(t * 1.3 + .5) + (u > .3 && u < .5 ? lisse(.3, .5, u) * TAU : 0);
    mia.g.rotation.set(-.3, 0, -.8 - .5 * sin(w * .5)); mia.d.rotation.set(-.3, 0, .8 + .5 * sin(w * .5 + 1)); seb.g.rotation.set(-.6 + .5 * sin(w * .5), 0, -.4); seb.d.rotation.set(-.6 - .5 * sin(w * .5), 0, .4); const f = u > .72 && u < .94 ? 1.35 : 1; jm.scale.set(f, 2 - f, f); });
}
/* La toile de fond : une bande courbe le long du bord, peinte au pinceau (dégradé, soleil, collines, lumières de la ville, étoiles) ; son dos est en toile écrue. ile = l'île, pts = [x, z] du pied */
export function toile(k, G, ile, pts, haut = 5.0) {
  const P = lisserPoints(pts, 40), N = P.length - 1, H = (x, z) => ile.hauteur(x, z) - .2, geo = new THREE.BufferGeometry(), V = [], UV = [], I = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= 6; j++) { const [x, z] = P[i], b = H(x, z); V.push(x, b + (haut - b) * j / 6, z); UV.push(i / N, j / 6); if (i < N && j < 6) { const a = i * 7 + j; I.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); geo.setIndex(I);
  const o = new THREE.Mesh(geo, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: U.t }, vertexShader: 'varying vec2 vU;varying float vY;void main(){vU=uv;vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uT;varying vec2 vU;varying float vY;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float v=clamp((vY-.4)/${(haut - .4).toFixed(2)},0.,1.),u=vU.x*8.;if(!gl_FrontFacing){float b=step(.94,fract(vU.x*9.))+step(.96,fract(v*3.));gl_FragColor=vec4(mix(vec3(.82,.76,.62),vec3(.5,.36,.24),b)*.9,1.);return;}
vec3 c=mix(vec3(1.,.66,.42),vec3(1.,.42,.66),smoothstep(.05,.24,v));c=mix(c,vec3(.68,.36,.82),smoothstep(.22,.46,v));c=mix(c,vec3(.27,.2,.56),smoothstep(.44,.74,v));c=mix(c,vec3(.12,.1,.32),smoothstep(.72,1.,v));
c+=vec3(1.,.5,.6)*.18*smoothstep(.02,0.,abs(v-.3-.03*sin(u*1.7+1.)))*smoothstep(.3,.7,fract(u*.21));
vec2 s=vec2((vU.x-.32)*1.9,v-.17);float d=length(s);c=mix(c,vec3(1.,.86,.62),smoothstep(.11,.1,d));c+=vec3(1.,.55,.5)*.35*smoothstep(.3,.1,d);
float cr=.15+.035*sin(u*2.3)+.02*sin(u*7.1+1.);if(v<cr){c=vec3(.2,.13,.33)*(.8+.4*v/cr);vec2 g=vec2(vU.x*210.,v*70.),f=fract(g)-.5;float k=h(floor(g));if(k>.7&&v<cr-.015)c=mix(c,mix(vec3(1.,.82,.45),vec3(1.,.95,.85),fract(k*7.)),smoothstep(.32,.12,length(f))*(.6+.4*sin(uT*2.+k*40.)));}
else if(v>.4){vec2 g=vec2(vU.x*90.,v*34.),f=fract(g)-.5;float k=h(floor(g));if(k>.9)c+=vec3(1.,.95,.85)*smoothstep(.22,.04,length(f))*(.55+.45*sin(uT*1.7+k*60.))*smoothstep(.4,.6,v);}
gl_FragColor=vec4(c,1.);}` }));
  o.name = 'toile'; G.add(o);
  /* barre du haut, étais et sacs de sable au dos */
  k.tube('bois', '#8a6040', P.map(([x, z]) => [x, haut + .05, z]), .07, 40, 6); for (let i = 3; i < N; i += 7) { const [x, z] = P[i], [a, b] = P[i + 1], l = Math.hypot(a - x, b - z), nx = (b - z) / l, nz = -(a - x) / l, y = H(x, z) + .2, q = [x + nx * 1.3, H(x + nx * 1.3, z + nz * 1.3) + .2, z + nz * 1.3]; barre(k, 'bois', '#b98a58', [x + nx * .06, haut * .7, z + nz * .06], q, .08); barre(k, 'bois', '#b98a58', [x + nx * .06, y, z + nz * .06], q, .07); k.boule('tissu', '#c79a62', .16, q[0], q[1] + .06, q[2], { n: 8, sy: .55, sx: 1.3 }); }
}
