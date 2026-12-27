/* LES INSTANTS : objets en 3D qui surgissent devant le monde pendant un tour (dé, coffre, pions sur leur stèle, miroir des événements…).
   Une petite scène à part, avec ses lumières, peinte par-dessus le plateau ou par-dessus un menu. Les fenêtres HTML décident de tout :
   chaque objet remplit le cadre de son élément (registre.js), donc la mise en page s'adapte seule à l'écran.
   Une fabrique (volumes/*.js) : { cle(v) → texte, faire(v, O) → { groupe, haut, large, pente, maj(t, dt, v), arrive(v), feu } }.
     haut, large : place prise par l'objet, pieds en y = 0 ; bas : ce que son socle incliné montre plus bas (compris dans haut) ; pente : inclinaison vers nous ; feu : { couleur, force, y, z } lumière qu'il jette ;
     arrive(v) : remise à zéro quand une fenêtre le reprend. O : { camera, calme, texture }. */
import { THREE, U, borne, coul } from '../socle/index.js';
import { attendreProgrammes } from '../socle/rendu.js';
import { texture } from '../menus/visuels.js';
import { volumes, voiles } from './registre.js';
import { FABRIQUES } from './volumes/index.js';

const HAUT = 10; const CHAMP = 20; const LOIN = HAUT / 2 / Math.tan((CHAMP / 2) * Math.PI / 180);
const rebond = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

