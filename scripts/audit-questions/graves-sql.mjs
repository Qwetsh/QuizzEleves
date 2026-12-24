// Prépare l'écriture des corrections graves. N'ÉCRIT RIEN en base : relit les lignes (lecture seule),
// refuse si une valeur a changé depuis la relecture, sauvegarde les lignes entières dans backups/,
// puis produit le SQL à passer après accord, et le SQL de retour en arrière.
//   node graves-sql.mjs <dossier de sortie>
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const sb = createClient('https://tppecozmygtjmbcdqgfc.supabase.co', 'sb_publishable_tVHWrjNRFN_RDTuD5PEdkA_uMaP7HXJ', { auth: { persistSession: false } });
const C = JSON.parse(readFileSync(new URL('./graves-corrections.json', import.meta.url)));
const PERMIS = new Set(['q', 'rep_a', 'rep_b', 'rep_c', 'rep_d', 'e', 'enabled', 'q_en', 'rep_a_en', 'rep_b_en', 'rep_c_en', 'rep_d_en', 'e_en']);
const rows = [];
for (let i = 0; i < C.length; i += 100) {
  const { data, error } = await sb.from('quete_questions').select('*').in('id', C.slice(i, i + 100).map((c) => c.id));
  if (error) throw new Error(error.message);
  rows.push(...data);
}
const m = new Map(rows.map((r) => [r.id, r]));
const lit = (v) => (v === null || v === undefined ? 'null' : typeof v === 'boolean' ? String(v) : `'${v.replace(/'/g, "''")}'`);
const sql = (dir) => C.map((c) => {
  const [de, vers] = dir === 'aller' ? [c.avant, c.apres] : [c.apres, c.avant];
  const cols = Object.keys(c.apres);
  return `update quete_questions set ${cols.map((k) => `${k}=${lit(vers[k])}`).join(', ')} where id=${c.id} and correcte=${c.correcte} and ${cols.map((k) => `${k} is not distinct from ${lit(de[k])}`).join(' and ')};`;
});
for (const c of C) {
  const r = m.get(c.id);
  if (!r) throw new Error(`${c.id} absente`);
  if (r.correcte !== c.correcte) throw new Error(`${c.id} : correcte a changé`);
  for (const [k, v] of Object.entries(c.avant)) {
    if (!PERMIS.has(k)) throw new Error(`${c.id} : colonne interdite ${k}`);
    if ((r[k] ?? null) !== (v ?? null)) throw new Error(`${c.id} ${k} : la base a changé depuis la relecture`);
  }
}
const f = `quete_questions-avant-graves-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(new URL(`../../backups/${f}`, import.meta.url), JSON.stringify(rows, null, 1));
writeFileSync(join(process.argv[2], 'graves-aller.sql'), sql('aller').join('\n'));
writeFileSync(join(process.argv[2], 'graves-retour.sql'), sql('retour').join('\n'));
console.log(C.length, 'lignes conformes ; sauvegarde', f);
