# Questions à valeurs variables

But : à la place d'une question figée, un modèle qui retire ses nombres ou ses mots à chaque partie. L'énoncé, la bonne réponse, les trois mauvaises réponses et l'explication changent ensemble.

**Branché dans le jeu le 24/12/2026, sur l'ordinateur seulement (rien en ligne).** Les modèles sont dans `src/data/questions/modeles.js`, le branchement dans `src/logic/questionsVariables.js`.

- 634 questions de la base sur les 649 couvertes sont remplacées au tirage. Les 15 autres restent telles quelles : le modèle serait trop dur pour leur niveau.
- Les 30 familles nouvelles s'ajoutent aux matières concernées. Celles de lycée restent hors des matières scolaires.
- Rien n'est ajouté dans la base : le lien se fait par le numéro de la question. La désactiver dans l'éditeur retire aussi sa variante. Modifier son texte n'a pas d'effet sur la variante.
- Version anglaise : 121 modèles de calcul et de sciences sont traduits (`modelesAnglais.js`, qui réunit `modelesEn1.js`, `modelesEn2.js` et `modelesEn3.js`). Elle rejoue les mêmes tirages que le français. Sans version anglaise, le jeu en anglais pose la question traduite d'origine. Contrôle : `node scripts/audit-questions/tester-anglais.mjs src/data/questions/modelesEn1.js src/data/questions/modelesEn2.js src/data/questions/modelesEn3.js`. Modifier un modèle français oblige à modifier sa version anglaise.
- Anglais, allemand, espagnol : bloqués en ligne tant que `RELUS` vaut `false` dans `questionsVariables.js`.
- Ces 54 modèles de langue ont été relus par des agents le 24/12/2026 : 64 corrections appliquées (anglais 43, allemand 11, espagnol 10). Aucune bonne réponse n'était fausse, mais certaines « mauvaises » réponses étaient acceptables (« more easy », « drank », « leafs », « die Lehrer »).
- Points laissés à un professeur : niveau de l'heure et du présent en allemand, « Umlaut » appelé « tréma » ; niveau du présent en -ing et de « as… as » en anglais ; `gustar`, nom du temps « pretérito », ordre des mots et niveaux en espagnol.

La partie « Ce qu'il faudrait changer dans le jeu », plus bas, est l'étude faite avant le branchement.

## L'essentiel

- La base contient 13 074 questions. 1 497 ont été repérées comme transformables.
- **274 modèles sont écrits. Ils couvrent 649 questions actuelles** : 303 des 362 questions de calcul repérées, 334 des 505 questions de langue, et quelques autres.
- 30 modèles portent sur des familles nouvelles, sans question actuelle à remplacer.
- Les 274 modèles peuvent produire plus de 450 000 questions différentes. La répartition est très inégale : la moitié des modèles donne moins de 85 questions, 47 en donnent moins de 25, et 40 en donnent plus de 1 000.
- 123 questions voisines sont à garder telles quelles : une définition ou une formule ne se retire pas au sort. Leurs numéros sont dans le champ `liees` de chaque modèle.
- Les familles du type « capitale → pays » ou « tableau → peintre » ne sont pas faites. Il faut d'abord une liste de données fiable (voir plus bas).

## Combien de questions, dans quelles matières

| Matière | Questions en base | Repérées | dont calcul | dont langue | dont table (exemples) | Déjà couvertes par un modèle |
|---|---|---|---|---|---|---|
| Mathématiques | 215 | 177 | 175 | 0 | 2 | 178 |
| Français | 211 | 163 | 0 | 163 | 0 | 129 |
| Maths et logique (culture G) | 130 | 85 | 79 | 0 | 6 | 79 |
| Anglais | 121 | 118 | 0 | 118 | 0 | 67 |
| Espagnol | 113 | 98 | 0 | 90 | 8 | 60 |
| Allemand | 110 | 91 | 0 | 88 | 3 | 56 |
| Langues et expressions | 245 | 60 | 0 | 45 | 15 | 21 |
| Hardcore | 117 | 54 | 35 | 1 | 18 | 18 |
| SVT | 296 | 50 | 19 | 0 | 31 | 15 |
| Jeux de société | 202 | 15 | 6 | 0 | 9 | 5 |
| Informatique | 132 | 15 | 8 | 0 | 7 | 5 |
| Athlétisme et JO | 145 | 11 | 5 | 0 | 6 | 4 |
| Tennis | 126 | 6 | 3 | 0 | 3 | 3 |
| Photographie | 226 | 6 | 3 | 0 | 3 | 3 |
| Football | 130 | 20 | 2 | 0 | 18 | 2 |
| Sports collectifs | 199 | 8 | 2 | 0 | 6 | 2 |
| Chimie | 171 | 14 | 1 | 0 | 13 | 1 |
| Cuisine | 296 | 10 | 1 | 0 | 9 | 1 |
| 65 autres thèmes (cinéma, peinture, drapeaux, jeux vidéo…) | 9765 | 496 | 23 | 0 | 473 | 0 |
| **Total des matières concernées** | **12950** | **1497** | **362** | **505** | **630** | **649** |

La colonne « table » est un minimum. Pour ces familles, seuls trois exemples environ ont été relevés à chaque fois. Le nombre réel est nettement plus grand (estimations plus bas).

Le total des questions couvertes dépasse un peu, dans certaines matières, celui des questions repérées : cinq questions ont été ajoutées en écrivant les modèles.

## Ce qui a été contrôlé

- Le testeur a fait 3 000 tirages par modèle : aucune erreur, toujours quatre réponses différentes.
- Pour 179 modèles sur 274 (calculs, dates, sciences, nombres en lettres), un second programme, écrit à part, a relu le texte de chaque énoncé et refait le calcul sur 3 000 tirages. La bonne réponse est juste et aucune mauvaise réponse n'est égale à la bonne, même écrite autrement.
- Les 95 autres modèles (grammaire, conjugaison, vocabulaire) ont été relus à l'œil, au moins cinq tirages chacun. Ils n'ont pas de contrôle automatique du fond.
- **À faire relire quand même par un collègue de langue : les modèles d'anglais, d'allemand et d'espagnol.** Quelques phrases tirées au sort sont correctes mais un peu artificielles.

## Les modèles, famille par famille

« Questions actuelles » compte les questions que le modèle peut remplacer. « Variantes » compte les couples énoncé et bonne réponse différents, sur 40 000 tirages. Les mauvaises réponses varient en plus.

Un même modèle peut servir plusieurs matières. Il est rangé ici dans celle où il remplace le plus de questions.

