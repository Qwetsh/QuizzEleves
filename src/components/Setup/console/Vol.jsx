// Cassette en vol, dessinée au-dessus de tout (portail body, coordonnées écran) :
//   · 'in'     : du bac (ou du doigt) vers une fenêtre du Curioscope
//   · 'out'    : éjectée, elle retourne à sa place dans le bac
//   · 'retour' : lâchée à côté, elle revient d'où elle vient
// L'état du jeu est déjà à jour quand le vol commence : ceci n'est que du spectacle.
import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Cassette from '../../Menu/Cassette';
import { sansAnimation } from '../../Menu/useScene';

const RATIO = 1.45;
const rectDe = (sel) => {
  const r = document.querySelector(sel)?.getBoundingClientRect();
  return r && r.width ? r : null;
};

export default function Vol({ vol, onFin }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const { de, genre, slot, k7, delai = 0 } = vol;
    let fini = false;
    const fin = () => { if (!fini) { fini = true; onFin(vol); } };
    const cible = genre === 'in' ? rectDe(`[data-slot="${slot}"] .cu-creux`)
      : genre === 'out' ? rectDe(`[data-case="${k7.id}"]`) : vol.vers;
    if (sansAnimation() || (genre === 'in' && !cible)) { fin(); return undefined; }

    // La cassette est dessinée à la taille de la fenêtre visée, puis agrandie : nette à l'arrivée.
    const w = genre === 'in' ? cible.width : de.width;
    el.style.width = `${w}px`;
    const pose = (r, s, rot = 0, dy = 0, rx = 0) => ({
      transform: `perspective(900px) translate(${r.left + r.width / 2 - w / 2}px, ${r.top + (r.height || r.width / RATIO) / 2 - w / RATIO / 2 + dy}px) scale(${s}) rotate(${rot}deg) rotateX(${rx}deg)`,
    });
    let images, duree;
    if (genre === 'in') {
      const haut = -cible.height * 0.42;
      duree = 550;
      images = [
        { ...pose(de, de.width / w, de.rot || 0), easing: 'cubic-bezier(.3,0,.2,1)' },
        { ...pose(cible, 1.24, 0, haut, 16), offset: 0.69, easing: 'cubic-bezier(.6,0,.9,.5)' },
        pose(cible, 1),
      ];
    } else if (genre === 'out') {
      duree = 430;
      images = [
        pose(de, 1),
        { ...pose(de, 1.12, 0, -de.height * 0.55), offset: 0.35 },
        cible ? pose(cible, cible.width / w) : { ...pose(de, 1, 0, -de.height * 2), opacity: 0 },
      ];
    } else {
      duree = 220;
      images = [pose(de, 1.04, de.rot || 0), pose(cible, 1)];
    }
    const a = el.animate(images, { duration: duree, delay: delai, fill: 'both', easing: genre === 'in' ? 'linear' : 'cubic-bezier(.3,0,.3,1)' });
    a.onfinish = fin;
    const filet = setTimeout(fin, duree + delai + 500); // onglet masqué : les animations n'y avancent pas
    return () => { clearTimeout(filet); a.onfinish = null; a.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vol]);
  return createPortal(<div ref={ref} className="cu-vol"><Cassette k7={vol.k7} /></div>, document.body);
}
