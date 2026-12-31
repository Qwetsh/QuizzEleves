/**
 * SelectionCassettes — la console de préparation d'une partie, dans la chambre.
 *
 * À droite la vidéothèque (un thème = une cassette), à gauche la télé et le
 * Curioscope à six fentes (une cassette = une voie du plateau). Les onglets Joueurs
 * et Réglages hébergent les composants Setup existants, dans l'écran de la télé.
 *
 * Ce fichier porte la LOGIQUE (voies, glisser-déposer, lancement, mode en ligne) ;
 * le décor et les cassettes sont dans ../Chambre/, les panneaux dans ./console/.
 * Toujours monté DANS le décor (voir Chambre/Chambre.jsx) :
 * `main` (console du jeu), `live` (composition seule), ou aucun des deux
 * = preview autonome ?cassettes avec des données de démonstration.
 * Voir DESIGN_SELECTION_CASSETTES.md et DESIGN_MODULES.md.
 */
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../../styles/cassettes.css';
import '../../styles/menu.css';
import { useGameStore } from '../../store/gameStore';
import { useAudioStore } from '../../store/audioStore';
import { useUiStore } from '../../store/uiStore';
import { themesToCassetteModel, buildPerimeter, hasardDe, randomThemeSelection, eligibleThemesByDomain } from '../../logic/perimeter';
import { getQuestions } from '../../data/questions';
import { N_VOIES } from '../../logic/mapComposer';
import {
  publishSession, subscribeIntents, fetchIntents,
  fetchLobbyTeams, assignLobbyIndices, clearLobbyResume, writeLobbyResume,
} from '../../logic/sessionConfig';
import { soundCassetteIn, soundCassetteOut } from '../../logic/sounds';
import { OFFLINE } from '../../logic/offline';
import { THEMES } from '../../data/themes';
import { Dans, useChambre } from '../Chambre/Decor';
import Archipel from '../Chambre/Archipel';
import EcranTele from '../Chambre/EcranTele';
import Etagere from '../Chambre/Etagere';
import Magneto from '../Chambre/Magneto';
import VolK7 from '../Chambre/VolK7';
import { K7Tenue, enPlace } from '../Chambre/K7';
import { imageIle } from '../Chambre/images';
import { ilesDe } from '../Chambre/visite';
import { avancerIle } from '../Game/AvancePlateau';
import { prechauffe } from '../Pouvoirs/planches';
import { Picto } from '../Menu/Picto';
import { SurprisePanel, SuggestionTray } from './OnlineComposeExtras';
import { BoutonLancer, LecteurFin } from './console/LecteurFin';
import { FenetreLancement, FenetreSujets } from './console/Fenetres';
import { PanneauJoueurs, PanneauReglages } from './console/Panneaux';
// Easter egg « Nordlys » (escape game) : indice console + cassette secrète.
// Autonome — voir nordlys/NordlysShelf.jsx ; aucun impact sur le flux normal.
// ⚠️ À importer d'ICI et sous ce chemin exact : vite.config.js le remplace par un
// talon vide dans la version hors ligne.
import NordlysShelf, { useNordlysEgg, NordlysVoile } from './nordlys/NordlysShelf';

// --- Données mock (preview ?cassettes ; le mode `live` lit l'arbre réel) -----
const MOCK_DOMAINS = [
  { id: 'div', name: 'DIVERTISSEMENT', color: '#d2622b', ink: '#3a1c0e', emblem: '★', biome: 'Studio & Paillettes', sceneBg: '#f0c9a0' },
  { id: 'spo', name: 'SPORT', color: '#16998c', ink: '#06302c', emblem: '◈', biome: 'Stade Olympique', sceneBg: '#a8ddd5' },
  { id: 'sci', name: 'SCIENCES', color: '#5566b5', ink: '#1b2350', emblem: '✦', biome: 'Labo Cosmos', sceneBg: '#c3c9ee' },
  { id: 'sco', name: 'SCOLAIRE', color: '#4f7a4a', ink: '#16301a', emblem: '✎', biome: 'Cour de Récré', sceneBg: '#b8d3b2' },
  { id: 'imp', name: 'IMPORTS', color: '#b83a55', ink: '#3e0e1a', emblem: '☆', biome: 'Marché aux Puces', sceneBg: '#edb9c4' },
];

const MOCK_GROUPS = [
  { domain: 'div', items: [
    { id: 'div_int', label: 'Divertissement', type: 'integrale', sub: ['Séries', 'Cinéma', 'Musique', 'Télé-réalité'] },
    { id: 'div_series', label: 'Séries', type: 'theme' },
    { id: 'div_cine', label: 'Cinéma', type: 'theme' },
    { id: 'div_music', label: 'Musique', type: 'theme' },
    { id: 'div_jv', label: 'Jeux Vidéo', type: 'theme' },
  ] },
  { domain: 'spo', items: [
    { id: 'spo_int', label: 'Sport', type: 'integrale', sub: ['Football', 'Tennis', 'J.O.', 'Cyclisme'] },
    { id: 'spo_foot', label: 'Football', type: 'theme' },
    { id: 'spo_tennis', label: 'Tennis', type: 'theme' },
    { id: 'spo_jo', label: 'Jeux Olympiques', type: 'theme' },
  ] },
  { domain: 'sci', items: [
    { id: 'sci_int', label: 'Sciences', type: 'integrale', sub: ['Maths', 'Physique', 'SVT', 'Espace'] },
    { id: 'sci_espace', label: 'Espace', type: 'theme' },
    { id: 'sci_corps', label: 'Corps Humain', type: 'theme' },
    { id: 'sci_nat', label: 'Animaux', type: 'theme' },
  ] },
  { domain: 'sco', items: [
    { id: 'sco_prog', label: 'Programme', type: 'cartouche', sub: ['Français', 'Maths', 'Hist-Géo', 'SVT', 'Anglais'] },
    { id: 'sco_rev', label: 'Spécial Brevet', type: 'cartouche', sub: ['Brevet', 'Contrôle'] },
  ] },
  { domain: 'imp', items: [
    { id: 'imp_friends', label: 'Friends', type: 'import' },
    { id: 'imp_sw', label: 'Star Wars', type: 'import' },
    { id: 'imp_kpop', label: 'K-Pop', type: 'import' },
    { id: 'imp_pkmn', label: 'Pokémon', type: 'import' },
  ] },
];

