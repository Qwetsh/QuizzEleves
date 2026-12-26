/* RENDU : lumières, ombres, étalonnage. creerRendu(hote, { qualite }) → { scene, camera, rendu, cadrer(x,y,z,rayon), peindre(dt), taille(l,h), ciel, soleil, contre, hemi, ao, halo, fin, brume, qualite }
   regler('haute' | 'legere') change de qualité en cours de route.
   'haute' : ombres 4096, lissage ×4, ombrage de contact, halo fin. 'legere' : pas d’ombrage de contact, ombres 2048 une image sur cinq, herbe éclaircie, halo réduit, brume simplifiée (et ciel peint moins finement si c'est la qualité de départ). */
import { THREE, U } from './outils.js';
import { creerCiel } from './ciel.js';
import { SOLEIL } from './effets.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
/* Lumière retouchée pour toutes les matières de three, avant leur première compilation :
   1. la pénombre du soleil vire à l'orangé (le vert s'éteint après le rouge) ; 2. le contre-jour, sans ombre portée, ne touche que les silhouettes et jamais une face qui lui tourne le dos ; 3. la brume de lointain plafonne. */
{ const S = THREE.ShaderChunk, avant = S.lights_fragment_begin, d = avant.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'), re = /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap[^;]*?\)) : 1\.0;\s*#endif/;
  if (d > 0 && re.test(avant.slice(d))) { S.lights_fragment_begin = avant.slice(0, d) + avant.slice(d).replace(re, (_, f) => `{float om=(directLight.visible&&receiveShadow)?${f}:1.;directLight.color*=pow(vec3(om),vec3(.72,1.,1.3));}
		#else
		{vec3 gn=cross(dFdx(vViewPosition),dFdy(vViewPosition));gn=dot(gn,gn)>1e-20?normalize(gn):geometryNormal;gn*=sign(dot(gn,geometryViewDir));float ra=1.-saturate(mix(dot(geometryNormal,geometryViewDir),dot(gn,geometryViewDir),.6));directLight.color*=smoothstep(0.,.3,dot(gn,directLight.direction))*(.16+1.6*ra*ra*ra);}
		#endif`); }
  S.fog_fragment = S.fog_fragment.replace('smoothstep( fogNear, fogFar, vFogDepth )', '.55 * smoothstep( fogNear, fogFar, vFogDepth )'); }
