/* LA NUIT DE GOTHAM ET LE SOLEIL DE LA GRANDE VILLE. Rien n'est modelé sombre : chaque matière de l'île est doublée, et la carte graphique l'éteint en bleu nuit à l'ouest de la ligne du crépuscule, après l'éclairage.
   Ce qui brille (fenêtres, néons, signal) reste allumé ; la route garde la lumière de ses réverbères ; quelques flaques de lumière chaude (spots : [x, y, z, rayon]) éclairent
   les héros de la nuit comme sous un projecteur ; sur la ligne elle-même, une bande dorée de soleil couchant.
   repeindre() se pose en dernier : ce qu'on ajoute ensuite garde le plein jour partout. */
import { THREE, U } from '../../socle/index.js';
/* d > 0 : côté jour. La même courbe que crepuscule() dans plan.js */
const f = v => v.toFixed(2);
export const GLSL = S => /* glsl */`
const vec4 SP[${S.length}]=vec4[${S.length}](${S.map(v => `vec4(${v.map(f).join(',')})`).join(',')});
float spot(vec3 p){float e=0.;for(int i=0;i<${S.length};i++){e=max(e,1.-smoothstep(SP[i].w*.3,SP[i].w,distance(p,SP[i].xyz)));}return e;}
float dJour(vec3 p,float t){float x=-1.9+.9*sin(p.z*.31+.4)+.16*sin(p.z*1.3+t*.5);return p.x-x;}
vec3 nuitG(vec3 c,vec3 p,float t){float d=dJour(p,t),k=smoothstep(-1.1,1.1,d),zr=2.3*sin(3.14159*p.x/11.)*(1.-.55*pow(abs(p.x/22.),4.));
 float rue=(1.-smoothstep(.85,1.7,abs(p.z-zr)))*(1.-smoothstep(.2,.6,p.y));vec3 r=c/(1.+c);float l=dot(r,vec3(.3,.55,.15));
 vec3 n=mix(vec3(l),r,.5)*vec3(.13,.16,.31)+vec3(.003,.005,.012);n=mix(n,r*vec3(.5,.4,.26),.7*rue);n=mix(n,r*vec3(.66,.56,.44),.8*spot(p));
 float b=exp(-d*d*.55)*(1.-k*.4);return mix(n,c,k)+c*vec3(.55,.24,.08)*b*.8;}
`;
export function creerNuit(G, spots) {
  const code = GLSL(spots);
  const m4 = new THREE.Matrix4(), uni = { uNuit: { value: m4 }, uTn: U.t }, sac = new Map();
  const doubler = m => { let c = sac.get(m); if (c) return c; c = m.clone(); const f = m.onBeforeCompile, cle = m.customProgramCacheKey();
    c.onBeforeCompile = (s, r) => { f.call(m, s, r); Object.assign(s.uniforms, uni);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uNuit;varying vec3 vIleN;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 qI=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nqI=instanceMatrix*qI;\n#endif\nvIleN=(uNuit*(modelMatrix*qI)).xyz;}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uTn;varying vec3 vIleN;\n${code}`).replace('#include <opaque_fragment>', 'outgoingLight=nuitG(outgoingLight,vIleN,uTn);\n#include <opaque_fragment>'); };
    c.customProgramCacheKey = () => `${cle}|nuitG`; sac.set(m, c); return c; };
  return { uni,
    repeindre() { G.traverse(o => { if (o.isMesh && !o.userData.fidele && o.material?.isMeshStandardMaterial) o.material = doubler(o.material); }); },
    maj() { G.updateMatrixWorld(); m4.copy(G.matrixWorld).invert(); } };
}
