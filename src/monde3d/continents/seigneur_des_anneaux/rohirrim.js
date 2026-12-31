/* LA CHARGE DES CAVALIERS DU ROHAN : en tête, le magicien blanc sur son cheval blanc ; derrière, les cavaliers aux longs cheveux blonds, casques à crête et lances, sous les bannières vertes au cheval blanc.
   Ils galopent vers l'est, vers la cité assiégée, apparaissent et s'effacent dans l'herbe dorée. Repère : centre de la plaine. */
import { PI, sin, bx, barre, monture, ecuyer, HEROS, ROHAN, phase, lisse } from './communs.js';
/* Le cheval blanc emblème, en silhouette, dans le plan xy */
export const CHEVAL = [[-.5, 0], [-.42, .22], [-.25, .32], [.18, .32], [.32, .52], [.42, .68], [.56, .64], [.46, .48], [.4, .3], [.46, .05], [.56, -.32], [.46, -.32], [.32, .02], [.05, .06], [-.22, .04], [-.32, -.32], [-.42, -.32], [-.36, -.02], [-.52, -.12]];
const banniere = (q, x, y, z, h = 1.25) => { barre(q, 'bois', '#6a4a2a', [x, y, z], [x, y + h, z], .025); q.plaque('tissu', ROHAN, [[0, 0], [.5, 0], [.46, -.3], [.5, -.6], [0, -.6]], .01, x, y + h - .02, z, { ry: PI / 2 }); q.plaque('lisse', '#f4f2ea', CHEVAL.map(([a, b]) => [a * .3 + .25, b * .3 - .3]), .012, x + .01, y + h - .02, z, { ry: PI / 2 }); };
const cavalierRohan = (i) => ({ haut: i % 2 ? ROHAN : '#6a5a3a', veste: '#8a8478', bas: '#5a4a3a', coupe: 'long', chev: ['#f2d88a', '#e0b860', '#c89a48'][i % 3], plus: (q, { T, md }) => { q.dome('metal', '#c9c2a8', .148, 0, T + .02, 0, { n: 10, sy: 1.1 }); bx(q, 'tissu', '#c8282c', .03, .1, .26, 0, T + .16, -.02); if (i % 3 !== 1) barre(q, 'bois', '#7a5a3a', [md[0], md[1] - .4, md[2] - .4], [md[0], md[1] + .45, md[2] + 1.0], .02, 4); } });
export function charge(T, R) {
  const L = [[0, 0, 'blanc'], [-1.0, -.7, 0], [-1.1, .75, 1], [-2.1, 0, 2], [-2.3, -1.3, 3], [-2.2, 1.35, 4], [-3.2, .1, 5]].map(([dx, dz, w], i) => {
    const blanc = w === 'blanc', M = monture(T, R, { ry: PI / 2 }, { c: blanc ? '#f4f4f6' : ['#7a4a30', '#3a2a24', '#a8784a', '#5a3a2a'][i % 4], crin: blanc ? '#ffffff' : '#2a1c16', selle: blanc ? null : '#5a3626', tapis: ROHAN }, q => { ecuyer(q, blanc ? { ...HEROS.blanc[1], robe: false, bas: '#f3f1ea', pieds: '#e8e4dc' } : cavalierRohan(i)); if (i === 3 || i === 6) banniere(q, .25, 1.4, -.1); });
    return { M, dx, dz, i, blanc }; });
  T.anime(t => L.forEach(({ M, dx, dz, i }) => { const x = -3.7 + 7.6 * phase(t, 11, dx / 7.6), vis = lisse(-3.5, -2.7, x) * lisse(3.7, 3.0, x); M.allure(t * 10 + i * .7, .9); M.corps.position.x = x; M.corps.position.z = dz + .15 * sin(t * .8 + i); M.corps.scale.setScalar(Math.max(.001, vis * .92)); }));
  return L;
}
