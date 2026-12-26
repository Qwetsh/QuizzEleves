/* L'ARÈNE DES DUELS : les deux champions sur leur estrade, la foule derrière. Le lieu suit la phase du duel (E.jeu, préparé par duel/Duel3D.jsx) ;
   il ne décide de rien : les textes, les boutons et les mini-jeux sont posés par-dessus par React, les règles restent dans store/fightHandlers.js.
   E.jeu = { duel (numéro : un autre duel peut s'enchaîner sans que le lieu se referme), phase, course, cotes: [{ perso, couleur, emoji, nom }, …] (0 = attaquant, à gauche), gagnant (0, 1 ou null), faits: [vrai si prêt ou a répondu, …], manches: [n, n],
     choix, des, roule, suite ('or' | 'recul' | 'butin'), options: [{ rw, nom, tag }], choisir(rw), pret() : appelé quand le lieu est visible } */
import { THREE, borne } from '../socle/index.js';
import { characterById } from '../../data/characters';
import { heros } from '../page/heros.js';
import { gerbe, lueur, soleil } from './commun/objets.js';
import { FABRIQUES } from '../tour/volumes/index.js'; import { coupe } from '../tour/volumes/equipes.js';
import { decor, matieres } from './arene/decor.js';
import { estrade, embleme, tambour, gant, volee, HAUT } from './arene/objets.js';
import { rebond } from './theatre.js';
import './arene.css';

const PI = Math.PI; const TAN = Math.tan(PI / 12); const GRAND = 2.15; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TEINTE = { steal: '#c88a1f', knockback: '#b32a34', loot: '#6a3bc0' };

