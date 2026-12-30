/* ROMANS D'AVENTURES : une carte au trésor grandeur nature, où navigue un voilier dont la grand-voile est un livre ouvert. */
import { creerIle, aura, debris, gazon, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre, troupe, poser } from './livre_aventure/base.js';
import * as P from './livre_aventure/plan.js';
import { mer } from './livre_aventure/mer.js';
import { voilier } from './livre_aventure/voilier.js';
import { montagne, volcan } from './livre_aventure/volcan.js';
import { chateau, evasion } from './livre_aventure/if.js';
import { canon, voyage } from './livre_aventure/lune.js';
import { equipage, montreG } from './livre_aventure/quatrevingts.js';
import { mousquetaires } from './livre_aventure/mousquetaires.js';
import { fortin, chasse as tresor } from './livre_aventure/tresor.js';
import { chasse as baleine } from './livre_aventure/baleine.js';
import { nautilus } from './livre_aventure/nautilus.js';
import { robinson, gulliver } from './livre_aventure/robinson.js';
import { jungle } from './livre_aventure/jungle.js';
import { grandNord, chercheur } from './livre_aventure/nord.js';
import { tirets, rose, vegetation, mouvement, ecueils } from './livre_aventure/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'livre_aventure', nom: 'Romans d’aventures', couleur: '#19c2b8', async construire() {
  await respire(); const ile = await creerIle({ graine: 62, bosses: 0, amplitude: P.AMPLITUDE, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#76a03c', herbe2: '#b0b650', foret: '#4c7a34', terre: '#b98652', roche: '#d0ae84', roche2: '#8a5a52', sable: '#edd19a', neige: '#f3f7ff', dalle: '#dcc49a', pave: '#d9b27c', mousse: '#7f9a48', cristal: '#ffc861' } });
  const G = ile.groupe, vifs = [], pose = r => { if (r.groupe) G.add(r.groupe); if (r.maj) vifs.push(r.maj); }; const libre0 = ile.libre; ile.libre = (x, z, r = .5) => P.rive(x, z) > .5 + r * .5 && libre0(x, z, r);
  await respire(); const k = new Kit(29); k.eclat = 1.35; const fins = sansOmbre(k);
  await mer(ile);
  const lieu = async (ou, f) => { await respire(); ici(k, ou, f); };
  await lieu(P.VOILIER, q => pose(voilier(q)));
  await lieu(P.VOLCAN, q => { montagne(q); pose(volcan(q)); });
  await lieu(P.IF, q => { chateau(q); pose(evasion(q)); });
  await lieu(P.CANON, q => { canon(q); pose(voyage(q, poser)); });
  await lieu(P.ELEPHANT, q => pose(equipage(q)));
  await lieu(P.MONTRE, q => pose(montreG(q)));
  await lieu(P.MOUSQ, q => pose(mousquetaires(q)));
  await lieu(P.TRESOR, q => pose(tresor(q, fortin(q))));
  await lieu(P.BALEINE, q => pose(baleine(q)));
  await lieu(P.NAUTILUS, q => pose(nautilus(q)));
  await lieu(P.ROBINSON, q => pose(robinson(q, (x, z) => ile.hauteur(P.ROBINSON[0] + x, P.ROBINSON[1] + z) - P.ROBINSON[2])));
  await lieu(P.GULLIVER, q => pose(gulliver(q)));
  await lieu(P.JUNGLE, q => pose(jungle(q)));
  await lieu(P.NORD, q => { const h = (x, z) => ile.hauteur(P.NORD[0] + x, P.NORD[1] + z) - P.NORD[2]; pose(grandNord(q, h)); chercheur(q, h); });
  await lieu(P.ROSE, rose); tirets(k, ile.hauteur); ecueils(k); vifs.push(mouvement(G));
  for (const [x, , z, r] of RESERVES) ile.reserver(x, z, r);
  await respire(); vegetation(ile); cailloux(ile, { n: 46, s: [.12, .34] });
  await gazon(ile, { n: 9000, h: .26 });
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); troupe(G);
  const maj = t => { d(t); for (const f of vifs) f(t); }; maj(0);
  return { ile, groupe: G, maj, vues: VUES };
} };
const RESERVES = [[...P.VOLCAN], [...P.CANON], [...P.ELEPHANT], [...P.MONTRE], [...P.MOUSQ], [...P.TRESOR], [...P.ROBINSON], [...P.GULLIVER], [...P.JUNGLE], [...P.NORD], [...P.ROSE]].map(([x, z], i) => [x, 0, z, [4.9, 2.3, 2, 1.7, 2.6, 3, 2.6, 2.4, 2.6, 2.6, 1.4][i]]);
const VUES = {
  voilier: { cible: [-4, 5, -6], dist: 21, az: -6, el: 13 }, volcan: { cible: [-16.2, 3.3, -6], dist: 16, az: 26, el: 12 }, jungle: { cible: [-17, 1.5, 2.8], dist: 9, az: 14, el: 16 },
  tresor: { cible: [-7.2, .8, 8.3], dist: 8.5, az: 10, el: 24 }, mousquetaires: { cible: [4.2, .9, .9], dist: 7, az: 14, el: 18 }, ballon: { cible: [8.6, 4.4, -3.9], dist: 17, az: 12, el: 8 }, baleine: { cible: [2.4, 1, 7.8], dist: 8.5, az: -16, el: 16 },
  nautilus: { cible: [10.9, 1.2, 7.7], dist: 10, az: 4, el: 16 }, robinson: { cible: [17.8, .75, 6.3], dist: 7, az: 6, el: 21 }, nord: { cible: [17.6, 1.4, -5], dist: 8.5, az: -8, el: 20 }
};
