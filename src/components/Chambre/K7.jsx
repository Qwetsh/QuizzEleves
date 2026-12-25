// La cassette vidéo : image calculée en 3D, avec le nom du thème posé sur l'étiquette.
// k7 = { id, label, rayon, tout } ; `tout` = la cassette « tout le rayon ».
import { useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { imageFace } from './images';

export function FaceK7({ k7 }) {
  const nom = k7.tout ? `Tout : ${k7.label}` : k7.label;
  return (
    <>
      <img src={imageFace(k7.id, k7.rayon)} alt="" draggable={false} />
      <span className={`ch-nom ${nom.length > 20 ? 'ch-nom--l' : nom.length > 12 ? 'ch-nom--m' : ''}`}>{nom}</span>
    </>
  );
}

// Place d'une cassette de largeur `l` centrée en (x, y), vue de face (rx = 0) ou couchée (rx = 76).
export const enPlace = (l, x, y, s, rx = 0, rz = 0) =>
  `translate(${x - l / 2}px,${y - l * 0.28}px) perspective(${l * 4}px) scale(${s}) rotateX(${rx}deg) rotateZ(${rz}deg)`;

/** Cassette tenue au doigt ou à la souris (portail body, coordonnées écran). */
export function K7Tenue({ refMain, k7, largeur, placer }) {
  useLayoutEffect(() => { placer(); });
  return createPortal(<div ref={refMain} className="ch-k7 ch-k7--vole" style={{ width: largeur }}><FaceK7 k7={k7} /></div>, document.body);
}
