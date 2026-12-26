import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { recognizeRune } from '../../../logic/gestures';
import { RUNES_MAX, demandeSort, lireSuite, magieDuMoment } from '../../../logic/tableSorts';
import { RUNES, RUNE_KEYS, runeName } from '../../../data/runes';
import { spellName } from '../../../data/spells';
import { soundClick } from '../../../logic/sounds';
import { Pastille } from '../../Manette/pieces';
import { Bouton, image } from './pieces';
import table from '../../../assets/telephone/magie/table.webp';

const K = (c) => `m3d.sorts.${c}`;
export const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const effetSort = (s, en) => ((en && s.desc_en) || s.desc || '').replace(/ ([:;!?%»])/g, '\u00a0$1').replace(/'/g, '’');

/* Le signe d'une rune : même gabarit que la reconnaissance. `sens` : le départ, l'arrivée, et le trait qui se dessine. */
const chemin = (k) => RUNES[k].variants[0].map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
export function Signe({ rune, sens, className = '' }) {
  const P = RUNES[rune]?.variants[0];
  if (!P) return <svg className={`tm-signe tm-muet ${className}`} viewBox="0 0 100 100" aria-hidden="true"><path d="M34 34c0-24 34-24 34 0c0 16-17 16-17 34M51 84h.1" /></svg>;
  const d = chemin(rune), a = P[0]; let f = P.length - 1;
  while (f > 4 && Math.hypot(P[f].x - a.x, P[f].y - a.y) < 17) f--; // forme fermée : la flèche s'arrête avant le point de départ
  const z = P[f], b = P[f - 3];
  return (
    <svg className={`tm-signe ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <path d={d} /><path d={d} pathLength="100" />
      {sens && <><circle cx={a.x} cy={a.y} r="6" /><path className="tm-pointe" d="M-6 -8L9 0L-6 8Z" transform={`translate(${z.x} ${z.y}) rotate(${(Math.atan2(z.y - b.y, z.x - b.x) * 180) / Math.PI})`} /></>}
    </svg>
  );
}

const POINTS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const Points = ({ n }) => <svg viewBox="0 0 60 60" aria-hidden="true">{POINTS[n - 1].map((c) => <circle key={c} cx={12 + (c % 3) * 18} cy={12 + Math.floor(c / 3) * 18} r="6.5" />)}</svg>;

/* Le tube de cristal : ce que l'équipe a de magie, et en or ce que le sort prendra. */
function Colonne({ magic, cout, T }) {
  const n = magieDuMoment(magic), max = magic.max || 1, x = (v) => 100 - (14.1 + 64.4 * Math.max(0, Math.min(1, v / max)));
  return (
    <div className="tm-magie">
      <span className="tm-tube" role="meter" aria-label={T(K('magie'))} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.floor(n)}>
        <i /><i /><i style={{ clipPath: `inset(0 ${x(n)}% 0 14.1%)` }} />{cout > 0 && <i style={{ clipPath: `inset(0 ${x(n)}% 0 ${100 - x(Math.max(0, n - cout))}%)` }} />}
      </span>
      <p><b>{Math.floor(n)}</b> / {max}<small>{T(K('parMinute'), { n: Math.round((magic.regenPerMin || 0) * 10) / 10 })}</small></p>
    </div>
  );
}

/* Le puits d'étoiles : le doigt y laisse un trait de lumière. */
function Puits({ libre, surTrace, T }) {
  const toile = useRef(null), trait = useRef(null), fondu = useRef(0);
  useEffect(() => {
    const c = toile.current, f = () => { const r = c.clientWidth, d = devicePixelRatio || 1; c.width = c.height = Math.max(1, Math.round(r * d)); const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.lineCap = x.lineJoin = 'round'; trait.current = null; };
    f(); const o = new ResizeObserver(f); o.observe(c);
    return () => { o.disconnect(); clearTimeout(fondu.current); };
  }, []);
  const nettoie = () => { const c = toile.current; if (!c) return; c.style.transition = 'none'; c.style.opacity = 1; c.getContext('2d').clearRect(0, 0, c.width, c.height); };
  const point = (e) => { const r = toile.current.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const pose = (e) => { if (!libre || trait.current || e.button) return; e.preventDefault(); clearTimeout(fondu.current); nettoie(); toile.current.setPointerCapture?.(e.pointerId); trait.current = [point(e)]; trait.current.id = e.pointerId; };
  const bouge = (e) => {
    const P = trait.current;
    if (!P || P.id !== e.pointerId) return;
    const x = toile.current.getContext('2d'), L = e.nativeEvent.getCoalescedEvents?.() || [];
    for (const q of L.length ? L : [e]) {
      const p = point(q), a = P[P.length - 1];
      if (Math.hypot(p.x - a.x, p.y - a.y) < 2) continue;
      P.push(p);
      x.globalCompositeOperation = 'lighter';
      for (const [l, c, s] of [[10, '#7a35e880', 16], [3.4, '#fff4ff', 0]]) { x.shadowColor = '#a86bff'; x.shadowBlur = s; x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(p.x, p.y); x.stroke(); }
    }
  };
  const leve = (e) => {
    const P = trait.current;
    if (!P || P.id !== e.pointerId) return;
    trait.current = null;
    toile.current.style.transition = 'opacity .35s'; toile.current.style.opacity = 0; fondu.current = setTimeout(nettoie, 360);
    if (P.length >= 8) surTrace(recognizeRune(P)?.key || null);
  };
  return <canvas ref={toile} aria-label={T(K('surface'))} role="img" onPointerDown={pose} onPointerMove={bouge} onPointerUp={leve} onPointerCancel={leve} />;
}

export default function TableSorts({ magic, runes, sorts, teams, myIdx, locked, en, T, seq, setSeq, plan, setPlan, montre, setMontre, onCast, onLivre }) {
  const lang = en ? 'en' : 'fr', [, bat] = useReducer((x) => x + 1, 0);
  const [cible, setCible] = useState(null), [face, setFace] = useState(null), [mot, setMot] = useState(null), [part, setPart] = useState(false), [eclat, setEclat] = useState(0);
  const temps = useRef({}), puits = useRef(null), loges = useRef([]), choix = useRef(null), dit = useRef(null), posees = useRef(seq.length);
  useEffect(() => { const i = setInterval(bat, 400), t = temps.current; return () => { clearInterval(i); clearTimeout(t.mot); clearTimeout(t.part); }; }, []);
  const dire = (texte, non, ms = 1700) => { clearTimeout(temps.current.mot); setMot({ texte, non, n: Date.now() }); temps.current.mot = setTimeout(() => setMot(null), ms); };

  const q = lireSuite({ seq, magic, knownSpells: sorts, target: cible, face, locked }), { sort } = q, n = seq.length;
  const suit = plan && plan.runes.slice(0, n).every((k, i) => k === seq[i]) ? plan : null;
  const guide = n >= RUNES_MAX || part ? null : montre || suit?.runes[n] || null;
  const vises = teams.map((t, i) => ({ ...t, i: t.idx ?? i })).filter((t) => t.i !== myIdx);
  const connues = RUNE_KEYS.filter((k) => runes.includes(k));

  // La pierre toute neuve s'envole du puits jusqu'à son logement.
  useLayoutEffect(() => {
    const e = loges.current[n - 1], neuve = n > posees.current; posees.current = n;
    if (!neuve || !e || calme()) return;
    const a = puits.current.getBoundingClientRect(), z = e.getBoundingClientRect(), dx = a.x + a.width / 2 - z.x - z.width / 2, dy = a.y + a.height / 2 - z.y - z.height / 2;
    e.animate([{ transform: `translate(${dx}px,${dy}px) scale(2.6)`, opacity: 0 }, { transform: `translate(${dx}px,${dy}px) scale(2.2)`, opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.4,0,.3,1)' });
  }, [n]);
  const demande = !!sort && !part && !!(sort.targeted || sort.facePick);
  useEffect(() => { if (demande) choix.current?.scrollIntoView({ block: 'end', behavior: calme() ? 'auto' : 'smooth' }); }, [demande]);

  const change = (s) => { setSeq(s); setCible(null); setFace(null); };
  const trace = (k) => {
    if (!k) return dire(T(K('pasReconnu')), true);
    soundClick?.();
    if (n >= RUNES_MAX) return dire(T(K('plein')), true);
    setMontre(null); setEclat((x) => x + 1); change([...seq, k]);
  };
  const incanter = () => {
    if (part || q.blocage) return;
    onCast(demandeSort({ sort, seq, target: cible, face }));
    setPart(true); setMontre(null); dire(T('tel.magie.parti'), false, 2600);
    if (!calme()) { const a = puits.current.getBoundingClientRect(); loges.current.forEach((e, i) => { if (!e) return; const z = e.getBoundingClientRect(); e.animate([{ transform: 'none' }, { transform: `translate(${a.x + a.width / 2 - z.x - z.width / 2}px,${a.y + a.height / 2 - z.y - z.height / 2}px) scale(.3) rotate(260deg)`, opacity: 0.2 }], { duration: 440, delay: i * 50, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }); }); }
    temps.current.part = setTimeout(() => { setPart(false); setPlan(null); setEclat((x) => x + 1); change([]); }, 640);
  };

  const motif = part ? '' : ({ verrou: () => T(K('verrou')), attente: () => T(K('attente'), { s: Math.ceil(q.attente / 1000) }), magie: () => T(K('manque'), { n: Math.max(1, Math.ceil(q.cout - magieDuMoment(magic))) }), cible: () => T(K('cible')), face: () => T(K('face')) }[q.blocage]?.() ?? '');
  const consigne = guide ? T(K('suis'), { nom: runeName(guide, lang) }) : n ? T('tel.magie.deuxieme') : T(K('trace'));
  const fiche = !part && !guide && !!(sort || n >= 2);
  useEffect(() => { if (fiche && !demande) dit.current?.scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' }); }, [fiche, demande, n]);
  return (
    <div className={`tm-table${demande ? ' tm-choisir' : ''}`}>
      <div className="tm-haut">
        <Colonne magic={magic} cout={n >= 2 ? q.cout : 0} T={T} />
        <button type="button" className="tm-objet" disabled={part} aria-label={T(K('grimoire'))} onClick={onLivre}><img src={image('grimoire')} alt="" /><b>{T(K('tesSorts'))}</b></button>
      </div>
      <div className="tm-place">
        <div className="tm-anneau" style={sort ? { '--s': sort.color || '#9a5cff' } : undefined}>
          <img className="tm-pied" src={table} alt="" />
          <div ref={puits} className={`tm-puits${sort ? ' tm-pret' : ''}${part ? ' tm-vite' : ''}`}>
            <i className="tm-cercle" /><i className="tm-etoile" />
            {guide && <Signe key={guide} rune={guide} sens className="tm-guide" />}
            {eclat > 0 && <span key={eclat} className="tm-eclat">{seq[n - 1] && <Signe rune={seq[n - 1]} />}</span>}
            <Puits libre={!part} surTrace={trace} T={T} />
          </div>
          {RUNE_KEYS.map((_, i) => {
            const k = connues[i], a = Math.PI / 2 - (i / RUNE_KEYS.length) * 2 * Math.PI, s = Math.sin(a);
            return <button key={i} type="button" className={`tm-pierre${k && k === guide ? ' tm-on' : ''}`} style={{ left: `${50 + Math.cos(a) * 40.8}%`, top: `${50 - s * (s > 0 ? 39.6 : 40.8)}%` }} aria-label={k ? T(K('rune'), { nom: runeName(k, lang) }) : T(K('runeInconnue'))} aria-pressed={k ? k === guide : undefined} onClick={() => (k ? setMontre(montre === k ? null : k) : dire(T(K('runeInconnue'))))}><Signe rune={k} /></button>;
          })}
          <p className={`tm-mot${mot ? ' tm-la' : ''}${mot?.non ? ' tm-non' : ''}`} key={mot?.n} role="status">{mot?.texte}</p>
        </div>
      </div>
      <div className="tm-suite">
        <button type="button" className="tm-galet" disabled={!n || part} aria-label={T(K('annuler'))} onClick={() => change(seq.slice(0, -1))}><svg viewBox="0 0 100 100"><path d="M36 22L16 42L36 62M18 42H60a19 19 0 0 1 0 38H40" /></svg></button>
        {Array.from({ length: RUNES_MAX }, (_, i) => (
          <span key={i} className={`tm-loge${suit && i === n ? ' tm-tour' : ''}`}>
            {seq[i] ? <span key={seq[i]} ref={(e) => { loges.current[i] = e; }} role="img" aria-label={runeName(seq[i], lang)} className="tm-posee"><Signe rune={seq[i]} /></span> : suit?.runes[i] && <Signe rune={suit.runes[i]} className="tm-fantome" />}
          </span>
        ))}
        <button type="button" className="tm-galet" disabled={!n || part} aria-label={T(K('vider'))} onClick={() => { setPlan(null); setMontre(null); change([]); }}><svg viewBox="0 0 100 100"><path d="M26 26L74 74M74 26L26 74" /></svg></button>
      </div>
      <div className="tm-dit" ref={dit}>
        {!fiche ? <p className="tm-consigne">{part ? '' : consigne}</p>
          : sort ? <section className="tm-fiche" aria-live="polite"><span className="tm-medaille" style={{ '--s': sort.color || '#8745d4' }}><i>{sort.icon || '✨'}</i></span><div><h2>{spellName(sort, lang)}</h2><em>{T(K('cout'), { n: sort.cost || 0 })}</em><p>{effetSort(sort, en)}</p></div></section>
          : <section className="tm-fiche" aria-live="polite"><span className="tm-medaille tm-secret"><i>?</i></span><div><h2>{T(K('inconnu'))}</h2><p>{T(K('risque'), { n: q.cout })}</p></div></section>}
      </div>
      {demande && <div ref={choix} className="tm-choix">
        <p className="tm-motif" role="status">{/cible|face/.test(q.blocage) ? motif : ''}</p>
        {sort.targeted && <div className="tm-cibles" role="group" aria-label={T('tel.magie.visee')}>{vises.map((t) => <button key={t.i} type="button" aria-pressed={cible === t.i} onClick={() => setCible(cible === t.i ? null : t.i)}><Pastille team={t} /><b>{t.name}</b></button>)}</div>}
        {sort.facePick && <div className="tm-faces" role="group" aria-label={T('tel.magie.faces')}>{[1, 2, 3, 4, 5, 6].map((f) => <button key={f} type="button" aria-label={T(K('faceN'), { n: f })} aria-pressed={face === f} onClick={() => setFace(face === f ? null : f)}><Points n={f} /></button>)}</div>}
      </div>}
      <div className="tm-bas">
        {(!demande || !/cible|face/.test(q.blocage)) && <p className="tm-motif" role="status">{motif}</p>}
        <Bouton disabled={part || !!q.blocage} onClick={incanter}>{T(K('incanter'))}</Bouton>
      </div>
    </div>
  );
}
