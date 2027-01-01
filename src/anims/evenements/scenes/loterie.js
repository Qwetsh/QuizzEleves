// Loterie cosmique — les boules étoilées tourbillonnent dans le globe, la manivelle tourne, une boule sort de la machine et s'illumine.
// Scène peinte : chaque boule, la manivelle, les cristaux et l'étoile sont découpés dans l'image ; la galaxie tourne dans le décor.
import decor from '../../../assets/anims/loterie/decor.webp';
import calques from '../../../assets/anims/loterie/calques.webp';
import cartes from '../../../assets/anims/loterie/cartes.png';
import plan from '../../../assets/anims/loterie/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, anneauSol, poussiere, converge } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, hash, cloche, bruit, secousse, parcours, rgba, melange } from '../kit.js';

const P = creerPeinture('loterie', { decor, calques, cartes, plan });
const D0 = 0.45; const CYCLE = 5.6; const MIX = 2.4; const CHUTE = 2.05; const SORT = 2.5; const POSE = 3.05; const FOND = 5.05; // temps dans un cycle
const u = (v) => v / 2.25;
// boules du globe, de l'arrière vers l'avant, avec leur danse
const BOULES = ['b5', 'b0', 'b2', 'b3', 'b6', 'b9', 'b1', 'b4', 'b11', 'b7', 'b8', 'b10', 'b3', 'b10', 'b1', 'b7'].map((nom, i) => ({ nom, i, extra: i >= 12, rho: [1, 0.62, 0.95, 0.3][i % 4], w: 1.75 + 0.5 * hash(i, 3) + [0, 0.5, 0.1, 1][i % 4], ph: i * 2.4 }));
const GX = u(719); const GY = u(378);
const TIREES = [['tiree', '#b06bff'], ['b1', '#ffb52e'], ['b8', '#4be05a'], ['b4', '#3fa0ff'], ['b10', '#c05aff'], ['b9', '#ffa52e']];
const BASSIN = [['s3', 0], ['s0', 1.4], ['s1', 2.9], ['s2', 4.3]];
const PIVOT = [u(912), u(680)]; const BOUT = [u(964 - 912), u(595 - 680)];
const SEUIL = [u(710), u(834)]; const FONDB = [u(714), u(918)]; // la boule au seuil de la goulotte (place peinte) ; le fond du bassin
// l'intérieur du verre (bord haut compris, arche dorée exclue) et l'intérieur du bassin : tracés de découpe
const VERRE = [[575, 226], [545, 250], [515, 290], [494, 340], [484, 390], [486, 440], [499, 490], [519, 525], [540, 543], [600, 546], [612, 531], [625, 506], [645, 481], [675, 465], [710, 460], [745, 465], [775, 481], [797, 506], [808, 531], [820, 546], [890, 541], [916, 525], [936, 495], [951, 450], [956, 400], [951, 350], [931, 305], [906, 268], [870, 230], [850, 226]];
const BORD = [[440, 700], [470, 918], [485, 934], [515, 951], [560, 965], [620, 974], [700, 977], [780, 975], [850, 967], [905, 953], [935, 936], [945, 918], [980, 700]];
const decoupe = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(u(x), u(y)) : c.moveTo(u(x), u(y)))); c.closePath(); c.clip(); };

