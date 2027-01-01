// Siphon d'énergie — le vaisseau cyan accroche la station rouge de son rayon, lui arrache une sphère d'énergie et l'absorbe ; puis recommence.
// Scène peinte : les deux coques (éteintes) et leurs lumières sont des calques séparés, comme le rayon et la foudre ; le ciel reste dans le décor.
import decor from '../../../assets/anims/vol/decor.webp';
import calques from '../../../assets/anims/vol/calques.webp';
import plan from '../../../assets/anims/vol/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, converge, anneauSol, poussiere } from '../effets.js';
import { TAU, halo, eclair, flash, inv, ease, clamp, boucle, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('vol', { decor, calques, plan });
const CYAN = '#2ee6ff'; const ROUGE = '#ff4a2c';
const E = [216.4, 312.4]; const R = [431, 143.5]; // l'émetteur du vaisseau cyan, le cœur de la station
const DX = R[0] - E[0]; const DY = R[1] - E[1]; const L = Math.hypot(DX, DY); const ANG = Math.atan2(DY, DX); const NX = -DY / L; const NY = DX / L;
const TIR = 0.55; const ACCROCHE = 0.85; const FORME = [0.9, 1.55]; const MONTE = [1.55, 2.45]; const ABSORBE = 2.45;
const DEBUT = 2.95; const CYCLE = 3.6; const C_FORME = 0.8; const C_ABS = 1.75; // ensuite, une sphère toutes les 3,6 s

// le rayon peint ne se montre que jusqu'où il est arrivé
function rayon(c, t, k, a, o) {
  c.save(); c.translate(...E); c.rotate(ANG); c.beginPath(); c.rect(-46, -130, 46 + (L + 30) * k, 260); c.clip(); c.rotate(-ANG); c.translate(-E[0], -E[1]);
  P.pose(c, 'faisceau', { a, ...o }); c.restore();
}

// l'énergie volée : un noyau déchiqueté, cœur clair et franges qui s'effilochent ; il passe du rouge au cyan grain par grain
const BRAISE = ['#fff0d6', '#ffb070', '#ff4a24', '#a81a0c']; const GLACE = ['#f0feff', '#9af4ff', '#22c8ec', '#0c6a8c'];
function noyau(x, t, px, py, r, teinte) {
  const pas = Math.floor(t * 14);
  for (let gy = -r * 1.5; gy <= r * 1.5; gy += 2) for (let gx = -r * 1.5; gx <= r * 1.5; gx += 2) {
    const d = Math.hypot(gx, gy); const a = Math.atan2(gy, gx); const h = hash(Math.round(gx / 2) + 50, Math.round(gy / 2) + 90);
    const bord = r * (0.74 + 0.2 * Math.sin(a * 3 + t * 5.3) + 0.17 * Math.sin(a * 5 - t * 7.1) + 0.12 * Math.sin(a * 9 + t * 11)); const v = 1 - d / bord + (h - 0.5) * 0.3 + (hash(Math.round(gx / 2) + pas, Math.round(gy / 2) + 7) - 0.5) * 0.16;
    if (v <= 0.02) continue; pixel(x, px + gx, py + gy, rgba((h < teinte ? GLACE : BRAISE)[v > 0.74 ? 0 : v > 0.52 ? 1 : v > 0.24 ? 2 : 3], v > 0.24 ? 0.95 : 0.55), 1);
  }
}
// étincelles arrachées au noyau : elles partent en spirale et traînent vers la station
function lambeaux(x, t, px, py, r, teinte) {
  const [ux, uy] = [DX / L, DY / L];
  for (let i = 0; i < 54; i++) { const k = boucle(t * (1.1 + hash(i, 1)) + hash(i, 2), 1); const a = hash(i, 3) * TAU + k * 2.2; const d = r * (0.7 + 1.1 * k); const suite = 34 * k * k; pixel(x, px + Math.cos(a) * d + ux * suite, py + Math.sin(a) * d + uy * suite, rgba((hash(i, 4) < teinte ? GLACE : BRAISE)[i % 3], 0.95 * (1 - k)), i % 6 ? 1 : 2); }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.4, pose: 2.05,
  dessine(c, t) {
    // la sphère en cours : celle de l'histoire, puis celle du cycle
    const cycle = t >= DEBUT; const u = cycle ? boucle(t - DEBUT, CYCLE) : t; const n = cycle ? 1 + Math.floor((t - DEBUT) / CYCLE) : 0;
    const forme = cycle ? inv(0, C_FORME, u) : inv(...FORME, t); const monte = cycle ? inv(C_FORME, C_ABS, u) : inv(...MONTE, t); const apres = u - (cycle ? C_ABS : ABSORBE);
    const avant = cycle ? t - DEBUT - (n - 1) * CYCLE < C_ABS && n > 1 : false; // au début d'un cycle, l'éclat de l'absorption précédente est déjà passé
    const absorbe = apres >= 0 ? Math.exp(-apres * 2.2) : avant ? Math.exp(-(u + CYCLE - C_ABS) * 2.2) : 0; const choc = t > ACCROCHE ? Math.exp(-(t - ACCROCHE) * 4) : 0;
    const charge = ease.in(inv(0, TIR, t)); const tir = ease.outCube(inv(TIR, ACCROCHE, t)); const arrache = forme * (1 - monte) * (apres < 0 ? 1 : 0);
    const [sx, sy] = secousse(t, 6 * choc + 2.5 * (apres >= 0 ? Math.exp(-apres * 5) : 0) + 0.7 * arrache);
    const cam = { zoom: 1.045 + 0.012 * Math.sin(t * 0.31), dx: Math.sin(t * 0.22) * 5 + sx, dy: Math.cos(t * 0.18) * 4 + sy };
    P.decor(c, t, { ...cam, vie: 1, lumiere: 1.1 + 0.05 * choc, ondes: [...(t > ACCROCHE && t < ACCROCHE + 1 ? [[R[0], R[1], 30 + 360 * (t - ACCROCHE), 14 * (1 - t + ACCROCHE)]] : []), ...(apres > 0 && apres < 0.9 ? [[E[0], E[1], 20 + 300 * apres, 10 * (1 - apres / 0.9)]] : [])] });
    c.save(); cadrer(c, cam, 1.12);
    const flot = (ph) => Math.sin(t * 0.9 + ph) * 1.6;

    // la station rouge : elle tressaute quand on lui arrache son énergie, et s'affaiblit ; ses feux reviennent ensuite
    const vif = clamp(1.05 - 0.72 * forme * (apres < 0 ? 1 : 1 - ease.inOut(inv(0, 1.3, apres))) + 0.1 * Math.sin(t * 2.3)) * (arrache > 0.05 ? 0.8 + 0.3 * bruit(t * 17, 3) : 1);
    const [qx, qy] = [bruit(t * 31, 11) * 2.6 * arrache, bruit(t * 31, 12) * 2.6 * arrache]; const or = { px: R[0], py: R[1], dx: qx + flot(1) * 0.6, dy: qy + flot(2), ang: Math.sin(t * 0.5) * 0.008 + bruit(t * 12, 13) * 0.008 * arrache };
    P.pose(c, 'rouge', { ...or, reflet: ['#ff9a70', 0.4 * choc + 0.1 * arrache] }); P.pose(c, 'feuRouge', { ...or, a: vif + 0.5 * choc });
    const foud = t < ACCROCHE ? 0 : (bruit(t * 21, 5) > -0.25 ? 1 : 0.25) * (0.55 + 0.6 * arrache + 0.6 * choc);
    P.pose(c, 'foudre', { ...or, a: clamp(foud) });

    // le vaisseau cyan : ses lumières montent avant le tir, éclatent quand il absorbe la sphère
    const oc = { px: E[0], py: E[1], dy: flot(0) * 0.8 + 2.5 * absorbe * Math.sin(apres * 20), dx: flot(4) * 0.5 };
    P.pose(c, 'cyan', { ...oc, reflet: ['#8ff6ff', 0.4 * absorbe] }); P.pose(c, 'feuCyan', { ...oc, a: 0.25 + 0.65 * charge + 0.1 * Math.sin(t * 3.1) * charge + 0.75 * absorbe });
    grain(c, (x) => {
      // couronnes qui tournent sur le disque émetteur
      for (let i = 0; i < 64; i++) { const k = i % 3; const a = hash(i, 21) * TAU + t * [0.9, -0.6, 0.4][k]; const r = [44, 62, 78][k]; pixel(x, E[0] + Math.cos(a) * r, E[1] + 2 + Math.sin(a) * r * 0.58, rgba(i % 5 ? CYAN : '#e6feff', (0.2 + 0.4 * charge + 0.4 * absorbe) * (0.6 + 0.4 * Math.sin(t * 5 + i))), i % 6 ? 1 : 2); }
      if (t < ACCROCHE) { converge(x, t, { x: E[0], y: E[1], n: 60, rayon: [50, 130], aplat: 0.6, couleurs: [CYAN, '#dffcff'], vitesse: 1.3, a: charge }); halo(x, E[0], E[1], 70 * charge, CYAN, 0.6 * charge); }
    });

    // le rayon peint, doublé d'un second passage qui vibre
    if (tir > 0) {
      const v = 0.84 + 0.14 * bruit(t * 23, 7); rayon(c, t, tir, v); rayon(c, t, tir, 0.16 + 0.16 * bruit(t * 19, 8), { dx: NX * 3 * bruit(t * 27, 9), dy: NY * 3 * bruit(t * 27, 9), px: E[0], py: E[1], ang: 0.018 * bruit(t * 13, 10) });
    }
    const enVol = forme > 0 && apres < 0; const m = ease.inOut(monte);
    const xy = (k, d = 0) => [E[0] + DX * k + NX * d, E[1] + DY * k + NY * d];
    const tr = 2.5 * (1 - m); const [mx, my] = xy(1 - m * 0.985); const bo = { r: 30 * ease.outBack(forme) * (1 - 0.15 * m) * (1 + 0.06 * Math.sin(t * 13)), px: mx + bruit(t * 24, 14) * tr + qx, py: my + bruit(t * 24, 15) * tr + qy, teinte: inv(0.62, 0.95, m) };
    grain(c, (x) => {
      if (tir > 0 && tir < 1) { const [hx, hy] = xy(tir); halo(x, hx, hy, 44, '#c9fbff', 0.9); }
      if (tir > 0) {
        // l'énergie coule de la station vers le vaisseau : rouge au départ, cyan à l'arrivée
        for (let i = 0; i < 90; i++) { const k = 1 - boucle(t * (0.45 + 0.5 * hash(i, 31)) + hash(i, 32), 1); if (k > tir) continue; const d = (hash(i, 33) - 0.5) * (16 + 56 * Math.sin(k * Math.PI)) + Math.sin(k * 14 + t * 5 + i) * 4; const [px, py] = xy(k, d); if (enVol && Math.hypot(px - bo.px, py - bo.py) < bo.r) continue; pixel(x, px, py, rgba(k > 0.72 ? (i % 2 ? '#ff7a52' : '#ffd0b0') : i % 3 ? CYAN : '#e6feff', 0.9 * Math.min(1, k * 8)), i % 5 ? 1 : 2); }
        const g = Math.floor(t * 15) * 3; const [bx, by] = xy(tir);
        eclair(x, E[0], E[1], bx, by, g, { couleur: CYAN, ep: 1.5, ecart: 0.17, profondeur: 6, branches: 0, a: 0.32 }); eclair(x, E[0], E[1], bx, by, g + 1, { couleur: '#7af6ff', ep: 1.2, ecart: 0.24, profondeur: 5, branches: 0, a: 0.25 });
      }
      // accrochage
      if (t > ACCROCHE) { gerbe(x, t - ACCROCHE, { x: R[0], y: R[1], n: 90, rayon: [50, 190], couleurs: [ROUGE, '#ffb38a', '#ffffff'], duree: 1 }); anneauSol(x, (t - ACCROCHE) / 0.8, { x: R[0], y: R[1], r: 150, aplat: 0.92, couleur: '#ff8a5a', a: 0.7 }); }
      // la sphère naît du cœur, résiste, puis descend le rayon
      if (enVol) {
        const { r, px, py } = bo;
        for (let j = 1; j < 30; j++) { const mj = ease.inOut(clamp(monte - j * 0.012)); if (monte <= 0) break; const [hx, hy] = xy(1 - mj * 0.985, (hash(j, 41) - 0.5) * 26 * (j / 30)); halo(x, hx, hy, r * (1.5 - j * 0.03), ROUGE, 0.07 * (1 - j / 30)); pixel(x, hx, hy, rgba(j % 2 ? '#ff8a5a' : '#ffe2c8', 1 - j / 30), j % 3 ? 2 : 1); }
        converge(x, t, { x: px, y: py, n: 50, rayon: [30, 110], couleurs: ['#ff6a44', '#ffc0a0'], vitesse: 1.5, a: 0.9 * forme * (1 - monte), graine: 7 });
        if (m < 0.3) for (let i = 0; i < 3; i++) { const a = hash(i, Math.floor(t * 12)) * TAU; eclair(x, R[0] + qx + Math.cos(a) * 62, R[1] + qy + Math.sin(a) * 56, px, py, Math.floor(t * 18) + i * 7, { couleur: ROUGE, ep: 0.45, ecart: 0.35, profondeur: 5, branches: 0, a: (1 - m / 0.3) * forme * 0.45 }); }
      }
      // absorption : le disque s'embrase, l'énergie fait le tour des anneaux
      if (apres >= 0) {
        halo(x, E[0], E[1], 130, CYAN, 0.5 * absorbe); for (const d of [0, 0.13, 0.28]) anneauSol(x, (apres - d) / 0.9, { x: E[0], y: E[1] + 2, r: 128, aplat: 0.56, couleur: d ? CYAN : '#d8fcff', a: 0.9 });
        gerbe(x, apres, { x: E[0], y: E[1], n: 110, rayon: [40, 190], aplat: 0.75, couleurs: [CYAN, '#dffcff', CYAN, '#ff9a78'], duree: 1.1, chute: -26, graine: 9 + n });
      }
      poussiere(x, t, { x: 320, y: 240, l: 620, h: 460, n: 30, couleurs: ['#7fe6ff', '#ff9a86'], vy: -6, a: 0.45, graine: 3 });
    });
    // le noyau passe devant le rayon ; ses lambeaux et sa lueur par-dessus
    if (enVol) {
      const { r, px, py, teinte } = bo; grain(c, (x) => { halo(x, px, py, r * 1.5, '#3a0804', 0.6 * (1 - teinte)); noyau(x, t, px, py, r, teinte); }, 'source-over');
      grain(c, (x) => { halo(x, px, py, r * 2.2, teinte > 0.5 ? CYAN : ROUGE, 0.24 + 0.06 * Math.sin(t * 15)); lambeaux(x, t, px, py, r, teinte); });
    }
    c.restore();
    flash(c, 0.05 * choc * inv(ACCROCHE, ACCROCHE + 0.03, t), '#ff9a70'); if (apres >= 0) flash(c, 0.05 * Math.exp(-apres * 6), '#9af4ff');
  },
};
