import { describe, it, expect, beforeEach } from 'vitest';
import * as THREE from 'three';
import { CHARACTERS } from '../data/characters';
import { pion } from '../monde3d/plateau/pieces/pions.js';
import { greffer } from '../monde3d/menus/inventaire/greffe.js';
import { C, SG, EG, PG, SD, ED, PD } from '../monde3d/menus/inventaire/heros.js';
import { REGLAGES } from '../monde3d/menus/inventaire/reglages-heros.js';
import { enVolume } from '../monde3d/page/heros.js';
import { vetir } from '../monde3d/menus/inventaire/pion-vetu.js';

const ids = CHARACTERS.map((c) => c.id).filter((id) => enVolume(id));
const marcheurs = ids.filter((id) => !REGLAGES[id]?.vol);
const POINTS = { racine: [.05, .1, .04], bassin: [.1, .38, .06], torse: [-.12, .55, .08], tete: [.08, .86, .1], meche: [0, .95, -.1], brasG: [.16, .55, .02], mainG: [.2, .44, .02], brasD: [-.16, .55, .02], mainD: [-.2, .44, .02], jambeG: [.08, .3, .02], piedG: [.07, .1, .03], jambeD: [-.08, .3, .02], piedD: [-.07, .1, .03] };
const EQUIPE = { head: 'setSageHead', body: 'setSageBody', boots: 'setSageBoots', feet: 'peBesaceC' };

describe('pions du plateau vêtus', () => {
  beforeEach(() => new Promise((r) => { setTimeout(r); }));
  // Le chemin inverse de la greffe retombe sur le point du pion, pour chaque os.
  it.each(ids)('%s : aller-retour pion → grand corps → pion', (id) => {
    const { carte: K } = greffer(id, '#46b8ff', { C, SG, EG, PG, SD, ED, PD }), o = new THREE.Vector3(), r = new THREE.Vector3();
    for (const [n, p] of Object.entries(POINTS)) { K.W[n](...p, o); K.INV[n](o.x, o.y, o.z, r); expect(r.distanceTo(new THREE.Vector3(...p))).toBeLessThan(1e-6); }
  });
  // Habillé : les pièces se posent sur son squelette, ce qu'elles cachent s'écrase, l'accessoire pend à un os ; déshabillé, il redevient lui-même.
  it.each(marcheurs.slice(0, 4))('%s s’habille et se déshabille', async (id) => {
    const p = pion(enVolume(id), '#46b8ff', { echarpe: '#46b8ff' }), corps = p.groupe.children.filter((o) => o.isSkinnedMesh), avant = corps.map((o) => o.geometry.attributes.position);
    await vetir(p, id, '#46b8ff', EQUIPE);
    const pieces = p.groupe.children.filter((o) => o.isSkinnedMesh && !corps.includes(o));
    expect(pieces.length).toBeGreaterThan(3);
    for (const o of pieces) { expect(o.skeleton).toBe(corps[0].skeleton); const b = new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position); expect(b.min.y).toBeGreaterThan(-.05); expect(b.max.y).toBeLessThan(1.4); expect(Math.max(-b.min.x, b.max.x)).toBeLessThan(.6); }
    expect(corps.some((o, i) => o.geometry.attributes.position !== avant[i])).toBe(true);
    let bijou = null; p.os.bassin.traverse((o) => { if (o !== p.os.bassin && !o.isBone && !bijou && o.children.length) bijou = o; }); expect(bijou).toBeTruthy();
    await vetir(p, id, '#46b8ff', {});
    expect(p.groupe.children.filter((o) => o.isSkinnedMesh).length).toBe(corps.length);
    corps.forEach((o, i) => expect(o.geometry.attributes.position).toBe(avant[i]));
    let reste = 0; p.os.bassin.traverse((o) => { if (!o.isBone) reste++; }); expect(reste).toBe(0);
  }, 60000);
});
