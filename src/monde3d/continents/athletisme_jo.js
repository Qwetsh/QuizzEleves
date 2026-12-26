/* CONTINENT « SPORT » : au fond le grand stade ouvert vers la route, à sa gauche la montagne enneigée (tremplin, slalom, patinoire), à sa droite
   la vasque et le podium ; devant, le vélodrome, le plan d'eau, le basket en fauteuil, le tennis, le karting, la piscine et le beach-volley. */
import { semer, modele, Kit, creerIle, aura, eaux, berges, lisse, fbm, debris, lucioles } from '../socle/index.js';
import { alleger, Fanions } from './athletisme_jo/communs.js';
import { stade } from './athletisme_jo/stade.js';
import { GRAINE, relief, damage } from './athletisme_jo/relief.js';
import { montagne } from './athletisme_jo/montagne.js';
import { port, RIVIERE, LAC, hautPont } from './athletisme_jo/port.js';
import { piscine } from './athletisme_jo/piscine.js';
import { velodrome } from './athletisme_jo/velodrome.js';
import { basket, tennis, volley, podium, VOLLEY } from './athletisme_jo/terrains.js';
import { karting } from './athletisme_jo/karting.js';
import { vasque, ballon } from './athletisme_jo/vasque.js';
import { abords, distAllee } from './athletisme_jo/abords.js';
import { promenade, solAvant } from './athletisme_jo/promenade.js';
import { respire } from '../socle/respire.js';
/* Roseaux : rive droite et fond du lac, bords du torrent en amont ; jamais devant les voiliers */
const ROSEAUX = [[-4.95, 5.75, .95], [-5.2, 5.45, .75], [-4.75, 6.05, .7], [-6.2, 4.75, .9], [-5.95, 4.95, .7], [-6.45, 4.55, .65], [-10.1, 4.75, .7], [-9.85, 4.6, .85], [-7.0, 3.1, .7], [-6.85, 2.85, .8]];
export default { id: 'athletisme_jo', nom: 'Sport', couleur: '#a8f03c', async construire() {
  await respire(); const ile = await creerIle({ graine: GRAINE, bosses: 0, relief, lacs: [LAC], rivieres: [{ pts: RIVIERE, largeur: 1.05, creux: .7 }], palette: { herbe: '#4f8f2c', herbe2: '#86a83a', roche: '#9a97a3', roche2: '#5d5a72', dalle: '#d8d2c6', pave: '#d9cdb8' },
    sol: (x, z, h, p) => { const s = {}; if (z < -2.4 && x < -5.5) { const q = damage(x, z), d = Math.min(q.a, q.d); s.neige = 3.4 * lisse(.55, 1.5, h) * (1 - lisse(1.2, 2.1, p) * lisse(0, .3, d)); s.neige = Math.max(s.neige, 4 * (1 - lisse(.1, .7, d)) * lisse(.2, .4, h)); } const v = Math.hypot((x - VOLLEY.x) / 2.9, (z - VOLLEY.z) / 2.0); s.sable = 2 * (1 - lisse(.85, 1.1, v + .2 * (fbm(x, z) - .5))); const a = distAllee(x, z); if (a < .6) s.dalle = 3 * (1 - lisse(.3, .46, a)); solAvant(x, z, s, p); return s; } }), k = alleger(new Kit(7)), v = new Kit(3), F = new Fanions(); await respire(); k.varie = .03; v.varie = .01;
  const sol = ile.route.point; ile.route.point = t => { const p = sol(t); p.y = Math.max(p.y, hautPont(p.x)); return p; };
  const A = [stade(k, v, F, ile), montagne(k, F, ile), port(k, F, ile), piscine(k, F, ile), velodrome(k, F, ile), basket(k, F, ile), tennis(k, F, ile), volley(k, F, ile), karting(k, F, ile), ballon(ile)]; podium(k, F, ile); vasque(k, F, ile);
  A.push(promenade(k, F, ile)); await abords(k, F, ile);
  ile.groupe.add(k.groupe(), v.groupe(), F.maille()); eaux(ile, { berges: false }); berges(ile, { roseaux: 0 }); semer(ile, modele('roseau', 1), ROSEAUX.map(([x, z, s], i) => ({ x, z, s, ry: i * 2.1 }))); aura(ile, this.couleur); lucioles(ile, { n: 50 }); A.push(debris(ile, { n: 8 }));
  return { ile, groupe: ile.groupe, maj(t) { for (const f of A) f(t); }, vues: { stade: { cible: [4.5, 2.2, -6.5], dist: 27, az: 0, el: 30 }, montagne: { cible: [-13.5, 3.2, -6.5], dist: 24, az: 4, el: 24 }, piscine: { cible: [15.2, .8, 2.7], dist: 12, az: -8, el: 30 }, vasque: { cible: [17.2, 4.2, -5.6], dist: 21, az: -8, el: 18 } } };
} };
