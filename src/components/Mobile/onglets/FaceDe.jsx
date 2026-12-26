// Une face de dé en métal, comme à la forge du monde 3D : la tuile de son rang, ses gemmes d'effet, son chiffre.
import { FORGE_EFFECTS } from '../../../logic/forgeEffects';
import { clampFaceValue, faceEffects } from '../../../logic/forge';
import { identiteFace } from '../../Modals/useForge';

const F = import.meta.glob('../../../assets/telephone/faces/*.webp', { eager: true, query: '?url', import: 'default' });
const img = (n) => F[`../../../assets/telephone/faces/${n}.webp`];

export const rangFace = (face) => face?.rarity || identiteFace(face, face?.slot)?.rarete || 'commun';
export default function FaceDe({ face }) {
  const signes = faceEffects(face).filter((e) => FORGE_EFFECTS[e.type]).slice(0, 3);
  return (
    <span className={`tb-face tb-face-${signes.length}`} style={{ backgroundImage: `url(${img(rangFace(face)) || img('commun')})` }} aria-hidden="true">
      {signes.length > 0 && <span>{signes.map((e, i) => (img(`signe-${e.type}`) ? <img key={i} src={img(`signe-${e.type}`)} alt="" /> : <i key={i}>{FORGE_EFFECTS[e.type].icon}</i>))}</span>}
      <b>{clampFaceValue(face?.value)}</b>
    </span>
  );
}
