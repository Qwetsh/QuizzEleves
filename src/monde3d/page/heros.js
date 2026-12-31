/* HÉROS DES ÉQUIPES, en volume, l'écharpe à la couleur de l'équipe. Un personnage qui n'est pas encore sculpté garde son
   dessin, posé debout dans le décor avec une ombre. Même mode d'emploi : { groupe, maj(t, dt), haut, porter(équipement) }.
   porter : le pion en volume porte les pièces du catalogue 3D, comme au bivouac (menus/inventaire/pion-vetu.js, chargé à la première pièce). */
import { THREE, hasard } from '../socle/index.js';
import { pion, FICHES } from '../plateau/pieces/pions.js';

const AUTRE_NOM = { alien: 'extraterrestre' };
export const enVolume = (id) => { const n = AUTRE_NOM[id] || id; return n && Object.hasOwn(FICHES, n) ? n : null; };
const HAUT = 1.32;

const image = (url) => new Promise((ok) => { if (!url) { ok(null); return; } const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });

// Dessin complet : le corps, puis l'écharpe grise multipliée par la couleur de l'équipe
async function dessin({ body, scarf }, couleur, emoji) {
  const [corps, echarpe] = await Promise.all([image(body), image(scarf)]);
  const c = document.createElement('canvas'); const x = c.getContext('2d');
  if (!corps) { // personnage introuvable : un jeton rond avec son emoji
    c.width = c.height = 256; x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.lineWidth = 16; x.strokeStyle = couleur; x.stroke();
    x.font = '130px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#222'; x.fillText(emoji || '?', 128, 138); return c;
  }
  c.width = corps.width; c.height = corps.height; x.imageSmoothingEnabled = false; x.drawImage(corps, 0, 0);
  if (echarpe) {
    const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const y = d.getContext('2d');
    y.drawImage(echarpe, 0, 0, d.width, d.height); y.globalCompositeOperation = 'multiply'; y.fillStyle = couleur; y.fillRect(0, 0, d.width, d.height);
    y.globalCompositeOperation = 'destination-in'; y.drawImage(echarpe, 0, 0, d.width, d.height); x.drawImage(d, 0, 0);
  }
  return c;
}

const signe = (eq) => ['head', 'body', 'boots', 'feet'].map((k) => { const c = eq?.[k]; return (typeof c === 'string' ? c : c?.key) || ''; }).join('|');
/* habille le pion à chaque changement d'équipement ; le dernier demandé l'emporte */
function habilleur(p, id, couleur) {
  let vu = signe(null); let n = 0;
  return (eq) => {
    const s = signe(eq); if (s === vu) return; vu = s; const m = ++n;
    import('../menus/inventaire/pion-vetu.js').then((M) => m === n && M.vetir(p, id, couleur, eq, () => m === n)).catch((e) => console.warn('[pion vêtu]', e));
  };
}

/** `calme` (animations réduites) : le pion se tient immobile ; seul son trajet d'une case à l'autre le fait bouger. */
export function heros(personnage, couleur, emoji, camera, calme = false) {
  const volume = personnage && enVolume(personnage.id);
  if (volume) { const p = pion(volume, couleur, { echarpe: couleur }); return { groupe: p.groupe, maj: calme ? () => {} : p.maj, haut: p.haut, os: p.os, volume: true, porter: habilleur(p, personnage.id, couleur) }; }
  const G = new THREE.Group(); const corps = new THREE.Group(); G.add(corps); G.userData.marche = 0;
  const anneau = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.37, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(couleur).multiplyScalar(1.5), transparent: true, depthWrite: false }));
  anneau.position.y = 0.02; G.add(anneau);
  let p = hasard((personnage?.id || 'x').length * 7)(0, 6); let m = 0; const d = p; let sens = 1; let vu = sens; const vue = new THREE.Vector3();
  dessin(personnage || {}, couleur, emoji).then((c) => {
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
    const h = c.width === c.height ? 0.9 : HAUT; const l = (h * c.width) / c.height; const g = new THREE.PlaneGeometry(l, h).translate(0, h / 2, 0);
    const f = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, color: '#ece6f2' })); f.castShadow = true; corps.add(f);
  });
  return { groupe: G, haut: HAUT, volume: false, maj(temps, dt) {
    const t = calme ? 0 : temps; m += ((G.userData.marche && !calme ? 1 : 0) - m) * Math.min(1, dt * 8); p += dt * 11;
    // toujours tourné vers la caméra ; miroir selon le sens de la marche à l'écran (les dessins regardent à gauche)
    camera.getWorldPosition(vue); corps.rotation.y = Math.atan2(vue.x - G.position.x, vue.z - G.position.z) - G.rotation.y;
    if (G.userData.marche && G.userData.cap !== undefined) { const c = Math.sin(G.userData.cap - corps.rotation.y - G.rotation.y); if (Math.abs(c) > 0.15) sens = c > 0 ? 1 : -1; }
    vu += (sens - vu) * Math.min(1, dt * 12); const l = Math.abs(vu) < 0.12 ? 0.12 : Math.abs(vu);
    corps.scale.set(-Math.sign(vu || 1) * l * (1 + 0.012 * Math.sin(t * 2.5 + d)), 1 - 0.018 * Math.sin(t * 2.5 + d) * (1 - m), 1);
    corps.rotation.z = m * 0.09 * Math.sin(p); corps.position.y = m * 0.09 * Math.abs(Math.sin(p));
  } };
}
