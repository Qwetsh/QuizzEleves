/* LA FORGE POUR UNE AUTRE ÉQUIPE, en petit : l'enclume avec le dé du client et le marteau, les six faces posées sur leur gril
   (les nouvelles rougeoient), le sceau de chaque équipe, et la nuit d'atelier derrière. Assemblés par tour/Service3D.jsx. */
import { THREE, Kit, U, BRUIT, borne, lisse } from '../../socle/index.js';
import { oublier } from '../../socle/memoire.js';
import { cercle, etoile } from '../../plateau/pieces/formes.js';
import { enclume, marteau } from '../../menus/forge/outils.js';
import { reflets, gerbe, braise, onde, halo } from '../../menus/forge/feu.js';
import { de as fabriquerDe, tuile } from '../../menus/forge/tuiles.js';
import { clore, matLaiton } from '../../menus/commun/objets.js';

const P2 = Math.PI / 2; const TIEDE = 0.3; // chaleur d'une face pas encore validée
let ciel; const metaux = {}; oublier(() => { ciel = null; for (const n of Object.keys(metaux)) delete metaux[n]; });
// Le métal des faces est noir sans rien à refléter : on lui donne la lumière de la forge
const refleter = (m) => { if (m?.isMeshStandardMaterial) { m.envMap = ciel ||= reflets(); m.envMapIntensity = 0.75; } return m; };
const jeter = (g) => { g.removeFromParent(); g.traverse((o) => o.geometry?.dispose()); };
/** Les faces qui diffèrent entre deux lectures du dé : leurs rangs, de 0 à 5. */
export const changements = (avant, apres) => (avant ? apres.flatMap((f, i) => (f.sig === avant[i]?.sig && !!f.neuve === !!avant[i]?.neuve ? [] : [i])) : []);

