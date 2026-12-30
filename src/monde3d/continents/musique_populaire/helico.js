/* L'ENTRÉE DE SCÈNE : un hélicoptère en vol au-dessus de l'ampli géant ; pendu à sa corde, le rockeur tout en cuir noir, banane blonde, micro en main.
   Sur les planches l'attend sa moto, longue fourche, chromes et flammes peintes sur le réservoir. Repère : pied de l'ampli, comme rock.js. */
import { THREE, Kit, M, TOUT, une, geo, revG, mobile, perche, coneLueur, extrude, adouci, PI, TAU, sin, cos, abs, max } from './communs.js';
import { perso } from './corps.js';
const CUIR = '#17131f', CHROME = '#dfe3ee';
/* Moto vue de profil, l'avant vers +x ; y = 0 au sol */
export function moto(k) {
  const roue = (x, r) => { k.tore('lisse', '#17131f', r, r * .3, x, r * 1.3, 0, { n: 20 }); k.cyl('metal', CHROME, r * .5, r * .5, .05, 12, x, r * 1.3 - .025, 0, { rx: PI / 2 }); for (let i = 0; i < 6; i++) { const a = i * PI / 6; perche(k, CHROME, [x - cos(a) * r, r * 1.3 - sin(a) * r, 0], [x + cos(a) * r, r * 1.3 + sin(a) * r, 0], .006, .006, 'metal', 3); } };
  roue(-.58, .2); roue(.78, .2);
  /* fourche très inclinée, guidon haut, phare */
  for (const v of [-1, 1]) perche(k, CHROME, [.78, .26, v * .07], [.3, .78, v * .07], .018, .018, 'metal', 5); perche(k, CHROME, [.3, .78, -.24], [.3, .78, .24], .016, .016, 'metal', 5); for (const v of [-1, 1]) { perche(k, CHROME, [.3, .78, v * .24], [.22, .98, v * .27], .016, .016, 'metal', 5); k.cyl('lisse', CUIR, .024, .024, .1, 6, .22, .93, v * .27); } k.cyl('metal', CHROME, .075, .06, .09, 10, .44, .68, 0, { rz: -PI / 2 }); k.boule('lumineux', '#ffe9a8', .055, .49, .725, 0, { n: 8 });
  /* cadre, moteur en V, pots d'échappement */
  perche(k, CUIR, [.34, .72, 0], [-.05, .34, 0], .03, .03, 'metal', 5); perche(k, CUIR, [-.05, .26, 0], [-.58, .26, 0], .03, .03, 'metal', 5); perche(k, CUIR, [.3, .7, 0], [-.3, .56, 0], .028, .028, 'metal', 5);
  k.boite('metal', '#8d88a0', .3, .16, .2, -.05, .2, 0); for (const a of [-.4, .4]) { k.pousse(-.05, .36, 0, 0, 1, 0, a); k.cyl('metal', CHROME, .07, .075, .2, 9); for (let i = 0; i < 4; i++) k.cyl('metal', '#8d88a0', .085, .085, .012, 9, 0, .03 + i * .045, 0); k.tire(); }
  for (const [y, z] of [[.2, .13], [.27, .14]]) k.tube('metal', CHROME, [[.05, y + .06, z], [-.2, y, z], [-.6, y, z], [-.98, y + .03, z]], .028, 12, 6);
  /* réservoir en goutte, flammes, selle, garde-boue */
  k.boule('lisse', '#c8202e', .16, .1, .6, 0, { n: 12, sx: 1.6, sy: .78, sz: .85 }); for (const v of [-1, 1]) k.add('lisse', extrude('moto-fl', () => [[.2, 0], [.02, .07], [-.08, .03], [-.22, .08], [-.12, 0], [-.26, -.04], [-.06, -.03], [.02, -.07]], .012), '#ffc83a', { x: .12, y: .6, z: v * .135, sx: .95, sy: .9 });
  k.boule('lisse', CUIR, .14, -.26, .5, 0, { n: 9, sx: 1.5, sy: .5, sz: .9 }); k.boite('lisse', CUIR, .06, .22, .2, -.5, .5, 0, 0, 0, .3); k.tore('lisse', '#c8202e', .25, .035, -.58, .26, 0, { arc: PI * .6, rz: PI * .3, n: 12 });
  perche(k, CHROME, [-.15, .16, .12], [-.26, .0, .26], .012, .012, 'metal', 4); // béquille
}
export function vie(k) {
  const h = mobile(k, -.15, 5.25, 1.35, q => {
    /* cabine, bulle de verre, poutre de queue, dérive, patins */
    q.boule('lisse', '#243a6a', .62, 0, 0, 0, { n: 14, sx: 1.35, sy: .95, sz: .9 }); q.boule('lisse', '#a8e0f0', .5, .36, .05, 0, { n: 12, sx: 1.2, sy: .92, sz: .86 }); q.boite('lisse', '#f0b93c', 1.3, .07, 1.13, -.1, -.2, 0); perche(q, '#243a6a', [-.6, .12, 0], [-2.35, .3, 0], .2, .07, 'lisse', 8); q.add('lisse', extrude('hel-der', () => [[-.2, -.22], [.18, -.1], [.06, .5], [-.2, .56]], .05), '#f0b93c', { x: -2.3, y: .36 }); q.boite('lisse', '#243a6a', .34, .04, .5, -2.05, .3, 0);
    q.cyl('lisse', '#1d2c52', .14, .2, .22, 9, -.05, .52, 0); perche(q, '#8d88a0', [-.05, .7, 0], [-.05, .92, 0], .03, .03, 'metal', 5);
    for (const v of [-1, 1]) { perche(q, CHROME, [-.75, -.72, v * .45], [.85, -.72, v * .45], .03, .03, 'metal', 5); perche(q, CHROME, [.85, -.72, v * .45], [1.02, -.62, v * .45], .03, .03, 'metal', 5); for (const x of [-.4, .4]) perche(q, CHROME, [x, -.4, v * .3], [x, -.72, v * .45], .022, .022, 'metal', 4); }
    q.boule('lumineux', '#ff5a4a', .05, -2.42, .9, 0, { n: 6 }); q.cyl('lisse', '#17131f', .09, .12, .1, 8, .3, -.62, 0); q.boule('lumineux', '#fff3c4', .08, .3, -.64, 0, { n: 7 });
  }, { ry: .22, vif: true, fondre: TOUT }), G = new THREE.Group(); G.add(h);
  const pales = (x, y, z, l, f) => { const g = new THREE.Group(), q = new Kit(8); q.fondre(TOUT); f(q, l); g.add(q.groupe({ ombre: false })); g.position.set(x, y, z); g.userData.vif = true; h.add(g); return g; };
  const rotor = pales(-.05, .93, 0, 2.5, (q, l) => { for (let i = 0; i < 3; i++) q.boite('lisse', '#2b2540', l, .025, .16, cos(i * TAU / 3) * l / 2, 0, -sin(i * TAU / 3) * l / 2, i * TAU / 3); q.cyl('metal', '#8d88a0', .09, .09, .07, 8, 0, -.02, 0); });
  const queue = pales(-2.3, .5, .1, .7, (q, l) => { for (let i = 0; i < 2; i++) q.boite('lisse', '#2b2540', .07, l, .02, 0, -l / 2, 0, 0, 0, i * PI / 2); });
  /* la corde et le rockeur qui s'y balance */
  const pend = pales(.1, -.3, 0, 0, q => { perche(q, '#e9dcc4', [0, 0, 0], [0, -1.75, 0], .018, .018, 'lisse', 5); perso(q, .06, -2.72, 0, -.1, { s: 1.4, peau: 0, coiffe: 'banane', teinte: '#f0d060', haut: CUIR, bas: CUIR, chauss: CUIR, manches: true, ceinture: CHROME, chante: true, md: [-.06, .86, .0], cd: [-1, 0, -.2], mg: [.07, .62, .14], cg: [1, -.6, 0], pd: [-.07, .1, .1], pg: [.06, .03, -.04], genoux: [0, 0, 1],
    tient: p => { p.pousse(.07, .64, .15, 0, 1, -.8); p.cyl('lisse', '#3a3454', .016, .012, .09, 6, 0, -.08, 0); p.boule('metal', CHROME, .026, 0, .022, 0, { n: 7 }); p.tire(); p.boite('lisse', '#fbf7ee', .07, .1, .02, 0, .45, .084); for (const v of [-1, 1]) for (let i = 0; i < 4; i++) p.boite('lisse', CUIR, .008, .05, .008, v * .15, .4 - i * .001, -.03 + i * .02); } }); });
  const a = new THREE.Group(); a.add(coneLueur('#fff3c4', .08, 1.1, 3.6, .22)); a.position.set(.3, -.66, 0); a.rotation.set(0, 0, -.16); h.add(a);
  const p0 = h.position.clone(), f = new THREE.Vector3(0, 0, 1).applyQuaternion(h.quaternion), r0 = Math.atan2(f.x, f.z);
  return { groupe: G, maj(t) { h.position.set(p0.x + .22 * sin(t * .43), p0.y + .14 * sin(t * .8), p0.z + .1 * cos(t * .37)); h.rotation.set(.03 * sin(t * .9), r0 + .12 * sin(t * .31), -.05 + .04 * sin(t * .6)); rotor.rotation.y = t * 17; queue.rotation.z = t * 23; pend.rotation.z = .05 - .14 * sin(t * 1.25); pend.rotation.x = .08 * sin(t * .9); } };
}
