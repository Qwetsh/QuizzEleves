/* LE PLAN DE L'ÎLE : la France posée à plat comme une carte, le nord au fond et la Méditerranée devant. La route la traverse d'ouest en est.
   Au fond, de la Bretagne aux Alpes : le phare et Cherbourg sous la pluie, le beffroi du Nord, Montmartre, la tour en allumettes, la Bourgogne, puis les sommets enneigés.
   Devant : Rochefort sur l'Atlantique, le Bourbonnais, le château des visiteurs, l'internat, le chantier égyptien au bord de la mer, Saint-Tropez et la villa rouge sur son cap.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const PHARE = [-19.3, -3.5, .5, 0], CHERBOURG = [-15.4, -5.9, .14, .12], BERGUES = [-10.4, -9.0, .14, .05], SACRE = [-5.8, -10.1, 1.5, 0], AMELIE = [-4.9, -5.9, .14, .05], CYRANO = [-1.6, -5.5, .14, -.06], EIFFEL = [.9, -10.0, .14, 0], VADROUILLE = [5.7, -6.7, .14, -.08],
  BELLE = [9.4, -4.8, .2, -.25], BAS = [11.6, -3.9, .3, 0], HAUT = [15.0, -6.6, 2.0, 0], INTOUCH = [17.5, -4.9, 1.5, -.35],
  ROCHEFORT = [-16.0, 5.7, .12, .1], SOUPE = [-11.3, 8.1, .12, .08], VISITEURS = [-6.2, 5.6, .12, .15], CHORISTES = [-1.0, 8.3, .12, 0], CLEOPATRE = [4.3, 7.9, .12, -.05], GUM = [-4.6, 10.7, .12, .1], TROPEZ = [14.4, 6.2, .14, -.12], MEPRIS = [17.1, 3.9, .95, Math.PI - .4], VILLA = [18.4, 4.4];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* La Méditerranée : une baie au bord de l'île, qui déborde par une échancrure */
export const BAIE = { x: 9.5, z: 10.5, rx: 3.1, rz: 1.75, y: 0, creux: 1.1 }, DEBORD = { pts: [[10.0, 11.7, 0], [10.4, 12.9, -.04], [10.9, 14.6, -.12]], largeur: 1.5, creux: .6 };
export const SENTIERS = [[[-15.4, 1.0], [-15.4, -3.5]], [[-10.6, -.3], [-10.4, -6.3]], [[-5.6, -7.0], [-5.8, -8.6]], [[.9, -1.6], [.9, -7.4]], [[5.7, 1.2], [5.6, -4.3]], [[9.3, -.2], [9.4, -3.3]], [[-16.0, 3.0], [-16.0, 3.9]], [[-11.3, 1.4], [-11.3, 5.9]], [[-6.2, -1.0], [-6.2, 3.7]], [[-1.0, .5], [-1.0, 6.0]], [[4.3, 3.3], [4.3, 5.7]], [[14.4, -.3], [14.4, 4.1]]].map(p => lisserPoints(p, 8));
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), rect = (x, z, a, b, l, p, m = .35) => (1 - lisse(l - m, l + m, Math.abs(x - a))) * (1 - lisse(p - m, p + m, Math.abs(z - b)));
/* Un sommet : profil pointu, rayons u (x) et v (z) */
const pic = (x, z, a, b, u, v) => Math.exp(-((((x - a) / u) ** 2 + ((z - b) / v) ** 2) ** .65));
export const alpes = (x, z) => lisse(7.6, 10.4, x) * (4.9 * pic(x, z, 13.8, -9.5, 3.2, 2.4) + 3.3 * pic(x, z, 18.4, -6.5, 2.2, 2.0) + 3.1 * pic(x, z, 9.6, -10.7, 2.4, 2.0)) * (1 + .12 * (fbm(x * .6 + 4, z * .6, 2) - .5));
export function relief(x, z) {
  const g2 = (a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v));
  return .06 + .26 * (fbm(x * .17 + 3, z * .17 + 8, 2) - .45) + 1.6 * g2(-5.9, -10.3, 4.2, 3.0) + alpes(x, z) + .95 * g2(19.0, 4.6, 2.6, 2.0) + .5 * g2(-19.8, -3.9, 2.0, 2.4) + .25 * g2(-18.4, 8.4, 3, 2);
}
export const PLATS = [[...PHARE, .9], [...CHERBOURG, 2.5], [...BERGUES, 2.6], [...SACRE, 1.5], [...AMELIE, 1.5], [...CYRANO, 1.5], [...EIFFEL, 2.6], [...VADROUILLE, 2.4], [...BELLE, 1.6], [...BAS, .9], [...HAUT, .8], [...INTOUCH, .9],
  [...ROCHEFORT, 2.0], [...SOUPE, 2.3], [...VISITEURS, 2.0], [...CHORISTES, 2.3], [...CLEOPATRE, 2.4], [...GUM, 1.4], [...TROPEZ, 2.2], [...VILLA, .95, 0, 2.2]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: r < 1 ? .7 : 1, reserve: false }));
export function sol(x, z, h) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), A = lisse(8, 10.5, x) * lisse(-1.5, -3.8, z),
    place = Math.max(rect(x, z, CHERBOURG[0], CHERBOURG[1] + .3, 2.3, 2.0), rect(x, z, BERGUES[0], BERGUES[1] + .6, 2.5, 2.0), rect(x, z, EIFFEL[0], EIFFEL[1] + 1.2, 2.4, 2.2), rect(x, z, AMELIE[0] - .4, AMELIE[1], 1.9, 1.3), rect(x, z, CYRANO[0], CYRANO[1], 1.5, 1.2), rond(x, z, SACRE[0], SACRE[1], 1.5, .3), rect(x, z, ROCHEFORT[0], ROCHEFORT[1], 1.9, 1.7), rect(x, z, TROPEZ[0], TROPEZ[1] - .3, 2.1, 1.6)),
    neige = A * lisse(1.15, 2.0, h), sable = Math.max(rect(x, z, CLEOPATRE[0], CLEOPATRE[1], 2.6, 2.3, .6), (1 - lisse(.0, 1.2, Math.hypot((x - BAIE.x) / BAIE.rx, (z - BAIE.z) / BAIE.rz) - 1)) * (z > 7.6 ? 1 : 0)),
    jardin = Math.max(rect(x, z, SOUPE[0] + .9, SOUPE[1] + .5, 1.5, 1.3), rect(x, z, VADROUILLE[0] - .2, VADROUILLE[1] + 1.9, 2.2, .9)), roche = Math.max(rond(x, z, 19.6, 4.9, 1.6, .8), rond(x, z, -20.2, -3.8, 1.2, .7)) * (1 - rond(x, z, VILLA[0] - .5, VILLA[1] - .2, 1.9, .3)), foret = A * lisse(.35, .9, h) * (1 - lisse(1.0, 1.5, h)), net = 1 - Math.max(place, neige, sable);
  return { neige: 2.2 * neige, dalle: 1.9 * place * (1 - neige), sable: 1.8 * sable * (1 - place), terre: (Math.max(1.3 * lisse(.6, .36, s), 1.2 * jardin) * net), roche: 1.4 * roche, foret: .8 * foret * net };
}
