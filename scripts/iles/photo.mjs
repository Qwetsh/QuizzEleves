// Photographie une île 3D seule, dans un Chrome sans fenêtre (le volet Navigateur n'a pas besoin d'être visible).
// Le serveur de développement doit tourner (port 5183, ou PORT=…).
//   node scripts/iles/photo.mjs vikings sortie/                     l'île entière, puis chacun de ses points de vue
//   node scripts/iles/photo.mjs vikings sortie/ -1 2                l'île entière et le point de vue n° 2
//   node scripts/iles/photo.mjs vikings sortie/ --cadre 4,1,-3,14,20,30   x,y,z visés dans le repère de l'île, distance, azimut, élévation (degrés)
//   node scripts/iles/photo.mjs vikings sortie/ -1 --leger        l'île entière en mode allégé
//   node scripts/iles/photo.mjs vikings . --vignette                src/monde3d/hud/images/ile-vikings.webp (211 × 154, fond transparent) ; dans un autre dossier si on en nomme un
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [ile, sortie = '.', ...reste] = process.argv.slice(2);
if (!ile) { console.error('Usage : node scripts/iles/photo.mjs <ile> <dossier> [vues…] [--cadre x,y,z,d,az,el]… [--leger] [--vignette]'); process.exit(2); }
const cadres = []; const rangs = []; let vignette = false; let leger = false;
for (let i = 0; i < reste.length; i++) { if (reste[i] === '--cadre') cadres.push(reste[++i].split(',').map(Number)); else if (reste[i] === '--vignette') vignette = true; else if (reste[i] === '--leger') leger = true; else rangs.push(Number(reste[i])); }
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profil = mkdtempSync(join(tmpdir(), 'ile-')); mkdirSync(sortie, { recursive: true });
const nav = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--window-size=1280,800', '--hide-scrollbars', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const fin = (code) => { try { nav.kill(); } catch { /* déjà fermé */ } setTimeout(() => { try { rmSync(profil, { recursive: true, force: true }); } catch { /* encore pris */ } process.exit(code); }, 400); };
const garde = setTimeout(() => { console.error('Trop long (75 s) : abandon'); fin(1); }, 75000);
try {
  const adresse = await new Promise((ok, non) => { let t = ''; nav.stderr.on('data', (d) => { t += d; const m = /ws:\/\/[^\s]+/.exec(t); if (m) ok(m[0]); }); nav.on('exit', () => non(new Error('Chrome ne démarre pas'))); });
  const { port } = new URL(adresse); const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((p) => p.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; });
  let n = 0; const attente = new Map(); const erreurs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { attente.get(d.id)?.(d); attente.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') erreurs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erreurs.push(d.params.args.map((a) => a.value ?? a.description).join(' ')); };
  const cdp = (method, params = {}) => new Promise((ok) => { n += 1; attente.set(n, ok); ws.send(JSON.stringify({ id: n, method, params })); });
  const dire = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  await cdp('Runtime.enable'); await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: vignette ? 844 : 1280, height: vignette ? 616 : 800, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: `http://localhost:${process.env.PORT || 5183}/QuizzEleves/scripts/iles/photo.html?ile=${encodeURIComponent(ile)}${leger ? '&leger' : ''}` });
  let etat; do { await new Promise((r) => setTimeout(r, 500)); etat = await dire('window.__panne || (window.__ile ? "pret" : "")'); } while (!etat);
  if (etat !== 'pret') throw new Error(etat);
  const infos = JSON.parse(await dire('JSON.stringify({ duree: __duree, vues: __ile.vues, carte: (() => { const g = __ile.essai.R.rendu.getContext(); const x = g.getExtension("WEBGL_debug_renderer_info"); return x && g.getParameter(x.UNMASKED_RENDERER_WEBGL); })() })'));
  console.log(`${ile} : prête en ${infos.duree} ms, ${infos.vues} points de vue, ${infos.carte}`);
  const photo = async (nom) => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(sortie, nom), Buffer.from(r.result.data, 'base64')); console.log(join(sortie, nom)); };
  if (!vignette) {
    const liste = rangs.length || cadres.length ? rangs : [-1, ...Array.from({ length: infos.vues }, (_, k) => k)];
    for (const k of liste) { await dire(`(async () => { __ile.contempler(${k}, 9); __ile.essai.saute(12); await new Promise((r) => setTimeout(r, 120)); __ile.essai.saute(2); })()`); await photo(`${ile}-${k < 0 ? 'ensemble' : `vue${k}`}.png`); }
    let i = 0;
    for (const [x, y, z, d, az, el] of cadres) { await dire(`(async () => { const E = __ile.essai; const o = E.M.continents[0].centre; E.but.c.set(o.x + ${x}, o.y + ${y}, o.z + ${z}); Object.assign(E.but, { d: ${d}, az: ${az}, el: ${el} }); E.saute(12); await new Promise((r) => setTimeout(r, 120)); E.saute(2); })()`); await photo(`${ile}-cadre${i++}.png`); }
    const mesure = await dire('(() => { const r = __ile.essai.R.rendu.info; return `${r.render.calls} appels, ${r.render.triangles} triangles à la dernière image`; })()'); console.log(mesure);
  }
  if (vignette) { // l'image finie, découpée par la silhouette de l'île (rendue à part, sans le ciel ni ce qui est transparent)
    const { default: sharp } = await import('sharp');
    const L = 844; const H = 616;
    await dire(`(async () => { __ile.contempler(-1, 9); __ile.essai.but.c.y -= 3; Object.assign(__ile.essai.but, { d: 84, az: 0, el: 30 }); __ile.essai.saute(12); await new Promise((r) => setTimeout(r, 120)); __ile.essai.saute(2); })()`);
    const image = Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).result.data, 'base64');
    const masque = Buffer.from(await dire(`(async () => { const { THREE } = await import('/QuizzEleves/src/monde3d/socle/index.js'); const { R } = __ile.essai; const caches = [];
      R.scene.traverse((o) => { if (o.visible && (o.isPoints || o.isLine || (o.isMesh && [].concat(o.material).some((m) => m.transparent || !m.depthWrite)))) { o.visible = false; caches.push(o); } });
      const ciel = R.ciel.groupe.visible; R.ciel.groupe.visible = false; const c = new THREE.WebGLRenderTarget(${L}, ${H}, { samples: 4 }); const dome = R.ciel.dome; if (dome?.visible) { dome.visible = false; caches.push(dome); } const fond = R.scene.background; R.scene.background = null;
      R.rendu.setRenderTarget(c); R.rendu.setClearColor(0, 0); R.rendu.clear(); R.rendu.render(R.scene, R.camera); const t = new Uint8Array(${L * H * 4}); R.rendu.readRenderTargetPixels(c, 0, 0, ${L}, ${H}, t); R.rendu.setRenderTarget(null);
      R.scene.background = fond; R.ciel.groupe.visible = ciel; for (const o of caches) o.visible = true;
      let b = ''; const a = new Uint8Array(${L * H}); for (let y = 0; y < ${H}; y++) for (let x = 0; x < ${L}; x++) a[y * ${L} + x] = t[((${H} - 1 - y) * ${L} + x) * 4 + 3]; for (let i = 0; i < a.length; i += 8192) b += String.fromCharCode(...a.subarray(i, i + 8192)); window.__opaque = a.filter((v) => v > 128).length / a.length; return btoa(b); })()`), 'base64');
    console.log(`silhouette : ${Math.round(100 * await dire('__opaque'))} % de l'image`);
    const rvb = await sharp(image).removeAlpha().resize(L, H).raw().toBuffer(); const points = Buffer.alloc(L * H * 4);
    for (let i = 0; i < L * H; i++) { points[i * 4] = rvb[i * 3]; points[i * 4 + 1] = rvb[i * 3 + 1]; points[i * 4 + 2] = rvb[i * 3 + 2]; points[i * 4 + 3] = masque[i]; }
    const decoupe = await sharp(points, { raw: { width: L, height: H, channels: 4 } }).png().toBuffer();
    const cible = sortie === '.' ? `src/monde3d/hud/images/ile-${ile}.webp` : join(sortie, `ile-${ile}.webp`);
    await sharp(await sharp(decoupe).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).toBuffer()).resize(211, 154, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 88 }).toFile(cible); console.log(cible);
  }
  if (erreurs.length) console.log(`ERREURS CONSOLE :\n${[...new Set(erreurs)].slice(0, 8).join('\n')}`);
  clearTimeout(garde); fin(0);
} catch (e) { console.error(e.message); clearTimeout(garde); fin(1); }
