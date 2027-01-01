# Animations des événements

Chaque événement du jeu a sa petite animation, jouée **dans un écran** : la fenêtre d'événement
classique (moniteur sci-fi), le miroir du Monde 3D (texture vivante) et le téléphone (cadre doré).
Elles remplacent les images peintes de `src/assets/events/` en en reprenant l'idée, le sujet et les
couleurs. Univers : l'espace (vaisseaux, nébuleuses, stations, hologrammes). Le jeu est un vrai jeu
grand public, pas un outil scolaire.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `scenes/<cléÉvénement>.js` | **une scène par événement** (clé = clé de `src/data/events.js`) |
| `kit.js` | boîte à outils de dessin partagée (à ne modifier qu'avec précaution : toutes les scènes en dépendent) |
| `moteur.js` | chargement à la demande, lecteur sur toile, passe « écran » (balayage, vignettage, allumage) |
| `generique.js` | scène de repli (événements personnalisés : projecteur holographique + emoji) |
| `EcranEvenement.jsx` + `ecran.css` | le composant écran (boîtier, vitre, voyant) |
| `Apercu.jsx` | page d'aperçu, serveur de dev seulement : `/QuizzEleves/?anims` |

Un événement intégré sans scène affiche son image d'origine (lent travelling) dans l'écran.

## Écrire une scène

```js
import { W, H, fond, nebuleuse, creerEtoiles, etoiles, halo, inv, ease } from '../kit.js';

export default {
  pose: 2.5,                         // instant le plus parlant (mouvement réduit, vignette)
  prepare(r, opts) {                 // tirages FIXES : r() = hasard reproductible ; opts : { icone, couleur }
    return { etoiles: creerEtoiles(r, 160) };
  },
  dessine(c, t, e) {                 // peint l'instant t (secondes depuis l'apparition)
    fond(c, '#03040e', '#0c0724');
    etoiles(c, t, e.etoiles, { vx: -8 });
    const k = ease.outBack(inv(0.3, 1.2, t)); // 0 → 1 entre 0,3 s et 1,2 s
    halo(c, W / 2, H / 2, 120 * k, '#46e6ff', 0.8);
  },
};
```

### Règles

1. **Repère fixe 640 × 480.** Le lecteur le met à l'échelle en « cover » : le fond doit couvrir les
   640 × 480 ; le sujet reste dans la zone sûre ≈ 40..600 × 50..430. Lisible petit (téléphone,
   ~300 px de large) : un sujet principal, gros, bien contrasté.
2. **Sans état.** Une image = une fonction de `t` et de l'état préparé. Jamais de `dt`, jamais de
   tableau de particules qu'on fait avancer : positions calculées depuis `t` (`boucle`, `hash`,
   `particules`, `parcours` pour une vitesse variable). On peut alors figer n'importe quel instant.
3. **Une histoire, puis une boucle vivante.** Les 2-3 premières secondes racontent l'événement
   (arrivée, action, révélation) ; ensuite l'image vit sans fin (cycles de 3 à 7 s, pulsations,
   rejeux de l'action) pendant que les joueurs lisent et choisissent — parfois une minute. Jamais
   d'écran figé ni noir à la fin. Le lecteur ajoute lui-même l'allumage (0,35 s) : pas besoin de fondu d'entrée.
4. **Reprendre l'image d'origine** (`src/assets/events/<clé>.png`) : même sujet, même composition
   générale, même palette, mêmes objets marquants. Ce n'est pas une copie au pixel : c'est du dessin
   vectoriel lumineux, mais on doit reconnaître l'image.
5. **Aucun texte écrit** (le jeu est en français et en anglais). Symboles permis : `+`, `×`, `?`,
   `★`, chevrons, pièces, dés. **Pas de montant chiffré** (« +2 », « -30 % ») : l'équilibrage se règle
   dans le jeu, l'image deviendrait fausse. Montrer le gain par un éclat, une étoile qui monte, des pièces.