// Onglets de la console.
const CONSOLE_TABS = [
  { id: 'themes', label: 'Thèmes', picto: 'k7' },
  { id: 'mode', label: 'Joueurs', picto: 'ppl' },
  { id: 'reglages', label: 'Réglages', picto: 'regl' },
];

const chargeSalle = () => import('../Attente/SalleAttente');
const SalleAttente = lazy(chargeSalle);
const chargeVisite = () => import('../Chambre/Explorer');
const Explorer = lazy(chargeVisite);

const TOOLS_UNLOCK_KEY = 'quete_tools_unlock';
const TOOLS_CODE = '54150';

// Rappel du mode en cours. Le CHOIX se fait dans le menu de la télé (Chambre/MenuTele).
// `companion` reste défini pour la rétrocompat (saves / bascule interne).
const NOM_MODE = {
  tbi: 'Écran tactile',
  companion: 'Téléphones et écran',
  manette: 'Écran + téléphones',
  online: 'En ligne',
  solo: 'Solo',
};

// Niveaux scolaires proposés au lancement (un par classe, choisis dans le menu
// de lancement — plus dans le header). Le Lycée est présent même sans contenu :
// le menu marque « 0 question » et désactive le lancement le cas échéant.
const LYCEE_LEVELS = ['2nde', '1ere', 'terminale'];
const SCHOOL_LEVELS = [
  { id: '6e', label: '6e' },
  { id: '5e', label: '5e' },
  { id: '4e', label: '4e' },
  { id: '3e', label: '3e' },
  { id: 'lycee', label: 'Lycée' },
];
// Valeur `level` (tableau à plat) passée à getQuestions/buildPerimeter pour un
// ou plusieurs id de niveau ('lycee' se déplie en ses 3 niveaux).
const levelArg = (ids) => {
  const arr = Array.isArray(ids) ? ids : [ids];
  return arr.flatMap((id) => (id === 'lycee' ? LYCEE_LEVELS : [id]));
};

// Modèle actif (mock en preview ?cassettes, arbre réel en mode live). Un seul
// écran SelectionCassettes est monté à la fois → variable de module sûre.
let ACTIVE = { DOMAINS: MOCK_DOMAINS, GROUPS: MOCK_GROUPS };

// --- Helpers (lisent le modèle actif) ---------------------------------------
const domainById = (id) => ACTIVE.DOMAINS.find((d) => d.id === id);
const themeById = (id) => {
  for (const g of ACTIVE.GROUPS) {
    const it = g.items.find((x) => x.id === id);
    if (it) return { domain: g.domain, ...it };
  }
  return null;
};

// Cassette à dessiner pour une carte de l'étagère (voir Chambre/K7.jsx).
const k7De = (it, rayon) => ({ id: it.id, label: it.label, rayon, tout: !it.depth && !!it.sub?.length });
const k7Voie = (v) => {
  const t = themeById(v.themeId);
  return t ? k7De(t, t.domain) : { id: v.themeId, label: v.label, rayon: v.domain, tout: false };
};
// « Explorer » : les thèmes dont le continent 3D n'existe pas encore.
const sansIle = (it) => (ilesDe(it).length ? null : 'Bientôt');
const INVITE_EXPLORER = ['Explorer', 'Choisis une cassette : on entre dans son continent'];
const rectSimple = (r) => ({ left: r.left, top: r.top, width: r.width, height: r.height });

// Les cassettes restent dans le Curioscope quand on passe par l'accueil ou qu'une
// partie se termine (le temps de la visite ; en ligne, c'est le store qui s'en charge).
const memoire = { slots: [], rayon: null };
export const cassettesEnPlace = () => memoire.slots;

// Devant la télé, on aperçoit le bord du rayon Scolaire : on y pose les titres.
export function EtagereAuRepos() {
  useGameStore((s) => s.questionsVersion); // les thèmes arrivent de la base après le premier affichage
  const { DOMAINS, GROUPS } = themesToCassetteModel();
  const items = GROUPS.find((g) => g.domain === 'scolaire')?.items;
  if (!items?.length) return null;
  const domaines = DOMAINS.map((d) => ({ ...d, label: THEMES[d.id]?.name || d.name }));
  return <Etagere domaines={domaines} rayon="scolaire" items={items} k7De={(it) => k7De(it, 'scolaire')} parties={new Set()} />;
}

