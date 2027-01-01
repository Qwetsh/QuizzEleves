// Effets lumineux prêts à l'emploi pour les scènes PEINTES. Tous se dessinent dans grain(c, (x) => …) : ils prennent alors la
// taille de pixel de la peinture. `t` = secondes ; `age` = secondes depuis le déclenchement (rien avant 0 ni après la fin).
import { TAU, boucle, hash, clamp, ease, lerp, rgba } from './kit.js';
import { pixel } from './peinture.js';

/** Poussières lumineuses en suspension dans une boîte (x, y = centre ; l, h). vy < 0 : elles montent. */
export function poussiere(x, t, o) {
  const { x: cx, y: cy, l, h, n = 40, couleurs = ['#ffffff'], vy = -14, vx = 0, a = 0.8, graine = 1, gros = 6 } = o;
  for (let i = 0; i < n; i++) {
    const v = 0.6 + 0.8 * hash(i, graine); const P = h / Math.max(1, Math.abs(vy) * v); const q = boucle(t / P + hash(i, graine + 1), 1); const s = vy < 0 ? 0.5 - q : q - 0.5;
    const px = cx + (hash(i, graine + 2) - 0.5) * l + vx * v * (q - 0.5) * P + Math.sin(t * 0.9 * v + i) * 5; const al = a * Math.sin(q * Math.PI) * (0.55 + 0.45 * Math.sin(t * (3 + 4 * v) + i * 2.3));
    pixel(x, px, cy + s * h, rgba(couleurs[i % couleurs.length], al), i % gros ? 1 : 2);
  }
}

/** Gerbe d'éclats projetés depuis un point. aplat < 1 : au ras d'un sol ; chute : pesanteur ; rayon [min, max]. */
export function gerbe(x, age, o) {
  const { x: cx, y: cy, n = 60, rayon = [40, 160], couleurs = ['#ffffff'], angle = 0, ecart = TAU, duree = 1.1, chute = 0, aplat = 1, graine = 1, gros = 4, a = 1, depart = 6 } = o;
  if (age <= 0 || age >= duree * 1.3) return;
  for (let i = 0; i < n; i++) {
    const d = clamp(age / (duree * (0.6 + 0.7 * hash(i, graine)))); if (d >= 1) continue;
    const k = ease.outCube(d); const b = angle + (hash(i, graine + 1) - 0.5) * ecart; const r = depart + k * lerp(rayon[0], rayon[1], hash(i, graine + 2));
    pixel(x, cx + Math.cos(b) * r, cy + Math.sin(b) * r * aplat + chute * d * d, rgba(couleurs[i % couleurs.length], a * (1 - d)), i % gros ? 1 : 2);
  }
}

/** Éclats qui convergent sans fin vers un point (charge, aspiration). */
export function converge(x, t, o) {
  const { x: cx, y: cy, n = 50, rayon = [60, 170], couleurs = ['#ffffff'], vitesse = 0.7, a = 1, aplat = 1, tourne = 0.8, graine = 1 } = o;
  if (a <= 0) return;
  for (let i = 0; i < n; i++) {
    const q = boucle(t * vitesse * (0.6 + 0.8 * hash(i, graine)) + hash(i, graine + 1), 1); const r = lerp(rayon[0], rayon[1], hash(i, graine + 2)) * (1 - q ** 1.6); const b = hash(i, graine + 3) * TAU + tourne * q * q;
    pixel(x, cx + Math.cos(b) * r, cy + Math.sin(b) * r * aplat, rgba(couleurs[i % couleurs.length], a * Math.min(1, q * 4)), i % 5 ? 1 : 2);
  }
}

/** Rais de lumière en éventail depuis un point. ang = direction centrale, ouverture = angle total, L = longueur.
 *  Chaque rai a des bords fondus (trois largeurs superposées), des filets clairs à l'intérieur et des poussières qui s'y allument. */
