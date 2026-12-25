// Remet les accents dans quete_questions, à partir de corrections-accents.json.
// Par défaut : simple vérification, AUCUNE écriture.
//   node scripts/accents/apply-accents.mjs --subject chimie            (vérifie)
//   node scripts/accents/apply-accents.mjs --subject chimie --write    (écrit)
//   node scripts/accents/apply-accents.mjs --all --write
// Avant d'écrire : sauvegarde des lignes complètes dans backups/.
// Une ligne modifiée en base depuis l'export est ignorée et signalée.
import { createClient } from '@supabase/supabase-js';
import { cleSupabase } from '../lib/cle-supabase.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const URL = process.env.VITE_SUPABASE_URL || 'https://tppecozmygtjmbcdqgfc.supabase.co';
const KEY = cleSupabase({ ecriture: process.argv.includes('--write') });
const supabase = createClient(URL, KEY, { auth: { persistSession: false } });

const args = process.argv.slice(2);
const write = args.includes('--write');
const all = args.includes('--all');
const subject = args.includes('--subject') ? args[args.indexOf('--subject') + 1] : null;
if (!all && !subject) { console.error('Préciser --subject <sujet> ou --all.'); process.exit(1); }

const COLS = ['q', 'rep_a', 'rep_b', 'rep_c', 'rep_d', 'e', 't'];
const strip = (s) => s.replace(/œ/g, 'oe').replace(/Œ/g, 'Oe').replace(/æ/g, 'ae').replace(/Æ/g, 'Ae')
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/OE/g, 'Oe').replace(/AE/g, 'Ae');

const list = JSON.parse(readFileSync(join(here, 'corrections-accents.json'), 'utf8'))
  .filter((c) => all || c.subject === subject);
if (!list.length) { console.error(`Aucune correction pour « ${subject} ».`); process.exit(1); }

async function fetchRows(ids) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await supabase.from('quete_questions').select('*').in('id', ids.slice(i, i + 200));
    if (error) throw new Error(error.message);
    for (const r of data) out.set(r.id, r);
  }
  return out;
}

const rows = await fetchRows(list.map((c) => c.id));
const todo = [], skipped = [];
let already = 0;
for (const c of list) {
  const row = rows.get(c.id);
  const patch = {};
  let bad = !row || row.subject !== c.subject ? 'ligne absente ou sujet différent' : null;
  for (const [col, { ancien, nouveau }] of Object.entries(c.champs)) {
    if (bad) break;
    if (!COLS.includes(col)) bad = `colonne interdite ${col}`;
    else if (strip(ancien) !== strip(nouveau)) bad = `lettres modifiées dans ${col}`;
    else if (row[col] === nouveau) continue;
    else if (row[col] !== ancien) bad = `texte changé en base dans ${col}`;
    else patch[col] = nouveau;
  }
  if (bad) skipped.push({ id: c.id, raison: bad });
  else if (Object.keys(patch).length) todo.push({ id: c.id, patch });
  else already++;
}
console.log(`${list.length} lignes : ${todo.length} à corriger, ${already} déjà faites, ${skipped.length} ignorées.`);
if (skipped.length) console.log(skipped.slice(0, 20));
if (!write) console.log('Vérification seule : rien n’a été écrit.');
if (write && todo.length) {

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backup = join(here, '..', '..', 'backups', `quete_questions-avant-accents-${subject || 'tous'}-${stamp}.json`);
mkdirSync(dirname(backup), { recursive: true });
writeFileSync(backup, JSON.stringify(todo.map((t) => rows.get(t.id)), null, 1));
console.log(`Sauvegarde : ${backup}`);

let done = 0; const fails = [];
const queue = [...todo];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let t; (t = queue.shift());) {
    const { data, error } = await supabase.from('quete_questions')
      .update({ ...t.patch, updated_at: new Date().toISOString() }).eq('id', t.id).select('id');
    if (error || data?.length !== 1) fails.push({ id: t.id, raison: error?.message || 'aucune ligne modifiée' });
    else done++;
  }
}));
console.log(`${done} lignes écrites, ${fails.length} échecs.`);
if (fails.length) console.log(fails.slice(0, 20));

// Relecture : colonnes corrigées conformes, toutes les autres inchangées.
const after = await fetchRows(todo.map((t) => t.id));
const wrong = todo.filter(({ id, patch }) => {
  const before = rows.get(id), now = after.get(id);
  return !now || Object.keys(before).some((k) => k !== 'updated_at'
    && JSON.stringify(now[k]) !== JSON.stringify(k in patch ? patch[k] : before[k]));
});
console.log(wrong.length ? `⚠️ ${wrong.length} lignes non conformes : ${wrong.slice(0, 20).map((w) => w.id)}` : '✅ Relecture conforme.');
process.exitCode = wrong.length || fails.length ? 1 : 0;
}