6. **Performance** (≈ 4 ms par image visée) : quelques centaines de particules au plus ; pas de
   `shadowBlur` (sauf `texte()`), pas de `getImageData`, pas de toile créée à chaque image ; les
   halos passent par `halo()` (sprites en cache). Les dégradés à la volée restent raisonnables (< 60).
7. **Impacts mesurés** : `flash()` ≤ 0,25, `secousse()` de quelques pixels, `ondeChoc()` pour marquer
   un temps fort. Un flash qui blanchit tout l'écran gâche la scène.
8. Commentaires en français. Un en-tête de deux lignes : l'événement, et ce que montre l'animation.

### Pièges déjà rencontrés

- **Couleurs calculées en continu** : `halo()`, `nebuleuse()` et `rgba()` gardent un cache par couleur
  (borné, mais un défilement de couleurs le fait tourner à vide). Mélanger par paliers (`Math.round(k * 10) / 10`)
  ou garder des couleurs fixes et jouer sur l'alpha.
- **`halo()` fixe sa propre transparence** (il ne multiplie pas l'alpha en cours) : pour estomper un
  groupe qui contient des halos, passer l'alpha à chaque appel.
- **Un `clip()` sans `restore()`** ne lève aucune erreur : tout ce qui suit est coupé, en silence. Toujours
  `save()` / `clip()` / … / `restore()`. Seule la photo le montre.
- **Sujet trop petit, « fil de fer »** (anneaux tracés fins, objets en contour translucide) : les objets
  de l'image sont pleins et opaques ; la lumière vient des fentes, des cœurs, des bords.
- **Un objet qui passe pile derrière un autre** au moment fort : vérifier l'ordre de dessin sur la planche.
- `texte()` utilise VT323, qui n'a pas π, Σ, √ : passer `police: "'Segoe UI Symbol', sans-serif"` pour ces signes.

### La boîte à outils (`kit.js`)

- Maths : `clamp`, `lerp`, `inv(a, b, x)` (avancement borné), `boucle(t, P)`, `onde(t, f)`,
  `cloche(k)`, `ease.{in,out,inOut,inCube,outCube,outBack,outElastic}`, `rng(graine)`, `hash(i, s)`,
  `bruit(x, s)`, `secousse(t, force)`, `parcours(t, cles, pouls)` (distance pour vitesse variable).
- Couleurs : `rgba(hex, a)`, `melange(a, b, k)`.
- Fonds : `fond(c, haut, bas)`, `nebuleuse(c, x, y, r, coul, a)`, `nuages(c, t, liste)`,
  `creerEtoiles(r, n)` + `etoiles(c, t, liste, { vx, vy, trainee })`, `hyperespace(c, t, liste, vitesse)`.
- Astres : `planete(c, x, y, r, { base, ombre, bandes, anneau, atmo, rot })`, `asteroide(c, x, y, r, ang, graine)`.
- Vaisseaux : `vaisseau(c, x, y, ang, s, { coque, sombre, accent, flamme, t, couleurFlamme })`,
  `flamme(c, x, y, ang, L, l, t, coeur, bord)`.
- Énergie : `halo(c, x, y, r, coul, a, 'halo'|'net'|'doux')`, `eclair(c, x1, y1, x2, y2, graine, o)`,
  `ondeChoc(c, x, y, rMax, k, coul)`, `anneau(c, x, y, rx, ry, coul, ep, a)`, `faisceau(...)`,
  `flash(c, a, coul)`, `voile(c, a, coul)`.
- Particules : `particules(c, t, { n, graine, x, y | source, angle, ecart, vitesse, vie, gravite,
  taille, couleurs, rafale | depuis, prechauffe, frein, forme })`, `scintille(c, x, y, r, a, coul)`.
- Objets : `piece(c, x, y, r, phase)`, `de(c, x, y, s, valeur, ang, o)`.
- Texte : `texte(c, s, x, y, o)` (chiffres/symboles seulement), `glyphe(c, emoji, x, y, taille)`.

Modèles à suivre : `scenes/coupDePouce.js`, `scenes/oubli.js`, `scenes/decharge.js`, `scenes/coffre.js`
(sujet dessiné sur mesure, fond en couches, lumière, temps forts, boucle vivante).

## Voir et vérifier

- En direct : `npm run dev`, puis `/QuizzEleves/?anims` (toutes) ou `?anims=<clé>` (une, avec l'image d'origine).
- Planche d'instants figés, sans fenêtre (n'a pas besoin du volet Navigateur) :
  `node scripts/anims/photo.mjs <clé[,clé…]> <dossier> [0.5,1.5,2.5,4,6]` (serveur sur le port 5191, ou `PORT=…`).
