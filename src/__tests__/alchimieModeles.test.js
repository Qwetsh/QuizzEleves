import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ITEMS } from '../data/items';
import { assembler } from '../monde3d/objets/assembler.js';
import * as flore from '../monde3d/objets/familles/ingredients-flore.js';
import * as mineraux from '../monde3d/objets/familles/ingredients-mineraux.js';
import * as potions from '../monde3d/objets/familles/potions.js';
import { nomModele, modele, enCoupelle, preparer, TEMOINS } from '../monde3d/menus/alchimie/modeles.js';
import { creux } from '../monde3d/menus/alchimie/labo.js';
import { finesse, grossier } from '../monde3d/menus/inventaire/sculpture.js';

const INGREDIENTS = [...Object.keys(flore.OBJETS), ...Object.keys(mineraux.OBJETS)];
const matieres = (o) => { const S = new Set(); o.traverse((m) => m.isMesh && S.add(m.material.uuid)); return S; };
const derouler = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };

describe('laboratoire : objet du jeu → modèle 3D', () => {
  const POSES = { essaiPeint: { img: 'obj3d-potion-arcane-neutre' }, essaiChoisi: { img: 'pool083' }, essaiInconnu: { img: 'obj3d-nexistePas' }, essaiNu: {} };
  let avant;
  beforeEach(() => { avant = ITEMS.roseeMatin; Object.assign(ITEMS, POSES); });
  afterEach(() => { for (const k of Object.keys(POSES)) delete ITEMS[k]; if (avant) ITEMS.roseeMatin = avant; else delete ITEMS.roseeMatin; });

  it('suit l’icône de l’objet', () => {
    expect(nomModele('essaiPeint')).toBe('potion-arcane-neutre');
  });
  it('un ingrédient garde son modèle sans image ou avec son ancienne image peinte', () => {
    ITEMS.roseeMatin = { img: 'alc-ing-r1c2' }; expect(nomModele('roseeMatin')).toBe('roseeMatin');
    ITEMS.roseeMatin = {}; expect(nomModele('roseeMatin')).toBe('roseeMatin');
  });
  it('une image choisie à la main reste une image', () => {
    ITEMS.roseeMatin = { img: 'pool083' };
    for (const k of ['roseeMatin', 'essaiChoisi', 'essaiInconnu', 'essaiNu', 'absent']) { expect(nomModele(k)).toBeNull(); expect(modele(k)).toBeNull(); expect(enCoupelle(k)).toBeNull(); }
  });
});

describe('laboratoire : les modèles', () => {
  it.each(INGREDIENTS)('%s repose dans sa coupelle', (k) => {
    const o = enCoupelle(k); expect(o.userData.corps).toBeTruthy(); let n = 0, jeu = Infinity; o.updateMatrixWorld(true);
    o.traverse((m) => { if (!m.isMesh) return; expect(m.geometry.userData.commune).toBe(true); const P = m.geometry.attributes.position; n += (m.geometry.index?.count ?? P.count) / 3;
      if (m.material.isMeshBasicMaterial) return; const v = m.position.clone(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); expect(v.x + v.y + v.z).not.toBeNaN(); jeu = Math.min(jeu, v.y + o.userData.y - creux(Math.hypot(v.x, v.z))); } });
    expect(jeu).toBeCloseTo(0, 4); // touche le laiton, sans le traverser
    expect(n).toBeLessThan(60000);
  });
  it('les potions témoins portent toutes les matières des 120 flacons', () => {
    const { fabriquer } = assembler({ potions }), vues = new Set(TEMOINS.flatMap((k) => [...matieres(fabriquer(k))]));
    for (const k of Object.keys(potions.OBJETS)) for (const m of matieres(grossier(4, () => fabriquer(k)))) expect(vues.has(m), k).toBe(true);
  });
  it('preparer() : tout ce que les sacs contiennent est prêt, caché, une fois par matière', () => {
    const r = derouler(preparer([{ bag: [{ key: 'roseeMatin', n: 2 }, 'plumeCorbeau', null] }, {}])), pretes = matieres(r);
    expect(r.visible).toBe(false); expect(r.children).toHaveLength(pretes.size);
    for (const k of ['roseeMatin', 'plumeCorbeau']) for (const m of matieres(modele(k))) expect(pretes.has(m)).toBe(true);
  });
  it('les icônes cuites gardent leur finesse : finesse() ne change rien au grain normal', () => {
    expect(finesse(40)).toBe(40); grossier(4, () => expect(finesse(40)).toBe(20)); expect(finesse(40)).toBe(40);
  });
});
