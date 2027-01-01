/* MODULE : boîtier de science-fiction, une silhouette par forme, un emblème lisible sur sa face (moduleOutils.js : symbole), voyants qui luisent.
   module({ forme, …réglages de la forme }) ; chaque forme a ses réglages par défaut (DEFAUTS), que l'on remplace un à un.
   - cartouche : plaque à coin coupé, étiquette encadrée (emblème), languette de contacts dorés en bas, gemmes ;
   - drapeaux : cube, écran au globe, mât et drapeau à bandes qui flotte ;
   - coffre : coffre-fort peint, porte à charnières, cadran, poignée, voyant, pièces empilées dessus ;
   - disque : disque de programme, bord irisé, étiquette et œil dont la pupille est le trou du disque ;
   - prisme : bloc hexagonal debout, panneau, filet lumineux, emblème (haut-parleur barré) ;
   - palet : palet à anneau lumineux, émetteur, faisceau et épingle de carte en hologramme au-dessus ;
   - bouclier : écu, panneau clair, filet lumineux, emblème (épées barrées), gemme ;
   - oeuf : coque ovoïde au motif de camouflage, ceinture, médaillon à l'œil fermé, trois pieds ;
   - portail : anneau sur socle, gemmes serties, tourbillon lumineux ;
   - portable : ordinateur portable ouvert, clavier, écran de code et invite.
   Repère : face (emblème, écran) vers +z, y vers le haut ; l'objet repose sur y = 0 ou est centré (la vitrine recentre). */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, rgb, bruit3, oeuf as oeufSdf } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { symbole, habiller, rectA, rond, ngone, arrondi, PI } from './moduleOutils.js';

const melange = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const anneauP = (r0, r1, a0, a1, n = 6) => [...Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.cos(a) * r1, Math.sin(a) * r1]; }), ...Array.from({ length: n + 1 }, (_, i) => { const a = a1 + (a0 - a1) * i / n; return [Math.cos(a) * r0, Math.sin(a) * r0]; })];
const autour = (pts, cy, q) => pts.map(([x, y]) => [x * q, cy + (y - cy) * q]);

const DEFAUTS = {
  cartouche: { corps: '#d9a84e', corpsNom: 'or', clair: '#f6dc8a', etiquette: '#0e1428', contacts: '#e0ae48', languette: '#1a1c22',
    symbole: { nom: 'duel', m: 'lueur', c: '#c8101c', mA: 'lueur', accent: '#1048c8' }, gemmes: null },
  drapeaux: { corps: '#5d6a78', corpsNom: 'email', ecran: '#0d1820', globe: '#0f8fb0', mat: '#8f8a80', matNom: 'acier', bandes: ['#1f4fb8', '#f2efe6', '#d42a2a'] },
  coffre: { corps: '#34485a', corpsNom: 'email', porte: '#3e5468', metal: '#c3ccd8', metalNom: 'argent', cadran: '#d9a84e', cadranNom: 'or', voyant: '#18c040', gemme: '#2fbf4a', piece: '#e0ae48', pieces: 4 },
  disque: { argent: '#c8ccd4', etiquette: '#3a1260', oeil: '#efe4fb', iris: '#7a10d0', pupille: '#0c0610', irise: ['#e8a0c0', '#a0d0f0', '#b8f0a8', '#f0e090'] },
  prisme: { corps: '#c3ccd8', corpsNom: 'argent', panneau: '#141e44', filet: '#1450c8', symbole: { nom: 'muet', c: '#f2efe6', accent: '#b8000e', mA: 'lueur' } },
  palet: { corps: '#5c636d', corpsNom: 'email', anneau: '#d05000', epingle: '#e05800', trou: '#fff2dc' },
  bouclier: { corps: '#c3ccd8', corpsNom: 'argent', panneau: '#eef2f8', filet: '#1858d8', gemme: '#2f6fe0',
    symbole: { nom: 'epees', c: '#2a56d0', accent: '#8a93a0', mA: 'argent' }, barre: '#b8000e' },
  oeuf: { camo: ['#3b5a24', '#6b7a3a', '#26301a', '#7a5a32'], metal: '#c3ccd8', metalNom: 'argent', medaillon: '#1c2a18', oeil: '#9ae060' },
  portail: { metal: '#d9a84e', metalNom: 'or', clair: '#f6dc8a', fond: '#04182c', tourbillon: '#0870b0', coeur: '#58d4f0', gemme: '#38c8e0' },
  portable: { corps: '#1c1f27', corpsNom: 'email', touche: '#2c313c', lisere: '#d9a84e', lisereNom: 'or', ecran: '#04100a', code: '#0a6a24', invite: '#10b838', clavier: '#0ea838' },
};

