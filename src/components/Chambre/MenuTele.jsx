// Le menu du jeu, affiché dans l'écran de la télé.
//
// Le mode de jeu se choisit ICI, AVANT les thèmes :
//   · Solo (contre 1-3 bots IA — difficulté choisie ici)
//   · Multi local (écran tactile OU écran + téléphones-manettes)
//   · Multi en ligne (héberger / rejoindre par code)
// Plus les entrées hors-jeu : explorer un continent en 3D, voir les thèmes, réglages
// de partie, crédits — et REPRENDRE si une partie sauvegardée existe.
//
// L'écran choisit le mode (connectionMode + phoneController) puis ouvre la console
// des cassettes via openConsole(intent) : c'est la caméra qui recule.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useUiStore } from '../../store/uiStore';
import { loadGame } from '../../store/persistence';
import { onlineJoinUrl, readLobbyResume, clearLobbyResume } from '../../logic/sessionConfig';
import { OFFLINE } from '../../logic/offline';
import { sansAnimation } from '../Menu/useScene';
import { Dans, useChambre } from './Decor';
import astronomie from '../../assets/chambre/vitrine/astronomie_espace.webp';
import moyenAge from '../../assets/chambre/vitrine/moyen_age.webp';
import plantes from '../../assets/chambre/vitrine/plantes_botanique.webp';
import athletisme from '../../assets/chambre/vitrine/athletisme_jo.webp';
import jeuxVideo from '../../assets/chambre/vitrine/jeux_video.webp';

// Îles montrées à tour de rôle derrière le menu (décor : ne dépend pas de la base).
const VITRINE = [
  [astronomie, 'Astronomie & espace'], [moyenAge, 'Moyen Âge'], [plantes, 'Plantes & botanique'],
  [athletisme, 'Athlétisme & JO'], [jeuxVideo, 'Jeux vidéo'],
];

// Une seule ligne jaune à la fois : la dernière visée (souris ou clavier), sinon celle marquée `sel`.
// Elle le reste quand la souris traverse l'espace entre deux lignes ou quitte la liste.
const Visee = createContext([null, () => {}]);

function Ligne({ label, sub, sel, onClick }) {
  const [visee, viser] = useContext(Visee);
  // Le clavier suit la souris : Entrée lance toujours la ligne jaune.
  const survol = (e) => {
    if (e.pointerType === 'touch') return;
    viser(label);
    if (document.activeElement?.classList.contains('ch-it')) e.currentTarget.focus({ preventScroll: true });
  };
  return (
    <button type="button" className={`ch-it ${(visee ? visee === label : sel) ? 'ch-it--sel' : ''}`} onClick={onClick} onPointerEnter={survol} onFocus={() => viser(label)}>
      <b>{label}</b>{sub && <small>{sub}</small>}
    </button>
  );
}

