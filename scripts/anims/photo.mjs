// Photographie l'animation d'un événement : une planche d'instants figés (image d'origine + 5 instants),
// dans un Chrome sans fenêtre (le volet Navigateur n'a pas besoin d'être visible).
// Le serveur de développement doit tourner (port 5191, ou PORT=…).
//   node scripts/anims/photo.mjs coffre sortie/                       instants par défaut 0.5,1.5,2.5,4,6
//   node scripts/anims/photo.mjs coffre sortie/ 0.3,1,2.2,3.5,8       instants choisis (secondes)
//   node scripts/anims/photo.mjs coffre,oubli,tresor sortie/          plusieurs événements d'un coup
// Écrit sortie/<cle>.png et signale les erreurs de la page (console, exceptions).
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [liste, sortie = '.', temps = '0.5,1.5,2.5,4,6'] = process.argv.slice(2);
if (!liste) { console.error('Usage : node scripts/anims/photo.mjs <cle[,cle…]> <dossier> [t1,t2,…]'); process.exit(2); }
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = process.env.PORT || 5191;
// Chaque passage crée un profil Chrome jetable (40 à 80 Mo) : on balaie d'abord ceux qu'un passage interrompu a laissés.
for (const d of readdirSync(tmpdir())) {
  if (!d.startsWith('anim-')) continue;
  const p = join(tmpdir(), d);
  try { if (Date.now() - statSync(p).mtimeMs > 10 * 60e3) rmSync(p, { recursive: true, force: true }); } catch { /* encore pris */ }
}
const profil = mkdtempSync(join(tmpdir(), 'anim-')); mkdirSync(sortie, { recursive: true });
const nav = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--window-size=1600,900', '--hide-scrollbars', '--no-first-run', '--mute-audio', '--disk-cache-size=1', '--disable-gpu-shader-disk-cache', '--disable-component-update', '--disable-background-networking', '--disable-extensions', '--disable-sync', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let fermer = null; // Browser.close par le protocole, une fois branché
// Ferme Chrome, ATTEND qu'il soit sorti (sinon ses fichiers restent verrouillés), puis efface le profil.
const fin = async (code) => {
  try { await Promise.race([fermer?.(), new Promise((r) => setTimeout(r, 1500))]); } catch { /* déjà fermé */ }
  await new Promise((r) => { if (nav.exitCode !== null) return r(); nav.once('exit', r); try { nav.kill(); } catch { /* déjà fermé */ } setTimeout(r, 5000); });
  try { rmSync(profil, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* sera balayé au prochain passage */ }
  process.exit(code);
};
const garde = setTimeout(() => { console.error('Trop long (90 s) : abandon'); fin(1); }, 90000);
try {
  const adresse = await new Promise((ok, non) => { let t = ''; nav.stderr.on('data', (d) => { t += d; const m = /ws:\/\/[^\s]+/.exec(t); if (m) ok(m[0]); }); nav.on('exit', () => non(new Error('Chrome ne démarre pas'))); });
  const { port } = new URL(adresse); const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((p) => p.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; });
  let n = 0; const attente = new Map(); let erreurs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { attente.get(d.id)?.(d); attente.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') erreurs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erreurs.push(d.params.args.map((a) => a.value ?? a.description).join(' ')); };
  const cdp = (method, params = {}) => new Promise((ok) => { n += 1; attente.set(n, ok); ws.send(JSON.stringify({ id: n, method, params })); });
  const dire = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); return r.result?.result?.value; };
  fermer = () => cdp('Browser.close');
  await cdp('Runtime.enable'); await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
  let code = 0;
  for (const cle of liste.split(',').filter(Boolean)) {
    erreurs = []; const fichier = join(sortie, `${cle}.png`); rmSync(fichier, { force: true }); // jamais une ancienne planche prise pour la nouvelle
    await cdp('Page.navigate', { url: `http://localhost:${PORT}/QuizzEleves/?anims=${encodeURIComponent(cle)}&planche=${temps}` });
    let pret = false; for (let i = 0; i < 60 && !pret; i++) { await new Promise((r) => setTimeout(r, 250)); pret = await dire('!!window.__animPret'); }
    if (!pret) { console.error(`${cle} : la planche ne s'affiche pas`); code = 1; continue; }
    await new Promise((r) => setTimeout(r, 250));
    let r = null; for (let i = 0; i < 3 && !r?.result?.data; i++) { if (i) await new Promise((ok) => setTimeout(ok, 500)); r = await cdp('Page.captureScreenshot', { format: 'png' }); } // la page a pu se recharger entre-temps
    if (!r?.result?.data) { console.error(`${cle} : photo impossible`); code = 1; continue; }
    writeFileSync(fichier, Buffer.from(r.result.data, 'base64'));
    const bruit = erreurs.filter((e) => !/403|favicon|Failed to load resource/.test(e));
    console.log(`${fichier}${bruit.length ? `  ⚠ ${bruit.length} erreur(s) :\n   ${bruit.join('\n   ')}` : ''}`);
    if (bruit.length) code = 1;
  }
  clearTimeout(garde); fin(code);
} catch (e) { console.error(e.message || e); clearTimeout(garde); fin(1); }
