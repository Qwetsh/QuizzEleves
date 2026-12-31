/* L'INVENTAIRE : un bivouac de nuit au bord d'une île. Le personnage de l'équipe porte vraiment l'équipement ; la besace ouverte garde douze poches cousues.
   Glisser : sac → héros équipe (ou utilise), héros → sac retire, poche → poche déplace, parchemin gravé → pièce portée l'enchante. Toucher : l'objet monte et sa feuille s'ouvre.
   Données et gestes : E.jeu, préparé par Inventaire3D.jsx. Une case se désigne par { i } (poche) ou { place } (pièce portée).
   Quatre places sur le héros, de haut en bas : coiffe (head), accessoire au cou, sur la poitrine ou à la ceinture (feet, clé historique ; en volume par inventaire/vetements.js), armure (body), bottes aux pieds (boots, chaussées en volume par inventaire/bottes.js).
   Coiffe et armure se portent en volume : pièce sculptée à la main (inventaire/tenues.js) ou modèle du catalogue 3D (inventaire/vetements.js), sinon en plaque à leur image. */
import { THREE, borne } from '../socle/index.js';
import { ITEMS } from '../../data/items';
import { heros } from './inventaire/heros.js'; import { TENUES, COIFFES } from './inventaire/tenues.js'; import { EN3D, piece3d, accessoire, accroche } from './inventaire/vetements.js';
import { ambiance } from './inventaire/matieres.js'; import { lieu, DALLE } from './inventaire/lieu.js'; import { creerSac, creerBourse } from './inventaire/sac.js';
import { creerMagie, creerPieces, creerAmulette, couleurDe, halo, filet, lien } from './inventaire/magie.js';
import { texture } from './visuels.js'; import { creerPlaque } from './inventaire/plaque.js'; import { ecrireFeuille, sorte } from './inventaire/feuille.js';
import './inventaire.css';

// Ordre de haut en bas sur le héros (navigation au clavier, étiquettes) : ce n'est pas l'ordre de SLOT_KEYS.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PLACES = ['head', 'feet', 'body', 'boots'];
/* Case portée vide : une vieille sauvegarde (3 emplacements) ou un jeu qui ne connaît pas encore une place n'a rien à y montrer. */
const VIDE = { itemKey: null, item: null, n: 0, enchants: [], prix: 0 };
const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; };
const cle = q => q.place ? `equip:${q.place}` : `bag:${q.i}`, meme = (a, b) => !!a && !!b && a.i === b.i && a.place === b.place;
/* Le volume porté suit l'icône de l'objet. La pièce sculptée à la main a été tirée de l'image d'origine du jeu : on la porte tant que l'objet la garde
   (les deux casques « pe » n'existent qu'en ligne). Avec l'icône du catalogue 3D (obj3d-<clé>) ou une autre image, on porte le modèle du catalogue s'il existe, sinon la plaque. */
const sculpte = k => !!(TENUES[k] || COIFFES[k]) && !String(ITEMS[k]?.img).startsWith('obj3d-') && (/^pe/.test(k) || ITEMS[k]?.img === k);
const volume = (p, k) => !k ? null : sculpte(k) ? k : piece3d(p, k) ? EN3D + k : null, cleDe = c => typeof c === 'string' ? c : c?.key;
/* Accessoire qui pend au cou (amulette, médaillon, talisman, collier…) : chaîne et image détourée. Les autres (livre, loupe, sacoche, compas, anneau…) se posent en plaque sur la poitrine.
   Le catalogue ne dit pas la forme de l'objet : son nom ou son icône la trahit. */
const PENDU = /amulet|pendenti|pendant|m[ée]daill|medal|talisman|collier|necklace|locket|chapelet|rosaire|rosary/i, PENDUS = ['📿', '🧿', '💠', '🪬', '🏅', '🎖️'];
const pendentif = k => { const o = ITEMS[k]; return o?.slot === 'feet' && (PENDU.test(`${o.name || ''} ${o.name_en || ''}`) || PENDUS.includes(o.icon)); };