export default {
  peinte: true, charger: P.charger, lueur: 0.3, pose: 3.9,
  dessine(c, t) {
    const { d: brasse, v } = parcours(t, [[0, 0.02]], { debut: D0, periode: CYCLE, duree: MIX, ampli: 1 }); const m = clamp((v - 0.02) / 1); const mele = ease.inOut(clamp(m * 1.25));
    const n = t < D0 ? -1 : Math.floor((t - D0) / CYCLE); const loc = n < 0 ? -1 : t - D0 - n * CYCLE;
    const [nom, coul] = TIREES[((n % TIREES.length) + TIREES.length) % TIREES.length];
    const pose = loc - POSE; const choc = pose > 0 ? Math.exp(-pose * 3) : 0; const plouf = loc - (FOND + 0.32); const coup = plouf > 0 ? Math.exp(-plouf * 4) : 0;
    const brille = pose > 0 ? clamp(pose * 4) * (1 - inv(FOND, FOND + 0.3, loc)) : 0; const descend = inv(CHUTE, SORT, loc) * (loc < SORT + 0.15 ? 1 : 0);
    const [sx, sy] = secousse(t, 1.3 * m + 3.5 * choc + 1.2 * coup);
    const cam = { zoom: 1.045 + 0.008 * Math.sin(t * 0.33) + 0.008 * brille, dx: Math.sin(t * 0.21) * 4 + sx, dy: -6 + Math.cos(t * 0.18) * 2 + sy };
    const pouls = (i) => 0.96 + 0.14 * Math.sin(t * 1.9 - i * 1.25) + 0.12 * choc; const clig = 0.5 + 0.5 * Math.sin(t * 16);
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1 + 0.1 * choc, tourbillon: { x: u(207), y: u(172), r: 24, angle: 1.7, aspire: 0.1, periode: 8, aplat: 0.74, incl: -0.5 },
      zones: { 1: pouls(0), 2: pouls(1), 3: pouls(2), 4: pouls(3), 5: pouls(4), 6: 0.95 + 0.25 * Math.sin(t * 2.2) + 0.5 * m * clig + 0.9 * cloche(descend), 7: 0.9 + 0.3 * Math.sin(t * 2.6) + 1.6 * descend + 0.5 * brille, 8: 1 + 0.12 * Math.sin(t * 1.6) + 0.35 * m, 9: 0.9 + 0.4 * Math.sin(t * 2.1) + 0.45 * choc, 10: [1 + 0.3 * brille, 1.05 + 0.15 * Math.sin(t * 1.4) + 0.4 * coup, 1.1 + 0.4 * coup], 11: 1 + 0.2 * Math.sin(t * 0.8), 12: 0.8 + 0.3 * Math.sin(t * 3) + 1.2 * m * clig },
      frissons: { 10: 1.3 + 2.5 * coup, 11: 1.2, 7: 0.5 }, ondes: [...(pose > 0 && pose < 0.9 ? [[...SEUIL, 26 + 300 * pose, 12 * (1 - pose / 0.9)]] : []), ...(plouf > 0 && plouf < 0.7 ? [[...FONDB, 10 + 130 * plouf, 7 * (1 - plouf / 0.7)]] : [])] });

    // dans le ciel : cristaux qui pivotent, petite boule perdue, lunes
    c.save(); cadrer(c, cam, 0.85);
    [['crist0', 1.1, 0], ['crist1', 0.9, 1.6], ['crist2', 1, 3.1], ['crist3', 1.2, 4.4]].forEach(([k, f, ph]) => { const q = Math.cos(t * 0.8 * f + ph); const [x, y] = P.centre(k); const dy = Math.sin(t * 1.1 * f + ph) * 5; P.pose(c, k, { dy, sx: 0.3 + 0.7 * Math.abs(q), reflet: ['#ffffff', 0.35 * Math.max(0, 1 - Math.abs(q) * 3)] }); grain(c, (g) => scintille(g, x, y + dy, 12 * Math.abs(q) ** 6 + 5, 0.55 * Math.abs(q) ** 14, '#fff6d8', 0)); });
    P.pose(c, 'orbe', { dy: Math.sin(t * 0.9 + 1) * 5, dx: Math.sin(t * 0.5) * 3, ang: Math.sin(t * 0.7) * 0.2 }); P.pose(c, 'lune0', { dx: Math.sin(t * 0.22) * 5, dy: Math.cos(t * 0.27) * 3, ang: Math.sin(t * 0.17) * 0.25 }); P.pose(c, 'lune1', { dx: Math.cos(t * 0.24) * 5, dy: Math.sin(t * 0.3) * 4, ang: Math.sin(t * 0.2 + 1) * 0.25 });
    c.restore();

    c.save(); cadrer(c, cam);
    // le globe : au repos les boules sont en tas comme dans la peinture ; la manivelle les fait danser
    c.save(); decoupe(c, VERRE);
    if (m > 0.03) grain(c, (g) => halo(g, GX, GY + 10, 130, '#4a7cff', 0.35 * m));
    const liste = BOULES.map((b) => {
      const a = brasse * b.w * 1.25 + b.ph; const [x0, y0] = P.centre(b.nom); const x = GX + Math.cos(a) * 82 * b.rho; const y = GY + 1 + Math.sin(a) * 43 * b.rho + 7 * Math.sin(brasse * 3.1 + b.i * 1.7); const k = b.extra ? 1 : mele;
      return { b, x: lerp(x0, x, k), y: lerp(y0, y, k) + Math.sin(t * 1.3 + b.i) * 0.5, z: b.i / 12 + mele * 1.6 * Math.sin(a), k };
    }).sort((p, q) => p.z - q.z);
    for (const p of liste) { if (p.b.extra && mele < 0.02) continue; P.pose(c, p.b.nom, { x: p.x, y: p.y, s: p.b.extra ? 0.82 * mele : 1 + 0.07 * mele * Math.sin(brasse * 2 + p.b.i), ang: p.k * (Math.sin(brasse * p.b.w * 0.9 + p.b.i) * 0.9) * (p.b.extra ? 1 : 1), a: p.b.extra ? mele : 1, reflet: ['#9fc8ff', 0.1 * m + 0.08 * Math.max(0, Math.sin(t * 2.3 + p.b.i * 1.9)) ** 6] }); }
    // traînées de lumière du tourbillon
    if (m > 0.03) grain(c, (g) => { for (let i = 0; i < 70; i++) { const a = brasse * (2.2 + 1.5 * hash(i, 11)) + hash(i, 12) * TAU; const rr = 0.35 + 0.65 * hash(i, 13); pixel(g, GX + Math.cos(a) * 98 * rr, GY + 8 + Math.sin(a) * 66 * rr, rgba(['#8fd0ff', '#ffd98a', '#d9a8ff'][i % 3], 0.85 * m * hash(i, 14)), i % 5 ? 1 : 2); } });
    c.restore();
    P.pose(c, 'reflets', { a: 0.55 + 0.12 * Math.sin(t * 1.1) });

    // la manivelle fait un tour complet après l'autre pendant le brassage
    const tours = clamp((loc < 0 ? 0 : loc) / (MIX * 0.92)); const am = loc < 0 ? 0 : ease.inOut(tours) * TAU * 2 + 0.25 * Math.sin((loc - MIX) * 11) * Math.exp(-Math.max(0, loc - MIX) * 5) * (loc > MIX ? 1 : 0) - 0.12 * cloche(inv(0, 0.2, loc));
    const ca = Math.cos(am); const sa = Math.sin(am);
    P.pose(c, 'bras', { px: PIVOT[0], py: PIVOT[1], ang: am }); P.pose(c, 'pommeau', { x: PIVOT[0] + BOUT[0] * ca - BOUT[1] * sa, y: PIVOT[1] + BOUT[0] * sa + BOUT[1] * ca, reflet: ['#8fe0ff', 0.25 * m] });

    // l'étoile du sommet pulse, et s'emballe pendant le tirage
    const [ex, ey] = P.centre('etoile'); const es = 1 + 0.06 * Math.sin(t * 2.4) + 0.16 * m * clig + 0.25 * choc; const ed = Math.sin(t * 1.5) * 2 - 1;
    grain(c, (g) => { halo(g, ex, ey + ed, 46, '#ffb52e', 0.3 + 0.2 * m + 0.4 * choc); rais(g, t, { x: ex, y: ey + ed, L: 70 + 50 * choc, n: 8, ouverture: TAU, base: 8, a: 0.6 + 0.8 * m + choc, couleur: '#ffb52e' }); });
    P.pose(c, 'etoile', { dy: ed, s: es, sx: 0.55 + 0.45 * Math.abs(Math.cos(t * 0.9)), reflet: ['#ffe9a0', 0.3 * m * clig + 0.4 * choc] });

    // la boule choisie descend dans la machine : une goutte de lumière, de l'arche à la goulotte
    if (descend > 0) grain(c, (g) => { const y = lerp(u(482), u(775), ease.in(descend)); const a = clamp(descend * 6); halo(g, u(710), y, 34, coul, 0.95 * a); halo(g, u(710), y, 13, '#ffffff', 0.8 * a, 'net'); for (let i = 0; i < 16; i++) pixel(g, u(710) + (hash(i, 21) - 0.5) * 16, y - 34 * hash(i, 22) * a, rgba(i % 2 ? '#ffffff' : coul, a * (1 - hash(i, 22))), i % 4 ? 1 : 2); });

    // bassin : les boules flottent ; celle du tirage arrive au seuil, brille, puis plonge parmi elles
    c.save(); decoupe(c, BORD);
    const flotte = (k, ph) => { const [x] = P.centre(k); const s = Math.sign(x - FONDB[0]); P.pose(c, k, { dy: Math.sin(t * 1.4 + ph) * 1.6 + 1 - 5 * coup * Math.sin(Math.max(0, plouf) * 13 - Math.abs(x - FONDB[0]) * 0.06), dx: s * 2.5 * coup, ang: Math.sin(t * 0.9 + ph) * 0.09 + s * 0.3 * coup, reflet: [coul, 0.3 * brille * (0.6 + 0.4 * Math.sin(t * 5)) + 0.3 * coup] }); };
    flotte('s3', BASSIN[0][1]);
    if (loc > SORT && plouf < 0.25) {
      const q = inv(SORT, POSE, loc); const fin = inv(FOND, FOND + 0.32, loc); const [px, py] = P.centre(nom); const roule = ease.out(q);
      // elle sort de l'ombre du tunnel, rebondit au seuil ; à la fin, petit saut et plongeon
      const x = lerp(SEUIL[0], FONDB[0], fin) + Math.sin(q * 5) * 3 * (1 - q); const y = (q < 1 ? lerp(u(778), SEUIL[1], roule) - 13 * Math.abs(Math.sin(q * Math.PI * 2)) * (1 - q * 0.6) : SEUIL[1] - 1.8 * brille * Math.abs(Math.sin(pose * 3))) + (FONDB[1] - SEUIL[1]) * ease.in(fin) - 24 * cloche(fin);
      const s = (q < 1 ? lerp(0.62, 1, roule) : 1 + 0.07 * brille + 0.16 * choc) * (1 - 0.3 * fin); const a = clamp(q * 5) * (1 - inv(0, 0.25, plouf)); const vif = brille * (0.75 + 0.25 * Math.sin(pose * 5));
      grain(c, (g) => { halo(g, x, y, 62 * s, coul, (0.28 + 0.12 * vif + 0.12 * choc) * a); if (brille > 0) { rais(g, t * 1.6, { x, y, L: 120 + 40 * choc, n: 13, ouverture: TAU, base: 17, a: brille * (0.8 + 0.8 * choc), couleur: coul, coeur: melange(coul, '#ffffff', 0.6) }); converge(g, t, { x, y, n: 26, rayon: [40, 90], couleurs: [coul, '#ffffff'], a: 0.5 * brille, vitesse: 0.5 }); } });
      P.pose(c, nom, { px, py, x, y, s, ang: (1 - q) * -2.6 + Math.sin(t * 1.1) * 0.07 + fin * 2, a, reflet: [melange(coul, '#ffffff', 0.45), 0.14 * choc + 0.25 * (1 - q)] });
      if (brille > 0) grain(c, (g) => { for (let i = 0; i < 6; i++) { const an = t * 1.3 + (i / 6) * TAU; scintille(g, x + Math.cos(an) * 31, y + Math.sin(an) * 13, 7 + 3 * Math.sin(t * 4 + i * 2), brille * (0.15 + 0.4 * Math.abs(Math.sin(t * 2.4 + i * 1.7))), i % 2 ? '#ffffff' : melange(coul, '#ffffff', 0.5), 0); } scintille(g, x - 7, y - 8, 8 + 16 * choc, 0.1 * vif + 0.3 * choc, '#ffffff', 0.1); });
    }
    for (const [k, ph] of BASSIN.slice(1)) flotte(k, ph);
    c.restore();

    grain(c, (g) => {
      if (pose > 0) { anneauSol(g, inv(0, 1, pose), { x: SEUIL[0], y: SEUIL[1] + 16, r: 190, aplat: 0.34, couleur: melange(coul, '#ffffff', 0.35), a: 0.75 }); gerbe(g, pose, { x: SEUIL[0], y: SEUIL[1], n: 60, angle: -Math.PI / 2, ecart: 3.6, rayon: [40, 170], couleurs: [coul, '#ffffff', '#ffd98a'], duree: 1.1, chute: 50, graine: 1 + (n % 5) }); }
      if (plouf > 0) { anneauSol(g, inv(0, 0.8, plouf), { x: FONDB[0], y: FONDB[1], r: 92, aplat: 0.3, couleur: '#8fe8ff', a: 0.9 }); gerbe(g, plouf, { x: FONDB[0], y: FONDB[1] - 4, n: 34, angle: -Math.PI / 2, ecart: 1.5, rayon: [20, 74], couleurs: ['#8fe8ff', coul, '#ffffff'], duree: 0.8, chute: 60 }); }
      // orbes des colonnes : un éclat glisse de l'une à l'autre
      [[235, 600, '#ffd98a', 0], [388, 490, '#c9a8ff', 1], [428, 716, '#9fffb0', 2], [1190, 626, '#a8e8ff', 3]].forEach(([x, y, k, i]) => { const q = Math.max(0, Math.sin(t * 1.9 - i * 1.25)) ** 8; scintille(g, u(x) - 8, u(y) - 6, 5 + 7 * q, 0.4 * q, k, 0); });
      poussiere(g, t, { x: 320, y: 330, l: 560, h: 260, n: 40, couleurs: ['#ffd98a', '#8fd8ff', '#c9a0ff'], vy: -9, a: 0.45 });
    });
    c.restore();
    flash(c, 0.12 * choc + 0.04 * bruit(t * 3, 1) * m, melange(coul, '#ffffff', 0.3));
  },
};
