// Pictogrammes de l'accueil et de la console : un seul trait, une seule épaisseur
// (à la place des emojis, dont le dessin change d'un appareil à l'autre).
const P = {
  scolaire: '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13 7l4 4"/>',
  sciences: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  pop: '<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/>',
  histoire: '<path d="M3 9l9-6 9 6zM4 21h16M6 9v9M10 9v9M14 9v9M18 9v9M4 18h16"/>',
  nature: '<path d="M5 20C4 10 10 4 20 4c0 10-5 16-13 14"/><path d="M5 20c2-5 5-8 9-10"/>',
  sport: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.5 5.5c4 3.5 4 9.5 0 13M18.5 5.5c-4 3.5-4 9.5 0 13"/>',
  geo: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5L13.5 13.5 8.5 15.5 10.5 10.5z"/>',
  arts: '<path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.5 1.5-2.5S14 16 15.5 16H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10z"/><path d="M7.5 12h.01M9.5 7.5h.01M14.5 7.5h.01"/>',
  societe: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20c0-4 2.5-6 5.5-6s5.5 2 5.5 6M15.5 14.5c3-.5 6 1.5 6 5.5"/>',
  home: '<path d="M3 11l9-8 9 8M6 9.5V20h12V9.5M10 20v-6h4v6"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  ej: '<path d="M12 4l8 10H4z" fill="currentColor"/><path d="M4 19h16"/>',
  back: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
  solo: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.5-8 8-8s8 3 8 8"/>',
  multi: '<rect x="2.5" y="4" width="19" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
  net: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9"/>',
  k7: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/><path d="M10 12h4"/>',
  regl: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
  cred: '<path d="M12 20S3 14.5 3 8.7A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 9 1.7C21 14.5 12 20 12 20z"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2"/><path d="M11 18h2"/>',
  son: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/>',
  ok: '<path d="M4 12.5l5 5L20 6.5"/>',
  no: '<path d="M6 6l12 12M18 6L6 18"/>',
  ppl: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20c0-4 2.5-6 5.5-6s5.5 2 5.5 6M15.5 14.5c3-.5 6 1.5 6 5.5"/>',
  de: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/>',
  idee: '<path d="M9 18h6M10 21h4M8.5 15.5A6.5 6.5 0 1 1 15.5 15.5c-.6.6-.8 1.5-.8 2.5H9.3c0-1-.2-1.9-.8-2.5z"/>',
  ext: '<path d="M4 8h4.5a2.2 2.2 0 1 1 4.2 0H17v4.2a2.2 2.2 0 1 1 0 4.3V20H4z"/>',
  plateau: '<path d="M3 6l6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5zM9 3.5V18M15 6v14.5"/>',
  duel: '<path d="M4 4l11 11M20 4L9 15M13 17l4-4M7 13l4 4M15 15l4.5 4.5M9 15l-4.5 4.5"/>',
  coffre: '<path d="M3 11V9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2M3 11h18v8H3zM12 9.5v4.5"/>',
  eclair: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  outil: '<path d="M14.5 6.5a4 4 0 0 1 5-3.8l-2.5 2.5 2 2 2.5-2.5a4 4 0 0 1-5.3 4.8L8 17.7A2.3 2.3 0 1 1 4.7 14.4L13 6.2"/>',
  antenne: '<path d="M12 21v-8M8.5 14.5a5 5 0 1 1 7 0M5.5 17.5a9 9 0 1 1 13 0"/><circle cx="12" cy="11" r="1.5"/>',
};

/** Pictogramme décoratif (toujours accompagné d'un texte ou d'un aria-label). */
export function Picto({ n, className = '' }) {
  return (
    <svg className={`cu-i ${className}`} viewBox="0 0 24 24" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: P[n] || P.k7 }} />
  );
}

// Rayon → pictogramme (clés racines de l'arbre des thèmes + rayons de la démo).
// Un rayon ajouté plus tard en base garde simplement la petite cassette.
const RAYON = {
  scolaire: 'scolaire', histoire_g: 'histoire', geographie_g: 'geo', sciences_g: 'sciences',
  nature_g: 'nature', arts_g: 'arts', divertissement_g: 'pop', sport_g: 'sport', societe_g: 'societe',
  div: 'pop', spo: 'sport', sci: 'sciences', sco: 'scolaire',
};
export const pictoRayon = (id) => RAYON[id] || 'k7';
