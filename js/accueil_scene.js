'use strict';
/* ============ La scène animée de l'accueil ============
   Un village blanc au bord de la mer, en mosaïque, avec ton personnage du patio sur la promenade.
   Le ciel suit l'heure : aube, jour, soir, nuit. Nuages, oiseaux et voilier bougent (CSS), les étoiles scintillent. */
function momentDuJour(h = new Date().getHours()) {
  if (h < 6 || h >= 21) return 'nuit';
  if (h < 9) return 'aube';
  if (h < 18) return 'jour';
  return 'soir';
}
function sceneSoleil() {
  const T = 20, C = 48, R = 12, m = momentDuJour(), nuit = m === 'nuit';
  const ciel = (r) => ({
    jour: melangeCouleurs('#5aa6dd', '#cfe7f7', r / 7), aube: melangeCouleurs('#f39cb0', '#fbe3b6', r / 7),
    soir: melangeCouleurs('#6d4f9a', '#f39c5a', r / 7), nuit: '#1b2550',
  })[m];
  let fond = '', etoiles = '', vagues = '';
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    let col;
    const maison = c < 22 && r >= 3 && r <= 8, bloc = Math.floor(c / 5), toit = 3 + (bloc % 3 === 1 ? 1 : 0);
    if (c >= 9 && c <= 10 && r >= 1 && r <= 8) col = r === 1 ? '#c1663f' : (r === 3 && nuit ? '#f7c948' : r === 3 ? '#2d2117' : '#f6f0e1'); // le clocher
    else if (maison && r >= toit) {
      if (r === toit) col = (c % 5 === 4) ? ciel(r) : '#c1663f';
      else if (c % 5 === 4) col = '#e8dcc6';
      else if ((c % 5 === 1) && r === toit + 2) col = nuit ? '#f7c948' : '#1f4f8f'; // fenêtres
      else if ((c % 5 === 2) && r >= 7) col = '#1f4f8f'; // portes
      else col = '#f6f0e1';
    } else if (c >= 30 && c <= 30 && r >= 3 && r <= 8) col = '#8b5a2b'; // le tronc du palmier
    else if (r >= 1 && r <= 3 && Math.abs(c - 30) <= 3 - Math.abs(r - 2) && c !== 30) col = '#3e8e41';
    else if (r >= 6 && r <= 8 && c >= 22) col = melangeCouleurs('#2e86c1', '#1f4f8f', (r - 6) / 3);
    else if (r >= 9) col = (c + r) % 2 ? '#c1663f' : '#a9532f';
    else col = ciel(r);
    const t = carreau(c * T, r * T, T, nuance(col, c, r, 0.06));
    if (nuit && r < 6 && col === '#1b2550' && hash(c, r, 3) % 7 === 0) etoiles += `<rect x="${c * T + 6}" y="${r * T + 6}" width="8" height="8" rx="2" fill="#f5d76e" class="scintille" style="animation-delay:${(hash(c, r) % 30) / 10}s"/>`;
    if (!nuit && r >= 6 && r <= 8 && c >= 22 && hash(c, r, 5) % 6 === 0) vagues += `<rect x="${c * T + 3}" y="${r * T + 3}" width="14" height="6" rx="2" fill="#fdfaf2" class="vague" style="animation-delay:${(hash(c, r) % 40) / 10}s"/>`;
    fond += t;
  }
  // le soleil ou la lune, selon l'heure
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  const astre = nuit ? { x: 39, y: 1, c: '#f6e7c1' } : { x: Math.round(23 + ((h - 6) / 15) * 22), y: m === 'jour' ? 0 : 2, c: m === 'soir' ? '#f39c5a' : '#f7c948' };
  const soleil = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => carreau((astre.x + dx) * T, (astre.y + dy) * T, T, astre.c)).join('');
  const nuage = (x, y) => [[0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 1]].map(([dx, dy]) => carreau(x + dx * T, y + dy * T, T, nuit ? '#3a4470' : '#fdfaf2')).join('');
  const oiseau = (x, y) => `<g transform="translate(${x} ${y})"><rect width="6" height="6" fill="#2d2117"/><rect x="6" y="6" width="6" height="6" fill="#2d2117"/><rect x="12" width="6" height="6" fill="#2d2117"/></g>`;
  const bateau = ['...w...', '..ww...', '.www...', '..w....', 'nnnnnnn', '.nnnnn.'];
  const moi = typeof persoObjet === 'function' ? persoObjet(null) : null;
  return `<div class="accueil-scene"><svg viewBox="0 0 ${C * T} ${R * T}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Un village blanc au bord de la mer">
    <rect width="${C * T}" height="${R * T}" fill="#d9ccb4"/>${fond}${etoiles}${vagues}${soleil}
    ${nuit ? '' : `<g class="nuage n1">${nuage(0, 10)}</g><g class="nuage n2">${nuage(0, 50)}</g>`}
    ${m === 'jour' || m === 'aube' ? `<g class="oiseaux">${oiseau(0, 30)}${oiseau(30, 46)}</g>` : ''}
    <g class="bateau"><g transform="translate(0 ${6 * T - 26})">${dessinObjet({ id: 'bateau', d: bateau }, 7)}</g></g>
    ${moi ? `<a href="#/patio" aria-label="Mon personnage"><g transform="translate(${36 * T} ${R * T - 22 * 7 - 4})"><g class="fv-perso" data-son="${esc(moi.es)}">${dessinObjet(moi, 7)}</g></g></a>` : ''}
  </svg></div>`;
}
