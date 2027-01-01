// Les trois capsules — choisis UN coffre parmi trois : les socles s'allument, trois capsules descendent éteintes puis s'éveillent, et la lumière hésite de l'une à l'autre.
// Scène peinte : capsules, « ? », jets porteurs et astéroïdes sont découpés dans l'image ; socles, voyants et galaxie vivent dans le décor.
import decor from '../../../assets/anims/troisCoffres/decor.webp';
import calques from '../../../assets/anims/troisCoffres/calques.webp';
import cartes from '../../../assets/anims/troisCoffres/cartes.png';
import plan from '../../../assets/anims/troisCoffres/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { poussiere, anneauSol, rais } from '../effets.js';
import { halo, scintille, flash, inv, ease, clamp, lerp, boucle, cloche, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('troisCoffres', { decor, calques, cartes, plan });
const CAPS = [{ coul: '#2fd8ff', clair: '#d4fbff' }, { coul: '#ffa02a', clair: '#ffe9b0' }, { coul: '#b060ff', clair: '#f0dcff' }]
  .map((k, i) => { const [x, y] = P.centre(`caps${i}`); return { ...k, x, y }; });
const SOL = 378; const BAS = 331; // plateau des socles ; tuyère des capsules
const T_SOCLE = 0.1; const T_DESC = 0.45; const T_Q = 1.35; // socles, descente, « ? »
const T_BAL = 2; const P_BAL = 0.26; const T_SUSP = T_BAL + 3 * P_BAL; const P_SURL = 1.25; // balayage, puis la lumière saute d'une capsule à l'autre
const P_COEUR = 6.5; // battement commun

/** Capsule surlignée au créneau n (jamais deux fois de suite la même). */
function suite(n) { let i = 2; for (let k = 0; k <= Math.min(n, 400); k++) i = (i + 1 + Math.floor(hash(k, 13) * 2)) % 3; return i; }
function surlignage(t) {
  const w = [0, 0, 0]; if (t < T_BAL) return w;
  if (t < T_SUSP) { const n = Math.floor((t - T_BAL) / P_BAL); const k = ease.inOut(clamp((t - T_BAL - n * P_BAL) / 0.1)); w[n] += k; if (n) w[n - 1] += 1 - k; return w; }
  const n = Math.floor((t - T_SUSP) / P_SURL); const k = ease.inOut(clamp((t - T_SUSP - n * P_SURL) / 0.3));
  w[suite(n)] += k; w[n ? suite(n - 1) : 2] += 1 - k; return w;
}

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: 3.4,
  dessine(c, t) {
    const w = surlignage(t); const ph = t < T_SUSP + 2 ? -1 : boucle(t - T_SUSP - 2, P_COEUR); const coeur = ph >= 0 ? cloche(ph / 0.7) : 0;
    const [sx, sy] = secousse(t, [0, 1, 2].reduce((s, i) => { const a = t - (T_DESC + 0.62 + i * 0.25); return s + (a > 0 ? 2.4 * Math.exp(-a * 9) : 0); }, 0));
    const cam = { zoom: 1.045 + 0.012 * Math.sin(t * 0.31) + 0.03 * (1 - ease.out(inv(0, 2, t))), dx: Math.sin(t * 0.23) * 5 + sx, dy: Math.cos(t * 0.19) * 3 + sy };
    const socle = CAPS.map((_, i) => { const a = t - T_SOCLE - i * 0.2; return a <= 0 ? 0 : a < 0.25 ? 0.4 + 0.6 * (bruit(t * 40, i) > 0 ? 1 : 0) : 1; });
    const gs = (i) => lerp(0.22, 0.82 + 0.1 * Math.sin(t * 2.2 + i * 2) + 0.42 * w[i] + 0.3 * coeur, socle[i]);
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1.02, zones: { 1: gs(0), 2: gs(1), 3: gs(2), 4: 0.9 + 0.5 * Math.sin(t * 2.1), 5: 0.9 + 0.5 * Math.sin(t * 2.1 + 2), 6: 0.9 + 0.5 * Math.sin(t * 2.1 + 4), 7: 1 + 0.35 * Math.sin(t * 1.4) },
      frissons: { 8: 1.1, 9: 1.1 }, tourbillon: { x: 84.4, y: 63.6, r: 14, angle: 1.5, aspire: 0, periode: 6, aplat: 0.5, incl: -0.52 }, ondes: ph >= 0 && ph < 1.1 ? [[320, 222, 40 + 380 * ph, 7 * (1 - ph / 1.1)]] : [] });

    for (let i = 0; i < 12; i++) { c.save(); cadrer(c, cam, 1.15 + 0.45 * hash(i, 4)); P.pose(c, `roche${i}`, { dx: Math.sin(t * 0.3 + i * 1.3) * 4, dy: Math.cos(t * 0.37 + i * 2.1) * 5, ang: Math.sin(t * 0.2 + i * 1.9) * 0.3 }); c.restore(); }

    c.save(); cadrer(c, cam, 1.12);
    CAPS.forEach((k, i) => {
      const T0 = T_DESC + i * 0.25; const d = inv(T0, T0 + 0.75, t); const tombe = lerp(-430, 0, ease.outBack(d)); const pose = clamp((t - T0 - 0.6) / 0.6); const s = w[i];
      const y = tombe + pose * (Math.sin(t * 1.6 + i * 2.1) * 3.5 - 9 * ease.inOut(s)); const ang = pose * Math.sin(t * 1.1 + i * 1.7) * 0.012; const ech = 1 + 0.035 * ease.inOut(s) + 0.02 * coeur;
      const veil = t < T_Q + i * 0.18 ? 0 : clamp((t - T_Q - i * 0.18) / 0.45); const vif = veil <= 0 ? 0 : veil < 1 ? (hash(Math.floor(t * 24), i + 3) > 0.45 ? 0.3 + 0.7 * veil : 0.1) : 1;
      const eclat = vif * (0.74 + 0.26 * s + 0.3 * coeur + (t < T_BAL ? 0.3 : 0)); const o = { px: k.x, py: k.y, x: k.x, y: k.y + y, ang, s: ech };
      // lumière derrière la capsule : rais et aura, plus forts quand elle est désignée
      grain(c, (x) => { if (s > 0.02) for (const sens of [-1, 1]) rais(x, t + i, { x: k.x, y: k.y + y, L: 230, n: 7, ang: sens * Math.PI / 2, ouverture: 2.6, couleur: k.coul, coeur: k.clair, a: 0.62 * s, base: 50, large: 0.07, graine: i + 4 }); halo(x, k.x, k.y + y, 165, k.coul, 0.1 * vif + 0.3 * s + 0.16 * coeur, 'doux'); });
      // jet porteur, de la tuyère au socle
      const jy = BAS + y; const long = (SOL - 20 - jy) / (SOL - 20 - BAS); const jet = socle[i] * clamp(d * 3 - 0.6);
      if (jet > 0 && long > 0) P.pose(c, `jet${i}`, { px: k.x, py: SOL - 20, sy: Math.min(long, 6), sx: 1 + 0.05 * Math.sin(t * 9 + i), a: jet * (0.75 + 0.15 * bruit(t * 18, i) + 0.5 * s + 0.3 * coeur) });
      P.pose(c, `caps${i}`, { ...o, reflet: [k.coul, 0.2 * s * (0.8 + 0.2 * Math.sin(t * 5)) + 0.25 * coeur] });
      P.pose(c, `nuit${i}`, { ...o, a: clamp(0.94 * (1 - eclat)) });
      P.pose(c, `q${i}`, { ...o, s: ech * (1 + 0.05 * s * Math.sin(t * 6)), a: Math.min(1.5, eclat * (0.85 + 0.35 * s)) });
      grain(c, (x) => {
        halo(x, k.x, k.y + y + 103, 46, k.coul, 0.3 * (0.4 + 0.6 * vif) * clamp(d * 4)); halo(x, k.x, k.y + y, 70, k.coul, 0.28 * s * vif);
        if (s > 0.05) { const b = boucle(t * 0.8, 1); for (let n = 0; n < 16; n++) pixel(x, k.x - 32 + n * 4.2, k.y + y - 46 + 92 * b + 2 * bruit(n, 3), rgba(k.clair, 0.35 * s * Math.sin(b * Math.PI))); }
        poussiere(x, t, { x: k.x, y: SOL - 28, l: 66, h: 74, n: 14, couleurs: [k.coul, k.clair], vy: -26, a: 0.8 * jet, graine: 20 + i });
        for (const [da, r, al] of [[0, 92, 0.9], [0.14, 70, 0.6]]) anneauSol(x, (t - T0 - 0.55 - da) / 0.8, { x: k.x, y: SOL, r, aplat: 0.33, couleur: da ? k.clair : k.coul, a: al });
        if (ph >= 0) anneauSol(x, ph / 1.3, { x: k.x, y: SOL, r: 105, aplat: 0.33, couleur: k.coul, a: 0.8 });
        for (let n = 0; n < 4; n++) { const q = Math.max(0, Math.sin(t * 2.3 + n * 1.6 + i)) ** 5 * s; const b = n * 1.57 + 0.6 + 0.2 * Math.sin(t); scintille(x, k.x + Math.cos(b) * 74, k.y + y + Math.sin(b) * 104, 10 * q, q, k.clair); }
      });
    });
    c.restore();
    flash(c, 0.1 * cloche(inv(T_Q + 0.3, T_Q + 0.7, t)) + 0.05 * coeur, '#d8d0ff');
  },
};
