import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { planSeul, MODELES } from '../monde3d/plan';
import { ilesDe } from '../components/Chambre/visite';
import { setThemesData, resetThemesData } from '../data/themes';
import { themesToCassetteModel } from '../logic/perimeter';
import { useUiStore } from '../store/uiStore';

describe('« Explorer » : le plan à une île', () => {
  it('chaque île a ses cases, dans l’ordre de la route, et rien d’autre', () => {
    for (const m of MODELES) {
      const { board, plan } = planSeul(m); const ids = Object.keys(board);
      expect(ids).toHaveLength(5); expect(plan.iles).toHaveLength(1); expect(plan.iles[0].modele).toBe(m);
      expect(Object.keys(plan.places)).toEqual(ids);
      const x = ids.map((id) => plan.places[id].x); expect([...x].sort((a, b) => a - b)).toEqual(x);
      for (const id of ids) { expect(plan.places[id].ile).toBe(plan.iles[0].cle); for (const s of board[id].next) expect(board[s]).toBeTruthy(); }
      expect(plan.gauche).toBeLessThan(x[0]); expect(plan.droite).toBeGreaterThan(x.at(-1));
    }
  });
});

describe('« Explorer » : les îles d’une cassette', () => {
  const n = (key, parentKey, o = {}) => ({ key, parentKey, path: key, name: o.name || key, subjectKey: key, kind: 'theme', ...o });
  beforeEach(() => setThemesData({
    roots: ['histoire_g', 'divertissement_g'],
    themes: Object.fromEntries([
      n('histoire_g', null, { subjectKey: undefined, name: 'Histoire' }), n('moyen_age', 'histoire_g', { name: 'Moyen Âge', nameEn: 'Middle Ages' }), n('ephemeride', 'histoire_g'), n('xxe_siecle', 'histoire_g'),
      n('divertissement_g', null, { subjectKey: undefined }), n('jeux_video', 'divertissement_g'), n('skyrim', 'jeux_video'), n('pokemon', 'jeux_video'), n('series_tv', 'divertissement_g'), n('kaamelott', 'series_tv'), n('theme_maison', 'divertissement_g'),
    ].map((t) => [t.key, t])),
  }));
  afterEach(() => resetThemesData());
  const iles = (id) => ilesDe(themesToCassetteModel().GROUPS.flatMap((g) => g.items).find((i) => i.id === id)).map((i) => i.modele);

  it('un thème ouvre son île ; sans île à lui, celle de son parent', () => {
    expect(iles('skyrim')).toEqual(['skyrim']); expect(iles('pokemon')).toEqual(['jeux_video']); expect(iles('ephemeride')).toEqual(['moyen_age']); expect(iles('kaamelott')).toEqual(['series_tv']);
  });
  it('une cassette large ouvre chacune de ses îles une seule fois', () => {
    expect(iles('histoire_g')).toEqual(['moyen_age', 'xxe_siecle']); expect(iles('jeux_video')).toEqual(['jeux_video', 'skyrim']);
  });
  it('un thème inventé ouvre l’île de sa famille, comme sur le plateau', () => { expect(iles('theme_maison')).toEqual(['cinema']); });
  it('porte le nom du thème, dans les deux langues', () => { expect(ilesDe({ id: 'moyen_age', label: 'x' })).toEqual([{ modele: 'moyen_age', nom: 'Moyen Âge', nomEn: 'Middle Ages' }]); });
  it('aucune visite sans île', () => { const { setVisite } = useUiStore.getState(); setVisite([]); expect(useUiStore.getState().visite).toBeNull(); setVisite([{ modele: 'skyrim', nom: 'Skyrim' }]); expect(useUiStore.getState().visite).toHaveLength(1); setVisite(null); });
});