export default { id: 'inventaire', nom: 'm3d.inventaire.nom', vue: { cible: [0, 1.95, 0], dist: 10, az: 0, el: 7, fov: 30 }, lumiere: { cle: ['#ffae70', .42], contre: ['#8fb0ff', 2.8], hemi: ['#5f62e8', '#33204a', .3], lampes: [['#ff7a2c', 9, 13], ['#ffb050', 6.5, 8, .1, 3.2, 1.1], ['#ffb878', 3.6, 7.5, 2.4, 3.6, 3], ['#ffd27a', 0, 8, -1.6, 2.4, 1.8]], brume: ['#1c1046', 16, 70] },
  *construire(E) {
    const { scene, dom, T } = E, haut = () => E.l / E.h < .95, recul = () => Math.max(1, E.l / E.h / .48); // en hauteur, l’image garde sa largeur : une tablette recule pour montrer tout le sac
    const vueDe = () => haut() ? { cible: [-1.95, .8, .6], dist: 5.75 * recul(), az: 0, el: 25 } : { cible: [0, 1.95, 0], dist: E.l / E.h < 1.6 ? 10.7 : 10 * Math.max(1, 1.777 / (E.l / E.h)), az: 0, el: 7 };
    yield; const bois = lieu(E); yield; const sac = creerSac(); yield; const bourse = creerBourse(), B = sac.groupe, H = new THREE.Group(); scene.add(H, B, bourse); scene.environment = ambiance(); scene.environmentIntensity = .24; E.cle.position.set(-6, 8, 9); scene.traverse(o => { if (o.isInstancedMesh || ['feuille', 'velours', 'mousse', 'ecorce'].includes(o.name)) o.userData.menu = true; }); B.traverse(o => { if (o.name === 'metal') o.userData.menu = true; }); H.position.set(...DALLE);
    /* --- un héros par équipe, fabriqué une fois : à l'avance pour toutes les équipes, ou derrière le rideau pour celle qui ouvre. L'amulette, les plaques et les lueurs tiennent à deux attaches qui passent d'un héros à l'autre. --- */
    const troupe = new Map(), attache = { tete: new THREE.Group(), torse: new THREE.Group(), bassin: new THREE.Group(), pieds: new THREE.Group() }, couleurDeQui = q => q.color || '#d9a441', cleHeros = q => `${q.character}|${couleurDeQui(q)}`; let h = null;
    function* fabrique(q) { const k = cleHeros(q), n = yield* heros(q.character, couleurDeQui(q)); troupe.set(k, n); H.add(n.groupe); yield; const eq = q.equipment || {}; n.chausser(cleDe(eq.boots)); yield; n.porter({ head: volume('head', cleDe(eq.head)), body: volume('body', cleDe(eq.body)) }); /* ses pièces du catalogue se sculptent ici, derrière le rideau */ if (troupe.size > 8) for (const [a, b] of troupe) if (b !== h && b !== n) { troupe.delete(a); b.groupe.removeFromParent(); b.liberer?.(); break; } return n; }
    function incarner(q) { const k = cleHeros(q); if (!troupe.has(k)) for (const f = fabrique(q); !f.next().done;); const n = troupe.get(k); if (n !== h) { h?.regarder(null); h = n; h.os.tete.add(attache.tete); h.os.torse.add(attache.torse); h.os.bassin.add(attache.bassin); h.os.racine.add(attache.pieds); attache.tete.position.y = h.coiffeY || 0; } for (const o of troupe.values()) o.groupe.visible = o === h; h.teindre(couleurDeQui(q)); }
    for (const a of Object.values(attache)) a.userData.horsCorps = true; // ce qui y pend n'est pas le corps (bord du corps, vetements.js)
    for (let q; q = E.equipes?.find(q => !troupe.has(cleHeros(q)));) { yield* fabrique(q); yield; }
    const aura = new THREE.Group(); aura.position.copy(H.position); scene.add(aura); const magie = creerMagie(aura), pluie = creerPieces(scene), am = creerAmulette(E, attache.torse), plaques = { head: creerPlaque(E, attache.tete, 'head'), body: creerPlaque(E, attache.torse, 'body'), boots: creerPlaque(E, attache.pieds, 'boots') };
    /* --- accroches du corps : coiffe et accessoire à la tête et au torse, bottes à la racine (elles sautent avec le héros) --- */
    const proxy = (p, x, y, z, l, b, e) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, b, e)); m.position.set(x, y, z); m.visible = false; p.add(m); return m; }, boites = { head: proxy(H, 0, 2.86, .05, 1.0, .8, .5), feet: proxy(H, 0, 1.96, .15, .62, .46, .4), body: proxy(H, 0, 1.44, .05, .82, .54, .4), boots: proxy(H, .05, .4, .2, .95, .8, .5) }, halos = { head: halo(1.75), feet: halo(.95), body: halo(1.5), boots: halo(1.35) }, filets = {}, liens = {}, etq = {}, bouts = {}, L0 = { head: [0, .5, 0], feet: [0, .28, .36], body: [0, .1, .1], boots: [.05, .3, .3] };
    const OS = { head: attache.tete, boots: attache.pieds }, F0 = { head: [0, .78, 0], body: [0, -.08, 0], feet: [0, .17, .36], boots: [.05, .22, .06] };
    for (const p of PLACES) { const os = OS[p] || attache.torse; halos[p].position.set(...L0[p]); os.add(halos[p]); const f = filets[p] = filet(p); f.position.set(...F0[p]); os.add(f); scene.add(liens[p] = lien()); bouts[p] = V(); etq[p] = el('div', 'porte'); etq[p].append(el('p')); E.ancre(bouts[p], etq[p]); }
    /* --- objets dans les poches --- */
    const vues = sac.places.map((pl, i) => { const g = new THREE.Group(), m = E.image('parcheminVierge', 1); g.add(m); pl.add(g); m.visible = false; const t = el('b', 'pile'), ancre = E.ancre(sac.poches[i], t), rune = halo(1.15, '#3fe8cf'); rune.position.z = -.04; rune.material.depthTest = true; g.add(rune); return { g, m, t, ancre, rune, lev: 0, but: 0, choc: 0, cache: false, cle: null, ph: i * 1.7 }; }), nom = el('span', 'nom'), suit = new THREE.Object3D(); B.add(suit); E.ancre(suit, nom, { dy: -10 });
    const prix = el('div', 'or-bourse'), nb = el('span', 'prix', '0'), hb = new THREE.Object3D(); prix.append(nb); hb.position.set(0, 1.14, 0); bourse.add(hb); E.ancre(hb, prix, { dy: 0 });
    /* --- état --- */
    const lire = q => E.jeu.lireCase(cle(q)), porte = p => lire({ place: p }) || VIDE, nomDe = c => E.jeu.nomDe(c.item);
    let choisi = null, deplace = null, survole = null, main = null, occupe = false, jeton = 0, orVu = 0, orBut = 0, equipe = null, marque = null;
    const F = el('section', 'parchemin feuille'); F.setAttribute('aria-live', 'polite'); dom.append(F);
    const bilan = () => { const q = E.jeu.team; return q && JSON.stringify([E.jeu.teamIdx, q.money, q.bag, q.equipment, q.knownIngredients]); };
    const dire = (t, v, ton) => E.dire(T(t, v), ton), refuser = ([t, v]) => { h.geste('non'); dire(t, v, 'non'); };
    /* --- feuille de l'objet choisi --- */
    const fermer = foc => { if (choisi) { if (haut()) E.vue(vueDe(), 6); const z = choisi.z; choisi = null; F.classList.remove('ouverte'); dom.classList.remove('lit'); if (foc) z?.focus({ preventScroll: true }); } deplace = null; eclaire(); };
    function ouvrirFeuille(q, z, clavier) {
      choisi = { ...q, z, cle: lire(q).itemKey }; deplace = null;
      ecrireFeuille(E, F, q, clavier, { retirer: () => oter(q.place), equiper: () => mettre(q.i), enchanter: p => enchanter(q.i, p), utiliser: () => utiliser(q.i), vendre: () => ceder(q), aller: a => { fermer(); E.jeu.aller(a); }, deplacer: () => { deplace = q.i; choisi = null; F.classList.remove('ouverte'); dom.classList.remove('lit'); eclaire(); zones[q.i].focus(); dire('m3d.inventaire.choisirPoche'); } });
      F.classList.remove('ouverte'); void F.offsetWidth; F.classList.add('ouverte'); dom.classList.add('lit'); montre(null); eclaire(); if (haut() && q.i != null) E.vue({ ...vueDe(), cible: [-1.95, .8 - 5.85 * Math.max(.2, 520 / E.h - .08) * recul(), .6] }, 6); if (q.place) h.regarder(null); if (clavier) F.querySelector('button').focus({ preventScroll: true });
    }
    /* --- lumières des emplacements --- */
    const convient = (m, p) => { const s = sorte(m.c); return m.place ? false : s === 'piece' ? m.c.item.slot === p : s === 'grave' ? E.jeu.peutEnchanter(m.i, p) : s !== 'vierge' && p === 'body'; };
    function eclaire() { const cib = main?.cible; for (let i = 0; i < 12; i++) { const plein = !!vues[i].cle; let k = 0; if (main) k = cib?.i === i ? 1.25 : i === main.i ? .15 : plein ? .3 : .55; else if (deplace != null) k = i === deplace ? 1.2 : .45; else if (choisi?.i === i) k = 1; else if (survole?.i === i && plein) k = .55; sac.allume(i, k, i === cib?.i || choisi?.i === i ? '#ffe2a0' : '#ffb347'); vues[i].but = choisi?.i === i ? 1 : survole?.i === i && !main || deplace === i ? .34 : 0; vues[i].t.classList.toggle('cache', choisi?.i === i + 4); } for (const p of PLACES) halos[p].userData.but = main && convient(main, p) ? cib?.place ? 1.35 : .75 : !main && (survole?.place === p || choisi?.place === p) ? .55 : 0; }
    function montre(i) { const c = i == null ? null : lire({ i }), o = c?.item; nom.classList.toggle('vu', !!o && !main && !choisi); if (o) { nom.textContent = nomDe(c); nom.dataset.rarete = o.rarity; suit.position.copy(sac.places[i].position); suit.position.y += .56; suit.position.z += .3; } }
    /* --- vols --- */
    const lieuDe = q => { const v = V(); if (q.place) return halos[q.place].getWorldPosition(v), v.z += .35, v; return sac.places[q.i].getWorldPosition(v); }, devant = q => lieuDe(q).add(q.place ? V(0, .1, .3) : V(0, .4, .8));
    const volants = new Set(), prendreImage = k => { const m = E.image(k, 1); m.renderOrder = 8; scene.add(m); volants.add(m); return m; }, jeter = m => { if (!volants.delete(m)) return; scene.remove(m); m.geometry.dispose(); m.material.dispose(); };
    async function vole(m, a, b, { duree = .5, t0 = 1, t1 = 1, arc = .7, tour = 0 } = {}) { if (typeof m === 'string') m = prendreImage(m); a = a.clone(); m.material.depthTest = true; await E.anime(duree, k => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(Math.PI * k) * arc; m.position.z += Math.sin(Math.PI * k) * .7; m.scale.setScalar(Math.max(.001, t0 + (t1 - t0) * k)); m.rotation.set(0, tour * k * 6.283, Math.sin(k * 6.283) * .2); }); jeter(m); }
    const choc = i => E.anime(.45, k => { vues[i].choc = 1 - k; }, k => k);
    /* --- un geste : le jeu décide (en ligne, l'hôte répond après un aller-retour), puis la scène montre ---
       m : l'objet tenu en main, s'il a été glissé ; il attend la réponse là où on l'a lâché, ou retourne à sa case q. */
    const rendre = async (m, q) => { if (m) await vole(m, m.position, lieuDe(q), { duree: .22, t0: 1.1, arc: .05 }); };
    async function geste(q, m, faire, montrer) {
      if (occupe) { await rendre(m, q); peindre(); return; } fermer(); occupe = true; const mien = ++jeton, vrai = () => mien === jeton, avant = bilan(), fait = faire() !== false && await E.quand(() => bilan() !== avant); if (!vrai()) return;
      if (!fait) { refuser(['m3d.sansReponse']); await rendre(m, q); if (!vrai()) return; } else await montrer(vrai, m ? m.position.clone() : devant(q)); if (!vrai()) return; occupe = false; h.regarder(null); peindre(); if (fait && E.libre && !dom.contains(document.activeElement)) (q.place ? zp[q.place] : zones[q.i]).focus({ preventScroll: true });
    }
    const non = async (raison, m, q) => { fermer(); refuser(raison); await rendre(m, q); if (!main && !occupe) peindre(); };
    function mettre(i, m) {
      const c = lire({ i }), p = c.item.slot; if (!PLACES.includes(p)) return non(['m3d.sansReponse'], m, { i }); const v = porte(p), n = nomDe(c); return geste({ i }, m, () => E.jeu.equiper(i), async (vrai, a) => {
        const ou = lieuDe({ place: p }); habiller(p, null); vues[i].cache = true; h.regarder(ou);
        if (v.item) vole(v.itemKey, ou, lieuDe({ i }), { t0: 1.1 }).then(() => { if (vrai()) { vues[i].cache = false; poser(i, lire({ i })); choc(i); } }); await vole(m || c.itemKey, a, ou, { duree: m ? .26 : .5, t0: 1.25, t1: p === 'feet' ? .5 : 1, arc: m ? .1 : .6 }); if (!vrai()) return;
        habiller(p, c.itemKey); magie(E, couleurDe(c.itemKey), 1.0, 1); h.geste('joie'); dire('m3d.inventaire.estPorte', { nom: n }, 'oui'); if (v.item && !m) { await E.attends(.05); } });
    }
    function oter(p, j, m) {
      const c = porte(p), q = { place: p }; if (j != null && !E.jeu.peutDeplacer(cle(q), `bag:${j}`)) j = null; if (j == null) j = E.jeu.sac.findIndex(s => !s.item); if (j < 0) return non(['m3d.inventaire.sacPlein'], m, q); const d = lire({ i: j });
      return geste(q, m, () => E.jeu.deplacer(cle(q), `bag:${j}`), async (vrai, a) => { habiller(p, null); vues[j].cache = true; if (d.item) vole(d.itemKey, lieuDe({ i: j }), lieuDe(q), { duree: .42 }).then(() => vrai() && habiller(p, d.itemKey)); await vole(m || c.itemKey, a, lieuDe({ i: j }), { duree: m && !d.item ? .24 : .5, t0: 1.1, arc: m ? .1 : .6 }); if (vrai()) choc(j); });
    }
    function bouger(i, j, m) {
      const c = lire({ i }), d = lire({ i: j }); if (i === j) { fermer(); return rendre(m, { i }).then(() => { if (!occupe) peindre(); choc(i); }); }
      return geste({ i }, m, () => E.jeu.deplacer(`bag:${i}`, `bag:${j}`), async (vrai, a) => { vues[j].cache = vues[i].cache = true; if (d.item) vole(d.itemKey, lieuDe({ i: j }), lieuDe({ i }), { duree: .42 }).then(() => { if (vrai()) { vues[i].cache = false; poser(i, lire({ i })); choc(i); } }); await vole(m || c.itemKey, m ? a : lieuDe({ i }), lieuDe({ i: j }), { duree: m && !d.item ? .2 : .43, t0: m ? 1.15 : 1, arc: m ? .05 : .5 }); if (vrai()) choc(j); });
    }
    /* Utiliser : le héros prend l'objet, PUIS le jeu l'applique. Hors ligne, il referme aussitôt l'inventaire pour montrer l'effet sur le plateau. */
    async function utiliser(i, m) {
      const c = lire({ i }), q = { i }, raison = E.jeu.refusUsage(); if (raison) return non(raison, m, q); if (occupe) return rendre(m, q); fermer(); occupe = true; const mien = ++jeton, vrai = () => mien === jeton, cible = lieuDe({ place: 'head' }), a = m ? m.position : devant(q), mystere = E.jeu.inconnu(c), n = nomDe(c); vues[i].cache = c.n < 2;
      h.regarder(cible.clone().add(V(0, .2, 1.4))); await vole(m || c.itemKey, a, cible.add(V(.05, .15, .35)), { duree: m ? .3 : .5, t0: 1.2, t1: .85, tour: m ? 0 : 1 }); if (!vrai()) return;
      const avant = bilan(); h.geste('magie', 1.9); magie(E, couleurDe(c.itemKey), 1.9); E.jeu.utiliser(`bag:${i}`, c.itemKey); const fait = await E.quand(() => bilan() !== avant); if (!vrai()) return; if (!fait) refuser(['m3d.sansReponse']); else { const L = mystere && E.jeu.lignes(c); if (L?.length) E.dire(L.join(' · '), 'oui'); else dire('m3d.inventaire.estUtilise', { nom: n }, 'oui'); vues[i].cache = false; poser(i, lire(q)); await E.attends(1.1); if (!vrai()) return; } occupe = false; h.regarder(null); peindre();
    }
    function enchanter(i, p, m) {
      const c = lire({ i }), q = { i }, raison = E.jeu.refusEnchant(i, p); if (raison) return non(raison, m, q); const n = nomDe(porte(p));
      return geste(q, m, () => E.jeu.enchanter(i, p), async (vrai, a) => { vues[i].cache = true; await vole(m || c.itemKey, a, lieuDe({ place: p }), { duree: m ? .25 : .55, t0: 1.2, t1: .3 }); if (!vrai()) return; magie(E, new THREE.Color('#4ff0d6'), 1.4, 1); h.geste('joie'); dire('m3d.inventaire.estEnchante', { nom: n }, 'oui'); });
    }
    function ceder(q) {
      const c = lire(q), somme = c.prix; return geste(q, null, () => { E.jeu.vendre(cle(q), c.itemKey); }, async (vrai, a) => { const b = V(); hb.getWorldPosition(b); b.y += .75; b.z -= .4; if (q.place) habiller(q.place, null); else { vues[q.i].cache = c.n < 2; vues[q.i].choc = .6; } vole(c.itemKey, a, a.clone().add(V(0, .7, .3)), { duree: .35, t1: .05, arc: 0, tour: 1 }); if (somme) await pluie(E, a.clone().add(V(0, .4, 0)), b, somme); else await E.attends(.35); if (!vrai()) return;
        E.anime(.5, k => { const s = Math.sin(k * Math.PI * 3) * (1 - k) * .13; bourse.userData.sac.scale.set(1 + s, 1 - s, 1 + s); }, k => k); dire(somme > 1 ? 'm3d.inventaire.estVendu' : 'm3d.inventaire.estVenduUne', { n: somme }, 'oui'); });
    }
    /* --- glisser --- */
    const ray = new THREE.Raycaster(), plan = new THREE.Plane(), vise = V(), nd = new THREE.Vector2(), dir = V(); const sous = (x, y) => { const r = dom.getBoundingClientRect(); nd.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); ray.setFromCamera(nd, E.camera); E.camera.getWorldDirection(dir); const d = E.camera.position.distanceTo(lieuDe({ i: 5 })) - 1.25; plan.setFromNormalAndCoplanarPoint(dir, dir.clone().multiplyScalar(d).add(E.camera.position)); return ray.ray.intersectPlane(plan, vise) || vise; };
    function cibler(x, y) {
      const dans = (z, m) => { const r = z.getBoundingClientRect(); return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; }; for (let i = 0; i < 12; i++) if (dans(zones[i], 2)) return { i }; if (!PLACES.some(p => dans(zp[p], 46))) return null; const s = sorte(main.c); if (main.place) return null; if (s === 'piece') return PLACES.includes(main.c.item.slot) ? { place: main.c.item.slot } : null; if (s !== 'grave') return { place: 'body' };
      // Lâché pile sur un emplacement vide : on refuse, le parchemin ne doit pas partir sur une autre pièce
      const vide = PLACES.find(p => !porte(p).item && dans(zp[p], 0)); if (vide && !PLACES.some(p => porte(p).item && dans(zp[p], 0))) return { place: vide };
      let m = 1e9, q = null; for (const p of PLACES) { const r = zp[p].getBoundingClientRect(), d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2); if (porte(p).item && d < m) { m = d; q = p; } } return { place: q || 'body' };
    }
    function prendre(q, x, y) { const c = lire(q); if (!c?.item || occupe) return false; fermer(); const m = prendreImage(c.itemKey); m.position.copy(q.place ? lieuDe(q) : lieuDe(q).add(V(0, .1, .3))); m.renderOrder = 10; m.material.depthTest = false; main = { ...q, c, m, v: V(), cible: null }; if (q.place) habiller(q.place, null); else vues[q.i].cache = c.n < 2; sous(x, y); dom.classList.add('glisse'); montre(null); eclaire(); return true; }
    function lacher(annule) {
      const { c, m, i, place, cible } = main, q = place ? { place } : { i }; main = null; dom.classList.remove('glisse'); h.regarder(null); eclaire(); const la = lire(q); if (la.itemKey !== c.itemKey) { jeter(m); peindre(); return dire('m3d.inventaire.change', null, 'non'); }
      if (annule || !cible) return rendre(m, q).then(() => { if (!main && !occupe) peindre(); }); if (place) return oter(place, cible.i, m); if (cible.i != null) return bouger(i, cible.i, m);
      const s = sorte(c); return s === 'piece' ? mettre(i, m) : s === 'grave' ? enchanter(i, cible.place, m) : s === 'vierge' ? non(['m3d.inventaire.viergeAutel'], m, q) : utiliser(i, m);
    }
    let doigt = null, muet = false;
    const suivre = e => { if (!doigt || e.pointerId !== doigt.id) return; if (!main && Math.hypot(e.clientX - doigt.x, e.clientY - doigt.y) > 9) { doigt.bouge = true; if (!prendre(doigt.q, e.clientX, e.clientY)) doigt = null; } if (main) { sous(e.clientX, e.clientY); const c = cibler(e.clientX, e.clientY), k = c && (c.place || c.i), v = main.cible && (main.cible.place || main.cible.i); if (k !== v) { main.cible = c; eclaire(); } } };
    const fini = e => { if (!doigt || e.pointerId !== doigt.id) return; const b = doigt.bouge; doigt = null; if (main) lacher(e.type === 'pointercancel'); if (b) { muet = true; setTimeout(() => { muet = false; }, 0); } };
    E.ecoute(window, 'pointermove', suivre); E.ecoute(window, 'pointerup', fini); E.ecoute(window, 'pointercancel', fini);
    E.ecoute(window, 'pointerdown', e => { if (!dom.hidden && choisi && !F.contains(e.target) && !e.target.closest?.('.zone,.sortie')) fermer(); });
    E.ecoute(window, 'keydown', e => { if (!E.libre || e.key !== 'Escape' || !choisi && deplace == null && !main) return; e.preventDefault(); e.stopPropagation(); if (main) { doigt = null; lacher(true); } else fermer(true); }, true);
    /* --- zones : poches puis accroches --- */
    const touche = (q, z, e) => { if (muet || occupe) return; const clavier = e.detail === 0 && !e.pointerType; if (deplace != null && q.i != null) { const d = deplace; deplace = null; bouger(d, q.i); return; } if (!lire(q)?.item) { fermer(); if (q.place) dire('m3d.inventaire.glisserIci'); return; } if (choisi && meme(choisi, q)) { fermer(true); return; } ouvrirFeuille(q, z, clavier); };
    const poseZone = (o, q, marge, classe) => { const z = E.zone(o, { nom: '', marge, classe, clic: e => touche(q, z, e), survol: s => { if (doigt || main) return; survole = s ? q : meme(survole, q) ? null : survole; montre(s && q.i != null ? q.i : null); eclaire(); } }); z.addEventListener('pointerdown', e => { if (e.button) return; try { z.releasePointerCapture(e.pointerId); } catch { /* pas de capture */ } doigt = { q, id: e.pointerId, x: e.clientX, y: e.clientY }; }); z.addEventListener('dragstart', e => e.preventDefault()); return z; };
    const zones = sac.places.map((p, i) => poseZone(proxy(p, 0, -.06, .1, 1.0, .9, .1), { i }, 0)), zp = {}; for (const p of PLACES) zp[p] = poseZone(boites[p], { place: p }, 2, p === 'feet' ? 'cou' : '');
    /* flèches : les places du héros forment une colonne (4) à gauche des rangs de la besace (3) ; les bottes, sous l'armure, rejoignent le dernier rang */
    const RANG = zones.length / 4 - 1; dom.addEventListener('keydown', e => { const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!D) return; const i = zones.indexOf(e.target), j = PLACES.findIndex(p => zp[p] === e.target); if (i < 0 && j < 0) return; e.preventDefault(); if (j >= 0) { if (D[0] > 0) zones[Math.min(j, RANG) * 4].focus(); else if (D[1]) zp[PLACES[borne(j + D[1], 0, PLACES.length - 1)]].focus(); return; } const x = i % 4 + D[0], y = borne((i / 4 | 0) + D[1], 0, RANG); if (x < 0) zp[PLACES[y]].focus(); else zones[y * 4 + Math.min(3, x)].focus(); });
    /* --- mise à jour --- */
    const vetu = { head: null, body: null };
    /* une pièce sculptée ou du catalogue 3D se porte en volume ; les autres, par une plaque à leur image. Les bottes du catalogue 3D se chaussent (une sur chaque tibia) ; les autres, en plaque devant les pieds. */
    /* l'accessoire du catalogue 3D pend à la chaîne du cou (le collier s'y passe), s'épingle sur la poitrine ou pend à la ceinture, au bord du corps (armure comprise) ; ses lueurs le suivent.
       Sans modèle, son image : pendentif à la chaîne, sinon en plaque sur la poitrine. */
    let bijou = null, pendu = null, base = [0, 0, 1]; const bords = new WeakMap(), mesure = (ou, l, c) => { const m = bords.get(h) || new Map(); bords.set(h, m); if (!m.has(c)) m.set(c, accroche(h, ou, l)); return m.get(c); };
    const ranger = (os, c) => { for (const [o, d] of [[halos.feet, L0.feet], [filets.feet, F0.feet]]) { os.add(o); if (c) o.position.copy(c); else o.position.set(...d); } };
    function accrocher() {
      const k = bijou, a = accessoire(k); let ou = a?.ou, A = null; pendu?.removeFromParent(); pendu = null;
      if (ou === 'poitrine' || ou === 'ceinture') { A = mesure(ou, a.l, `${vetu.body}|${k}`); if (!A) ou = 'cou'; }
      if (!a || ou === 'cou' || ou === 'collier') { /* la chaîne se pose sur la poitrine, même bombée (scaphandre, cuirasse) */ const [y, z, s] = base, D = k && mesure('devant', 0, `${vetu.body}|devant`); am.groupe.position.set(0, y, Math.max(z, D ? D.p.z - .335 * s : z)); am.groupe.scale.setScalar(s);
        am.porter(k, a ? ou === 'cou' : pendentif(k), a?.objet, a?.lien); ranger(attache.torse); return; }
      am.porter(null); const os = attache[A.os]; pendu = a.objet; pendu.position.copy(A.p); pendu.rotation.set(0, A.ry, 0); os.add(pendu); os.updateMatrixWorld(true); ranger(os, os.worldToLocal(new THREE.Box3().setFromObject(pendu).getCenter(V())));
    }
    function habiller(p, k) { if (p === 'feet') { bijou = k; accrocher(); return; } if (p === 'boots') { plaques.boots.montrer(h.chausser(k) || !k ? null : k); return; } if (!(p in vetu)) return; vetu[p] = k; const v = { head: volume('head', vetu.head), body: volume('body', vetu.body) }; h.porter({ ...v, plaque: !!vetu.head && !v.head }); plaques[p].montrer(k && !v[p] ? k : null); base = !v.body && h.amulette || [0, 0, 1]; accrocher(); }
    function poser(i, c) {
      const v = vues[i], o = c.item, k = o ? c.itemKey : null, z = zones[i], grav = o ? E.jeu.gravures(c).length : 0; if (v.cle !== k) { v.cle = k; if (k) { v.m.material.map = texture(k); couleurDe(k); } } v.rune.userData.but = grav ? .5 : 0; v.t.textContent = !o ? '' : c.n > 1 ? '×' + c.n : grav ? '✦' + (grav > 1 ? grav : '') : ''; v.t.classList.toggle('grave', !!grav); sac.rarete(i, o ? (['rare', 'legendaire'].includes(o.rarity) ? o.rarity : 'commun') : null);
      z.setAttribute('aria-label', !o ? T('m3d.inventaire.pocheVide', { i: i + 1 }) : T(c.n > 1 ? 'm3d.inventaire.pocheN' : 'm3d.inventaire.poche', { i: i + 1, nom: nomDe(c), n: c.n })); z.classList.toggle('vide', !o);
    }
    function peindre() {
      const J = E.jeu; marque = bilan(); for (const v of vues) v.cache = false; J.sac.forEach(c => poser(c.i, c));
      for (const p of PLACES) { const c = porte(p), lieuNom = T(`m3d.case.${p}`), L = c.item ? J.gravures(c) : [], t = etq[p].firstChild; habiller(p, c.item ? c.itemKey : null); etq[p].classList.toggle('rien', !c.item); t.replaceChildren(c.item ? nomDe(c) : `${lieuNom} : ${T('m3d.inventaire.rien')}`); if (L.length === 1) t.append(el('em', 'court', `✦ ${T('m3d.inventaire.enchantement')}`)); if (L.length) t.append(el('em', L.length > 1 ? '' : 'long', L.length > 1 ? `✦ ${T('m3d.inventaire.enchantements', { n: L.length })}` : L[0])); filets[p].visible = !!L.length; zp[p].setAttribute('aria-label', T('m3d.inventaire.porte', { place: lieuNom, nom: c.item ? nomDe(c) : T('m3d.inventaire.rien') })); }
      orBut = J.team.money || 0; prix.setAttribute('aria-label', T('m3d.inventaire.or', { n: orBut })); if (choisi && lire(choisi)?.itemKey !== choisi.cle) fermer(); eclaire();
    }
    /* tout lâcher : l'équipe change ou l'on quitte ; ce qui était en vol n'a plus lieu d'être */
    function abandonner() { dom.querySelector('.annonce')?.classList.remove('passe'); jeton++; occupe = false; doigt = null; main = null; dom.classList.remove('glisse'); for (const m of [...volants]) jeter(m); h.regarder(null); fermer(); survole = null; montre(null); }
    function rafraichir(J) {
      const q = J.team; if (!q) return; const qui = JSON.stringify([J.teamIdx, q.name, q.color, q.character]); if (qui !== equipe) { equipe = qui; incarner(q); abandonner(); const c = couleurDeQui(q); bois.teindre(c); bourse.userData.teindre(c); sac.broder(q.name || ''); marque = null; orVu = q.money || 0; nb.textContent = orVu; } if (!occupe && !main && marque !== bilan()) peindre();
    }
    let format = null; function cadrer(vite) { const cote = `${E.l}x${E.h}`; if (format === cote) return; format = cote; const p = haut(); B.position.set(...(p ? [-1.95, .16, 6.15] : [2.17, .12, -.1])); B.rotation.set(p ? -.62 : -.24, p ? 0 : -.1, 0, 'YXZ'); B.scale.setScalar(p ? .67 : .92); bourse.position.set(...(p ? [-.38, .0, -.3] : [-.62, 0, 1.6])); H.rotation.y = p ? .05 : .2; for (const v of vues) { v.ancre.dx = p ? 20 : 44; v.ancre.dy = p ? -6 : -8; } for (const q of PLACES) { const d = p && q === 'head'; etq[q].classList.toggle('droite', d); bouts[q].set(DALLE[0] + (p ? d ? 1.0 : -.95 : -1.16), DALLE[1] + (p ? { head: 3.05, feet: 2.6, body: 1.36, boots: .44 } : { head: 2.9, feet: 2.18, body: 1.5, boots: .78 })[q], DALLE[2] + .35); } E.lampes[2].position.set(p ? -1.6 : 2.4, 3.6, p ? 8 : 3); { const l = bois.groupe.userData.lune; if (l) { l.userData.p ||= l.position.clone(); if (p) l.position.set(-1.95 - 4.6, -8, -46); else l.position.copy(l.userData.p); l.scale.setScalar(p ? .62 : 1); } const w = bois.groupe.userData.iles?.[0]?.groupe; if (w) { w.position.set(...(p ? [.6, -4.6, -36] : [-2.7, -1.5, -36])); w.scale.setScalar(p ? .72 : 1.35); } } H.updateMatrixWorld(true); E.vue(vueDe(), vite ? 60 : 4); }
    const a = V(), acc = V();
    return { rafraichir, fermer: abandonner,
      ouvrir() { format = null; cadrer(true); equipe = marque = null; for (const v of vues) { v.lev = v.choc = 0; } rafraichir(E.jeu); },
      maj(t, dt) {
        cadrer(); bois.maj(t, dt); if (main) h.regarder(main.m.position); h.maj(t, dt); sac.maj(dt); const k = 1 - Math.exp(-dt * 11);
        vues.forEach(v => { v.rune.maj(dt); v.rune.visible &&= !v.cache; v.lev += (v.but - v.lev) * k; const l = v.lev, c = Math.sin(v.choc * 9) * v.choc; v.m.visible = !!v.cle && !v.cache; v.g.position.set(0, .34 * l + .02 * l * Math.sin(t * 2.2 + v.ph), .72 * l); v.g.scale.set(1 + .36 * l + .16 * c, 1 + .36 * l - .16 * c, 1); v.g.rotation.set(0, .22 * l * Math.sin(t * 1.4 + v.ph), .035 * Math.sin(v.ph * 3) * (1 - l) + .05 * l * Math.sin(t * 1.9)); });
        if (main) { const m = main.m, n = Math.min(4, Math.ceil(dt / .012)), q = dt / n; for (let i = 0; i < n; i++) { acc.subVectors(vise, m.position).multiplyScalar(210).addScaledVector(main.v, -21); main.v.addScaledVector(acc, q); m.position.addScaledVector(main.v, q); } m.scale.setScalar(m.scale.x + (1.12 - m.scale.x) * k); m.rotation.z += (borne(-main.v.x * .07, -.6, .6) - m.rotation.z) * k; m.rotation.y += (borne(main.v.x * .09, -.8, .8) - m.rotation.y) * k; m.rotation.x += (borne(-main.v.y * .06, -.5, .5) - m.rotation.x) * k; }
        for (const p of PLACES) { halos[p].maj(dt); if (p === 'feet') filets[p].rotation.set(Math.PI / 2, 0, t * .6); else filets[p].rotation.y = t * .5; halos[p].getWorldPosition(a); a.x += (bouts[p].x < a.x ? -1 : 1) * { head: .36, feet: .12, body: .2, boots: .34 }[p]; liens[p].trace(a, bouts[p]); const u = liens[p].material.uniforms.k; u.value += ((choisi || etq[p].classList.contains('rien') ? .0 : .9) - u.value) * k; } am.q.rotation.z = .07 * Math.sin(t * 1.5); am.q.rotation.x = -.04;
        if (orVu !== orBut) { const d = orBut - orVu; orVu = Math.abs(d) < 1 ? orBut : orVu + Math.sign(d) * Math.max(dt * 26, Math.abs(d) * k * .5); if (Math.sign(orBut - orVu) !== Math.sign(d)) orVu = orBut; nb.textContent = Math.round(orVu); } } };
  } };
