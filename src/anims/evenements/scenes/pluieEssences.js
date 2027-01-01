// Pluie d'essences stellaires — une averse de fioles lumineuses : trois d'entre elles plongent dans les chaudrons, qui s'illuminent et rendent une essence à chaque équipe.
// Scène peinte : toutes les fioles sont découpées ; la pluie peinte coule, la galaxie tourne et les chaudrons s'allument dans le décor.
import decor from '../../../assets/anims/pluieEssences/decor.webp';
import calques from '../../../assets/anims/pluieEssences/calques.webp';
import cartes from '../../../assets/anims/pluieEssences/cartes.png';
import plan from '../../../assets/anims/pluieEssences/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { poussiere, gerbe, rais, anneauSol } from '../effets.js';
import { halo, scintille, flash, ease, clamp, lerp, boucle, cloche, hash, rgba } from '../kit.js';

const P = creerPeinture('pluieEssences', { decor, calques, cartes, plan });
const PENTE = -0.28; // la pluie tombe de biais, comme dans la peinture
const VOLEE = 4.4; const T1 = 0.9; const CHUTE = 0.75; const POSE = 3.4; // une volée de trois grosses fioles toutes les 4,4 s
const OR = ['#ffc23a', '#fff2b8']; const VERT = ['#3aff8a', '#dcffe8']; const MAUVE = ['#b45bff', '#f0d8ff']; const BLEU = ['#46b8ff', '#dff4ff'];
const POTS = [ // cx, cy, rx, ry : surface du liquide ; recu : la fiole qui flotte ; chute : celle qui plonge
  { cx: 73, cy: 381, rx: 55, ry: 15, coul: OR, dec: 0, recu: 'recu0', chute: 'orA', s: 1.35 },
  { cx: 296, cy: 336, rx: 112, ry: 30, coul: VERT, dec: 0.45, recu: 'recu1', chute: 'vert', s: 1.7 },
  { cx: 512, cy: 386, rx: 62, ry: 22, coul: MAUVE, dec: 0.9, recu: 'recu2', chute: 'violet', s: 1.1 },
];
// les fioles du ciel : vitesse de chute propre à chacune ; à POSE, chacune est exactement à sa place dans la peinture
const CIEL = [['violet', 118, MAUVE], ['vert', 104, VERT], ['bleu', 96, BLEU], ['bleu2', 112, BLEU], ['orA', 100, OR], ['orB', 88, OR], ['vertB', 92, VERT], ['violetB', 106, MAUVE],
  ['p0', 76, OR], ['p1', 82, VERT], ['p2', 72, MAUVE], ['p3', 80, MAUVE], ['p4', 74, BLEU], ['p5', 84, OR], ['p6', 78, VERT]].map(([nom, v, coul], i) => { const [x, y] = P.centre(nom); return { nom, v, coul, x, y, i, petit: nom[0] === 'p', P: 420 }; });
/** Hauteur où les fioles se dissolvent : au-dessus des toits et des chaudrons. */
const plafond = (x) => (x < 62 ? 245 : x < 165 ? 195 : x < 430 ? 272 : x < 500 ? 258 : 184);
const COULEURS = ['#3aff8a', '#46c8ff', '#b45bff', '#ffc23a', '#6af0ff'];