### Mathématiques (96 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Multiplier un nombre à deux chiffres (`multiplication-mentale`) | 6e | 3 | n° 1892 : Combien font 12 × 5 ? | Combien font 45 × 4 ? **180** (faux : 165 ; 170 ; 190) | 98 |
| Soustraire à partir d’un millier (`soustraction-complement`) | 6e | 2 | n° 1899 : Combien font 1 000 − 376 ? | Combien font 3 000 − 724 ? **2 276** (faux : 2 286 ; 2 386 ; 2 266) | environ 2 600 |
| Double et moitié (`double-moitie`) | 6e | 4 | n° 1903 : Quel est le double de 3,5 ? | Quelle est la moitié de 4,8 ? **2,4** (faux : 2,8 ; 9,6 ; 3,4) | environ 350 |
| Ce que représente un chiffre (`valeur-chiffre`) | 6e | 1 | n° 1894 : Combien vaut le chiffre 7 dans le nombre 3 745 ? | Que représente le chiffre 5 dans le nombre 5 263 ? **5 milliers** (faux : 5 unités ; 5 dizaines ; 5 centaines) | plus de 8 000 |
| Fraction décimale et écriture à virgule (`fraction-decimale`) | 6e | 2 | n° 1895 : Quelle est l'écriture décimale de la fraction 3/10 ? | Quelle est l’écriture décimale de la fraction 25/1 000 ? **0,025** (faux : 0,25 ; 0,0025 ; 2,5) | environ 270 |
| Heures et minutes (`duree-minutes`) | 6e | 1 | n° 1896 : Combien de minutes y a-t-il dans 2 heures et demie ? | 75 minutes, combien cela fait-il en heures et minutes ? **1 h 15 min** (faux : 1 h 25 min ; 2 h 15 min ; 1 h 05 min) | environ 110 |
| Fraction d’heure (`fraction-heure`) | 6e | 1 | n° 1908 : Combien vaut 3/4 d'heure en minutes ? | Combien vaut 1/6 d’heure en minutes ? **10 min** (faux : 16 min ; 50 min ; 15 min) | 31 |
| Additionner et soustraire des décimaux (`decimaux-somme`) | 6e | 2 | n° 1902 : Combien font 0,5 + 0,25 ? | Combien font 7,5 + 4,88 ? **12,38** (faux : 11,93 ; 12,48 ; 12,28) | plus de 8 000 |
| Priorités opératoires (`priorites`) | 6e | 4 | n° 1906 : Quel est le résultat de 6 × 7 + 8 ? | Combien font 9 × (7 + 9) ? **144** (faux : 72 ; 25 ; 567) | environ 2 700 |
| Nombre compris entre deux autres (`decimal-encadre`) | 6e | 1 | n° 1911 : Quel nombre décimal est compris entre 2 et 3 ? | Quel nombre est compris entre 3 et 4 ? **3,8** (faux : 5,8 ; 38 ; 2,8) | environ 1 600 |
| Milieu de deux points d’une droite graduée (`milieu-graduation`) | 6e | 1 | n° 2213 : Sur une demi-droite graduée, à quelle abscisse se trouve le point situé entre 3 et 4, à mi-chemin ? | Sur une droite graduée, quelle est l’abscisse du point situé juste au milieu entre 5 et 9 ? **7** (faux : 5,1 ; 8 ; 6,5) | environ 170 |
| Trouver l’échelle d’une carte (`echelle-trouver`) | 6e | 1 | n° 2194 : Quelle est l'échelle d'une carte sur laquelle 1 cm représente 2 km dans la réalité ? | Sur une carte, 1 cm représente 5 km dans la réalité. Quelle est l’échelle ? **1/500 000** (faux : 1/50 000 ; 1/5 000 000 ; 1/5 000) | 17 |
| Longueur réelle à partir d’une échelle (`echelle-longueur`) | 6e | 1 | n° 1503 : Sur un plan à l'échelle 1/100, une longueur de 5 cm représente en réalité : | Sur une carte à l’échelle 1/100 000, une longueur mesure 6 cm. Combien mesure-t-elle en réalité ? **6 km** (faux : 60 km ; 0,6 km ; 600 km) | 99 |
| Pourcentage d’un nombre (`pourcentage-nombre`) | 6e | 6 | n° 2195 : Dans une classe de 25 élèves, 20 % font de l'allemand. Combien d'élèves font de l'allemand ? | Combien font 20 % de 360 ? **72** (faux : 20 ; 288 ; 720) | environ 1 300 |
| Prix après une baisse ou une hausse (`prix-remise`) | 4e | 3 | n° 15766 : Un article coûte 40 euros et bénéficie d'une réduction de 25 %. Quel est le nouveau prix ? | Un article à 60 € augmente de 30 %. Quel est son nouveau prix ? **78 €** (faux : 90 € ; 18 € ; 42 €) | environ 210 |
| Exprimer une proportion en pourcentage (`proportion-pourcentage`) | 5e | 2 | n° 1509 : Dans une classe de 20 élèves, 5 sont gauchers. La fréquence de gauchers est : | Sur 60 élèves, 45 sont gauchers. Quel pourcentage cela représente-t-il ? **75 %** (faux : 45 % ; 25 % ; 85 %) | environ 620 |
| Prix de plusieurs objets identiques (`prix-unitaire`) | 6e | 1 | n° 2196 : Un stylo coûte 3 €. Combien coûtent 7 stylos identiques ? | Un crayon coûte 2,50 €. Combien coûtent 7 crayons identiques ? **17,50 €** (faux : 9,50 € ; 20 € ; 15 €) | environ 620 |
| Proportionnalité (règle de trois) (`proportionnalite`) | 5e | 2 | n° 1024 : Si 4 stylos coûtent 6 €, combien coûtent 10 stylos ? | 8 cartes postales coûtent 12 €. Combien coûtent 5 cartes postales au même prix ? **7,50 €** (faux : 9 € ; 6 € ; 10,50 €) | environ 2 900 |
| Convertir des longueurs (`conversion-longueur`) | 6e | 1 | n° 1528 : 2,5 km correspondent à : | 47 dm, combien cela fait-il en m ? **4,7 m** (faux : 0,047 m ; 47 m ; 470 m) | environ 1 200 |
| Convertir des masses (`conversion-masse`) | 6e | 1 | n° 2197 : Combien de grammes y a-t-il dans 2,5 kg ? | 7 100 g, combien cela fait-il en kg ? **7,1 kg** (faux : 710 kg ; 71 kg ; 0,71 kg) | environ 740 |
| Convertir des contenances et des volumes (`conversion-contenance`) | 6e | 2 | n° 2198 : Combien de millilitres y a-t-il dans 1,5 L ? | 5 L, combien cela fait-il en cL ? **500 cL** (faux : 50 000 cL ; 5 000 cL ; 5 cL) | environ 1 500 |
| Comparer des décimaux (`comparer-decimaux`) | 6e | 2 | n° 2199 : Quel est le plus grand nombre parmi 3,5 ; 3,45 ; 3,409 et 3,6 ? | Quel est le plus grand de ces nombres ? **2,6** (faux : 2,335 ; 2,44 ; 2,5) | environ 5 800 |
| Choisir le bon signe (`signe-comparaison`) | 6e | 1 | n° 2200 : Quel signe complète : 7,8 … 7,80 ? | Quel signe complète : 7,1 … 7,01 ? **>** (faux : < ; = ; On ne peut pas savoir) | environ 2 700 |
| Fraction d’une quantité (`fraction-quantite`) | 6e | 3 | n° 2201 : Quel est le quart de 60 ? | Combien valent les trois quarts de 8 ? **6** (faux : 2 ; 24 ; 10) | environ 220 |
| Reconnaître un multiple (`reconnaitre-multiple`) | 6e | 1 | n° 2202 : Parmi ces nombres, lequel est un multiple de 9 ? | Lequel de ces nombres est un multiple de 4 ? **40** (faux : 41 ; 30 ; 42) | 72 |
| Divisible à la fois par deux nombres (`double-divisibilite`) | 6e | 1 | n° 2203 : Quel nombre est divisible à la fois par 2 et par 5 ? | Quel nombre est divisible à la fois par 2 et par 3 ? **36** (faux : 40 ; 93 ; 53) | 76 |
| Trouver un diviseur (`trouver-diviseur`) | 5e | 1 | n° 1496 : Par lequel de ces nombres 45 est-il divisible ? | Par lequel de ces nombres 75 est-il divisible ? **3** (faux : 7 ; 2 ; 10) | environ 280 |
| Décomposer en facteurs premiers (`decomposition-premiers`) | 3e | 1 | n° 1066 : La décomposition de 60 en facteurs premiers est : | Quelle est la décomposition de 189 en facteurs premiers ? **3³ × 7** (faux : 2 × 3³ × 7 ; 3³ × 5 × 7 ; 3⁴ × 7) | 41 |
| Plus grand diviseur commun (`pgcd`) | 3e | 3 | n° 1067 : Le PGCD de 24 et 36 est : | Quel est le PGCD de 27 et 45 ? **9** (faux : 3 ; 27 ; 135) | environ 150 |
| Additionner deux nombres relatifs (`relatifs-addition`) | 5e | 2 | n° 990 : (−5) + (+3) = ? | (−10) + (−6) = ? **−16** (faux : +16 ; +4 ; −4) | environ 410 |
| Soustraire deux nombres relatifs (`relatifs-soustraction`) | 5e | 1 | n° 992 : (+5) − (−2) = ? | (+1) − (−9) = ? **+10** (faux : −8 ; −10 ; +8) | environ 400 |
| Calculer avec des relatifs sans parenthèses (`relatifs-simplifies`) | 4e | 3 | n° 1480 : Combien vaut −5 + 8 ? | Combien font −12 + 3 ? **−9** (faux : 9 ; −15 ; 15) | environ 440 |
| Comparer des nombres relatifs (`relatifs-comparer`) | 5e | 2 | n° 993 : Quel nombre est le plus petit ? | Quel est le plus grand de ces nombres ? **4** (faux : −3 ; −12 ; 0) | 44 |
| Opposé et valeur absolue (`oppose-valeur-absolue`) | 5e | 2 | n° 994 : L’opposé de −7 est : | Quelle est la valeur absolue de −8 ? **8** (faux : −8 ; 16 ; 0) | 96 |
| Distance entre deux points d’une droite graduée (`distance-droite`) | 5e | 1 | n° 995 : Sur une droite graduée, A a pour abscisse −3 et B a pour abscisse +4. Distance AB : | Sur une droite graduée, A a pour abscisse −4 et B a pour abscisse −1. Quelle est la distance AB ? **3** (faux : 5 ; −3 ; 4) | environ 200 |
| Variation de température (`temperature`) | 5e | 1 | n° 997 : Le matin il fait −3 °C. La température monte de 7 °C. Quelle est la nouvelle température ? | Il fait −6 °C. La température monte de 9 °C. Combien fait-il maintenant ? **3 °C** (faux : −3 °C ; −15 °C ; 15 °C) | environ 330 |
| Multiplier et diviser des relatifs (`relatifs-produit`) | 4e | 4 | n° 1010 : (-3) × (-4) = ? | 48 ÷ (−6) = ? **−8** (faux : 8 ; 54 ; 42) | environ 530 |
| Fractions de même dénominateur (`fractions-meme-denominateur`) | 5e | 5 | n° 998 : 1/4 + 2/4 = ? | 3/11 − 1/11 = ? **2/11** (faux : 4/11 ; 2/22 ; 3/11) | environ 710 |
| Fractions de dénominateurs différents (`fractions-denominateurs-differents`) | 4e | 2 | n° 1014 : 1/2 + 1/3 = ? | 2/3 + 1/6 = ? **5/6** (faux : 3/9 ; 3/18 ; 3/6) | environ 120 |
| Rendre une fraction irréductible (`fraction-simplifier`) | 5e | 3 | n° 1000 : Simplifie 6/8 : | Quelle est la forme irréductible de 5/35 ? **1/7** (faux : 1/4 ; 1/8 ; 2/7) | environ 340 |
| Comparer des fractions (`fractions-comparer`) | 5e | 1 | n° 1001 : Quelle fraction est la plus grande ? | Quelle est la plus grande de ces fractions ? **7/10** (faux : 3/5 ; 3/8 ; 1/2) | 26 |
| Fractions égales (`fractions-egales`) | 6e | 2 | n° 1833 : Quelle fraction est égale à ½ ? | Quelle fraction est égale à 4/9 ? **24/54** (faux : 10/15 ; 24/55 ; 24/63) | environ 180 |
| Fraction égale à un nombre entier (`fraction-egale-entier`) | 5e | 1 | n° 1003 : Quelle fraction est égale à 1 ? | Quelle fraction est égale à 2 ? **12/6** (faux : 6/12 ; 8/6 ; 13/6) | 48 |
| Multiplier deux fractions (`fractions-produit`) | 4e | 2 | n° 1015 : 2/3 × 5/7 = ? | 4/5 × 1/4 = ? **1/5** (faux : 16/5 ; 5/9 ; 4/9) | environ 1 100 |
| Diviser deux fractions (`fractions-quotient`) | 4e | 2 | n° 1016 : (3/4) ÷ (1/2) = ? | (6/7) ÷ (1/5) = ? **30/7** (faux : 6/35 ; 7/30 ; 11/8) | environ 320 |
| Moitié, tiers, quart d’une fraction (`fraction-de-fraction`) | 5e | 1 | n° 1901 : Quelle fraction représente la moitié de 3/4 ? | Quelle fraction représente le quart de 3/5 ? **3/20** (faux : 12/5 ; 1/3 ; 1/5) | 79 |
| Réduire une expression (`reduire`) | 5e | 3 | n° 1004 : Réduire : 3x + 4x = ? | Réduire : 9y + 8y = ? **17y** (faux : 17y² ; 72y ; 72y²) | environ 960 |
| Réduire une expression avec des nombres (`reduire-affine`) | 4e | 1 | n° 1487 : Réduire 4x + 3 − x + 2 donne : | Réduire : 7x + 9 − 3x − 7 = ? **4x + 2** (faux : 10x + 2 ; 4x + 16 ; 6x) | plus de 8 000 |
| Développer avec la distributivité (`developper`) | 5e | 5 | n° 1006 : Développer : 3(x + 2) = ? | Développer : 3(x − 5) = ? **3x − 15** (faux : 3x − 5 ; 3x + 15 ; 3x − 2) | environ 720 |
| Développer un produit de deux parenthèses (`double-distributivite`) | 3e | 2 | n° 1032 : Développer (x + 3)(x − 2) | Développer : (x − 2)(x + 4) = ? **x² + 2x − 8** (faux : x² − 8 ; x² − 2x − 8 ; x² + 2x + 8) | environ 170 |
| Identités remarquables (`identites-remarquables`) | 3e | 0 | aucune, famille nouvelle | Développer : (x + 2)(x − 2) = ? **x² − 4** (faux : x² + 4 ; x² − 4x + 4 ; x² + 4x + 4) | 33 |
| Factoriser (`factoriser`) | 3e | 3 | n° 1033 : Factoriser 5x + 15 | Factoriser : 7x + 7y = ? **7(x + y)** (faux : 7x + y ; 14xy ; 7xy) | environ 140 |
| Remplacer x par sa valeur (`substitution`) | 5e | 2 | n° 1008 : Si x = 3, combien vaut 4x + 1 ? | Si a = 5, combien vaut 7a + 7 ? **42** (faux : 35 ; 82 ; 19) | environ 3 400 |
| Équation en une étape (`equation-une-etape`) | 4e | 3 | n° 1022 : Résoudre : x/3 = 4 | Résoudre : x − 5 = 9 **x = 14** (faux : x = 4 ; x = −4 ; x = 9) | environ 570 |
| Équation du type ax + b = c (`equation-deux-etapes`) | 4e | 4 | n° 1021 : Résoudre : 3x + 7 = 22 | Résoudre : 2x − 7 = 17 **x = 12** (faux : x = 24 ; x = 5 ; x = −12) | environ 3 100 |
| Équation avec des x des deux côtés (`equation-x-des-deux-cotes`) | 3e | 1 | n° 1031 : Résous : 3x − 5 = 2x + 4 | Résoudre : 3x − 2 = 2x − 3 **x = −1** (faux : x = −5 ; x = 1 ; x = 0) | plus de 8 000 |
| Équation produit (`equation-produit`) | 3e | 1 | n° 1035 : Résous l’équation produit : (x − 2)(x + 5) = 0 | Résoudre : (x − 6)(x + 8) = 0 **x = 6 ou x = −8** (faux : x = −6 ou x = 8 ; x = 6 ou x = 8 ; x = −6 ou x = −8) | environ 290 |
| Inéquation (`inequation`) | 3e | 1 | n° 1036 : Résous : 2x − 1 < 7 | Résoudre : −5x + 1 > 16 **x < −3** (faux : x > −3 ; x < 3 ; x > 3) | environ 6 000 |
| Entiers consécutifs (`entiers-consecutifs`) | 3e | 1 | n° 1037 : La somme de deux entiers consécutifs vaut 27. Le plus petit est : | La somme de deux entiers consécutifs vaut 17. Quel est le plus petit ? **8** (faux : 9 ; 7 ; 10) | environ 110 |
| Image par une fonction (`fonction-image`) | 3e | 4 | n° 1040 : Pour f(x) = 3x − 2, quelle est l’image de 4 ? | Soit f(x) = −7x + 1. Quelle est l’image de 7 par f ? **−48** (faux : 1 ; −49 ; −50) | environ 2 500 |
| Antécédent par une fonction (`fonction-antecedent`) | 3e | 2 | n° 1041 : Pour f(x) = 2x + 1, quel est l’antécédent de 9 ? | Soit f(x) = 5x + 2. Quel est l’antécédent de 27 par f ? **5** (faux : 137 ; 25 ; 6) | environ 1 400 |
| Coefficient directeur et ordonnée à l’origine (`coefficient-directeur`) | 3e | 1 | n° 1043 : Le coefficient directeur de la droite y = 3x + 5 est : | Quel est le coefficient directeur de la droite d’équation y = 3x + 4 ? **3** (faux : 4 ; −3 ; 7) | environ 580 |
| Fonction croissante ou décroissante (`sens-variation`) | 3e | 1 | n° 1044 : Si une droite a un coefficient directeur négatif, elle est : | La fonction f(x) = −6x − 1 est : **Décroissante** (faux : Croissante ; Constante ; Croissante puis décroissante) | environ 340 |
| Puissance d’un nombre négatif (`puissance-relatif`) | 4e | 2 | n° 1012 : (-2)³ = ? | Combien vaut (−2)⁴ ? **16** (faux : −16 ; −8 ; 8) | 24 |
| Puissances de 10 (`puissance-de-dix`) | 4e | 4 | n° 1018 : 10⁻³ = ? | Combien vaut 10³ ? **1 000** (faux : 30 ; 100 ; 10 000) | 9 |
| Produit et quotient de puissances (`regles-puissances`) | 4e | 2 | n° 1019 : 2³ × 2² = ? | 2³ × 2⁶ = ? **2⁹** (faux : 2¹⁸ ; 2¹⁰ ; 2³) | environ 390 |
| Somme ou différence de carrés (`somme-de-carres`) | 4e | 1 | n° 1550 : Combien vaut 5² + 3² ? | Combien vaut 9² + 7² ? **130** (faux : 256 ; 32 ; 132) | 72 |
| Écriture scientifique (`ecriture-scientifique`) | 4e | 3 | n° 1063 : L’écriture scientifique de 345 000 est : | Quelle est l’écriture scientifique de 0,031 ? **3,1 × 10⁻²** (faux : 3,1 × 10⁻³ ; 3,1 × 10⁻¹ ; 3,1 × 10²) | environ 4 900 |
| Moyenne d’une série (`moyenne`) | 5e | 4 | n° 1029 : Moyenne de 4, 6, 8, 10, 12 : | Quelle est la moyenne de 19, 11 et 6 ? **12** (faux : 11 ; 36 ; 13) | plus de 8 000 |
| Médiane d’une série (`mediane`) | 4e | 3 | n° 1056 : Médiane de la série : 3, 5, 7, 9, 11 | Quelle est la médiane de la série 1 ; 12 ; 17 ; 24 ? **14,5** (faux : 17 ; 12 ; 13,5) | plus de 8 000 |
| Étendue d’une série (`etendue`) | 4e | 1 | n° 1508 : L'étendue de la série 5, 8, 12, 3 est : | Quelle est l’étendue de la série 37 ; 31 ; 8 ; 33 ; 30 ? **29** (faux : 37 ; 8 ; 7) | plus de 8 000 |
| Valeur la plus fréquente (mode) (`valeur-frequente`) | — | 0 | aucune, famille nouvelle | Quel est le mode (la valeur la plus fréquente) de la série 5 ; 8 ; 8 ; 10 ; 10 ; 10 ; 7 ? **10** (faux : 8 ; 5 ; 7) | plus de 8 000 |
| Lire un tableau de résultats (`lire-tableau`) | 6e | 1 | n° 2214 : Dans un tableau, on lit que 12 élèves aiment le bleu et 8 le rouge sur 20 élèves. Quelle est la couleur … | Couleurs préférées d’un groupe : rouge 3, violet 15, orange 8, bleu 10. Combien d’élèves ont répondu ? **36** (faux : 33 ; 46 ; 35) | plus de 8 000 |
| Probabilité avec un dé (`probabilite-de`) | 5e | 4 | n° 1058 : On lance un dé équilibré. P(obtenir un 6) = ? | On lance un dé équilibré à 12 faces, numérotées de 1 à 12. Quelle est la probabilité d’obtenir un nombre strictement plus petit que 3 ? **1/6** (faux : 1/4 ; 1/12 ; 5/6) | environ 200 |
| Probabilité avec une urne (`probabilite-urne`) | 5e | 2 | n° 1059 : Une urne contient 3 boules rouges et 7 boules bleues. P(tirer rouge) = | Une urne contient 1 boule jaune et 5 boules bleues. Quelle est la probabilité de tirer une boule jaune ? **1/6** (faux : 5/6 ; 1/5 ; 1/2) | environ 1 100 |
| Probabilité de l’événement contraire (`probabilite-contraire`) | 4e | 1 | n° 1060 : Si P(A) = 0,3, alors P(non A) = | La probabilité qu’il pleuve demain est 0,1. Quelle est la probabilité qu’il ne pleuve pas ? **0,9** (faux : 0,1 ; 1,1 ; 1) | 18 |
| Probabilité avec un jeu de cartes (`probabilite-cartes`) | 4e | 1 | n° 1512 : Dans un jeu de 52 cartes, la probabilité de tirer un cœur est : | On tire une carte au hasard dans un jeu de 32 cartes. Quelle est la probabilité de tirer une carte rouge ? **1/2** (faux : 1/32 ; 17/32 ; 1/3) | 20 |
| Rayon et diamètre (`rayon-diametre`) | 6e | 2 | n° 2208 : Le diamètre d'un cercle mesure 10 cm. Combien mesure son rayon ? | Le diamètre d’un cercle mesure 42 cm. Combien mesure son rayon ? **21 cm** (faux : 84 cm ; 42 cm ; 22 cm) | 94 |
| Nature d’un angle (`nature-angle`) | 6e | 4 | n° 2211 : Un angle de 90° s'appelle un angle… | Un angle de 147° est un angle : **Obtus** (faux : Aigu ; Droit ; Plat) | environ 180 |
| Périmètre d’un rectangle ou d’un carré (`perimetre`) | 6e | 3 | n° 1834 : Quel est le périmètre d'un rectangle de 4 cm sur 6 cm ? | Quel est le périmètre d’un rectangle de 5 cm sur 3 cm ? **16 cm** (faux : 15 cm ; 8 cm ; 13 cm) | 99 |
| Aire d’un rectangle ou d’un carré (`aire-rectangle`) | 6e | 3 | n° 1898 : Quelle est l'aire d'un rectangle de longueur 8 cm et de largeur 3 cm ? | Quelle est l’aire d’un rectangle de longueur 14 cm et de largeur 5 cm ? **70 cm²** (faux : 38 cm² ; 19 cm² ; 140 cm²) | 89 |
| Aire d’un triangle (`aire-triangle`) | 5e | 1 | n° 1522 : L'aire d'un triangle de base 6 cm et de hauteur 4 cm est : | Quelle est l’aire d’un triangle de base 11 cm et de hauteur 12 cm ? **66 cm²** (faux : 132 cm² ; 23 cm² ; 264 cm²) | environ 100 |
| Aire d’un disque (`aire-disque`) | 5e | 1 | n° 1523 : L'aire d'un disque de rayon 3 cm est : | Quelle est l’aire d’un disque de rayon 7 cm ? **49π cm²** (faux : 14π cm² ; 7π cm² ; 196π cm²) | 18 |
| Périmètre d’un cercle (`perimetre-cercle`) | 6e | 1 | n° 1524 : Le périmètre (circonférence) d'un cercle de rayon 5 cm est : | Quel est le périmètre d’un cercle de diamètre 26 cm ? **26π cm** (faux : 169π cm ; 52π cm ; 39π cm) | 26 |
| Volume d’un cube ou d’un pavé droit (`volume-pave`) | 6e | 2 | n° 1525 : Le volume d'un cube d'arête 3 cm est : | Quel est le volume d’un pavé droit de 4 cm sur 3 cm sur 10 cm ? **120 cm³** (faux : 17 cm³ ; 164 cm³ ; 240 cm³) | environ 190 |
| Pythagore : calculer l’hypoténuse (`pythagore-hypotenuse`) | 4e | 5 | n° 1025 : Triangle rectangle avec côtés 5 cm et 12 cm. Hypoténuse ? | Dans un triangle rectangle, les côtés de l’angle droit mesurent 5 cm et 12 cm. Combien mesure l’hypoténuse ? **13 cm** (faux : 17 cm ; 15 cm ; 14 cm) | 30 |
| Pythagore : calculer un côté de l’angle droit (`pythagore-cote`) | 4e | 1 | n° 1536 : Un triangle rectangle a une hypoténuse de 13 cm et un côté de 5 cm. L'autre côté mesure : | Un triangle rectangle a une hypoténuse de 15 cm et un côté de 12 cm. Combien mesure l’autre côté ? **9 cm** (faux : 3 cm ; 27 cm ; 10 cm) | 30 |
| Reconnaître un triangle rectangle (`pythagore-reciproque`) | 4e | 1 | n° 1537 : Un triangle a des côtés de 5, 12 et 13 cm. Que peut-on dire ? | Lequel de ces triangles est rectangle ? **15 cm, 20 cm et 25 cm** (faux : 16 cm, 20 cm et 26 cm ; 16 cm, 20 cm et 25 cm ; 15 cm, 20 cm et 24 cm) | 10 |
| Théorème de Thalès (`thales`) | 4e | 1 | n° 1027 : ABC, M sur [AB], N sur [AC], (MN)//(BC). Si AM=3, AB=9, AN=2, alors AC = ? | Dans le triangle ABC, M est sur [AB], N est sur [AC] et (MN) est parallèle à (BC). AM = 7 cm, AB = 28 cm, MN = 5 cm. Combien mesure BC ? **20 cm** (faux : 26 cm ; 24 cm ; 15 cm) | environ 340 |
| Calculer un cosinus, un sinus, une tangente (`trigonometrie-rapport`) | 3e | 2 | n° 1028 : Adjacent = 8, hypoténuse = 10. cos(angle) = ? | Triangle rectangle, angle Â : côté adjacent 3 cm, côté opposé 4 cm, hypoténuse 5 cm. Combien vaut cos(Â) ? **0,6** (faux : 0,8 ; 0,75 ; 0,7) | 33 |
| Troisième angle d’un triangle (`angle-triangle`) | 5e | 1 | n° 1543 : Dans un triangle, deux angles mesurent 50° et 60°. Le troisième mesure : | Dans un triangle, deux angles mesurent 95° et 55°. Combien mesure le troisième ? **30°** (faux : 150° ; 210° ; 40°) | environ 390 |
| Agrandir une figure : longueurs, aires, volumes (`agrandissement`) | 3e | 3 | n° 1530 : Lors d'un agrandissement de rapport 2, l'aire d'une figure est multipliée par : | On agrandit un solide avec un rapport 4. Par combien son volume est-il multiplié ? **64** (faux : 4 ; 16 ; 8) | 18 |
| Tracer un polygone avec un script (`script-polygone`) | 4e | 2 | n° 1556 : Le bloc « répéter 4 fois [avancer de 100 ; tourner de 90°] » trace : | Quelle figure trace ce script : « répéter 5 fois [avancer de 110 ; tourner de 72°] » ? **Un pentagone régulier** (faux : Un triangle équilatéral ; Un octogone régulier ; Un cercle parfait) | environ 160 |
| Distance parcourue (`vitesse-distance`) | 5e | 1 | n° 1023 : Un cycliste roule à 20 km/h pendant 3 h. Distance parcourue ? | Un bateau navigue à 30 km/h pendant 2 h. Quelle distance parcourt-il ? **60 km** (faux : 32 km ; 15 km ; 90 km) | environ 290 |
| Vitesse moyenne (`vitesse-moyenne`) | 5e | 3 | n° 1529 : Une voiture parcourt 120 km en 1,5 h. Sa vitesse moyenne est : | Un cycliste parcourt 40 km en 2 h. Quelle est sa vitesse moyenne ? **20 km/h** (faux : 80 km/h ; 40 km/h ; 38 km/h) | environ 310 |
| Durée d’un trajet (`vitesse-duree`) | 4e | 0 | aucune, famille nouvelle | Un cycliste roule à 20 km/h. Combien de temps faut-il pour parcourir 50 km ? **2,5 h** (faux : 3,5 h ; 5 h ; 3 h) | environ 290 |

