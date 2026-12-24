// LECTURE SEULE : compare la base à graves-corrections.json et à la sauvegarde donnée.
//   node graves-verifier.mjs <sauvegarde.json> [sujet]
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
const sb = createClient('https://tppecozmygtjmbcdqgfc.supabase.co', 'sb_publishable_tVHWrjNRFN_RDTuD5PEdkA_uMaP7HXJ', { auth: { persistSession: false } });
const C = JSON.parse(readFileSync(new URL('./graves-corrections.json', import.meta.url)));
const av = new Map(JSON.parse(readFileSync(process.argv[2])).map((r) => [r.id, r]));
const { data, error } = await sb.from('quete_questions').select('*').in('id', C.map((c) => c.id));
if (error) throw new Error(error.message);
const m = new Map(data.map((r) => [r.id, r]));
let ok = 0, attente = 0, faux = [];
for (const c of C) {
  const r = m.get(c.id), a = av.get(c.id);
  if (!r) { faux.push(`${c.id} illisible`); continue; }
  const ecrit = Object.entries(c.apres).every(([k, v]) => r[k] === v), intact = Object.keys(a).every((k) => k === 'updated_at' || r[k] === a[k]);
  const reste = Object.keys(a).filter((k) => k !== 'updated_at' && !(k in c.apres) && r[k] !== a[k]);
  if (ecrit && !reste.length) ok++; else if (intact) attente++;
  else faux.push(`${c.id} ${JSON.stringify(Object.keys(c.apres).filter((k) => r[k] !== c.apres[k]).map((k) => [k, r[k], c.apres[k]]))} hors liste: ${reste}`);
}
console.log(`écrites ${ok}, pas encore ${attente}, anormales ${faux.length}`); console.log(faux.join('\n'));
