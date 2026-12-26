/* LE PONTON DU TROC (jeu en ligne). Deux moments dans le même décor, la caméra glisse de l'un à l'autre :
   le quai : les autres équipes attendent, on touche un héros pour négocier ; les offres reçues et envoyées pendent aux cordes, on touche une lettre pour l'ouvrir ;
   le comptoir : à gauche mon étal, à droite celui de l'autre équipe, au milieu la grande balance. On touche un objet : il saute sur le plateau, ou en revient.
   Données et actions : E.jeu, préparé par Troc3D.jsx (useTroc, partagé avec la fenêtre classique). Le moment vient de E.jeu.target : null = quai. */
import { THREE, borne } from '../socle/index.js';
import { ITEMS } from '../../data/items';
import { characterById } from '../../data/characters';
import { PACT_MAX_TURNS, PACT_MIN_TURNS } from '../../logic/pacts';
import { bornerOr, bornerTours, etalage } from '../../components/Online/useTroc';
import { heros } from '../page/heros.js';
import { gerbe } from './commun/objets.js';
import { CADRES, TAN, V, X0, cases, forme as formeDe, rangement, recul } from './troc/cadre.js';
import { corde, ecriteau, lampion, ponton } from './troc/ponton.js';
import { balance, combien, dessous, etal, lambrequin, lettre, objet, pacte, tresor } from './troc/volumes.js';
import { bulleObjet, contenu, echappe, feuilleLettre, feuilleOffre, nomObjet, rarete } from './troc/papiers.js';
import './troc.css';

const balise = (n, c, h = '') => { const e = document.createElement(n); e.className = c; e.innerHTML = h; return e; };
const cleHeros = (q) => `${q.character || q.emoji}|${q.color}`; const COTES = ['give', 'want'];