### Français (43 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Conjuguer un verbe en -er (`conjugaison-1er-groupe`) | 6e | 1 | n° 1406 : Conjugue correctement : « Tu (manger) une pomme. » | Conjugue « dessiner » à l’imparfait, à la 3e personne du pluriel. **ils dessinaient** (faux : ils dessineraient ; ils dessinions ; ils dessinent) | environ 450 |
| Conjuguer un verbe du 2e groupe (`conjugaison-2e-groupe`) | 6e | 1 | n° 1835 : « finir » à la 1re personne du singulier au présent : | Conjugue « grandir » à l’imparfait, à la 1re personne du pluriel. **nous grandissions** (faux : nous grandîmes ; nous grandissait ; nous grandissons) | environ 300 |
| Conjuguer un verbe irrégulier (`conjugaison-3e-groupe`) | 5e | 5 | n° 944 : Le passé simple de « pouvoir » à la 3ᵉ pers. sg. est : | Conjugue « faire » au futur simple, à la 3e personne du singulier. **il fera** (faux : il fit ; il ferez ; il faisait) | environ 450 |
| Former et reconnaître les temps composés (`temps-composes`) | 4e | 5 | n° 942 : « Quand j’aurai fini, je sortirai. » « j’aurai fini » est : | Conjugue « faire » au passé composé, à la 1re personne du pluriel. **nous avons fait** (faux : nous aurions fait ; nous aurons fait ; nous avions fait) | environ 670 |
| Reconnaître le temps d’un verbe (`reconnaitre-temps`) | 6e | 6 | n° 1399 : À quel temps est conjugué le verbe dans « je mangeais » ? | À quel temps est conjugué « ils monteront » ? **Futur simple** (faux : Imparfait ; Passé simple ; Présent) | environ 890 |
| Subjonctif présent (`subjonctif-present`) | 4e | 1 | n° 970 : Le subjonctif présent de « être » à la 3ᵉ pers. sg. : | Complète : « Je veux que nous ___. » (savoir) **sachions** (faux : savons ; saurons ; saurions) | environ 140 |
| Retrouver l’infinitif (`infinitif`) | 6e | 2 | n° 1920 : Quel est l'infinitif de « nous finissons » ? | Quel est l’infinitif du verbe dans « il vient » ? **venir** (faux : vienner ; vendre ; voir) | 24 |
| Groupe d’un verbe (`groupe-verbe`) | 6e | 2 | n° 1405 : À quel groupe appartient le verbe « finir » ? | À quel groupe appartient le verbe « réfléchir » ? **2e groupe** (faux : 1er groupe ; 3e groupe ; Aucun groupe) | 34 |
| Participe passé d’un verbe (`participe-passe`) | 6e | 2 | n° 1929 : Quel est le participe passé du verbe « prendre » ? | Quel est le participe passé du verbe « partir » ? **parti** (faux : partu ; partit ; parté) | 28 |
| Accord du participe passé avec être (`participe-etre`) | 5e | 2 | n° 1424 : Complète : « Elle est ___ tôt ce matin. » (partir) | Complète : « Ils sont ___ hier. » (rentrer) **rentrés** (faux : rentré ; rentrée ; rentrées) | 90 |
| Accord du participe passé avec avoir (`participe-avoir`) | 4e | 2 | n° 1425 : Complète : « Les pommes que j'ai ___ étaient bonnes. » (manger) | Complète : « Paul a ___ l’histoire. » (raconter) **raconté** (faux : racontée ; racontés ; racontées) | environ 110 |
| Accord du verbe avec le sujet (`accord-sujet-verbe`) | 6e | 2 | n° 1422 : Complète : « Les enfants ___ dans le jardin. » (jouer, présent) | Complète : « Les roues du vélo ___ sur la table. » (rester, présent) **restent** (faux : reste ; restes ; rester) | 93 |
| Accord de l’adjectif (`accord-adjectif`) | 6e | 1 | n° 1423 : Complète : « des fleurs ___ » (blanc) | Complète avec l’adjectif « bleu » bien accordé : « une porte ___ ». **bleue** (faux : bleues ; bleu ; bleus) | environ 110 |
| Féminin des adjectifs (`feminin-adjectif`) | 6e | 2 | n° 1922 : Quel est le féminin de l'adjectif « heureux » ? | Quel est le féminin de l’adjectif « fou » ? **folle** (faux : foue ; fole ; fouse) | 29 |
| Homophones a / à (`homophones-a`) | 6e | 2 | n° 1411 : Complète : « Il ___ mangé toute la tarte. » | Complète : « Ma sœur ___ terminé son exercice. » **a** (faux : ah ; as ; à) | 66 |
| Homophones et / est (`homophones-et`) | 6e | 2 | n° 1413 : Complète : « Mon frère ___ très grand. » | Complète : « Paul ___ le chat jouent. » **et** (faux : est ; ai ; es) | 38 |
| Homophones on / ont (`homophones-on`) | 6e | 2 | n° 1415 : Complète : « Les élèves ___ terminé l'exercice. » | Complète : « ___ frappe à la porte. » **On** (faux : Vont ; Sont ; Ont) | 31 |
| Homophones ou / où (`homophones-ou`) | 6e | 2 | n° 1416 : Complète : « ___ vas-tu cet été ? » | Complète : « Voici la ville ___ je suis né. » **où** (faux : houx ; août ; ou) | 23 |
| Homophones son / sont (`homophones-son`) | 6e | 1 | n° 1417 : Complète : « Ils ___ partis en vacances. » | Complète : « Léa range ___ livre. » **son** (faux : sont ; ont ; s’ont) | environ 130 |
| Homophones ses / ces / c’est / s’est (`homophones-ses`) | 6e | 3 | n° 1414 : Complète : « Il a oublié ___ affaires de sport (les siennes). » | Complète : « Écoute, ___ ma chanson préférée. » **c’est** (faux : s’est ; ces ; ses) | 93 |
| Homophones se / ce (`homophones-se`) | 6e | 1 | n° 1461 : Complète : « Il ___ lève tôt chaque matin. » | Complète : « ___ vélo est à mon voisin. » **Ce** (faux : Se ; Ceux ; Ses) | 58 |
| Homophones la / là / l’a (`homophones-la`) | 6e | 1 | n° 1419 : Complète : « Ce film, il ___ déjà vu. » | Complète : « Qui est ___, derrière le mur ? » **là** (faux : l’as ; l’a ; la) | 68 |
| Homophones peu / peut / peux (`homophones-peu`) | 6e | 1 | n° 1420 : Complète : « Elle ___ venir avec nous. » | Complète : « Il ___ sortir ce soir. » **peut** (faux : peu ; peuvent ; peux) | 50 |
| Homophones leur / leurs (`homophones-leur`) | 5e | 1 | n° 1421 : Complète : « Je ___ ai donné un cadeau. » | Complète : « Mes voisins cherchent ___ chat. » **leur** (faux : leurs ; l’heure ; leurre) | 33 |
| Quel, quelle, quels, quelles ou qu’elle (`homophones-quel`) | 6e | 1 | n° 1460 : Complète : « ___ heure est-il ? » | Complète : « ___ langues parles-tu ? » **Quelles** (faux : Qu’elle ; Quelle ; Quels) | 16 |
| Nature d’un mot dans une phrase (`nature-mot`) | 6e | 9 | n° 939 : Dans « Il marche lentement », « lentement » est : | Quelle est la nature du mot « petit » dans « Notre petit cheval saute beaucoup près de la rivière. » ? **Un adjectif** (faux : Un déterminant ; Une préposition ; Un adverbe) | plus de 8 000 |
| Repérer un mot d’une nature donnée (`reperer-nature`) | 6e | 4 | n° 1837 : Dans la phrase « Le petit chat dort sur le coussin », quel mot est le verbe ? | Dans « Un gros chien saute beaucoup dans la maison. », quel mot est un verbe conjugué ? **saute** (faux : dans ; beaucoup ; gros) | plus de 8 000 |
| Fonction d’un groupe dans la phrase (`fonction-groupe`) | 6e | 16 | n° 920 : Dans « Léa parle à son frère », « à son frère » est : | Dans « Tous les jours, Léa montre un dessin à sa sœur devant la maison. », quel groupe est le complément d’objet indirect (COI) ? **À sa sœur** (faux : Devant la maison ; Léa ; Un dessin) | plus de 8 000 |
| Attribut ou épithète (`attribut-epithete`) | 5e | 6 | n° 921 : « Cette élève est intelligente » : « intelligente » est : | Dans « Cette fille reste bavarde. », quelle est la fonction de « bavarde » ? **Attribut du sujet** (faux : Épithète du nom ; Complément circonstanciel ; Complément d’objet direct (COD)) | environ 120 |
| Type de phrase (`type-phrase`) | 6e | 5 | n° 986 : « Quel beau spectacle ! » est une phrase : | « Que cette surprise est belle ! » est une phrase : **Exclamative** (faux : Déclarative ; Interrogative ; Impérative (injonctive)) | environ 220 |
| Reconnaître la forme négative (`forme-negative`) | 6e | 2 | n° 1430 : « Je ne mange jamais de viande. » est une phrase de forme : | Quelle phrase est à la forme négative ? **Je ne lis plus de romans.** (faux : Je bois du lait. ; Est-ce que tu chantes cette chanson ? ; Fais du vélo !) | 23 |
| Transformer à la voix passive (`voix-passive`) | 5e | 3 | n° 926 : Transforme à la voix passive : « Le boulanger fait le pain. » | Quelle est la transformation passive de « Le mécanicien répare la voiture. » ? **La voiture est réparée par le mécanicien.** (faux : La voiture répare le mécanicien. ; La voiture était réparée par le mécanicien. ; La voiture sera réparée par le mécanicien.) | 45 |
| Reconnaître la voix active ou passive (`reconnaitre-voix`) | 5e | 2 | n° 925 : « Le chat est mangé par la souris » est à la voix : | « La cabane est détruite par l’orage. » est à la voix : **Passive** (faux : Active ; Pronominale ; Impersonnelle) | environ 200 |
| Nature d’une proposition (`proposition`) | 4e | 8 | n° 922 : Dans « Le livre que je lis est passionnant », « que je lis » est une proposition : | Dans « Je pense que le train est en retard. », « que le train est en retard » est une proposition : **Subordonnée conjonctive complétive** (faux : Subordonnée relative ; Subordonnée circonstancielle ; Indépendante) | 52 |
| Choisir le pronom relatif (`pronom-relatif`) | 5e | 1 | n° 923 : Quel pronom relatif convient ? « La fille ___ je parle est ma sœur. » | Complète : « La rue ___ je suis né est petite. » **où** (faux : dont ; que ; qui) | 33 |
| Passer au discours indirect (`discours-indirect`) | 3e | 1 | n° 961 : Au discours indirect, « Je suis fatigué » dit hier devient : | Mets au discours indirect : Karim a dit : « Je peux aider. » **Karim a dit qu’il pouvait aider.** (faux : Karim a dit qu’il pourra aider. ; Karim a dit qu’il pourrait aider. ; Karim a dit que je peux aider.) | environ 100 |
| Reconnaître une figure de style (`figure-de-style`) | 4e | 10 | n° 976 : « Cette obscure clarté qui tombe des étoiles » (Corneille) est : | Quelle figure de style reconnaît-on dans « Le soleil nous sourit. » ? **Personnification** (faux : Hyperbole ; Oxymore ; Comparaison) | 39 |
| Synonymes et contraires (`synonyme-contraire`) | 6e | 5 | n° 1448 : Quel est un synonyme de « content » ? | Quel mot est un synonyme de « calme » ? **paisible** (faux : agité ; courtois ; fortuné) | 48 |
| Sens d’un préfixe ou d’un suffixe (`racines-prefixes`) | 5e | 13 | n° 946 : Le préfixe « im- » dans « impossible » signifie : | Que signifie le préfixe « archéo- », comme dans « archéologie » ? **Ancien** (faux : L’animal ; La peur ; La vie) | 38 |
| Registre de langue (`registre-langue`) | 6e | 3 | n° 945 : « Bagnole », « bouquin », « gosse » sont du registre : | À quel registre de langue appartient le mot « godasse » ? **Familier** (faux : Courant ; Soutenu ; Scientifique) | 30 |
| Sens d’un connecteur logique (`connecteur-logique`) | 4e | 4 | n° 964 : « Donc » est un connecteur logique : | Que marque le mot de liaison « car » ? **Cause** (faux : Conséquence ; Addition ; Opposition) | 27 |
| Champ lexical (`champ-lexical`) | 6e | 1 | n° 1453 : Les mots « vague », « marée », « écume », « rivage » appartiennent au champ lexical : | À quel champ lexical appartiennent « ennemi », « soldat », « armure » et « canon » ? **La guerre** (faux : La mer ; La montagne ; La peur) | environ 3 200 |
| Intrus dans une famille de mots (`famille-de-mots`) | 6e | 2 | n° 1454 : Quel mot n'appartient PAS à la famille de « terre » ? | Quel mot n’appartient PAS à la famille de « pied » ? **piège** (faux : piéton ; trépied ; piétiner) | 19 |

