'use strict';
/* ============ Les scènes d'accueil des thèmes ============
   fusion : la ruelle fleurie le jour, la rue néon le soir · collage : papiers déchirés et lune de verre
   bureau : le bureau lavande dessiné · soleil : l'ancien village en mosaïque (accueil_scene.js) */
function sceneAccueil() {
  const t = typeof themeActuel === 'function' ? themeActuel() : 'soleil';
  if (t === 'fusion') return sceneRue();
  if (t === 'collage') return sceneCollage();
  if (t === 'bureau') return sceneBureau();
  return sceneSoleil();
}
const cartesAVoir = () => (typeof cartesDues === 'function' ? cartesDues().length : 0);
const pctDuJour = () => Math.min(100, Math.round((xpDuJour() / S.objectif) * 100));
const coupe = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

/* --- fusion --- */
function sceneRue() {
  const nuit = estNuit();
  const c = nuit
    ? { ciel1: '#f2a9cf', ciel2: '#4d3d8c', murA: '#5f469e', murB: '#6c4fa8', murC: '#56408f', fen: '#ffd9ec', sol: '#3b2f78', nuage: '#ffd3e6', sierra: '#a982cf', clocher: '#8f6fc4', trait: '#2d2160' }
    : { ciel1: '#7cc8e4', ciel2: '#f3dcef', murA: '#fbeaf0', murB: '#f6dfe8', murC: '#e3ddf4', fen: '#a9c8e8', sol: '#efe3f3', nuage: '#ffffff', sierra: '#e8f3fb', clocher: '#f6dfe8', trait: '#4b3f78' };
  const fen = (d) => `<path d="${d}" fill="${c.fen}"/>`;
  const miroir = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (x0, x, y) => `${800 - x} ${y}`);
  const fenetres = ['M40 40 L140 96 L140 150 L40 96z', 'M40 150 L140 186 L140 240 L40 206z', 'M250 145 L300 173 L300 213 L250 185z', 'M250 222 L300 238 L300 270 L250 256z', 'M190 112 L230 134 L230 176 L190 156z']
    .map((d) => fen(d) + fen(miroir(d))).join('');
  const enseigne = (x, y, txt, href, bleue) => {
    const l = Math.round(txt.length * 10.5 + 20);
    return `<a href="${href}" class="enseigne${bleue ? ' bleue' : ''}"><g transform="translate(${x} ${y})"><rect class="ens-fond" x="0" y="-22" width="${l}" height="32" rx="9"/><text class="ens-texte" x="${l / 2}" y="0" text-anchor="middle">${esc(txt)}</text></g></a>`;
  };
  const dues = cartesAVoir();
  const moi = typeof persoObjet === 'function' ? persoObjet(null) : null;
  const fleurs = [[10, 18, 22], [52, 40, 18], [118, 30, 20], [166, 22, 16], [84, 88, 15], [790, 14, 22], [744, 40, 18], [682, 26, 20], [636, 20, 16], [722, 88, 15]];
  return `<div class="accueil-scene scene-rue${nuit ? ' nuit' : ''}">
    <svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${nuit ? 'Une rue aux enseignes néon, le soir' : 'Une ruelle espagnole en fleurs'}">
      <defs>
        <linearGradient id="rueCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.ciel1}"/><stop offset="1" stop-color="${c.ciel2}"/></linearGradient>
        <radialGradient id="rueHalo"><stop offset="0" stop-color="#ff7fc0" stop-opacity=".75"/><stop offset="1" stop-color="#ff7fc0" stop-opacity="0"/></radialGradient>
        <radialGradient id="rueHaloB"><stop offset="0" stop-color="#7fd8ff" stop-opacity=".65"/><stop offset="1" stop-color="#7fd8ff" stop-opacity="0"/></radialGradient>
        <filter id="neon" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="3" result="f"/><feMerge><feMergeNode in="f"/><feMergeNode in="f"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="800" height="360" fill="url(#rueCiel)"/>
      ${nuit ? `<circle cx="530" cy="112" r="20" fill="#fff6c9"/><circle cx="540" cy="104" r="18" fill="${c.ciel1}"/>` : '<circle cx="530" cy="118" r="26" fill="#fff6c9"/>'}
      <g fill="${c.nuage}" opacity="${nuit ? '.55' : '.9'}"><ellipse class="nuage-doux" cx="330" cy="120" rx="60" ry="13"/><ellipse class="nuage-doux n2" cx="470" cy="150" rx="46" ry="10"/></g>
      <g stroke="${c.trait}" stroke-width="1.6" stroke-linejoin="round">
        <path d="M350 300 L385 250 L400 262 L418 244 L450 300z" fill="${c.sierra}"/>
        <rect x="408" y="200" width="18" height="100" fill="${c.clocher}"/><path d="M405 200 h24 l-12 -22z" fill="#f4a6c3"/><rect x="413" y="212" width="8" height="12" fill="${c.fen}"/>
        <path d="M0 -60 L170 60 L170 355 L0 420z" fill="${c.murA}"/><path d="M170 60 L330 150 L330 300 L170 355z" fill="${c.murB}"/>
        <path d="M800 -60 L630 60 L630 355 L800 420z" fill="${c.murC}"/><path d="M630 60 L470 150 L470 300 L630 355z" fill="${c.murB}"/>
        ${fenetres}
        <path d="M188 190 L232 210 M188 204 L232 222 M198 194 v14 M210 199 v14 M222 204 v14 M612 190 L568 210 M612 204 L568 222" fill="none"/>
        <path d="M250 300 l60 -14 v14 l-60 16z" fill="#f4a6c3"/><path d="M550 300 l-60 -14 v14 l60 16z" fill="#a9c8e8"/>
        <path d="M330 300 L470 300 L800 420 L0 420z" fill="${c.sol}"/>
        <path d="M100 60 Q400 230 700 60" fill="none"/>
      </g>
      <g fill="#e5789f" stroke="${c.trait}" stroke-width="1.2"><ellipse cx="200" cy="111" rx="7" ry="9"/><ellipse cx="300" cy="138" rx="7" ry="9"/><ellipse cx="500" cy="138" rx="7" ry="9"/><ellipse cx="600" cy="111" rx="7" ry="9"/></g>
      ${nuit ? `<g><circle cx="270" cy="200" r="90" fill="url(#rueHalo)"/><circle cx="530" cy="200" r="90" fill="url(#rueHaloB)"/><circle cx="372" cy="214" r="46" fill="url(#rueHalo)"/></g>
        <path d="M372 204 c-9 -12 -27 -4 -18 10 l18 16 l18 -16 c9 -14 -9 -22 -18 -10z" fill="none" stroke="#ffc2e0" stroke-width="3" stroke-linecap="round" filter="url(#neon)"/>
        <g opacity=".45"><rect x="270" y="320" width="5" height="40" fill="#ff8fc6"/><rect x="530" y="322" width="5" height="38" fill="#7fd8ff"/><rect x="398" y="306" width="3" height="54" fill="#ffe0f0"/></g>` : ''}
      <path d="M560 330 V250 q0 -10 14 -10" stroke="${c.trait}" stroke-width="3" fill="none"/><circle cx="575" cy="242" r="6" fill="#fff6c9"${nuit ? ' filter="url(#neon)"' : ''}/>
      <g stroke="#6b4a5a" stroke-width="5" fill="none" stroke-linecap="round"><path d="M0 20 Q90 50 170 26 M90 44 Q110 70 80 90"/><path d="M800 16 Q700 50 640 22 M700 40 Q690 70 720 88"/></g>
      <g fill="#f8bdd3" stroke="${c.trait}" stroke-width="1.2">${fleurs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
      <g fill="#fbd3e2" class="petales"><ellipse cx="240" cy="70" rx="4" ry="2.5"/><ellipse cx="560" cy="80" rx="4" ry="2.5"/><ellipse cx="350" cy="260" rx="4" ry="2.5"/><ellipse cx="460" cy="280" rx="4" ry="2.5"/><ellipse cx="300" cy="96" rx="4" ry="2.5"/></g>
      ${enseigne(236, 152, 'Cartas', dues ? '#/cartes/revoir' : '#/cartes')}
      ${enseigne(218, 236, 'Gramática', '#/grammaire', true)}
      ${enseigne(474, 152, 'Librería', '#/lire', true)}
      ${enseigne(478, 236, 'Juegos ♡', '#/jeux')}
      ${enseigne(40, 250, 'Mi patio', '#/patio', true)}
      ${enseigne(650, 250, 'Viajar', '#/culture')}
      ${moi ? `<a href="#/patio" aria-label="Mon personnage"><g transform="translate(262 268)"><g class="fv-perso" data-son="${esc(moi.es)}">${dessinObjet(moi, 3)}</g></g></a>` : ''}
    </svg>
    <div class="rue-heure"><div class="rue-chiffres" data-heure-chiffres>${heureChiffres()}</div><div class="rue-mots" data-heure-es>${heureEnEspagnol()}</div></div>
    ${dues ? `<a class="rue-pastille" href="#/cartes/revoir">🃏 ${dues} carta${dues > 1 ? 's' : ''} hoy</a>` : ''}
    <button type="button" class="rue-bascule" data-bascule-moment title="${nuit ? 'Voir la rue de jour' : 'Voir la rue la nuit'}">${nuit ? '☀' : '☾'}</button>
  </div>`;
}