export default function MenuTele({ actif }) {
  const setConnectionMode = useGameStore((s) => s.setConnectionMode);
  const setPhoneController = useGameStore((s) => s.setPhoneController);
  const openConsole = useGameStore((s) => s.openConsole);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const setPhase = useGameStore((s) => s.setPhase);
  const setupSoloTeams = useGameStore((s) => s.setupSoloTeams);
  const clearSoloSetup = useGameStore((s) => s.clearSoloSetup);
  const setSessionCode = useGameStore((s) => s.setSessionCode);
  const setOnlineCompose = useGameStore((s) => s.setOnlineCompose);
  const setLobbyTeams = useGameStore((s) => s.setLobbyTeams);
  const { etat, debout, gresiller, plonger } = useChambre();

  // null = menu principal | 'solo' | 'local' | 'online' | 'credits'
  const [sub, setSub] = useState(null);
  // Ligne visée, retenue avec son écran : un autre écran repart de sa ligne par défaut.
  const [cible, setCible] = useState(null);
  const visee = cible?.sub === sub ? cible.label : null;
  const [joinCode, setJoinCode] = useState('');
  const [botCount, setBotCount] = useState(2);
  // Partie sauvegardée reprenable ? (lecture unique au montage)
  const [hasSave] = useState(() => {
    const s = loadGame();
    return !!(s && s.phase === 'game' && Array.isArray(s.teams) && s.teams.length);
  });
  // Lobby en ligne interrompu (reload de l'hôte avant le lancement) ?
  const [lobbyResume] = useState(() => readLobbyResume());

  const [ile, setIle] = useState(0);
  useEffect(() => {
    if (!actif || sansAnimation()) return undefined;
    const t = setInterval(() => {
      if (document.hidden) return;
      gresiller(240);
      setTimeout(() => setIle((n) => (n + 1) % VITRINE.length), 90);
    }, 6000);
    return () => clearInterval(t);
  }, [actif, gresiller]);

  const setDuels = useUiStore((s) => s.setDuelsLibres);
  const aller = (ou) => { gresiller(180); setSub(ou); };
  // Choisit un mode et ouvre la console de composition (thèmes → LANCER).
  const play = (conn, controller) => {
    clearSoloSetup(); // un mode multi oublie les équipes bots du flux solo
    setConnectionMode(conn);
    setPhoneController(controller);
    openConsole('play');
  };
  // Solo : équipes = [joueur, N bots] posées dans le store, puis flux local.
  const startSolo = (level) => {
    setupSoloTeams(botCount, level);
    setConnectionMode('board');
    setPhoneController(false);
    openConsole('play');
  };
  // Héberger en ligne : direction l'écran LOBBY dédié (session auto, création
  // de MON équipe intégrée, lien à partager, LANCER là-bas).
  const hostOnline = () => {
    clearLobbyResume(); // nouveau lobby = on oublie l'ancien
    setSessionCode(null); // …et son code : session NEUVE (pas de partie fantôme)
    setLobbyTeams([]);
    setConnectionMode('online');
    setPhoneController(true);
    setPhase('onlineLobby');
  };
  // Reprend le lobby interrompu : même code de session (les joueurs déjà
  // connectés y sont encore) + composition de thèmes restaurée.
  const resumeLobby = () => {
    setConnectionMode('online');
    setPhoneController(true);
    setSessionCode(lobbyResume.code);
    if (lobbyResume.compose) setOnlineCompose(lobbyResume.compose);
    setPhase('onlineLobby');
  };
  const joinOnline = () => {
    const c = joinCode.trim().toUpperCase();
    if (c.length >= 3) window.location.href = onlineJoinUrl(c);
  };

  // Clavier : flèches pour se déplacer, Échap pour revenir.
  const liste = useRef(null);
  useEffect(() => {
    if (!actif) return undefined;
    const touche = (e) => {
      const pas = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (pas && liste.current) {
        const b = [...liste.current.querySelectorAll('button:not(:disabled)')], la = b.indexOf(document.activeElement);
        const i = la < 0 && visee ? b.findIndex((x) => x.classList.contains('ch-it--sel')) : la;
        b[i < 0 ? (pas > 0 ? 0 : b.length - 1) : (i + pas + b.length) % b.length]?.focus();
        e.preventDefault();
      }
      if (e.key === 'Escape') setSub(null);
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [actif, visee]);

  const lobby = !OFFLINE && !hasSave && lobbyResume?.code;
  const dos = <Ligne label="Retour" onClick={() => aller(null)} />;
  const choix = (
    <Visee.Provider value={[visee, (label) => setCible({ sub, label })]}>
    <div className="ch-liste" ref={liste} key={sub || 'menu'}>
      {sub === null && (<>
        {hasSave && <Ligne sel label="Reprendre" sub="Une partie sauvegardée t’attend" onClick={() => plonger(resumeGame)} />}
        {lobby && <Ligne sel label={`Lobby ${lobbyResume.code}`} sub="Toujours ouvert : reprends-le" onClick={resumeLobby} />}
        <Ligne sel={!hasSave && !lobby} label="Solo" sub="Contre l’ordinateur" onClick={() => aller('solo')} />
        {/* Hors ligne, ni téléphones ni partie à distance : Multi local ouvre directement l'écran tactile. */}
        <Ligne label="Multi local" sub="Autour du même écran" onClick={() => (OFFLINE ? play('board', false) : aller('local'))} />
        {!OFFLINE && <Ligne label="Multi en ligne" sub="Chacun chez soi" onClick={() => aller('online')} />}
        <div className="ch-trio">
          <button type="button" onClick={() => openConsole('explore')}>Explorer</button>
          <button type="button" onClick={() => openConsole('browse')}>Thèmes</button>
          <button type="button" onClick={() => setDuels(true)}>Duels</button>
          <button type="button" onClick={() => openConsole('settings')}>Réglages</button>
          <button type="button" onClick={() => aller('credits')}>Crédits</button>
        </div>
      </>)}

      {sub === 'solo' && (<>
        <div className="ch-bots" role="group" aria-label="Nombre d'adversaires">
          <span>Adversaires</span>
          {[1, 2, 3].map((n) => (
            <button key={n} type="button" aria-pressed={botCount === n} onClick={() => setBotCount(n)}>{n}</button>
          ))}
        </div>
        <Ligne sel label="Facile" sub="Des adversaires distraits" onClick={() => startSolo('facile')} />
        <Ligne label="Moyen" sub="Peu de répit" onClick={() => startSolo('moyen')} />
        <Ligne label="Difficile" sub="Rapides, et rarement dans l’erreur" onClick={() => startSolo('difficile')} />
        {dos}
      </>)}

      {sub === 'local' && (<>
        <Ligne sel label="Écran tactile" sub="Tout se joue au doigt sur cet écran" onClick={() => play('board', false)} />
        <Ligne label="Écran + téléphones" sub="Chacun joue son tour sur son téléphone" onClick={() => play('phone', true)} />
        {dos}
      </>)}

      {sub === 'online' && (<>
        <Ligne sel label="Héberger" sub="Ouvre une salle et partage le lien" onClick={hostOnline} />
        <div className="ch-code">
          <b>Rejoindre</b>
          <input value={joinCode} aria-label="Code de la partie" placeholder="CODE" maxLength={6} autoComplete="off"
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && joinOnline()} />
          <button type="button" onClick={joinOnline} disabled={joinCode.trim().length < 3}>Entrer</button>
        </div>
        {dos}
      </>)}

      {sub === 'credits' && (<>
        <div className="ch-credits">
          <p>Un jeu de plateau à questions, né en classe et devenu course spatiale.</p>
          <p><b>Conception et direction</b> Charles Tomi</p>
          <p><b>Développement</b> Charles Tomi, avec Claude (Anthropic)</p>
          <p><b>Illustrations et plateaux</b> images générées par IA, retouchées maison</p>
          <p><b>Données et serveurs</b> Supabase, React, Vite</p>
          <p>Merci aux élèves testeurs de la première heure. © 2026, bêta</p>
        </div>
        <Ligne sel label="Retour" onClick={() => aller(null)} />
      </>)}
    </div>
    </Visee.Provider>
  );

  // Pendant le retour des cassettes, l'écran montre encore les îles.
  if (etat === 'aller' || etat === 'revient' || etat === 'cassettes') return null;
  const serre = (sub === null && (hasSave || lobby)) || sub === 'credits' || sub === 'solo';
  return (<>
    <Dans lieu="ecran">
      <div className="ch-menu" inert={actif ? undefined : ''}>
        <img src={VITRINE[ile][0]} alt="" />
        <div className="ch-voile" />
        <div className="ch-menu-texte">
          <h1 className={serre ? 'ch-h1--serre' : ''}>{serre ? 'La Quête des matières' : <>La Quête<br />des matières</>}</h1>
          {!debout && choix}
        </div>
        <p className="ch-theme">{VITRINE[ile][1]}</p>
      </div>
    </Dans>
    {debout && etat === 'devant' && <Dans lieu="dessus"><div className="ch-bas" inert={actif ? undefined : ''}>{choix}</div></Dans>}
  </>);
}