export async function attendreProgrammes(rendu, max = 20000) { const t = performance.now(); while (performance.now() - t < max && rendu.info.programs.some(p => !p.isReady())) await new Promise(f => setTimeout(f, 12)); }
export function creerRendu(hote = document.body, { qualite = 'haute', differe = false } = {}) {
  let fine = qualite !== 'legere'; const rendu = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); hote.prepend(rendu.domElement);
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.05; rendu.info.autoReset = false; rendu.debug.checkShaderErrors = import.meta.env?.DEV !== false; // relire le journal de chaque programme fait attendre la carte graphique : seulement en développement
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 1, 2000), ciel = creerCiel(scene, rendu, { qualite, differe }), brume = scene.fog = new THREE.Fog('#2c1c56', 95, 420);
  const soleil = new THREE.DirectionalLight('#ffd596', 4.9), D = SOLEIL; soleil.castShadow = true; let TO = fine ? 4096 : 2048, cadre = [0, 0, 0, 30]; soleil.shadow.mapSize.set(TO, TO); soleil.shadow.radius = 2.6;
  const contre = new THREE.DirectionalLight('#7fb4ff', 2.3); contre.position.set(60, 26, -70); const hemi = new THREE.HemisphereLight('#a596ff', '#54306e', .72); scene.add(soleil, soleil.target, contre, contre.target, hemi);
  const DX = new THREE.Vector3(0, 1, 0).cross(D).normalize(), DY = new THREE.Vector3().crossVectors(D, DX), P = new THREE.Vector3();
  function cadrer(x, y, z, r = 30) { cadre = [x, y, z, r]; const pas = 2 * r / TO, L = Math.max(90, r * 1.25 + 40), a = P.set(x, y, z).dot(DX), b = P.dot(DY); P.addScaledVector(DX, Math.round(a / pas) * pas - a).addScaledVector(DY, Math.round(b / pas) * pas - b); // calé sur la grille de l'ombre : elle ne tremble pas quand la vue glisse
    soleil.target.position.copy(P); soleil.position.copy(P).addScaledVector(D, L); soleil.shadow.normalBias = Math.max(.05, 1.35 * pas); soleil.shadow.bias = -.05 / L; const c = soleil.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 2 * L + 20 }); c.updateProjectionMatrix(); }
  cadrer(0, 0, 0);
  const cible = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: fine ? 4 : 0 }), comp = new EffectComposer(rendu, cible), halo = new UnrealBloomPass(new THREE.Vector2(4, 4), .3, .75, 1.02); halo.highPassUniforms.smoothWidth.value = .9;
  halo.bloomTintColors = [[1, 1, 1], [1, .96, .9], [1, .9, .84], [.96, .84, 1], [.86, .76, 1.1]].map(c => new THREE.Vector3(...c)); // cœur blanc, frange dorée, large voile violet
  const ao = new GTAOPass(scene, camera, 4, 4); {
    ao.blendIntensity = 1; ao.updateGtaoMaterial({ radius: 1.25, distanceExponent: 1.35, thickness: 1.3, scale: 1.15, samples: 12, screenSpaceRadius: false }); ao.updatePdMaterial({ radius: 6, samples: 12 });
    ao.blendMaterial.fragmentShader = 'uniform float intensity;uniform sampler2D tDiffuse;varying vec2 vUv;void main(){float a=.2+.8*clamp(texture2D(tDiffuse,vUv).r,0.,1.);gl_FragColor=vec4(mix(vec3(1.),pow(vec3(a),vec3(1.05,1.2,.82)),intensity),1.);}'; // l'ombre de contact est violette, pas grise
    const cache = o => { if (!o.visible || o === ciel.groupe) return; if (o.isPoints || o.isLine || o.isMesh && (o.material.transparent || o.material.isMeshBasicMaterial || o.name === 'gazon' || o.userData.menu)) { o.visible = false; ao._visibilityCache.push(o); } for (const e of o.children) cache(e); };
    ao._overrideVisibility = () => { ciel.groupe.visible = false; ao._visibilityCache.push(ciel.groupe); cache(ao.scene); }; // ni ciel, ni eau, ni verre, ni volutes, ni herbe dans l'ombrage de contact
  }
  const PLEIN = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: U.t, vignette: { value: .34 } }, vertexShader: PLEIN, fragmentShader: `uniform sampler2D tDiffuse;uniform float uT,vignette;varying vec2 v;
void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.3,.55,.15)),lm=max(c.r,max(c.g,c.b)),sa=(lm-min(c.r,min(c.g,c.b)))/(lm+1e-3);
 c=mix(vec3(l),c,1.10);
 float vert=smoothstep(.0,.25,c.g-max(c.r,c.b)+.10)*sa;c=mix(c,c*vec3(1.10,.955,.86),vert*.55); // les verts tirent vers l'olive doré
 c=mix(c,c*vec3(1.04,1.015,.925),smoothstep(.28,.85,l));c+=vec3(.020,.004,.040)*(1.-smoothstep(0.,.32,l))*smoothstep(.0,.06,l); // hautes lumières dorées, ombres violettes
 c=mix(c,c*c*(3.-2.*c),.14);c=pow(max(c,0.),vec3(.955)); // contraste doux
 vec2 q=(v-.5)*vec2(1.05,.95);c*=1.-vignette*pow(length(q)*1.28,2.7);
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(.06711056,.00583715))));c+=(g-.5)/255.;gl_FragColor=vec4(c,1.);}` }); // grain d'un niveau : pas de paliers dans les dégradés sombres
  const propre = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: PLEIN, fragmentShader: `#define MAXI ${fine ? '24.' : '3.5'}\nuniform sampler2D tDiffuse;varying vec2 v;void main(){vec3 c=clamp(texture2D(tDiffuse,v).rgb,0.,MAXI);if(c.r+c.g+c.b<=1e-6){vec3 t=vec3(0.);float n=0.;vec2 q=1./vec2(textureSize(tDiffuse,0));for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec3 e=clamp(texture2D(tDiffuse,v+vec2(i,j)*q).rgb,0.,MAXI);if(e.r+e.g+e.b>1e-6){t+=e;n+=1.;}}c=t/max(n,1.);}gl_FragColor=vec4(min(max(c,0.),vec3(MAXI)),1.);}` }); // une valeur invalide serait étalée partout par le halo ; le pilote la lit comme un noir parfait, on la remplace par ses voisines
  ao.enabled = fine; const passe = new RenderPass(scene, camera); comp.addPass(passe); comp.addPass(ao); const avantScene = new RenderPass(new THREE.Scene(), camera); avantScene.clear = false; avantScene.clearDepth = true; avantScene.enabled = false; comp.addPass(avantScene); comp.addPass(propre); comp.addPass(halo); comp.addPass(new OutputPass()); comp.addPass(fin); const fxaa = new ShaderPass({ uniforms: { tDiffuse: { value: null }, resolution: { value: new THREE.Vector2(1, 1) } }, vertexShader: PLEIN, fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 resolution;varying vec2 v;
vec3 T(vec2 o){return texture2D(tDiffuse,v+o*resolution).rgb;}
void main(){const vec3 L=vec3(.299,.587,.114);vec3 m=T(vec2(0.));float a=dot(T(vec2(-1.,-1.)),L),b=dot(T(vec2(1.,-1.)),L),c=dot(T(vec2(-1.,1.)),L),d=dot(T(vec2(1.,1.)),L),e=dot(m,L),mi=min(e,min(min(a,b),min(c,d))),ma=max(e,max(max(a,b),max(c,d)));
if(ma-mi<max(.03,ma*.09)){gl_FragColor=vec4(m,1.);return;}
vec2 g=vec2(c+d-a-b,a+c-b-d);g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078)),-6.,6.);
vec3 A=.5*(T(g*-.16667)+T(g*.16667)),B=A*.5+.25*(T(g*-.5)+T(g*.5));float l=dot(B,L);gl_FragColor=vec4(mix(m,l<mi||l>ma?A:B,.8),1.);}` }); comp.addPass(fxaa); // adoucit les escaliers que le lissage ×4 ne voit pas (reliefs calculés, ombres)
  { const f = halo.setSize.bind(halo); halo.setSize = (l, h) => fine ? f(l, h) : f(l / 4, h / 4); }
  let vue = '', depuis = 99; /* mode allégé : l'ombre n'est redessinée que si la vue change de cadre, ou si un pion marche (R.bouge) */
  let img = 0, dim = [4, 4, 1]; const pleins = new WeakMap(); // herbe : nombre de touffes d'origine
  function alleger() { if (qualite === 'legere') return; /* herbe déjà clairsemée à la fabrication */ scene.traverse(o => { if (o.name === 'gazon' && o.isInstancedMesh) { if (!pleins.has(o)) pleins.set(o, o.count); o.count = fine ? pleins.get(o) : pleins.get(o) * .45 | 0; } }); }
  function regler(q) { R.qualite = q; fine = q !== 'legere'; TO = fine ? 4096 : 2048; ao.enabled = fine; const s = soleil.shadow; s.mapSize.set(TO, TO); s.map?.dispose(); s.map = null; s.autoUpdate = true; s.needsUpdate = true; for (const t of [comp.renderTarget1, comp.renderTarget2]) { t.dispose(); } ciel.nappes[1].visible = fine; if (pleins && (img || fine)) alleger(); cadrer(...cadre); taille(...dim); }
  function taille(l, h, ratio = Math.min(devicePixelRatio || 1, fine ? 2 : 1.25)) { dim = [l, h, ratio]; rendu.setPixelRatio(ratio); rendu.setSize(l, h); comp.setPixelRatio(ratio); comp.setSize(l, h); U.px.value = h * ratio / 2; fxaa.uniforms.resolution.value.set(1 / (l * ratio), 1 / (h * ratio)); for (const c of [camera, autre?.camera]) if (c) { c.aspect = l / h; c.updateProjectionMatrix(); } }
  /* Montrer une autre scène à la place du plateau : montrer({ scene, camera }) puis montrer(null) pour revenir. Le plateau n’est alors plus dessiné du tout. */
  let autre = null; function montrer(v) { autre = v; passe.scene = ao.scene = v?.scene || scene; passe.camera = ao.camera = v?.camera || camera; taille(...dim); }
  /* Objets peints par-dessus tout, avec leur propre scène (tour/instants.js) : devant(scene, camera), puis devant(null). */
  function devant(s, c) { avantScene.enabled = !!s; if (s) { avantScene.scene = s; avantScene.camera = c; } }
  // la brume de lointain commence derrière ce que l’on regarde
  function peindre(dt = 0) { U.t.value += dt; if (autre) { rendu.info.reset(); comp.render(dt); return; } ciel.maj(U.t.value, dt, camera); { const d = camera.position.distanceTo(soleil.target.position); brume.near = d * 1.08; brume.far = d * 1.08 + 330; } if (!fine) { if (img % 90 === 0) alleger(); const v = cadre.join(); soleil.shadow.autoUpdate = false; depuis++; if (!soleil.shadow.map || img < 4 || depuis > 6 && (v !== vue || R.bouge && depuis > 3)) { soleil.shadow.needsUpdate = true; vue = v; depuis = 0; } } img++; rendu.info.reset(); comp.render(dt); }
  /* Confie au pilote, d'avance, tous les programmes de la chaîne d'images (halo, ombrage de contact, finition). `objets` : pièces du monde, pour les normales et les ombres. */
  function confier(objets = []) {
    const c = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }), av = rendu.getRenderTarget(), o = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.PlaneGeometry(2, 2).deleteAttribute('normal') /* comme les plans plein écran de three : sinon ce sont d'autres programmes */, faire = (m, t = c) => { if (!m) return; rendu.setRenderTarget(t); rendu.compile(new THREE.Mesh(geo, m), o); };
    try {
      for (const m of [propre.material, halo.materialHighPassFilter, ...(halo.separableBlurMaterials || []), halo.compositeMaterial, halo.blendMaterial, fin.material]) faire(m); faire(fxaa.material, null);
      if (fine) for (const m of [ao.gtaoMaterial, ao.pdMaterial, ao.copyMaterial, ao.blendMaterial]) faire(m);
      if (fine && ao.normalMaterial) { const g = new THREE.Group(), vus = new Set(); for (const x of objets) x.traverse(q => { if (!q.isMesh || q.material.transparent) return; const k = `${!!q.isInstancedMesh}|${!!q.instanceColor}|${!!q.geometry.attributes.color}|${Object.keys(q.geometry.morphAttributes).length}`; if (vus.has(k)) return; vus.add(k); const n = q.isInstancedMesh ? new THREE.InstancedMesh(q.geometry, ao.normalMaterial, 1) : new THREE.Mesh(q.geometry, ao.normalMaterial); if (q.instanceColor) n.instanceColor = q.instanceColor; g.add(n); }); rendu.setRenderTarget(c); rendu.compile(g, camera, scene); }
    } catch (e) { console.warn('[monde3d] préparation de la chaîne d’images', e); } finally { rendu.setRenderTarget(av); c.dispose(); }
  }
  /* Attend que le pilote ait fini tout ce qu'on lui a confié, sans figer la page. */
  const prets = (max = 20000) => attendreProgrammes(rendu, max);
  const R = { confier, prets, scene, camera, rendu, ciel, soleil, contre, hemi, ao, halo, fin, brume, qualite, cadrer, taille, peindre, regler, montrer, devant }; return R;
}
