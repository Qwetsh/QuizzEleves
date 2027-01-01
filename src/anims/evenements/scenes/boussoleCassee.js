// Navigation brouillée — ta PROCHAINE voie à un carrefour sera tirée au hasard. La table projette des flèches dans tous les sens, l'aiguille s'affole… et se fige au hasard.
// Scène peinte : flèches, orbites et parasites de l'image sont des calques de lumière ; le plateau gravé de la table tourne d'un bloc, aussi perdu que l'aiguille.
import decor from '../../../assets/anims/boussoleCassee/decor.webp';
import calques from '../../../assets/anims/boussoleCassee/calques.webp';
import cartes from '../../../assets/anims/boussoleCassee/cartes.png';
import plan from '../../../assets/anims/boussoleCassee/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { rais, anneauSol } from '../effets.js';
import { TAU, halo, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('boussoleCassee', { decor, calques, cartes, plan });
const FX = 313.8; const FY = 272.4; const APL = 150 / 388; // foyer de la projection, aplatissement du plateau
const DEBUT = 1; const CYCLE = 4.2; const AFFOLE = 2.3; const VERROU = 2.55; // dans un cycle : affolement jusqu'à 2,3 s, l'aiguille se fige à 2,55 s
const CYAN = '#3ae6ff'; const ROUGE = '#ff3a5a';
// les flèches peintes : calque, direction à l'écran (degrés), instant où elle jaillit, peut être tirée au sort
const FLECHES = [['fleche0', -90, 0.42, 1], ['fleche1', -124, 0.52, 1], ['fleche2', -49, 0.57, 1], ['fleche3', -161, 0.64, 1], ['fleche4', -20, 0.69, 1], ['fleche6', 96, 0.5, 1], ['fleche5', -90, 0.36, 0]];
const ASTRES = [['lune', 0.35, 2.5], ['station', 0.5, 3], ['ast0', 0.7, 4], ['ast1', 0.6, 4], ['ast2', 0.8, 4], ['ast3', 0.7, 3], ['ast4', 0.6, 3], ['ast5', 0.5, 4], ['ast6', 0.8, 4]];

const choix = (n) => Math.floor(hash(n + 2, 41) * 6) % 6;
const dansLePlan = (deg) => { const a = (deg * Math.PI) / 180; return Math.atan2(Math.sin(a) / APL, Math.cos(a)); }; // angle, dans le plan de la table, qui pointe dans cette direction
// aiguille affolée : rotation rapide, à-coups, retours en arrière
function folle(t) { const x = Math.max(0, t - 0.6); const k = clamp(x / 0.4); const saut = lerp(hash(Math.floor(t * 2.5), 11), hash(Math.floor(t * 2.5) + 1, 11), ease.inOut(boucle(t * 2.5, 1))) * 7; return -Math.PI / 2 + 5 * x + k * (3.2 * bruit(t * 1.6, 9) + saut); }

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 2.15,
  dessine(c, t) {
    const n = t < DEBUT ? 0 : Math.floor((t - DEBUT) / CYCLE); const cyc = t < DEBUT ? 0 : boucle(t - DEBUT, CYCLE); const k = choix(n);
    const affole = t < DEBUT ? inv(0.6, 1, t) : cyc < AFFOLE ? inv(0, 0.25, cyc) * (n ? 1 : 0) + (n ? 0 : 1) : 1 - ease.out(inv(AFFOLE, VERROU, cyc));
    const verrou = t < DEBUT ? 0 : ease.out(inv(VERROU - 0.05, VERROU + 0.12, cyc)) * (1 - inv(CYCLE - 0.35, CYCLE, cyc)); const coup = cyc >= VERROU ? Math.exp(-(cyc - VERROU) * 3.4) : 0;
    const allume = ease.out(inv(0.02, 0.5, t)); const g = Math.floor(t * 16); const grille = affole * (bruit(t * 6, 2) > 0.1 ? 1 : 0.45);

    let aiguille = folle(t);
    if (t >= DEBUT && cyc >= AFFOLE) {
      const a0 = folle(DEBUT + n * CYCLE + AFFOLE); const arrivee = a0 + boucle(dansLePlan(FLECHES[k][1]) - a0, TAU) + TAU; // encore un tour, puis la voie
      const fige = lerp(a0, arrivee, ease.outCube(inv(AFFOLE, VERROU + 0.2, cyc))) + Math.sin(t * 3) * 0.03 * verrou;
      aiguille = fige + (boucle(folle(t) - fige + Math.PI, TAU) - Math.PI) * ease.inOut(inv(CYCLE - 0.4, CYCLE, cyc));
    }
    // le plateau tourne lentement, et se laisse entraîner par à-coups pendant l'affolement
    const plateau = 0.12 * t + 0.5 * affole * bruit(t * 1.9, 21) + 0.16 * Math.sin(t * 0.7);

    const [sx, sy] = secousse(t, 3.2 * coup + (hash(g, 4) > 0.86 ? 1.6 * grille : 0));
    const cam = { zoom: 1.045 + 0.012 * Math.sin(t * 0.32) + 0.012 * verrou, dx: Math.sin(t * 0.22) * 4 + sx, dy: Math.cos(t * 0.19) * 3 + sy };
    const pan = (i) => (hash(g, i) < 0.14 * grille ? 0.35 : 1); // microcoupures
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1.06 + 0.1 * coup, tourbillon: { x: FX, y: FY, r: 60, angle: t > 0.05 ? plateau / t : 0.1, aspire: 0, aplat: APL, rigide: true },
      zones: { 1: (1 + 0.15 * Math.sin(t * 2.3)) * pan(31), 2: 0.45 + 0.9 * Math.max(0, Math.sin(t * (4 + 5 * affole))), 3: 0.85 + 0.35 * Math.sin(t * 3.4), 4: 1.1 * pan(33), 5: 0.5 + 0.34 * allume + 0.1 * Math.sin(t * 5) + 0.25 * coup, 6: 1.05 + 0.15 * Math.sin(t * 0.9) },
      frissons: { 4: 0.5 + 1.6 * grille }, ondes: cyc > VERROU && cyc < VERROU + 0.9 && coup > 0 ? [[FX, FY - 20, 20 + 300 * (cyc - VERROU), 10 * (1 - (cyc - VERROU) / 0.9)]] : [] });
    ASTRES.forEach(([nom, f, a], i) => { c.save(); cadrer(c, cam, 0.75 + 0.1 * (i % 4)); P.pose(c, nom, { dx: Math.cos(t * f * 0.5 + i) * a, dy: Math.sin(t * f + i * 2.1) * a * 0.7, ang: nom === 'station' ? Math.sin(t * 0.4) * 0.02 : Math.sin(t * 0.2 + i) * 0.25 }); c.restore(); });

    c.save(); cadrer(c, cam, 1.06);
    // balayage de l'écran radar
    grain(c, (x) => {
      x.save(); x.beginPath(); [[48, 145], [108, 136.5], [121, 213], [59.5, 225]].forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.clip(); const b = t * 2.1 + 3 * affole * bruit(t * 2, 5);
      for (let i = 0; i < 12; i++) { x.fillStyle = rgba('#3affd8', 0.055 * (1 - i / 12) * 2); x.beginPath(); x.moveTo(83.5, 181); x.arc(83.5, 181, 48, b - (i + 1) * 0.07, b); x.fill(); }
      for (let i = 0; i < 3; i++) { const q = boucle(t * 0.5 + i / 3, 1); halo(x, 83.5 + Math.cos(i * 2.2 + 0.6) * 22, 181 + Math.sin(i * 2.2 + 0.6) * 24, 7, ROUGE, 0.9 * cloche(q) ** 2); } x.restore();
    });
    // l'aiguille, couchée dans le plan de la table : sa pointe rouge cherche, puis trouve
    grain(c, (x) => { halo(x, FX, FY, 90 + 8 * Math.sin(t * 4), '#1a7aff', 0.2 * allume); rais(x, t, { x: FX, y: FY, L: 190, n: 7, ang: -Math.PI / 2, ouverture: 2.5, couleur: '#2ab0ff', coeur: '#a8ecff', a: 0.4 * allume * pan(35), base: 8, large: 0.09 }); });
    // l'aiguille est une flèche holographique de plus : contour lumineux, intérieur translucide, lignes de balayage
    const forme = (x, ang, pts) => { x.beginPath(); pts.forEach(([px, py], i) => { const X = FX + Math.cos(ang) * px - Math.sin(ang) * py; const Y = FY + (Math.sin(ang) * px + Math.cos(ang) * py) * APL; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.closePath(); };
    const FLECHE = [[156, 0], [112, 30], [112, 12], [16, 12], [16, -12], [112, -12], [112, -30]]; const QUEUE = [[8, 12], [-78, 12], [-98, 22], [-88, 0], [-98, -22], [-78, -12], [8, -12]];
    grain(c, (x) => { forme(x, aiguille, FLECHE); x.fillStyle = rgba('#0a0420', 0.42 * allume); x.fill(); forme(x, aiguille, QUEUE); x.fill(); }, 'source-over');
    grain(c, (x) => {
      x.lineJoin = 'round'; const g2 = Math.floor(t * 16); const al = allume * (hash(g2, 71) < 0.16 * grille ? 0.4 : 1);
      for (let i = 4; i > 0; i--) { forme(x, affole > 0.3 ? folle(t - i * 0.02) : aiguille, FLECHE); x.strokeStyle = rgba(ROUGE, 0.2 * affole * al * (1 - i / 5)); x.lineWidth = 1; x.stroke(); }
      for (const [pts, bord, coeur] of [[FLECHE, '#ff2a50', '#ff8a9c'], [QUEUE, '#1a9aff', '#8aeaff']]) {
        forme(x, aiguille, pts); x.strokeStyle = rgba(bord, 0.26 * al); x.lineWidth = 7; x.stroke(); x.fillStyle = rgba(bord, 0.16 * al); x.fill();
        x.save(); x.clip(); x.fillStyle = rgba(bord, 0.42 * al); for (let y = FY - 64 + boucle(t * 9, 4); y < FY + 64; y += 4) x.fillRect(FX - 160, y, 320, 1); x.restore();
        forme(x, aiguille, pts); x.strokeStyle = rgba(coeur, 0.95 * al); x.lineWidth = 1.5; x.stroke();
      }
    });
    grain(c, (x) => { const px = FX + Math.cos(aiguille) * 152; const py = FY + Math.sin(aiguille) * 152 * APL; halo(x, px, py, 18 + 16 * coup, ROUGE, 0.35 * allume); pixel(x, FX - 1, FY - 1, '#ffffff', 2); });

    // orbites folles : elles vacillent et sautent de côté
    const sautX = (i, amp) => (hash(g + i, 51) < 0.3 * grille ? (hash(g + i, 52) - 0.5) * amp : 0);
    const orb = ease.out(inv(0.75, 1.1, t)) * (1 - 0.8 * verrou);
    P.pose(c, 'orbite1', { px: FX, py: FY, a: orb * (0.75 + 0.3 * bruit(t * 13, 6)), ang: 0.03 * Math.sin(t * 1.3) + 0.05 * affole * bruit(t * 5, 7), dx: sautX(3, 16), sx: lerp(0.4, 1, orb), sy: lerp(0.4, 1, orb) });
    P.pose(c, 'orbite0', { px: FX, py: FY, a: orb * (0.9 + 0.2 * Math.sin(t * 9)), ang: 0.04 * Math.sin(t * 1.7 + 1) + 0.07 * affole * bruit(t * 4, 8), dx: sautX(4, 12) });

    // les flèches jaillissent du foyer, tremblent, clignotent comme une roulette… puis une seule reste
    const roue = Math.floor(t * 9 + hash(Math.floor(t * 9), 3) * 5) % 7;
    FLECHES.forEach(([nom, deg, t0], i) => {
      const s = ease.outBack(inv(t0, t0 + 0.34, t)); if (s <= 0) return; const elue = i === k; const a = (deg * Math.PI) / 180;
      const clign = hash(g * 7 + i, 2) < 0.2 * grille ? 0.3 : 1; let al = clign * (0.82 + 0.1 * Math.sin(t * 6 + i) + (affole > 0.5 && roue === i ? 0.5 : 0)); let taille = s * (1 + 0.035 * affole * Math.sin(t * 9 + i * 2)); const pousse = 2.5 * Math.sin(t * 2.2 + i * 1.3) + (elue ? 9 * verrou + 7 * coup : 0);
      if (verrou > 0) { al = elue ? lerp(al, 1.02 + 0.08 * Math.sin(t * 7), verrou) : lerp(al, 0.2, verrou); taille *= elue ? 1 + 0.07 * verrou + 0.06 * coup : 1 - 0.05 * verrou; }
      const o = { px: FX, py: FY, s: taille, dx: Math.cos(a) * pousse, dy: Math.sin(a) * pousse, ang: 0.05 * affole * bruit(t * 7 + i * 3, i) };
      const d = sautX(i * 5 + 9, 26); if (grille > 0.5 || d) { P.pose(c, nom, { ...o, dx: o.dx - 4 - d, a: 0.22 * grille }); P.pose(c, nom, { ...o, dx: o.dx + 4 + d, a: 0.22 * grille }); }
      P.pose(c, nom, { ...o, dx: o.dx + d * 0.5, a: al });
    });
    // parasites : trois nappes de traits qui sautent d'un cran à l'autre
    for (let i = 0; i < 3; i++) { const q = Math.floor(t * (9 + 3 * i)); const a = inv(0.55, 0.9, t) * (0.25 + 0.95 * affole) * (hash(q, 60 + i) < 0.3 ? 0.15 : 0.75 + 0.35 * hash(q, 63 + i)); P.pose(c, `parasite${i}`, { a, dx: (hash(q, 66 + i) - 0.5) * 34 * (0.25 + 0.75 * affole), dy: Math.round((hash(q, 69 + i) - 0.5) * 3 * affole) * 5 }); }

    grain(c, (x) => {
      // poussière holographique qui monte du plateau
      for (let i = 0; i < 90; i++) { const v = 0.25 + 0.3 * hash(i, 12); const q = boucle(t * v + hash(i, 13), 1); const b = hash(i, 14) * TAU; const r = 165 * Math.sqrt(hash(i, 15)); pixel(x, FX + Math.cos(b) * r * (1 - 0.3 * q), FY + Math.sin(b) * r * APL - 120 * q * (1 - r / 300), rgba(i % 7 ? (i % 2 ? '#3ae6d0' : '#4ab4ff') : '#ff5a8a', allume * 0.8 * cloche(q)), i % 8 ? 1 : 2); }
      halo(x, FX, FY, 15 + 2 * Math.sin(t * 12) + 16 * coup, '#bff6ff', 0.35 * allume, 'net');
      if (cyc > VERROU) { // la voie est tirée : onde sur le plateau, éclats vers la flèche élue
        const d = cyc - VERROU; for (const r of [0, 0.15]) anneauSol(x, (d - r) / 0.8, { x: FX, y: FY, r: 185, aplat: APL, couleur: r ? CYAN : '#9af0ff', a: 0.5 });
        const a = (FLECHES[k][1] * Math.PI) / 180; const L = k === 5 ? 62 : 150;
        for (let i = 0; i < 46; i++) { const q = boucle(t * (1.1 + hash(i, 31)) + hash(i, 32), 1); const e = (hash(i, 33) - 0.5) * 26; pixel(x, FX + Math.cos(a) * L * q - Math.sin(a) * e, FY + Math.sin(a) * L * q + Math.cos(a) * e, rgba(i % 3 ? (k === 4 ? '#ff8aa8' : '#6af0ff') : '#ffffff', verrou * cloche(q)), i % 5 ? 1 : 2); }
        halo(x, FX + Math.cos(a) * L * 0.86, FY + Math.sin(a) * L * 0.86, 52 + 26 * coup, k === 4 ? ROUGE : '#1a8aff', 0.2 * verrou + 0.25 * coup);
      }
    });
    c.restore();
    flash(c, 0.09 * coup, '#bff6ff');
  },
};
