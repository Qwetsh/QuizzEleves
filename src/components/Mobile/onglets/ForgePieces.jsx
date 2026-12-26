// La forge du téléphone, pièces communes à l'onglet Forge et au forgeage pour une autre équipe : tuiles photographiées
// dans la forge 3D (assets/forge-tel), moule en croix, bac de la réserve, coup de marteau, glisser-déposer.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { soundCast, soundForge } from '../../../logic/sounds';
import { vibre } from '../../Manette/pieces';
import '../../../styles/tel-forge.css';

const D = import.meta.glob('../../../assets/forge-tel/*.webp', { eager: true, query: '?url', import: 'default' });
export const piece = (nom) => D[`../../../assets/forge-tel/${nom}.webp`];
export const calme = () => !!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
// Ordre des médaillons dans signes.webp
const SIGNES = ['prime', 'aubaine', 'recharge', 'indice', 'repit', 'questionFraiche', 'egide', 'gardeSerie', 'butin', 'relance', 'inconnu'];
const rang = (nom) => { const i = SIGNES.indexOf(nom); return i < 0 ? SIGNES.length - 1 : i; };
export const Signe = ({ nom }) => <i className="tf-signe" style={{ backgroundPositionX: `${rang(nom) * 10}%` }} />;

// Une tuile. dessin : { ton, pas, signes } (menus/forge/lecture.js) ; n : numéro du dé où elle va.
export function Tuile({ dessin, n, className = '' }) {
  const { ton, pas, signes } = dessin, points = ton === 'origine' && pas >= 1 && pas <= 6;
  return (
    <span className={`tf-tuile tf-${['origine', 'rare', 'legendaire'].includes(ton) ? ton : 'commun'}${points ? ' tf-points' : ''} ${className}`} style={points ? { '--x': `${(pas - 1) * 20}%` } : undefined} aria-hidden="true">
      {!points && <><span className={`tf-signes tf-s${signes.length}`}>{signes.map((s, i) => <Signe key={i} nom={s.nom} />)}</span><b className={signes.length ? 'tf-bas' : ''}>{pas}</b></>}
      {n && <em>{n}</em>}
    </span>
  );
}

// Pas de « : » ou de « ! » seul en début de ligne.
export const insec = (s) => (s || '').replace(/ ([;:!?»])/g, '\u00a0$1');
const nomDe = (c, T) => (c.origine ? T('m3d.forge.origine') : c.nom || T('m3d.forge.sansNom'));
export { nomDe };

// Ce que dit une face : nom, rang, déplacement, effets et quand ils jouent.
export function LireFace({ carte, T, children }) {
  return (<>
    <h2>{nomDe(carte, T)}</h2>
    {!carte.origine && <p className={`tl-rang tl-${carte.rarete}`}>{T(`tel.rang.${['rare', 'legendaire'].includes(carte.rarete) ? carte.rarete : 'commun'}`)}</p>}
    <ul className="tf-effets">
      <li><i className="tf-pas">{carte.pas}</i><span>{carte.deplacement}</span></li>
      {carte.effets.map((e, i) => <li key={i}><Signe nom={carte.dessin.signes[i]?.nom} /><span><b>{T(`m3d.forge.quand.${e.quand}`)}</b>{insec(e.quoi)}</span></li>)}
    </ul>
    {children}
  </>);
}

// Le moule en croix. etat(n) : classe d'une case ; coup : { n, ancienne, forts, cle } joue le marteau.
export function Moule({ cartes, etat, onCase, coup, onFini, T, nom }) {
  const boite = useRef(null);
  return (
    <div className="tf-place"><div className="tf-moule" ref={boite} role="group" aria-label={nom}>
      <img src={piece('moule')} alt="" /><img className="tf-ardent" src={piece('moule-ardent')} alt="" />
      {cartes.map((c, i) => (
        <button key={i} type="button" data-forge-slot={i + 1} className={`tf-case tf-c${i + 1} ${etat?.(i + 1) || ''}`} aria-label={T('m3d.forge.aria.case', { n: i + 1, nom: nomDe(c, T) })} onClick={() => onCase(i + 1)}>
          <Tuile dessin={c.dessin} /><em>{i + 1}</em>
        </button>
      ))}
      {coup && <Coup key={coup.cle} {...coup} boite={boite} onFini={onFini} />}
    </div></div>
  );
}

