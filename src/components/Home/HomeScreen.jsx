// ============================================================
//  PAGE D'ACCUEIL — écran titre du jeu (« Le disquaire »).
//
//  Le mode de jeu se choisit ICI, AVANT les thèmes (l'inverse d'avant) :
//    · Solo (contre 1-3 bots IA — difficulté choisie ici)
//    · Multi local (écran tactile OU écran + téléphones-manettes)
//    · Multi en ligne (héberger / rejoindre par code)
//  Plus les entrées hors-jeu : voir les thèmes (exploration), réglages
//  de partie, crédits — et REPRENDRE si une partie sauvegardée existe.
//
//  L'écran choisit le mode (connectionMode + phoneController) puis ouvre
//  la console CURIOSCOPE via openConsole(intent) — la console n'affiche
//  plus de sélecteur de mode.
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { loadGame } from '../../store/persistence';
import { onlineJoinUrl, readLobbyResume, clearLobbyResume } from '../../logic/sessionConfig';
import { OFFLINE } from '../../logic/offline';
import Cassette from '../Menu/Cassette';
import { Picto } from '../Menu/Picto';
import { useScene, sansAnimation } from '../Menu/useScene';
import '../../styles/menu.css';

// Cassettes présentées à tour de rôle (décor : ne dépend pas de la base).
const VITRINE = [
  ['astronomie_espace', 'Astronomie & espace', '#5566b5', 'sciences'],
  ['jeux_video', 'Jeux vidéo', '#d2622b', 'pop'],
  ['moyen_age', 'Moyen Âge', '#b8862c', 'histoire'],
  ['animaux', 'Animaux', '#4f9a52', 'nature'],
  ['musique_populaire', 'Musique populaire', '#d2622b', 'pop'],
  ['football', 'Football', '#16998c', 'sport'],
  ['super_heros', 'Super-héros', '#d2622b', 'pop'],
  ['villes_monuments', 'Villes & monuments', '#2e8b8b', 'geo'],
].map(([id, label, color, picto]) => ({ id, label, color, picto }));

