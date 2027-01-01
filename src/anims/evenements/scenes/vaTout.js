// Va-tout stellaire — en plein saut, la main gantée s'approche du gros bouton rouge, l'effleure, hésite, se retire… et la mise monte d'un cran.
// Scène peinte : la silhouette et son bras sont découpés, le bouton refait dessous ; la matière du saut en hyperespace fuit depuis son point de fuite.
import decor from '../../../assets/anims/vaTout/decor.webp';
import calques from '../../../assets/anims/vaTout/calques.webp';
import cartes from '../../../assets/anims/vaTout/cartes.png';
import plan from '../../../assets/anims/vaTout/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { converge, poussiere, rais, anneauSol } from '../effets.js';
import { W, H, TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, cloche, bruit, secousse, parcours, rgba, eclair } from '../kit.js';

const P = creerPeinture('vaTout', { decor, calques, cartes, plan });
const u = (v) => v / 2.25; const FX = u(724); const FY = u(468); // point de fuite du saut
const BX = u(720); const BY = u(762); const EX = u(440); const EY = u(868); // le bouton, l'épaule
const ENTRE = 1.3; const A0 = 1.9; const CYCLE = 4.2; // la main est en place ; les approches se suivent
const VITRE = [[252, 0], [128, 128], [118, 205], [100, 300], [82, 415], [82, 455], [128, 535], [165, 570], [200, 600], [430, 705], [560, 690], [590, 660], [875, 660], [900, 690], [1010, 692], [1190, 685], [1285, 590], [1290, 545], [1366, 455], [1345, 260], [1310, 128], [1205, 0]].map(([x, y]) => [u(x), u(y)]);
const TRAITS = Array.from({ length: 96 }, (_, i) => ({ a: hash(i, 1) * TAU, ph: hash(i, 2), v: 0.6 + 0.8 * hash(i, 3), c: ['#cdbcff', '#5f8cff', '#a06bff', '#6a4bff', '#46c8ff'][i % 5] }));

