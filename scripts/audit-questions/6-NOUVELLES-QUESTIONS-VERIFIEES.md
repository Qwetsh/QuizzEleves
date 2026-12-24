# Nouvelles questions vérifiées

Vérification du 24/12/2026 : 170 questions, chacune comparée à une source. 101 étaient bonnes telles quelles, 69 ont été corrigées ou précisées, aucune n'a été écartée.

**154 questions ajoutées à la base le 24/12/2026** (numéros 23328 à 23481), puis **6 autres le même jour après validation de l'enseignant** (numéros 23482 à 23487). La base compte 13 225 questions actives. Les 10 à relire ne sont pas dans la base : dans `nouvelles-verifiees.json`, elles ont `a_relire` à `true`.

Sauvegarde d'avant l'ajout : `backups/quete_questions-avant-nouvelles-2026-12-24T16-11-29-761Z.json`. Pour les masquer sans les effacer : `update quete_questions set enabled = false where id between 23328 and 23487;`. Contrôle : `node scripts/audit-questions/nouvelles-sql.mjs controler`.

- 160 questions sont ajoutées.
- 10 questions attendent d'abord une relecture humaine : elles sont en tête de liste.
- Aucun doublon trouvé avec les 13065 questions de la base.
- Les 9 questions rangées dans « Culture générale » ont aussi un texte anglais, comme toute cette matière.

Limites : beaucoup de sources sont des pages Wikipédia, lues par passages et non en entier. Quelques détails d'explication ne viennent pas de la source indiquée.

## À relire avant ajout (10)

Elles portent sur les secours : à montrer à une personne formée. Les agents les ont comparées aux références nationales de juillet 2026.

**1. Quel numéro d’urgence peut-on composer dans tous les pays de l’Union européenne ?**  
✅ Le 112 · ❌ Le 911 · Le 118 · Le 999  
Le 112 est gratuit et répond jour et nuit dans toute l’Union européenne. En France, il s’ajoute au 15, au 17 et au 18.  
*Rangée dans : Corps humain & santé — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F33954)*

> Explication : « même depuis un téléphone verrouillé » n’était pas confirmé par une source officielle ; remplacé par des faits vérifiés.

**2. En France, quel numéro joint directement le SAMU ?**  
✅ Le 15 · ❌ Le 17 · Le 18 · Le 13  
Le 15 est celui du SAMU, le 17 celui de la police ou de la gendarmerie, le 18 celui des pompiers.  
*Rangée dans : Corps humain & santé — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F33954)*

