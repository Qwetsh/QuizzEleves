/* LIRE UNE FACE DU JEU : ce que la scène doit graver et ce que la feuille doit dire. Une face du jeu vaut { value, effects, slot ou base } ; elle a perdu son nom
   et sa rareté à l'achat, identiteFace les retrouve dans le catalogue. */
import { clampFaceValue, faceEffects, faceSig, isFaceForged } from '../../../logic/forge';
import { FORGE_EFFECTS, FORGE_FAMILY_COLOR } from '../../../logic/forgeEffects';
import { ficheFace, identiteFace } from '../../../components/Modals/useForge';

/* Couleurs vives de la maquette, une par famille : sur le métal, celles des fenêtres classiques sont trop sombres */
const VIVES = { gold: '#ffc21f', question: '#4f97ff', defense: '#38c56f', power: '#a35bff', loot: '#ff9a34' };
const couleur = (type) => { const f = FORGE_EFFECTS[type]?.family; return VIVES[f] || FORGE_FAMILY_COLOR[f] || '#ffd27a'; };

/* numero : le seul numéro du dé où cette face se pose (1 à 6). posee : elle est déjà sur le dé. */
export function carte(face, numero, { en = false, posee = false } = {}) {
  const qui = identiteFace(face, numero, en); const { effets, pas, deplacement } = ficheFace(face, en);
  const origine = posee && !isFaceForged(face); const rarete = face.rarity || qui?.rarete || 'commun';
  const types = faceEffects(face).filter((e) => FORGE_EFFECTS[e.type]).slice(0, 3).map((e) => e.type);
  return {
    numero, origine, rarete, pas, deplacement, prix: face.price || 0, sig: `${numero}/${faceSig(face)}`,
    nom: origine ? null : qui?.nom || effets.map((e) => e.name).join(' + ') || null,
    effets: effets.slice(0, 3).map((e, i) => ({ quoi: e.what, quand: FORGE_EFFECTS[types[i]].timing, couleur: couleur(types[i]) })),
    dessin: { ton: origine ? 'origine' : rarete, pas: clampFaceValue(face.value), signes: types.map((nom) => ({ nom, couleur: couleur(nom) })) },
  };
}

/* Clés des tuiles de la réserve : deux faces identiques se distinguent par leur rang. */
export function clesReserve(cartes) { const vus = {}; return cartes.map((c) => { const n = vus[c.sig] = (vus[c.sig] || 0) + 1; return `r|${c.sig}|${n}`; }); }
