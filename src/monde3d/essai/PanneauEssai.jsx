// PANNEAU D'ESSAI (adresse ?essai, serveur de développement seulement : jamais dans une version construite).
// Lance une partie toute prête, saute d'île en île, change les personnages et ouvre chaque écran d'un clic.
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useUiStore } from '../../store/uiStore';
import { CHARACTERS } from '../../data/characters';
import { SUBJECTS } from '../../data/subjects';
import { EVENTS } from '../../data/events';
import { WEATHERS } from '../../data/weather';
import * as OBJETS from '../../data/items';
import * as RECETTES from '../../data/recipes';
import * as ALCHIMIE from '../../data/alchemyGen';
import { pickFaceStock } from '../../logic/forgeEffects';
import './essai.css';

const G = useGameStore;
// [île, nom, matière dont viennent les questions]
const ILES = [
  [['plantes_botanique', 'Plantes', 'svt'], ['moyen_age', 'Moyen Âge', 'histoire'], ['astronomie_espace', 'Espace', 'maths'], ['geographie_physique', 'Géographie', 'geographie'], ['litterature_auteurs', 'Littérature', 'francais'], ['jeux_video', 'Jeux vidéo', 'anglais']],
  [['corps_humain_sante', 'Corps humain', 'svt'], ['maths_logique', 'Maths', 'maths'], ['langues_expressions', 'Langues', 'anglais'], ['athletisme_jo', 'Jeux olympiques', 'geographie'], ['politique_institutions', 'Institutions', 'histoire'], ['peinture_sculpture', 'Peinture', 'francais']],
  [['animaux', 'Animaux', 'svt'], ['cinema', 'Cinéma', 'francais'], ['prehistoire_antiquite', 'Antiquité', 'histoire'], ['xxe_siecle', 'XXe siècle', 'geographie'], ['geologie_mineraux', 'Géologie', 'maths'], ['ecologie_environnement', 'Écologie', 'anglais']],
  [['physique', 'Physique', 'maths'], ['chimie', 'Chimie', 'svt'], ['gastronomie_cuisine', 'Gastronomie', 'anglais'], ['moyen_age', 'Moyen Âge', 'histoire'], ['geographie_physique', 'Géographie', 'geographie'], ['litterature_auteurs', 'Littérature', 'francais']],
  [['epoque_moderne', 'Époque moderne', 'histoire'], ['revolutions_xixe', 'Révolutions', 'francais'], ['villes_monuments', 'Villes', 'geographie'], ['animaux', 'Animaux', 'svt'], ['jeux_video', 'Jeux vidéo', 'anglais'], ['physique', 'Physique', 'maths']],
  [['skyrim', 'Skyrim', 'francais'], ['film_horreur', 'Films d’horreur', 'histoire'], ['jeux_de_societe', 'Jeux de société', 'maths'], ['cinema', 'Cinéma', 'anglais'], ['moyen_age', 'Moyen Âge', 'geographie'], ['ecologie_environnement', 'Écologie', 'svt']],
  [['religions_mythologies', 'Mythologies', 'histoire'], ['sports_collectifs', 'Sports collectifs', 'svt'], ['mers_deserts_reperes', 'Mers et déserts', 'geographie'], ['bd_comics_manga', 'BD et mangas', 'francais'], ['musique_populaire', 'Musique', 'anglais'], ['informatique_numerique', 'Informatique', 'maths']],
  [['harrypotter', 'Harry Potter', 'francais'], ['series_tv', 'Séries télé', 'anglais'], ['pays_capitales', 'Pays et capitales', 'geographie'], ['tele_celebrites', 'Télé et célébrités', 'histoire'], ['inventions_technologies', 'Inventions', 'maths'], ['sports_mecaniques', 'Sports mécaniques', 'svt']],
  [['fetes_traditions_symboles', 'Fêtes et traditions', 'anglais'], ['drapeaux_symboles', 'Drapeaux', 'geographie'], ['monde_contemporain', 'Monde contemporain', 'histoire'], ['architecture_design', 'Architecture', 'maths'], ['photographie_arts_visuels', 'Photographie', 'francais'], ['musique_classique_opera', 'Musique classique', 'svt']],
  [['cyclisme', 'Cyclisme', 'svt'], ['tennis_raquettes', 'Tennis', 'anglais'], ['economie_marques_logos', 'Économie', 'maths'], ['harrypotter', 'Harry Potter', 'francais'], ['pays_capitales', 'Pays et capitales', 'geographie'], ['tele_celebrites', 'Télé et célébrités', 'histoire']],
  [['film_sf_fantastique', 'Films de science-fiction', 'francais'], ['livre_aventure', 'Romans d’aventure', 'anglais'], ['vikings', 'Vikings', 'histoire'], ['film_western_guerre', 'Westerns et films de guerre', 'geographie'], ['livre_sf_fantasy', 'Romans de fantasy et SF', 'maths'], ['egypte_antique', 'Égypte antique', 'svt']],
  [['film_animation', 'Films d’animation', 'francais'], ['livre_jeunesse', 'Contes et livres jeunesse', 'anglais'], ['rome_antique', 'Rome antique', 'histoire'], ['film_muet_age_or', 'Cinéma muet et âge d’or', 'geographie'], ['histoire_ages', 'À travers les âges', 'maths'], ['livre_epopees', 'Épopées et mythes', 'svt']],
  [['film_polar', 'Polars et thrillers', 'francais'], ['star_wars', 'Star Wars', 'anglais'], ['film_action_aventure', 'Action et aventure', 'histoire'], ['film_francais', 'Cinéma français', 'geographie'], ['film_comedie_romance', 'Comédies et romances', 'maths'], ['seigneur_des_anneaux', 'Le Seigneur des anneaux', 'svt']],
  [['super_heros', 'Super-héros', 'francais'], ['film_annees_80_90', 'Films cultes 80-90', 'anglais'], ['film_monde', 'Cinémas du monde', 'histoire'], ['film_depuis_2000', 'Films depuis 2000', 'geographie'], ['film_coulisses', 'Coulisses du cinéma', 'maths'], ['cinema_affiches', 'Affiches de films', 'svt']],
  [['prehistoire', 'Préhistoire', 'histoire'], ['orient_antique', 'Mésopotamie, Perse, Inde et Chine', 'geographie'], ['grece_antique', 'Grèce antique', 'francais'], ['chevaliers_croisades', 'Rois, chevaliers et croisades', 'anglais'], ['asie_medievale', 'Mongols et Asie médiévale', 'maths'], ['empires_afrique_amerique', 'Empires d’Afrique et d’Amérique', 'svt']],
  [['renaissance_reformes', 'Renaissance et Réformes', 'histoire'], ['grandes_decouvertes', 'Grandes découvertes', 'geographie'], ['absolutisme_lumieres', 'Rois absolus et Lumières', 'francais'], ['empires_asie_moderne', 'Ottomans, Moghols, Qing et Edo', 'anglais'], ['revolution_empire', 'Révolution et Napoléon', 'maths'], ['guerre_froide', 'Guerre froide', 'svt']],
];
const NOM = Object.fromEntries(ILES.flat().map(([id, nom]) => [id, nom]));
const EQUIPES = [['Les Rouges', '#d63a3a', '🦊'], ['Les Bleus', '#2f7fd6', '🐋'], ['Les Verts', '#2f9d5a', '🐸'], ['Les Ors', '#e0a02f', '🦁'], ['Les Violets', '#8a4fc9', '🦄'], ['Les Roses', '#d6559b', '🌸']];
const GROUPES = Array.from({ length: Math.ceil(CHARACTERS.length / 6) }, (_, i) => CHARACTERS.slice(i * 6, i * 6 + 6));
const FENETRES = { showShop: false, showInventory: false, showForge: false, showAlchemy: false, showScribe: false, showSpellTable: false, showMetierPicker: false, showSpecPicker: null, showStarterChest: false, lastStarterReward: null, showShopPrompt: false, showQuestion: null, showEvent: null, showFight: null, showTargetPicker: null, showDuelChoice: null, showSubjectPicker: null, showInvestPicker: null, investResult: null, showChargePicker: null, showEnchantPicker: null, lootReveal: null, inspectTrap: null, finished: false };
const SAC = ['chapeauPaille', { key: 'parcheminVierge', n: 3 }, 'potionHate', 'capeOmbre', 'pegase', 'heaumeRenvoi'];

