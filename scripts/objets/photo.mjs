// Cuit les icônes des objets fabriqués en 3D (src/monde3d/objets/catalogue.js) : un Chrome sans fenêtre ouvre chaque objet dans la vitrine,
// le photographie en grand sur fond transparent, puis l'image est rognée et réduite en icône 256 × 256.
// Le serveur de développement doit tourner (port 5183, ou PORT=…).
//   node scripts/objets/photo.mjs                          tous les objets du catalogue → src/assets/items/obj3d-<clé>.png
//   node scripts/objets/photo.mjs peEclairR peBesaceC      seulement ceux-là
//   node scripts/objets/photo.mjs --sortie dossier/        ailleurs (et une copie 1024 px, pour regarder de près)
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2); let sortie = 'src/assets/items'; const demandes = [];
for (let i = 0; i < args.length; i++) { if (args[i] === '--sortie') sortie = args[++i]; else demandes.push(args[i]); }
const grand = sortie !== 'src/assets/items', ICONE = 256, MARGE = 3, TAILLE = 1024, TRAIT = 11, ENCRE = { r: 38, g: 22, b: 12 };
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profil = mkdtempSync(join(tmpdir(), 'objets-')); mkdirSync(sortie, { recursive: true });
const nav = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--window-size=1100,1100', '--hide-scrollbars', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const fin = (code) => { try { nav.kill(); } catch { /* déjà fermé */ } setTimeout(() => { try { rmSync(profil, { recursive: true, force: true }); } catch { /* encore pris */ } process.exit(code); }, 400); };
const delai = 60000 + 30000 * (demandes.length || 120), garde = setTimeout(() => { console.error(`Trop long (${delai / 1000} s) : abandon`); fin(1); }, delai);
try {
  const adresse = await new Promise((ok, non) => { let t = ''; nav.stderr.on('data', (d) => { t += d; const m = /ws:\/\/[^\s]+/.exec(t); if (m) ok(m[0]); }); nav.on('exit', () => non(new Error('Chrome ne démarre pas'))); });
  const { port } = new URL(adresse); const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((p) => p.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; });
  let n = 0; const attente = new Map(); const erreurs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { attente.get(d.id)?.(d); attente.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') erreurs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erreurs.push(d.params.args.map((a) => a.value ?? a.description).join(' ')); };
  const cdp = (method, params = {}) => new Promise((ok) => { n += 1; attente.set(n, ok); ws.send(JSON.stringify({ id: n, method, params })); });
  const dire = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  await cdp('Runtime.enable'); await cdp('Page.enable');
  const ouvrir = async (requete) => {
    await cdp('Page.navigate', { url: `http://localhost:${process.env.PORT || 5183}/QuizzEleves/scripts/objets/photo.html?${requete}` });
    let etat; const t = Date.now(); do { await new Promise((r) => setTimeout(r, 250)); etat = await dire('window.__panne || (window.__pret ? "pret" : "")').catch(() => ''); } while (!etat && Date.now() - t < 30000);
    if (etat !== 'pret') throw new Error(etat || 'la vitrine ne répond pas');
  };
  await ouvrir('objet=');
  const cles = demandes.length ? demandes : await dire('window.__cles');
  for (const cle of cles) {
    await ouvrir(`objet=${encodeURIComponent(cle)}&taille=${TAILLE}`);
    const png = Buffer.from((await dire('window.__photo()')).split(',')[1], 'base64');
    // rogné, puis cerné d'un trait sombre comme les icônes peintes (lisible en petit sur la pastille claire)
    const vide = { r: 0, g: 0, b: 0, alpha: 0 }, rogne0 = await sharp(png).trim({ background: vide, threshold: 1 }).extend({ top: TRAIT * 2, bottom: TRAIT * 2, left: TRAIT * 2, right: TRAIT * 2, background: vide }).toBuffer();
    const { width: l, height: h } = await sharp(rogne0).metadata();
    const masque = await sharp(rogne0).extractChannel(3).blur(TRAIT * .55).threshold(6).toBuffer();
    const trait = await sharp({ create: { width: l, height: h, channels: 3, background: ENCRE } }).joinChannel(masque).png().toBuffer();
    const vif = await sharp(rogne0).modulate({ saturation: 1.2 }).toBuffer();
    const rogne = await sharp(await sharp(trait).composite([{ input: vif }]).toBuffer()).trim({ background: vide, threshold: 1 }).toBuffer();   // sharp rogne avant d'assembler : deux passes
    const cible = join(sortie, `obj3d-${cle}.png`);
    await sharp(rogne).resize(ICONE - 2 * MARGE, ICONE - 2 * MARGE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: 'lanczos3' })
      .extend({ top: MARGE, bottom: MARGE, left: MARGE, right: MARGE, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ compressionLevel: 9, palette: false }).toFile(cible);
    if (grand) writeFileSync(join(sortie, `obj3d-${cle}-1024.png`), png);
    console.log(`${cle} : ${cible} (prêt en ${await dire('window.__duree')} ms)`);
  }
  if (erreurs.length) console.log(`ERREURS CONSOLE :\n${[...new Set(erreurs)].slice(0, 8).join('\n')}`);
  clearTimeout(garde); fin(0);
} catch (e) { console.error(e.message); clearTimeout(garde); fin(1); }