// La tuile sort du feu, deux coups de marteau, des étincelles, puis elle refroidit (1,3 s).
function Coup({ n, ancienne, boite, onFini }) {
  const braise = useRef(null), marteau = useRef(null), toile = useRef(null), vieille = useRef(null), fin = useRef(onFini);
  fin.current = onFini;
  useEffect(() => {
    const D0 = 1350, t = (ms) => ms / D0, attentes = [], opt = { duration: D0, fill: 'both' };
    const anims = [
      braise.current.animate([{ transform: 'translateY(230%) scale(1.35)', opacity: 0 }, { opacity: 1, offset: t(90) }, { transform: 'translateY(-12%) scale(1.12)', offset: t(360) }, { transform: 'none', offset: t(440) }, { transform: 'scale(1.08,.9)', offset: t(570) }, { transform: 'none', offset: t(660) }, { transform: 'scale(1.1,.88)', offset: t(745) }, { transform: 'none', opacity: 1, offset: t(900) }, { opacity: 0 }], opt),
      marteau.current.animate([{ transform: 'rotate(30deg)', opacity: 0 }, { opacity: 0, transform: 'rotate(30deg)', offset: t(200) }, { transform: 'rotate(74deg)', opacity: 1, offset: t(420), easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'rotate(-3deg)', offset: t(560) }, { transform: 'rotate(46deg)', offset: t(655), easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'rotate(-3deg)', offset: t(735) }, { transform: 'rotate(16deg)', opacity: 1, offset: t(860) }, { transform: 'rotate(60deg)', opacity: 0, offset: t(1080) }, { transform: 'rotate(60deg)', opacity: 0 }], opt),
      vieille.current?.animate([{ opacity: 1 }, { opacity: 1, offset: t(330) }, { opacity: 0, offset: t(440) }, { opacity: 0 }], opt),
    ];
    const c = toile.current, x = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1), L = c.clientWidth, H = c.clientHeight, P = [];
    c.width = L * k; c.height = H * k; x.scale(k, k);
    let image, avant = performance.now(), eclair = 0;
    const jaillit = (nb, force) => { eclair = 1; for (let i = 0; i < nb; i++) { const a = -Math.PI * Math.random(), v = L * force * (.5 + Math.random()); P.push({ x: L / 2 + (Math.random() - .5) * L * .16, y: H / 2, u: Math.cos(a) * v, v: Math.sin(a) * v, vie: .35 + Math.random() * .4, r: 1.2 + Math.random() * 2 }); } boite.current?.animate([{ transform: 'none' }, { transform: 'translate(-2px,6px)' }, { transform: 'translate(2px,-3px)' }, { transform: 'none' }], { duration: 150 }); };
    const peins = (maintenant) => {
      const dt = Math.min(.04, (maintenant - avant) / 1000); avant = maintenant; x.clearRect(0, 0, L, H); x.globalCompositeOperation = 'lighter';
      if (eclair > .02) { const g = x.createRadialGradient(L / 2, H / 2, 0, L / 2, H / 2, L * .42); g.addColorStop(0, `rgba(255,244,200,${eclair * .9})`); g.addColorStop(.35, `rgba(255,170,50,${eclair * .5})`); g.addColorStop(1, 'rgba(255,90,0,0)'); x.fillStyle = g; x.fillRect(0, 0, L, H); eclair *= Math.exp(-dt * 13); }
      x.lineCap = 'round';
      for (const p of P) { p.vie -= dt; if (p.vie <= 0) continue; p.v += L * 3.4 * dt; p.x += p.u * dt; p.y += p.v * dt; x.strokeStyle = `rgba(255,${120 + 130 * Math.min(1, p.vie * 2.4) | 0},${200 * Math.max(0, p.vie - .3) | 0},${Math.min(1, p.vie * 4)})`; x.lineWidth = p.r; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.u * .028, p.y - p.v * .028); x.stroke(); }
      image = requestAnimationFrame(peins);
    };
    image = requestAnimationFrame(peins);
    soundCast(); attentes.push(setTimeout(() => { soundForge(); vibre(35); jaillit(34, .95); }, 560), setTimeout(() => { vibre(60); jaillit(52, 1.25); }, 735), setTimeout(() => fin.current?.(), D0));
    return () => { attentes.forEach(clearTimeout); cancelAnimationFrame(image); anims.forEach((a) => a?.cancel()); };
  }, []);
  return (
    <div className={`tf-coup tf-c${n}`} aria-hidden="true">
      {ancienne && <div ref={vieille} className="tf-vieille"><Tuile dessin={ancienne.dessin} /></div>}
      <img ref={braise} className="tf-braise" src={piece('braise')} alt="" /><canvas ref={toile} /><img ref={marteau} className="tf-marteau" src={piece('marteau')} alt="" />
    </div>
  );
}