export function rais(x, t, o) {
  const { x: cx, y: cy, L = 280, n = 8, ang = -Math.PI / 2, ouverture = 1.8, couleur = '#ffc24a', coeur = '#fff0b8', a = 1, base = 10, large = 0.06, graine = 1 } = o;
  if (a <= 0) return;
  for (let i = 0; i < n; i++) {
    const b = ang + ((i + 0.5) / n - 0.5) * ouverture + Math.sin(t * 0.5 + i * 1.9) * 0.06; const l = large * (0.5 + hash(i, graine)); const al = a * (0.15 + 0.13 * Math.sin(t * (0.8 + hash(i, graine + 1)) + i * 2.1)); if (al <= 0.01) continue;
    const Li = L * (0.72 + 0.28 * hash(i, graine + 2)); // longueurs inégales : pas de couronne nette au bout
    const g = x.createRadialGradient(cx, cy, base, cx, cy, Li); g.addColorStop(0, rgba(coeur, al * 0.52)); g.addColorStop(0.35, rgba(couleur, al * 0.28)); g.addColorStop(0.7, rgba(couleur, al * 0.1)); g.addColorStop(1, rgba(couleur, 0));
    x.fillStyle = g; const nx = -Math.sin(b) * base * 0.6; const ny = Math.cos(b) * base * 0.6;
    for (const k of [1.15, 0.7, 0.32]) { x.beginPath(); x.moveTo(cx - nx * k, cy - ny * k); x.lineTo(cx + Math.cos(b - l * k) * Li, cy + Math.sin(b - l * k) * Li); x.lineTo(cx + Math.cos(b + l * k) * Li, cy + Math.sin(b + l * k) * Li); x.lineTo(cx + nx * k, cy + ny * k); x.fill(); }
    for (let j = 0; j < 3; j++) { // filets
      const d = (hash(i * 7 + j, graine + 3) - 0.5) * 1.5; const bf = b + d * l; const f = al * (0.5 + 0.5 * Math.sin(t * (1.6 + 2 * hash(j, i)) + i + j * 2)); if (f <= 0.02) continue;
      const h = x.createRadialGradient(cx, cy, base, cx, cy, Li); h.addColorStop(0, rgba(coeur, Math.min(0.7, f * 0.8))); h.addColorStop(0.6, rgba(couleur, Math.min(0.4, f * 0.3))); h.addColorStop(1, rgba(couleur, 0));
      x.strokeStyle = h; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx + nx * d + Math.cos(bf) * base * 0.5, cy + ny * d + Math.sin(bf) * base * 0.5); x.lineTo(cx + Math.cos(bf) * Li, cy + Math.sin(bf) * Li); x.stroke();
    }
    for (let j = 0; j < 4; j++) { const q = boucle(t * (0.08 + 0.08 * hash(j, i + 9)) + hash(j, i + graine), 1); const r = base + (Li - base) * q; const bp = b + (hash(j, i + 3) - 0.5) * 1.6 * l; pixel(x, cx + Math.cos(bp) * r, cy + Math.sin(bp) * r, rgba(coeur, Math.min(0.9, al * 2.6) * Math.sin(q * Math.PI)), 1); }
  }
}

/** Onde qui s'étale (k : 0 → 1). aplat < 1 : à plat sur un sol. Un front d'étincelles inégales qui laisse une traîne, sur un voile doux :
 *  ni trait net ni pointillés réguliers. */
export function anneauSol(x, k, o) {
  const { x: cx, y: cy, r = 200, aplat = 0.4, couleur = '#6dffb9', a = 0.8, ep = 2, graine = 1 } = o;
  if (k <= 0 || k >= 1) return; const R = r * ease.outCube(k); const f = a * (1 - k) ** 1.3;
  x.save();
  for (const [large, force] of [[9, 0.1], [4, 0.16]]) { x.strokeStyle = rgba(couleur, force * f); x.lineWidth = ep * large * (1.3 - 0.7 * k); x.beginPath(); x.ellipse(cx, cy, R, R * aplat, 0, 0, TAU); x.stroke(); }
  x.restore();
  const n = Math.round(Math.min(300, 70 + r * 0.8)); // nombre fixe pendant toute l'onde : les grains s'écartent sans clignoter
  for (let i = 0; i < n; i++) {
    if (hash(i, graine + 4) > 0.3 + (0.9 * R) / r) continue; // départ clairsemé : le front se remplit en s'élargissant
    const an = ((i + 1.6 * hash(i, graine)) / n) * TAU; const vif = clamp(0.45 + 0.75 * Math.sin(an * 3 + graine * 1.7) * Math.sin(an * 5 + graine * 0.6 + 1));
    const d = 1.03 - hash(i, graine + 1) ** 1.6 * (0.14 + 0.16 * k); // épaisseur irrégulière, la traîne en retard vers l'intérieur
    pixel(x, cx + Math.cos(an) * R * d, cy + Math.sin(an) * R * d * aplat, rgba(hash(i, graine + 2) > 0.85 ? '#ffffff' : couleur, f * (0.1 + 0.8 * vif) * (d > 0.97 ? 1 : 0.6)), hash(i, graine + 3) > 0.85 ? 2 : 1);
  }
}

