import { describe, expect, it, vi } from 'vitest';
import { tFor } from '../i18n';
import { avancer, partager, rayonCage } from '../monde3d/effets/cage';
import { auteur, estPiratee, phrase } from '../monde3d/hud/Pirate';

vi.mock('../monde3d/hud/pirate.css', () => ({}));
const fr = tFor(false); const en = tFor(true);

describe('équipe piratée : qui, et comment on le dit', () => {
  it('ne vaut que tant qu’il reste un tour piraté', () => { expect(estPiratee({ hackedTurns: 1 })).toBe(true); expect(estPiratee({ hackedTurns: 0 })).toBe(false); expect(estPiratee({})).toBe(false); expect(estPiratee(null)).toBe(false); });
  it('nomme le boss, l’équipe, ou personne', () => {
    expect(auteur({ boss: true }, fr).nom).toBe('le boss'); expect(auteur({ boss: true }, en).nom).toBe('the boss');
    expect(auteur({ name: 'Les Bleus', color: '#00f' }, fr)).toEqual({ nom: 'Les Bleus', couleur: '#00f' }); expect(auteur(null, fr)).toBeNull(); expect(auteur({}, fr)).toBeNull();
  });
  it('écrit la phrase entière dans les deux langues', () => {
    expect(phrase({ name: 'Les Rouges', hackedBy: { name: 'Les Bleus' } }, fr)).toBe('Les Rouges : système piraté par Les Bleus.');
    expect(phrase({ name: 'Les Rouges', hackedBy: { boss: true } }, en)).toBe('Les Rouges: system hacked by the boss.');
    expect(phrase({ name: 'Les Rouges' }, fr)).toBe('Les Rouges : système piraté.');
  });
});

describe('cage : apparition, tenue, disparition', () => {
  it('monte jusqu’à 1, tient, redescend jusqu’à 0', () => { let k = 0; for (let i = 0; i < 80; i++) k = avancer(k, true, 1 / 60); expect(k).toBe(1); expect(avancer(k, true, 1)).toBe(1); for (let i = 0; i < 80; i++) k = avancer(k, false, 1 / 60); expect(k).toBe(0); });
  it('apparaît et disparaît d’un coup avec les animations réduites', () => { expect(avancer(0, true, 0.01, true)).toBe(1); expect(avancer(1, false, 0.01, true)).toBe(0); });
  it('se resserre quand la case est partagée : deux cages voisines ne se traversent pas', () => { expect(rayonCage(1)).toBeGreaterThan(rayonCage(2)); expect(2 * rayonCage(2) * Math.cos(Math.PI / 6)).toBeLessThan(1.24); });
  it('range de gauche à droite les cadenas d’une même case, sans compter les autres cases', () => {
    const L = [{ i: 0, case: 'a', x: 2 }, { i: 1, case: 'a', x: -1 }, { i: 2, case: 'b', x: 0 }, { i: 3, case: 'a', x: 0.5 }];
    expect(partager(L, 1)).toEqual({ rang: 0, nombre: 3 }); expect(partager(L, 3)).toEqual({ rang: 1, nombre: 3 }); expect(partager(L, 0)).toEqual({ rang: 2, nombre: 3 }); expect(partager(L, 2)).toEqual({ rang: 0, nombre: 1 });
  });
});
