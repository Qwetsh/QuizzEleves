// Capture l'état de la base Supabase dans src/data/offlineSnapshot.json, au
// format INTERNE du jeu, pour le build hors ligne (`npm run build:offline`).
//
//   node scripts/snapshot-offline.mjs
//
// Nécessite le réseau (lecture seule, clé anon publique). À relancer chaque fois
// qu'on veut figer une nouvelle « release classe ». Les images d'objets
// uploadées (URL Storage) sont rapatriées en data URL base64 pour être 100 %
// autonomes (itemImg() sait déjà lire les data URL).
//
// Les images et sons des QUESTIONS et des SPOTS Curioscope (~300 Mo) sont trop
// lourds pour le JSON : ils sont copiés dans offline-media/ (ignoré par git), que
// vite.config.js recopie dans dist/ en mode offline. Un fichier déjà présent n'est
// pas retéléchargé. Une question dont le média manque est écartée (elle serait
// injouable). OFFLINE_SANS_SONS=1 écarte les questions audio (~166 Mo de moins).
import { createClient } from '@supabase/supabase-js';
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { modeleDeLigne } from '../src/logic/questionsVariables.js';

const URL = process.env.VITE_SUPABASE_URL || 'https://tppecozmygtjmbcdqgfc.supabase.co';
const KEY = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_tVHWrjNRFN_RDTuD5PEdkA_uMaP7HXJ';
const supabase = createClient(URL, KEY, { auth: { persistSession: false } });

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'offlineSnapshot.json');
const PAGE = 1000;
const MEDIA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'offline-media');
const MEDIA_URL = './offline-media'; // relatif à index.html (base './' en offline)
const SANS_SONS = process.env.OFFLINE_SANS_SONS === '1';
const Q_BUCKET = `${URL}/storage/v1/object/public/quete-questions/`;
const SPOTS_BUCKET = `${URL}/storage/v1/object/public/quete-spots/`;

// Récupère toutes les lignes d'une table (paginé, pour ne jamais tronquer).
async function fetchAll(table, order = 'id') {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from(table).select('*')
      .order(order, { ascending: true }).range(from, from + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE) break;
  }
  return rows;
}

// --- Médias (questions + spots) : URL distante -> fichier de offline-media/ ---

const media = new Map(); // chemin relatif dans offline-media/ -> URL distante
const mediaKo = new Set();

// Chemin local d'un média de question (null si l'URL n'est pas celle du bucket).
function questionMediaPath(url) {
  if (!url?.startsWith(Q_BUCKET)) return null;
  return `questions/${decodeURIComponent(url.slice(Q_BUCKET.length).split('?')[0])}`;
}

// Un chemin qui sortirait de offline-media/ est refusé.
const cheminSur = (rel) => !!rel && !rel.split(/[\\/]/).includes('..');

