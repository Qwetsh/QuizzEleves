/* LE LABORATOIRE D'ALCHIMIE : on glisse trois ingrédients dans la marmite, on tire le levier, la potion coule du serpentin ; le grimoire garde les recettes.
   Le jeu décide, la scène montre. E.jeu (préparé par Alchimie3D.jsx) tient le mélange, le sac et les recettes ; ici, `mel` ne contient que les ingrédients
   qui flottent, et `cases` les coupelles posées sur l'établi. Ingrédients et potions sont de vrais volumes (alchimie/modeles.js) ; un objet sans modèle montre son image. */
import { THREE, borne, fumee } from '../socle/index.js';
import { alcColor } from '../../logic/alchemyVisual';
import { V3, gerbe, soleil, lueur, glisser, zoneJuste, allege } from './commun/objets.js';
import { decor, etabli, coupelle } from './alchimie/labo.js'; import { marmite, serpentin, levier, HAUT, RAY } from './alchimie/chaudron.js'; import { grimoire, PL, PH } from './alchimie/grimoire.js';
import { bulle, repere, vueDe } from './alchimie/cadre.js'; import { modele, enCoupelle, preparer as modeler } from './alchimie/modeles.js';
import { file } from './theatre.js';
import './alchimie.css';

const TEINTE = { herbeSolaire: '#8fd02a', roseeMatin: '#5a78ff', champNuit: '#14d8b0', silexAncien: '#7a3fe0', pousseVive: '#b8ea3a', plumeCorbeau: '#4a4a78', sableDore: '#ffb51e', ecorceRunique: '#c9cfe8', baieEcarlate: '#f01f35', ailePapillon: '#86dcee', crinMetal: '#e8b56a', larmeLune: '#6a62a8', epineRonce: '#c046e0', cristalFoudre: '#1f8dff', cendreVolcan: '#ff7412', mielSauvage: '#ff9d0a', osDragon: '#f0dca0', vifArgent: '#d0dcf4', fleurAbysse: '#ff6f9e', coeurEtoile: '#22c4ff' };
const teinte = (cle) => TEINTE[cle] || alcColor(cle), CENDRE = '#6d6672', BLANC = new THREE.Color('#ffffff');
const ECLAT = { commun: '#b9b2a0', rare: '#4f97ff', legendaire: '#ffa52e' }, T20 = Math.tan(20 * Math.PI / 180);
const balise = (nom, classe, texte = '') => { const e = document.createElement(nom); e.className = classe; if (nom === 'button') e.type = 'button'; e.textContent = texte; return e; };
/* majuscule au début, et ni « ni : ne se séparent de leur mot en bout de ligne */
const phrase = (l) => (l[0].toUpperCase() + l.slice(1)).replace(/« /g, '«\u00a0').replace(/ ([»:;!?])/g, '\u00a0$1');
const jeter = (o) => { o.traverse(q => { if (!q.geometry || q.geometry.userData.commune) return; q.geometry.dispose(); if (q.material?.isMeshBasicMaterial) q.material.dispose(); }); }; // commune : forme partagée d'un modèle