// La première de ces clés qui va bien à l'emplacement, sinon n'importe quelle pièce de cet emplacement, sinon rien (pas encore de bottes en base : boots reste vide)
const pourPlace = (slot, ...cles) => { const I = OBJETS.ITEMS; return cles.find((k) => I[k]?.slot === slot) || Object.keys(I).find((k) => I[k].slot === slot && !I[k].lootOnly) || null; };
// Des équipes déjà riches et équipées (une pièce par emplacement), pour que chaque écran ait quelque chose à montrer
function garnir() {
  const ingredients = Object.keys(ALCHIMIE.INGREDIENTS).slice(0, 6).map((key) => ({ key, n: 3 }));
  OBJETS.setItemsData({ ...OBJETS.ITEMS, ...ALCHIMIE.INGREDIENTS, ...ALCHIMIE.POTIONS });
  RECETTES.setCustomRecipes([].concat(Array.isArray(ALCHIMIE.ALCHEMY_RECIPES) ? ALCHIMIE.ALCHEMY_RECIPES : Object.values(ALCHIMIE.ALCHEMY_RECIPES)));
  const stock = pickFaceStock(); const s = G.getState();
  const equipment = OBJETS.fullEquipment({ head: pourPlace('head', 'plumeScribe'), body: pourPlace('body', 'armureGarde'), boots: pourPlace('boots', 'bottesUsees', 'bottesMontagne'), feet: pourPlace('feet', 'bottesUsees', 'grappinVoyageur') });
  G.setState({ ...FENETRES, shopFaceStock: stock, teams: s.teams.map((t) => ({ ...t, starterChestOpened: true, money: 900, bag: [...SAC, ...ingredients], faceStock: pickFaceStock().slice(0, 3), equipment: { ...equipment }, powers: { ...t.powers, bouclier: { charges: 4, level: 4 } } })) });
}
function lancer(lot, groupe, affichage) {
  useUiStore.getState().setAffichage(affichage);
  const s = G.getState(); const base = s.setupTeams[0] || {}; const iles = ILES[lot];
  s.setMapStyle('space'); s.setBoardParam('nbSections', 3); s.setBoardParam('casesParVoie', 5);
  G.setState({
    extensions: { ...s.extensions, equipment: true, forge: true, alchemy: true, enchant: true, magic: true, metier: false }, connectionMode: 'local', nbTeams: 6,
    setupTeams: EQUIPES.map(([name, color, emoji], i) => ({ ...base, name, color, emoji, isBot: false, character: GROUPES[groupe][i].id, powerDef: 'bouclier', powerOff: 'foudre' })),
  });
  G.getState().startGameFromPerimeter({ level: 'cycle4', boardSubjects: iles.map(([id]) => id), categoryPools: Object.fromEntries(iles.map(([id, , m]) => [id, [m]])), displayInject: Object.fromEntries(iles.map(([id, name, m]) => [id, { ...SUBJECTS[m], name }])) });
  G.getState().finalizePowersAndPlay(); if (G.getState().phase !== 'game') G.setState({ phase: 'game' });
  garnir();
}
const monde = () => window.__monde3d?.essai?.M?.continents || [];
// Toutes les équipes sur l'île choisie, l'équipe qui joue devant
function surIle(cases) {
  const s = G.getState(); if (!cases.length) return;
  G.setState({ ...FENETRES, movePath: null, rolling: false, awaitingChoice: null, teams: s.teams.map((t, i) => ({ ...t, pos: cases[(i + s.teams.length - s.currentTeam) % s.teams.length % cases.length] })) });
}
function changer(groupe) { const s = G.getState(); G.setState({ teams: s.teams.map((t, i) => ({ ...t, character: GROUPES[groupe][i % 6].id })) }); }
const ouvrir = (f) => () => { G.setState({ ...FENETRES, rolling: false, awaitingChoice: null, extensions: { ...G.getState().extensions, metier: false } }); setTimeout(f, 60); };
const metiers = ouvrir(() => { const s = G.getState(); G.setState({ extensions: { ...s.extensions, metier: true }, teams: s.teams.map((t) => ({ ...t, metier: null })) }); G.getState().triggerMetierPicker(); });
// L'équipe active connaît quelques runes et sorts, et sa magie est pleine
const magicien = () => { const s = G.getState(); G.setState({ extensions: { ...s.extensions, magic: true }, teams: s.teams.map((t, i) => (i === s.currentTeam ? { ...t, magic: { stored: 100, lastTs: Date.now() }, lastCastAt: 0, knownRunes: [...new Set([...(t.knownRunes || []), 'cercle', 'eclair', 'triangle', 'serpent', 'spirale', 'croix', 'fleche', 'etoile'])], knownSpells: [...new Set([...(t.knownSpells || []), 'etincelle', 'maledictionDe', 'mainInvisible', 'benedictionDe'])] } : t)) }); };
// Montre seulement le spectacle : la partie ne change pas
const spectacle = (o) => ouvrir(() => { const s = G.getState(); const t = s.teams[s.currentTeam]; G.setState({ spellCeremony: { id: Date.now(), teamIdx: s.currentTeam, teamName: t.name, teamEmoji: t.emoji, ...o } }); });
const ECRANS = [
  ['La boutique', ouvrir(() => G.getState().openShop())], ['L’inventaire', ouvrir(() => G.getState().openInventory())], ['La forge du dé', ouvrir(() => G.getState().openForge())],
  ['Le laboratoire', ouvrir(() => G.getState().openAlchemy())], ['L’autel du scribe', ouvrir(() => G.getState().openScribe())], ['La tour des sorts', ouvrir(() => { magicien(); G.getState().openSpellTable(); })], ['Les métiers', metiers],
  ['Le choix de voie', ouvrir(() => G.setState({ showSpecPicker: { powerKey: 'bouclier', slot: 'spec5', teamIdx: G.getState().currentTeam } }))],
  ['Une question', ouvrir(() => { const s = G.getState(); s.askQuestion(s.boardSubjects[Math.floor(Math.random() * s.boardSubjects.length)]); })],
];

