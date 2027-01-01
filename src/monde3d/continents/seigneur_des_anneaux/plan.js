/* LE PLAN DE L'ÎLE : la route est le voyage de l'Anneau, dans l'ordre, d'ouest en est ; chaque étape tient une tranche de x, le décor haut derrière la route, la scène basse devant.
   Après Amon Hen, la Communauté se sépare : derrière la route, le chemin des autres (Gouffre de Helm, Isengard, Minas Tirith, Porte Noire) ; devant, celui de Frodon, Sam et Gollum
   (Marais des Morts, Ithilien, Minas Morgul, l'antre de l'araignée). Les deux chemins se rejoignent au Mordor. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, bruit, distPolyligne, lisserPoints } from '../../socle/index.js';
import { tdRelief } from './maquette.js';
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* --- derrière la route --- */
export const FETE = [-19.9, -3.1, .16, .25], CULDESAC = [-16.5, -5.0, .24, 0], BREE = [-13.3, -4.0, .2, 0], VENTEUX = [-9.7, -7.3], FONDCOMBE = [-5.6, -6.2, .14, 0], CONSEIL = [-4.0, -4.9, .2, 0],
  CARADHRAS = [-1.0, -10.6], PORTE = [1.35, -6.55, .14, 0], MIROIR = [3.5, -3.7, .22, 0], ARGO = [[5.55, -7.2, .95], [8.45, -7.2, .95]], HELM = [10.5, -7.2, .16, 0], ORTHANC = [8.55, -11.45, .1, 0],
  MINAS = [14.45, -7.75, .18, 0], PORTENOIRE = [17.75, -6.85, .14, 0], DESTIN = [19.15, -4.45], BARAD = [20.85, -2.95, .55, 0];
/* --- devant la route --- */
export const TROUS = [-18.9, 4.0, .14, 0], BLE = [-16.8, 7.3, .12, 0], MOULIN = [-13.45, 7.6, .1, 0], RACINE = [-12.4, 4.3, .1, 0], GUE = [-8.2, 4.0], DEPART = [-4.9, .75, .1, 0], PONT = [.75, 6.3], HOUSSAYE = [-3.2, 6.6, .1, 0], SORTIE = [3.3, 9.9],
  PARTH = [5.7, 7.1, .1, 0], OLIFANT = [13.5, 5.4, .12, 0], MORGUL = [15.7, 8.0, .72, 0], ANTRE = [18.2, 3.9, .12, 0];
