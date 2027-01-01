// Troc quantique — l'arche s'éveille, ton cube violet s'enfonce dans le faisceau et un autre en ressort de l'autre côté : meilleur ou pire ?
// Scène peinte : cubes, flèches, cristaux et astéroïdes sont découpés ; runes, faisceau, dais et galaxie vivent dans le décor.
import decor from '../../../assets/anims/troc/decor.webp';
import calques from '../../../assets/anims/troc/calques.webp';
import cartes from '../../../assets/anims/troc/cartes.png';
import plan from '../../../assets/anims/troc/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, converge, poussiere, anneauSol } from '../effets.js';
import { W, H, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('troc', { decor, calques, cartes, plan });
const GX = 322; const GY = 230; const [MX, MY] = P.centre('mien'); const [RX, RY] = P.centre('cyan'); // faisceau ; places peintes des deux cubes
const T0 = 1.05; const CYCLE = 6.8; // un échange toutes les 6,8 s
const RECUS = [['cyan', '#3fdcff'], ['or', '#ffc23a'], ['terne', '#8f98ad'], ['rouge', '#ff4a6a'], ['vert', '#6dff9a']];
const VIOLET = '#b25cff';

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 5.9,
  dessine(c, t) {
    const u = t < T0 ? -1 : boucle(t - T0, CYCLE); const n = t < T0 ? 0 : Math.floor((t - T0) / CYCLE);
    const sort = n === 0 ? RECUS[0] : RECUS[Math.floor(hash(n, 5) * 4.999)];
    const eveil = inv(0.05, 0.95, t);
    const entre = ease.inOut(inv(0.25, 1.65, u)); // ton cube traverse le faisceau…
    const ressort = ease.inOut(inv(1.75, 3.05, u)); // … et un autre en ressort
    const passe = cloche(inv(0.75, 2.75, u)); const bascule = u - 1.72; const choc = bascule > 0 ? Math.exp(-bascule * 3) : 0; const pose = u - 2.95; const fixe = pose > 0 ? Math.exp(-pose * 3.2) : 0;
    const part = ease.in(inv(5.75, 6.5, u)); const revient = u < 0 || n === 0 && u < 2 ? 1 : ease.outBack(inv(3.7, 4.4, u)); const neuf = u >= 3.7;
    const allume = (ordre) => ease.out(inv(0.05 + ordre * 0.14, 0.3 + ordre * 0.14, t));
    const [sx, sy] = secousse(t, 0.9 * passe + 5 * choc);
    const cam = { zoom: 1.04 + 0.01 * Math.sin(t * 0.4) + 0.028 * passe, dx: Math.sin(t * 0.25) * 3 + 5 * (ressort - entre) * passe + sx, dy: Math.cos(t * 0.21) * 2 + sy };
    const p = (f, ph) => Math.sin(t * f + ph); const veille = (o) => 0.25 + 0.75 * allume(o);
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1 + 0.12 * choc, coulee: 1, periode: 0.8,
      tourbillon: { x: 95.5, y: 76.5, r: 16, angle: 2.2, aspire: 0.06, periode: 7, aplat: 0.62, incl: -0.47 },
      zones: { 1: veille(2) + 0.14 * p(2.1, 0) + 0.5 * passe, 2: veille(3) + 0.06 * p(9, 0) + 0.18 * passe + 0.08 * choc, 3: veille(4) + 0.18 * p(1.9, 1) + 0.3 * choc, 4: veille(1) + 0.12 * p(1.7, 2) + 0.35 * cloche(inv(0, 1.7, u)), 5: veille(1) + 0.12 * p(1.6, 0) + 0.4 * cloche(inv(1.8, 3.6, u)),
        6: veille(0) + 0.2 * p(1.5, 3), 7: veille(2) + 0.3 * p(2.6, 1), 8: veille(4) + 0.18 * p(3, 2) + 0.4 * choc }, frissons: { 4: 0.7 + passe, 5: 0.7 + passe },
      ondes: bascule > 0 && bascule < 1 ? [[GX, GY, 20 + 330 * ease.out(bascule), 18 * (1 - bascule)]] : [] });

    for (let i = 0; i < 8; i++) { c.save(); cadrer(c, cam, 1.1 + 0.3 * (i % 3)); P.pose(c, `roche${i}`, { dx: Math.sin(t * 0.33 + i * 1.9) * 3.5, dy: Math.cos(t * 0.41 + i * 2.4) * 3.5, ang: Math.sin(t * 0.2 + i) * 0.22, reflet: ['#7fe8ff', 0.4 * choc] }); c.restore(); }

    c.save(); cadrer(c, cam, 1);
    // les deux vortex tournent derrière les cubes, en sens contraires
    const vort = (nom, x, y, sens, a, s) => P.pose(c, nom, { px: x, py: y, ang: sens * t * 1.1, a, s });
    vort('vortexG', 440 / 2.25, 518 / 2.25, 1, (0.55 + 0.5 * cloche(inv(0, 2, u))) * allume(1), 1.02 + 0.03 * p(2.2, 0)); vort('vortexD', 1010 / 2.25, 518 / 2.25, -1, (0.55 + 0.5 * cloche(inv(1.8, 3.8, u))) * allume(1), 1.02 + 0.03 * p(2.2, 2));
    // flèches : elles poussent vers le faisceau
    const bat = boucle(t * 1.1, 1); P.pose(c, 'flecheG', { dx: -3 + 7 * ease.out(bat), a: (0.55 + 0.6 * (1 - bat)) * allume(2) }); P.pose(c, 'flecheD', { dx: 3 - 7 * ease.out(bat), a: (0.55 + 0.6 * (1 - bat)) * allume(2) });
    // cristaux des piliers : ils flottent et tournent sur eux-mêmes
    P.pose(c, 'cristalG', { dy: -1.5 + 2.5 * p(1.5, 0), sx: 0.78 + 0.22 * Math.cos(t * 1.3), a: (0.9 + 0.2 * p(3, 0)) * (0.3 + 0.7 * allume(0)) }); P.pose(c, 'cristalD', { dy: -1.5 + 2.5 * p(1.5, 2), sx: 0.78 + 0.22 * Math.cos(t * 1.3 + 2), a: (0.9 + 0.2 * p(3, 2)) * (0.3 + 0.7 * allume(0)) });
    grain(c, (x) => {
      halo(x, 81, 301, 44, VIOLET, 0.3 + 0.1 * p(3, 0)); halo(x, 560, 301, 44, '#3fdcff', 0.3 + 0.1 * p(3, 2));
      poussiere(x, t, { x: GX, y: 250, l: 46, h: 230, n: 34, couleurs: ['#9ff6ff', '#ffffff', '#ffdf7a'], vy: 34, a: 0.8 * eveil }); poussiere(x, t, { x: 322, y: 350, l: 260, h: 90, n: 34, couleurs: ['#4fe6ff', '#c9a0ff'], vy: -16, a: 0.6 * eveil, graine: 7 });
      for (let i = 0; i < 3; i++) anneauSol(x, boucle(t * 0.33 + i / 3, 1), { x: 322, y: 362, r: 150, aplat: 0.3, couleur: '#4fe6ff', a: 0.55 * eveil, ep: 1.6 });
      if (passe > 0) { halo(x, GX, GY, 110, '#ffd27a', 0.16 * passe); converge(x, t, { x: GX, y: GY, n: 50, rayon: [60, 170], couleurs: ['#ffe9a8', VIOLET, '#7fe8ff'], vitesse: 1.1, a: 0.7 * passe, tourne: 2 }); }
    });

    // le cube qui s'enfonce : tout ce qui a passé le plan du faisceau disparaît (et l'inverse pour celui qui en ressort)
    const plan_ = (cote, dessin) => { c.save(); c.beginPath(); if (cote < 0) c.rect(-40, -40, GX + 40, H + 80); else c.rect(GX, -40, W - GX + 40, H + 80); c.clip(); dessin(); c.restore(); };
    const fl = 3.2 * p(1.5, 0); const fl2 = 3.2 * p(1.4, 1.6);
    if (!neuf && entre < 1) { const x = lerp(MX, GX + 46, entre); plan_(-1, () => P.pose(c, 'mien', { x, y: MY + fl * (1 - entre) - 6 * entre, s: 1 + 0.06 * Math.sin(entre * Math.PI), ang: 0.04 * p(1.1, 0) - 0.1 * entre, reflet: ['#e0b0ff', 0.06 + 0.55 * inv(0.45, 0.95, entre)] })); }
    if (neuf && revient > 0) P.pose(c, 'mien', { dy: fl * clamp(revient) - 120 * (1 - revient), a: clamp(revient * 3), ang: 0.04 * p(1.1, 0), reflet: ['#e0b0ff', 0.06 + 0.6 * (1 - clamp(revient))] });
    let nomR = sort[0]; let coulR = sort[1]; let xr = RX; let visible = false;
    if (u < 0 || (n === 0 && u < 1.2)) { visible = false; } else if (ressort > 0 && part < 1) { visible = true; }
    if (visible) {
      // tant qu'il n'est pas posé, il hésite : meilleur ou pire ?
      if (ressort < 1) { const k = RECUS[Math.floor(t * 9) % RECUS.length]; if (ressort < 0.86) { [nomR, coulR] = k; } }
      xr = lerp(GX - 46, RX, ressort); const o = { px: RX, py: RY, x: xr, y: RY - 6 * (1 - ressort) + fl2 * ressort - 150 * part, s: 1 + 0.08 * fixe - 0.25 * part, ang: 0.04 * p(1.2, 1) + 0.1 * (1 - ressort), a: 1 - part, reflet: [coulR, 0.06 + 0.6 * (1 - inv(0.2, 0.9, ressort)) + 0.5 * fixe + 0.6 * part] };
      if (ressort >= 1) grain(c, (x) => halo(x, RX, o.y, 92, coulR, (0.5 + 0.1 * p(2.4, 0) + 0.3 * fixe) * (1 - part)));
      if (ressort < 1) plan_(1, () => P.pose(c, nomR, o)); else P.pose(c, nomR, o);
    }
    grain(c, (x) => {
      // étincelles au plan de passage, à la couleur de ce qui traverse
      const dans = cloche(inv(0.3, 1, entre)) * (neuf ? 0 : 1); const hors = visible ? cloche(inv(0, 0.72, ressort)) : 0;
      for (const [f, cote, coul] of [[dans, -1, VIOLET], [hors, 1, coulR]]) if (f > 0) {
        halo(x, GX, GY, 70, coul, 0.16 * f); x.fillStyle = rgba('#f4fbff', 0.4 * f); x.fillRect(GX - 1, GY - 46, 2, 90);
        for (let i = 0; i < 60; i++) { const q = boucle(t * (1.2 + hash(i, 3)) + hash(i, 4), 1); const y = GY + (hash(i, 5) - 0.5) * 84; pixel(x, GX + cote * 70 * ease.out(q), y + (y - GY) * 0.5 * q, rgba(i % 3 ? coul : '#ffffff', (1 - q) * f), i % 4 ? 1 : 2); }
      }
      if (bascule > 0) { gerbe(x, bascule, { x: GX, y: GY, n: 90, rayon: [50, 210], couleurs: ['#bff8ff', '#ffe29a', VIOLET, '#ffffff'], duree: 1.1, gros: 3 }); scintille(x, GX, GY, 62 * choc, choc * 0.7, '#f0feff', 0); }
      if (neuf && revient < 1) halo(x, MX, MY - 120 * (1 - revient), 60, VIOLET, 0.5);
      if (visible && ressort >= 1) { const clair = nomR === 'terne' ? 0.35 : 1; gerbe(x, pose, { x: RX, y: RY, n: 70, rayon: [40, 120], couleurs: [coulR, '#ffffff'], duree: 0.9, gros: 3, a: clair }); const e = Math.max(0, p(2.3, 0)) ** 6 * clair * (1 - part); scintille(x, RX + 20, RY - 26 + fl2, 16 * e, e, '#ffffff'); if (part > 0) poussiere(x, t, { x: RX, y: RY - 80, l: 70, h: 170, n: 50, couleurs: [coulR, '#ffffff'], vy: -60, a: 1 - part * 0.5, graine: 4 }); }
      const g = Math.max(0, p(1.3, 0)) ** 10; scintille(x, 322, 74, 20 * g, g, '#e8feff');
    });
    c.restore();
    flash(c, 0.07 * choc, '#c8f6ff');
    if (eveil < 1) { c.save(); c.globalAlpha = 0.35 * (1 - eveil); c.fillStyle = '#02030c'; c.fillRect(0, 0, W, H); c.restore(); }
  },
};
