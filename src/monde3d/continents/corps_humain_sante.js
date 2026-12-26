/* CONTINENT « CORPS HUMAIN ET SANTÉ ». Au fond au centre le grand modèle d'anatomie sur sa rotonde ; à gauche le kiosque-cerveau et le marché, à droite le microscope et la double hélice ;
   devant, de gauche à droite : piste, fontaine du cœur et rivière aux globules, jardin de l'œil, dent en coupe, maison de santé. Détails : corps_humain_sante/*.js */
import { THREE, creerIle, gazon, fleurs, eaux, aura, debris, lucioles, lisse, fbm, distPolyligne } from '../socle/index.js';
import { Kit, C, lampadaire, banc, haie, bonhomme } from './corps_humain_sante/communs.js';
import { finir } from './corps_humain_sante/sculpt.js';
import { statue } from './corps_humain_sante/statue.js';
import { socle, moniteur, BUSTE } from './corps_humain_sante/socle.js';
import { T_COEUR } from './corps_humain_sante/coeur.js';
import { kiosque } from './corps_humain_sante/cerveau.js';
import { belvedere } from './corps_humain_sante/adn.js';
import { fontaine, globules } from './corps_humain_sante/fontaine.js';
import { oeil } from './corps_humain_sante/oeil.js';
import { dent, brosse } from './corps_humain_sante/dent.js';
import { maisonSante, asclepios } from './corps_humain_sante/soins.js';
import { piste } from './corps_humain_sante/piste.js';
import { etal, geants, assiette } from './corps_humain_sante/marche.js';
import { microscope, cellules } from './corps_humain_sante/microscope.js';
import { mainSquelette } from './corps_humain_sante/main.js';
import { jardin, dansLit, reserverLits } from './corps_humain_sante/jardin.js';
import { arche, oriflamme, tissus, arbres, rochers, parterre } from './corps_humain_sante/abords.js';
import { respire } from '../socle/respire.js';
const L = { statue: [2, -7.9], cerveau: [-7.4, -8], adn: [13.2, -7.3], marche: [-15.2, -4.3], micro: [8.7, -5.2], coeur: [-4.7, 3.4], piste: [-11.6, 7], oeil: [3.4, 7.2], dent: [9.9, 7.4], soins: [16.1, 3.2], main: [-7.2, 11] }, LAC = { x: 9.4, z: -2.35, rx: 1.75, rz: 1.05, y: .05, creux: .6 };
const COURS = [[-4.6, 5.2, .12], [-4.9, 6.6, .06], [-4.2, 8, .02], [-2.9, 9.4, 0], [-2.4, 11, -.05], [-2.6, 13.4, -.12]], TORRENT = [[18.1, -7.6, 1.95], [18.6, -6.5, 1.8], [19, -5.7, .75], [19.6, -4.9, .5], [20.6, -4.2, .3], [21.8, -3.6, .1]];
const CHEMINS = [[[2, .4], [2, -3.2]], [[-6.5, -2.4], [-6.9, -3.8], [-7.2, -5.4]], [[-12, .3], [-13.4, -1.4], [-14.6, -2.4]], [[-7.2, -5], [-10, -4.6], [-12.6, -4]], [[12.6, -1], [13, -2.6], [13.2, -4.6]], [[6.6, 1.6], [6.6, -1.2], [7.4, -3.4]], [[-4.7, -1.4], [-4.7, 1]], [[-11, 1.2], [-9.2, 2.8], [-7.4, 4.4], [-7.2, 6.2]], [[3.4, 3], [3.4, 4.4]], [[6.2, 7.4], [8, 7.4]], [[9.9, 2.4], [10.6, 4.6], [10, 6]], [[12.4, 6.6], [14.4, 6.6], [16.1, 6]], [[14.2, -.8], [13.3, 1.6], [13, 4.2], [14, 6.4]], [[2, 9.8], [5, 10.6], [8.4, 9.6]]];
for (const l of CHEMINS) l.boite = [0, 1].flatMap(i => [Math.min(...l.map(p => p[i])) - .8, Math.max(...l.map(p => p[i])) + .8]);
const surChemin = (x, z) => { let c = 9; for (const l of CHEMINS) if (x > l.boite[0] && x < l.boite[1] && z > l.boite[2] && z < l.boite[3]) c = Math.min(c, distPolyligne(l, x, z)[0]); return c; };
export default { id: 'corps_humain_sante', nom: 'Corps humain et santé', couleur: '#ff5a5f', async construire() {
  const bosse = (x, z, a, b, r, h) => h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r));
  await respire(); const ile = await creerIle({ graine: 8, bosses: .35, lianes: .7, palette: { herbe: '#5b8f34', herbe2: '#94b04a', mousse: '#74a548', roche: '#a08a7c', roche2: '#6d5a62', dalle: '#cdb793', pave: '#cdae86', sable: '#e6c9a2', cristal: '#ff8f86' },
    plats: [{ x: L.statue[0], z: L.statue[1], r: 4.4, h: .4, marge: 1.6 }, { x: 2, z: -4, r: 2.4, h: .4, marge: 1.4 }, { x: L.cerveau[0], z: L.cerveau[1], r: 2.7, h: .5, marge: 1.6 }, { x: L.adn[0], z: L.adn[1], r: 2.6, h: .45, marge: 1.6 }, { x: L.marche[0], z: L.marche[1], r: 3, h: .3, marge: 1.5 }, { x: L.micro[0], z: L.micro[1], r: 1.6, h: .35, marge: 1 }, { x: L.coeur[0], z: L.coeur[1], r: 2.3, h: .2, marge: 1 }, ...[-2.2, 0, 2.2].map(d => ({ x: L.piste[0] + d, z: L.piste[1] - .3, r: 2.6, h: .16, marge: 1 })), { x: L.oeil[0], z: L.oeil[1], r: 2.8, h: .16, marge: 1 }, { x: L.dent[0], z: L.dent[1], r: 2, h: .14, marge: 1 }, { x: L.soins[0] - .2, z: L.soins[1], r: 2.4, h: .2, marge: 1.2 }, { x: L.soins[0] + 1.8, z: L.soins[1], r: 1.9, h: .2, marge: 1.2 }, { x: L.main[0], z: L.main[1], r: 1.1, h: .1, marge: .8 }, { x: 13.2, z: 5.2, r: .8, h: .2, marge: .6 }],
    lacs: [LAC], rivieres: [{ pts: COURS, largeur: 1.4, creux: .55 }, { pts: TORRENT, largeur: 1.25, creux: .5 }], relief: (x, z) => bosse(x, z, 18.2, -8, 2.6, 2.1) + bosse(x, z, -18.5, -7, 3, 1) + .3 * lisse(-3.5, -8, z),
    sol: (x, z) => { let c = surChemin(x, z); const s = {}; if (c < .8) { c += .18 * (fbm(x * 2, z * 2) - .5); s.dalle = 1.6 * (1 - lisse(.46, .66, c)); } const place = (a, b, r) => { const u = x - a, v = z - b, l = r + .2; if (u * u + v * v > l * l) return; const d = Math.hypot(u, v); s.dalle ??= 0; s.dalle = Math.max(s.dalle, 1.5 * (1 - lisse(r - .25, r, d + .3 * (fbm(x, z) - .5)))); }; place(2, -3.4, 2.1); place(...L.coeur, 2.75); place(L.marche[0], L.marche[1] + .3, 2.9); place(L.cerveau[0], L.cerveau[1], 2.95); place(L.oeil[0], L.oeil[1], 3.05); place(16.1, 5.2, 1.7); if (dansLit(x, z)) s.terre = 1.4; return s; } });
  await respire(); ile.terrain.castShadow = ile.dessous.castShadow = false; const H = ile.hauteur, G = ile.groupe, k = new Kit(7), kt = new Kit(8), R = (x, z, r) => ile.reserver(x, z, r), bouge = []; k.varie = .035; k.eclat = 1.5;
  await respire(); for (const l of CHEMINS) for (let i = 0; i + 1 < l.length; i++) { const n = Math.ceil(Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]) / .5); for (let j = 0; j <= n; j++) R(l[i][0] + (l[i + 1][0] - l[i][0]) * j / n, l[i][1] + (l[i + 1][1] - l[i][1]) * j / n, .55); }
  /* le monument */
  await respire(); const [sx, sz] = L.statue, sy = H(sx, sz); k.dans(sx, sy, sz, 0, 1, () => socle(k)); await respire(); const S = await statue(); await respire(); S.groupe.position.set(sx, sy + BUSTE, sz); G.add(S.groupe); bouge.push(S.maj); await respire(); const M = moniteur(T_COEUR); M.groupe.position.set(sx, sy, sz); G.add(M.groupe); bouge.push(M.maj);
  /* les lieux */
  for (const f of [() => kiosque(k, G, L.cerveau[0], H(...L.cerveau), L.cerveau[1]), () => belvedere(k, G, L.adn[0], H(...L.adn), L.adn[1]), () => fontaine(k, G, L.coeur[0], H(...L.coeur), L.coeur[1]), () => piste(k, G, L.piste[0], H(...L.piste), L.piste[1], 0), () => oeil(k, G, L.oeil[0], H(...L.oeil), L.oeil[1]), () => cellules(G, LAC, finir), () => globules(ile, ile.rivieres[0], G)]) { await respire(); bouge.push(f()); }
  await respire(); dent(k, L.dent[0], H(...L.dent), L.dent[1]); await respire(); brosse(k, 9.7, H(9.7, 9.9), 9.9, .12); R(9.7, 9.9, 1.5); await respire(); mainSquelette(k, L.main[0], H(...L.main), L.main[1], .12, 1.12); await respire(); parterre(k, ile, 6.4, 11.3, 1.25); await respire(); microscope(k, L.micro[0], H(...L.micro), L.micro[1], .5, 1.12); await respire(); maisonSante(k, L.soins[0], H(...L.soins), L.soins[1]); await respire(); asclepios(k, 13.2, H(13.2, 5.2), 5.2, .92);
  await respire(); { const [x, z] = L.marche, y = H(x, z); await respire(); etal(k, x - 1.9, y, z - .7, .35, 0); await respire(); etal(k, x + .9, y, z - 1.6, 0, 3, { c1: C.turq, vendeur: { cheveux: '#c98a3a', haut: C.corail } }); await respire(); geants(k, x - .6, y, z + .75); await respire(); assiette(k, x + 2.3, y, z + 1.1); bonhomme(k, x + .3, y, z + .1, 2.8, { haut: '#8f7ad8', bras: [1.2, .3] }); }
  await respire(); { const p = ile.route.point(.045), t = ile.route.tangente(.045); arche(k, p.x, H(p.x, p.z), p.z, Math.atan2(t.x, t.z)); R(p.x, p.z, 2.2); }
  reserverLits(ile);
  /* bords de route */
  await respire(); for (const [t, s] of [[.13, 1], [.2, -1], [.29, 1], [.36, -1], [.46, 1], [.6, 1], [.69, -1], [.77, 1], [.86, -1], [.94, 1]]) { const p = ile.route.point(t), g = ile.route.tangente(t), x = p.x - g.z * s * 1.36, z = p.z + g.x * s * 1.36; if (ile.occupe(x, z, .1) && surChemin(x, z) < .7) continue; lampadaire(k, x, H(x, z), z); R(x, z, .3); }
  await respire(); for (const [x, z, c, ry] of [[-.5, -2.2, C.corail, 0], [4.5, -2.2, C.turq, 0], [-9.6, -4.8, C.corail, .2], [11, -4.2, C.turq, 0], [13.1, 7.6, C.corail, 0]]) { oriflamme(k, kt, x, H(x, z), z, c, ry); R(x, z, .4); }
  for (const [x, z, ry] of [[-.4, -3.4, PI2(1)], [4.4, -3.4, PI2(-1)], [-7.4, 2.6, .9], [-2, 2.4, -.9], [6.9, 5, -.6], [11.4, -1.9, -1.3], [12, 5.2, -.5]]) { banc(k, x, H(x, z), z, ry); R(x, z, .7); }
  jardin(k, ile, CHEMINS); rochers(k, ile, [[17.2, -8.1, .7, .2], [19.2, -7.6, .75, .1], [18.2, -8.8, .8, .3], [17.8, -5.9, .5], [19.9, -6, .5], [18.4, -4.7, .35], [20.4, -5.1, .3], [-3.6, 11.9, .35], [-1.2, 12.2, .4], [-1.5, 10.8, .22], [-19, -6.4, .7, .1], [-18, -7.6, .6, .1]]); await respire(); ile.groupe.add(finir(k), tissus(kt));
  await respire(); arbres(ile, [[3, -3.2, -9.2, 1.15], [3, 7.2, -9.4, 1.15], [7, -3.9, -10.4, 1.05], [7, 8, -10.6, 1], [1, 5.9, -11.6, 1.05], [4, -1.9, -11.6, 1.05], [8, 10.2, -8.9, 1.1], [1, -10.9, -6.9, .95], [4, -11.6, -9.4, 1.1], [0, -18.6, -2.2, .95], [8, -18.6, .1, .8], [1, 16.4, -5.6, 1], [0, 16.4, -9.2, 1.1], [4, 20, 1.2, .8], [2, 19.2, 6, .8], [8, 14.9, 7.9, .75], [1, -17.4, 6.4, .8], [4, -12.6, 10.4, .7]]);
  await respire(); fleurs(ile, { n: 360, couleurs: ['#ffffff', '#ff8f80', '#ffd6c8', '#7fd6d0'], graine: 3, zone: (x, z) => lisse(.42, .62, fbm(x * .8 + 5, z * .8)) }); await gazon(ile, { n: 9400 }); await respire(); eaux(ile, { couleur: '#49c3cf', fond: '#167a92' }); await respire(); aura(ile, this.couleur); await respire(); lucioles(ile, { n: 60, couleur: '#ffd0b0' }); await respire(); const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t, dt) { d(t); for (const f of bouge) f(t, dt); }, vues: { statue: { cible: [2, 5.6, -7.5], dist: 25, az: 10, el: 16 }, cerveau: { cible: [-7.4, 2.6, -8], dist: 14, az: -10, el: 18 }, helice: { cible: [12, 3.6, -6.5], dist: 20, az: -8, el: 18 }, coeur: { cible: [-4.6, 1.2, 4.4], dist: 12, az: 8, el: 24 } } };
} };
const PI2 = s => s * Math.PI / 2;