// traînée de points lumineux derrière une fiole, comme les pointillés peints
function trainee(x, px, py, L, coul, a, t, n = 10) {
  for (let i = 1; i <= n; i++) { const q = i / n; const d = 8 + q * L; pixel(x, px - PENTE * d + (hash(i, 7) - 0.5) * 3, py - d, rgba(i % 3 ? coul[0] : coul[1], a * (1 - q) * (0.65 + 0.35 * Math.sin(t * 20 + i * 2))), i < 3 ? 2 : 1); }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: POSE,
  dessine(c, t) {
    // état de chaque chaudron : depuis quand la dernière fiole l'a touché
    const etats = POTS.map((p) => { const d = t - T1 - p.dec; const n = Math.floor((d - CHUTE) / VOLEE); const chute = d < 0 ? -1 : boucle(d, VOLEE) / CHUTE; const im = d >= CHUTE ? d - CHUTE - n * VOLEE : -1; return { n, chute: chute < 1 ? chute : -1, im, eclat: im >= 0 ? Math.exp(-im * 1.5) : 0, vu: d >= CHUTE ? (n > 0 ? 1 : clamp(im * 2.5)) : 0 }; });
    const tot = etats.reduce((s, e) => s + e.eclat, 0); const cam = { zoom: 1.045 + 0.012 * Math.sin(t * 0.33), dx: Math.sin(t * 0.22) * 5, dy: Math.cos(t * 0.19) * 3 + Math.sin(t * 40) * 0.9 * etats[1].eclat ** 4 };
    const g = (i) => lerp(0.42, i === 1 ? 0.95 : 0.85, etats[i].vu) + 0.06 * Math.sin(t * 2.3 + i * 2) + (i === 1 ? 0.7 : 0.45) * etats[i].eclat; const b = 0.95 + 0.3 * Math.sin(t * 2.6);
    P.decor(c, t, { ...cam, vie: 1, lumiere: 1 + 0.08 * tot, coulee: 1, periode: 0.8, tourbillon: { x: 126.7, y: 36.4, r: 16, angle: 0.22, aspire: 0, aplat: 0.44, incl: -0.44 },
      zones: { 1: g(0), 2: g(1), 3: g(2), 4: 0.7 + 0.3 * etats[1].vu + 0.9 * etats[1].eclat, 5: b, 6: 1 + 0.16 * Math.sin(t * 1.7), 7: 1 + 0.25 * Math.sin(t * 1.9 + 1), 8: 0.7 + 0.3 * etats[2].vu + 0.8 * etats[2].eclat, 9: 1.9 - b },
      frissons: { 1: 0.7 + 1.2 * etats[0].eclat, 2: 0.9 + 1.6 * etats[1].eclat, 3: 0.7 + 1.2 * etats[2].eclat, 6: 0.6, 10: 1.2 }, ondes: etats[1].im >= 0 && etats[1].im < 0.9 ? [[296, 330, 20 + 260 * etats[1].im, 8 * (1 - etats[1].im / 0.9)]] : [] });
    c.save(); cadrer(c, cam, 1.08);

    grain(c, (x) => {
      // l'averse : pointillés colorés plus rapides que la pluie peinte
      for (let i = 0; i < 46; i++) {
        const v = 210 + 190 * hash(i, 1); const y = boucle(t * v + hash(i, 2) * 700, 380) - 40; const px = 150 + hash(i, 3) * 620 + y * PENTE; const a = 0.75 * clamp((plafond(px) + 14 - y) / 50) * clamp(t * 1.5); if (a <= 0) continue;
        const coul = COULEURS[i % 5]; for (let k = 0; k < 6; k++) pixel(x, px - PENTE * k * 7, y - k * 7, rgba(k ? coul : '#ffffff', a * (1 - k / 6)), 1);
      }
      // colonnes de lumière au-dessus des chaudrons touchés
      POTS.forEach((p, i) => { const k = etats[i].im >= 0 ? cloche(etats[i].im / 1.5) : 0; rais(x, t, { x: p.cx, y: p.cy, L: 120 + p.rx * 1.7, n: 6, ouverture: 0.75, couleur: p.coul[0], coeur: p.coul[0], a: (i === 1 ? 1 : 0.6) * (0.24 * etats[i].vu + 0.85 * k), base: p.rx * 0.55, large: 0.09, graine: i }); });
    });

    // les fioles du ciel tombent et se dissolvent en poussière avant les toits
    for (const f of CIEL) {
      const y = boucle(f.y + 60 + f.v * (t - POSE), f.P) - 60; const px = f.x + (y - f.y) * PENTE; const bas = plafond(px); const a = clamp((bas - y) / 26); const ap = (y - bas + 10) / f.v;
      grain(c, (x) => { if (a > 0) { halo(x, px, y + 3, f.petit ? 17 : 30, f.coul[0], 0.42 * a); trainee(x, px, y - (f.petit ? 8 : 16), f.petit ? 50 : 84, f.coul, a, t + f.i, f.petit ? 7 : 11); } if (ap > 0 && ap < 0.7) gerbe(x, ap, { x: px, y: bas, n: 12, rayon: [4, 22], couleurs: f.coul, duree: 0.5, chute: 12, graine: f.i, depart: 2 }); });
      P.pose(c, f.nom, { dx: px - f.x, dy: y - f.y, a, ang: Math.sin(t * 2.4 + f.i * 1.7) * 0.06, reflet: [f.coul[0], 0.06 + 0.06 * Math.sin(t * 5 + f.i)] });
    }

    // les chaudrons
    POTS.forEach((p, i) => {
      const e = etats[i]; const [ix, iy] = P.centre(p.recu); const sort = e.im < 0 ? 0 : e.n > 0 ? 1 : ease.outBack(clamp((e.im - 0.12) / 0.8)); const recu = e.im >= 0 && e.n > 0 ? cloche(e.im / 0.6) : 0;
      const fy = Math.sin(t * 1.7 + i * 1.3) * 3 - 5 * recu;
      // la fiole reçue remonte du liquide et flotte
      if (sort > 0) {
        grain(c, (x) => { halo(x, ix, iy + fy + 6, i === 1 ? 62 : 38, p.coul[0], ((i === 1 ? 0.3 : 0.2) + 0.06 * Math.sin(t * 2.4 + i)) * clamp(sort) + 0.22 * recu); });
        P.pose(c, p.recu, { px: ix, py: iy, x: ix, y: iy + fy + (1 - sort) * (i === 1 ? 40 : 22), s: lerp(0.35, 1, sort) * (1 + 0.1 * recu), ang: Math.sin(t * 1.2 + i) * 0.07, a: clamp(sort * 3), reflet: [p.coul[0], 0.4 * recu + 0.5 * (1 - clamp(sort)) + 0.04] });
      }
      // la grosse fiole de la volée plonge
      if (e.chute >= 0) {
        const k = ease.in(e.chute); const y = lerp(-50, p.cy - 6, k); const px = p.cx + (y - p.cy + 6) * PENTE; const [qx, qy] = P.centre(p.chute);
        grain(c, (x) => { halo(x, px, y, 46, p.coul[0], 0.6); trainee(x, px, y - 20, 150, p.coul, 1, t, 20); });
        P.pose(c, p.chute, { px: qx, py: qy, x: px, y, s: p.s, etire: [Math.PI / 2 + 0.27, 1 + 0.18 * k], reflet: [p.coul[0], 0.12] });
      }
      grain(c, (x) => {
        poussiere(x, t, { x: p.cx, y: p.cy - 28, l: p.rx * 1.5, h: 76, n: i === 1 ? 34 : 18, couleurs: [p.coul[0], p.coul[1]], vy: -20, a: 0.25 + 0.5 * e.vu, graine: 30 + i });
        if (e.im >= 0) {
          gerbe(x, e.im, { x: p.cx, y: p.cy - 4, n: i === 1 ? 70 : 44, rayon: [22, i === 1 ? 120 : 84], couleurs: [p.coul[1], p.coul[0], p.coul[0]], angle: -Math.PI / 2, ecart: 2.1, duree: 0.95, chute: 78, graine: 50 + i + e.n });
          for (const d of [0, 0.17, 0.36]) anneauSol(x, (e.im - d) / 0.9, { x: p.cx, y: p.cy, r: p.rx * 0.92, aplat: p.ry / p.rx, couleur: p.coul[d ? 0 : 1], a: 0.8 });
          halo(x, p.cx, p.cy, p.rx * 1.25, p.coul[0], 0.34 * e.eclat);
        }
        if (sort > 0) for (let n = 0; n < 2; n++) { const q = Math.max(0, Math.sin(t * 2.1 + n * 2.6 + i * 1.1)) ** 6 * clamp(sort); scintille(x, ix + (n ? 13 : -11) * (i === 1 ? 1.3 : 0.8), iy + fy + (n ? -10 : 14), 9 * q, q, p.coul[1]); }
      });
    });
    c.restore();
    flash(c, 0.1 * etats[1].eclat ** 2, '#a8ffd0');
  },
};