// Les fenêtres de tour, ouvertes à la main : l'argent et le sac sont ceux de l'essai
const evt = (key, phase = 'roulette', data = {}) => ouvrir(() => G.setState({ showEvent: { event: EVENTS[key], key, phase, data } }));
const autres = () => { const s = G.getState(); return s.teams.map((_, i) => i).filter((i) => i !== s.currentTeam); };
const TOUR = [
  ['Le coffre de départ', ouvrir(() => { const s = G.getState(); G.setState({ teams: s.teams.map((t, i) => (i === s.currentTeam ? { ...t, starterChestOpened: false, bag: [] } : t)), showStarterChest: true }); })],
  ['Viser une équipe', ouvrir(() => G.setState({ showTargetPicker: { powerKey: 'foudre' } }))], ['Un duel ?', ouvrir(() => { const [a, b, c] = autres(); G.setState({ showDuelChoice: { defenders: [a, b], blocked: [c], subject: G.getState().boardSubjects[0] } }); })],
  ['La boutique au passage', ouvrir(() => G.setState({ showShopPrompt: true }))], ['Un butin', ouvrir(() => G.getState().showLoot('heaumeRenvoi'))], ['Choisir un thème', ouvrir(() => G.setState({ showSubjectPicker: { source: 'reroll' } }))],
  ['La bourse', ouvrir(() => { const s = G.getState(); G.setState({ showInvestPicker: { teamIndex: s.currentTeam, gold: s.teams[s.currentTeam].money, rate: 200 } }); })], ['Dé de 1 : recharge', ouvrir(() => G.setState({ showChargePicker: { source: 'die' } }))],
  ['Un piège', ouvrir(() => G.setState({ inspectTrap: { nodeId: 'essai', label: 'Piège à ressort', do: [{ action: 'move', dir: 'back', n: 3 }, { action: 'money', mode: 'lose', n: 10 }] } }))],
  ['Événement : trois capsules', evt('troisCoffres')], ['Événement : va-tout', evt('vaTout')], ['Événement : boss', evt('bossProf')], ['La victoire', ouvrir(() => G.setState({ finished: true }))],
];

