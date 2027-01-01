/* LA SCÈNE : ouvre le plateau dans un cadre, tient la caméra, les gestes, les pions et les repères à l'écran.
   Ne connaît ni React ni le store : Monde3D.jsx lui passe des ordres et reçoit ses clics. */
import { THREE, borne } from '../socle/index.js';
import { fabriquer } from './atelier.js';
import { creerAllegement } from './allege.js';
import { regardDegage } from './degage.js';
import { heros } from './heros.js';
import { socle, cristalSauvegarde } from '../plateau/pieces.js';
import { creerTheatre } from '../menus/theatre.js';
import { creerEffets } from '../effets/index.js';

const TAN = Math.tan(Math.PI / 12); // demi-champ de la caméra (15°)
const PRES = 18; // distance de la caméra quand on suit une équipe
const GRAND = 1.4; // les héros sont un peu agrandis : on les reconnaît depuis le fond de la classe
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/**
 * @param {HTMLElement} hote  cadre du plateau (le canvas s'y glisse en premier)
 * `atelier` : monde déjà en route ou fini (preparation.js) ; sans lui, tout se fabrique ici.
 * `promenade` : une île seule que l'on visite (plan.js, planSeul) ; glisser la fait tourner, contempler(k) mène à ses points de vue
 * @returns la scène prête, ou null si `vivant()` est devenu faux pendant la fabrication
 */