export default function SelectionCassettes({ voies = 6, live = false, main = false, quitte = false }) {
  const liveData = live || main; // `main` (console de setup) implique les données réelles
  // Source de données : arbre réel (live/main) ou mocks (preview ?cassettes).
  const model = liveData ? themesToCassetteModel() : { DOMAINS: MOCK_DOMAINS, GROUPS: MOCK_GROUPS };
  ACTIVE = model;
  const { DOMAINS, GROUPS } = model;
  const { etat, etroit, plonge, gresiller, plonger } = useChambre();
  // Actions store (toujours appelées ; utilisées seulement en live/main).
  const startGameFromPerimeter = useGameStore((s) => s.startGameFromPerimeter);
  const setPhase = useGameStore((s) => s.setPhase);
  const useBrevet = useGameStore((s) => s.useBrevet);
  // Niveaux scolaires choisis au lancement — MULTI-sélection (ex. 6e + 5e).
  // En ligne : restaurés depuis onlineCompose (aller-retour lobby ↔ console).
  const [levels, setLevels] = useState(() => {
    const st = useGameStore.getState();
    return (main && st.connectionMode === 'online') ? st.onlineCompose.levels : ['6e', '5e', '4e', '3e'];
  });
  const toggleLevel = (id) => setLevels((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const [showLaunch, setShowLaunch] = useState(false); // fenêtre de lancement (niveaux + classe)
  // Onglet initial selon l'intention d'accueil (Réglages s'ouvre directement).
  const [tab, setTab] = useState(() => (useGameStore.getState().homeIntent === 'settings' ? 'reglages' : 'themes'));
  const [reglSub, setReglSub] = useState('extensions'); // sous-onglet actif de Réglages
  // Accès aux outils/éditeurs hors dev : triple-clic sur le logo de la console + code.
  const [toolsUnlocked, setToolsUnlocked] = useState(() => {
    try { return localStorage.getItem(TOOLS_UNLOCK_KEY) === '1'; } catch { return false; }
  });
  const logoClicks = useRef({ n: 0, t: 0 });
  const showTools = import.meta.env.DEV || toolsUnlocked;
  const toolsAvailable = showTools && !OFFLINE; // éditeurs = écritures Supabase
  const handleLogoClick = () => {
    const now = Date.now();
    const c = logoClicks.current;
    if (now - c.t > 700) c.n = 0;
    c.t = now; c.n += 1;
    if (c.n < 3) return;
    c.n = 0;
    if (toolsUnlocked) return;
    const code = window.prompt('Code de déverrouillage des outils :');
    if (code == null) return;
    if (code.trim() === TOOLS_CODE) {
      try { localStorage.setItem(TOOLS_UNLOCK_KEY, '1'); } catch { /* quota */ }
      setToolsUnlocked(true);
      setTab('reglages'); setReglSub('outils');
    } else {
      window.alert('Code incorrect.');
    }
  };
  const englishMode = useGameStore((s) => s.englishMode);
  const setEnglishMode = useGameStore((s) => s.setEnglishMode);
  const audioMuted = useAudioStore((s) => s.muted);
  const toggleAudioMuted = useAudioStore((s) => s.toggleMuted);
  const classLabel = useGameStore((s) => s.classLabel);
  const setClassLabel = useGameStore((s) => s.setClassLabel);
  const connectionMode = useGameStore((s) => s.connectionMode);
  // Manette téléphone : choisi sur la page d'accueil (avec le mode de jeu).
  const phoneController = useGameStore((s) => s.phoneController);
  // Intention d'ouverture depuis l'accueil : 'play' (composer + lancer),
  // 'browse' (thèmes seulement), 'explore' (une cassette ouvre son continent en 3D),
  // 'settings' (réglages seulement).
  const homeIntent = useGameStore((s) => s.homeIntent);
  const explorer = main && homeIntent === 'explore';
  useEffect(() => { if (explorer) chargeVisite().catch(() => {}); }, [explorer]);
  const soloConfig = useGameStore((s) => s.soloConfig);
  const phoneMode = connectionMode === 'phone';
  useEffect(() => { if (main && phoneMode) chargeSalle().catch(() => {}); }, [main, phoneMode]); // prête avant qu'on y entre
  // En ligne : la console est ouverte DEPUIS le lobby (bouton THÈMES) et y retourne.
  const onlineMode = main && connectionMode === 'online';
  // Easter egg Nordlys : indice console au montage + window.lecteur (cet écran
  // seulement) ; `unlocked` fait apparaître le rayon secret en bas du bac.
  const nordlys = useNordlysEgg();

  // Composition : en ligne, restaurée depuis le store (aller-retour lobby ↔
  // console sans perdre les cassettes insérées) ; sinon state local pur.
  const [slots, setSlots] = useState(() => {
    if (explorer) return []; // la composition d'une partie reste en mémoire, à part
    if (onlineMode) return useGameStore.getState().onlineCompose.slots || [];
    return main ? memoire.slots.map((v) => (v && themeById(v.themeId) ? v : null)) : [];
  });
  // --- Choix des thèmes PARTAGÉ (jeu en ligne) : mode composer/surprise,
  // suggestions des joueurs, exclusions du tirage aléatoire. Gate `onlineMode`. ---
  const startOnlineGame = useGameStore((s) => s.startOnlineGame);
  const setLobbyTeams = useGameStore((s) => s.setLobbyTeams);
  const sessionCode = useGameStore((s) => s.sessionCode);
  const lobbyTeams = useGameStore((s) => s.lobbyTeams);
  const [garde] = useState(() => useGameStore.getState().onlineCompose); // laissé à la visite précédente
  const [composeMode, setComposeMode] = useState(onlineMode ? garde.mode : 'composer'); // 'composer' | 'surprise'
  const [suggestions, setSuggestions] = useState([]);         // [{uid, themeId, label, token}]
  const [excluded, setExcluded] = useState(() => new Set(garde.excluded));  // clés de thème bannies (surprise)
  const [surpriseCount, setSurpriseCount] = useState(garde.count);      // nb de voies tirées
  // --- Affichage ---
  // On ouvre sur le rayon Scolaire : c'est lui qu'on voit arriver dans le film.
  const [rayonChoisi, setRayon] = useState(() => (main && memoire.rayon) || 'scolaire');
  const rayon = DOMAINS.some((d) => d.id === rayonChoisi) ? rayonChoisi : DOMAINS[0]?.id;
  const [tiroir, setTiroir] = useState(null); // thème dont on regarde les cassettes rangées avec lui
  const [prise, setPrise] = useState(null);     // cassette tenue : { id, k7 }
  const [visee, setVisee] = useState(-1);       // voie sous le doigt
  const [vols, setVols] = useState([]);         // cassettes en vol (voir Chambre/VolK7.jsx)
  const [neuve, setNeuve] = useState(null);     // voie dont l'île s'affiche en grand
  const [posee, setPosee] = useState(null);     // dernière voie posée (petit choc dans la fente)
  const [sujetsDe, setSujetsDe] = useState(-1); // voie dont on choisit les thèmes
  const [message, setMessage] = useState({ texte: '', on: false });
  const [launching, setLaunching] = useState(false);

  // Copie toujours fraîche des voies, lue par les gestes (deux cassettes lâchées
  // coup sur coup ne doivent jamais viser la même voie).
  const slotsRef = useRef(slots);
  const poser = (next) => { slotsRef.current = next; setSlots(next); if (main && !onlineMode && !explorer) memoire.slots = next; };
  useEffect(() => { if (main) memoire.rayon = rayon; }, [main, rayon]);
  const timers = useRef({});
  const voiesCount = Math.max(3, Math.min(6, voies || 6));
  useEffect(() => { const t = timers.current; return () => Object.values(t).forEach(clearTimeout); }, []);

  // Hôte en ligne : collecte les suggestions de cassettes déposées par les
  // joueurs (« pourquoi pas celle-là ? ») via des intents `suggestCassette`.
  useEffect(() => {
    if (!onlineMode || !sessionCode) return undefined;
    const seen = new Set();
    const add = (row) => {
      if (!row || row.type !== 'suggestCassette') return;
      const p = row.payload || {};
      const uid = p.uid || String(row.id);
      if (seen.has(uid)) return;
      seen.add(uid);
      setSuggestions((cur) => (cur.some((s) => s.uid === uid) ? cur : [...cur, { uid, themeId: p.themeId, label: p.label, token: row.token }]));
    };
    fetchIntents(sessionCode).then((rows) => rows.forEach(add)).catch(() => {});
    const unsub = subscribeIntents(sessionCode, add);
    return unsub;
  }, [onlineMode, sessionCode]);

  // ---------- voies ----------
  const makeVoie = (t) => {
    const dom = domainById(t.domain);
    return {
      uid: `${t.id}_${Math.random().toString(36).slice(2, 7)}`,
      themeId: t.id, label: t.label, type: t.type, domain: t.domain, depth: t.depth ?? 0,
      domainName: dom.name, color: t.type === 'integrale' ? '#e2b43a' : dom.color, ink: dom.ink,
      subs: (t.sub || []).map((s) => (typeof s === 'string'
        ? { label: s, subjectKey: null, excluded: false }
        : { label: s.label, subjectKey: s.key ?? null, excluded: false })),
    };
  };
  const firstEmpty = () => {
    for (let i = 0; i < voiesCount; i++) { if (!slotsRef.current[i]) return i; }
    return -1;
  };
  const annoncer = (texte) => {
    setMessage({ texte, on: true });
    clearTimeout(timers.current.message);
    timers.current.message = setTimeout(() => setMessage((m) => ({ ...m, on: false })), 2600);
  };
  const annoncerPlein = () => annoncer(`Les ${voiesCount} fentes sont prises. Touche une cassette du Curioscope pour l’éjecter.`);

  const finVol = useCallback((vol) => {
    setVols((cur) => cur.filter((x) => x.cle !== vol.cle));
    if (vol.genre !== 'in') return;
    soundCassetteIn();
    const v = slotsRef.current[vol.slot];
    if (!v || v.themeId !== vol.k7.id) return; // éjectée entre-temps
    setPosee(v.uid); setNeuve(v.uid);
    gresiller(480);
    clearTimeout(timers.current.neuve);
    timers.current.neuve = setTimeout(() => setNeuve(null), 1600);
    if (!explorer) return;
    avancerIle(ilesDe(themeById(v.themeId))[0].modele, true);
    clearTimeout(timers.current.visite);
    timers.current.visite = setTimeout(() => partir.current(v), 1000); // le temps de voir son île
  }, [gresiller, explorer]);
  const envoler = (vol) => setVols((cur) => [...cur, { ...vol, cle: `${vol.genre}_${vol.k7.id}_${Math.random().toString(36).slice(2, 7)}` }]);

  // « Explorer » : la cassette en place, on plonge dans son continent. Au retour, elle ressort toute seule.
  const visite = useUiStore((s) => s.visite);
  const setVisite = useUiStore((s) => s.setVisite);
  const partir = useRef(() => {});
  partir.current = (v) => {
    if (quitte || !slotsRef.current.some((x) => x?.uid === v.uid)) return; // éjectée, ou reparti à l'accueil
    plonger(() => setVisite(ilesDe(themeById(v.themeId))));
  };
  const revenir = () => {
    const i = slotsRef.current.findIndex(Boolean);
    setVisite(null);
    if (i >= 0) eject(i, 350);
  };

  // Insère le thème `id` dans la voie `idx`, en partant de `de` (rectangle écran).
  const inserer = (id, idx, de) => {
    const t = themeById(id);
    // Anti-doublon : un thème déjà dans le Curioscope ne peut pas l'être une 2e fois
    // (garde ici = couvre toucher ET glisser, quel que soit le chemin d'entrée).
    if (!t || slotsRef.current[idx] || slotsRef.current.some((v) => v && v.themeId === id)) return;
    if (explorer && slotsRef.current.some(Boolean)) return; // une seule cassette à la fois
    const next = slotsRef.current.slice();
    next[idx] = makeVoie(t);
    poser(next);
    new Image().src = imageIle(id); // l'île est prête quand la cassette arrive
    if (de) envoler({ genre: 'in', slot: idx, k7: k7De(t, t.domain), de });
  };

  const depart = (i) => {
    const r = document.querySelector(`[data-slot="${i}"]`)?.getBoundingClientRect();
    return r ? rectSimple(r) : null;
  };
  const eject = (i, delai = 0) => {
    const v = slotsRef.current[i];
    if (!v || vols.some((x) => x.genre === 'in' && x.slot === i)) return;
    const de = depart(i);
    const next = slotsRef.current.slice();
    next[i] = null;
    poser(next);
    if (de) envoler({ genre: 'out', slot: i, k7: k7Voie(v), de, delai });
    setTimeout(() => { soundCassetteOut(); gresiller(200); }, delai);
  };
  const reset = () => slotsRef.current.map((v, i) => (v ? i : -1)).filter((i) => i >= 0).forEach((i, n) => eject(i, n * 70));

  // Enlève / remet un thème d'une cassette large (il en reste toujours au moins un).
  const toggleSub = (i, si) => {
    const v = slotsRef.current[i];
    if (!v) return;
    const subs = v.subs.map((s, idx) => (idx === si ? { ...s, excluded: !s.excluded } : s));
    if (subs.every((s) => s.excluded)) { annoncer('Garde au moins un thème dans la cassette.'); return; }
    const next = slotsRef.current.slice();
    next[i] = { ...v, subs };
    poser(next);
  };

  // ---------- gestes : toucher insère dans la 1re voie libre, glisser choisit la voie ----------
  const geste = useRef(null);      // { id, k7, pid, x, y, rect, actif, pos }
  const mainRef = useRef(null);    // cassette tenue (déplacée sans re-rendu)
  const sansClic = useRef(0);      // ignore le clic que le navigateur émet après un glisser

  const voieSous = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const v = el?.closest?.('[data-slot]');
    if (v && !slotsRef.current[+v.dataset.slot]) return +v.dataset.slot;
    return el?.closest?.('[data-dropzone="machine"]') ? firstEmpty() : -1;
  };
  const placerPrise = () => {
    const p = geste.current?.pos;
    if (p && mainRef.current) mainRef.current.style.transform = enPlace(p.width, p.left + p.width / 2, p.top + p.width * 0.28, 1.04, 0, -3);
  };
  const gestes = useRef({});
  gestes.current = {
    pointermove: (e) => {
      const g = geste.current;
      if (!g || e.pointerId !== g.pid) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.actif) {
        if (Math.hypot(dx, dy) < 9) return;
        // Petit écran, au doigt : un geste vertical fait défiler les cassettes.
        if (etroit && e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) { geste.current = null; return; }
        g.actif = true;
        setPrise({ id: g.id, k7: g.k7 });
      }
      // Tenue par le bas : la voie visée reste visible au-dessus de la main.
      g.pos = { left: g.rect.left + dx, top: g.rect.top + dy - g.rect.height * 0.34, width: g.rect.width, height: g.rect.height, rot: -3 };
      placerPrise();
      setVisee(voieSous(e.clientX, e.clientY));
    },
    pointerup: (e) => {
      const g = geste.current;
      if (!g || e.pointerId !== g.pid) return;
      geste.current = null;
      if (!g.actif) return; // simple toucher → onClick
      sansClic.current = Date.now() + 400;
      setPrise(null); setVisee(-1);
      const i = voieSous(e.clientX, e.clientY);
      if (i >= 0) { inserer(g.id, i, g.pos); return; }
      envoler({ genre: 'retour', k7: g.k7, de: g.pos, vers: g.rect });
      if (firstEmpty() < 0) annoncerPlein();
    },
    // Le navigateur a repris le geste (défilement du bac sur téléphone).
    pointercancel: (e) => {
      const g = geste.current;
      if (!g || e.pointerId !== g.pid) return;
      geste.current = null; setPrise(null); setVisee(-1);
    },
  };
  useEffect(() => {
    const relais = (e) => gestes.current[e.type](e);
    const types = ['pointermove', 'pointerup', 'pointercancel'];
    types.forEach((t) => window.addEventListener(t, relais));
    return () => types.forEach((t) => window.removeEventListener(t, relais));
  }, []);

  // Pendant un glisser au doigt, l'étagère ne défile pas.
  useEffect(() => {
    const f = (e) => { if (geste.current?.actif && e.cancelable) e.preventDefault(); };
    window.addEventListener('touchmove', f, { passive: false });
    return () => window.removeEventListener('touchmove', f);
  }, []);

  const prendre = (it, e) => {
    if (e.button || geste.current) return;
    if (explorer) avancerIle(ilesDe(it)[0].modele);
    geste.current = { id: it.id, k7: k7De(it, rayon), pid: e.pointerId, x: e.clientX, y: e.clientY, rect: rectSimple(e.currentTarget.getBoundingClientRect()) };
  };
  const toucher = (it, e) => {
    if (Date.now() < sansClic.current) return;
    const i = firstEmpty();
    if (i < 0) annoncerPlein(); else inserer(it.id, i, rectSimple(e.currentTarget.getBoundingClientRect()));
  };

  const loaded = slots.filter(Boolean);
  // Une cassette posée : l'écran suivant (choix des pouvoirs) se charge déjà.
  const pose = loaded.length > 0;
  useEffect(() => { if (main && pose && !explorer) prechauffe(); }, [main, pose, explorer]);
  const hasScolaire = loaded.some((v) => v.domain === 'scolaire'); // cycle utile seulement si scolaire chargé

  // Sélection courante → format buildPerimeter (thème + sous-thèmes exclus).
  const selectionOf = (list) => list.map((v) => ({
    themeKey: v.themeId,
    excludedSubjectKeys: (v.subs || []).filter((s) => s.excluded).map((s) => s.subjectKey).filter(Boolean),
  }));
  // Même graine tant qu'on reste dans la chambre : les îles préparées d'avance sont celles du plateau.
  const [graine] = useState(Math.random);
  const nbVoies = useGameStore((s) => (s.boardParams?.nbSections || 3) * N_VOIES);
  const perimeterFor = (levelIds, list = loaded) => {
    const level = levelArg(levelIds);
    const questions = getQuestions(level, { brevet: useBrevet });
    const hasContent = (k) => !!questions[k]?.length;
    return buildPerimeter(selectionOf(list), { level, hasContent, nbVoies, hasard: hasardDe(graine) });
  };

  // Les îles des thèmes posés se fabriquent d'avance (affichage 3D).
  const setSujetsPoses = useUiStore((s) => s.setSujetsPoses);
  useEffect(() => {
    if (!main || !liveData) return;
    const l = loaded.length && levels.length && !explorer ? perimeterFor(levels).voies || [] : []; const avant = useUiStore.getState().sujetsPoses;
    if (l.join('|') !== avant.join('|')) setSujetsPoses(l);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [main, liveData, slots, useBrevet, levels, nbVoies]);

  // Menu de lancement : nb de voies posables PAR niveau (marqueur « 0 question »,
  // ex. Lycée) + nb pour la sélection courante (bouton « C'EST PARTI »).
  const levelInfo = useMemo(() => {
    if (!showLaunch || !liveData) return { counts: {}, selected: 0 };
    const counts = {};
    for (const lv of SCHOOL_LEVELS) counts[lv.id] = perimeterFor([lv.id]).boardSubjects.length;
    const selected = levels.length ? perimeterFor(levels).boardSubjects.length : 0;
    return { counts, selected };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showLaunch, liveData, slots, useBrevet, levels]);

  // Clic sur LANCER : en preview → flash direct ; en jeu réel → menu de lancement
  // UNIQUEMENT si une matière scolaire est chargée (choix des niveaux + nom de
  // classe). Sans matière scolaire (culture G…), lancement direct sans menu.
  const onLaunchClick = () => {
    // En ligne, mode Surprise : pas de cassette à poser ni de menu scolaire —
    // on tire les thèmes au lancement (tant qu'il reste des thèmes non exclus).
    if (onlineMode && composeMode === 'surprise') { if (surprisePool > 0) doLaunch(); return; }
    if (!loaded.length) return;
    if (!liveData) {
      setLaunching(true);
      clearTimeout(timers.current.launch);
      timers.current.launch = setTimeout(() => setLaunching(false), 1400);
      return;
    }
    if (!hasScolaire) { doLaunch(); return; }
    setShowLaunch(true);
  };

  // En ligne, la console est la DERNIÈRE étape avant la partie : elle assigne les
  // index d'équipes du lobby puis démarre (startOnlineGame). Hors ligne, flux normal.
  const startOnlineNow = async (perimeter) => {
    const code = sessionCode;
    try {
      if (code) {
        const rows = (await fetchLobbyTeams(code)).filter((r) => !r.removed);
        setLobbyTeams(rows);
        const byToken = {};
        rows.forEach((r, i) => { byToken[r.token] = i; });
        await assignLobbyIndices(code, byToken);
      }
    } catch { /* best effort */ }
    if (startOnlineGame(perimeter)) clearLobbyResume(); // la partie a SA save
  };

  // Compose le périmètre pour les niveaux choisis et démarre (contourne FINE_MIX
  // via startGameFromPerimeter). Les voies non scolaires ignorent le niveau.
  const doLaunch = () => {
    let perimeter;
    if (onlineMode && composeMode === 'surprise') {
      const level = levelArg(levels);
      const questions = getQuestions(level, { brevet: useBrevet });
      const hasContent = (k) => !!questions[k]?.length;
      const selection = randomThemeSelection({ count: surpriseCount, excluded: [...excluded], hasContent });
      perimeter = buildPerimeter(selection, { level, hasContent, nbVoies });
    } else {
      if (!loaded.length) return;
      perimeter = perimeterFor(levels);
    }
    if (!perimeter.boardSubjects.length) return;
    setShowLaunch(false);
    // La caméra plonge dans la télé, puis la partie prend tout l'écran.
    plonger(() => (onlineMode ? startOnlineNow(perimeter) : startGameFromPerimeter(perimeter)));
  };

  // DÉMO (dev, données réelles) : insère les 3 premières cassettes du bac, pour
  // tester le flux complet sans gestes.
  const demoLive = () => {
    const picks = GROUPS.filter((g) => g.items[0]).slice(0, 3).map((g) => ({ domain: g.domain, ...g.items[0] }));
    if (picks.length) poser(picks.map(makeVoie));
  };
  const demo = () => {
    const c = makeVoie(themeById('sci_int'));
    c.subs = c.subs.map((s) => (s.label === 'Maths' ? { ...s, excluded: true } : s));
    poser([makeVoie(themeById('div_series')), makeVoie(themeById('spo_int')), c]);
  };

  // ---------- titre ----------
  const voieLabel = (v) => {
    const ex = (v.subs || []).filter((s) => s.excluded).map((s) => s.label);
    if (!ex.length) return v.label;
    return `${v.label} sauf ${ex.length > 2 ? `${ex.length} thèmes` : ex.join(' et ')}`;
  };
  const genTitle = () => {
    const uniq = [...new Set(loaded.map((v) => voieLabel(v)))];
    if (!uniq.length) return null;
    const shown = uniq.slice(0, 3);
    const joined = shown.length === 1 ? shown[0] : `${shown.slice(0, -1).join(', ')} & ${shown[shown.length - 1]}`;
    return `La Quête : ${joined}${uniq.length > 3 ? '…' : ''}`;
  };

  // --- Choix des thèmes partagé (en ligne) : dérivés + actions ---
  // Thèmes éligibles au tirage « Surprise » (à contenu, au niveau choisi), par domaine.
  const surpriseGroups = useMemo(() => {
    if (!onlineMode) return [];
    const level = levelArg(levels);
    const questions = getQuestions(level, { brevet: useBrevet });
    return eligibleThemesByDomain({ hasContent: (k) => !!questions[k]?.length });
  }, [onlineMode, levels, useBrevet]);
  const surprisePool = useMemo(
    () => surpriseGroups.reduce((n, g) => n + g.items.filter((it) => !excluded.has(it.key)).length, 0),
    [surpriseGroups, excluded],
  );
  const teamNameOf = (token) => (lobbyTeams.find((t) => t.token === token)?.name) || 'un joueur';
  // Suggestions à afficher : hors thèmes déjà insérés, dédupliquées par thème.
  const visibleSuggestions = useMemo(() => {
    const inSlots = new Set(loaded.map((v) => v.themeId));
    const seenTheme = new Set();
    return suggestions.filter((s) => {
      if (!s.themeId || inSlots.has(s.themeId) || seenTheme.has(s.themeId)) return false;
      seenTheme.add(s.themeId); return true;
    }).map((s) => ({ ...s, name: teamNameOf(s.token) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestions, slots, lobbyTeams]);
  const takeSuggestion = (s, e) => {
    const i = firstEmpty();
    if (i < 0) { annoncerPlein(); return; }
    inserer(s.themeId, i, rectSimple(e.currentTarget.getBoundingClientRect()));
    setSuggestions((cur) => cur.filter((x) => x.uid !== s.uid));
  };
  const dismissSuggestion = (uid) => setSuggestions((cur) => cur.filter((x) => x.uid !== uid));
  const toggleExcluded = (key) => setExcluded((cur) => { const n = new Set(cur); if (n.has(key)) n.delete(key); else n.add(key); return n; });

  // Tout ce que l'hôte prépare est retenu au fur et à mesure : on le retrouve en
  // revenant du salon, et après un rechargement de la page (« Lobby CODE » au menu).
  useEffect(() => {
    if (!onlineMode || !sessionCode || quitte) return;
    useGameStore.getState().setOnlineCompose({ slots, levels, mode: composeMode, excluded: [...excluded], count: surpriseCount });
    writeLobbyResume({ code: sessionCode, compose: useGameStore.getState().onlineCompose });
  }, [onlineMode, sessionCode, quitte, slots, levels, composeMode, excluded, surpriseCount]);

  // Diffusion de l'état « compose » aux clients (voies choisies, mode, exclusions)
  // sur la MÊME ligne de session que le lobby/jeu — pas de phase:'game' ni de `v`,
  // donc OnlineClient reste sur l'écran de thèmes (pas en jeu).
  useEffect(() => {
    if (!onlineMode || !sessionCode || quitte) return undefined; // de retour au salon : c'est lui qui diffuse
    // `uid`, `themeId`, `domain` et `fente` : l'invité revoit les mêmes cassettes, au même endroit.
    const voies = slots.flatMap((v, fente) => (v ? [{ uid: v.uid, themeId: v.themeId, domain: v.domain, fente, label: voieLabel(v), color: v.color }] : []));
    const excludedList = surpriseGroups.flatMap((g) => g.items).filter((it) => excluded.has(it.key)).map((it) => ({ key: it.key, name: it.name }));
    const payload = {
      status: 'compose',
      compose: { mode: composeMode, voies, excluded: excludedList, count: surpriseCount },
      lv2Mode: useGameStore.getState().lv2Mode, englishMode, publishedAt: Date.now(),
    };
    const t = setTimeout(() => { publishSession(sessionCode, payload).catch(() => {}); }, 180);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlineMode, sessionCode, quitte, composeMode, slots, excluded, surpriseCount, englishMode, surpriseGroups]);

  // ---------- vues dérivées ----------
  const title = explorer ? null : genTitle();
  const auHasard = onlineMode && composeMode === 'surprise';
  // Lancement possible : ≥1 voie posée (composer), ou ≥1 thème non exclu dans le
  // tirage (surprise en ligne).
  const launchOn = auHasard ? surprisePool > 0 : loaded.length > 0;
  // LANCER : caché en mode téléphone (le lobby lance) et hors intention « play »
  // (exploration des thèmes / réglages seuls).
  const peutLancer = !(main && (phoneMode || homeIntent !== 'play'));
  const boutonLancer = peutLancer ? <BoutonLancer actif={launchOn} onClick={onLaunchClick} /> : null;

  const modeId = connectionMode === 'online' ? 'online' : phoneMode ? (phoneController ? 'manette' : 'companion') : soloConfig ? 'solo' : 'tbi';
  // En partant, les panneaux se ferment : on revoit la chambre pendant que la caméra revient.
  const vue = (!main || tab === 'themes' || quitte) ? (auHasard && !quitte ? 'tirage' : 'themes') : tab;
  const salle = vue === 'mode' && phoneMode; // téléphones : la salle d'attente (dans la télé, elle aussi)

  // Absentes de l'étagère : insérées, tenue en main, ou en train d'y revenir.
  const parties = new Set([
    ...loaded.map((v) => v.themeId), ...(prise ? [prise.id] : []),
    ...vols.filter((x) => x.genre !== 'in').map((x) => x.k7.id),
  ]);
  // Noms de rayon tels qu'écrits en base (le modèle les fournit en majuscules).
  const domaines = DOMAINS.map((d) => ({ ...d, label: THEMES[d.id]?.name || d.name.charAt(0) + d.name.slice(1).toLowerCase() }));
  const items = GROUPS.find((g) => g.domain === rayon)?.items || [];
  const enVol = (i) => vols.some((x) => x.genre === 'in' && x.slot === i);

  // La touche orange du Curioscope. Avec les téléphones, la partie démarre depuis
  // l'onglet Joueurs (lobby) : elle y mène.
  const touche = peutLancer ? { label: 'Lancer', actif: launchOn && !vols.length, onClick: onLaunchClick }
    : main && phoneMode && homeIntent === 'play' ? { label: 'Joueurs', actif: true, onClick: () => setTab('mode') } : null;

  // Échap : ferme le tiroir, puis le panneau, puis revient à l'accueil.
  const sortir = () => setPhase(onlineMode ? 'onlineLobby' : 'home');
  const fenetreOuverte = showLaunch || sujetsDe >= 0;
  const echap = useRef(() => {});
  echap.current = () => {
    if (fenetreOuverte || quitte || plonge || visite || !main) return; // les fenêtres gèrent leur propre Échap
    if (vue === 'themes' && tiroir) setTiroir(null);
    else if (tab !== 'themes' && homeIntent !== 'settings') setTab('themes');
    else sortir();
  };
  useEffect(() => {
    const f = (e) => { if (e.key === 'Escape' && !e.target.closest?.('input, textarea')) echap.current(); };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  // Réglages ouverts depuis le menu : tout est dans l'écran, retour, son et langue compris.
  const reglagesSeuls = main && homeIntent === 'settings' && !etroit;
  const sonEtLangue = (<>
    <button type="button" onClick={toggleAudioMuted} title={audioMuted ? 'Rétablir le son' : 'Couper le son'} aria-label={audioMuted ? 'Rétablir le son' : 'Couper le son'}>
      <Picto n={audioMuted ? 'mute' : 'son'} />
    </button>
    <button type="button" onClick={() => setEnglishMode(!englishMode)} title="Langue des questions" aria-label={`Langue des questions : ${englishMode ? 'anglais' : 'français'}`}>
      <b>{englishMode ? 'EN' : 'FR'}</b>
    </button>
  </>);
  const barre = etat !== 'aller' && !quitte && !plonge && !reglagesSeuls && (
    <nav className="ch-barre">
      {/* Retour : page d'accueil, ou LOBBY quand la console est ouverte depuis
          le lobby en ligne (bouton THÈMES). */}
      {main && (
        <button type="button" onClick={sortir}>
          <Picto n={onlineMode ? 'back' : 'home'} /><span>{onlineMode ? 'Lobby' : 'Accueil'}</span>
        </button>
      )}
      {live && !main && <button type="button" onClick={() => setPhase('setup')}><Picto n="back" /><span>Retour</span></button>}
      {!liveData && <button type="button" onClick={demo}><span>Scénario démo</span></button>}
      {main && homeIntent === 'play' && CONSOLE_TABS.filter((tb) => !onlineMode || tb.id !== 'mode').map((tb) => ( // en ligne : les joueurs vivent dans le LOBBY
        <button key={tb.id} type="button" aria-pressed={tab === tb.id} aria-label={tb.label} onClick={() => setTab(tb.id)}>
          <Picto n={tb.picto} /><span>{tb.label}</span>
        </button>
      ))}
      {/* Bascule composer / tirage au hasard (jeu en ligne). */}
      {onlineMode && homeIntent === 'play' && tab === 'themes' && [['composer', 'k7', 'Composer'], ['surprise', 'de', 'Au hasard']].map(([id, picto, mot]) => (
        <button key={id} type="button" className="ch-bascule" aria-pressed={composeMode === id} aria-label={mot} onClick={() => setComposeMode(id)}>
          <Picto n={picto} /><span>{mot}</span>
        </button>
      ))}
      {vue === 'themes' && loaded.length > 1 && (
        <button type="button" onClick={reset} aria-label="Tout éjecter"><Picto n="ej" /><span>Tout éjecter</span></button>
      )}
      {/* Idées des joueurs (hôte en ligne, mode composer). */}
      {onlineMode && composeMode === 'composer' && tab === 'themes' && (
        <SuggestionTray suggestions={visibleSuggestions} onTake={takeSuggestion} onDismiss={dismissSuggestion} />
      )}
      {import.meta.env.DEV && main && homeIntent === 'play' && (
        <button type="button" className="ch-dev" onClick={demoLive} title="DEV : insère 3 cassettes (test sans glisser)"><span>Démo</span></button>
      )}
      {main && sonEtLangue}
      {vue !== 'themes' && (
        <span className="ch-mode" onClick={handleLogoClick}>{homeIntent === 'play' ? NOM_MODE[modeId] : 'Curioscope'}</span>
      )}
    </nav>
  );

  const etagere = (
    <Etagere domaines={domaines} rayon={rayon} setRayon={setRayon} tiroir={tiroir} setTiroir={setTiroir} items={items} k7De={(it) => k7De(it, rayon)}
      marque={explorer ? sansIle : undefined} parties={parties} etroit={etroit} onPrendre={prendre} onToucher={toucher}>
      <NordlysShelf unlocked={nordlys.unlocked} />
    </Etagere>
  );

  return (
    <>
      {/* La voile (easter egg Nordlys) : à laisser telle quelle, elle se lit au F12. */}
      <NordlysVoile />

      {/* ============ LA CHAMBRE : télé, Curioscope, étagère ============ */}
      {etat !== 'devant' && (
        <Dans lieu="ecran"><Archipel voies={slots.filter((v, i) => v && !enVol(i))} neuve={neuve} titre={title} invite={explorer ? INVITE_EXPLORER : undefined} /></Dans>
      )}
      <Dans lieu="magneto">
        <Magneto slots={slots} enVol={enVol} visee={visee} posee={posee} action={quitte ? null : touche}
          onEjecter={eject} onSujets={setSujetsDe} onMarque={handleLogoClick} />
      </Dans>
      {!etroit && (
        <Dans lieu="mur">
          {(etat === 'cassettes' || rayon === 'scolaire') && etagere}
          {/* Rayon secret Nordlys (easter egg), posé sur l'oreiller — rien tant que la
              cassette n'a pas été « insérée » via la console du navigateur. */}
          <div className="ch-secret"><NordlysShelf unlocked={nordlys.unlocked} /></div>
        </Dans>
      )}

      {/* ============ DANS LA TÉLÉ : panneaux et fenêtres (la caméra s'approche) ============ */}
      {vue !== 'themes' && !salle && !plonge && (
          <EcranTele barre={!reglagesSeuls} entete={reglagesSeuls ? { titre: 'Réglages', onTitre: handleLogoClick, onRetour: sortir, outils: <div className="tv-outils">{sonEtLangue}</div> } : null}>
            {/* Tirage au hasard (en ligne) */}
            {vue === 'tirage' && (
              <SurprisePanel groups={surpriseGroups} excluded={excluded} onToggle={toggleExcluded}
                count={surpriseCount} setCount={setSurpriseCount} poolCount={surprisePool} />
            )}
            {vue === 'mode' && <PanneauJoueurs />}
            {vue === 'reglages' && <PanneauReglages rubrique={reglSub} setRubrique={setReglSub} outils={toolsAvailable} />}
            {boutonLancer && (
              <LecteurFin titre={vue === 'tirage' ? 'La Quête surprise' : (title || 'Aucune cassette pour l’instant')}
                compte={vue === 'tirage' ? `${surpriseCount} voies au hasard` : `${loaded.length} voie${loaded.length > 1 ? 's' : ''} sur ${voiesCount}`}>
                {boutonLancer}
              </LecteurFin>
            )}
          </EcranTele>
      )}
      {sujetsDe >= 0 && slots[sujetsDe] && (
        <EcranTele fenetre><FenetreSujets voie={slots[sujetsDe]} onBasculer={(si) => toggleSub(sujetsDe, si)} onFermer={() => setSujetsDe(-1)} /></EcranTele>
      )}
      {showLaunch && !plonge && (
        <EcranTele fenetre>
          <FenetreLancement titre={title} niveaux={SCHOOL_LEVELS} choisis={levels} onNiveau={toggleLevel} info={levelInfo}
            classe={classLabel || ''} setClasse={setClassLabel} onLancer={doLaunch} onFermer={() => setShowLaunch(false)} />
        </EcranTele>
      )}
      {/* Preview seulement : il n'y a pas de plateau à ouvrir. */}
      {launching && <EcranTele fenetre><div className="cu-voile"><div className="rg-caisse rg-fenetre rg rg-depart"><p className="rg-lcd rg-lcd--texte">C'est parti !</p></div></div></EcranTele>}

      {/* ============ PAR-DESSUS : cassettes (petit écran), barre, messages ============ */}
      <Dans lieu="dessus">
        {etroit && etat === 'cassettes' && vue === 'themes' && !quitte && !plonge && etagere}
        {!fenetreOuverte && barre}
        <div className={`ch-mot ${message.on ? 'ch-mot--la' : ''}`} role="status">{message.texte}</div>
      </Dans>

      {salle && (
        <Suspense fallback={null}>
          <SalleAttente getPerimeter={() => (loaded.length ? perimeterFor(levels) : null)} onRetour={() => setTab('themes')} />
        </Suspense>
      )}

      {explorer && visite && <Suspense fallback={null}><Explorer iles={visite} onFermer={revenir} /></Suspense>}

      {/* La cassette tenue et celles en vol suivent l'écran. */}
      {prise && <K7Tenue refMain={mainRef} k7={prise.k7} largeur={geste.current?.rect.width} placer={placerPrise} />}
      {vols.map((v) => <VolK7 key={v.cle} vol={v} onFin={finVol} />)}
    </>
  );
}
