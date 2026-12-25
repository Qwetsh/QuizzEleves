// La cassette dessinée, partagée par l'accueil, le bac et le Curioscope.
// Coque, étiquette et vis sont en CSS (unités `cqw` → nette à toute taille) ;
// l'illustration est une bande recadrée des anciennes jaquettes. Les moyeux
// sont posés sur les bobines peintes (reels.json : centres et rayon en %).
import reels from '../../assets/jaquettes/reels.json';
import { Picto } from './Picto';

const ART = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/jaquettes/*.webp', { eager: true, query: '?url', import: 'default' }))
    .map(([path, url]) => [path.split('/').pop().replace(/\.webp$/, ''), url]),
);
const PILULE = [30, 70, 50, 5]; // moyeux de la fenêtre dessinée (pas d'illustration)
const OR = '#caa04a';           // coque des cassettes « tout le rayon »

// Une seule ligne tant qu'elle reste lisible de loin, sinon deux.
const tailleTitre = (n) => (n.length <= 16 ? Math.min(11.6, 136 / n.length) : 8.4);

function Moyeu({ x, y, r }) {
  return (
    <span className="cu-hub" style={{ left: `${x}%`, top: `${y}%`, width: `${r * 2.12}%` }}>
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        <circle r="49" fill="#f7efdf" stroke="#1f1a17" strokeWidth="5" />
        {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d="M-8-47h16v17h-16z" fill="#57504a" />)}
      </svg>
    </span>
  );
}

/**
 * Dessin d'une cassette (contenu seul : le parent porte la classe `cu-k7`).
 * @param {{ id:string, label:string, color:string, picto:string, tout?:boolean, bandes?:string[] }} k7
 *   `tout` = cassette « tout le rayon » (dorée), `bandes` = thèmes dont elle montre un extrait.
 */
export function CassetteFace({ k7 }) {
  const bandes = k7.tout ? (k7.bandes || []).filter((k) => ART[k]).slice(0, 4) : [];
  const art = !k7.tout && ART[k7.id];
  const m = art ? (reels[k7.id] || PILULE) : PILULE;
  return (
    <span className="cu-coque" style={{ '--c0': k7.color, '--fs': `${tailleTitre(k7.label)}cqw` }}>
      <span className="cu-lab"><Picto n={k7.picto} /><span>{k7.label}</span></span>
      <span className={`cu-art ${art || bandes.length ? '' : 'cu-art--motif'}`} style={art ? { backgroundImage: `url("${art}")` } : undefined}>
        {bandes.map((k, i) => (
          <span key={k} className="cu-bande" style={{ left: `${-3 + i * 25.5}%`, backgroundImage: `url("${ART[k]}")`, backgroundPosition: `${i % 2 ? 100 : 0}% 55%` }} />
        ))}
        {!art && <span className="cu-pilule" />}
        <Moyeu x={m[0]} y={m[2]} r={m[3]} />
        <Moyeu x={m[1]} y={m[2]} r={m[3]} />
      </span>
      <span className="cu-foot" />
      <span className="cu-vis" style={{ left: '3cqw' }} /><span className="cu-vis" style={{ right: '3cqw' }} />
    </span>
  );
}

export const coqueDe = (k7) => (k7.tout ? OR : k7.color);

/** Cassette non interactive (fenêtre du Curioscope, accueil, cassette en vol). */
export default function Cassette({ k7, tourne = false, className = '', style }) {
  return (
    <span className={`cu-k7 ${k7.tout ? 'cu-k7--tout' : ''} ${tourne ? 'cu-tourne' : ''} ${className}`} style={{ '--c': coqueDe(k7), ...style }}>
      <CassetteFace k7={k7} />
    </span>
  );
}
