// Signal Eurêka ! — le projecteur de l'observatoire déploie sa carte stellaire ; des étoiles s'y relient en forme de fiole, qui s'emplit : eurêka !
// Scène peinte : carte, cœur et faisceau sont des calques de lumière posés sur le ciel nu ; planètes et lunette sont découpées, la fiole est tracée au pixel.
import decor from '../../../assets/anims/eureka/decor.webp';
import calques from '../../../assets/anims/eureka/calques.webp';
import cartes from '../../../assets/anims/eureka/cartes.png';
import plan from '../../../assets/anims/eureka/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, anneauSol, poussiere } from '../effets.js';
import { W, H, TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('eureka', { decor, calques, cartes, plan });
const CX = 323.5; const CY = 192; const PY = 374; // cœur de la carte, œil du projecteur
const ALLUME = 0.25; const DEPLOIE = [0.45, 1.15]; const TRACE = 1.2; const PAS = 0.115;
// la fiole : un ballon à long col, sommets en unités autour du cœur
const FIOLE = [[-20, -92], [20, -92], [14, -76], [14, -30], [44, -6], [58, 30], [44, 66], [0, 82], [-44, 66], [-58, 30], [-44, -6], [-14, -30], [-14, -76]];
const N = FIOLE.length; const EUREKA = TRACE + N * PAS + 0.12; const REPRISE = EUREKA + 3.2;
const CYCLE = 8; const EFFACE = 1.1; const RETRACE = 2.9; // ensuite, toutes les 8 s : elle s'efface, la carte reste seule, puis elle se retrace
const CYAN = '#4fdcff'; const VIOLET = '#a768ff';
const som = (i) => { const [x, y] = FIOLE[((i % N) + N) % N]; return [CX + x, CY + 14 + y]; };
const ASTRES = [['bleue', 5, 0.31, 0], ['anneau', 5, 0.37, 2], ['rose', 4, 0.43, 4], ['ocre1', 4, 0.62, 1], ['ocre2', 4, 0.55, 3], ['lune', 4, 0.48, 5], ['ocre3', 4, 0.7, 2.6]];
// demi-largeur intérieure de la fiole à la hauteur y (relative)
const largeur = (y) => { for (let i = 1; i < 7; i++) { const [x0, y0] = FIOLE[i]; const [x1, y1] = FIOLE[i + 1]; if (y >= y0 && y <= y1) return lerp(x0, x1, (y - y0) / (y1 - y0 || 1)); } return 0; };

// le liquide : un voile à peine posé sur la carte, une surface qui ondule et quelques bulles
function liquide(x, t, niv, a) {
  const haut = lerp(82, 8, niv);
  for (let yy = 80; yy > haut - 4; yy -= 2) {
    const l = largeur(Math.min(81, yy)) - 2; if (l <= 1) continue;
    for (let xx = -Math.floor(l / 2) * 2; xx <= l; xx += 2) {
      const bord = haut + Math.sin(t * 3 + xx * 0.09) * 2 + Math.sin(t * 1.7 + xx * 0.05) * 1.5; if (yy < bord) continue;
      const n = hash(xx + 200, yy + 300); const vague = 0.5 + 0.5 * Math.sin(xx * 0.1 + yy * 0.13 - t * 1.6 + n * 1.5); const surf = yy < bord + 2;
      pixel(x, CX + xx, CY + 14 + yy, surf ? rgba('#dff8ff', 0.5 * a) : rgba(n > 0.5 ? '#3fc8ff' : '#7a6cff', (0.1 + 0.1 * vague) * a), 1);
    }
  }
  for (let i = 0; i < 9; i++) { const b = boucle(t * (0.22 + 0.25 * hash(i, 5)) + hash(i, 6), 1); const yy = lerp(74, haut + 4, b); const l = largeur(yy) - 10; if (l > 0) pixel(x, CX + (hash(i, 7) - 0.5) * 1.7 * l + Math.sin(t * 2 + i) * 3, CY + 14 + yy, rgba('#eafcff', 0.8 * a * niv * Math.sin(b * Math.PI) ** 0.5), i % 3 ? 1 : 2); }
}

// un trait de constellation : un pixel de large, plus pâle au milieu
function fil(x, [x1, y1], [x2, y2], k, a) {
  x.lineCap = 'butt'; for (const [l, al] of [[11, 0.05], [6, 0.08]]) { x.strokeStyle = rgba(CYAN, al * a); x.lineWidth = l; x.beginPath(); x.moveTo(x1, y1); x.lineTo(lerp(x1, x2, k), lerp(y1, y2, k)); x.stroke(); }
  const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 2)); for (let i = 0; i <= n * k; i++) { const q = i / n; pixel(x, lerp(x1, x2, q), lerp(y1, y2, q), rgba('#d8f6ff', a * (1 - 0.25 * Math.sin(q * Math.PI))), 1); }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.3, pose: 4.2,
  dessine(c, t) {
    const gresille = t < ALLUME ? 0 : t < 0.65 ? (hash(Math.floor(t * 26), 2) > 0.35 ? 1 : 0.3) : 1; const jet = ease.out(inv(ALLUME, 0.7, t)); const carte = ease.outCube(inv(...DEPLOIE, t));
    const o = t - EUREKA; const choc = o > 0 ? Math.exp(-o * 2.8) : 0;
    // tr : secondes depuis le début du tracé en cours ; vis : ce qu'il reste de la fiole quand elle s'efface ; f : secondes depuis qu'elle est close
    const u = t < REPRISE ? -1 : boucle(t - REPRISE, CYCLE); const tr = u < 0 ? t - TRACE : u < EFFACE ? u + 9 : u - RETRACE; const vis = u >= 0 && u < EFFACE ? 1 - ease.inOut(u / EFFACE) : 1;
    const f = tr - (EUREKA - TRACE); const niv = ease.inOut(inv(0.1, 1.5, f)); const plein = vis * ease.inOut(inv(0, 0.6, f)); const rappel = u > RETRACE && f > 0 ? Math.exp(-f * 3) : 0; const eclat = choc + 0.22 * rappel;
    const [sx, sy] = secousse(t, 4.5 * choc);
    const cam = { zoom: 1.04 + 0.012 * Math.sin(t * 0.3) + 0.012 * eclat, dx: Math.sin(t * 0.19) * 4 + sx, dy: Math.cos(t * 0.23) * 3 + sy };
    const cligne = (f, ph) => 0.85 + 0.35 * Math.sin(t * f + ph);
    P.decor(c, t, { ...cam, vie: 1, lumiere: 1 + 0.14 * eclat, tourbillon: { x: 100, y: 66.5, r: 16, angle: 1, aspire: 0.03, aplat: 0.6, incl: -0.56, periode: 9 }, frissons: { 6: 1.4 },
      zones: { 1: cligne(2.3, 0), 2: cligne(1.9, 2), 3: 0.35 + 0.75 * jet * (0.9 + 0.2 * Math.sin(t * 4)) + 0.6 * eclat, 4: 0.75 + 0.5 * Math.max(0, Math.sin(t * 2.2)), 5: cligne(1.3, 1), 6: 1 + 0.1 * Math.sin(t * 0.8), 7: 0.8 + 0.3 * jet + 0.5 * eclat },
      ondes: o > 0 && o < 1.2 ? [[CX, CY, 30 + 440 * ease.out(o / 1.2), 5 * (1 - o / 1.2)]] : [] });
    c.save(); cadrer(c, cam, 1.04);

    // la lunette suit lentement la carte
    P.pose(c, 'lunette', { px: 116, py: 313, ang: 0.02 * Math.sin(t * 0.5), reflet: ['#58c8ff', 0.12 * carte + 0.4 * eclat] });

    // le faisceau jaillit du projecteur, puis la carte s'ouvre en éventail au-dessus
    const fl = gresille * (0.86 + 0.07 * bruit(t * 15, 3) + 0.06 * Math.sin(t * 2.4));
    if (jet > 0) { c.save(); c.beginPath(); c.rect(-40, lerp(400, 150, jet), W + 80, H); c.clip(); P.pose(c, 'faisceau', { a: 0.92 * fl + 0.08 * eclat }); c.restore(); P.pose(c, 'faisceau', { px: CX, py: PY, sx: 1 + 0.03 * Math.sin(t * 1.7), sy: 1 + 0.015 * Math.sin(t * 2.9), a: 0.1 * jet * gresille }); }
    if (carte > 0) {
      const o2 = { px: CX, py: PY, sx: lerp(0.12, 1, ease.out(inv(0, 0.8, carte))), sy: lerp(0.05, 1, carte) };
      P.pose(c, 'carte', { ...o2, ang: 0.012 * Math.sin(t * 0.4) * carte, a: (fl * (0.95 + 0.25 * (1 - carte)) + 0.1 * eclat) * (1 - 0.3 * plein) });
      P.pose(c, 'coeur', { ...o2, a: clamp(carte * 1.3) * (0.82 + 0.06 * Math.sin(t * 3.3)) });
    }
    grain(c, (x) => {
      // lumière qui monte du projecteur, poussière d'étoiles dans la carte
      if (jet > 0) for (let i = 0; i < 80; i++) { const q = boucle(t * (0.35 + 0.4 * hash(i, 11)) + hash(i, 12), 1); if (q > jet) continue; const e = (hash(i, 13) - 0.5) * 2; pixel(x, CX + e * lerp(26, 150, q), PY - 190 * q, rgba(i % 3 ? CYAN : '#f2fdff', 0.7 * Math.sin(q * Math.PI) * gresille), i % 5 ? 1 : 2); }
      if (carte > 0.5) poussiere(x, t, { x: CX, y: 175, l: 320, h: 290, n: 46, couleurs: ['#bfeaff', CYAN, '#d7b6ff'], vy: -4, a: 0.7 * carte, graine: 6 });
      rais(x, t, { x: CX, y: PY, L: 300, n: 7, ouverture: 1.25, couleur: '#3f9dff', coeur: '#c8f2ff', a: 0.22 * jet * gresille + 0.3 * eclat, base: 16, large: 0.05 });
      anneauSol(x, boucle(t * 0.45, 1), { x: CX, y: 382, r: 118, aplat: 0.17, couleur: CYAN, a: 0.6 * jet });
    });
    // les astres s'élèvent avec la carte, puis dérivent sur leurs orbites
    ASTRES.forEach(([nom, d, f, ph], i) => { if (carte <= 0) return; const [ax, ay] = P.centre(nom); const kx = lerp(0.12, 1, ease.out(inv(0, 0.8, carte))); const ky = lerp(0.05, 1, carte); P.pose(c, nom, { x: CX + (ax - CX) * kx + d * carte * Math.sin(t * f + ph), y: PY + (ay - PY) * ky + d * 0.6 * carte * Math.cos(t * f + ph), s: lerp(0.1, 1, carte) * (1 + 0.12 * cloche(inv(DEPLOIE[1] - 0.1 + i * 0.04, DEPLOIE[1] + 0.3 + i * 0.04, t))), a: clamp(carte * 2), ang: 0.05 * Math.sin(t * f * 1.3 + ph), reflet: ['#bff2ff', 0.35 * eclat] }); });

    // la fiole, une constellation : des étoiles s'allument et se relient d'un fil, puis un liquide translucide y monte
    grain(c, (x) => {
      if (f > 0) liquide(x, t, niv, vis * clamp(f * 3));
      const avance = tr / PAS; if (avance > 0) {
        for (let i = 0; i < N; i++) { const kl = ease.inOut(clamp(avance - i - 0.4)); if (kl > 0) fil(x, som(i), som(i + 1), kl, vis * (0.9 + 0.1 * Math.sin(t * 2.4 + i))); }
        for (let i = 0; i < N; i++) {
          const q = tr - i * PAS; if (q <= 0) continue; const [px, py] = som(i); const pop = cloche(inv(0, 0.35, q)); const tw = vis * (0.8 + 0.2 * Math.sin(t * (2.2 + hash(i, 1) * 2) + i * 1.7)); const gros = [6, 6, 4, 4, 7, 9, 7, 8, 7, 9, 7, 4, 4][i];
          halo(x, px, py, gros * 1.5 + 10 * pop, CYAN, 0.38 * tw); scintille(x, px, py, (gros + 6 * pop + 3 * eclat) * ease.outBack(inv(0, 0.2, q)), 0.8 * tw, '#dff6ff', 0);
          gerbe(x, q, { x: px, y: py, n: 9, rayon: [6, 26], couleurs: [CYAN, '#ffffff'], duree: 0.5, graine: 40 + i, depart: 2 });
        }
        // la tête du tracé
        if (avance < N) for (let j = 0; j < 20; j++) { const q = avance - 0.4 - j * 0.05; if (q < 0) break; const i = Math.floor(q); const [x1, y1] = som(i); const [x2, y2] = som(i + 1); const px = lerp(x1, x2, q - i); const py = lerp(y1, y2, q - i); if (!j) halo(x, px, py, 16, '#dffaff', 0.6); pixel(x, px + (hash(j, 3) - 0.5) * j * 0.6, py + (hash(j, 4) - 0.5) * j * 0.6, rgba(j % 2 ? CYAN : '#ffffff', 1 - j / 20), j < 4 ? 2 : 1); }
      }
      // en s'effaçant, elle part en poussière d'étoiles
      if (vis < 1) for (let i = 0; i < 90; i++) { const q = i / 90 * N; const s = Math.floor(q); const [x1, y1] = som(s); const [x2, y2] = som(s + 1); const k = 1 - vis; pixel(x, lerp(x1, x2, q - s) + (hash(i, 51) - 0.5) * 30 * k, lerp(y1, y2, q - s) - (8 + 30 * hash(i, 52)) * k, rgba(i % 3 ? '#9fe6ff' : '#ffffff', 0.9 * Math.sin(k * Math.PI)), 1); }
      // eurêka !
      if (o > 0) {
        rais(x, t, { x: CX, y: CY + 40, L: 330, n: 18, ouverture: TAU, couleur: '#58c6ff', coeur: '#f4feff', a: 0.4 * choc, base: 20, large: 0.05, graine: 4 });
        gerbe(x, o, { x: CX, y: CY + 30, n: 110, rayon: [40, 210], couleurs: ['#ffffff', CYAN, '#d3aaff'], duree: 1.3, graine: 9, depart: 72 }); for (const [d, coul] of [[0, '#c9f6ff'], [0.15, VIOLET]]) anneauSol(x, (o - d) / 0.9, { x: CX, y: CY + 30, r: 215, aplat: 1, couleur: coul, a: 0.55 });
      }
      halo(x, CX, CY + 2, 56, '#3aa8ff', 0.16 * plein);
    });
    c.restore();
    flash(c, 0.09 * choc * inv(0, 0.05, o), '#9fe2ff');
  },
};
