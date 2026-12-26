// MONDE 3D : même rôle que BoardSVG, mêmes entrées du store, mêmes actions. Les règles ne
// savent pas quel plateau est affiché. La scène (page/scene.js) reçoit des ordres ; les
// textes et boutons restent du HTML posé par-dessus, donc nets, traduits et accessibles.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useUiStore } from '../store/uiStore';
import { SUBJECTS } from '../data/subjects';
import { characterById } from '../data/characters';
import { getPendingMalus } from '../logic/teamStatus';
import { locName } from '../i18n/content.js';
import { getLang, useT } from '../i18n';
import BoardSVG from '../components/Game/BoardSVG';
import { voieDe } from './plan';
import { usePlan } from './usePlan';
import { poserScene } from './pont';
import { ouvrirScene } from './page/scene';
import { preparerMenus, premiersObjets } from './menus/avance';
import { couleurDe, prendre } from './preparation';
import './hud/habit.css';
import './monde3d.css';

export default function Monde3D({ leger, surPanne }) {
  const T = useT();
  const board = useGameStore((s) => s.board);
  const teams = useGameStore((s) => s.teams);
  const awaitingChoice = useGameStore((s) => s.awaitingChoice);
  const currentTeam = useGameStore((s) => s.currentTeam);
  const chooseJunction = useGameStore((s) => s.chooseJunction);
  const showTilePicker = useGameStore((s) => s.showTilePicker);
  const selectTile = useGameStore((s) => s.selectTile);
  const cancelTilePicker = useGameStore((s) => s.cancelTilePicker);
  const movePath = useGameStore((s) => s.movePath);
  const clearTeamMove = useGameStore((s) => s.clearTeamMove);
  const inspectTrapAt = useGameStore((s) => s.inspectTrapAt);
  const teleportToCheckpoint = useGameStore((s) => s.teleportToCheckpoint);
  const setAffichage = useUiStore((s) => s.setAffichage);
  const setAttente = useUiStore((s) => s.setPlateauEnAttente);

  const hote = useRef(null); const calque = useRef(null);
  const [scene, setScene] = useState(null);
  const [avance, setAvance] = useState(0);
  const [lent, setLent] = useState(false);

  // Le monde n'est refabriqué que si la STRUCTURE du plateau change (pas pour un piège posé).
  const { cle, plan } = usePlan();
  const caseEn = useMemo(() => new Map(Object.entries(board || {}).map(([id, n]) => [`${n.x},${n.y}`, id])), [cle]); // eslint-disable-line react-hooks/exhaustive-deps

  // Dernières valeurs, pour les rappels de la scène
  const vif = useRef({}); vif.current = { awaitingChoice, showTilePicker, chooseJunction, selectTile, clearTeamMove, surPanne, T };

  /* --- ouverture et fermeture --- */
  useEffect(() => {
    if (!plan) return undefined;
    let vivant = true; let S = null; setAttente(true); setAvance(0);
    // un petit délai : React monte deux fois en développement, inutile de fabriquer deux mondes
    const depart = setTimeout(async () => {
      try {
        const etat = useGameStore.getState(); const premiers = premiersObjets(etat);
        S = await ouvrirScene(hote.current, {
          board: etat.board, plan, couleurDe, leger, premiers, atelier: prendre(cle, leger, { board: etat.board, plan, premiers }), vivant: () => vivant,
          avance: (k) => vivant && setAvance(k),
          surCase: (id) => { const v = vif.current; if (v.showTilePicker) v.selectTile(id); else if (v.awaitingChoice) v.chooseJunction(id); },
          traduire: (c, v) => vif.current.T(c, v), langue: getLang, hoteMenus: hote.current.closest('.rg-root') || hote.current,
          surPerte: () => vivant && vif.current.surPanne(),
          surLenteur: () => vivant && setLent(true),
        });
        if (!S || !vivant) { S?.fermer(); return; }
        const st = useGameStore.getState(); S.equipes(st.teams.map(pourScene)); S.activer(st.currentTeam);
        if (!(await S.demarrer(st.teams[st.currentTeam]?.pos)) || !vivant) return;
        if (import.meta.env.DEV || import.meta.env.VITE_OFFLINE === '1') window.__monde3d = S;
        setScene(S); setAvance(1); setAttente(false);
      } catch (e) { console.error('[monde3d]', e); if (vivant) vif.current.surPanne(); }
    }, 60);
    return () => { vivant = false; clearTimeout(depart); setAttente(false); setScene(null); S?.fermer(); if (window.__monde3d === S) delete window.__monde3d; };
  }, [plan, leger, setAttente]);

  // Le tableau de bord agit sur les vues
  useEffect(() => { if (!scene) return undefined; poserScene(scene); return () => poserScene(null); }, [scene]);

  // Les menus en 3D se fabriquent à l'avance, quand personne ne regarde le plateau
  useEffect(() => (scene ? preparerMenus(scene.theatre, scene.instants) : undefined), [scene]);

  /* --- pions --- */
  const equipes = useMemo(() => teams.map(pourScene), [teams]);
  useEffect(() => { scene?.equipes(equipes); }, [scene, equipes]);

  // Déplacements : la scène fait marcher le pion puis appelle clearTeamMove, qui enchaîne
  // la résolution des pièges. Un miroir en ligne recrée les objets à chaque instantané :
  // on reconnaît un trajet déjà en route à son contenu.
  const enRoute = useRef(new Map());
  useEffect(() => { if (!scene) enRoute.current.clear(); }, [scene]);
  useEffect(() => {
    if (!scene) return;
    const R = enRoute.current; const voulus = new Map((movePath || []).map((m) => [m.teamIndex, m]));
    for (const [i, r] of R) if (!voulus.has(i)) { r.arreter(); R.delete(i); }
    for (const [i, m] of voulus) {
      const c = m.type + m.waypoints.map((w) => `${w.x},${w.y}`).join('|');
      if (R.get(i)?.c === c) continue; R.get(i)?.arreter();
      const ids = m.waypoints.map((w) => caseEn.get(`${w.x},${w.y}`)).filter(Boolean);
      const r = { c, arreter: () => {} }; R.set(i, r);
      r.arreter = scene.deplacer(i, ids, m.type === 'back', () => { if (R.get(i) === r) R.delete(i); vif.current.clearTeamMove(i); });
    }
  }, [scene, movePath, caseEn]);

  /* --- pièges, cristaux de sauvegarde --- */
  const pieges = useMemo(() => Object.entries(board || {}).filter(([, n]) => n.trap), [board]);
  useEffect(() => { scene?.poserPieges(pieges.map(([id]) => id)); }, [scene, pieges]);
  const cristaux = useMemo(() => { const v = new Map(); teams.forEach((t) => { if (t.checkpoint && board?.[t.checkpoint] && !v.has(t.checkpoint)) v.set(t.checkpoint, t.color); }); return [...v].map(([id, couleur]) => ({ id, couleur })); }, [teams, board]);
  useEffect(() => { scene?.poserCristaux(cristaux); }, [scene, cristaux]);

  /* --- ce que l'on peut désigner --- */
  const pos = teams[currentTeam]?.pos;
  const choix = useMemo(() => (awaitingChoice && board?.[pos] ? board[pos].next : []), [awaitingChoice, board, pos]);
  const marche = !!movePath?.length;
  const visables = useMemo(() => (showTilePicker && board ? Object.keys(board).filter((id) => board[id].type !== 'arrivee') : null), [showTilePicker, board]);
  useEffect(() => { scene?.designer(visables || (marche ? [] : choix), visables ? 'piege' : 'choix'); }, [scene, visables, choix, marche]);

  /* --- caméra --- */
  useEffect(() => { scene?.activer(currentTeam); }, [scene, currentTeam]);
  const premiere = useRef(true);
  useEffect(() => { if (!scene) { premiere.current = true; return; } if (premiere.current && !choix.length && !visables) { premiere.current = false; return; } premiere.current = false; if (marche) return; if (visables) scene.cadrerSur(autour(board, pos)); else if (choix.length) scene.cadrerSur([pos, ...choix], choix.map((id) => voieDe(board, plan.iles, id).ile).filter(Boolean)); else scene.suivre(pos); }, [scene, currentTeam, pos, marche, choix, visables]); // eslint-disable-line react-hooks/exhaustive-deps

  /* --- textes posés sur le monde --- */
  const nomVoie = useCallback((id) => {
    const v = voieDe(board, plan.iles, id);
    if (v.genre === 'court') return T('game.world3dShort'); if (v.genre === 'long') return T('game.world3dLong');
    return (v.sujet && locName(SUBJECTS[v.sujet])) || T('game.world3dThisWay');
  }, [board, plan, T]);
  const mien = teams[currentTeam]?.checkpoint; const teleporter = mien && mien !== pos && board?.[mien] ? mien : null;
  useLayoutEffect(() => { scene?.ancrer(calque.current); });

  if (!board || !plan) return null;
  return (
    <div className="m3d habit" ref={hote}>
      <div className="m3d-calque" ref={calque}>
        {scene && !choix.length && plan.iles.map((i) => (
          <span key={i.cle} className="m3d-ile" data-ancre={`ile:${i.cle}`} style={{ '--c': couleurDe(i.sujet) || '#ffd27a' }}>{locName(SUBJECTS[i.sujet]) || i.sujet}</span>
        ))}
        {scene && pieges.map(([id, n]) => (
          <button key={`p-${id}`} className="m3d-piege" data-ancre={`piege:${id}`} title={T('game.seeTrapEffect')} aria-label={T('game.seeTrapEffect')} onClick={() => inspectTrapAt?.(id)}>{n.trap.icon || '\u{1FAA4}'}</button>
        ))}
        {scene && teleporter && (
          <button className="m3d-cristal" data-ancre={`cristal:${teleporter}`} style={{ '--c': teams[currentTeam].color }} onClick={teleportToCheckpoint}>{T('game.checkpointTeleport')}</button>
        )}
        {scene && !marche && !visables && choix.map((id) => (
          <button key={`c-${id}`} className="m3d-choix bouton" data-ancre={`choix:${id}`} onClick={() => chooseJunction(id)}>{nomVoie(id)}</button>
        ))}
        {/* Repères invisibles : foudre, orage et portails visent ces cadres, comme sur le plateau classique */}
        {scene && teams.map((t, i) => <i key={i} className={`m3d-pion${getPendingMalus(t).length ? ' est-maudit' : ''}`} data-pawn-idx={i} data-ancre={`pion:${i}`} />)}
      </div>

      {showTilePicker && scene && (
        <div className="m3d-consigne">
          {'\u{1FAA4}'} {showTilePicker.label ? T('game.placeTrapPromptNamed', { label: showTilePicker.label }) : T('game.placeTrapPrompt')}
          <button onClick={() => cancelTilePicker()}>{T('common.cancel')}</button>
        </div>
      )}
      {lent && !leger && (
        <div className="m3d-avis" role="status">
          {T('game.world3dSlow')}
          <button onClick={() => setAffichage('allege')}>{T('game.world3dGoLight')}</button>
          <button onClick={() => setLent(false)}>{T('game.world3dKeep')}</button>
        </div>
      )}
      {/* Tant que le monde se construit, le plateau classique vit dessous : aucun déplacement ne reste en suspens */}
      {!scene && <div className="m3d-dessous"><BoardSVG /></div>}
      {!scene && (
        <div className="m3d-attente" role="status">
          <i className="m3d-navire" aria-hidden="true" />
          <strong>{T('game.world3dOpening')}</strong>
          <div className="m3d-barre"><i style={{ width: `${6 + avance * 94}%` }} /></div>
        </div>
      )}
    </div>
  );
}

function pourScene(t) { return { perso: characterById(t.character), couleur: t.color, emoji: t.emoji, pos: t.pos }; }

// Les cases à deux pas autour d'une case, pour cadrer la pose d'un piège
function autour(board, pos) {
  const vu = new Set([pos]);
  for (let k = 0; k < 2; k++) for (const [id, n] of Object.entries(board)) for (const s of n.next) { if (vu.has(id) && !vu.has(s)) { vu.add(s); break; } if (vu.has(s) && !vu.has(id)) vu.add(id); }
  return [...vu].slice(0, 9);
}
