// Applique corrections-fautes.json à quete_questions. À lancer APRÈS les accents.
// Par défaut : simple vérification, AUCUNE écriture.
//   node scripts/fautes/appliquer.mjs                  (vérifie le lot A)
//   node scripts/fautes/appliquer.mjs --lot AB         (vérifie les lots A et B)
//   node scripts/fautes/appliquer.mjs --lot AB --write (écrit)
//   node scripts/fautes/appliquer.mjs --lot AB --sql f.sql  (sauvegarde + fichier SQL, si l'écriture publique est fermée)
// Une ligne dont le texte n'est pas exactement « ancien » est ignorée et signalée.
import { createClient } from '@supabase/supabase-js';
import { cleSupabase } from '../lib/cle-supabase.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const supabase = createClient(
  process.env.VITE_SUPABASE_URL || 'https://tppecozmygtjmbcdqgfc.supabase.co',
  cleSupabase({ ecriture: process.argv.includes('--write') }),
  { auth: { persistSession: false } });
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const write = args.includes('--write'), sqlFile = opt('--sql'), lot = opt('--lot') || 'A';
const COLS = ['q', 'rep_a', 'rep_b', 'rep_c', 'rep_d', 'e'];

// Une question peut avoir des champs dans les deux lots : on fusionne par id.
const parId = new Map();
for (const c of JSON.parse(readFileSync(join(here, 'corrections-fautes.json'), 'utf8'))) {
  if (!lot.includes(c.groupe)) continue;
  parId.set(c.id, { ...(parId.get(c.id) || {}), ...c.champs });
}
async function lire(ids) {
  const { data, error } = await supabase.from('quete_questions').select('*').in('id', ids);
  if (error) throw new Error(error.message);
  return new Map(data.map((r) => [r.id, r]));
}
const rows = await lire([...parId.keys()]);
const todo = [], ignorees = []; let faites = 0;
for (const [id, champs] of parId) {
  const row = rows.get(id), patch = {}; let bad = row ? null : 'ligne absente';
  for (const [col, { ancien, nouveau }] of Object.entries(champs)) {
    if (bad) break;
    if (!COLS.includes(col)) bad = `colonne interdite ${col}`;
    else if (row[col] === nouveau) continue;
    else if (row[col] !== ancien) bad = `texte différent dans ${col} (accents pas encore appliqués ?)`;
    else if (row[`${col}_en`]) bad = `texte anglais présent dans ${col}_en : à revoir`;
    else patch[col] = nouveau;
  }
  if (bad) ignorees.push({ id, raison: bad });
  else if (Object.keys(patch).length) todo.push({ id, patch });
  else faites++;
}
console.log(`Lot ${lot} : ${parId.size} questions, ${todo.length} à corriger, ${faites} déjà faites, ${ignorees.length} ignorées.`);
if (ignorees.length) console.log(ignorees.map((x) => `  ${x.id} : ${x.raison}`).join('\n'));
if (!write && !sqlFile) { console.log("Vérification seule : rien n'a été écrit."); }
else if (todo.length) {
  const f = join(here, '..', '..', 'backups', `quete_questions-avant-fautes-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify(todo.map((t) => rows.get(t.id)), null, 1));
  console.log(`Sauvegarde : ${f}`);
  if (sqlFile) {
    const s = (v) => `'${v.replace(/'/g, "''")}'`;
    writeFileSync(sqlFile, todo.map(({ id, patch }) => `update quete_questions set ${Object.entries(patch).map(([c, v]) => `${c} = ${s(v)}`).join(', ')}, updated_at = now() where id = ${id} and ${Object.keys(patch).map((c) => `${c} = ${s(rows.get(id)[c])}`).join(' and ')};`).join('\n') + '\n');
    console.log(`SQL prêt, non exécuté : ${sqlFile}`);
  } else {
    const echecs = [];
    const file = [...todo];
    await Promise.all(Array.from({ length: 6 }, async () => { for (let t; (t = file.shift());) {
      const { id, patch } = t;
      let u = supabase.from('quete_questions').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id);
      for (const c of Object.keys(patch)) u = u.eq(c, rows.get(id)[c]);
      const { data, error } = await u.select('id');
      if (error || data?.length !== 1) echecs.push(`${id} : ${error?.message || 'aucune ligne modifiée'}`);
    } }));
    console.log(`${todo.length - echecs.length} lignes écrites, ${echecs.length} échecs.`, echecs);
    const apres = await lire(todo.map((t) => t.id));
    const faux = todo.filter(({ id, patch }) => Object.keys(rows.get(id)).some((k) => k !== 'updated_at'
      && JSON.stringify(apres.get(id)?.[k]) !== JSON.stringify(k in patch ? patch[k] : rows.get(id)[k])));
    console.log(faux.length ? `Lignes non conformes : ${faux.map((x) => x.id)}` : 'Relecture conforme.');
    process.exitCode = echecs.length || faux.length ? 1 : 0;
  }
}
