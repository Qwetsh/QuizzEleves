// Orage magnétique — la prochaine voie de CHAQUE équipe sera tirée au hasard. Une surtension embrase le champ de la planète et les boussoles holographiques s'affolent.
// Scène peinte : les lignes de champ et les éclairs de l'image sont des calques de lumière ; cargo, navette et rochers sont découpés ; la galaxie tourne.
import decor from '../../../assets/anims/tempeteMagnetique/decor.webp';
import calques from '../../../assets/anims/tempeteMagnetique/calques.webp';
import cartes from '../../../assets/anims/tempeteMagnetique/cartes.png';
import plan from '../../../assets/anims/tempeteMagnetique/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { anneauSol, rais } from '../effets.js';
import { TAU, halo, flash, inv, ease, clamp, lerp, boucle, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('tempeteMagnetique', { decor, calques, cartes, plan });
const SURGE = 0.9; const CYCLE = 3.8; // surtension à 0,9 s, puis une impulsion toutes les 3,8 s
const PX = 357; const PY = 218.7; const NORD = [393, 106]; const SUD = [340, 335.5]; // planète et ses pôles
const HOLO = '#5ae6ff'; const ROCHES = ['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9', 'r10'];

// les grandes lignes de champ peintes, relevées sur l'image (px de travail) : les impulsions les suivent d'un pôle à l'autre
const TRACES = [
  [[885, 238], [800, 100], [720, 35], [635, 5], [510, 35], [430, 95], [370, 190], [340, 290], [333, 370], [345, 440], [370, 510], [410, 580], [480, 640], [560, 690], [640, 725], [765, 755]],
  [[885, 238], [800, 135], [720, 105], [640, 103], [555, 140], [480, 205], [430, 280], [405, 370], [402, 450], [420, 540], [455, 620], [520, 680], [620, 728], [765, 755]],
  [[885, 238], [820, 170], [730, 145], [650, 155], [560, 205], [500, 275], [465, 350], [455, 420], [460, 500], [480, 570], [540, 650], [620, 715], [765, 755]],
  [[885, 238], [1000, 105], [1070, 76], [1150, 61], [1210, 68], [1270, 97], [1320, 130], [1370, 185], [1400, 250], [1420, 320], [1428, 400], [1422, 480], [1380, 600], [1290, 720], [1120, 810], [900, 830], [765, 755]],
  [[885, 238], [970, 170], [1020, 141], [1070, 133], [1110, 136], [1160, 152], [1210, 185], [1250, 222], [1285, 275], [1312, 335], [1327, 410], [1322, 490], [1300, 550], [1250, 630], [1170, 705], [1090, 765], [1000, 795], [890, 802], [765, 755]],
  [[885, 238], [950, 195], [1020, 182], [1060, 190], [1100, 215], [1140, 265], [1165, 320], [1176, 390], [1172, 450], [1160, 500], [1130, 590], [1060, 690], [960, 755], [860, 780], [765, 755]],
].map((l) => l.map(([x, y]) => [x / 2.25, y / 2.25]));
const surTrace = (l, u) => { const q = clamp(u) * (l.length - 1); const i = Math.min(l.length - 2, Math.floor(q)); const f = q - i; const a = l[Math.max(0, i - 1)]; const b = l[i]; const c = l[i + 1]; const d = l[Math.min(l.length - 1, i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)); };

// aiguille : calme au nord, puis affolée (à-coups, retours en arrière) après la surtension
function aiguille(t, i) {
  const calme = -Math.PI / 2 + 0.06 * Math.sin(t * 2 + i); const k = ease.inOut(inv(SURGE, SURGE + 0.5, t)); if (k <= 0) return calme;
  const x = t * (1.1 + 0.3 * i); const n = Math.floor(x); const saut = lerp(hash(n, i + 20) * TAU * 1.5, hash(n + 1, i + 20) * TAU * 1.5, ease.outBack(clamp((x - n) / 0.3)));
  return calme + (saut + 2.5 * bruit(t * 1.7, i + 30) + 0.4 * Math.sin(t * 9 + i)) * k;
}
// petite boussole projetée à plat au-dessus du cargo : rien que des traits d'un pixel, translucides et parasités
function boussole(c, t, cx, cy, r, fou, pied) {
  const g = Math.floor(t * 18); const x0 = cx + (hash(g, 1) < fou * 0.2 ? (hash(g, 2) - 0.5) * 7 : 0); const a = (0.62 + 0.1 * Math.sin(t * 13)) * (hash(g, 3) < fou * 0.14 ? 0.35 : 1); const K = 0.5; const pt = (b, q) => [x0 + Math.cos(b) * r * q, cy + Math.sin(b) * r * q * K];
  grain(c, (x) => {
    for (let k = 0; k < 7; k++) { const b = (k / 6 - 0.5) * 1.7; x.strokeStyle = rgba(HOLO, 0.1 * a); x.lineWidth = 1; x.beginPath(); x.moveTo(...pied); x.lineTo(x0 + Math.sin(b) * r, cy + Math.cos(b) * r * K); x.stroke(); } halo(x, pied[0], pied[1], 7, HOLO, 0.5 * a); halo(x, x0, cy, r * 1.3, '#1a6bff', 0.16 + 0.08 * fou);
    for (let k = 0; k < 72; k++) { const b = (k / 72) * TAU; if (hash(k, g) < 0.1 + 0.16 * fou) continue; pixel(x, ...pt(b, 1), rgba(HOLO, 0.75 * a), 1); if (k % 2) pixel(x, ...pt(b, 0.66), rgba(HOLO, 0.28 * a), 1); if (k % 9 === 0) { pixel(x, ...pt(b, 0.9), rgba('#d8fbff', 0.8 * a), 1); pixel(x, ...pt(b, 0.82), rgba(HOLO, 0.5 * a), 1); } }
    for (let k = 3; k >= 0; k--) { const b = aiguille(t - k * 0.03, 0); const al = a * (k ? 0.3 * fou * (1 - k / 4) : 1.6); if (al < 0.03) continue; for (const [s, L, coul] of [[1, 0.86, '#ff7a92'], [-1, 0.62, '#bff4ff']]) { x.strokeStyle = rgba(coul, al); x.lineWidth = 1; x.beginPath(); x.moveTo(...pt(b + Math.PI / 2, 0.14)); x.lineTo(...pt(b + (s > 0 ? 0 : Math.PI), L)); x.lineTo(...pt(b - Math.PI / 2, 0.14)); x.stroke(); } }
    if (fou > 0.1) for (let k = 0; k < 3; k++) if (hash(g + k, 5) < fou * 0.45) { x.fillStyle = rgba(k % 2 ? '#ff7ab4' : HOLO, 0.35); x.fillRect(x0 - r * (0.5 + hash(g, k + 7)), cy + (hash(g + k, 6) - 0.5) * r * 0.9, r * (0.6 + hash(g, k + 9)), 1); }
  });
}
function eclairs(t, i, force, coup) { // chaque éclair peint claque à son rythme
  const p = 0.9 + 0.5 * hash(i, 9); const n = Math.floor(t / p + hash(i, 8)); const age = boucle(t + hash(i, 8) * p, p); const seul = hash(n, i + 40) < 0.75 ? Math.exp(-age * 4.5) * (0.7 + 0.3 * Math.sin(age * 60)) : 0;
  return clamp(0.08 + force * (0.28 + 0.12 * bruit(t * 12, i + 60) + 0.9 * seul) + 1.2 * coup, 0, 1.3);
}

export default {
  peinte: true, charger: P.charger, lueur: 0.32, pose: 1.9,
  dessine(c, t) {
    const surge = ease.out(inv(SURGE, SURGE + 0.35, t)); const apres = t - SURGE; const cyc = apres > 0 ? boucle(apres, CYCLE) : -1; const choc = cyc >= 0 ? Math.exp(-cyc * 2.6) : 0; const coup = apres > 0 && apres < CYCLE ? choc : 0.5 * choc;
    const veille = 0.5 + 0.5 * bruit(t * 14, 3); const eclat = lerp(0.2 + 0.1 * veille, 0.82 + 0.1 * Math.sin(t * 2.2), surge) + 0.5 * coup;
    const [sx, sy] = secousse(t, 5.5 * coup);
    const cam = { zoom: 1.05 + 0.012 * Math.sin(t * 0.33) + 0.014 * coup, dx: Math.sin(t * 0.23) * 4 + sx, dy: Math.cos(t * 0.2) * 3 + sy };
    const ville = (k) => 1 + 0.04 * (1 + Math.sin(t * 3 + k)) + (surge > 0 && hash(Math.floor(t * 9), k) < 0.16 ? 0.12 : 0); // les villes grésillent, jamais sous leur éclat peint
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 0.92 + 0.08 * surge + 0.12 * coup, coulee: 1, periode: 5, tourbillon: { x: 84.4, y: 102.2, r: 20, angle: 1.5, aspire: 0.05, periode: 9, aplat: 0.72, incl: -0.49 },
      zones: { 1: ville(1), 2: ville(4), 3: 0.6 + 0.45 * eclat, 4: 0.6 + 0.45 * eclat, 5: 0.72 + 0.34 * eclat }, ondes: cyc >= 0 && cyc < 1.3 ? [[PX, PY, 150 + 360 * ease.out(cyc / 1.3), (apres < CYCLE ? 9 : 6) * (1 - cyc / 1.3)]] : [] });

    c.save(); cadrer(c, cam);
    // le champ magnétique : il couve, s'embrase, se tord et pulse
    const tord = surge * (0.006 + 0.03 * coup); const resp = 1 + tord * Math.sin(t * 5.2) + 0.03 * coup;
    for (const [nom, sens] of [['champG', 1], ['champD', -1]]) {
      const o = { px: PX, py: PY, sx: resp + sens * 0.006 * Math.sin(t * 1.7) * surge, sy: 1 + tord * 0.5 * Math.cos(t * 4.3), ang: sens * (0.012 * coup + 0.005 * surge * Math.sin(t * 2.6)) };
      P.pose(c, nom, { ...o, a: eclat * (0.94 + 0.08 * bruit(t * 20, sens + 4)) }); if (surge > 0) P.pose(c, nom, { ...o, sx: o.sx * (1.02 + 0.05 * coup + 0.012 * Math.sin(t * 3.1)), sy: o.sy * (1.01 + 0.03 * coup), a: 0.22 * surge + 0.4 * coup });
    }
    const f = [0, 1, 2, 3, 4, 5, 6].map((i) => eclairs(t, i, surge, coup)); f.forEach((a, i) => P.pose(c, `eclair${i}`, { a }));
    grain(c, (x) => {
      // impulsions qui filent d'un pôle à l'autre, traînée de pixels
      TRACES.forEach((l, i) => { for (let n = 0; n < 2; n++) { const u = boucle(t * (0.2 + 0.07 * hash(i, 3)) + hash(i, 4) + n * 0.5, 1); const a = (0.25 + 0.75 * surge) * Math.sin(u * Math.PI) ** 0.5; const [px, py] = surTrace(l, u); halo(x, px, py, 11, i % 3 ? '#9a7bff' : '#4ab8ff', 0.75 * a); for (let k = 0; k < 9; k++) { const [qx, qy] = surTrace(l, u - k * 0.007); pixel(x, qx, qy, rgba(k < 2 ? '#ffffff' : '#c9b8ff', a * (1 - k / 9)), k < 3 ? 2 : 1); } } });
      // les pôles crachent de la lumière
      rais(x, t * 2.2, { x: NORD[0], y: NORD[1], L: 95 + 50 * coup, n: 9, ang: -1.45, ouverture: 2.3, couleur: '#7a5bff', coeur: '#e8e0ff', a: 0.36 * eclat, base: 5, large: 0.07 }); rais(x, t * 2, { x: SUD[0], y: SUD[1], L: 70 + 40 * coup, n: 8, ang: 1.6, ouverture: 2.4, couleur: '#4a7bff', coeur: '#e0ecff', a: 0.34 * eclat, base: 4, large: 0.07, graine: 5 });
      halo(x, ...NORD, 30, '#8a6aff', 0.24 * eclat); halo(x, ...SUD, 24, '#6a8aff', 0.24 * eclat);
      for (let i = 0; i < 46; i++) { const q = boucle(t * (0.5 + 0.5 * hash(i, 31)) + hash(i, 32), 1); const s = i % 2; const [ox, oy] = s ? SUD : NORD; const b = (s ? 1.6 : -1.45) + (hash(i, 33) - 0.5) * 2.2; const r = 6 + 80 * ease.out(q); pixel(x, ox + Math.cos(b) * r, oy + Math.sin(b) * r, rgba(i % 3 ? '#a98bff' : '#8ae0ff', eclat * (1 - q)), i % 5 ? 1 : 2); }
      // l'onde passe derrière la planète et s'effiloche en étincelles
      if (cyc > 0 && cyc < 1.3) { x.save(); x.beginPath(); x.rect(-60, -60, 760, 600); x.arc(PX, PY, 137, 0, TAU, true); x.clip('evenodd'); for (const d of [0, 0.16]) anneauSol(x, (cyc - d) / 1.1, { x: PX, y: PY, r: 360, aplat: 1, couleur: d ? '#6a8bff' : '#b79bff', a: apres < CYCLE ? 0.4 : 0.28, graine: d ? 4 : 1 }); x.restore(); }
    });
    c.restore();

    // rochers en apesanteur, repoussés à chaque impulsion
    ROCHES.forEach((nom, i) => { const [x, y] = P.centre(nom); const d = Math.hypot(x - PX, y - PY) || 1; const gros = nom === 'r5' || nom === 'r6' || nom === 'r7'; const pousse = 9 * coup * (gros ? 0.5 : 1);
      c.save(); cadrer(c, cam, gros ? 1.35 : 1.05 + 0.2 * (i % 3)); P.pose(c, nom, { dx: ((x - PX) / d) * pousse + Math.sin(t * 0.31 + i * 1.3) * (gros ? 2.5 : 4), dy: (nom === 'r6' || nom === 'r8' ? 4 : 0) + ((y - PY) / d) * pousse + Math.cos(t * 0.37 + i * 2.1) * (gros ? 2 : 4), ang: nom === 'r6' || nom === 'r8' ? 0 : Math.sin(t * 0.25 + i * 1.7) * (gros ? 0.06 : 0.3), reflet: ['#8f78ff', 0.12 * surge + 0.4 * coup] }); c.restore(); });

    // la navette file, secouée
    c.save(); cadrer(c, cam, 1.15); const n = { px: 552, py: 138, dx: Math.sin(t * 0.6) * 5 + bruit(t * 20, 7) * 2.5 * coup, dy: Math.sin(t * 1.1) * 3 + bruit(t * 20, 8) * 2.5 * coup, ang: Math.sin(t * 0.8) * 0.03 + bruit(t * 2.4, 5) * 0.09 * surge };
    P.pose(c, 'feuN', { ...n, a: 0.84 + 0.16 * bruit(t * 25, 9) }); P.pose(c, 'navette', { ...n, reflet: ['#8fb0ff', 0.4 * coup] }); c.restore();

    // le cargo et sa boussole holographique
    c.save(); cadrer(c, cam, 1.25); const o = { px: 155, py: 365, dx: -3 + Math.sin(t * 0.5) * 2 + bruit(t * 22, 11) * 2 * coup, dy: 3 + Math.sin(t * 0.9) * 2.6 + bruit(t * 22, 12) * 2 * coup, ang: Math.sin(t * 0.7) * 0.01 + bruit(t * 2, 13) * 0.022 * surge };
    P.pose(c, 'bidon', { dx: o.dx * 0.5, dy: 2 + Math.sin(t * 0.8 + 1) * 4, ang: Math.sin(t * 0.5) * 0.09 }); P.pose(c, 'feu', { ...o, a: 0.84 + 0.16 * bruit(t * 27, 14) }); P.pose(c, 'cargo', { ...o, reflet: ['#8f78ff', 0.1 * Math.max(f[1], f[2]) + 0.4 * coup] });
    const fou = clamp(surge * (0.75 + 0.5 * coup)); grain(c, (x) => { for (const [hx, hy, r] of [[35, 372, 26], [62, 405, 28], [88, 394, 32]]) halo(x, hx + o.dx, hy + o.dy, r, '#1238ff', 0.3 + 0.16 * bruit(t * 23, hx)); });
    boussole(c, t, 143 + o.dx, 254 + o.dy * 0.6 + Math.sin(t * 1.3) * 1.5, 33, fou, [146 + o.dx, 297 + o.dy]); c.restore();
    flash(c, 0.14 * (apres < CYCLE ? coup : 0.4 * coup), '#a99aff');
  },
};