const FORMES = {
  cartouche(k, o) {
    const W = .4, H = .5, D = .09, zf = D / 2 + .012;
    k.plaque(o.corpsNom, o.corps, arrondi([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2 - .08], [W / 2 - .08, H / 2], [-W / 2, H / 2]], .035), D, 0, 0, 0, { bord: .012 });
    for (let i = 0; i < 3; i++) k.boite(o.corpsNom, o.clair, .2, .009, .008, -.06, H / 2 - .055 - i * .02, zf - .002);   // rainures de prise
    k.plaque(o.corpsNom, o.clair, rectA(.35, .31, .04), .012, 0, -.04, zf, { trous: [rectA(.32, .28, .028)] });
    k.plaque('email', o.etiquette, rectA(.33, .29, .03), .008, 0, -.04, zf - .001);
    symbole(k, o.symbole.nom, { ...o.symbole, x: 0, y: -.04, z: zf + .003, s: .175, e: .06 });
    k.boite(o.languette, o.languette, .3, .05, .05, 0, -H / 2 - .05, 0);
    for (let i = 0; i < 9; i++) k.boite('or', o.contacts, .02, .038, .006, (i - 4) * .031, -H / 2 - .046, .026);
    if (o.gemmes) o.gemmes.forEach((c, i) => { const x = (i ? 1 : -1) * .145; k.tore(o.corpsNom, o.clair, .022, .006, x, -.215, zf, { n: 16 }); k.boule('gemme', c, .019, x, -.215, zf + .004, { n: 8, sz: .6 }); });
  },
  drapeaux(k, o) {
    const S = .32, zf = S / 2;
    k.boite(o.corpsNom, o.corps, S, S, S, 0, 0, 0);
    k.plaque('email', o.ecran, rectA(S * .74, S * .74, .03), .01, 0, S / 2, zf + .003);
    symbole(k, 'globe', { m: 'lueur', c: o.globe, x: 0, y: S / 2, z: zf + .008, s: S * .28, e: .045 });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) k.boule(o.matNom, o.mat, .011, sx * (S / 2 - .025), S / 2 + sy * (S / 2 - .025), zf + .002, { n: 8, sz: .5 });
    // mât planté sur le dessus, drapeau à trois bandes qui flotte vers la droite
    const mx = -S * .3, mz = -S * .05, Hm = .42, fw = .32, fh = .19, yt = S + Hm - .025;
    k.cyl(o.matNom, o.mat, .028, .034, .022, 16, mx, S, mz);
    k.cyl(o.matNom, o.mat, .009, .009, Hm, 10, mx, S, mz);
    k.boule(o.matNom, '#c9a24a', .02, mx, S + Hm + .012, mz, { n: 12 });
    const nb = o.bandes.length;
    o.bandes.forEach((c, i) => {
      const g = new THREE.BoxGeometry(fw / nb, fh, .008, 10, 4, 1), p = g.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const u = Math.max(0, Math.min(1, (i + (p.getX(j) / (fw / nb) + .5)) / nb)), x = mx + .01 + u * fw;
        p.setXYZ(j, x, yt - fh / 2 + p.getY(j) - .025 * u * u, mz + p.getZ(j) + .035 * Math.sin(u * PI * 2.1) * Math.pow(u, .7));
      }
      g.computeVertexNormals(); k.add('drap', g, c);
    });
  },
  coffre(k, o) {
    const S = .34, H = .32, D = .3, y0 = .022, zf = D / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.boite(o.corpsNom, '#1e262e', .05, y0 + .002, .05, sx * (S / 2 - .04), 0, sz * (D / 2 - .04));
    k.boite(o.corpsNom, o.corps, S, H, D, 0, y0, 0);
    const yc = y0 + H / 2;
    k.plaque(o.metalNom, o.metal, rectA(S * .86, H * .84, .025), .01, 0, yc, zf + .002, { trous: [rectA(S * .8, H * .78, .02)] });
    k.boite(o.corpsNom, o.porte, S * .8, H * .78, .014, 0, yc - H * .39, zf);
    for (const dy of [-1, 1]) k.cyl(o.metalNom, o.metal, .013, .013, .06, 12, -S * .43, yc + dy * H * .26 - .03, zf + .01);
    // cadran : couronne graduée, bouton, gemme
    const dx = -.035, Z = zf + .014;
    k.cyl(o.metalNom, o.metal, .078, .08, .012, 40, dx, yc - .006, Z, { rx: PI / 2 });
    k.cyl(o.cadranNom, o.cadran, .064, .068, .02, 40, dx, yc - .01, Z + .008, { rx: PI / 2 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.boite(o.metalNom, '#2a2f36', .006, .016, .004, dx + Math.cos(a) * .052, yc + Math.sin(a) * .052 - .008, Z + .02, 0, 0, a - PI / 2); }
    k.cyl(o.cadranNom, '#f6dc8a', .026, .03, .03, 20, dx, yc - .015, Z + .014, { rx: PI / 2 });
    k.boule('gemme', o.gemme, .016, dx, yc, Z + .034, { n: 8, sz: .6 });
    // poignée en barre, voyant
    const hx = S * .3;
    for (const dy of [-1, 1]) k.cyl(o.metalNom, o.metal, .011, .011, .03, 10, hx, yc + dy * .055 - .015, Z + .002, { rx: PI / 2 });
    k.tube(o.metalNom, o.metal, [[hx, yc - .07, Z + .03], [hx, yc - .055, Z + .032], [hx, yc + .055, Z + .032], [hx, yc + .07, Z + .03]], .013, 16, 10);
    k.dome('lueur', o.voyant, .012, hx, yc + H * .29, Z - .006, { rx: PI / 2, n: 12 });
    // pièces d'or empilées sur le coffre, une posée de chant
    for (let i = 0; i < o.pieces; i++) { const r = .055; k.cyl(o.cadranNom, o.piece, r, r, .016, 28, .05 + (i % 2) * .006, y0 + H + i * .017, -.02 + (i % 3) * .004); k.tore(o.cadranNom, '#f6dc8a', r - .004, .003, .05, y0 + H + i * .017 + .016, -.02, { rx: PI / 2, n: 28 }); }
    k.cyl(o.cadranNom, o.piece, .05, .05, .016, 28, -.075, y0 + H + .034, .02, { rx: PI / 2 - .25, rz: .35 });
  },
  disque(k, o) {
    const R = .5, e = .016, rh = .075, z1 = e / 2;
    k.plaque('argent', o.argent, rond(R, 96), e, 0, 0, 0, { trous: [rond(rh, 40)] });
    const n = 72, ni = o.irise.length; for (let i = 0; i < n; i++) { const q = i / n * ni; k.plaque('miroir', melange(o.irise[q | 0], o.irise[((q | 0) + 1) % ni], q % 1), anneauP(R * .915, R * .992, i / n * PI * 2, (i + 1.02) / n * PI * 2, 2), .003, 0, 0, z1 + .001); }
    k.plaque('email', o.etiquette, rond(R * .9, 96), .004, 0, 0, z1 + .002, { trous: [rond(.2, 48)] });
    k.plaque('vitre', '#dfe8f2', rond(.2, 48), .003, 0, 0, z1 + .001, { trous: [rond(.12, 40)] });
    // œil : amande pâle, iris qui luit, pupille noire autour du trou
    const am = []; for (let i = 0; i <= 30; i++) { const t = -1 + 2 * i / 30; am.push([t * .42, .22 * (1 - t * t) ** .85]); } for (let i = 29; i >= 1; i--) { const t = -1 + 2 * i / 30; am.push([t * .42, -.22 * (1 - t * t) ** .85]); }
    k.plaque('email', o.oeil, am, .004, 0, 0, z1 + .005, { trous: [rond(.195, 48)] });
    k.plaque('lueur', o.iris, rond(.19, 48), .004, 0, 0, z1 + .005, { trous: [rond(.115, 40)] });
    k.plaque('email', o.pupille, rond(.118, 40), .004, 0, 0, z1 + .004, { trous: [rond(rh + .004, 40)] });
    k.tore('argent', '#e6eaf0', rh + .002, .006, 0, 0, z1, { n: 32 });
    for (const [a, r, t] of [[2.2, .36, .03], [.75, .37, .024], [4.3, .34, .02]]) k.plaque('lueur', o.iris, [[0, t * 1.6], [t * .35, t * .35], [t * 1.6, 0], [t * .35, -t * .35], [0, -t * 1.6], [-t * .35, -t * .35], [-t * 1.6, 0], [-t * .35, t * .35]], .004, Math.cos(a) * r, Math.sin(a) * r, z1 + .005);
  },
  prisme(k, o) {
    const R = .26, D = .13, zf = D / 2 + .01, hex = q => arrondi(ngone(R * q, 6, PI / 2), .03 * q);
    k.plaque(o.corpsNom, o.corps, hex(1), D, 0, 0, 0, { bord: .01 });
    k.plaque('lueur', o.filet, hex(.88), .006, 0, 0, zf, { trous: [hex(.83)] });
    k.plaque('email', o.panneau, hex(.8), .012, 0, 0, zf);
    symbole(k, o.symbole.nom, { ...o.symbole, x: 0, y: 0, z: zf + .006, s: R * .5, e: .06 });
    ngone(R * .935, 6, PI / 2).forEach(([x, y]) => k.boule(o.corpsNom, '#8f97a4', .011, x, y, zf - .004, { n: 8, sz: .6 }));
  },
  palet(k, o) {
    const R = .22, h = .066;
    k.tour(o.corpsNom, o.corps, [[.0001, 0], [R - .02, 0], [R, .016], [R, .05], [R - .016, h], [.09, h], [.086, h + .006], [.0001, h + .006]], 56);
    k.tore('lueur', o.anneau, R + .002, .0075, 0, .033, 0, { rx: PI / 2, n: 72 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.boite(o.corpsNom, '#3c424b', .03, .012, .01, Math.sin(a) * (R - .03), h - .004, Math.cos(a) * (R - .03), a); }
    k.tore(o.corpsNom, '#3a3f47', .074, .01, 0, h + .004, 0, { rx: PI / 2, n: 40 });
    k.dome('lueur', o.anneau, .066, 0, h + .002, 0, { sy: .32, n: 32 });
    // hologramme : faisceau qui se resserre sur la pointe de l'épingle
    const yp = .17, Rp = .095, cp = .19;
    k.cyl('halo', o.anneau, .006, .06, yp - h - .006, 32, 0, h + .008, 0, { ouvert: true });
    const prof = [[.0001, 0]]; const tx = Rp * Math.sin(PI * 2 / 3), ty = cp + Rp * Math.cos(PI * 2 / 3);
    for (let i = 1; i <= 6; i++) prof.push([tx * i / 6, ty * i / 6]);
    for (let i = 1; i <= 16; i++) { const f = PI * 2 / 3 * (1 - i / 16); prof.push([Math.max(.0001, Rp * Math.sin(f)), cp + Rp * Math.cos(f)]); }
    k.tour('lueur', o.epingle, prof, 40, 0, yp, 0);
    k.cyl('lueur', o.trou, .04, .04, .03, 28, 0, yp + cp - .015, Rp - .006, { rx: PI / 2 });
  },
  bouclier(k, o) {
    const w = .23, top = .27, bot = -.31, cy = -.03, cont = [[w, top], [.07, top], [0, top + .03], [-.07, top], [-w, top]];
    for (let i = 1; i <= 14; i++) { const t = i / 14, u = Math.max(0, (t - .3) / .7); cont.push([-w * (1 - u ** 1.8), top + t * (bot - top)]); }
    for (let i = 13; i >= 1; i--) { const t = i / 14, u = Math.max(0, (t - .3) / .7); cont.push([w * (1 - u ** 1.8), top + t * (bot - top)]); }
    const C = arrondi(cont, .025, 3), D = .08, zf = D / 2 + .012;
    k.plaque(o.corpsNom, o.corps, C, D, 0, 0, 0, { bord: .012 });
    k.plaque('lueur', o.filet, autour(C, cy, .9), .006, 0, 0, zf, { trous: [autour(C, cy, .85)] });
    k.plaque('email', o.panneau, autour(C, cy, .82), .012, 0, 0, zf);
    symbole(k, o.symbole.nom, { ...o.symbole, x: 0, y: -.025, z: zf + .006, s: .16, e: .06, angle: .4 });
    symbole(k, 'interdit', { mA: 'lueur', accent: o.barre, x: 0, y: -.025, z: zf + .012, s: .185, e: .05 });
    if (o.gemme) { k.tore(o.corpsNom, '#eef2f6', .02, .006, 0, top - .035, zf + .004, { n: 16 }); k.boule('gemme', o.gemme, .018, 0, top - .035, zf + .008, { n: 8, sz: .6 }); }
  },
  oeuf(k, o, g) {
    const a = .17, b = .23, C = o.camo.map(rgb);
    const f = (x, y, z) => { const t = 1 - .13 * (y / b); return oeufSdf(x, y, z, a * t, b, a * t); };
    const couleur = (x, y, z) => { const n1 = bruit3(x * 8 + 3, y * 8, z * 8), n2 = bruit3(x * 7 - 11, y * 7 + 5, z * 7 + 2); let c = C[1]; if (n1 > .56) c = C[0]; if (n1 < .36) c = C[3]; if (n2 > .62) c = C[2]; return c; };
    g.add(piece('lisse', sculpte(f, [-a - .03, -b - .02, -a - .03, a + .03, b + .02, a + .03], .005, { couleur, ombre: .25 })));
    k.tore(o.metalNom, o.metal, a + .004, .012, 0, 0, 0, { rx: PI / 2, n: 64 });
    k.cyl(o.metalNom, o.metal, .072, .076, .03, 36, 0, -.015, a - .004, { rx: PI / 2 });
    k.cyl('email', o.medaillon, .058, .058, .012, 36, 0, -.006, a + .012, { rx: PI / 2 });
    symbole(k, 'oeilFerme', { m: 'lueur', c: o.oeil, x: 0, y: .006, z: a + .018, s: .046, e: .06 });
    k.dome(o.metalNom, o.metal, .035, 0, b * .97, 0, { sy: .5, n: 20 });
    for (let i = 0; i < 3; i++) { const t = i / 3 * PI * 2 + PI / 6, s = Math.sin(t), c = Math.cos(t); k.tube(o.metalNom, o.metal, [[s * .09, -b * .72, c * .09], [s * .14, -b * .95, c * .14], [s * .16, -b - .04, c * .16]], .012, 12, 8); k.cyl(o.metalNom, o.metal, .022, .026, .012, 14, s * .16, -b - .05, c * .16); }
  },
  portail(k, o) {
    const R = .25, r = .042, yb = .05, yc = yb + .03 + R + r;
    k.tour(o.metalNom, o.metal, [[.0001, 0], [.21, 0], [.21, .025], [.17, .04], [.11, yb], [.0001, yb]], 48);
    k.tore(o.metalNom, o.clair, .19, .007, 0, .03, 0, { rx: PI / 2, n: 48 });
    for (const s of [-1, 1]) k.tube(o.metalNom, o.metal, [[s * .1, yb - .005, 0], [s * .15, yb + .04, 0], [s * Math.sin(.62) * (R + r * .4), yc - Math.cos(.62) * (R + r * .4), 0]], .024, 16, 10);
    k.tore(o.metalNom, o.metal, R, r, 0, yc, 0, { n: 80 });
    for (const z of [-1, 1]) k.tore(o.metalNom, o.clair, R - r * .95, r * .26, 0, yc, z * r * .55, { n: 64 });
    for (let i = 0; i < 6; i++) { const t = i / 6 * PI * 2; k.tore(o.metalNom, o.clair, .022, .006, Math.sin(t) * R, yc + Math.cos(t) * R, r * .92, { n: 16 }); k.boule('gemme', o.gemme, .02, Math.sin(t) * R, yc + Math.cos(t) * R, r * .95, { n: 8, sz: .7 }); }
    k.plaque('email', o.fond, rond(R - r * .6, 64), .01, 0, yc, 0);
    for (let arm = 0; arm < 3; arm++) for (let s = 0; s < 3; s++) {
      const pts = []; for (let j = 0; j <= 10; j++) { const t = Math.min(1, (s + j / 10 * 1.12) / 3), rr = (R - r * 1.1) * (1 - t) + .012, an = arm * PI * 2 / 3 + t * PI * 2.2; pts.push([Math.cos(an) * rr, yc + Math.sin(an) * rr, .008 + t * .01]); }
      k.tube('lueur', melange(o.tourbillon, o.coeur, s / 2.6), pts, .015, 20, 8);
    }
    k.boule('lueur', o.coeur, .05, 0, yc, .012, { sz: .35, n: 20 });
  },
  portable(k, o) {
    const W = .5, D = .34, hb = .026;
    k.boite(o.corpsNom, o.corps, W, hb, D, 0, 0, 0);
    k.boite(o.lisereNom, o.lisere, W + .004, .007, .008, 0, hb - .008, D / 2 - .002);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) { const lu = r === 1 && c >= 1 && c <= 3 || r === 2 && c === 2; k.boite(lu ? 'lueur' : o.corpsNom, lu ? o.clavier : o.touche, .033, .008, .033, (c - 5) * .04, hb, -.135 + r * .04); }
    k.boite(o.corpsNom, o.touche, .2, .008, .033, 0, hb, .025);
    k.boite(o.corpsNom, '#262a33', .14, .003, .065, 0, hb, D / 2 - .06);
    k.cyl(o.lisereNom, o.lisere, .014, .014, W * .86, 16, 0, hb + .002 - W * .43, -D / 2 + .012, { rz: PI / 2 });
    k.pousse(0, hb + .004, -D / 2 + .014, 0, 1, -.3);
    const Hl = .34;
    k.boite(o.corpsNom, o.corps, W, Hl, .02, 0, 0, -.012);
    k.plaque(o.lisereNom, o.lisere, rectA(W, Hl, .02), .005, 0, Hl / 2, -.0005, { trous: [rectA(W - .02, Hl - .02, .014)] });
    k.plaque('email', o.ecran, rectA(W - .05, Hl - .06, .014), .004, 0, Hl / 2 + .006, .0005);
    [[.06, .22], [.1, .13], [.135, .2], [.17, .09], [.205, .16]].forEach(([y, l], i) => k.boite('lueur', o.code, l, .012, .003, -.19 + l / 2 + (i % 2) * .02, Hl - .035 - y + .03, .002));
    symbole(k, 'invite', { m: 'lueur', c: o.invite, x: .02, y: .085, z: .002, s: .08, e: .04 });
    k.tire();
  },
};

export function module(P = {}) {
  const forme = P.forme || 'drapeaux', D = DEFAUTS[forme];
  if (!D) throw new Error(`Module : forme inconnue ${forme}`);
  const o = { ...D, ...P }; if (D.symbole) o.symbole = { ...D.symbole, ...(P.symbole || {}) };
  const k = new Kit(67); k.varie = .02;
  const g = new THREE.Group();
  FORMES[forme](k, o, g);
  g.add(habiller(monter(k)));
  return g;
}