// Tension de l'instant : 0 (main en retrait) → 1 (les doigts effleurent le bouton)
function tension(t) {
  if (t < A0) return { k: 0, n: 0, q: 0 };
  const n = Math.floor((t - A0) / CYCLE); const q = (t - A0 - n * CYCLE) / CYCLE;
  return { n, q, k: q < 0.3 ? 0.62 * ease.inOut(q / 0.3) : q < 0.42 ? 0.62 - 0.14 * cloche((q - 0.3) / 0.12) : q < 0.66 ? lerp(0.62, 1, ease.in((q - 0.42) / 0.24)) : q < 0.8 ? 1 : 1 - ease.outCube((q - 0.8) / 0.2) };
}

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: 5,
  dessine(c, t) {
    const { k: ten, n, q } = tension(t); const ouvre = ease.out(inv(0, 1, t)); const entre = ease.outCube(inv(0.2, ENTRE, t)); const { d: D } = parcours(t, [[0, 0.05], [0.9, 0.42], [A0, 0.3]]);
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2 + 9 * ten * boucle(t, 1.4)); const rouge = 0.3 + 0.45 * ten + 0.25 * pulse * (0.35 + ten); const cran = inv(0.8, 0.86, q) * (t > A0 ? 1 : 0); const mise = Math.min(4, n + cran); // la mise monte à chaque hésitation
    const recul = t > A0 && q > 0.8 ? Math.exp(-(q - 0.8) * CYCLE * 3.5) : 0; const bord = clamp((ten - 0.8) / 0.2);
    const [sx, sy] = secousse(t, 0.7 + 2 * bord + 2.5 * (1 - ouvre) + 2 * recul); const cam = { zoom: 1.045 + 0.045 * ten + 0.05 * (1 - ouvre), dx: Math.sin(t * 0.23) * 4 + 2 * ten + sx, dy: Math.cos(t * 0.19) * 3 + 3 * ten + sy };
    const clin = (i, f = 3) => 0.8 + 0.25 * Math.sin(t * (f + 4 * ten) + i * 1.9) + (hash(Math.floor(t * (3 + 5 * ten)), i) > 0.72 ? 0.35 : 0);
    const rg = (v, r) => [v + r, v - 0.1 * r, v - 0.1 * r]; const palier = (i) => (mise > i ? 0.35 * Math.min(1, mise - i) : 0) + 0.5 * recul * (n % 4 === i ? 1 : 0);

    P.decor(c, t, { ...cam, vie: 0.8 + 0.5 * ten, lumiere: 0.8 + 0.2 * ouvre, coulee: 0.12 + 0.95 * ouvre + 0.75 * ten, periode: 3, teinte: [1 + 0.05 * ten, 1 - 0.04 * ten, 1],
      zones: { 1: rg(0.72 + 0.4 * rouge, 0.3 * ten * pulse), 2: rg(0.95, 0.75 * rouge * ten), 3: 0.7 + 0.3 * ouvre + 0.18 * ten + 0.08 * Math.sin(t * 7), 4: 0.92 + 0.12 * ouvre, 5: 0.85 + 0.35 * Math.sin(t * 2.4) * ouvre + 0.3 * recul, 6: 0.85 + 0.35 * Math.sin(t * 2.4 + 1) * ouvre + 0.3 * recul,
        7: rg(clin(1) + palier(0), 0.2 * ten), 8: clin(2) + palier(1), 9: clin(4) + palier(2), 10: clin(6, 2) + palier(3), 11: rg(0.6 + 0.6 * (boucle(t * (1.2 + 2 * ten), 1) < 0.5 ? 1 : 0.3), 0.3 * ten), 12: 1 + 0.18 * Math.sin(t * 0.8), 13: 1 + 0.18 * Math.sin(t * 0.7 + 2) },
      frissons: { 12: 0.8, 13: 0.8 }, ondes: [...(t > 0.1 && t < 1.2 ? [[FX, FY, 20 + 480 * ease.out((t - 0.1) / 1.1), 20 * (1 - (t - 0.1) / 1.1)]] : []), ...(ten > 0.95 ? [[BX, BY, 30 + 70 * boucle(t * 2.2, 1), 4 * (1 - boucle(t * 2.2, 1))]] : [])] });

    // par la verrière : les traits du saut et les rochers qui filent vers nous
    c.save(); cadrer(c, cam, 1); c.beginPath(); VITRE.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
    grain(c, (x) => {
      x.lineCap = 'butt';
      for (const s of TRAITS) { const z = boucle(D * s.v + s.ph, 1); const d = 16 + z * z * 400; const L = (4 + 90 * z * z) * (0.35 + 0.65 * ouvre + 0.8 * ten); const ca = Math.cos(s.a); const sa = Math.sin(s.a); x.strokeStyle = rgba(s.c, clamp(z * 3) * (0.5 + 0.5 * z) * ouvre); x.lineWidth = z > 0.7 ? 1.7 : 1.1; x.beginPath(); x.moveTo(FX + ca * d, FY + sa * d); x.lineTo(FX + ca * (d + L), FY + sa * (d + L)); x.stroke(); }
      rais(x, t, { x: FX, y: FY, L: 130 + 110 * ten + 160 * (1 - ouvre), n: 19, ouverture: TAU, base: 6, a: 0.35 + 0.5 * ten + 1.4 * (1 - ouvre), couleur: '#7a4bff', coeur: '#d8c8ff', large: 0.03 });
      halo(x, FX, FY, 40 + 24 * ten + 80 * (1 - ouvre), '#8a5bff', 0.34 + 0.2 * ten); scintille(x, FX, FY, 12 + 7 * ten + 26 * (1 - ouvre), 0.6, '#e8dcff', 0);
    });
    for (let i = 0; i < 12; i++) { const z = boucle(D * (0.3 + 0.12 * hash(i, 5)) + hash(i, 6), 1); const a = (i * 2.399 + 0.5) % TAU; const d = 20 + z ** 2.3 * 400; const nom = `roc${i % 5}`; const s = (i % 5 === 0 ? 0.6 : 1) * (0.1 + 2.1 * z ** 1.8); P.pose(c, nom, { x: FX + Math.cos(a) * d, y: FY + Math.sin(a) * d * 0.85, s, ang: t * 0.35 * (i % 2 ? 1 : -1) + i, a: clamp(z * 5), reflet: ['#a98bff', 0.16 + 0.22 * (1 - z)] }); }
    c.restore();

    c.save(); cadrer(c, cam, 1.15);
    grain(c, (x) => {
      halo(x, BX, BY, 78 + 50 * rouge, '#ff2a1a', 0.16 + 0.42 * rouge * (0.5 + 0.5 * ten)); rais(x, t, { x: BX, y: BY - 8, L: 150, n: 11, ang: -Math.PI / 2, ouverture: 2.6, base: 40, a: 0.75 * ten * rouge, couleur: '#ff3a1e', coeur: '#ffb09a', large: 0.05 });
      if (bord > 0) for (let j = 0; j < 2; j++) { const p = Math.floor(t * 15) * 2 + j; const a = hash(p, 31) * TAU; eclair(x, BX - 6 + 20 * (hash(p, 32) - 0.5), BY - 4, BX + Math.cos(a) * 42, BY + 10 + Math.sin(a) * 28, p, { couleur: '#ff8a6a', ep: 0.55, a: 0.6 * bord }); }
      if (t > A0) anneauSol(x, inv(0.8, 1, q), { x: BX, y: BY + 6, r: 130, aplat: 0.62, couleur: '#ff5a3a', a: 0.45, ep: 4 });
    });
    c.restore();

    // le bras : il entre, descend en tremblant vers le bouton, l'effleure, puis se retire d'un coup
    const leve = 1 - ten; const trem = 0.3 + 1.5 * ten; const souffle = Math.sin(t * 1.5);
    const ang = -0.05 * leve - 0.1 * leve ** 1.5 - 0.1 * recul * leve + 0.34 * (1 - entre) + 0.006 * souffle + bruit(t * 16, 4) * 0.006 * trem; const o = { px: EX, py: EY, ang, dx: -7 * leve - 66 * (1 - entre) + bruit(t * 18, 5) * 0.7 * trem, dy: 1.2 * souffle + 46 * (1 - entre), s: 1 + 0.03 * leve };
    c.save(); cadrer(c, cam, 1.15);
    P.pose(c, 'ombre', { px: EX, py: EY, dx: 5 + 7 * leve - 66 * (1 - entre), dy: 5 + 15 * leve + 46 * (1 - entre), ang: 0.34 * (1 - entre), a: (0.85 - 0.45 * leve) * entre });
    P.pose(c, 'bras', { ...o, reflet: ['#ff3a22', 0.05 + 0.4 * rouge * ten ** 1.5] });
    grain(c, (x) => {
      // l'électricité de l'instant : des étincelles rouges remontent vers les doigts
      converge(x, t, { x: BX - 4, y: BY - 2, n: 36, rayon: [16, 74], couleurs: ['#ff5a3a', '#ffc0a0', '#ff2a1a'], a: 0.9 * clamp((ten - 0.45) * 2), vitesse: 1.3, aplat: 0.65 });
      poussiere(x, t, { x: BX, y: BY - 50, l: 150, h: 120, n: 16, couleurs: ['#ff6a4a', '#ffb090'], vy: -18, a: 0.2 + 0.6 * ten });
    });
    c.restore();
    c.save(); cadrer(c, cam, 1.3); P.pose(c, 'moi', { px: u(200), py: u(1080), dy: 5 + 1.6 * souffle + 20 * (1 - entre), dx: -3 + 2.5 * ten, ang: 0.012 * ten + 0.004 * souffle - 0.02 * recul, reflet: [ten > 0.5 ? '#ff6a4a' : '#8a6bff', ten > 0.5 ? 0.2 * (ten - 0.5) * rouge : 0.1 * (1 - ouvre)] }); c.restore();

    // un cran de plus à la mise : les voyants du tableau de bord s'illuminent
    if (recul > 0.05) { c.save(); cadrer(c, cam, 1); grain(c, (x) => { const [vx, vy] = [[965, 800], [1145, 800], [1205, 985], [1340, 930]][n % 4]; halo(x, u(vx), u(vy), 34, '#8a4bff', 0.4 * recul); for (let j = 0; j < 10; j++) { const a = hash(j, 41) * TAU; const d = 4 + 40 * hash(j, 42) * (1 - recul); pixel(x, u(vx) + Math.cos(a) * d, u(vy) + Math.sin(a) * d, rgba(j % 2 ? '#ffd98a' : '#c8a0ff', recul), 1); } }); c.restore(); }
    // à un cheveu : les bords de l'écran rougeoient
    if (bord > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const v = c.createRadialGradient(W / 2, H / 2, 190, W / 2, H / 2, 430); v.addColorStop(0, 'rgba(255,0,0,0)'); v.addColorStop(1, rgba('#ff2a1a', 0.2 * bord * (0.6 + 0.4 * pulse))); c.fillStyle = v; c.fillRect(0, 0, W, H); c.restore(); }
    flash(c, 0.28 * (1 - ouvre) ** 2, '#b8a0ff');
  },
};
