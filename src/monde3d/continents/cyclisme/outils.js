/* Outils de l'île « Cyclisme » : ceux de « Sports mécaniques » (coques, carrosseries, habitants), plus la palette d'un jour de juillet et quelques raccourcis. */
export * from '../sports_mecaniques/outils.js';
import { THREE, Kit, lot, mobile, garde, geo, poser, perche, PI, TAU, sin, cos, abs, max, min, hypot, K as KS } from '../sports_mecaniques/outils.js';
export const K = { ...KS, noir: '#22212b', bitume: '#6b7086', bitume2: '#7b8198', jaune: '#ffcf1f', vert: '#2fae4e', pois: '#e6262e', blanc: '#fdfaf2', bleu: '#2a78dc', rose: '#ff6fae', orange: '#ff8226', violet: '#7a4fd0', turquoise: '#1fb6b2', tournesol: '#ffc21a', coeur: '#6a4327', lavande: '#8f6fe0', lavande2: '#a98bf0', ble: '#e8c463', paille: '#f0d27c', pierre: '#e8dcc6', pierre2: '#cdbfa8', zinc: '#8fa0b8', tuile: '#d9714a', chrome: '#cdd4e2', caout: '#2b2a35' };
/* Les seize teintes de maillots des équipes (principale, seconde), toutes inventées */
export const EQUIPES = [['#2a78dc', '#ffffff'], ['#ff8226', '#2b2f55'], ['#1fb6b2', '#ffe14a'], ['#7a4fd0', '#ffd23a'], ['#e23b6d', '#ffffff'], ['#33405f', '#ff8226'], ['#8fcf3a', '#2b2f55'], ['#f4f1ea', '#2a78dc']];
export const PEAU = ['#f3c3a0', '#e0a279', '#bd8055', '#8f5a3b', '#f8d3b8'];
export const vec = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
/* Une forme mise en mémoire à partir d'un dessin fait au kit : rend une géométrie colorée unique (tout en matière lisse) */
export const TOUT = { tissu: 'lisse', metal: 'lisse', bois: 'lisse', os: 'lisse', planches: 'lisse', platre: 'lisse', ecorce: 'lisse', chaume: 'lisse', pierre: 'lisse', neige: 'lisse', brique: 'lisse', roche: 'lisse' };
export const forme = (cle, f) => garde('cy-' + cle, () => { const k = new Kit(5).fondre(TOUT); k.varie = 0; f(k); const l = k.lots.lisse, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(l.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(l.c, 3)); return g; });
/* Un anneau d'objets qui tournent, un groupe posé… : place un objet animé (qui a groupe et maj) */
export const instances = (g, mat, n, ombre = false) => { const I = new THREE.InstancedMesh(g, mat, n); I.castShadow = ombre; I.receiveShadow = true; I.frustumCulled = false; I.userData.vif = true; return I; };