// Pouvoirs et météo : lancés comme le jeu les lance, le premier sur l'équipe qui joue, les autres sur une adversaire
const autre = () => autres()[0] ?? 0; const moi = () => G.getState().currentTeam;
// Un duel entre l'équipe active et la suivante ; `o` place directement à une phase donnée
const duel = (o = {}, matiere) => ouvrir(() => { const s = G.getState(); G.setState({ showFight: { attackerIndex: s.currentTeam, defenderIndex: autres()[0], subject: matiere || s.boardSubjects[0], phase: 'versus', round: 1, wins: { attacker: 0, defender: 0 }, winnerSide: null, reward: null, resultMessage: null, ...o } }); });
const DUELS = [
  ['Un duel (en entier)', duel()], ['Un duel de maths', duel({}, 'maths')], ['Un duel d’histoire', duel({}, 'histoire')], ['Contre le Prof', ouvrir(() => G.getState().startBossFight(G.getState().boardSubjects[0]))],
  ['La présentation du jeu', duel({ phase: 'briefing' })], ['Le mini-jeu', duel({ phase: 'minigame' })], ['Le choix de la récompense', duel({ phase: 'reward', winnerSide: 'attacker', wins: { attacker: 2, defender: 1 } })],
];
const EFFETS = [
  ['Un sort réussi', spectacle({ outcome: 'cast', runes: ['cercle', 'eclair'], name: 'Étincelle dorée', name_en: 'Golden spark', icon: '\u{1F4B0}', color: '#e0a458', cost: 20 })],
  ['Un sort découvert', spectacle({ outcome: 'discover', runes: ['croix', 'cercle'], name: 'Purification', name_en: 'Cleansing', icon: '\u{1F4A7}', color: '#2f9d5a', cost: 30 })],
  ['Un sort raté', spectacle({ outcome: 'fizzle', runes: ['croix', 'spirale', 'etoile'] })],
  ['La foudre', ouvrir(() => G.getState().emitVfx('lightning', moi()))], ['Le bouclier', ouvrir(() => G.getState().emitVfx('shield', moi()))], ['Le piège', ouvrir(() => G.getState().emitVfx('trap', moi()))],
  ['Le renvoi', ouvrir(() => G.getState().emitVfx('reflect', moi()))], ['La téléportation', ouvrir(() => G.getState().emitVfx('warp', moi()))], ['Le sablier', ouvrir(() => G.getState().emitPowerFx('sablier', autre()))],
  ['Le sablier remonté', ouvrir(() => G.getState().emitPowerFx('sablierSelf', moi()))], ['La question double', ouvrir(() => G.getState().emitPowerFx('double', autre()))],
  ['Une malédiction', ouvrir(() => G.getState().emitCurseVfx(autre(), { icon: '\u{1F480}', color: '#8745d4', tone: 'malus' }))], ['Un bonus', ouvrir(() => G.getState().emitCurseVfx(moi(), { icon: '\u{1F340}', color: '#3bd07a', tone: 'buff' }))],
  ['Gagner 50 pièces', ouvrir(() => { const s = G.getState(); G.setState({ teams: s.teams.map((t, i) => (i === s.currentTeam ? { ...t, money: t.money + 50 } : t)) }); })], ['Perdre 50 pièces', ouvrir(() => { const s = G.getState(); G.setState({ teams: s.teams.map((t, i) => (i === s.currentTeam ? { ...t, money: Math.max(0, t.money - 50) } : t)) }); })],
];
const CIEL = Object.entries(WEATHERS).map(([id, w]) => [w.name.fr, ouvrir(() => { G.setState({ extensions: { ...G.getState().extensions, weather: true } }); G.getState().triggerWeather(id, { forced: true }); })]);

