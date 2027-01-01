// CATALOGUE DES ÎLES : toutes les îles du monde 3D dans un seul fichier, à visiter une par une.
// La visite est celle du jeu (« Explorer », components/Chambre/Explorer.jsx) : même scène (monde3d/page/scene.js),
// même plan (planSeul), même habillage ; rien n'est lu ni écrit ailleurs (sauf la liste des îles déjà vues, en local).
import { planSeul } from '../../../src/monde3d/plan.js';
import { ouvrirScene } from '../../../src/monde3d/page/scene.js';
import '../../../src/monde3d/hud/habit.css';
import '../../../src/styles/explorer.css';
import './catalogue.css';

// Familles et noms tels qu'en base (quete_themes : l'id d'une île = la feuille du chemin ltree de son thème) ;
// le troisième champ est le thème parent d'une île de sous-thème. Une île absente d'ici s'affiche quand même, en fin de
// catalogue, sous le nom écrit dans son fichier : il reste à la ranger ici.
const FAMILLES = [
  ['Culture pop', [
    ['cinema', 'Cinéma'],
    ['cinema_affiches', 'Affiches de films', 'Cinéma'], ['film_action_aventure', 'Action & aventure', 'Cinéma'],
    ['film_animation', "Films d'animation", 'Cinéma'], ['film_annees_80_90', 'Films cultes des années 80-90', 'Cinéma'],
    ['film_comedie_romance', 'Comédies, romances & musicals', 'Cinéma'], ['film_coulisses', 'Coulisses, réalisateurs & musiques', 'Cinéma'],
    ['film_depuis_2000', 'Films depuis 2000', 'Cinéma'], ['film_francais', 'Cinéma français', 'Cinéma'],
    ['film_horreur', 'Horreur', 'Cinéma'], ['film_monde', 'Cinémas du monde', 'Cinéma'],
    ['film_muet_age_or', "Du muet à l'âge d'or", 'Cinéma'], ['film_polar', 'Polars, gangsters & thrillers', 'Cinéma'],
    ['film_sf_fantastique', 'Science-fiction & fantastique', 'Cinéma'], ['film_western_guerre', 'Westerns, guerre & grandes fresques', 'Cinéma'],
    ['seigneur_des_anneaux', 'Le Seigneur des anneaux', 'Cinéma'], ['star_wars', 'Star Wars', 'Cinéma'], ['super_heros', 'Super-héros', 'Cinéma'],
    ['bd_comics_manga', 'BD, comics & manga'], ['jeux_de_societe', 'Jeux de société'],
    ['jeux_video', 'Jeux vidéo'], ['skyrim', 'Skyrim', 'Jeux vidéo'],
    ['musique_populaire', 'Musique populaire'], ['series_tv', 'Séries TV'], ['tele_celebrites', 'Télé & célébrités'],
  ]],
  ['Arts & lettres', [
    ['architecture_design', 'Architecture & design'], ['litterature_auteurs', 'Littérature & auteurs'],
    ['harrypotter', 'Harry Potter', 'Littérature'], ['livre_aventure', "Romans d'aventures", 'Littérature'],
    ['livre_epopees', 'Épopées & premiers récits', 'Littérature'], ['livre_jeunesse', 'Contes & livres jeunesse', 'Littérature'],
    ['livre_sf_fantasy', 'SF, fantasy & fantastique', 'Littérature'],
    ['musique_classique_opera', 'Musique classique & opéra'], ['peinture_sculpture', 'Peinture & sculpture'],
    ['photographie_arts_visuels', 'Photographie & arts visuels'],
  ]],
  ['Histoire', [
    ['prehistoire_antiquite', 'Préhistoire & Antiquité'],
    ['prehistoire', 'Préhistoire', 'Préhistoire & Antiquité'], ['orient_antique', 'Mésopotamie, Perse, Inde & Chine', 'Préhistoire & Antiquité'],
    ['egypte_antique', 'Égypte antique', 'Préhistoire & Antiquité'], ['grece_antique', 'Grèce antique', 'Préhistoire & Antiquité'],
    ['rome_antique', 'Rome antique', 'Préhistoire & Antiquité'],
    ['moyen_age', 'Moyen Âge'],
    ['chevaliers_croisades', 'Rois, chevaliers & croisades', 'Moyen Âge'], ['vikings', 'Vikings', 'Moyen Âge'],
    ['asie_medievale', 'Mongols & Asie médiévale', 'Moyen Âge'], ['empires_afrique_amerique', "Empires d'Afrique & d'Amérique", 'Moyen Âge'],
    ['epoque_moderne', 'Époque moderne'],
    ['renaissance_reformes', 'Renaissance & Réformes', 'Époque moderne'], ['grandes_decouvertes', 'Grandes découvertes', 'Époque moderne'],
    ['absolutisme_lumieres', 'Rois absolus & Lumières', 'Époque moderne'], ['empires_asie_moderne', 'Ottomans, Moghols, Qing & Edo', 'Époque moderne'],
    ['revolutions_xixe', 'Révolutions & XIXe'], ['revolution_empire', 'Révolution française & Napoléon', 'Révolutions & XIXe'],
    ['xxe_siecle', 'XXe siècle'], ['guerre_froide', 'Guerre froide', 'XXe siècle'],
    ['monde_contemporain', 'Monde contemporain'], ['histoire_ages', 'À travers les âges'],
  ]],
  ['Géographie', [
    ['drapeaux_symboles', 'Drapeaux & symboles'], ['geographie_physique', 'Reliefs, fleuves & climats'],
    ['mers_deserts_reperes', 'Mers, déserts & repères'], ['pays_capitales', 'Pays & capitales'], ['villes_monuments', 'Villes & monuments'],
  ]],
  ['Nature', [
    ['animaux', 'Animaux'], ['corps_humain_sante', 'Corps humain & santé'], ['ecologie_environnement', 'Écologie & environnement'],
    ['geologie_mineraux', 'Géologie & minéraux'], ['plantes_botanique', 'Plantes & botanique'],
  ]],
  ['Sciences', [
    ['astronomie_espace', 'Astronomie & espace'], ['chimie', 'Chimie'], ['informatique_numerique', 'Informatique & numérique'],
    ['inventions_technologies', 'Inventions & technologies'], ['maths_logique', 'Maths & logique'], ['physique', 'Physique'],
  ]],
  ['Société', [
    ['economie_marques_logos', 'Économie, marques & logos'], ['fetes_traditions_symboles', 'Fêtes & traditions'],
    ['gastronomie_cuisine', 'Gastronomie & cuisine'], ['langues_expressions', 'Langues & expressions'],
    ['politique_institutions', 'Politique & institutions'], ['religions_mythologies', 'Religions & mythologies'],
  ]],
  ['Sport', [
    ['athletisme_jo', 'Athlétisme & JO'], ['cyclisme', 'Cyclisme'], ['sports_collectifs', 'Sports collectifs'],
    ['sports_mecaniques', 'Sports mécaniques'], ['tennis_raquettes', 'Tennis & raquettes'],
  ]],
];

