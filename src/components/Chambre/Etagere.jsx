// La vidéothèque : les onglets sur la corniche, les cassettes de face sur l'étagère
// (neuf au plus à la fois). Un thème qui en contient d'autres (Cinéma, Jeux vidéo…)
// porte une pastille « + N » qui montre les cassettes rangées avec lui.
// Petit écran : les mêmes cassettes, dans un panneau de bois qu'on fait défiler.
//
// data-nl-bay / data-nl-rack : repères de l'easter egg Nordlys. Son trou noir ne
// couvre que l'étagère, et aspire les <button> dont le titre contient « Curioscope »
// ou « rayon » (voir Setup/nordlys/NordlysWarp.jsx).
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FaceK7 } from './K7';
import REP from './reperes.json';

const PAR_PAGE = REP.cases.length;
// L'étagère entière (corniche comprise), dans le repère 1920 × 1080 du décor.
const BAIE = [REP.corniche[0], REP.corniche[1] - 14, REP.corniche[2], 660];
const MOTS = {
  retour: (n) => `Revenir à ${n}`, dans: (n) => `Dans « ${n} »`, suite: 'Suite', tout: (n) => `Tout le rayon ${n}`,
  aide: (n) => `${n} — glisse-moi dans le Curioscope`, plus: (n, nom) => `Voir les ${n} cassettes rangées avec ${nom}`,
  rayon: (n) => `Voir le rayon ${n}`,
};
const boite = ([x, y, l, h], ox = 0, oy = 0) => ({ left: x - ox, top: y - oy, width: l, height: h });

/**
 * @param {(it) => string|null} marque  bandeau posé sur une cassette, qui n'est alors plus à prendre
 * @param {boolean} lecture             on regarde, sans rien prendre
 */
export default function Etagere({ marque = () => null, lecture = false, mots = MOTS, domaines, rayon, setRayon, tiroir, setTiroir, items, k7De, parties, etroit, onPrendre, onToucher, children }) {
  const [page, setPage] = useState(0);
  const onglets = useRef(null), liste = useRef(null);
  const parId = (id) => items.find((x) => x.id === id);
  const enfants = (id) => items.filter((x) => x.parentId === id);
  const parent = tiroir && parId(tiroir);
  const toutes = parent ? [parent, ...enfants(parent.id)] : items.filter((x) => !x.parentId);
  const pages = etroit ? 1 : Math.ceil(toutes.length / PAR_PAGE);
  const p = Math.min(page, pages - 1);
  const visibles = etroit ? toutes : toutes.slice(p * PAR_PAGE, (p + 1) * PAR_PAGE);
  const domaine = domaines.find((d) => d.id === rayon);

  useEffect(() => { setPage(0); if (liste.current) liste.current.scrollTop = 0; }, [rayon, tiroir]);
  // Petit écran : l'onglet choisi reste visible dans la rangée qui défile.
  useLayoutEffect(() => {
    const barre = onglets.current, b = barre?.querySelector('[aria-selected=true]');
    if (etroit && b) barre.scrollLeft = b.offsetLeft - (barre.clientWidth - b.offsetWidth) / 2;
  }, [rayon, etroit]);

  const [bx, by] = BAIE, [cx, cy, cl, ch] = REP.corniche;
  return (
    <section className={etroit ? 'ch-bac' : 'ch-baie'} style={etroit ? undefined : boite(BAIE)} aria-label="Cassettes" data-nl-bay>
      <div className="ch-etagere" data-nl-rack>
        <div className="ch-onglets" role="tablist" aria-label="Rayons" ref={onglets}
          style={etroit ? undefined : { left: cx - bx, bottom: BAIE[3] - (cy - by + ch), width: cl, minHeight: ch }}>
          {parent ? (<>
            <button type="button" className="ch-onglet ch-onglet--retour" style={{ '--c': domaine?.color }} onClick={() => setTiroir(parent.parentId || null)}>
              {mots.retour(parent.parentId ? parId(parent.parentId)?.label : domaine?.label)}
            </button>
            <span className="ch-dans">{mots.dans(parent.label)}</span>
          </>) : domaines.map((d) => (
            <button key={d.id} type="button" role="tab" className="ch-onglet" aria-selected={d.id === rayon} title={mots.rayon(d.label)}
              style={{ '--c': d.color }} onClick={() => { setTiroir(null); setRayon(d.id); }}>{d.label}</button>
          ))}
          {pages > 1 && (
            <button type="button" className="ch-onglet ch-onglet--retour" onClick={() => setPage((p + 1) % pages)}>{mots.suite} {p + 1}/{pages}</button>
          )}
        </div>
        <div className="ch-cases" ref={liste}>
          {visibles.map((it, i) => {
            const prise = parties.has(it.id);
            const k7 = k7De(it);
            const bandeau = marque(it);
            const nb = it.id === tiroir ? 0 : enfants(it.id).length;
            return (
              <div key={it.id} className={`ch-case ${prise ? 'ch-case--vide' : ''} ${bandeau ? 'ch-case--marque' : ''}`} data-case={it.id} style={etroit ? undefined : boite(REP.cases[i], bx, by)}>
                <button type="button" className="ch-k7" disabled={prise || lecture || !!bandeau} aria-label={k7.tout ? mots.tout(it.label) : it.label}
                  title={mots.aide(it.label)}
                  onPointerDown={(e) => onPrendre(it, e)} onClick={(e) => onToucher(it, e)}>
                  <FaceK7 k7={k7} />
                  {bandeau && !prise && <em className={`ch-bandeau ${lecture ? 'ch-bandeau--non' : ''}`}>{bandeau}</em>}
                </button>
                {nb > 0 && (
                  <button type="button" className="ch-plus" title={mots.plus(nb, it.label)} aria-label={mots.plus(nb, it.label)} onClick={() => setTiroir(it.id)}>+ {nb}</button>
                )}
              </div>
            );
          })}
          {etroit && children}
        </div>
      </div>
    </section>
  );
}
