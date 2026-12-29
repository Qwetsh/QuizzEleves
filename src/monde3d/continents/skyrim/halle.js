/* LA HALLE-CARÈNE : une salle commune dont le toit est un grand navire retourné, porté par des murs de planches courbes et des étais.
   Une seconde coque, plus petite, abrite l'entrée ; une tour-lanterne la domine. Repère : centre de la halle, y = 0 sur la plate-forme. */
import { teteBois } from './clins.js';
import { THREE, PI, sin, cos, abs, max, min, N, orgues, volute, coque, brasero, flamme, flocon, barre, perche, marches, ancre, Kit, hasard, hach, mix, tronc, geo, allege } from './outils.js';
const HM = 1.55, LW = 7.6, prof = x => 1.72 * (1 - .3 * (abs(x) / (LW / 2)) ** 2.4);
/* Plate-forme de basalte : deux terrasses en orgues, comme les falaises de l'île */
export function terrasses(k) {
  const P = [], r = hasard(5); for (let i = 0; i < 46; i++) { const a = -.12 * PI + 1.24 * PI * i / 45, c = cos(a), s = sin(a); if (s > .6 && abs(c) < .3) continue; for (let j = 0; j < 2; j++) P.push([c * (5.95 + .42 * j) + r(-.08, .08), s * (3.5 + .42 * j) + r(-.08, .08), -.02 - j * r(.25, 1.1) + (j ? 0 : r(-.05, .16)), -2.5, r(.27, .37)]); }
  for (let i = 0; i < 26; i++) { const a = PI * (.02 + .96 * i / 25), c = cos(a), s = sin(a); if (abs(c) < .38 && s > 0) continue; P.push([c * (3.5 + r(-.08, .1)), 4.3 + s * 2.65 + r(-.08, .08), -1.2 - r(0, .5) * (i % 3 ? 1 : 0), -2.5, r(.25, .35)]); }
  orgues(k, P, { neige: .5, graine: 8 });
}
/* Escalier : douze marches jusqu'au parvis, puis quatre vers la route ; limons de pierre et bornes sculptées */
export function escalier(k) {
  marches(k, 'pierre', N.granit, 2.3, 1.2, 2.0, 8, .5);
  for (const v of [-1, 1]) { for (let i = 0; i < 5; i++) k.boite('pierre', N.granit2, .34, 1.35 - .26 * i, .46, v * 1.34, -.95 - 0 * i, .1 + i * .42); }
}
export function parvis(k) {
  for (const v of [-1, 1]) { k.dans(v * 2.15, 0, .15, 0, 1, () => { k.cyl('pierre', N.granit2, .5, .56, .28, 8); k.cyl('pierre', N.granit, .42, .46, .14, 8, 0, .28, 0); }); brasero(k, v * 2.15, .42, .15, .95); }
  k.dans(0, 0, 1.75, 0, 1, () => marches(k, 'pierre', N.granit, 2.2, 1.0, 1.5, 6, .3));
  for (const v of [-1, 1]) { k.boite('pierre', N.granit2, .4, .75, .4, v * 1.35, -.35, 1.85); borne(k, v * 1.35, .4, 1.85); k.boite('pierre', N.granit2, .4, .75, .4, v * 1.35, -.95, 3.15); borne(k, v * 1.35, -.2, 3.15); }
}
/* Borne de bois : une spirale de fougère, le motif de la halle */
const borne = (k, x, y, z) => { k.cyl('bois', N.boisR, .12, .15, .34, 8, x, y, z); volute(k, N.boisR, x, y + .42, z, .17, x < 0 ? -1 : 1, { r: .055, tours: 1.2, monte: .9 }); };
/* Murs courbes : poteaux, panneaux de planches, fenêtres chaudes, étais inclinés */
export function murs(k) {
  const n = 12, X = i => -LW / 2 + LW * i / n; k.varie = .08;
  for (const v of [1, -1]) for (let i = 0; i < n; i++) {
    const x0 = X(i), x1 = X(i + 1), z0 = v * prof(x0), z1 = v * prof(x1), xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, l = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), porte = v > 0 && abs(xm) < 1.4;
    k.pousse(xm, 0, zm, ry + (v < 0 ? PI : 0)); k.boite('pierre', N.granit2, l + .1, .34, .34, 0, -.04, 0); k.boite('planches', i % 2 ? N.bois : '#87583a', l, HM - .25, .14, 0, .25, 0);
    if (!porte) { k.boite('bois', N.boisF, l, .1, .2, 0, .3, .02); if (i % 2 === (v > 0 ? 0 : 1) || i === 5) fenetre(k, 0, .62, .07); else for (const e of [-1, 1]) barre(k, 'bois', N.boisR, [e * l * .42, .42, .09], [-e * l * .42, 1.3, .09], .06); } k.tire();
  }
  for (const v of [1, -1]) for (let i = 0; i <= n; i++) { const x = X(i), z = v * prof(x); if (v > 0 && abs(x) < 1.2) continue; k.cyl('bois', N.boisR, .1, .12, HM + .2, 8, x, 0, z + v * .06); k.cyl('metal', N.bronze, .125, .125, .06, 8, x, 1.16, z + v * .06); if (i % 2 === 0 && i > 0 && i < n) { barre(k, 'bois', N.boisF, [x, .06, z + v * .8], [x, 1.35, z + v * .12], .11); k.boite('pierre', N.granit, .26, .14, .3, x, -.04, z + v * .82); } }
  for (const v of [-1, 1]) { const x = v * LW / 2, d = prof(x); k.boite('planches', N.bois, .14, HM + .5, 2 * d, x, .1, 0); k.boite('pierre', N.granit2, .3, .34, 2 * d + .2, x, -.04, 0); for (const z of [-.7, 0, .7]) k.cyl('bois', N.boisR, .07, .08, HM + .55, 7, x + v * .09, 0, z); }
}
function fenetre(k, x, y, z) { k.dans(x, y, z, 0, 1, () => { const e = k.eclat; k.eclat = 1.35; k.plaque('lumineux', '#ffb347', [[-.15, 0], [.15, 0], [.15, .34], [0, .52], [-.15, .34]], .03, 0, 0, .01); k.eclat = e; for (const v of [-1, 1]) { barre(k, 'bois', N.boisF, [v * .17, -.03, .04], [v * .17, .36, .04], .055); barre(k, 'bois', N.boisF, [v * .18, .34, .04], [0, .57, .04], .055); } k.boite('bois', N.boisF, .42, .05, .1, 0, -.05, .04); k.boite('bois', N.boisF, .025, .5, .03, 0, 0, .035); k.boite('bois', N.boisF, .3, .025, .03, 0, .2, .035); }); }
/* Le grand toit : la coque principale, ses volutes de proue et de poupe */
export function toit(k) {
  k.dans(0, HM - .02, 0, 0, 1, () => { const o = coque(k, { L: 11.2, W: 2.6, H: 2.75, rel: .42, clins: 13, nu: 44, neige: .42, graine: 3, ep: .06, bout: 2.7 });
    for (const v of [-1, 1]) { const p = o.faite(v); teteBois(k, p[0] + v * .02, p[1] + .42, 0, v > 0 ? 0 : PI, 1.2); }
    for (const v of [-1, 1]) for (let i = 0; i < 9; i++) { const u = -.8 + i * .2, [x, y, z] = o.rive(u, 0, v); if (v > 0 && abs(x) < 1.7) continue; k.boite('bois', N.boisR, .11, .11, .5, x, y - .06, z - v * .1); k.boule('metal', N.bronze, .06, x, y, z + v * .17, { n: 7 }); } });
}
/* La coque du porche, perpendiculaire, et la grande porte sculptée */
export function porche(k) {
  k.dans(0, HM - .15, 1.55, -PI / 2, 1, () => { const o = coque(k, { L: 4.6, W: 1.75, H: 2.05, rel: .5, clins: 10, nu: 26, neige: .4, graine: 6, bout: 3 }), p = o.faite(1); teteBois(k, p[0] - .02, p[1] + .2, 0, 0, .56); });
  k.dans(0, 0, 2.62, 0, 1, () => {
    k.boite('pierre', N.granit, 3.0, .12, 1.3, 0, -.05, .2); for (const v of [-1, 1]) for (const [x, z] of [[.78, .55], [1.28, .2]]) poteau(k, v * x, .06, z, 1.62);
    k.boite('planches', N.bois, 2.5, 1.55, .12, 0, .05, -.35); k.plaque('planches', N.bois, [[-1.2, 0], [1.2, 0], [.75, .75], [0, 1.35]].map(p => p), .1, 0, 1.55, -.33); k.boite('bois', N.boisR, 2.7, .14, .2, 0, 1.55, -.25);
    k.dans(0, .07, -.27, 0, 1, () => { const A = Array.from({ length: 11 }, (_, i) => { const a = PI * i / 10; return [cos(a) * .52, .8 + sin(a) * .5]; }); k.plaque('bois', '#a35a32', [[.52, 0], ...A, [-.52, 0]], .08, 0, 0, .02); k.boite('bois', N.boisF, .03, 1.28, .03, 0, 0, .07);
      for (const v of [-1, 1]) { entrelacs(k, v * .27, .12, .075, .13, 1.0); k.tore('metal', N.or, .055, .014, v * .09, .62, .085, { n: 12 }); for (const y of [.22, .85]) k.boite('metal', N.bronze, .42, .05, .02, v * .29, y, .07); }
      const B = Array.from({ length: 17 }, (_, i) => { const a = PI * i / 16; return [cos(a) * .64, .8 + sin(a) * .62, .06]; }); k.tube('bois', N.boisF, [[.64, 0, .06], [.64, .5, .06], ...B, [-.64, .5, .06], [-.64, 0, .06]], .075, 40, 7); });
    k.dans(0, 1.98, -.27, 0, 1, () => { k.cyl('bois', N.boisF, .4, .4, .06, 20, 0, -.03, .02, { rx: PI / 2 }); flocon(k, 'metal', N.or, .32, 0, 0, .07, .03); k.tore('metal', N.bronze, .4, .035, 0, 0, .05, { n: 24 }); });
    for (const v of [-1, 1]) { const e = k.eclat; k.eclat = 1.5; k.boite('metal', '#3f4350', .03, .03, .22, v * 1.02, 1.32, .72); k.cyl('metal', '#3f4350', .09, .07, .03, 6, v * 1.02, 1.24, .8); k.cyl('lumineux', '#ffb04a', .06, .05, .16, 6, v * 1.02, 1.07, .8); k.cone('metal', '#3f4350', .1, .09, 6, v * 1.02, 1.26, .8); k.cyl('metal', '#3f4350', .07, .07, .02, 6, v * 1.02, 1.05, .8); k.eclat = e; }
  });
}
const poteau = (k, x, y, z, h) => { k.cyl('pierre', N.granit2, .17, .2, .14, 8, x, y - .02, z); k.cyl('bois', N.boisR, .11, .13, h, 10, x, y + .1, z); for (const q of [.16, .5, .84]) { k.tore('bois', N.boisF, .125, .026, x, y + .1 + h * q, z, { rx: PI / 2, n: 12 }); } for (let i = 0; i < 14; i++) { const a = i * .9, t = i / 14; k.boule('metal', N.bronze, .022, x + sin(a) * .125, y + .2 + h * (.2 + .58 * t), z + cos(a) * .125, { n: 4 }); } k.boite('bois', N.boisF, .32, .12, .32, x, y + h + .06, z); };
/* Entrelacs : deux rubans qui se croisent en tresse, sans aucune figure */
function entrelacs(k, x, y, z, a, h) { for (const v of [-1, 1]) k.tube('metal', v > 0 ? N.or : N.bronze, Array.from({ length: 17 }, (_, i) => { const t = i / 16, q = t * PI * 3; return [x + v * sin(q) * a * .8, y + t * h * min(1, .98), z + v * cos(q) * .012]; }), .013, 34, 5); }
/* Tour-lanterne : une charpente ajourée, des vitres chaudes, une petite coque ; sa girouette tourne à part */
export function lanterne(k) {
  k.dans(0, HM + 2.15, 0, 0, 1, () => {
    k.boite('planches', N.bois, 1.9, .8, 1.7, 0, -.35, 0); k.boite('bois', N.boisF, 2.1, .12, 1.9, 0, .42, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('bois', N.boisR, .16, 1.5, .16, a * .82, .5, b * .72);
    for (let f = 0; f < 4; f++) k.dans(0, 0, 0, f * PI / 2, 1, () => { const d = f % 2 ? .82 : .72, l = f % 2 ? 1.3 : 1.5, e = k.eclat; k.eclat = 1.2; k.boite('lumineux', '#ffb850', l - .1, .8, .03, 0, .75, d - .04); k.eclat = e; k.boite('planches', '#87583a', l, .26, .1, 0, .52, d); k.boite('bois', N.boisR, l + .1, .12, .12, 0, 1.52, d); for (let i = 0; i < 4; i++) k.boite('bois', N.boisF, .055, .82, .06, -l / 2 + l * (i + .5) / 4 - .0, .76, d); k.boite('bois', N.boisF, l, .045, .06, 0, 1.14, d); });
    k.dans(0, 1.6, 0, 0, 1, () => { const o = coque(k, { L: 3.9, W: 1.32, H: 1.25, rel: .55, clins: 8, nu: 22, neige: .5, graine: 9, bout: 3 }); for (const v of [-1, 1]) { const p = o.faite(v); teteBois(k, p[0], p[1] + .22, 0, v > 0 ? 0 : PI, .62); } k.cyl('metal', N.bronze, .025, .035, 1.1, 7, 0, 1.2, 0); k.boule('metal', N.or, .07, 0, 1.55, 0, { n: 9 }); });
  });
}
/* Girouette de navire : quart de bronze ajouré, franges qui pendent (modèle scandinave réel) */
export function girouette(k) {
  const g = ancre(k, 0, HM + 2.15 + 1.6 + 1.98, 0), q = new Kit(3); q.plaque('metal', N.or, [[0, 0], [0, .52], [.78, .56], [.7, .3], [.45, .1], [.2, .01]], .025, .03, 0, 0, { trous: [[[.1, .14], [.1, .42], [.36, .43], [.32, .22]], [[.42, .24], [.44, .44], [.64, .45], [.58, .32]]] }); for (let i = 0; i < 5; i++) q.boite('metal', N.bronze, .03, .16, .015, .16 + i * .13, -.12 + i * .055, 0); q.cyl('metal', N.bronze, .03, .03, .62, 7, .02, -.02, 0); g.add(q.groupe()); g.userData.vif = true; return { groupe: g, maj: t => { g.rotation.y = .5 * sin(t * .23) + .22 * sin(t * .71 + 1); } };
}
/* Tentures : sarcelle à flocon d'or, talon ocre, posées contre le mur de part et d'autre du porche */
export function tentures(k, V) { for (const [x, i] of [[-3.1, 0], [-2.15, 1], [2.15, 2], [3.1, 3]]) { const z = prof(x) + .34; k.cyl('bois', N.boisF, .035, .035, .62, 6, x, 1.42, z, { rz: PI / 2, y: 0 }); V.pose(k, (u, v) => [x + (v - .5) * .5, 1.62 - u * 1.18 - (u > .99 ? .1 * (1 - abs(v - .5) * 2) : 0), z + .03], 8, 4, (u, v) => u > .82 ? N.ocre : abs(v - .5) > .4 ? N.or : i % 2 ? '#2a5f9a' : N.sarcelle, u => u * .5, i * 1.3); flocon(k, 'metal', N.or, .15, x, 1.16, z + .05, .012); } }