export function creerInstants(R, { hote, L, H }) {
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(CHAMP, 1, 1, 90); camera.position.z = LOIN;
  // Mêmes lumières, en nombre, que les menus : la carte graphique réutilise les matières déjà préparées
  const cle = new THREE.DirectionalLight('#ffdca8', 3.5); const contre = new THREE.DirectionalLight('#8a9cff', 2.3); const hemi = new THREE.HemisphereLight('#b9a8ff', '#5a3560', 1.05);
  cle.position.set(-7, 10, 13); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); cle.shadow.radius = 3; cle.shadow.normalBias = 0.03; cle.shadow.bias = -0.0004;
  Object.assign(cle.shadow.camera, { left: -10, right: 10, top: 8, bottom: -8, near: 1, far: 40 }); contre.position.set(8, 5, -9);
  const lampes = [0, 1, 2, 3].map(() => new THREE.PointLight('#ffb060', 0, 14, 1.6)); scene.add(cle, cle.target, contre, contre.target, hemi, ...lampes); scene.fog = new THREE.Fog('#1a0f38', 200, 400);
  // Voile de nuit : le monde recule, les objets ressortent. Peint avant tout le reste, dans la file des objets opaques.
  const uv = { k: { value: 0 } };
  const voile = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: uv, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.999,1.);}', fragmentShader: 'uniform float k;varying vec2 v;void main(){float d=length(v*vec2(.92,.8));gl_FragColor=vec4(mix(vec3(.034,.014,.09),vec3(.008,.003,.026),smoothstep(.1,1.1,d)),k*mix(.86,.98,smoothstep(.15,1.15,d)));}' }));
  voile.frustumCulled = false; voile.renderOrder = -99; voile.userData.menu = true; scene.add(voile);

  const O = { camera, calme, texture, lampes }; const libres = new Map(); const poses = new Map(); let t = 0;
  const cleDe = (genre, v) => `${genre}|${FABRIQUES[genre].cle?.(v) ?? ''}`;
  function prendre(genre, v) { const c = cleDe(genre, v); const o = libres.get(c)?.pop() || { ...FABRIQUES[genre].faire(v, O), c }; if (!o.boite) { o.boite = new THREE.Group(); o.boite.add(o.groupe); o.boite.visible = false; scene.add(o.boite); } return o; }
  const ranger = (o) => { o.boite.visible = false; (libres.get(o.c) || libres.set(o.c, []).get(o.c)).push(o); };

  function accorder() { // objets demandés, objets rendus
    for (const [n, d] of volumes) {
      const p = poses.get(n); if (p && p.o?.c === cleDe(d.genre, d.v)) continue; if (p) { ranger(p.o); poses.delete(n); }
      try { const o = prendre(d.genre, d.v); o.arrive?.(d.v); poses.set(n, { o, d, age: 0, part: 0, sorti: false }); } catch (e) { console.error('[instants]', d.genre, e); volumes.delete(n); }
    }
    for (const [n, p] of poses) if (!volumes.has(n)) p.sorti = true;
  }
  const S = {
    get actif() { return scene.visible && (uv.k.value > 0.004 || poses.size > 0); },
    image(dt) {
      if (!volumes.size && !voiles.size && !poses.size && uv.k.value <= 0.004) { if (uv.k.value) { uv.k.value = 0; R.devant(null); } return; }
      t += dt; accorder(); const force = voiles.size ? Math.max(...voiles.values()) : 0; uv.k.value += (force - uv.k.value) * (calme ? 1 : 1 - Math.exp(-dt * (force ? 9 : 12)));
      if (!volumes.size && !poses.size && !force && uv.k.value < 0.01) { uv.k.value = 0; R.devant(null); return; }
      const l = L(); const h = H(); if (Math.abs(camera.aspect - l / h) > 1e-4) { camera.aspect = l / h; camera.updateProjectionMatrix(); }
      const cadre = hote.getBoundingClientRect(); const u = HAUT / cadre.height; let feu = 0;
      for (const [n, p] of poses) {
        const { o } = p; const b = o.boite; const d = p.d = volumes.get(n) || p.d;
        if (!p.sorti) { const r = d.el.getBoundingClientRect(); if (r.height > 1) { const n2 = [(r.left + r.width / 2 - cadre.left - cadre.width / 2) * u, (cadre.height / 2 - (r.bottom - cadre.top)) * u, Math.min((r.height * u) / o.haut, (r.width * u) / (o.large || 0.01))]; const g = d.v.glisse && p.r && !calme ? 1 - Math.exp(-dt * 7) : 1; p.r = p.r ? p.r.map((q, i) => q + (n2[i] - q) * g) : n2; } }
        if (!p.r) continue; p.age += dt;
        const k = calme || d.v.sec ? 1 : borne((p.age - (d.v.rang || 0) * 0.07) / 0.42); if (p.sorti) p.part = calme ? 1 : p.part + dt / 0.16;
        if (p.part >= 1) { ranger(o); poses.delete(n); continue; }
        const s = p.r[2] * Math.max(0.0001, k <= 0 ? 0 : rebond(k)) * (1 - p.part ** 2); b.visible = s > 0.001; b.position.set(p.r[0], p.r[1] + (o.bas || 0) * p.r[2], 0); b.scale.setScalar(s); b.rotation.x = o.pente ?? 0.16;
        o.maj?.(t, dt, d.v, p);
        if (o.feu?.force > 0.01 && feu < 4) { const q = lampes[feu++]; q.color.copy(coul(o.feu.couleur)); q.intensity = o.feu.force * s * s; q.distance = 9 * Math.max(0.6, s); q.position.set(p.r[0] + (o.feu.x || 0) * s, p.r[1] + (o.feu.y ?? 0.6) * s, (o.feu.z ?? 0.6) * s); }
      }
      while (feu < 4) lampes[feu++].intensity = 0;
      cle.shadow.autoUpdate = false; cle.shadow.needsUpdate = true; R.devant(scene, camera);
    },
    /** Fabrique et prépare des objets sans les montrer : [[genre, v], …]. Une petite pause après chacun.
        `confier` : on s'arrête là, le pilote prépare les matières de son côté ; rappeler plus tard sans lui pour finir. */
    async preparer(liste, souffler = () => {}, encore = () => true, confier = false) {
      const four = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
      try {
        for (const [genre, v] of liste) {
          if (!encore()) return; const c = cleDe(genre, v); if (libres.get(c)?.length || [...poses.values()].some((p) => p.o.c === c)) continue;
          const o = prendre(genre, v); try { o.boite.visible = true; o.arrive?.(v); o.maj?.(0, 0, v, { age: 0 }); const avant = R.rendu.getRenderTarget(); R.rendu.setRenderTarget(four); R.rendu.compile(o.boite, camera, scene); R.rendu.setRenderTarget(avant); } finally { ranger(o); } await souffler();
        }
        if (confier) return; await attendreProgrammes(R.rendu); if (!encore()) return; const vus = []; for (const l of libres.values()) for (const o of l) { o.boite.visible = true; vus.push(o); o.boite.traverse((q) => { q.frustumCulled = false; }); }
        const avant = R.rendu.getRenderTarget(); R.rendu.setRenderTarget(four); cle.shadow.needsUpdate = true; R.rendu.render(scene, camera); R.rendu.setRenderTarget(avant); for (const o of vus) o.boite.visible = false; // première image, hors de l'écran : tout part sur la carte graphique
      } finally { four.dispose(); }
    },
    fermer() { R.devant(null); poses.clear(); libres.clear(); },
    essai: { scene, camera, poses, libres, U },
  };
  return S;
}
