/* L'INCANTATION : un anneau d'or s'assemble autour d'un cercle magique, les runes s'allument en orbite puis plongent au centre.
   Le sort jaillit dans son médaillon ; s'il échoue, l'anneau se brise, les runes tombent et il ne reste que de la fumée.
   Mêmes instants que la cérémonie classique, comptés depuis v.debut (performance.now()). v : { runes, issue, couleur, icone, debut } */
import { THREE, Kit, borne, lisse, coul } from '../../socle/index.js';
import { finir, gemme } from '../../plateau/pieces/formes.js';
import { gerbe, lueur, soleil } from '../../menus/commun/objets.js';
import { pierre, bandeau } from '../../menus/autel/runes.js';
import { grandCercle, hexagramme, plan } from '../../menus/sorts/table.js'; // range aussi les runes du jeu parmi les signes gravables
import { bouffees } from '../../effets/briques.js';
import { TEMPS } from '../../effets/temps.js';
import sortileges from './sortileges.js';

const PI2 = Math.PI * 2; const C = 2.6; const R = 2.02; const MORCEAUX = 8; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rebond = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);
const doux = (k) => k * k * (3 - 2 * k);

const incantation = {
  cle: (v) => (v.issue === 'fizzle' ? 'rate' : `${v.couleur}${v.icone}`),
  faire(v, O) {
    const G = new THREE.Group(); const M = new THREE.Group(); M.position.y = C; G.add(M); const rate = v.issue === 'fizzle'; const teinte = coul(v.couleur || '#8745d4').clone(); const vive = teinte.clone().lerp(new THREE.Color('#ffffff'), 0.35);
    /* cercle de lumière */
    const a = plan(grandCercle(), '#d9b8ff', 1, 3.86); const b = plan(hexagramme(), '#9ad8ff', 0.6, 3.7); const gl = bandeau(1.66, 0.2, 26, '#e3ccff', 1); b.position.z = -0.03; gl.position.z = 0.02; M.add(a, b, gl); const traits = [a, b, gl]; for (const m of traits) m.renderOrder = 3; const base = traits.map((m) => m.userData.c.clone().multiplyScalar(m.userData.force));
    const fond = lueur(6.4, vive, 0); fond.position.z = -0.6; M.add(fond); const rais = soleil(9, vive); rais.position.z = -0.4; M.add(rais); const eclair = lueur(9, '#ffffff', 0); eclair.position.z = 0.9; M.add(eclair);
    /* anneau d'or, en huit morceaux */
    const arcs = Array.from({ length: MORCEAUX }, (_, i) => {
      const k = new Kit(i + 1); k.varie = 0.03; const a0 = -PI2 / 16; const n = 7; for (let j = 0; j < n; j++) { const t0 = a0 + (j / n) * (PI2 / 8) + 0.004; const t1 = a0 + ((j + 1) / n) * (PI2 / 8); k.pousse(Math.cos((t0 + t1) / 2) * R, Math.sin((t0 + t1) / 2) * R, 0, 0, 1, 0, (t0 + t1) / 2); k.boite('metal', j % 2 ? '#d9a441' : '#e8b650', 0.17, 0.245, 0.17, 0, -0.1225, 0); k.boite('metal', '#ffe39a', 0.05, 0.245, 0.2, 0.06, -0.1225, 0); k.tire(); }
      gemme(k, i % 2 ? '#58d6ff' : '#c58bff', 0.13, 0.1, R + 0.02, 0, 0.1, { n: 8, rx: Math.PI / 2 }); const g = new THREE.Group(); g.add(finir(k)); M.add(g); const m = i / MORCEAUX * PI2; return { g, a: m, v: V(Math.cos(m + PI2 / 16), Math.sin(m + PI2 / 16), 0), w: (i * 7 % 5 - 2) * 0.9 + 0.5 };
    });
    const L = Array.from({ length: 4 }, () => { const p = pierre('inconnue', 'amethyste'); M.add(p.groupe); return p; });
    const g = gerbe(260, true); G.add(g); const fumee = bouffees(60); G.add(fumee); const medaille = rate ? null : sortileges.sceau.faire({ ton: 'buff', couleur: v.couleur, icone: v.icone }, O); if (medaille) { medaille.groupe.position.set(0, C - 1.2, 0.55); G.add(medaille.groupe); }
    const o = { groupe: G, haut: 5.2, large: 4.9, pente: 0, feu: { couleur: `#${vive.getHexString()}`, force: 4, y: C, z: 2.4 } }; let faits; let rouille = 0; const p = V();
    o.arrive = (w) => { faits = new Set(); rouille = 0; fumee.vide(); medaille?.arrive(); L.forEach((q, i) => { const r = w.runes[i]; q.groupe.visible = false; if (r) q.changer(`rune.${r}`); q.on = 0; }); };
    const une = (n, f) => { if (!faits.has(n)) { faits.add(n); f(); } };
    o.maj = (t, dt, w) => {
      const s = (performance.now() - w.debut) / 1000; const calme = O.calme; const n = Math.min(4, w.runes.length); const decouvre = w.issue === 'discover'; g.maj(dt); fumee.maj(dt); medaille?.maj(t, s > TEMPS.eclat ? dt : 0, {});
      const casse = rate ? Math.max(0, s - TEMPS.brise - 0.17) : 0; const charge = rate ? lisse(0.6, TEMPS.brise, s) : lisse(0.9, TEMPS.eclat, s); const apres = rate ? 0 : Math.max(0, s - TEMPS.eclat);
      rouille += dt * (0.5 + (calme ? 0 : 3.4 * charge * (apres ? Math.exp(-apres * 3) : 1)));
      /* lumière */
      const trace = doux(borne(s / 0.55)) * (rate ? Math.max(0, 1 - casse * 6) : 1); const force = trace * (0.55 + 1.2 * charge) * (apres ? 0.45 + 0.9 * Math.exp(-apres * 4) : 1) * (rate && s > 0.7 ? 0.55 + 0.45 * Math.sin(s * 60) * Math.sin(s * 23) : 1);
      traits.forEach((m, i) => { m.visible = force > 0.01; m.material.color.copy(base[i]).multiplyScalar(force); m.rotation.z = (i === 1 ? -1 : 1) * rouille * (i === 2 ? 1.3 : 1); m.scale.setScalar(0.45 + 0.55 * trace); });
      fond.userData.u.f.value = 0.42 * trace + 0.45 * charge * (apres ? Math.exp(-apres * 2.5) : 1) * (rate ? Math.max(0, 1 - casse * 5) : 1); const ec = apres || !rate && s > TEMPS.eclat - 0.06 ? Math.exp(-(((s - TEMPS.eclat) * 8) ** 2)) : 0; eclair.userData.u.f.value = 1.15 * ec; rais.userData.u.c.value.copy(decouvre && apres > 0.15 ? p2.set('#ffc552') : vive); rais.userData.u.f.value = apres ? (decouvre ? 0.85 : 0.5) * lisse(0, 0.25, apres) : 0;
      /* anneau : les morceaux arrivent un à un ; ils s'écartent quand le sort jaillit, ou se brisent */
      M.position.x = rate && !calme && s > TEMPS.brise - 0.12 && s < TEMPS.brise + 0.35 ? 0.09 * Math.sin(s * 90) : 0;
      arcs.forEach((q, i) => { const e = calme ? 1 : rebond(borne((s - i * 0.035) / 0.4)); const loin = (1 - e) * 2.2 + (apres ? 0.16 * (1 - Math.exp(-apres * 9)) : 0) + casse * (1.5 + 0.35 * (i % 3)) * (calme ? 0.2 : 1); q.g.position.set(q.v.x * loin, q.v.y * loin - (calme ? 0 : 3.1 * casse * casse), casse * 0.5 * (i % 2 ? 1 : -0.4)); const th = q.a + (rate ? 0 : -rouille * 0.22); q.g.rotation.set(casse * q.w, casse * q.w * 1.4, th + casse * q.w); if (!rate) { q.g.position.x = Math.cos(th + PI2 / 16) * loin; q.g.position.y = Math.sin(th + PI2 / 16) * loin; } const k = Math.max(0.001, e * (1 - lisse(0.55, 1.1, casse))); q.g.scale.setScalar(k); });
      /* runes */
      L.forEach((q, i) => {
        const t0 = TEMPS.glyphe + i * TEMPS.pas; q.groupe.visible = i < n && s > t0 && !(apres > 0.02) && casse < 1.1; if (!q.groupe.visible) return; const e = calme ? 1 : rebond(borne((s - t0) / 0.32)); const plonge = rate ? 0 : borne((s - 1.22) / (TEMPS.eclat - 1.22)); const pl = plonge * plonge; const an = Math.PI / 2 - (i / n) * PI2 - (calme ? 0 : 0.35 * (s - t0) + 3.4 * pl); const r = 1.3 * (1 - pl);
        q.groupe.position.set(Math.cos(an) * r * (1 + 0.5 * casse), Math.sin(an) * r - (calme ? 0 : 5.5 * casse * casse), 0.35 + 0.4 * pl); q.groupe.rotation.set(0, casse * 4 * (i % 2 ? 1 : -1), casse * 3 * (i % 2 ? -1 : 1)); q.groupe.scale.setScalar(Math.max(0.001, 1.06 * e * (1 - 0.45 * pl) * (1 - lisse(0.5, 1.05, casse)))); q.terne = rate ? 1 - 0.85 * lisse(0.95, 1.2, s) : 1; q.on = rate ? 0.4 * (1 - lisse(0.95, 1.2, s)) : 0.3 + 1.1 * charge; q.maj(dt);
        une(`r${i}`, () => { p.set(q.groupe.position.x, C + q.groupe.position.y, 0.5); g.lance(p, '#d9b0ff', { n: 9, force: 2.2, etale: 1, haut: 0, poids: 0.4, taille: 0.16, vie: 0.5 }); });
      });
      if (!calme && !rate && s > 0.9 && s < TEMPS.eclat && Math.random() < dt * 90) { const an = Math.random() * PI2; g.lance({ x: Math.cos(an) * 2, y: C + Math.sin(an) * 2, z: 0.2 }, vive, { n: 1, force: 0.4, etale: 1, haut: 0, poids: 0, taille: 0.14, vie: 0.5 }); }
      if (medaille) { const k = apres ? rebond(borne((s - TEMPS.eclat - 0.04) / 0.34)) : 0; medaille.groupe.visible = k > 0; medaille.groupe.scale.setScalar(Math.max(0.001, 1.06 * (calme && apres ? 1 : k))); medaille.groupe.position.y = C + 0.12 - 1.2 * medaille.groupe.scale.x; }
      if (apres) une('eclat', () => { g.lance({ x: 0, y: C, z: 0.9 }, vive, { n: 80, force: 7, etale: 1, haut: 0, poids: 1.6, taille: 0.2, vie: 0.95, rayon: 0.4 }); g.lance({ x: 0, y: C, z: 0.9 }, '#ffe6a8', { n: 40, force: 5, etale: 1, haut: 0, poids: 2.4, taille: 0.16, vie: 1.1, rayon: 0.4 }); });
      if (decouvre && s > TEMPS.bandeau) { une('or', () => g.lance({ x: 0, y: C, z: 1 }, '#ffc552', { n: 90, force: 8, etale: 1, haut: 0, poids: 2.2, taille: 0.24, vie: 1.2, rayon: 1 })); if (!calme && Math.random() < dt * 45) g.lance({ x: (Math.random() - 0.5) * 5, y: 5.1, z: 0.6 }, '#ffd873', { n: 1, force: 0.4, etale: 1, haut: 0, poids: 1.6, taille: 0.2, vie: 1.2 }); }
      if (rate && casse) { une('brise', () => { g.lance({ x: 0, y: C, z: 0.6 }, '#a99ab8', { n: 40, force: 4, etale: 1, haut: 0, poids: 5, taille: 0.13, vie: 0.7, rayon: 1.6 }); }); for (let i = 0; i < 9; i++) if (casse > 0.02 + i * 0.05) une(`f${i}`, () => { const an = i * 2.4; fumee.lance({ p: V(Math.cos(an) * 0.75, C - 0.3 + Math.sin(an) * 0.6, 0.5), v: V(Math.cos(an) * 0.7, 0.9, 0), couleur: i % 2 ? '#8d86a3' : '#6d6685', taille: 0.95, grossit: 1.1, vie: 1.5, opacite: 0.75, monte: 0.5 }); }); }
      { const f = decouvre ? TEMPS.finDecouverte : TEMPS.fin; const q = calme ? 1 : Math.max(0.001, 1 - lisse(f - 0.24, f - 0.02, s) ** 2); G.scale.setScalar(q); G.position.y = C * (1 - q); } /* tout se referme au centre */
      o.feu.force = 1.5 + 4 * charge * (rate ? Math.max(0, 1 - casse * 6) : 1) + 9 * ec;
    };
    const p2 = new THREE.Color(); return o;
  },
};
export default { incantation };
