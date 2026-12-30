/* ÉPOPÉES ET RÉCITS FONDATEURS : une veillée autour d'un feu. De ses flammes monte un ruban d'or où défilent, à l'encre, les héros du monde entier ; en dessous, les mêmes récits se jouent en couleurs. */
import { creerIle, aura, debris, gazon } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe } from './livre_epopees/base.js';
import * as P from './livre_epopees/plan.js';
import { ruban } from './livre_epopees/ruban.js';
import { veillee } from './livre_epopees/veillee.js';
import { cyclope } from './livre_epopees/cyclope.js';
import { moulin, quichotte } from './livre_epopees/quichotte.js';
import { cedres } from './livre_epopees/cedres.js';
import { scribe } from './livre_epopees/scribe.js';
import { hanuman, rokh, oeuf } from './livre_epopees/heros_ciel.js';
import { ouest } from './livre_epopees/ouest.js';
import { soundiata } from './livre_epopees/soundiata.js';
import { dante } from './livre_epopees/dante.js';
import { mer } from './livre_epopees/mer.js';
import { pont, lanka } from './livre_epopees/lanka.js';
import { balle } from './livre_epopees/balle.js';
import { genji } from './livre_epopees/genji.js';
import { etang, roland, panurge, penelope, alibaba, sampo } from './livre_epopees/petits.js';
import { flore } from './livre_epopees/flore.js';
import { table, epeeRocher } from './livre_epopees/table.js';
export default { id: 'livre_epopees', nom: 'Épopées et récits fondateurs', couleur: '#ffb02e', async construire() {
  await respire(); const ile = await creerIle({ graine: 41, bosses: 0, lianes: .5, racines: .4, amplitude: P.AMPLITUDE, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#1f8468', herbe2: '#6cb06a', foret: '#246b4a', terre: '#a8603c', roche: '#4a63c8', roche2: '#28286e', sable: '#efc98c', neige: '#fff', dalle: '#f0dcb0', pave: '#f2cf90', mousse: '#3f9a5a', cristal: '#ffc030' } });
  const G = ile.groupe, vifs = [], pose = r => { if (r?.groupe) G.add(r.groupe); if (r?.maj) vifs.push(r.maj); };
  await respire(); const k = new Kit(37); k.eclat = 1.35; const fins = sansOmbre(k), lieu = async (ou, f, s) => { await respire(); ici(k, ou, k => pose(f(k)), s); };
  await respire(); pose(ruban());
  for (const [ou, f, s] of [[P.FEU, veillee], [P.CYCLOPE, cyclope], [P.CEDRES, cedres], [P.SCRIBE, scribe], [P.OUEST, ouest], [P.SOUNDIATA, soundiata], [P.DANTE, dante], [P.OEUF, oeuf], [P.LANKA, lanka], [P.BALLE, balle], [P.GENJI, genji], [P.ETANG, etang], [P.ROLAND, roland], [P.PANURGE, k => panurge(k, bordZ(ile, P.PANURGE))], [P.PENELOPE, penelope], [P.ALIBABA, alibaba], [P.SAMPO, sampo], [P.TABLE, table], [P.EPEE, epeeRocher], [P.QUICHOTTE, quichotte], [P.MOULIN1, k => moulin(k, { ph: .2 })], [P.MOULIN2, k => moulin(k, { h: 3.6, r: 2.1, geant: false, toit: '#d8503a', vit: .55, ph: 1 }), .95], [P.MOULIN3, k => moulin(k, { h: 3.2, r: 1.8, geant: false, toit: '#2f9a7a', vit: .85, ph: 2 }), .74]]) await lieu(ou, f, s);
  await respire(); pose(pont(k)); await respire(); pose(hanuman(P.HANUMAN)); await respire(); pose(rokh(P.ROC));
  for (const p of P.PLATS) ile.reserver(p.x, p.z, p.r + .2);
  ile.reserver(P.DANTE[0], P.DANTE[1], 3.1); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => P.rive(x, z) > .5 + r * .5 && libre0(x, z, r);
  await flore(ile, k); await mer(ile);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await gazon(ile, { n: 3000, h: .28 });
  aura(ile, this.couleur); const d = debris(ile, { n: 7 });
  await respire(); troupe(G);
  const maj = t => { d(t); for (const f of vifs) f(t); }; maj(0);
  return { ile, groupe: G, maj, vues: VUES };
} };
const bordZ = (ile, [x, z]) => { let d = 0; while (d < 6 && ile.dedans(x, z + d) > 0) d += .05; return d; };
const VUES = {
  ruban: { cible: [2, 9.6, -11], dist: 24, az: 0, el: 6 },
  veillee: { cible: [1.7, 1.0, -5.4], dist: 9, az: 6, el: 24 },
  cyclope: { cible: [-15.5, 2.0, -5.0], dist: 11, az: 9, el: 14 },
  cedres: { cible: [-9.7, 1.8, -5.2], dist: 10.5, az: 4, el: 14 },
  quichotte: { cible: [15, 2.4, -4.4], dist: 14, az: -6, el: 12 },
  ouest: { cible: [-7.4, 2.0, 6.8], dist: 10.5, az: 0, el: 14 },
  dante: { cible: [-15.8, .4, 5.4], dist: 10.5, az: 8, el: 34 },
  lanka: { cible: [6.4, 1.0, 9.0], dist: 12, az: -4, el: 24 },
  balle: { cible: [15.7, .9, 5.6], dist: 8.5, az: 6, el: 22 },
  genji: { cible: [-2.2, 1.2, 7.2], dist: 8, az: -4, el: 24 }
};
