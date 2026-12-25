// Le bac : un rayon à la fois (onglets), cassettes de face. Les thèmes qui en
// contiennent d'autres (Cinéma, Jeux vidéo…) portent une pastille « + N thèmes »
// qui ouvre leur propre tiroir.
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Cassette from '../../Menu/Cassette';
import { Picto, pictoRayon } from '../../Menu/Picto';

// Plus grandes cassettes possibles sans défilement (sauf téléphone debout, où
// l'on fait défiler deux colonnes).
function tailleGrille(el, nb, tiroir, reserve) {
  const std = el.closest('.std');
  const [px, gx, gy] = std ? [60, 22, 20] : [80, 26, 16];
  const h = el.clientHeight - 40 - (tiroir ? 72 : 0) - reserve;
  let best = [0, 5];
  for (const c of [3, 4, 5, 6, 7]) {
    const rangs = Math.max(tiroir ? 1 : 2, Math.ceil(nb / c));
    const k = Math.floor(Math.min(330, (el.clientWidth - px - gx * (c - 1)) / c, ((h - gy * (rangs - 1)) / rangs) * 1.45));
    if (k > best[0] + 2) best = [k, c];
  }
  return [Math.max(140, best[0]), best[1]];
}

export default function Bac({ domaines, rayon, setRayon, items, k7De, parties, scene, nordlys, onPrendre, onToucher, children }) {
  const rackRef = useRef(null);
  const ongletsRef = useRef(null);
  const [tiroir, setTiroir] = useState(null); // id du thème dont on a ouvert le tiroir
  const [grille, setGrille] = useState([258, 5]);

  const parId = useMemo(() => Object.fromEntries(items.map((x) => [x.id, x])), [items]);
  const enfants = (id) => items.filter((x) => x.parentId === id);
  const parent = tiroir && parId[tiroir];
  const visibles = parent ? [parent, ...enfants(parent.id)] : items.filter((x) => !x.parentId);
  const domaine = domaines.find((d) => d.id === rayon);

  const changerRayon = (id) => { setTiroir(null); setRayon(id); };

  useLayoutEffect(() => {
    const el = rackRef.current;
    if (!el || scene.mode === 'tall') return;
    // Rayon secret débloqué : on garde la place de sa plaque en bas du bac.
    const [k, c] = tailleGrille(el, visibles.length, !!parent, nordlys ? 58 : 0);
    setGrille((g) => (g[0] === k && g[1] === c ? g : [k, c]));
  }, [scene, visibles.length, parent, nordlys]);
  useLayoutEffect(() => { rackRef.current.scrollTop = 0; }, [rayon, tiroir]);
  useLayoutEffect(() => {
    const barre = ongletsRef.current, b = barre?.querySelector('[aria-selected=true]');
    if (b && barre.scrollWidth > barre.clientWidth) barre.scrollLeft = b.offsetLeft - (barre.clientWidth - b.offsetWidth) / 2;
  }, [rayon, scene.mode]);

  return (<>
    <div className="cu-rayons" role="tablist" aria-label="Rayons" ref={ongletsRef}>
      {domaines.map((d) => (
        <button key={d.id} type="button" role="tab" aria-selected={d.id === rayon} style={{ '--c': d.color }} onClick={() => changerRayon(d.id)}>
          <Picto n={pictoRayon(d.id)} />{d.label}
        </button>
      ))}
    </div>
    {/* data-nl-bay / data-nl-rack : repères de l'easter egg Nordlys. Sa séquence de
        déblocage (trou noir) ne couvre que le bac, et aspire les <button> dont le
        titre contient « Curioscope » ou « rayon » (voir nordlys/NordlysWarp.jsx). */}
    <div className="cu-bac" data-nl-bay>
      <div className="cu-rack" data-nl-rack ref={rackRef}>
        <div className="cu-grille" style={scene.mode === 'tall' ? undefined : { '--kw': `${grille[0]}px`, '--cols': grille[1], minHeight: nordlys ? 'calc(100% - 58px)' : '100%' }}>
          {parent && (
            <div className="cu-sous">
              <button type="button" className="cu-btn" onClick={() => setTiroir(parent.parentId || null)}>
                <Picto n="back" />{parent.parentId ? parId[parent.parentId]?.label : domaine?.label}
              </button>
              Dans « {parent.label} »
            </div>
          )}
          {visibles.map((it) => {
            const partie = parties.has(it.id);
            const nb = it.id === tiroir ? 0 : enfants(it.id).length;
            return (
              <div key={it.id} className={`cu-case ${partie ? 'cu-case--partie' : ''}`} data-case={it.id}>
                <button type="button" className="cu-prise" data-prise={it.id}
                  title={partie ? `${it.label} — déjà dans le Curioscope` : `${it.label} — glisse-moi dans le Curioscope`}
                  onPointerDown={(e) => onPrendre(it, e)} onClick={(e) => onToucher(it, e)}>
                  <Cassette k7={k7De(it)} />
                </button>
                {nb > 0 && (
                  <button type="button" className="cu-plus" title={`Ouvrir « ${it.label} » dans ce rayon`} onClick={() => setTiroir(it.id)}>
                    + {nb} thème{nb > 1 ? 's' : ''}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {children}
      </div>
    </div>
  </>);
}
