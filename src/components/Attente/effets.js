// Étincelles et vols de la salle d'attente, dessinés dans un calque (`ou`) posé
// au-dessus de la scène. Les coordonnées reçues sont celles de la page ; le calque peut
// être agrandi (dans la télé de la chambre) : `echelle` les ramène dans ses propres px.
import { sansAnimation } from '../Menu/useScene';

export const dodo = (ms) => new Promise((r) => { setTimeout(r, ms); });

const echelle = (ou, R) => (ou.offsetWidth && R.width / ou.offsetWidth) || 1;

export function eclat(ou, x, y, couleur, n, rayon) {
  if (!ou || sansAnimation()) return;
  const R = ou.getBoundingClientRect(), k = echelle(ou, R);
  for (let i = 0; i < n; i++) {
    const g = document.createElement('i'), t = 9 + Math.random() * 13, a = (i / n) * 6.28 + Math.random() * 0.3, d = (rayon / k) * (0.5 + Math.random() * 0.6), ms = 600 + Math.random() * 350;
    const X = (x - R.x) / k, Y = (y - R.y) / k;
    g.className = 'cp-grain'; g.style.cssText = `width:${t}px;height:${t}px;--p:${couleur}`;
    ou.append(g);
    g.animate([{ transform: `translate(${X}px,${Y}px)`, opacity: 1 }, { transform: `translate(${X + Math.cos(a) * d}px,${Y + Math.sin(a) * d}px) scale(0)`, opacity: 0.9 }], { duration: ms, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
    setTimeout(() => g.remove(), ms);
  }
}

// Fait filer des éléments en arc du rectangle A au rectangle B, puis les enlève.
export async function file(ou, elements, A, B, ms) {
  const R = ou.getBoundingClientRect(), e0 = echelle(ou, R), ax = (A.x - R.x) / e0, ay = (A.y - R.y) / e0, bx = (B.x - R.x) / e0, by = (B.y - R.y) / e0;
  const s = B.width / A.width, haut = Math.min(ay, by) - (R.height / e0) * 0.08, P = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, q = 1 - t, k = (1 + 0.2 * Math.sin(Math.min(1, t * 2) * Math.PI)) * (q + t * s);
    P.push({ transform: `translate(${q * q * ax + 2 * q * t * (ax * 0.55 + bx * 0.45) + t * t * bx}px,${q * q * ay + 2 * q * t * haut + t * t * by}px) scale(${k})` });
  }
  for (const e of elements) {
    e.style.width = `${A.width / e0}px`; e.style.height = `${A.height / e0}px`; e.style.transformOrigin = '0 0';
    ou.append(e);
    e.animate(P, { duration: ms, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'forwards' });
  }
  await dodo(ms);
  elements.forEach((e) => e.remove());
}
export const signal = (couleur) => { const s = document.createElement('i'); s.className = 'sa-signal'; s.style.setProperty('--p', couleur); return s; };
