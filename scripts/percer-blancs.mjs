// PERCER LES PLAGES BLANCHES des images d'objets, une fois pour toutes dans les fichiers.
// Certaines images peintes ont gardé, au milieu d'une chaîne ou d'un anneau, le fond blanc de
// leur fichier d'origine. Une grande plage de blanc pur (≥ 0,6 % de l'image, gris neutre ≥ 232)
// devient transparente, avec sa frange grise (3 pixels, seuil 150).
//
// ⚠️ Le blanc pur n'est pas toujours un trou : reflet d'une fiole, bande polie d'une bague, pétale,
// plume, coquillage, lueur… Le perçage n'est donc PAS automatique : seules les images de la liste
// TROUS, vérifiées une à une sur la carte des pixels percés (--carte), sont réécrites.
//
// Usage :
//   node scripts/percer-blancs.mjs --mesure [dossiers ou fichiers…]  → plages par fichier (rien n'est écrit)
//   node scripts/percer-blancs.mjs --carte <sortie.png> [fichiers…]   → pixels qui partiraient, en magenta
//   node scripts/percer-blancs.mjs --apercu <dossier> [fichiers…]     → <nom>_preview.png : avant | après, sur damier
//   node scripts/percer-blancs.mjs --ecrire [fichiers…]               → réécrit les fichiers
// Sans fichiers, --carte, --apercu et --ecrire prennent la liste TROUS ; --mesure parcourt
// src/assets/items (sans les icônes 3D obj3d-*, déjà détourées), src/assets/sets/pieces et src/assets/sets.
import sharp from 'sharp';
import { readdirSync, mkdirSync, renameSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SEUIL = 232, FRANGE = 150, ECART = 14, PART = 0.006, PAS = 3;

// Images au vrai trou blanc (vérifiées le 2026-12-31). Écartées : anneau02/04/11 et pool038 (le blanc
// est le reflet poli du métal), sage-coiffe et duelliste-coiffe (reflets), potions et ingrédients (reflets du verre).
export const TROUS = [
  { f: 'src/assets/sets/pieces/nature-amulette.png' },               // l'intérieur du collier et les deux boucles de liane
  { f: 'src/assets/sets/pieces/sage-amulette.png' },
  { f: 'src/assets/sets/pieces/explorateur-amulette.png' },
  { f: 'src/assets/sets/pieces/marchand-amulette.png' },
  { f: 'src/assets/sets/pieces/explorateur-coiffe.png' },             // sous le bord du casque, dans la jugulaire
  { f: 'src/assets/sets/pieces/duelliste-armure.png' },               // entre le bras et le buste
  { f: 'src/assets/items/anneau05.png' },                            // l'ouverture de l'anneau-dragon
  { f: 'src/assets/items/amulette05.png' },                           // les anneaux de suspension…
  { f: 'src/assets/items/bottesMontagne.png' },
  { f: 'src/assets/items/grappinVoyageur.png' },
  { f: 'src/assets/items/pool003.png' },
  { f: 'src/assets/items/pool075.png' },
  { f: 'src/assets/items/pool082.png' },
  { f: 'src/assets/items/pool047.png' },                              // la boucle de cordelette
  { f: 'src/assets/items/pool012.png' },                              // le jour entre la colonne et le verre du sablier
];

/** Trouve les grandes plages blanches et les rend transparentes. Rend [{ total, touche }] (touche : la plage touche le bord). */
export function percer({ data, width: l, height: h }) {
  const d = data, n = l * h, vu = new Uint8Array(n);
  const blanc = (q, seuil) => { const a = d[q * 4], b = d[q * 4 + 1], e = d[q * 4 + 2], bas = Math.min(a, b, e); return d[q * 4 + 3] > 40 && bas >= seuil && Math.max(a, b, e) - bas <= ECART; };
  const voisins = (q) => [q % l ? q - 1 : -1, q % l < l - 1 ? q + 1 : -1, q - l, q + l].filter((v) => v >= 0 && v < n);
  const zones = [];
  for (let q = 0; q < n; q++) {
    if (vu[q] || !blanc(q, SEUIL)) continue;
    const zone = [q]; vu[q] = 1;
    for (let k = 0; k < zone.length; k++) for (const v of voisins(zone[k])) if (!vu[v] && blanc(v, SEUIL)) { vu[v] = 1; zone.push(v); }
    if (zone.length < n * PART) continue;
    let bord = zone;
    for (let p = 0; p < PAS; p++) { const suite = []; for (const z of bord) for (const v of voisins(z)) if (!vu[v] && blanc(v, FRANGE)) { vu[v] = 1; suite.push(v); } zone.push(...suite); bord = suite; }
    for (const z of zone) d[z * 4 + 3] = 0;
    zones.push(zone);
  }
  return zones.map((zone) => ({ total: zone.length, touche: zone.some((z) => z % l === 0 || z % l === l - 1 || z < l || z >= n - l) }));
}

const lire = async (f) => { const s = sharp(f), { isPalette } = await s.metadata(), { data, info } = await s.ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data, width: info.width, height: info.height, isPalette }; };
// Même format que l'original : une image en palette (≤ 256 couleurs) le reste, pour ne pas grossir.
const png = (img) => sharp(img.data, { raw: { width: img.width, height: img.height, channels: 4 } }).png(img.isPalette ? { palette: true, colours: 256, quality: 100, dither: 0, effort: 10 } : { compressionLevel: 9, adaptiveFiltering: true });
const cibles = (args) => (args.length ? args : TROUS.map((t) => t.f));

