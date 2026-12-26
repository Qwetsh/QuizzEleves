/* PASSANTS : quelques habitants par continent, habillés selon le thème. Ils longent la route, s'arrêtent, saluent, font demi-tour. */
import { THREE, Kit, hasard, borne, allege } from '../socle/index.js';
const calme = () => !!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
const PEAUX = ['#f1c9a3', '#d9a276', '#a86f47', '#74482d', '#eab98f'], POILS = ['#3a2418', '#7a4a26', '#1d1714', '#c98b3a', '#a8431f'];
const TENUES = {
  plantes_botanique: { hauts: ['#5f9a4a', '#e7c15a', '#d9738f', '#6fa9c9'], bas: '#5a4632', chapeau: (k, c) => { k.cyl('tissu', '#e8cf8f', .2, .21, .02, 18, 0, .83, 0); k.cyl('tissu', '#e8cf8f', .1, .115, .08, 14, 0, .84, 0); k.cyl('tissu', c, .118, .12, .025, 14, 0, .845, 0); } },
  moyen_age: { hauts: ['#a33a32', '#3d5a94', '#6f7f3a', '#b9853a'], bas: '#4a3527', robe: true, chapeau: (k, c) => { k.boule('tissu', c, .125, 0, .8, -.015, { sy: .82, n: 14 }); } },
  astronomie_espace: { hauts: ['#33498f', '#5a3f8c', '#2f6f86', '#8a6a2f'], bas: '#22264a', robe: true, chapeau: (k, c) => { k.cone('tissu', c, .125, .27, 14, 0, .8, 0, { rx: -.12 }); k.cyl('metal', '#ffcf6a', .127, .129, .022, 14, 0, .8, 0); } },
  geographie_physique: { hauts: ['#d9532e', '#2f7f77', '#e0a02f', '#3f5f9c'], bas: '#4b4a3c', sac: true, chapeau: (k, c) => { k.boule('tissu', c, .122, 0, .8, -.005, { sy: .78, n: 14 }); k.boule('tissu', '#fff4dc', .035, 0, .905, 0, { n: 8 }); } },
  litterature_auteurs: { hauts: ['#7a3fa0', '#a3364f', '#2f5f56', '#3c4a86'], bas: '#33283f', livre: true, chapeau: (k, c) => { k.boule('tissu', c, .14, .02, .83, 0, { sy: .38, n: 14 }); } },
  jeux_video: { hauts: ['#ff4fa3', '#25c4d9', '#ffb52e', '#7a5cff'], bas: '#25204a', chapeau: (k, c) => { k.dome('tissu', c, .125, 0, .79, 0, { n: 16 }); k.boite('tissu', c, .15, .018, .12, 0, .795, .14); } },
  corps_humain_sante: { hauts: ['#f4f1ea', '#e8675c', '#5cc3c9', '#f0b8a8'], bas: '#3f5560', chapeau: (k, c) => { k.dome('tissu', c === '#f4f1ea' ? '#5cc3c9' : c, .124, 0, .785, -.004, { n: 16 }); k.cyl('tissu', '#f4f1ea', .126, .128, .026, 14, 0, .782, 0); } },
  maths_logique: { hauts: ['#17798c', '#ffcf3f', '#f08a3c', '#2f4f7a'], bas: '#26384a', livre: true, chapeau: (k, c) => { k.cyl('tissu', '#efd99a', .19, .19, .018, 20, 0, .83, 0); k.cyl('tissu', '#efd99a', .108, .108, .075, 16, 0, .845, 0); k.cyl('tissu', c, .111, .111, .028, 16, 0, .848, 0); } },
  langues_expressions: { hauts: ['#c8455f', '#3f8fbf', '#e0a43a', '#4fa88a', '#8a5cc9'], bas: '#3b3550', sac: true, chapeau: (k, c) => { k.boule('tissu', c, .14, -.02, .835, 0, { sy: .36, n: 14 }); k.cyl('tissu', c, .008, .01, .03, 8, -.02, .875, 0); } },
  athletisme_jo: { hauts: ['#ff6b35', '#2f9be0', '#ffd23f', '#e8486a', '#3fbf6a'], bas: '#24344f', chapeau: (k, c) => { k.cyl('tissu', c, .125, .126, .038, 16, 0, .775, 0); } },
  politique_institutions: { hauts: ['#2f4374', '#a63a40', '#5f7a4a', '#c79a4a', '#6d5a86'], bas: '#2f2c36', chapeau: (k, c) => { k.cyl('tissu', '#3a3140', .185, .185, .016, 18, 0, .825, 0); k.dome('tissu', '#3a3140', .118, 0, .835, 0, { n: 16 }); k.cyl('tissu', c, .12, .12, .024, 16, 0, .838, 0); } },
  peinture_sculpture: { hauts: ['#2f55c9', '#e2483a', '#f4c832', '#2fa36c', '#f3efe6'], bas: '#3a4256', robe: true, chapeau: (k, c) => { k.boule('tissu', c, .145, .03, .835, 0, { sy: .36, n: 14 }); k.cyl('tissu', c, .008, .01, .03, 8, .03, .875, 0); } },
  animaux: { hauts: ['#c98a3a', '#8a9a6a', '#4f8f8a', '#b5603c', '#d9c08a'], bas: '#8a6a4a', sac: true, chapeau: (k) => { k.cyl('tissu', '#e3cf9c', .2, .205, .02, 18, 0, .83, 0); k.dome('tissu', '#e3cf9c', .112, 0, .84, 0, { n: 16 }); k.cyl('tissu', '#6b4526', .114, .116, .025, 14, 0, .842, 0); } },
  cinema: { hauts: ['#a92a45', '#d9a63a', '#e6d6b0', '#3a8f8a', '#26336f'], bas: '#34355a', chapeau: (k, c) => { k.dome('tissu', c, .125, 0, .79, 0, { n: 16 }); k.boite('tissu', c, .15, .018, .12, 0, .795, .14); } },
  prehistoire_antiquite: { hauts: ['#c9502e', '#fbf1da', '#2f6fb4', '#e0a040', '#6f9a4a'], bas: '#6b4a30', robe: true, chapeau: (k) => { k.cyl('tissu', '#e8cf8f', .2, .21, .02, 18, 0, .83, 0); k.cyl('tissu', '#e8cf8f', .1, .115, .08, 14, 0, .84, 0); k.cyl('tissu', '#c9502e', .118, .12, .025, 14, 0, .842, 0); } },
  xxe_siecle: { hauts: ['#e8705a', '#e0a92e', '#2fb5a5', '#2f5fc4', '#f3e9d2'], bas: '#26325a', chapeau: (k, c) => { k.cyl('tissu', '#4a4458', .175, .18, .016, 18, 0, .825, 0); k.cyl('tissu', '#4a4458', .098, .112, .09, 16, 0, .835, 0); k.cyl('tissu', c, .114, .116, .026, 16, 0, .84, 0); } },
  geologie_mineraux: { hauts: ['#e07a2e', '#e8b52e', '#6a4fc0', '#3f86b5', '#c8472f'], bas: '#5b5a68', sac: true, chapeau: (k, c) => { const t = c === '#e8b52e' ? '#f4f1ea' : '#f2c53a'; k.dome('metal', t, .13, 0, .785, -.004, { n: 16 }); k.cyl('metal', t, .15, .152, .014, 18, 0, .783, 0); k.boule('lumineux', '#fff2c0', .026, 0, .835, .118, { n: 8 }); } },
  ecologie_environnement: { hauts: ['#ffcb3a', '#57d6a6', '#e8705a', '#3b9bd4', '#f6f3e8'], bas: '#46587a', sac: true, chapeau: (k) => { k.cyl('tissu', '#e8cf8f', .2, .21, .02, 18, 0, .83, 0); k.cyl('tissu', '#e8cf8f', .1, .115, .08, 14, 0, .84, 0); k.cyl('tissu', '#3fa06a', .118, .12, .025, 14, 0, .842, 0); } },
};
function habitant(id, r) {
  const T = TENUES[id] || TENUES.moyen_age, c = T.hauts[r() * T.hauts.length | 0], peau = PEAUX[r() * PEAUX.length | 0], poil = POILS[r() * POILS.length | 0], robe = T.robe && r() < .6, k = new Kit(r() * 1e4 | 0), g = new THREE.Group(); k.varie = .03;
  k.tour('tissu', c, robe ? [[.17, .1], [.15, .3], [.115, .48], [.12, .57], [.07, .63]] : [[.115, .27], [.125, .34], [.115, .48], [.12, .57], [.07, .63]], 14); k.cyl('tissu', '#5a3a22', .128, .132, .03, 14, 0, .37, 0);
  k.boule('tissu', peau, .118, 0, .745, 0, { n: 16 }); k.boule('tissu', peau, .018, 0, .73, .118, { n: 8 }); for (const s of [-1, 1]) { k.boule('tissu', '#1d1420', .0165, s * .043, .755, .108, { n: 8, sy: 1.35 }); k.boule('tissu', peau, .024, s * .118, .74, 0, { n: 8 }); }
  k.boule('tissu', poil, .122, 0, .765, -.022, { n: 14, sy: .95 }); if (r() < .4) k.boule('tissu', poil, .06, 0, .7, -.12, { n: 10, sy: 1.5 }); if (r() < .75) T.chapeau(k, T.hauts[r() * T.hauts.length | 0]);
  if (T.sac) k.boite('tissu', '#8a5a34', .17, .2, .1, 0, .37, -.17); if (T.livre) k.boite('tissu', '#d9a441', .1, .13, .035, .14, .36, .1, 0, -.3); g.add(k.groupe());
  const membre = (f, x, y) => { const q = new Kit(3); q.varie = 0; f(q); const m = q.groupe({ ombre: false }); m.position.set(x, y, 0); g.add(m); return m; };
  const jambe = s => membre(q => { q.cyl('tissu', T.bas, .046, .04, .24, 10, 0, -.25, 0); q.boule('tissu', '#3b2618', .05, 0, -.255, .025, { sy: .7, sz: 1.5, n: 10 }); }, s * .058, .29), bras = s => membre(q => { q.cyl('tissu', c, .034, .04, .19, 9, 0, -.19, 0); q.boule('tissu', peau, .038, 0, -.205, 0, { n: 9 }); }, s * .148, .575);
  return { g, J: [jambe(-1), jambe(1)], B: [bras(-1), bras(1)] };
}
export function passants(o, n = allege() ? 2 : 5) {
  const r = hasard(o.def.id.length * 31 + 7), R = o.ile.route, cases = o.cases || o.ile.cases, L = [], a = new THREE.Vector3(); let long = 0; { let q = R.point(0).clone(); for (let i = 1; i <= 40; i++) { const p = R.point(i / 40).clone(); long += p.distanceTo(q); q = p; } }
  for (let i = 0; i < n; i++) { const h = habitant(o.def.id, r); h.g.scale.setScalar(r(.98, 1.14)); h.g.userData.vif = true; if (allege()) h.g.traverse(q => { q.castShadow = false; }); o.groupe.add(h.g); L.push({ ...h, t: .1 + .8 * (i + r()) / n, sens: r() < .5 ? -1 : 1, v: r(.42, .62), cote: (i % 2 ? 1 : -1) * r(.66, .84), etat: 'va', reste: r(2, 9), pas: r(0, 6), cap: 0, y: null }); }
  /* animations réduites : chacun prend sa place au bord de la route, puis n'en bouge plus */ const immobile = calme(); let poses = false; if (immobile) for (const p of L) { p.etat = 'pause'; p.reste = 1e9; }
  const maj = (temps, dt) => { if (poses) return; poses = immobile; for (const p of L) {
    p.reste -= dt; if (p.reste < 0) { if (p.etat === 'va') { p.etat = r() < .45 ? 'salue' : 'pause'; p.reste = r(1.6, 3.6); } else { p.etat = 'va'; p.reste = r(5, 14); if (r() < .3) p.sens *= -1; } }
    const va = p.etat === 'va'; if (va) { p.t += p.sens * p.v * dt / long; if (p.t > .955) { p.t = .955; p.sens = -1; } if (p.t < .045) { p.t = .045; p.sens = 1; } p.pas += dt * p.v * 13; }
    const q = R.point(p.t), d = R.tangente(p.t); a.set(q.x - d.z * p.cote, q.y, q.z + d.x * p.cote); let haut = 0; for (const c of cases) haut = Math.max(haut, borne((1.08 - Math.hypot(c.x - a.x, c.z - a.z)) / .16)); a.y += .035 + haut * .16; p.y = p.y === null ? a.y : p.y + (a.y - p.y) * Math.min(1, dt * 12);
    p.g.position.set(a.x, p.y + (va ? Math.abs(Math.sin(p.pas)) * .025 : 0), a.z); const cap = va ? Math.atan2(d.x * p.sens, d.z * p.sens) : 0; p.cap += Math.atan2(Math.sin(cap - p.cap), Math.cos(cap - p.cap)) * Math.min(1, dt * 6); p.g.rotation.set(0, p.cap, va ? Math.sin(p.pas) * .035 : 0);
    const w = va ? Math.sin(p.pas) * .62 : 0, k = Math.min(1, dt * 10), vers = (m, x, z) => { m.rotation.x += (x - m.rotation.x) * k; m.rotation.z += (z - m.rotation.z) * k; }; vers(p.J[0], w, 0); vers(p.J[1], -w, 0); vers(p.B[0], -w * .8, -.12); if (p.etat === 'salue') vers(p.B[1], 0, 2.55 + Math.sin(temps * 9) * .3); else vers(p.B[1], w * .8, .12);
  } };
  maj.liste = L; return maj;
}
