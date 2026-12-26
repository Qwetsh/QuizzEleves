// Où se trouvent, à l'écran, le médaillon d'une équipe et la place libre à côté. L'objet se pose à droite du médaillon :
// la toile du monde est peinte sous le tableau de bord, un objet placé dessus serait caché.
export const calme = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export function medaillon(i, foule = false) { // foule : plusieurs équipes touchées ensemble, chacune un petit objet sur sa ligne
  const e = document.querySelectorAll('.ts-card')[i]; const r = e?.getBoundingClientRect(); const l = innerWidth; const h = innerHeight;
  if (!r || !r.width) return { x: l / 2, y: h * 0.3, d: 80, px: l / 2, py: h * 0.42, t: 170 };
  const x = r.left + r.width / 2; const y = r.top + r.height / 2; const grand = r.width > 100;
  if (foule && r?.width) return grand ? { x, y, d: r.width * 0.86, px: r.right + 118, py: r.top + r.height * 1.3, t: 120 } : { x, y, d: r.width + 6, px: r.right + 62, py: y, t: 100 };
  return grand ? { x, y, d: r.width * 0.86, px: r.right + 70, py: r.top + r.height * 1.28, t: 200 } : { x, y, d: r.width + 6, px: r.right + 100 + (i % 2) * 130, py: y, t: 180 };
}
/** D'où partent les objets lancés : le centre de ce qui se voit du monde (une question en couvre une partie). */
export function centre() {
  const q = document.querySelector('.q3 .parchemin, .q3 > *'); const r = q?.getBoundingClientRect(); const l = innerWidth; const x = r && r.width > 200 && r.left > l * 0.25 ? r.left / 2 : l / 2;
  return { x, y: innerHeight * 0.48 };
}
