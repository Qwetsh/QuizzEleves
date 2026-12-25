import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { sansAnimation } from '../Menu/useScene';
import { IMG, animeHeros, dessine, idHeros, plancheHeros, plancheObjet } from './planches';
import ZONES from './reperes.json';

export const enZone = ([x, y, w, h]) => ({ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` });
export const Objet = forwardRef(function Objet({ k, className = '', style }, ref) {
  const toile = useRef(null);
  useImperativeHandle(ref, () => toile.current);
  useLayoutEffect(() => {
    let vivant = true;
    const p = plancheObjet(k), pose = (t) => { if (vivant) dessine(toile.current, t[0]); };
    if (p.images) pose(p.images); else p.then(pose).catch(() => {});
    return () => { vivant = false; };
  }, [k]);
  return <canvas ref={toile} className={`cp-objet ${className}`} style={style} width="4" height="4" />;
});

// Le héros d'une équipe sur son île, avec les pouvoirs déjà gagnés qui flottent
// autour de lui. `ref.current` : { saute(), place(categorie) }.
// Salle d'attente : `ile` (une autre île), `retour` (île en miroir), `pose` (le héros
// tombe du ciel, puis rebondit quand on en change), `taille` (images réduites).
const Heros = forwardRef(function Heros({ team, index, def, off, ile = IMG['ile-heros'], retour = false, pose = false, taille = 1 }, ref) {
  const toile = useRef(null), ombre = useRef(null), anim = useRef(null), places = { def: useRef(null), off: useRef(null) };
  const id = idHeros(team, index), couleur = team.color, deja = useRef(false);
  useEffect(() => {
    let vivant = true;
    plancheHeros(id, couleur, taille).then((p) => {
      if (!vivant || !toile.current) return;
      anim.current = animeHeros(toile.current, p, sansAnimation());
      if (ombre.current) ombre.current.style.visibility = '';
      if (!pose || sansAnimation()) return;
      toile.current.animate([
        { transform: deja.current ? 'scale(.86,1.06)' : 'translateY(-60%) scale(.9,1.08)', opacity: deja.current ? 0.4 : 0 },
        { transform: 'translateY(0) scale(1.06,.93)', opacity: 1, offset: 0.6 }, { transform: 'none' },
      ], { duration: deja.current ? 300 : 620, easing: 'cubic-bezier(.4,0,.5,1)' });
      deja.current = true;
    }).catch(() => {});
    return () => { vivant = false; anim.current?.arrete(); anim.current = null; };
  }, [id, couleur, taille, pose]);
  useImperativeHandle(ref, () => ({
    place: (cat) => places[cat].current?.getBoundingClientRect(),
    saute: () => {
      anim.current?.saute();
      if (sansAnimation()) return;
      toile.current?.animate([
        { transform: 'none' }, { transform: 'translateY(3%) scale(1.03,.96)', offset: 0.15 },
        { transform: 'translateY(-11%) scale(.98,1.03)', offset: 0.42 }, { transform: 'translateY(0) scale(1.04,.95)', offset: 0.72 }, { transform: 'none' },
      ], { duration: 900, easing: 'ease-in-out' });
      ombre.current?.animate([
        { transform: 'none', opacity: 1 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.15 },
        { transform: 'scale(.62)', opacity: 0.45, offset: 0.42 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.72 }, { transform: 'none', opacity: 1 },
      ], { duration: 900, easing: 'ease-in-out' });
    },
  }));
  return (
    <div className="cp-ile cp-bob">
      <img src={ile} alt="" draggable={false} style={retour ? { transform: 'scaleX(-1)' } : undefined} />
      <i ref={ombre} className="cp-ombre" style={pose ? { visibility: 'hidden' } : undefined} />
      <canvas ref={toile} className="cp-toile" style={enZone(ZONES.heros)} width="4" height="4" />
      {['def', 'off'].map((c) => (
        <span key={c} ref={places[c]} className={`cp-garde cp-garde-${c}`}>{(c === 'def' ? def : off) && <Objet k={c === 'def' ? def : off} />}</span>
      ))}
    </div>
  );
});
export default Heros;