export default { id: 'alchimie', nom: 'm3d.alchimie.nom', vue: { cible: [0, 1.95, 0], dist: 8.6, az: 0, el: 23, fov: 40 }, lumiere: { cle: ['#ffcf94', 2.1], contre: ['#9a7dff', 2.4], hemi: ['#8f7ad8', '#4a2a3a', .85], brume: ['#2a1650', 40, 160], lampes: [['#2be070', 9, 6, 0, .7, 1.8], ['#1d7f6d', 14, 7, 0, 3.1, -.3], ['#ffa24a', 24, 9, -4.0, 3.2, 2.5], ['#ffa24a', 22, 9, 4.6, 3.1, 2.3]] },
  *construire(E) { // chaque yield laisse le plateau respirer quand le lieu se prépare à l'avance
    const S = E.scene, { T, dom } = E; E.nuit({ haut: '#5b2bb4', bas: '#2a1163', etoiles: 1600 }); E.cle.position.set(-5, 9, 8); E.cle.target.position.set(0, 1, 0); E.contre.position.set(2, 6, -9);
    /* Une animation appartient à la visite en cours : si l'on quitte (jeton changé), elle ne touche plus à rien et la suite n'arrive jamais. */
    let jeton = 0; const suivre1 = (p, mien) => p.then(v => (mien === jeton ? v : new Promise(() => {})));
    const anime = (d, f, courbe) => { const mien = jeton; return suivre1(E.anime(d, v => { if (mien === jeton) f(v); }, courbe), mien); }, attends = (s) => anime(s, () => {}), quand = (f, max) => suivre1(E.quand(f, max), jeton);

    const D = yield* decor(E); yield; const M = marmite(E); yield; const X = serpentin(), L = levier(); yield; const B = grimoire({ T, anime }); yield; const eclab = gerbe(120), feux = gerbe(140, true), rais = soleil(5, '#ffdf9a'), halo = lueur(2.4, '#ffe2a0', 0);
    for (const o of [M, X, L, B]) allege(o.groupe, /verre|lisse|tissu/, /lumineux/); S.add(M.groupe, X.groupe, L.groupe, B.groupe, eclab, feux, rais, halo); S.add(yield* modeler(E.equipes));
    const suie = fumee(M.groupe, 0, HAUT + .1, 0, { couleur: '#a79fb0', taille: 2.6, monte: 3.4, n: 16, opacite: .5, vent: .2 }), voileSuie = suie.material.uniforms.o; voileSuie.value = 0; let fume = 0;
    const enseigne = E.texte(T('m3d.alchimie.distiller'), { haut: .29 }); enseigne.scale.setScalar(Math.min(1, 1.34 / enseigne.geometry.parameters.width)); enseigne.position.set(0, .2, .05); L.groupe.userData.pancarte.add(enseigne);
    let sombre = 0, etab = null, forme = '', taille = '', cases = [], mel = [], mode = 'marmite', occupe = false, cote = 0, R = null, vue = vueDe(E, 1), zonesG = [], potion = null, balance = 0, poserPotion = null, demande = null, marque = '', marqueLivre = '', essai = null;
    M.eclabousse = (x, z, r) => eclab.lance(V3(x, HAUT + .05, z - .3), M.melange, { n: 4, force: 1.5, vie: .5, taille: .05, rayon: r * .6 });

    /* ---------- textes ---------- */
    const guide = balise('p', 'guide'); guide.setAttribute('role', 'status'); const poutre = V3(0, 4.63, .9); E.ancre(poutre, guide);
    const resultat = balise('div', 'resultat parchemin'); resultat.hidden = true; const nav = balise('div', 'nav'), info = bulle(E);
    const boutons = { avant: balise('button', 'bouton sombre avant', T('m3d.alchimie.pageAvant')), filtre: balise('button', 'bouton sombre filtrer', T('m3d.alchimie.filtrer')), fin: balise('button', 'bouton fin', T('m3d.alchimie.fermerLivre')), apres: balise('button', 'bouton sombre apres', T('m3d.alchimie.pageApres')) }; nav.append(...Object.values(boutons));
    const tiroir = balise('div', 'tiroir'); tiroir.hidden = true; tiroir.setAttribute('role', 'group'); tiroir.setAttribute('aria-label', T('m3d.alchimie.filtreTitre')); dom.append(resultat, tiroir, nav);
    const distincts = () => E.jeu.ingredients.length;
    function dit() {
      const n = mel.filter(m => !m.sort).length; const cle = mode !== 'marmite' || occupe ? null : n === 3 ? 'pret' : distincts() < 3 ? 'pauvre' : n === 0 ? (E.haute ? 'choisis' : 'glisse') : n === 1 ? 'encoreDeux' : 'encoreUn';
      const mot = cle ? T(`m3d.alchimie.${cle}`) : ''; if (guide.textContent !== mot) guide.textContent = mot; guide.hidden = !mot; guide.classList.toggle('long', cle === 'pauvre');
    }
    const poseMode = (m) => { mode = m; dom.dataset.mode = m; info.cacher(); if (m !== 'grimoire') ouvrirTiroir(false); dit(); };

    /* ---------- places selon le format ---------- */
    function agencer() {
      const t = E.haute, n = Math.max(1, cases.length), cols = t ? (n > 6 ? 4 : 3) : n > 7 ? Math.ceil(n / 2) : 99, deux = !t && n > 7; // au-delà de 7 coupelles, l'établi gagne une marche
      const rangs = t ? Array.from({ length: Math.max(2, Math.ceil(n / cols)) }, (_, i) => ({ y: 1.0 - i * 1.02, z: 2.75 + i * .8, l: 9 })) : deux ? [{ y: 1.12, z: 2.3, l: 13 }, { y: .4, z: 3.35, l: 13 }] : [{ y: 1.12, z: 2.6, l: 13 }];
      rangs.haute = t; rangs.sobre = n > 5; const cle = [t, rangs.length, !t && rangs.sobre].join(), avant = vue; vue = vueDe(E, rangs.length, cols === 4 ? 2.8 : 2.35); if (avant.dist !== vue.dist && mode === 'marmite') E.vue({ ...vue }, 4); R = repere(E, vue); taille = `${E.l}x${E.h}`;
      const a = E.l / E.h, serre = borne(1.6 - a, 0, .3); D.poutre.position.y = t ? 1.5 : 0; poutre.y = t ? 6.12 : 4.63;
      if (cle !== forme) { forme = cle; if (etab) { S.remove(etab); etab.traverse(o => o.geometry?.dispose()); } etab = etabli(rangs); allege(etab, /verre|potion|lisse|gemme|feuille/); S.add(etab); }
      if (t) { X.groupe.position.set(1.32, 3.0, -3.0); X.groupe.scale.setScalar(.92); L.groupe.position.set(cols === 4 ? 2.28 : 1.72, 1.0, 2.1); L.groupe.scale.setScalar(.66); B.groupe.position.set(-1.28, 3.55, -1.5); B.groupe.rotation.set(-.62, .16, 0, 'YXZ'); B.groupe.scale.setScalar(.78); }
      else { X.groupe.position.set(3.75, 1.05, -.75); X.groupe.scale.setScalar(1); L.groupe.position.set(deux ? 3.75 : 3.33, 1.12, deux ? 2.1 : 2.35); L.groupe.scale.setScalar(.85); B.groupe.position.set(-3.55 + serre, 2.02, .75); B.groupe.rotation.set(-.76, .3, 0, 'YXZ'); B.groupe.scale.setScalar(1 - .4 * serre); }
      if (cle !== agencer.tuyau) { agencer.tuyau = cle; X.relie(t ? [[.7, HAUT - .25, -.7], [.95, HAUT + .5, -.8], [1.1, HAUT + 2.2, -1.5], [1.0, HAUT + 3.35, -2.5]] : [[1.0, HAUT - .25, -.45], [1.25, HAUT + .35, -.5], [1.75, HAUT + 1.25, -.7], [2.55, HAUT + 1.62, -.85]]); } B.groupe.updateMatrixWorld(true);
      const par = t || deux ? cols : n, e = t ? (cols === 4 ? .95 : 1.16) : deux ? 1.06 : n > 5 ? 5.05 / (n - 1) : 1.12;
      cases.forEach((c, i) => {
        const r = t || deux ? Math.floor(i / cols) : 0, k = i - r * par, m = Math.min(par, n - r * par), dx = t ? (r ? 0 : m === 3 ? -.33 : m === 4 ? -.2 : 0) : deux ? (r ? .1 : -.35) : n > 5 ? -.46 : -.22;
        c.g.position.set((k - (m - 1) / 2) * e * (t && dx && m === 3 ? .88 : 1) + dx, rangs[r].y, rangs[r].z + .08); c.g.scale.setScalar(t ? (cols === 4 ? .85 : 1) : deux ? .84 : n > 5 ? .9 : 1); c.etiq.el.classList.toggle('serre', deux || (!t && n > 6) || (t && cols === 4));
      });
    }

    /* ---------- coupelles d'ingrédients ---------- */
    /* Un ingrédient : son volume posé dans la coupelle, ou son image dressée. userData : y = hauteur de son centre au-dessus de l'établi, plat = image (à incliner vers la caméra) */
    const ingredient = cle => { const o = enCoupelle(cle) || E.image(cle, 1.08); if (!o.userData.corps) { o.userData.plat = true; o.userData.y = .6; } return o; };
    const pose = c => c.g.position.clone().add(V3(0, c.im.userData.y * c.g.scale.x, 0));
    const socles = {}, socle = (rarete) => (socles[rarete] ||= coupelle(rarete)).clone(); // une forme par rareté, partagée
    function oter(c) { c.zone.retirer(); c.etiq.retirer(); c.nb.retirer(); S.remove(c.g); jeter(c.im); c.hit?.geometry.dispose(); if (c.tenu) { S.remove(c.tenu); jeter(c.tenu); c.tenu = null; } }
    function garnir() {
      const ici = cases.find(c => c.zone === document.activeElement)?.pos; info.cacher(); M.vise = false; for (const c of cases) oter(c);
      cases = E.jeu.ingredients.map(({ pos, cle, n }) => { const g = new THREE.Group(), im = ingredient(cle); im.position.y = im.userData.y; if (im.userData.plat) im.rotation.x = -.16; g.add(socle(E.jeu.rarete(cle)), im); S.add(g); return { pos, cle, n, g, im, haut: 0, vise: 0, nom: E.jeu.nomDe(cle) }; });
      for (const c of cases) {
        c.etiq = E.ancre(V3(), balise('span', 'etiq', c.nom)); c.nb = E.ancre(V3(), balise('span', 'nb')); // avant agencer(), qui les resserre
      } agencer();
      for (const c of cases) {
        const effet = E.jeu.essence(c.cle), mots = effet.connue ? T('m3d.alchimie.seul', { effet: effet.lignes.join(' · ') }) : T('m3d.alchimie.inconnu');
        const montrer = () => info.montrer(c.g, c.nom, [effet.connue ? mots : ['???', mots]], 1.28), vise = q => { c.vise = q ? 1 : 0; if (q && mode === 'marmite' && !cases.some(o => o.tenu)) montrer(); else info.cacher(c.g); };
        c.zone = zoneJuste(E, c.g, [.86, 1.12, .4], [0, .56, 0], { nom: T('m3d.alchimie.ajouter', { nom: c.nom, n: c.n }), survol: vise, marge: 4 }); c.hit = c.g.children.at(-1); c.zone.setAttribute('aria-description', mots);
        appuiLong(c.zone, vise); glisser(c.zone, { debut: () => prendre(c), bouge: (x, y) => suivre(c, x, y), fin: (x, y, simple) => (simple ? ajouter(c) : lacher(c, x, y)) });
      }
      for (const m of mel) m.c = cases.find(c => c.pos === m.c.pos) || m.c; compter(); if (ici != null && E.libre) cases.find(c => c.pos === ici)?.zone.focus({ preventScroll: true });
    }
    /* Au doigt : un appui court ajoute, un appui long montre l'effet (et n'ajoute rien) */
    function appuiLong(el, vise) {
      let minuteur = 0, long = false; const fini = () => { clearTimeout(minuteur); if (long) vise(false); };
      el.onpointerenter = e => { if (e.pointerType !== 'touch') vise(true); }; el.oncontextmenu = e => e.preventDefault();
      el.addEventListener('pointerdown', e => { long = false; if (e.pointerType === 'touch') { const x = e.clientX, y = e.clientY; el.onpointermove = q => { if (Math.hypot(q.clientX - x, q.clientY - y) > 10) fini(); }; minuteur = setTimeout(() => { long = true; vise(true); }, 420); } });
      el.addEventListener('pointerup', fini); el.addEventListener('pointercancel', fini); el.addEventListener('click', e => { if (long) { long = false; e.stopImmediatePropagation(); } }, true);
    }
    const flotte = c => mel.some(m => m.c === c && !m.sort);
    function compter() { for (const c of cases) { const n = c.n - (flotte(c) || c.tenu ? 1 : 0); c.im.visible = n > 0; c.nb.el.textContent = `×${n}`; c.nb.el.classList.toggle('vide', !n); c.zone.setAttribute('aria-pressed', flotte(c)); } L.pret(pret() && !occupe); dit(); }
    const pret = () => mel.length === 3 && mel.every(m => m.flotte), refuser = r => { if (r === 'deja' || r === 'plein') E.dire(T(`m3d.alchimie.${r}`), 'non'); return r; };
    const image = c => { const m = ingredient(c.cle); m.position.copy(pose(c)); m.scale.setScalar(c.g.scale.x); if (m.userData.plat) m.rotation.x = -.3; S.add(m); return m; };
    /* glisser jusqu'à la marmite (les positions du doigt sont ramenées au cadre de l'écran) */
    const cadre = (x, y) => { const r = dom.getBoundingClientRect(); return [(x - r.left) / E.z, (y - r.top) / E.z]; }, ecran = p => { const v = p.clone().project(E.camera); return [(v.x * .5 + .5) * E.l, (.5 - v.y * .5) * E.h]; };
    const dessus = (x, y) => { const a = ecran(V3(0, HAUT, -.3)), b = ecran(V3(RAY + .3, HAUT, -.3)), r = b[0] - a[0]; return Math.abs(x - a[0]) < r && y > a[1] - r * .9 && y < a[1] + r * .75; };
    function prendre(c) { if (occupe || mode !== 'marmite') return; info.cacher(); if (refuser(E.jeu.refus(c.pos))) return; c.tenu = image(c); compter(); }
    function suivre(c, x, y) { if (!c.tenu) return; c.tenu.position.lerp(R.point(...cadre(x, y), 6), .8); c.tenu.scale.setScalar(1.05); M.vise = dessus(...cadre(x, y)); }
    function lacher(c, x, y) { const o = c.tenu; M.vise = false; if (!o) return; c.tenu = null; if (dessus(...cadre(x, y)) && !refuser(E.jeu.ajouter(c.pos))) plonger(c, o); else { const a = o.position.clone(), b = pose(c); anime(.3, k => o.position.lerpVectors(a, b, k)).then(() => { S.remove(o); jeter(o); compter(); }); } }
    function ajouter(c) { if (occupe || mode !== 'marmite') return; info.cacher(); if (!refuser(E.jeu.ajouter(c.pos))) plonger(c, image(c)); }

    /* ---------- dans la marmite ---------- */
    const place = m => V3(Math.cos(m.a) * m.r, HAUT + .2 + (m.y || 0), Math.sin(m.a) * m.r * .82 - .28), teinter = () => M.ingredients([0, 1, 2].map(k => { const m = mel.find(q => q.k === k && q.flotte); return m ? teinte(m.c.cle) : null; }));
    function plonger(c, o) {
      const rang = E.jeu.placesVives().findIndex(p => p?.pos === c.pos), k = rang < 0 ? [0, 1, 2].find(i => !mel.some(m => m.k === i && !m.sort)) : rang, m = { c, k, o, a: k * 2.094 + 2.6, r: .86, flotte: false, y: 0 }; mel.push(m); compter(); const a = o.position.clone(), s0 = o.scale.x;
      return anime(.62, v => { if (m.sort) return; const b = place(m); o.position.lerpVectors(a, b, v); o.position.y += Math.sin(v * Math.PI) * (a.z > 1.5 ? 1.15 : .8); o.rotation.z = Math.sin(v * Math.PI) * .7 * (k - 1 || .6); o.scale.setScalar(s0 + (.95 - s0) * v); }, v => v * v * (1.6 - .6 * v)).then(() => {
        if (m.sort) return; const p = o.position; M.onde(p.x, p.z + .3, 1.3); eclab.lance(V3(p.x, HAUT + .08, p.z), M.melange.clone().lerp(new THREE.Color(teinte(c.cle)), .6), { n: 26, force: 3.6, etale: .42, vie: .75, taille: .11, rayon: .28 }); m.flotte = true; m.plonge = 1; teinter();
        if (!occupe) m.zone = E.zone(o, { nom: T('m3d.alchimie.retirer', { nom: c.nom }), clic: () => { if (!occupe) { E.jeu.retirer(m.c.pos); ressortir(m); } }, survol: q => { m.leve = q; }, marge: 0 }); compter();
        if (pret()) { M.tourbillon(.16); feux.lance(L.groupe.localToWorld(V3(0, 1.3, .3)), '#ffb45a', { n: 16, force: 1.8, poids: 0, haut: 0, etale: 1, vie: .7, taille: .16 }); }
      });
    }
    const finMel = m => { S.remove(m.o); jeter(m.o); mel = mel.filter(q => q !== m); };
    function ressortir(m) { if (m.sort) return Promise.resolve(); m.zone?.retirer(); m.flotte = false; m.sort = true; teinter(); M.tourbillon(0); const o = m.o, a = o.position.clone(), s = o.scale.x, b = pose(m.c); M.onde(a.x, a.z + .3, .8); eclab.lance(a, M.melange, { n: 12, force: 2.4, vie: .5, taille: .08, rayon: .2 }); compter(); return anime(.5, v => { o.position.lerpVectors(a, b, v); o.position.y += Math.sin(v * Math.PI) * .9; o.scale.setScalar(s + (.95 - s) * v); }).then(() => { finMel(m); compter(); }); }

    /* ---------- distillation ---------- */
    zoneJuste(E, L.groupe, [1.56, 1.6, .3], [0, .74, .3], { nom: T('m3d.alchimie.distiller'), clic: () => distiller(), survol: q => { L.survol = q ? 1 : 0; }, marge: 10, classe: 'z-levier' });
    const broncher = (cle) => { anime(.3, v => L.tire(Math.sin(v * Math.PI) * .18)); E.dire(T(cle), 'non'); };
    /* Rien n'a été fait : les ingrédients remontent de la marmite et reviennent dans leurs coupelles */
    async function rendre(cle) { E.dire(T(cle), 'non'); M.tourbillon(0); for (const m of mel) { m.r = .86; m.y = 0; m.o.scale.setScalar(.5); m.o.position.copy(place(m)); } E.jeu.ranger(); E.vue({ ...vue }, 3); await Promise.all([...mel].map(ressortir)); finir(); }
    function finir() { occupe = false; poseMode('marmite'); accorder(true); zonesPage(); }
    async function distiller() {
      if (occupe || mode !== 'marmite') return; if (!pret() || E.jeu.placesVives().includes(null)) return broncher('m3d.alchimie.ilFautTrois');
      if (E.jeu.prevoir().raison === 'sac-plein') return broncher('m3d.alchimie.sacPlein');
      const cles = mel.map(m => m.c.cle); occupe = true; const issue = E.jeu.distiller(); if (!issue) { occupe = false; return; }
      poseMode('distille'); L.pret(false); for (const m of mel) m.zone?.retirer(); const u = M.u;
      await anime(.32, v => L.tire(v), file); feux.lance(L.groupe.localToWorld(V3(0, .6, 1)), '#ffb45a', { n: 20, force: 2, poids: 2, haut: 0, etale: 1, vie: .6, taille: .16 }); anime(.7, v => L.tire(1 - v)); if (!issue.consomme) return rendre(issue.raison === 'metier' ? 'm3d.alchimie.metier' : 'm3d.sansReponse'); M.tourbillon(1);
      const plongee = anime(1.35, v => { for (const m of mel) { m.r = .86 * (1 - v * .92); m.a += .05 + v * .16; m.y = -.55 * v * v; m.o.scale.setScalar(.95 * (1 - .75 * v)); } u.eclat.value = v * v * .7; }, v => v), [fait] = await Promise.all([quand(() => E.jeu.confirme, 6), plongee]);
      if (!fait) { anime(.4, v => { u.eclat.value = .7 * (1 - v); }); return rendre('m3d.sansReponse'); }
      for (const m of [...mel]) finMel(m); eclab.lance(V3(0, HAUT, -.3), M.melange, { n: 40, force: 4.4, etale: .3, vie: .9, taille: .13, rayon: .3 }); M.onde(0, 0, 1.6);
      return issue.ok ? reussir(issue) : rater(new Set(cles).size < 3);
    }
    /* La potion gagnée : son flacon en volume, ou son image au premier plan */
    const flacon = cle => { const o = modele(cle); if (o) return o; const i = E.image(cle, 1); i.castShadow = false; i.renderOrder = 8; i.material.depthTest = false; return i; };
    async function reussir(P) {
      const u = M.u, t = E.haute; E.vue(t ? { ...vue, cible: [.5, 3.3, -.6], dist: vue.dist * .77 } : { ...vue, cible: [1.75, 2.25, -.3], dist: 6.7, el: 20 }, 2.6); X.couleur(M.melange); X.u.queue.value = 0; anime(1.2, v => { u.eclat.value = .7 * (1 - v); });
      await anime(2.0, v => { X.u.k.value = v; M.eau.position.y = HAUT - .1 * v; }, v => v * v * (2.2 - 1.2 * v)); M.tourbillon(.3); const h0 = V3(-.28, .6, .84), h1 = V3(-.28, .16, .84); X.goutte.visible = true;
      for (let i = 0; i < 4; i++) { await anime(.2, v => { X.goutte.position.lerpVectors(h0, h1, v * v); }, v => v); X.niveau((i + 1) / 4); feux.lance(X.groupe.localToWorld(V3(-.28, .35, .95)), M.melange, { n: 7, force: 1, poids: 1, haut: 0, etale: 1, vie: .4, taille: .12 }); } X.goutte.visible = false; anime(.7, v => { X.u.queue.value = v; });
      /* la potion se révèle */
      const rarete = E.jeu.rarete(P.potion), c = ECLAT[rarete] || ECLAT.commun, o = potion = flacon(P.potion), corps = o.userData.corps, a = X.groupe.localToWorld(V3(-.28, .4, 1)), b = o.userData.but = V3(), fond = V3(); let d = 4.6, s = 1; balance = 0; S.add(o);
      poserPotion = () => { const haut = E.haute, [x, y, g] = haut ? [E.l / 2, E.h * .3, Math.min(E.h * .3, E.l * .7)] : [E.l * .335, E.h * .47, E.h * .46]; d = haut ? R.d * .55 : 4.6; b.copy(R.point(x, y, d)); s = g * R.px(d); o.quaternion.copy(R.camera.quaternion); rais.userData.u.z.value = s * 3.4; halo.userData.u.z.value = s * 1.8; fond.copy(b).sub(R.camera.position).setLength(s * .7).add(b); rais.position.copy(fond); halo.position.copy(fond); }; poserPotion(); // les rayons restent derrière le flacon
      X.niveau(0); feux.lance(a, c, { n: 40, force: 3, poids: 0, haut: 0, etale: 1, vie: .8, taille: .2 }); E.vue({ ...vue }, 3); rais.userData.u.c.value.set(c).lerp(new THREE.Color('#fff2cf'), .45); halo.userData.u.c.value.set(c);
      const montee = anime(.8, v => { o.position.lerpVectors(a, b, v); o.position.y += Math.sin(v * Math.PI) * .5; o.scale.setScalar(.35 + (s - .35) * v); if (corps) corps.rotation.set(.2, (v - 1) * 7, (1 - v) * .9); else o.rotation.z = (1 - v) * 1.2; }, file); await attends(.62); feux.lance(b, c, { n: 70, force: t ? 5 : 3.6, poids: 0, haut: 0, etale: 1, vie: 1.1, taille: t ? .5 : .26 }); anime(.5, v => { rais.userData.u.f.value = v * .7; halo.userData.u.f.value = Math.sin(v * Math.PI) * 1.6 + .5 * v; });
      teinter(); M.tourbillon(0); E.jeu.reveler(); await feuille('', [P.neuve && ['p', 'neuve', T('m3d.alchimie.neuve')], ['p', 'rang', T(`m3d.alchimie.potion.${ECLAT[rarete] ? rarete : 'commun'}`), rarete], ['h2', '', E.jeu.nomDe(P.potion)], ...E.jeu.effetPotion(P.potion).map(l => ['p', 'effet', phrase(l)])], T('m3d.alchimie.ranger')); await montee;
      const p0 = o.position.clone(), p1 = R.point(E.l * .5, E.h * 1.12, d), s1 = o.scale.x; poserPotion = null; anime(.25, v => { rais.userData.u.f.value = .7 * (1 - v); halo.userData.u.f.value = .5 * (1 - v); }); await anime(.5, v => { o.position.lerpVectors(p0, p1, v * v); o.position.addScaledVector(V3(0, 1, 0), Math.sin(v * Math.PI) * .25); o.scale.setScalar(s1 * (1 - .6 * v)); o.rotation.z = -v * .8; }, v => v); S.remove(o); jeter(o); potion = null; anime(.6, v => { M.eau.position.y = HAUT - .1 * (1 - v); }); X.u.k.value = 0;
      E.jeu.ranger(); if (P.neuve) await inscrire(P.recette); finir();
    }
    /* Aucune recette : la marmite tousse une fumée grise, le liquide renonce à mi-tuyau */
    async function rater(double) {
      const u = M.u; M.ingredients([CENDRE, CENDRE, CENDRE]); fume = 1; if (!E.haute) E.vue({ ...vue, cible: [1.75, 2.05, -.3], dist: vue.dist * .9 }, 2.6); X.couleur(new THREE.Color('#77707c')); X.u.queue.value = 0; anime(1.2, v => { u.eclat.value = .7 * (1 - v); });
      await anime(1.5, v => { X.u.k.value = .3 * Math.sin(v * Math.PI); }, v => v); X.u.k.value = 0; M.tourbillon(0); for (let i = 0; i < 3; i++) M.onde((i - 1) * .6, .2, 1.2); eclab.lance(V3(0, HAUT, -.3), CENDRE, { n: 30, force: 3, etale: .5, vie: .9, taille: .14, rayon: .6 });
      E.jeu.reveler(); await feuille('ratee', [['h2', '', T('m3d.alchimie.ratee')], ['p', 'effet', T('m3d.alchimie.rateeTexte')], ['p', 'effet', T(double ? 'm3d.alchimie.rateeDouble' : 'm3d.alchimie.rateeConseil')]], T('m3d.alchimie.reessayer')); fume = 0; teinter(); E.vue({ ...vue }, 3); E.jeu.ranger(); finir();
    }
    /* Le parchemin du résultat ; attend que l'on touche son bouton */
    async function feuille(classe, lignes, mot) {
      resultat.className = `resultat parchemin ${classe}`; const bouton = balise('button', 'bouton', mot); resultat.replaceChildren(...lignes.filter(Boolean).map(([n, c, t, rarete]) => { const e = balise(n, c, t); if (rarete) e.dataset.rarete = rarete; return e; }), bouton); resultat.hidden = false; poseMode('resultat'); if (E.libre) bouton.focus({ preventScroll: true });
      await suivre1(new Promise(ok => { bouton.onclick = ok; }), jeton); resultat.hidden = true; if (E.libre) dom.focus({ preventScroll: true });
    }

    /* ---------- grimoire ---------- */
    zoneJuste(E, B.livre, [3, 1.96, .3], [0, -.06, 0], { nom: T('m3d.alchimie.ouvrirLivre'), clic: () => lire(), survol: q => { B.survol = q ? 1 : 0; }, marge: 0, classe: 'z-grimoire' });
    const aLIngredient = cle => E.jeu.ingredients.some(x => x.cle === cle), empreinteLivre = (J, tout) => JSON.stringify([E.haute, tout, (tout ? J.recettes : J.recettesFiltrees).map(r => r.id), J.ingredients.map(x => x.cle)]);
    /* tout : sans tenir compte du filtre (le livre posé, ou une recette que l'on écrit) */
    function regleB(tout = mode !== 'grimoire', debut = false) { const J = E.jeu; marqueLivre = empreinteLivre(J, tout); return B.regler({ parPage: E.haute ? 1 : 2, liste: tout ? J.recettes : J.recettesFiltrees, disponible: aLIngredient, nom: r => J.nomDe(r.potion), effet: r => J.effetPotion(r.potion).map(phrase).join(' · '), vide: T(J.recettes.length ? 'm3d.alchimie.rienFiltre' : 'm3d.alchimie.livreVide'), debut }); }
    const vueLivre = () => { const g = B.groupe, e = g.scale.x, a = E.l / E.h, h = E.haute, d = (h ? Math.max(PL * 1.13 / (2 * T20 * a), (PH + .5) / (2 * T20)) : Math.max((PH + .32) / (2 * T20 * .9), (PL * 2 + .4) / (2 * T20 * a))) * e, c = g.localToWorld(V3(h ? (cote ? .5 : -.5) * PL * 1.02 : 0, h ? -.02 : -.07, 0)); return { cible: c, dist: d / Math.max(1, 1.6 / a), az: g.rotation.y * 180 / Math.PI, el: -g.rotation.x * 180 / Math.PI }; };
    const manqueA = r => r.ingredients.filter(c => !aLIngredient(c)).map(c => E.jeu.nomDe(c)).join(', ');
    function zonesPage() {
      for (const z of zonesG) { z.el.retirer(); B.livre.remove(z.m); z.m.geometry.dispose(); } zonesG = []; info.cacher(); if (mode !== 'grimoire') return;
      for (const { c, i, r } of B.recettes()) {
        if (E.haute && c !== cote) continue; const m = B.cadre(c, i), nom = E.jeu.nomDe(r.potion), manque = manqueA(r);
        const vise = q => { if (q && B.petite(r)) info.montrer(m, nom, E.jeu.effetPotion(r.potion), 0); else info.cacher(m); }; // texte écrit trop petit : on le relit en grand
        const el = E.zone(m, { nom: manque ? T('m3d.alchimie.recetteManque', { nom, liste: manque }) : T('m3d.alchimie.recettePrete', { nom }), clic: () => preparer(r), survol: vise, marge: 0, classe: 'z-recette' }); el.setAttribute('aria-description', E.jeu.effetPotion(r.potion).join(' · ')); appuiLong(el, vise); zonesG.push({ m, el });
      }
      boutons.avant.disabled = !B.page && !(E.haute && cote); boutons.apres.disabled = B.page + 2 >= B.pages && !(E.haute && !cote);
    }
    async function lire() { if (occupe || mode !== 'marmite') return; const mien = essai = {}; cote = 0; poseMode('grimoire'); dessinerTiroir(); regleB(false, true); E.vue(vueLivre(), 3.4); await attends(.35); if (mien !== essai || mode !== 'grimoire') return; zonesPage(); if (E.libre) boutons.fin.focus({ preventScroll: true }); }
    async function feuilleter(s) {
      if (mode !== 'grimoire' || B.tourne) return; const t = E.haute; if (t && (s > 0 ? !cote : cote)) { cote = s > 0 ? 1 : 0; E.vue(vueLivre(), 5); return zonesPage(); }
      const avant = cote; if (t) cote = s > 0 ? 0 : 1; const p = B.tourner(s); if (t) E.vue(vueLivre(), 4); if (await suivre1(p, jeton)) zonesPage(); else if (t) { cote = avant; E.vue(vueLivre(), 4); }
    }
    function refermer() { if (mode !== 'grimoire') return; essai = null; B.poser(); E.jeu.effacerFiltres(); poseMode('marmite'); zonesPage(); regleB(true, true); E.vue({ ...vue }, 3.4); compter(); if (E.libre) dom.focus({ preventScroll: true }); }
    async function preparer(r) {
      if (mode !== 'grimoire') return; const manque = manqueA(r); if (manque) return E.dire(T('m3d.alchimie.ilManque', { liste: manque }), 'non'); if (E.jeu.preparer(r).length) return;
      refermer(); occupe = true; const places = E.jeu.placesVives(); await Promise.all([...mel].map(ressortir)); await attends(.25); for (const p of places) { const c = cases.find(q => q.pos === p.pos); if (c) plonger(c, image(c)); await attends(.22); }
      await attends(.5); occupe = false; for (const m of mel) if (!m.zone) m.zone = E.zone(m.o, { nom: T('m3d.alchimie.retirer', { nom: m.c.nom }), clic: () => { if (!occupe) { E.jeu.retirer(m.c.pos); ressortir(m); } }, survol: q => { m.leve = q; }, marge: 0 }); accorder(); compter();
    }
    async function inscrire(recette) {
      const rang = E.jeu.recettes.findIndex(r => r.id === recette.id); if (rang < 0) return; cote = 0; E.jeu.effacerFiltres(); regleB(true); const e = await suivre1(B.ecrire(rang), jeton); cote = e.cote > 0 ? 1 : 0; poseMode('ecriture'); E.vue(vueLivre(), 3.6); await attends(.8); const y = B.par === 1 ? 0 : (.21 - e.rang * .42) * PH;
      await suivre1(e.joue(v => { const p = B.livre.localToWorld(V3((e.cote > 0 ? 0 : -PL) + v * PL, y + Math.sin(v * 60) * .09, .1)); feux.lance(p, '#ffd27a', { n: 2, force: .25, poids: 0, haut: 0, etale: 1, vie: .5, taille: .05 }); }), jeton); await attends(.9); E.vue({ ...vue }, 3);
    }
    /* le filtre : un tiroir d'ingrédients, rangé tant qu'on ne le demande pas */
    function ouvrirTiroir(q) { tiroir.hidden = !q; boutons.filtre.setAttribute('aria-expanded', q); boutons.filtre.classList.toggle('enfonce', q); }
    function dessinerTiroir() {
      const J = E.jeu; boutons.filtre.hidden = J.recettes.length < 5 && !J.filtres.length; boutons.filtre.textContent = J.filtres.length ? T('m3d.alchimie.filtreN', { n: J.filtres.length }) : T('m3d.alchimie.filtrer'); const ici = tiroir.contains(document.activeElement) ? document.activeElement.dataset.k : null;
      const bouton = (k, mot, actif, clic, classe) => { const b = balise('button', classe, mot); b.dataset.k = k; b.setAttribute('aria-pressed', actif); b.onclick = clic; return b; };
      const modes = balise('div', 'modes'); modes.append(bouton('and', T('m3d.alchimie.tous'), J.modeFiltre === 'and', () => J.setModeFiltre('and'), 'mot'), bouton('or', T('m3d.alchimie.auMoinsUn'), J.modeFiltre === 'or', () => J.setModeFiltre('or'), 'mot'), bouton('rien', T('m3d.alchimie.effacer'), false, () => J.effacerFiltres(), 'mot'));
      const jetons = balise('div', 'jetons'); for (const cle of J.ingredientsDuGrimoire) { const v = E.visuel(cle), b = bouton(cle, '', J.filtres.includes(cle), () => E.jeu.basculerFiltre(cle), 'jeton'); b.setAttribute('aria-label', J.nomDe(cle)); b.title = J.nomDe(cle); if (v.url) { const i = new Image(); i.src = v.url; i.alt = ''; b.append(i); } else b.textContent = v.signe; jetons.append(b); }
      tiroir.replaceChildren(modes, jetons); if (ici) tiroir.querySelector(`[data-k="${CSS.escape(ici)}"]`)?.focus({ preventScroll: true });
    }
    boutons.fin.onclick = refermer; boutons.avant.onclick = () => feuilleter(-1); boutons.apres.onclick = () => feuilleter(1); boutons.filtre.onclick = () => ouvrirTiroir(tiroir.hidden);
    E.ecoute(window, 'keydown', e => {
      if (!E.libre || mode !== 'grimoire') return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!tiroir.hidden) { ouvrirTiroir(false); boutons.filtre.focus({ preventScroll: true }); } else refermer(); return; }
      if (e.key === 'ArrowRight') feuilleter(1); if (e.key === 'ArrowLeft') feuilleter(-1);
    }, true);

    /* ---------- accord avec le jeu ---------- */
    function accorder(force) {
      const J = E.jeu, m = JSON.stringify([J.ingredients, J.team?.knownIngredients]); if (force || m !== marque) { marque = m; garnir(); }
      const places = J.placesVives(); for (const q of [...mel]) if (!q.sort && !places.some(p => p?.pos === q.c.pos)) ressortir(q); // retiré par le jeu : objet volé, échangé…
      const lu = mode === 'grimoire'; if (force || marqueLivre !== empreinteLivre(J, !lu)) { regleB(!lu, lu); if (lu) { cote = 0; if (E.haute) E.vue(vueLivre(), 5); zonesPage(); } }
      if (lu) { const f = JSON.stringify([J.filtres, J.modeFiltre, J.ingredientsDuGrimoire]); if (tiroir.dataset.f !== f) { tiroir.dataset.f = f; dessinerTiroir(); } }
    }
    /* Tout remettre comme au premier jour : sert à la fermeture et au changement d'équipe */
    function remettre() {
      jeton++; occupe = false; essai = null; info.cacher(); for (const m of [...mel]) { m.zone?.retirer(); finMel(m); } if (potion) { S.remove(potion); jeter(potion); potion = null; } poserPotion = null; resultat.hidden = true; fume = 0; voileSuie.value = 0; M.vise = false;
      M.tourbillon(0); M.u.eclat.value = 0; M.eau.position.y = HAUT; X.u.k.value = X.u.queue.value = 0; X.niveau(0); X.goutte.visible = false; rais.userData.u.f.value = halo.userData.u.f.value = 0; L.tire(0); L.pret(false); B.poser(); teinter(); poseMode('marmite'); zonesPage();
    }

    /* ---------- à chaque image ---------- */
    const p = V3(), retailler = () => { agencer(); regleB(); E.vue(mode === 'grimoire' || mode === 'ecriture' ? vueLivre() : { ...vue }, 9); zonesPage(); poserPotion?.(); if (potion && mode === 'resultat' && poserPotion) potion.position.copy(potion.userData.but); };
    return {
      maj(t, dt) {
        if (taille && taille !== `${E.l}x${E.h}`) retailler(); sombre += ((mode === 'resultat' ? (fume ? .45 : 1) : mode === 'distille' ? .35 : 0) - sombre) * (1 - Math.exp(-dt * 3)); const j = 1 - .62 * sombre; E.cle.intensity = 2.1 * j; E.contre.intensity = 2.4 * j; E.hemi.intensity = .85 * j; D.maj(t, dt); M.maj(t, dt); L.maj(t, dt); eclab.maj(dt); feux.maj(dt); voileSuie.value += (fume * .95 - voileSuie.value) * (1 - Math.exp(-dt * 2.5)); suie.visible = voileSuie.value > .01;
        const f = .9 + .1 * Math.sin(t * 9) * Math.sin(t * 5.3); E.lampes[0].intensity = 8 * f * j; E.lampes[1].color.copy(M.melange).lerp(BLANC, .15); E.lampes[1].intensity = 13 + 12 * M.u.eclat.value; E.lampes[2].intensity = (mode === 'grimoire' || mode === 'ecriture' ? 14 : 15) * j * (.96 + .04 * Math.sin(t * 7)); E.lampes[3].intensity = 20 * j * (.96 + .04 * Math.sin(t * 6.1 + 2));
        for (const m of mel) if (m.flotte) { const vit = mode === 'distille'; if (!vit) m.a += dt * .16; m.plonge = Math.max(0, (m.plonge || 0) - dt * 1.4); m.y0 = -.5 * m.plonge * Math.sin(m.plonge * 7); if (!vit) m.y = .05 * Math.sin(t * 1.7 + m.k * 2) + m.y0 + (m.leve ? .22 : 0); m.o.position.lerp(place(m), vit ? 1 : .5); m.o.rotation.z = .16 * Math.sin(t * 1.1 + m.k * 2.4); if (m.o.userData.plat) m.o.rotation.x = -.34; else { m.o.rotation.x = .2 * Math.sin(t * .9 + m.k * 1.7); m.o.rotation.y += dt * (vit ? 3.4 : .32); } }
        for (const c of cases) { const s = c.g.scale.x; c.haut += (c.vise - c.haut) * (1 - Math.exp(-dt * 12)); c.im.position.y = c.im.userData.y + .15 * c.haut; c.im.scale.setScalar(1 + .12 * c.haut); if (!c.im.userData.plat) c.im.rotation.y = c.haut * .6 * Math.sin(t * 1.7); c.etiq.o.copy(c.g.position); c.etiq.o.y += .01; c.etiq.o.z += .52 * s; c.nb.o.copy(c.g.position).add(p.set(.42 * s, .3 * s, .2)); }
        B.livre.position.z += ((mode === 'marmite' ? (B.survol || 0) * .1 : 0) - B.livre.position.z) * (1 - Math.exp(-dt * 9)); if (potion && mode === 'resultat') { potion.position.y += Math.sin(t * 1.9) * .0009; balance += dt; if (potion.userData.corps && balance > 1) potion.userData.corps.rotation.y = .6 * Math.sin((balance - 1) * .8); } info.maj();
      },
      async ouvrir() { remettre(); demande = E.jeu.teamIdx; E.jeu.vider(); accorder(true); E.vue({ ...vue }, 60); const neufs = cases.map(c => c.g); for (const g of neufs) g.visible = false; try { await E.compiler(); } finally { for (const g of neufs) g.visible = true; } }, // ingrédients ramassés depuis la préparation du lieu
      rafraichir(J) { if (J.teamIdx !== demande) { demande = J.teamIdx; remettre(); accorder(true); E.vue({ ...vue }, 4); return; } if (!occupe) accorder(); },
      fermer() { remettre(); },
      labo: { ajouter: cle => ajouter(cases.find(c => c.cle === cle)), distiller, lire, refermer, feuilleter, preparer, get mode() { return mode; } }, // pour les essais
    };
  } };