/* --- collage --- */
function sceneCollage() {
  const m = motDuJour(), xp = xpDuJour(), dues = cartesAVoir(), cafe = Math.round(pctDuJour() * 0.42);
  return `<div class="accueil-scene scene-collage">
    <div class="papier quadrille cg-gauche"><small>AHORA</small><b data-heure-es>${heureEnEspagnol()}</b>
      <a href="#/progres" class="cg-cafe" aria-label="Mes points du jour"><svg viewBox="0 0 70 110"><rect x="10" y="30" width="50" height="70" rx="10" fill="#fff" stroke="#3b2f63" stroke-width="3"/><rect x="13" y="${97 - cafe}" width="44" height="${cafe}" rx="8" fill="#c9a37a"/><rect x="8" y="22" width="54" height="12" rx="5" fill="#d8c8f0" stroke="#3b2f63" stroke-width="3"/><path d="M40 22 l10 -20" stroke="#9b7fe0" stroke-width="5" stroke-linecap="round"/><text x="35" y="52" font-size="10" text-anchor="middle" fill="#3b2f63" font-weight="800">${xp} xp</text></svg></a></div>
    <div class="papier cg-note"><div class="manuscrit">Querido diario:<br>hoy llevo ${xp} XP${serie() > 1 ? `<br>y ${serie()} días seguidos` : ''}.<br>${dues ? `Me esperan ${dues} cartas…` : '¡Cartas al día!'}<br><span style="float:right">✿</span></div></div>
    <div class="papier cg-violet"></div>
    <span class="scotch" style="left:34%;top:-4px"></span><span class="scotch" style="right:8%;top:58%;transform:rotate(8deg)"></span>
    <svg class="cg-planete" viewBox="0 0 240 240" aria-hidden="true"><defs><radialGradient id="cgPla" cx="35%" cy="30%"><stop offset="0" stop-color="#e9ddff"/><stop offset="1" stop-color="#8c70d8"/></radialGradient></defs><circle cx="130" cy="120" r="78" fill="url(#cgPla)"/><ellipse cx="130" cy="120" rx="118" ry="26" fill="none" stroke="#f6d98f" stroke-width="3" transform="rotate(-18 130 120)"/><g fill="#ffffff88"><circle cx="100" cy="90" r="6"/><circle cx="150" cy="150" r="9"/><circle cx="160" cy="80" r="4"/></g></svg>
    <svg class="cg-lune" viewBox="0 0 220 340" role="img" aria-label="La palabra del día">
      <defs><radialGradient id="cgVerre" cx="40%" cy="35%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".7" stop-color="#d9ccff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></radialGradient></defs>
      <line x1="96" y1="0" x2="96" y2="30" stroke="#fff" stroke-width="1.5"/>
      <path d="M30 70 a78 78 0 1 0 150 -6 a64 64 0 1 1 -150 6z" fill="url(#cgVerre)" stroke="#fff" stroke-width="2"/>
      <path d="M40 120 q60 40 130 -10 a78 78 0 0 1 -130 10z" fill="#8b6fe0" opacity=".75"/>
      <g transform="translate(62 72)"><ellipse cx="34" cy="22" rx="38" ry="20" fill="#fff"/><circle cx="14" cy="12" r="15" fill="#fff"/><path d="M4 0 q-5 -18 5 -20 q6 7 2 20z M16 -2 q2 -20 12 -18 q2 9 -7 20z" fill="#fff"/><path d="M6 12 q3 3 6 0 M18 12 q3 3 6 0" stroke="#7a6aa8" stroke-width="1.3" fill="none"/><circle cx="6" cy="18" r="3" fill="#f6b8c4"/></g>
      <line x1="96" y1="190" x2="96" y2="230" stroke="#fff" stroke-width="1.5"/>
      <circle cx="96" cy="250" r="20" fill="url(#cgVerre)" stroke="#fff" stroke-width="1.5"/><text x="96" y="256" font-size="14" text-anchor="middle">🐰</text>
      <g transform="translate(96 270) rotate(-10)" class="cg-etiquette" data-son="${esc(m.es)}"><rect x="-46" y="0" width="92" height="62" rx="4" fill="#c7d6f6"/><text x="0" y="24" text-anchor="middle" class="manuscrit-svg" font-size="19" fill="#3b2f63">${esc(coupe(m.es, 14))}</text><text x="0" y="40" text-anchor="middle" font-size="8.5" fill="#3b2f63">${esc(coupe(m.fr, 22))}</text><text x="0" y="55" text-anchor="middle" font-size="9">🔊</text></g>
    </svg>
    <span class="cg-etoile" style="left:6%;top:72%">⭐</span><span class="cg-etoile" style="right:30%;top:10%;font-size:.9rem">✦</span><span class="cg-etoile" style="left:46%;top:44%;font-size:1rem">✦</span>
    <div class="cg-script">un poco cada día,<br>palabra a palabra…</div>
  </div>`;
}

