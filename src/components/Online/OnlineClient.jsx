// Client « jeu en ligne » (ouvert via ?online=CODE). Deux temps :
//  1) LOBBY (partie pas lancée) : le joueur crée SON équipe (nom + logo + pouvoirs)
//     et se met « prêt » — réutilise l'écran du lobby téléphone.
//  2) JEU : une fois l'hôte lancé, hydrate le plateau depuis l'instantané diffusé
//     et rend l'app complète ; le joueur possède son équipe (via son jeton) et
//     joue son tour / gère son équipe depuis son écran.
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import App from '../../App';
import { useGameStore } from '../../store/gameStore';
import { fetchSession, subscribeSession, subscribePresence, onlineToken, sendIntent } from '../../logic/sessionConfig';
import { hydrateSnapshot } from '../../logic/onlineSnapshot';
import { bindMirrorTurnActions } from '../../logic/onlineMirror';
import { buildPerimeter } from '../../logic/perimeter';
import { useReserve } from '../Game/AvancePlateau';
import OnlineController from './OnlineController';
import OnlineLobby from './OnlineLobby';
import PorteEnLigne from './PorteEnLigne';

const chargeThemes = () => import('./OnlineThemeClient');
const OnlineThemeClient = lazy(chargeThemes);

// Jeton local persistant (identité du joueur → possession de son équipe) :
// helper partagé onlineToken (même clé que OnlineController / OnlineLobby).

// Liens de test (testeur de mini-jeux) : ?token=<jeton imposé>&claim=<idx>
// ouvre un client déjà propriétaire d'une équipe de la partie sandbox, sans
// passer par le lobby (même convention que le companion mobile).
function readTestParams() {
  const p = new URLSearchParams(window.location.search);
  const claim = p.get('claim');
  return { token: p.get('token') || '', claim: claim != null && claim !== '' ? Number(claim) : null };
}