/** Courant d'énergie le long d'une courbe. points : [départ, (contrôles…), arrivée] (2 à 4 points) ; k : part déjà parcourue ;
 *  sens = 1 vers l'arrivée, -1 vers le départ ; ampl = écart des deux brins. */
export function courant(x, t, points, o = {}) {
  const { couleur = '#b45cff', coeur = '#ffe9ff', a = 1, ep = 2, ampl = 8, n = 36, vitesse = 0.9, sens = 1, k = 1, graine = 1 } = o; if (a <= 0 || k <= 0) return;
  const pt = (q) => { let l = points; while (l.length > 1) l = l.slice(1).map((p, i) => [lerp(l[i][0], p[0], q), lerp(l[i][1], p[1], q)]); return l[0]; };
  const brin = (ph, am) => { x.beginPath(); for (let i = 0; i <= 44; i++) { const q = (i / 44) * k; const [px, py] = pt(q); const [qx, qy] = pt(Math.min(1, q + 0.01)); const L = Math.hypot(qx - px, qy - py) || 1; const d = am * Math.sin(q * 15 - sens * t * 13 + ph) * Math.sin(Math.min(1, q * 6) * Math.PI / 2); const X = px - ((qy - py) / L) * d; const Y = py + ((qx - px) / L) * d; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); } x.stroke(); };
  x.save(); x.lineJoin = 'round'; x.strokeStyle = rgba(couleur, 0.18 * a); x.lineWidth = ep * 7; brin(0, 0); x.strokeStyle = rgba(couleur, 0.5 * a); x.lineWidth = ep * 2.4; brin(0, 0); x.strokeStyle = rgba(coeur, 0.8 * a); x.lineWidth = ep; brin(0, 0);
  if (ampl > 0) { x.strokeStyle = rgba(couleur, 0.85 * a); x.lineWidth = 2; brin(0, ampl); brin(Math.PI, ampl); } x.restore();
  for (let i = 0; i < n; i++) { const q = boucle(sens * t * vitesse * (0.6 + 0.8 * hash(i, graine)) + hash(i, graine + 1), 1); if (q > k) continue; const [px, py] = pt(q); pixel(x, px + (hash(i, graine + 2) - 0.5) * 2 * (ampl + 3), py + (hash(i, graine + 3) - 0.5) * 2 * (ampl + 3), rgba(i % 2 ? coeur : couleur, a * Math.sin(q * Math.PI)), i % 4 ? 1 : 2); }
}

/** Fumée ou vapeur : bouffées qui montent et s'élargissent. À dessiner dans grain(c, …, 'source-over'). */
export function fumee(x, t, o) {
  const { x: cx, y: cy, n = 16, l = 20, h = 90, couleur = '#9fb0c8', a = 0.2, r = [4, 18], vitesse = 0.3, vent = 0, graine = 1 } = o;
  for (let i = 0; i < n; i++) { const q = boucle(t * vitesse * (0.7 + 0.6 * hash(i, graine)) + hash(i, graine + 1), 1); x.fillStyle = rgba(couleur, a * Math.sin(q * Math.PI)); x.beginPath(); x.arc(cx + (hash(i, graine + 2) - 0.5) * l * (1 + q) + vent * q + Math.sin(t + i) * 4 * q, cy - h * q, lerp(r[0], r[1], q), 0, TAU); x.fill(); }
}