/* --- le dé sur l'enclume --- v : { faces: [{ sig, neuve, dessin }], calme } */
const VUES = [[0.95, 0], [0.42, -P2], [0.42, 0], [0.42, Math.PI], [0.42, P2], [-0.8, 0]]; // inclinaison et tour qui montrent chaque face
const etabli = {
  faire(v, O) {
    const G = new THREE.Group(); G.position.y = 0.3; const fer = { matieres: { metal: matLaiton() } }; const E = enclume(fer); const socle = new THREE.Group(); socle.add(E, G); const cube = new THREE.Group(); const C = 2.3; cube.scale.setScalar(C); cube.position.set(0.1, 3.0 + C * 0.5, -0.2); G.add(cube);
    const pivot = new THREE.Group(); const M = marteau(fer); M.scale.setScalar(1.15); M.rotation.z = P2; M.position.x = -2.35; pivot.add(M); pivot.position.set(2.5, 3.6 + C, 0.5); G.add(pivot); E.position.y = 0.3;
    const feu = gerbe(110, { vitesse: 6.5, large: 0.0026, vie: 0.75 }); const petit = gerbe(34, { vitesse: 4, large: 0.002, vie: 0.5 }); const eclat = halo(3.4, '#ff8a2a', 1); eclat.position.set(0, 4, -1.6); const uE = eclat.material.uniforms.uA; uE.value = 0; G.add(feu, petit, eclat);
    const o = { groupe: socle, haut: 8.1, large: 6.4, bas: 0.1, pente: 0.1, feu: { couleur: '#ff9a40', force: 0, y: 4.4, z: 3 } }; let D = null; let vues = null; let coups = []; let c = 0; let montre = -1; let fin = 0; let frappe = -9; const q = new THREE.Quaternion(); const e = new THREE.Euler();
    const batir = (faces) => { if (D) jeter(D); D = fabriquerDe(faces.map((f) => f.dessin)); for (const m of D.children) if (['acier', 'ivoire'].includes(m.name)) m.material = metaux[m.name] ||= refleter(tuile({ ton: m.name === 'ivoire' ? 'origine' : 'commun', pas: 1, signes: [] }).groupe.children.find((x) => x.name === m.name)?.material || m.material); cube.add(D); };
    o.arrive = () => { vues = null; coups = []; c = 0; montre = -1; frappe = -9; uE.value = 0; };
    o.maj = (t, dt, w) => {
      c += dt; if (w.faces !== vues) { const L = changements(vues, w.faces); if (!vues || L.length) batir(w.faces); vues = w.faces; if (L.length) { montre = L.at(-1); fin = c + 2.6; if (!O.calme) coups = [c + 0.12, c + 0.62]; } }
      if (O.calme) { const [a, b] = VUES[montre < 0 ? 2 : montre]; cube.rotation.set(a, b + 0.35, 0); pivot.rotation.z = -0.42; o.feu.force = 5; return; }
      if (montre >= 0 && c > fin) montre = -1; const [a, b] = montre >= 0 ? VUES[montre] : [0.42, c * 0.55]; q.setFromEuler(e.set(a, b + (montre >= 0 ? 0.3 : 0), 0, 'XYZ')); cube.quaternion.slerp(q, 1 - Math.exp(-dt * (montre >= 0 ? 9 : 3.5)));
      // Le marteau : deux grands coups quand une face change, sinon un petit coup régulier
      if (!coups.length && c - frappe > 2.7 && montre < 0) coups = [c + 0.5]; const suivant = coups[0]; const fort = montre >= 0; const leve = suivant === undefined ? 0 : borne((suivant - c) / 0.5); const depuis = c - frappe;
      let angle = -0.42; if (suivant !== undefined) angle = -(0.05 + (fort ? 0.62 : 0.45) * Math.sin(Math.min(1, leve * 1.6) * P2) ** 1.5); if (suivant === undefined && depuis < 0.6) angle = -0.05 - 0.37 * lisse(0.06, 0.6, depuis);
      if (suivant !== undefined && c >= suivant) { frappe = c; coups.shift(); angle = -0.05; (fort ? feu : petit).tirer(0, 3 + C * 1.12, 0.5, 1); uE.value = fort ? 1 : 0.45; }
      pivot.rotation.z = angle; uE.value *= Math.exp(-dt * 5); const s = 1 - 0.09 * Math.exp(-(c - frappe) * 14); cube.scale.set(C * (2 - s), C * s, C * (2 - s)); o.feu.force = 5 + 34 * uE.value + 0.8 * Math.sin(t * 9);
    };
    return o;
  },
};

