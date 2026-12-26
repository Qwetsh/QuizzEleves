// Images sculptées du tableau de bord 3D
import { MODELES } from '../plan';

const U = import.meta.glob('./images/*.webp', { eager: true, query: '?url', import: 'default' });
export const image = (nom) => U[`./images/${nom}.webp`];
export const FACES = [0, 1, 2, 3, 4, 5, 6].map((n) => image(`de-${n}`));
// Vignette d'une île, par modèle 3D
const ANCIENNES = ['plantes_botanique', 'moyen_age', 'astronomie_espace', 'geographie_physique', 'litterature_auteurs', 'jeux_video'];
export const ILES = Object.fromEntries(MODELES.map((id) => [id, image(ANCIENNES.includes(id) ? `ile-${ANCIENNES.indexOf(id) + 1}` : `ile-${id}`)]));
// Portraits sculptés : le personnage, et son écharpe seule en blanc ombré, à multiplier par la couleur de l'équipe
const P = import.meta.glob('./portraits/*.webp', { eager: true, query: '?url', import: 'default' });
export const portrait = (id) => { const corps = P[`./portraits/${id}.webp`]; return corps && { corps, echarpe: P[`./portraits/${id}-echarpe.webp`] }; };
