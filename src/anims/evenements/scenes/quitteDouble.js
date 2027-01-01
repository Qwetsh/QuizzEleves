// Orbite ou chute — un dé lumineux roule en rond sous son dôme de verre ; chaque voie s'allume quand il passe de son côté : l'orbe ou le trou noir.
// Scène peinte : le dé est remonté en vraie 3D avec ses faces peintes ; voies, flèches, orbe et trou noir s'animent dans le décor.
import decor from '../../../assets/anims/quitteDouble/decor.webp';
import calques from '../../../assets/anims/quitteDouble/calques.webp';
import cartes from '../../../assets/anims/quitteDouble/cartes.png';
import plan from '../../../assets/anims/quitteDouble/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, anneauSol, poussiere } from '../effets.js';
import { TAU, halo, eclair, flash, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, secousse, rgba, melange } from '../kit.js';

const P = creerPeinture('quitteDouble', { decor, calques, cartes, plan });
const DX = 319.1; const DY = 174.2; const S = 25.9; const VUE = -0.571; // le dé : centre et demi-arête peints, plongée de la peinture
const SOL = 223; const RR = 17; // plateau sous le dé ; rayon de sa ronde
const T0 = 0.85; const CYCLE = 5.2; // premier lancer, puis une relance toutes les 5,2 s
const OMAX = 1.7 * TAU; const OMIN = 0.13 * TAU; // la ronde : vive au lancer, lente avant la relance
const TX = 526.7; const TY = 420; // trou noir
const ORX = 141.3; const ORY = 47; // orbe
const VERT = '#3dffb4'; const ROUGE = '#ff5a2a';
const px = (l) => l.map(([x, y]) => [x / 2.25, y / 2.25]);
const VERTES = px([[402, 812], [445, 742], [457, 680], [435, 617], [388, 562], [343, 508], [313, 452], [318, 402], [318, 340], [318, 160]]);
const ROUGES = px([[1040, 385], [1078, 410], [1105, 450], [1094, 500], [1053, 555], [996, 612], [974, 667], [993, 738], [1050, 800], [1130, 850], [1185, 930]]);
// faces : normale, deux axes, valeur (le 5 est dessus, comme dans la peinture ; les faces opposées font 7)
const FACES = [[[0, 0, 1], [1, 0, 0], [0, 1, 0], 1], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], 6], [[1, 0, 0], [0, 0, -1], [0, 1, 0], 3], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], 4], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 5], [[0, 1, 0], [1, 0, 0], [0, 0, -1], 2]];

const surLigne = (l, q) => { const v = clamp(q) * (l.length - 1); const i = Math.min(l.length - 2, Math.floor(v)); return [lerp(l[i][0], l[i + 1][0], v - i), lerp(l[i][1], l[i + 1][1], v - i)]; };

// le dé : six textures peintes, tournées (culbute, puis toupie) et vues sous l'angle de la peinture
function de(c, x, y, s, bx, bz, lacet, teinte, eclat) {
  const rot = (a, b, k) => [a * Math.cos(k) - b * Math.sin(k), a * Math.sin(k) + b * Math.cos(k)];
  const tourne = ([a, b, d]) => { [b, d] = rot(b, d, bx); [a, b] = rot(a, b, bz); [d, a] = rot(d, a, lacet); [b, d] = rot(b, d, VUE); return [a, b, d]; };
  for (const [n, u, v, val] of FACES) {
    const N = tourne(n); if (N[2] <= 0.02) continue;
    const U = tourne(u); const V = tourne(v); const h = 120 / 2.25 / 2; const k = (s / h) * 1.012; const jour = clamp(0.25 - N[1] * 0.75 - N[0] * 0.18);
    c.save(); c.transform(U[0] * k, U[1] * k, V[0] * k, V[1] * k, x + N[0] * s, y + N[1] * s);
    P.pose(c, `face${val}`, { x: 0, y: 0, reflet: [teinte, 0.1 + 0.4 * jour + 0.35 * eclat] });
    c.fillStyle = `rgba(1,16,16,${0.42 * (1 - jour)})`; c.fillRect(-h, -h, 2 * h, 2 * h); c.restore();
  }
}

