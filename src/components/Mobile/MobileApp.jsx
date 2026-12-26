// Companion mobile (lecture seule, Phase 2) : un élève ouvre l'URL d'appairage
// (QR), choisit son équipe, et suit en direct son or, son équipement, son sac
// et ses pouvoirs/charges — y compris pendant le tour adverse. Le TBI publie
// l'état ; ici on ne fait que lire (l'édition viendra en Phase 3).
import { useState, useEffect, useRef } from 'react';
import { fetchSession, subscribeSession, fetchLobbyTeams, randomToken, sendIntent, fetchTrades, subscribeTrades } from '../../logic/sessionConfig';
import { AlchimieView } from './onglets/Alchimie';
import Manette from '../Manette/Manette';
import PleinEcran from './PleinEcran';
import CurioPlaceView from '../Fight/CurioPlaceView';
import DuelRaceView from '../Online/DuelRaceView';
import MemoryDuelView from '../Fight/MemoryDuelView';
import PkmnGameboyView from '../Fight/PkmnGameboyView';
import ChessDuelView from '../Fight/ChessDuelView';
import HackDuelView from '../Fight/HackDuelView';
import WizardDuelView from '../Fight/WizardDuelView';
import MapeventDuelView from '../Fight/MapeventDuelView';
import { extOn } from '../../extensions/registry';
import { craftEnabledFor, metierPending } from '../../logic/metier';
import HackCinematic from '../Game/HackCinematic';
import { isDiploTrade } from '../../logic/pacts';
import { tFor, setLang } from '../../i18n';
import EquipeTel, { CodeTel } from '../Attente/EquipeTel';
import { AutelView } from './onglets/Scribe';
import { Centered, TeamPicker } from './onglets/communs';
import { PowersView } from './onglets/Pouvoirs';
import { ShopView } from './onglets/Boutique';
import { ForgeView } from './onglets/Forge';
import { TeamView } from './onglets/Equipe';
import { DealToast, TradeView } from './onglets/Troc';
import { HistoryView } from './onglets/Historique';
import { AdminPanel } from './onglets/Admin';
import { MagicView } from './onglets/Magie';
import { TabBar } from './onglets/BarreOnglets';
import { ForgeServiceView } from './onglets/ServiceForge';
import { MetierPickerMobile } from './onglets/Metier';
import '../../styles/alchemy-mobile.css';
import '../../styles/forge-mobile.css';