export async function ouvrirScene(hote, { board, plan, couleurDe, leger, equipes: attendues = [], avance = () => {}, vivant = () => true, surCase = () => {}, surPerte = () => {}, surLenteur = () => {}, traduire = (c) => c, langue, hoteMenus = hote, premiers = [], atelier = null, promenade = false }) {
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const F = atelier || fabriquer({ board, plan, couleurDe, leger, premiers, equipes: attendues, L: hote.clientWidth, H: hote.clientHeight });
  F.presser({ avance, vivant }); F.poser(hote); const { R } = F; const el = R.rendu.domElement;
  let ferme = false; const nettoyages = []; const ecoute = (o, n, f, op) => { o.addEventListener(n, f, op); nettoyages.push(() => o.removeEventListener(n, f, op)); };
  const perdu = (e) => { e.preventDefault(); if (!ferme) surPerte(); }; ecoute(el, 'webglcontextlost', perdu);
  function fermer() {
    if (ferme) return; ferme = true; cancelAnimationFrame(suivante); for (const f of nettoyages) f();
    F.fermer();
  }

  /* --- taille du cadre --- */
  let L = 4; let H = 4; let finesse = 1; let A = null; let suivante = 0;
  const taille = () => { L = Math.max(4, hote.clientWidth); H = Math.max(4, hote.clientHeight); R.taille(L, H, Math.min(devicePixelRatio || 1, leger ? 1 : 1.75) * finesse); if (A) A.hauteur = H; };
  taille(); const veille = new ResizeObserver(taille); veille.observe(hote); nettoyages.push(() => veille.disconnect());

  let M; try { M = await F.fini; } catch (e) { fermer(); throw e; }
  if (!M || !vivant() || ferme) { fermer(); return null; } if (F.perdu) { fermer(); throw new Error('carte graphique perdue pendant la fabrication'); }
  A = creerAllegement(R, M); A.hauteur = H;
  R.scene.matrixWorldAutoUpdate = false; { const f = R.ciel.maj; R.ciel.maj = (...a) => { f(...a); R.scene.updateMatrixWorld(); }; } // une seule mise à jour des positions par image

  /* --- caméra --- */
  const milieu = (plan.gauche + plan.droite) / 2; const large = plan.droite - plan.gauche;
  const aspect = () => L / H; const format = () => Math.max(1, 1.65 / aspect()); const plusLoin = () => (promenade ? 130 * etroit() : Math.max(420, ((large + 50) / 2 / TAN / aspect()) * 1.15)); const etroit = () => Math.max(1, 1.5 / aspect()); const plusPres = promenade ? 6 : 9;
  const cam = { c: V(milieu, 0, 0), d: 330, az: 0, el: 44 }; const but = { c: cam.c.clone(), d: 330, az: 0, el: 44 }; let vitesse = 2.4; let libre = 0; let dec = 0; let decBut = 0; // dec : part de l'écran cédée à droite (parchemin d'une question)
  const vers = (c, d, az, e, v = 2.4) => { but.c.copy(c); but.d = d; but.az = az; but.el = e; vitesse = v; };
  const regards = new Map();
  const regard = (id) => { if (!regards.has(id)) { const c = M.cases[id]; regards.set(id, c?.ile ? regardDegage(c.ile.relief, c.local) : 8); } return regards.get(id); };
  function ensemble(v) { const d = Math.max(((large + 26) / 2 / TAN) / aspect(), 62 / TAN / 1.45); vers(V(milieu, -4, 3), d, 0, 46, v); }
  function suivre(id, v = 2.4) { if (!M.cases[id]) return; vers(M.lieu(id).add(V(0, 0.8, 0)), PRES * format(), regard(id), 34, v); }
  function cadrerSur(ids, iles = [], v = 2.2) { // toutes ces cases à l'écran, vues d'assez haut
    const P = ids.filter((i) => M.cases[i]).map(M.lieu); for (const c of M.continents) if (iles.includes(c.info.cle)) P.push(c.centre.clone().add(V(-19, 0, 0)), c.centre.clone().add(V(19, 0, 0))); if (!P.length) return; const b = new THREE.Box3().setFromPoints(P); const c = b.getCenter(V()); const s = b.getSize(V());
    vers(c, Math.max(34 * format(), ((s.x + 16) / 2 / TAN) / aspect(), (s.z * 0.8 + s.y + 15) / 2 / TAN), 0, 48, v);
  }
  /* Promenade : toute l'île (k = -1) ou l'un de ses points de vue. La caméra prend un peu de recul en route, puis se balance doucement. */
  const vues = () => Object.values(M.continents[0]?.vues || {}); let elan = 0; let houle = 0;
  function contempler(k, v = 1.5) {
    const o = M.continents[0].centre; const q = vues()[k]; const a = q ? q.az || 0 : 0; cam.az -= 360 * Math.round((cam.az - a) / 360); // par le plus court chemin
    if (q) vers(V(...q.cible).add(o), q.dist * etroit(), a, q.el, v); else vers(o.clone().add(V(0, 1.6, 0)), Math.max(24 / TAN / aspect(), 13 / TAN), a, 25, v);
  }
  function limiter() { const o = promenade && M.continents[0].centre; but.c.x = o ? borne(but.c.x, o.x - 24, o.x + 24) : borne(but.c.x, plan.gauche - 15, plan.droite + 15); but.c.z = o ? borne(but.c.z, o.z - 16, o.z + 16) : borne(but.c.z, -55, 55); }
  /* Regard prêté : un effet frappe une équipe hors du champ, ou une météo passe. La caméra y va, puis revient.
     Un ordre reçu entre-temps attend son retour ; un geste du joueur reprend la main aussitôt. */
  let tenue = 0; let suivi = -1; let apres = null; let effets = null;
  const relacher = () => { if (tenue <= 0) return; tenue = 0; suivi = -1; const f = apres || (() => { if (P[actif]) { libre = 0; suivre(P[actif].pos, 2.6); } }); apres = null; f(); };
  const reprendre = () => { libre = 1; tenue = 0; suivi = -1; apres = null; };
  const occupee = () => calme || decBut > 0 || doigts.size > 0 || cibles.length > 0;
  function regarder(i, s) { const q = P[i]; if (!q?.p || i === actif || occupee()) return false; const [x, y, z] = ecran(q.p.clone()); if (z < 1 && cam.d < 70 && x > L * 0.14 && x < L * 0.88 && y > H * 0.22 && y < H * 0.84) return false; tenue = s; suivi = i; libre = 0; vers(q.p.clone().add(V(0, 0.8, 0)), PRES * 1.2 * format(), regard(q.pos), 34, 8); return true; }
  function cadrerMeteo(ids, id) {
    if (occupee() || !P[actif]?.p) return; tenue = 1e6; suivi = -1; libre = 0; const seuls = !ids.length;
    if (seuls) { vers(P[actif].p.clone().add(V(0, id === 'seisme' ? 0.6 : 2.6, 0)), (id === 'seisme' ? 32 : 37) * format(), regard(P[actif].pos), id === 'seisme' ? 26 : 17, 3); return; }
    const b = new THREE.Box3().setFromPoints([...new Set([...ids, actif])].filter((i) => P[i]?.p).map((i) => P[i].p)); const c = b.getCenter(V()); const s = b.getSize(V()); vers(c.add(V(0, 3 + s.x * 0.05, 0)), Math.max(42 * format(), ((s.x + 22) / 2 / TAN) / aspect()), 0, 22, 3.4);
  }
  const vise = V();
  function bercer(dt) {
    if (!promenade || calme) return 0; const suit = libre ? 0 : 1; elan += (suit * 0.35 * cam.c.distanceTo(but.c) - elan) * (1 - Math.exp(-dt * 4));
    houle += (suit - houle) * (1 - Math.exp(-dt * 1.2)); return houle * Math.sin(T * 0.24) * (cam.d > 40 ? 10 : 6);
  }
  function placer(dt) {
    const k = calme ? 1 : 1 - Math.exp(-dt * vitesse); cam.c.lerp(but.c, k); for (const q of ['d', 'az', 'el']) cam[q] += (but[q] - cam[q]) * k;
    dec += (decBut - dec) * (calme ? 1 : 1 - Math.exp(-dt * 4)); const a = ((cam.az + bercer(dt)) * Math.PI) / 180; const e = (cam.el * Math.PI) / 180; const D = cam.d + elan;
    const w = dec * TAN * aspect() * cam.d; vise.set(cam.c.x + Math.cos(a) * w, cam.c.y, cam.c.z - Math.sin(a) * w); // on regarde un peu à droite : l'équipe se retrouve à gauche
    R.camera.position.set(vise.x + Math.sin(a) * Math.cos(e) * D, vise.y + Math.sin(e) * D, vise.z + Math.cos(a) * Math.cos(e) * D); R.camera.lookAt(vise);
    const r = cam.d > 420 ? 300 : cam.d > 200 ? 170 : cam.d > 110 ? 95 : cam.d > 50 ? 40 : 22; const g = r / 8; R.cadrer(Math.round(cam.c.x / g) * g, 0, Math.round(cam.c.z / g) * g, r);
  }

  /* --- gestes : glisser pour se déplacer, molette ou deux doigts pour approcher, clic droit pour tourner --- */
  const doigts = new Map(); let ecart = 0; let trajet = 0; const sol = new THREE.Plane(V(0, 1, 0), 0); const ray = new THREE.Raycaster();
  const local = (e) => { const b = el.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * L, ((e.clientY - b.top) / b.height) * H]; };
  const auSol = ([x, y]) => { ray.setFromCamera(new THREE.Vector2((x / L) * 2 - 1, 1 - (y / H) * 2), R.camera); return ray.ray.intersectPlane(sol, V()); };
  const ecran = (p) => { p.project(R.camera); return [(p.x * 0.5 + 0.5) * L, (0.5 - p.y * 0.5) * H, p.z]; };
  let cibles = []; let survol = null; // cases que l'on peut désigner (choix de voie, pose de piège)
  function sous([x, y]) { let m = null; let d = 1e9; const px = H / (2 * TAN); for (const id of cibles) { const p = M.lieu(id); const r = Math.max(24, (1.15 * px) / R.camera.position.distanceTo(p)); const [a, b, z] = ecran(p); const q = Math.hypot(a - x, b - y); if (z < 1 && q < r && q < d) { d = q; m = id; } } return m; }
  ecoute(el, 'contextmenu', (e) => e.preventDefault());
  ecoute(el, 'pointerdown', (e) => { el.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [...local(e), e.button]); if (doigts.size === 1) trajet = 0; else trajet = 99; ecart = 0; });
  ecoute(el, 'pointermove', (e) => {
    const q = local(e); const p = doigts.get(e.pointerId); if (!p) { survol = cibles.length ? sous(q) : null; el.style.cursor = survol ? 'pointer' : 'grab'; return; }
    const dx = q[0] - p[0]; const dy = q[1] - p[1]; if (trajet < 6) { trajet = Math.hypot(dx, dy); if (trajet < 6) return; } // en deçà de 6 pixels, c'est un clic
    reprendre(); vitesse = 9; el.style.cursor = 'grabbing';
    const tirer = (de, a2) => { const a = auSol(de); const b = auSol(a2); if (a && b) { but.c.add(a.sub(b).clampLength(0, 60)); limiter(); } };
    if (doigts.size === 2) { p[0] = q[0]; p[1] = q[1]; const [a, b] = [...doigts.values()]; const n = Math.hypot(a[0] - b[0], a[1] - b[1]); if (promenade) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; tirer([m[0] - dx / 2, m[1] - dy / 2], m); } if (ecart) but.d = borne((but.d * ecart) / n, plusPres, plusLoin()); ecart = n; return; }
    if ((p[2] === 2 || e.shiftKey) !== promenade) { but.az -= dx * 0.25; but.el = borne(but.el + dy * 0.2, 6, 80); } else tirer(p, q);
    p[0] = q[0]; p[1] = q[1];
  });
  const lache = (e) => { if (e.type === 'pointerup' && doigts.size === 1 && trajet < 6) { const id = cibles.length && sous(local(e)); if (id) surCase(id); } doigts.delete(e.pointerId); ecart = 0; if (!doigts.size) el.style.cursor = 'grab'; };
  ecoute(el, 'pointerup', lache); ecoute(el, 'pointercancel', lache); ecoute(el, 'pointerleave', () => { survol = null; });
  const approcher = (k, p) => { reprendre(); vitesse = 6; but.d = borne(but.d * k, plusPres, plusLoin()); if (p && k < 1) but.c.lerp(p, (1 - k) * 0.9); if (promenade) limiter(); };
  ecoute(el, 'wheel', (e) => { e.preventDefault(); approcher(Math.exp(borne(e.deltaY, -120, 120) * 0.0016), auSol(local(e))); }, { passive: false });

  /* --- anneaux posés sur les cases à désigner --- */
  const MAX = Object.keys(M.cases).length; const anneaux = new THREE.InstancedMesh(new THREE.RingGeometry(0.98, 1.16, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }), MAX);
  anneaux.count = 0; anneaux.frustumCulled = false; anneaux.renderOrder = 8; R.scene.add(anneaux); const O = new THREE.Object3D(); const teinteA = new THREE.Color(); let genre = 'choix';
  function animerAnneaux() {
    anneaux.count = cibles.length; if (!cibles.length) return; const s = 1 + 0.1 * Math.sin(T * 5);
    cibles.forEach((id, i) => { const q = id === survol ? 1.28 : s; O.position.copy(M.lieu(id)); O.position.y += 0.06; O.scale.set(q, 1, q); O.updateMatrix(); anneaux.setMatrixAt(i, O.matrix); teinteA.set(genre === 'choix' ? '#ffcf3a' : '#ff5a3a').multiplyScalar(id === survol ? 2.4 : 1.5); anneaux.setColorAt(i, teinteA); });
    anneaux.instanceMatrix.needsUpdate = true; if (anneaux.instanceColor) anneaux.instanceColor.needsUpdate = true;
  }

  /* --- pièges et cristaux de sauvegarde, posés et retirés en cours de partie --- */
  const pieges = new Map(); const cristaux = new Map();
  const accorder = (carte, voulus, creer) => {
    for (const [cle, x] of carte) if (!voulus.has(cle)) { x.groupe.removeFromParent(); carte.delete(cle); }
    for (const [cle, d] of voulus) if (!carte.has(cle) && M.cases[d.id]) { const x = creer(d); M.cases[d.id].parent.add(x.groupe); carte.set(cle, x); }
  };
  const poserPieges = (ids) => accorder(pieges, new Map(ids.map((id) => [id, { id }])), ({ id }) => { const p = socle('piege', '#ff5a2a'); p.groupe.userData.vif = true; p.groupe.position.copy(M.cases[id].local); p.groupe.position.y += 0.025; p.groupe.scale.setScalar(1.04); return p; });
  const arriere = (c) => (c.type === 'arrivee' ? V(-1.9, 0, 1.2) : V(0, 0, c.ilot ? -1.35 : -1.6));
  const poserCristaux = (liste) => accorder(cristaux, new Map(liste.map((c) => [`${c.id}|${c.couleur}`, c])), ({ id, couleur }) => { const k = cristalSauvegarde(true, couleur); k.groupe.userData.vif = true; k.groupe.scale.setScalar(0.82); k.groupe.position.copy(M.cases[id].local).add(arriere(M.cases[id])); return k; });

  /* --- pions --- */
  const P = []; let T = 0; let actif = 0;
  // Sur une case partagée, l'équipe qui joue se tient devant.
  const place = (id, k, n) => { const p = M.lieu(id); if (n > 1) { const devant = P[actif]?.pos === id ? P[actif].rang : 0; const a = Math.PI / 2 + ((k - devant) / n) * Math.PI * 2 - (n === 2 ? 0.7 : 0.25); const r = n > 4 ? 1.1 : n > 2 ? 0.92 : 0.62; p.x += Math.cos(a) * r; p.z += Math.sin(a) * r * 0.85; p.y -= n > 2 ? 0.05 : 0; } return p; };
  function equipes(liste) { // [{ perso, couleur, emoji, pos }] ; seuls les pions absents sont créés
    const par = {}; liste.forEach((e, i) => (par[e.pos] ||= []).push(i));
    liste.forEach((e, i) => {
      const cle = `${e.perso?.id}|${e.couleur}`; let q = P[i];
      if (!q || q.cle !== cle) { q?.h.groupe.removeFromParent(); const h = F.heros.get(cle) || heros(e.perso, e.couleur, e.emoji, R.camera, calme); F.heros.delete(cle); h.groupe.scale.setScalar(GRAND); R.scene.add(h.groupe); q = P[i] = { ...(q || { p: null, marche: null }), cle, h }; }
      q.h.porter?.(e.equipement); // ses pièces portées (rien ne change si l'équipement est le même)
      if (!M.cases[e.pos]) return; const k = par[e.pos].indexOf(i); const n = par[e.pos].length; const saut = q.pos !== undefined && q.pos !== e.pos; q.pos = e.pos; q.rang = k; q.nb = n;
      if (!q.p) q.p = place(e.pos, k, n); else if (saut && !q.marche) { q.eclipse = 0; } // déplacé sans marcher (téléportation, échange) : il disparaît et réapparaît
    });
    while (P.length > liste.length) P.pop().h.groupe.removeFromParent();
  }
  function deplacer(i, ids, recul, fini) { // le pion saute de case en case, puis `fini` est appelé une seule fois
    const q = P[i]; const L2 = ids.filter((id) => M.cases[id]); let rendu = false; const rendre = () => { if (rendu || ferme) return; rendu = true; clearTimeout(garde); if (q) { q.marche = null; q.h.groupe.userData.marche = 0; } fini(); };
    const pas = Math.min(0.36, 2.4 / Math.max(1, L2.length - 1)); const garde = setTimeout(rendre, 4500 + pas * 3000 * L2.length); // onglet caché : la partie continue quand même
    if (!q || L2.length < 2) { rendre(); return () => clearTimeout(garde); }
    q.eclipse = undefined; q.p.copy(M.lieu(L2[0])); q.h.groupe.userData.marche = 1; q.marche = { ids: L2, k: 0, t: 0, pas, recul, rendre, de: q.p.clone() }; if (i === actif) { libre = 0; if (tenue <= 0) { vitesse = 3.2; but.d = PRES * format(); but.el = 34; but.az = regard(L2.at(-1)); } }
    return () => { rendu = true; clearTimeout(garde); if (q.marche?.rendre === rendre) { q.marche = null; q.h.groupe.userData.marche = 0; } };
  }
  function animerPions(dt) {
    P.forEach((q, i) => {
      if (!q.p) return; const g = q.h.groupe; const w = q.marche;
      if (w && w.k === 0 && w.t === 0 && effets?.retient(i)) { g.userData.marche = 0; g.position.copy(q.p); q.h.maj(T, dt); return; } // frappé : il ne recule qu'après le coup
      if (w) {
        g.userData.marche = 1; w.t += dt; const dernier = w.k === w.ids.length - 2; const a = w.de; const b = dernier && w.ids.at(-1) === q.pos ? place(q.pos, q.rang, q.nb) : M.lieu(w.ids[w.k + 1]); const e = a.distanceTo(b); const duree = w.pas * borne(e / 7.5, 0.85, 1.7); const k = borne(w.t / duree);
        q.p.lerpVectors(a, b, k); q.p.y += Math.sin(k * Math.PI) * (calme ? borne(e * 0.05, 0.12, 0.6) : borne(e * 0.16, 0.35, 2.2)); const cap = Math.atan2(b.x - a.x, b.z - a.z) + (w.recul ? Math.PI : 0); g.userData.cap = cap;
        g.rotation.y += Math.atan2(Math.sin(cap - g.rotation.y), Math.cos(cap - g.rotation.y)) * Math.min(1, dt * 14); if (i === actif && !libre) but.c.lerp(q.p, Math.min(1, dt * 9));
        if (k >= 1) { w.k += 1; w.t = 0; w.de = b.clone(); if (w.k >= w.ids.length - 1) { if (w.ids.at(-1) !== q.pos) q.eclipse = 0; if (i === actif && !libre) suivre(q.pos, 2); w.rendre(); } }
      } else if (q.eclipse !== undefined) {
        q.eclipse += dt * 2.6; if (q.eclipse > 0.5 && !q.vu) { q.vu = true; q.p.copy(place(q.pos, q.rang, q.nb)); } g.scale.setScalar(GRAND * Math.max(0.02, Math.abs(Math.cos(Math.min(1, q.eclipse) * Math.PI)))); if (q.eclipse >= 1) { q.eclipse = undefined; q.vu = false; g.scale.setScalar(GRAND); }
      } else { const b = place(q.pos, q.rang, q.nb); q.p.x += (b.x - q.p.x) * Math.min(1, dt * 8); q.p.z += (b.z - q.p.z) * Math.min(1, dt * 8); q.p.y = b.y; }
      g.position.copy(q.p); q.h.maj(T, dt);
    });
    R.bouge = P.some((q) => q.marche || q.eclipse !== undefined);
  }
  /* halo de l'équipe qui joue */
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.68, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); halo.renderOrder = 7; R.scene.add(halo);
  function animerHalo() { const q = P[actif]; halo.visible = !!q?.p; if (!q?.p) return; const bat = calme ? 0 : Math.sin(T * 4); const s = 1 + 0.12 * bat; halo.position.copy(q.p); halo.position.y += 0.03; if (q.marche) halo.visible = false; halo.scale.set(s, 1, s); halo.material.color.set(q.cle.split('|')[1]).multiplyScalar(1.7); halo.material.opacity = (calme ? 0.8 : 0.55) + 0.35 * bat; }

  /* --- repères HTML : ils suivent les pions, les cases et les îles à l'écran --- */
  let reperes = [];
  const ancrer = (racine) => { reperes = racine ? [...racine.querySelectorAll('[data-ancre]')].map((e) => { const [g, ...r] = e.dataset.ancre.split(':'); return { e, g, id: r.join(':') }; }) : []; placerReperes(); };
  /* Garde une étiquette entière et hors des pièces du tableau de bord (médaillons à gauche, traversée en haut,
     objets, ceinture et dé en bas) : l, v = demi-tailles, b = remontée quand l'étiquette est posée au-dessus de son point */
  function degager(x, y, l, v, b) {
    const k = borne(L / 1600, 0.72, 1.15); const X = borne(x, l + 96 * k, L - l); const g = X - l < 400 * k;
    const haut = g ? 212 * k : 128; const bas = X + l > L - 215 * k ? 235 * k : g ? 170 * k : 100 * k;
    return [X, borne(y - b, haut + v, H - bas - v) + b];
  }
  const pp = V();
  function placerReperes() {
    const px = H / (2 * TAN); R.camera.updateMatrixWorld();
    for (const { e, g, id } of reperes) {
      let h = 0; if (g === 'pion') { const q = P[Number(id)]; if (!q?.p) continue; pp.copy(q.p); h = q.h.haut * GRAND; } else if (g === 'ile') { const c = M.continents.find((o) => o.info.cle === id); if (!c) continue; pp.copy(c.centre); { const e = 10 + cam.d * 0.03; pp.y += c.info.cote > 0 ? -e : e; } pp.z += c.info.cote > 0 ? 6 : 0; } else { if (!M.cases[id]) continue; pp.copy(M.lieu(id)); const c = M.cases[id]; if (g === 'cristal') { pp.add(arriere(c)); pp.y += 1.95; } else pp.y += g === 'piege' ? 1.15 : 1.75; }
      const d = R.camera.position.distanceTo(pp); if (h) pp.y += h / 2; const [x, y, z] = ecran(pp); const dehors = z > 1 || x < -60 || y < -60 || x > L + 60 || y > H + 60;
      if (g === 'pion') { const t = Math.max(14, (h * px) / d); e.style.width = `${t * 0.7}px`; e.style.height = `${t}px`; e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; continue; }
      let X = x; let Y = y; const garde = g === 'choix' || g === 'ile'; // ces étiquettes restent entières dans le cadre
      if (garde && !(z > 1)) { const l = e.offsetWidth / 2 + 8; const v = e.offsetHeight / 2 + 8; if (g === 'choix' || !dehors) [X, Y] = degager(x, y, l, v, g === 'ile' ? 0 : v - 8); }
      const cache = g === 'ile' ? cam.d < 105 || dehors : z > 1 || (dehors && !garde) || (g === 'piege' && cam.d > 150);
      e.style.opacity = cache ? 0 : 1; e.style.visibility = cache ? 'hidden' : 'visible'; e.style.transform = `translate(${X}px,${Y}px) translate(-50%,${g === 'ile' ? '-50%' : '-100%'})`;
    }
  }

  /* --- boucle --- */
  let prec = 0; let vus = 0; let duree = 0; let lents = 0; let essai = null; let fige = false; let prevenu = false; let manuel = false;
  // Les menus sont des lieux : ils se peignent à la place du plateau, dans le même rendu.
  const theatre = creerTheatre(R, { hote: hoteMenus, L: () => L, H: () => H, traduire, langue }); nettoyages.push(() => theatre.fermer());
  // Les fenêtres de tour posent leurs objets par-dessus, plateau ou menu.
  const { instants } = F;
  effets = creerEffets({ R, M, cam, pions: P, calme, GRAND, aspect, regarder, cadrerMeteo, relacher, couvert: () => theatre.actif, arrivee: (i) => (P[i] && M.cases[P[i].pos] ? place(P[i].pos, P[i].rang, P[i].nb) : null) }); nettoyages.push(() => effets.fermer());
  function image(dt) {
    instants.image(dt);
    // Un menu est ouvert : le plateau n'est plus peint, mais les pions finissent leur trajet (les règles l'attendent)
    if (theatre.actif) { effets.couper(); animerPions(dt); theatre.image(dt); return; }
    T += dt; for (const x of pieges.values()) x.maj?.(T, dt); for (const x of cristaux.values()) x.maj?.(T, dt);
    if (tenue > 0) { tenue -= dt; if (suivi >= 0 && P[suivi]?.p) { but.c.copy(P[suivi].p); but.c.y += 0.8; } if (tenue <= 0) { tenue = 1e-6; relacher(); } }
    placer(dt); effets.camera(dt); M.maj(T, dt); effets.iles(); animerPions(dt); effets.maj(dt); animerHalo(); animerAnneaux(); A.maj(T, dt, cam.d); R.peindre(dt); placerReperes();
  }
  function mesurerLenteur(ms) { // allégé : on calcule un peu moins finement si cela aide ; beau : on prévient une seule fois
    if (!leger) { if (lents > 48 && !prevenu) { prevenu = true; surLenteur(); } return; } if (fige) return;
    if (essai) { if (ms > essai * 0.94) { finesse = Math.min(1, finesse / 0.82); fige = true; taille(); } essai = null; return; } if (ms > 36 && finesse > 0.6) { essai = ms; finesse *= 0.82; taille(); }
  }
  function boucle(t) {
    if (ferme) return; suivante = requestAnimationFrame(boucle); if (manuel) { prec = t; return; } const d = t - prec; prec = t;
    if (d > 0 && d < 400) { vus += 1; duree += d; if (d > 45) lents += 1; if (vus >= 60 && theatre.actif) { vus = duree = lents = 0; } else if (vus >= 60) { mesurerLenteur(duree / vus); vus = duree = lents = 0; } } image(Math.min(0.05, d / 1000 || 0));
  }

  const S = {
    theatre, instants, effets,
    equipes, deplacer, ancrer, poserPieges, poserCristaux, ensemble: (v) => { reprendre(); ensemble(v); }, approcher, fermer,
    suivre(id, v) { if (tenue > 0) { apres = () => { libre = 0; suivre(id, v); }; return; } libre = 0; suivre(id, v); }, cadrerSur(ids, iles) { if (tenue > 0) { apres = () => { libre = 0; cadrerSur(ids, iles); }; return; } libre = 0; cadrerSur(ids, iles); },
    activer(i) { actif = i; },
    contempler(k, v) { libre = 0; contempler(k, v); }, get vues() { return vues().length; },
    /** k : part de l'écran cachée à droite (0 à 1) ; le sujet se recentre dans ce qui reste. */
    decaler(k) { decBut = k; },
    designer(ids, g) { cibles = ids; genre = g; survol = null; },
    /** Première image, puis l'approche vers l'équipe qui joue. */
    async demarrer(id) {
      if (promenade) contempler(-1); else ensemble(9); Object.assign(cam, promenade ? { d: but.d * 1.7, az: but.az - 38, el: but.el + 14 } : { d: but.d, az: but.az, el: but.el }); cam.c.copy(but.c); placer(0.016);
      F.cuire(() => R.rendu.compile(R.scene, R.camera)); await R.prets(); if (ferme) return false; // pions compris
      image(0.016); image(0.016); suivante = requestAnimationFrame(boucle); if (promenade) contempler(-1, 0.9); else suivre(id, 1.1); return true;
    },
    /** Pour les essais automatiques. */
    essai: { R, M, A, cam, but, P, image, saute(n = 4) { Object.assign(cam, { d: but.d, az: but.az, el: but.el }); cam.c.copy(but.c); manuel = true; for (let i = 0; i < n; i++) image(0.03); }, libre() { manuel = false; } },
  };
  return S;
}