/* --- bureau --- */
function sceneBureau() {
  const dues = cartesAVoir(), pct = pctDuJour(), m = motDuJour(), h = new Date().getHours(), soir = h >= 19 || h < 7;
  const salut = h < 13 ? '¡Buenos días!' : h < 20 ? '¡Buenas tardes!' : '¡Buenas noches!';
  const seanceFaite = S.seance === auj();
  const haut = Math.round(pct * 0.95); // hauteur du café glacé dans le verre (100 % = plein)
  return `<div class="accueil-scene scene-bureau">
    <svg viewBox="0 0 700 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mon bureau" fill="none" stroke="#5d4c86" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <rect width="700" height="300" fill="#e9e2f6" stroke="none"/>
      <rect x="20" y="40" width="120" height="130" rx="8" fill="${soir ? '#6f5fae' : '#cfe8f5'}"/><path d="M80 40 v130 M20 105 h120"/>
      ${soir ? '<g fill="#fff6c9" stroke="none"><circle cx="50" cy="70" r="2"/><circle cx="112" cy="62" r="2.5"/><circle cx="104" cy="132" r="2"/></g><path d="M44 130 a12 12 0 1 0 14 -16 a9 9 0 1 1 -14 16z" fill="#fff6c9"/>' : '<circle cx="110" cy="72" r="12" fill="#fff6c9"/><path d="M34 140 q12 -10 24 0 q10 -8 20 0"/>'}
      <path d="M455 70 h200"/><rect x="470" y="34" width="16" height="36" fill="#cbbde8"/><rect x="488" y="26" width="14" height="44" fill="#faf7ff"/><rect x="504" y="40" width="20" height="30" fill="#b3a1dc"/>
      <path d="M620 70 q-6 -14 2 -24 q8 10 0 24 M626 50 q14 -14 24 -8 q-6 14 -22 14" fill="#cbbde8"/>
      <a href="${dues ? '#/cartes/revoir' : !seanceFaite ? '#/seance' : '#/jeux'}" aria-label="L’ordinateur"><g transform="translate(-25 0)">
        <rect x="230" y="40" width="230" height="150" rx="12" fill="#faf7ff"/><rect x="243" y="52" width="204" height="122" rx="7" fill="#ede6fa"/>
        <path d="M210 208 h270 l-18 -18 h-234z" fill="#cbbde8"/>
        <text x="345" y="92" text-anchor="middle" class="manuscrit-svg" font-size="22" fill="#5d4c86" stroke="none">${salut}</text>
        <text x="345" y="128" text-anchor="middle" class="manuscrit-svg" font-size="32" font-weight="700" fill="#5d4c86" stroke="none">${dues ? `${dues} carta${dues > 1 ? 's' : ''}` : !seanceFaite ? 'Tu sesión' : '¡Todo listo!'}</text>
        <text x="345" y="156" text-anchor="middle" class="manuscrit-svg" font-size="19" fill="#5d4c86" stroke="none">${dues ? 'te esperan hoy ♡' : !seanceFaite ? 'te espera ♡' : 'a jugar un poco ♡'}</text>
      </g></a>
      <path d="M0 250 h700" stroke-width="3"/>
      <a href="#/progres" aria-label="Mes points du jour"><g transform="translate(-38 0)">
        <path d="M480 140 l7 108 h52 l7 -108z" fill="#faf7ff"/>
        ${haut ? `<path d="M${486 - haut * 0.06} ${246 - haut} L487 246 h52 L${540 + haut * 0.06} ${246 - haut}z" fill="#b3a1dc"/>` : ''}
        <rect x="496" y="214" width="13" height="13" rx="2" fill="#faf7ff"/><rect x="516" y="226" width="13" height="13" rx="2" fill="#faf7ff"/>
        <path d="M520 140 l16 -46" stroke-width="5"/><path d="M474 140 h78" stroke-width="3"/>
        <text x="513" y="166" text-anchor="middle" class="manuscrit-svg" font-size="15" fill="#5d4c86" stroke="none">${xpDuJour()} / ${S.objectif}</text>
      </g></a>
      <g transform="translate(14 0)"><rect x="170" y="196" width="40" height="54" rx="5" fill="#cbbde8"/><path d="M180 196 l-5 -40 M190 196 v-46 M200 196 l7 -36"/><circle cx="175" cy="154" r="3.5" fill="#b3a1dc"/></g>
      <a href="#/grammaire" aria-label="Grammaire"><g transform="translate(250 258) rotate(-3)"><rect width="140" height="90" rx="5" fill="#faf7ff"/><path d="M16 0 v-9 M32 0 v-9 M48 0 v-9 M64 0 v-9 M80 0 v-9 M96 0 v-9 M112 0 v-9 M128 0 v-9"/><text x="70" y="24" text-anchor="middle" class="manuscrit-svg" font-size="17" font-weight="700" fill="#5d4c86" stroke="none">GRAMÁTICA</text></g></a>
      <path d="M420 292 l100 -60" stroke-width="8" stroke="#b3a1dc"/>
      <g class="postit" data-son="${esc(m.es)}"><g transform="translate(570 100) rotate(4)"><rect width="110" height="92" fill="#f3e9a8"/><text x="55" y="34" text-anchor="middle" class="manuscrit-svg" font-size="${m.es.length > 11 ? 16 : 22}" font-weight="700" fill="#5d4c86" stroke="none">${esc(coupe(m.es, 16))}</text><text x="55" y="56" text-anchor="middle" class="manuscrit-svg" font-size="15" fill="#5d4c86" stroke="none">${esc(coupe(m.fr, 15))}</text><text x="55" y="80" text-anchor="middle" font-size="12" stroke="none">🔊</text></g></g>
      <g fill="#b3a1dc" stroke="none"><text x="190" y="70" font-size="16">✦</text><text x="430" y="30" font-size="12">✦</text><text x="160" y="120" font-size="10">✦</text></g>
    </svg>
  </div>`;
}
