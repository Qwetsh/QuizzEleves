// Prépare ou contrôle l'ajout des nouvelles questions vérifiées. LECTURE SEULE sur la base.
//   node nouvelles-sql.mjs preparer <dossier>   sauvegarde toute la base active dans backups/ et écrit les lots SQL
//   node nouvelles-sql.mjs controler [matière]  compare les lignes ajoutées à nouvelles-verifiees.json
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const sb = createClient('https://tppecozmygtjmbcdqgfc.supabase.co', 'sb_publishable_tVHWrjNRFN_RDTuD5PEdkA_uMaP7HXJ', { auth: { persistSession: false } });
const page = async (d) => { const { data, error } = await sb.from('quete_questions').select('*').eq('enabled', true).order('id').range(d, d + 999); if (error) throw new Error(error.message); return data; };
const base = []; for (let d = 0; ; d += 4000) { const p = (await Promise.all([0, 1000, 2000, 3000].map((k) => page(d + k)))).flat(); base.push(...p); if (p.length < 4000) break; }
const L = JSON.parse(readFileSync(new URL('./nouvelles-verifiees.json', import.meta.url))).filter((x) => !x.a_relire);
const norme = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const [mode, arg] = process.argv.slice(2);
if (mode === 'preparer') {
  const deja = new Set(base.map((r) => norme(r.q))), dbl = L.filter((x) => deja.has(norme(x.q)));
  if (dbl.length) console.log(`déjà en base, laissées de côté : ${dbl.length}`);
  const aFaire = L.filter((x) => !dbl.includes(x)); if (!aFaire.length) throw new Error('rien à ajouter');
  const f = `quete_questions-avant-nouvelles-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  writeFileSync(new URL(`../../backups/${f}`, import.meta.url), JSON.stringify(base));
  const par = Map.groupBy(aFaire, (x) => x.subject), lots = [];
  // Des lots d'environ 40 lignes ; commencer par un seul sujet pour l'essai.
  const sujets = [...par.keys()].sort(); let n = 99;
  for (const s of sujets) { if (n + par.get(s).length > 40) { lots.push([]); n = 0; } lots.at(-1).push(s); n += par.get(s).length; }
  const ligne = (x) => JSON.stringify([x.subject, x.q, x.rep_a, x.rep_b, x.rep_c, x.rep_d, x.correcte, x.e, x.difficulte, x.generalite, ...(x.q_en ? [x.q_en, x.rep_a_en, x.rep_b_en, x.rep_c_en, x.rep_d_en, x.e_en] : [])]);
  lots.forEach((ss, i) => {
    const r = ss.flatMap((s) => par.get(s)), txt = r.map(ligne).join(',\n'); if (txt.includes('$j$')) throw new Error('délimiteur');
    writeFileSync(join(arg, `nq-lot-sql-${i}.sql`), `with s as (select r, n from jsonb_array_elements($j$[\n${txt}\n]$j$::jsonb) with ordinality t(r, n)), m as (select subject, max(ord) o from quete_questions group by subject)
insert into quete_questions (pool, subject, level, q, rep_a, rep_b, rep_c, rep_d, correcte, e, difficulte, generalite, q_en, rep_a_en, rep_b_en, rep_c_en, rep_d_en, e_en, enabled, ord)
select 'cycle4', r->>0, null, r->>1, r->>2, r->>3, r->>4, r->>5, (r->>6)::int, r->>7, (r->>8)::int, (r->>9)::int, r->>10, r->>11, r->>12, r->>13, r->>14, r->>15, true, m.o + row_number() over (partition by r->>0 order by n)
from s join m on m.subject = r->>0 where not exists (select 1 from quete_questions x where x.subject = r->>0 and x.q = r->>1) returning id, subject;`);
    console.log(`lot ${i} : ${r.length} lignes, ${txt.length} caractères, ${ss.join(' ')}`);
  });
  console.log('base active', base.length, '; sauvegarde', f);
} else {
  const cols = ['pool', 'subject', 'level', 'q', 'rep_a', 'rep_b', 'rep_c', 'rep_d', 'correcte', 'e', 't', 'enabled', 'difficulte', 'generalite', 'q_en', 'rep_a_en', 'rep_b_en', 'rep_c_en', 'rep_d_en', 'e_en'];
  const att = L.filter((x) => !arg || x.subject === arg); let ok = 0; const ids = [];
  for (const x of att) {
    const r = base.filter((b) => b.subject === x.subject && b.q === x.q);
    const ec = r.length === 1 ? cols.filter((c) => (r[0][c] ?? null) !== (x[c] ?? null)) : [`${r.length} ligne(s)`];
    if (ec.length) console.log(x.n, x.q, ec); else { ok++; ids.push(r[0].id); }
    if (r.length === 1 && base.some((b) => b !== r[0] && b.subject === x.subject && b.level === null && b.ord === r[0].ord)) console.log(x.n, 'ord en double');
  }
  console.log(`${ok}/${att.length} conformes ; base active ${base.length} ; ids ${Math.min(...ids)}-${Math.max(...ids)}`);
}
