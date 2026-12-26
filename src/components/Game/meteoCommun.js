// Durée et bruit de chaque météo, partagés par les deux habillages (classique et Monde 3D).
import { soundThunder, soundWind, soundQuake, soundCharge } from '../../logic/sounds';

// Durée de la scène (ms) par météo — le fondu CSS et le timer de fermeture sont
// alignés via la variable --wx-dur.
export const DURATION = { orage: 3200, seisme: 3200, pluieMaudite: 3000, pluieAcide: 2800, soleil: 2600, vent: 2400 };

// Son joué selon la météo (clé `special`).
export function playWeatherSound(special) {
  if (special === 'vent') return soundWind();
  if (special === 'orage') { soundThunder(); setTimeout(soundThunder, 900); return; }
  if (special === 'seisme') return soundQuake();
  if (special === 'soleil') return soundCharge();
  if (special === 'pluieAcide') { soundWind(); setTimeout(soundThunder, 240); return; }
  if (special === 'pluieMaudite') { soundWind(); setTimeout(soundThunder, 400); return; }
  return undefined;
}
