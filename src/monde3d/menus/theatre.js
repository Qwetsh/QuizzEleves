/* THÉÂTRE DES MENUS : chaque menu du jeu est un LIEU en 3D, pas un panneau (repris de la maquette). Il s'ouvre à la place du plateau,
   avec sa caméra et ses lumières, dans le même rendu. Le théâtre ne connaît ni React ni le store : useEcran.jsx lui dit quel lieu
   montrer (T.demander) et lui passe l'état du jeu (E.jeu) ; un écran agit en appelant les fonctions rangées dans E.jeu.

   Un écran : export default { id, nom (clé de texte), lumiere: { cle, contre, hemi, lampes }, vue: { cible, dist, az, el, fov },
     construire(E) { …; return { maj(t, dt), ouvrir(arg), rafraichir(jeu), fermer(), changer() } } }
   construire peut être une fonction génératrice (*construire) : chaque `yield` laisse le plateau respirer quand le lieu se prépare à l'avance.
   construire() ne lit JAMAIS E.jeu (le lieu est fabriqué à l'avance) : tout ce qui dépend de la partie se pose dans ouvrir() et rafraichir().
   Ce que E apporte :
   E.jeu : données et actions du moment (jeu.team : son nom s'affiche en haut à droite), posées avant ouvrir() puis avant chaque rafraichir() ; E.T('cle', { vars }) : textes français ou anglais
   E.scene, E.camera, E.dom (calque HTML de l'écran) ; E.l, E.h : taille du cadre (jamais innerWidth) ; E.z : réduction du cadre, à diviser quand on part de clientX et clientY ; E.haute : écran en hauteur ; E.calme : animations réduites
   E.cle, E.contre, E.hemi, E.lampes[0..3] (déjà posées, on règle position, couleur, intensité, distance ; n'en jamais ajouter d'autres)
   E.vue({ cible, dist, az, el }, vitesse) : glisse vers une vue ; E.vue() revient à celle de départ. La souris donne un léger relief.
   E.zone(objet3D, { nom, clic, survol, marge, classe }) → vrai bouton invisible posé sur l'objet (souris, doigt, clavier). zone.retirer()
   E.ancre(objet3D ou Vector3, element, { dx, dy }) : colle un élément HTML sur un point de la scène ; ancre.retirer()
   E.image(cle, taille) → plaque 3D avec l'image de l'objet du jeu (ou son symbole s'il n'a pas d'image) ; E.visuel(cle) → { url } ou { signe } ; E.cadre(cle) → cadre utile de l'image
   E.texte('mot', { haut, couleur, contour }) → plaque 3D avec du texte
   E.anime(duree, k => …, courbe) → promesse, en temps de scène ; E.attends(s) ; E.quand(() => vrai ?, max) : attend que le jeu ait répondu (en ligne, l'hôte répond après un aller-retour) → true ou false
   E.ecoute(window, 'keydown', f, true) : écouteur retiré à la fermeture du monde ; E.libre : vrai si l'écran est devant et qu'on a le droit d'y toucher
   E.lent = 1 / 15 : le lieu ne se peint plus que quinze fois par seconde (quand un mini-jeu le couvre presque entièrement) ; 0 : à chaque image
   E.compiler() : promesse ; la carte graphique prépare, sans figer l'image, les matières ajoutées à la scène depuis l'ouverture (à attendre dans ouvrir(), ces objets encore invisibles)
   E.nuit({ haut, bas, etoiles }) : ciel étoilé autour ; E.fermer() (sans effet, et sans enseigne de sortie, si le composant ne passe pas de `fermer`) ; E.dire('texte', 'oui' | 'non') : courte annonce en bas. */
import { THREE, borne, hasard } from '../socle/index.js';
import { texture, visuel, cadre } from './visuels.js';

const dors = (ms) => new Promise((f) => setTimeout(f, ms));
export const doux = k => k * k * (3 - 2 * k), rebond = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, file = k => 1 - (1 - k) ** 3;