// Les îles qui existent vraiment : un fichier par île dans monde3d/continents (les _*.js sont des pièces communes).
const FICHIERS = import.meta.glob(['../../../src/monde3d/continents/*.js', '!../../../src/monde3d/continents/_*.js'], { eager: true, import: 'default' });
const PRESENTES = new Map(Object.entries(FICHIERS).map(([chemin, module]) => [chemin.replace(/^.*\/(.+)\.js$/, '$1'), module]));
const RANGEES = new Set(FAMILLES.flatMap(([, iles]) => iles.map(([id]) => id)));
const NOUVELLES = [...PRESENTES].filter(([id]) => !RANGEES.has(id)).map(([id, module]) => [id, module?.nom || id]);
const RAYONS = [...FAMILLES, ['Nouvelles îles', NOUVELLES]]
  .map(([famille, iles]) => [famille, iles.filter(([id]) => PRESENTES.has(id))]).filter(([, iles]) => iles.length);

const VIGNETTES = import.meta.glob('../../../src/monde3d/hud/images/ile-*.webp', { eager: true, query: '?url', import: 'default' });
// Les six premières îles ont gardé leurs vignettes numérotées (ile-1 … ile-6), comme dans monde3d/hud/images.js,
// qu'on n'importe pas ici : il embarquerait toutes les images du tableau de bord.
const ANCIENNES = ['plantes_botanique', 'moyen_age', 'astronomie_espace', 'geographie_physique', 'litterature_auteurs', 'jeux_video'];
const vignette = (id) => VIGNETTES[`../../../src/monde3d/hud/images/ile-${ANCIENNES.includes(id) ? ANCIENNES.indexOf(id) + 1 : id}.webp`] || '';
const ILES = RAYONS.flatMap(([famille, iles]) => iles.map(([id, nom, parent]) => ({ id, nom, parent, famille })));
const PAR_ID = new Map(ILES.map((i) => [i.id, i]));

