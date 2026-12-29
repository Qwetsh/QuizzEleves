/* Outils de l'île « Drapeaux et symboles » : ceux de « Pays et capitales » (kit, lot sans ombre, sculpture), plus la palette du port des pavillons. */
export * from '../pays_capitales/base.js';
import { perche as perche0, une, THREE, PI, TAU, sin, cos, max, allege, geo } from '../pays_capitales/base.js';
/* Pierre claire, mer, or des hampes, acier du heaume */
export const D = { pierre: '#ead9b8', pierre2: '#d6bf96', pierreF: '#a8906c', brique: '#c8694a', chaux: '#fbf3e4', or: '#ffc24a', orF: '#c98f2e', acier: '#b9c4d6', acierF: '#7f8ca6', bois: '#8a5a38', boisC: '#c08a55', boisF: '#54362a', mer: '#1f86c8', nuit: '#26305a', noir: '#241f2a', blanc: '#fffaf0', rouge: '#d8362f', bleu: '#2f7fd0', vert: '#3f9a52', jaune: '#ffc93a', violet: '#7a4fb0', orange: '#f0803a', turquoise: '#2fb5b0', rose: '#ec6f9a', corde: '#e2cba0' };
/* Les quatre maisons rivales, de notre invention : loutre, navet, chaussette, poulpe. [fond, métal ou second émail, sombre] */
export const MAISONS = { loutre: ['#2766b8', '#ffd05a', '#173f7a'], navet: ['#7d49a8', '#f6eedf', '#4c2a6e'], chaussette: ['#cf3535', '#ffd05a', '#8a1f28'], poulpe: ['#12908c', '#ffb45a', '#0a5a60'] };
export const dore = (k, c, a, b, r, r2 = r, n = 7) => perche0(k, c, a, b, r, r2, 'metal', n);
/* Demi-tour d'angle vers une cible : quelqu'un en (x, z) regarde (a, b) */
export const vers = (x, z, a, b) => Math.atan2(a - x, b - z);
/* Grande forme lisse tournée, peu de facettes */
export const oeuf = (k, m, c, r, x, y, z, t = {}) => k.add(m, une('ds-oeuf' + (t.n || 14), () => new THREE.SphereGeometry(1, t.n || 14, Math.round((t.n || 14) * .7))), c, { ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) });
export const cercle = (n, r, a0 = 0, sy = 1) => Array.from({ length: n }, (_, i) => [cos(a0 + i / n * TAU) * r, sin(a0 + i / n * TAU) * r * sy]);
/* Surface paramétrée, endroit choisi */
export const surf = (f, n, m, inv = false) => { const P = []; n = allege() ? max(3, Math.round(n * .6)) : n; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = f(i / n, j / m), b = f((i + 1) / n, j / m), c = f((i + 1) / n, (j + 1) / m), d = f(i / n, (j + 1) / m); P.push(...(inv ? [a, c, b, a, d, c] : [a, b, c, a, c, d]).flat()); } const g = geo(P); return lisserNormales(g); };
/* Normales douces : on moyenne celles des sommets confondus */
function lisserNormales(g) { const p = g.attributes.position.array, n = g.attributes.normal.array, M = new Map(), cle = i => Math.round(p[i] * 500) + '|' + Math.round(p[i + 1] * 500) + '|' + Math.round(p[i + 2] * 500); for (let i = 0; i < p.length; i += 3) { const c = cle(i), q = M.get(c) || [0, 0, 0]; q[0] += n[i]; q[1] += n[i + 1]; q[2] += n[i + 2]; M.set(c, q); } for (let i = 0; i < p.length; i += 3) { const q = M.get(cle(i)), l = Math.hypot(...q) || 1; n[i] = q[0] / l; n[i + 1] = q[1] / l; n[i + 2] = q[2] / l; } return g; }
/* Silhouette d'ombre : invisible à l'image, elle ne sert qu'aux cartes d'ombre. À garder plus mince que le corps */
const muet = () => une('ds-muet', () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
export const ombre = (g, forme, t = {}) => { const m = new THREE.Mesh(forme, muet()); m.position.set(t.x || 0, t.y || 0, t.z || 0); m.scale.set(t.sx || 1, t.sy || 1, t.sz || 1); m.castShadow = true; m.name = 'ombre'; g.add(m); return m; };
export { PI, TAU };
