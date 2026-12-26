/* LES LIEUX ET LES RISQUES : l'échoppe de la marchande, le piège posé sur une case, le parchemin à graver. */
import { THREE, Kit, hasard } from '../../socle/index.js';
import { finir, etoile, gemme, corne, scintilles } from '../../plateau/pieces/formes.js';
import { socle } from '../../plateau/pieces/socles.js';
import { fiole, lueur, clore } from '../../menus/commun/objets.js';
import { pilePieces } from '../../menus/boutique/pieces.js';

/* Une échoppe de marché : étal garni, auvent rayé, lanterne et enseigne à la pièce */
const echoppe = {
  faire() {
    const G = new THREE.Group(); const k = new Kit(12); const r = hasard(4); k.varie = 0.05; k.cyl('platre', '#8f7f78', 1.62, 1.7, 0.1, 48, 0, 0, 0, { sz: 0.7 }); k.cyl('platre', '#cbbca6', 1.52, 1.58, 0.08, 48, 0, 0.1, 0, { sz: 0.7 }); k.pousse(0, 0.18, 0);
    for (let i = 0; i < 9; i++) k.boite('planches', r.de(['#8a5530', '#7a4726', '#96603a']), 0.245, 0.56, 0.08, -1 + i * 0.25, 0, 0.42); for (const x of [-1, 1]) k.boite('planches', '#7a4726', 0.08, 0.56, 0.8, x * 1.1, 0, 0.05); k.boite('bois', '#a86f40', 2.44, 0.09, 1.02, 0, 0.56, 0.05); k.boite('metal', '#ffc552', 2.46, 0.03, 0.03, 0, 0.58, 0.57); k.pousse(0, 0.28, 0.47); k.plaque('metal', '#ffc552', etoile(0.17, 0.08, 8), 0.03, 0, 0, 0, { bord: 0.012 }); k.tire();
    for (const x of [-1.08, 1.08]) for (const z of [-0.36, 0.44]) k.cyl('bois', '#5a3520', 0.045, 0.055, z > 0 ? 1.52 : 1.86, 10, x, 0, z); k.boite('planches', '#5a3520', 2.2, 1.2, 0.05, 0, 0.1, -0.4); k.boite('bois', '#8a5530', 2.1, 0.05, 0.26, 0, 1.02, -0.26);
    for (let i = 0; i < 10; i++) { const x = -1.26 + (i + 0.5) * 0.252; const c = i % 2 ? '#f6e6c4' : '#c8322e'; k.pousse(x, 1.7, 0.1, 0, 1, 0.34); k.boite('tissu', c, 0.254, 0.035, 1.28, 0, 0, 0); k.tire(); k.pousse(x, 1.47, 0.71); k.plaque('tissu', c, [[-0.127, 0], [0.127, 0], [0.127, -0.1], [0.07, -0.18], [-0.07, -0.18], [-0.127, -0.1]].reverse(), 0.03, 0, 0, 0); k.tire(); }
    fiole(k, 'ronde', '#ff4a7a', 0.34, -0.86, 0.65, 0.18); fiole(k, 'ronde', '#46c8ff', 0.26, -0.56, 0.65, 0.34); fiole(k, 'ronde', '#7be04a', 0.3, -0.62, 0.65, -0.02); pilePieces(k, 0.02, 0.65, 0.34, 9, 0.085); pilePieces(k, 0.2, 0.65, 0.24, 5, 0.085, 2); gemme(k, '#ff5aa8', 0.08, 0.16, 0.5, 0.7, 0.36, { double: true }); gemme(k, '#8a5bff', 0.09, 0.2, 0.72, 0.72, 0.26, { double: true, rz: 0.2 });
    k.boite('bois', '#6b3a1c', 0.4, 0.2, 0.28, 0.74, 0.65, -0.06); k.boite('metal', '#ffc552', 0.42, 0.04, 0.3, 0.74, 0.75, -0.06); for (let i = 0; i < 6; i++) { const x = -0.8 + i * 0.32; if (i % 2) k.boite('lisse', r.de(['#7d2b35', '#2d4f7c', '#3d6b45']), 0.12, 0.26, 0.18, x, 1.07, -0.26); else fiole(k, 'ronde', r.de(['#ffb52e', '#a45aff', '#46c8ff']), 0.24, x, 1.07, -0.24); }
    k.eclat = 1.3; for (const x of [-1.2, 1.2]) { k.boite('metal', '#4a3a3a', 0.12, 0.03, 0.12, x, 1.36, 0.72); k.boite('lumineux', '#ffb95a', 0.085, 0.13, 0.085, x, 1.22, 0.72); k.boite('metal', '#4a3a3a', 0.11, 0.025, 0.11, x, 1.19, 0.72); } k.tire();
    const g = clore(k); G.add(g); const e = new Kit(3); e.varie = 0; e.cyl('metal', '#ffc552', 0.3, 0.3, 0.06, 40, 0, 0, 0.03, { rx: Math.PI / 2 }); e.tore('metal', '#fff0c0', 0.26, 0.022, 0, 0, 0.065, { n: 40 }); e.plaque('metal', '#fff0c0', etoile(0.17, 0.075), 0.03, 0, 0, 0.06, { bord: 0.008 }); const p = finir(e); p.position.set(0, 2.28, 0.3); G.add(p); const l = lueur(4, '#ffb45a', 0.24); l.position.set(0, 1.1, -0.9); G.add(l);
    return { groupe: G, haut: 2.75, bas: 0.15, large: 3.4, pente: 0.12, feu: { couleur: '#ffb45a', force: 2.6, y: 1.2, z: 1.3 }, maj(t) { p.rotation.y = 0.7 * Math.sin(t * 1.3); p.position.y = 2.28 + 0.03 * Math.sin(t * 2); G.rotation.y = -0.16 + 0.03 * Math.sin(t * 0.7); } };
  },
};
/* Le piège tel qu'il est posé sur le plateau, vu de près : ses crocs s'ouvrent et se referment */
const piege = {
  faire() { const G = new THREE.Group(); const T = new THREE.Group(); const p = socle('piege', '#ff5a2a'); T.add(p.groupe); G.add(T); const l = lueur(3, '#ff5a2a', 0.7); l.position.set(0, 0.4, -0.9); G.add(l); const e = scintilles(Array.from({ length: 22 }, (_, i) => [Math.sin(i * 7) * 0.6, 0.2, Math.cos(i * 5) * 0.6]), { couleur: '#ff8a3a', taille: 0.13, monte: 1.1 }); G.add(e); return { groupe: G, haut: 1.85, bas: 0.55, large: 2.5, pente: 0.5, feu: { couleur: '#ff6a2a', force: 5, y: 0.9, z: 0.7 }, maj(t, dt) { p.maj?.(t, dt); T.rotation.y = t * 0.25; l.material.uniforms.f.value = 0.55 + 0.25 * Math.sin(t * 3); } }; },
};
/* Un parchemin roulé qui se déroule au survol de ses runes */
const rouleau = {
  faire() {
    const G = new THREE.Group(); const T = new THREE.Group(); const k = new Kit(6); k.varie = 0.03; const n = 18; const l = 1.5; const P = (i) => { const u = i / n * 2 - 1; return [u * 0.62, 0.05 * Math.cos(u * 3) + 0.16 * Math.abs(u) ** 6]; };
    for (let i = 0; i < n; i++) { const [a, b] = P(i); const [c, d] = P(i + 1); k.boite('platre', i % 3 ? '#ecd6a4' : '#e6cc94', l, Math.hypot(c - a, d - b) + 0.012, 0.02, 0, (a + c) / 2 - (c - a) / 2, (b + d) / 2, 0, Math.atan2(d - b, c - a)); }
    for (const s of [-1, 1]) { k.cyl('platre', '#d9bc80', 0.11, 0.11, l, 20, 0, s * 0.68 - l / 2, 0.1, { rz: Math.PI / 2 }); k.cyl('bois', '#6b3a1c', 0.05, 0.05, l + 0.24, 12, 0, s * 0.68 - (l + 0.24) / 2, 0.1, { rz: Math.PI / 2 }); for (const x of [-1, 1]) { k.boule('metal', '#ffc552', 0.085, x * (l / 2 + 0.15), s * 0.68, 0.1, { n: 16 }); k.tore('metal', '#ffd97a', 0.115, 0.018, x * (l / 2 - 0.02), s * 0.68, 0.1, { ry: Math.PI / 2, n: 24 }); } }
    k.eclat = 1.5; k.tore('lumineux', '#5a24d8', 0.36, 0.03, 0, 0, 0.09, { n: 44 }); k.plaque('lumineux', '#6a2ff0', etoile(0.27, 0.1, 6), 0.012, 0, 0, 0.085); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.boule('lumineux', '#5a24d8', 0.03, Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.09, { n: 8 }); } corne(k, 'lisse', '#c8322e', [[0.6, -0.5, 0.12], [0.66, -0.72, 0.2], [0.6, -0.95, 0.18]], 0.03, 0.02, 10, 6);
    T.add(finir(k)); T.position.y = 0.95; G.add(T); const h = lueur(2.8, '#8a5bff', 0.6); h.position.set(0, 0.95, -0.6); const e = scintilles(Array.from({ length: 20 }, (_, i) => [Math.sin(i * 7) * 0.6, 0.6, 0.25]), { couleur: '#b89bff', taille: 0.12, monte: 1 }); G.add(h, e);
    return { groupe: G, haut: 1.9, large: 2.1, pente: 0, feu: { couleur: '#a07bff', force: 4, y: 1, z: 1.4 }, maj(t) { T.rotation.set(0.1 * Math.sin(t * 0.9), 0.3 * Math.sin(t * 0.7), 0.03 * Math.sin(t * 1.3)); T.position.y = 0.95 + 0.04 * Math.sin(t * 1.6); } };
  },
};
export default { echoppe, piege, rouleau };
