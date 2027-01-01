// Défi cosmique — le socle s'allume, le projecteur trace un grand « ? » pixel par pixel, le point tombe, l'étoile d'or s'embrase.
// Scène peinte : « ? », faisceau, cercles de visée et étoile sont des calques de lumière ; runes et anneaux du socle sont pilotés par zones.
import decor from '../../../assets/anims/bonus/decor.webp';
import calques from '../../../assets/anims/bonus/calques.webp';
import cartes from '../../../assets/anims/bonus/cartes.png';
import plan from '../../../assets/anims/bonus/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { anneauSol, gerbe, poussiere } from '../effets.js';
import { TAU, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('bonus', { decor, calques, cartes, plan });
const ALLUME = 0.7; const TRACE = 0.95; const FIN = 2.2; const BOUCLE = 3.4; const PER = 4.8;
const CX = 319; const QY = 198; const PY = 369; const EY = 107; // axe ; centre du « ? » ; émetteur ; cœur de l'étoile d'or
const CASE = 4.56; // deux pixels de la peinture

// Les cases du « ? », rangées dans l'ordre où le laser passe : crochet, courbe, tige.
const CHEMIN = (() => {
  const p = [[293, 202], [293, 195]];
  for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * 3.85; p.push([CX + Math.cos(a) * 26, 195 + Math.sin(a) * 23]); }
  p.push([330, 215], [321, 222], [319, 231], [319, 243]); return p;
})();
const LG = CHEMIN.reduce((l, q, i) => [...l, i ? l[i - 1] + Math.hypot(q[0] - CHEMIN[i - 1][0], q[1] - CHEMIN[i - 1][1]) : 0], []);
const CASES = (() => {
  const l = [];
  for (let x = 264; x < 376; x += CASE) for (let y = 148; y < 254; y += CASE) {
    let m = 1e9; let k = 0; CHEMIN.forEach(([a, b], i) => { const d = Math.hypot(a - x - CASE / 2, b - y - CASE / 2); if (d < m) { m = d; k = LG[i]; } });
    l.push([x, y, k / LG[LG.length - 1] + (hash(x, y) - 0.5) * 0.05]);
  }
  return l;
})();
function tete(k) {
  const c = k * LG[LG.length - 1]; for (let i = 1; i < LG.length; i++) if (LG[i] >= c) { const u = (c - LG[i - 1]) / (LG[i] - LG[i - 1] || 1); return [lerp(CHEMIN[i - 1][0], CHEMIN[i][0], u), lerp(CHEMIN[i - 1][1], CHEMIN[i][1], u)]; }
  return CHEMIN[CHEMIN.length - 1];
}
const decoupe = (c, a, b) => { c.beginPath(); for (const [x, y, k] of CASES) if (k > a && k <= b) c.rect(x, y, CASE + 0.1, CASE + 0.1); c.clip(); };
const bande = (c, y, h) => { c.beginPath(); c.rect(240, y - h / 2, 160, h); c.clip(); };

