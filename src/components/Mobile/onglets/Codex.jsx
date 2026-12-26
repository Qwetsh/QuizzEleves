import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { RUNE_KEYS, runeName } from '../../../data/runes';
import { SPELLS, spellName } from '../../../data/spells';
import { image } from './pieces';
import { Signe, calme, effetSort } from './TableSorts';
import table from '../../../assets/telephone/magie/table.webp';

const K = (c) => `m3d.sorts.${c}`;
const parts = (L, n) => Array.from({ length: Math.ceil(L.length / n) }, (_, i) => L.slice(i * n, i * n + n));
const Fleche = ({ droite }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={droite ? 'M9 4l8 8-8 8' : 'M15 4l-8 8 8 8'} /></svg>;

/* Le grimoire de l'équipe. SECRET : ce qui n'est pas appris vient après le reste, sans rien dire de ce que c'est.
   `page` est gardée par l'onglet : on rouvre le livre où on l'avait laissé. */
export default function Codex({ runes, sorts, marques, en, T, page, setPage, onRune, onSort, onTable }) {
  const lang = en ? 'en' : 'fr', livre = useRef(null), feuille = useRef(null), anim = useRef(null), doigt = useRef(null);
  const [taille, setTaille] = useState(null), [tour, setTour] = useState(null); // tour : { vers, sens, tenu }
  useLayoutEffect(() => {
    const e = livre.current.firstChild, borne = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v)));
    const f = () => { // la place sous le titre et la consigne ; un livre court serre ses marges (`tm-court`)
      const court = e.clientHeight < 330, mini = livre.current.clientHeight < 320 && e.clientWidth < 420, h = e.clientHeight - (mini ? 80 : court ? 105 : 135), col = borne((e.clientWidth - 48) / 82, 3, 6), rang = borne(h / (court ? 82 : 100), 1, 3), par = borne(h / 150, 1, 3);
      setTaille((t) => (t && t.col === col && t.rang === rang && t.par === par && t.court === court && t.mini === mini ? t : { col, rang, par, court, mini }));
    };
    f(); const o = new ResizeObserver(f); o.observe(e); return () => o.disconnect();
  }, []);

  const { pages, debut, comptes } = useMemo(() => {
    if (!taille) return { pages: [], debut: {}, comptes: {} };
    const suite = (tout, su) => { const c = tout.filter(su); return [...c, ...Array(tout.length - c.length).fill(null)]; };
    const R = suite(RUNE_KEYS, (k) => runes.includes(k)), S = suite(SPELLS.filter((s) => s.enabled !== false), (s) => sorts.includes(s.key));
    const M = Object.entries(marques).map(([f, m]) => ({ f: +f, ...m })).filter((m) => m.f >= 1 && m.f <= 6).sort((a, b) => a.f - b.f);
    const A = parts(R, taille.col * taille.rang), B = parts(S, taille.par), C = parts(M, taille.court ? taille.par : taille.par * 2);
    return { pages: [...A.map((L, i) => ({ g: 'runes', L, i })), ...B.map((L, i) => ({ g: 'sorts', L, i })), ...C.map((L, i) => ({ g: 'de', L, i }))], debut: { runes: 0, sorts: A.length, de: A.length + B.length },
      comptes: { runes: [R.filter(Boolean).length, R.length], sorts: [S.filter(Boolean).length, S.length], de: [M.length] } };
  }, [taille, runes, sorts, marques]);
  const n = Math.min(page, Math.max(0, pages.length - 1)), g = pages[tour?.vers ?? n]?.g;

  const aller = (vers, tenu = false) => {
    if (tour || vers === n || vers < 0 || vers >= pages.length) return;
    if (calme()) { setPage(vers); return; }
    setTour({ vers, sens: vers > n ? 1 : -1, tenu });
  };
  useLayoutEffect(() => {
    if (!tour) return undefined;
    const a = feuille.current.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-105deg)', offset: 0.6 }, { transform: 'rotateY(-178deg)' }], { duration: 620, direction: tour.sens > 0 ? 'normal' : 'reverse', easing: tour.tenu ? 'linear' : 'ease-in-out', fill: 'both' });
    anim.current = a; if (tour.tenu && doigt.current) a.pause();
    a.onfinish = () => { setPage(tour.vers); setTour(null); };
    return () => { a.onfinish = null; a.cancel(); };
  }, [tour, setPage]);

  // La feuille suit le doigt ; lâchée avant le tiers, elle retombe.
  const pose = (e) => { if (!tour && !e.button) doigt.current = { x: e.clientX, y: e.clientY, id: e.pointerId, k: 0, t: e.timeStamp }; };
  const bouge = (e) => {
    const d = doigt.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.sens) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { doigt.current = null; return; }
      const vers = n + (dx < 0 ? 1 : -1);
      if (Math.abs(dx) < 12 || vers < 0 || vers >= pages.length) return;
      d.sens = dx < 0 ? 1 : -1; e.currentTarget.setPointerCapture?.(e.pointerId); aller(vers, true); return;
    }
    d.k = Math.max(0, Math.min(1, (-dx * d.sens) / (e.currentTarget.clientWidth * 0.9)));
    if (anim.current) anim.current.currentTime = d.k * 600;
  };
  const leve = (e) => {
    const d = doigt.current, a = anim.current; doigt.current = null;
    if (!d?.sens) return;
    livre.current.dataset.glisse = 1; setTimeout(() => { if (livre.current) delete livre.current.dataset.glisse; }, 60);
    if (!a || !tour) return;
    if (d.k > 0.3 || (d.k > 0.05 && e.timeStamp - d.t < 260)) a.play(); else { a.onfinish = () => setTour(null); a.reverse(); }
  };
  const clic = (e) => { if (livre.current.dataset.glisse) { e.stopPropagation(); e.preventDefault(); } };
  const clavier = useRef(null); clavier.current = (e) => { if (e.key === 'ArrowRight') aller(n + 1); else if (e.key === 'ArrowLeft') aller(n - 1); else if (e.key === 'Escape' && !document.querySelector('[aria-modal=true]')) onTable(); };
  useEffect(() => { const f = (e) => clavier.current(e); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);

  const feuillet = (p, i) => {
    const q = pages[p]; if (!q) return null; const [su, total] = comptes[q.g];
    return (
      <article className={`tm-feuillet tm-p-${q.g}`} aria-hidden={i || undefined}>
        <header><h2>{T(q.g === 'runes' ? 'tel.magie.runes' : q.g === 'sorts' ? K('tesSorts') : 'tel.magie.de')}</h2>{q.g !== 'de' && <span>{T('tel.magie.compte', { n: su, total })}</span>}</header>
        <div className="tm-texte">
          {q.g === 'runes' && <><p>{T(q.L[0] ? 'tel.magie.sens' : 'tel.magie.apprendsRunes')}</p><div className="tm-runes" style={{ '--col': taille.col }}>{q.L.map((k, j) => (k
            ? <button key={k} type="button" aria-label={T('tel.magie.essaie', { nom: runeName(k, lang) })} onClick={() => onRune(k)}><Signe rune={k} sens /><b>{runeName(k, lang)}</b></button>
            : <span key={j} role="img" aria-label={T(K('runeInconnue'))}><Signe /></span>))}</div></>}
          {q.g === 'sorts' && <><p>{T(q.L[0] ? K('toucheSort') : 'tel.magie.apprendsSorts')}</p>{q.L.map((s, j) => (s
            ? <button key={s.key} type="button" className="tm-sort" aria-label={`${T(K('choisir'), { nom: spellName(s, lang) })}. ${effetSort(s, en)}`} onClick={() => onSort(s)}>
              <span className="tm-medaille" style={{ '--s': s.color || '#8745d4' }}><i>{s.icon || '✨'}</i></span>
              <span><b>{spellName(s, lang)}</b><span className="tm-formule">{(s.runes || []).map((k, r) => <Signe key={r} rune={k} />)}<em>{T(K('cout'), { n: s.cost ?? 0 })}</em></span><span>{effetSort(s, en)}</span></span>
            </button>
            : <div key={j} className="tm-sort tm-inconnu"><span className="tm-medaille tm-secret"><i>?</i></span><span><b>{T(K('sortInconnu'))}</b></span></div>))}</>}
          {q.g === 'de' && q.L.map((m) => <div key={m.f} className={`tm-sort tm-face${m.kind === 'curse' ? ' tm-maudite' : ''}`}><img src={image(`de-${m.f}`)} alt="" /><span><b>{T(K(m.kind === 'curse' ? 'maudit' : 'beni'), { n: m.f })}</b><span>{T(K(m.kind === 'curse' ? 'mauditEffet' : 'beniEffet'), { n: m.gold || 0 })}</span></span></div>)}
        </div>
        <footer aria-label={T('tel.magie.page', { n: p + 1, total: pages.length })}>{p + 1}</footer>
      </article>
    );
  };
  return (
    <div className={`tm-codex${taille?.court ? ' tm-court' : ''}${taille?.mini ? ' tm-mini' : ''}`}>
      <div className="tm-haut">
        <nav className="tm-marques">{['runes', 'sorts', ...(comptes.de?.[0] ? ['de'] : [])].map((c) => <button key={c} type="button" className={`tm-m-${c}`} aria-current={g === c ? 'true' : undefined} onClick={() => aller(debut[c])}><i /><b>{T(`tel.magie.marque${c[0].toUpperCase()}${c.slice(1)}`)}</b></button>)}</nav>
        <button type="button" className="tm-objet tm-vers" aria-label={T('tel.magie.versTable')} onClick={onTable}><img src={table} alt="" /><b>{T('tel.magie.table')}</b></button>
      </div>
      <div className="tm-livre" ref={livre} onPointerDown={pose} onPointerMove={bouge} onPointerUp={leve} onPointerCancel={leve} onClickCapture={clic}>
        <div className="tm-pages">
          {taille && feuillet(tour?.sens > 0 ? tour.vers : n)}
          {tour && <div ref={feuille} className="tm-tourne">{feuillet(tour.sens > 0 ? n : tour.vers, 1)}<i className="tm-dos" /></div>}
        </div>
      </div>
      <div className="tm-tourner">
        <button type="button" aria-label={T(K('avant'))} disabled={!n} onClick={() => aller(n - 1)}><Fleche /></button>
        <button type="button" aria-label={T(K('apres'))} disabled={n >= pages.length - 1} onClick={() => aller(n + 1)}><Fleche droite /></button>
      </div>
    </div>
  );
}