- Test : `npx vitest run src/__tests__/animsEvenements.test.js` (chaque scène dessinée à 15 instants
  sur une toile factice qui refuse les NaN et laisse remonter les exceptions ; `-t <clé>` pour une seule).
  En jeu, le moteur avale l'erreur d'une scène qui plante (l'écran reste noir au lieu de casser la fenêtre).

## Scènes peintes (rendu actuel, 01/2027)

52 événements sur 56. Au lieu de redessiner l'image en vectoriel, on **anime la peinture elle-même**. Restent dessinés à l'ancienne, faute de
peinture : `bossProf`, `grimoireOublie`, `maitreDesSorts`, `fluxDeMana`. Modèles à suivre : `oubli`, `coffre`, `embuscade`.

1. **Découper** : `scripts/anims/calques/<clé>.py` (outil : `scripts/anims/atelier.py`). On y trace grossièrement les objets, l'outil les
   détoure, rebouche le décor derrière eux et écrit `src/assets/anims/<clé>/` : `decor.webp`, `calques.webp` (tous les objets),
   `calques.json` (leurs places) et, au besoin, `cartes.png` (coulées, tourbillon, zones lumineuses).
   - Relever des coordonnées : `python scripts/anims/atelier.py <clé> vue.png [x0 y0 x1 y1]` (vue quadrillée, repère 1440 × 1080).
   - Lancer : `SOURCES_ANIMS=<dossier des originaux HD nommés par clé> python scripts/anims/calques/<clé>.py controle.png`.
   - Fond étoilé : `a.ciel` ; matière dense (tourbillon, décor bâti) : `a.boucher` ; mâts et antennes : `a.fin` ; lueur à part : `a.lumiere`.
   - Certaines recettes empruntent un objet à une autre peinture (les pièces frappées viennent de `jackpot`) : garder tous les originaux.
2. **Mettre en scène** : `creerPeinture` (`peinture.js`) donne `P.decor` (matière animée en WebGL, `matiere.js`) et `P.pose` (calques).
   `P.decor` sait faire couler, trembler (`frissons`), tourner (`tourbillon`, y compris un plateau vu de biais), pulser (`zones`), onduler (`ondes`).
3. **Effets lumineux** : toujours dans `grain(c, …)`, à la taille de pixel de la peinture. Prêts à l'emploi dans `effets.js` : `poussiere`, `gerbe`,
   `converge`, `rais`, `anneauSol`, `courant`, `fumee`. Une option mal nommée serait ignorée sans bruit : le test la refuse.
4. La scène exporte `peinte: true` et `charger: P.charger` : le moteur attend les images, prépare la carte graphique pendant ce temps, ajoute
   le halo de lumière et allège la vitre. Sans WebGL2, le décor est fixe et le reste s'anime.

Ce qui fait la qualité :
- à l'instant `pose`, la scène retombe sur la composition d'origine ;
- pas de chevron, de flèche ni de trait net ajoutés par-dessus la peinture : le mouvement raconte l'histoire ;
- `reflet` éclaire un calque sans l'aplatir (≤ 0,35 pour un vaisseau : au-delà, on ne lit plus la coque) ;
- un choc reste local. Le moteur dose les `flash` des scènes peintes : 45 % au premier choc, 20 % ensuite, car un éclair répété fatigue l'œil ;
- un objet qui s'écarte découvre le décor : vérifier le rebouchage sur la planche de contrôle.
