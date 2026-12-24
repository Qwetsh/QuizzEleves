// LECTURE SEULE : état actuel en base des erreurs de fond confirmées, hors graves.
//   node scripts/audit-questions/lire-fond.mjs <fichier de sortie>
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync } from 'node:fs';
const sb = createClient(
  process.env.VITE_SUPABASE_URL || 'https://tppecozmygtjmbcdqgfc.supabase.co',
  process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_tVHWrjNRFN_RDTuD5PEdkA_uMaP7HXJ',
  { auth: { persistSession: false } },
);
const c = JSON.parse(readFileSync(new URL('./controle.json', import.meta.url)));
const g = c.filter((x) => x.verdict === 'confirme' && x.gravite !== 3 && ['FAUX', 'PLUSIEURS', 'PERIME'].includes(x.type));
const rows = [];
for (let i = 0; i < g.length; i += 100) {
  const { data, error } = await sb.from('quete_questions').select('*').in('id', g.slice(i, i + 100).map((x) => x.id));
  if (error) throw new Error(error.message);
  rows.push(...data);
}
const m = new Map(rows.map((r) => [r.id, r]));
writeFileSync(process.argv[2], JSON.stringify(g.map((x) => ({ ...x, row: m.get(x.id) }))));
console.log(g.length, 'erreurs,', rows.length, 'lues ; colonnes :', Object.keys(rows[0]).join(','));
