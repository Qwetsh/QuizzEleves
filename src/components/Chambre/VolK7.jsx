// Cassette en vol, dessinée au-dessus de tout (portail body, coordonnées écran) :
//   · 'in'     : de l'étagère (ou du doigt) vers une fente ; elle se couche et entre
//   · 'out'    : éjectée, elle retourne à sa place sur l'étagère
//   · 'retour' : lâchée à côté, elle revient d'où elle vient
// L'état du jeu est déjà à jour quand le vol commence : ceci n'est que du spectacle.
import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FaceK7, enPlace } from './K7';
import { sansAnimation } from '../Menu/useScene';

const rectDe = (sel) => {
  const r = document.querySelector(sel)?.getBoundingClientRect();
  return r && r.width ? r : null;
};

export default function VolK7({ vol, onFin }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const { de, genre, slot, k7, delai = 0 } = vol;
    let fini = false;
    const fin = () => { if (!fini) { fini = true; onFin(vol); } };
    const cible = genre === 'in' ? rectDe(`[data-slot="${slot}"]`)
      : genre === 'out' ? rectDe(`[data-case="${CSS.escape(k7.id)}"]`) : vol.vers;
    if (sansAnimation() || (genre === 'in' && !cible)) { fin(); return undefined; }

    // Taille réelle = celle de la cassette de face ; dans une fente, elle est réduite.
    const l = genre === 'out' ? (cible?.width || de.width) : de.width;
    el.style.width = `${l}px`;
    const face = (r) => [r.left + r.width / 2, r.top + r.width * 0.28];
    const milieu = (r) => [r.left + r.width / 2, r.top + r.height / 2];
    let images, duree;
    if (genre === 'in') {
      const [x, y] = face(de), [X, Y] = milieu(cible), s = (cible.width * 0.97) / l;
      duree = 670;
      images = [
        { transform: enPlace(l, x, y, 1, 0, de.rot || 0), easing: 'cubic-bezier(.4,0,.7,.7)' },
        { transform: enPlace(l, (x + X) / 2, Math.min(Y, de.top) - 10, ((1 + s) / 2) * 1.12, 6, -4), offset: 0.36, easing: 'cubic-bezier(.3,.3,.3,1)' },
        { transform: enPlace(l, X, Y - l * 0.5 * s, s * 1.1, 14), offset: 0.69, easing: 'cubic-bezier(.5,0,.8,.6)' },
        { transform: enPlace(l, X, Y, s * 1.03, 76) },
      ];
    } else if (genre === 'out') {
      const [X, Y] = milieu(de), s = de.width / l;
      duree = 480;
      images = [
        { transform: enPlace(l, X, Y, s, 76) },
        { transform: enPlace(l, X, Y - l * 0.3 * s, s * 1.08, 12), offset: 0.4 },
        cible ? { transform: enPlace(l, ...face(cible), 1) } : { transform: enPlace(l, X, Y - l * 0.6, 1), opacity: 0 },
      ];
    } else {
      duree = 220;
      images = [{ transform: enPlace(l, ...face(de), 1.04, 0, de.rot || 0) }, { transform: enPlace(l, ...face(cible), 1) }];
    }
    const a = el.animate(images, { duration: duree, delay: delai, fill: 'both', easing: genre === 'in' ? 'linear' : 'cubic-bezier(.3,0,.3,1)' });
    a.onfinish = fin;
    const filet = setTimeout(fin, duree + delai + 500); // onglet masqué : les animations n'y avancent pas
    return () => { clearTimeout(filet); a.onfinish = null; a.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vol]);
  return createPortal(<div ref={ref} className="ch-k7 ch-k7--vole"><FaceK7 k7={vol.k7} /></div>, document.body);
}
