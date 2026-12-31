// ============================================================
//  SALLE D'ATTENTE DU « JEU EN LIGNE », dans la télé de la chambre, pour l'HÔTE
//  (phase 'onlineLobby', voir Chambre.jsx) ET les joueurs distants (SalonInvite).
//  L'hôte crée SON équipe ici, comme tout le monde : la salle d'un côté, mon
//  équipe de l'autre (petit écran : toute la place, en deux onglets).
//
//  Hôte : session ouverte AUTOMATIQUEMENT au montage, code + lien copiables, puis
//  « Choisir les thèmes » (console cassettes), qui lance ensuite la partie.
// ============================================================
import { useEffect, useMemo, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import {
  createSession, publishSession, buildSessionPayload, onlineJoinUrl, onlineToken,
  fetchLobbyTeams, subscribeLobby, removeLobbyTeam,
  writeLobbyResume, clearLobbyResume, subscribePresence,
} from '../../logic/sessionConfig';
import { fichesVives } from '../../logic/lobbyTeams';
import { tFor } from '../../i18n';
import Tableau, { CopierLien } from '../Attente/Tableau';
import EquipeTel from '../Attente/EquipeTel';
import DansTele from '../Attente/DansTele';
import Decor, { useChambre } from '../Chambre/Decor';
import { useScene } from '../Menu/useScene';
import '../../styles/chambre.css';

let ouverture = null; // une seule création de session à la fois, même si l'écran se remonte

// « Ton équipe » est dessiné pour un téléphone : on l'affiche comme tel, à l'échelle.
const FORME_TEL = [390, 'tel'];
function Telephone({ children }) {
  const { ref, style } = useScene(FORME_TEL);
  return <div className="sa-mienne" ref={ref}><div className="sa-a-l-echelle" style={style}>{children}</div></div>;
}

/** Le salon d'un joueur distant : il a sa propre chambre (inutile sur un téléphone). */
export function SalonInvite(props) {
  const [petit] = useState(() => window.innerWidth < 900 || window.innerHeight < 540);
  return petit ? <OnlineLobby client {...props} /> : <Decor cible="ecran" fixe><OnlineLobby client {...props} /></Decor>;
}

export default function OnlineLobby({ client = false, code: codeProp, token: tokenProp, lv2Mode: lv2Prop, englishMode: enProp }) {
  const chambre = useChambre(), tele = !!chambre && !chambre.etroit;
  const sessionCode = useGameStore((s) => s.sessionCode);
  const setSessionCode = useGameStore((s) => s.setSessionCode);
  const setLobbyTeams = useGameStore((s) => s.setLobbyTeams);
  const openConsole = useGameStore((s) => s.openConsole);
  const setPhase = useGameStore((s) => s.setPhase);
  const extensions = useGameStore((s) => s.extensions);
  const lv2ModeStore = useGameStore((s) => s.lv2Mode);
  const englishModeStore = useGameStore((s) => s.englishMode);
  const onlineCompose = useGameStore((s) => s.onlineCompose);

  const code = client ? codeProp : sessionCode;
  const lv2Mode = client ? !!lv2Prop : !!lv2ModeStore;
  const englishMode = client ? !!enProp : !!englishModeStore;
  const T = useMemo(() => tFor(englishMode), [englishMode]);
  const [rows, setRows] = useState([]);
  const [charge, setCharge] = useState(false);        // premières fiches lues
  const [hostOnline, setHostOnline] = useState(true); // présence (affichée côté client)
  const [erreur, setErreur] = useState(null);
  const [essai, setEssai] = useState(0);              // « Réessayer »
  const [onglet, setOnglet] = useState('equipe');     // petit écran : 'equipe' ou 'salle'
  // Jeton du joueur local (l'hôte est un joueur comme les autres). Dérivé du
  // code : côté hôte, la session s'ouvre APRÈS le montage (async).
  const token = useMemo(() => tokenProp || (code ? onlineToken(code) : null), [tokenProp, code]);
  const contenu = () => buildSessionPayload({ teams: [], currentTeam: 0, status: 'lobby', shopStock: [], log: [], extensions, lv2Mode: lv2ModeStore, englishMode: englishModeStore });

  // Hôte : ouvre la session AUTOMATIQUEMENT si aucune n'existe encore.
  useEffect(() => {
    if (client || sessionCode) return undefined;
    let alive = true;
    setErreur(null);
    ouverture ??= createSession(contenu()).finally(() => { ouverture = null; });
    ouverture.then((c) => { if (alive) setSessionCode(c); }).catch(() => { if (alive) setErreur(T('setup.lobbyConnFailed')); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, sessionCode, essai]);

  // Hôte : mémorise { code, compose } pour reprendre le lobby après un reload
  // (l'état lobby n'est pas dans la sauvegarde de partie).
  useEffect(() => {
    if (client || !sessionCode) return;
    writeLobbyResume({ code: sessionCode, compose: onlineCompose });
  }, [client, sessionCode, onlineCompose]);

  // Hôte : (re)publie le statut LOBBY à l'entrée. Indispensable au RETOUR depuis
  // l'écran de thèmes (bouton ← LOBBY) : la ligne de session est alors en
  // `status:'compose'` — sans ça, les clients resteraient bloqués sur l'écran de
  // thèmes. Idempotent (les équipes se lisent dans quete_lobby_teams, pas ici).
  useEffect(() => {
    if (client || !sessionCode) return;
    publishSession(sessionCode, contenu()).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, sessionCode]);

  // Présence : l'hôte s'annonce dès le LOBBY ; les clients savent s'il est là
  // (un lobby sans hôte ne pourra pas lancer — autant le dire).
  useEffect(() => {
    if (!code || !token) return;
    return subscribePresence(code, { role: client ? 'spectator' : 'host', token }, (list) => {
      setHostOnline(list.some((p) => p.role === 'host'));
    });
  }, [code, client, token]);

  // Équipes du lobby en direct (état local + store côté hôte : startOnlineGame
  // lit get().lobbyTeams), relues de temps en temps si le direct se tait.
  useEffect(() => {
    if (!code) return undefined;
    let alive = true;
    const refresh = () => fetchLobbyTeams(code).then((r) => {
      if (!alive) return;
      setRows(r);
      setCharge(true);
      if (!client) setLobbyTeams(r);
    }).catch(() => {});
    refresh();
    const unsub = subscribeLobby(code, refresh), t = setInterval(refresh, 15000);
    return () => { alive = false; clearInterval(t); unsub(); };
  }, [code, client, setLobbyTeams]);

  const fiches = useMemo(() => fichesVives(rows), [rows]);
  const n = fiches.length, prets = fiches.filter((r) => r.ready).length, tous = n > 0 && prets === n;
  const url = code ? onlineJoinUrl(code) : null;

  // Les thèmes se choisissent APRÈS, à la vue de tous : le bouton ouvre l'écran de
  // composition partagé (composer / surprise), qui lance ensuite la partie.
  const bas = client
    ? <p className={`sa-attente${hostOnline ? '' : ' sa-parti'}`} role="status">{T(hostOnline ? 'setup.roomWaitHost' : 'setup.roomHostGone')}</p>
    : (
      <button type="button" className={`sa-lancer${tous ? ' sa-tous' : ''}`} disabled={!tous} onClick={() => openConsole('play')}>
        <b>{T('setup.roomThemes')}</b>
        <small>{tous ? T.plural('setup.roomTeams', n) : T.plural('setup.roomReadyOf', prets, { total: n })}</small>
      </button>
    );
  const salle = (
    <Tableau dansTele={tele && 'duo'}
      T={T} code={code} url={url} fiches={fiches} moi={token} charge={charge} lv2Mode={lv2Mode} erreur={erreur}
      titre={T(tous ? 'setup.roomAllReady' : 'setup.roomJoin')} sousTitre={T(tous ? 'setup.roomStillOpenOnline' : 'setup.roomHowOnline')}
      onRetirer={client ? null : (r) => { setRows((l) => l.map((x) => (x.id === r.id ? { ...x, removed: true } : x))); removeLobbyTeam(r.id).catch(() => {}); }}
      coins={(<>
        {!client && (
          <div className="sa-coin sa-gauche">
            <button type="button" className="sa-pilule" onClick={() => {
              // Abandon du lobby : on OUBLIE le code (re-héberger = session
              // neuve ; revenir = bouton « Reprendre le lobby » uniquement).
              clearLobbyResume();
              setSessionCode(null);
              setPhase('home');
            }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg><span>{T('setup.roomHome')}</span></button>
          </div>
        )}
        <div className="sa-coin sa-droite">
          {erreur && !code ? <button type="button" className="sa-pilule" onClick={() => setEssai((k) => k + 1)}><span>{T('setup.roomRetry')}</span></button> : <CopierLien T={T} url={url} />}
        </div>
      </>)}
      bas={bas} basToujours={client}
    />
  );
  const mienne = code && token && <EquipeTel key={code} code={code} token={token} lv2Mode={lv2Mode} englishMode={englishMode} enLigne />;
  if (tele) return <DansTele><div className="sa-duo"><div>{salle}</div><Telephone>{mienne}</Telephone></div></DansTele>;
  const page = (
    <div className="sa-enligne">
      <div className={onglet === 'salle' ? '' : 'sa-cache'}>{salle}</div>
      <div className={`sa-mienne${onglet === 'equipe' ? '' : ' sa-cache'}`}>{mienne}</div>
      <nav className="sa-onglets">
        <button type="button" aria-pressed={onglet === 'equipe'} onClick={() => setOnglet('equipe')}>{T('setup.roomTabTeam')}</button>
        <button type="button" aria-pressed={onglet === 'salle'} onClick={() => setOnglet('salle')}>{T('setup.roomTabRoom', { n })}</button>
      </nav>
    </div>
  );
  return chambre ? <DansTele>{page}</DansTele> : page;
}
