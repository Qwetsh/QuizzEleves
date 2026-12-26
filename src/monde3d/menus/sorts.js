/* LA TOUR DES SORTS : on trace des runes au doigt dans un puits d'étoiles, elles deviennent des pierres gravées, et leur suite fait un sort.
   Données et actions : E.jeu, préparé par useTableSorts ; les règles (reconnaissance, coût, ce qui bloque) sont celles de logic/tableSorts, communes au téléphone.
   SECRET : une suite qui forme un sort inconnu de l'équipe se présente exactement comme une suite sans effet. */
import { THREE, Kit, borne } from '../socle/index.js';
import { recognizeRune } from '../../logic/gestures';
import { RUNES_MAX, demandeSort, lireSuite, magieDuMoment } from '../../logic/tableSorts';
import { partie } from '../../components/Modals/useTableSorts';
import { MAGIC } from '../../logic/balanceConfig';
import { RUNES, RUNE_KEYS, runeName } from '../../data/runes';
import { SPELLS, spellName } from '../../data/spells';
import { getLang } from '../../i18n/lang';
import { soundClick, soundCharge } from '../../logic/sounds';
import { V3, gerbe, lueur, clore, OR } from './commun/objets.js';
import { pierre, signe } from './autel/runes.js'; import { repere } from './autel/repere.js'; import { grimoire, PL, PH } from './alchimie/grimoire.js';
import { tour } from './sorts/tour.js'; import { table, trait, loge, colonne, regulier, versDisque, BORD, PENTE } from './sorts/table.js'; import { peintre } from './sorts/pages.js';
import { file } from './theatre.js';
import './sorts.css';

const K = (c) => 'm3d.sorts.' + c, FOV = 36, EL = 11, CENTRE = V3(0, 3.62, 0), CIBLES = 7;
const html = (b, c, t = '') => { const e = document.createElement(b); e.className = c; e.textContent = t; if (b === 'button') e.type = 'button'; return e; };
const son = (f) => { try { f(); } catch { /* le son est un plus */ } };

/* Vue qui place le centre de la table à (cx, cy) dans le cadre, avec un rayon de r pixels */
function vuePour(l, h, cx, cy, r) {
  const u = BORD / r, d = u * h / (2 * Math.tan(FOV * Math.PI / 360)), e = EL * Math.PI / 180, dx = (cx - l / 2) * u, dy = (h / 2 - cy) * u;
  return { cible: [CENTRE.x - dx, CENTRE.y - dy * Math.cos(e), CENTRE.z + dy * Math.sin(e)], dist: d / Math.max(1, 1.6 * h / l), az: 0, el: EL, fov: FOV };
}