### Anglais (28 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Vocabulaire anglais (`vocabulaire-anglais`) | 6e | 1 | n° 2330 : Que désigne le mot « ruler » à l'école ? | Que signifie « green » en français ? **Vert** (faux : Bleu ; Jaune ; Rouge) | environ 120 |
| Prétérit irrégulier (`preterit-irregulier`) | 5e | 3 | n° 1306 : Le prétérit de « see » est : | Quel est le prétérit du verbe anglais « to do » (faire) ? **did** (faux : done ; doed ; do) | 24 |
| Participe passé irrégulier (`participe-passe-anglais`) | 3e | 2 | n° 1350 : Le past participle de « go » est : | Quel est le participe passé du verbe anglais « to take » (prendre) ? **taken** (faux : took ; taked ; take) | 24 |
| Employer le prétérit (`preterit-phrase`) | 5e | 7 | n° 1305 : « Yesterday I ___ to school. » | Complète : « My sister ___ the shopping last summer. » (do) **did** (faux : done ; does ; do) | environ 500 |
| Question et négation au prétérit (`did-didnt`) | 5e | 2 | n° 1308 : Forme la question au prétérit : « ___ you go to the party ? » | Complète : « He ___ write a letter last week. » **didn’t** (faux : doesn’t ; wasn’t ; hasn’t) | environ 1 000 |
| Comparatif et superlatif (`comparatif-superlatif`) | 5e | 6 | n° 1320 : « A car is ___ a bike » | Quel est le superlatif de « easy » (facile) ? **the easiest** (faux : the easier ; the most easy ; easier than) | 36 |
| Comparatif d’égalité (`as-as`) | 4e | 1 | n° 1339 : « She is ___ tall ___ her brother. » (aussi grande que) | Complète pour exprimer l’égalité : « This car is ___ old ___ that one. » (old = vieux) **as / as** (faux : so / than ; as / than ; more / as) | 20 |
| How much ou how many (`much-many`) | 6e | 2 | n° 1326 : « ___ books do you have ? » | Complète : « ___ pencils do they want? » **How many** (faux : How much ; How old ; How long) | 45 |
| Présent simple ou présent en -ing (`present-simple-continu`) | 4e | 3 | n° 1328 : « Look! She ___ TV. » (action en cours) | Complète : « Look! My sister ___ history. » (action en cours) **is studying** (faux : studies ; study ; studying) | environ 200 |
| Since ou for (`since-for`) | 3e | 2 | n° 1348 : « She has lived here ___ 2010. » | Complète : « We have been here ___ January. » **since** (faux : for ; ago ; during) | environ 280 |
| Be going to (`going-to`) | 5e | 4 | n° 1315 : « Look at the sky! It ___ rain. » | Complète : « You ___ going to dance in the street this evening. » **are** (faux : am ; is ; be) | environ 640 |
| Auxiliaire du present perfect (`present-perfect-auxiliaire`) | 3e | 3 | n° 1344 : « I ___ never been to London. » | Complète : « I have just ___ to school. » (go) **gone** (faux : went ; go ; goes) | environ 460 |
| Prétérit en be + -ing (`past-continuous`) | 3e | 2 | n° 1355 : « He ___ TV when I arrived. » | Complète : « We ___ dancing in the street when the phone rang. » **were** (faux : was ; are ; did) | 80 |
| Who, which, whose, where (`pronoms-relatifs-anglais`) | 3e | 4 | n° 1357 : Pronom relatif pour une personne (sujet) : | Complète : « This is the village ___ I was born. » **where** (faux : whose ; who ; which) | 52 |
| Voix passive en anglais (`passif-anglais`) | 3e | 2 | n° 1367 : « English ___ in many countries. » (parler — voix passive présente) | Complète à la voix passive : « A long time ago, letters ___ by hand. » **were written** (faux : were writing ; have written ; write) | 28 |
| Le verbe be au présent (`verbe-be`) | 6e | 2 | n° 2309 : Complete: « She ___ twelve years old. » | Complète : « They ___ happy today. » **are** (faux : am ; is ; be) | 48 |
| Le verbe have got (`verbe-have-got`) | 6e | 1 | n° 2310 : Complete: « I ___ a brother and two sisters. » | Complète : « Tom and Sue ___ a new bike. » **have got** (faux : has got ; are got ; are have) | 48 |
| Déterminants possessifs (`possessifs-anglais`) | 6e | 2 | n° 2308 : Complete: « ___ name is Tom. » | Complète : « They have got a bike. ___ bike is nice. » **Their** (faux : My ; Her ; Our) | environ 100 |
| Pronoms sujets (`pronoms-sujets-anglais`) | 6e | 2 | n° 2327 : Complete: « This is my pen. ___ is blue. » | Complète : « This is my sister. ___ is very nice. » **She** (faux : It ; We ; He) | 27 |
| Pluriel des noms anglais (`pluriel-anglais`) | 6e | 2 | n° 2312 : Quel est le pluriel de « child » ? | Quel est le pluriel de « watch » (montre) en anglais ? **watches** (faux : watchs ; watchies ; watchen) | 17 |
| A ou an (`article-a-an`) | 6e | 1 | n° 2314 : Choisis l'article indéfini correct: « I have ___ orange. » | Complète avec l’article indéfini : « She has ___ umbrella. » **an** (faux : a ; any ; many) | 48 |
| Prépositions de lieu (`prepositions-lieu-anglais`) | 6e | 1 | n° 2315 : Complete: « The cat is ___ the table. » (le chat est sous la table) | Complète : « The book is ___ the table. » (le livre est devant la table) **in front of** (faux : on ; behind ; between) | 72 |
| Mots interrogatifs (`mots-interrogatifs-anglais`) | 6e | 2 | n° 2311 : Choisis la bonne question: « ___ are you? — I'm fine, thank you. » | Complète : « ___ do you go to school? — By bus. » **How** (faux : Why ; Where ; When) | 12 |
| Phrases avec if (`conditionnel-anglais`) | 3e | 3 | n° 1370 : Type 1 : « If it ___ tomorrow, I will stay home. » | Complète : « If it ___ tomorrow, we will take the bus. » (snow) **snows** (faux : will snow ; snowed ; would snow) | 18 |
| Les nombres en anglais (`nombres-anglais`) | 6e | 4 | n° 1979 : Comment s'écrit le nombre « 3 » en anglais ? | Quel nombre s’écrit « thirty-one » en anglais ? **31** (faux : 13 ; 41 ; 21) | environ 200 |
| Nombres ordinaux en anglais (`ordinaux-anglais`) | 6e | 1 | n° 2326 : Comment dit-on « le 1er » (premier) en anglais ? | Comment abrège-t-on « 9e » en anglais ? **9th** (faux : 9st ; 9nd ; 9rd) | 31 |
| L’heure en anglais (`heure-anglais`) | 6e | 1 | n° 2324 : Comment lit-on l'heure « 7:30 » en anglais ? | Comment lit-on l’heure « 4:45 » en anglais ? **quarter to five** (faux : quarter past four ; quarter to four ; quarter to six) | 48 |
| Jours et mois en anglais (`calendrier-anglais`) | 6e | 1 | n° 2321 : Quel jour vient juste après « Monday » ? | Que signifie « October » en français ? **Octobre** (faux : Novembre ; Septembre ; Février) | 57 |

