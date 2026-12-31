// Salle d'attente du mode TÉLÉPHONE : le QR code et les équipes qui arrivent, affichés
// dans la télé de la chambre (ou en plein écran hors de la chambre). Ouvre la session, suit les équipes en direct, puis démarre la partie (les
// index jeton ↔ équipe sont écrits pour que chaque téléphone retrouve la sienne).
// Le jeu en ligne a son propre écran, bâti sur le même tableau : Online/OnlineLobby.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/gameStore';
import {
  assignLobbyIndices, buildSessionPayload, createSession, fetchLobbyTeams, joinUrl, publishSession, removeLobbyTeam, subscribeLobby,
} from '../../logic/sessionConfig';
import { completeFiches, fichesVives } from '../../logic/lobbyTeams';
import { useT } from '../../i18n';
import { sansAnimation } from '../Menu/useScene';
import { Dans, useChambre } from '../Chambre/Decor';
import { useApproche } from '../Chambre/EcranTele';
import { oublie } from '../Pouvoirs/planches';
import Tableau, { CopierLien } from './Tableau';
import { dodo } from './effets';

let ouverture = null; // une seule création de session à la fois, même si l'écran se remonte

// Dans la chambre : l'écran de la télé, sous la barre du jeu (petit écran : toute la place).
function DansLaTele({ children }) {
  const { etroit } = useChambre();
  useApproche(true);
  return <Dans lieu={etroit ? 'dessus' : 'ecran'}><div className={`sa-chambre${etroit ? ' sa-etroit' : ''}`}>{children}</div></Dans>;
}
const PleinEcran = ({ children }) => createPortal(<div className="sa-plein">{children}</div>, document.body);

/**
 * @param getPerimeter  thèmes composés avec les cassettes (ou null : matières cochées)
 * @param onRetour      revenir aux cassettes
 */
