import { describe, it, expect, beforeEach } from 'vitest';
import { CHARACTERS } from '../data/characters';
import { heros } from '../monde3d/menus/inventaire/heros.js';
import { ficheDe } from '../monde3d/menus/inventaire/greffe.js';
import { TENUES, COIFFES } from '../monde3d/menus/inventaire/tenues.js';
import { REGLAGES } from '../monde3d/menus/inventaire/reglages-heros.js';
import { OBJETS as BOTTES3D } from '../monde3d/objets/familles/bottes.js';
import { OBJETS as ARMURES3D } from '../monde3d/objets/familles/armures.js';
import { OBJETS as CASQUES3D } from '../monde3d/objets/familles/coiffes-casques.js';
import { OBJETS as COURONNES3D } from '../monde3d/objets/familles/coiffes-couronnes.js';
import { EN3D, piece3d } from '../monde3d/menus/inventaire/vetements.js';

const COIFFES3D = { ...CASQUES3D, ...COURONNES3D };

const finir = (g) => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
const coiffes = Object.keys(COIFFES).filter((k) => k !== 'rien'); const tenues = Object.keys(TENUES).filter((k) => k !== 'rien');
const sain = (h) => {
  h.groupe.updateMatrixWorld(true); let triangles = 0;
  h.groupe.traverseVisible((o) => {
    if (o.isBone) expect(o.matrixWorld.elements.every(Number.isFinite)).toBe(true);
    if (!o.isSkinnedMesh) return; const g = o.geometry.attributes; triangles += g.position.count / 3;
    for (let i = 0; i < g.position.count; i += 1) if (!Number.isFinite(g.position.getX(i) + g.position.getY(i) + g.position.getZ(i) + g.normal.getX(i))) throw new Error(`${o.name} : point cassé`);
  });
  return triangles;
};

// Chaque personnage du jeu a son grand héros dans l'inventaire : il porte chaque pièce sculptée et bouge sans se casser.
describe('héros de l’inventaire', () => {
  beforeEach(() => new Promise((r) => { setTimeout(r); })); // les héros se sculptent d'un bloc : rendre la main entre deux tests (sinon le fil de vitest s'impatiente au-delà d'une minute)
  it.each(CHARACTERS.map((c) => c.id))('%s', (id) => {
    const h = finir(heros(id, '#2f8bff')); expect(h.coiffeY).toBeTypeOf('number'); // un vrai personnage, pas l'aventurière de secours
    const nu = sain(h); expect(nu).toBeGreaterThan(5000); expect(nu).toBeLessThan(75000);
    for (let i = 0; i < 7; i += 1) {
      h.porter({ head: coiffes[i % coiffes.length], body: tenues[i % tenues.length] }); h.geste(i % 2 ? 'joie' : 'magie');
      for (let t = 0; t < 6; t += 1) h.maj(i + t * 0.1, 0.1);
    }
    sain(h); h.porter({ head: null, body: null }); expect(sain(h)).toBe(nu); h.liberer();
  }, 30000);
  // Chaque paire du catalogue 3D se chausse (une botte sur chaque tibia) ; ôtée, les jambes reprennent leur forme.
  const paires = Object.keys(BOTTES3D);
  it.each(CHARACTERS.map((c, i) => [c.id, paires[i % paires.length]]))('%s chausse %s', (id, cle) => { // l'aventurière peint ses yeux sur une toile : elle se vérifie dans le navigateur
    const h = finir(heros(id, '#2f8bff')), jambes = () => { const L = []; h.groupe.traverse((o) => { if (o.isSkinnedMesh) L.push(o.geometry.attributes.position); }); return L; }, avant = jambes();
    const vol = !!REGLAGES[id]?.vol; expect(h.chausser(cle)).toBe(!vol); expect(h.chausser('inconnue')).toBe(false); expect(h.chausser(cle)).toBe(!vol);
    if (!vol) { let n = 0; h.groupe.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) n += 1; }); expect(n).toBeGreaterThan(1); }
    h.porter({ head: coiffes[0], body: tenues[0] }); h.geste('joie'); for (let t = 0; t < 6; t += 1) h.maj(t * 0.1, 0.1); sain(h); h.porter({ head: null, body: null });
    h.chausser(null); expect(jambes()).toEqual(avant); h.liberer();
  }, 30000);
  // Les coiffes et armures du catalogue 3D se portent aussi : la coiffe sur la tête, l'armure sur le torse, ses manches sur les bras.
  // Les armures sont partagées par tous les héros : libérer un héros ne les jette pas.
  const coiffes3d = Object.keys(COIFFES3D), armures3d = Object.keys(ARMURES3D);
  it.each(CHARACTERS.map((c, i) => [c.id, [coiffes3d[i % coiffes3d.length], coiffes3d[(i + 13) % coiffes3d.length]], [armures3d[i % armures3d.length], armures3d[(i + 7) % armures3d.length]]]))('%s porte %j et %j', (id, tetes, corps) => {
    const h = finir(heros(id, '#2f8bff')), nu = sain(h), jetees = [];
    for (let i = 0; i < 2; i += 1) {
      const a = piece3d('body', corps[i]); expect(a).toBeTruthy(); expect(piece3d('head', tetes[i])).toBeTruthy();
      h.porter({ head: EN3D + tetes[i], body: EN3D + corps[i] }); h.geste(i ? 'joie' : 'magie'); for (let t = 0; t < 6; t += 1) h.maj(i + t * 0.1, 0.1);
      expect(sain(h)).toBeGreaterThan(nu); h.groupe.traverse((o) => { if (o.isSkinnedMesh && o.geometry.userData.commune) o.geometry.addEventListener('dispose', () => jetees.push(o.name)); });
    }
    h.porter({ head: null, body: null }); expect(sain(h)).toBe(nu); h.liberer(); expect(jetees).toEqual([]);
  }, 60000);
  it('pièce inconnue du catalogue : pas de volume', () => { expect(piece3d('head', 'inconnue')).toBeNull(); expect(piece3d('body', 'setNatureHead')).toBeNull(); expect(piece3d('head', 'lunettesLecture')).toMatchObject({ libre: true }); });
  it('un personnage inconnu garde l’aventurière', () => { expect(ficheDe('inconnu')).toBeUndefined(); expect(ficheDe('alien')).toBeTruthy(); });
});
