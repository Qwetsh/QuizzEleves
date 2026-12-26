/* VISUELS DES OBJETS : image du jeu (embarquée ou venue de la base) ou, à défaut, son symbole peint sur un petit carreau.
   Une clé inconnue du jeu peut être une adresse d'image directe. */
import { THREE } from '../socle/index.js';
import { memoire } from '../socle/memoire.js';
import { ITEMS } from '../../data/items';
import { itemImg } from '../../logic/itemAssets';

// Le brouillard, peint en grand, n'est qu'un carreau blanc : sa cape est montrée en manteau.
const LISIBLE = { '\u{1F32B}\uFE0F': '\u{1F9E5}' };

export function visuel(cle) {
  const o = ITEMS[cle]; const url = o ? itemImg(o) : /^(https?:|data:|blob:|\/)/.test(cle || '') ? cle : null;
  return url ? { url } : { signe: LISIBLE[o?.icon] || o?.icon || '\u{1F4E6}' };
}

const signes = {};
function peindreSigne(signe) { // une image de 256 px, comme les objets peints
  return signes[signe] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.font = "190px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(signe, 128, 140); return c; })();
}
const chargees = {}; // les images restent valables d'un monde à l'autre, pas les textures
export const charger = (cle) => { const v = visuel(cle); const k = v.url || v.signe; return chargees[k] ||= v.signe ? Promise.resolve(peindreSigne(v.signe)) : new Promise((ok) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(peindreSigne(ITEMS[cle]?.icon || '\u{1F4E6}')); i.src = v.url; }); };

const textures = memoire({});
export function texture(cle) {
  const v = visuel(cle); const k = v.url || v.signe;
  return textures[k] ||= (() => { const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.image = peindreSigne(' '); t.needsUpdate = true; charger(cle).then((i) => { t.dispose(); t.image = i; t.needsUpdate = true; }); return t; })();
}

/** Cadre utile de l'image, sans ses marges transparentes : [gauche, haut, droite, bas] entre 0 et 1. */
const cadres = {};
export const cadre = (cle) => { const v = visuel(cle); const k = v.url || v.signe; return cadres[k] ||= charger(cle).then((i) => {
  const n = 64; const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, n, n);
  let d; try { d = x.getImageData(0, 0, n, n).data; } catch { return [0, 0, 1, 1]; }
  let g = n; let h = n; let r = 0; let b = 0; for (let q = 0; q < n * n; q++) if (d[q * 4 + 3] > 90) { const u = q % n; const w = (q / n) | 0; g = Math.min(g, u); r = Math.max(r, u + 1); h = Math.min(h, w); b = Math.max(b, w + 1); }
  return r ? [g / n, h / n, r / n, b / n] : [0, 0, 1, 1];
}); };
