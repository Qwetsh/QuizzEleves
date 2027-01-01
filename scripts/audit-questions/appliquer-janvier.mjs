// Applique lot-janvier.json à quete_questions : corrections, nouvelles explications, doublons désactivés.
// Par défaut : simple vérification, AUCUNE écriture.
//   node scripts/audit-questions/appliquer-janvier.mjs                 (vérifie)
//   node scripts/audit-questions/appliquer-janvier.mjs --write         (sauvegarde dans backups/, puis écrit)
//   node scripts/audit-questions/appliquer-janvier.mjs --defaire f.json --write   (remet une sauvegarde)
// Une question dont le texte a changé en base depuis le contrôle est ignorée et signalée. Rien n'est jamais supprimé.
import { createClient } from '@supabase/supabase-js'
import { cleSupabase } from '../lib/cle-supabase.mjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const args = process.argv.slice(2), write = args.includes('--write')
const defaire = args.includes('--defaire') ? args[args.indexOf('--defaire') + 1] : null
const sb = createClient('https://tppecozmygtjmbcdqgfc.supabase.co', cleSupabase({ ecriture: write }), { auth: { persistSession: false } })
const COLS = ['q', 'rep_a', 'rep_b', 'rep_c', 'rep_d', 'correcte', 'e', 'q_en', 'rep_a_en', 'rep_b_en', 'rep_c_en', 'rep_d_en', 'e_en', 'enabled', 'ord']

async function lire(ids) {
  const par = new Map()
  for (let i = 0; i < ids.length; i += 300) {
    const { data, error } = await sb.from('quete_questions').select('*').in('id', ids.slice(i, i + 300))
    if (error) throw new Error(error.message)
    for (const r of data) par.set(r.id, r)
  }
  return par
}
async function ecrire(todo) { // par petits paquets en parallèle
  let n = 0
  for (let i = 0; i < todo.length; i += 20) {
    await Promise.all(todo.slice(i, i + 20).map(async ({ id, patch }) => {
      const { data, error } = await sb.from('quete_questions').update(patch).eq('id', id).select('id')
      if (error) throw new Error(`${id} : ${error.message}`)
      if (data.length !== 1) throw new Error(`${id} : rien n'a été écrit (droits ?)`)
      n++
    }))
  }
  return n
}

if (defaire) {
  const avant = JSON.parse(readFileSync(defaire, 'utf8'))
  console.log(`${avant.length} questions à remettre dans leur état d'avant.`)
  if (write) console.log(`${await ecrire(avant.map(r => ({ id: r.id, patch: Object.fromEntries(COLS.map(k => [k, r[k]])) })))} remises.`)
  process.exit(0)
}

const lot = JSON.parse(readFileSync(new URL('./lot-janvier.json', import.meta.url), 'utf8'))
const rows = await lire(lot.map(x => x.id)), todo = [], ignorees = []
let faites = 0
for (const { id, avant, apres } of lot) {
  const r = rows.get(id)
  const patch = r && Object.fromEntries(Object.entries(apres).filter(([k, v]) => r[k] !== v))
  const change = r && Object.keys(avant).find(k => (r[k] ?? '') !== (avant[k] ?? '') && r[k] !== apres[k])
  const interdit = Object.keys(apres).find(k => !COLS.includes(k))
  if (!r || change || interdit) ignorees.push(`  ${id} : ${!r ? 'absente' : interdit ? `colonne interdite ${interdit}` : `« ${change} » a changé depuis le contrôle`}`)
  else if (Object.keys(patch).length) todo.push({ id, patch })
  else faites++
}
console.log(`${lot.length} questions : ${todo.length} à écrire, ${faites} déjà faites, ${ignorees.length} ignorées.`)
if (ignorees.length) console.log(ignorees.slice(0, 50).join('\n'))
if (!write) console.log("Vérification seule : rien n'a été écrit.")
else if (todo.length) {
  const dir = new URL('../../backups/', import.meta.url); mkdirSync(dir, { recursive: true })
  const f = new URL(`quete_questions-avant-janvier-${new Date().toISOString().replace(/[:.]/g, '-')}.json`, dir)
  writeFileSync(f, JSON.stringify(todo.map(t => rows.get(t.id)), null, 1))
  console.log(`Sauvegarde : ${f.pathname}`)
  console.log(`${await ecrire(todo)} questions écrites.`)
}
