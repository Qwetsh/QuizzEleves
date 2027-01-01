/* LE HASARD : le dé lancé dans son plateau, et le miroir des événements. */
import { THREE, Kit, U, BRUIT, borne, coul } from '../../socle/index.js';
import { cercle, etoile, finir, corne, gemme, adoucir } from '../../plateau/pieces/formes.js';
import { gerbe, lueur } from '../../menus/commun/objets.js';
import { de as fabriquerDe } from '../../menus/forge/tuiles.js';
import { creerLecteurHorsEcran } from '../../../anims/evenements/moteur.js';

const OR = '#ffc552';
/* Plateau à dés : bois tourné, feutre de nuit, jonc d'or */
function piste() {
  const k = new Kit(14); k.varie = 0.03; k.tour('bois', '#6b3a1c', [[0.001, 0], [1.5, 0], [1.72, 0.08], [1.78, 0.24], [1.7, 0.34], [1.56, 0.33], [1.5, 0.2], [1.46, 0.12]], 64); k.cyl('tissu', '#3a2a78', 1.48, 1.48, 0.1, 64, 0, 0.03, 0); k.varie = 0;
  k.tore('metal', OR, 1.63, 0.035, 0, 0.345, 0, { rx: Math.PI / 2, n: 72 }); k.tore('metal', OR, 1.76, 0.02, 0, 0.17, 0, { rx: Math.PI / 2, n: 72 }); k.tore('metal', '#d9a441', 1.05, 0.012, 0, 0.13, 0, { rx: Math.PI / 2, n: 64 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; k.pousse(Math.sin(a) * 1.63, 0.35, Math.cos(a) * 1.63, a); if (i % 3) k.boule('metal', '#fff0c0', 0.04, 0, 0, 0, { n: 12 }); else gemme(k, '#7f6bff', 0.075, 0.09, 0, 0, 0, { n: 8 }); k.tire(); }
  k.pousse(0, 0.131, 0, 0, 1, -Math.PI / 2); k.plaque('metal', '#8d74d8', etoile(0.86, 0.36, 8), 0.004, 0, 0, 0); k.tire(); return finir(k);
}
// La face tirée finit sur le dessus, tournée vers nous (ordre des faces : dessus, droite, devant, derrière, gauche, dessous)
const P2 = Math.PI / 2; const VERS_HAUT = [[0, 0, 0], [0, 0, P2], [-P2, 0, 0], [P2, 0, Math.PI], [0, 0, -P2], [Math.PI, 0, 0]].map((e) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...e)));
const REDRESSE = [0, -P2, 0, 0, P2, 0]; // demi-tours pour que le chiffre se lise droit
const Y = new THREE.Vector3(0, 1, 0); const pose = (i) => new THREE.Quaternion().setFromAxisAngle(Y, 0.42).multiply(new THREE.Quaternion().setFromAxisAngle(Y, REDRESSE[i])).multiply(VERS_HAUT[i]);
const ORIGINE = [1, 2, 3, 4, 5, 6].map((pas) => ({ ton: 'origine', pas, signes: [] }));

