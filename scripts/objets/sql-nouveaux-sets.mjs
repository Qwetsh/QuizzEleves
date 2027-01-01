// Écrit le SQL qui ajoute les 32 pièces des nouveaux sets dans quete_items.
// Usage : node scripts/objets/sql-nouveaux-sets.mjs > fichier.sql
// À jouer APRÈS la mise en ligne du code : les images obj3d-* viennent du dépôt.
// Ne remplace jamais un objet existant (ON CONFLICT DO NOTHING).
import fs from 'node:fs'
const objets = JSON.parse(fs.readFileSync(new URL('./nouveaux-sets.json', import.meta.url), 'utf8'))
const t = v => v == null ? 'null' : `'${String(v).replaceAll("'", "''")}'`
const cols = ['key', 'name', 'icon', 'img', 'slot', 'rarity', 'price', 'loot_only', 'effects', 'enabled', 'ord', 'description', 'set_key', 'name_en', 'description_en']
const val = (o, c) => c === 'effects' ? `${t(JSON.stringify(o.effects))}::jsonb` : c === 'enabled' ? 'true' : ['price', 'ord'].includes(c) ? String(o[c]) : c === 'loot_only' ? String(!!o.loot_only) : t(o[c])
console.log(`insert into quete_items (${cols.join(', ')}) values\n${objets.map(o => `(${cols.map(c => val(o, c)).join(', ')})`).join(',\n')}\non conflict (key) do nothing;`)