const AIDE = 9000; // la phrase d'aide s'en va au premier geste, ou au bout de ce temps (ms)
const TROP_LONG = 40000;
const $ = (id) => document.getElementById(id);
const tactile = matchMedia('(pointer: coarse)').matches;
const modeste = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || navigator.deviceMemory < 4;
const sansAccent = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Les îles déjà visitées sont cochées, d'une fois sur l'autre si le navigateur le permet.
const VUES_CLE = 'catalogue-iles:vues';
let vues = new Set(); try { vues = new Set(JSON.parse(localStorage.getItem(VUES_CLE) || '[]')); } catch { /* navigation privée */ }
const noterVue = (id) => { vues.add(id); try { localStorage.setItem(VUES_CLE, JSON.stringify([...vues])); } catch { /* rien */ } document.querySelector(`.carte[data-id="${id}"]`)?.classList.add('carte--vue'); };

/* ------------------------------------------------------------- catalogue */

function dessinerCatalogue() {
  $('compte').textContent = ILES.length;
  const hote = $('familles');
  for (const [famille, iles] of RAYONS) {
    const section = document.createElement('section'); section.className = 'cat-famille';
    const titre = document.createElement('h2'); titre.textContent = famille; section.append(titre);
    const grille = document.createElement('div'); grille.className = 'cat-grille';
    for (const [id, nom, parent] of iles) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'carte'; b.dataset.id = id;
      b.dataset.cherche = sansAccent(`${nom} ${parent || ''} ${famille} ${id.replace(/_/g, ' ')}`);
      if (vues.has(id)) b.classList.add('carte--vue');
      let img;
      if (vignette(id)) { img = document.createElement('img'); img.src = vignette(id); img.alt = ''; img.loading = 'lazy'; }
      else { img = document.createElement('span'); img.className = 'carte-sans'; img.textContent = 'Pas encore de vignette'; }
      const n = document.createElement('span'); n.className = 'carte-nom'; n.textContent = nom;
      b.append(img, n);
      if (parent) { const p = document.createElement('small'); p.textContent = parent; b.append(p); }
      b.onclick = () => { depuisCatalogue = true; location.hash = `ile=${id}`; };
      grille.append(b);
    }
    section.append(grille); hote.append(section);
  }
}

function filtrer() {
  const q = sansAccent($('cherche').value.trim());
  let total = 0;
  for (const s of document.querySelectorAll('.cat-famille')) {
    let n = 0;
    for (const c of s.querySelectorAll('.carte')) { const ok = !q || c.dataset.cherche.includes(q); c.hidden = !ok; if (ok) n++; }
    s.hidden = !n; total += n;
  }
  $('vide').hidden = total > 0;
}

/* ---------------------------------------------------------------- visite */

let leger = modeste; let S = null; let ile = null; let vue = -1; let tour = 0; let long = 0; let finAide = 0; let depuisCatalogue = false;

const montrer = (pret) => { for (const id of ['haut', 'bas']) $(id).hidden = !pret; $('attente').hidden = pret; };
const dire = (mot) => { $('mot').textContent = mot || ''; $('mot').hidden = !mot; };
const sansAide = () => { clearTimeout(finAide); $('aide').classList.add('ex-aide--non'); };
function ecrireVue() { $('vue').textContent = vue < 0 ? 'Tout le continent' : `Point de vue ${vue + 1} sur ${S.vues}`; }

function panne(e) {
  if (e) console.error('[île]', e);
  clearTimeout(long); S?.fermer(); S = null; montrer(false);
  $('barre').hidden = true; dire('Cette île ne s\'affiche pas sur cet appareil.');
}