export default function SalleAttente({ getPerimeter = null, onRetour }) {
  const T = useT();
  const chambre = useChambre(), Cadre = chambre ? DansLaTele : PleinEcran;
  const code = useGameStore((s) => s.sessionCode);
  const lignes = useGameStore((s) => s.lobbyTeams);
  const extensions = useGameStore((s) => s.extensions);
  const lv2Mode = useGameStore((s) => s.lv2Mode);
  const englishMode = useGameStore((s) => s.englishMode);
  const [erreur, setErreur] = useState(null);
  const [charge, setCharge] = useState(false);     // premières fiches lues
  const [demande, setDemande] = useState(false);   // « Lancer quand même ? »
  const [plonge, setPlonge] = useState(false);
  const vivant = useRef(true), publie = useRef(null);
  useEffect(() => { vivant.current = true; return () => { vivant.current = false; oublie(); }; }, []);

  const contenu = useCallback(() => buildSessionPayload({ teams: [], currentTeam: 0, status: 'lobby', shopStock: [], log: [], extensions, lv2Mode, englishMode }), [extensions, lv2Mode, englishMode]);
  const ouvrir = useCallback(() => {
    if (useGameStore.getState().sessionCode) return;
    setErreur(null);
    ouverture ??= createSession(contenu()).finally(() => { ouverture = null; });
    publie.current = contenu;
    ouverture.then((c) => {
      const s = useGameStore.getState();
      if (!s.sessionCode) { s.setLobbyTeams([]); s.setSessionCode(c); }
    }).catch(() => { if (vivant.current) setErreur(T('setup.lobbyConnFailed')); });
  }, [contenu, T]);
  useEffect(() => { if (!code) ouvrir(); }, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  // Réglages ou langue changés entre-temps : les téléphones doivent le savoir.
  useEffect(() => {
    if (!code || publie.current === contenu) return;
    publie.current = contenu;
    publishSession(code, contenu()).catch(() => {});
  }, [code, contenu]);

  // Les équipes en direct, avec une relecture de temps en temps si le direct se tait.
  useEffect(() => {
    if (!code) return undefined;
    let suivi = true;
    const relire = () => fetchLobbyTeams(code).then((r) => {
      if (!suivi) return;
      useGameStore.getState().setLobbyTeams(r);
      setCharge(true);
    }).catch(() => {});
    relire();
    const arret = subscribeLobby(code, relire), t = setInterval(relire, 10000);
    return () => { suivi = false; clearInterval(t); arret(); };
  }, [code]);

  const fiches = fichesVives(lignes), n = fiches.length, prets = fiches.filter((r) => r.ready).length, tous = n > 0 && prets === n;
  useEffect(() => { setDemande(false); }, [n, prets]);
  useEffect(() => { if (!demande) return undefined; const t = setTimeout(() => setDemande(false), 4000); return () => clearTimeout(t); }, [demande]);

  const lancer = async () => {
    if (plonge || !prets) return;
    if (!tous && !demande) { setDemande(true); return; }
    setPlonge(true);
    if (chambre) chambre.plonger(() => partir()); // la caméra entre dans la télé, comme pour les autres modes
    else partir(sansAnimation() ? 60 : 1250);
  };
  const partir = async (attente = 0) => {
    const fraiches = Promise.race([fetchLobbyTeams(code).catch(() => null), dodo(4000)]);
    await dodo(attente);
    const equipes = completeFiches(fichesVives((await fraiches) || useGameStore.getState().lobbyTeams));
    await Promise.race([assignLobbyIndices(code, Object.fromEntries(equipes.map((r, i) => [r.token, i]))).catch(() => {}), dodo(4000)]);
    if (!vivant.current) return;
    const s = useGameStore.getState();
    s.setLobbyTeams(equipes);
    s.startFromLobby(getPerimeter ? getPerimeter() : null);
    setTimeout(() => { if (vivant.current && ['home', 'setup'].includes(useGameStore.getState().phase)) setPlonge(false); }, 1000); // rien n'a démarré : on ressort
  };

  useEffect(() => {
    if (plonge) return undefined;
    const f = (e) => { if (e.key !== 'Escape' || e.target.closest?.('input, textarea') || document.querySelector('.sa-gros, .sa-retirer')) return; e.stopImmediatePropagation(); onRetour?.(); };
    window.addEventListener('keydown', f, true);
    return () => window.removeEventListener('keydown', f, true);
  }, [plonge, onRetour]);

  const url = code ? joinUrl(code) : null, reste = n - prets;
  return (
    <Cadre>
      <Tableau dansTele={!!chambre && !chambre.etroit}
        T={T} code={code} url={url} fiches={fiches} charge={charge} lv2Mode={lv2Mode} plonge={plonge} erreur={erreur}
        titre={T(tous ? 'setup.roomAllReady' : 'setup.roomJoin')} sousTitre={T(tous ? 'setup.roomStillOpen' : 'setup.roomHow')}
        onRetirer={(r) => {
          const s = useGameStore.getState();
          s.setLobbyTeams(s.lobbyTeams.map((x) => (x.id === r.id ? { ...x, removed: true } : x)));
          removeLobbyTeam(r.id).catch(() => {});
        }}
        coins={(<>
          {!chambre && (
            <div className="sa-coin sa-gauche">
              <button type="button" className="sa-pilule" onClick={onRetour}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg><span>{T('setup.roomBack')}</span></button>
            </div>
          )}
          <div className="sa-coin sa-droite">
            {erreur && !code ? <button type="button" className="sa-pilule" onClick={ouvrir}><span>{T('setup.roomRetry')}</span></button> : <CopierLien T={T} url={url} />}
          </div>
          {code && essaisOuverts() && (
            <div className="sa-essais">
              <span title={T('setup.lobbySimDesc')}>{T('setup.lobbySimTitle')}</span>
              {[1, 2, 3, 4, 5, 6].map((k) => (
                <button key={k} type="button" aria-label={T('setup.lobbySimStudent', { n: k })} onClick={() => window.open(`${url}&token=test-${code}-${k}`, `qm-phone-${k}`, 'width=430,height=880')}>{k}</button>
              ))}
            </div>
          )}
        </>)}
        bas={(
          <button type="button" className={`sa-lancer${demande ? ' sa-sur' : ''}${tous ? ' sa-tous' : ''}`} disabled={!prets} onClick={lancer}>
            <b>{T(demande ? 'setup.roomStartAnyway' : 'setup.roomStart')}</b>
            <small>{demande ? T.plural('setup.roomNotReady', reste) : tous ? T.plural('setup.roomTeams', n) : T.plural('setup.roomReadyOf', prets, { total: n })}</small>
          </button>
        )}
      />
    </Cadre>
  );
}

// Fenêtres d'essai : en développement, ou quand les outils d'édition sont déverrouillés.
function essaisOuverts() {
  if (import.meta.env.DEV) return true;
  try { return localStorage.getItem('quete_tools_unlock') === '1'; } catch { return false; }
}
