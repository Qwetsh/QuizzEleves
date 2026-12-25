// Traductions de l'accueil / Setup (hors éditeurs dev). Rempli en Phase A.
// Clés namespacées `setup.*`. { fr, en }.
export default {
  // --- Setup.jsx (hero + colonne gauche/droite) ---
  'setup.appTitle': { fr: 'Curioscope', en: 'Curioscope' },
  'setup.appTagline': { fr: 'Jeu de plateau pédagogique · Cycle 4', en: 'Educational board game · Cycle 4' },
  'setup.launch': { fr: '🚀 Lancer la partie', en: '🚀 Launch game' },
  'setup.resume': { fr: '▶️ Reprendre la partie', en: '▶️ Resume game' },
  'setup.classLabel': { fr: '📚 Classe / séance', en: '📚 Class / session' },
  'setup.classHint': { fr: '(optionnel — pour le suivi dans l\'analyse)', en: '(optional — for tracking in the analytics)' },
  'setup.classPlaceholder': { fr: 'ex. 6eB, Groupe 2…', en: 'e.g. 6B, Group 2…' },
  'setup.englishToggle': { fr: '🇬🇧 Questions en anglais', en: '🇬🇧 Questions in English' },
  'setup.englishToggleDesc': {
    fr: 'Énoncés, choix et explications affichés en anglais (repli français si non traduit).',
    en: 'Prompts, choices and explanations shown in English (falls back to French if untranslated).',
  },
  'setup.toolsUnlocked': { fr: 'Outils déverrouillés', en: 'Tools unlocked' },
  'setup.toolsPrompt': { fr: 'Code d\'accès aux outils d\'édition :', en: 'Access code for the editing tools:' },
  'setup.toolsBadCode': { fr: 'Code incorrect.', en: 'Wrong code.' },
  'setup.kingdomsTitle': { fr: 'Les 6 royaumes', en: 'The 6 kingdoms' },

  // --- Refonte accueil : en-tête, sections, résumés ---
  'setup.newGame': { fr: '🚀 Nouvelle partie', en: '🚀 New game' },
  'setup.resumeShort': { fr: '↩️ Reprendre', en: '↩️ Resume' },
  'setup.essentialTitle': { fr: 'L\'essentiel', en: 'The essentials' },
  'setup.optionsTitle': { fr: 'Options de jeu', en: 'Game options' },
  'setup.optionsHint': { fr: '(réglages avancés — repliés)', en: '(advanced settings — collapsed)' },
  'setup.toolsBtn': { fr: '🛠️ Outils', en: '🛠️ Tools' },
  'setup.toolsTitle': { fr: '🛠️ Outils d\'édition', en: '🛠️ Editing tools' },
  'setup.phoneStartHint': {
    fr: 'La partie démarrera depuis le lobby une fois les équipes prêtes.',
    en: 'The game will start from the lobby once the teams are ready.',
  },
  // Sections (titres courts)
  'setup.secExtensions': { fr: '🧩 Extensions', en: '🧩 Extensions' },
  'setup.secBoard': { fr: '🗺️ Plateau', en: '🗺️ Board' },
  'setup.secEvents': { fr: '✨ Événements', en: '✨ Events' },
  'setup.secItems': { fr: '🎒 Objets & coffre', en: '🎒 Items & chest' },
  'setup.secRules': { fr: '⚔️ Règles', en: '⚔️ Rules' },
  // Résumés (1 ligne)
  'setup.sumNone': { fr: 'aucune', en: 'none' },
  'setup.sumBoard': { fr: '{cases} cases · {voies} voies · {events}', en: '{cases} spaces · {voies} lanes · {events}' },
  'setup.sumEventsEvery': { fr: 'événement 1/{n}', en: 'event 1/{n}' },
  'setup.sumEventsOff': { fr: 'sans événement', en: 'no events' },
  'setup.sumActive': { fr: '{n}/{total} actifs', en: '{n}/{total} on' },
  'setup.sumItems': { fr: '{n} objets · {chest}', en: '{n} items · {chest}' },
  'setup.sumChestOn': { fr: 'coffre activé', en: 'chest on' },
  'setup.sumChestOff': { fr: 'sans coffre', en: 'no chest' },
  'setup.sumDuelsForced': { fr: 'duels forcés', en: 'forced duels' },
  'setup.sumDuelsChoice': { fr: 'duels au choix', en: 'duels by choice' },

  // --- LevelSelect.jsx ---
  'setup.levelLabel': { fr: 'Niveau', en: 'Level' },
  'setup.levelHint': { fr: '(plusieurs possibles)', en: '(several allowed)' },
  'setup.questionsCount': { fr: '{n} questions', en: '{n} questions' },
  'setup.brevetTooltip': {
    fr: 'Ajoute les questions « spécial Brevet » (DNB) au niveau choisi',
    en: 'Adds the "Brevet special" (DNB) questions to the chosen level',
  },
  'setup.brevet': { fr: 'Brevet', en: 'Brevet' },
  'setup.brevetCount': { fr: '+{n} questions DNB', en: '+{n} DNB questions' },

  // --- SubjectSelect.jsx ---
  'setup.subjectsLabel': { fr: 'Matières', en: 'Subjects' },
  'setup.subjectsHint': { fr: '(au moins une)', en: '(at least one)' },
  'setup.subjectEmpty': { fr: 'Aucune question pour ce niveau', en: 'No questions for this level' },
  'setup.subjectSoon': { fr: 'bientôt', en: 'soon' },
  'setup.lv2Title': {
    fr: 'LV2 au choix (Allemand + Espagnol fusionnés)',
    en: 'Second language of choice (German + Spanish merged)',
  },
  'setup.lv2Desc': {
    fr: 'Une seule case « LV2 » sur le plateau ; chaque équipe choisit sa langue à la création et répond dedans.',
    en: 'A single "L2" space on the board; each team picks its language when created and answers in it.',
  },

  // --- RulesConfig.jsx ---
  'setup.duelRules': { fr: '⚔️ Règles de duel', en: '⚔️ Duel rules' },
  'setup.forcedDuels': { fr: 'Duels forcés', en: 'Forced duels' },
  'setup.forcedDuelsOn': {
    fr: 'Activé : duel automatique dès qu’une équipe en rejoint une autre.',
    en: 'On: automatic duel as soon as one team lands on another.',
  },
  'setup.forcedDuelsOff': {
    fr: 'Désactivé : l’équipe qui arrive choisit de défier (et qui) ou de jouer la case.',
    en: 'Off: the arriving team chooses to challenge (and whom) or to play the space.',
  },

  // --- ConnectionMode.jsx ---
  'setup.connectionTitle': { fr: '🔗 Connexion des équipes', en: '🔗 Team connection' },
  'setup.connBoardLabel': { fr: 'Au tableau', en: 'On the board' },
  'setup.connBoardDesc': { fr: 'Tu crées les équipes ici.', en: 'You create the teams here.' },
  'setup.connPhoneLabel': { fr: 'Par téléphone', en: 'By phone' },
  'setup.connPhoneDesc': { fr: 'Les joueurs créent leur équipe via QR.', en: 'Players create their team via QR code.' },

  // --- TeamCount.jsx ---
  'setup.teamsInPlay': { fr: 'Équipes — {n} en lice', en: 'Teams — {n} in play' },

  // --- TeamCustomization.jsx ---
  'setup.teamColorAria': { fr: 'Couleur de l\'équipe {name} : {color}', en: 'Team {name} colour: {color}' },
  'setup.teamAvatarAria': { fr: 'Changer l\'avatar de l\'équipe {n}', en: 'Change team {n} avatar' },
  'setup.teamNameAria': { fr: 'Nom de l\'équipe {n}', en: 'Team {n} name' },
  'setup.avatarAria': { fr: 'Avatar {emoji}', en: 'Avatar {emoji}' },
  'setup.lv2Inline': { fr: '🗣️ LV2 :', en: '🗣️ L2:' },

  // --- Salle d'attente (components/Attente) ---
  'setup.lobbyConnFailed': { fr: 'Connexion impossible', en: 'Connection failed' },
  'setup.teamCount': { fr: ['équipe', 'équipes'], en: ['team', 'teams'] },
  'setup.lobbyRemoveTeam': { fr: 'Retirer l’équipe', en: 'Remove team' },
  'setup.lobbySimTitle': { fr: 'Simuler un téléphone', en: 'Simulate a phone' },
  'setup.lobbySimStudent': { fr: 'Joueur {n}', en: 'Player {n}' },
  'setup.lobbySimDesc': {
    fr: 'Chaque fenêtre = un joueur distinct qui crée son équipe (nom, pouvoirs, LV2). Autoriser les pop-ups si bloqué.',
    en: 'Each window = a separate player creating their team (name, powers, L2). Allow pop-ups if blocked.',
  },
  'setup.roomTitle': { fr: 'Salle d’attente', en: 'Waiting room' },
  'setup.roomOpen': { fr: 'Ouvrir la salle d’attente', en: 'Open the waiting room' },
  'setup.roomOpening': { fr: 'Ouverture de la partie', en: 'Opening the game' },
  'setup.roomJoin': { fr: 'Rejoignez la partie !', en: 'Join the game!' },
  'setup.roomHow': { fr: 'Scannez le code avec un téléphone, ou tapez les quatre lettres.', en: 'Scan the code with a phone, or type the four letters.' },
  'setup.roomHowOnline': { fr: 'Partagez le lien, ou donnez les quatre lettres.', en: 'Share the link, or give out the four letters.' },
  'setup.roomAllReady': { fr: 'Tout le monde est prêt !', en: 'Everyone is ready!' },
  'setup.roomStillOpen': { fr: 'Une autre équipe peut encore scanner le code.', en: 'Another team can still scan the code.' },
  'setup.roomStillOpenOnline': { fr: 'Une autre équipe peut encore arriver.', en: 'Another team can still join.' },
  'setup.roomMore': { fr: 'Et {n} de plus.', en: 'And {n} more.' },
  'setup.roomEnlarge': { fr: 'Agrandir le code de la partie', en: 'Enlarge the game code' },
  'setup.roomShrink': { fr: 'Réduire le code', en: 'Shrink the code' },
  'setup.roomBack': { fr: 'Cassettes', en: 'Cassettes' },
  'setup.roomHome': { fr: 'Accueil', en: 'Home' },
  'setup.roomRetry': { fr: 'Réessayer', en: 'Try again' },
  'setup.roomCopy': { fr: 'Copier le lien', en: 'Copy the link' },
  'setup.roomCopied': { fr: 'Lien copié', en: 'Link copied' },
  'setup.roomKeep': { fr: 'Garder', en: 'Keep' },
  'setup.roomYou': { fr: 'ton équipe', en: 'your team' },
  'setup.roomPickingLv2': { fr: 'choisit sa langue', en: 'picking a language' },
  'setup.roomPickingDef': { fr: 'choisit sa défense', en: 'picking a defense' },
  'setup.roomPickingOff': { fr: 'choisit son attaque', en: 'picking an attack' },
  'setup.roomChecking': { fr: 'vérifie son équipe', en: 'checking the team' },
  'setup.roomStart': { fr: 'Lancer la partie', en: 'Start the game' },
  'setup.roomStartAnyway': { fr: 'Lancer quand même ?', en: 'Start anyway?' },
  'setup.roomNotReady': { fr: ['{n} équipe n’est pas prête', '{n} équipes ne sont pas prêtes'], en: ['{n} team is not ready', '{n} teams are not ready'] },
  'setup.roomTeams': { fr: ['{n} équipe', '{n} équipes'], en: ['{n} team', '{n} teams'] },
  'setup.roomReadyOf': { fr: ['{n} équipe prête sur {total}', '{n} équipes prêtes sur {total}'], en: ['{n} team ready out of {total}', '{n} teams ready out of {total}'] },
  'setup.roomThemes': { fr: 'Choisir les thèmes', en: 'Choose the themes' },
  'setup.roomWaitHost': { fr: 'L’hôte lancera la partie, elle s’ouvrira ici.', en: 'The host will start the game. It will open here.' },
  'setup.roomHostGone': { fr: 'L’hôte est déconnecté. On attend son retour.', en: 'The host is offline. Waiting for them to come back.' },
  'setup.roomTabTeam': { fr: 'Mon équipe', en: 'My team' },
  'setup.roomTabRoom': { fr: 'La salle ({n})', en: 'The room ({n})' },

  // --- ExtensionsChecklist.jsx ---
  'setup.extensionsTitle': { fr: '🧩 Extensions de jeu', en: '🧩 Game extensions' },
  'setup.extensionsHint': {
    fr: 'Cliquez une affiche pour activer/désactiver. Survolez (ou touchez) pour lire son explication.',
    en: 'Click a poster to enable/disable it. Hover (or tap) to read its details.',
  },
  'setup.extRequires': { fr: 'Nécessite :', en: 'Requires:' },
  'setup.comingSoon': { fr: 'À venir', en: 'Coming soon' },

  // --- StarterChestConfig.jsx ---
  'setup.chestCatConsumable': { fr: 'Consommables', en: 'Consumables' },
  'setup.chestCatEquipment': { fr: 'Équipements', en: 'Equipment' },
  'setup.chestCatBoth': { fr: 'Les deux', en: 'Both' },
  'setup.chestTitle': { fr: 'Coffre de départ', en: 'Starter chest' },
  'setup.chestDesc': {
    fr: 'Au 1er tour, chaque équipe ouvre un coffre (or + objets au choix).',
    en: 'On the first turn, each team opens a chest (gold + items of choice).',
  },
  'setup.chestGoldLabel': { fr: 'Or offert', en: 'Gold granted' },
  'setup.chestModeFixed': { fr: 'Fixe', en: 'Fixed' },
  'setup.chestModeRandom': { fr: 'Aléatoire', en: 'Random' },
  'setup.chestMin': { fr: 'Min', en: 'Min' },
  'setup.chestMax': { fr: 'Max', en: 'Max' },
  'setup.chestAmount': { fr: 'Montant', en: 'Amount' },
  'setup.chestSameRoll': { fr: 'Un seul tirage, le même pour toutes les équipes.', en: 'A single roll, the same for every team.' },
  'setup.chestItemsLabel': { fr: 'Objets du coffre', en: 'Chest items' },
  'setup.chestProposed': { fr: 'Proposés', en: 'Offered' },
  'setup.chestKeep': { fr: 'À garder', en: 'To keep' },
  'setup.chestGoldOnly': { fr: 'Aucun objet : le coffre ne donne que de l’or.', en: 'No items: the chest gives gold only.' },
  'setup.chestPickInfo': {
    fr: 'L\'équipe choisit {keep} objet(s) parmi {propose}.',
    en: 'The team picks {keep} item(s) out of {propose}.',
  },

  // --- BoardParams.jsx ---
  'setup.boardTitle': { fr: 'Plateau', en: 'Board' },
  'setup.boardSpacesPerLane': { fr: 'Cases par voie : ', en: 'Spaces per lane: ' },
  'setup.boardParallelLanes': { fr: 'Voies parallèles', en: 'Parallel lanes' },
  'setup.boardLanes': { fr: '{n} voies', en: '{n} lanes' },
  'setup.boardSections': { fr: 'Sections', en: 'Sections' },
  'setup.boardFinalLane': { fr: 'Voie finale', en: 'Final lane' },
  'setup.boardFinalShortLong': { fr: 'Court / Long', en: 'Short / Long' },
  'setup.boardFinalUnique': { fr: 'Unique', en: 'Single' },
  'setup.boardFinalNone': { fr: 'Aucune', en: 'None' },
  'setup.boardMixCorridors': { fr: 'Couloirs mix : ', en: 'Mixed corridors: ' },
  'setup.boardEvents': { fr: 'Événements : ', en: 'Events: ' },
  'setup.boardEventsNone': { fr: 'Aucun', en: 'None' },
  'setup.boardEventsEvery': { fr: '1 toutes les {n} cases', en: '1 every {n} spaces' },
  'setup.boardPreviewDims': {
    fr: '{voies} voies · {sections} sections de {cases} cases',
    en: '{voies} lanes · {sections} sections of {cases} spaces',
  },
  'setup.boardPreviewAria': { fr: 'Aperçu du plateau', en: 'Board preview' },

  // --- EventsChecklist.jsx (chrome only) ---
  'setup.eventsTitle': { fr: 'Événements ({n}/{total})', en: 'Events ({n}/{total})' },
  'setup.eventsCheckAll': { fr: 'Tout cocher', en: 'Check all' },
  'setup.eventsUncheckAll': { fr: 'Tout décocher', en: 'Uncheck all' },
  // Groupes (triage par « ton »)
  'setup.eventsGroupPositive': { fr: '😊 Positifs', en: '😊 Positive' },
  'setup.eventsGroupNegative': { fr: '💀 Négatifs', en: '💀 Negative' },
  'setup.eventsGroupGamble': { fr: '🎲 Paris & hasard', en: '🎲 Wagers & chance' },
  'setup.eventsGroupBoss': { fr: '👨‍🏫 Boss', en: '👨‍🏫 Boss' },
  'setup.eventsGroupOther': { fr: '✨ Autres', en: '✨ Other' },
  'setup.eventsGroupCount': { fr: '{n}/{total}', en: '{n}/{total}' },
  'setup.eventsBossNote': {
    fr: 'Ne se déclenche que si au moins une matière scolaire est présente sur le plateau.',
    en: 'Only triggers when at least one school subject is present on the board.',
  },
  // Badges d'extension requise
  'setup.eventsBadgeItems': { fr: 'Objets', en: 'Items' },
  'setup.eventsBadgeAlchemy': { fr: 'Alchimie', en: 'Alchemy' },
  'setup.eventsBadgeEnchant': { fr: 'Enchantement', en: 'Enchantment' },
  'setup.eventsBadgePhone': { fr: 'Téléphone', en: 'Phone' },
  'setup.eventsBadgeSchool': { fr: 'Scolaire', en: 'School' },

  // --- Pouvoirs/ChoixPouvoirs.jsx ---
  'setup.powerPickDef': { fr: 'Choisis ta défense', en: 'Choose your defense' },
  'setup.powerPickOff': { fr: 'Choisis ton attaque', en: 'Choose your attack' },
  'setup.powerBotDef': { fr: 'Il choisit sa défense…', en: 'Choosing a defense…' },
  'setup.powerBotOff': { fr: 'Il choisit son attaque…', en: 'Choosing an attack…' },
  'setup.powerReady': { fr: 'Tout le monde est prêt !', en: 'Everyone is ready!' },
  'setup.powerGo': { fr: 'Commencer la partie', en: 'Start the game' },
  'setup.powerTeams': { fr: 'Les équipes', en: 'Teams' },
  'setup.powerChooseAria': { fr: 'Choisir le pouvoir {name}', en: 'Choose the {name} power' },
  'setup.powerTeamAria': { fr: 'Équipe {name}', en: 'Team {name}' },
  'setup.powerTeamAriaCurrent': { fr: 'Équipe {name} (en cours)', en: 'Team {name} (current)' },
};