async function ouvrir() {
  const moi = ++tour; const vivant = () => moi === tour;
  clearTimeout(long); S?.fermer(); S = null; vue = -1;
  montrer(false); $('avis').hidden = true; $('barre').hidden = false; $('jauge').style.width = '6%'; dire('');
  $('cap').textContent = `Cap sur ${ile.nom}`; $('attente-ile').src = vignette(ile.id); $('attente-ile').hidden = !vignette(ile.id);
  $('nom').textContent = ile.nom; $('mode').textContent = leger ? 'Version complète' : 'Version allégée';
  long = setTimeout(() => vivant() && !S && dire('C\'est plus long que prévu.'), TROP_LONG);
  try {
    const { board, plan } = planSeul(ile.id);
    const s = await ouvrirScene($('monde'), {
      board, plan, couleurDe: () => null, leger, promenade: true, vivant,
      avance: (k) => { if (vivant()) $('jauge').style.width = `${6 + k * 94}%`; },
      surPerte: () => vivant() && panne(), surLenteur: () => { if (vivant() && !leger) $('avis').hidden = false; },
    });
    if (!vivant()) { s?.fermer(); return; }
    if (!s) { panne(); return; }
    if (!(await s.demarrer()) || !vivant()) { if (vivant()) panne(); else s.fermer(); return; }
    clearTimeout(long); S = s; ecrireVue(); montrer(true); noterVue(ile.id);
    $('aide').textContent = tactile ? 'Glisse pour tourner, pince pour t\'approcher' : 'Glisse pour tourner, molette pour t\'approcher, flèches pour changer de point de vue';
    $('aide').classList.remove('ex-aide--non'); finAide = setTimeout(sansAide, AIDE);
    $('ex').focus({ preventScroll: true });
  } catch (e) { if (vivant()) panne(e); }
}

function visiter(id) {
  ile = PAR_ID.get(id);
  $('catalogue').inert = true; $('ex').hidden = false;
  document.title = `${ile.nom} · Les îles du monde 3D`;
  ouvrir();
}

function quitterVisite() {
  tour++; clearTimeout(long); clearTimeout(finAide); S?.fermer(); S = null;
  $('ex').hidden = true; $('catalogue').inert = false; document.title = 'Les îles du monde 3D';
  if (ile) document.querySelector(`.carte[data-id="${ile.id}"]`)?.focus({ preventScroll: false });
  ile = null;
}

function retourCatalogue() {
  if (depuisCatalogue) { depuisCatalogue = false; history.back(); } else location.hash = '';
}

// Île voisine dans l'ordre du catalogue (la recherche en cours est ignorée).
function voisine(pas) {
  if (!ile) return;
  const k = ILES.findIndex((i) => i.id === ile.id);
  const autre = ILES[(k + pas + ILES.length) % ILES.length];
  history.replaceState(null, '', `#ile=${autre.id}`); visiter(autre.id);
}

// Toutes les vues à la suite : le continent entier, puis ses points de vue, et l'on recommence.
function regarder(pas) {
  if (!S) return;
  const n = S.vues + 1; vue = ((vue + 1 + pas + n) % n) - 1;
  ecrireVue(); sansAide(); S.contempler(vue);
}
const approcher = (k) => S?.approcher(k);
const changerMode = (l) => { leger = l; $('leger-cat').checked = l; if (ile) ouvrir(); };

function route() {
  const m = /^#ile=(.+)$/.exec(location.hash); const id = m && decodeURIComponent(m[1]);
  if (id && PAR_ID.has(id)) { if (id !== ile?.id) visiter(id); } else if (ile) quitterVisite();
}

/* ------------------------------------------------------------- branchements */

dessinerCatalogue();
$('cherche').addEventListener('input', filtrer);
$('leger-cat').checked = leger;
$('leger-cat').onchange = (e) => { leger = e.target.checked; };
$('retour').onclick = retourCatalogue;
$('retour-attente').onclick = retourCatalogue;
$('ile-avant').onclick = () => voisine(-1);
$('ile-apres').onclick = () => voisine(1);
$('avant').onclick = () => regarder(-1);
$('apres').onclick = () => regarder(1);
$('plus').onclick = () => approcher(0.72);
$('moins').onclick = () => approcher(1.4);
$('mode').onclick = () => changerMode(!leger);
$('alleger').onclick = () => changerMode(true);
$('garder').onclick = () => { $('avis').hidden = true; };
$('monde').addEventListener('pointerdown', sansAide);
window.addEventListener('hashchange', route);
window.addEventListener('keydown', (e) => {
  if (!ile) { if (e.key === '/' && document.activeElement !== $('cherche')) { e.preventDefault(); $('cherche').focus(); } return; }
  const f = {
    ArrowRight: () => regarder(1), ArrowLeft: () => regarder(-1), '+': () => approcher(0.72), '-': () => approcher(1.4),
    PageDown: () => voisine(1), PageUp: () => voisine(-1), Escape: retourCatalogue,
  }[e.key];
  if (f) { e.preventDefault(); f(); }
});
route();