export default function OnlineClient({ code }) {
  const [data, setData] = useState(undefined); // undefined = pas encore ; null = introuvable ; objet = session
  const [panne, setPanne] = useState(false);   // pas de réponse du serveur
  const [essai, setEssai] = useState(0);       // chaque essai relit la partie et rouvre le direct
  const [occupe, setOccupe] = useState(false); // « Réessayer » en cours
  const [englishMode, setEnglishMode] = useState(() => !!useGameStore.getState().englishMode);
  const [started, setStarted] = useState(false);
  // Choix des thèmes : dernier état diffusé, puis `lance` = la partie démarre et l'écran
  // plonge dans la télé avant d'ouvrir le plateau.
  const [compose, setCompose] = useState(null);
  const [lance, setLance] = useState(false);
  const surThemes = useRef(false);
  const [ctrl, setCtrl] = useState(null);
  const [lastSync, setLastSync] = useState(0);
  const [hostOnline, setHostOnline] = useState(false);
  const [viewers, setViewers] = useState(0);
  const [token] = useState(() => readTestParams().token || onlineToken(code));

  useEffect(() => {
    if (!code) return;
    let alive = true;
    const apply = (d) => {
      if (!alive) return;
      setData(d ?? null);
      setPanne(false); setOccupe(false);
      if (typeof d?.englishMode === 'boolean') setEnglishMode(d.englishMode); // l'annonce de fin ne le redit pas
      const isGame = !!(d && d.v && d.phase === 'game'); // instantané de jeu (vs payload lobby)
      // Transition lobby → jeu IRRÉVERSIBLE : une fois lancé, un éventuel message
      // non-jeu (heartbeat lobby résiduel) ne doit pas renvoyer au lobby.
      if (isGame) { const slice = hydrateSnapshot(d); if (slice) useGameStore.setState(slice); if (surThemes.current) setLance(true); else setStarted(true); }
      else if (d) { surThemes.current = d.status === 'compose'; if (surThemes.current) setCompose({ ...d.compose, englishMode: !!d.englishMode }); }
      setCtrl(d?.ctrl ?? null);
      setLastSync(Date.now());
    };
    fetchSession(code).then((d) => apply(d)).catch(() => { if (alive) { setPanne(true); setOccupe(false); } });
    const unsub = subscribeSession(code, apply);
    return () => { alive = false; unsub(); };
  }, [code, essai]);

  // Pas de réponse : on réessaie tout seul, et dès que le réseau revient.
  const sansReponse = panne && data === undefined;
  useEffect(() => {
    if (!sansReponse) return undefined;
    const encore = () => setEssai((k) => k + 1), t = setInterval(encore, 6000);
    window.addEventListener('online', encore);
    return () => { clearInterval(t); window.removeEventListener('online', encore); };
  }, [sansReponse]);

  // En attendant le lancement, les îles des thèmes que l'hôte pose se fabriquent d'avance (affichage 3D).
  const voies = compose?.voies;
  const sujets = useMemo(() => (voies?.length ? buildPerimeter(voies.filter((v) => v.themeId).map((v) => ({ themeKey: v.themeId })), { nbVoies: 6, hasard: () => 0.5 }).voies || [] : []), [voies]);
  useReserve(!!data && !started && data.status !== 'ended', sujets);

  const ouvrirPlateau = useCallback(() => setStarted(true), []);
  useEffect(() => { chargeThemes().catch(() => {}); }, []); // prêt avant que l'hôte y passe
  // Quoi qu'il arrive à l'animation, le plateau s'ouvre.
  useEffect(() => {
    if (!lance || started) return undefined;
    const t = setTimeout(ouvrirPlateau, 4000);
    return () => clearTimeout(t);
  }, [lance, started, ouvrirPlateau]);

  // Partie lancée : cette fenêtre appartient à MON équipe (jeton) et les
  // actions de tour du store deviennent des émetteurs d'intents (le clic sur
  // une modale du plateau pilote le tour à distance — l'hôte reste l'autorité).
  useEffect(() => {
    if (!started) return;
    useGameStore.getState().setOnlineIdentity(token, code);
    bindMirrorTurnActions(code, token);
  }, [started, code, token]);

  // Lien de test : réclame l'équipe (?claim=idx) une seule fois — l'hôte lie le
  // jeton à l'équipe (claimTeam) et republie, rendant ce client propriétaire.
  const claimedRef = useRef(false);
  useEffect(() => {
    if (!started || claimedRef.current) return;
    const { claim } = readTestParams();
    if (claim == null || !code || !token) return;
    claimedRef.current = true;
    sendIntent(code, token, 'claimTeam', { idx: claim }).catch(() => {});
  }, [started, code, token]);

  // Présence : l'hôte est-il là ? combien de joueurs/spectateurs ?
  // `started` dans les deps : subscribePresence PURGE tout canal du même topic
  // avant de créer le sien — pendant le lobby, l'abonnement d'OnlineLobby tue
  // donc celui-ci. On se réabonne au passage en jeu (le lobby est démonté),
  // sinon hostOnline resterait figé à false (« Hôte hors ligne » à tort).
  useEffect(() => {
    if (!code) return;
    return subscribePresence(code, { role: 'spectator', token }, (list) => {
      setHostOnline(list.some((p) => p.role === 'host'));
      setViewers(list.filter((p) => p.role === 'spectator').length);
    });
  }, [code, token, started]);

  // Session CLOSE par l'hôte (⏹ Quitter) : fini pour tout le monde — on
  // n'entre ni au lobby ni dans le jeu fantôme (prioritaire, même « started »).
  if (data?.status === 'ended') {
    return <PorteEnLigne etat="finie" englishMode={englishMode} />;
  }

  // --- Phase LOBBY (partie pas encore lancée) : créer son équipe ---
  if (!started) {
    if (!data) {
      const etat = !code ? 'code' : data === null ? 'introuvable' : panne ? 'reseau' : 'connexion';
      return <PorteEnLigne etat={etat} code={code || ''} englishMode={englishMode} occupe={occupe} onReessayer={() => { setOccupe(true); setEssai((k) => k + 1); }} />;
    }
    // L'hôte a lancé la phase de CHOIX DES THÈMES (partagée) : on l'affiche pour
    // que le joueur propose des cassettes / voie le tirage surprise à venir.
    if (compose && (lance || data.status === 'compose')) {
      return (
        <Suspense fallback={<div style={{ position: 'fixed', inset: 0, background: '#130830' }} />}>
          <OnlineThemeClient code={code} token={token} compose={compose} englishMode={compose.englishMode} lance={lance} onParti={ouvrirPlateau} />
        </Suspense>
      );
    }
    // Sinon lobby (variante client : pas de bouton thèmes / lancer / retrait),
    // avec MA création d'équipe intégrée.
    return <OnlineLobby client code={code} token={token} lv2Mode={!!data.lv2Mode} englishMode={!!data.englishMode} />;
  }

  // --- Phase JEU : plateau en direct + ma manette / gestion d'équipe ---
  return (
    <>
      <App />
      <OnlineController code={code} ctrl={ctrl} lastSync={lastSync} />
      <div className="rg-en-direct" style={{
        position: 'fixed', top: 8, left: '50%', transform: 'translateX(-50%)', zIndex: 300,
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '4px 12px', borderRadius: 999, background: 'rgba(10,14,18,0.9)',
        border: '1px solid #16351f', fontFamily: 'var(--font-ui)', fontSize: 12,
      }}>
        <span style={{ color: hostOnline ? '#66ff8a' : '#ff8a7a' }}>{hostOnline ? '🟢 EN DIRECT' : '🔴 Hôte hors ligne'}</span>
        <span style={{ color: '#8b9096' }}>{code}</span>
        {viewers > 1 && <span style={{ color: '#bfeccb' }}>· {viewers} 👁️</span>}
      </div>
    </>
  );
}
