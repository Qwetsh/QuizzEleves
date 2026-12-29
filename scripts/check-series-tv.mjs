/* Vérification autonome de la géométrie du continent, sans navigateur.
   npm ci puis node scripts/check-series-tv.mjs (MODE léger et haute qualité). */
import assert from 'node:assert/strict';
import continent from '../src/monde3d/continents/series_tv.js';
import { MODE } from '../src/monde3d/socle/index.js';

for (const leger of [true, false]) {
  MODE.leger = leger; MODE.monde = true;
  const start = performance.now();
  const { ile, groupe, maj, vues } = await continent.construire();
  assert.equal(ile.cases.length, 6);
  for (const id of ['friends','bigbang','himym','simpsons','seinfeld','malcolm','sherlock','office','camping_car']) {
    assert.ok(vues[id], `Vue manquante : ${id}`);
  }
  let meshes = 0, sommets = 0;
  groupe.traverse(o => {
    if (!o.isMesh) return;
    meshes++; const p = o.geometry.attributes.position;
    assert.ok(p && p.count > 0);
    assert.ok(p.array.every(Number.isFinite), `Coordonnée invalide : ${o.name}`);
    sommets += p.count;
  });
  for (const t of [0,1,3,7,10,15,20,30]) maj(t);
  assert.ok(meshes > 0);
  console.log(`${leger ? 'Léger' : 'Haute qualité'} : ${meshes} maillages, ${sommets} sommets, ${Math.round(performance.now()-start)} ms`);
}
MODE.monde = false;