function readInitialCode() {
  const p = new URLSearchParams(window.location.search);
  return (p.get('join') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
}

// Liens de test (générés par le TBI) : ?token=<jeton imposé>&claim=<idx> permet
// d'ouvrir une fenêtre déjà propriétaire d'une équipe donnée, sans le lobby.
function readTestParams() {
  const p = new URLSearchParams(window.location.search);
  const claim = p.get('claim');
  return { token: p.get('token') || '', claim: claim != null && claim !== '' ? Number(claim) : null };
}

export default function MobileApp() {
  const [code, setCode] = useState(readInitialCode());
  const [session, setSession] = useState(null);
  // Horodatage local de la DERNIÈRE réception (fetch ou realtime) : la manette
  // affiche un bandeau « reconnexion » si l'état devient trop vieux (heartbeat
  // TBI toutes les ~15 s → silence prolongé = liaison morte).
  const [lastSync, setLastSync] = useState(0);
  // Langue globale (getLang) synchronisée avec le mode anglais de la session, pour
  // que les helpers de contenu (effectText, noms) s'affichent dans la bonne langue.
  // SYNCHRONE pendant le rendu (et non dans un effet) : sinon locName/locDesc lus
  // pendant le rendu auraient un cran de retard.
  setLang(session?.englishMode ? 'en' : 'fr');
  const [error, setError] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [teamIdx, setTeamIdx] = useState(null);
  const [tab, setTab] = useState('team');
  const [token, setToken] = useState(''); // jeton « propriétaire » de l'équipe (mode téléphone)
  const [owned, setOwned] = useState(false); // l'équipe affichée est-elle CELLE du téléphone (édition autorisée)
  const [admin, setAdmin] = useState(false); // interface prof (contrôle total), déverrouillée au triple-tap + code
  const [trades, setTrades] = useState([]); // offres de troc de la session (badge + onglet Troc)
  const [dealToast, setDealToast] = useState(null); // confirmation visuelle d'un échange conclu
  const seenDeals = useRef(null); // ids de trocs déjà « appliqués » connus (évite de re-notifier)
  const adminTap = useRef({ n: 0, t: 0 });

  // Triple-tap (< 700 ms) puis code 54150 → ouvre l'interface admin (même code
  // que les outils d'édition du tableau).
  const onAdminTap = () => {
    const now = Date.now();
    const c = adminTap.current;
    if (now - c.t > 700) c.n = 0;
    c.t = now; c.n += 1;
    if (c.n < 3) return;
    c.n = 0;
    if (window.prompt(tFor(session?.englishMode)('mobile.adminCodePrompt')) === '54150') setAdmin(true);
  };

  // Jeton local par code : permet de retrouver SON équipe (reconnexion / lobby).
  // Lien de test : un jeton imposé par l'URL a priorité (identité distincte par
  // fenêtre, sans dépendre du localStorage partagé entre onglets).
  useEffect(() => {
    if (!code || code.length < 4) return;
    const tp = readTestParams();
    if (tp.token) { setToken(tp.token); return; }
    const k = `quete_team_token_${code}`;
    let t = '';
    try { t = localStorage.getItem(k) || ''; } catch { /* mode privé */ }
    if (!t) { t = randomToken(); try { localStorage.setItem(k, t); } catch { /* mode privé */ } }
    setToken(t);
  }, [code]);

  useEffect(() => {
    if (!code || code.length < 4) return;
    let alive = true;
    let unsub = null;
    let retryId = null;
    let attempt = 0;
    let gen = 0; // ignore les statuts des canaux périmés (résiliation → CLOSED)
    setConnecting(true); setError(null); setSession(null);
    const receive = (data) => { if (alive && data) { setSession(data); setError(null); setLastSync(Date.now()); } };
    const refetch = () => fetchSession(code).then(receive).catch(() => {});
    // Canal auto-réparant : le WebSocket Realtime peut mourir (écran verrouillé,
    // réseau) — sur erreur/timeout on recrée le canal avec un léger backoff, et
    // à chaque (ré)abonnement réussi on refetch pour combler le trou.
    const connect = () => {
      if (!alive) return;
      const myGen = ++gen;
      unsub?.();
      unsub = subscribeSession(code, receive, (status) => {
        if (!alive || myGen !== gen) return;
        if (status === 'SUBSCRIBED') { attempt = 0; refetch(); return; }
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          const delay = [1000, 3000, 10000][Math.min(attempt, 2)];
          attempt += 1;
          clearTimeout(retryId);
          retryId = setTimeout(connect, delay);
        }
      });
    };
    fetchSession(code)
      .then((data) => {
        if (!alive) return;
        if (!data) setError(tFor(false)('mobile.noGameForCode'));
        else receive(data);
        setConnecting(false);
      })
      .catch((e) => { if (alive) { setError(e.message || tFor(false)('mobile.connectFailed')); setConnecting(false); } });
    connect();
    return () => { alive = false; gen += 1; clearTimeout(retryId); unsub?.(); };
  }, [code]);

  // Rattrapage d'état : le WebSocket Realtime meurt SILENCIEUSEMENT quand le
  // téléphone verrouille l'écran ou perd le réseau — sans ceci, l'app resterait
  // figée sur un vieil état. Le payload étant un instantané complet, un simple
  // refetch au retour de visibilité / de connexion suffit à se resynchroniser.
  useEffect(() => {
    if (!code || code.length < 4) return;
    const refetch = () => { fetchSession(code).then((d) => { if (d) { setSession(d); setLastSync(Date.now()); } }).catch(() => {}); };
    const onVis = () => { if (document.visibilityState === 'visible') refetch(); };
    window.addEventListener('online', refetch);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('online', refetch);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [code]);

  useEffect(() => {
    if (!code) return;
    if (readTestParams().claim != null) return; // lien de test : l'équipe est réclamée plus bas
    const saved = localStorage.getItem(`quete_mobile_team_${code}`);
    if (saved != null) setTeamIdx(Number(saved));
  }, [code]);

  // Lien de test : réclame l'équipe (?claim=idx) une seule fois → propriété
  // immédiate (achats/troc/édition) sans passer par le lobby.
  const claimedRef = useRef(false);
  useEffect(() => {
    if (claimedRef.current) return;
    const { claim } = readTestParams();
    if (claim == null || !session || session.status === 'lobby' || !token || !code) return;
    if (!session.teams?.[claim]) return;
    claimedRef.current = true;
    sendIntent(code, token, 'claimTeam', { idx: claim }).catch(() => {});
    setTeamIdx(claim);
    setOwned(true);
  }, [session, token, code]);

  const chooseTeam = (idx) => {
    setTeamIdx(idx);
    setOwned(false); // choix manuel (mode tableau) = lecture seule
    try { localStorage.setItem(`quete_mobile_team_${code}`, String(idx)); } catch { /* mode privé */ }
  };

  // Mode téléphone : une fois la partie lancée, retrouve SON équipe via le token
  // (l'index a été écrit dans le lobby au démarrage par le TBI).
  //
  // Ce token est persisté dans localStorage : il reste la SOURCE DE VÉRITÉ de la
  // propriété de l'équipe après un rechargement de page. On NE sort donc PAS si
  // `teamIdx` est déjà connu (restauré depuis localStorage au rechargement) :
  // sinon `owned`, qui n'est jamais persisté, resterait à false et l'élève
  // perdrait l'accès au troc et aux achats. On ne re-dérive que tant que la
  // propriété n'est pas établie (`!owned`), et seulement si l'équipe affichée
  // est bien la sienne — pas une autre équipe choisie en mode tableau.
  useEffect(() => {
    if (!session || session.status === 'lobby' || !token || !code || owned) return;
    let alive = true;
    fetchLobbyTeams(code).then((rows) => {
      if (!alive) return;
      const mine = rows.find((r) => r.token === token && r.idx != null);
      if (!mine || session.teams?.[mine.idx] == null) return;
      // teamIdx == null  → première connexion : on adopte SON équipe.
      // teamIdx === mine → rechargement de SA propre équipe : on restaure l'édition.
      // teamIdx ≠ mine   → une AUTRE équipe est affichée (mode tableau) : on n'y touche pas.
      if (teamIdx == null || teamIdx === mine.idx) {
        setTeamIdx(mine.idx);
        setOwned(true); // équipe créée par CE téléphone → édition autorisée
        try { localStorage.setItem(`quete_mobile_team_${code}`, String(mine.idx)); } catch { /* mode privé */ }
      }
    }).catch(() => {});
    return () => { alive = false; };
  }, [session, teamIdx, token, code, owned]);

  // Suivi des trocs : alimente le badge de l'onglet Troc ET la vue Troc
  // (abonnement unique partagé). RÉSERVÉ au propriétaire de l'équipe (`owned`) :
  // accepter/refuser/proposer un troc engage les objets de l'équipe, c'est une
  // action de jeu — un téléphone qui a juste « sélectionné » une autre équipe
  // (mode tableau, owned=false) ne doit pas pouvoir valider à sa place.
  const canTrade = !!(session && session.status !== 'lobby' && teamIdx != null && owned && token && extOn(session.extensions, 'trade'));
  // « Complots » réutilise le même flux d'offres (quete_trades) ; l'abonnement doit
  // donc aussi tourner quand seule la diplomatie est active (sans le Troc).
  const canDiplo = !!(session && session.status !== 'lobby' && teamIdx != null && owned && token && extOn(session.extensions, 'diplomacy'));
  useEffect(() => {
    if ((!canTrade && !canDiplo) || !code) { setTrades([]); return; }
    let alive = true;
    const refresh = () => fetchTrades(code).then((r) => { if (alive) setTrades(r); }).catch(() => {});
    refresh();
    const unsub = subscribeTrades(code, refresh);
    return () => { alive = false; unsub(); };
  }, [canTrade, canDiplo, code]);
  // Badge de l'onglet « Troc » (qui réunit trocs ouverts et complots) : toutes les
  // offres en attente qui me sont adressées, à pacte ou non.
  const tradeAlert = trades.filter((t) => t.to_idx === teamIdx && t.status === 'pending').length;

  // Confirmation visuelle : dès qu'un troc impliquant MON équipe passe « applied »,
  // on affiche un bandeau de succès. Au 1er chargement, on mémorise les deals déjà
  // appliqués sans notifier (sinon on rejouerait l'historique à la connexion).
  useEffect(() => {
    if (teamIdx == null) return;
    // Les engagements secrets (pacte / coalition) ne déclenchent pas de bandeau
    // « affaire conclue » (il révélerait le complot).
    const mineDone = trades.filter((t) => (t.status === 'applied' || t.status === 'failed') && !isDiploTrade(t) && (t.to_idx === teamIdx || t.from_idx === teamIdx));
    if (seenDeals.current === null) { seenDeals.current = new Set(mineDone.map((t) => t.id)); return; }
    const fresh = mineDone.find((t) => !seenDeals.current.has(t.id));
    if (fresh) { seenDeals.current.add(fresh.id); setDealToast(fresh); }
  }, [trades, teamIdx]);

  // Auto-fermeture du bandeau de confirmation après quelques secondes.
  useEffect(() => {
    if (!dealToast) return;
    const id = setTimeout(() => setDealToast(null), 4500);
    return () => clearTimeout(id);
  }, [dealToast]);

  const T = tFor(session?.englishMode);
  let content;
  if (!code || code.length < 4 || (error && !session)) {
    content = <CodeTel code={code} setCode={setCode} error={error} connecting={connecting} T={T} />;
  } else if (!session) {
    content = <Centered>{T('mobile.connectingTo', { code })}</Centered>;
  } else if (session.status === 'lobby') {
    // Lobby (mode téléphone) : l'élève crée son équipe et attend le démarrage.
    content = token ? <EquipeTel key={code} plein code={code} token={token} lv2Mode={!!session?.lv2Mode} englishMode={!!session?.englishMode} /> : <Centered>{T('mobile.connectingTo', { code })}</Centered>;
  } else if (teamIdx == null || !session.teams?.[teamIdx]) {
    content = <TeamPicker session={session} onPick={chooseTeam} />;
  } else {
    const team = session.teams[teamIdx];
    // Crafts gatés PAR MÉTIER : avec l'extension « Métiers », l'équipe ne pratique
    // que son artisanat (sinon comportement historique : tout ouvert).
    const hasForge = craftEnabledFor(session.extensions, team, 'forge');
    // La Boutique réunit objets (extension Équipement) ET faces de dé (extension
    // Forge) : présente si l'une OU l'autre est active.
    const hasShop = extOn(session.extensions, 'equipment') || hasForge;
    // Troc : RÉSERVÉ au propriétaire de l'équipe (comme les achats). Valider ou
    // proposer un troc engage l'inventaire de l'équipe ; un téléphone qui a
    // seulement « sélectionné » une autre équipe (owned=false) ne peut pas
    // troquer à sa place (sinon il validerait le troc d'un autre groupe).
    const hasTrade = extOn(session.extensions, 'trade') && owned && !!token;
    const hasDiplo = extOn(session.extensions, 'diplomacy') && owned && !!token;
    const hasAlchemy = craftEnabledFor(session.extensions, team, 'alchemy') && owned && !!token;
    const hasScribe = craftEnabledFor(session.extensions, team, 'enchant') && owned && !!token;
    // Magie : table des sorts + codex, réservés au propriétaire (le cast engage
    // la magie de l'équipe). Pas de gating métier (la magie n'est pas un craft).
    const hasMagic = extOn(session.extensions, 'magic') && owned && !!token;
    // L'onglet « Troc » réunit trocs ouverts et complots : présent si l'une OU
    // l'autre extension est active.
    const hasExchange = hasTrade || hasDiplo;
    const view = tab === 'powers' ? <PowersView session={session} teamIdx={teamIdx} owned={owned} code={code} token={token} />
      : tab === 'shop' && hasShop ? <ShopView session={session} teamIdx={teamIdx} owned={owned} code={code} token={token} />
      : tab === 'trade' && hasExchange ? <TradeView session={session} teamIdx={teamIdx} code={code} token={token} trades={trades} hasDiplo={hasDiplo} />
      : tab === 'alchemy' && hasAlchemy ? <AlchimieView session={session} teamIdx={teamIdx} code={code} token={token} />
      : tab === 'scribe' && hasScribe ? <AutelView session={session} teamIdx={teamIdx} code={code} token={token} />
      : tab === 'forge' && hasForge ? <ForgeView session={session} teamIdx={teamIdx} owned={owned} code={code} token={token} />
      : tab === 'magic' && hasMagic ? <MagicView session={session} teamIdx={teamIdx} code={code} token={token} />
      : tab === 'history' ? <HistoryView session={session} teamIdx={teamIdx} />
      : <TeamView session={session} teamIdx={teamIdx} owned={owned} code={code} token={token} />;
    // Choix de métier (extension « Métiers ») : overlay bloquant tant que le
    // propriétaire n'a pas choisi. Le TBI fait foi ; on envoie un intent.
    const metierToChoose = owned && !!token && metierPending(session.extensions, team);
    content = (
      <>
        {view}
        <TabBar tab={tab} setTab={setTab} hasShop={hasShop} hasTrade={hasExchange} hasAlchemy={hasAlchemy} hasScribe={hasScribe} hasForge={hasForge} hasMagic={hasMagic} tradeAlert={tradeAlert} T={T} />
        {metierToChoose && (
          <MetierPickerMobile
            team={team} en={!!session?.englishMode} T={T}
            onPick={(craft) => sendIntent(code, token, 'chooseMetier', { craft }).catch(() => {})}
          />
        )}
        {session.forgeService
          && (session.forgeService.providerIdx === teamIdx || session.forgeService.customerIdx === teamIdx)
          && <ForgeServiceView session={session} teamIdx={teamIdx} code={code} token={token} owned={owned} T={T} />}
        {/* Manette téléphone : overlay de pilotage du tour, UNIQUEMENT sur le
            téléphone PROPRIÉTAIRE de l'équipe active (toggle Setup `controller`).
            La cinématique de hack et le picker de métier gardent la priorité. */}
        {owned && !!token && session.controller && session.status === 'playing'
          && session.turn && session.turn.team === teamIdx && !team.hacked
          && <Manette session={session} teamIdx={teamIdx} code={code} token={token} T={T} lastSync={lastSync}
            onglets={{ shop: hasShop, forge: hasForge, alchemy: hasAlchemy, scribe: hasScribe, magic: hasMagic }} onOnglet={setTab} />}
        {/* Duel Curioscope (guessr) : les DEUX duellistes placent leur pin sur
            leur téléphone — y compris le défenseur, qui n'est pas l'équipe
            active (l'écran partagé n'affiche que la photo + la révélation). */}
        {owned && !!token && session.controller && session.status === 'playing'
          && session.turn?.fight?.curio && session.turn.fight.phase === 'minigame'
          && (session.turn.fight.attackerIndex === teamIdx || session.turn.fight.defenderIndex === teamIdx)
          && !team.hacked
          && (
            <CurioPlaceView
              fight={session.turn.fight}
              teams={session.teams}
              mySide={session.turn.fight.attackerIndex === teamIdx ? 'attacker' : 'defender'}
              onValidate={(pos) => sendIntent(code, token, 'turnCurioValidate', { x: pos.x, y: pos.y }).catch(() => {})}
              onNext={() => sendIntent(code, token, 'turnCurioNext', {}).catch(() => {})}
            />
          )}
        {/* Duel silhouette (« Qui est ce Pokémon ?! ») : le plateau TV s'affiche
            sur l'écran partagé, les DEUX duellistes répondent ICI (le défenseur
            n'est pas l'équipe active). Récompense et fermeture aussi au
            téléphone — l'écran TV n'est pas forcément tactile. */}
        {owned && !!token && session.controller && session.status === 'playing'
          && (
            // TOUTE course à la question (duel éclair de repli, silhouette WTP…)
            session.turn?.fight?.race
            // … et l'écran récompense/résultat du Curioscope (le placement, lui,
            // vit dans CurioPlaceView) — zéro tap sur la TV.
            || (session.turn?.fight?.curio && ['reward', 'result'].includes(session.turn.fight.phase))
          )
          && !session.turn?.fight?.pkmn && !session.turn?.fight?.memory && !session.turn?.fight?.chess && !session.turn?.fight?.hack && !session.turn?.fight?.wizard && !session.turn?.fight?.mapevent
          && ['minigame', 'reward', 'result'].includes(session.turn.fight.phase)
          && (session.turn.fight.attackerIndex === teamIdx || session.turn.fight.defenderIndex === teamIdx)
          && !team.hacked
          && (
            <DuelRaceView
              fight={session.turn.fight}
              teams={session.teams}
              myTeamIdx={teamIdx}
              onBegin={() => sendIntent(code, token, 'turnFightBegin', {}).catch(() => {})}
              onAnswer={(i) => sendIntent(code, token, 'turnFightAnswer', { index: i }).catch(() => {})}
              onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
              onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
            />
          )}
        {/* Duel Memory (paires) : plateau TV en lecture seule sur l'écran
            partagé, les DEUX duellistes retournent les cartes ICI quand c'est
            leur tour. Récompense/fermeture aussi au téléphone. */}
        {owned && !!token && session.controller && session.status === 'playing'
          && session.turn?.fight?.memory
          && ['minigame', 'reward', 'result'].includes(session.turn.fight.phase)
          && (session.turn.fight.attackerIndex === teamIdx || session.turn.fight.defenderIndex === teamIdx)
          && !team.hacked
          && (
            <MemoryDuelView
              fight={session.turn.fight}
              teams={session.teams}
              myTeamIdx={teamIdx}
              onFlip={(i) => sendIntent(code, token, 'turnMemoryFlip', { index: i }).catch(() => {})}
              onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
              onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
            />
          )}
        {/* Duel d'échecs (mat en N) : les deux échiquiers en lecture seule sur
            l'écran partagé, chaque duelliste joue SON problème ICI (le défenseur
            n'est pas l'équipe active). Récompense/fermeture aussi au téléphone. */}
        {owned && !!token && session.controller && session.status === 'playing'
          && session.turn?.fight?.chess
          && ['minigame', 'reward', 'result'].includes(session.turn.fight.phase)
          && (session.turn.fight.attackerIndex === teamIdx || session.turn.fight.defenderIndex === teamIdx)
          && !team.hacked
          && (
            <ChessDuelView
              fight={session.turn.fight}
              teams={session.teams}
              myTeamIdx={teamIdx}
              onMove={(mv) => sendIntent(code, token, 'turnChessMove', { from: mv.from, to: mv.to, promotion: mv.promotion }).catch(() => {})}
              onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
              onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
            />
          )}
        {/* Cyber-duel (hacking) : les deux terminaux en lecture seule sur l'écran
            partagé, chaque duelliste choisit son langage puis complète l'exploit
            ICI (le défenseur n'est pas l'équipe active). Reward/close au téléphone. */}
        {owned && !!token && session.controller && session.status === 'playing'
          && session.turn?.fight?.hack
          && ['minigame', 'reward', 'result'].includes(session.turn.fight.phase)
          && (session.turn.fight.attackerIndex === teamIdx || session.turn.fight.defenderIndex === teamIdx)
          && !team.hacked
          && (
            <HackDuelView
              fight={session.turn.fight}
              teams={session.teams}
              myTeamIdx={teamIdx}
              onPickLang={(lang) => sendIntent(code, token, 'turnHackLang', { lang }).catch(() => {})}
              onPick={(tok) => sendIntent(code, token, 'turnHackPick', { token: tok }).catch(() => {})}
              onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
              onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
            />
          )}
        {/* Duel de sorciers (« Priori Incantatem ») : le rai partagé sur l'écran
            partagé, les DEUX duellistes répondent à la MÊME question ICI (le
            défenseur n'est pas l'équipe active). Reward/close au téléphone. */}
        {owned && !!token && session.controller && session.status === 'playing'
          && session.turn?.fight?.wizard
          && ['minigame', 'reward', 'result'].includes(session.turn.fight.phase)
          && (session.turn.fight.attackerIndex === teamIdx || session.turn.fight.defenderIndex === teamIdx)
          && !team.hacked
          && (
            <WizardDuelView
              fight={session.turn.fight}
              teams={session.teams}
              myTeamIdx={teamIdx}
              onHit={(noteId, spellIndex, dt) => sendIntent(code, token, 'turnWizardHit', { noteId, spellIndex, dt }).catch(() => {})}
              onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
              onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
            />
          )}
        {/* Duel « Chroniques de la Terre du Milieu » (lieu → événement) : la carte
            partagée sur l'écran partagé, les DEUX duellistes répondent à la carte
            ICI (le défenseur n'est pas l'équipe active). Reward/close au téléphone. */}
        {owned && !!token && session.controller && session.status === 'playing'
          && session.turn?.fight?.mapevent
          && ['minigame', 'reward', 'result'].includes(session.turn.fight.phase)
          && (session.turn.fight.attackerIndex === teamIdx || session.turn.fight.defenderIndex === teamIdx)
          && !team.hacked
          && (
            <MapeventDuelView
              fight={session.turn.fight}
              teams={session.teams}
              myTeamIdx={teamIdx}
              onAnswer={(choiceId) => sendIntent(code, token, 'turnMapeventAnswer', { choiceId }).catch(() => {})}
              onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
              onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
            />
          )}
        {/* Combat Pokémon : la TV n'affiche que la scène, le téléphone devient
            une GAME BOY (draft, choix secrets, remplaçants, récompense). */}
        {owned && !!token && session.controller && session.status === 'playing'
          && session.turn?.fight?.pkmn
          && ['minigame', 'reward', 'result'].includes(session.turn.fight.phase)
          && (session.turn.fight.attackerIndex === teamIdx || session.turn.fight.defenderIndex === teamIdx)
          && !team.hacked
          && (
            <PkmnGameboyView
              fight={session.turn.fight}
              teams={session.teams}
              myTeamIdx={teamIdx}
              onPick={(monId) => sendIntent(code, token, 'turnPkmnPick', { monId }).catch(() => {})}
              onValidate={() => sendIntent(code, token, 'turnPkmnValidate', {}).catch(() => {})}
              onChoose={(a) => sendIntent(code, token, 'turnPkmnChoose', a).catch(() => {})}
              onReplace={(i) => sendIntent(code, token, 'turnPkmnReplace', { index: i }).catch(() => {})}
              onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
              onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
            />
          )}
      </>
    );
  }

  return (
    <>
      {content}
      <PleinEcran T={T} />
      {/* Zone discrète (coin haut-gauche) : triple-tap + code 54150 → admin. */}
      {code && code.length >= 4 && !admin && (
        <button onClick={onAdminTap} aria-label={T('mobile.adminAccess')}
          style={{ position: 'fixed', top: 0, left: 0, width: 84, height: 46, opacity: 0, zIndex: 70, border: 'none', background: 'transparent' }} />
      )}
      {admin && session && <AdminPanel code={code} session={session} onClose={() => setAdmin(false)} />}
      {dealToast && session?.teams && teamIdx != null && (
        <DealToast trade={dealToast} teamIdx={teamIdx} teams={session.teams} onClose={() => setDealToast(null)} T={T} />
      )}
      {/* « Hacking » : cinématique plein écran en BOUCLE, UNIQUEMENT sur le
          téléphone du groupe piraté, dès le déclenchement et jusqu'à la
          résolution (l'app devient inutilisable). */}
      {teamIdx != null && session?.teams?.[teamIdx]?.hacked && (
        <HackCinematic en={!!session.englishMode}
          victim={session.teams[teamIdx].name} by={session.teams[teamIdx].hackedBy} />
      )}
    </>
  );
}
