// Le cadre commun des fenêtres de tour : le monde s'assombrit, le tableau de bord s'efface, les objets en 3D prennent la scène.
// Il garde le clavier (Tab reste dedans, Échap ferme si l'on peut fermer) et rend la main là où elle était.
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { voiles } from './registre';
import '../hud/habit.css';
import './tour.css';

const CIBLES = 'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
let ouverts = 0;

/** Les textes du jeu commencent souvent par un emoji : ici, l'objet en 3D le remplace. */
export const net = (t) => String(t ?? '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s+,/g, ',').replace(/ {2,}/g, ' ').trim();

export default function Cadre({ nom, titre, sous, voile = 0.9, fermer, portail, sourd, passif, vif, children }) {
  const ref = useRef(null); const id = useId(); const titreId = `${id}t`;
  // Hors de son tour (en ligne) ou pendant celui d'un robot, la souris est coupée par le jeu : le clavier l'est aussi
  const coupee = () => ref.current && getComputedStyle(ref.current).pointerEvents === 'none'; const garde = (e) => { if (coupee()) { e.preventDefault(); e.stopPropagation(); } };
  useEffect(() => { voiles.set(id, voile); return () => { voiles.delete(id); }; }, [id, voile]);
  useEffect(() => { ouverts++; document.body.classList.add('en-tour3d'); return () => { if (!--ouverts) document.body.classList.remove('en-tour3d'); }; }, []);
  useEffect(() => { if (passif || coupee()) return undefined; const avant = document.activeElement; ref.current?.focus({ preventScroll: true }); return () => { if (avant?.isConnected) avant.focus?.({ preventScroll: true }); }; }, [passif]);
  const touche = (e) => {
    if (coupee()) return;
    if (e.key === 'Escape' && fermer) { e.stopPropagation(); fermer(); return; } if (e.key !== 'Tab') return;
    const L = [...ref.current.querySelectorAll(CIBLES)].filter((x) => x.getClientRects().length); if (!L.length) { e.preventDefault(); return; }
    const a = document.activeElement; const bout = e.shiftKey ? L[0] : L.at(-1); if (a === bout || a === ref.current && e.shiftKey || !ref.current.contains(a)) { e.preventDefault(); (e.shiftKey ? L.at(-1) : L[0]).focus(); }
  };
  const page = (
    <div ref={ref} className={`tour3 habit t-${nom}${sourd ? ' sourd' : ''}${passif ? ' passif' : ''}${vif ? ' vif' : ''}`} role={passif ? 'status' : 'dialog'} aria-modal={passif ? undefined : 'true'} aria-labelledby={titre ? titreId : undefined} tabIndex={-1} onClickCapture={garde} onKeyDown={passif ? undefined : touche}
      onClick={fermer ? (e) => { if (e.target === e.currentTarget) fermer(); } : undefined}>
      {titre && <header><h2 className="plaque" id={titreId}>{titre}</h2>{sous && <p className="sous">{sous}</p>}</header>}
      {children}
    </div>
  );
  return portail ? createPortal(page, document.body) : page;
}
