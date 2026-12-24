// Accents des objets (table quete_items). Lecture seule : la base n'est jamais modifiée ici.
//   node scripts/audit-questions/objets-accents.mjs sauvegarder
//   node scripts/audit-questions/objets-accents.mjs controler <sauvegarde.json>
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync } from 'node:fs';

const URL = process.env.VITE_SUPABASE_URL || 'https://tppecozmygtjmbcdqgfc.supabase.co';
const KEY = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_tVHWrjNRFN_RDTuD5PEdkA_uMaP7HXJ';
const supabase = createClient(URL, KEY, { auth: { persistSession: false } });
const NOMS = { banquetPartage: 'Énergie de partage', peBoisC: 'Étoile de protection' };

const rows = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await supabase.from('quete_items').select('*').order('key').range(from, from + 999);
  if (error) throw new Error(error.message);
  rows.push(...data);
  if (data.length < 1000) break;
}
const [mode, fichier] = process.argv.slice(2);
if (mode === 'sauvegarder') {
  const f = `backups/quete_items-avant-accents-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  writeFileSync(f, JSON.stringify(rows, null, 1), { encoding: 'utf8', flag: 'wx' });
  console.log(f, rows.length, 'objets');
} else if (mode === 'controler') {
  const avant = new Map(JSON.parse(readFileSync(fichier, 'utf8')).map((r) => [r.key, r]));
  let prevus = 0; const autres = [];
  for (const r of rows) {
    const a = avant.get(r.key);
    if (!a) { autres.push(`${r.key} nouveau`); continue; }
    avant.delete(r.key);
    const attendu = { ...a, name: NOMS[r.key] || a.name, description: a.description?.replace('Potion legendaire', 'Potion légendaire') ?? a.description };
    for (const k of Object.keys(a)) {
      if (JSON.stringify(r[k]) !== JSON.stringify(attendu[k])) autres.push(`${r.key}.${k}`);
      else if (JSON.stringify(r[k]) !== JSON.stringify(a[k])) prevus++;
    }
  }
  console.log({ total: rows.length, 'changements prévus': prevus, 'écarts': autres, 'retirés': [...avant.keys()] });
} else throw new Error('mode : sauvegarder | controler');
