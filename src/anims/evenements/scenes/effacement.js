// Effacement astral — l'encre pâlit : un enchantement de l'une de tes pièces s'efface. Les runes du portail se désagrègent de droite à gauche et s'envolent en poussière.
// Scène peinte : le cercle de runes et la poussière de l'image sont des calques de lumière ; dessous, la pierre est nue et n'en garde que l'empreinte.
import decor from '../../../assets/anims/effacement/decor.webp';
import calques from '../../../assets/anims/effacement/calques.webp';
import cartes from '../../../assets/anims/effacement/cartes.png';
import plan from '../../../assets/anims/effacement/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { W, H, TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('effacement', { decor, calques, cartes, plan });
const PX = 333.8; const PY = 231.6; const RX = 134; const RY = 140; // le disque de pierre
const T0 = 0.75; const CYCLE = 7.2; const BALAYE = 2.6; const RETOUR = 4.6; const REVENU = 6.3; // effacement, pierre nue, l'encre revient, runes allumées
const XD = PX + RX + 8; const XG = PX - RX - 8; const MI = (BALAYE * (XD - PX)) / (XD - XG); // le front va de la droite vers la gauche ; MI : il atteint l'étoile centrale
const VIOLET = '#a05bff';
const corde = (x) => RY * Math.sqrt(Math.max(0, 1 - ((x - PX) / RX) ** 2)); // demi-hauteur du disque à l'abscisse x