export default function PanneauEssai() {
  const [ouvert, setOuvert] = useState(true); const [lot, setLot] = useState(9); const [groupe, setGroupe] = useState(2); const [iles, setIles] = useState([]);
  const phase = G((s) => s.phase); const affichage = useUiStore((s) => s.affichage); const enJeu = phase === 'game';
  const [choix, setChoix] = useState(affichage === 'classique' ? 'beau' : affichage);
  useEffect(() => { // les îles n'existent qu'une fois le monde fabriqué
    if (!enJeu) { setIles([]); return undefined; }
    const m = setInterval(() => { const L = monde().map((o) => ({ id: o.def.id, cases: o.info.cases })); setIles((v) => (JSON.stringify(v) === JSON.stringify(L) ? v : L)); }, 600); return () => clearInterval(m);
  }, [enJeu]);
  const fait = (f) => () => { f(); setOuvert(false); };
  const persos = (g) => GROUPES[g].map((c) => c.name).join(', ');
  return (
    <aside className="essai3d">
      <button type="button" className="onglet" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>{ouvert ? 'Fermer' : 'Essais'}</button>
      {ouvert && (
        <div className="volet">
          <h2>Essayer le jeu</h2>
          {enJeu && (<>
            <h3>Aller sur une île</h3>
            <div className="grille">{iles.length ? iles.map((i) => <button type="button" key={i.id} onClick={fait(() => surIle(i.cases))}>{NOM[i.id] || i.id}</button>) : <p>{affichage === 'classique' ? 'L’affichage classique n’a pas d’îles 3D.' : 'Le monde se fabrique…'}</p>}</div>
            <h3>Ouvrir un écran</h3>
            <div className="grille">{ECRANS.map(([n, f]) => <button type="button" key={n} onClick={fait(f)}>{n}</button>)}</div>
            <h3>Ouvrir une fenêtre de tour</h3>
            <div className="grille">{TOUR.map(([n, f]) => <button type="button" key={n} onClick={fait(f)}>{n}</button>)}</div>
            <h3>Les duels</h3>
            <div className="grille">{DUELS.map(([n, f]) => <button type="button" key={n} onClick={fait(f)}>{n}</button>)}</div>
            <h3>Lancer un pouvoir</h3>
            <div className="grille">{EFFETS.map(([n, f]) => <button type="button" key={n} onClick={fait(f)}>{n}</button>)}</div>
            <h3>Changer le temps</h3>
            <div className="grille">{CIEL.map(([n, f]) => <button type="button" key={n} onClick={fait(f)}>{n}</button>)}</div>
            <h3>Changer les personnages</h3>
            <div className="liste">{GROUPES.map((_, g) => <button type="button" key={g} onClick={fait(() => changer(g))}>{persos(g)}</button>)}</div>
          </>)}
          <h3>{enJeu ? 'Recommencer une partie' : 'Préparer une partie'}</h3>
          <div className="grille">{['Les six premières îles', 'Les six suivantes', 'Le deuxième lot', 'Le troisième lot', 'Le quatrième lot', 'Le cinquième lot', 'Le sixième lot', 'Le septième lot', 'Le huitième lot', 'Le neuvième lot', 'Films, livres, histoire (1)', 'Films, livres, histoire (2)', 'Histoire (1)', 'Histoire (2)'].map((n, i) => <button type="button" key={n} aria-pressed={lot === i} onClick={() => setLot(i)}>{n}</button>)}</div>
          <div className="grille trois">{[['beau', 'Beau'], ['allege', 'Allégé'], ['classique', 'Classique']].map(([k, n]) => <button type="button" key={k} aria-pressed={choix === k} onClick={() => setChoix(k)}>{n}</button>)}</div>
          {!enJeu && <div className="liste">{GROUPES.map((_, g) => <button type="button" key={g} aria-pressed={groupe === g} onClick={() => setGroupe(g)}>{persos(g)}</button>)}</div>}
          <button type="button" className="go" onClick={fait(() => lancer(lot, groupe, choix))}>Lancer la partie</button>
        </div>
      )}
    </aside>
  );
}