### Maths et logique (culture G) (23 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Tables de multiplication (`tables-multiplication`) | 6e | 4 | n° 1832 : Combien font 9 × 6 ? | Combien font 8 × 4 ? **32** (faux : 40 ; 36 ; 24) | 70 |
| Division qui tombe juste (`division-exacte`) | 6e | 3 | n° 1893 : Quel est le résultat de 144 ÷ 12 ? | Combien font 110 ÷ 11 ? **10** (faux : 20 ; 9 ; 12) | environ 120 |
| Addition de deux nombres (`addition-entiers`) | 6e | 1 | n° 15746 : Quel est le résultat de 12 + 9 ? | Combien font 12 + 64 ? **76** (faux : 86 ; 78 ; 77) | environ 5 000 |
| Entier juste avant, juste après (`entier-voisin`) | 6e | 3 | n° 1900 : Quel nombre est juste après 9 999 ? | Quel nombre entier vient juste avant −14 ? **−15** (faux : −13 ; 15 ; 14) | 86 |
| Chiffre des dizaines, des dixièmes… (`chiffre-rang`) | 6e | 1 | n° 15782 : Quel est le chiffre des unités du nombre 4 273 ? | Quel est le chiffre des dizaines dans 64,72 ? **6** (faux : 7 ; 2 ; 4) | plus de 8 000 |
| Fraction simple et écriture à virgule (`fraction-usuelle`) | 6e | 2 | n° 15783 : Comment écrit-on la fraction un demi sous forme décimale ? | Comment écrit-on 3/4 avec une virgule ? **0,75** (faux : 3,4 ; 0,34 ; 0,4) | 22 |
| Unités de durée (`duree-unites`) | 6e | 4 | n° 15753 : Combien y a-t-il de minutes dans une heure ? | Combien d’heures y a-t-il dans un jour ? **24** (faux : 12 ; 30 ; 48) | 71 |
| Reconnaître un nombre premier (`nombre-premier`) | 5e | 2 | n° 15778 : Lequel de ces nombres est premier ? | Lequel de ces nombres est premier ? **83** (faux : 9 ; 57 ; 21) | 23 |
| Plus petit commun multiple (`ppcm`) | 3e | 1 | n° 15814 : Quel est le PPCM (plus petit commun multiple) de 4 et 6 ? | Quel est le plus petit multiple commun (non nul) de 5 et 6 ? **30** (faux : 11 ; 60 ; 35) | 65 |
| Reste d’une division (`reste-division`) | 6e | 1 | n° 15812 : Quel est le reste de la division de 17 par 5 ? | Quel est le reste de la division euclidienne de 27 par 4 ? **3** (faux : 1 ; 4 ; 2) | environ 330 |
| Suite logique de nombres (`suite-logique`) | — | 4 | n° 15815 : Dans la suite 2, 4, 8, 16, quel est le nombre suivant ? | Quel nombre vient ensuite : 4, 13, 22, 31, … ? **40** (faux : 41 ; 39 ; 49) | environ 690 |
| Factorielle (`factorielle`) | — | 3 | n° 15788 : Combien vaut la factorielle de 4, notée 4 ! ? | Combien vaut la factorielle de 3, notée 3! ? **6** (faux : 24 ; 3 ; 2) | 6 |
| Nombre de zéros d’un grand nombre (`zeros-grand-nombre`) | — | 2 | n° 15803 : Combien de zéros comporte l'écriture du nombre un million ? | Combien de zéros faut-il pour écrire « un milliard » en chiffres ? **9** (faux : 10 ; 6 ; 12) | 10 |
| Chiffres romains (`chiffres-romains`) | — | 3 | n° 15805 : Quel chiffre romain représente le nombre 10 ? | Quel nombre s’écrit MCDXX en chiffres romains ? **1 420** (faux : 1 430 ; 1 470 ; 1 422) | environ 1 700 |
| Binaire et décimal (`binaire`) | — | 4 | n° 15844 : Quelle est l'écriture décimale du nombre binaire 10 ? | Comment écrit-on 12 en binaire ? **1100** (faux : 11000 ; 1011 ; 1010) | 60 |
| Douzaines (`douzaines`) | — | 2 | n° 15871 : Quel nombre représente une douzaine ? | Combien y a-t-il de roses dans 9 douzaines ? **108** (faux : 90 ; 120 ; 96) | 45 |
| Carré d’un nombre (`carre`) | 4e | 4 | n° 15757 : Quel est le carré de 12 ? | Combien vaut 6² ? **36** (faux : 12 ; 25 ; 49) | 48 |
| Racine carrée d’un carré parfait (`racine-carree`) | 4e | 2 | n° 15758 : Quelle est la racine carrée de 81 ? | Quelle est la racine carrée de 9 ? **3** (faux : 4 ; 2 ; 5) | 18 |
| Calculer une puissance (`puissance`) | 4e | 6 | n° 1017 : 2⁵ = ? | Combien vaut 2 puissance 6 ? **64** (faux : 12 ; 32 ; 128) | 40 |
| Lancer plusieurs pièces (`probabilite-pieces`) | — | 2 | n° 15839 : Quelle est la probabilité d'obtenir pile en lançant une pièce équilibrée ? | On lance une pièce équilibrée. Quelle est la probabilité d’obtenir pile ? **1/2** (faux : 1/4 ; 1/3 ; 1/6) | 14 |
| Nom et nombre de côtés des polygones (`polygone-cotes`) | — | 6 | n° 1904 : Combien de côtés possède un hexagone ? | Combien de côtés possède un triangle ? **3** (faux : 5 ; 4 ; 6) | 20 |
| Somme des angles d’un polygone (`somme-angles-polygone`) | — | 5 | n° 1542 : La somme des angles d'un triangle est : | Combien mesure la somme des angles d’un ennéagone (convexe) ? **1 260°** (faux : 1 620° ; 360° ; 1 440°) | 16 |
| Faces, arêtes et sommets d’un solide (`solides`) | — | 5 | n° 1546 : Combien de faces possède une pyramide à base carrée ? | Combien d’arêtes possède un cube ? **12** (faux : 13 ; 8 ; 6) | 33 |