/** @param R rendu du plateau ; hote : élément qui reçoit les calques ; L, H : taille du cadre ; apres : au retour sur le plateau */
export function creerTheatre(R, { hote: parent, L: LARGE, H: HAUT, traduire: T, langue = () => 'fr', peindre = R.peindre, apres = () => {} }) {
  // Téléphone couché : le lieu se dessine sur une page plus grande, réduite d'un bloc ; textes et boutons gardent leur place autour des objets
  const reduit = () => (HAUT() <= 500 && LARGE() >= HAUT() ? 0.7 : 1); const L = () => LARGE() / reduit(), H = () => HAUT() / reduit(); let tasse = 1;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const faits = {}; let actif = null; let voulu = null; let occupe = false; let ferme = false; let vite = false; let avant = null; const souris = [0, 0];
  const nettoyages = []; const ecoute = (o, n, f, op) => { o.addEventListener(n, f, op); nettoyages.push(() => o.removeEventListener(n, f, op)); };
  const hote = document.createElement('div'); hote.className = 'menus3 habit'; const rideau = document.createElement('div'); rideau.className = 'rideau';
  const seuil = document.createElement('p'); seuil.className = 'seuil plaque'; seuil.setAttribute('role', 'status'); seuil.hidden = true;
  const nom = document.createElement('p'); nom.className = 'a-qui'; nom.hidden = true; hote.append(nom, rideau, seuil); parent.append(hote); // l'équipe pour qui l'on agit
  const nommer = (jeu) => { const q = jeu?.team; nom.hidden = !q; if (q) { nom.textContent = `${q.emoji || ''} ${q.name || ''}`.trim(); nom.style.setProperty('--c', q.color || '#d9a441'); } };
  ecoute(window, 'pointermove', (e) => { if (e.pointerType === 'mouse') { souris[0] = e.clientX / innerWidth * 2 - 1; souris[1] = e.clientY / innerHeight * 2 - 1; } });
  // Échap referme le lieu, sauf si une fenêtre du jeu est posée par-dessus ou si l'écran a déjà pris la touche
  ecoute(window, 'keydown', (e) => { if (e.key === 'Escape' && actif && !e.defaultPrevented && !hote.classList.contains('sourd') && (hote.contains(e.target) || e.target === document.body)) voulu?.fermer?.(); });
  function monter(D) {
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(D.vue.fov || 30, L() / H(), .1, 400), dom = document.createElement('section'); dom.className = 'ecran'; dom.dataset.id = D.id; dom.setAttribute('role', 'dialog'); dom.setAttribute('aria-modal', 'true'); dom.setAttribute('aria-label', T(D.nom)); dom.tabIndex = -1; dom.hidden = true; hote.insertBefore(dom, rideau);
    const l = D.lumiere || {}, cle = new THREE.DirectionalLight(...(l.cle || ['#ffd596', 3.2])), contre = new THREE.DirectionalLight(...(l.contre || ['#7fb4ff', 1.6])), hemi = new THREE.HemisphereLight(...(l.hemi || ['#a596ff', '#54306e', .7])); cle.position.set(-7, 11, 9); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); Object.assign(cle.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); cle.shadow.bias = -.0006; cle.shadow.normalBias = .02; cle.shadow.radius = 3; contre.position.set(8, 6, -9);
    const lampes = [0, 1, 2, 3].map(i => { const [c = '#ffb060', f = 0, d = 12, x = 0, y = 2, z = 2] = l.lampes?.[i] || []; const p = new THREE.PointLight(c, f, d, 1.6); p.position.set(x, y, z); return p; }); scene.add(cle, cle.target, contre, contre.target, hemi, ...lampes); scene.fog = new THREE.Fog(l.brume?.[0] || '#1a0f38', l.brume?.[1] ?? 60, l.brume?.[2] ?? 200);
    const zones = new Set(), ancres = new Set(), anims = new Set(), v = new THREE.Vector3(), depart = { az: 0, el: 12, ...D.vue }, but = { c: new THREE.Vector3(...depart.cible), d: depart.dist, az: depart.az, el: depart.el, v: 4 }, cam = { c: but.c.clone(), d: but.d, az: but.az, el: but.el, x: 0, y: 0 }; let t = 0; let retard = 0;
    const projette = p => (v.copy(p).project(camera), [(v.x * .5 + .5) * L(), (.5 - v.y * .5) * H(), v.z]);
    const E = { scene, camera, dom, cle, contre, hemi, lampes, THREE, T, jeu: {}, visuel, cadre, get t() { return t; }, get l() { return L(); }, get h() { return H(); }, get z() { return reduit(); }, get haute() { return L() / H() < .9; }, get calme() { return calme; },
      vue(q = depart, vitesse = 4) { q = { ...depart, ...q }; but.c.set(...(q.cible.isVector3 ? q.cible.toArray() : q.cible)); but.d = q.dist; but.az = q.az; but.el = q.el; but.v = vitesse; },
      zone(o, { nom, clic, survol, marge = 6, classe = '' }) { o.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(o), coins = []; for (let i = 0; i < 8; i++) coins.push(o.worldToLocal(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z))); const el = document.createElement('button'); el.type = 'button'; el.className = 'zone ' + classe; el.setAttribute('aria-label', nom); el.title = ''; if (clic) el.onclick = clic; const s = q => survol?.(q); el.onpointerenter = () => s(true); el.onpointerleave = () => s(false); el.onfocus = () => el.matches(':focus-visible') && s(true); el.onblur = () => s(false); dom.append(el); const z = { o, coins, el, marge, retirer() { zones.delete(z); el.remove(); } }; zones.add(z); el.retirer = z.retirer; return el; },
      ancre(o, el, { dx = 0, dy = 0 } = {}) { el.classList.add('ancre'); if (!el.isConnected) dom.append(el); const a = { o, el, dx, dy, retirer() { ancres.delete(a); el.remove(); } }; ancres.add(a); return a; },
      image(cle, taille = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(taille, taille), new THREE.MeshBasicMaterial({ map: texture(cle), color: new THREE.Color(1.55, 1.55, 1.55), transparent: true, alphaTest: .35, side: THREE.DoubleSide })); m.castShadow = true; m.userData.menu = true; return m; }, changer(m, cle) { m.material.map = texture(cle); },
      texte(mot, { haut = .4, couleur = '#ffe9b0', contour = '#3a1d08', police = "'Lilita 3D'", eclat = 1.4 } = {}) { const c = document.createElement('canvas'), x = c.getContext('2d'), F = `400 96px ${police},sans-serif`; x.font = F; c.width = Math.ceil(x.measureText(mot).width) + 40; c.height = 136; x.font = F; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (contour) { x.strokeStyle = contour; x.lineWidth = 16; x.strokeText(mot, 20, 70); } x.fillStyle = couleur; x.fillText(mot, 20, 70); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(haut * c.width / 96, haut * c.height / 96), new THREE.MeshBasicMaterial({ map: T, transparent: true, color: new THREE.Color(eclat, eclat, eclat) })); m.userData.menu = true; return m; },
      ecoute, get libre() { return actif?.dom === dom && !hote.classList.contains('sourd') && (hote.contains(document.activeElement) || document.activeElement === document.body); },
      quand(f, max = 4) { return new Promise(ok => { const fin = performance.now() + max * 1000, voir = () => { if (f()) ok(true); else if (performance.now() > fin || dom.hidden) ok(false); else setTimeout(voir, 40); }; voir(); }); },
      anime(d, f, courbe = doux) { return new Promise(ok => { const a = { t: 0, d: calme ? .001 : d, f, courbe, ok }; anims.add(a); f(0); }); }, attends(s) { return E.anime(s, () => {}); },
      nuit({ haut = '#2a1560', bas = '#0d0722', etoiles = 700, rayon = 150 } = {}) { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.SphereGeometry(rayon, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(haut) }, b: { value: new THREE.Color(bas) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying vec3 p;void main(){float n=sin(p.x*4.+sin(p.y*5.)*1.7)*sin(p.z*3.+p.y*2.);gl_FragColor=vec4(mix(b,a,smoothstep(-.35,.75,p.y+n*.22)),1.);}' })); s.userData.menu = true; const r = hasard(5), P = [], C = []; for (let i = 0; i < etoiles; i++) { const q = new THREE.Vector3(r(-1, 1), r(-.5, 1), r(-1, 1)).normalize().multiplyScalar(rayon * .95), f = r(.3, 1.6); P.push(...q); C.push(f, f * .95, f * 1.1); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.add(s, new THREE.Points(G, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true }))); s.renderOrder = -10; scene.add(g); return g; },
      dire(mot, ton = '') { let a = dom.querySelector('.annonce'); if (!a) { a = document.createElement('p'); a.className = 'annonce'; a.setAttribute('role', 'status'); dom.append(a); } a.textContent = mot; a.dataset.ton = ton; a.classList.remove('passe'); void a.offsetWidth; a.classList.add('passe'); },
      compiler: () => compiler(scene, camera), fermer: () => voulu?.fermer?.() };
    const sortie = document.createElement('button'); sortie.className = 'sortie'; sortie.type = 'button'; sortie.append(Object.assign(document.createElement('span'), { textContent: T('m3d.back') })); sortie.onclick = () => E.fermer(); dom.append(sortie);
    const fait = D.construire(E) || {}; let reste = typeof fait.next === 'function' ? fait : null;
    const e = { D, E, o: reste ? null : fait, dom, tranches: [],
      /** Avance la fabrication d'un pas ; vrai quand il ne reste rien. */
      pas() { if (!reste) return true; const t0 = performance.now(), { value, done } = reste.next(); e.tranches.push(Math.round(performance.now() - t0)); if (done) { e.o = value || {}; reste = null; } return done; }, finir() { while (!e.pas()); return e; },
      scene, camera, langue: langue(), pose() { but.c.set(...depart.cible); Object.assign(but, { d: depart.dist, az: depart.az, el: depart.el }); cam.c.copy(but.c); Object.assign(cam, { d: but.d * 1.12, az: but.az, el: but.el }); },
      image(dt) { if (E.lent) { retard += dt; if (retard < E.lent) return; dt = Math.min(.1, retard); } retard = 0; t += dt; for (const a of [...anims]) { a.t += dt; const k = borne(a.t / a.d); a.f(a.courbe(k)); if (k >= 1) { anims.delete(a); a.ok(); } } const k = calme ? 1 : 1 - Math.exp(-dt * but.v), s = calme ? 0 : 1 - Math.exp(-dt * 5); cam.c.lerp(but.c, k); for (const q of ['d', 'az', 'el']) cam[q] += (but[q] - cam[q]) * k; cam.x += (souris[0] - cam.x) * s; cam.y += (souris[1] - cam.y) * s; const f = Math.max(1, 1.6 / camera.aspect), a = (cam.az + cam.x * 2.6) * Math.PI / 180, h = (cam.el + cam.y * 1.4) * Math.PI / 180, d = cam.d * f; camera.position.set(cam.c.x + Math.sin(a) * Math.cos(h) * d, cam.c.y + Math.sin(h) * d, cam.c.z + Math.cos(a) * Math.cos(h) * d); camera.lookAt(cam.c); camera.updateMatrixWorld();
        e.o.maj?.(t, dt); cle.shadow.autoUpdate = false; cle.shadow.needsUpdate = true; peindre(dt); // l’ombre une seule fois par image, pas une fois par passe
        for (const z of zones) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const c of z.coins) { v.copy(c).applyMatrix4(z.o.matrixWorld); const [x, y] = projette(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const m = z.marge; z.el.style.cssText = `transform:translate(${(x0 - m).toFixed(1)}px,${(y0 - m).toFixed(1)}px);width:${(x1 - x0 + 2 * m).toFixed(1)}px;height:${(y1 - y0 + 2 * m).toFixed(1)}px`; }
        for (const a of ancres) { if (a.o.isVector3) v.copy(a.o); else a.o.getWorldPosition(v); const [x, y] = projette(v); a.el.style.transform = `translate(${(x + a.dx).toFixed(1)}px,${(y + a.dy).toFixed(1)}px) translate(-50%,-50%)`; } } };
    return e;
  }

  function accorderTaille() { const z = reduit(); if (z === tasse) return; tasse = z; hote.classList.toggle('tasse', z < 1); hote.style.cssText = z < 1 ? `inset:0 auto auto 0;width:${100 / z}%;height:${100 / z}%;transform:scale(${z});transform-origin:0 0` : ''; }
  accorderTaille();
  const pause = (ms) => (calme || vite ? Promise.resolve() : dors(ms));
  async function compiler(scene, camera) { const c = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }), avant = R.rendu.getRenderTarget(); R.rendu.setRenderTarget(c); const f = R.rendu.compileAsync(scene, camera); R.rendu.setRenderTarget(avant); try { await f; } finally { c.dispose(); } }
  async function preparer(e) { // la carte graphique prépare ses matières avant que l'on regarde
    if (e.pret) return; const t0 = performance.now(); await document.fonts.load("96px 'Lilita 3D'");
    await compiler(e.scene, e.camera); e.pret = true; e.msPret = Math.round(performance.now() - t0);
  }
  // La même chose sans figer le plateau : matières, images puis une première image, par petites tranches. S'arrête dès qu'un menu s'ouvre : l'ouverture finit le travail.
  async function preparerDoucement(e) {
    const c = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }), arret = () => ferme || occupe || actif || faits[e.D.id] !== e; let t = performance.now();
    const vers = (f) => { const avant = R.rendu.getRenderTarget(); R.rendu.setRenderTarget(c); try { return f(); } finally { R.rendu.setRenderTarget(avant); } };
    const souffler = async () => { if (performance.now() - t < 12) return; e.tranches.push(Math.round(performance.now() - t)); await dors(40); t = performance.now(); };
    try {
      while (!e.pas()) { await dors(40); if (arret()) return; }
      const vues = new Set(), images = new Set(), objets = []; e.scene.traverse((o) => { for (const m of [].concat(o.material || [])) if (!vues.has(m)) { vues.add(m); objets.push(o); for (const v of Object.values(m)) if (v?.isTexture && v.image) images.add(v); } });
      t = performance.now(); for (const o of objets) { vers(() => R.rendu.compile(o, e.camera, e.scene)); await souffler(); if (arret()) return; }
      for (const i of images) { R.rendu.initTexture(i); await souffler(); if (arret()) return; }
      await vers(() => R.rendu.compileAsync(e.scene, e.camera)); if (arret()) return;
      // première image, quelques objets à la fois : la carte graphique reçoit les volumes petit à petit
      e.pose(); const dessins = []; e.scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) dessins.push(o); if (o.isLight) o.layers.enable(31); }); const cale = e.camera.layers.mask;
      t = performance.now(); for (let i = 0; i < dessins.length; i += 12) {
        const lot = dessins.slice(i, i + 12).map((o) => [o, o.layers.mask, o.frustumCulled]); for (const [o] of lot) { o.layers.set(31); o.frustumCulled = false; } e.camera.layers.set(31); e.E.cle.shadow.needsUpdate = true;
        try { vers(() => R.rendu.render(e.scene, e.camera)); } finally { for (const [o, m, f] of lot) { o.layers.mask = m; o.frustumCulled = f; } e.camera.layers.mask = cale; }
        await souffler(); if (arret()) return;
      }
      e.pret = true;
    } finally { c.dispose(); }
  }
  const poser = (e, jeu) => { e.E.jeu = jeu; };
  // Un lieu porte des mots peints : si la langue a changé, on le refait.
  // Pour qui l'on prépare (equipes) : l'inventaire fabrique un héros par équipe.
  const lieu = (D, equipes, doucement) => { const e = faits[D.id]; if (e && e.langue !== langue()) { e.dom.remove(); delete faits[D.id]; } const f = faits[D.id] ||= monter(D); f.E.equipes = equipes; return doucement ? f : f.finir(); };
  function quitter() { if (!actif) return; const e = actif; actif = null; try { e.o.fermer?.(); } catch (x) { console.error('[menu 3D]', x); } e.dom.hidden = true; nom.hidden = true; e.dom.querySelector('.annonce')?.classList.remove('passe'); }
  async function changer(v) {
    if (!actif && v) avant = document.activeElement;
    rideau.className = 'rideau ferme'; await pause(420); if (ferme) return;
    if (!v) { quitter(); document.body.classList.remove('en-menu3d'); R.montrer(null); apres(); rideau.className = 'rideau ouvre'; if (avant?.isConnected) avant.focus?.({ preventScroll: true }); avant = null; return; }
    if (!faits[v.D.id]?.pret) { seuil.textContent = T(v.D.nom); seuil.hidden = false; await dors(vite ? 0 : 60); }
    quitter();
    try {
      await document.fonts.load("96px 'Lilita 3D'"); const e = lieu(v.D, v.jeu?.team ? [v.jeu.team] : []);
      poser(e, v.jeu); await preparer(e); if (ferme) return;
      actif = e; e.dom.hidden = false; nommer(v.jeu); hote.classList.toggle('sans-sortie', !v.fermer); document.body.classList.add('en-menu3d'); e.pose(); R.montrer(e);
      await e.o.ouvrir?.(v.arg); e.o.rafraichir?.(e.E.jeu); e.image(0.016); e.dom.focus({ preventScroll: true });
    } catch (x) { console.error('[menu 3D]', x); quitter(); document.body.classList.remove('en-menu3d'); R.montrer(null); if (faits[v.D.id]) { faits[v.D.id].dom.remove(); delete faits[v.D.id]; } if (voulu === v) voulu = null; v.echec?.(x); }
    seuil.hidden = true; rideau.className = 'rideau ouvre';
  }
  // Un court instant avant de refermer : d'un menu à l'autre (« Aller graver »), on ne repasse pas par le plateau
  async function accorder() { if (occupe) return; occupe = true; try { while (!ferme && voulu?.D.id !== actif?.D.id) { if (!voulu) { await dors(80); if (voulu) continue; } await changer(voulu); } } finally { occupe = false; } }

  return {
    get actif() { return !!actif; }, get id() { return actif?.D.id || null; }, faits, hote,
    /** v = { D (l'écran), jeu, arg, fermer (demande au jeu de fermer), echec } */
    demander(v) { voulu = v; accorder(); },
    /** Le jeu referme ce lieu ; sans effet si un autre a été demandé entre-temps. */
    laisser(D) { if (voulu?.D.id === D.id) { voulu = null; accorder(); } },
    /** Nouvel état du jeu pour cet écran. */
    donner(D, jeu, fermer) { if (voulu?.D.id !== D.id) return; voulu.jeu = jeu; voulu.fermer = fermer; const e = faits[D.id]; if (!e) return; poser(e, jeu); if (actif === e) { nommer(jeu); e.o.rafraichir?.(jeu); } },
    sourd(q) { hote.classList.toggle('sourd', !!q); },
    /** Fabrique un lieu à l'avance, sans l'ouvrir. */
    async prechauffer(D, equipes = []) { if (ferme || faits[D.id]) return; await document.fonts.load("96px 'Lilita 3D'"); if (ferme || faits[D.id]) return; await preparerDoucement(lieu(D, equipes, true)); },
    image(dt) { accorderTaille(); actif.image(dt); }, vite(q = true) { vite = q; },
    fermer() { ferme = true; quitter(); document.body.classList.remove('en-menu3d'); for (const f of nettoyages) f(); hote.remove(); },
  };
}
