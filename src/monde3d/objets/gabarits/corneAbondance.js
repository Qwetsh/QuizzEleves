/* CORNE D'ABONDANCE : corne d'or torsadée qui s'enroule en crosse, bagues et lèvre roulées, bouche débordante de pièces, de gemmes et de fioles
   qui roulent devant elle ; bandoulière de cuir à anneaux d'or (l'air de famille des besaces).
   corneAbondance({ or, clair, sombre, gemmes: [couleurs], fioles: [couleurs], pieces, sangle })
   Repère : couchée, bouche vers +x (et vers nous), crosse vers -x ; le bas vers y = 0. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, vers, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

const verres = {};
const matVerre = op => verres[op] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0, roughness: .03, clearcoat: 1, transparent: true, opacity: op, depthWrite: false });

export function corneAbondance(P = {}) {
  const o = { or: '#e0ae48', clair: '#f6dc8a', sombre: '#9a6420', gemmes: ['#c4162c', '#2f6fe0', '#1faa5a', '#8a3ae0'], fioles: ['#c41c3a', '#1fae8a'], pieces: 80, sangle: '#6b3a1c', ...P };
  // âme de la corne : de la bouche (t = 0) à la pointe enroulée (t = 1)
  const ame = new THREE.CatmullRomCurve3([[.2, .23, .04], [.02, .15, 0], [-.18, .13, -.02], [-.32, .2, -.04], [-.37, .33, -.05], [-.31, .43, -.05], [-.23, .41, -.04], [-.22, .35, -.03]].map(p => new THREE.Vector3(...p)));
  const N = 48, S = ame.getSpacedPoints(N), R0 = .165, rad = t => .014 + (R0 - .014) * (1 - t) ** 1.25, ep = .016;
  const Tg = S.map((_, i) => S[Math.min(N, i + 1)].clone().sub(S[Math.max(0, i - 1)]).normalize()), Nv = Tg.map(t => new THREE.Vector3(0, 1, 0).cross(t).normalize()), Bv = Tg.map((t, i) => t.clone().cross(Nv[i]));
  const t0 = Tg[0], bouche = S[0];
  const proche = (x, y, z) => { let m = 9, I = 0, K = 0; for (let i = 0; i < N; i++) { const a = S[i], b = S[i + 1], ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z; let t = ((x - a.x) * ux + (y - a.y) * uy + (z - a.z) * uz) / (ux * ux + uy * uy + uz * uz); t = t < 0 ? 0 : t > 1 ? 1 : t; const d = Math.hypot(x - a.x - ux * t, y - a.y - uy * t, z - a.z - uz * t) - rad((i + t) / N); if (d < m) { m = d; I = i; K = t; } } return [m, (I + K) / N, I]; };
  const corne = (x, y, z) => {
    const [d, t, i] = proche(x, y, z), a = S[i], q = new THREE.Vector3(x - a.x, y - a.y, z - a.z), ang = Math.atan2(q.dot(Bv[i]), q.dot(Nv[i]));
    let v = d - .004 * Math.sin(ang * 3 + t * 46) * (1 - t) - .006 * Math.exp(-(((t - .3) / .018) ** 2)) - .006 * Math.exp(-(((t - .56) / .018) ** 2));   // torsades et bagues
    const px = x - bouche.x, py = y - bouche.y, pz = z - bouche.z, s = px * t0.x + py * t0.y + pz * t0.z;   // creux de la bouche : un cône qui s'enfonce
    const r = Math.hypot(px - t0.x * s, py - t0.y * s, pz - t0.z * s), creux = Math.max(r - (R0 - ep) * (1 - s * 1.5), -s - .2, s - .14);
    return moins(Math.max(v, -s), creux, .01);
  };
  const OR = rgb(o.or), SO = rgb(o.sombre);
  const teinte = (x, y, z) => { const [, t, i] = proche(x, y, z), a = S[i], q = new THREE.Vector3(x - a.x, y - a.y, z - a.z), ang = Math.atan2(q.dot(Bv[i]), q.dot(Nv[i])), s = .5 + .5 * Math.sin(ang * 3 + t * 46); return mele(OR, SO, .45 * s * s * (1 - t) + .15 * bruit3(x * 12, y * 12, z * 12)); };
  const g = new THREE.Group(); g.add(piece('or', sculpte(corne, [-.42, -.01, -.2, .27, .52, .22], .0068, { couleur: teinte, ombre: .55 })));
  const k = new Kit(61); k.varie = .04;
  const anneau = (t, rr, c) => { const p = ame.getPointAt(t), d = ame.getTangentAt(t), v = vers([d.x, d.y, d.z]); k.pousse(p.x, p.y, p.z, v.ry, 1, v.rx); k.tore('or', c, rad(t) + rr * .3, rr, 0, 0, 0, { n: 48 }); k.tire(); };
  anneau(.0, .022, o.clair); anneau(.3, .014, o.clair); anneau(.56, .012, o.clair);
  // le trop-plein : un tas de pièces dans la bouche, des gemmes, des fioles ; des pièces qui roulent devant
  const r = k.r, bx = bouche.x, by = bouche.y, bz = bouche.z;
  const piecesur = (x, y, z, rx, rz) => { k.pousse(x, y, z, 0, 1, rx, rz); k.cyl('or', r() > .5 ? o.or : o.clair, .036, .036, .01, 20, 0, -.005, 0); k.tore('or', o.clair, .03, .0035, 0, .005, 0, { rx: Math.PI / 2, n: 20 }); k.tire(); };
  const mo = t0.clone().negate(), U = Nv[0], Wv = Bv[0];
  for (let i = 0; i < o.pieces; i++) { const a = r(0, Math.PI * 2), q = Math.sqrt(r()) * (R0 - .025), h = .2 * Math.sqrt(Math.max(0, 1 - (q / R0) ** 2)) - .01 + r(0, .03), u = Math.cos(a) * q, w = Math.sin(a) * q; piecesur(bx + U.x * u + Wv.x * w + mo.x * h, by + U.y * u + Wv.y * w + mo.y * h, bz + U.z * u + Wv.z * w + mo.z * h, r(-1.2, 1.2), r(-1.4, 1.4)); }
  for (const [x, y, z, rx, rz] of [[.34, .02, .12, .1, .2], [.4, .02, .02, -.1, -.3], [.3, .07, .2, 1.1, .3], [.46, .035, .14, .5, 1.3], [.26, .015, .26, .05, .1], [.38, .05, -.08, .9, -.4]]) piecesur(x, y, z, rx, rz);
  o.gemmes.forEach((c, i) => { const [u, w, hh, s] = [[.02, .02, .2, .066], [-.08, .08, .15, .056], [.08, -.06, .16, .052], [-.06, -.09, .12, .05]][i % 4]; k.boule('gemme', c, s, bx + U.x * u + Wv.x * w + mo.x * hh, by + U.y * u + Wv.y * w + mo.y * hh, bz + U.z * u + Wv.z * w + mo.z * hh, { n: 7, sy: .8, rx: i, ry: i * 2 }); });
  for (let i = 0; i < 12; i++) { const t = i / 11, x = bx + .1 + t * .22 + r(-.02, .02), y = Math.max(.012, by - .12 - t * .28 + r(-.02, .02)), z = bz + .08 + t * .12 + r(-.04, .04); piecesur(x, y, z, r(-1.5, 1.5), r(-1.5, 1.5)); }   // cascade
  o.fioles.forEach((c, i) => { // fiole ronde : verre, liquide qui luit, col, bouchon
    const [x, y, z, rx, rz] = [[bx + .14, by + .1, bz - .1, .3, -.8], [.5, .05, .14, 1.25, .3]][i % 2];
    k.pousse(x, y, z, 0, 1, rx, rz);
    k.boule('verre', '#e8f4ff', .066, 0, 0, 0, { n: 20 }); k.boule('gemme', c, .054, 0, -.008, 0, { n: 14 }); k.cyl('verre', '#e8f4ff', .018, .02, .05, 12, 0, .045, 0); k.cyl('bois', '#8a5a30', .02, .017, .025, 10, 0, .09, 0);
    k.tire();
  });
  // bandoulière : de la bague de la bouche à celle de la crosse
  const a1 = ame.getPointAt(.06), a2 = ame.getPointAt(.62);
  k.tube('cuir', o.sangle, [[a1.x - .02, a1.y + rad(.06) + .01, a1.z - .02], [a1.x - .08, a1.y + .22, a1.z - .08], [(a1.x + a2.x) / 2, Math.max(a1.y, a2.y) + .3, -.1], [a2.x + .06, a2.y + .22, a2.z - .08], [a2.x + .02, a2.y + rad(.62) + .01, a2.z - .02]], .02, 64, 10);
  for (const p of [[a1.x - .02, a1.y + rad(.06) + .012, a1.z - .02], [a2.x + .02, a2.y + rad(.62) + .012, a2.z - .02]]) k.tore('or', o.or, .03, .008, ...p, { ry: Math.PI / 2, n: 16 });
  const m = monter(k); for (const c of m.children) if (c.name === 'verre') c.material = matVerre(.3);
  g.add(m); return g;
}