// découpe au bord rongé : garde ce qui est à gauche (cote < 0) ou à droite (cote > 0) du front, bloc par bloc
function ronge(c, front, cote, g, ampl = 15) {
  c.beginPath();
  for (let i = 0; i < 48; i++) { const y = i * 10; const x = Math.round((front + (hash(i, 5) - 0.5) * 2 * ampl + (hash(i, 60 + g) - 0.5) * ampl * 0.7) / 2) * 2; if (cote < 0) c.rect(-40, y, x + 40, 10); else c.rect(x, y, W + 60 - x, 10); }
  c.clip();
}

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: T0 + MI + 0.02,
  dessine(c, t) {
    const p = t < T0 ? -1 : boucle(t - T0, CYCLE); const g = Math.floor(t * 14) % 23;
    const efface = p >= 0 && p < BALAYE; const revient = p >= RETOUR && p < REVENU; const nu = p >= BALAYE && p < RETOUR;
    const front = efface ? lerp(XD, XG, p / BALAYE) : revient ? lerp(XG, XD, ease.inOut(inv(RETOUR, REVENU, p))) : nu ? XG : XD;
    const reste = efface ? 1 - p / BALAYE : revient ? inv(RETOUR, REVENU, p) : nu ? 0 : 1; // part des runes encore vives
    const choc = p >= MI ? Math.exp(-(p - MI) * 4) * (p < RETOUR ? 1 : 0) : 0; const plein = p >= REVENU ? Math.exp(-(p - REVENU) * 3) : 0;
    const [sx, sy] = secousse(t, 2.4 * choc + (efface ? 0.5 : 0));
    const cam = { zoom: 1.045 + 0.012 * Math.sin(t * 0.31) + 0.018 * (efface ? cloche(p / BALAYE) : 0), dx: Math.sin(t * 0.22) * 4 + sx, dy: Math.cos(t * 0.18) * 3 + sy };
    const cy = (k) => 0.95 + 0.22 * Math.sin(t * 2.1 + k) - 0.25 * (1 - reste) * (0.6 + 0.4 * bruit(t * 9, k));
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1.04 + 0.05 * reste, tourbillon: { x: 90.5, y: 47.5, r: 20, angle: 1.7, aspire: 0.05, periode: 8, aplat: 0.42, incl: -0.42 },
      zones: { 1: cy(0), 2: 1.08 + 0.2 * Math.sin(t * 1.8), 3: 1.35 + 0.35 * Math.sin(t * 1.8 + 1), 4: 1.1 + 0.3 * Math.sin(t * 1.3), 5: 1.15 + 0.35 * Math.sin(t * 1.5 + 2) },
      ondes: choc > 0.02 && p < MI + 1.1 ? [[PX, PY, 12 + 210 * ease.out(inv(MI, MI + 1.1, p)), 7 * (1 - inv(MI, MI + 1.1, p))]] : plein > 0.05 ? [[PX, PY, 20 + 240 * (p - REVENU), 5 * plein]] : [] });

    // au loin : la station et les éclats de roche flottent
    [['station', 0.5, 2.4, 0.01], ['cristal0', 0.8, 3.5, 0.08], ['cristal1', 0.9, 4, 0.1], ['cristal2', 0.7, 4.5, 0.06], ['roche', 0.45, 3, 0.02], ['cristal3', 0.65, 4.5, 0.07]].forEach(([nom, f, a, r], i) => { c.save(); cadrer(c, cam, 0.6 + 0.12 * i); P.pose(c, nom, { dx: Math.cos(t * f * 0.6 + i) * a * 0.6, dy: Math.sin(t * f + i * 1.9) * a, ang: Math.sin(t * f * 0.8 + i) * r, reflet: [VIOLET, 0.1 * reste + 0.14 * choc] }); c.restore(); });

    c.save(); cadrer(c, cam);
    // lueur des runes sur la pierre, à la mesure de ce qui reste
    grain(c, (x) => { const mi = efface || revient ? (front + XG) / 2 : PX; halo(x, mi, PY, 60 + 130 * reste, '#5a22d8', 0.3 * reste + 0.1 * plein, 'doux'); });
    // l'empreinte, à peine luisante, reste dans la pierre
    const braise = 0.05 + 0.03 * Math.sin(t * 1.7); P.pose(c, 'runesG', { a: braise }); P.pose(c, 'runesD', { a: braise });
    // les runes vives, jusqu'au front qui les ronge
    const vif = (p < 0 ? 0.92 + 0.14 * ease.inOut(inv(0, T0, t)) : 0.96) + 0.07 * Math.sin(t * 3.1) + 0.05 * bruit(t * 17, 3) + 0.5 * plein;
    if (reste > 0) { c.save(); if (efface || revient) ronge(c, front, -1, g); P.pose(c, 'runesG', { a: vif }); P.pose(c, 'runesD', { a: vif }); c.restore(); }

    // la poussière peinte : elle apparaît derrière le front puis dérive, trois nappes à trois vitesses ; au milieu de l'effacement, c'est l'image
    if (p >= 0 && p < RETOUR + 0.6) {
      const age = p - MI;
      for (let i = 0; i < 3; i++) {
        const v = 9 + 9 * i; const dx = v * age + 6 * Math.max(0, age) ** 2 * (0.5 + 0.4 * i); const dy = -v * 0.34 * age - 3 * Math.max(0, age) ** 2 * (0.4 + 0.5 * i) + Math.sin(t * 1.3 + i * 2) * 1.5;
        const a = (1 - ease.inOut(inv(MI + 0.5 + 0.35 * i, RETOUR - 0.5 + 0.4 * i, p))) * (0.94 + 0.12 * bruit(t * 15, i + 8)); const e = 1 + 0.05 * Math.max(0, age) * (i + 1) * 0.5;
        c.save(); ronge(c, front, 1, g, 20); P.pose(c, `poudre${i}`, { px: PX, py: PY, dx, dy, s: e, a });
        // la moitié gauche se défait à son tour : même poussière, en miroir
        if (p > MI) { const q = p - MI; P.pose(c, `poudre${i}`, { px: PX, py: PY, sx: -0.92, sy: -0.95, dx: 5 + 11 * i + (22 + 16 * i) * q + 9 * q * q, dy: -(5 + 5 * i) * q, a: clamp(q * 3) * 0.78 * (1 - ease.inOut(inv(BALAYE - 0.1 + 0.3 * i, RETOUR - 0.2 + 0.2 * i, p))) }); }
        c.restore();
      }
    }
    grain(c, (x) => {
      // le front : braises blanches le long des runes rongées
      if (efface || revient) {
        const h = corde(front); const f = efface ? inv(0, 0.5, p) * (1 - inv(BALAYE - 0.2, BALAYE, p)) : 0.7 * inv(RETOUR, RETOUR + 0.3, p) * (1 - inv(REVENU - 0.25, REVENU, p));
        for (let i = 0; i < 70; i++) { const y = PY + (hash(i + g * 31, 2) * 2 - 1) * h; pixel(x, front + (hash(i + g * 17, 3) - 0.5) * 26, y, rgba(i % 3 ? '#d6b4ff' : '#ffffff', f * hash(i + g, 4)), i % 6 ? 1 : 2); }
        for (let i = 0; i < 4; i++) { const n = Math.floor(t * 5 + i * 0.25); const k = boucle(t * 5 + i * 0.25, 1); scintille(x, front + (hash(n, i) - 0.5) * 14, PY + (hash(n, i + 9) * 1.7 - 0.85) * h, 11 * cloche(k), cloche(k) * f, '#f2e4ff'); }
        for (const q of [-0.62, 0, 0.62]) halo(x, front, PY + q * h, 46, VIOLET, 0.2 * f);
      }
      // grains arrachés un à un, emportés vers la droite et le haut
      if (p >= 0) for (let i = 0; i < 190; i++) {
        const ne = BALAYE * hash(i, 11); const age = p - ne; const vie = 1 + 1.5 * hash(i, 12); if (age < 0 || age > vie) continue;
        const x0 = lerp(XD, XG, ne / BALAYE); const y0 = PY + (hash(i, 13) * 2 - 1) * corde(x0); const k = age / vie; const v = 26 + 62 * hash(i, 14);
        pixel(x, x0 + v * age + 16 * age * age, y0 - v * 0.38 * age + Math.sin(age * 4 + i) * 5 * k, rgba(i % 4 ? (i % 2 ? '#b27bff' : '#8a4bff') : '#f4e8ff', (1 - k) ** 0.8), i % 7 ? 1 : 2);
      }
      // l'encre revient : les grains convergent vers les runes qui se rallument
      if (p > RETOUR - 0.5 && p < REVENU) for (let i = 0; i < 120; i++) { const u = boucle(t * (0.8 + 0.5 * hash(i, 21)) + hash(i, 22), 1); const y = PY + (hash(i, 23) * 2 - 1) * corde(front) * 0.95; const d = (1 - u) ** 1.6; pixel(x, front + 120 * d * (0.3 + hash(i, 24)), y - 55 * d * (hash(i, 25) - 0.2), rgba(i % 3 ? '#b88cff' : '#f0e2ff', Math.min(1, u * 3) * inv(RETOUR - 0.5, RETOUR, p)), i % 6 ? 1 : 2); }
      // l'étoile centrale cède, puis plus tard se rallume
      if (choc > 0.02) { halo(x, PX, PY, 74, '#b88cff', 0.55 * choc); for (let i = 0; i < 40; i++) { const d = ease.outCube(clamp((p - MI) / (0.5 + 0.6 * hash(i, 31)))); const b = hash(i, 32) * TAU; const r = 22 + d * (30 + 90 * hash(i, 33)); pixel(x, PX + Math.cos(b) * r, PY + Math.sin(b) * r, rgba(i % 3 ? '#d2aaff' : '#ffffff', 1 - d), i % 5 ? 1 : 2); } }
      if (plein > 0.02) halo(x, PX, PY, 110, VIOLET, 0.45 * plein);
      // poussière d'étoiles en suspension devant le portail
      for (let i = 0; i < 34; i++) { const q = boucle(t * 0.05 * (0.6 + hash(i, 41)) + hash(i, 42), 1); pixel(x, hash(i, 43) * W + 40 * q, H - 60 - 340 * q * hash(i, 44), rgba(i % 2 ? '#5ae0cc' : '#a98bff', 0.5 * Math.sin(q * Math.PI) * (0.6 + 0.4 * Math.sin(t * 3 + i)))); }
    });
    c.restore();
    flash(c, 0.07 * choc + 0.05 * plein, '#b48bff');
  },
};