async function downloadMedia() {
  const queue = [...media].filter(([rel]) => !existsSync(join(MEDIA_DIR, rel)));
  console.log(`Médias : ${media.size} fichier(s), ${queue.length} à télécharger…`);
  await Promise.all(Array.from({ length: 16 }, async () => {
    for (let job; (job = queue.shift());) {
      const [rel, url] = job;
      const dest = join(MEDIA_DIR, rel);
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        mkdirSync(dirname(dest), { recursive: true });
        // Écrit à côté puis renomme : une coupure ne laisse pas de fichier tronqué.
        writeFileSync(`${dest}.part`, buf);
        renameSync(`${dest}.part`, dest);
      } catch (e) {
        mediaKo.add(rel);
        console.warn(`  média KO ${rel} (${e.message})`);
      }
    }
  }));
  // Retire les fichiers qui ne servent plus (question supprimée, média remplacé).
  if (!existsSync(MEDIA_DIR)) return;
  for (const f of readdirSync(MEDIA_DIR, { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue;
    const full = join(f.parentPath ?? f.path, f.name);
    const rel = full.slice(MEDIA_DIR.length + 1).replaceAll('\\', '/');
    if (!media.has(rel)) rmSync(full);
  }
}

// --- Transforms : lignes DB -> format interne (miroir des logic/*Config.js) ---

function rowToQuestion(r) {
  // a[]/a_en[] alignés (même boucle) — version anglaise pour le mode hors ligne.
  // Une réponse peut être une IMAGE seule (drapeaux) : même règle que
  // rowToQuestion dans src/logic/questionsConfig.js.
  const a = [];
  const a_en = [];
  const a_img = [];
  for (const col of ['a', 'b', 'c', 'd']) {
    const fr = r[`rep_${col}`];
    const img = localMedia(r[`rep_${col}_img`]);
    if ((fr == null || fr === '') && !img) continue;
    a.push(fr == null ? '' : fr);
    a_en.push(r[`rep_${col}_en`] ?? null);
    a_img.push(img);
  }
  const hasEn = !!(r.q_en || a_en.some(Boolean) || r.e_en);
  return {
    q: r.q, a, c: (r.correcte || 1) - 1, e: r.e ?? '', t: r.t ?? '', level: r.level ?? null,
    q_en: r.q_en ?? null, a_en: hasEn ? a_en : null, e_en: r.e_en ?? null,
    img: localMedia(r.img), a_img: a_img.some(Boolean) ? a_img : null,
    render: r.render ?? null, audio: localMedia(r.audio),
    gen: modeleDeLigne(r),
  };
}

const mediaUrls = (r) => [r.img, r.rep_a_img, r.rep_b_img, r.rep_c_img, r.rep_d_img, r.audio].filter(Boolean);

function localMedia(url) {
  return url ? `${MEDIA_URL}/${questionMediaPath(url).split('/').map(encodeURIComponent).join('/')}` : null;
}

// Jouable hors ligne = tous ses médias sont là.
function playableOffline(r) {
  if (SANS_SONS && r.audio) return false;
  return mediaUrls(r).every((u) => {
    const rel = questionMediaPath(u);
    return cheminSur(rel) && !mediaKo.has(rel);
  });
}
function groupQuestions(rows) {
  const data = { cycle4: {}, brevet: {} };
  const byPool = { cycle4: {}, brevet: {} };
  for (const r of rows) {
    if (r.enabled === false) continue;
    const pool = r.pool === 'brevet' ? 'brevet' : 'cycle4';
    (byPool[pool][r.subject] ||= []).push(r);
  }
  for (const pool of ['cycle4', 'brevet']) {
    for (const subject of Object.keys(byPool[pool])) {
      data[pool][subject] = byPool[pool][subject]
        .sort((a, b) => (a.ord ?? 0) - (b.ord ?? 0)).map(rowToQuestion);
    }
  }
  return data;
}

function rowToItem(r) {
  return {
    name: r.name, desc: r.description ?? '', descExpert: r.desc_expert ?? '',
    set: r.set_key ?? undefined, icon: r.icon ?? undefined, img: r.img ?? undefined,
    slot: r.slot, rarity: r.rarity, price: r.price, lootOnly: !!r.loot_only,
    effects: Array.isArray(r.effects) ? r.effects : [],
    family: r.family || undefined, enchant: r.enchant || undefined,
  };
}

function rowToEvent(r) {
  return {
    name: r.name, icon: r.icon || '✨', desc: r.description || '',
    optional: r.optional !== false, weight: typeof r.weight === 'number' ? r.weight : 1,
    category: r.category || undefined, needsItems: !!r.needs_items,
    actions: Array.isArray(r.actions) ? r.actions : [], custom: true,
  };
}

function rowToRecipe(r) {
  return { id: r.key, ingredients: Array.isArray(r.ingredients) ? r.ingredients : [], potion: r.potion };
}

// Télécharge une image distante et la convertit en data URL base64 (autonome).
async function toDataUrl(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const type = res.headers.get('content-type') || 'image/png';
  const buf = Buffer.from(await res.arrayBuffer());
  return `data:${type};base64,${buf.toString('base64')}`;
}

// --- Construction de l'instantané ---

const snapshot = {};

// Questions
const allRows = (await fetchAll('quete_questions')).filter((r) => r.enabled !== false);
for (const r of allRows) {
  if (SANS_SONS && r.audio) continue;
  for (const u of mediaUrls(r)) {
    const rel = questionMediaPath(u);
    if (cheminSur(rel)) media.set(rel, u);
  }
}

// Spots Curioscope (univers fictifs) : lignes brutes, transformées par le jeu.
// Leurs images gardent leur chemin ; VITE_SPOTS_BASE_URL (.env.offline) pointe
// vers offline-media/spots.
const sRows = (await fetchAll('quete_spots')).filter((r) => r.actif !== false);
for (const r of sRows) {
  if (r.render === 'label') continue; // nom à placer sur la carte : pas d'image
  if (cheminSur(r.image_path) && !/^https?:/.test(r.image_path)) {
    media.set(`spots/${r.image_path.replace(/^\/+/, '')}`, `${SPOTS_BUCKET}${r.image_path.replace(/^\/+/, '')}`);
  }
}

await downloadMedia();

const qRows = allRows.filter(playableOffline);
if (qRows.length < allRows.length) {
  console.warn(`  ${allRows.length - qRows.length} question(s) écartée(s) : média absent${SANS_SONS ? ' ou son exclu' : ''}`);
}
snapshot.questions = groupQuestions(qRows);
snapshot.spots = sRows
  .filter((r) => r.render === 'label' || !mediaKo.has(`spots/${(r.image_path || '').replace(/^\/+/, '')}`))
  .map(({ id, universe, label, zone, cx, cy, image_path, render, difficulte, actif }) => (
    { id, universe, label, zone, cx, cy, image_path, render, difficulte, actif }));
console.log(`Spots Curioscope : ${snapshot.spots.length}`);
const qCount = Object.values(snapshot.questions).reduce(
  (n, pool) => n + Object.values(pool).reduce((m, list) => m + list.length, 0), 0);
console.log(`Questions : ${qCount}`);

// Objets (+ rapatriement des images uploadées en data URL)
const iRows = (await fetchAll('quete_items', 'ord')).filter((r) => r.enabled !== false)
  .sort((a, b) => (a.ord ?? 0) - (b.ord ?? 0));
const items = {};
let imgCount = 0;
for (const r of iRows) {
  const it = rowToItem(r);
  if (it.img && /^https?:/.test(it.img)) {
    try { it.img = await toDataUrl(it.img); imgCount += 1; }
    catch (e) { console.warn(`  image KO pour ${r.key} (${e.message}) → ignorée`); it.img = undefined; }
  }
  items[r.key] = it;
}
snapshot.items = items;
console.log(`Objets : ${Object.keys(items).length} (${imgCount} image(s) embarquée(s))`);

// Équilibrage (overrides : la ligne `current`)
const bal = await supabase.from('quete_balance').select('data').eq('id', 'current').maybeSingle();
if (bal.error) throw new Error(`quete_balance: ${bal.error.message}`);
snapshot.balance = bal.data?.data || {};
console.log(`Équilibrage : ${Object.keys(snapshot.balance).length} section(s) d'overrides`);

// Événements personnalisés
const eRows = (await fetchAll('quete_events', 'ord')).filter((r) => r.enabled !== false && r.key)
  .sort((a, b) => (a.ord ?? 0) - (b.ord ?? 0));
snapshot.events = Object.fromEntries(eRows.map((r) => [r.key, rowToEvent(r)]));
console.log(`Événements custom : ${Object.keys(snapshot.events).length}`);

// Recettes d'alchimie personnalisées
const rRows = (await fetchAll('quete_recipes', 'ord')).filter((r) => r.enabled !== false && r.key && r.potion)
  .sort((a, b) => (a.ord ?? 0) - (b.ord ?? 0));
snapshot.recipes = rRows.map(rowToRecipe);
console.log(`Recettes custom : ${snapshot.recipes.length}`);

// Catalogue (modules, matières), arbre des thèmes (bac à cassettes) et sorts :
// lignes brutes, transformées par les mêmes fonctions du jeu qu'en ligne.
snapshot.categories = await fetchAll('quete_categories', 'key');
snapshot.modules = await fetchAll('quete_modules', 'key');
snapshot.themes = await fetchAll('quete_themes', 'path');
snapshot.spells = await fetchAll('quete_spells', 'key');
console.log(`Matières : ${snapshot.categories.length}, thèmes : ${snapshot.themes.length}, sorts : ${snapshot.spells.length}`);

writeFileSync(OUT, JSON.stringify(snapshot));
console.log(`\nInstantané écrit : ${OUT}`);
