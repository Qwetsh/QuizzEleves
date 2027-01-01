// Encre cosmique — le stylo trace des runes-constellations sur le parchemin ; l'encre s'en élève en spirale et se change en cinq pièces.
// Scène peinte : le stylo est un calque qui écrit vraiment (les runes peintes apparaissent sous sa pointe), l'encre coule dans ses volutes et tourne dans le flacon.
import decor from '../../../assets/anims/encreRunique/decor.webp';
import calques from '../../../assets/anims/encreRunique/calques.webp';
import cartes from '../../../assets/anims/encreRunique/cartes.png';
import plan from '../../../assets/anims/encreRunique/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, poussiere, anneauSol } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, cloche, hash, rgba, melange } from '../kit.js';

const P = creerPeinture('encreRunique', { decor, calques, cartes, plan });
const DEBUT = 0.4; const ECRIT = 2.35; // première et dernière touches de plume
const PIECES = 2.75; // l'encre devient or
const BOUCLE = 4; const PER = 6; const REECRIT = [0.5, 3.4]; const JAILLIT = 3.7; // puis la plume repasse les runes toutes les 6 s
const VIOLET = '#8a4bff'; const BLEU = '#4a9bff'; const OR = '#ffc23a'; const CLAIR = '#f0e4ff';
const BEC = [803 / 2.25, 712 / 2.25]; // la pointe, là où le peintre l'a posée