function damier(l, h, c = 12) {
  const d = Buffer.alloc(l * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const v = ((x / c | 0) + (y / c | 0)) % 2 ? 0xc9 : 0xee, q = (y * l + x) * 4; d[q] = d[q + 1] = v; d[q + 2] = v - 8; d[q + 3] = 255; }
  return d;
}

const DEFAUT = ['src/assets/items', 'src/assets/sets/pieces', 'src/assets/sets'];
// Un argument .png est pris tel quel (même une icône 3D) ; un dossier est parcouru sans les icônes 3D obj3d-*.
const fichiersDe = (args) => args.flatMap((a) => (a.endsWith('.png') ? [a] : readdirSync(a).filter((f) => f.endsWith('.png') && !f.startsWith('obj3d-')).map((f) => join(a, f))));

// Lancé en ligne de commande seulement (importé, le module ne fournit que percer et TROUS).
const direct = !!process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
const [mode, ...reste] = direct ? process.argv.slice(2) : [];
if (mode === '--mesure') {
  const lignes = [];
  for (const f of fichiersDe(reste.length ? reste : DEFAUT)) {
    const img = await lire(f), zones = percer(img);
    if (zones.length) lignes.push({ f, part: zones.reduce((s, z) => s + z.total, 0) / (img.width * img.height), zones: zones.length, bord: zones.filter((z) => z.touche).length });
  }
  lignes.sort((a, b) => b.part - a.part);
  for (const L of lignes) console.log(`${(L.part * 100).toFixed(1).padStart(5)} %  ${String(L.zones).padStart(2)} plage(s)${L.bord ? ` dont ${L.bord} au bord` : ''}  ${L.f}`);
  console.log(`${lignes.length} image(s) avec au moins une grande plage blanche.`);
} else if (mode === '--carte') {
  const [sortie, ...args] = reste, T = 170, tuiles = [];
  for (const [i, f] of cibles(args).entries()) {
    const img = await lire(f), avant = Buffer.from(img.data); percer(img);
    const out = Buffer.alloc(avant.length);
    for (let q = 0; q < avant.length; q += 4) { const parti = avant[q + 3] > 40 && img.data[q + 3] === 0, g = (avant[q] + avant[q + 1] + avant[q + 2]) / 3 * avant[q + 3] / 255 * 0.45 + 35; out[q] = parti ? 255 : g; out[q + 1] = parti ? 0 : g; out[q + 2] = parti ? 200 : g; out[q + 3] = 255; }
    const t = await sharp(out, { raw: { width: img.width, height: img.height, channels: 4 } }).resize(T, T, { fit: 'contain', background: '#231c33' }).png().toBuffer();
    const nom = basename(f, '.png').replace(/[<&]/g, '');
    tuiles.push({ t, lab: Buffer.from(`<svg width="${T}" height="18"><text x="2" y="14" font-size="13" font-family="Arial" fill="#efe6cf">${i + 1}. ${nom}</text></svg>`) });
  }
  const cols = 10, W = (T + 6) * Math.min(cols, tuiles.length), H = (T + 22) * Math.ceil(tuiles.length / cols);
  await sharp({ create: { width: W, height: H, channels: 4, background: '#231c33' } })
    .composite(tuiles.flatMap(({ t, lab }, i) => [{ input: t, left: (i % cols) * (T + 6), top: Math.floor(i / cols) * (T + 22) }, { input: lab, left: (i % cols) * (T + 6), top: Math.floor(i / cols) * (T + 22) + T + 2 }]))
    .png().toFile(sortie);
  console.log(`carte de ${tuiles.length} image(s) : ${sortie}`);
} else if (mode === '--apercu') {
  const [sortie, ...args] = reste; mkdirSync(sortie, { recursive: true });
  const fichiers = cibles(args);
  for (const f of fichiers) {
    const avant = await lire(f), apres = { ...avant, data: Buffer.from(avant.data) }; percer(apres);
    const { width: l, height: h } = avant;
    await sharp(damier(l * 2 + 16, h), { raw: { width: l * 2 + 16, height: h, channels: 4 } })
      .composite([{ input: await png(avant).toBuffer(), left: 0, top: 0 }, { input: await png(apres).toBuffer(), left: l + 16, top: 0 }])
      .png().toFile(join(sortie, basename(f, '.png') + '_preview.png'));
  }
  console.log(`${fichiers.length} aperçu(s) dans ${sortie}`);
} else if (mode === '--ecrire') {
  for (const f of cibles(reste)) {
    const img = await lire(f), zones = percer(img);
    if (!zones.length) { console.log(`rien à percer : ${f}`); continue; }
    await png(img).toFile(f + '.tmp'); renameSync(f + '.tmp', f);
    console.log(`percé (${zones.length} plage(s)) : ${f}`);
  }
} else if (direct) {
  console.log('Usage : --mesure [dossiers ou fichiers…] | --carte <sortie.png> [fichiers…] | --apercu <dossier> [fichiers…] | --ecrire [fichiers…]');
}
