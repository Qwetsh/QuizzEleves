import { existsSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { composeSpaceBoard } from '../logic/mapComposer';
import { generateBoard } from '../logic/boardGenerator';
import { CONTINENT_DIMS } from '../data/maps/continentsGen';
import { planifier, choisirModeles, signature, voieDe, MODELES, PEINTES, SOUS_ILES } from '../monde3d/plan';
import { ILES } from '../monde3d/hud/images';

const reglages = [];
for (const casesParVoie of [3, 6, 12]) for (const nbSections of [2, 3, 4])
  for (const voieFinale of ['court-long', 'unique', 'aucune']) for (const couloirsMix of [0, 2, 8])
    reglages.push({ casesParVoie, nbSections, voieFinale, couloirsMix, eventEveryX: 3 });
const theme = (space) => (i) => space.layers.find((l) => l.s === i.section && l.v === i.voie)?.img.replace(/^cont-/, '');
const surIlot = (p) => !p.ile;

describe('plan du monde 3D', () => {
  it('pose chaque case, pour tous les réglages du plateau', () => {
    for (const r of reglages) {
      const { nodes, space } = composeSpaceBoard(r);
      const plan = planifier(nodes, theme(space));
      expect(Object.keys(plan.places).sort()).toEqual(Object.keys(nodes).sort());
      expect(plan.iles).toHaveLength(r.nbSections * 2);
      for (const p of Object.values(plan.places)) for (const k of ['x', 'y', 'z']) expect(Number.isFinite(p[k])).toBe(true);
    }
  });
  it('aucun îlot n’en touche un autre, ni une île', () => {
    const trop = []; // une seule vérification finale : des centaines de milliers d’`expect` dépassaient 5 s
    for (const r of reglages) for (const f of [composeSpaceBoard, (q) => generateBoard({ ...q, nbVoies: 3 }), (q) => generateBoard({ ...q, nbVoies: 2 })]) {
      const { nodes } = f(r); const plan = planifier(nodes); const I = Object.entries(plan.places).filter(([, p]) => surIlot(p));
      I.forEach(([a, p], i) => {
        for (const [b, q] of I.slice(i + 1)) { const min = a === 'arrivee' || b === 'arrivee' ? 6.2 : 5; if (!(Math.hypot(p.x - q.x, p.z - q.z) > min)) trop.push(`${a} et ${b}`); }
        for (const ile of plan.iles) if (!(Math.hypot((p.x - ile.x) / 23, (p.z - ile.z) / 15.5) > 1)) trop.push(`${a} et l’île ${ile.cle}`);
      });
    }
    expect(trop).toEqual([]);
  });
  it('les îles ne se chevauchent pas', () => {
    for (const r of reglages) for (const f of [composeSpaceBoard, (q) => generateBoard({ ...q, nbVoies: 3 })]) {
      const { iles } = planifier(f(r).nodes);
      iles.forEach((a, i) => iles.slice(i + 1).forEach((b) => expect(Math.abs(a.x - b.x) > 46 || Math.abs(a.z - b.z) > 30).toBe(true)));
    }
  });
  it('la route avance toujours vers la droite', () => {
    for (const r of reglages) { const { nodes } = composeSpaceBoard(r); const { places } = planifier(nodes); for (const [id, n] of Object.entries(nodes)) for (const s of n.next) expect(places[s].x, `${id} → ${s}`).toBeGreaterThan(places[id].x); }
  });
  it('chaque voie passe du même côté que sur le plateau peint', () => {
    for (let k = 0; k < 20; k++) { const { nodes } = composeSpaceBoard(reglages[4]); const { iles } = planifier(nodes); for (const i of iles) { const y = i.cases.reduce((s, id) => s + nodes[id].y, 0) / i.cases.length; expect(Math.sign(y - nodes[`jin_${i.section}`].y)).toBe(Math.sign(i.z)); } }
  });
  it('un thème garde son île ; jamais deux fois la même dans une étape', () => {
    for (const t of Object.keys(CONTINENT_DIMS)) for (const u of Object.keys(CONTINENT_DIMS)) {
      if (t === u) continue;
      const [a, b] = choisirModeles([{ theme: t, section: 0 }, { theme: u, section: 0 }]);
      expect(a.modele).not.toBe(b.modele);
      if (MODELES.includes(t)) expect(a.modele).toBe(t);
    }
    expect(choisirModeles([{ theme: 'animaux', section: 0 }])[0].modele).toBe('animaux');
    expect(choisirModeles([{ theme: 'physique', section: 0 }])[0].modele).toBe('physique');
    expect(choisirModeles([{ theme: 'epoque_moderne', section: 0 }])[0].modele).toBe('epoque_moderne');
    expect(choisirModeles([{ theme: 'inventions_technologies', section: 0 }])[0].modele).toBe('inventions_technologies');
    expect(choisirModeles([{ theme: 'film_horreur', section: 0 }])[0].modele).toBe('film_horreur');
    expect(choisirModeles([{ theme: 'series_tv', section: 0 }])[0].modele).toBe('series_tv');
    expect(choisirModeles([{ theme: 'tennis_raquettes', section: 0 }])[0].modele).toBe('tennis_raquettes');
  });
  it('les 48 continents peints ont tous leur île', () => { expect([...PEINTES].sort()).toEqual(Object.keys(CONTINENT_DIMS).sort()); });
  it('un thème inconnu prend une île libre', () => {
    const [a, b, c] = choisirModeles([{ theme: undefined, section: 0 }, { theme: MODELES[0], section: 0 }, { theme: 'inconnu', section: 0 }]);
    expect(b.modele).toBe(MODELES[0]); expect(PEINTES).toContain(a.modele); expect(new Set([a.modele, b.modele, c.modele]).size).toBe(3);
  });
  it('chaque île a son thème, son fichier et sa vignette', () => {
    expect(new Set(MODELES).size).toBe(MODELES.length);
    for (const m of SOUS_ILES) expect(CONTINENT_DIMS[m], m).toBeUndefined();
    for (const m of MODELES) { expect(existsSync(`src/monde3d/continents/${m}.js`), m).toBe(true); expect(ILES[m], m).toBeTruthy(); }
  });
  it('poser un piège ne change pas la signature', () => {
    const { nodes } = composeSpaceBoard(reglages[0]); const avant = signature(nodes);
    expect(signature({ ...nodes, depart: { ...nodes.depart, trap: { icon: 'x' } } })).toBe(avant);
    expect(signature(composeSpaceBoard(reglages[5]).nodes)).not.toBe(avant);
  });
  it('dit où mène chaque embranchement', () => {
    const { nodes } = composeSpaceBoard({ ...reglages[0], voieFinale: 'court-long' }); const { iles } = planifier(nodes);
    const deux = nodes.jin_0.next.map((id) => voieDe(nodes, iles, id)); expect(deux.map((d) => d.genre)).toEqual(['ile', 'ile']); expect(new Set(deux.map((d) => d.ile)).size).toBe(2);
    expect(nodes.jfinal.next.map((id) => voieDe(nodes, iles, id).genre).sort()).toEqual(['court', 'long']);
  });
});
