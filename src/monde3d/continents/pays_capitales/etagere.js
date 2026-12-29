/* L'ÉTAGÈRE AUX BOULES À NEIGE ET LE CHAT DU CARTOGRAPHE. Meuble de géant : deux rangs de trois boules, une capitale par boule.
   Tout en haut, le chat pousse une septième boule vers le bord ; en bas, quatre personnes courent avec un drap ; la boule tombe, rebondit, revient à sa place. Et il recommence. */
import { THREE, T, PI, TAU, sin, cos, abs, max, min, mix, lisse, hach, hasard, allege, coul, barre, perche, rev, gradins, tore, une, geo, mobile, ombre, ancre, chiffre, tour, fen, poser, corde } from './base.js';
import { globe, reykjavik, ottawa, canberra, brasilia, nairobi, oulanBator, mini, RB, SOLB } from './boules.js';
import { quidam } from './gens.js';
import { chatCorps, chatTete, chatPatte, chatQueue, chatYeux, miroir } from './betes.js';
export const E1 = .55, E2 = 3.75, E3 = 6.95, PIED = 1.34, XS = [-2.62, 0, 2.62];
export const CENTRES = [E2, E1].flatMap(y => XS.map(x => [x, y + PIED, .12]));
/* --- Le meuble --- */
export function meuble(k) {
  const b = T.bois, c = T.boisC, f = T.boisF; k.boite('bois', f, 8.5, .3, 2.5, 0, 0, 0); gradins(k, 'bois', b, [[4.3, 1.28, .3], [4.12, 1.12, .4], [4.12, 1.12, E1]]); k.boite('lisse', '#27376c', 8, E3 - .4, .1, 0, .4, -1.02); k.boite('planches', b, 8.2, E3 - .2, .1, 0, .3, -1.12);
  for (const y of [E2, E3]) { k.boite('bois', c, 8.3, .2, 2.24, 0, y - .2, 0); k.boite('bois', b, 8.36, .07, .08, 0, y - .16, 1.13); for (let i = 0; i < 27; i++) k.boule('bois', c, .06, -4 + i * .308, y - .25, 1.06, { n: 6 }); }
  for (const s of [-1, 1]) { k.boite('planches', b, .24, E3 - .5, 2.1, s * 4.02, .4, 0); k.dans(s * 4.02, 0, 1.12, 0, 1, () => { rev(k, 'bois', c, [[.17, .45], [.2, .6], [.12, .72], [.13, 1.9], [.17, 2.05], [.12, 2.2], [.13, 3.3], [.2, 3.45], [.2, 3.72]], 12); rev(k, 'bois', c, [[.2, 3.78], [.12, 3.95], [.13, 5.1], [.17, 5.25], [.12, 5.4], [.13, 6.5], [.2, 6.66], [.2, 6.78]], 12); for (let i = 0; i < 9; i++) for (const y of [.85, 2.3, 4.1, 5.5]) { const a = i / 9 * TAU * .9; k.boule('bois', f, .035, cos(a) * .125, y + i * .11, sin(a) * .125, { n: 5 }); } }); if (s > 0) { k.boule('bois', c, .22, s * 4.02, E3 + .24, 1.0, { n: 14 }); k.cyl('bois', b, .1, .16, .1, 10, s * 4.02, E3, 1.0); } }
  k.boule('bois', c, .22, -3.2, .2, 1.75, { n: 14 }); /* l'autre pomme de bois : le chat l'a déjà poussée */
  /* fond : le ciel des navigateurs, étoiles de laiton et constellations */
  const r = hasard(12), q = k.fins; let a = null; for (let i = 0; i < 46; i++) { const h = i % 2 ? E1 : E2, x = r(-3.8, 3.8), y = h + r(.2, 2.85), g = r(.018, .05); k.boule('lumineux', '#ffdf9a', g * .8, x, y, -.96, { n: 5, sz: .4 }); if (a && i % 5 && abs(a[0] - x) < 1.6 && a[2] === h) barre(q, 'lisse', '#8f86b8', [a[0], a[1], -.963], [x, y, -.963], .012, .008); a = [x, y, h]; }
  /* escabeau de géant pour les gens : une échelle et sa plate-forme */
  for (const v of [-1, 1]) perche(k, '#d9b06a', [1.31 + v * .19, 0, 1.95], [1.31 + v * .19, 4.5, 1.2], .04, .04, 'bois', 6); for (let i = 0; i < 15; i++) { const t = (i + .7) / 15.4; perche(q, '#c08f50', [1.12, 4.5 * t, 1.95 - .75 * t], [1.5, 4.5 * t, 1.95 - .75 * t], .024, .024, 'lisse', 5); }
}
export const boulesHaut = k => { XS.forEach((x, i) => k.dans(x, E2 + PIED, .12, [.12, 0, -.12][i], 1, () => globe(k, ['#7a3f30', '#5a4a6a', '#8a5a34'][i], [reykjavik, oulanBator, canberra][i]))); };
export const boulesBas = k => { XS.forEach((x, i) => k.dans(x, E1 + PIED, .12, [.12, 0, -.12][i], 1, () => globe(k, ['#8a5a34', '#7a3f30', '#5a4a6a'][i], [ottawa, nairobi, brasilia][i], i === 2 ? '#f2e6d4' : '#ffffff'))); };
/* --- Dessus du meuble : pile d'atlas, mappemonde sur pied, coussin --- */
export function dessus(k) {
  k.dans(3.05, E3, -.1, .2, 1, () => { k.boite('tissu', '#2f6f7a', 1.5, .3, 1.2); k.boite('lisse', T.parchemin, 1.42, .22, 1.22, .06, .04, .02); k.boite('tissu', '#b8432f', 1.36, .26, 1.1, -.04, .3, 0, .16); k.boite('lisse', T.parchemin, 1.28, .19, 1.12, .02, .335, .02, .16); k.boite('metal', T.laiton, .05, .262, 1.11, -.45, .3, 0, .16); });
  k.dans(3.05, E3 + .56, -.1, 0, 1, () => { rev(k, 'bois', T.boisF, [[.34, 0], [.32, .08], [.1, .14], [.06, .3]], 16); k.tore('metal', T.laiton, .66, .03, 0, 1.0, 0, { n: 30, arc: PI * 1.25, rz: -PI * .62 }); });
  /* le corps du chat, couché le long du bord, tête vers la gauche */
  const M = () => {}; k.dans(...CHAT, 0, SC, () => poser(k, 'lisse', miroir('corps', chatCorps()), {})); void M;
}
const SC = .98, CHAT = [.35, E3 - .02, -.05], TETE = [CHAT[0] - 1.14 * SC, CHAT[1] + 1.42 * SC, CHAT[2] + .34], PATTE = [CHAT[0] - .92 * SC, CHAT[1] + .3, CHAT[2] + .16], X0 = -2.75, S7 = .62, Y7 = E3 + PIED * S7, XF = -5.6;
/* Le chat : tête, patte et queue bougent ; la boule, le drap et ses porteurs aussi */
export function chat(k) {
  const g = ancre(k), tete = mobile(q => { q.dans(0, 0, 0, 0, SC, () => { poser(q, 'lisse', chatTete(), {}); chatYeux(q); }); }, { ombre: true }), patte = mobile(q => q.dans(0, 0, 0, 0, SC * 1.0, () => poser(q, 'lisse', miroir('patte', chatPatte()), {}))), queue = mobile(q => q.dans(0, 0, 0, 0, SC * 1.15, () => poser(q, 'lisse', miroir('queue', chatQueue()), {})));
  tete.position.set(...TETE); patte.position.set(...PATTE); queue.position.set(CHAT[0] + 1.5, E3 + .16, 1.36);
  const boule7 = new THREE.Group(), bm = mobile(q => q.dans(0, 0, 0, 0, S7, () => globe(q, '#7a3f30', mini)), { garder: ['metal'] }); boule7.add(bm); boule7.userData.vif = true;
  const D = { ombre: false }, drap = mobile(q => { q.add('lisse', une('pc-drap', () => nappeDrap()), '#fff6e6'); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, x = sin(a) * 1.3, z = cos(a) * 1.0; quidam(q, x, 0, z, a + PI, [{ p: 4, coif: 'afro', cv: 'noir', c: '#ffc53a', bas: '#3d5a8a' }, { p: 0, coif: 'chauve', cv: 'roux', barbe: 'courte', c: '#d8402f', bas: '#4a4f6a', ventre: 1.15 }, { p: 6, coif: 'queue', cv: 'noir', c: '#2f8f7f', bas: '#33415f' }, { p: 2, coif: 'turban', cs: '#6a4f9a', cv: 'noir', barbe: 'courte', c: '#fff6e2', bas: '#7a5a3a' }].map(o => ({ ...o, jambes: 'marche', d: [[.17, .5, .1], [.16, .72, .2]], g: [[.17, .5, .1], [.16, .72, .2]], hoche: -.42, bouche: i % 2 ? 'crie' : 'oh', yeux: 'ronds' }))[i]); } });
  function nappeDrap() { const P = [], n = 18, q = (r, a) => { const c = 1 + .06 * cos(a * 4); return [sin(a) * r * 1.16 * c, .77 - .26 * (1 - r * r) + .02 * sin(a * 9) * r, cos(a) * r * .9 * c]; }; for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, r = j / 4, s = (j + 1) / 4; P.push(...q(r, a), ...q(s, a), ...q(s, b), ...q(r, a), ...q(s, b), ...q(r, b), ...q(s, a), ...q(r, a), ...q(s, b), ...q(s, b), ...q(r, a), ...q(r, b)); } const N = []; for (let i = 0; i < P.length; i += 3) N.push(P[i] * .35, .93, P[i + 2] * .35); return geo(P, N); }
  ombre(drap, new THREE.CylinderGeometry(1.5, 1.4, .03, 8), { y: .46, sx: .5, sz: .4 }); void D;
  g.add(tete, patte, queue, boule7, drap); const DUR = 24, xb = u => X0 - .42 * lisse(.14, .19, u) - .42 * lisse(.25, .3, u) - .42 * lisse(.36, .41, u) - .3 * lisse(.53, .56, u);
  /* flocons des sept boules, une seule forme répétée */
  const n = allege() ? 12 : 22, F = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n * 7), O = new THREE.Object3D(), r = hasard(31), L = Array.from({ length: n * 7 }, (_, i) => ({ b: i / n | 0, a: r(0, TAU), v: r(.15, .5), h: r(0, 1), w: r(.03, .07), q: r(.25, .95), s: r(.013, .026) })); F.frustumCulled = false; F.userData.vif = true; F.castShadow = false; F.name = 'flocons'; g.add(F); const C7 = new THREE.Vector3();
  const maj = t => {
    const u = tour(t, DUR), chute = u > .56 && u < .625, haut = u >= .625 && u < .76; let x = xb(u), y = Y7, rz = 0;
    if (u < .56) { const bal = lisse(.41, .44, u) * (1 - lisse(.54, .56, u)); rz = bal * .1 * sin(t * 3.4); y += abs(rz) * .4; } else if (chute) { const w = (u - .56) / .065; x = mix(xb(.56), XF, lisse(-.3, .55, w)); y = mix(Y7, 1.42, w * w); rz = w * .5; } else if (haut) { const w = (u - .625) / .135; x = mix(XF, X0, lisse(.0, 1, w)); y = 1.42 + (Y7 - 1.42) * w + 4 * 2.3 * w * (1 - w); rz = .5 + (TAU - .5) * lisse(0, 1, w); } else { x = X0; const w = (u - .76) / .05; if (w < 1) y += .16 * abs(sin(w * PI)); rz = 0; }
    boule7.position.set(x, y, .5); boule7.rotation.z = rz;
    const pousse = [[.13, .19], [.24, .3], [.35, .41], [.515, .56]].reduce((s, [a, b]) => max(s, fen(u, a, b + .025, .03)), 0), leve = [[.115, .15], [.225, .26], [.335, .37], [.495, .53]].reduce((s, [a, b]) => max(s, fen(u, a, b, .012)), 0); const bout = u < .58 ? x + .72 : X0 + .85, port = max(0, PATTE[0] - bout) / 1.4; patte.scale.set(mix(.74, max(.7, port), max(pousse, .3 * lisse(.1, .14, u) * (1 - lisse(.58, .62, u)))), 1, 1); patte.rotation.set(0, -.1, -.24 * leve + .06);
    const suit = u > .4 && u < .8 ? lisse(.4, .44, u) * (1 - lisse(.78, .8, u)) : 0, joueur = fen(u, .8, .995, .03) + (1 - lisse(.09, .12, u)); tete.rotation.set(suit * (chute || haut ? mix(.55, -.25, lisse(.6, .72, u)) : .22) + .05 * sin(t * .9), mix(-.62, .1, min(1, joueur)) - .25 * suit, .07 * sin(t * .7) + .16 * fen(u, .84, .96, .03)); tete.position.y = TETE[1] + .02 * sin(t * 1.6); queue.rotation.set(.12 * sin(t * 1.1), 0, .24 * sin(t * 1.5) - .05);
    const pan = fen(u, .3, .57, .04), dx = pan * .5 * sin(t * 2.3) * (1 - lisse(.5, .55, u)), creux = fen(u, .618, .66, .012); drap.position.set(XF + dx, .05 * pan * abs(sin(t * 7)), .5); drap.scale.y = 1 - .22 * creux;
    C7.set(x, y, .5); L.forEach((f, i) => { const c = f.b < 6 ? CENTRES[f.b] : [x, y, .5], e = f.b < 6 ? 1 : S7, H = mix(.86, SOLB + .03, (f.h + t * f.w * (f.b === 6 ? 3 : 1)) % 1), R = Math.sqrt(max(0, 1 - H * H)) * f.q, a = f.a + t * f.v; O.position.set(c[0] + cos(a) * R * e, c[1] + H * e, c[2] + sin(a) * R * e); O.scale.setScalar(f.s * e); O.updateMatrix(); F.setMatrixAt(i, O.matrix); }); F.instanceMatrix.needsUpdate = true;
  }; maj(0); return { groupe: g, maj };
}
/* La mappemonde du dessus tourne ; et quelqu'un époussette, tout en haut de l'échelle */
export function plumeau(k) {
  quidam(k, 1.31, 3.5, 1.5, PI, { ombre: false, p: 1, coif: 'chignon', cv: 'gris', femme: true, c: '#8fc0a8', jupe: '#5a4a7a', ourlet: .16, tablier: null, d: 'leve', g: 'photo', tourne: -.55, bouche: 'plat' });
  const g = ancre(k, 1.12, 4.42, 1.36), m = mobile(q => { q.cyl('lisse', '#7a4a2a', .016, .016, .3, 6, 0, 0, 0); for (let i = 0; i < 12; i++) { const a = i * 2.4; q.boule('lisse', ['#e85a8a', '#ffc53a', '#5fc0e8'][i % 3], .07, cos(a) * .06, .32 + i * .018, sin(a) * .06, { n: 6, sy: 1.5 }); } }); g.add(m); return { groupe: g, maj(t) { m.rotation.set(-.5 + .1 * sin(t * 5), 0, .75 + .4 * sin(t * 5)); } };
}