### SVT (15 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Convertir km/h et m/s (`kmh-ms`) | 4e | 1 | n° 1762 : Une vitesse de 36 km/h correspond à : | 7,2 km/h, combien cela fait-il en m/s ? **2 m/s** (faux : 7,2 m/s ; 0,72 m/s ; 20 m/s) | 26 |
| À quelle distance est l’orage ? (`distance-orage`) | 5e | 1 | n° 1806 : Un éclair est suivi du tonnerre 3 s plus tard. L'orage est à environ (son ≈ 340 m/s) : | Le tonnerre s’entend 10 s après l’éclair. Le son parcourt environ 340 m par seconde. À quelle distance est l’orage ? **3 400 m** (faux : 340 m ; 350 m ; 1 000 m) | 14 |
| Masse volumique (`masse-volumique`) | 4e | 1 | n° 1743 : Un objet de masse 200 g et de volume 100 cm³ a une masse volumique de : | Un objet a une masse de 100 g et un volume de 20 cm³. Quelle est sa masse volumique ? **5 g/cm³** (faux : 0,2 g/cm³ ; 50 g/cm³ ; 100 g/cm³) | 60 |
| Flotte ou coule ? (`flotte-ou-coule`) | 4e | 1 | n° 1744 : Un objet coule dans l'eau (ρeau = 1 g/cm³) si sa masse volumique est : | Un objet de masse 300 g et de volume 200 cm³ est plongé dans l’eau (1 g/cm³). Que se passe-t-il ? **Il coule : 1,5 g/cm³** (faux : Il flotte : 1,5 g/cm³ ; Il flotte : 0,5 g/cm³ ; Il coule : 0,5 g/cm³) | 44 |
| Poids d’un objet (`poids`) | 4e | 1 | n° 1770 : Sur Terre (g ≈ 10 N/kg), le poids d'un objet de 5 kg est environ : | Sur la Lune, la pesanteur vaut environ 1,6 N/kg. Quel est le poids d’un objet de 30 kg ? **48 N** (faux : 30 N ; 18,75 N ; 480 N) | 52 |
| Masse et poids sur la Lune (`masse-et-poids-lune`) | 4e | 1 | n° 1820 : Sur la Lune, l'intensité de pesanteur est environ 6 fois plus faible que sur Terre. Un astronaute y a donc un … | Un astronaute équipé a une masse de 84 kg sur Terre. Quelle est sa masse sur la Lune, où la pesanteur est 6 fois plus faible ? **84 kg** (faux : 14 kg ; 504 kg ; 42 kg) | 32 |
| Loi d’Ohm (`loi-ohm`) | 3e | 1 | n° 1785 : Une résistance de 20 Ω traversée par un courant de 0,5 A présente une tension de : | Un courant de 0,3 A traverse un conducteur, avec une tension de 1,5 V. Quelle est sa résistance ? **5 Ω** (faux : 0,45 Ω ; 50 Ω ; 0,5 Ω) | environ 190 |
| Puissance électrique (`puissance-electrique`) | 3e | 1 | n° 1788 : Un appareil sous 230 V parcouru par 2 A a une puissance de : | Un appareil branché sous 24 V est parcouru par un courant de 2 A. Quelle est sa puissance ? **48 W** (faux : 26 W ; 12 W ; 480 W) | 35 |
| Énergie consommée (`energie-electrique`) | 3e | 1 | n° 1790 : Un radiateur de 2000 W fonctionnant 3 h consomme : | Un fer à repasser de 2 000 W fonctionne pendant 2 h. Quelle énergie consomme-t-il ? **4 kWh** (faux : 40 kWh ; 0,4 kWh ; 1 kWh) | 57 |
| Acide, neutre ou basique (`ph`) | 4e | 3 | n° 12445 : Une solution de pH 2 est-elle acide, neutre ou basique ? | Laquelle de ces solutions est la plus acide ? **Celle de pH 1** (faux : Celle de pH 6 ; Celle de pH 5 ; Celle de pH 4) | 40 |
| Compter les atomes d’une molécule (`atomes-molecule`) | 4e | 1 | n° 1737 : Dans la molécule de dioxyde de carbone CO2, combien y a-t-il d'atomes d'oxygène ? | La molécule d’acide nitrique a pour formule HNO₃. Combien d’atomes d’hydrogène contient-elle ? **1** (faux : 3 ; 5 ; 2) | 51 |
| Chromosomes des cellules et des gamètes (`chromosomes-gamete`) | 3e | 2 | n° 1272 : Une cellule reproductrice (gamète) humaine contient : | Une cellule du cheval à 64 chromosomes se divise par mitose. Combien de chromosomes a chaque cellule fille ? **64** (faux : 32 ; 128 ; 66) | 33 |
| Brin d’ADN complémentaire (`adn-complementaire`) | 3e | 0 | aucune, famille nouvelle | Dans l’ADN, quel brin est complémentaire de TAATGT ? **ATTACA** (faux : GCCGTG ; TAATGT ; CGGCAC) | environ 3 700 |
| Multiplication des bactéries (`bacteries`) | 3e | 0 | aucune, famille nouvelle | Une population de bactéries double toutes les 60 minutes. On part de 5 bactéries. Combien y en a-t-il au bout de 5 h ? **160** (faux : 50 ; 80 ; 320) | 50 |
| Fréquence cardiaque (`frequence-cardiaque`) | 5e | 0 | aucune, famille nouvelle | On compte 62 battements du cœur en 30 secondes. Quelle est la fréquence cardiaque ? **124 battements/min** (faux : 62 battements/min ; 186 battements/min ; 122 battements/min) | environ 130 |

### Espagnol (14 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Vocabulaire espagnol (`vocabulaire-espagnol`) | 6e | 22 | n° 2453 : Comment dit-on « rouge » en espagnol ? | Que signifie « nadar » en français ? **Nager** (faux : Chanter ; Lire ; Acheter) | environ 120 |
| Les nombres en espagnol (`nombres-espagnol`) | 6e | 5 | n° 2449 : Comment dit-on « trois » en espagnol ? | Comment écrit-on le nombre 25 en espagnol ? **veinticinco** (faux : cincuenta y dos ; treinta y cinco ; quince) | environ 200 |
| L’heure en espagnol (`heure-espagnol`) | 4e | 3 | n° 2499 : Comment dit-on « Il est une heure » en espagnol ? | Comment dit-on « Il est 3 h 15 » en espagnol ? **Son las tres y cuarto** (faux : Son las tres ; Son las cuatro y cuarto ; Son las tres y media) | 48 |
| Jours et mois en espagnol (`calendrier-espagnol`) | 5e | 4 | n° 2480 : Comment dit-on « lundi » en espagnol ? | Que signifie « abril » en français ? **Avril** (faux : Février ; Août ; Juillet) | 57 |
| Article défini espagnol (`articles-espagnol`) | 5e | 2 | n° 2483 : Quel est l'article correct : ___ casa (la maison) ? | Quel est l’article défini de « pan » (pain) en espagnol ? **el** (faux : la ; los ; las) | 22 |
| Pluriel des noms espagnols (`pluriel-espagnol`) | 5e | 1 | n° 2485 : Quel est le pluriel de « el perro » ? | Quel est le pluriel de « el tren » (train) ? **los trenes** (faux : las trenes ; el trenes ; los trens) | 19 |
| Présent des verbes espagnols (`present-espagnol`) | 5e | 7 | n° 2486 : Complète : Yo ___ español. (ser) | Complète au présent : « Ellos ___ los deberes. » (hacer) **hacen** (faux : hacéis ; hago ; hacemos) | 84 |
| Passé simple espagnol (pretérito) (`preterit-espagnol`) | 3e | 3 | n° 2529 : Complète au prétérit : Ayer yo ___ a Madrid. (ir) | Complète au prétérit : « Yo ___ los deberes ayer. » (hacer) **hice** (faux : hicisteis ; hiciste ; hizo) | 56 |
| Ser ou estar (`ser-estar`) | 4e | 3 | n° 2508 : Complète : Madrid ___ en España. (ser ou estar ?) | Complète : « Yo ___ cansada hoy. » (ser ou estar ?) **estoy** (faux : soy ; está ; es) | 36 |
| Le verbe gustar (`gustar`) | 4e | 3 | n° 2511 : Comment dit-on « J'aime le chocolat » en espagnol ? | Comment dit-on « J’aime les livres » en espagnol ? **Me gustan los libros** (faux : Me gusta los libros ; Yo gusto los libros ; Me gusto los libros) | 36 |
| Participe passé espagnol (`participe-espagnol`) | 3e | 2 | n° 2528 : Quel est le participe passé de « hacer » ? | Quel est le participe passé de « volver » (revenir) en espagnol ? **vuelto** (faux : volvido ; volvió ; volvado) | 12 |
| Auxiliaire haber (`haber-passe-compose`) | 3e | 1 | n° 2527 : Complète : Yo ___ comido. (haber, passé composé) | Complète au passé composé : « Yo ___ escrito una carta. » (haber) **he** (faux : has ; ha ; hemos) | 42 |
| Futur proche espagnol (`futur-proche-espagnol`) | 3e | 3 | n° 2531 : Comment dit-on « Je vais voyager » (futur proche) en espagnol ? | Comment dit-on « Nous allons voyager » en espagnol ? **Vamos a viajar** (faux : Vamos viajar ; Van a viajar ; Vamos de viajar) | 42 |
| Dire son âge en espagnol (`age-espagnol`) | 6e | 1 | n° 2462 : Comment dit-on « J'ai 12 ans » en espagnol ? | Comment dit-on « J’ai 5 ans » en espagnol ? **Tengo cinco años** (faux : Soy cinco años ; Tengo seis años ; Soy seis años) | 64 |