export default { id: 'troc', nom: 'm3d.troc.nom', vue: { cible: [0, 2.42, 0], dist: 12.3, az: 0, el: 4 },
  lumiere: { cle: ['#ffd0a0', 2.5], contre: ['#ff8a5c', 2.1], hemi: ['#c7a4ff', '#6a2c4e', 0.95], lampes: [['#ffb060', 20, 9, -3, 4, 3], ['#ffb060', 20, 9, 3, 4, 3], ['#ffa24a', 18, 9, 0, 2, 4], ['#a35bff', 14, 9, 0, 4, -2]], brume: ['#7a3560', 26, 95] },
  *construire(E) {
    const { scene, dom, camera, T } = E;
    const quai = yield* ponton(E, X0); yield; const feux = gerbe(160, true); scene.add(feux);

    /* ---------- le décor propre à chaque forme d'écran ---------- */
    const decors = {}; let F = ''; let C = null; let D = null;
    function* monter(f) {
      const c = CADRES[f]; const G = new THREE.Group(); const Q = new THREE.Group(); const M = new THREE.Group(); M.position.x = X0; G.add(Q, M); const d = { groupe: G, quai: Q, comptoir: M };
      d.cordes = c.quai.cordes.map((q, i) => { const o = corde(q, f === 'haute' ? [-1, 1] : i ? [1] : [-1, 1]); Q.add(o.groupe); const e = ecriteau(E, T(i ? 'm3d.troc.envoyees' : 'm3d.troc.recues'), 2.5, { haut: 0.46 }); e.position.set(q.x + (q.dx || 0), q.y + 0.42, -0.6); Q.add(e); return { ...q, point: o.point }; }); yield;
      for (const s of [-1, 1]) Q.add(lampion(s * (c.quai.l - 0.42), c.quai.rangs > 1 ? 2.6 : 2.5, -0.4, 1.1));
      if (c.quai.rangs > 1) { d.estrade = etal({ y: c.quai.estrade - 0.12, cols: 6, rangs: 0, pas: 0.98, haut: 0.1 }, 1).groupe; d.estrade.position.z = -0.9; Q.add(d.estrade); }
      const b = c.comptoir; d.B = balance(b.balance); d.B.groupe.position.z = 0.55; M.add(d.B.groupe); yield;
      d.etals = [-1, 1].map((s) => { const o = etal(b.etal, s, f === 'haute' ? b.etal.y - 0.35 : 0); o.groupe.position.set(s * b.etal.x, 0, -0.75); M.add(o.groupe); return o; }); yield;
      d.or = d.B.plats.map((p) => { const o = tresor(b.balance.r); p.add(o.mesh); return o; }); d.pactes = d.B.plats.map((p) => { const o = pacte(); const e = b.balance.pacte || 1; const g = new THREE.Group(); g.position.set(0, d.B.L - 0.42 * e * e, 0.2); g.scale.setScalar(e); g.add(o.groupe); p.add(g); return o; }); scene.add(G); return d;
    }
    const caler = (f) => { if (!decors[f]) { const g = monter(f); let r = g.next(); while (!r.done) r = g.next(); decors[f] = r.value; } return decors[f]; };
    { const f = formeDe(E.l, E.h); decors[f] = yield* monter(f); decors[f].groupe.visible = false; } yield;

    /* ---------- les équipes ---------- */
    const troupe = new Map(); const heroDe = (q) => { const k = cleHeros(q); if (!troupe.has(k)) { const h = heros(characterById(q.character), q.color, q.emoji, camera); h.groupe.visible = false; scene.add(h.groupe); const hit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.36, 0.3)); hit.position.y = 0.66; hit.visible = false; h.groupe.add(hit); troupe.set(k, { h, hit, but: V(0, 0, 0), de: V(0, 0, 0), u: 1, s: 1, bs: 1, r: 0, br: 0, sur: false, vu: 0, joie: 0 }); } return troupe.get(k); };
    for (const q of E.equipes || []) { heroDe(q); yield; }

    /* ---------- le calque ---------- */
    const el = (n, c, h) => { const e = balise(n, c, h); dom.append(e); return e; };
    const invite = el('p', 'invite', echappe(T('m3d.troc.choisis'))); const pInvite = V(0, 0, 0.5); E.ancre(pInvite, invite); const bas = el('p', 'pied', echappe(T('mobile.tradeFoot')));
    const cotesQuai = [0, 1].map((i) => { const o = { page: 0, L: [], pVide: V(0, 0, 0), pNb: V(0, 0, 0), pf: [V(0, 0, 0), V(0, 0, 0)] }; o.vide = el('p', 'vide-corde', echappe(T(i ? 'm3d.troc.aucuneEnvoyee' : 'm3d.troc.aucuneRecue'))); E.ancre(o.pVide, o.vide); o.nb = el('span', 'compte'); E.ancre(o.pNb, o.nb); o.fleches = [-1, 1].map((s, j) => { const b = el('div', 'tour-page', `<button type="button" class="fleche${s > 0 ? ' droite' : ''}" aria-label="${echappe(T(s < 0 ? 'm3d.troc.lettresAvant' : 'm3d.troc.lettresApres'))}"></button>`); b.firstChild.onclick = () => { E.jeu.clic(); o.page += s; accorderLettres(); }; E.ancre(o.pf[j], b); return b; }); return o; });
    const retour = el('button', 'bouton sombre retour', echappe(T('m3d.troc.changer'))); retour.type = 'button'; retour.onclick = () => { E.jeu.clic(); E.jeu.choisirPartenaire(null); };
    const cotes = COTES.map((nom, i) => {
      const o = { nom, i, s: i ? 1 : -1, objets: new Map(), rang: [], pEns: V(0, 0, 0), pOr: V(0, 0, 0), pPacte: V(0, 0, 0), pVide: V(0, 0, 0), team: null };
      o.enseigne = el('div', 'enseigne', `<span>${echappe(T(i ? 'm3d.troc.jeDemande' : 'm3d.troc.jeDonne'))}</span><strong><i></i><b></b></strong>`); E.ancre(o.pEns, o.enseigne); o.vide = el('p', 'vide-etal', echappe(T('m3d.troc.sacVide'))); E.ancre(o.pVide, o.vide);
      o.or = el('div', 'or-cote', `<button type="button" class="rond moins" aria-label="${echappe(T('m3d.troc.moins'))}"></button><label class="prix"><input type="number" inputmode="numeric" min="0" aria-label="${echappe(T(i ? 'm3d.troc.orDemande' : 'm3d.troc.orDonne'))}"><small></small></label><button type="button" class="rond plus" aria-label="${echappe(T('m3d.troc.plus'))}"></button>`); E.ancre(o.pOr, o.or); o.champ = o.or.querySelector('input'); o.sur = o.or.querySelector('small');
      const mettre = (v) => E.jeu[i ? 'setWant' : 'setGive']((q) => ({ ...q, gold: bornerOr(v, o.team?.money ?? 0) })); const plus = (d) => { const v = bornerOr(E.jeu[nom].gold + d, o.team?.money ?? 0); if (v !== E.jeu[nom].gold) mettre(v); return v; };
      o.champ.oninput = () => mettre(o.champ.value); o.champ.onfocus = () => o.champ.select(); o.champ.onblur = () => { o.champ.value = E.jeu[nom]?.gold ?? 0; }; o.champ.onkeydown = (e) => { if (e.key === 'Enter') o.champ.blur(); };
      for (const b of o.or.querySelectorAll('button')) { // appui long : la somme défile, de plus en plus vite
        const d = b.classList.contains('plus') ? 1 : -1; let fil = 0; let n = 0; const lacher = () => { clearTimeout(fil); fil = 0; }; const suite = () => { n += 1; plus(d * (n > 22 ? 10 : n > 10 ? 5 : 1)); fil = setTimeout(suite, 90); };
        b.onpointerdown = (e) => { if (e.button || b.disabled) return; E.jeu.clic(); n = 0; plus(d); clearTimeout(fil); fil = setTimeout(suite, 420); }; b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = lacher; b.onclick = (e) => { if (!e.detail) { E.jeu.clic(); plus(d); } }; (o.lacher ||= []).push(lacher); // e.detail nul : clavier ou lecteur d'écran
      }
      o.pacte = el('div', 'pacte', `<button type="button" class="cachet" aria-pressed="false"><i></i><span></span></button><div class="tours"><button type="button" class="rond moins" aria-label="${echappe(T('m3d.troc.toursMoins'))}"></button><b></b><button type="button" class="rond plus" aria-label="${echappe(T('m3d.troc.toursPlus'))}"></button></div>`); E.ancre(o.pPacte, o.pacte);
      const regle = (f) => { E.jeu.clic(); E.jeu[i ? 'setWant' : 'setGive'](f); }; o.pacte.querySelector('.cachet').onclick = () => regle((q) => ({ ...q, pact: !q.pact })); o.pacte.querySelectorAll('.tours button').forEach((b, j) => { b.onclick = () => regle((q) => ({ ...q, pactTurns: bornerTours(q.pactTurns + (j ? 1 : -1)) })); }); return o;
    });
    const offre = el('section', 'offre', `<div class="feuille parchemin"></div><button type="button" class="bouton envoyer">${echappe(T('m3d.troc.sceller'))}</button>`); const pOffre = V(0, 0, 0); E.ancre(pOffre, offre); const feuille = offre.firstChild; const bEnvoyer = offre.lastChild; bEnvoyer.onclick = () => envoyer();
    const bulle = el('div', 'bulle'); bulle.hidden = true; const aBulle = E.ancre(V(0, 0, 0), bulle, { dy: -12 });
    const fond = el('div', 'fond'); fond.hidden = true; const fiche = el('article', 'lettre-ouverte parchemin'); fiche.hidden = true; fiche.setAttribute('role', 'group');

    const deborde = (e) => { const f = () => e.classList.toggle('deborde', e.scrollHeight - e.clientHeight - e.scrollTop > 6); if (!e.onscroll) e.onscroll = f; f(); }; // un fondu dit qu'il reste à lire

    /* ---------- état du lieu ---------- */
    let mode = ''; let ouverte = null; let occupe = false; let jeton = 0; let vise = null; let marqueQuai = ''; let marqueEtal = ['', '']; let connues = null; let cx = 0; let angle = 0; const faites = new Set(); const lettres = new Map(); let gens = []; let facteur = 1;
    const autres = () => E.jeu.teams.map((q, i) => ({ q, i })).filter(({ q, i }) => q && i !== E.jeu.teamIdx);
    const envoler = (o, but) => { if (o.but.distanceTo(but) > 0.02) { o.de.copy(o.h.groupe.position); o.but.copy(but); o.u = E.calme ? 1 : 0; } };

    function cadrer(v = 3) { const c = mode === 'comptoir' ? C.comptoir : C.quai; const d = recul(c.l, c.h, camera.aspect); E.vue({ cible: [mode === 'comptoir' ? X0 : 0, c.y, 0], dist: d, az: 0, el: 4 }, v); dom.style.setProperty('--u', `${(E.h / (2 * d * Math.max(1, 1.6 / camera.aspect) * TAN)).toFixed(2)}px`); }
    function format() {
      F = `${E.l}x${E.h}`; const f = formeDe(E.l, E.h); C = CADRES[f]; D = caler(f); for (const k in decors) decors[k].groupe.visible = decors[k] === D; dom.dataset.forme = f; const c = C.comptoir; const q = C.quai;
      cotesQuai.forEach((o, i) => { const r = q.cordes[i]; o.pVide.set(r.x, r.y - 0.72, -0.5); o.pNb.set(r.x + (r.dx || 0) + 1.36, r.y + 0.44, -0.4); o.pf.forEach((p, j) => p.set(r.x + (j ? 1 : -1) * (r.l / 2 - 0.02), r.y - 0.72, -0.4)); }); pInvite.y = q.invite;
      cotes.forEach((o) => { const s = o.s; o.pEns.set(X0 + s * c.enseigne.x, c.enseigne.y, 0); o.pOr.set(X0 + s * c.balance.bras, c.or, 0.55); o.pPacte.set(X0 + s * c.pacte.x, c.pacte.y, 0); o.pVide.set(X0 + s * c.etal.x, c.etal.y + (Math.floor(c.etal.rangs / 2) + 0.42) * c.etal.haut, 0); }); pOffre.set(X0, c.lettre.y, 0.6);
      dom.style.setProperty('--l-offre', c.lettre.l); dom.style.setProperty('--h-offre', c.lettre.h); dom.style.setProperty('--l-ens', c.enseigne.l); dom.style.setProperty('--l-pacte', c.pacte.l); dom.style.setProperty('--l-etal', c.etal.cols * c.etal.pas);
      marqueEtal = ['', '']; marqueQuai = ''; for (const l of lettres.values()) l.o.groupe.scale.setScalar(q.lettre); accorder(true); cadrer(60);
    }

    /* ---------- le quai ---------- */
    function accorderGens(vite) {
      const J = E.jeu; const L = autres(); const c = C.quai; const m = JSON.stringify([L.map(({ q, i }) => [i, q.name, cleHeros(q)]), mode, J.target, J.teamIdx, F]); if (m === marqueQuai) return; marqueQuai = m;
      for (const g of gens) { g.zone.retirer(); g.fil.retirer(); } for (const o of troupe.values()) { o.ici = false; o.sur = false; }
      const deux = c.rangs > 1 && L.length > 3; const n = L.length; if (D.estrade) D.estrade.visible = deux; const devant = deux ? 3 : n; const w = C.comptoir.heros;
      gens = L.map(({ q, i }, k) => {
        const o = heroDe(q); o.ici = true; const arriere = k >= devant; const ligne = arriere ? n - devant : devant; const r = arriere ? k - devant : k; const x = (r - (ligne - 1) / 2) * c.pas; const avec = mode === 'comptoir' && i === J.target; const p = avec ? V(X0 + w.x, D.etals[1].haut, -0.8) : V(x, arriere ? c.estrade : 0, arriere ? -0.8 : deux ? 1.1 : 0.35);
        o.bs = avec ? w.s : c.heros * (deux ? 0.77 : 1); o.br = avec ? -0.42 : -x * 0.07; if (vite || !o.h.groupe.visible) { o.but.copy(p); o.de.copy(p); o.h.groupe.position.copy(p); o.u = 1; o.s = o.bs; o.r = o.br; o.h.groupe.scale.setScalar(o.s); } else envoler(o, p); o.h.groupe.visible = true;
        const zone = E.zone(o.hit, { nom: T('m3d.troc.negocier', { nom: q.name }), marge: 0, clic: () => { if (occupe || ouverte || mode !== 'quai') return; J.clic(); o.joie = 1; E.jeu.choisirPartenaire(i); }, survol: (v) => { o.sur = v; nom.classList.toggle('vise', v); } });
        const nom = balise('div', 'ruban', '<i></i><b></b>'); nom.style.setProperty('--c', q.color || '#d9a441'); nom.lastChild.textContent = q.name || '?'; nom.classList.toggle('long', (q.name || '').length > 15); const pied = V(x, p.y - 0.24, p.z + 0.3); const fil = E.ancre(pied, nom); zone.hidden = nom.hidden = mode !== 'quai' || !!ouverte; return { i, o, zone, nom, fil };
      });
      if (J.me) { const o = heroDe(J.me); if (!L.some(({ q }) => cleHeros(q) === cleHeros(J.me))) { o.ici = true; o.but.set(X0 - w.x, D.etals[0].haut, -0.8); o.h.groupe.position.copy(o.but); o.u = 1; o.s = o.bs = w.s; o.r = o.br = 0.42; o.h.groupe.visible = true; } }
      for (const o of troupe.values()) if (!o.ici) o.h.groupe.visible = false;
    }
    const listes = () => [E.jeu.received, E.jeu.mine].map((L) => L.filter((t) => !faites.has(t.id)));
    function accorderLettres(anime = true) {
      const J = E.jeu; const q = C.quai; const gardees = new Set();
      listes().forEach((L, i) => {
        const o = cotesQuai[i]; const r = D.cordes[i]; const pages = Math.max(1, Math.ceil(L.length / r.n)); o.page = Math.max(0, Math.min(pages - 1, o.page)); const vues = L.slice(o.page * r.n, (o.page + 1) * r.n); const libre = mode === 'quai' && !ouverte;
        vues.forEach((tr, k) => {
          const autre = J.teams[i ? tr.to_idx : tr.from_idx]; const cle = `${tr.id}|${autre?.name}|${autre?.color}|${autre?.character}`; gardees.add(cle); let l = lettres.get(cle);
          if (!l) { const v = lettre(autre, { envoyee: !!i }); const g = v.groupe; g.scale.setScalar(q.lettre); scene.add(g); const hit = new THREE.Mesh(new THREE.BoxGeometry(v.l, v.h, 0.1)); hit.position.y = -v.h / 2; hit.visible = false; g.add(hit); l = { id: tr.id, o: v, x: 0, y: 0, bx: 0, by: 0, k: anime ? 0 : 1, sur: false, s: 0, recue: !i }; l.zone = E.zone(hit, { nom: T(i ? 'm3d.troc.revoir' : 'm3d.troc.lire', { nom: autre?.name || '?' }), marge: 0, clic: () => { if (occupe) return; E.jeu.clic(); ouvrirLettre(l.id); }, survol: (s) => { l.sur = s; } }); lettres.set(cle, l); l.neuve = true; }
          const [x, y] = r.point(0.5 + (k - (vues.length - 1) / 2) / (r.n + (r.n > 4 ? 0.1 : 0.35))); l.bx = x; l.by = y - 0.03; if (l.neuve) { l.x = x; l.y = y + (anime ? 1.6 : 0); l.neuve = false; } l.zone.hidden = !libre; l.ph = k * 1.7 + i;
        });
        o.L = L; o.vide.hidden = !!L.length || mode !== 'quai' || !!ouverte; o.nb.hidden = !L.length || mode !== 'quai' || !!ouverte; o.nb.textContent = L.length; o.fleches.forEach((b, j) => { b.hidden = !libre || (j ? o.page >= pages - 1 : o.page <= 0); });
      });
      for (const [k, l] of lettres) if (!gardees.has(k) && !l.part) { l.zone.retirer(); scene.remove(l.o.groupe); l.o.jeter(); lettres.delete(k); }
    }
    const lettreDe = (id) => [...lettres.values()].find((l) => l.id === id);
    const trouver = (id) => { const L = listes(); for (const i of [0, 1]) { const n = L[i].findIndex((t) => t.id === id); if (n >= 0) return { tr: L[i][n], n, i, L: L[i] }; } return null; };
    function ecrireLettre() { const q = trouver(ouverte); if (!q) return false; const f = fiche.querySelector(':focus')?.dataset.fait; const h = fiche.querySelector('.cotes')?.scrollTop || 0; const h2 = feuilleLettre(E, q.tr, !q.i, q.n + 1, q.L.length); if (h2 !== ecrireLettre.vu) { ecrireLettre.vu = h2; fiche.innerHTML = h2; fiche.querySelector('.cotes').scrollTop = h; requestAnimationFrame(() => { const c = fiche.querySelector('.cotes'); if (c) deborde(c); }); if (f) fiche.querySelector(`[data-fait=${f}]`)?.focus({ preventScroll: true }); } fiche.setAttribute('aria-label', fiche.querySelector('h2').textContent); fiche.style.setProperty('--c', E.jeu.teams[q.i ? q.tr.to_idx : q.tr.from_idx]?.color || '#c9803a'); return true; }
    function montrer() { const libre = mode === 'quai' && !ouverte; dom.dataset.mode = mode; dom.dataset.lettre = ouverte != null ? 1 : 0; invite.hidden = !libre || !gens.length; bas.hidden = !libre; for (const g of gens) g.zone.hidden = g.nom.hidden = !libre; const c = mode === 'comptoir'; for (const o of cotes) { o.enseigne.hidden = !c; o.or.hidden = !c || occupe; o.pacte.hidden = !c || occupe || !E.jeu.hasDiplo; o.vide.hidden = !c || o.objets.size > 0; for (const p of o.objets.values()) { p.zone.hidden = !c || occupe; if (p.nb) p.nb.hidden = !c; } } offre.hidden = !c; retour.hidden = !c || occupe; if (!c) viser(null); }
    function ouvrirLettre(id) { const v = ouverte; ouverte = id; ecrireLettre.vu = null; if (!ecrireLettre()) { ouverte = v; return; } fiche.hidden = fond.hidden = false; fiche.classList.remove('entre'); void fiche.offsetWidth; fiche.classList.add('entre'); accorderLettres(); montrer(); fiche.querySelector('.bouton:not(.sombre), .bouton')?.focus({ preventScroll: true }); }
    function fermerLettre() { if (ouverte == null) return; const id = ouverte; ouverte = null; fiche.hidden = fond.hidden = true; accorderLettres(); montrer(); if (E.libre) (lettreDe(id)?.zone || gens[0]?.zone)?.focus({ preventScroll: true }); }
    function repondre(statut) {
      const id = ouverte; const q = trouver(id); if (!q || occupe) return; E.jeu.clic(); const l = lettreDe(id); faites.add(id); const mien = jeton;
      if (l) { l.part = statut; l.pt = 0; l.zone.hidden = true; if (statut === 'accepted') feux.lance(l.o.groupe.position.clone().add(V(0, -0.6, 0.3)), '#ffd36a', { n: 40, force: 3, vie: 1.1, taille: 0.16, poids: 3, rayon: 0.4 }); } fermerLettre();
      E.jeu.repondre(id, statut).then((ok) => { if (!ok) { faites.delete(id); if (l) { l.part = null; l.pt = 0; } } if (mien !== jeton) return; if (ok) E.dire(T({ accepted: 'm3d.troc.acceptee', declined: 'm3d.troc.refusee', cancelled: 'm3d.troc.annulee' }[statut]), statut === 'accepted' ? 'oui' : ''); else { E.dire(T('m3d.sansReponse'), 'non'); accorderLettres(); montrer(); } });
    }
    fiche.addEventListener('click', (e) => { const f = e.target.closest('[data-fait]')?.dataset.fait; if (!f) return; if (f === 'fermer') { E.jeu.clic(); fermerLettre(); } else if (f === 'avant' || f === 'apres') { const q = trouver(ouverte); if (!q) return; E.jeu.clic(); const n = (q.n + (f === 'avant' ? -1 : 1) + q.L.length) % q.L.length; cotesQuai[q.i].page = Math.floor(n / D.cordes[q.i].n); ouvrirLettre(q.L[n].id); fiche.querySelector(`[data-fait=${f}]`)?.focus({ preventScroll: true }); } else repondre(f); }); fond.onclick = fermerLettre;

    /* ---------- le comptoir ---------- */
    function viser(p) { vise = p; bulle.hidden = !p; if (p) { bulle.innerHTML = bulleObjet(E, p.q); aBulle.o = p.tete; } }
    function basculer(o, p) { if (occupe || mode !== 'comptoir') return; const J = E.jeu; J.clic(); const id = p.q.genre === 'bag' ? p.q.cle : p.q.slot; J.basculer(o.nom, p.q.genre, id); viser(p); p.fin = E.t + 2.6; }
    function garnir(o) {
      const J = E.jeu; const team = o.i ? J.teams[J.target] : J.me; o.team = team; if (!team) return; const L = etalage(team).filter((q) => ITEMS[q.cle]); const c = C.comptoir; const e = c.etal;
      const m = JSON.stringify([L, team.color, team.name, F, o.i ? J.target : J.teamIdx]); if (m !== marqueEtal[o.i]) {
        marqueEtal[o.i] = m; o.enseigne.style.setProperty('--c', team.color || '#d9a441'); o.enseigne.querySelector('b').textContent = team.name || '?'; o.enseigne.lastChild.classList.toggle('long', (team.name || '').length > 15);
        const P = cases(e, o.s, L.filter((q) => q.genre === 'bag').length); let b = 0; const X = X0 + o.s * e.x; const sous = []; const ids = new Set(); const l = e.pas * 0.86; const h = e.haut - 0.24;
        for (const q of L) { const [x, y] = q.genre === 'bag' ? P.bag[b++] : P.equip[q.slot] || [0, 0]; const id = `${o.i ? J.target : J.teamIdx}|${q.id}|${q.cle}|${l.toFixed(2)}`; ids.add(id); sous.push([x, e.y + y - 0.005, rarete(q.cle), e.pas]); let p = o.objets.get(id);
          if (!p) { const v = objet(E, q.cle, l, h); const g = v.groupe; scene.add(g); const hit = new THREE.Mesh(new THREE.BoxGeometry(l, h, 0.12)); hit.position.y = h / 2; hit.visible = false; g.add(hit); const tete = new THREE.Object3D(); tete.position.y = h; g.add(tete); p = { v, hit, tete, k: 0, but: 0, s: 0, sur: false, pan: null, vp: V(0, 0, 0), vs: 1, fin: 0, ph: (x * 7 + y * 3) % 6 }; const moi = p; p.zone = E.zone(hit, { nom: nomObjet(q.cle), marge: 1, clic: () => basculer(o, moi), survol: (s) => { moi.sur = s; if (s) viser(moi); else if (vise === moi && E.t > moi.fin) viser(null); } }); const coin = new THREE.Object3D(); coin.position.set(l * 0.4, h * 0.1, 0.1); g.add(coin); p.nb = balise('span', 'nombre'); p.fil = E.ancre(coin, p.nb); p.coin = coin; p.large = l; o.objets.set(id, p); }
          p.q = q; p.place = V(X + x, e.y + y + 0.02, -0.62); if (q.n > 1 && !p.reste) { p.reste = objet(E, q.cle, l, h); p.reste.groupe.visible = false; const x2 = new THREE.Object3D(); x2.position.copy(p.coin.position); p.reste.groupe.add(x2); p.coin2 = x2; scene.add(p.reste.groupe); } p.reste?.groupe.position.copy(p.place); }
        for (const [id, p] of o.objets) if (!ids.has(id)) { if (vise === p) viser(null); p.zone.retirer(); p.fil.retirer(); scene.remove(p.v.groupe); p.v.jeter(); if (p.reste) { scene.remove(p.reste.groupe); p.reste.jeter(); } p.hit.geometry.dispose(); o.objets.delete(id); }
        if (o.sous) { scene.remove(o.sous); o.sous.traverse((x) => x.geometry?.dispose()); } o.sous = dessous(sous); o.sous.position.set(X, 0, -0.62); scene.add(o.sous);
        if (o.toile) { scene.remove(o.toile.mesh); o.toile.mesh.geometry.dispose(); } o.toile = lambrequin(D.etals[o.i].l + 0.3, team.color || '#c9803a'); o.toile.mesh.position.set(X, D.etals[o.i].haut - 0.06, -0.49); scene.add(o.toile.mesh);
      }
      /* ce qui est sur le plateau, dans l'ordre où on l'a posé */
      const s = J[o.nom]; const mis = [...o.objets.values()].filter((p) => (p.q.genre === 'bag' ? s.bag.includes(p.q.cle) : s.equip.includes(p.q.slot))); o.rang = [...o.rang.filter((p) => mis.includes(p)), ...mis.filter((p) => !o.rang.includes(p))]; const R = rangement(o.rang.length, c.balance.r, s.pact && J.hasDiplo ? D.B.L - 0.5 : D.B.L - 0.35);
      for (const p of o.objets.values()) { const n = o.rang.indexOf(p); p.but = n >= 0 ? 1 : 0; if (n >= 0) p.pan = R[n]; /* un seul exemplaire part : les autres restent sur l'étal */ const nb = p.q.n - p.but; p.nb.textContent = nb > 1 ? `×${nb}` : ''; p.fil.o = p.but && p.reste ? p.coin2 : p.coin; p.zone.setAttribute('aria-label', T(n >= 0 ? 'm3d.troc.reprendre' : 'm3d.troc.poser', { nom: nomObjet(p.q.cle) })); p.zone.setAttribute('aria-pressed', n >= 0); }
      const max = team.money ?? 0; if (document.activeElement !== o.champ || bornerOr(o.champ.value, max) !== s.gold || +o.champ.value > max) o.champ.value = s.gold; o.champ.max = max; o.sur.textContent = T('m3d.troc.sur', { n: max }); const [moins, plus] = o.or.querySelectorAll('button'); moins.disabled = s.gold <= 0; plus.disabled = s.gold >= max;
      const b = o.pacte.querySelector('.cachet'); b.setAttribute('aria-pressed', !!s.pact); b.setAttribute('aria-label', T(s.pact ? 'm3d.troc.pacteRetirer' : 'm3d.troc.pacteAjouter')); b.lastChild.textContent = s.pact ? T(o.i ? 'modal.trade.peaceWant' : 'modal.trade.peaceGive', { who: J.teams[J.target]?.name || '?' }) : T('m3d.troc.pacte'); const tours = o.pacte.lastChild; tours.hidden = !s.pact; tours.querySelector('b').textContent = s.pactTurns === 1 ? T('m3d.troc.tour') : T('m3d.troc.tours', { n: s.pactTurns }); const [tm, tp] = tours.querySelectorAll('button'); tm.disabled = s.pactTurns <= PACT_MIN_TURNS; tp.disabled = s.pactTurns >= PACT_MAX_TURNS;
    }
    const valeur = (s, o) => (s.gold || 0) + [...o.objets.values()].reduce((n, p) => n + (p.but ? ITEMS[p.q.cle]?.price || 10 : 0), 0);
    function accorderComptoir() {
      const J = E.jeu; if (J.target == null || !J.teams[J.target]) return; for (const o of cotes) garnir(o); angle = 0.17 * Math.tanh((valeur(J.want, cotes[1]) - valeur(J.give, cotes[0])) / 45);
      const h = feuilleOffre(E, contenu(E, J.envoi.give, J.me), contenu(E, J.envoi.want, J.teams[J.target])); if (feuille.vu !== h) { feuille.vu = h; feuille.innerHTML = h; } deborde(feuille.lastChild); bEnvoyer.disabled = !J.canSend || occupe;
    }
    async function envoyer() {
      const J = E.jeu; if (occupe || !J.canSend) return; J.clic(); occupe = true; const mien = ++jeton; const garde = { target: J.target, give: J.give, want: J.want }; const dest = J.teams[J.target]; montrer(); viser(null); bEnvoyer.disabled = true; offre.classList.add('part');
      const p = J.envoyer().then((ok) => { if (!ok) E.jeu.reprendre(garde); return ok; }); const h = heroDe(dest); h.joie = 1;
      const v = lettre(J.me, { envoyee: true }); scene.add(v.groupe); const de = pOffre.clone().add(V(0, 1, 0.6)); const a = h.h.groupe.position.clone().add(V(0, 1.1, 0.5)); const vol = E.anime(1.25, (k) => { const u = borne((k - 0.15) / 0.85); v.groupe.position.lerpVectors(de, a, u); v.groupe.position.y += Math.sin(u * Math.PI) * 1.2; v.groupe.rotation.set(0, Math.sin(u * 6.283) * 0.8, Math.sin(u * 9) * 0.25); v.groupe.scale.setScalar(Math.min(1, k * 8) * (1.05 - 0.75 * u)); });
      const ok = await Promise.race([p, new Promise((f) => { setTimeout(f, 8000, null); })]); if (mien === jeton) await vol; scene.remove(v.groupe); v.jeter(); if (mien !== jeton) return; occupe = false; offre.classList.remove('part');
      if (ok) { feux.lance(a, '#ffd36a', { n: 36, force: 2.6, vie: 1, taille: 0.15, poids: 2 }); E.dire(T('modal.trade.sentOk'), 'oui'); } else E.dire(T(ok === false ? 'm3d.troc.pasPartie' : 'm3d.troc.incertain'), 'non'); accorder();
    }

    /* ---------- accorder tout sur l'état du jeu ---------- */
    function accorder(vite) {
      const J = E.jeu; if (!J?.me || !C) return; const m = J.target != null && J.teams[J.target] && J.target !== J.teamIdx ? 'comptoir' : 'quai'; const change = !occupe && m !== mode; if (change) { mode = m; if (ouverte != null) { ouverte = null; fiche.hidden = fond.hidden = true; } for (const o of cotes) for (const f of o.lacher) f(); }
      if (ouverte != null && !ecrireLettre()) { fermerLettre(); E.dire(T('m3d.troc.partie'), 'non'); }
      if (!occupe) { accorderGens(vite); accorderComptoir(); } accorderLettres(!vite); montrer(); if (change) { cadrer(); if (E.libre && !vite) (mode === 'comptoir' ? retour : gens[0]?.zone)?.focus({ preventScroll: true }); }
      const ici = new Set(J.received.map((t) => t.id)); if (connues) for (const t of J.received) if (!connues.has(t.id)) E.dire(T('m3d.troc.nouvelle', { nom: J.teams[t.from_idx]?.name || '?' }), 'oui'); connues = ici;
    }

    /* ---------- clavier : Échap recule d'un pas, les flèches vont d'un objet à l'autre ---------- */
    E.ecoute(window, 'keydown', (e) => {
      if (!E.libre) return; if (e.key === 'Escape') { if (occupe || ouverte != null || mode === 'comptoir') { e.preventDefault(); e.stopPropagation(); if (ouverte != null) fermerLettre(); else if (!occupe) E.jeu.choisirPartenaire(null); } return; }
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || e.target.matches?.('input')) return; e.preventDefault(); const L = [...(ouverte != null ? fiche : dom).querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent && !b.hidden); const c = (b) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }; const act = L.includes(document.activeElement) ? c(document.activeElement) : null; if (!act) { L.find((b) => b.classList.contains('zone'))?.focus(); return; }
      let m = null; let best = 1e9; for (const b of L) { const q = c(b); const x = q[0] - act[0]; const y = q[1] - act[1]; const av = x * d[0] + y * d[1]; const co = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (av > 8 && av + co * 2.4 < best) { best = av + co * 2.4; m = b; } } m?.focus();
    }, true);

    /* ---------- à chaque image ---------- */
    const a = V(0, 0, 0); const b = V(0, 0, 0); let penche = 0;
    function maj(t, dt) {
      if (F !== `${E.l}x${E.h}`) format(); const kk = (v) => 1 - Math.exp(-dt * v); cx = camera.position.x; quai.maj(t, cx); const auQuai = cx < X0 * 0.62; const auComptoir = cx > X0 * 0.38; D.quai.visible = auQuai; D.comptoir.visible = auComptoir; feux.maj(dt);
      E.cle.position.set(cx - 5, 9.5, 11); E.cle.target.position.set(cx, 1.8, -0.5); E.contre.position.set(cx + 1.5, 5, -12); E.contre.target.position.set(cx, 2, 0); const fl = 1 + 0.05 * Math.sin(t * 9) * Math.sin(t * 5.3); const L = E.lampes; const lx = C.comptoir.l * 0.72; L[0].position.set(cx - lx, C.comptoir.y + 1.4, 3); L[1].position.set(cx + lx, C.comptoir.y + 1.4, 3); L[2].position.set(cx, 2, 4); L[3].position.set(cx, 4.6, -2.2); L[0].intensity = L[1].intensity = 20 * fl;
      /* héros */ for (const o of troupe.values()) { if (!o.h.groupe.visible) continue; const g = o.h.groupe; o.u = Math.min(1, o.u + dt / 0.95); const u = o.u * o.u * (3 - 2 * o.u); g.position.lerpVectors(o.de, o.but, o.u < 1 ? u : 1); o.joie = Math.max(0, o.joie - dt * 0.8); g.position.y += Math.sin(u * Math.PI) * 1.4 * (o.u < 1 ? 1 : 0) + Math.abs(Math.sin(o.joie * Math.PI * 3)) * 0.22 * o.joie; o.vu += ((o.sur ? 1 : 0) - o.vu) * kk(10); o.s += (o.bs - o.s) * kk(5); o.r += (o.br - o.r) * kk(5); g.scale.setScalar(o.s * (1 + 0.09 * o.vu)); g.rotation.y = o.r + o.vu * 0.12 * Math.sin(t * 5); g.userData.marche = o.u < 1 ? 1 : 0; o.h.maj?.(t, dt); if (o.h.os?.brasG && (o.vu > 0.02 || o.joie > 0.02)) { const f = Math.max(o.vu, Math.min(1, o.joie * 2)); o.h.os.brasD.rotation.z += f * (2.2 + 0.35 * Math.sin(t * 9)); } }
      /* lettres */ for (const [k, l] of lettres) { const g = l.o.groupe; l.s += ((l.sur ? 1 : 0) - l.s) * kk(11); l.k = Math.min(1, l.k + dt / 0.6); l.x += (l.bx - l.x) * kk(6); l.y += (l.by - l.y) * kk(6); g.position.set(l.x, l.y, -0.7 + 0.35 * l.s); g.rotation.set(-0.02 + 0.05 * Math.sin(t * 1.3 + l.ph), 0.05 * Math.sin(t * 0.8 + l.ph), 0.035 * Math.sin(t * 1.1 + l.ph) * (1 + l.s)); g.scale.setScalar(C.quai.lettre * (1 + 0.1 * l.s) * Math.min(1, 0.2 + l.k)); l.o.eclat(0.16 * l.s + (l.recue ? 0.05 + 0.05 * Math.sin(t * 2.4 + l.ph) : 0)); g.visible = auQuai;
        if (l.part) { l.pt += dt; const u = Math.min(1, l.pt / 0.95); if (l.part === 'accepted') { g.position.y += u * u * 5; g.position.x += Math.sin(u * 3) * 0.6; g.rotation.y += Math.sin(u * 7) * 0.9; } else { g.position.y -= u * u * 6.5; g.position.z += u * 1.4; g.rotation.z += u * 2.6; g.rotation.x += u * 3; } g.scale.multiplyScalar(1 - 0.6 * u); if (u >= 1) { g.visible = false; if (!listes().flat().some((q) => q.id === l.id) && ![...E.jeu.received, ...E.jeu.mine].some((q) => q.id === l.id)) { l.zone.retirer(); scene.remove(g); l.o.jeter(); lettres.delete(k); } } } }
      /* balance et marchandises */ if (!auComptoir) { for (const o of cotes) { for (const p of o.objets.values()) { p.v.groupe.visible = false; if (p.reste) p.reste.groupe.visible = false; } if (o.sous) o.sous.visible = o.toile.mesh.visible = false; } return; }
      penche += (angle - penche) * kk(3.2); D.B.maj(penche + 0.012 * Math.sin(t * 0.9), t); D.B.groupe.updateMatrixWorld(true);
      for (const o of cotes) { const s = E.jeu[o.nom]; const vide = occupe; D.or[o.i].maj(vide ? 0 : combien(s.gold), dt); D.pactes[o.i].maj(!vide && s.pact && E.jeu.hasDiplo ? 1 : 0, dt); if (o.sous) { o.sous.visible = o.toile.mesh.visible = true; o.toile.maj(t); }
        for (const p of o.objets.values()) { const g = p.v.groupe; g.visible = true; if (p.reste) p.reste.groupe.visible = p.q.n > 1 && p.k > 0.02; const but = vide ? 0 : p.but; p.k += Math.sign(but - p.k) * Math.min(Math.abs(but - p.k), dt / (E.calme ? 0.01 : 0.55)); p.s += ((p.sur ? 1 : 0) - p.s) * kk(12); const k = p.k * p.k * (3 - 2 * p.k); a.copy(p.place); if (p.pan) { b.set(p.pan[0], p.pan[1] + 0.01, p.pan[2]); if (p.k < 0.02) { p.vp.copy(b); p.vs = p.pan[3]; } p.vp.lerp(b, kk(9)); p.vs += ((p.pan[3] * 0.66) / p.large - p.vs) * kk(9); b.copy(p.vp); D.B.plats[o.i].localToWorld(b); } else b.copy(a);
          g.position.lerpVectors(a, b, k); g.position.y += Math.sin(k * Math.PI) * 0.75 + 0.05 * p.s; g.position.z += Math.sin(k * Math.PI) * 0.8 + 0.12 * p.s; const f = (1 - k) + k * p.vs; g.scale.setScalar(f * (1 + 0.12 * p.s)); g.rotation.set(0, Math.sin(k * Math.PI) * 0.9 + 0.22 * p.s * Math.sin(t * 3.2), 0); p.v.eclat(1 + 0.18 * p.s); } }
      if (vise) { if (!vise.sur && E.t > vise.fin) viser(null); else { vise.tete.getWorldPosition(a).project(camera); const x = (a.x * 0.5 + 0.5) * E.l; const w = bulle.offsetWidth / 2 + 10; aBulle.dx = Math.max(w - x, Math.min(E.l - w - x, 0)); const y = (0.5 - a.y * 0.5) * E.h; const h = bulle.offsetHeight; const dessousB = y - h - 14 < 6; aBulle.dy = dessousB ? h / 2 + 14 + (vise.hit.geometry.parameters.height * vise.v.groupe.scale.y * parseFloat(dom.style.getPropertyValue('--u'))) : -h / 2 - 12; } }
    }

    return { maj, ouvrirLettre, get mode() { return mode; }, get occupe() { return occupe; }, lettres, cotes,
      ouvrir() { jeton += 1; occupe = false; mode = ''; connues = null; faites.clear(); offre.classList.remove('part'); cotesQuai.forEach((o) => { o.page = 0; }); format(); cx = mode === 'comptoir' ? X0 : 0; },
      rafraichir() { accorder(); },
      fermer() { jeton += 1; occupe = false; ouverte = null; fiche.hidden = fond.hidden = true; viser(null); for (const o of cotes) for (const f of o.lacher) f(); for (const l of [...lettres.keys()]) { const q = lettres.get(l); q.zone.retirer(); scene.remove(q.o.groupe); q.o.jeter(); lettres.delete(l); } } };
  } };