/* --- les six faces --- v : { faces, rangee } ; trois par ligne, ou toutes sur une ligne (rangee) */
const PAS = 1.14;
const gril = {
  cle: (v) => (v.rangee ? '6' : '3'),
  faire(v, O) {
    const n = v.rangee ? 6 : 3; const l = v.rangee ? 1 : 2; const L = n * PAS + 0.2; const H = l * PAS + 0.2; const G = new THREE.Group(); const k = new Kit(4); k.varie = 0.02; const r = 0.16; const rond = (a, b, q) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([x, y, i]) => Array.from({ length: 6 }, (_, j) => { const w = (i + j / 5) * P2; return [x * (a / 2 - q) + Math.cos(w) * q, y * (b / 2 - q) + Math.sin(w) * q]; }));
    k.plaque('metal', '#2a2230', rond(L, H, r), 0.12, 0, H / 2, -0.1); k.plaque('metal', '#c98a2c', rond(L + 0.08, H + 0.08, r + 0.04), 0.1, 0, H / 2, -0.02, { trous: [rond(L - 0.08, H - 0.08, r).reverse()], bord: 0.02 });
    const ici = (i) => [(i % n - (n - 1) / 2) * PAS, H / 2 + ((l - 1) / 2 - Math.floor(i / n)) * PAS]; G.add(clore(k, { ombre: false }));
    const cases = Array.from({ length: 6 }, (_, i) => { const [x, y] = ici(i); const u = { value: 0 }; const b = braise(0.49, '#ff8a1a', u); b.position.set(x, y, 0.2); const T = new THREE.Group(); T.position.set(x, y, 0.04); G.add(T, b); return { u, T, x, y, t: null, age: 9, chaud: 0 }; });
    const feux = [0, 1].map(() => { const g = gerbe(70, { vitesse: 3.6, large: 0.0024, vie: 0.7, dir: [0, 0.8, 0.9] }); G.add(g); return g; }); let tour = 0; let vues = null;
    const o = { groupe: G, haut: H + 0.1, large: L + 0.1, bas: 0.04, pente: 0, feu: { couleur: '#ff9a40', force: 0, y: H / 2, z: 2 } };
    o.arrive = () => { vues = null; };
    o.maj = (t, dt, w) => {
      if (w.faces !== vues) {
        const premier = !vues; const changees = changements(vues, w.faces); w.faces.forEach((f, i) => {
          const q = cases[i]; if (!premier && !changees.includes(i)) return; if (q.t) { jeter(q.t.groupe); q.t.groupe.traverse((m) => { if (m.material?.userData?.seul) m.material.dispose(); }); }
          q.t = tuile({ ...f.dessin, gros: true }); q.t.groupe.traverse((m) => { if (m.isMesh) refleter(m.material); }); q.T.add(q.t.groupe); q.age = premier || O.calme ? 9 : 0; q.chaud = premier || O.calme ? (f.neuve ? TIEDE : 0) : 1; if (!premier && !O.calme) feux[tour++ % 2].tirer(q.x, q.y, 0.4, f.neuve ? 1 : 0.55);
        }); vues = w.faces;
      }
      let total = 0; const doux = 0.62 / (1 + 0.13 * vues.filter((f) => f.neuve).length); cases.forEach((q, i) => {
        q.age += dt; const but = vues[i].neuve ? TIEDE : 0; q.chaud += (but - q.chaud) * (O.calme ? 1 : 1 - Math.exp(-dt * 1.6)); if (q.chaud < 0.004) q.chaud = 0; const bat = O.calme || !but ? 0 : 0.05 * Math.sin(t * 2.6 + i); q.t.chaud.value = Math.max(0, q.chaud + bat); q.u.value = (but ? doux + bat * 2 : 0) + (q.age < 1.2 ? (1 - q.age / 1.2) * 1.2 : 0); total += q.chaud;
        const a = borne(q.age / 0.45); q.T.position.z = 0.04 + (1 - a) ** 2 * 1.1; q.T.rotation.x = (1 - a) ** 2 * -0.9; q.T.scale.setScalar(0.98 + 0.12 * Math.sin(Math.PI * a) * (q.age < 0.45 ? 1 : 0));
      }); o.feu.force = Math.min(3, total * 1.2);
    };
    return o;
  },
};