// La cassette de la vitrine se retourne toutes les 4 s pour montrer la suivante.
function Vitrine() {
  const [i, setI] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (sansAnimation()) return undefined;
    let anim = null;
    const t = setInterval(() => {
      if (document.hidden || !ref.current) return;
      anim = ref.current.animate([{ transform: 'none' }, { transform: 'scaleX(.02)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
      anim.onfinish = () => {
        setI((n) => (n + 1) % VITRINE.length);
        const retour = ref.current?.animate([{ transform: 'scaleX(.02)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
        anim.cancel();
        anim = retour;
      };
    }, 4200);
    return () => { clearInterval(t); anim?.cancel(); };
  }, []);
  return <div className="cu-vitrine" aria-hidden="true"><div ref={ref}><Cassette k7={VITRINE[i]} tourne /></div></div>;
}

// Bandes de couleur « pochette de disque » derrière la vitrine.
function Bandes() {
  return (
    <svg className="cu-bandes" viewBox="796 0 804 900" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
      <g fill="none" strokeWidth="55">
        {['#c4452b', '#e6a32e', '#fbeed6', '#2b7377'].map((c, i) => {
          const r = 375 - i * 54;
          return <path key={c} stroke={c} d={`M1700 ${430 - r}H1200A${r} ${r} 0 0 0 ${1200 - r} 430V900`} />;
        })}
      </g>
    </svg>
  );
}

// Une touche du menu (touche mécanique : elle s'enfonce sous le doigt).
function Touche({ picto, label, sub, onClick, genre = '' }) {
  return (
    <button type="button" className={`cu-key ${genre}`} onClick={onClick}>
      <strong><Picto n={picto} />{label}</strong>
      {sub && <span>{sub}</span>}
    </button>
  );
}

export default function HomeScreen() {
  const setConnectionMode = useGameStore((s) => s.setConnectionMode);
  const setPhoneController = useGameStore((s) => s.setPhoneController);
  const openConsole = useGameStore((s) => s.openConsole);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const { ref, scene, style } = useScene();

  // null = menu principal | 'solo' | 'local' | 'online' | 'credits'
  const [sub, setSub] = useState(null);
  const [joinCode, setJoinCode] = useState('');
  const [botCount, setBotCount] = useState(2);
  // Partie sauvegardée reprenable ? (lecture unique au montage)
  const [hasSave] = useState(() => {
    const s = loadGame();
    return !!(s && s.phase === 'game' && Array.isArray(s.teams) && s.teams.length);
  });
  // Lobby en ligne interrompu (reload de l'hôte avant le lancement) ?
  const [lobbyResume] = useState(() => readLobbyResume());

  const setPhase = useGameStore((s) => s.setPhase);
  const setupSoloTeams = useGameStore((s) => s.setupSoloTeams);
  const clearSoloSetup = useGameStore((s) => s.clearSoloSetup);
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
  const setSessionCode = useGameStore((s) => s.setSessionCode);
  const setOnlineCompose = useGameStore((s) => s.setOnlineCompose);
  const setLobbyTeams = useGameStore((s) => s.setLobbyTeams);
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

  const plaque = (titre, droite = null) => (
    <div className="cu-plaque">
      <button type="button" className="cu-btn" onClick={() => setSub(null)}><Picto n="back" />Retour</button>
      <span>{titre}</span>
      {droite}
    </div>
  );

  return (
    <div className="cu-root" ref={ref}>
      <div className={`cu-scene cu-accueil ${scene.mode}`} style={style}>
        <Bandes />
        <div className="cu-hero">
          <span className="cu-beta">© 2026, bêta</span>
          <div>
            <h1>La Quête<br />des matières</h1>
            <p>Glisse tes thèmes dans le Curioscope, et le plateau se construit.</p>
          </div>
          <Vitrine />
        </div>

        <div className="cu-panneau">
          {sub === null && (<>
            {hasSave && (
              <div className="cu-reprise">
                <Touche genre="cu-key--go" picto="play" label="Reprendre la partie" sub="Une partie sauvegardée t'attend." onClick={resumeGame} />
              </div>
            )}
            {!OFFLINE && !hasSave && lobbyResume?.code && (
              <div className="cu-reprise">
                <Touche genre="cu-key--go" picto="antenne" label={`Reprendre le lobby (${lobbyResume.code})`} sub="Il est toujours ouvert, les joueurs connectés t'y attendent." onClick={resumeLobby} />
              </div>
            )}
            <div className={`cu-touches ${OFFLINE ? 'cu-touches--menu5' : 'cu-touches--menu'}`}>
              <Touche genre="cu-key--hot" picto="solo" label="Solo" sub="Affronte l'ordinateur." onClick={() => setSub('solo')} />
              {/* Hors ligne, ni téléphones ni partie à distance : Multi local ouvre directement l'écran tactile. */}
              <Touche picto="multi" label="Multi local" sub="Dans la même pièce, autour d'un écran." onClick={() => (OFFLINE ? play('board', false) : setSub('local'))} />
              {!OFFLINE && <Touche picto="net" label="Multi en ligne" sub="Chacun chez soi." onClick={() => setSub('online')} />}
              <Touche genre="cu-key--sm" picto="k7" label="Thèmes" sub="Feuillette le bac, sans jouer." onClick={() => openConsole('browse')} />
              <Touche genre="cu-key--sm" picto="regl" label="Réglages" sub="Règles, plateau, butin." onClick={() => openConsole('settings')} />
              <Touche genre="cu-key--sm" picto="cred" label="Crédits" sub="Qui a fait le jeu ?" onClick={() => setSub('credits')} />
            </div>
          </>)}

          {sub === 'solo' && (<>
            {plaque('Choisis la difficulté', (
              <span className="cu-choix" role="group" aria-label="Nombre d'adversaires">
                Adversaires
                {[1, 2, 3].map((n) => (
                  <button key={n} type="button" aria-pressed={botCount === n} onClick={() => setBotCount(n)}>{n}</button>
                ))}
              </span>
            ))}
            {/* Difficulté : lance le flux (thèmes → LANCER) */}
            <div className="cu-touches cu-touches--3">
              <Touche picto="play" label="Facile" sub="Des adversaires distraits, parfaits pour découvrir le jeu." onClick={() => startSolo('facile')} />
              <Touche picto="play" label="Moyen" sub="Ils te laisseront peu de répit." onClick={() => startSolo('moyen')} />
              <Touche picto="play" label="Difficile" sub="Rapides, et rarement dans l'erreur." onClick={() => startSolo('difficile')} />
            </div>
          </>)}

          {sub === 'local' && (<>
            {plaque('Sur quel écran jouez-vous ?')}
            <div className="cu-touches cu-touches--2">
              <Touche picto="multi" label="Écran tactile" sub="Tout se joue au doigt sur cet écran. Les équipes se créent sur place." onClick={() => play('board', false)} />
              <Touche picto="phone" label="Écran + téléphones" sub="Le plateau est ici. Chacun rejoint par QR code et joue son tour depuis son téléphone." onClick={() => play('phone', true)} />
            </div>
          </>)}

          {sub === 'online' && (<>
            {plaque('Une partie à distance')}
            <div className="cu-touches cu-touches--2">
              <Touche picto="antenne" label="Héberger" sub="Tu ouvres un lobby, tu crées ton équipe et tu partages le lien. Chacun joue depuis son écran." onClick={hostOnline} />
              <div className="cu-carte">
                <strong><Picto n="phone" />Rejoindre</strong>
                <span>Saisis le code donné par l'hôte, ou ouvre son lien.</span>
                <div className="cu-code">
                  <input className="cu-champ" value={joinCode} aria-label="Code de la partie"
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && joinOnline()}
                    placeholder="CODE" maxLength={6} autoComplete="off" />
                  <button type="button" className="cu-btn" onClick={joinOnline} disabled={joinCode.trim().length < 3}>Entrer</button>
                </div>
              </div>
            </div>
          </>)}

          {sub === 'credits' && (<>
            {plaque('Crédits')}
            <div className="cu-credits">
              <div><b>La Quête des matières</b> : un jeu de plateau à questions, né en classe et devenu course spatiale.</div>
              <div><b>Conception et direction</b> : Charles Tomi</div>
              <div><b>Développement</b> : Charles Tomi, avec Claude (Anthropic)</div>
              <div><b>Illustrations et plateaux</b> : images générées par IA, retouchées maison</div>
              <div><b>Données et serveurs</b> : Supabase, React, Vite</div>
              <div>Merci aux élèves testeurs de la première heure.</div>
            </div>
          </>)}
        </div>
      </div>
    </div>
  );
}
