/* L'OUVRIER : un programme d'arrière-plan. Il fabrique une île avec le même code que la page et envoie le résultat des longs calculs
   (socle/releve.js) dès qu'ils sont faits. Il n'affiche rien : la page garde ses volumes, ses matières et ses animations. */
import { MODE } from '../socle/outils.js';
import { viderMemoire } from '../socle/memoire.js';
import { ecrireRelevesDans } from '../socle/releve.js';
import { noter } from '../socle/kit.js';
import { ilot } from '../plateau/pieces/ilot.js';
import { mesurer } from './degage.js';

const FICHIERS = import.meta.glob(['../continents/*.js', '!../continents/_*.js'], { import: 'default' });
// Quelques îles écrivent sur une toile : ici, une toile hors écran
self.document ||= { createElement: () => new OffscreenCanvas(300, 150) };
const copier = (v, sac) => {
  if (ArrayBuffer.isView(v)) { const c = v.slice(); sac.push(c.buffer); return c; }
  if (Array.isArray(v)) return v.map((e) => copier(e, sac));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, e]) => [k, copier(e, sac)]));
  return v;
};

const envoyer = (genre, d) => { const sac = []; const donnees = copier(d, sac); self.postMessage({ genre, donnees }, sac); };

self.onmessage = async ({ data: { id, leger, ilots } }) => {
  try {
    viderMemoire(); MODE.leger = leger; MODE.monde = true;
    if (ilots) for (const [graine, rayon] of ilots) envoyer('ilot', { cle: `${graine}|${rayon}`, volumes: noter(() => ilot(graine, { variante: graine % 6, rayon })) });
    else {
      ecrireRelevesDans(envoyer); const { groupe } = await (await FICHIERS[`../continents/${id}.js`]()).construire(); ecrireRelevesDans(null);
      envoyer('relief', mesurer(groupe));
    }
  } catch { /* la page fera elle-même ce qui manque */ }
  ecrireRelevesDans(null); self.postMessage({ fini: true });
};