// les traits, dans l'ordre de l'écriture (repère de la peinture) ; le dernier finit à la place peinte du stylo
const TRAITS = [
  [[590, 912], [541, 872], [553, 845], [580, 822], [610, 818], [658, 820], [622, 834], [601, 865], [615, 886], [655, 896], [700, 884], [720, 865], [658, 820], [611, 786], [640, 774], [678, 771], [722, 780], [755, 798], [795, 827], [840, 834], [893, 826], [930, 812], [955, 798], [957, 778], [948, 764], [905, 752], [850, 746], [783, 757]],
  [[745, 888], [720, 865], [795, 827]], [[658, 820], [705, 805], [755, 798], [831, 786], [901, 782], [948, 764], [985, 735], [1021, 702]],
  [[901, 782], [955, 798], [1001, 813], [1030, 790], [1043, 766], [1030, 750], [985, 735], [930, 729], [870, 711], [728, 706], [678, 771], [658, 820]],
  [[941, 852], [893, 826], [831, 786], [783, 757], [728, 706], [682, 680]], [[930, 729], [890, 745], [850, 746]], [[755, 798], [783, 757], [802, 711]],
];
// chemin complet de la pointe, échantillonné à pas constant : [x, y, levée]
const CHEMIN = (() => {
  const pts = []; let fin = null; const pas = 3;
  const va = (a, b, leve) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / pas / (leve ? 3 : 1))); for (let i = 1; i <= n; i++) pts.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), leve ? Math.sin((i / n) * Math.PI) : 0]); };
  for (const tr of TRAITS) { const l = tr.map(([x, y]) => [x / 2.25, y / 2.25]); if (fin) va(fin, l[0], true); else pts.push([...l[0], 0]); for (let i = 1; i < l.length; i++) va(l[i - 1], l[i], false); fin = l[l.length - 1]; }
  return pts;
})();
const DEPART = CHEMIN[0]; const N = CHEMIN.length - 1;
const ruban = (c, i0, i1, r) => { c.beginPath(); for (let i = Math.max(0, i0); i <= i1; i += 1) { const [x, y, l] = CHEMIN[i]; if (l < 0.02) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } } };

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: 3.9,
  dessine(c, t) {
    const tau = t < BOUCLE ? -1 : boucle(t - BOUCLE, PER); const q = tau < 0 ? inv(DEBUT, ECRIT, t) : inv(REECRIT[0], REECRIT[1], tau); const ecrit = tau < 0 ? q : 1;
    // la pointe : elle entre, écrit, se repose à sa place peinte, puis repart
    const idx = clamp(q) * N; const i0 = Math.floor(idx); const A = CHEMIN[i0]; const B = CHEMIN[Math.min(N, i0 + 1)]; let x = lerp(A[0], B[0], idx - i0); let y = lerp(A[1], B[1], idx - i0); let leve = A[2];
    if (q <= 0) { const k = tau < 0 ? ease.out(inv(0, DEBUT, t)) : ease.inOut(inv(0, REECRIT[0], tau)); const de = tau < 0 ? [DEPART[0] + 190, DEPART[1] - 250] : BEC; x = lerp(de[0], DEPART[0], k); y = lerp(de[1], DEPART[1], k); leve = tau < 0 ? 1 - k : Math.sin(k * Math.PI) * 1.4; }
    const actif = q > 0 && q < 1; const repos = q >= 1 ? clamp(tau < 0 ? Math.min((t - ECRIT) / 0.6, (BOUCLE - t) / 0.5) : Math.min((tau - REECRIT[1]) / 0.6, (PER - tau) / 0.5)) : 0;
    const px = x + (actif && leve < 0.05 ? Math.sin(t * 47) * 0.4 : 0); const py = y - leve * 16 - repos * (1.5 + 1.5 * Math.sin(t * 1.6));
    const u = tau < 0 ? t - PIECES : tau - JAILLIT; const elan = u < 0 ? cloche(inv(-0.5, 0.1, u)) * 0.5 : Math.exp(-u * 1.7) * clamp((tau < 0 ? BOUCLE - t : PER - tau) / 0.5); const feu = Math.max(0, elan); // l'encre se change en or
    const cam = { zoom: 1.04 + 0.035 * (1 - ease.inOut(inv(0, 2.6, t))) + 0.01 * Math.sin(t * 0.34), dx: Math.sin(t * 0.22) * 5, dy: Math.cos(t * 0.19) * 3 };

    const enc = 0.3 + 0.7 * ecrit; const bat = Math.sin(t * 2.1);
    P.decor(c, t, { ...cam, vie: 1, coulee: 1, periode: 1.9, tourbillon: { x: 87.5, y: 71, r: 42, angle: 1, aspire: 0.05, aplat: 0.62, incl: 0.32 },
      zones: { 1: enc + 0.1 * bat * ecrit + 0.35 * feu, 2: 1 + 0.07 * Math.sin(t * 1.3) + 0.22 * feu, 3: 0.72 + 0.22 * ecrit + 0.03 * bat + 0.25 * feu, 4: 1 + 0.1 * Math.sin(t * 0.9 + 1), 5: 1 + 0.16 * Math.sin(t * 1.7 + 2) }, frissons: { 1: 1 + feu, 2: 0.7, 4: 0.5 },
      ondes: u > 0 && u < 0.9 ? [[348, 346, 20 + 260 * u, 5 * (1 - u / 0.9)]] : [] });

    c.save(); cadrer(c, cam);
    P.pose(c, 'breloque', { px: 106, py: 217, ang: 0.13 * Math.sin(t * 1.25) });

    // les runes : la lumière peinte n'existe que là où la plume est passée
    const ouvre = tau < 0 ? inv(ECRIT, ECRIT + 0.6, t) : 1; const ar = 0.86 + 0.08 * bat + 0.3 * feu;
    if (ecrit > 0) { c.save(); if (ouvre < 1) { ruban(c, 0, i0, 8 + 90 * ouvre ** 2); c.clip(); } P.pose(c, 'runes', { a: Math.min(1, ar) }); if (ar > 1) P.pose(c, 'runes', { a: ar - 1 }); c.restore(); }
    if (actif) { c.save(); ruban(c, i0 - 70, i0, 7); c.clip(); P.pose(c, 'runes', { a: 0.55 }); c.restore(); }
    grain(c, (g) => {
      // l'encre fraîche étincelle derrière la pointe
      if (actif) for (let i = Math.max(0, i0 - 110); i < i0; i += 2) { const [rx, ry, l] = CHEMIN[i]; if (l > 0.02) continue; const v = 1 - (i0 - i) / 110; pixel(g, rx + (hash(i, 3) - 0.5) * 5, ry - (1 - v) * 16 * hash(i, 4) + 1, rgba(i % 3 ? VIOLET : CLAIR, v * 0.9), i % 4 ? 1 : 2); }
      halo(g, 350, 350, 150, '#6a35ff', 0.05 + 0.08 * ecrit + 0.14 * feu);
      poussiere(g, t, { x: 350, y: 322, l: 250, h: 120, n: 44, couleurs: [VIOLET, BLEU, CLAIR], vy: -13, a: 0.7 * ecrit, graine: 9 });
      poussiere(g, t, { x: 190, y: 296, l: 120, h: 86, n: 22, couleurs: [BLEU, CLAIR, '#ff8aff'], vy: -5, a: 0.7, graine: 15 });
      if (u > 0) anneauSol(g, u / 1, { x: 350, y: 350, r: 170, aplat: 0.36, couleur: '#c9a8ff', ep: 1.4 });
    });

    // les pièces en orbite autour du stylo : celles du fond passent derrière lui
    const or = Array.from({ length: 5 }, (_, i) => {
      const a = t - PIECES - i * 0.09; const k = ease.outBack(clamp(a / 0.9)); const th = 0.12 + i * TAU / 5 + t * 0.5 + 2.2 * (1 - clamp(a / 0.9)) ** 2; const prof = Math.sin(th); const s = (i % 4 > 1 ? 1.2 : 0.92) * (0.9 + 0.16 * prof);
      const saut = tau < 0 ? 0 : 13 * cloche(inv(JAILLIT - 0.1 + i * 0.07, JAILLIT + 0.5 + i * 0.07, tau));
      return { i, a, k, prof, s: s * clamp(a / 0.35) * (1 + saut * 0.012), x: lerp(352, 372 + Math.cos(th) * 106, k), y: lerp(348, 250 + prof * 27 + Math.cos(th) * 7, k) - saut + Math.sin(t * 1.9 + i) * 2, saut };
    }).filter((o) => o.a > 0);
    const poseOr = (o) => {
      const tour = Math.cos(t * 1.7 + o.i * 1.1); const sx = Math.sign(tour || 1) * (0.3 + 0.7 * Math.abs(tour));
      grain(c, (g) => { halo(g, o.x, o.y, 30 * o.s + 5, OR, 0.3 + 0.03 * o.saut); });
      P.pose(c, `or${o.i % 4}`, { x: o.x, y: o.y, sx: sx * o.s, sy: o.s, ang: Math.sin(t * 0.9 + o.i) * 0.16, reflet: [OR, 0.06 + 0.4 * clamp(1 - o.a / 0.7) + 0.02 * o.saut] });
      const e = Math.max(0, Math.sin(t * 1.7 + o.i * 1.1 + 0.4)) ** 14; if (e > 0.05) grain(c, (g) => scintille(g, o.x - 5 * o.s, o.y - 8 * o.s, 12 * e, e, '#fff6d0'));
    };
    or.filter((o) => o.prof < 0).forEach(poseOr);

    // le stylo
    const ang = -0.05 * leve + 0.07 * Math.sin((x - BEC[0]) * 0.016) + repos * 0.012 * Math.sin(t * 1.1);
    P.pose(c, 'plume', { px: BEC[0], py: BEC[1], x: px, y: py, ang, reflet: ['#7a4bff', 0.05 + 0.05 * (actif ? 1 : 0) + 0.12 * feu] });
    grain(c, (g) => {
      const ca = Math.cos(ang); const sa = Math.sin(ang); const pt = (dx, dy) => [px + dx * ca - dy * sa, py + dx * sa + dy * ca]; const br = actif ? 1 - 0.6 * leve : 0.5 + 0.2 * bat;
      halo(g, ...pt(28, -62), 46, '#6a35ff', 0.3 + 0.1 * br); halo(g, ...pt(5, -12), 26, VIOLET, 0.3 * br); halo(g, px, py, 13, CLAIR, 0.75 * br); scintille(g, px, py, 9 + 5 * br + 8 * feu, 0.5 * br + 0.4 * feu, CLAIR);
      const [gx, gy] = pt(112, -232); halo(g, gx, gy, 30, '#7a5bff', 0.2 + 0.12 * bat + 0.25 * feu);
      if (actif && leve < 0.1) for (let i = 0; i < 16; i++) { const v = boucle(t * (2 + hash(i, 5)) + hash(i, 6), 1); const an = -Math.PI * hash(i, 7 + Math.floor(t * 3)); pixel(g, px + Math.cos(an) * 24 * v, py + Math.sin(an) * 20 * v + 10 * v * v, rgba(i % 3 ? VIOLET : CLAIR, 1 - v), i % 3 ? 1 : 2); }
      // l'encre s'élève des runes en spirale ; en montant, elle vire à l'or
      const dense = clamp(0.28 * inv(PIECES, PIECES + 1, t) + 1.1 * feu);
      if (dense > 0.02) for (let i = 0; i < 130; i++) { const v = boucle(t * (0.5 + 0.25 * hash(i, 31)) + hash(i, 32), 1); const a = v * 8 + i * 2.4 + t * 1.2; const r = lerp(92, 42, v) * (0.75 + 0.5 * hash(i, 33)); pixel(g, 356 + Math.cos(a) * r, lerp(352, 236, v) + Math.sin(a) * r * 0.3, rgba(melange(i % 3 ? VIOLET : BLEU, i % 4 ? OR : '#fff2c0', clamp(v * 1.7 - 0.5)), dense * Math.sin(v * Math.PI)), i % 3 ? 1 : 2); }
      if (u > 0) gerbe(g, u, { x: 360, y: 262, n: 60, rayon: [30, 130], couleurs: ['#fff2c0', OR, VIOLET], duree: 1.1, chute: 26, graine: 61 });
    });
    or.filter((o) => o.prof >= 0).forEach(poseOr);
    c.restore();
    flash(c, 0.1 * (u > 0 ? Math.exp(-u * 6) : 0), '#ffdf9a');
  },
};
