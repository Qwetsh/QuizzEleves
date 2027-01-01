// Anomalie maudite — pendant 3 tours, chaque erreur coûte 5 pièces : un cristal noir jaillit du portail, ses veines s'allument, il avale l'or.
// Scène peinte : le cristal est peint deux fois, éteint puis en lumière pure ; l'aura peinte est réellement aspirée vers lui.
import decor from '../../../assets/anims/malediction/decor.webp';
import calques from '../../../assets/anims/malediction/calques.webp';
import cartes from '../../../assets/anims/malediction/cartes.png';
import plan from '../../../assets/anims/malediction/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { converge, gerbe, poussiere, rais } from '../effets.js';
import { TAU, halo, eclair, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('malediction', { decor, calques, cartes, plan });
const HX = 326.7; const HY = 225.8; // le cœur du cristal
const BX = 328; const BY = 359.6; const SOLX = 323; const SOLY = 393; // sa pointe basse ; le portail
const SURGIT = [0.1, 1.05]; const T_PIECES = 1.5; const CYCLE = 3.6; const VOL = 1.5; const ECART = 0.38; // trois pièces par volée
const VIOLET = '#a64bff'; const CLAIR = '#e6c0ff';
const PRES = [3, 0, 14, 15, 5]; const LOIN = [1, 2, 4, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 18, 19, 20];

// les veines entre deux distances du cœur : la lumière s'y propage comme un battement
function anneauVeines(c, r0, r1, o) { if (r1 <= 0 || r1 <= r0) return; c.save(); c.beginPath(); c.arc(HX, HY, r1, 0, TAU); if (r0 > 0) c.arc(HX, HY, r0, 0, TAU, true); c.clip(); P.pose(c, 'veines', o); c.restore(); }

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 1.42,
  dessine(c, t) {
    const kS = ease.outCube(inv(SURGIT[0], SURGIT[1], t)); const vit = clamp((t - SURGIT[1]) / 0.5);
    // chaque pièce avalée fait « déglutir » le cristal ; la dernière de la volée déclenche la pulsation maudite
    const n = t >= T_PIECES ? Math.floor((t - T_PIECES) / CYCLE) : -1; const volee = [];
    for (const m of [n - 1, n]) if (m >= 0) for (let j = 0; j < 3; j++) volee.push({ td: T_PIECES + m * CYCLE + j * ECART, id: m * 3 + j });
    let gloups = 0; for (const p of volee) { const d = t - p.td - VOL; if (d >= 0) gloups = Math.max(gloups, Math.exp(-d * 5)); }
    const dP = t < T_PIECES + VOL + 2 * ECART + 0.1 ? t - SURGIT[1] : boucle(t - T_PIECES - 2 * ECART - VOL - 0.1, CYCLE); const noir = dP >= 0 ? Math.exp(-dP * 2.2) * clamp(dP * 9) : 0; const coup = dP >= 0 ? Math.exp(-dP * 4) : 0;
    const souffle = 0.5 + 0.5 * Math.sin(t * 1.9); const [sx, sy] = secousse(t, 5.5 * coup + 2 * gloups + 2.4 * (kS < 1 ? kS * (1 - kS) * 4 : 0));
    const cam = { zoom: 1.05 + 0.013 * Math.sin(t * 0.34) + 0.01 * gloups, dx: Math.sin(t * 0.21) * 5 + sx, dy: Math.cos(t * 0.18) * 3 + sy };
    const al = kS; const au = (0.45 + 0.55 * al) * (0.92 + 0.14 * souffle) * (1 - 0.3 * noir) + 0.25 * gloups; const fis = (i) => 0.55 + 0.55 * al * (0.75 + 0.35 * Math.sin(t * 2.2 - i * 1.3)) + 0.9 * cloche(clamp((dP - 0.1 - i * 0.12) / 0.7)) * (dP > 0 ? 1 : 0);
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1 - 0.24 * noir, periode: 2.1, zones: { 1: au, 2: au * (0.96 + 0.08 * Math.sin(t * 1.3)), 3: 0.8 + 0.7 * (1 - Math.abs(2 * kS - 1)) + 0.15 * souffle + 0.5 * coup, 4: fis(1.4), 5: fis(1.6), 8: fis(0.6), 6: 1 + 0.1 * Math.sin(t * 0.9), 7: 0.7 + 0.4 * Math.max(0, Math.sin(t * 2.6)) + 0.4 * coup },
      frissons: { 1: 2, 2: 2 }, ondes: [...(dP >= 0 && dP < 1.2 ? [[HX, HY, 60 + 420 * ease.out(dP / 1.2), 20 * (1 - dP / 1.2)]] : []), ...(gloups > 0.05 ? [[HX, HY, 90, -9 * gloups]] : [])] });

    const rocher = (i, prof, amp) => {
      const [x, y] = P.centre(`roche${i}`); const d = Math.hypot(x - HX, y - HY); const tire = 7 * gloups - 9 * coup; // aspirés d'un coup, puis repoussés par la pulsation
      c.save(); cadrer(c, cam, prof); P.pose(c, `roche${i}`, { dx: ((HX - x) / d) * tire + Math.sin(t * 0.43 + i * 1.7) * amp, dy: ((HY - y) / d) * tire + Math.cos(t * 0.51 + i * 2.3) * amp, ang: Math.sin(t * 0.25 + i * 1.3) * 0.2, reflet: [VIOLET, 0.12 + 0.4 * coup + 0.25 * gloups] }); c.restore();
    };
    for (const i of LOIN) rocher(i, 0.95, 3.4);
    // la caisse se balance au bout de sa chaîne, secouée par chaque pulsation
    c.save(); cadrer(c, cam, 1); P.pose(c, 'caisse', { px: 492, py: 229, x: 492, y: 229, ang: Math.sin(t * 1.25) * 0.05 + 0.11 * coup * Math.sin(t * 9), reflet: [VIOLET, 0.25 * coup] }); c.restore();

    c.save(); cadrer(c, cam, 1.08);
    grain(c, (x) => {
      const jail = cloche(inv(0, 1.15, t)); if (jail > 0) { rais(x, t, { x: SOLX, y: SOLY, L: 330, n: 9, ouverture: 1.5, couleur: VIOLET, coeur: CLAIR, a: 2.4 * jail, base: 26, large: 0.09 }); halo(x, SOLX, SOLY - 20, 150, VIOLET, 0.5 * jail); }
      halo(x, HX, HY, 215, '#7a2af0', (0.14 + 0.08 * souffle + 0.3 * gloups + 0.25 * coup) * al * (1 - 0.5 * noir));
      // filet d'énergie entre la pointe et le portail
      if (kS > 0.9) for (let i = 0; i < 26; i++) { const q = boucle(t * (0.7 + hash(i, 5)) + hash(i, 6), 1); pixel(x, SOLX + (1 - q) * (hash(i, 7) - 0.5) * 92 + Math.sin(t * 5 + i) * 3, SOLY - q * 36, rgba(i % 3 ? VIOLET : CLAIR, vit * Math.sin(q * Math.PI)), i % 4 ? 1 : 2); }
      // la pulsation court sur la pierre : une couronne de braises violettes, pas un trait
      const kd = (dP - 0.1) / 1.15; if (kd > 0 && kd < 1) for (let i = 0; i < 190; i++) { const a = hash(i, 21) * TAU; const r = 40 + 285 * ease.outCube(kd) - 46 * hash(i, 22) ** 2; pixel(x, SOLX + Math.cos(a) * r, SOLY + Math.sin(a) * r * 0.25, rgba(i % 4 ? VIOLET : CLAIR, (1 - kd) ** 1.2 * (0.4 + 0.6 * hash(i, 23))), i % 5 ? 1 : 2); }
    });

    // — le cristal : il jaillit du portail, puis flotte —
    const flotte = Math.sin(t * 1.1) * 5 * vit; const s = lerp(0.12, 1, kS) * (1 + 0.035 * gloups - 0.03 * coup); const gl = gloups * Math.sin(t * 40) * 0.8;
    c.save(); c.translate(lerp(SOLX, BX, kS) + gl, lerp(SOLY + 6, BY, kS) + flotte); c.rotate(Math.sin(t * 0.8) * 0.012 * vit + (1 - kS) * -0.25); c.scale(s * lerp(0.7, 1, kS), s); c.translate(-BX, -BY);
    P.pose(c, 'cristal', { a: clamp(t * 6), reflet: [CLAIR, 0.5 * (1 - kS) + 0.16 * coup + 0.14 * gloups] });
    const allume = 330 * ease.inOut(inv(0.75, 1.45, t)); const base = 0.78 + 0.16 * souffle + 0.06 * bruit(t * 9, 4) + 0.35 * gloups;
    anneauVeines(c, 0, allume, { a: base }); P.pose(c, 'coeur', { a: inv(0.5, 0.95, t) * (0.85 + 0.15 * Math.sin(t * 3.8) + 0.75 * gloups + 0.3 * coup) });
    if (dP >= 0 && dP < 0.9) { const r = 300 * ease.out(dP / 0.8); anneauVeines(c, Math.max(0, r - 70), r, { a: 0.95 * (1 - dP / 0.9) }); }
    const lent = boucle(t * 0.55, 1); anneauVeines(c, Math.max(0, lent * 320 - 46), lent * 320, { a: 0.4 * Math.sin(lent * Math.PI) * vit }); // un battement plus faible, sans fin
    c.restore();

    const cy = HY + flotte;
    grain(c, (x) => {
      // l'or s'échappe de partout vers le cœur
      converge(x, t, { x: HX, y: cy, n: 56, rayon: [150, 330], couleurs: [VIOLET, CLAIR, '#8a5bff', '#ffcf6a'], vitesse: 0.34, aplat: 0.8, tourne: 1.9, a: 0.75 * vit, graine: 12 });
      const g = Math.floor(t * 5); if (vit > 0 && hash(g, 2) > 0.3) for (let j = 0; j < 2; j++) { const a = hash(g, 3 + j) * TAU; const x1 = HX + Math.cos(a) * 92; const y1 = cy + Math.sin(a) * 128; eclair(x, x1, y1, x1 + Math.cos(a + 0.3) * 62, y1 + Math.sin(a + 0.3) * 62, g * 3 + j, { couleur: VIOLET, ep: 1.3, profondeur: 4, branches: 0.4, a: (1 - boucle(t * 5, 1)) * 0.8 }); }
    });

    // — les pièces : aspirées en spirale, l'or se ternit puis disparaît dans le cœur —
    for (const p of volee) {
      const k = (t - p.td) / VOL; if (k < 0 || k > 1.5) continue;
      if (k <= 1) {
        const a0 = hash(p.id, 1) * TAU; const lieu = (kk) => { const q = ease.in(clamp(kk)) ** 0.85; const r = 340 * (1 - q); const a = a0 + q * 4.4; return [HX + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62, q]; };
        const [x0, y0, q] = lieu(k); const nom = `piece${p.id % 3}`; const [px, py] = P.centre(nom); const r = lerp(8, 4, q ** 4); const v = Math.cos(t * 7 + p.id * 1.7);
        grain(c, (x) => { for (let j = 1; j < 26; j++) { const [xj, yj] = lieu(k - j * 0.011); for (let h = 0; h < 2; h++) pixel(x, xj + (hash(j, p.id + h) - 0.5) * r * 1.3, yj + (hash(j, p.id + 9 + h) - 0.5) * r * 1.3, rgba(j % 3 ? '#e8981e' : '#ffe07a', 0.85 * (1 - j / 26)), 1); } }, 'source-over'); // or mat : en addition sur le violet, il tournerait au rose
        P.pose(c, nom, { px, py, x: x0, y: y0, s: r / 18, sx: Math.sign(v || 1) * (0.5 + 0.5 * Math.abs(v)), ang: t * 1.6 + p.id }); // elle tournoie, son étoile frappée accroche la lumière
        grain(c, (x) => { if (Math.abs(v) > 0.94) halo(x, x0 - r * 0.3, y0 - r * 0.4, 5, '#fff6d0', 0.8); });
      } else {
        const d = (k - 1) * VOL; grain(c, (x) => { halo(x, HX, cy, 74 * (1 - d / 0.76), CLAIR, 0.55 * clamp(1 - d / 0.5)); gerbe(x, d, { x: HX, y: cy, n: 34, rayon: [30, 105], duree: 0.6, couleurs: ['#ffcf5a', CLAIR, VIOLET], graine: 50 + p.id }); });
      }
    }
    c.restore();

    for (const i of PRES) rocher(i, 1.5, 5);
    grain(c, (x) => poussiere(x, t, { x: 320, y: 330, l: 600, h: 260, n: 40, couleurs: [VIOLET, CLAIR], vy: -18, a: 0.6 * al }));
    flash(c, 0.14 * coup + 0.06 * gloups, '#a45bff');
  },
};