// ronde du dé : angle cumulé, sans saut d'un cycle à l'autre
function ronde(t) {
  if (t < T0) return { th: Math.PI / 2, n: -1, loc: t - T0 };
  const n = Math.floor((t - T0) / CYCLE); const loc = t - T0 - n * CYCLE; const u = loc / CYCLE; const plein = CYCLE * (OMIN + (OMAX - OMIN) / 3);
  return { th: Math.PI / 2 + n * plein + CYCLE * (OMIN * u + ((OMAX - OMIN) * (1 - (1 - u) ** 3)) / 3), n, loc };
}

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: 5.35,
  dessine(c, t) {
    const jour = ease.out(inv(0, 0.7, t)); const { th, n, loc } = ronde(t); const lance = n < 0 ? 0 : n === 0 ? ease.out(inv(0, 0.5, loc)) : 1;
    const lat = Math.cos(th) * lance; // -1 : côté vert ; +1 : côté rouge
    const Ig = clamp(0.5 - lat * 0.85 + 0.12 * (1 - lance)) * jour; const Ir = clamp(0.5 + lat * 0.85 + 0.12 * (1 - lance)) * jour; const choc = n >= 0 ? Math.exp(-loc * 4) : 0;
    const [sx, sy] = secousse(t, 3.2 * choc);
    const cam = { zoom: 1.04 + 0.01 * Math.sin(t * 0.4), dx: Math.sin(t * 0.25) * 3 + 2.5 * lat * lance + sx, dy: Math.cos(t * 0.21) * 2 + sy };
    const zones = { 1: 0.55 + 0.62 * Ig, 2: 0.5 + 0.75 * Ir, 3: 0.62 + 0.5 * Ig + 0.06 * Math.sin(t * 5), 4: 0.66 + 0.5 * Ir + 0.06 * bruit(t * 6, 2), 5: 0.85 + 0.15 * Math.sin(t * 4) + 0.7 * choc, 14: 0.7 + 0.55 * Ig + 0.15 * bruit(t * 7, 5), 15: 0.7 + 0.6 * Ir + 0.2 * bruit(t * 8, 6) };
    for (let i = 0; i < 4; i++) { const v = Math.max(0, Math.cos((t * 1.35 - i / 4) * TAU)) ** 2; zones[6 + i] = 0.42 + Ig * (0.45 + 0.75 * v); zones[10 + i] = 0.42 + Ir * (0.5 + 0.9 * v); }
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1.04, coulee: 1, periode: 0.7, zones, frissons: { 5: 0.8 }, tourbillon: { x: TX, y: TY, r: 30, angle: 2.6 + 0.8 * Ir, aspire: 0.22, periode: 3, aplat: 0.9 },
      ondes: n >= 0 && loc < 0.9 ? [[DX, SOL - 20, 20 + 230 * ease.out(loc / 0.9), 9 * (1 - loc / 0.9)]] : [] });

    // au loin : comète, soucoupe, lunes de l'orbe, rochers du trou noir
    c.save(); cadrer(c, cam, 1.05);
    const co = boucle(t / 4.3 + 0.45, 1); P.pose(c, 'comete', { dx: lerp(95, -45, co), dy: lerp(-102, 48, co), a: 1.5 * Math.sin(co * Math.PI) });
    P.pose(c, 'soucoupe', { dx: Math.sin(t * 0.35) * 5, dy: Math.sin(t * 0.9) * 2.5, ang: Math.sin(t * 0.5) * 0.03 });
    [[69, 20, 2.99, 0.55], [79, 20, 0.59, 0.4]].forEach(([ra, rb, ph, v], i) => { const a = ph + t * v; const x = Math.cos(a) * ra; const pr = Math.sin(a); P.pose(c, `lune${i}`, { x: ORX + x, y: ORY + 3 + pr * rb, s: 1 + 0.18 * pr, a: pr > 0 ? 1 : clamp((Math.abs(x) - 25) / 7), reflet: ['#ffd27a', 0.25 * Ig] }); });
    for (let i = 0; i < 8; i++) { const [x, y] = P.centre(`roche${i}`); const d = Math.hypot(TX - x, TY - y); const k = 4 + 3 * Math.sin(t * 0.4 + i * 1.7); P.pose(c, `roche${i}`, { dx: ((TX - x) / d) * k * (i === 7 ? 0.2 : 1) + Math.sin(t * 0.5 + i) * 2, dy: ((TY - y) / d) * k * (i === 7 ? 0.2 : 1) + Math.cos(t * 0.6 + i * 2) * 2, ang: t * 0.1 * (i % 2 ? 1 : -1), reflet: ['#ff6a3a', i === 7 ? 0 : 0.1 + 0.28 * Ir] }); }
    c.restore();

    c.save(); cadrer(c, cam, 1);
    grain(c, (x) => {
      // l'énergie suit les voies : elle monte vers l'orbe, elle tombe dans le trou noir
      for (let i = 0; i < 70; i++) {
        const g = i % 2; const l = g ? VERTES : ROUGES; const I = g ? Ig : Ir; const q = boucle(t * (0.16 + 0.1 * hash(i, 1)) + hash(i, 2), 1); const [x0, y0] = surLigne(l, q); const e = (hash(i, 3) - 0.5) * 44 * (g ? 1 - 0.7 * inv(0.75, 0.9, q) : 1 - 0.85 * inv(0.75, 1, q));
        pixel(x, x0 + e, y0 + e * 0.25, rgba(g ? ['#9dffe0', '#4fe6ff', '#ffffff'][i % 3] : ['#ffb45a', '#ff5a2a', '#ffe0a0'][i % 3], Math.sin(q * Math.PI) * (0.1 + 0.9 * I)), i % 5 ? 1 : 2);
      }
      halo(x, ORX, ORY, 62 + 24 * Ig, '#ffc24a', 0.1 + 0.32 * Ig);  const e = Math.max(0, Math.sin(t * 1.6)) ** 6 * Ig; scintille(x, ORX, ORY, 30 * e, e, '#fff4c8');
      poussiere(x, t, { x: DX, y: 180, l: 100, h: 100, n: 26, couleurs: ['#7dffd8', '#ffffff', '#3fb8ff'], vy: -16, a: 0.7 * jour });
      if (n >= 0) { anneauSol(x, loc / 0.9, { x: DX, y: SOL + 2, r: 88, aplat: 0.33, couleur: '#7dffd0', a: 0.9 }); }
    });

    // le fond du trou reste d'un noir absolu
    { const g = c.createRadialGradient(TX, TY, 8, TX, TY, 42); g.addColorStop(0, 'rgba(3,0,2,1)'); g.addColorStop(0.55, 'rgba(4,0,2,0.8)'); g.addColorStop(1, 'rgba(4,0,2,0)'); c.fillStyle = g; c.beginPath(); c.arc(TX, TY, 42, 0, TAU); c.fill(); }

    // le dé : lancé en culbute, il retombe sur sa base et tourne en rond comme une toupie qui hésite
    const cul = n < 0 ? 0 : ease.outCube(inv(0, 1.5, loc)) * TAU; const saut = n < 0 ? 0 : 13 * Math.sin(Math.PI * inv(0, 0.7, loc)) + 5 * Math.abs(Math.sin(Math.PI * inv(0.7, 1.15, loc))); const vit = clamp(1 - loc / CYCLE);
    const dx = DX + Math.cos(th) * RR * lance; const prof = Math.sin(th) * lance; const dy = DY - 2 + prof * 4 - saut + Math.sin(t * 1.6) * 1.6 - (n < 0 ? 0 : 4 * (1 - prof) * 0.4);
    const teinte = melange(melange(VERT, '#8affd8', 0.4), '#ffb48a', clamp(lat * 0.55)); const s = S * (1 + prof * 0.045);
    grain(c, (x) => { halo(x, dx, SOL - 2, 52, VERT, 0.35 + 0.25 * choc); halo(x, dx, dy, 74, teinte, 0.24 + 0.2 * choc); });
    de(c, dx, dy, s, cul * 2, cul, Math.PI / 4 + (th - Math.PI / 2) * 0.3, teinte, 0.35 * choc);
    grain(c, (x) => {
      // petits arcs entre le plateau et le dé
      for (let i = 0; i < 3; i++) { const g = Math.floor(t * 9 + i * 0.37); if (hash(g, 20 + i) < 0.45 - 0.35 * choc - 0.15 * vit) continue; const a = hash(g, 30 + i) * Math.PI; eclair(x, DX + Math.cos(a) * 46, SOL - 4 + Math.sin(a) * 12, dx + Math.cos(a) * 20, dy + s * 1.1, g * 3 + i, { couleur: VERT, ep: 0.55, a: 0.32 + 0.25 * choc }); }
      // reflets des deux voies sur le verre, éclat du dôme
      halo(x, DX - 58, 158, 52, VERT, 0.24 * Ig); halo(x, DX + 58, 158, 52, ROUGE, 0.34 * Ir); const b = boucle(t, 3.7) / 0.9; if (b < 1) scintille(x, 281, 126, 18 * Math.sin(b * Math.PI), Math.sin(b * Math.PI), '#ffffff');
      if (n >= 0) gerbe(x, loc, { x: dx, y: SOL - 4, n: 50, rayon: [20, 70], couleurs: ['#c8ffe8', VERT, '#ffffff'], angle: -Math.PI / 2, ecart: 2.6, duree: 0.9, chute: 40, gros: 3 });
    });
    c.restore();
    flash(c, 0.14 * choc, '#9dffdc');
  },
};
