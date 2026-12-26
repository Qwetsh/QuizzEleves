/* DÉTOURAGE : plusieurs images d'amulettes gardent, au milieu de leur chaîne, le fond blanc à carreaux de leur fichier d'origine.
   propre(cle) rend la même image avec ces grandes plages de blanc pur percées. Les petits reflets restent. */
import { THREE } from '../../socle/index.js'; import { memoire } from '../../socle/memoire.js';
import { charger, texture } from '../visuels.js';
const faites = memoire({});
export function propre(cle) {
  return faites[cle] ||= (() => {
    const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const vide = document.createElement('canvas'); vide.width = vide.height = 4; t.image = vide; t.needsUpdate = true;
    charger(cle).then(i => { const image = percer(i); t.dispose(); t.image = image || i; t.needsUpdate = true; }); return t;
  })();
}
/** Pose l'image d'un objet sur une plaque ; les amulettes passent par le détourage. */
export const changerImage = (m, cle, amulette) => { m.material.map = amulette ? propre(cle) : texture(cle); };
function percer(i) {
  const l = i.naturalWidth || i.width, h = i.naturalHeight || i.height, c = document.createElement('canvas'); c.width = l; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
  let D; try { D = x.getImageData(0, 0, l, h); } catch { return null; }
  const d = D.data, n = l * h, vu = new Uint8Array(n), blanc = (q, seuil) => { const a = d[q * 4], b = d[q * 4 + 1], e = d[q * 4 + 2], bas = Math.min(a, b, e); return d[q * 4 + 3] > 40 && bas >= seuil && Math.max(a, b, e) - bas <= 14; }, voisins = q => [q % l ? q - 1 : -1, q % l < l - 1 ? q + 1 : -1, q - l, q + l].filter(v => v >= 0 && v < n);
  for (let q = 0; q < n; q++) {
    if (vu[q] || !blanc(q, 232)) continue; const zone = [q]; vu[q] = 1; for (let k = 0; k < zone.length; k++) for (const v of voisins(zone[k])) if (!vu[v] && blanc(v, 232)) { vu[v] = 1; zone.push(v); }
    if (zone.length < n * .006) continue; let bord = zone; for (let pas = 0; pas < 3; pas++) { const suite = []; for (const p of bord) for (const v of voisins(p)) if (!vu[v] && blanc(v, 150)) { vu[v] = 1; suite.push(v); } zone.push(...suite); bord = suite; } for (const p of zone) d[p * 4 + 3] = 0; // la frange grise du bord part avec
  }
  x.putImageData(D, 0, 0); return c;
}
