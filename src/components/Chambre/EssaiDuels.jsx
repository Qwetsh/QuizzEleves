// « Duels » du menu : tous les mini-jeux, rangés par façon de jouer, sur l'écran de la télé. Un toucher lance un duel entre
// deux équipes d'essai (devStartFight : ni sauvegarde, ni statistiques). Le duel fini, ou quitté,
// on revient à cette liste ; la partie d'essai reste ouverte dessous, pour enchaîner sans attendre.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/gameStore';
import { useUiStore } from '../../store/uiStore';
import { nomDuJeu, getDefaultMinigame, moteurDe, MINIGAME_THEMES } from '../Fight/minigames';
import { SUBJECTS } from '../../data/subjects';
import { THEMES } from '../../data/themes';
import { OFFLINE } from '../../logic/offline';
import { tg } from '../../i18n';
import { imageFace } from './images';
import { avancerDuel } from '../Game/AvancePlateau';
import Decor from './Decor';
import EcranTele from './EcranTele';
import '../../styles/duels.css';

const FAMILLES = [
  ['Duels uniques', ['pkmn', 'wizard', 'hack', 'chess', 'mapevent', 'mendeleiev', 'silhouette', 'maths', 'french']],
  ['Attrape les bons', ['bubble']],
  ['Remets dans l’ordre', ['timeline']],
  ['Trouve le lieu', ['curioscope']],
  ['Retrouve les paires', ['memory']],
  ['Images mystère', ['deblur', 'imgrace']],
  ['Écoute et réponds', ['audiorace']],
  ['Questions de rapidité', ['quick', 'mix', null]],
];
const SURFACES = [
  ['board', 'Sur cet écran', 'Les deux équipes jouent au doigt, chacune de son côté.'],
  ['phone', 'Écran et téléphones', 'Un code à scanner s’affiche quand le duel commence.'],
  ['online', 'En ligne', 'Chaque équipe joue sur son appareil. Un code à scanner s’affiche quand le duel commence.'],
];
const nomDe = (k) => THEMES[k]?.name || SUBJECTS[k]?.name || k.replace(/_/g, ' ');

function Liste({ lancer, onFermer, surface, setSurface }) {
  const version = useGameStore((s) => s.questionsVersion); // les images et les sons arrivent de la base
  const familles = useMemo(() => {
    const L = MINIGAME_THEMES.map((k) => ({ k, moteur: moteurDe(k), nom: tg(nomDuJeu(k)) })).filter((x) => x.moteur); // sans contenu chargé, ce serait le duel générique
    L.push({ k: MINIGAME_THEMES[0], moteur: null, nom: tg(getDefaultMinigame().name), generique: true });
    return FAMILLES.map(([titre, m]) => [titre, L.filter((x) => m.includes(x.moteur))]).filter(([, l]) => l.length);
  }, [version]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const t = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onFermer(); } };
    window.addEventListener('keydown', t, true); return () => window.removeEventListener('keydown', t, true);
  }, [onFermer]);
  // La même chambre, posée par-dessus : après un duel, le jeu d'essai est encore ouvert dessous.
  return createPortal(
    <div className="du-hote" role="dialog" aria-modal="true" aria-label="Duels">
    <Decor cible="ecran" fixe>
    <EcranTele className="du" entete={{ titre: 'Duels', onRetour: onFermer, outils: !OFFLINE && (
      <div className="du-surfaces" role="group" aria-label="Où jouer">
        {SURFACES.map(([id, nom, aide]) => <button key={id} type="button" aria-pressed={surface === id} title={aide} onClick={() => setSurface(id)}>{nom}</button>)}
      </div>
    ) }}>
      <p className="du-aide">Touche une cassette : le duel commence tout de suite, sans toucher à ta partie.</p>
      <div className="du-rayons">
        {familles.map(([titre, l]) => (
          <section key={titre}>
            <h3>{titre}</h3>
            <div className="du-k7s">
              {l.map((x) => (
                <button key={x.k + x.moteur} type="button" onClick={() => lancer(x, surface)} onPointerEnter={() => avancerDuel(x.k)} onFocus={() => avancerDuel(x.k)}>
                  <img src={imageFace(x.generique ? null : x.k)} alt="" loading="lazy" />
                  <b>{x.nom}</b>{!x.generique && <small>{nomDe(x.k)}</small>}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </EcranTele>
    </Decor>
    </div>, document.body,
  );
}

const OUVERTS = ['showFight', 'lootReveal', 'showQuestion', 'showEvent', 'showTargetPicker', 'showDiceModal', 'showCurioChallenge', 'showSubjectPicker', 'showSpecPicker', 'showChargePicker'];

export default function EssaiDuels() {
  const [liste, setListe] = useState(true); const [surface, setSurface] = useState('board');
  const occupe = useGameStore((s) => OUVERTS.some((k) => s[k]));
  // En 3D, le premier duel ouvre le monde : on attend derrière un rideau, pas devant le plateau classique
  const affichage = useUiStore((s) => s.affichage); const attente = useUiStore((s) => s.plateauEnAttente); const [ouvert, setOuvert] = useState(false); const vu = useRef(false);
  useEffect(() => { if (attente) vu.current = true; else if (vu.current) setOuvert(true); }, [attente]);
  const jeu = useGameStore((s) => s.showFight?.phase === 'minigame'); const en3d = affichage !== 'classique';
  useEffect(() => { // duel fini, récompense comprise
    if (liste || occupe) return undefined; const t = setTimeout(() => setListe(true), 900); return () => clearTimeout(t);
  }, [liste, occupe]);
  const lancer = (x, ou) => { if (useGameStore.getState().connectionMode !== ou || !useGameStore.getState().devSandbox) { vu.current = false; setOuvert(false); } useGameStore.getState().devStartFight(x.k, !!x.generique, ou); setListe(false); };
  const arreter = () => { useGameStore.setState({ ...Object.fromEntries(OUVERTS.map((k) => [k, null])), movePath: null }); setListe(true); };
  const fermer = useCallback(() => { if (useGameStore.getState().devSandbox) useGameStore.getState().reset(); useUiStore.getState().setDuelsLibres(false); }, []);
  if (liste) return <Liste {...{ lancer, surface, setSurface }} onFermer={fermer} />;
  return createPortal(<>
    {en3d && !ouvert && <div className="du-rideau" role="status"><b>L’arène ouvre ses portes…</b></div>}
    <button type="button" className={`du-quitter${en3d && jeu ? ' du-quitter--jeu' : ''}`} onClick={arreter}>Retour aux duels</button>
  </>, document.body);
}