**3. À quoi sert un défibrillateur face à un arrêt cardiaque ?**  
✅ À envoyer un choc électrique au cœur · ❌ À souffler de l’air dans les poumons · À mesurer la tension dans le bras · À injecter un médicament dans le sang  
L’appareil analyse le rythme du cœur et ne délivre un choc que s’il est utile. Tout le monde a le droit de s’en servir.  
*Rangée dans : Corps humain & santé — [source](https://www.securite-civile.interieur.gouv.fr/sites/securitecivile/files/medias/documents/2026-07/References-techniques-nationales-PSC_juillet-2026.pdf)*

> L’énoncé laissait croire que l’appareil choque toute « victime » ; il précise maintenant l’arrêt cardiaque.

**4. À quel rythme pratique-t-on un massage cardiaque sur un adulte ?**  
✅ 100 à 120 fois par minute · ❌ 40 à 60 fois par minute · 60 à 80 fois par minute · 160 à 180 fois par minute  
C’est à peu près deux compressions par seconde, le tempo de la chanson « Stayin’ Alive ». On appuie d’environ 5 cm.  
*Rangée dans : Corps humain & santé — [source](https://www.securite-civile.interieur.gouv.fr/sites/securitecivile/files/medias/documents/2026-07/References-techniques-nationales-PSC_juillet-2026.pdf)*

> Explication complétée par la profondeur officielle (environ 5 cm, sans dépasser 6 cm).

**5. Une personne s’évanouit sans avoir reçu de choc. Elle respire. Comment l’installer ?**  
✅ Couchée sur le côté · ❌ Couchée sur le dos · Assise contre un mur · Debout, bien soutenue  
C’est la position latérale de sécurité : elle évite que la langue ou un vomissement gêne la respiration. Après un accident ou un choc, on la laisse sur le dos. Dans tous les cas, on appelle les secours.  
*Rangée dans : Corps humain & santé — [source](https://www.securite-civile.interieur.gouv.fr/sites/securitecivile/files/medias/documents/2026-07/References-techniques-nationales-PSC_juillet-2026.pdf)*

> Erreur de fond : après un traumatisme, les références nationales de juillet 2026 demandent de laisser la victime sur le dos, qui était un distracteur. L’énoncé exclut maintenant ce cas.

**6. Quel est le premier geste sur une petite brûlure au bras ?**  
✅ La passer sous l’eau tempérée · ❌ La couvrir de beurre frais · La frotter avec des glaçons · La percer avec une aiguille  
On laisse couler l’eau au moins 10 minutes, si possible 20 : la brûlure s’étend moins. On n’y met ni beurre ni glace, et on ne perce jamais les cloques.  
*Rangée dans : Corps humain & santé — [source](https://www.securite-civile.interieur.gouv.fr/sites/securitecivile/files/medias/documents/2026-07/References-techniques-nationales-PSC_juillet-2026.pdf)*

> Erreur de fond : une brûlure à la main est classée grave par les références nationales de juillet 2026 ; remplacée par une petite brûlure au bras. Durée officielle ajoutée.

**7. Un adulte s’étouffe et ne peut plus parler. Quel geste tente-t-on en premier ?**  
✅ Des claques dans le dos · ❌ Un grand verre d’eau · Un bouche-à-bouche · Un massage cardiaque  
On donne de une à cinq claques entre les omoplates, puis des compressions au niveau du ventre si l’objet reste bloqué. On alterne les deux.  
*Rangée dans : Corps humain & santé — [source](https://www.securite-civile.interieur.gouv.fr/sites/securitecivile/files/medias/documents/2026-07/References-techniques-nationales-PSC_juillet-2026.pdf)*

> Explication alignée sur les références nationales de juillet 2026 (« de 1 à 5 »).

**8. Que faire en priorité face à une plaie qui saigne abondamment ?**  
✅ Appuyer fort dessus · ❌ La rincer longtemps · La laisser à l’air · La frotter à l’alcool  
Appuyer directement sur la plaie, avec un tissu propre si possible, limite la perte de sang. Ensuite, on allonge la personne et on alerte les secours.  
*Rangée dans : Corps humain & santé — [source](https://www.securite-civile.interieur.gouv.fr/sites/securitecivile/files/medias/documents/2026-07/References-techniques-nationales-PSC_juillet-2026.pdf)*

> Explication alignée sur les références nationales de juillet 2026 (comprimer, allonger, alerter).

**9. Un incendie enfume l’escalier de l’immeuble, mais pas votre logement. Que faire ?**  
✅ Rester chez soi, porte fermée · ❌ Descendre vite par l’escalier · Prendre l’ascenseur jusqu’en bas · Ouvrir la porte pour aérer  
Dans un incendie, la fumée tue plus que les flammes. On bouche le bas de la porte avec un linge mouillé, on appelle le 18 ou le 112 et on se montre à la fenêtre.  
*Rangée dans : Corps humain & santé — [source](https://oise.gouv.fr/contenu/telechargement/69193/419709/file/Plaquette%20d'information%20sur%20le%20risque%20d'incendie%20domestique.pdf)*

> Énoncé clarifié ; numéros et consigne de la fenêtre ajoutés. L’ancienne source (pompiers.fr) ne répond plus.

**46. Plus il y a de gens qui assistent à un accident, moins chacun aide. Quel est ce phénomène ?**  
✅ L’effet du témoin · ❌ L’effet de halo · L’effet miroir · L’effet tunnel  
Chacun croit qu’un autre a appelé. Le bon réflexe : désigner quelqu’un et lui demander d’alerter les secours.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Effet_du_t%C3%A9moin)*

## Validées par l'enseignant, puis ajoutées (6)

**10. En France, quel numéro national aide les victimes de harcèlement scolaire et de cyberharcèlement ?**  
✅ Le 3018 · ❌ Le 3939 · Le 3949 · Le 3131  
Le 3018 est gratuit et confidentiel, ouvert tous les jours de 9 h à 23 h. Il peut faire accélérer le retrait de contenus en ligne.  
*Rangée dans : Politique & institutions — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F33954)*

> Horaires ajoutés à l’explication (ce numéro ne répond pas la nuit).

**14. Quel tribunal juge les crimes les plus graves avec des citoyens tirés au sort ?**  
✅ La cour d’assises · ❌ Le tribunal de police · Le tribunal correctionnel · La Cour des comptes  
Ces citoyens sont les jurés : ils délibèrent avec des magistrats professionnels. Certains crimes sont jugés sans jurés, par une cour criminelle.  
*Rangée dans : Politique & institutions — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F1487)*

> Explication précisée : la cour criminelle, sans jurés, juge aussi des crimes ; compétence élargie par la loi du 23 juillet 2026.

**19. Avant de publier la photo d’un camarade mineur, quel accord faut-il obtenir ?**  
✅ Celui de ses parents · ❌ Celui du collège · Celui du professeur principal · Celui de ses amis  
C’est le droit à l’image : il faut l’accord écrit des parents, et on demande aussi son avis au camarade. Sinon, on porte atteinte à sa vie privée, même pour rire.  
*Rangée dans : Politique & institutions — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F32103)*

> « Celui du photographe » était défendable (droit d’auteur) ; distracteur remplacé. Accord « écrit » ajouté.

**33. Quel journal Théophraste Renaudot a-t-il lancé en 1631 ?**  
✅ La Gazette · ❌ Le Figaro · L’Aurore · Le Petit Journal  
C’est l’un des tout premiers périodiques français. Un prix littéraire porte le nom de Renaudot.  
*Rangée dans : Époque moderne — [source](https://fr.wikipedia.org/wiki/La_Gazette_(France))*

> Proche de la question existante 15673 (« Quel prix littéraire porte le nom du fondateur de La Gazette ? ») : même lien, posé à l’envers. À garder ou non selon le goût.

**101. De quel port breton est originaire le corsaire Robert Surcouf ?**  
✅ Saint-Malo · ❌ Brest · Lorient · Concarneau  
Un corsaire attaquait les navires ennemis avec l’autorisation de son pays, à la différence d’un pirate. Surcouf a aussi participé à la traite des esclaves.  
*Rangée dans : Révolutions & XIXe — [source](https://fr.wikipedia.org/wiki/Robert_Surcouf)*

> Surcouf fut aussi négrier (mentionné dès l’introduction de la source) : précision ajoutée pour ne pas le présenter seulement en héros. À valider par l’enseignant.

**157. Quel est le peuple autochtone de Nouvelle-Calédonie ?**  
✅ Les Kanaks · ❌ Les Maoris · Les Aborigènes · Les Samoans  
La « coutume » tient une grande place dans leur vie sociale : elle repose sur le respect, le partage et la parole des anciens.  
*Rangée dans : Pays & capitales — [source](https://fr.wikipedia.org/wiki/Kanak)*

> Explication maladroite sur la « coutume », reformulée. À valider par l’enseignant (sujet culturel sensible).

## Ajoutées (154)

### droits_quotidien (7)

**11. Quel numéro gratuit écoute jour et nuit les enfants en danger en France ?**  
✅ Le 119 · ❌ Le 118 · Le 113 · Le 110  
Le 119, « Allô enfance en danger », n’apparaît pas sur les factures de téléphone.  
*Rangée dans : Politique & institutions — [source](https://www.allo119.gouv.fr/)*

**12. En quelle année l’ONU a-t-elle adopté la Convention internationale des droits de l’enfant ?**  
✅ 1989 · ❌ 1948 · 1968 · 2005  
Elle a été adoptée le 20 novembre 1989. Le 20 novembre est aussi la Journée mondiale de l’enfance.  
*Rangée dans : Politique & institutions — [source](https://fr.wikipedia.org/wiki/Convention_relative_aux_droits_de_l'enfant)*

**13. Depuis 2019, à partir de quel âge l’instruction est-elle obligatoire en France ?**  
✅ 3 ans · ❌ 6 ans · 5 ans · 2 ans  
La loi de 2019 a abaissé l’âge de 6 à 3 ans. L’obligation dure jusqu’à 16 ans.  
*Rangée dans : Politique & institutions — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F1898)*

**15. En droit français, dans quelle catégorie se range un vol simple ?**  
✅ Un délit · ❌ Un crime · Une contravention · Une incivilité  
La loi distingue trois niveaux : contravention, délit et crime. Le vol simple est un délit, puni au maximum de 3 ans de prison et de 45 000 € d’amende.  
*Rangée dans : Politique & institutions — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F1523)*

**16. En plus de juger les mineurs délinquants, que peut faire un juge des enfants ?**  
✅ Protéger un mineur en danger · ❌ Prononcer un divorce · Exclure un élève du collège · Délivrer un passeport  
Ce magistrat spécialisé a été créé en 1945. La protection des mineurs en danger lui a été confiée en 1958.  
*Rangée dans : Politique & institutions — [source](https://fr.wikipedia.org/wiki/Juge_des_enfants)*

**17. Quelle aide paie tout ou partie de l’avocat d’une personne aux revenus modestes ?**  
✅ L’aide juridictionnelle · ❌ La prime d’activité · L’aide au logement · La caution judiciaire  
Selon les revenus, l’État paie la totalité ou une partie des frais d’avocat et de justice.  
*Rangée dans : Politique & institutions — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F18074)*

**18. En France, qui tranche un conflit entre un salarié et son employeur ?**  
✅ Le conseil de prud’hommes · ❌ Le tribunal de commerce · Le Conseil constitutionnel · Le tribunal de police  
Ses juges ne sont pas des magistrats de métier : ils représentent à égalité salariés et employeurs.  
*Rangée dans : Politique & institutions — [source](https://fr.wikipedia.org/wiki/Conseil_de_prud'hommes_(France))*

### argent_consommation (9)

**20. En France, combien de temps la loi laisse-t-elle pour changer d’avis après un achat en ligne ?**  
✅ 14 jours · ❌ 7 jours · 30 jours · 60 jours  
C’est le droit de rétractation, qui court après la réception du produit. Il a des exceptions, comme les billets de spectacle ou les vêtements sur mesure.  
*Rangée dans : Économie, marques & logos — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F10485)*

**21. Combien de temps dure en France la garantie légale de conformité d’un appareil neuf ?**  
✅ 2 ans · ❌ 6 mois · 1 an · 5 ans  
Cette garantie gratuite s’applique chez tous les vendeurs professionnels, même sans extension payante.  
*Rangée dans : Économie, marques & logos — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F11094)*

**22. Sur une étiquette alimentaire, dans quel ordre sont listés les ingrédients ?**  
✅ Du plus présent au moins présent · ❌ Du plus cher au moins cher · Par ordre alphabétique · Du plus sucré au moins sucré  
L’ordre suit le poids. Si le sucre arrive en premier, c’est l’ingrédient principal.  
*Rangée dans : Économie, marques & logos — [source](https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=CELEX:32011R1169)*

**23. Sur un yaourt, que signale la mention « À consommer jusqu’au » ?**  
✅ Une limite de sécurité à respecter · ❌ Une date de fabrication en usine · Un simple conseil sur le goût · Une date de livraison au magasin  
C’est la date limite de consommation. « À consommer de préférence avant », elle, ne concerne que la qualité.  
*Rangée dans : Économie, marques & logos — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F10990)*

**24. Quel code sert à identifier un compte bancaire pour recevoir un virement ?**  
✅ L’IBAN · ❌ L’ISBN · Le PIN · Le SIRET  
L’ISBN identifie un livre, le SIRET un établissement. Le code PIN, lui, ne se donne jamais.  
*Rangée dans : Économie, marques & logos — [source](https://fr.wikipedia.org/wiki/International_Bank_Account_Number)*

**25. Que dit-on d’un compte bancaire dont le solde est négatif ?**  
✅ Il est à découvert · ❌ Il est à terme · Il est en sursis · Il est en dépôt  
Un découvert est une dette envers la banque, qui peut entraîner des frais.  
*Rangée dans : Économie, marques & logos — [source](https://fr.wikipedia.org/wiki/Ouverture_de_cr%C3%A9dit)*

**26. Quel avantage ont les intérêts versés par le Livret A ?**  
✅ Ils échappent à l’impôt · ❌ Ils doublent chaque année · Ils sont payés en actions · Ils sont versés chaque jour  
Le Livret A existe depuis 1818. L’argent y reste disponible à tout moment, mais la somme déposée est plafonnée.  
*Rangée dans : Économie, marques & logos — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F34913/1_0)*

**27. Quand les intérêts gagnés rapportent à leur tour, comment les qualifie-t-on ?**  
✅ Composés · ❌ Simples · Fixes · Bruts  
Avec 100 € à 10 %, on a 110 € au bout d’un an, puis 121 € au bout de deux ans, et non 120 €.  
*Rangée dans : Économie, marques & logos — [source](https://fr.wikipedia.org/wiki/Int%C3%A9r%C3%AAts_compos%C3%A9s)*

**28. Sur une fiche de paie, lequel de ces montants est normalement le plus élevé ?**  
✅ Le salaire brut · ❌ Le salaire net · L’impôt prélevé · La cotisation retraite  
On retire du brut les cotisations sociales, puis l’impôt, pour obtenir la somme versée.  
*Rangée dans : Économie, marques & logos — [source](https://www.lafinancepourtous.com/pratique/vie-pro/salaries/contrat-de-travail-et-remuneration/votre-remuneration/salaire-du-brut-au-net/)*

### medias_information (8)

**29. Qu’est-ce que l’AFP, dont le nom apparaît dans de nombreux articles ?**  
✅ Une agence de presse · ❌ Une chaîne de télévision · Une agence de publicité · Une école de journalisme  
L’Agence France-Presse vend dépêches, photos et vidéos aux médias du monde entier.  
*Rangée dans : Politique & institutions — [source](https://fr.wikipedia.org/wiki/Agence_France-Presse)*

**30. De quelle année date la grande loi française sur la liberté de la presse ?**  
✅ 1881 · ❌ 1936 · 1905 · 1958  
La loi du 29 juillet 1881 fixe aussi des limites, comme l’interdiction de la diffamation.  
*Rangée dans : Révolutions & XIXe — [source](https://fr.wikipedia.org/wiki/Loi_du_29_juillet_1881_sur_la_libert%C3%A9_de_la_presse)*

**31. Quel nom donne-t-on à la première page d’un journal ?**  
✅ La une · ❌ La brève · L’édito · La pige  
Une pige est un article payé à l’unité, un édito donne l’avis du journal, une brève tient en quelques lignes.  
*Rangée dans : Langues & expressions — [source](https://fr.wikipedia.org/wiki/Une_(journalisme))*

**32. Quel nom d’animal désigne l’encadré qui cite l’éditeur et l’équipe d’un journal ?**  
✅ L’ours · ❌ Le lion · Le renard · Le coq  
Un « canard » désigne le journal lui-même, et l’ours rassemble les mentions légales.  
*Rangée dans : Langues & expressions — [source](https://fr.wikipedia.org/wiki/Ours_(imprimerie))*

**34. Quel droit permet à un journaliste de taire le nom de son informateur ?**  
✅ Le secret des sources · ❌ Le secret médical · Le droit de réponse · Le droit d’auteur  
Sans cette protection, beaucoup de témoins n’oseraient pas parler.  
*Rangée dans : Politique & institutions — [source](https://fr.wikipedia.org/wiki/Protection_des_sources_d'information_des_journalistes)*

**35. Quel outil aide à retrouver l’origine d’une photo vue en ligne ?**  
✅ La recherche d’image inversée · ❌ La navigation en mode privé · La compression des fichiers · Le partage de connexion  
On envoie l’image au moteur de recherche, qui montre où elle est déjà parue. Beaucoup de fausses photos sont de vieilles photos.  
*Rangée dans : Informatique & numérique — [source](https://www.rtbf.be/article/la-recherche-d-image-inversee-le-truc-du-professeur-faky-pour-retrouver-la-source-d-une-photo-11712474)*

**36. Qu’est-ce qu’un « deepfake » ?**  
✅ Une vidéo truquée par une IA · ❌ Un virus caché dans une photo · Un faux vendeur sur internet · Un article sans signature  
Le mot mélange « deep learning » (apprentissage profond) et « fake » (faux). L’image ou la voix peuvent aussi être truquées. En français, on dit hypertrucage.  
*Rangée dans : Informatique & numérique — [source](https://fr.wikipedia.org/wiki/Deepfake)*

**37. Quelle image désigne le fait de ne voir en ligne que des avis proches des siens ?**  
✅ La bulle de filtres · ❌ Le mur du son · La toile de fond · Le nuage de points  
Les algorithmes trient selon nos clics passés. L’expression vient d’Eli Pariser, vers 2011.  
*Rangée dans : Informatique & numérique — [source](https://fr.wikipedia.org/wiki/Bulle_de_filtres)*

### psychologie (9)

**38. Chez quel animal Ivan Pavlov a-t-il étudié le réflexe conditionné ?**  
✅ Le chien · ❌ Le rat · Le pigeon · Le singe  
Les chiens salivaient au son qui annonçait le repas, avant même de voir la nourriture.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Ivan_Pavlov)*

**39. Que montre-t-on à une personne lors du test de Rorschach ?**  
✅ Des taches d’encre · ❌ Des visages en colère · Des mots incomplets · Des figures à compter  
Ce test de 1921 est célèbre dans les films, mais sa valeur scientifique est très discutée.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Test_de_Rorschach)*

**40. Quel test sert à savoir si un animal reconnaît sa propre image ?**  
✅ Le test du miroir · ❌ Le test du labyrinthe · Le test du leurre · Le test du sifflet  
On pose une marque colorée sur l’animal : s’il la touche sur lui en se regardant, il s’est reconnu.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Test_du_miroir)*

**41. Quelle zone du cerveau est essentielle pour fabriquer de nouveaux souvenirs ?**  
✅ L’hippocampe · ❌ Le cervelet · Le bulbe olfactif · L’hypophyse  
Son nom vient de sa forme, qui rappelle l’animal marin.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Hippocampe_(cerveau))*

**42. Quelle mémoire retient un numéro juste le temps de le composer ?**  
✅ La mémoire de travail · ❌ La mémoire à long terme · La mémoire épisodique · La mémoire procédurale  
Elle garde peu d’éléments à la fois, pendant quelques secondes.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/M%C3%A9moire_de_travail)*

**43. Quel médecin viennois a fondé la psychanalyse ?**  
✅ Sigmund Freud · ❌ Carl Jung · Jean Piaget · Ivan Pavlov  
Il publie « L’Interprétation du rêve » en 1899. Beaucoup de ses idées sont aujourd’hui contestées.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Sigmund_Freud)*

**44. Comment appelle-t-on l’amélioration ressentie après avoir pris un faux médicament ?**  
✅ L’effet placebo · ❌ L’effet domino · L’effet papillon · L’effet secondaire  
C’est pour l’écarter qu’on compare un nouveau médicament à un comprimé sans substance active.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Effet_placebo)*

**45. Quel biais pousse à ne retenir que les informations qui nous donnent raison ?**  
✅ Le biais de confirmation · ❌ Le biais d’ancrage · Le biais du survivant · Le biais de disponibilité  
Pour l’éviter, on cherche exprès des preuves qui contredisent ce que l’on croit.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Biais_de_confirmation)*

**47. Quel mot désigne le fait de voir un visage dans un nuage ou une prise électrique ?**  
✅ La paréidolie · ❌ La synesthésie · La prosopagnosie · L’acrophobie  
Notre cerveau est très entraîné à repérer les visages, au point d’en voir partout. La prosopagnosie, à l’inverse, empêche de reconnaître les visages.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Par%C3%A9idolie)*

### philosophie (9)

**48. Quel philosophe a écrit l’allégorie de la caverne ?**  
✅ Platon · ❌ Aristote · Épicure · Zénon  
Des prisonniers prennent des ombres pour la réalité. Le texte se trouve dans « La République ».  
*Rangée dans : Préhistoire & Antiquité — [source](https://fr.wikipedia.org/wiki/All%C3%A9gorie_de_la_caverne)*

**49. Que signifie à l’origine le mot « philosophie » ?**  
✅ L’amour de la sagesse · ❌ La science de l’esprit · L’art de bien parler · L’étude des dieux  
Il vient du grec « philein » (aimer) et « sophia » (sagesse).  
*Rangée dans : Langues & expressions — [source](https://fr.wikipedia.org/wiki/Philosophie)*

**50. Quel philosophe grec vivait, dit-on, dans une grande jarre ?**  
✅ Diogène · ❌ Socrate · Platon · Thalès  
On raconte qu’il répondit à Alexandre le Grand : « Ôte-toi de mon soleil. »  
*Rangée dans : Préhistoire & Antiquité — [source](https://fr.wikipedia.org/wiki/Diog%C3%A8ne_de_Sinope)*

**51. Quel empereur romain a écrit « Pensées pour moi-même » ?**  
✅ Marc Aurèle · ❌ Jules César · Néron · Constantin  
Ce stoïcien notait en grec des conseils pour rester calme et juste, parfois pendant ses campagnes militaires.  
*Rangée dans : Préhistoire & Antiquité — [source](https://fr.wikipedia.org/wiki/Pens%C3%A9es_pour_moi-m%C3%AAme)*

**52. De quel penseur chinois les « Entretiens » rassemblent-ils les paroles ?**  
✅ Confucius · ❌ Lao Tseu · Sun Tzu · Zhuangzi  
Le livre a été composé par ses disciples. Il insiste sur le respect, l’étude et la vie en société.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Entretiens_de_Confucius)*

**53. Sur quoi porte le célèbre « pari » de Pascal ?**  
✅ L’existence de Dieu · ❌ La forme de la Terre · La fin de la monarchie · La vie sur la Lune  
Pascal, pionnier des probabilités, soutient que l’on a tout à gagner à croire.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Pari_de_Pascal)*

**54. Entre deux explications, laquelle le « rasoir d’Ockham » conseille-t-il de préférer ?**  
✅ La plus simple · ❌ La plus ancienne · La plus détaillée · La plus populaire  
On coupe les suppositions inutiles. Guillaume d’Ockham était un religieux franciscain anglais du XIVe siècle.  
*Rangée dans : Maths & logique — [source](https://fr.wikipedia.org/wiki/Rasoir_d'Ockham)*

**55. Quelle philosophe a parlé de « banalité du mal » après le procès du nazi Eichmann ?**  
✅ Hannah Arendt · ❌ Simone Weil · Simone de Beauvoir · Rosa Luxemburg  
Elle suivait le procès à Jérusalem en 1961 pour un magazine américain.  
*Rangée dans : XXe siècle — [source](https://fr.wikipedia.org/wiki/Hannah_Arendt)*

**56. Quel dilemme demande s’il faut dévier un véhicule pour sauver cinq personnes, mais en sacrifier une ?**  
✅ Le dilemme du tramway · ❌ Le dilemme du prisonnier · Le dilemme du hérisson · Le dilemme du menteur  
Il est revenu dans l’actualité avec les voitures autonomes.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Dilemme_du_tramway)*

### theatre (10)

**57. Dans une pièce de théâtre, à quoi sert une didascalie ?**  
✅ À indiquer le jeu des acteurs · ❌ À résumer l’acte précédent · À présenter l’auteur · À annoncer l’entracte  
Souvent en italique, elle précise un ton, un geste ou un décor. Elle n’est pas prononcée.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Didascalie_(th%C3%A9%C3%A2tre))*

**58. Comment nomme-t-on les paroles qu’un acteur adresse au public, à l’insu des autres personnages ?**  
✅ Un aparté · ❌ Une tirade · Un quiproquo · Une réplique  
Une tirade est une longue réplique, un quiproquo un malentendu.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Apart%C3%A9)*

**59. Vu depuis la salle, où se trouve le « côté cour » de la scène ?**  
✅ À droite · ❌ À gauche · Tout au fond · Tout devant  
À gauche se trouve le côté jardin. On retient « J.-C. », comme Jésus-Christ : jardin puis cour.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/C%C3%B4t%C3%A9_cour_et_c%C3%B4t%C3%A9_jardin)*

**60. Dans le théâtre classique, quelle unité s’ajoute à celles de temps et de lieu ?**  
✅ L’unité d’action · ❌ L’unité de décor · L’unité de langue · L’unité de costume  
Une seule intrigue, en un jour, en un seul endroit : c’est la règle des trois unités au XVIIe siècle.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/R%C3%A8gles_du_th%C3%A9%C3%A2tre_classique)*

**61. Quelle couleur est réputée porter malheur sur les scènes françaises ?**  
✅ Le vert · ❌ Le rouge · Le bleu · Le blanc  
On l’explique parfois par des teintures toxiques utilisées autrefois pour les costumes.  
*Rangée dans : Fêtes & traditions — [source](https://fr.wikipedia.org/wiki/Superstitions_au_th%C3%A9%C3%A2tre)*

**62. Quel nom porte le bâton avec lequel on frappe les trois coups ?**  
✅ Le brigadier · ❌ Le souffleur · Le régisseur · Le caporal  
Les trois coups annoncent traditionnellement le début du spectacle.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Trois_coups)*

**63. Quel valet de la commedia dell’arte porte un costume de losanges colorés ?**  
✅ Arlequin · ❌ Pantalon · Polichinelle · Scaramouche  
La commedia dell’arte, née en Italie, repose sur l’improvisation et des personnages masqués.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Arlequin)*

**64. Quelle troupe parisienne est surnommée « la maison de Molière » ?**  
✅ La Comédie-Française · ❌ L’Opéra-Comique · Le Théâtre du Soleil · Le Splendid  
Louis XIV l’a créée en 1680, sept ans après la mort de Molière. Son emblème est une ruche et sa devise « Être ensemble et être soi-même ».  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Com%C3%A9die-Fran%C3%A7aise)*

**65. Quel metteur en scène a créé le Festival d’Avignon en 1947 ?**  
✅ Jean Vilar · ❌ Louis Jouvet · Antoine Vitez · Patrice Chéreau  
Il voulait un théâtre pour tous, joué en plein air dans la cour du palais des Papes.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Festival_d'Avignon)*

**66. Quel spectacle japonais met en scène de grandes marionnettes manipulées à vue ?**  
✅ Le bunraku · ❌ Le kabuki · Le nô · Le rakugo  
Une marionnette principale peut être animée par trois manipulateurs. Le kabuki et le nô se jouent avec des acteurs, le rakugo avec un conteur seul.  
*Rangée dans : Littérature & auteurs — [source](https://fr.wikipedia.org/wiki/Bunraku)*

### danse_cirque (9)

**67. Combien de positions de base des pieds compte la danse classique ?**  
✅ Cinq · ❌ Deux · Huit · Douze  
Leur codification, au XVIIe siècle, est attribuée à Pierre Beauchamp, qui a donné des cours de danse à Louis XIV.  
*Rangée dans : Musique classique & opéra — [source](https://en.wikipedia.org/wiki/Pierre_Beauchamp)*

**68. Quel danseur étoile soviétique a demandé l’asile à la France à l’aéroport du Bourget en 1961 ?**  
✅ Rudolf Noureev · ❌ Vaslav Nijinski · Maurice Béjart · Serge Lifar  
Il dirigea plus tard le ballet de l’Opéra de Paris.  
*Rangée dans : Musique classique & opéra — [source](https://fr.wikipedia.org/wiki/Rudolf_Noureev)*

**69. Autour de quel estuaire le tango est-il né à la fin du XIXe siècle ?**  
✅ Le Río de la Plata · ❌ La Gironde · Le Saint-Laurent · La Tamise  
Le tango vient des quartiers populaires de Buenos Aires et de Montevideo.  
*Rangée dans : Musique populaire — [source](https://fr.wikipedia.org/wiki/Tango_(danse))*

**70. De quel pays vient le bharata natyam, danse très codifiée des mains et des yeux ?**  
✅ L’Inde · ❌ Le Japon · La Thaïlande · La Turquie  
Chaque geste des mains, appelé mudra, raconte une partie de l’histoire.  
*Rangée dans : Fêtes & traditions — [source](https://fr.wikipedia.org/wiki/Bharata_natyam)*

**71. Dans quelle ville le breakdance est-il né dans les années 1970 ?**  
✅ New York · ❌ Los Angeles · Londres · Détroit  
Il apparaît dans le quartier du Bronx, avec le hip-hop.  
*Rangée dans : Musique populaire — [source](https://fr.wikipedia.org/wiki/Breakdance)*

**72. Quelle danse a fait sa première apparition aux Jeux olympiques d’été à Paris en 2024 ?**  
✅ Le breaking · ❌ La salsa · Le rock acrobatique · Le tango  
Danseurs et danseuses s’affrontaient en duels, jugés par un jury.  
*Rangée dans : Athlétisme & JO — [source](https://fr.wikipedia.org/wiki/Breaking_aux_Jeux_olympiques_d'%C3%A9t%C3%A9_de_2024)*

**73. Dans quelle ville Philip Astley a-t-il créé le cirque moderne au XVIIIe siècle ?**  
✅ Londres · ❌ Paris · Moscou · Vienne  
Cet ancien cavalier militaire présentait des acrobaties à cheval sur une piste ronde.  
*Rangée dans : Fêtes & traditions — [source](https://fr.wikipedia.org/wiki/Philip_Astley)*

**74. Quel numéro de cirque Jules Léotard a-t-il inventé en 1859 ?**  
✅ Le trapèze volant · ❌ L’homme-canon · Le lancer de couteaux · La roue de la mort  
Il s’entraînait au-dessus de la piscine de son père. En anglais, le mot « leotard » désigne encore un justaucorps.  
*Rangée dans : Fêtes & traditions — [source](https://en.wikipedia.org/wiki/Jules_L%C3%A9otard)*

**75. Dans quelle ville la marionnette Guignol est-elle née vers 1808 ?**  
✅ Lyon · ❌ Lille · Marseille · Bordeaux  
On doit cette marionnette à Laurent Mourguet. Guignol, ouvrier de la soie, se moque des puissants.  
*Rangée dans : Fêtes & traditions — [source](https://fr.wikipedia.org/wiki/Guignol)*

### mode_textile (9)

**76. De quelle ville française vient le mot « denim », la toile des jeans ?**  
✅ Nîmes · ❌ Lyon · Reims · Rouen  
« Serge de Nîmes » est devenu « denim » en anglais. Le mot « jean » viendrait de Gênes, en Italie.  
*Rangée dans : Langues & expressions — [source](https://fr.wikipedia.org/wiki/Denim)*

**77. De quel arbre le ver à soie mange-t-il les feuilles ?**  
✅ Le mûrier · ❌ L’olivier · Le platane · Le peuplier  
Les chenilles tissent leur cocon après s’être gavées de ces feuilles. Au XVIIIe siècle, les Cévennes se sont couvertes de mûriers pour produire de la soie.  
*Rangée dans : Animaux — [source](https://fr.wikipedia.org/wiki/S%C3%A9riciculture)*

**78. De quel animal vient la laine de cachemire ?**  
✅ Une chèvre · ❌ Un lapin · Un lama · Un mouton  
On récolte au peigne le fin duvet d’hiver de la chèvre. Le lapin angora donne, lui, l’angora.  
*Rangée dans : Animaux — [source](https://fr.wikipedia.org/wiki/Ch%C3%A8vre_cachemire)*

**79. Quel motif de carreaux identifie un clan écossais sur un kilt ?**  
✅ Le tartan · ❌ Le vichy · Le damier · Le chevron  
Le vichy se reconnaît à ses petits carreaux de deux tons, comme sur les nappes.  
*Rangée dans : Fêtes & traditions — [source](https://fr.wikipedia.org/wiki/Tartan)*

**80. Quelle couturière a popularisé la « petite robe noire » dans les années 1920 ?**  
✅ Coco Chanel · ❌ Jeanne Lanvin · Sonia Rykiel · Nina Ricci  
En 1926, le magazine Vogue compare cette robe simple à la voiture Ford T.  
*Rangée dans : Économie, marques & logos — [source](https://fr.wikipedia.org/wiki/Petite_robe_noire)*

**81. Quel couturier a lancé en 1947 la silhouette appelée « New Look » ?**  
✅ Christian Dior · ❌ Pierre Cardin · Paul Poiret · Paco Rabanne  
Taille fine et jupe très ample : après les restrictions de la guerre, certaines robes demandaient des dizaines de mètres de tissu.  
*Rangée dans : Économie, marques & logos — [source](https://fr.wikipedia.org/wiki/New_Look)*

**82. À quoi le maillot de bain « bikini » doit-il son nom ?**  
✅ À un atoll du Pacifique · ❌ À une actrice italienne · À une plage du Brésil · À une danse des îles  
Louis Réard le lance en juillet 1946, quelques jours après un essai nucléaire américain sur l’atoll de Bikini.  
*Rangée dans : Langues & expressions — [source](https://fr.wikipedia.org/wiki/Bikini_(v%C3%AAtement))*

**83. Quel vêtement indien est une longue bande de tissu drapée autour du corps ?**  
✅ Le sari · ❌ Le poncho · Le kimono · Le boubou  
Un sari mesure souvent entre 5 et 9 mètres de long et se porte de nombreuses façons.  
*Rangée dans : Fêtes & traditions — [source](https://fr.wikipedia.org/wiki/Sari_(v%C3%AAtement))*

**84. Dans quel pays l’immeuble d’ateliers de couture Rana Plaza s’est-il effondré en 2013 ?**  
✅ Le Bangladesh · ❌ Le Vietnam · Le Pakistan · Le Maroc  
Plus de 1 100 personnes sont mortes. Le drame a révélé les conditions de travail derrière certains vêtements.  
*Rangée dans : Monde contemporain — [source](https://fr.wikipedia.org/wiki/Effondrement_du_Rana_Plaza)*

### transports (9)

**85. Quelles villes reliait la première ligne de TGV, ouverte en 1981 ?**  
✅ Paris et Lyon · ❌ Paris et Lille · Paris et Nantes · Paris et Strasbourg  
Les rames étaient orange. La ligne a été inaugurée par François Mitterrand en septembre 1981.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/LGV_Sud-Est)*

**86. Quelle ville a ouvert le premier métro du monde, en 1863 ?**  
✅ Londres · ❌ Paris · New York · Berlin  
Les premiers trains du métro de Londres étaient tirés par des locomotives à vapeur. Paris attend 1900.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/M%C3%A9tro_de_Londres)*

**87. Quel train légendaire relie Moscou à Vladivostok en une semaine environ ?**  
✅ Le Transsibérien · ❌ L’Orient-Express · Le Train bleu · Le Golden Arrow  
Avec près de 9 300 km, c’est l’une des plus longues lignes ferroviaires du monde.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Transsib%C3%A9rien)*

**88. De quelle couleur est en réalité la « boîte noire » d’un avion ?**  
✅ Orange · ❌ Noire · Bleue · Blanche  
Sa couleur vive aide à la retrouver après un accident.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Enregistreur_de_vol)*

**89. Quel avion de ligne franco-britannique volait à deux fois la vitesse du son ?**  
✅ Le Concorde · ❌ La Caravelle · L’Airbus A380 · Le Boeing 747  
Il reliait Paris à New York en environ trois heures et demie. Il a volé pour la dernière fois en 2003.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Concorde_(avion))*

**90. Quelle aviatrice a disparu dans le Pacifique en 1937 en tentant un tour du monde ?**  
✅ Amelia Earhart · ❌ Bessie Coleman · Hélène Boucher · Adrienne Bolland  
En 1932, elle avait été la première femme à traverser l’Atlantique seule en avion.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Amelia_Earhart)*

**91. Quel panneau de circulation est le seul à avoir huit côtés ?**  
✅ Le panneau stop · ❌ Le cédez-le-passage · Le sens interdit · Le sens unique  
Sa forme unique le rend reconnaissable même couvert de neige.  
*Rangée dans : Drapeaux & symboles — [source](https://public.codesrousseau.fr/conseils-pratiques/504-panneaux-du-code-de-la-route-comment-les-reconnaitre-et-les-comprendre.html)*

**92. Que signale un panneau triangulaire bordé de rouge, pointe en haut ?**  
✅ Un danger · ❌ Une interdiction · Une obligation · Un parking  
Le rond bordé de rouge interdit, le rond bleu oblige, le carré bleu informe.  
*Rangée dans : Drapeaux & symboles — [source](https://public.codesrousseau.fr/conseils-pratiques/504-panneaux-du-code-de-la-route-comment-les-reconnaitre-et-les-comprendre.html)*

**93. En France, à partir de quel âge peut-on conduire un cyclomoteur avec le permis AM ?**  
✅ 14 ans · ❌ 12 ans · 16 ans · 18 ans  
Le permis AM a remplacé le brevet de sécurité routière en 2013.  
*Rangée dans : Politique & institutions — [source](https://www.service-public.gouv.fr/particuliers/vosdroits/F2890)*

### mer_navigation (9)

**94. Sur un bateau, quand on regarde vers l’avant, où est bâbord ?**  
✅ À gauche · ❌ À droite · Derrière · Au milieu  
Tribord est à droite. En lisant « batterie » de gauche à droite, on trouve ba (bâbord) puis tri (tribord).  
*Rangée dans : Mers, déserts & repères — [source](https://fr.wikipedia.org/wiki/B%C3%A2bord_et_tribord)*

**95. De quelle couleur est le feu de navigation placé à tribord ?**  
✅ Vert · ❌ Rouge · Blanc · Jaune  
Le feu bâbord est rouge. La nuit, ces couleurs permettent de deviner dans quel sens avance un navire.  
*Rangée dans : Mers, déserts & repères — [source](https://www.digischool.fr/articles/bateau/feux-de-navigation-bateau/)*

**96. Quelle partie lourde, sous la coque, aide un voilier à ne pas se renverser ?**  
✅ La quille · ❌ Le gouvernail · La grand-voile · La proue  
Son poids fait contrepoids à la force du vent. Le gouvernail, lui, sert à changer de direction.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Quille_(bateau))*

**97. À quelle vitesse correspond un nœud, l’unité des marins ?**  
✅ Environ 1,9 km/h · ❌ Environ 0,5 km/h · Environ 5,5 km/h · Environ 10 km/h  
C’est un mille marin (1 852 m) par heure. Autrefois, on comptait les nœuds d’une corde qui se déroulait derrière le bateau.  
*Rangée dans : Mers, déserts & repères — [source](https://fr.wikipedia.org/wiki/Loch_(bateau))*

**98. Quel mot un navire en détresse répète-t-il trois fois à la radio ?**  
✅ Mayday · ❌ Tango · Roger · Bravo  
Il vient du français « m’aider ». « Tango » et « Bravo » sont des lettres de l’alphabet radio.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Mayday)*

**99. Que font les bénévoles de la SNSM ?**  
✅ Ils secourent les gens en mer · ❌ Ils construisent des phares · Ils contrôlent les pêcheurs · Ils pilotent des ferries  
La Société nationale de sauvetage en mer a été créée en 1967 et vit en partie de dons.  
*Rangée dans : Mers, déserts & repères — [source](https://fr.wikipedia.org/wiki/Soci%C3%A9t%C3%A9_nationale_de_sauvetage_en_mer)*

**100. En quelle année le paquebot Titanic a-t-il coulé ?**  
✅ 1912 · ❌ 1898 · 1925 · 1937  
Il a heurté un iceberg lors de son premier voyage. Environ 1 500 personnes sont mortes.  
*Rangée dans : XXe siècle — [source](https://fr.wikipedia.org/wiki/Titanic)*

**102. Comment Jeanne Barret a-t-elle pu participer à l’expédition de Bougainville, interdite aux femmes ?**  
✅ Déguisée en homme · ❌ Cachée dans la cale · En épousant un officier · Sur ordre du roi  
Partie début 1767 comme assistante du botaniste Philibert Commerson, elle est la première femme connue à avoir fait le tour du monde.  
*Rangée dans : Époque moderne — [source](https://fr.wikipedia.org/wiki/Jeanne_Barret)*

**103. Quelle course fait faire le tour du monde en solitaire, sans escale et sans assistance ?**  
✅ Le Vendée Globe · ❌ La Route du Rhum · La Coupe de l’America · La Solitaire du Figaro  
Elle part des Sables-d’Olonne tous les quatre ans. La première édition date de 1989.  
*Rangée dans : Mers, déserts & repères — [source](https://fr.wikipedia.org/wiki/Vend%C3%A9e_Globe)*

### agriculture (9)

**104. Sur un œuf, quel premier chiffre signale un élevage biologique ?**  
✅ 0 · ❌ 1 · 2 · 3  
1 veut dire plein air, 2 élevage au sol, 3 poules en cage.  
*Rangée dans : Gastronomie & cuisine — [source](https://fr.wikipedia.org/wiki/Marquage_des_%C5%93ufs)*

**105. Comment appelle-t-on une jeune vache qui n’a pas encore eu de veau ?**  
✅ Une génisse · ❌ Une brebis · Une pouliche · Une laie  
La brebis est la femelle du mouton, la pouliche une jeune jument, la laie la femelle du sanglier.  
*Rangée dans : Animaux — [source](https://fr.wikipedia.org/wiki/Vache)*

**106. Quelle vache à robe noire et blanche est la première race laitière en France ?**  
✅ La Prim’Holstein · ❌ La Normande · La Montbéliarde · La Charolaise  
La Normande et la Montbéliarde donnent aussi du lait, mais leurs taches sont brunes ou rousses. La Charolaise, blanche, est élevée surtout pour sa viande.  
*Rangée dans : Animaux — [source](https://fr.wikipedia.org/wiki/Prim'Holstein)*

**107. Quelle machine récolte les céréales en séparant le grain de la paille ?**  
✅ La moissonneuse-batteuse · ❌ La charrue à disques · Le semoir à grains · L’épandeur à fumier  
Elle réunit deux travaux autrefois séparés : couper la récolte (moissonner) et sortir les grains (battre).  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Moissonneuse-batteuse)*

**108. Comment nomme-t-on un paysage de prairies et de champs entourés de haies ?**  
✅ Le bocage · ❌ La garrigue · La steppe · La toundra  
Les haies abritent des animaux, coupent le vent et retiennent l’eau et la terre.  
*Rangée dans : Écologie & environnement — [source](https://fr.wikipedia.org/wiki/Bocage)*

**109. Quel minuscule insecte a ravagé les vignes françaises à partir des années 1860 ?**  
✅ Le phylloxéra · ❌ Le doryphore · Le criquet · Le frelon asiatique  
On a sauvé le vignoble en greffant les plants français sur des racines américaines résistantes.  
*Rangée dans : Plantes & botanique — [source](https://fr.wikipedia.org/wiki/Phyllox%C3%A9ra)*

**110. Quelle céréale est la plus produite dans le monde en tonnes ?**  
✅ Le maïs · ❌ Le blé · Le riz · L’avoine  
Plus de la moitié sert à nourrir les animaux d’élevage. Une autre partie devient de l’amidon ou du carburant.  
*Rangée dans : Plantes & botanique — [source](https://fr.wikipedia.org/wiki/C%C3%A9r%C3%A9ale)*

**111. Où se trouve la réserve mondiale de graines creusée dans une montagne gelée ?**  
✅ Au Svalbard, en Norvège · ❌ Au Yukon, au Canada · En Laponie, en Suède · En Sibérie, en Russie  
Ouverte en 2008, elle garde des doubles de semences du monde entier, en cas de catastrophe.  
*Rangée dans : Plantes & botanique — [source](https://www.croptrust.org/work/svalbard-global-seed-vault/)*

**112. Que garantit d’abord un fromage portant le label AOP ?**  
✅ Son lien avec un terroir précis · ❌ Sa production biologique · Son prix fixé par l’État · Sa fabrication à la ferme  
AOP signifie « appellation d’origine protégée ». Chaque étape se fait dans la même zone avec un savoir-faire reconnu.  
*Rangée dans : Gastronomie & cuisine — [source](https://www.agriculture.gouv.fr/aop-igp-tout-savoir-sur-les-signes-de-qualite-europeens)*

### metiers (9)

**113. Que fabrique et répare un luthier ?**  
✅ Des violons · ❌ Des serrures · Des montres · Des tonneaux  
Il s’occupe des instruments à cordes, comme les guitares. Le mot vient du luth.  
*Rangée dans : Culture générale — [source](https://fr.wikipedia.org/wiki/Luthier)*

**114. Sur quelle partie d’une maison travaille un couvreur ?**  
✅ Le toit · ❌ Les murs · Le sol · Les fenêtres  
Il pose tuiles, ardoises ou zinc et veille à ce que l’eau ne s’infiltre pas.  
*Rangée dans : Culture générale — [source](https://fr.wikipedia.org/wiki/Couvreur)*

**115. Que fait un maréchal-ferrant ?**  
✅ Il pose des fers aux chevaux · ❌ Il forge des grilles de jardin · Il commande une garnison · Il répare des voies ferrées  
Il pare aussi les sabots, qui poussent comme nos ongles.  
*Rangée dans : Culture générale — [source](https://fr.wikipedia.org/wiki/Mar%C3%A9chal-ferrant)*

**116. Quels artisans se forment en faisant un « Tour de France » de ville en ville ?**  
✅ Les compagnons · ❌ Les greffiers · Les cheminots · Les colporteurs  
Pendant ce voyage, le jeune est « aspirant » ; il devient compagnon après une épreuve. Le compagnonnage est inscrit au patrimoine immatériel de l’UNESCO depuis 2010.  
*Rangée dans : Culture générale — [source](https://ich.unesco.org/fr/RL/le-compagnonnage-reseau-de-transmission-des-savoirs-et-des-identites-par-le-metier-00441)*

**117. Quel professionnel rédige l’acte officiel de vente d’une maison ?**  
✅ Le notaire · ❌ L’architecte · Le greffier · Le préfet  
Il s’occupe aussi des successions et des contrats de mariage. Ses actes ont une valeur officielle.  
*Rangée dans : Culture générale — [source](https://fr.wikipedia.org/wiki/Notaire_en_France)*

**118. Quelle profession a réuni en 2022 les huissiers et les commissaires-priseurs judiciaires ?**  
✅ Commissaire de justice · ❌ Juge de proximité · Conseiller juridique · Greffier en chef  
Il peut dresser un constat, signifier une décision de justice ou vendre des biens aux enchères.  
*Rangée dans : Culture générale — [source](https://www.justice.gouv.fr/actualites/espace-presse/creation-profession-commissaire-justice)*

**119. Quel professionnel mesure les terrains et fixe leurs limites ?**  
✅ Le géomètre · ❌ Le géologue · Le graphologue · Le grutier  
Le géologue, lui, étudie les roches.  
*Rangée dans : Culture générale — [source](https://fr.wikipedia.org/wiki/G%C3%A9om%C3%A8tre-expert)*

**120. Quel spécialiste aide un élève dyslexique à mieux lire et écrire ?**  
✅ L’orthophoniste · ❌ L’orthodontiste · L’orthopédiste · L’ophtalmologue  
« Ortho » veut dire « droit, correct ». L’orthodontiste corrige la position des dents.  
*Rangée dans : Culture générale — [source](https://fr.wikipedia.org/wiki/Orthophonie)*

**121. Que sait déchiffrer un paléographe ?**  
✅ Les écritures anciennes · ❌ Les empreintes de pas · Les cartes marines · Les codes informatiques  
Il aide les historiens à lire et à dater des manuscrits.  
*Rangée dans : Culture générale — [source](https://fr.wikipedia.org/wiki/Pal%C3%A9ographie)*

### afrique_histoire_cultures (11)

**122. Quel empire dirigeait Mansa Moussa, souverain du XIVe siècle célèbre pour son or ?**  
✅ L’empire du Mali · ❌ L’empire du Ghana · L’empire songhaï · L’empire d’Éthiopie  
Son pèlerinage à La Mecque, en 1324, avec une immense caravane chargée d’or, a marqué les récits de l’époque.  
*Rangée dans : Moyen Âge — [source](https://fr.wikipedia.org/wiki/Mansa_Moussa)*

**123. Quelle ville du Mali est surnommée « la ville aux 333 saints » ?**  
✅ Tombouctou · ❌ Bamako · Djenné · Sikasso  
Elle fut un grand centre d’études aux XVe et XVIe siècles, et des milliers de manuscrits anciens y ont été conservés.  
*Rangée dans : Moyen Âge — [source](https://fr.wikipedia.org/wiki/Tombouctou)*

**124. Quel pays africain tire son nom d’une ancienne cité de pierre ?**  
✅ Le Zimbabwe · ❌ Le Cameroun · Le Sénégal · Le Tchad  
Les murs du Grand Zimbabwe, bâtis sans mortier, dépassent par endroits dix mètres de haut.  
*Rangée dans : Moyen Âge — [source](https://fr.wikipedia.org/wiki/Grand_Zimbabwe)*

**125. Quel royaume africain avait un célèbre régiment de femmes soldats ?**  
✅ Le Dahomey · ❌ Le Kongo · Le Buganda · L’Imerina  
Situé dans l’actuel Bénin, il a gardé ce régiment jusqu’à la fin du XIXe siècle. Les Européens appelaient ces femmes les « Amazones ».  
*Rangée dans : Révolutions & XIXe — [source](https://fr.wikipedia.org/wiki/Amazones_du_Dahomey)*

**126. Quel pays actuel abrite les pyramides de Méroé, bâties pour les souverains de Koush ?**  
✅ Le Soudan · ❌ La Libye · Le Tchad · L’Éthiopie  
Méroé compte environ 200 pyramides, plus petites et plus raides que celles d’Égypte. Des rois et des reines y sont enterrés.  
*Rangée dans : Préhistoire & Antiquité — [source](https://fr.wikipedia.org/wiki/M%C3%A9ro%C3%A9)*

**127. Quel pays a vaincu l’armée italienne à Adoua en 1896 et gardé son indépendance ?**  
✅ L’Éthiopie · ❌ La Tunisie · Le Soudan · Le Kenya  
La victoire de l’empereur Ménélik II est devenue un symbole de la lutte contre la colonisation, bien au-delà de l’Éthiopie.  
*Rangée dans : Révolutions & XIXe — [source](https://fr.wikipedia.org/wiki/Bataille_d'Adoua)*

**128. Quel nom a pris la colonie britannique de la Côte-de-l’Or, indépendante en 1957 ?**  
✅ Le Ghana · ❌ Le Togo · La Gambie · Le Kenya  
Kwame Nkrumah, premier dirigeant du pays, a choisi le nom d’un ancien empire africain, qui se trouvait plus au nord-ouest.  
*Rangée dans : XXe siècle — [source](https://fr.wikipedia.org/wiki/Ghana)*

**129. Comment s’appelait le Burkina Faso avant 1984 ?**  
✅ La Haute-Volta · ❌ Le Nyassaland · La Rhodésie · Le Zaïre  
Thomas Sankara a choisi ce nom, qui signifie « pays des hommes intègres ».  
*Rangée dans : XXe siècle — [source](https://fr.wikipedia.org/wiki/Burkina_Faso)*

**130. Quelle action a fait connaître la Kényane Wangari Maathai, prix Nobel de la paix 2004 ?**  
✅ La plantation d’arbres · ❌ La création d’écoles · La lutte contre le sida · La défense des éléphants  
Son Mouvement de la ceinture verte, fondé en 1977 avec des femmes des villages, a permis de planter plus de cinquante millions d’arbres.  
*Rangée dans : Monde contemporain — [source](https://fr.wikipedia.org/wiki/Wangari_Muta_Maathai)*

**131. En Afrique de l’Ouest, quel est le rôle d’un griot ?**  
✅ Transmettre récits et chants · ❌ Commander l’armée · Soigner les malades · Fabriquer des bijoux  
On naît griot, dans une famille de griots. Beaucoup accompagnent leurs récits à la kora, un instrument à cordes.  
*Rangée dans : Fêtes & traditions — [source](https://fr.wikipedia.org/wiki/Griot)*

**132. Quel pays produit les films de « Nollywood » ?**  
✅ Le Nigeria · ❌ Le Maroc · L’Afrique du Sud · Le Sénégal  
Le surnom imite Hollywood, avec le N de Nigeria. Ce pays tourne chaque année un très grand nombre de films.  
*Rangée dans : Cinéma — [source](https://fr.wikipedia.org/wiki/Cin%C3%A9ma_nig%C3%A9rian)*

### mondes_asie_amerique_oceanie (10)

**133. À quoi servaient les quipus, les cordelettes à nœuds des Incas ?**  
✅ À noter des nombres · ❌ À attacher les lamas · À pêcher en rivière · À mesurer la pluie  
La position et le type de nœud indiquaient les quantités. Ces cordelettes aidaient les Incas, qui n’avaient pas d’écriture comme la nôtre, à gérer leur empire.  
*Rangée dans : Époque moderne — [source](https://fr.wikipedia.org/wiki/Quipu)*

**134. Quel peuple amérindien a été déporté en 1838 sur la « Piste des larmes » ?**  
✅ Les Cherokees · ❌ Les Apaches · Les Navajos · Les Mohicans  
Chassés du sud-est des États-Unis, des milliers de Cherokees sont morts en route vers l’actuel Oklahoma. D’autres peuples, comme les Creeks et les Choctaws, ont aussi été déportés.  
*Rangée dans : Révolutions & XIXe — [source](https://www.nps.gov/articles/000/what-happened-on-the-trail-of-tears.htm)*

**135. Quel territoire canadien, créé en 1999, est peuplé en majorité d’Inuits ?**  
✅ Le Nunavut · ❌ Les Territoires du Nord-Ouest · Le Manitoba · Le Yukon  
Son nom signifie « notre terre » en inuktitut. Il est plus de trois fois plus grand que la France métropolitaine.  
*Rangée dans : Monde contemporain — [source](https://fr.wikipedia.org/wiki/Nunavut)*

**136. À quoi servaient les chinampas, ces îlots aménagés par les Aztèques sur un lac ?**  
✅ À cultiver des plantes · ❌ À rendre la justice · À enterrer les rois · À jouer à la balle  
On les appelle « jardins flottants », mais ils étaient fixés au fond du lac. Ils aidaient à nourrir Tenochtitlan, l’actuelle Mexico.  
*Rangée dans : Époque moderne — [source](https://en.wikipedia.org/wiki/Chinampa)*

**137. Quel amiral chinois a mené de grandes expéditions jusqu’en Afrique au XVe siècle ?**  
✅ Zheng He · ❌ Kubilai Khan · Sun Yat-sen · Lao She  
Entre 1405 et 1433, il commande sept voyages, bien avant l’arrivée de Vasco de Gama en Inde.  
*Rangée dans : Moyen Âge — [source](https://fr.wikipedia.org/wiki/Zheng_He)*

**138. Quel empereur s’est fait enterrer avec l’armée de terre cuite, près de Xi’an ?**  
✅ Qin Shi Huang · ❌ Kubilai Khan · Puyi · Kangxi  
C’est le premier empereur de Chine. Des paysans ont découvert cette armée en 1974 en creusant un puits ; elle compterait environ 8 000 statues.  
*Rangée dans : Préhistoire & Antiquité — [source](https://fr.wikipedia.org/wiki/Arm%C3%A9e_de_terre_cuite)*

**139. Quel pays est né en 1971 en se séparant du Pakistan ?**  
✅ Le Bangladesh · ❌ Le Népal · Le Sri Lanka · Le Bhoutan  
Il s’appelait auparavant le Pakistan oriental. Environ 1 600 km de territoire indien le séparaient du Pakistan occidental.  
*Rangée dans : XXe siècle — [source](https://fr.wikipedia.org/wiki/Guerre_de_lib%C3%A9ration_du_Bangladesh)*

**140. Des chefs de quel peuple ont signé en 1840 le traité de Waitangi avec la Couronne britannique ?**  
✅ Les Maoris · ❌ Les Kanaks · Les Aborigènes · Les Samoans  
Les versions anglaise et maorie du traité ne disent pas la même chose, ce qui nourrit encore des débats en Nouvelle-Zélande.  
*Rangée dans : Révolutions & XIXe — [source](https://fr.wikipedia.org/wiki/Trait%C3%A9_de_Waitangi)*

**141. Quel est le nom maori de la Nouvelle-Zélande ?**  
✅ Aotearoa · ❌ Uluru · Rapa Nui · Viti Levu  
On le traduit souvent par « long nuage blanc ». Rapa Nui est l’île de Pâques.  
*Rangée dans : Pays & capitales — [source](https://fr.wikipedia.org/wiki/Nouvelle-Z%C3%A9lande)*

**142. Quel instrument à vent en bois creux est joué par les Aborigènes du nord de l’Australie ?**  
✅ Le didgeridoo · ❌ Le cor des Alpes · L’ocarina · La flûte de Pan  
Il est souvent creusé par des termites dans un tronc d’eucalyptus.  
*Rangée dans : Fêtes & traditions — [source](https://fr.wikipedia.org/wiki/Didjeridoo)*

### femmes_sciences (10)

**143. Quelle scientifique est liée au « cliché 51 », image clé pour découvrir la structure de l’ADN ?**  
✅ Rosalind Franklin · ❌ Marie Curie · Jane Goodall · Dorothy Hodgkin  
Son étudiant Raymond Gosling a pris ce cliché aux rayons X en 1952. Franklin est morte en 1958, quatre ans avant le prix Nobel remis à Watson, Crick et Wilkins.  
*Rangée dans : Chimie — [source](https://fr.wikipedia.org/wiki/Clich%C3%A9_51)*

**144. Quel virus Françoise Barré-Sinoussi a-t-elle contribué à découvrir en 1983 ?**  
✅ Celui du sida · ❌ Celui de la grippe · Celui d’Ebola · Celui de la rage  
Ce virus s’appelle le VIH. Elle a reçu le prix Nobel de médecine en 2008, partagé notamment avec Luc Montagnier.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Fran%C3%A7oise_Barr%C3%A9-Sinoussi)*

**145. Quel outil a valu le prix Nobel de chimie 2020 à Emmanuelle Charpentier et Jennifer Doudna ?**  
✅ Des ciseaux à ADN · ❌ Un microscope à rayons X · Un scanner du cerveau · Un vaccin à avaler  
Leur méthode, CRISPR-Cas9, permet de couper l’ADN à un endroit choisi.  
*Rangée dans : Chimie — [source](https://fr.wikipedia.org/wiki/Emmanuelle_Charpentier)*

**146. Quelle chercheuse née en Hongrie a reçu le prix Nobel de médecine 2023 pour ses travaux sur l’ARN messager ?**  
✅ Katalin Karikó · ❌ Barbara McClintock · Rita Levi-Montalcini · Gerty Cori  
Longtemps peu soutenue, elle a partagé ce prix avec Drew Weissman. Leurs travaux ont permis les vaccins à ARN messager contre le Covid-19.  
*Rangée dans : Corps humain & santé — [source](https://fr.wikipedia.org/wiki/Katalin_Karik%C3%B3)*

**147. Que cherchait Mary Anning sur les falaises anglaises de Lyme Regis au XIXe siècle ?**  
✅ Des fossiles · ❌ Des diamants · Des épaves · Des algues  
Encore enfant, elle met au jour avec son frère un squelette d’ichtyosaure.  
*Rangée dans : Géologie & minéraux — [source](https://fr.wikipedia.org/wiki/Mary_Anning)*

**148. Qu’a dessiné la géologue Marie Tharp à partir des années 1950 ?**  
✅ La carte des fonds marins · ❌ Le plan des volcans d’Islande · L’atlas des nuages · Le relief de la planète Mars  
Ses cartes, faites avec Bruce Heezen, ont révélé une longue vallée au milieu de la dorsale atlantique : un indice fort que les continents s’écartent.  
*Rangée dans : Géologie & minéraux — [source](https://fr.wikipedia.org/wiki/Marie_Tharp)*

**149. Quel type d’astre Jocelyn Bell a-t-elle découvert en 1967 alors qu’elle était étudiante ?**  
✅ Un pulsar · ❌ Une comète · Une exoplanète · Un trou noir  
Le prix Nobel de 1974 a récompensé son directeur de thèse, mais pas elle.  
*Rangée dans : Astronomie & espace — [source](https://fr.wikipedia.org/wiki/Jocelyn_Bell)*

**150. Qu’a calculé la mathématicienne Katherine Johnson pour la NASA ?**  
✅ Des trajectoires de vols spatiaux · ❌ Des doses de médicaments · Des prévisions de tornades · Des plans d’ordinateurs  
L’astronaute John Glenn exigea qu’elle vérifie les calculs de l’ordinateur avant son vol. Le film « Les Figures de l’ombre » raconte son histoire.  
*Rangée dans : Astronomie & espace — [source](https://fr.wikipedia.org/wiki/Katherine_Johnson)*

**151. Quel savant Émilie du Châtelet a-t-elle traduit en français au XVIIIe siècle ?**  
✅ Isaac Newton · ❌ Galilée · Euclide · Archimède  
Sa traduction commentée des « Principia » est restée longtemps la référence en français.  
*Rangée dans : Physique — [source](https://fr.wikipedia.org/wiki/%C3%89milie_du_Ch%C3%A2telet)*

**152. Quelle récompense la mathématicienne Maryam Mirzakhani a-t-elle été la première femme à recevoir, en 2014 ?**  
✅ La médaille Fields · ❌ Le prix Nobel de physique · Le prix Turing · Le prix Abel  
Cette médaille récompense tous les quatre ans des mathématiciens de 40 ans au plus. Il n’existe pas de prix Nobel de mathématiques.  
*Rangée dans : Maths & logique — [source](https://fr.wikipedia.org/wiki/Maryam_Mirzakhani)*

### outremer_francophonie (9)

**153. Dans quel océan se trouve l’île française de Mayotte ?**  
✅ L’océan Indien · ❌ L’océan Pacifique · L’océan Atlantique · L’océan Austral  
Située entre Madagascar et le continent africain, elle est devenue en 2011 le 101e département français.  
*Rangée dans : Mers, déserts & repères — [source](https://www.emploipublic.fr/article/zoom-mayotte-101e-departement-francais-eea-5228)*

**154. Quel volcan de La Réunion compte parmi les plus actifs du monde ?**  
✅ Le piton de la Fournaise · ❌ Le piton des Neiges · La montagne Pelée · La Soufrière  
Ses coulées de lave atteignent parfois l’océan. Le piton des Neiges, sur la même île, est endormi ; les deux autres volcans sont aux Antilles.  
*Rangée dans : Reliefs, fleuves & climats — [source](https://fr.wikipedia.org/wiki/Piton_de_la_Fournaise)*

**155. Près de quel pays se trouve l’archipel français de Saint-Pierre-et-Miquelon ?**  
✅ Le Canada · ❌ Le Brésil · Madagascar · L’Australie  
Il est tout près de l’île de Terre-Neuve. C’est le dernier morceau de la Nouvelle-France resté français.  
*Rangée dans : Pays & capitales — [source](https://fr.wikipedia.org/wiki/Saint-Pierre-et-Miquelon)*

**156. Quelle ville est le chef-lieu de la Martinique ?**  
✅ Fort-de-France · ❌ Pointe-à-Pitre · Basse-Terre · Saint-Denis  
Elle est devenue la grande ville de l’île après la destruction de Saint-Pierre par l’éruption de la montagne Pelée, en 1902.  
*Rangée dans : Pays & capitales — [source](https://fr.wikipedia.org/wiki/Fort-de-France)*

**158. Sur quelle île se trouve Papeete, le chef-lieu de la Polynésie française ?**  
✅ Tahiti · ❌ Bora-Bora · Moorea · Nuku Hiva  
Les 118 îles de la Polynésie française sont dispersées sur environ 5 millions de km² d’océan, près de la moitié de la surface de l’Europe.  
*Rangée dans : Pays & capitales — [source](https://fr.wikipedia.org/wiki/Polyn%C3%A9sie_fran%C3%A7aise)*

**159. Quel gouverneur né à Cayenne a rallié le Tchad à la France libre dès août 1940 ?**  
✅ Félix Éboué · ❌ Gaston Monnerville · Victor Schœlcher · Blaise Diagne  
Le 26 août 1940, il apporte au général de Gaulle l’un de ses premiers territoires. Il est entré au Panthéon en 1949, le même jour que Victor Schœlcher.  
*Rangée dans : XXe siècle — [source](https://fr.wikipedia.org/wiki/F%C3%A9lix_%C3%89bou%C3%A9)*

**160. À quelle date célèbre-t-on la Journée internationale de la francophonie ?**  
✅ Le 20 mars · ❌ Le 8 mars · Le 22 avril · Le 20 novembre  
Elle rappelle la création, le 20 mars 1970 à Niamey, au Niger, de l’agence de coopération devenue l’Organisation internationale de la francophonie.  
*Rangée dans : Langues & expressions — [source](https://fr.wikipedia.org/wiki/Organisation_internationale_de_la_francophonie)*

**161. Au Québec, que veut dire « magasiner » ?**  
✅ Faire des achats · ❌ Lire une revue · Ranger un entrepôt · Travailler en usine  
Le mot vient de « magasin ». En France, on dit plutôt « faire les magasins » ou « faire du shopping ».  
*Rangée dans : Langues & expressions — [source](https://fr.wiktionary.org/wiki/magasiner)*

**162. En Belgique, quel nombre désigne le mot « septante » ?**  
✅ 70 · ❌ 60 · 80 · 90  
On dit aussi « septante » en Suisse, et « nonante » pour 90.  
*Rangée dans : Langues & expressions — [source](https://dictionnaire-academie.fr/article/A9S1279)*

### technologie_college (8)

**163. À quoi sert le cahier des charges avant de fabriquer un objet ?**  
✅ À décrire les besoins à satisfaire · ❌ À noter les heures de travail · À calculer le prix de vente · À recopier le mode d’emploi  
Il indique ce que l’objet doit faire et les contraintes à respecter : taille, coût, sécurité, matériaux…  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Cahier_des_charges)*

**164. Pourquoi construit-on un prototype ?**  
✅ Pour tester avant de produire · ❌ Pour remplacer une pièce · Pour emballer le produit · Pour décorer le magasin  
Ce premier exemplaire permet de repérer les défauts tant qu’il est facile de les corriger.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Prototype)*

**165. Quelle est la première étape du cycle de vie d’un téléphone ?**  
✅ L’extraction des matières · ❌ L’assemblage en usine · Le transport en bateau · La vente en magasin  
Un smartphone contient environ 70 matériaux différents. Sa fabrication émet bien plus de gaz à effet de serre que son utilisation.  
*Rangée dans : Inventions & technologies — [source](https://www.insee.fr/fr/statistiques/8616809)*

**166. Comment une imprimante 3D fabrique-t-elle un objet ?**  
✅ Par ajout de couches · ❌ Par découpe au laser · Par moulage à chaud · Par pliage de feuilles  
On parle de fabrication additive : on ajoute de la matière au lieu d’en enlever.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Impression_3D)*

**167. Dans un robot, quel composant est un actionneur ?**  
✅ Un moteur · ❌ Un bouton · Un thermomètre · Une caméra  
Un actionneur agit, un capteur mesure. Le bouton, le thermomètre et la caméra informent le robot.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/Actionneur)*

**168. Quel composant permet à un robot d’éviter un mur sans le toucher ?**  
✅ Un capteur à ultrasons · ❌ Un haut-parleur · Une batterie rechargeable · Un voyant lumineux  
Il envoie un son trop aigu pour nos oreilles et mesure le temps de retour de l’écho, un peu comme la chauve-souris.  
*Rangée dans : Inventions & technologies — [source](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/ressources/pedagogiques/18030/18030-le-capteur-ultra-son.pdf)*

**169. Dans quelle pièce de théâtre de 1920 le mot « robot » est-il apparu ?**  
✅ R.U.R. · ❌ Ubu roi · Knock · Cyrano de Bergerac  
Il vient du tchèque « robota », la corvée ou le travail forcé. L’auteur, Karel Čapek, a repris une idée de son frère Josef.  
*Rangée dans : Inventions & technologies — [source](https://fr.wikipedia.org/wiki/R._U._R.)*

**170. Comment fabrique-t-on le contreplaqué, un matériau courant en bricolage ?**  
✅ En collant de fines feuilles de bois · ❌ En sciant un seul tronc en planches · En moulant du plastique fondu · En pressant de la pâte à papier  
Le sens des fibres est croisé d’une feuille à l’autre : le panneau se déforme moins et résiste mieux qu’une planche ordinaire.  
*Rangée dans : Inventions & technologies — [source](https://www.futura-sciences.com/maison/definitions/maison-contreplaque-10606/)*