// Glisser une tuile du bac vers le moule. `poser(i, n)` au lâcher sur SON numéro ; `refuser(i)` ailleurs dans le moule.
export function useGlisse({ peut, numero, poser, refuser }) {
  const [prise, setPrise] = useState(null), [faux, setFaux] = useState(null), g = useRef({}), fantome = useRef(null), fini = useRef(0);
  useEffect(() => () => clearTimeout(fini.current), []);
  const caseSous = (e) => { const c = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-forge-slot]'); return c ? +c.dataset.forgeSlot : null; };
  const pose = () => { const q = g.current; if (fantome.current) fantome.current.style.transform = `translate(${q.x - q.dx}px,${q.y - q.dy}px) translate(-50%,-50%) rotate(-5deg) scale(1.14)`; };
  useEffect(pose, [prise]);
  const lache = (e, garde) => {
    const q = g.current; if (q.id !== e.pointerId) return;
    const { i, bouge, tenue } = q; g.current = { bouge }; setPrise(null); if (!tenue || !peut || !garde) return;
    const n = caseSous(e); if (n === numero(i)) poser(i, n); else if (n) { refuser?.(i); setFaux(n); clearTimeout(fini.current); fini.current = setTimeout(() => setFaux(null), 460); }
  };
  const gestes = (i) => ({
    onMouseDown: (e) => e.preventDefault(), // à la souris : ni sélection de texte, ni glisser natif
    onPointerDown: (e) => { const r = e.currentTarget.getBoundingClientRect(); g.current = { id: e.pointerId, i, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: e.clientX - r.left - r.width / 2, dy: e.clientY - r.top - r.height / 2, bouge: false }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointeur déjà levé */ } },
    onPointerMove: (e) => { const q = g.current; if (q.id !== e.pointerId) return; q.x = e.clientX; q.y = e.clientY; if (!q.bouge) { if (Math.hypot(q.x - q.x0, q.y - q.y0) <= (peut ? 6 : 14)) return; q.bouge = true; q.tenue = peut; if (peut) setPrise(i); } pose(); },
    onPointerUp: (e) => lache(e, true), onPointerCancel: (e) => lache(e, false),
  });
  // Le clic qui suit un glisser n'est pas une touche.
  return { prise, faux, gestes, touche: (f) => () => { if (g.current.bouge) { g.current = {}; return; } f(); }, fantome };
}

// Le bac : la réserve rangée, une tuile par face avec le numéro où elle va.
export function Bac({ titre, compte, cartes, cles, glisse, peut, onTuile, T, vide }) {
  const n = cartes.length;
  return (
    <section className={`tf-bac tf-r${n > 10 ? 6 : n > 8 ? 5 : n > 6 || n === 4 ? 4 : 3}${n > 4 ? ' tf-deux' : ''}`} aria-label={titre}>
      <h2>{titre}{compte && <small>{compte}</small>}</h2>
      {n ? <div>{cartes.map((c, i) => (!c ? <span key={cles[i]} className="tf-trou" /> :
        <button key={cles[i]} type="button" data-reserve={i} className={`tf-prise${glisse.prise === i ? ' tf-partie' : ''}${peut ? '' : ' tf-fixe'}`} aria-label={T('m3d.forge.aria.reserve', { n: c.numero, nom: nomDe(c, T) })} {...glisse.gestes(i)} onClick={glisse.touche(() => onTuile(i))}><Tuile dessin={c.dessin} n={c.numero} /></button>
      ))}</div> : <div className="tf-rien">{vide}</div>}
    </section>
  );
}
export const Fantome = ({ glisse, carte }) => carte && createPortal(<div className="mn tf-fantome" ref={glisse.fantome} aria-hidden="true"><Tuile dessin={carte.dessin} /></div>, document.body);
export const Fleche = () => <svg className="tf-fleche" viewBox="0 0 40 30" aria-hidden="true"><path d="M3 15h30M22 4l12 11-12 11" /></svg>;
