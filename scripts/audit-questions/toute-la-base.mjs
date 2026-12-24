// LECTURE SEULE : compare toute la base active à un export antérieur ; seules les lignes de <corrections.json> doivent différer.
//   node toute-la-base.mjs <questions avant.json> <corrections.json> <export après.json>
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync } from 'node:fs';
const sb = createClient('https://tppecozmygtjmbcdqgfc.supabase.co', 'sb_publishable_tVHWrjNRFN_RDTuD5PEdkA_uMaP7HXJ', { auth: { persistSession: false } });
const [fa, fc, fo] = process.argv.slice(2);
const lire = (f) => JSON.parse(readFileSync(f)), page = async (d) => { const { data, error } = await sb.from('quete_questions').select('*').eq('enabled', true).order('id').range(d, d + 999); if (error) throw new Error(error.message); return data; };
const r = []; for (let d = 0; ; d += 4000) { const p = (await Promise.all([0, 1000, 2000, 3000].map((k) => page(d + k)))).flat(); r.push(...p); if (p.length < 4000) break; }
const av = new Map(lire(fa).map((q) => [q.id, q])), C = new Map(lire(fc).map((c) => [c.id, c])), m = new Map(r.map((q) => [q.id, q]));
const cols = Object.keys(av.values().next().value).filter((k) => k !== 'updated_at' && k in r[0]);
const hors = [], correcte = [], vides = [], doubles = [];
for (const [id, q] of m) {
  const a = av.get(id); if (!a) { hors.push(`${id} nouvelle`); continue; }
  const ch = cols.filter((k) => JSON.stringify(a[k]) !== JSON.stringify(q[k])), ok = Object.keys(C.get(id)?.apres || {});
  if (ch.some((k) => !ok.includes(k))) hors.push(`${id} ${ch}`); if (a.correcte !== q.correcte) correcte.push(id);
  const reps = [q.rep_a, q.rep_b, q.rep_c, q.rep_d]; if (!q.q || reps.some((x) => !x)) vides.push(id); if (new Set(reps).size !== 4) doubles.push(id);
}
const parties = [...av.keys()].filter((id) => !m.has(id));
writeFileSync(fo, JSON.stringify(r));
console.log({ avant: av.size, apres: m.size, colonnes: cols.length, changees: [...m].filter(([id]) => C.has(id)).length, 'hors liste': hors, 'correcte modifiée': correcte, 'retirées': parties, 'retraits non prévus': parties.filter((id) => C.get(id)?.action !== 'retirer'), vides, doubles });