/* v : { dessins (six faces) ou rien, valeur (1 à 6), roule, lance (durée d'un lancer connu d'avance), attend } */
const de = {
  cle: (v) => (v.dessins ? JSON.stringify(v.dessins) : ''),
  faire(v, O) {
    const G = new THREE.Group(); const plat = piste(); const D = new THREE.Group(); const cube = fabriquerDe(v.dessins || ORIGINE); D.add(cube); cube.scale.setScalar(1.06); G.add(plat, D); const poudre = gerbe(90, true); G.add(poudre); const eclat = lueur(3.4, '#ffdf8a', 0); eclat.position.set(0, 0.7, -1.1); G.add(eclat);
    const o = { groupe: G, haut: 3.0, bas: 1.02, large: 3.7, pente: 0.62, feu: { couleur: '#ffc27a', force: 1, y: 1.5, z: 2.4 } }; const axe = new THREE.Vector3(1, 0.35, -0.8).normalize(); const q = new THREE.Quaternion(); const de0 = new THREE.Quaternion(); let etat = ''; let c = 0; let touche = 0; let feu = 0; const SOL = 0.13 + 0.53;
    o.arrive = () => { etat = ''; c = 0; touche = 0; feu = 0; eclat.material.uniforms.f.value = 0; };
    const finie = (w) => { D.position.set(0, SOL, 0); D.quaternion.copy(pose((((w.valeur || 1) - 1) % 6 + 6) % 6)); };
    o.maj = (t, dt, w) => {
      const veut = w.attend ? 'attend' : w.roule ? 'roule' : 'pose'; const i = (((w.valeur || 1) - 1) % 6 + 6) % 6; if (veut !== etat) { if (veut === 'pose') { de0.copy(D.quaternion); feu = 1; } etat = veut; c = 0; touche = 0; } c += dt;
      if (O.calme) { finie(w); } else if (etat === 'attend') { D.position.set(0, SOL + 1.05 + 0.08 * Math.sin(t * 3), 0); D.rotation.set(t * 1.1, t * 1.7, 0); } else if (etat === 'roule') {
        const L = w.lance; const k = L ? borne(c / L) : (c * 0.95) % 1; // lancer : il entre par la gauche, rebondit trois fois et ralentit ; sinon il tournoie sur place
        const n = L ? 3 : 1; const u = L ? 1 - (1 - k) ** 1.6 : k; const b = u * n; const haut = L ? [1.5, 0.75, 0.3][Math.min(2, Math.floor(b))] : 0.8; const f = b % 1; const h = u >= 1 ? 0 : 4 * f * (1 - f) * haut;
        if (Math.floor(b) !== touche) { touche = Math.floor(b); poudre.lance({ x: D.position.x, y: 0.2, z: D.position.z }, '#ffe08a', { n: 14, force: 1.6, etale: 1.2, vie: 0.5, poids: 2, taille: 0.16, haut: 0.5 }); }
        const r = (1 - u) ** 1.35; D.position.set(L ? -1.05 * r : 0.25 * Math.sin(t * 5), SOL + h + 0.16 * (h > 0.02 ? 1 : 0), L ? 0.4 * r * Math.cos(u * 5) : 0.2 * Math.cos(t * 4)); q.setFromAxisAngle(axe, L ? (1 - u) ** 1.5 * 17 : t * 13); D.quaternion.copy(q).multiply(pose(i));
      } else if (w.lance) finie(w); else { const k = borne(c / 0.35); const s = k * k * (3 - 2 * k); D.position.set(0, SOL + (1 - s) * 0.5, 0); D.quaternion.slerpQuaternions(de0, pose(i), s); }
      if (etat === 'pose' && feu === 1 && c > (w.lance ? 0 : 0.3)) { feu = 0.999; poudre.lance({ x: 0, y: 0.7, z: 0 }, '#ffd35a', { n: 46, force: 4.6, etale: 1, vie: 0.9, poids: 5, taille: 0.26 }); }
      if (etat === 'pose') { feu = Math.max(0, feu - dt * 1.1); D.scale.setScalar(1 + 0.16 * Math.sin(Math.min(1, c * 3.4) * Math.PI)); eclat.material.uniforms.f.value = 0.22 + 0.7 * feu; } else { D.scale.setScalar(1); eclat.material.uniforms.f.value = 0; } o.feu.force = 1 + 2.5 * (etat === 'pose' ? feu : 0); poudre.maj(dt);
    };
    return o;
  },
};

/* Le miroir des événements : un grand cadre d'or et de pierre ; l'animation de l'événement y apparaît après un tourbillon.
   v : { anim : { cle, icone } (animation jouée en direct, cf. anims/evenements) ou image (adresse) ou signe,
         ouvert (0 : tourbillon seul, 1 : image nette) } */