/* --- le sceau d'une équipe --- v : { ok, couleur } : fer éteint, puis or frappé d'une coche */
const COCHE = [[-0.5, 0.02], [-0.33, 0.2], [-0.12, -0.02], [0.36, 0.48], [0.54, 0.3], [-0.12, -0.38]];
const accord = {
  cle: (v) => v.couleur,
  faire(v, O) {
    const G = new THREE.Group(); const bati = (f) => { const k = new Kit(2); k.varie = 0; f(k); const g = clore(k, { ombre: false }); g.position.y = 1; G.add(g); return g; };
    const fer = bati((k) => { k.plaque('metal', '#4a4356', cercle(0.93, 44), 0.14, 0, 0, 0, { bord: 0.05 }); k.tore('metal', '#8b8398', 0.84, 0.07, 0, 0, 0.1, { n: 48 }); k.plaque('metal', '#2a2433', cercle(0.62, 36), 0.05, 0, 0, 0.1); for (const x of [-0.27, 0, 0.27]) k.boule('metal', '#a49cb2', 0.085, x, 0, 0.15, { n: 12, sz: 0.6 }); });
    const or = bati((k) => { k.plaque('metal', '#ffc552', etoile(1.02, 0.88, 16), 0.16, 0, 0, 0, { bord: 0.05 }); k.plaque('lisse', v.couleur, cercle(0.74, 40), 0.06, 0, 0, 0.12); k.tore('metal', '#fff0b0', 0.76, 0.06, 0, 0, 0.14, { n: 48 }); k.eclat = 1.5; k.plaque('lumineux', '#eaffd8', COCHE, 0.08, 0, 0, 0.2, { bord: 0.02 }); });
    const lueur = halo(1.7, '#8dff9a', 1); lueur.position.set(0, 1, -0.2); const uL = lueur.material.uniforms.uA; const coup = onde(1.7, '#ffe9a0'); coup.position.set(0, 1, 0.5); G.add(lueur, coup);
    const o = { groupe: G, haut: 2.1, large: 2.1, pente: 0, bas: 0.02 }; let ok = null; let age = 9; o.arrive = () => { ok = null; age = 9; };
    o.maj = (t, dt, w) => {
      if (ok !== w.ok) { if (ok !== null && !O.calme) { age = 0; if (w.ok) coup.tirer(); } ok = w.ok; } age += dt; const a = borne(age / 0.32); or.visible = ok; fer.visible = !ok || a < 0.8; const s = ok ? 1 + (1 - a ** 2) * 1.1 : 1 + 0.12 * Math.sin(Math.PI * a) * (a < 1 ? 1 : 0); or.scale.setScalar(s); or.rotation.z = ok ? (1 - a) * -0.7 : 0; fer.scale.setScalar(ok ? 1 : s);
      uL.value = ok ? 0.75 + (O.calme ? 0 : 0.14 * Math.sin(t * 3)) + (1 - borne(age / 0.9)) * 1.4 : 0; or.rotation.y = O.calme ? 0 : 0.22 * Math.sin(t * 1.3);
    };
    return o;
  },
};

/* --- la nuit d'atelier, derrière tout le reste : un panneau aux coins ronds, chaud en bas, qui prend la forme de son élément --- */
const atelier = {
  faire() {
    const u = { uT: U.t, r: { value: 1 }, px: { value: 0.01 } }; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float r,uT,px;varying vec2 v;${BRUIT}void main(){vec2 p=vec2((v.x-.5)*r,v.y-.5),b=vec2(r*.5,.5)-px*16.;float d=length(max(abs(p)-b,0.))-px*16.;float a=1.-smoothstep(-px,px*.5,d);
 float n=fb3(vec3(v*vec2(3.*r,3.),uT*.05)),bas=exp(-v.y*2.6),c=length((v-vec2(.5,.66))*vec2(r,1.));vec3 o=mix(vec3(.016,.007,.030),vec3(.008,.003,.020),v.y);o+=vec3(.16,.035,.006)*bas*(.2+.6*n);o+=vec3(.20,.062,.012)*exp(-c*c*11.)*(.4+.5*n);o*=1.-.5*smoothstep(-.12,0.,d);float al=.985*a;gl_FragColor=vec4(o*al,al);}` }));
    m.position.z = -3; m.renderOrder = -50; m.userData.menu = true; m.frustumCulled = false; const G = new THREE.Group(); G.add(m);
    return { groupe: G, haut: 1, large: 0.01, pente: 0, maj(t, dt, v, p) { const e = p.d?.el?.getBoundingClientRect(); const recul = 1 + 3 * G.parent.scale.x / 28.36; if (e?.height > 1) { u.r.value = e.width / e.height; u.px.value = 1 / e.height; } m.scale.set(u.r.value * recul, recul, 1); m.position.set(G.parent.position.x * (recul - 1) / G.parent.scale.x, G.parent.position.y * (recul - 1) / G.parent.scale.x, -3); } };
  },
};

export default { etabli, gril, accord, atelier };

