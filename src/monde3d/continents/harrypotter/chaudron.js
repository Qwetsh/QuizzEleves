/* LE GRAND CHAUDRON (second repère) : la soupe de l'école mijote dans un chaudron de cuivre haut comme une maison. Trois marmitons poussent la cuillère, un quatrième s'est endormi dessus.
   La mousse déborde, on s'y baigne ; une grosse bulle emporte un apprenti, éclate, et il redescend sous son parapluie. Repère : y = 0 au sol, axe du chaudron en 0. */
import { THREE, PI, TAU, sin, cos, abs, max, min, mix, lisse, borne, hasard, coul, allege, M, rev, barre, perche, tronc, anneauF, mobile, sous, garde, lanterne } from './base.js';
import { mat } from '../../socle/index.js';
import { mage, livre, CLUBS } from './gens.js';
import { roc } from './ecole.js';
export const BORD = 4.55, RB = 2.35;
const MOUSSE = ['#e6cbff', '#d3aefc', '#f6e6ff', '#c79af4'];
export function foyer(k) {
  const r = hasard(5); for (let i = 0; i < 15; i++) { const a = i / 15 * TAU; roc(k, ['#a79a94', '#8f8590'][i % 2], r(.36, .5), sin(a) * 2.35, .12, cos(a) * 2.35, i, {}); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; k.cyl('ecorce', ['#6b4630', '#7d553a'][i % 2], .13, .15, 2.0, 7, sin(a) * .85, .0, cos(a) * .85, { rz: cos(a + PI / 2) * -.0, rx: 1.15 * cos(a), ry: 0 }); }
  const e = k.eclat; k.eclat = 1.35; for (let i = 0; i < 17; i++) { const a = i * 2.4, q = .35 + 1.15 * Math.sqrt(i / 17), h = r(.55, 1.05); k.cone('lumineux', i % 3 ? '#4fe0c0' : '#a4ffd8', r(.16, .28), h, 6, sin(a) * q, .1, cos(a) * q, { rx: r(-.15, .15), rz: r(-.15, .15) }); } k.eclat = e;
}
export function marmite(k) {
  rev(k, 'metal', M.cuivre, [[.2, .98], [1.3, 1.08], [2.1, 1.5], [2.55, 2.25], [2.66, 2.95], [2.52, 3.65], [2.25, 4.15], [2.2, 4.3], [2.42, 4.46], [2.46, 4.56], [2.36, 4.64], [2.12, 4.6], [2.08, 4.2]], 44);
  for (const y of [2.1, 3.75]) { const R = y < 3 ? 2.5 : 2.5; k.tore('metal', M.cuivre2, R, .06, 0, y, 0, { rx: PI / 2, n: 44 }); } for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; k.boule('metal', '#ffb27a', .055, sin(a) * 2.56, 3.55, cos(a) * 2.56, { n: 6 }); }
  for (const a of [.55, PI - .55, -PI / 2]) { tronc(k, M.cuivre2, [[sin(a) * 1.95, 1.75, cos(a) * 1.95], [sin(a) * 2.75, 1.35, cos(a) * 2.75], [sin(a) * 2.55, .6, cos(a) * 2.55], [sin(a) * 2.75, .12, cos(a) * 2.75]], .3, .17, { n: 10, cotes: 9, matiere: 'metal' }); for (const v of [-.22, 0, .22]) k.boule('metal', M.cuivre2, .14, sin(a + v * .5) * 2.95, .1, cos(a + v * .5) * 2.95, { n: 7 }); }
  for (const v of [-1, 1]) { k.boule('metal', M.or, .16, v * 2.62, 3.3, 0, { n: 9 }); k.tore('metal', M.or, .42, .065, v * 2.75, 2.92, 0, { ry: PI / 2, n: 22 }); }
  /* une grosse pièce rivetée sur la panse : il a déjà débordé */ k.dans(sin(-.35) * 2.6, 2.7, cos(-.35) * 2.6, -.35, 1, () => { k.boite('metal', '#e9a06a', .75, .6, .07, 0, -.3, .0, 0, -.05, .12); for (const x of [-1, 1]) for (const y of [-1, 1]) k.boule('metal', M.or, .035, x * .3, y * .22, .05, { n: 5 }); });
  k.cyl('lisse', '#b98bf0', 2.12, 2.12, .05, 34, 0, 4.42, 0);
}
/* La mousse : au bord, en coulées, et le bassin où l'on se baigne */
export function mousse(k) {
  const r = hasard(21), b = (x, y, z, q) => k.boule('lisse', MOUSSE[(r() * 4) | 0], q, x, y, z, { n: q > .2 ? 11 : 8 }); for (let i = 0; i < 40; i++) { const a = i * 2.4, q = 1.0 + 1.0 * Math.sqrt(r()); b(sin(a) * q, 4.45 + r(0, .16), cos(a) * q, r(.14, .32)); }
  for (const [a, L] of [[-.12, 3.7], [.45, 2.2], [-1.05, 1.7], [1.4, 1.2]]) for (let i = 0; i < L * 6.5; i++) { const u = i / (L * 6.5), y = 4.62 - u * L, R = y > 4.3 ? 2.42 : y > 2.95 ? mix(2.72, 2.32, (y - 2.95) / 1.35) : mix(1.95, 2.72, borne((y - 1.4) / 1.55)); const w = .2 * (1 - .4 * u); b(sin(a + r(-w, w) * .55) * (R + .06), y, cos(a + r(-w, w) * .55) * (R + .06), r(.13, .24) * (1.15 - .4 * u)); }
  for (let i = 0; i < 46; i++) { const a = r(0, TAU), q = Math.sqrt(r()); b(-.35 + sin(a) * q * 1.35, .1 + .16 * (1 - q), 3.35 + cos(a) * q * .75, r(.15, .27)); }
}
export function baigneurs(k) { // deux apprentis dans la mousse, un canard, et la serviette du troisième
  for (const [x, z, o] of [[-.95, 3.25, { ch: 2, coif: 'chignon', p: 0, mine: 'rit', regard: .4 }], [.15, 3.2, { ch: 3, coif: 'boucles', p: 2, mine: 'sourire', regard: -.5 }]]) mage(k, x, -.12, z, 0, { s: 1.05, c: '#8fd0dc', c2: '#fff', d: 'haut', g: 'tend', jambes: 'assis', ...o });
  k.pousse(-.4, .42, 3.85, .5); k.boule('lisse', '#ffd23a', .13, 0, 0, 0, { n: 10, sz: 1.25, sy: .85 }); k.boule('lisse', '#ffd23a', .09, 0, .14, .1, { n: 9 }); k.cone('lisse', '#f08a2a', .035, .08, 5, 0, .1, .2, { rx: PI / 2 }); k.cone('lisse', '#ffd23a', .06, .12, 5, 0, .0, -.18, { rx: -1.9 }); for (const v of [-1, 1]) k.boule('lisse', '#221a22', .014, v * .04, .16, .175, { n: 4 }); k.tire();
  k.dans(1.55, 0, 3.55, -.7, 1, () => { mage(k, 0, 0, 0, 0, { s: 1.05, c: '#f6efe2', c2: '#ef8fb4', chap: ['bonnet', '#ef8fb4', '#fff'], p: 4, ch: 1, d: 'hanche', g: 'lit', mine: 'oh', chaussettes: ['#f2c3a0', '#f2c3a0'], porte: q => { q.boite('tissu', '#ef8fb4', .3, .06, .2, .03, 0, .06); q.boite('tissu', '#fff', .28, .05, .18, .03, .06, .06); } }); });
}
/* L'échafaudage : un chemin de ronde de planches au ras du bord, l'échelle, le livre de recettes et le chef perplexe */
export function chemin(k) {
  const n = 18; for (let i = 0; i < n; i++) { const a = i / n * TAU; k.boite('planches', i % 2 ? M.boisC : '#c89562', 1.12, .07, .85, sin(a) * 3.02, 4.12, cos(a) * 3.02, a); if (i % 2 === 0) { const b = a; perche(k, M.boisF, [sin(b) * 3.35, i % 6 === 0 ? 0 : 4.15, cos(b) * 3.35], [sin(b) * 3.35, 4.62, cos(b) * 3.35], .05, .045, 'bois', 6); if (i % 6) barre(k, 'bois', M.boisF, [sin(b) * 3.3, 4.1, cos(b) * 3.3], [sin(b) * 2.68, 3.35, cos(b) * 2.68], .07); } }
  for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; if (i === 15) continue; perche(k, M.bois, [sin(a) * 3.35, 4.6, cos(a) * 3.35], [sin(b) * 3.35, 4.6, cos(b) * 3.35], .03, .03, 'bois', 5); }
  k.pousse(sin(-1.05) * 3.45, 0, cos(-1.05) * 3.45, -1.05); for (const v of [-1, 1]) perche(k, M.boisF, [v * .2, 0, .75], [v * .2, 4.75, .02], .035, .035, 'bois', 6); for (let i = 0; i < 13; i++) { const u = (i + .6) / 13.5; k.cyl('bois', M.boisC, .022, .022, .4, 5, 0, u * 4.75 - .2, .75 - .73 * u, { rz: PI / 2 }); } k.tire();
  k.dans(-2.55, 0, 3.1, .45, 1, () => { k.cyl('bois', M.bois, .05, .07, .62, 8, 0, 0, 0); k.boite('bois', M.boisF, .62, .05, .42, 0, .6, 0, 0, .5); for (const v of [-1, 1]) k.boite('lisse', '#fff3d6', .3, .05, .38, v * .155, .65, 0, 0, .5, -v * .07); k.boule('lisse', '#d0483a', .05, -.15, .74, .02, { n: 7, sy: .5 }); k.cone('lisse', '#4a9a4f', .05, .1, 5, .16, .7, .03); });
  k.dans(-2.95, 0, 2.35, .75, 1, () => mage(k, 0, 0, 0, 0, { s: 1.2, prof: true, c: '#fbf4e6', c2: M.cuivre, tablier: M.rouge, chap: ['toque', '#ffffff', M.rouge], barbe: 'ronde', ch: 2, p: 0, d: 'tete', g: 'hanche', mine: 'fache', hoche: .25 }));
}
/* La cuillère et ses marmitons tournent d'un bloc sur le chemin de ronde */
export function cuillere(k) {
  const g = sous(null, ...k.monde(0, 0, 0)), o = mobile(q => { q.penche(.35, 4.2, 0, 0, 0, -.42, () => { q.cyl('bois', M.boisC, .1, .13, 4.4, 9, 0, -.6, 0); q.boule('bois', M.boisC, .22, 0, 3.8, 0, { n: 9 }); }); barre(q, 'bois', M.boisF, [-3.2, 5.0, 0], [3.2, 5.0, 0], .1); q.cyl('metal', M.or, .2, .2, .22, 10, .62, 4.9, 0);
    const po = { d: 'pousse', g: 'pousse', jambes: 'marche', penche: .28, s: 1.05 }; mage(q, -2.95, 4.2, .42, PI, { ...po, c: '#fbf4e6', c2: M.sarcelle, chap: ['toque', '#fff', M.sarcelle], ch: 0, p: 3, mine: 'fache' }); mage(q, 2.95, 4.2, -.42, 0, { ...po, c: '#fbf4e6', c2: M.rouge, chap: ['toque', '#fff', M.rouge], ch: 4, coif: 'nattes', mine: 'oh' }); mage(q, 2.35, 5.24, .02, .3, { c: '#fbf4e6', c2: M.violet, chap: ['bonnet', M.violet, '#ffe7a8'], ch: 1, p: 1, jambes: 'assis', mine: 'dort', hoche: .3, roule: .3, penche: .1, d: 'bas', g: 'bas', s: 1 }); });
  g.add(o); return { groupe: g, maj(t) { o.rotation.y = t * .16; o.position.y = .012 * sin(t * 2.2); } };
}
/* Les bulles : une nuée de petites, et la grosse avec son passager (22 s) */
export function bulles(k, V0 = [0, 0, 0]) {
  const g = sous(null, ...k.monde(0, 0, 0)), n = allege() ? 9 : 16, r = hasard(4), geo = garde('hp-bulle', () => { const s = new THREE.SphereGeometry(1, 14, 10), c = new Float32Array(s.attributes.position.count * 3), a = coul('#e9c8ff'), b = coul('#a8f0ff'), t = new THREE.Color(); for (let i = 0; i < c.length / 3; i++) { t.copy(a).lerp(b, .5 + .5 * s.attributes.position.getY(i)); c.set([t.r, t.g, t.b], i * 3); } s.setAttribute('color', new THREE.BufferAttribute(c, 3)); return s; });
  const I = new THREE.InstancedMesh(geo, mat('verre'), n), B = Array.from({ length: n }, () => ({ a: r(0, TAU), q: r(.2, 1.6), s: r(.09, .3), v: r(.09, .16), p: r() })), O = new THREE.Object3D(); I.frustumCulled = false; I.userData.vif = true; g.add(I);
  const bulle = new THREE.Mesh(geo, mat('verre')); const eleve = mobile(q => mage(q, 0, -.45, 0, 0, { s: 1.05, c: '#3d5a8a', echarpe: CLUBS[4], coif: 'pics', ch: 2, jambes: 'pendu', d: 'joues', g: 'joues', mine: 'oh' }), { ombre: false }), para = mobile(q => { q.cyl('bois', M.boisF, .018, .018, 1.0, 5, .2, -.1, .02); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rev(q, 'tissu', i % 2 ? M.rouge : '#fff0d6', [[.62, .78], [.45, .95], [0, 1.06]], 2, .2, 0, .02, { a0: a, a1: a + TAU / 8, plat: true }); rev(q, 'tissu', M.cuivre2, [[0, 1.04], [.44, .93], [.61, .77]], 2, .2, 0, .02, { a0: a, a1: a + TAU / 8, plat: true }); } }, { ombre: false }), pass = sous(g, 0, 0, 0, eleve, para, bulle); bulle.userData.vif = true;
  return { groupe: g, maj(t) { B.forEach((b, i) => { const u = (t * b.v + b.p) % 1, x = sin(b.a + u * 2) * (b.q + .5 * u), z = cos(b.a + u * 2) * (b.q + .5 * u), s = b.s * lisse(0, .12, u) * (u > .97 ? 1.25 : 1); O.position.set(x + .2 * sin(t + i), 4.55 + 4.2 * u, z); O.scale.setScalar(s); O.updateMatrix(); I.setMatrixAt(i, O.matrix); }); I.instanceMatrix.needsUpdate = true;
    const c = t % 22, haut = 9.0; let y, x = .9 * sin(c * .5), s = 0; if (c < 11) { y = mix(4.5, haut, (c / 11) ** 1.15); s = .92 * lisse(0, 1.6, c); } else if (c < 11.12) { y = haut; s = 1.15; } else { y = mix(haut, 4.35, lisse(11.1, 20, c) * .35 + .65 * borne((c - 11.1) / 9)); x = .9 * sin(5.5) * (1 - borne((c - 11) / 9)); }
    pass.visible = c < 20.2; pass.position.set(x, y, .7); bulle.visible = c < 11.12; bulle.scale.setScalar(s * (1 + .02 * sin(t * 5))); eleve.scale.setScalar(c < 1.2 ? max(.01, lisse(.2, 1.2, c)) : 1); para.visible = c > 11.5; para.scale.setScalar(max(.01, lisse(11.5, 12.1, c))); eleve.rotation.set(c < 11 ? .25 * sin(t * .9) : 0, c < 11 ? t * .5 : 0, c < 11 ? .3 * sin(t * .7) : .16 * sin(t * 1.8)); para.rotation.z = eleve.rotation.z; } };
}
