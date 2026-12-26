// Une équipe piratée, dans le tableau de bord : portrait passé en hologramme vert, cadre fendu et cadenassé, étiquette « Système piraté, par … ».
// Sur le plateau, son pion est mis en cage (effets/cage.js) : <Piratage> dit à la scène quelles équipes y sont.
import { useEffect, useId, useMemo } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { useScene } from '../pont';
import './pirate.css';

export const estPiratee = (team) => (team?.hackedTurns || 0) > 0;
/** Qui a piraté : { nom, couleur }, ou null si l'on ne sait pas. */
export function auteur(by, T) { if (by?.boss) return { nom: T('m3d.pirate.boss'), couleur: '#ff2e63' }; return by?.name ? { nom: by.name, couleur: by.color || '#19ff7a' } : null; }
/** La phrase entière, pour les lecteurs d'écran. */
export function phrase(team, T) { const a = auteur(team.hackedBy, T); return a ? T('m3d.pirate.phrase', { equipe: team.name, qui: a.nom }) : T('m3d.pirate.phraseSeule', { equipe: team.name }); }

// Fentes du cadre, du bord vers le cœur (repère 100 × 100, centre au milieu)
const FENTES = ['M12 27l6 2 1 5 7 1 3 5', 'M18 29l3-5 5-1', 'M88 22l-6 4 0 5-6 2-2 6', 'M82 31l5 3 0 5', 'M23 88l4-6 5-1 2-6 5-2', 'M32 81l6 2', 'M84 80l-6-3-1-5-6-2'];

export function Cadenas() {
  const id = useId();
  return (
    <svg className="cadenas" viewBox="0 0 64 72" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f9a62" /><stop offset=".5" stopColor="#0b5a37" /><stop offset="1" stopColor="#04301c" /></linearGradient></defs>
      <path d="M17 34V23a15 15 0 0 1 30 0v11" fill="none" stroke="#02140b" strokeWidth="13" /><path d="M17 34V23a15 15 0 0 1 30 0v11" fill="none" stroke="#5dffae" strokeWidth="7.5" /><path d="M14.6 32V22.5a17 17 0 0 1 9-14" fill="none" stroke="#e6fff1" strokeWidth="2" strokeLinecap="round" />
      <rect x="5" y="30" width="54" height="39" rx="9" fill={`url(#${id})`} stroke="#02140b" strokeWidth="6" /><rect x="5" y="30" width="54" height="39" rx="9" fill="none" stroke="#46f29b" strokeWidth="3" /><path d="M12 36.5h40" stroke="#b8ffd9" strokeWidth="2" strokeLinecap="round" opacity=".75" />
      <path d="M32 41a5.5 5.5 0 0 1 3 10.1L36.5 61h-9L29 51.1A5.5 5.5 0 0 1 32 41z" fill="#e6fff1" />
    </svg>
  );
}

/** Ce qui se pose sur un médaillon. Le portrait, dessous, est teint par la feuille de style. */
export function Fracture() {
  return (
    <span className="fracture" aria-hidden="true">
      <i className="trame" />
      <svg viewBox="0 0 100 100">{FENTES.map((d) => <path key={d} d={d} className="creux" />)}{FENTES.map((d) => <path key={d} d={d} className="feu" />)}</svg>
    </span>
  );
}

export function Etiquette({ team }) {
  const T = useT(); const a = auteur(team.hackedBy, T);
  return <span className="etiquette-pirate"><b>{T('m3d.pirate.titre')}</b>{a && <small className={a.nom.length > 14 ? 'long' : undefined} title={a.nom}><i style={{ background: a.couleur }} />{T('m3d.pirate.par', { qui: a.nom })}</small>}</span>;
}

/** Monté une fois par le tableau de bord : tient les cages à jour et annonce les piratages. */
export default function Piratage() {
  const T = useT(); const scene = useScene(); const teams = useGameStore((s) => s.teams);
  const cle = teams.map((t, i) => (estPiratee(t) ? i : -1)).filter((i) => i >= 0).join();
  useEffect(() => { try { scene?.effets.pirater(cle ? cle.split(',').map(Number) : []); } catch (e) { console.error('[effets]', e); } }, [scene, cle]);
  const texte = useMemo(() => teams.filter(estPiratee).map((t) => phrase(t, T)).join(' '), [teams, T]);
  return <p className="annonce-pirate" role="status">{texte}</p>;
}
