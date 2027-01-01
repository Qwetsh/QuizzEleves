/* FAMILLE POTIONS : les 1140 potions de l'alchimie partagent 120 icônes, une par couple EFFET × ÉLÉMENT présent en base.
   Le nom d'une potion se lit « <Forme> du/de la <Effet> [d'<Élément>] » (la forme du nom, Élixir, Philtre…, est décorative et ne compte pas) :
   - l'EFFET donne la silhouette du flacon (une des 16 FORMES de fiole) et l'emblème sur l'étiquette, toujours le même pour un effet ;
   - l'ÉLÉMENT donne la couleur du liquide ; sans élément, liquide rose magenta.
   Clé d'icône : potion-<effet>-<élément> (sans accents ; « neutre » sans élément) → src/assets/items/obj3d-potion-….png.
   La rareté n'a pas d'icône propre (un même couple existe en commun, rare et légendaire) : le jeu la montre par le cadre. */
import { fiole } from '../gabarits/fiole.js';

export const GABARITS = { fiole };

/* effet → forme du flacon, emblème (type, couleur, détail), éléments présents en base */
const EFFETS = {
  arcane: { forme: 'calice', e: .055, embleme: ['arcane', '#b88aff', '#f6dc8a'], elements: 'neutre aube azur braise cimes crepuscule givre jade ombre' },
  avare: { forme: 'flasque', embleme: ['piece', '#e8b23a', '#fff0a0'], elements: 'neutre ambre aube azur braise cimes crepuscule givre jade ombre suie' },
  brume: { forme: 'cornue', embleme: ['nuage', '#c8c4e0', '#ffffff'], elements: 'neutre aube azur braise cimes givre ombre' },
  butin: { forme: 'gourde', embleme: ['sac', '#c08a4a', '#ffd24a'], elements: 'neutre aube azur braise cimes crepuscule givre jade ombre' },
  coffre: { forme: 'carree', embleme: ['coffre', '#c0702a', '#ffd24a'], elements: 'neutre azur braise cimes givre' },
  gardien: { forme: 'facettee', embleme: ['bouclier', '#5a9aff', '#dfe6ee'], elements: 'neutre azur braise cimes givre ombre' },
  joueur: { forme: 'carafe', embleme: ['de', '#f4f0e8', '#c4162c'], elements: 'neutre aube azur braise cimes crepuscule givre jade ombre' },
  marathon: { forme: 'tube', pose: { rz: -.38 }, e: .048, embleme: ['fleche', '#4ad85a', '#bfe86a'], elements: 'neutre aube azur braise cimes givre ombre' },
  mirage: { forme: 'goutte', embleme: ['spirale', '#9a7aff', '#9ad8ff'], elements: 'neutre aube azur braise cimes crepuscule givre ombre' },
  miroir: { forme: 'double', embleme: ['miroir', '#dfe6ee', '#6ac4ff'], elements: 'neutre aube azur braise cimes givre ombre' },
  rempart: { forme: 'bocal', embleme: ['tour', '#c8c0b0', '#6a6458'], elements: 'neutre azur braise cimes givre' },
  roc: { forme: 'conique', embleme: ['roc', '#b8a890', '#e8dcc0'], elements: 'neutre aube azur braise cimes crepuscule givre ombre' },
  ruee: { forme: 'fusee', pose: { rz: -.42 }, e: .052, embleme: ['chevrons', '#d8200e', '#ff8a1a'], elements: 'neutre aube azur braise cimes crepuscule givre jade ombre' },
  savoir: { forme: 'bouteille', embleme: ['livre', '#c4342a', '#f2ead8'], elements: 'neutre azur braise cimes givre' },
  temps: { forme: 'ampoule', pose: { rz: -.3 }, e: .052, embleme: ['sablier', '#e8b23a', '#f4ecd8'], elements: 'neutre aube azur braise cimes crepuscule givre ombre' },
  tenacite: { forme: 'ronde', embleme: ['coeur', '#c4162c', '#ff6a7a'], elements: 'neutre aube azur braise cimes givre ombre' },
};

/* élément → liquide (fond) et liquide2 (haut) ; lueur en plus pour les liquides sombres */
const ELEMENTS = {
  neutre: { liquide: '#8a0a6a', liquide2: '#ff4ab8' },
  ambre: { liquide: '#b86a00', liquide2: '#ffd23a' },
  aube: { liquide: '#e8785a', liquide2: '#ffe8c8' },
  azur: { liquide: '#0a36b0', liquide2: '#3aa8ff' },
  braise: { liquide: '#a81404', liquide2: '#ff6a1a' },
  cimes: { liquide: '#06706a', liquide2: '#40e8d0' },
  crepuscule: { liquide: '#4a0e6a', liquide2: '#ff7a4a' },
  givre: { liquide: '#6ab4d8', liquide2: '#f0fbff' },
  jade: { liquide: '#0a6a3a', liquide2: '#4ae08a' },
  ombre: { liquide: '#1a0a36', liquide2: '#6a3ab8', lueur: .3 },
  suie: { liquide: '#141414', liquide2: '#5a5a62', lueur: .1 },
};

const MEDAILLE = '#2a1e3c';   // fond émaillé sombre de la médaille : l'emblème clair s'y lit quel que soit le liquide

export const OBJETS = {};
for (const [effet, E] of Object.entries(EFFETS)) {
  const [type, couleur, couleur2] = E.embleme;
  for (const el of E.elements.split(' ')) {
    const L = ELEMENTS[el];
    OBJETS[`potion-${effet}-${el}`] = {
      gabarit: 'fiole', nom: `Potion ${effet} ${el}`, vue: { az: 20, el: 12 }, ...(E.pose ? { pose: E.pose } : {}),
      reglages: { forme: E.forme, rarete: 'commun', liquide: L.liquide, liquide2: L.liquide2, niveau: .8, ...(L.lueur ? { lueur: L.lueur } : {}),
        embleme: { type, couleur, couleur2, sur: 'medaille', fond: MEDAILLE, e: E.e ?? .062 } },
    };
  }
}