/* Les feux d'alarme sur leurs pics, de Minas Tirith vers le Rohan (le premier sur la crête qui sépare le Rohan du Gondor) : [x, z, hauteur du pic] */
export const FEUX = [[12.25, -10.3, 1.4], [4.9, -12.3, 2.0]];
/* Les eaux (trois rivières seulement : chacune coûte cher au modelage) : la Bruinen, du gué jusqu'au bord ; l'Anduin, des rois de pierre à la route, puis jusqu'aux chutes du Rauros */
export const BRUINEN = [[-8.35, -.3, -.06], [-8.0, 1.9, -.08], [-8.45, 4.2, -.1], [-8.05, 6.6, -.12], [-8.6, 9.2, -.14], [-8.35, 11.6, -.16], [-8.6, 14.5, -.2]];
export const ANDUIN = [[6.7, -12.6, .02], [6.85, -10.2, 0], [7.0, -7.2, -.02], [7.05, -4.2, -.04], [7.0, -1.4, -.05], [7.0, .55, -.06]], ANDUIN2 = [[7.0, 3.45, -.06], [6.75, 5.8, -.08], [7.15, 8.4, -.1], [6.85, 10.9, -.12], [7.0, 14.2, -.16]];
export const RIVIERES = [{ pts: BRUINEN, largeur: 1.25, creux: .55 }, { pts: ANDUIN, largeur: 1.5, creux: .65, chute: false }, { pts: ANDUIN2, largeur: 1.6, creux: .65 }];
/* L'étang du moulin de Hobbitebourg, l'étang au pied des cascades de Fondcombe, la mare noire du Guetteur, Isengard noyée ; les Marais des Morts ont leur eau à eux */
export const ETANGC = { x: -14.8, z: 7.25, rx: .75, rz: 1.35, creux: .45 }, ETANG = { x: -6.4, z: -7.9, rx: 1.15, rz: .7, creux: .5 }, MARE = { x: 1.2, z: -4.95, rx: 1.3, rz: .62, creux: .7 }, NOYADE = { x: ORTHANC[0], z: ORTHANC[1], rx: .85, rz: .72, creux: .35 };
/* le lac-miroir Kheled-zâram, à la sortie de la Moria (eau posée à part, creusée dans le relief) */
export const KHELED = { x: 1.55, z: 11.05, rx: 1.15, rz: .62 };
export const MARAIS = { x: 10.3, z: 6.7, rx: 2.3, rz: 1.55, creux: .45 }, LACS = [ETANGC, ETANG, NOYADE]; // la mare du Guetteur et les marais sont des eaux noires posées à part (creusées dans le relief)
/* x du milieu d'une rivière à la profondeur z (interpolé entre ses points) */
export const xRiv = (L, z) => { for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; if ((z - a[1]) * (z - b[1]) <= 0) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1] || 1); } return z < L[0][1] ? L[0][0] : L.at(-1)[0]; };
/* Les buses de pierre : la Bruinen sort de sous la route, l'Anduin passe dessous : [x, z, rotation] */
export const BUSES = [[-8.35, -.55, 0], [7.0, .82, Math.PI], [7.0, 3.18, 0]];
/* Sentiers de terre : la ruelle de Cul-de-Sac, le chemin de Bree, le sentier de cendre du Mordor (devant, puis sur la montagne) */
export const SENTIERS = [[[-16.5, -3.8], [-16.9, -2.2], [-16.6, -.3]], [[-13.3, -2.6], [-13.0, -.9]], [[18.0, 2.9], [18.6, 1.6], [18.75, .2]], ].map(p => lisserPoints(p, 8));
const g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v)), rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b));
const bande = (x, a, b, m = .7) => lisse(a - m, a + m, x) * (1 - lisse(b - m, b + m, x)), arete = (x, z) => 1 - Math.abs(2 * bruit(x, z) - 1);
/* Caradhras et les Monts Brumeux, seuls (pour la neige et le sol) */
export const monts = (x, z) => 6.1 * g2(x, z, -1.0, -10.6, 4.0, 3.2) + 1.2 * g2(x, z, -1.0, -10.7, .45, .4) + 2.6 * g2(x, z, -2.9, -12.3, 2.0, 1.6) + 3.4 * g2(x, z, 1.5, -11.2, 2.4, 2.0) + 1.4 * g2(x, z, 1.4, -8.6, 1.2, 1.0);
export const mindolluin = (x, z) => 4.3 * g2(x, z, 14.6, -10.35, 3.0, 1.4) + .9 * g2(x, z, 14.9, -10.5, .35, .3);
/* La montagne du Destin (modelée à part, d'un seul tenant, voir mordor.js) : un large socle de cendre, un cône raide posé dessus (l'épaulement), une bosse de flanc à l'ouest,
   des ravines rayonnantes, un cratère ébréché dont la brèche (ENTAILLE, vers l'avant gauche) laisse déborder la lave. destinV = hauteur au-dessus du socle ; le terrain n'en garde que 80 % (il reste dessous). */
