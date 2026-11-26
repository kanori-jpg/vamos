'use strict';
/* ============ Les thèmes d'apparence ============
   « fusion » (par défaut) : la rue en fleurs le jour, la rue néon le soir.
   « collage » : papiers déchirés violets. « bureau » : bureau lavande dessiné.
   « soleil » : l'ancienne ambiance méditerranéenne.
   Le choix est dans S.reglages.theme : changer de thème ne touche jamais à la progression. */
const APPARENCES = [
  { id: 'fusion', nom: 'Rue en fleurs', em: '🌸', desc: 'Ruelle fleurie le jour, néons roses le soir. Change tout seul avec l’heure.', couleurs: ['#f6dfe8', '#8fd3ea', '#e5789f', '#5b4a9e'], meta: '#9f8ad8' },
  { id: 'collage', nom: 'Collage violet', em: '🌙', desc: 'Papiers déchirés, washi tape et lune de verre.', couleurs: ['#cfc0f0', '#f7f3fb', '#5d47a8', '#f6c7e4'], meta: '#8d74cf' },
  { id: 'bureau', nom: 'Bureau lavande', em: '✎', desc: 'Tout dessiné à la main, comme un carnet sur un bureau.', couleurs: ['#e9e2f6', '#faf7ff', '#b3a1dc', '#f3e9a8'], meta: '#e9e2f6' },
  { id: 'soleil', nom: 'Méditerranée', em: '☀️', desc: 'L’ancienne ambiance : chaux, terre cuite et azulejos.', couleurs: ['#fbf4e6', '#c1502e', '#e2a23a', '#1f4f8f'], meta: '#c1502e' },
];
let momentForce = null; // le bouton ☾ / ☀ de la rue : pour la visite en cours seulement

const themeActuel = () => (APPARENCES.some((t) => t.id === S.reglages.theme) ? S.reglages.theme : 'fusion');
function estNuit() {
  if (momentForce) return momentForce === 'nuit';
  const r = S.reglages.moment || 'auto';
  if (r !== 'auto') return r === 'nuit';
  const h = new Date().getHours();
  return h >= 19 || h < 7;
}
function appliquerTheme() {
  const t = themeActuel(), html = document.documentElement;
  html.dataset.theme = t;
  html.dataset.moment = estNuit() ? 'nuit' : 'jour';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = t === 'fusion' && estNuit() ? '#2d2560' : APPARENCES.find((x) => x.id === t).meta;
}

/* L'heure en toutes lettres, en espagnol : « son las ocho menos cuarto » */
const H_ES = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
const MIN_ES = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'cuarto', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve', 'media'];
function heureEnEspagnol(d = new Date()) {
  let h = d.getHours() % 12; const m = d.getMinutes();
  let mot;
  if (m <= 30) mot = H_ES[h] + (m ? ' y ' + MIN_ES[m] : ' en punto');
  else { h = (h + 1) % 12; mot = H_ES[h] + ' menos ' + MIN_ES[60 - m]; }
  return (h === 1 ? 'es la ' : 'son las ') + mot;
}
const heureChiffres = (d = new Date()) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

// Toutes les 30 secondes : l'heure de l'accueil, et le passage jour / nuit
setInterval(() => {
  const avant = document.documentElement.dataset.moment;
  appliquerTheme();
  $$('[data-heure-chiffres]').forEach((e) => { e.textContent = heureChiffres(); });
  $$('[data-heure-es]').forEach((e) => { e.textContent = heureEnEspagnol(); });
  if (avant !== document.documentElement.dataset.moment && vueActuelle === '') routeur();
}, 30000);

/* ---------- La page « Apparence » ---------- */
routes.apparence = function () {
  const t = themeActuel(), mo = S.reglages.moment || 'auto';
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<h1>Apparence</h1><p class="sous">Choisis le style du site. Ta progression ne bouge pas.</p>
    <div class="themes">${APPARENCES.map((x) => `<button type="button" class="theme-choix${x.id === t ? ' actif' : ''}" data-theme-choix="${x.id}">
      <span class="theme-nuancier">${x.couleurs.map((c) => `<i style="background:${c}"></i>`).join('')}</span>
      <span><b>${x.em} ${esc(x.nom)}</b><small>${esc(x.desc)}</small></span>${x.id === t ? '<span class="theme-coche">✓</span>' : ''}</button>`).join('')}</div>
    <div class="carte espace" ${t === 'fusion' ? '' : 'hidden'}><h2>Jour ou nuit ?</h2>
      <p>La rue en fleurs passe en néons à 19 h et revient au jour à 7 h.</p>
      <div class="puces">${[['auto', 'Selon l’heure'], ['jour', 'Toujours le jour'], ['nuit', 'Toujours la nuit']].map(([v, n]) => `<button type="button" class="puce${v === mo ? ' actif' : ''}" data-moment-choix="${v}">${n}</button>`).join('')}</div></div>`;
  $$('[data-theme-choix]').forEach((b) => b.onclick = () => { S.reglages.theme = b.dataset.themeChoix; save(); appliquerTheme(); routes.apparence(); });
  $$('[data-moment-choix]').forEach((b) => b.onclick = () => { S.reglages.moment = b.dataset.momentChoix; momentForce = null; save(); appliquerTheme(); routes.apparence(); });
};

// Le bouton ☾ / ☀ sur la rue de l'accueil
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-bascule-moment]')) return;
  momentForce = estNuit() ? 'jour' : 'nuit';
  appliquerTheme(); routeur();
});
