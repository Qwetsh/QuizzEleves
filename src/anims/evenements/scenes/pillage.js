// Raid de cargo — on vole UN objet à une équipe : les chasseurs font sauter la porte de soute, puis un rayon tracteur arrache une caisse.
// Scène peinte : cargo, porte, caisses et chasseurs sont découpés ; réacteurs et éclats de tir sont des calques de lumière que l'on allume à volonté.
import decor from '../../../assets/anims/pillage/decor.webp';
import calques from '../../../assets/anims/pillage/calques.webp';
import cartes from '../../../assets/anims/pillage/cartes.png';
import plan from '../../../assets/anims/pillage/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, anneauSol, fumee } from '../effets.js';
import { H, TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('pillage', { decor, calques, cartes, plan });
const SAUT = 1.9;                                   // la porte de soute saute
const RAYON = 2.45; const CYCLE = 6; const PRISE = 2.1; // rayon tracteur : une caisse arrachée toutes les 6 s
const BRECHE = [433, 236]; const NEZ = [276, 291]; const TOIT = [452, 168];
const ENCRE = '#46ffd2';
// caisses éjectées par l'explosion : calque, tour au départ, retard, dérive
const CAISSES = [['c3', -2.4, 0.06, 0.3], ['c1', 1.8, 0, 0.42], ['c2', -1.6, 0.04, 0.36], ['c4', 2.2, 0.08, 0.27], ['c5', -1.1, 0.02, 0.21]];
// tirs des trois autres chasseurs : bouche, cible, cadence, premier tir
const TIREURS = [{ de: [212, 131], vers: [[262, 196], [300, 214], [330, 176]], p: 1.9, t0: 0.9 }, { de: [260, 93], vers: [[322, 128], [356, 146], [300, 160]], p: 2.3, t0: 1.2 }, { de: [526, 96], vers: [TOIT], p: 1.7, t0: 0.8 }];
const VOL = 0.22;

/** Trait de feu au pixel : tête blanche, traîne rouge. */
function trait(x, [x0, y0], [x1, y1], k, a = 1, L = 40) {
  const d = Math.hypot(x1 - x0, y1 - y0); const ux = (x1 - x0) / d; const uy = (y1 - y0) / d; const px = lerp(x0, x1, k); const py = lerp(y0, y1, k); const l = Math.min(L, d * k);
  for (let s = l; s >= 0; s -= 2) { const q = s / L; pixel(x, px - ux * s, py - uy * s, rgba(q < 0.15 ? '#fff3cf' : q < 0.5 ? '#ffa044' : '#e2481c', a * (1 - q) ** 0.7), q < 0.4 ? 2 : 1); }
  halo(x, px, py, 15, '#ff7a2a', 0.7 * a);
}

/** Rayon tracteur : un cône de lumière sans bord, et des grains qui remontent l'axe vers le nez du voleur en se resserrant. */
function rayon(x, t, [nx, ny], [bx, by], a) {
  const d = Math.hypot(bx - nx, by - ny); const ux = (bx - nx) / d; const uy = (by - ny) / d; const large = (k) => lerp(3, 34, k);
  const pt = (k, e) => [nx + ux * d * k - uy * e * large(k), ny + uy * d * k + ux * e * large(k)];
  const g = x.createLinearGradient(nx, ny, bx, by); for (const [q, al] of [[0, 0.085], [0.45, 0.05], [0.8, 0.028], [1, 0]]) g.addColorStop(q, rgba(ENCRE, al * a)); x.fillStyle = g;
  for (let i = 1; i <= 9; i++) { const e = i / 9; x.beginPath(); [[0, -e], [1, -e], [1, e], [0, e]].forEach(([k, q], n) => { const [px, py] = pt(k, q); if (n) x.lineTo(px, py); else x.moveTo(px, py); }); x.closePath(); x.fill(); }
  for (let i = 0; i < 110; i++) {
    const k = 1 - boucle(t * (0.45 + 0.6 * hash(i, 1)) + hash(i, 2), 1) ** 1.5; const e = (hash(i, 3) - 0.5) * 2 * hash(i, 4); const al = 0.85 * a * Math.min(1, (1 - k) * 5) * (0.55 + 0.45 * Math.sin(t * 6 + i));
    for (let j = 0; j < 3; j++) { const [px, py] = pt(Math.min(1, k + j * 0.018 * (1.4 - k)), e); pixel(x, px, py, rgba(i % 4 ? ENCRE : '#eafff8', al * (1 - j / 3)), 1); }
  }
  halo(x, nx, ny, 24, '#8affe4', 0.55 * a);
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 3.45,
  dessine(c, t) {
    const o = t - SAUT; const choc = o > 0 ? Math.exp(-o * 2.6) : 0; const ouvert = o > 0;
    const u = t < RAYON ? -1 : boucle(t - RAYON, CYCLE); const on = u < 0 ? 0 : clamp(Math.min(u / 0.25, (PRISE + 0.4 - u) / 0.3)); const pris = u > PRISE ? Math.exp(-(u - PRISE) * 3.5) : 0;
    const [sx, sy] = secousse(t, 6.5 * choc);
    const cam = { zoom: 1.045 + 0.008 * Math.sin(t * 0.27) + 0.018 * choc, dx: Math.sin(t * 0.17) * 5 + sx, dy: Math.cos(t * 0.21) * 3 + sy };
    // salves du voleur : avant l'explosion, puis entre deux rayons
    const salves = t < RAYON ? [0.95, 1.25, 1.55, 1.82] : [3.3, 3.55, 4.5, 4.75]; const h = t < RAYON ? t : u;
    const tir = salves.reduce((m, s) => Math.max(m, h >= s ? Math.exp(-(h - s) * 9) : 0), 0);
    const garde = TIREURS.map((g) => { const q = t - g.t0; return q < 0 ? null : { n: Math.floor(q / g.p), q: boucle(q, g.p) }; });
    const toit = garde[2] && garde[2].q > VOL ? Math.exp(-(garde[2].q - VOL) * 3.2) : 0;

    P.decor(c, t, { ...cam, vie: 1, lumiere: 1 + 0.18 * choc, zones: { 1: 1 + 0.16 * Math.sin(t * 0.7), 2: 1 + 0.14 * Math.sin(t * 0.9 + 2) }, ondes: ouvert && o < 1.1 ? [[...BRECHE, 20 + 420 * ease.out(o / 1.1), 14 * (1 - o / 1.1)]] : [] });
    c.save(); cadrer(c, cam, 1.03);
    grain(c, (x) => { for (let i = 0; i < 44; i++) { const v = 14 + 46 * hash(i, 1); const px = boucle(hash(i, 2) * 700 - t * v, 700) - 30; pixel(x, px, hash(i, 3) * H + Math.sin(t * 0.4 + i) * 4, rgba(i % 4 ? '#8fc4d8' : '#ffb070', 0.5), 1); } });

    // le petit chasseur du fond
    const a3 = ease.outCube(inv(0.1, 1.1, t)); P.pose(c, 'pirate3', { dx: -70 * (1 - a3) + 5 * Math.sin(t * 0.7), dy: -46 * (1 - a3) + 3 * Math.cos(t * 0.9), s: lerp(0.3, 1, a3), ang: 0.05 * Math.sin(t * 0.8), reflet: ['#ff9a4a', 0.3 * choc] });

    // le cargo, sa soute, et tout ce qui lui est accroché
    const cdx = 2.5 * Math.sin(t * 0.31) + 5 * choc; const cdy = 2 * Math.sin(t * 0.43) - 3 * choc; const sol = { dx: cdx, dy: cdy }; const B = [BRECHE[0] + cdx, BRECHE[1] + cdy];
    P.pose(c, 'cargo', { ...sol, reflet: ['#ff8a3a', 0.25 * choc + 0.08 * tir] });
    if (!ouvert) P.pose(c, 'porte', { dx: cdx + (hash(Math.floor(t * 30), 1) - 0.5) * 3 * tir, dy: cdy + (hash(Math.floor(t * 30), 2) - 0.5) * 2 * tir, reflet: ['#ff6a22', 0.5 * inv(0.9, SAUT, t) * (0.7 + 0.3 * bruit(t * 14, 2)) + 0.3 * tir] });
    P.pose(c, 'impact', { ...sol, a: 0.15 + 1.1 * toit }); P.pose(c, 'tir', { ...sol, a: 1.15 * tir });
    const braise = ouvert ? 0.5 + 0.14 * bruit(t * 6, 5) : 0.25 * inv(0.9, SAUT, t);
    if (ouvert) grain(c, (x) => { fumee(x, t, { x: B[0] - 12, y: B[1] - 40, n: 12, h: 110, l: 46, r: [5, 17], couleur: '#2a1d22', a: 0.34 * clamp(o * 1.5), vent: -40 }); }, 'source-over');
    grain(c, (x) => {
      halo(x, B[0], B[1], 72, '#ff6420', braise + 0.5 * choc);
      if (ouvert) for (let i = 0; i < 34; i++) { const k = boucle(t * (0.25 + 0.3 * hash(i, 31)) + hash(i, 32), 1); const an = -2.3 + 2.9 * hash(i, 33); const d = 70 * k; pixel(x, B[0] + (hash(i, 34) - 0.5) * 60 + Math.cos(an) * d, B[1] + (hash(i, 35) - 0.5) * 60 + Math.sin(an) * d, rgba(i % 3 ? '#ff8a34' : '#ffe2a0', 0.9 * (1 - k)), i % 4 ? 1 : 2); }
    });

    // la caisse du bord : elle glisse hors de la soute, puis le rayon l'emporte
    const [hx, hy] = P.centre('c0'); const nx = NEZ[0] + 5 * Math.sin(t * 0.5); const ny = NEZ[1] + 4 * Math.sin(t * 0.7);
    if (on > 0) grain(c, (x) => rayon(x, t, [nx, ny], [B[0] - 4, B[1] + 20], on * (0.88 + 0.12 * Math.sin(t * 21))));
    const sort = u < 0 ? ease.out(inv(0.1, 0.6, o)) : u < PRISE ? 1 : ease.inOut(inv(3.1, 4.1, u)); const va = u >= 0 && u < PRISE ? ease.inOut(inv(0.3, PRISE, u)) : 0;
    if (ouvert && sort > 0) P.pose(c, 'c0', { x: lerp(hx + cdx - 10 * (1 - sort), nx, va), y: lerp(hy + cdy - 24 * (1 - sort), ny, va) - 16 * Math.sin(va * Math.PI), s: lerp(lerp(0.72, 1, sort), 0.24, va ** 1.4), ang: -3.4 * va + 0.03 * Math.sin(t * 9) * clamp(on) * (1 - va), a: clamp(sort * 2.5), reflet: [ENCRE, 0.2 * on * (u < PRISE ? 1 : 0)] });

    // la porte arrachée file vers nous, les caisses jaillissent
    if (ouvert) {
      for (const [nom, tour, ret, f] of CAISSES) {
        const k = ease.outCube(inv(ret, ret + 1.35, o)); if (k <= 0) continue; const [ax, ay] = P.centre(nom); const vit = inv(1, 3, o);
        P.pose(c, nom, { x: lerp(B[0], ax, k) + 6 * vit * Math.sin(t * f + tour), y: lerp(B[1], ay, k) + 5 * vit * Math.cos(t * f * 1.2 + tour), s: lerp(nom === 'c5' ? 0.18 : 0.4, 1, k), ang: tour * (1 - k) + 0.11 * vit * Math.sin(t * f * 0.8 + tour), a: clamp(k * 6), reflet: ['#ff9a4a', 0.55 * choc] });
      }
      if (o < 1) P.pose(c, 'porte', { dx: 70 * o + cdx, dy: -40 * o + 210 * o * o, s: 1 + 1.3 * o, sx: Math.max(0.12, Math.abs(Math.cos(o * 5))), ang: 2.6 * o, a: clamp((1 - o) * 3), reflet: ['#ff8a3a', 0.6 * (1 - o)] });
    }

    // chasseurs d'escorte
    const a4 = ease.outCube(inv(0.05, 0.95, t)); const q4 = { px: 526, py: 72, dx: 190 * (1 - a4) + 7 * Math.sin(t * 0.55), dy: -60 * (1 - a4) + 4 * Math.sin(t * 0.83), ang: 0.03 * Math.sin(t * 0.55 + 1) };
    P.pose(c, 'pirate4', { ...q4, reflet: ['#ff9a4a', 0.35 * choc + 0.15 * toit] }); P.pose(c, 'feu4', { ...q4, s: 1 + 0.03 * bruit(t * 16, 4), a: 0.85 + 0.2 * bruit(t * 13, 7) + 0.5 * (1 - a4) });
    const a2 = ease.outCube(inv(0.15, 1.15, t)); const q2 = { px: 165, py: 116, dx: -260 * (1 - a2) + 6 * Math.sin(t * 0.62 + 2), dy: -50 * (1 - a2) + 5 * Math.sin(t * 0.77), ang: 0.035 * Math.sin(t * 0.62) - 0.15 * (1 - a2) };
    P.pose(c, 'pirate2', { ...q2, reflet: ['#ff9a4a', 0.35 * choc] }); P.pose(c, 'feu2', { ...q2, s: 1 + 0.035 * bruit(t * 17, 9), a: 0.85 + 0.2 * bruit(t * 14, 3) + 0.5 * (1 - a2) });

    grain(c, (x) => {
      // tirs croisés et impacts sur la coque
      TIREURS.forEach((g, i) => {
        const s = garde[i]; if (!s) return; const [vx, vy] = g.vers[(s.n * 7 + i) % g.vers.length]; const cible = [vx + cdx, vy + cdy];
        for (const d of [0, 0.16]) { const k = (s.q - d) / VOL; if (k > 0 && k < 1) { trait(x, g.de, cible, k); if (k < 0.3) halo(x, ...g.de, 14, '#ffc070', 0.8); } const e = s.q - d - VOL; if (e > 0 && e < 0.7) { gerbe(x, e, { x: cible[0], y: cible[1], n: 26, rayon: [8, 42], couleurs: ['#fff0c0', '#ffa040', '#f0501c'], duree: 0.6, graine: s.n * 5 + i }); halo(x, ...cible, 30, '#ff8a30', 0.7 * Math.exp(-e * 7)); } }
      });
      if (tir > 0.02) { trait(x, [nx + 6, ny - 4], [391 + cdx, 233 + cdy], 1, tir, 150); halo(x, nx, ny, 22, '#ffb060', 0.8 * tir); }
      // l'explosion de la porte
      if (ouvert && o < 2.2) {
        rais(x, t, { x: B[0], y: B[1], L: 260, n: 14, ouverture: TAU, couleur: '#ff7a24', coeur: '#ffe9b0', a: 1.5 * Math.exp(-o * 4), base: 18, large: 0.07, graine: 3 });
        gerbe(x, o, { x: B[0], y: B[1], n: 190, rayon: [60, 300], couleurs: ['#fff3cf', '#ffb04a', '#ff6a22'], duree: 1.7, graine: 12 });
        halo(x, B[0], B[1], 120 * (0.7 + 0.6 * ease.out(clamp(o * 2))), '#ff8a30', 0.95 * Math.exp(-o * 4.5)); anneauSol(x, o / 0.8, { x: B[0], y: B[1], r: 210, aplat: 0.8, couleur: '#ffb45a', a: 0.8 });
      }
      // la caisse avalée
      if (pris > 0.02) { gerbe(x, u - PRISE, { x: nx, y: ny, n: 46, rayon: [14, 70], couleurs: ['#ffffff', ENCRE, '#ffc060'], duree: 0.9, graine: 30 }); scintille(x, nx, ny, 34 * pris, pris, '#eafff8', 0.4); halo(x, nx, ny, 46, ENCRE, 0.7 * pris); }
    });

    // le voleur, au premier plan
    const av = ease.outCube(inv(0, 1, t)); const qv = { px: 150, py: 350, dx: -330 * (1 - av) + 5 * Math.sin(t * 0.5) - 2.5 * tir, dy: 190 * (1 - av) + 4 * Math.sin(t * 0.7) + 1.5 * tir, ang: 0.016 * Math.sin(t * 0.45) };
    P.pose(c, 'voleur', { ...qv, reflet: [on > 0.05 ? ENCRE : '#ff9a4a', 0.16 * on + 0.3 * choc + 0.18 * tir + 0.35 * pris] });
    P.pose(c, 'feuV', { ...qv, s: 1 + 0.025 * bruit(t * 16, 1), a: 0.88 + 0.16 * bruit(t * 12, 6) + 0.6 * (1 - av) });
    grain(c, (x) => { for (let i = 0; i < 40; i++) { const k = boucle(t * (0.9 + hash(i, 51)) + hash(i, 52), 1); const [ex, ey] = [[40, 352], [82, 366], [152, 402]][i % 3]; pixel(x, ex + qv.dx - 105 * k, ey + qv.dy + 62 * k + (hash(i, 53) - 0.5) * 18, rgba(i % 2 ? '#35e6d6' : '#d6fffb', 0.75 * (1 - k)), i % 5 ? 1 : 2); } });
    c.restore();
    flash(c, 0.17 * choc * inv(0, 0.04, o), '#ffb070');
  },
};