export const ENTAILLE = 2.21, sDestin = a => (1 + .1 * Math.sin(3 * a + .7) + .06 * Math.sin(5 * a + 2.1) + .035 * Math.sin(9 * a + .3)) * (1 - .22 * Math.max(0, -Math.cos(a)));
const dAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export function destinV(x, z) {
  const u = x - DESTIN[0], w = z - DESTIN[1], a = Math.atan2(w, u), p = Math.hypot(u, w) / sDestin(a);
  const breche = .55 * Math.exp(-(dAng(a, ENTAILLE) ** 2) / .1) + .25 * Math.exp(-(dAng(a, -.8) ** 2) / .06) + .1 * (.5 + .5 * Math.sin(7 * a + 1));
  let h = 1.25 * Math.max(0, 1 - p / 3.0) ** 1.5 + 1.9 * Math.max(0, 1 - Math.max(0, p - .5) / 1.6) ** 1.6 - breche * (1 - lisse(.5, 1.1, p))
    + .7 * g2(x, z, DESTIN[0] - 1.0, DESTIN[1] - .35, .5, .6) + .45 * g2(x, z, DESTIN[0] + 1.3, DESTIN[1] - .5, .4, .4) + .1 * Math.sin(11 * a + 1.7 * p) * lisse(.65, 1.2, p) * (1 - lisse(2, 2.6, p));
  if (p < .5) h -= (h - 2.2) * (1 - lisse(.16, .5, p));
  return Math.max(0, h) * lisse(.55, 1.25, Math.hypot(x - 17.0, z + 4.95)); // la petite armée de l'Ouest garde son sol
}
export const destin = (x, z) => .8 * destinV(x, z);
export function relief(x, z) {
  let h = .06 + .2 * (fbm(x * .16 + 3, z * .16 + 8, 2) - .45);
  /* la Comté : collines rondes, la Colline de Cul-de-Sac ; Bree adossée à sa colline */
  h += lisse(-12.5, -15.5, x) * .32 * (fbm(x * .3 + 7, z * .3 + 1, 2) - .4) + 1.75 * g2(x, z, -16.5, -7.2, 3.4, 2.0) + .4 * g2(x, z, -19.0, 2.9, 2.4, .45) + 1.0 * g2(x, z, -13.6, -6.6, 3.2, 1.5);
  /* le Mont Venteux : butte ronde au sommet aplati */
  { const d = Math.hypot(x - VENTEUX[0], (z - VENTEUX[1]) * 1.12); h += 2.1 * (1 - lisse(.6, 2.9, d)) + .15 * (fbm(x * 1.4, z * 1.4, 2) - .5) * lisse(2.6, 1.2, d); }
  /* Fondcombe : la vallée encaissée, deux gradins de falaise au fond */
  { const w = bande(x, -8.1, -3.6, .8), q = z + .45 * Math.sin(x * 1.3 + 1); h += w * (1.45 * lisse(-8.5, -9.1, q) + 2.3 * lisse(-10.5, -11.1, q)) + w * lisse(-8.6, -9.2, q) * .35 * (fbm(x * .9, z * .9, 2) - .35); }
  /* Caradhras, avec ses arêtes ; la paroi de la Porte de Durin au pied de la montagne */
  { const m = monts(x, z); h += m * (1 + .26 * (arete(x * .8 + 3, z * .8) - .5)) + 2.2 * lisse(-6.35, -6.95, z) * (1 - lisse(.95, 1.85, Math.abs(x - PORTE[0]))) * lisse(-10, -8.5, z); }
  /* les eaux noires : la mare du Guetteur, les Marais des Morts, le lac-miroir */
  for (const l of [MARE, MARAIS, KHELED]) h -= (l === MARAIS ? .56 : .32) * (1 - lisse(.82, 1.08, Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz)));
  /* le gouffre de Khazad-dûm, creusé devant la route */
  { const d = Math.hypot((x - PONT[0]) / 1.05, (z - PONT[1]) / 2.3); h -= 2.9 * (1 - lisse(.6, 1.0, d)); }
  /* les rives des rois de pierre ; le Gouffre de Helm entre ses deux falaises, la pente de l'aube à l'est */
  h += .9 * g2(x, z, ARGO[0][0] - .2, -7.2, .9, 3.4) + .5 * g2(x, z, ARGO[1][0] + .2, -7.2, .5, 3.4);
  /* le Gouffre : deux falaises raides qui enserrent la gorge, fermée au fond ; l'éperon de Fort-le-Cor au bout du mur ; derrière la falaise est, la crête qui sépare le Rohan du Gondor */
  { const zf = lisse(-6.35, -7.0, z) * (1 - lisse(-10.4, -11.0, z)); h += zf * (2.7 * Math.exp(-((x - HELM[0] + 1.38) ** 2) / .12) + 2.9 * Math.exp(-((x - HELM[0] - 1.32) ** 2) / .13) + .9 * Math.exp(-((x - HELM[0] - 1.8) ** 2) / .3)) * (1 + .12 * (arete(x * 1.3, z * 1.3) - .5));
    h += 2.0 * g2(x, z, HELM[0], HELM[1] - 3.0, .5, .3) + .3 * g2(x, z, HELM[0], HELM[1] - 1.6, .4, 1.2) + .75 * g2(x, z, HELM[0] - 1.18, HELM[1] + .05, .1, .12) + 1.9 * g2(x, z, 12.25, -9.6, .35, 2.2) * (1 + .2 * (arete(x, z) - .5)) + .9 * g2(x, z, 12.4, -7.0, .2, .8) * (1 + .3 * (arete(x * 1.4, z * 1.4) - .5)); }
  /* le Mindolluin derrière Minas Tirith, les pics des feux d'alarme */
  h += mindolluin(x, z); for (const [a, b, p] of FEUX) h += p * g2(x, z, a, b, .45, .35);
  /* le Mordor : les montagnes de l'Ombre et la brèche de la Porte Noire, la montagne du Destin, la butte de la tour */
  { const m = lisse(16.1, 16.9, x); if (m > 0) h += m * 2.3 * lisse(-6.4, -7.9, z) * (.55 + .7 * arete(x * .9, z * .9)) * (1 - .9 * g2(x, z, PORTENOIRE[0], PORTENOIRE[1] - 1, .8, 4)); }
  h += destin(x, z) + .5 * g2(x, z, BARAD[0], BARAD[1], .5, .5);
  /* devant : le rocher de Minas Morgul, la falaise de Cirith Ungol, la butte de l'antre ; la cendre bosselée du Mordor */
  h += .75 * g2(x, z, MORGUL[0], MORGUL[1], .9, .6) + 1.7 * g2(x, z, 17.5, 6.7, 1.1, 1.3) + 1.1 * g2(x, z, ANTRE[0] + .2, ANTRE[1] - 1.05, 1.3, .55);
  if (x > 16.5 && z > zRoute(x)) h += lisse(16.5, 18.5, x) * .3 * (fbm(x * .7 + 2, z * .7 + 9, 2) - .4);
  return tdRelief(x, z, h);
}
export const PLATS = [[...FETE, 2.0], [...CULDESAC, 1.3], [...BREE, 1.9], [...CONSEIL, 1.1], [...PORTE, .9], [...MIROIR, 1.1], [...ORTHANC, 1.05], [...MINAS, 1.4], [...PORTENOIRE, 1.4],
  [...TROUS, 1.2], [...BLE, 1.3], [...MOULIN, .9], [...RACINE, 1.3], [...DEPART, 1.3], [...OLIFANT, 1.7], [...ANTRE, .85], [ARGO[0][0], ARGO[0][1], ARGO[0][2], 0, .6], [ARGO[1][0], ARGO[1][1], ARGO[1][2], 0, .6]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
/* Le sol, d'ouest en est : herbe tendre de la Comté, boue de Bree, or d'automne de Fondcombe, roche des Monts Brumeux, or et argent de la Lórien, herbe ocre du Rohan, dalles blanches du Gondor,
   terre noire des Marais, cendre du Mordor (la « neige » de la palette : la vraie neige des sommets est posée à part) */
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), bord = 1 - .28 * lisse(.91, 1.08, Math.hypot(x / 22, z / 14)), w = x + .7 * Math.sin(z * .55 + 1), der = z < zRoute(x) - .9 ? 1 : 0;
  const mordor = Math.max(lisse(16.3, 17.5, w), .85 * rond(x, z, MORGUL[0], MORGUL[1], 1.4, .7)) * bord, roc = (.9 * lisse(.6, 2.5, monts(x, z)) + .7 * lisse(.8, 2.2, mindolluin(x, z)) + .6 * rond(x, z, PONT[0], PONT[1], 2.9, .6)) * (1 - mordor);
  const or = Math.max(.8 * rond(x, z, -5.6, -7.0, 3.0, 1.2) * (1 - lisse(1.2, 2.4, monts(x, z))), .9 * rond(x, z, 3.6, -7.2, 3.4, 1.3), .7 * rond(x, z, 3.4, 8.0, 2.6, 1.1)), rohan = bande(w, 8.6, 12.5, .5) * der * (1 - mordor), gondor = bande(w, 12.5, 16.2, .5) * der * (1 - mordor);
  const boue = Math.max(rond(x, z, BREE[0], BREE[1], 1.9, .7), rond(x, z, MARAIS.x, MARAIS.z, 2.7, .9) * .9, rond(x, z, ORTHANC[0], ORTHANC[1], 1.3, .4) * .8), dalle = Math.max(rond(x, z, MINAS[0], MINAS[1] + .9, 1.75, .5), rond(x, z, CONSEIL[0], CONSEIL[1], .95, .25), rond(x, z, MIROIR[0], MIROIR[1], .8, .2));
  return { neige: 2.6 * mordor, roche: 1.4 * roc, foret: 1.3 * or * (1 - mordor), sable: 1.1 * rohan * (1 - dalle), dalle: 1.8 * dalle * (1 - mordor), terre: (1.3 * lisse(.6, .34, s) + 1.2 * boue + .6 * rond(x, z, HELM[0], HELM[1] + 1.1, 1.5, .6) + .45 * gondor * (1 - dalle)) * (1 - .7 * mordor) };
}