### Allemand (12 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Vocabulaire allemand (`vocabulaire-allemand`) | 6e | 24 | n° 2345 : Comment dit-on « rouge » en allemand ? | Que signifie « der Bruder » en français ? **Le frère** (faux : La sœur ; Le grand-père ; La mère) | environ 110 |
| Les nombres en allemand (`nombres-allemand`) | 6e | 4 | n° 2341 : Comment dit-on « trois » en allemand ? | Comment écrit-on le nombre 13 en allemand ? **dreizehn** (faux : einunddreißig ; dreißig ; drei) | environ 200 |
| L’heure en allemand (`heure-allemand`) | 4e | 1 | n° 2397 : Que signifie « Es ist halb drei » ? | Comment dit-on « Il est 10 h 45 » en allemand ? **Es ist Viertel vor elf** (faux : Es ist Viertel vor zehn ; Es ist Viertel nach elf ; Es ist Viertel vor zwölf) | 96 |
| Jours et mois en allemand (`calendrier-allemand`) | 5e | 3 | n° 2372 : Comment dit-on « lundi » en allemand ? | Comment dit-on « janvier » en allemand ? **Januar** (faux : Februar ; Oktober ; September) | 57 |
| Article défini allemand (`articles-allemand`) | 5e | 3 | n° 2375 : Quel est l'article défini de « Haus » (maison) ? | Quel est l’article défini de « Pferd » (cheval) au nominatif singulier ? **das** (faux : der ; die ; den) | 23 |
| Pluriel des noms allemands (`pluriel-allemand`) | 4e | 3 | n° 2405 : Quel est le pluriel de « das Kind » (l'enfant) ? | Quel est le pluriel de « der Tisch » (table) ? **die Tische** (faux : die Tischer ; die Tischen ; die Tischs) | 23 |
| Présent des verbes allemands (`present-allemand`) | 5e | 4 | n° 2378 : Complète : « Ich ___ Schüler. » (verbe sein) | Complète au présent : « Ich ___ Wasser. » (trinken, boire) **trinke** (faux : trinkt ; trinken ; trinkst) | 84 |
| Verbes de modalité allemands (`modaux-allemand`) | 4e | 1 | n° 2403 : Complète : « Ich ___ Deutsch sprechen. » (können, je sais parler) | Complète au présent : « Du ___ ein Buch lesen. » (können, pouvoir, savoir) **kannst** (faux : kann ; können ; könnt) | environ 180 |
| Participe passé allemand (`perfekt-participe`) | 3e | 3 | n° 2417 : Complète au Perfekt : « Ich habe Fußball ___. » (spielen) | Quel est le participe passé de « machen » (faire) ? **gemacht** (faux : gemachen ; macht ; gemachte) | 28 |
| Haben ou sein au Perfekt (`perfekt-auxiliaire`) | 3e | 1 | n° 2418 : Quel auxiliaire utilise-t-on au Perfekt avec « gehen » (aller) : « Ich ___ gegangen » ? | Complète au Perfekt : « Wir ___ nach Hause gekommen. » (kommen, venir) **sind** (faux : haben ; bist ; hast) | 56 |
| Accusatif et datif (`cas-allemand`) | 4e | 6 | n° 2398 : Complète à l'accusatif : « Ich sehe ___ Mann. » (article défini masculin) | Complète : « Ich komme von ___ Mann. » (der Mann, l’homme) **dem** (faux : der ; den ; die) | environ 100 |
| Comparatif et superlatif allemands (`comparatif-allemand`) | 3e | 3 | n° 2424 : Quel est le comparatif de supériorité de « schnell » (rapide) ? | Quel est le comparatif de supériorité de « alt » (vieux) ? **älter** (faux : mehr alt ; alter ; am ältesten) | 20 |

### Hardcore (9 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Valeurs trigonométriques à connaître (`trigonometrie-usuelle`) | — | 6 | n° 1867 : Combien vaut cos(60°) ? | Que vaut tan(45°) ? **1** (faux : √3/3 ; √3 ; 1/2) | 28 |
| Nombre de diagonales d’un polygone (`diagonales-polygone`) | — | 1 | n° 2113 : Combien de diagonales possède un hexagone convexe ? | Combien de diagonales possède un hendécagone convexe ? **44** (faux : 11 ; 88 ; 55) | 9 |
| Somme des premiers entiers (`somme-entiers`) | — | 0 | aucune, famille nouvelle | Que vaut la somme 1 + 2 + 3 + … + 20 ? **210** (faux : 200 ; 190 ; 420) | 15 |
| Discriminant d’un trinôme (`discriminant`) | — | 1 | n° 2109 : Quel est le discriminant de x² − 5x + 6 ? | Quel est le discriminant de 2x² − 8x + 4 ? **32** (faux : 96 ; 64 ; 56) | environ 970 |
| Trouver un exposant (`equation-puissance`) | — | 4 | n° 2107 : Quelle est la solution de 2ˣ = 8 ? | Que vaut ln(e⁴) ? **4** (faux : e⁴ ; 1/4 ; 4e) | 38 |
| Module et partie réelle d’un complexe (`nombres-complexes`) | — | 2 | n° 2116 : Quelle est la partie réelle de (2 + 3i)(1 − i) ? | Quel est le module du nombre complexe 3 + 4i ? **5** (faux : 7 ; 25 ; 1) | environ 3 500 |
| Dériver e^(ax), cos(ax), sin(ax) (`derivee-composee`) | — | 2 | n° 2111 : Quelle est la dérivée de e^(2x) ? | Quelle est la dérivée de e^(4x) ? **4e^(4x)** (faux : e^(4x) ; 4x·e^(4x) ; e^(4x)/4) | 24 |
| Dériver un polynôme (`derivee-polynome`) | — | 0 | aucune, famille nouvelle | Quelle est la dérivée de 4x³ − 8x + 8 ? **12x² − 8** (faux : 12x² − 8 + 8 ; 4x² − 8 ; 12x³ − 8) | environ 5 200 |
| Force, masse, accélération (`force-acceleration`) | — | 0 | aucune, famille nouvelle | Une force de 400 N s’exerce sur un objet de 50 kg. Quelle est son accélération ? **8 m/s²** (faux : 20 000 m/s² ; 350 m/s² ; 9 m/s²) | environ 130 |

### Physique (8 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Distance parcourue par la lumière (`distance-lumiere`) | 4e | 0 | aucune, famille nouvelle | La lumière parcourt environ 300 000 km par seconde. Quelle distance parcourt-elle en 9 s ? **2 700 000 km** (faux : 270 000 km ; 27 000 000 km ; 300 009 km) | 11 |
| Puissance = énergie ÷ durée (`puissance-energie-duree`) | 3e | 0 | aucune, famille nouvelle | Une machine fournit une énergie de 50 J en 2 s. Quelle est sa puissance ? **25 W** (faux : 100 W ; 52 W ; 48 W) | 60 |
| Tensions et intensités dans un circuit (`lois-circuits`) | 4e | 0 | aucune, famille nouvelle | Un générateur de 13 V alimente deux lampes en série. La tension aux bornes de la première est de 3,5 V. Quelle est la tension aux bornes de la seconde ? **9,5 V** (faux : 16,5 V ; 13 V ; 3,5 V) | environ 1 000 |
| Énergie cinétique (`energie-cinetique`) | 3e | 0 | aucune, famille nouvelle | Quelle est l’énergie cinétique d’un objet de 1 000 kg lancé à 6 m/s ? **18 000 J** (faux : 36 000 J ; 3 000 J ; 6 000 J) | 90 |
| Période et fréquence (`periode-frequence`) | — | 0 | aucune, famille nouvelle | Une onde a une fréquence de 500 Hz. Quelle est sa période ? **0,002 s** (faux : 500 s ; 0,02 s ; 0,0002 s) | 20 |
| Convertir degrés Celsius et kelvins (`celsius-kelvin`) | — | 0 | aucune, famille nouvelle | 90 °C, combien cela fait-il en kelvins (à l’unité près) ? **363 K** (faux : −183 K ; 463 K ; 263 K) | environ 100 |
| Pression et volume d’un gaz (`boyle-mariotte`) | — | 0 | aucune, famille nouvelle | Un gaz occupe 12 L à la pression de 2 bar. On le comprime à 8 bar sans changer la température. Quel est son nouveau volume ? **3 L** (faux : 48 L ; 12 L ; 8 L) | environ 220 |
| Demi-vie d’un élément radioactif (`demi-vie`) | — | 0 | aucune, famille nouvelle | Le cobalt 60 a une demi-vie d’environ 5 ans. On part de 200 mg. Combien en reste-t-il après 15 ans ? **25 mg** (faux : 100 mg ; 12,5 mg ; 185 mg) | 72 |

### Chimie (3 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Protons, neutrons, électrons (`neutrons-noyau`) | 3e | 0 | aucune, famille nouvelle | Un noyau d’aluminium 27 contient 27 nucléons, dont 13 protons. Combien de neutrons contient-il ? **14** (faux : 40 ; 13 ; 27) | 30 |
| Nombre d’électrons d’un ion (`electrons-ion`) | 3e | 0 | aucune, famille nouvelle | L’ion fer Fe²⁺ possède 26 protons. Combien a-t-il d’électrons ? **24** (faux : 26 ; 28 ; 23) | 16 |
| Conservation de la masse (`conservation-masse`) | 4e | 0 | aucune, famille nouvelle | 11 g de dihydrogène réagissent complètement avec 88 g de dioxygène pour former de l’eau. Quelle masse obtient-on ? **99 g** (faux : 77 g ; 88 g ; 968 g) | 66 |

### Géographie (3 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Densité de population (`densite-population`) | 5e | 0 | aucune, famille nouvelle | Un territoire de 20 km² compte 400 habitants. Quelle est sa densité de population ? **20 hab./km²** (faux : 200 hab./km² ; 2 hab./km² ; 380 hab./km²) | 70 |
| Taux de natalité (`taux-natalite`) | 5e | 0 | aucune, famille nouvelle | Une ville de 20 000 habitants compte 220 naissances dans l’année. Quel est son taux de natalité ? **11 ‰** (faux : 110 ‰ ; 1,1 ‰ ; 220 ‰) | environ 230 |
| Décalage horaire (`fuseaux-horaires`) | 5e | 0 | aucune, famille nouvelle | En hiver, Bangkok a 6 heures d’avance sur Paris. S’il est 17 h à Paris, quelle heure est-il à Bangkok ? **23 h** (faux : 11 h ; 0 h ; 22 h) | environ 290 |

### Sports collectifs (3 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Calculer un score de rugby (`score-rugby`) | — | 1 | n° 18693 : Au rugby, combien de points l'équipe marque-t-elle avec un essai transformé (essai plus transformation) ? | Au rugby à XV, une équipe marque 1 essai, une transformation. Quel est son score ? **7 points** (faux : 8 points ; 9 points ; 5 points) | environ 100 |
| Calculer un score de basket (`score-basket`) | — | 0 | aucune, famille nouvelle | Au basket, une joueuse réussit 2 paniers à deux points, 5 paniers à trois points et 5 lancers francs. Combien de points marque-t-elle ? **24 points** (faux : 12 points ; 19 points ; 29 points) | environ 380 |
| Durée d’un match (`duree-match`) | — | 1 | n° 18652 : Au rugby à XV, combien de temps dure un match réglementaire (deux mi-temps) ? | Combien de temps dure un match de football américain (NFL), sans les pauses ni les prolongations (4 quarts-temps de 15 minutes) ? **60 minutes** (faux : 70 minutes ; 50 minutes ; 15 minutes) | 18 |

### Photographie (3 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Comparer des temps de pose (`photo-obturation`) | — | 1 | n° 17084 : Quelle vitesse d'obturation est la plus rapide parmi ces valeurs ? | Quelle est la vitesse d’obturation la plus rapide ? **1/4 000 s** (faux : 1/30 s ; 1/500 s ; 1/2 000 s) | 12 |
| Comparer des ouvertures (`photo-ouverture`) | — | 1 | n° 17085 : Quelle ouverture laisse passer le PLUS de lumière ? | Quelle ouverture laisse entrer le plus de lumière ? **f/4** (faux : f/8 ; f/11 ; f/22) | 12 |
| Règle « Sunny 16 » (`photo-sunny16`) | — | 1 | n° 17177 : Selon la règle « Sunny 16 », par temps ensoleillé à f/16, quelle vitesse choisir à 100 ISO ? | Règle « Sunny 16 » : en plein soleil, à f/16, quel temps de pose choisir à 200 ISO ? **1/200 s** (faux : 1/800 s ; 1/2 000 s ; 1/20 s) | 4 |

### Jeux de société (2 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Nombre de cases d’une grille (`nombre-de-cases`) | — | 4 | n° 14721 : Combien de cases compte un plateau d'échecs ? | Combien de cases compte un plateau carré de 11 cases de côté en tout ? **121** (faux : 44 ; 100 ; 144) | 13 |
| Faces opposées d’un dé (`de-faces-opposees`) | — | 1 | n° 14726 : Sur un dé classique, quelle est la somme de deux faces opposées ? | Un dé classique montre 4 sur le dessus. Quel nombre se trouve sur la face du dessous ? **3** (faux : 4 ; 5 ; 2) | 42 |

### Histoire (2 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| De l’année au siècle (`annee-siecle`) | 5e | 0 | aucune, famille nouvelle | À quel siècle appartient l’année 1939 ? **XXe siècle** (faux : XIXe siècle ; XXIe siècle ; XXIIe siècle) | environ 3 300 |
| Durée d’une période historique (`duree-periode`) | 4e | 0 | aucune, famille nouvelle | La guerre de Trente Ans va de 1618 à 1648. Combien d’années cela fait-il environ ? **30 ans** (faux : 40 ans ; 20 ans ; 50 ans) | 16 |

### Politique et institutions (2 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Majorité absolue (`majorite-absolue`) | — | 0 | aucune, famille nouvelle | 308 voix sont exprimées lors d’un vote. Combien en faut-il, au minimum, pour obtenir la majorité absolue ? **155** (faux : 154 ; 205 ; 103) | environ 590 |
| Sièges à la proportionnelle (`scrutin-proportionnel`) | — | 0 | aucune, famille nouvelle | Une assemblée de 50 sièges est élue à la proportionnelle. Un parti obtient 40 % des voix. Combien de sièges reçoit-il ? **20** (faux : 40 ; 26 ; 30) | 65 |

### Cuisine (2 modèles)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Mesurer avec des cuillères (`cuilleres`) | — | 1 | n° 14048 : Quelle est l'unité de mesure traditionnelle d'une cuillère à soupe ? | Une recette demande 1 cuillère à café d’huile (mesure rase). Combien de millilitres environ ? **5 mL** (faux : 15 mL ; 10 mL ; 50 mL) | 16 |
| Adapter une recette (`recette-proportion`) | 6e | 0 | aucune, famille nouvelle | Une recette pour 4 personnes demande 400 g de pâtes. Combien en faut-il pour 12 personnes ? **1 200 g** (faux : 408 g ; 4 800 g ; 1 300 g) | environ 130 |

### Corps humain et santé (1 modèle)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Compatibilité des groupes sanguins (`groupes-sanguins`) | — | 0 | aucune, famille nouvelle | Un patient du groupe B+ a besoin de globules rouges. Quel donneur lui convient ? **Groupe B−** (faux : Groupe AB+ ; Groupe A+ ; Groupe A−) | 38 |

### Athlétisme et JO (1 modèle)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Tours de piste (`tours-de-piste`) | — | 4 | n° 12011 : Quelle épreuve de demi-fond se court sur deux tours de piste ? | Une piste d’athlétisme mesure 400 m. Quelle distance court-on en 3 tours ? **1 200 m** (faux : 2 400 m ; 600 m ; 3 000 m) | 26 |

### Football (1 modèle)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Points au classement de football (`points-championnat`) | — | 2 | n° 13829 : Combien de points rapporte une victoire en championnat aujourd'hui ? | En championnat de football, une équipe compte 12 victoires, 0 match nul et 2 défaites. Combien a-t-elle de points ? **36 points** (faux : 24 points ; 12 points ; 37 points) | environ 1 500 |

### Tennis (1 modèle)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Compter les points au tennis (`score-tennis`) | — | 3 | n° 19124 : Quel est le score annoncé quand un joueur mène 40 à rien dans un jeu ? | Au tennis, le score du jeu est 30-30 (le serveur d’abord). Le relanceur gagne le point. Quel est le nouveau score ? **30-40** (faux : 40-30 ; Égalité (40-40) ; 15-30) | 32 |

### Informatique (1 modèle)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Unités informatiques (`octets`) | — | 3 | n° 14465 : Combien de bits contient un octet ? | 5 Po, combien cela fait-il en To (unités du Système international) ? **5 000 To** (faux : 500 To ; 50 To ; 5 000 000 To) | 56 |

### Langues et expressions (1 modèle)

| Famille (identifiant) | Niveau | Questions actuelles | Exemple actuel | Exemple généré | Variantes |
|---|---|---|---|---|---|
| Pluriel des noms (`pluriel-noms`) | 6e | 5 | n° 1915 : Quel est le pluriel du mot « journal » ? | Quel est le pluriel de « un caillou » ? **des cailloux** (faux : des caillou ; des caillous ; des cailloues) | 44 |

## Les familles « table » : à faire avec une liste de données

Une famille « table » relie deux colonnes, par exemple un pays et sa capitale. Une seule liste suffit pour poser la question dans les deux sens et choisir trois mauvaises réponses plausibles. Ces listes sont trop longues ou trop délicates pour être écrites de mémoire.

Le nombre de questions actuelles est une estimation, faite en cherchant des mots dans les énoncés. Certaines questions sont comptées deux fois et d'autres sont oubliées.

| Famille | Exemple actuel | Questions actuelles (estimation) | Source possible | Variantes possibles |
|---|---|---|---|---|
| Pays, capitale, continent, monnaie | n° 2025, 16669, 13362 | environ 180 | Wikidata ou REST Countries ; environ 195 pays | plus de 1 000 |
| Drapeaux et silhouettes de pays | n° 20293, 21135 | environ 500 | images déjà dans le jeu, plus la liste des pays | environ 400 |
| Éléments chimiques (symbole, numéro) | n° 12424, 12440, 2120 | environ 30 | tableau périodique de l'IUPAC ; 118 éléments | environ 450 |
| Livre → auteur | n° 15458, 13516, 2181 | environ 180 | Wikidata, puis tri des œuvres connues des élèves | 300 à 1 000 |
| Tableau → peintre, œuvre → musée | n° 16808, 16809 | environ 130 | Wikidata ou base Joconde, puis tri | 200 à 500 |
| Œuvre → compositeur | n° 16327, 22857 | environ 120 | Wikidata ou MusicBrainz, puis tri | 200 à 500 |
| Film → réalisateur, rôle → acteur | n° 12604, 12597, 18441 | environ 240 | Wikidata, puis tri | 500 et plus |
| Chanson → interprète | n° 16559, 1889 | environ 100 | MusicBrainz, puis tri | 300 et plus |
| Monument, fleuve, sommet → ville ou pays | n° 19246, 14184, 14193 | environ 200 | Wikidata, liste du patrimoine mondial de l'UNESCO | 500 et plus |
| Événement → date, ordre chronologique | n° 13496, 1078, 18241 | environ 110 | repères des programmes d'histoire, à saisir à la main | 100 à 300 |
| Coupe du monde, Jeux olympiques, Tour de France | n° 13821, 11985, 12971 | non estimé | sites de la FIFA, du CIO et du Tour de France | 200 à 400 |
| Prix Nobel, Goncourt | n° 15519, 15656 | non estimé | site du prix Nobel, liste de l'Académie Goncourt | environ 250 |
| Animal : cri, mâle, femelle, petit | n° 11420, 11443 | environ 10 | dictionnaire, à saisir à la main ; 60 animaux | environ 200 |
| Expressions, proverbes, locutions latines | n° 15213, 15349, 15338 | environ 200 | Wiktionnaire, puis relecture | 300 à 600 |
| Minéraux, roches, minerais | n° 14324, 14311, 14368 | non estimé | listes de l'IMA ou de Mindat ; 60 minéraux | environ 200 |
| Dieux grecs, romains, égyptiens | n° 17993, 18018, 18030 | non estimé | liste courte, à saisir à la main | environ 100 |
| Grandeur → unité, appareil, formule | n° 17261, 1761, 1775 | non estimé | liste courte, à saisir à la main | environ 100 |
| Organe → fonction, animal → groupe | n° 1961, 1971 | non estimé | vos cours de SVT, à saisir à la main | environ 150 |
| Vocabulaire anglais, allemand, espagnol par thème | n° 1340, 2332, 2442 | environ 85 restantes | listes de vocabulaire du collège, relues par un collègue | 500 à 1 500 |
| Personnages de séries, films, jeux, Pokémon | n° 23204, 14941, 19690 | non estimé | sites de fans, à vérifier un par un | variable |

Deux précautions :

- **Vérifier la licence de chaque source.** Wikidata est libre. D'autres bases imposent des conditions.
- **Dater les listes qui changent** : dirigeants, records, vainqueurs, monnaies.

L'ordre conseillé : pays, puis éléments chimiques, puis vocabulaire de langue. Les données sont sûres et servent directement au collège.

## Les familles écartées

| Famille | Exemple | Pourquoi |
|---|---|---|
| Dérivées, primitives et limites usuelles | n° 1862, 1871, 1863 | Une dizaine de cas en tout, déjà dans la base. |
| Portes logiques | n° 14506 | Trop peu de cas. |
| Verbes modaux anglais, « will » | n° 1334, 1314 | Plusieurs réponses sont souvent acceptables. Il faut écrire chaque situation à la main. |
| Sens propre et sens figuré | n° 1452 | Dépend du contexte ; un tirage donnerait des cas discutables. |
| Valeur du présent, modalisateur, concordance des temps | n° 968, 938, 1470 | Demande une analyse de phrase, pas un tirage. |
| Définitions et noms de notions | n° 15273, 17481, 17854 | Il n'y a rien à faire varier. |
| « Combien de… » sur un fait unique | n° 2283, 2150 (continents, cavités du cœur) | Le nombre est un fait, il ne se retire pas au sort. |
| Questions avec image ou son | 2 135 questions | Un modèle ne fabrique pas d'image. Une « table » d'images existantes reste possible. |

## Ce qu'il faudrait changer dans le jeu

Aujourd'hui, une question est un texte rangé dans la base et recopié dans le navigateur. Un modèle est un petit programme : il ne peut pas être recopié de la même façon.

1. **Dans la base.** Ajouter une ligne par modèle, avec seulement son identifiant (par exemple `tables-multiplication`), sa matière et son niveau. Le programme reste dans le code du jeu.
2. **Au chargement (`src/logic/questionsConfig.js`).** Lire cet identifiant et garder un repère du type `{ gen: 'tables-multiplication' }`. C'est ce repère qui part dans le stockage du navigateur, dans la sauvegarde de partie et dans la version hors ligne.
3. **Au tirage (`src/logic/questionPicker.js`).** Dans `pickQuestion`, si la question choisie porte un repère, appeler le modèle avant `shuffleAnswers`. Le reste du jeu reçoit alors une question ordinaire. Les sept appels à `pickQuestion` n'ont pas à changer.
4. **Le poids des modèles.** Un modèle qui remplace 10 questions ne doit pas compter pour une seule, sinon la famille devient rare. Lui donner autant de places que de questions remplacées, avec un maximum.
5. **L'anti-répétition.** Le jeu retient le numéro des questions déjà posées. Pour un modèle, il faut retenir aussi les derniers énoncés tirés, surtout pour les 47 modèles qui ont moins de 25 variantes.
6. **Les statistiques.** Enregistrer l'identifiant du modèle et l'énoncé tiré, pour suivre une notion et relire ce que l'élève a vu.
7. **Le jeu en ligne.** Tirer la question une seule fois, sur l'appareil qui mène la partie, puis envoyer l'énoncé tiré aux téléphones.
8. **Les anciennes questions.** Les désactiver plutôt que les supprimer, famille par famille, après essai en classe.

### La traduction anglaise

Le jeu affiche une version anglaise quand elle existe, et le français sinon. **Les modèles n'ont pas encore de version anglaise.** Sans elle, un joueur en anglais verrait ces questions en français.

- **Calcul et sciences :** chaque modèle devrait rendre aussi `q_en`, `a_en` et `e_en`, avec les mêmes nombres tirés. Il faut le point décimal (3.5), la virgule des milliers (1,000) et les réponses dans le même ordre.
- **Français :** ces modèles ne se traduisent pas. Il faut les laisser en français ou les retirer en mode anglais.
- **Anglais, allemand, espagnol :** la consigne se traduit, mais le sens donné entre parenthèses doit passer du français à l'anglais. Pour les modèles d'anglais, ce sens devient inutile, et demander la traduction d'un mot n'a plus d'intérêt.

## Pour refaire le contrôle

```
node scripts/audit-questions/tester-generateurs.mjs 3000
```
