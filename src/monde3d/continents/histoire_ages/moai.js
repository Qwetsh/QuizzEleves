/* LE GÉANT QUI MARCHE (Rapa Nui). « Les moaï sont venus à pied », dit la tradition ; les archéologues ont essayé, et ça marche : deux équipes tirent chacune leur corde, la statue se dandine d'un bord sur l'autre et avance toute seule. La cheffe de chœur donne le rythme. */
import { THREE, H, PI, sin, cos, abs, max, rev, tore, mobile, vif } from './base.js';
import { acteur, F, M, pose } from './gens.js';
const PIERRE = '#c4ae9e', FONCE = '#8f7a72', SURF = [.44, 2.02, .06];
function statue(q) {
  rev(q, 'roche', PIERRE, [[0, 0], [.5, 0], [.56, .22], [.54, .7], [.44, 1.0], [.3, 1.12]], 18, 0, 0, 0, { sz: .66 });
  rev(q, 'roche', PIERRE, [[.3, 1.0], [.36, 1.12], [.4, 1.5], [.41, 1.95], [.36, 2.25], [.22, 2.36], [0, 2.38]], 16, 0, 0, .04, { sz: .84 });
  q.boite('roche', PIERRE, .74, .14, .2, 0, 1.92, .3, 0, .12); q.boite('roche', PIERRE, .17, .5, .24, 0, 1.5, .34, 0, -.14); q.boule('roche', PIERRE, .13, 0, 1.52, .44, { n: 9, sx: 1.1, sy: .8 }); q.boite('lisse', FONCE, .34, .035, .06, 0, 1.36, .36); for (const y of [1.3, 1.4]) q.boite('roche', PIERRE, .38, .06, .1, 0, y, .35); q.boite('roche', PIERRE, .5, .16, .16, 0, 1.12, .3, 0, -.15);
  for (const v of [-1, 1]) { q.boule('lisse', FONCE, .1, v * .2, 1.8, .335, { n: 9, sx: 1.25, sy: .75, sz: .4 }); q.boite('roche', PIERRE, .09, .62, .16, v * .42, 1.42, .02); q.boule('roche', PIERRE, .08, v * .43, 1.42, .03, { n: 7 }); q.tube('roche', PIERRE, [[v * .5, .92, .05], [v * .56, .55, .14], [v * .42, .3, .32], [v * .12, .26, .39]], .075, 12, 7); }
}
const tapa = (c, o = {}) => ({ peau: 'cuivre', manche: 'sans', long: 0, pieds: '#8a5433', jupe: c, bas: c, ...o });
export function moai() {
  const G = vif(), S = vif(G); S.add(mobile(statue, { ombre: true }));
  const plume = (a, b) => q => { rev(q, 'lisse', a, [[1.05, .3], [1.1, .44], [1.05, .58]], 14, 0, 0, -.08); for (let i = 0; i < 3; i++) { q.pousse((i - 1) * .3, .5, -.85, 0, 1, -.15, -(i - 1) * .3); q.boule('lisse', i % 2 ? a : b, .17, 0, .75, 0, { n: 6, sy: 4, sz: .35 }); q.tire(); } };
  const gens = [ // [x, z, côté, tenue]
    [-1.55, .42, -1, F('#ff8a3a', tapa('#ff8a3a', { robeL: 0, coif: 'long', galon: '#fff3da', coiffe: plume(H.rouge, '#fff3da'), bouche: 'crie' }))], [-2.2, .5, -1, M('#fff3da', tapa('#fff3da', { c: '#b5734a', coif: 'chignon', galon: H.rouge, sueur: true, bouche: 'serre' }))],
    [1.55, .42, 1, M('#ffc330', tapa('#ffc330', { c: '#b5734a', coif: 'court', galon: H.rouge, coiffe: plume('#fff3da', H.rouge), bouche: 'crie' }))], [2.2, .5, 1, F('#e23a5a', tapa('#e23a5a', { robeL: 0, coif: 'tresses', galon: '#fff3da', bouche: 'rit' }))]
  ].map(([x, z, v, o]) => { const a = acteur(o, { s: 1.14 }); a.g.position.set(x, 0, z); a.g.rotation.y = -v * (PI / 2 + .12); a.g.updateMatrix(); G.add(a.g); return { a, v }; });
  const chef = acteur(F('#fff3da', { peau: 'cuivre', cv: 'gris', coif: 'long', galon: H.rouge, cape: ['#ff8a3a', '#fff3da'], perles: ['#fff3da', H.corail], coiffe: plume('#fff3da', H.or), bouche: 'crie' }), { s: 1.14 }); chef.g.position.set(.95, 0, 1.55); chef.g.rotation.y = -2.3; G.add(chef.g);
  const corde = () => { const m = mobile(q => q.cyl('lisse', '#e8c884', .024, .024, 1, 6, 0, 0, 0), { ombre: false }); G.add(m); return m; }, C = gens.map(corde), Y = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), main = (S_, g, o) => o.setFromMatrixPosition(S_.ob0).applyMatrix4(g.matrix);
  const tendre = (m, p, q) => { d.subVectors(q, p); const l = d.length(); m.position.copy(p); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, d.divideScalar(l)); };
  const band = mobile(q => { tore(q, 'lisse', '#e8c884', .44, .03, 0, 2.06, .04, { rx: PI / 2, n: 20, f: 5, sy: .86 }); }); S.add(band);
  const maj = t => {
    const w = t * 2.1, s = sin(w), rz = .13 * s; S.rotation.set(.02 * sin(w * 2), .2 * cos(w), rz); S.position.set(0, .5 * abs(sin(rz)), .28 * sin(t * .16) - .15); S.updateMatrix();
    const P = gens.map(({ a: x, v }, i) => { const e = max(0, -v * s), u = .3 + .7 * e; return x.place(pose('ferme', { h: .33 - .03 * e, pen: .1 - .5 * u, md: [-.04, .17 - .03 * e, .3 - .12 * e], mg: [.05, .17 - .03 * e, .22 - .12 * e], pd: [-.1, .045, .14], pg: [.1, .045, -.12], t: [0, .1 - .35 * e + .04 * sin(t * 3 + i)] })); });
    for (const i of [0, 2]) { const v = gens[i].v; a.set(v * SURF[0], SURF[1], SURF[2]).applyMatrix4(S.matrix); main(P[i], gens[i].a.g, b); tendre(C[i], a, b); main(P[i + 1], gens[i + 1].a.g, a); tendre(C[i + 1], b, a); }
    chef.place(pose('hourra', { h: .35 + .03 * abs(s), md: [-.2 - .1 * s, .42, .1], mg: [.2 - .1 * s, .42, .1], ro: -.1 * s, t: [0, -.25] }));
  };
  maj(0); return { groupe: G, maj };
}
