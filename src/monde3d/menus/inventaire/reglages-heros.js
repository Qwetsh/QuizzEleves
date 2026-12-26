/* Réglages des héros de l'inventaire (voir greffe.js).
   coiffe : taille des chapeaux ; coiffeY : hauteur ajoutée (sinon calculée d'après les yeux) ; sans : os ou matières cachés sous un chapeau ;
   lunettes : ses lunettes se rangent quand il porte un chapeau ; sombre : hauteur au-dessus de laquelle les parties sombres sont sa sangle, rangée aussi ; cornes : ce qui dépasse beaucoup du crâne traverse le chapeau ; casque : la tête est elle-même un casque ; pantalon : cuisses attachées au bassin ; bulle : bocal de verre autour de la tête ; amulette : [hauteur, avancée, taille] quand aucune tenue ne la porte ; vol : corps d'une seule pièce, qui flotte. */
export const REGLAGES = {
  aviatrice: { lunettes: true }, baroudeuse: { lunettes: true }, mecano: { lunettes: true }, lapin: { lunettes: true, sombre: .045 },
  robot: { casque: true, sans: ['antenne'], coiffe: 1.04 }, singe: { sans: ['antenne'], coiffeY: .13, bulle: true }, exploratrice: { sans: ['antenne'] },
  mystique: { casque: true, coiffe: 1.16, coiffeY: .1 }, cosmonaute: { casque: true, coiffe: 1.18, sans: ['antenne'] }, pilote: { casque: true, coiffe: 1.12 }, mercenaire: { casque: true, coiffe: 1.12 },
  cerf: { cornes: true }, dragon: { cornes: true, amulette: [0, .1, 1] }, dragonnet: { cornes: true }, lezard: { cornes: true, pantalon: true }, herisson: { cornes: true },
  drone: { casque: true, coiffeY: .08, amulette: [.3, .12, 1.25], vol: { s: 1.5, y: .69 }, sans: ['antenne'] },
};