export default {
  peinte: true, charger: P.charger, lueur: 0.3, pose: 3.1,
  dessine(c, t) {
    const leve = ease.out(inv(0.4, 1.05, t)); const trace = ease.inOut(inv(TRACE, FIN - 0.1, t)); const pt = inv(FIN - 0.12, FIN + 0.22, t);
    const coup = t - FIN; const choc = coup > 0 ? Math.exp(-coup * 3) : 0; const etoile = inv(FIN, FIN + 0.9, t); const visee = ease.out(inv(0.55, 1.5, t));
    const n = t < BOUCLE ? -1 : Math.floor((t - BOUCLE) / PER); const loc = n < 0 ? -1 : t - BOUCLE - n * PER; const bal = n < 0 ? -1 : inv(0.2, 1.7, loc); // barre de contrôle
    const pouls = 1 + 0.1 * Math.sin(t * 2.6) + 0.04 * bruit(t * 7, 3); const nova = n < 0 ? 0 : Math.exp(-Math.max(0, loc - 1.7) * 2.4) * (loc > 1.7 ? 1 : 0); // la barre arrive en haut : l'étoile répond
    const [sx, sy] = secousse(t, 3.5 * choc);
    const cam = { zoom: 1.045 + 0.03 * (1 - ease.inOut(inv(0, FIN, t))) + 0.01 * Math.sin(t * 0.4), dx: Math.sin(t * 0.23) * 4 + sx, dy: Math.cos(t * 0.19) * 3 + sy };
    const rune = (i) => { const k = ease.out(inv(0.1 + i * 0.13, 0.55 + i * 0.13, t)); return lerp(0.14, 1, k) * (1 + 0.28 * Math.sin(t * 2.2 - i * 1.4)) + 0.9 * choc + 0.5 * nova + 0.7 * cloche(inv(0.1 + i * 0.13, 0.6 + i * 0.13, t)); };
    const coeur = lerp(0.3, 1, ease.out(inv(0.15, ALLUME, t)));
    P.decor(c, t, {
      ...cam, vie: 0.8, lumiere: 1 + 0.16 * choc, tourbillon: { x: 92.4, y: 182.2, r: 11, angle: 1.5, aspire: 0.03, periode: 8, aplat: 0.62, incl: -0.73 },
      zones: { 1: rune(0), 2: rune(1), 3: rune(2), 4: rune(3), 5: coeur * pouls + 0.25 * choc, 6: lerp(0.4, 1, inv(0.4, 0.95, t)) * (1 + 0.18 * Math.sin(t * 2.6 - 1)) + 0.6 * choc, 7: lerp(0.3, 1, inv(0.6, 1.1, t)) * (1 + 0.22 * Math.sin(t * 2.6 - 2)) + 0.5 * choc, 8: lerp(0.25, 1, inv(0.5, 1.3, t)) * (1 + 0.35 * Math.sin(t * 1.8 + 2)) },
      ondes: coup > 0 && coup < 1.2 ? [[CX, 262, 20 + 360 * ease.out(coup / 1.2), 14 * (1 - coup / 1.2)]] : [],
    });

    for (let i = 0; i < 4; i++) { c.save(); cadrer(c, cam, 1.25 + 0.25 * (i % 2)); P.pose(c, `roche${i}`, { dx: Math.sin(t * 0.3 + i * 1.7) * 5, dy: Math.cos(t * 0.37 + i * 2.3) * 5, ang: Math.sin(t * 0.2 + i) * 0.16, reflet: ['#5fdcff', 0.1 + 0.3 * choc] }); c.restore(); }

    c.save(); cadrer(c, cam, 1.06);
    // l'étoile d'or : elle éclôt au sommet, puis ses rais respirent
    if (etoile > 0) {
      const k = ease.outBack(etoile); const r = 1 + 0.05 * Math.sin(t * 3) + 0.03 * bruit(t * 9, 6) + 0.1 * nova;
      P.pose(c, 'etoile', { px: CX, py: EY, sx: lerp(0.12, 1, k), sy: lerp(0.3, 1, k) * r, a: clamp(etoile * 3) * (0.92 + 0.1 * Math.sin(t * 2.3)) + 0.4 * nova });
      [0, 1].forEach((i) => P.pose(c, `bijoux${i}`, { dy: (1 - ease.out(etoile)) * 30 + Math.sin(t * 0.9 + i * 2.4) * 3, a: etoile * (0.72 + 0.45 * Math.abs(Math.sin(t * 1.1 + i * 1.5))) }));
    }
    // cercles de visée et carrés de données
    const flotte = Math.sin(t * 1.15) * 2.4;
    P.pose(c, 'cercles', { px: CX, py: QY, dy: flotte * 0.5, s: lerp(0.72, 1, visee) * (1 + 0.006 * Math.sin(t * 2)), a: visee * (0.85 + 0.2 * Math.sin(t * 1.7 + 1)) });
    P.pose(c, 'faisceau', { px: CX, py: PY, sy: leve, sx: lerp(0.5, 1, leve) * (1 + 0.012 * Math.sin(t * 6)), a: clamp(leve * 2) * (0.86 * pouls + 0.06 * bruit(t * 16, 2)) + 0.25 * choc });
    [0, 1].forEach((i) => { const k = inv(1 + i * 0.35, 1.6 + i * 0.35, t); P.pose(c, `donnees${i}`, { dy: 26 * (1 - ease.out(k)) + Math.sin(t * 1.25 + i * 2.6) * 4, dx: Math.sin(t * 0.7 + i * 2) * 1.5, a: k * (0.75 + 0.35 * Math.sin(t * 2.1 + i * 2.2)) }); });

    grain(c, (x) => {
      // l'émetteur : pixels qui montent dans le faisceau, carrés creux comme ceux de la peinture
      poussiere(x, t, { x: CX, y: 300, l: 112, h: 150, n: 54, vy: -38, couleurs: ['#4fe9ff', '#1fb6e6', '#d8ffff'], a: 0.85 * leve, graine: 4 });
      for (let i = 0; i < 9; i++) { const q = boucle(t * (0.1 + 0.07 * hash(i, 1)) + hash(i, 2), 1); const s = 4 + 2 * Math.floor(hash(i, 3) * 3); const px = Math.round((CX + (hash(i, 4) - 0.5) * 118) / 2) * 2 + 1; const py = Math.round((PY - 20 - q * 215) / 2) * 2 + 1; x.strokeStyle = rgba('#39d8f5', 0.75 * leve * Math.sin(q * Math.PI)); x.lineWidth = 2; x.strokeRect(px, py, s, s); }
      for (let i = 0; i < 2; i++) anneauSol(x, boucle(t * 0.42 + i / 2, 1) * (t > ALLUME ? 1 : 0), { x: CX, y: PY, r: 112, aplat: 0.37, couleur: '#54f0ff', a: 0.3, ep: 1.5 });
      halo(x, CX, PY, 70, '#8ff6ff', 0.25 * coeur * pouls);
    });

    // le « ? », tracé case par case par un laser parti du socle
    const glitch = n >= 0 && loc > 3.3 && loc < 3.46; const ligne = (nom, o = {}) => P.pose(c, nom, { dy: flotte, ...o });
    if (trace > 0 && trace < 1) {
      c.save(); decoupe(c, -1, trace * 1.06 - 0.03); ligne('lueur', { dy: 0 }); ligne('crochet', { dy: 0 }); c.restore();
      c.save(); decoupe(c, trace * 1.06 - 0.2, trace * 1.06 - 0.03); ligne('crochet', { dy: 0, reflet: ['#ffffff', 0.6] }); c.restore();
      const [hx, hy] = tete(trace);
      grain(c, (x) => {
        for (const [l, a] of [[6, 0.14], [2, 0.65]]) { x.strokeStyle = rgba('#8ff6ff', a * (0.8 + 0.2 * Math.sin(t * 50))); x.lineWidth = l; x.beginPath(); x.moveTo(CX, PY - 4); x.lineTo(hx, hy); x.stroke(); }
        halo(x, hx, hy, 24, '#baffff', 0.85); for (let i = 0; i < 30; i++) { const q = boucle(t * (2 + 2 * hash(i, 1)) + hash(i, 2), 1); const a = hash(i, 3) * TAU; pixel(x, hx + Math.cos(a) * 34 * q, hy + Math.sin(a) * 34 * q + 16 * q * q, rgba(i % 3 ? '#9df6ff' : '#ffffff', 1 - q), i % 4 ? 1 : 2); }
      });
    } else if (trace >= 1) {
      const a = 0.85 + 0.12 * Math.sin(t * 2.6) + 0.3 * choc; const tombe = ease.outBack(pt); const po = { dy: flotte - 46 * (1 - ease.out(pt)), a: clamp(pt * 3), s: lerp(0.5, 1, tombe), reflet: ['#eaffff', choc * 0.5] };
      ligne('lueur', { a: a * (0.6 + 0.4 * pt) });
      if (glitch) for (let i = 0; i < 9; i++) { c.save(); bande(c, 172 + i * 12 + 0, 12.1); const dx = (hash(i, n) - 0.5) * 20 * (i % 2); ligne('crochet', { dx }); ligne('point', { dx }); c.restore(); }
      else { ligne('crochet', { reflet: ['#dffcff', 0.45 * choc] }); ligne('point', po); }
      // barre de contrôle : une bande claire remonte le signe
      if (bal > 0 && bal < 1) { const y = lerp(286, 146, bal); c.save(); bande(c, y, 15); ligne('crochet', { reflet: ['#ffffff', 0.75] }); ligne('point', { reflet: ['#ffffff', 0.75] }); c.restore(); grain(c, (x) => { const g = x.createLinearGradient(CX - 74, 0, CX + 74, 0); g.addColorStop(0, 'rgba(120,240,255,0)'); g.addColorStop(0.5, `rgba(190,250,255,${0.6 * cloche(bal)})`); g.addColorStop(1, 'rgba(120,240,255,0)'); x.fillStyle = g; x.fillRect(CX - 74, Math.round(y / 2) * 2, 148, 2); }); }
    }

    grain(c, (x) => {
      if (coup > 0) {
        anneauSol(x, coup / 0.8, { x: CX, y: 262, r: 170, aplat: 1, couleur: '#7af0ff', a: 0.55, ep: 1.5 }); anneauSol(x, coup / 1.1, { x: CX, y: PY + 6, r: 250, aplat: 0.38, couleur: '#7af0ff', a: 0.8 });
        gerbe(x, coup, { x: CX, y: 262, n: 70, rayon: [40, 150], couleurs: ['#8ff6ff', '#ffffff', '#35d6f5'], graine: 7, chute: 34 }); gerbe(x, coup - 0.12, { x: CX, y: EY, n: 60, rayon: [40, 190], couleurs: ['#ffcf5a', '#fff3c8', '#ff9a2a'], graine: 9, chute: 40, duree: 1.4 });
      }
      if (etoile > 0) { const k = etoile * (0.8 + 0.2 * Math.sin(t * 4)) + nova * 0.5; halo(x, CX, EY - 6, 74, '#ffae3a', 0.14 * k); scintille(x, CX, EY - 4, 20 * k, 0.35 * k, '#ffe9b0'); poussiere(x, t, { x: CX, y: 92, l: 190, h: 130, n: 30, vy: -12, couleurs: ['#ffc24a', '#ff8f2a', '#fff0c0'], a: 0.8 * etoile, graine: 12 }); }
      if (nova > 0.02) { gerbe(x, loc - 1.7, { x: CX, y: EY, n: 34, rayon: [30, 120], couleurs: ['#ffcf5a', '#fff3c8'], graine: 20 + n, chute: 30 }); }
    });
    c.restore();
    flash(c, choc * 0.05, '#7fe0ff');
  },
};