const L = 2.0; const Hm = 1.5; const rect = (x, y, r, n = 6) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b], i) => Array.from({ length: n + 1 }, (_, j) => { const w = (i + j / n) * P2; return [a * (x - r) + Math.cos(w) * r, b * (y - r) + Math.sin(w) * r]; }));
function cadre() {
  const k = new Kit(23); k.varie = 0.03; const trou = (x, y, r) => [rect(x, y, r).reverse()];
  k.plaque('platre', '#6f6478', rect(L + 0.44, Hm + 0.44, 0.5), 0.26, 0, 0, -0.2, { trous: trou(L, Hm, 0.2), bord: 0.05 }); k.plaque('bois', '#5a2f1a', rect(L + 0.33, Hm + 0.33, 0.42), 0.2, 0, 0, -0.02, { trous: trou(L + 0.02, Hm + 0.02, 0.22), bord: 0.04 }); k.varie = 0;
  const fil = (x, y, r, e, z, c) => k.tube('metal', c, rect(x, y, r, 5).map(([a, b]) => [a, b, z]), e, 150, 8, true); fil(L + 0.4, Hm + 0.4, 0.46, 0.05, 0.12, OR); fil(L + 0.03, Hm + 0.03, 0.22, 0.045, 0.2, '#ffd97a'); fil(L + 0.21, Hm + 0.21, 0.33, 0.022, 0.215, '#d9942f');
  for (const x of [-1, 1]) for (const y of [-1, 1]) { k.pousse(x * (L + 0.2), y * (Hm + 0.2), 0.2, 0, 1); k.plaque('metal', OR, etoile(0.34, 0.19, 8), 0.05, 0, 0, 0, { bord: 0.02 }); k.tore('metal', '#fff0c0', 0.155, 0.026, 0, 0, 0.09, { n: 30 }); gemme(k, x * y > 0 ? '#ff5aa8' : '#46c8ff', 0.13, 0.13, 0, 0, 0.07, { rx: P2, n: 8 }); k.tire(); }
  for (let i = -3; i <= 3; i++) if (i) for (const y of [-1, 1]) k.boule('metal', '#fff0c0', 0.036, i * 0.5, y * (Hm + 0.21), 0.24, { n: 10 }); for (let i = -2; i <= 2; i++) for (const x of [-1, 1]) if (i) k.boule('metal', '#fff0c0', 0.036, x * (L + 0.21), i * 0.5, 0.24, { n: 10 });
  /* fronton : volutes, étoile et grande gemme */
  k.pousse(0, Hm + 0.4, 0.1); for (const s of [-1, 1]) { corne(k, 'metal', OR, [[0, 0.1, 0], [s * 0.45, 0.42, 0.02], [s * 0.95, 0.22, 0.04], [s * 1.12, 0.02, 0.05], [s * 0.9, -0.02, 0.05], [s * 0.86, 0.12, 0.05]], 0.1, 0.035, 26, 9, { bouts: true }); corne(k, 'metal', '#ffd97a', [[s * 0.2, 0.05, 0.05], [s * 0.42, 0.2, 0.07], [s * 0.66, 0.1, 0.08]], 0.05, 0.012, 14, 8); }
  k.plaque('metal', '#ffd97a', etoile(0.42, 0.2, 8), 0.07, 0, 0.3, 0, { bord: 0.025 }); k.tore('metal', '#fff0c0', 0.2, 0.03, 0, 0.3, 0.12, { n: 32 }); gemme(k, '#8a5bff', 0.175, 0.2, 0, 0.3, 0.09, { rx: P2, n: 8 }); k.tire();
  /* pieds de pierre */
  for (const s of [-1, 1]) { k.pousse(s * 1.55, -Hm - 0.44, 0); k.plaque('platre', '#8d8093', adoucir([[-0.42, -0.3], [0.42, -0.3], [0.3, 0.06], [-0.3, 0.06]], 0.12), 0.46, 0, 0, -0.28, { bord: 0.04 }); k.boite('metal', OR, 0.7, 0.05, 0.5, 0, -0.02, -0.02); k.tire(); }
  return finir(k);
}
const vide = () => { const t = new THREE.DataTexture(new Uint8Array([24, 12, 60, 255]), 1, 1); t.needsUpdate = true; return t; };
const miroir = {
  faire(v, O) {
    const G = new THREE.Group(); const M = new THREE.Group(); M.add(cadre()); G.add(M); M.position.y = Hm + 0.74; const u = { uT: U.t, m: { value: vide() }, k: { value: 0 }, r: { value: new THREE.Vector2(1, 1) }, vif: { value: 0 } };
    const g = new THREE.ShapeGeometry(new THREE.Shape(rect(L + 0.02, Hm + 0.02, 0.2).map((p) => new THREE.Vector2(...p)))); const eau = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, fog: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D m;uniform float uT,k,vif;uniform vec2 r;varying vec2 v;${BRUIT}
void main(){vec2 p=v/vec2(${L.toFixed(2)},${Hm.toFixed(2)});float d=length(v)/1.9,a=atan(v.y,v.x);float w=a+(1.-k)*(3.2/(d+.25))-uT*(1.-k)*2.2;vec2 q=vec2(cos(w),sin(w))*d;
 float n=fb3(vec3(q*2.6,uT*.35)),e=fb3(vec3(q*5.+7.,uT*.5));vec3 t=mix(vec3(.05,.02,.2),vec3(.34,.12,.95),smoothstep(.3,.75,n));t=mix(t,vec3(.25,.75,1.4),smoothstep(.55,.85,e)*.8);t+=vec3(1.5,1.25,2.)*exp(-d*d*9.)*(1.1-k)*(1.+.25*sin(uT*9.));
 float s=pow(max(0.,1.-k),2.);float c=cos(s*5.*(1.-d)),z=sin(s*5.*(1.-d));vec2 i=mat2(c,-z,z,c)*p*(1.+s*.5);i+=.006*vec2(sin(p.y*9.+uT*1.3),cos(p.x*8.+uT));vec3 f=texture2D(m,i*.5*r+.5).rgb;f=f*f*1.1+f*.62;
 float o=smoothstep(0.,1.,clamp(k*1.7-d*.5+(n-.5)*.7*(1.-k),0.,1.));vec3 g=mix(t,f,o);float b=max(abs(p.x),abs(p.y));g+=vec3(.45,.3,1.)*smoothstep(.84,1.02,b)*(.28+.25*(1.-k));float y=v.x*.7+v.y-3.4*fract(uT*.09)*2.+3.4;g+=vec3(.5,.55,.8)*exp(-y*y*14.)*.35*o;g+=vec3(1.,.95,.8)*vif*1.6;gl_FragColor=vec4(g,1.);}` })); eau.position.z = 0.02; eau.userData.menu = true; M.add(eau);
    const h = lueur(6.4, '#8a5bff', 0.5); h.position.z = -0.8; M.add(h); const charge = new THREE.TextureLoader(); charge.setCrossOrigin('anonymous'); let vue = null; const images = new Map(); const o = { groupe: G, haut: 2 * Hm + 1.9, large: 2 * (L + 0.5), pente: 0.04, feu: { couleur: '#9a7bff', force: 6, y: 2.2, z: 2.2 } };
    const peindre = (w) => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); const q = x.createRadialGradient(256, 192, 20, 256, 192, 320); q.addColorStop(0, '#6a44c8'); q.addColorStop(1, '#160a3a'); x.fillStyle = q; x.fillRect(0, 0, 512, 384); x.font = "190px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(w, 256, 206); return new THREE.CanvasTexture(c); };
    // L'animation : une toile 2D hors écran, repeinte à chaque image et posée en texture (temps compté depuis l'ouverture).
    let lecteur = null; let toileAnim = null; let cleAnim = null; let tAnim = 0;
    const animer = (w) => {
      if (!lecteur) { lecteur = creerLecteurHorsEcran(640, 480); if (!lecteur) return false; toileAnim = new THREE.CanvasTexture(lecteur.canvas); toileAnim.colorSpace = THREE.SRGBColorSpace; }
      if (cleAnim !== w.anim.cle) { cleAnim = w.anim.cle; lecteur.jouer(w.anim.cle, { icone: w.anim.icone }); tAnim = 0; }
      if (u.m.value !== toileAnim) { u.m.value = toileAnim; const b = L / Hm; const a = 4 / 3; u.r.value.set(a > b ? b / a : 1, a > b ? 1 : a / b); vue = null; }
      return true;
    };
    const mettre = (w) => { if (w.anim && animer(w)) return; const cle = w.image || w.signe || '✨'; if (cle === vue) return; vue = cle; const pose1 = (t) => { if (vue !== cle) return; t.colorSpace = THREE.SRGBColorSpace; u.m.value = t; const a = t.image.width / t.image.height; const b = L / Hm; u.r.value.set(a > b ? b / a : 1, a > b ? 1 : a / b); }; if (images.has(cle)) pose1(images.get(cle)); else if (w.image) charge.load(w.image, (t) => { images.set(cle, t); pose1(t); }, undefined, () => pose1(peindre(w.signe || '✨'))); else { const t = peindre(cle); images.set(cle, t); pose1(t); } };
    o.arrive = (w) => { u.k.value = w.ouvert ? 1 : 0; u.vif.value = 0; cleAnim = null; }; let etait = 0;
    o.maj = (t, dt, w) => { mettre(w); if (w.anim && lecteur && u.m.value === toileAnim) { tAnim = w.ouvert ? tAnim + dt : 0; lecteur.peindre(O.calme ? lecteur.pose() : tAnim); toileAnim.needsUpdate = true; } const b = w.ouvert ? 1 : 0; if (b && !etait && u.k.value < 0.5) u.vif.value = 1; etait = b; u.k.value += (b - u.k.value) * Math.min(1, dt * 2.6); u.vif.value = Math.max(0, u.vif.value - dt * 1.7); M.rotation.y = 0.035 * Math.sin(t * 0.6); M.rotation.z = (1 - u.k.value) * 0.012 * Math.sin(t * 31); h.material.uniforms.f.value = 0.4 + 0.5 * (1 - u.k.value) + u.vif.value; o.feu.force = 5 + 9 * (1 - u.k.value); };
    return o;
  },
};
export { cercle, coul };
export default { de, miroir };
