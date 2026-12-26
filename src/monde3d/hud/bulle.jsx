// Bulle de détail : une plaque de bois qui explique la pièce survolée (souris) ou touchée (doigt).
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const Contexte = createContext(null);
// « Foudre ; recul » : le signe double ne part jamais seul à la ligne
export const insecable = (t) => (typeof t === 'string' ? t.replace(/ ([;:!?»])/g, '\u00a0$1') : t);

export function Bulles({ children }) {
  const [b, setB] = useState(null); const ref = useRef(null); const minuteur = useRef(0); const [place, setPlace] = useState(null);
  const cacher = useCallback(() => { clearTimeout(minuteur.current); setB(null); }, []);
  const montrer = useCallback((e, contenu, { bas, bref } = {}) => { clearTimeout(minuteur.current); setB({ ...contenu, r: e.getBoundingClientRect(), bas }); if (bref) minuteur.current = setTimeout(() => setB(null), 3600); }, []);
  useEffect(() => () => clearTimeout(minuteur.current), []);
  useLayoutEffect(() => {
    if (!b || !ref.current) return; const l = ref.current.offsetWidth / 2 + 8;
    setPlace({ left: Math.max(l, Math.min(window.innerWidth - l, b.r.left + b.r.width / 2)), ...(b.bas ? { top: b.r.bottom + 8 } : { bottom: window.innerHeight - b.r.top + 12 }) });
  }, [b]);
  const api = useMemo(() => ({ montrer, cacher }), [montrer, cacher]);
  return (
    <Contexte.Provider value={api}>
      {children}
      <div ref={ref} className={`bulle${b ? ' la' : ''}`} role="status" style={place || undefined}><b>{b?.titre}</b><span>{insecable(b?.texte)}</span></div>
    </Contexte.Provider>
  );
}

/** Attributs à poser sur un bouton pour que sa bulle s'ouvre. `clic` : ce que fait l'appui (sinon, il montre la bulle). */
export function useBulle(contenu, { bas = false, clic } = {}) {
  const { montrer, cacher } = useContext(Contexte);
  return {
    onPointerEnter: (e) => { if (e.pointerType === 'mouse') montrer(e.currentTarget, contenu(), { bas }); },
    onPointerLeave: (e) => { if (e.pointerType === 'mouse') cacher(); },
    onFocus: (e) => { if (e.currentTarget.matches(':focus-visible')) montrer(e.currentTarget, contenu(), { bas }); },
    onBlur: cacher,
    onClick: (e) => { if (clic) { cacher(); clic(e); } else montrer(e.currentTarget, contenu(), { bas, bref: true }); },
  };
}

/** Rejoue une petite animation quand une valeur change : « gagne » si elle monte, « perd » si elle baisse. */
export function useElan(valeur) {
  const ref = useRef(null); const avant = useRef(valeur);
  useEffect(() => {
    const a = avant.current; avant.current = valeur; const e = ref.current; if (!e || a === valeur || a == null || valeur == null) return undefined;
    const c = valeur > a ? 'gagne' : 'perd'; e.classList.remove('gagne', 'perd'); void e.offsetWidth; e.classList.add(c);
    const id = setTimeout(() => e.classList.remove(c), 700); return () => clearTimeout(id);
  }, [valeur]);
  return ref;
}
