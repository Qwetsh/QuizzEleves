/* LES PAGES DU GRIMOIRE DES SORTS, peintes à l'encre. Un article : { sort } connu, { inconnu } (rien ne dit lequel) ou { marque: { slot, curse, gold } } posée sur le dé. */
import { SIGNES } from '../autel/runes.js';
const LILITA = "'Lilita 3D',sans-serif", FREDOKA = "'Fredoka 3D',sans-serif", EMOJI = "'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif", ENCRE = '#2a1209', PI2 = 7;
const couper = (x, t, l) => { const L = []; let c = ''; for (const m of t.split(' ')) { if (c && x.measureText(c + ' ' + m).width > l) { L.push(c); c = m; } else c = c ? c + ' ' + m : m; } if (c) L.push(c); return L; };
/* La police baisse jusqu'à ce que le texte tienne en entier */
const tenir = (x, t, l, h, f, police, gras) => { for (; ; f -= 2) { x.font = `${gras} ${f}px ${police}`; const L = couper(x, t, l); if (f <= 20 || (L.length * f * 1.16 <= h && L.every((q) => x.measureText(q).width <= l))) return { L, f }; } };
const ecrire = (x, t, X, y, l, h, f, police, gras, couleur) => { const { L, f: p } = tenir(x, t, l, h, f, police, gras); x.fillStyle = couleur; L.forEach((q, i) => x.fillText(q, X, y + p * (.9 + i * 1.16))); return L.length * p * 1.16; };

export const peintre = ({ T, nom, effet }) => (x, a, y0, H, L) => {
  const g = H > 420 ? 1.32 : 1, r = 74 * g, cx = 92 + r, cy = y0 + H * .5 - 6, X = cx + r + 40, l = L - X - 84;
  x.save(); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = x.lineCap = 'round';
  const medaillon = (couleur, signe, police, taille) => {
    const d = x.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r); d.addColorStop(0, '#fff6dc'); d.addColorStop(1, couleur); x.fillStyle = d; x.beginPath(); x.arc(cx, cy, r, 0, PI2); x.fill();
    x.strokeStyle = ENCRE; x.lineWidth = 6; x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, r + 10, 0, PI2); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${taille}px ${police}`; x.fillStyle = ENCRE; x.fillText(signe, cx, cy + taille * .06); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  };
  if (a.sort) {
    const s = a.sort, R = s.runes || [], c = Math.min(66 * g, (l - 170 * g) / Math.max(1, R.length) - 10); medaillon(s.color || '#8745d4', s.icon || '✨', EMOJI, r * 1.02);
    let y = y0 + 22 * g; y += ecrire(x, nom(s), X, y, l, 62 * g, 54 * g, LILITA, 400, '#54120f') + 12 * g;
    R.forEach((k, i) => { const u = X + i * (c + 10); x.fillStyle = '#33215f'; x.beginPath(); x.roundRect(u, y, c, c, 14); x.fill(); x.strokeStyle = '#9a6a24'; x.lineWidth = 4; x.stroke(); if (SIGNES['rune.' + k]) { x.save(); x.translate(u + c * .15, y + c * .15); x.scale(c * .7 / 100, c * .7 / 100); x.strokeStyle = '#ffe2a0'; x.lineWidth = 9; x.stroke(new Path2D(SIGNES['rune.' + k])); x.restore(); } });
    x.textAlign = 'right'; x.font = `400 ${36 * g}px ${LILITA}`; x.fillStyle = '#5b2a9c'; x.fillText(T('m3d.sorts.cout', { n: s.cost ?? 0 }), L - 84, y + c * .5 + 13 * g); x.textAlign = 'left'; y += c + 12 * g;
    ecrire(x, effet(s), X, y, l, y0 + H - y - 16, 40 * g, FREDOKA, 600, ENCRE);
  } else if (a.marque) {
    const m = a.marque; medaillon(m.curse ? '#c25a68' : '#e8b84a', String(m.slot), LILITA, r * 1.15); const y = y0 + H * .5 - 74 * g; const h = ecrire(x, T(m.curse ? 'm3d.sorts.maudit' : 'm3d.sorts.beni', { n: m.slot }), X, y, l, 60 * g, 52 * g, LILITA, 400, m.curse ? '#7d1626' : '#7a4a08'); ecrire(x, T(m.curse ? 'm3d.sorts.mauditEffet' : 'm3d.sorts.beniEffet', { n: m.gold || 0 }), X, y + h + 10, l, 110 * g, 40 * g, FREDOKA, 600, ENCRE);
  } else {
    x.globalAlpha = .55; x.setLineDash([12, 14]); x.strokeStyle = ENCRE; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, r, 0, PI2); x.stroke(); x.setLineDash([]); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ENCRE; x.font = `400 ${r * 1.1}px ${LILITA}`; x.fillText('?', cx, cy + 6); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; ecrire(x, T('m3d.sorts.sortInconnu'), X, cy - 26 * g, l, 60 * g, 46 * g, LILITA, 400, ENCRE);
  }
  x.restore();
};
