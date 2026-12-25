// Images de la chambre : cassettes, tranches et îles, trouvées par clé de thème.
// Un thème sans image à lui prend celle de son parent, puis celle de son rayon :
// un thème ajouté plus tard en base s'affiche donc toujours.
import { THEMES } from '../../data/themes';
import ILES from './iles.json';

const parNom = (g) => Object.fromEntries(Object.entries(g).map(([p, u]) => [p.split('/').pop().replace(/\.webp$/, ''), u]));
const FACES = parNom(import.meta.glob('../../assets/chambre/k7/*.webp', { eager: true, query: '?url', import: 'default' }));
const ARTS = parNom(import.meta.glob('../../assets/chambre/ile/*.webp', { eager: true, query: '?url', import: 'default' }));

const lignee = (id) => {
  const l = [];
  for (let k = id; k && !l.includes(k); k = THEMES[k]?.parentKey) l.push(k);
  return l;
};
export const imageFace = (id, rayon) => FACES[[...lignee(id), rayon].find((k) => FACES[k])] || FACES.ephemeride;
export const imageTranche = (rayon) => FACES[`tranche-${rayon}`] || FACES['tranche-divertissement_g'];
export const imageIle = (id) => ARTS[lignee(id).map((k) => ILES[k]).find((a) => ARTS[a])] || ARTS.generique;
