/* INVENTEUR, BOTTES : bottines de cuir à boutons (patte festonnée sur le côté, comme les bottines victoriennes), bout et contrefort de laiton rivetés,
   col de velours, piston à vapeur sur le flanc (corps de cuivre, tige d'acier, bielle sur une roue dentée à la cheville), semelle montée sur ressorts.
   inventeurBottes({ hauteur, ressorts, … }) ; la botte nue vient du gabarit botte, soulevée de `ressorts` au-dessus de sa platine.
   seule, grain, lueur, userData.gaine : comme botte (inventaire/bottes.js). */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte as sculpter, surface, vers, uni, inter, oeuf, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { botte } from './botte.js';
import { INV, TAU, cz, habiller, roue, rivet, ressort, tuyau, ruban, piqure, elaguer } from './inventeurOutils.js';

export function inventeurBottes(P = {}) {
  const o = { cuir: INV.cuir, cuirClair: '#5a3219', semelle: '#1d130d', hauteur: .88, ressorts: .16, paire: true, grain: 1, lueur: null, ...P };
  const h0 = o.ressorts, top = o.hauteur - h0, G = o.grain || 1, fin = (n, m = 5) => Math.max(m, Math.round(n / Math.sqrt(G))), sc = (f, B, pas, op) => sculpter(f, B, pas * G, op);
  const axe = y => -.04 - .03 * pas01(.2, top, y), C = rgb(o.cuir), CC = rgb(o.cuirClair), LA = rgb(INV.laiton), LC = rgb(INV.clair), LS = rgb(INV.sombre), VE = rgb(INV.prune);
  const une = cote => {
    const nue = botte({ cuir: o.cuir, cuirClair: o.cuirClair, semelle: o.semelle, trepointe: INV.cuirClair, hauteur: top, pointe: .35, largeur: 1, coutures: false, seule: cote, grain: G * 1.35 });
    const S = nue.userData.gaine.sdf, g = new THREE.Group(), b = new THREE.Group(); b.add(nue); b.position.y = h0; g.add(b);
    const tour = (x, y, z) => Math.atan2(cote * x, z - axe(y)), autour = (y, a, e = 0) => { const [q, n] = surface(S, [cote * Math.sin(a) * .5, y, axe(y) + Math.cos(a) * .5], [-cote * Math.sin(a), 0, -Math.cos(a)]); return [[q[0] + n[0] * e, q[1] + n[1] * e, q[2] + n[2] * e], n]; };   // a > 0 : vers le dehors
    const coque = (m, e, zone, B, pas, op, r = .006) => b.add(piece(m, elaguer(sc((x, y, z) => inter(Math.abs(S(x, y, z) - e + .016) - .016, zone(x, y, z), r), B, pas, op), (x, y, z) => S(x, y, z) < e - .02)));   // plaque qui épouse la botte, dehors à e
    // patte de boutonnage : le dessus de la tige passe devant et se ferme dehors par un bord festonné
    const F = 6, yB = i => .2 + (top - .33) * (i + .5) / F, bordP = y => { const u = (y - .2) / (top - .33) * F; return .72 + .13 * Math.sqrt(Math.max(0, 1 - (2 * (u - Math.floor(u)) - 1) ** 2)) * pas01(-.2, .1, u) * pas01(F + .2, F - .1, u); };
    const patte = (x, y, z) => { const R = Math.hypot(x, z - axe(y)), a = tour(x, y, z); return Math.max((a - bordP(y)) * R * .8, (-1.9 - a) * R * .8, .165 - y - .1 * pas01(.02, .16, z) * 0, y - top + .09); };
    coque('invCuir', .0125, patte, [-.22, .13, -.28, .22, top, .3], .0095, { ombre: .45, couleur: (x, y, z) => { const a = tour(x, y, z), R = Math.hypot(x, z - axe(y)); return mele(mele(C, CC, .5 + .4 * bruit3(x * 6, y * 5, z * 6)), fois(CC, 1.45), pas01(.02, .006, (bordP(y) - a) * R)); } });
    const k = new Kit(cote > 0 ? 361 : 363); k.varie = .03;
    { const pts = []; for (let i = 0; i <= 90; i++) { const y = .185 + (top - .29) * i / 90, R = .15; pts.push(autour(y, bordP(y) - .017 / R, .013)); } piqure(k, pts, INV.fil, { pas: .0155, r: .0036 }); }
    const aP = 1.72, hA = .236, hB = top - .2, ySangle = [.47, .93].map(t => hA + (hB - hA) * t);   // piston : angle, hauteurs de ses deux attaches ; les deux sangles qui le tiennent
    for (let i = 0; i < F; i++) { if (ySangle.some(y => Math.abs(y - yB(i)) < .034)) continue; const [q, n] = autour(yB(i), .715, .014), v = vers(n); k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx); k.tore('bronze', INV.sombre, .0155, .004, 0, 0, .001, { n: fin(18) }); k.dome('bronze', INV.clair, .0155, 0, 0, 0, { rx: Math.PI / 2, sy: .75, n: fin(16) }); k.tire(); }
    // bout de laiton, en pointe d'écusson, et contrefort du talon ; bords perlés de rivets
    const zB = (x, y) => .225 - .035 * Math.cos(x * 24) * pas01(.08, .0, Math.abs(x)) + .22 * (y - .1), bout = (x, y, z) => Math.max((zB(x, y) - z) * .95, .058 - y), talon = (x, y, z) => Math.max((z - (-.075 - .32 * Math.max(0, .2 - y) * 0 - .25 * (y - .1))) * .95, .088 - y, y - .225 - .03 * Math.cos(x * 20));
    const laiton = d => (x, y, z, nx, ny) => { return mele(mele(LA, LS, .25 + .5 * bruit3(x * 9, y * 9, z * 9) + .35 * pas01(-.05, .0, d(x, y, z))), LC, .35 * Math.max(0, ny)); };
    coque('bronze', .0165, bout, [-.16, .05, .1, .16, .28, .45], .0095, { ombre: .4, couleur: laiton(bout) }); coque('bronze', .0165, talon, [-.18, .07, -.26, .18, .28, -.02], .0095, { ombre: .4, couleur: laiton(talon) });
    const auBout = (a, e, h) => { const dx = Math.sin(a), dy = Math.cos(a); let z = .25, q, n; for (let j = 0; j < 4; j++) { [q, n] = surface(S, [dx * .4, .085 + dy * .4, z], [-dx, -dy, 0]); z = zB(q[0], q[1]) + e; } return [[q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h], n]; };
    k.tube('bronze', INV.clair, Array.from({ length: 25 }, (_, i) => auBout(-1.66 + 3.32 * i / 24, .004, .0125)[0]), .0078, fin(60), 6); k.tube('bronze', INV.sombre, Array.from({ length: 25 }, (_, i) => auBout(-1.6 + 3.2 * i / 24, .04, .0155)[0]), .0042, fin(50), 5);
    for (let i = 0; i < 9; i++) rivet(k, INV.clair, .0078, ...auBout(-1.35 + 2.7 * i / 8, .022, .0165));
    { const zT = y => -.079 - .25 * (y - .1), flanc = s => Array.from({ length: 6 }, (_, i) => { const y = .09 + .1 * i / 5, [q, n] = surface(S, [s * .4, y, zT(y)], [-s, 0, 0]); return [q[0] + n[0] * .0125, q[1], q[2] + n[2] * .0125]; }), haut = Array.from({ length: 13 }, (_, i) => { const a = Math.PI + .95 - 1.9 * i / 12; let q = [Math.sin(a) * .12, 0, 0]; for (let j = 0; j < 3; j++) q = autour(.221 + .03 * Math.cos(q[0] * 20), a, .0125)[0]; return q; });
      const d = flanc(haut[0][0] > 0 ? 1 : -1), f = flanc(haut[0][0] > 0 ? -1 : 1).reverse(); k.tube('bronze', INV.clair, [...d, ...haut, ...f], .0078, fin(70), 6);
      for (let i = 0; i < 6; i++) { const a = Math.PI - .85 + 1.7 * i / 5, [q, n] = autour(.198 + .028 * Math.cos(Math.sin(a) * 2.6), a, .0165); rivet(k, INV.clair, .0075, q, n); } }
    // piqûres de la trépointe et de la couture de dos
    { const t1 = Array.from({ length: 61 }, (_, i) => { const a = TAU * i / 60; return surface(S, [Math.sin(a) * .6, .062, .1 + Math.cos(a) * .6], [-Math.sin(a), 0, -Math.cos(a)]); }); piqure(k, t1, INV.fil, { pas: .0165, r: .004, d: .008 }); piqure(k, Array.from({ length: 14 }, (_, i) => autour(.25 + (top - .35) * i / 13, 2.3)), INV.fil, { pas: .017, r: .004, d: .002 }); }
    nue.traverse(q => { if (q.isMesh && q.name === 'cuirFin') { q.name = 'invCuir'; elaguer(q.geometry, (x, y, z) => S(x, y, z) > -.009 && (patte(x, y, z) < -.012 || bout(x, y, z) < -.012 || talon(x, y, z) < -.012)); } });
    // col de velours prune entre deux joncs de laiton, tirant derrière
    coque('veloursFin', .018, (x, y) => Math.abs(y - (top - .045)) - .042, [-.24, top - .11, -.3, .24, top + .01, .2], .011, { ombre: .35, couleur: (x, y, z, nx, ny) => mele(VE, fois(VE, 1.4), .4 * Math.max(0, ny) + .2 * bruit3(x * 9, y * 9, z * 9)) });
    for (const [y, r] of [[top - .092, .0085], [top - .002, .0095]]) k.tube('bronze', INV.clair, Array.from({ length: 40 }, (_, i) => autour(Math.min(y, top - .01), i / 40 * TAU, .016)[0].map((v, j) => j === 1 ? y : v)), r, fin(80), 7, true);
    { const zT = autour(top - .07, Math.PI, .016)[0][2], c = new THREE.CatmullRomCurve3([[-.125, -.006], [-.1, -.016], [-.05, -.013], [.0, -.019], [.024, -.012], [.037, .006], [.036, .024], [.02, .039], [-.01, .045], [-.06, .046]].map(([y, z]) => new THREE.Vector3(0, top + y, zT + z)));
      ruban(k, 'invCuir', INV.cuirClair, Array.from({ length: fin(20) }, (_, i, N = fin(20)) => { const p = c.getPoint(i / (N - 1)), t = c.getTangent(i / (N - 1)); return [p.toArray(), [0, t.z, -t.y]]; }), .026, .01); rivet(k, INV.clair, .0085, [0, top - .112, zT - .021], [0, 0, -1]); }
    // piston : roue dentée à la cheville, bielle d'acier, corps de cuivre cerclé, bride haute, tuyau d'arrivée
    { const [q0, n0] = autour(.19, aP, .012), [q1] = autour(top - .2, aP, .05), V = new THREE.Vector3(n0[0], 0, n0[2]).normalize(), ry = Math.atan2(V.x, V.z);
      k.pousse(q0[0], q0[1], q0[2], ry); cz(k, 'bronze', INV.sombre, .05, .058, .016, fin(28), 0, 0, -.006); roue(k, 'bronze', INV.laiton, 13, .0125, { ep: .016, z: .024, bras: 5, a0: .2, vis: INV.acier }); cz(k, 'bronze', INV.acier, .0125, .0125, .034, 12, .0, .046, .03); k.tire();
      const A = new THREE.Vector3(q0[0], q0[1] + .046, q0[2]).addScaledVector(V, .052), B = new THREE.Vector3(q1[0], q1[1], q1[2]).addScaledVector(V, .004), D = B.clone().sub(A), L = D.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize()), 'YXZ');
      k.pousse(A.x, A.y, A.z, e.y, 1, e.x, e.z);
      k.cyl('acierFin', '#d5dbe2', .0125, .0125, L * .6, fin(16), 0, .0, 0); k.boule('bronze', INV.acier, .021, 0, 0, 0, { n: fin(16) });
      const y0 = L * .4, y1 = L * 1.02; k.tour('bronze', INV.cuivre, [[.0005, y0], [.03, y0], [.037, y0 + .006], [.037, y0 + .02], [.0315, y0 + .026], [.0315, y1 - .026], [.037, y1 - .02], [.037, y1 - .004], [.03, y1 + .004], [.018, y1 + .012], [.0005, y1 + .014]], fin(28));
      for (const t of [.3, .5, .7]) k.tore('bronze', INV.cuivreClair, .0325, .0045, 0, y0 + (y1 - y0) * t, 0, { rx: Math.PI / 2, n: fin(28) });
      for (const y of [y0 + .013, y1 - .012]) k.tour('bronze', INV.clair, [[.035, y - .01], [.0415, y - .008], [.0415, y + .008], [.035, y + .01]], fin(28));
      k.tire();
      for (const t of [.47, .93]) { // colliers de laiton qui tiennent le corps contre la tige
        const c = A.clone().addScaledVector(D, t); k.pousse(c.x, c.y, c.z, ry); k.boite('bronze', INV.laiton, .05, .034, .045, 0, -.017, -.036); k.tire();
        const br = e => Array.from({ length: fin(44) }, (_, i, N = fin(44)) => autour(c.y + e, aP + .2 + (TAU - .4) * i / (N - 1))); ruban(k, 'invCuir', INV.cuirClair, br(0), .021, .011, { leve: .012 }); for (const e of [-.0135, .0135]) piqure(k, br(e), INV.fil, { pas: .019, r: .0036, d: .0235 }); }
      const c1 = A.clone().addScaledVector(D, 1.08), c2 = autour(top - .145, 2.25, .03)[0], c3 = autour(top - .26, 2.6, .026)[0], c4 = autour(.3, 2.62, .022)[0]; tuyau(k, INV.cuivre, [[c1.x, c1.y - .01, c1.z], [c1.x + (c2[0] - c1.x) * .35, c1.y + .03, c1.z + (c2[2] - c1.z) * .35], c2, c3, c4], .0105, { brides: [0, 1], colliers: [.55], n: 40 });
    }
    b.add(monter(k));
    // semelle à ressorts : platine de laiton sous la trépointe, ressorts d'acier autour de leurs guides, patin de cuir clouté au sol
    const trace = (x, z) => uni(oeuf(x, 0, z - .14, .126, 1, .285), oeuf(x, 0, z + .075, .12, 1, .135), .05), kr = new Kit(367), NS = fin(64); kr.varie = .02;
    const contour = e => Array.from({ length: NS }, (_, i) => { const a = i / NS * TAU, [q, n] = surface((x, y, z) => trace(x, z), [Math.sin(a) * .5, 0, .08 + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]); return [q[0] + n[0] * e, q[2] + n[2] * e]; }), dalle = (m, c, e, y0, y1) => kr.plaque(m, c, contour(e - .003), y1 - y0 - .006, 0, (y0 + y1) / 2, 0, { rx: Math.PI / 2, bord: .003 });
    dalle('invCuir', o.semelle, 0, 0, .026); dalle('invCuir', INV.cuirClair, -.004, .024, .034); dalle('bronze', INV.laiton, -.01, .032, .045); dalle('bronze', INV.laiton, .0, h0 - .014, h0 + .004);
    for (const [x, z, R, t] of [[0, -.085, .07, 2.6], [0, .105, .05, 2.6], [0, .285, .064, 2.6]]) { ressort(kr, '#c3ccd6', R, .0125, .043, h0 - .012, t, x, z, 'acierFin'); kr.cyl('bronze', INV.cuivre, .017, .017, h0 - .05, fin(16), x, .04, z); for (const y of [.045, h0 - .026]) kr.cyl('bronze', INV.clair, R * .62, R * .7, .01, fin(24), x, y, z); }
    contour(.0).forEach(([x, z], i) => { if (i % Math.round(NS / 16)) return; kr.boule('bronze', INV.clair, .0066, x, h0 - .005, z, { n: 7 }); });
    g.add(monter(kr));
    const ga = nue.userData.gaine; g.userData.gaine = { sdf: (x, y, z) => ga.sdf(x, y - h0, z), haut: ga.haut + h0, marge: ga.marge };
    return habiller(g);
  };
  if (o.seule) return une(o.seule);
  // l'icône montre le flanc dehors : la botte gauche (piston vers +x) devant, l'autre derrière elle, tournée vers le dedans
  const tout = new THREE.Group(), a = une(1); tout.add(a);
  if (o.paire) { const b = une(-1); b.position.set(-.38, 0, .1); b.rotation.y = -.22; tout.add(b); }
  return tout;
}
