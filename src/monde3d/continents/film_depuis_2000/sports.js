/* DEUX PETITS TERRAINS AU BORD DE LA CARTE : la patinoire de « Moi, Tonya », où la patineuse en justaucorps lilas tourne en rond puis s'envole pour son triple axel devant trois juges brandissant leurs notes ;
   et le court de quartier de « La Méthode Williams », où deux sœurs en blanc, perles dans les tresses, échangent la balle pendant que leur père note son plan dans son cahier. Repères : le centre de chaque terrain. */
import { PI, TAU, sin, cos, bx, barre, perle, equipier, acteur, chiffres, NOIRS, BLANC } from './communs.js';
export function patinoire(k, T) {
  const n = T.ici(k);
  k.cyl('lisse', '#e8f6ff', 1.3, 1.32, .05, 28, 0, 0, 0, { sz: .62 }); for (let i = 0; i < 30; i++) { const a = i * TAU / 30; if (i > 21 && i < 26) continue; bx(k, 'lisse', i % 2 ? BLANC : '#f2f4f8', .3, .16, .04, 1.34 * cos(a), 0, .83 * sin(a), -a + PI / 2 + .25 * sin(2 * a)); bx(k, 'lisse', '#3a6ad0', .3, .03, .05, 1.34 * cos(a), .16, .83 * sin(a), -a + PI / 2 + .25 * sin(2 * a)); }
  bx(k, 'lisse', '#d02a3a', .02, .005, 1.1, 0, .05, 0);
  /* les trois juges et leurs notes */
  bx(k, 'bois', '#6a4a30', 1.0, .22, .26, -.2, 0, -1.15); for (let i = 0; i < 3; i++) equipier(k, -.55 + i * .35, 0, -1.4, 0, { s: .55, assis: true, haut: ['#5a5a6a', '#7a4a4a', '#4a5a7a'][i], bas: '#2a2a34', p: i + 1, ch: i * 2 + 1, coupe: i === 1 ? 'chignon' : 'court', d: 'leve', plus: (q, a) => { bx(q, 'lisse', BLANC, .2, .16, .02, a.md[0], a.md[1] + .05, a.md[2] + .02); chiffres(q, 'lisse', '#d02a3a', '6', a.md[0], a.md[1] + .07, a.md[2] + .035, .1, .012); } });
  const p = acteur(T, n, { x: 0, y: .05, z: 0, s: .66 }, { haut: '#b07ae8', bas: '#f2d8c8', p: 2, ch: 3, coupe: 'chignon', pieds: '#f4f4f4' }, 'gd');
  T.anime(t => {
    const c = t * .25 % 1, a = t * .9, saut = c > .75 ? (c - .75) / .25 : 0, h = sin(PI * saut);
    p.corps.position.set(.75 * cos(a), .05 + .45 * h, .38 * sin(a)); p.corps.rotation.y = saut ? -a + saut * 3 * TAU : -a + PI; p.corps.rotation.z = saut ? 0 : -.15;
    p.g.rotation.set(saut ? -.3 : 0, 0, saut ? -.2 : -1.2); p.d.rotation.set(saut ? -.3 : 0, 0, saut ? .2 : 1.2);
  });
}
export function tennis(k, T) {
  const n = T.ici(k);
  bx(k, 'lisse', '#4a6ab0', 2.5, .03, 1.3, 0, 0, 0); bx(k, 'lisse', '#3f8a5a', 2.1, .01, .95, 0, .03, 0);
  for (const [l, p, x, z] of [[2.1, .02, 0, .465], [2.1, .02, 0, -.465], [.02, .95, 1.04, 0], [.02, .95, -1.04, 0], [2.1, .02, 0, .36], [2.1, .02, 0, -.36], [.02, .72, .55, 0], [.02, .72, -.55, 0], [1.1, .02, 0, 0]]) bx(k, 'lisse', BLANC, l, .005, p, x, .04, z);
  for (const z of [-.56, .56]) barre(k, 'metal', '#3a3a44', [0, .03, z], [0, .3, z], .025); bx(k, 'lisse', '#2a2a30', .01, .18, 1.1, 0, .1, 0); bx(k, 'lisse', BLANC, .02, .03, 1.12, 0, .28, 0);
  /* les deux sœurs en blanc, perles dans les tresses, raquette en main */
  const S = [-1, 1].map((v, i) => acteur(T, n, { x: v * .82, y: .03, z: v * .12, ry: -v * PI / 2, s: .62 }, { haut: BLANC, bas: BLANC, robe: true, p: 4, ch: 0, coupe: 'aucun', pieds: '#f4f4f4', plus: (q, a) => { for (let j = 0; j < 9; j++) perle(q, 'lisse', j % 2 ? BLANC : ['#e8483a', '#3a8ae0'][i], .03, .11 * cos(j * .7 + 2.4), a.T - .05 - .02 * (j % 3), -.03 - .11 * sin(j * .7 + 2.4)); q.boule('lisse', '#2a1a14', .135, 0, a.T + .035, -.028, { n: 10 }); },
    main: (q, w) => { if (w > 0) { barre(q, 'lisse', NOIRS, [.05, -.38, .06], [.05, -.38, .24], .025); q.tore('lisse', '#e8e8f0', .08, .012, .05, -.38, .32, { rx: PI / 2, n: 14 }); } } }, 'd'));
  const b = T.piece(n, q => q.boule('lisse', '#d8f03a', .035, 0, 0, 0, { n: 8 }));
  equipier(k, .4, .03, .9, PI + .3, { s: .7, haut: '#3a5aa0', veste: '#2a3a6a', bas: '#3a3a44', p: 4, ch: 6, coupe: 'court', coiffe: 'casquette', cc: '#e8e0d0', tient: 'cahier' });
  T.anime(t => { const u = t * .55 % 2, a = u < 1 ? u : 2 - u, x = -.75 + 1.5 * a; b.position.set(x, .2 + .45 * sin(PI * a) * (1 - .3 * a), -.12 + .24 * a); S.forEach((s, i) => { const prox = i ? a : 1 - a; s.d.rotation.set(-.6 - 1.4 * Math.max(0, prox - .85) / .15 * (prox > .85 ? 1 : 0), 0, .4 + 1.2 * Math.max(0, prox - .85) / .15); }); });
}