export default { id: 'sorts', nom: 'm3d.sorts.nom', vue: vuePour(1500, 844, 750, 378, 300), lumiere: { cle: ['#e2d6ff', 1.6], contre: ['#7a6bff', 2.1], hemi: ['#8f86ff', '#3b2160', .56], brume: ['#2a1a66', 26, 130], lampes: [['#a56bff', 9, 8, 0, 3.7, 2.4], ['#ffa448', 22, 9, -2.7, 1.9, 2.1], ['#ffa448', 22, 9, 2.7, 1.9, 2.1], ['#5fa8ff', 34, 13, 0, 4.2, -3.4]] },
  *construire(E) {
    const S = E.scene, T = E.T, dom = E.dom; E.nuit({ haut: '#5a2fb0', bas: '#120a34', etoiles: 2200 }); E.cle.position.set(-5, 11, 9); E.contre.position.set(6, 7, -9);
    const D = yield* tour(E); yield; const B = table(); B.groupe.position.copy(CENTRE); S.add(B.groupe); yield;
    let jeton = 0; const tenu = (p) => { const m = jeton; return new Promise((ok) => { p.then((r) => { if (m === jeton) ok(r); }); }); }; // si l'on part, ce qui était en route s'arrête là
    const anime = (d, f, c) => { const m = jeton; return tenu(E.anime(d, (v) => { if (m === jeton) f(v); }, c)); };
    const G = grimoire({ T, anime }), feux = gerbe(260, true), C = colonne(); S.add(G.groupe, feux, C.groupe); G.groupe.visible = false; yield;

    let vue, R, mode = 'table', seq = [], cible = null, face = null, choisi = null, montre = null, occupe = false, trace = null, sale = false, marqueLivre = '', cote = 0, forme = '', qui = null, vu = 0;
    const lang = () => (getLang() === 'en' ? 'en' : 'fr'), nomSort = (s) => spellName(s, lang()), effet = (s) => ((lang() === 'en' ? s.desc_en : s.desc) || s.desc || '').replace(/ ([:;!?%»])/g, '\u00a0$1').replace(/'/g, '’'), nomRune = (k) => runeName(k, lang());
    const connues = () => E.jeu.team?.knownRunes || [], sus = () => E.jeu.team?.knownSpells || [];
    const lire = () => lireSuite({ seq, magic: E.jeu.magic, knownSpells: sus(), target: cible, face, locked: E.jeu.locked });

    /* voile sombre derrière le livre ouvert */
    const voile = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#0a0420', transparent: true, opacity: 0, depthWrite: false, fog: false })); voile.renderOrder = 8; voile.userData.menu = true; voile.visible = false; S.add(voile); let ombre = 0;
    G.groupe.traverse((o) => { o.renderOrder = 9; });

    /* logements et pierres posées dedans */
    const loges = Array.from({ length: RUNES_MAX }, () => { const l = loge(), p = pierre('inconnue', 'amethyste'); S.add(l.groupe, p.groupe); p.groupe.visible = false; return Object.assign(l, { p, base: V3(), ech: 1, posee: false }); });
    /* grimoire fermé, à toucher pour l'ouvrir */
    const ferme = new THREE.Group(); { const k = new Kit(8); k.varie = .03; k.boite('lisse', '#4a1f86', .98, 1.24, .05, 0, -.62, .1); k.boite('lisse', '#4a1f86', .98, 1.24, .05, 0, -.62, -.12); k.boite('lisse', '#3a1670', .1, 1.24, .24, -.49, -.62, 0); k.boite('platre', '#f0dcae', .9, 1.14, .16, .01, -.57, 0); for (const [x, y] of [[.42, .55], [.42, -.55], [-.4, .55], [-.4, -.55]]) k.boite('metal', OR, .15, .15, .09, x, y - .075, .09); for (const y of [-.32, 0, .32]) k.boite('metal', OR, .13, .06, .28, -.49, y - .03, 0); k.tore('metal', OR, .25, .025, .02, 0, .135, { n: 40 }); k.boule('gemme', '#58d6ff', .12, .02, 0, .14, { n: 16, sz: .5 }); k.plaque('tissu', '#e0445c', [[.1, -.6], [.22, -.6], [.22, -.86], [.16, -.8], [.1, -.86]], .02, 0, 0, .02); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.boule('metal', '#ffd98a', .022, .02 + Math.cos(a) * .34, Math.sin(a) * .34, .135, { n: 8 }); } ferme.add(clore(k)); }
    const hFerme = lueur(2.2, '#58d6ff', 0); hFerme.position.z = -.3; ferme.add(hFerme); S.add(ferme); ferme.v = 0; ferme.vise = 0; ferme.base = V3();

    /* zones de toucher */
    const zone = (o, nom, clic, survol, classe = '') => E.zone(o, { nom, clic, survol, marge: 0, classe: 'z-table ' + classe });
    const pierres = B.pierres.map((p) => { const z = zone(p.groupe, '', () => { if (occupe) return; if (!p.cle) return E.dire(T(K('runeInconnue'))); montre = montre === p.cle ? null : p.cle; dire(); }, (q) => { p.vise = q && p.cle ? 1 : 0; }); return { p, z }; });
    const puits = zone(B.cible, T(K('surface')), null, null, 'z-puits'); puits.style.touchAction = 'none';
    const zLivre = zone(ferme, T(K('grimoire')), () => ouvrirLivre(), (q) => { ferme.vise = q ? 1 : 0; });
    const CERCLAGE = new THREE.TorusGeometry(.56, .055, 10, 44), FEU = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, .35) });
    const petit = (id, nom, clic) => { const p = pierre(id, 'galet'), or = new THREE.Mesh(CERCLAGE, FEU); or.position.z = .06; or.visible = false; or.userData.menu = true; p.groupe.add(or); S.add(p.groupe); const c = { p, or, g: p.groupe, z: zone(p.groupe, nom, () => !occupe && clic(), (q) => { p.vise = q ? 1 : 0; }) }; return c; };
    const annuler = petit('annuler', T(K('annuler')), () => { seq = seq.slice(0, -1); changee(); }), vider = petit('wrong', T(K('vider')), () => { seq = []; choisi = montre = null; changee(); });
    const des = [1, 2, 3, 4, 5, 6].map((n) => Object.assign(petit('de' + n, T(K('faceN'), { n }), () => { face = face === n ? null : n; dire(); }), { n }));
    const equipes = Array.from({ length: CIBLES }, () => { const c = petit('emoji:?', '', () => { cible = cible === c.idx ? null : c.idx; dire(); }); c.nom = html('span', 'nom'); c.o = new THREE.Object3D(); S.add(c.o); E.ancre(c.o, c.nom); return c; });
    yield;

    /* textes */
    const consigne = html('p', 'consigne'), magie = html('p', 'magie'), fiche = html('div', 'fiche'), motif = html('p', 'motif'), incanter = html('button', 'bouton incanter', T(K('incanter'))), nomLivre = html('span', 'nom livre', T(K('tesSorts')));
    consigne.setAttribute('role', 'status'); motif.setAttribute('role', 'status'); incanter.onclick = () => jeter(); dom.append(consigne, magie, fiche, motif, incanter); const oLivre = new THREE.Object3D(); S.add(oLivre); E.ancre(oLivre, nomLivre);
    const bAvant = html('button', 'bouton sombre page avant', '‹'), bApres = html('button', 'bouton sombre page apres', '›'), bFin = html('button', 'bouton page fin', T(K('fermerLivre'))), aide = html('p', 'aide', T(K('toucheSort'))); bAvant.setAttribute('aria-label', T(K('avant'))); bApres.setAttribute('aria-label', T(K('apres'))); bAvant.onclick = () => feuilleter(-1); bApres.onclick = () => feuilleter(1); bFin.onclick = () => fermerLivre(); dom.append(bAvant, bApres, bFin, aide);
    const met = (e, x, y) => { e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; }, montrer = (c, q) => { c.g.visible = q; c.z.hidden = !q; if (c.nom) c.nom.hidden = !q; };

    /* --- places --- */
    const P = {}; // positions en pixels, selon le format
    function placer() {
      const l = E.l, h = E.h, H3 = E.haute; forme = [l, h].join(); const uy = h / 844, u = H3 ? Math.min(l / 390, uy) : Math.min(l / 1500, uy); let cx, cy, r;
      if (H3) { r = Math.min(l * .455, h * .21); cx = l / 2; cy = 142 * uy + 6 * u + r; } else { r = 300 * u; cx = l / 2; cy = 378 * uy; }
      vue = vuePour(l, h, cx, cy, r); R = repere(vue, l, h); const d = R.d * .82; Object.assign(P, { l, h, u, H3, cx, cy, r, d });
      dom.dataset.haut = H3 ? 1 : 0; dom.style.setProperty('--u', borne(u, H3 ? .95 : .8, 1.7).toFixed(3));
      const t = (H3 ? 58 : 82) * u, pas = (H3 ? 64 : 98) * u, ly = H3 ? cy + r + 42 * u : 758 * uy; P.t = t;
      loges.forEach((q, i) => { R.poser(q.groupe, cx + (i - 1.5) * pas, ly, d, t); q.base.copy(q.groupe.position); q.ech = q.groupe.scale.x; q.p.groupe.quaternion.copy(R.camera.quaternion); });
      const g = Math.max(40, (H3 ? 42 : 58) * u), ax = 1.5 * pas + t / 2 + g * .72; R.poser(annuler.g, H3 ? cx - ax : cx + ax + 6 * u, ly, d, g); R.poser(vider.g, H3 ? cx + ax : cx + ax + 14 * u + g * 1.15, ly, d, g);
      if (H3) { const L = Math.min(l * .46, 300 * u), px = 24 * u; C.groupe.position.copy(R.point(26 * u, 112 * uy, d)); C.groupe.quaternion.copy(R.camera.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), -Math.PI / 2)); C.groupe.scale.set(px * 1.05 * R.px(d), L / C.H * R.px(d), px * 1.05 * R.px(d)); met(magie, 26 * u + L + 16 * u, 112 * uy); R.poser(ferme, l - 44 * u, 120 * uy, d, 42 * u); oLivre.position.copy(R.point(l - 44 * u, 156 * uy, d)); }
      else { const px = 92 * u; R.poser(C.groupe, 150 * l / 1500, 600 * uy, d, px); met(magie, 150 * l / 1500, 662 * uy); R.poser(ferme, l - 205 * l / 1500, 196 * uy, d, 124 * u); oLivre.position.copy(R.point(l - 205 * l / 1500, 300 * uy, d)); }
      ferme.base.copy(ferme.position); ferme.ech = ferme.scale.x; ferme.rot = ferme.quaternion.clone();
      const xr = H3 ? cx : l - 205 * l / 1500; P.xr = xr; met(consigne, cx, H3 ? ly + t / 2 + 22 * u : 34 * uy); met(fiche, xr, H3 ? ly + t / 2 + 10 * u : 338 * uy); fiche.style.width = (H3 ? Math.min(l - 28, 380 * u) : Math.min(360 * u, 380 * l / 1500)) + 'px'; met(incanter, xr, H3 ? h - 32 * u : 768 * uy); met(motif, xr, H3 ? h - 68 * u : 708 * uy);
      /* livre ouvert */
      const n = H3 ? Math.min(l * .9 / PL, h * .74 / (PH + .4)) : Math.min(l * .8 / (2 * PL + .5), h * .8 / (PH + .4)); P.livre = n; R.poser(G.groupe, cx, H3 ? h * .47 : 412 * uy, R.d * .55, n); R.poser(voile, l / 2, h / 2, R.d * .66, 1); voile.scale.set(l * 1.4 * R.px(R.d * .66), h * 1.4 * R.px(R.d * .66), 1);
      const by = H3 ? h - 40 * u : 790 * uy; met(bFin, cx, by); met(bAvant, H3 ? 40 * u : cx - PL * n - 78 * u, H3 ? by : 412 * uy); met(bApres, H3 ? l - 40 * u : cx + PL * n + 78 * u, H3 ? by : 412 * uy); met(aide, cx, H3 ? h * .47 - (PH / 2 + .16) * n - 8 : 40 * uy); decaler(); choix();
    }
    const decaler = () => { G.groupe.position.copy(R.point(P.cx + (P.H3 ? (cote ? -1 : 1) * (PL / 2 + .02) * P.livre : 0), P.H3 ? P.h * .47 : 412 * P.h / 844, R.d * .55)); };
    /* cibles et faces, seulement quand le sort connu les demande */
    function choix() {
      const { sort } = lire(), { u, xr, H3, h, l, d } = P, autres = (E.jeu.equipes || []).filter((t) => t.idx !== E.jeu.teamIdx).slice(0, CIBLES), avecC = !!sort?.targeted, avecF = !!sort?.facePick;
      const g = (H3 ? 42 : 62) * u, larg = H3 ? Math.min(l - 24, 350 * u) : Math.min(360 * u, 380 * l / 1500), col = H3 ? autres.length : Math.min(autres.length > 4 ? 4 : 3, autres.length), rangsC = Math.ceil(autres.length / (col || 1));
      equipes.forEach((c, i) => { const t = avecC && autres[i]; montrer(c, !!t && mode === 'table'); if (!t) return; if (c.sg !== t.emoji) { c.sg = t.emoji; c.p.changer('emoji:' + (t.emoji || '?')); } c.idx = t.idx; c.nom.textContent = t.name; c.nom.style.setProperty('--c', t.color || '#ffe9b0'); c.z.setAttribute('aria-label', t.name); const r = Math.floor(i / col), m = Math.min(col, autres.length - r * col), pas = Math.min(larg / Math.max(m, 2), 116 * u); c.nom.style.maxWidth = pas - 4 + 'px'; const x = xr + (i % col - (m - 1) / 2) * pas, y = H3 ? h - (avecF ? 164 : 146) * u : (avecF ? (rangsC > 1 ? 492 : 505) : (rangsC > 1 ? 512 : 545)) * h / 844 + r * 88 * u; R.poser(c.g, x, y, d, rangsC > 1 ? g * .86 : g); c.o.position.copy(R.point(x, y + (rangsC > 1 ? g * .86 : g) / 2 + 9 * u, d)); });
      des.forEach((c) => { montrer(c, avecF && mode === 'table'); const pas = Math.min(larg / 6, 62 * u); R.poser(c.g, xr + (c.n - 3.5) * pas, H3 ? h - (avecC ? 102 : 128) * u : (avecC ? 652 : 575) * h / 844, d, pas * (H3 ? .72 : .84)); });
    }

    /* --- état --- */
    function dire() { // tout ce qui s'écrit, d'après la suite posée
      const q = lire(), n = seq.length, J = E.jeu; if (!J.team) return; const plan = choisi && choisi.runes.slice(0, n).every((k, i) => k === seq[i]) ? choisi : null; if (choisi && !plan) choisi = null;
      const suivante = montre || (plan && plan.runes[n]) || null; B.guider(n >= RUNES_MAX ? null : suivante);
      loges.forEach((l, i) => { const g = plan && i >= n && plan.runes[i]; l.signe.visible = !!g; if (g && l.cle !== g) { l.cle = g; l.signe.material.map = signe('rune.' + g, '#ffc75a'); l.signe.material.needsUpdate = true; } if (!g) l.cle = null; l.tour = g && i === n ? 1 : 0; });
      const texte = B.guide ? T(K('suis'), { nom: nomRune(B.guide) }) : n >= 2 && !q.blocage ? T(K(n >= RUNES_MAX || q.connu ? 'pret' : 'encore')) : n >= RUNES_MAX ? T(K('plein')) : n ? T(K('encore')) : T(K('trace')); if (consigne.textContent !== texte) consigne.textContent = texte;
      /* fiche du sort */
      const marque = q.connu ? q.sort.key : n >= 2 ? '?' : ''; dom.dataset.fiche = marque && !B.guide ? 1 : 0; if (fiche.dataset.m !== marque) { fiche.dataset.m = marque; fiche.replaceChildren(); if (q.connu) { const s = q.sort, t = html('h2', 'nomSort'); t.append(html('i', 'icone', s.icon || '✨'), html('span', '', nomSort(s))); fiche.append(t, html('p', 'depense', T(K('cout'), { n: s.cost || 0 })), html('p', 'effet', effet(s))); fiche.style.setProperty('--sc', s.color || '#8745d4'); } else if (marque) fiche.append(html('h2', 'nomSort', T(K('inconnu'))), html('p', 'effet', T(K('risque'), { n: MAGIC.fizzleCost || 0 }))); fiche.classList.remove('neuve'); void fiche.offsetWidth; if (marque) fiche.classList.add('neuve'); }
      if (!q.sort?.targeted) cible = null; if (!q.sort?.facePick) face = null; equipes.forEach((c) => { c.p.on = c.idx === cible && cible != null ? 1 : 0; c.or.visible = !!c.p.on; c.nom.classList.toggle('pris', !!c.p.on); c.z.setAttribute('aria-pressed', !!c.p.on); }); des.forEach((c) => { c.p.on = c.n === face ? 1 : 0; c.or.visible = !!c.p.on; c.z.setAttribute('aria-pressed', c.n === face); }); choix();
      B.teinte.set(q.connu ? q.sort.color || '#9a5cff' : '#9a5cff'); for (const c of [annuler, vider]) { c.p.terne = n ? 1 : .35; c.z.disabled = !n; } blocage(q);
      for (const { p } of pierres) p.on = p.cle && p.cle === B.guide ? .8 : 0;
    }
    function blocage(q = lire()) { const now = magieDuMoment(E.jeu.magic), m = { verrou: () => T(K('verrou')), attente: () => T(K('attente'), { s: Math.ceil(q.attente / 1000) }), runes: () => (seq.length ? T(K('runes')) : ''), magie: () => T(K('manque'), { n: Math.max(1, Math.ceil(q.cout - now)) }), cible: () => T(K('cible')), face: () => T(K('face')) }[q.blocage]?.() ?? ''; if (motif.textContent !== m) motif.textContent = m; incanter.classList.toggle('eteint', !!q.blocage); incanter.setAttribute('aria-disabled', !!q.blocage); incanter.classList.toggle('pret', !q.blocage); const max = E.jeu.magic?.max || 1; C.regler(borne(now / max), seq.length >= 2 ? q.cout / max : 0); const s = String(Math.floor(now)); if (vu !== s + '/' + max) { vu = s + '/' + max; magie.replaceChildren(html('b', '', s), document.createTextNode(` / ${max}`), html('span', '', T(K('parMinute'), { n: Math.round((E.jeu.magic?.regenPerMin || 0) * 10) / 10 }).replace('.', lang() === 'en' ? '.' : ','))); magie.setAttribute('aria-label', `${T(K('magie'))} ${s} / ${max}`); } B.actif = q.blocage ? .3 + .08 * seq.length : 1; }
    function changee() { loges.forEach((l, i) => { const k = seq[i]; l.posee = !!k && !l.vole; l.p.groupe.visible = !!k; if (k && l.p.id !== k) { l.p.id = k; l.p.changer('rune.' + k); } if (!k) l.vole = false; }); dire(); }

    /* --- tracé --- */
    const ray = new THREE.Raycaster(), souris = new THREE.Vector2(), o = V3(), dv = V3();
    const surTable = (x, y) => { const b = dom.getBoundingClientRect(); souris.set((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2); ray.setFromCamera(souris, E.camera); B.disque.updateWorldMatrix(true, false); o.copy(ray.ray.origin); dv.copy(o).add(ray.ray.direction); B.disque.worldToLocal(o); B.disque.worldToLocal(dv); dv.sub(o); const k = (.03 - o.z) / dv.z; return [o.x + dv.x * k, o.y + dv.y * k]; };
    const monde = (p, z = .06) => B.disque.localToWorld(V3(p[0], p[1], z)), trait1 = B.main, tu = trait1.userData.u;
    puits.addEventListener('pointerdown', (e) => { if (e.button || occupe || mode !== 'table' || trace) return; e.preventDefault(); puits.focus({ preventScroll: true }); try { puits.setPointerCapture(e.pointerId); } catch { /* doigt déjà levé */ } const p = surTable(e.clientX, e.clientY); trace = { id: e.pointerId, ecran: [{ x: e.clientX, y: e.clientY }], P: [p] }; efface++; tu.f.value = 1; tu.e.value = 0; tu.k.value = 1; tu.tete.value = 1; sale = true; B.onde(...p); });
    puits.addEventListener('pointermove', (e) => { if (!trace || e.pointerId !== trace.id) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const a = trace.ecran.at(-1); if (Math.hypot(q.clientX - a.x, q.clientY - a.y) < 2) continue; trace.ecran.push({ x: q.clientX, y: q.clientY }); trace.P.push(surTable(q.clientX, q.clientY)); sale = true; } });
    let efface = 0; const fin = (e) => { if (!trace || e.pointerId !== trace.id) return; const t = trace; trace = null; lacher(t); }; puits.addEventListener('pointerup', fin); puits.addEventListener('pointercancel', fin);
    const dissiper = async (d = .45) => { const m = ++efface; await anime(d, (v) => { if (m !== efface) return; tu.e.value = v; tu.f.value = 1 - v; }, (v) => v); if (m === efface) trait1.visible = false; };
    async function lacher(t) {
      if (t.ecran.length < 8) return dissiper(.25); const r = recognizeRune(t.ecran); if (!r) { E.dire(T(K('pasReconnu')), 'non'); t.P.filter((_, i) => i % 5 === 0).forEach((p) => feux.lance(monde(p), '#b07aff', { n: 2, force: .7, poids: .6, taille: .07, vie: .7 })); B.secoue = 1; return dissiper(); }
      son(soundClick); if (seq.length >= RUNES_MAX) { E.dire(T(K('plein')), 'non'); return dissiper(); } poser(r.key, t.P);
    }
    /* Le trait devient la rune parfaite, puis une pierre qui vole jusqu'à son logement */
    async function poser(k, P0) {
      const i = seq.length, l = loges[i], A = regulier(P0, 90), Z = regulier(RUNES[k].variants[0].map(versDisque), 90), m = ++efface; montre = null; l.vole = true; seq = [...seq, k]; changee(); l.p.groupe.visible = false; tu.tete.value = -9;
      await anime(.26, (v) => { if (m === efface) trait1.ecrire(A.map((a, j) => [a[0] + (Z[j][0] - a[0]) * v, a[1] + (Z[j][1] - a[1]) * v])); }); if (m === efface) { trait1.visible = true; tu.f.value = 1.5; B.onde(0, 0); } if (seq[i] !== k) { l.vole = false; return; }
      const dep = monde([0, 0], .45), g = l.p.groupe, e0 = l.ech * 3; g.visible = true; g.position.copy(dep);
      anime(.24, (v) => { if (m === efface) tu.f.value = 1.5 * (1 - v); }).then(() => { if (m === efface) trait1.visible = false; });
      await anime(.5, (v) => { if (seq[i] !== k) return; g.position.lerpVectors(dep, l.base, v); g.position.addScaledVector(R.av, -.75 * Math.sin(v * Math.PI) ** .5); g.scale.setScalar(e0 + (l.ech * .86 - e0) * file(v)); if (!E.calme && v < .95) feux.lance(g.position, '#c79bff', { n: 1, force: .25, poids: .2, taille: .07, vie: .5 }); });
      l.vole = false; if (seq[i] !== k) return; l.posee = true; l.flash = 1; feux.lance(l.base, '#ffd98a', { n: 16, force: 1, poids: 1.4, taille: .08, vie: .55, rayon: .05 });
    }

    /* --- incantation --- */
    async function jeter() {
      if (occupe || mode !== 'table') return; const q = lire(); if (q.blocage) { incanter.classList.remove('non'); void incanter.offsetWidth; incanter.classList.add('non'); if (!motif.textContent) E.dire(T(K('runes')), 'non'); return; }
      occupe = true; dom.dataset.occupe = 1; montre = null; B.guider(null); const demande = demandeSort({ sort: q.sort, seq, target: cible, face }), c0 = monde([0, 0], .35), dep = loges.map((l) => l.p.groupe.position.clone()); son(soundCharge); B.vite = 1; B.actif = 1.3;
      await anime(.6, (v) => { loges.forEach((l, i) => { if (!seq[i]) return; const a = i / seq.length * 6.283 + v * 5, r = .75 * (1 - v * .9), p = c0.clone().addScaledVector(R.dr, Math.cos(a) * r).addScaledVector(R.ha, Math.sin(a) * r); l.p.groupe.position.lerpVectors(dep[i], p, Math.min(1, v * 1.8)); l.p.groupe.scale.setScalar(l.ech * (.86 + .5 * Math.sin(v * 3.14)) * (1 - .6 * v ** 4)); }); });
      feux.lance(c0, '#e3ccff', { n: 60, force: 2.6, poids: .6, haut: 0, etale: 1, taille: .14, vie: .8 }); const r = E.jeu.incanter(demande); occupe = false; delete dom.dataset.occupe; B.vite = 0;
      if (partie(r)) { loges.forEach((l) => { l.p.groupe.visible = false; l.posee = false; }); return E.fermer(); } E.dire(T(K('refus')), 'non'); changee();
    }

    /* --- grimoire --- */
    const zonesG = []; const peindre = peintre({ T, nom: nomSort, effet });
    function articles() { const act = SPELLS.filter((s) => s.enabled !== false), c = act.filter((s) => sus().includes(s.key)), F = Object.entries(E.jeu.team?.faceMods || {}).map(([slot, m]) => ({ slot: Number(slot), curse: m.kind === 'curse', gold: m.gold })).filter((m) => m.slot >= 1 && m.slot <= 6).sort((a, b) => a.slot - b.slot); return [...c.map((sort) => ({ sort })), ...F.map((marque) => ({ marque })), ...Array.from({ length: Math.max(0, act.length - c.length) }, () => ({ inconnu: true }))]; }
    const empreinte = () => JSON.stringify([sus(), E.jeu.team?.faceMods || {}, E.haute, lang()]);
    function reglerLivre(debut) { marqueLivre = empreinte(); return G.regler({ parPage: E.haute ? 2 : 3, liste: articles(), nom: nomSort, effet, vide: '', dessiner: peindre, disponible: () => false, debut }); }
    function zonesPage() { for (const z of zonesG.splice(0)) { z.el.retirer(); G.livre.remove(z.m); z.m.geometry.dispose(); } if (mode !== 'livre') return; for (const { c, i, r } of G.recettes()) { if (!r.sort || (E.haute && c !== cote)) continue; const m = G.cadre(c, i), el = E.zone(m, { nom: T(K('choisir'), { nom: nomSort(r.sort) }), clic: () => preparer(r.sort), marge: 0, classe: 'z-page' }); zonesG.push({ m, el }); } bAvant.disabled = !G.page && !(E.haute && cote); bApres.disabled = G.page + 2 >= G.pages && !(E.haute && !cote); }
    async function ouvrirLivre() { if (occupe || mode !== 'table' || trace) return; mode = 'livre'; dom.dataset.mode = 'livre'; cote = 0; decaler(); choix(); G.groupe.visible = true; await reglerLivre(true); if (mode !== 'livre') return; zonesPage(); if (E.libre) bFin.focus({ preventScroll: true }); }
    async function feuilleter(s) { if (mode !== 'livre' || G.tourne) return; if (E.haute && (s > 0 ? !cote : cote)) { cote = s > 0 ? 1 : 0; decaler(); return zonesPage(); } if (E.haute) cote = s > 0 ? 0 : 1; const m = G.tourner(s); if (E.haute) decaler(); await m; zonesPage(); }
    function fermerLivre() { if (mode !== 'livre') return; mode = 'table'; dom.dataset.mode = 'table'; G.poser(); G.groupe.visible = false; zonesPage(); dire(); if (E.libre) zLivre.focus({ preventScroll: true }); }
    function preparer(s) { seq = []; choisi = s; montre = null; cible = face = null; fermerLivre(); changee(); if (E.libre) puits.focus({ preventScroll: true }); }
    E.ecoute(window, 'keydown', (e) => { if (!E.libre) return; if (mode === 'livre') { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermerLivre(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); feuilleter(e.key === 'ArrowRight' ? 1 : -1); } } else if (e.key === 'Backspace' && seq.length && !occupe) { e.preventDefault(); seq = seq.slice(0, -1); changee(); } }, true);

    let clePierres = ''; function sertir() { const c = RUNE_KEYS.filter((k) => connues().includes(k)), m = c.join(); if (m === clePierres && m) return; clePierres = m; pierres.forEach(({ p, z }, i) => { const k = c[i] || null; p.cle = k; p.changer(k ? 'rune.' + k : 'inconnue'); p.terne = k ? 1 : .22; z.setAttribute('aria-label', k ? T(K('rune'), { nom: nomRune(k) }) : T(K('runeInconnue'))); }); }
    function vierge() { jeton++; seq = []; cible = face = choisi = montre = null; occupe = false; delete dom.dataset.occupe; trace = null; efface++; trait1.visible = false; B.vite = 0; B.guider(null); loges.forEach((l) => { l.vole = false; l.flash = 0; }); if (mode === 'livre') { mode = 'table'; G.poser(); G.groupe.visible = false; zonesPage(); } dom.dataset.mode = 'table'; fiche.dataset.m = '-'; vu = 0; }
    let ph = 0; const p = V3();
    return {
      ouvrir() { vierge(); clePierres = ''; qui = E.jeu.teamIdx; placer(); E.vue(vue, 5); },
      rafraichir(J) { if (!J?.team) return; if (qui !== J.teamIdx) { vierge(); qui = J.teamIdx; clePierres = ''; } sertir(); changee(); if (mode === 'livre' && marqueLivre !== empreinte()) reglerLivre(false).then(zonesPage); },
      fermer() { vierge(); },
      maj(t, dt) {
        if (forme !== [E.l, E.h].join()) { placer(); E.vue(vue, 9); if (mode === 'livre') { cote = 0; decaler(); reglerLivre(true).then(zonesPage); } dire(); }
        if ((ph += dt) > .25) { ph = 0; if (!occupe && E.jeu.team) blocage(); }
        if (sale && trace) { sale = false; const L = trace.P.length > 1 ? trace.P : [trace.P[0], [trace.P[0][0] + .001, trace.P[0][1]]]; trait1.ecrire(L.length > 500 ? regulier(L, 500) : L); trait1.visible = true; if (!E.calme) feux.lance(monde(L.at(-1)), Math.random() > .4 ? '#c79bff' : '#8fe2ff', { n: 2, force: .5, poids: .9, taille: .07, vie: .55 }); }
        B.secoue = Math.max(0, (B.secoue || 0) - dt * 2.4); B.disque.rotation.z = E.calme ? 0 : Math.sin(B.secoue * 26) * .02 * B.secoue; B.maj(t, dt, !!trace || occupe || mode !== 'table'); C.maj(t, dt); D.maj(t, dt, B.vite); D.force.value = .35 + .5 * B.actif * (B.vite ? 2 : 1);
        loges.forEach((l, i) => { l.flash = Math.max(0, (l.flash || 0) - dt * 2); l.halo.userData.u.f.value = .9 * l.flash + (l.tour ? .35 + .15 * Math.sin(t * 4) : 0); l.halo.userData.u.z.value = 1.7 * l.ech; l.signe.material.color.setScalar(l.tour ? 1.1 + .25 * Math.sin(t * 4) : .55); if (l.posee && !occupe) { p.copy(l.base).addScaledVector(R.ha, E.calme ? 0 : .012 * Math.sin(t * 1.7 + i)); l.p.groupe.position.copy(p); l.p.groupe.scale.setScalar(l.ech * .86 * (1 + .12 * l.flash)); l.p.on = .35 + l.flash; } l.p.maj(dt); });
        for (const c of [annuler, vider, ...des, ...equipes]) if (c.g.visible) c.p.maj(dt); feux.maj(dt);
        ferme.v += (ferme.vise - ferme.v) * (1 - Math.exp(-dt * 9)); if (ferme.rot) { ferme.position.copy(ferme.base).addScaledVector(R.ha, E.calme ? 0 : .02 * Math.sin(t * 1.3)); ferme.quaternion.copy(ferme.rot); ferme.rotateY(-.42 + .06 * Math.sin(t * .8) + .3 * ferme.v); ferme.rotateX(-.08); ferme.scale.setScalar(ferme.ech * (1 + .08 * ferme.v)); hFerme.userData.u.f.value = .28 + .5 * ferme.v; hFerme.userData.u.z.value = 2.2 * ferme.scale.x; }
        const lu = mode === 'livre'; ombre += ((lu ? .72 : 0) - ombre) * (1 - Math.exp(-dt * 7)); voile.material.opacity = ombre; voile.visible = ombre > .01; const f = .93 + .07 * Math.sin(t * 9) * Math.sin(t * 5.3); E.lampes[1].intensity = 22 * f; E.lampes[2].intensity = 22 * (1.86 - f); E.lampes[0].position.z = lu ? 4.9 : 2.4; E.lampes[0].color.set(lu ? '#ffdcae' : '#a56bff'); E.lampes[0].intensity = lu ? 12 : 6 + 5 * B.actif + 20 * B.vite;
      },
      essai: { poser: (k) => poser(k, RUNES[k].variants[0].map(versDisque)), lire, ouvrirLivre, fermerLivre, feuilleter, preparer, jeter, montrer: (k) => { montre = k; dire(); }, get seq() { return seq; }, get occupe() { return occupe; }, puits: () => puits.getBoundingClientRect(), table: B },
    };
  } };