export default {
  id: 'arene', nom: 'm3d.duel.lieu', vue: { cible: [0, 1.7, 0], dist: 11.8, az: 0, el: 8, fov: 30 },
  lumiere: { cle: ['#ffdcae', 2.7], contre: ['#ff9d8a', 1.7], hemi: ['#ffd0c0', '#54305e', 0.95], lampes: [['#ffb060', 0, 9, -4, 4, 3], ['#ffb060', 0, 9, 4, 4, 3], ['#ff9a3a', 26, 16, 0, 3.4, -5], ['#ffe2b8', 10, 14, 0, 4.5, 6]], brume: ['#6a3358', 24, 95] },
  *construire(E) {
    const { scene } = E; const M = matieres(); E.nuit({ haut: '#3a1f6e', bas: '#c2566a', etoiles: 260 }); E.cle.position.set(-6, 9, 9); E.contre.position.set(-5, 6, -10);
    const D = yield* decor(E, M); yield;
    const S = ['A', 'B'].map((q) => { const g = estrade(q, M); scene.add(g); return g; }); const B = embleme(); scene.add(B.groupe); yield;
    const O = { camera: E.camera, calme: E.calme }; const pose = (nom, v, ech = 1) => { const o = FABRIQUES[nom].faire(v, O); o.groupe.scale.setScalar(ech); o.groupe.visible = false; scene.add(o.groupe); return o; };
    const lots = [['steal', 'piles'], ['knockback', null], ['loot', 'coffre']].map(([rw, genre]) => { const G = new THREE.Group(); const t = tambour(TEINTE[rw]); const o = genre ? FABRIQUES[genre].faire({}, O) : gant(); o.groupe.position.y = 0.5; o.groupe.scale.setScalar(genre === 'coffre' ? 0.72 : genre ? 0.9 : 0.88); const h = lueur(2.6, TEINTE[rw], 0.5); h.position.set(0, 1, -0.6); G.add(t, o.groupe, h); G.visible = false; scene.add(G); return { rw, G, o, h, genre, vif: 0, vise: 0, y: -2.2, but: -2.2, x: 0 }; }); yield;
    const des = [0, 1].map(() => pose('de', {}, 0.62)); yield;
    const pluie = pose('confettis', {}); const C = coupe(); C.visible = false; scene.add(C); const gloire = soleil(8, '#ffcf6a'); gloire.visible = false; scene.add(gloire); const or = volee(); scene.add(or.groupe); const feux = gerbe(260, true); const sable = gerbe(120); scene.add(feux, sable); yield;

    /* --- les champions : fabriqués à l'avance pour chaque équipe de la partie --- */
    const troupe = new Map(); const cle = (c, i = '') => `${c.perso?.id || c.emoji}|${c.couleur}${i}`;
    const champion = (c, i) => { const k = cle(c, i); if (!troupe.has(k)) { const h = heros(c.perso, c.couleur, c.emoji, E.camera); h.groupe.scale.setScalar(GRAND); h.groupe.visible = false; scene.add(h.groupe); troupe.set(k, h); } return troupe.get(k); };
    for (const t of E.equipes || []) { champion({ perso: characterById(t.character), couleur: t.color, emoji: t.emoji }); yield; }

    const camp = [-1, 1].map((s, i) => ({ s, i, h: null, x: s * 3, y: 0, z: 0, ech: 1, rot: 0, but: { x: s * 3, y: 0, z: 0, ech: 1, rot: 0 }, saut: 0, joie: 0, peine: 0, gai: 0, triste: 0, chute: -1, pousse: -1, f: 0.12, fait: false }));
    let mode = ''; let depuis = 0; let forme = ''; let choc = -1; let compte = [0, 0]; let zones = []; let etiquettes = []; let fete = -1; let coup = -1; let embl = 0; let emblY = 2.35; let emblE = 1; let noms = []; let desBut = 0; let desK = 0;

    /* --- mise en place selon la phase et la forme de l'écran --- */
    const demander = (J) => { if (J.phase === 'versus') return 'versus'; if (J.phase === 'briefing') return 'briefing'; if (J.phase === 'minigame') return J.course ? 'course' : 'jeu'; if (J.phase === 'reward') return J.choix ? (J.choix === 'loot' ? 'butin' : 'des') : 'choix'; return 'fin'; };
    function placer(vite) {
      const J = E.jeu; const a = E.l / E.h; const H = E.haute; const f = Math.max(1, 1.6 / a); const g = J.gagnant ?? 0;
      const tir = (large, haut) => Math.max(large / (TAN * a), haut / TAN); let d = tir(H ? 2.9 : 5, 3.15); let cz = 0; let el = 8; let bas = 0.5;
      const regle = (i, x, y, z, ech, rot) => Object.assign(camp[i].but, { x, y, z, ech, rot });
      if (mode === 'versus') { const X = H ? 1.62 : Math.min(3.15, d * TAN * a - 1.9); for (const c of camp) regle(c.i, c.s * X, 0, 0, 1, -c.s * 0.5); bas = H ? 0.36 : 0.5; emblY = H ? 4.75 : 2.55; emblE = H ? 0.95 : 1.08; }
      else if (mode === 'briefing' || mode === 'course') { d = tir(H ? 2.9 : 5.7, H ? 3.15 : 3.4); const X = H ? 1.6 : d * TAN * a - 1.22; for (const c of camp) regle(c.i, c.s * X, 0, 0, 1, -c.s * 0.35); bas = H ? 0.76 : 0.56; }
      else if (mode === 'jeu') { d = 15; el = 5; for (const c of camp) regle(c.i, c.s * 2.4, 0, -3, 1, -c.s * 0.4); bas = -0.1; }
      else { // récompense : le vainqueur au centre, l'autre en retrait de son côté
        d = tir(H ? 2.95 : 5, 3.75); el = 9; const L = d * TAN * a; const p = 1 - g; const s = camp[p].s; const fin = mode === 'fin';
        if (H) { regle(g, fin ? -s * 0.95 : 0, 0.35, -1.6, 1, fin ? s * 0.25 : 0); regle(p, s * (fin ? 1.75 : 2.1), 0, fin ? -2 : -3.4, fin ? 0.86 : 0.8, -s * 0.3); } else { regle(g, fin ? -s * 0.7 : 0, 0.35, -1.5, 1.06, fin ? s * 0.2 : 0); regle(p, s * Math.min(3.6, L - 1.5), 0, fin ? -1 : -2, 0.9, -s * 0.45); }
        bas = H ? 0.42 : 0.5;
      }
      const h2 = d * TAN; E.vue({ cible: [0, Math.min(mode === 'jeu' ? 3.6 : 9, bas < 0 ? 3.6 : bas * h2), cz], dist: d / f, az: 0, el }, vite ? 60 : 3.2);
      const o = J.options || []; const pas = H ? 1.78 : 2.15; lots.forEach((l) => { const i = o.findIndex((q) => q.rw === l.rw); l.x = (i - (o.length - 1) / 2) * pas; l.ici = i >= 0; });
      const n = J.choix === 'steal' ? 2 : 1; des.forEach((q, i) => q.groupe.position.set((i - (n - 1) / 2) * (H ? 2.35 : 2.6), 0.1, H ? 1.5 : 1.9)); forme = [E.l, E.h].join();
    }
    const ranger = () => { for (const z of zones) z.retirer(); zones = []; for (const q of etiquettes) q.retirer(); etiquettes = []; noms = []; };
    function entrer(m) {
      const avant = mode; mode = m; depuis = 0; E.dom.dataset.mode = m; const J = E.jeu; const g = J.gagnant; const recompense = ['choix', 'des', 'butin', 'fin'].includes(m); ranger(); placer(avant === '');
      for (const c of camp) { c.gai = recompense && c.i === g ? 1 : 0; c.triste = recompense && g != null && c.i !== g ? 1 : 0; if (avant === '') { Object.assign(c, c.but); } }
      if (m === 'versus') { for (const c of camp) c.chute = E.calme ? 9 : -0.2 - 0.22 * c.i; choc = E.calme ? 9 : -1.05; } else if (avant === 'versus' && choc < 0) choc = 0;
      if (recompense && fete < 0) { fete = 0; }
      if (m === 'versus') for (const c of camp) { const e = document.createElement('span'); e.className = 'nom-camp'; e.style.setProperty('--c', J.cotes[c.i].couleur); e.append(document.createElement('i'), Object.assign(document.createElement('b'), { textContent: J.cotes[c.i].nom })); noms.push(e); etiquettes.push(E.ancre(V(c.but.x, HAUT + 2.75, 0), e)); } // le nom flotte au-dessus de la tête
      const veutLots = m === 'choix'; lots.forEach((l) => { l.but = veutLots && l.ici ? 0 : (m === 'butin' || (m === 'fin' && J.suite === 'butin')) && l.rw === 'loot' ? 0 : m === 'fin' && J.suite === 'recul' && l.rw === 'knockback' ? 0 : -2.2; if (l.but === 0 && !veutLots) l.x = m === 'fin' && l.rw === 'knockback' ? camp[1 - (g ?? 0)].but.x - camp[1 - (g ?? 0)].s * (E.haute ? 1.45 : 1.75) : 0; l.vise = 0; });
      desBut = m === 'des' ? 1 : 0; if (m === 'des') des.forEach((q) => q.arrive?.());
      if (veutLots) { const el = (o) => { const e = document.createElement('p'); e.className = 'lot'; e.append(Object.assign(document.createElement('b'), { textContent: o.nom }), Object.assign(document.createElement('span'), { textContent: o.tag })); return e; };
        for (const o of J.options) { const l = lots.find((q) => q.rw === o.rw); l.G.position.set(l.x, 0, 1.9); l.G.visible = true; const boite = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.75, 1)); boite.visible = false; boite.position.y = 0.85; l.G.add(boite); const z = E.zone(boite, { nom: `${o.nom} : ${o.tag}`, marge: 4, clic: () => { if (depuis > 0.35) E.jeu.choisir?.(o.rw); }, survol: (q) => { l.vise = q ? 1 : 0; } }); zones.push({ retirer: () => { z.retirer(); l.G.remove(boite); boite.geometry.dispose(); } }); etiquettes.push(E.ancre(V(l.x, 0, 2.75), el(o), { dy: E.haute ? 34 : 30 })); } }
      if (m === 'fin') { const p = camp[1 - (g ?? 0)]; const v = camp[g ?? 0]; if (J.suite === 'or') or.lancer(V(p.but.x, 2, p.but.z + 0.6), V(v.but.x, 2.1, v.but.z + 0.7)); if (J.suite === 'recul') coup = 0; }
    }
    function rafraichir(J) {
      if (!J?.cotes || !E.dom || !camp[0].h) return; if (J.duel !== numero) ouvrir(); const m = demander(J); if (m !== mode) entrer(m);
      camp.forEach((c, i) => { const q = !!J.faits?.[i]; if (q && !c.fait) { c.saut = 1; c.f = 0.9; feux.lance({ x: c.x, y: HAUT + 0.3, z: c.z + 0.4 }, J.cotes[i].couleur, { n: 40, force: 4, etale: 0.8, vie: 0.8, poids: 3, taille: 0.2, rayon: 0.8 }); } c.fait = q; });
      const w = J.manches || [0, 0]; camp.forEach((c, i) => { if (w[i] > compte[i]) { c.saut = 1; c.f = 1; } }); compte = [...w];
    }
    let numero = null;
    function ouvrir() {
        const J = E.jeu; numero = J.duel; ranger(); mode = ''; choc = -1; fete = -1; coup = -1; embl = 0; desK = 0; compte = [...(J.manches || [0, 0])]; or.cacher(); C.visible = gloire.visible = pluie.groupe.visible = false; lots.forEach((l) => { l.y = l.but = -2.2; l.G.visible = false; l.o.arrive?.({}); });
        for (const h of troupe.values()) h.groupe.visible = false; const deux = cle(J.cotes[0]) === cle(J.cotes[1]); camp.forEach((c, i) => { c.h = champion(J.cotes[i], deux && i ? '#2' : ''); c.h.groupe.visible = true; Object.assign(c, { saut: 0, joie: 0, peine: 0, gai: 0, triste: 0, chute: -1, pousse: 0, f: 0.12, fait: !!J.faits?.[i] }); }); D.teindre(J.cotes.map((c) => c.couleur)); S.forEach((g, i) => g.userData.lueur.c.value.copy(new THREE.Color(J.cotes[i].couleur)));
        E.lampes[0].color.set(J.cotes[0].couleur).lerp(new THREE.Color('#ffd9a8'), 0.55); E.lampes[1].color.set(J.cotes[1].couleur).lerp(new THREE.Color('#ffd9a8'), 0.55); E.lent = 0; J.pret?.();
    }
    return {
      ouvrir, rafraichir,
      fermer() { ranger(); mode = ''; E.lent = 0; },
      maj(t, dt) {
        depuis += dt; if (forme !== [E.l, E.h].join() && mode) { const m = mode; placer(true); if (m === 'choix' || m === 'versus') { ranger(); const a = choc; entrer(m); if (m === 'versus') { choc = Math.max(a, 0); for (const c of camp) c.chute = 9; } } }
        const k = E.calme ? 1 : 1 - Math.exp(-dt * 3.6); E.lent = mode === 'jeu' && depuis > 1.6 ? 1 / 15 : 0; // derrière un mini-jeu, l'arène se peint quinze fois par seconde
        /* le choc : l'emblème tombe devant nous, les lames se heurtent */
        if (choc > -2 && (mode === 'versus' || choc >= 0)) { const a = choc; if (mode === 'versus' || a < 0) choc += dt; if (a < 0 && choc >= 0) { feux.lance({ x: 0, y: emblY + 0.3, z: 0.8 }, '#ffe08a', { n: 120, force: 8, etale: 1, haut: 0, vie: 0.9, poids: 2, taille: 0.3 }); for (const c of camp) { c.saut = 1; c.f = 1; } } }
        if (choc >= 0 && mode === 'versus') for (const e of noms) e.classList.add('la'); // les noms se posent avec le choc
        const veut = mode === 'versus' && choc > -0.32 ? 1 : 0; embl += (veut - embl) * (E.calme ? 1 : veut ? 1 : 1 - Math.exp(-dt * 9)); B.groupe.visible = embl > 0.02; const arrive = mode === 'versus' && choc < 0 ? 1 + 1.7 * (-choc / 0.32) ** 1.5 : 1; B.groupe.position.set(0, emblY, 0.2 + (arrive - 1) * 1.2); B.groupe.scale.setScalar(emblE * arrive * Math.max(0.001, embl)); B.maj(t, Math.max(0, choc), E.calme);
        /* champions */
        for (const c of camp) {
          for (const q of ['x', 'y', 'z', 'ech', 'rot']) c[q] += (c.but[q] - c[q]) * k; const g = S[c.i]; let y = 0; if (c.chute < 1 && mode === 'versus') { const a = c.chute; c.chute += dt; const u = borne(c.chute / 0.42); y = 7.5 * (1 - u * u); if (a < 0.42 && c.chute >= 0.42) { sable.lance({ x: c.x, y: HAUT + 0.05, z: c.z }, '#e8c48a', { n: 44, force: 3.2, etale: 1.3, vie: 0.7, poids: 5, taille: 0.2, rayon: 0.7, haut: 0.4 }); c.f = 0.8; c.bond = 1; } if (c.chute < 0) y = 9; } else c.chute = 9;
          c.saut = Math.max(0, c.saut - dt * 2.1); c.bond = Math.max(0, (c.bond || 0) - dt * 3.2); c.joie += (c.gai - c.joie) * k; c.peine += (c.triste - c.peine) * k; const calme = E.calme ? 0 : 1;
          let dx = 0; let tour = 0; if (coup >= 0 && c.triste) { const u = Math.max(0, coup - 0.3); const v = 1 - Math.exp(-u * 3.2); dx = c.s * v * (E.haute ? 0.35 : 0.75); tour = calme * c.s * v * 2 * PI; y += calme * 0.9 * Math.sin(PI * borne(u / 0.55)); }
          const X = c.x + dx; g.position.set(X, c.y, c.z); g.scale.setScalar(c.ech); g.userData.lueur.f.value = 0.22 + 0.3 * c.joie + 0.35 * c.saut; const gr = c.h.groupe; const hop = calme * (0.5 * Math.sin(PI * c.saut) + c.joie * 0.32 * Math.abs(Math.sin(t * 4.6))); const e = GRAND * c.ech; const plat = 0.16 * Math.sin(PI * c.bond) * calme; gr.position.set(X, c.y + HAUT * c.ech + y + hop, c.z); gr.scale.set(e * (1 + plat), e * (1 - plat), e * (1 + plat)); gr.rotation.y = c.rot + tour; c.h.maj(t, dt);
          const os = c.h.os; if (os) { const j = c.joie; const p = c.peine; if (j > 0.01) for (const [L, q] of [['G', 1], ['D', -1]]) { os[`bras${L}`].rotation.z += q * (1.75 + 0.22 * Math.sin(t * 9.2 + q)) * j; os[`main${L}`].rotation.z += q * 0.35 * j; } if (p > 0.01) { os.tete.rotation.x += 0.24 * p; os.torse.rotation.x += 0.12 * p; } }
          const repos = { versus: 0.35, briefing: 0.14, jeu: 0.2, course: 0.28 }[mode] ?? (c.i === E.jeu.gagnant ? 0.95 : 0.04); c.f += (repos - c.f) * Math.min(1, dt * 0.9); E.lampes[c.i].position.set(X * 0.86, 4.2, c.z + 3.2); E.lampes[c.i].intensity = 16 + 26 * c.saut + 18 * c.joie - 8 * c.peine;
        }
        D.maj(t, dt, camp.map((c) => c.f));
        /* la fête : coupe, rayons, confettis */
        const recompense = ['choix', 'des', 'butin', 'fin'].includes(mode); if (recompense) fete = Math.max(0, fete) + dt; const v = camp[E.jeu.gagnant ?? 0]; C.visible = gloire.visible = recompense; pluie.groupe.visible = recompense && !E.calme; if (recompense) { const a = rebond(borne((fete - 0.35) / 0.5)); C.position.set(v.x, v.h.groupe.position.y + 2.52 * v.ech + 0.04 * Math.sin(t * 2), v.z + 0.1); C.scale.setScalar(Math.max(0.001, 0.76 * a)); C.rotation.y = t * 0.8; gloire.position.set(v.x, 2.7, v.z - 1.6); gloire.material.uniforms.f.value = 0.75 * borne(fete * 1.6); pluie.maj(t, dt, {}, { age: fete }); }
        /* récompenses et dés */
        if (coup >= 0) coup += dt; for (const l of lots) { l.y += (l.but - l.y) * (E.calme ? 1 : 1 - Math.exp(-dt * 6)); l.vif += (l.vise - l.vif) * Math.min(1, dt * 10); l.G.visible = l.y > -2.1; if (!l.G.visible) continue; const seul = mode !== 'choix'; l.G.position.set(l.x, l.y, seul && l.rw === 'knockback' ? camp[1 - (E.jeu.gagnant ?? 0)].z + 0.7 : E.haute ? 1.6 : 1.9); l.G.scale.setScalar(1 + 0.08 * l.vif); l.h.userData.u.f.value = 0.35 + 0.6 * l.vif; const gagne = E.jeu.suite === 'butin' || mode === 'butin';
          if (l.genre === 'piles') l.o.maj(t, dt, { n: 42 }, { age: 9 }); else if (l.genre) l.o.maj(t, dt, { etat: mode === 'choix' ? 'ferme' : gagne ? (mode === 'fin' ? 'ouvert' : 'charge') : 'ferme', survol: l.vise }, { age: 9 }); else { l.o.groupe.rotation.y = seul && camp[1 - (E.jeu.gagnant ?? 0)].s < 0 ? PI : -0.45; l.o.maj(t, dt, { vif: l.vif, coup: coup >= 0 ? coup : null }); } }
        desK += (desBut - desK) * (E.calme ? 1 : 1 - Math.exp(-dt * 8)); des.forEach((q, i) => { const la = desK > 0.03 && (i === 0 || E.jeu.des?.length > 1 || !desBut); q.groupe.visible = la && (i === 0 || E.jeu.choix === 'steal'); if (!q.groupe.visible) return; q.groupe.scale.setScalar((E.haute ? 0.55 : 0.62) * desK); q.maj(t, dt, { valeur: E.jeu.des?.[i] || 1, roule: !!E.jeu.roule }, { age: 9 }); });
        or.maj(dt); feux.maj(dt); sable.maj(dt); E.lampes[2].intensity = 26 * (0.9 + 0.1 * Math.sin(t * 9) * Math.sin(t * 5.3));
      },
      essai: { camp, get mode() { return mode; }, get choc() { return choc; } },
    };
  },
};
