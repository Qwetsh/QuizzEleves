/* LE NOIR ET BLANC ET LA COULEUR. Rien n'est modelé en gris : chaque matière de l'île est doublée, et la carte graphique lui retire ses couleurs à l'ouest de la frontière, après l'éclairage.
   Ce qui passe d'un côté à l'autre change donc de monde en route. La frontière ondule ; juste derrière elle, une vague irisée, comme de la peinture encore fraîche.
   repeindre(G) se pose en dernier : ce qu'on ajoute ensuite à l'île garde ses couleurs partout (le ballon rouge). */
import { THREE, U } from '../../socle/index.js';
/* d > 0 : côté couleur. La même courbe que frontiere() dans plan.js, plus son frisson */
export const GLSL = /* glsl */`
float dMuet(vec3 p,float t){float x=.9+.45*sin((p.z+8.7)*.42)-.055*max(0.,p.z);x+=.16*sin(p.z*1.7+t*.9)+.09*sin(p.z*4.1-t*1.7+p.y*.8)+.12*sin(p.y*1.1+t*.7);return p.x-x;}
vec3 iris(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
vec3 muet(vec3 c,vec3 p,float t){float d=dMuet(p,t),l=dot(c,vec3(.52,.3,.18)),k=smoothstep(-.05,.05,d);float n=1.12*l*l/(l+.17);vec3 g=vec3(.95,.985,1.06)*(n/(1.+.28*n));
float v=smoothstep(1.7,.0,d)*k,b=smoothstep(.16,.0,abs(d-.02));vec3 q=mix(c,iris(d*.62-t*.12+p.z*.02)*iris(d*.62-t*.12+p.z*.02)*(l*1.35+.08),.8*v*v);return mix(g,q,k)+b*vec3(1.25,1.05,.7)*(.35+.65*l);}
`;
export function creerCouleur(G) {
  const m4 = new THREE.Matrix4(), uni = { uMuet: { value: m4 }, uTm: U.t }, sac = new Map();
  const doubler = m => { let c = sac.get(m); if (c) return c; c = m.clone(); const f = m.onBeforeCompile, cle = m.customProgramCacheKey();
    c.onBeforeCompile = (s, r) => { f.call(m, s, r); Object.assign(s.uniforms, uni);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uMuet;varying vec3 vIle;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 qI=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nqI=instanceMatrix*qI;\n#endif\nvIle=(uMuet*(modelMatrix*qI)).xyz;}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uTm;varying vec3 vIle;\n${GLSL}`).replace('#include <opaque_fragment>', 'outgoingLight=muet(outgoingLight,vIle,uTm);\n#include <opaque_fragment>'); };
    c.customProgramCacheKey = () => `${cle}|muet`; sac.set(m, c); return c; };
  return { uni,
    repeindre() { G.traverse(o => { if (o.isMesh && !o.userData.fidele && (o.material.isMeshStandardMaterial || o.material.isMeshBasicMaterial)) o.material = doubler(o.material); }); },
    maj() { G.updateMatrixWorld(); m4.copy(G.matrixWorld).invert(); } };
}
/* Les nuées de l'île (volutes, halos…) sont en ShaderMaterial : on leur ajoute la même règle, au point p de l'île */
export function repeindreVoile(o, uni) { const m = o.material; m.uniforms = { ...m.uniforms, ...uni }; const inst = o.isInstancedMesh ? '(uMuet*(modelMatrix*(instanceMatrix*vec4(0.,0.,0.,1.)))).xyz' : '(uMuet*(modelMatrix*vec4(position,1.))).xyz';
  m.vertexShader = m.vertexShader.replace(/void main\(\)\{/, `uniform mat4 uMuet;varying vec3 vIle;void main(){vIle=${inst};`); const i = m.fragmentShader.lastIndexOf('}'); m.fragmentShader = `uniform float uTm;varying vec3 vIle;\n${GLSL}\n${m.fragmentShader.slice(0, i)}{float l=dot(gl_FragColor.rgb,vec3(.36,.5,.14));gl_FragColor.rgb=mix(vec3(.9,.97,1.1)*l,gl_FragColor.rgb,smoothstep(-1.2,1.2,dMuet(vIle,uTm)));}}`; }
