'use strict';
/* ============ Le feuilleton en « vidéo » (#/video/f1) ============
   Un petit dessin animé en mosaïque : un plan par phrase, avec le décor, les personnages (le même style que ton
   personnage du patio), un objet qui apparaît, le son et les sous-titres. Les plans s'enchaînent tout seuls.
   À la fin, les questions de l'épisode. Utilise le moteur de mosaïque de patio.js. */

/* ---------- Les personnages (calques du patio) ---------- */
const FV_PERSOS = {
  lucia: { nom: 'Lucía', piel: 'piel1', pelo: 'melena', teinte: 'castano', ropa: 'falda', color: 'azul' },
  mama: { nom: 'su madre', piel: 'piel2', pelo: 'mono', teinte: 'canoso', ropa: 'falda', color: 'morado' },
  taxista: { nom: 'el taxista', piel: 'piel3', pelo: 'corto', teinte: 'negro', ropa: 'vaqueros', color: 'amarillo', yeux: 'gafas' },
  carmen: { nom: 'doña Carmen', piel: 'piel3', pelo: 'trenzas', teinte: 'canoso', ropa: 'falda', color: 'rojo', tete: 'flor' },
  andres: { nom: 'Andrés', piel: 'piel2', pelo: 'corto', teinte: 'negro', ropa: 'vaqueros', color: 'verde' },
};
function spritePersonnage(cfg) {
  const grille = PERSO_CORPS.map((l) => [...l]);
  const poser = (d) => (d || []).forEach((ligne, j) => [...ligne].forEach((ch, i) => { if (ch !== '.' && grille[j]) grille[j][i] = ch; }));
  poser((PERSO_ROPAS.find((x) => x.id === cfg.ropa) || PERSO_ROPAS[0]).d);
  poser((PERSO_PELOS.find((x) => x.id === cfg.pelo) || PERSO_PELOS[0]).d);
  ['tete', 'yeux', 'main'].forEach((s) => { const a = PERSO_ACCES.find((x) => x.id === cfg[s]); if (a) poser(a.d); });
  const col = PERSO_COLORES.find((x) => x.id === cfg.color) || PERSO_COLORES[0];
  const pal = { ...PATIO_COULEURS, S: PERSO_PIELES.find((x) => x.id === cfg.piel).c, H: PERSO_TEINTES.find((x) => x.id === cfg.teinte).c, C: col.C, c: col.c, F: col.F, Z: '#5c3a1a', k: '#2d2117', r: '#c0392b' };
  return { id: 'fv-' + cfg.nom, d: grille.map((l) => l.join('')), pal };
}

/* ---------- Les objets qui apparaissent ---------- */
const FV_OBJETS = {
  movil: ['kkkkk', 'kBBBk', 'kBwBk', 'kBBBk', 'kBwwk', 'kBBBk', 'kkwkk', 'kkkkk'],
  sobre: ['wwwwwwww', 'wkwwwwkw', 'wwkwwkww', 'wwwkkwww', 'wwwwwwww', 'wwwwwwww'],
  avion: ['.....w......', '....ww......', 'wwwwwwwwwwbw', '.wwwwwwwwww.', '....ww......', '.....w......'],
  maleta: ['..kk..', '.k..k.', 'tttttt', 'tTttTt', 'tttttt', 'tTttTt', 'tttttt'],
  taxi: ['....PPPPP.....', '...PBBPBBP....', 'PPPPPPPPPPPPP.', 'PwwwwwwwwwwwP.', 'PPPPPPPPPPPPP.', '.kk.......kk..'],
  tamales: ['..llll..', '.lsslls.', 'llssssll', '.lsslls.', 'mmmmmmmm', '.mmmmmm.'],
  tortilla: ['..yyyy..', '.yyaayy.', 'yyyyyyyy', '.yyyyyy.', 'mmmmmmmm', '.mmmmmm.'],
  alarma: ['...yy...', '..yyyy..', '.yyyyyy.', '.yyyyyy.', 'yyyyyyyy', '...kk...'],
  corazon: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  cafe: ['.w.w..', '..w...', 'wwwww.', 'wnnnww', 'wwwww.', '.www..'],
  luna: ['..cc..', '.cc...', 'cc....', 'cc....', '.cc...', '..cc..'],
};

/* ---------- Les décors en mosaïque (40 × 25 carreaux) ---------- */
const fvCiel = (r, nuit, soir) => nuit ? '#1b2550' : soir ? melangeCouleurs('#7d5ba6', '#f39c5a', Math.min(1, r / 10)) : melangeCouleurs('#5aa6dd', '#cfe7f7', Math.min(1, r / 12));
const FV_DECORS = {
  // Séville : la Giralda, des façades, des orangers, des pavés
  plaza: (c, r, o) => {
    if (c >= 30 && c <= 33 && r >= 3 && r <= 17) return (r % 3 === 1 && (c === 31 || c === 32)) ? '#7a4a2a' : (c + r) % 2 ? '#d9a066' : '#c98f58';
    if ((c === 31 || c === 32) && r >= 0 && r <= 2) return r === 0 ? '#e2a23a' : '#d9a066';
    if (r < 8) return o.nuit && hash(c, r, 5) % 11 === 0 ? '#f5d76e' : fvCiel(r, o.nuit);
    if (r <= 17) {
      const bloc = Math.floor(c / 8), fac = ['#e7b54a', '#f6f0e1', '#e7a3a0', '#f6f0e1'][bloc % 4];
      if (c % 4 === 1 && r % 4 === 2 && r < 16) return o.nuit ? '#f7c948' : '#1f4f8f';
      if (c % 4 === 2 && r % 4 === 2 && r < 16) return '#3e8e41';
      if (r === 8) return '#a9532f';
      // les orangers
      for (const x0 of [5, 21]) { const d = Math.hypot(c - x0, r - 13); if (d < 2.6) return hash(c, r, 9) % 4 === 0 ? '#e67e22' : '#3e8e41'; if (c === x0 && r >= 15) return '#6b4226'; }
      return fac;
    }
    return (c + r) % 2 ? '#b9a98f' : '#a3937a';
  },
  // La cuisine de la maison : azulejos, fenêtre, table
  cocina: (c, r, o) => {
    if (c >= 26 && c <= 33 && r >= 2 && r <= 9) return (c === 29 || r === 5) ? '#f6f0e1' : o.nuit ? (hash(c, r) % 6 ? '#1b2550' : '#f5d76e') : '#8cc4ec';
    if (r <= 7) return '#f6f0e1';
    if (r <= 15) return ['#1f4f8f', '#fdfaf2', '#f1c40f', '#fdfaf2'][(c + r * 2) % 4];
    if (r <= 17 && c >= 6 && c <= 33) return r === 16 ? '#8b5a2b' : '#6b4226';
    return (c + r) % 2 ? '#f6f0e1' : '#2d2117';
  },
  // La route depuis l'aéroport, avec la ville au loin
  route: (c, r) => {
    const haut = 6 + (hash(Math.floor(c / 3), 1) % 7);
    if (r < 15 && r >= haut) return (c % 3 === 1 && r % 2 === 0) ? '#f6e7c1' : ['#8e9aa6', '#a7b1b5', '#7f8c99'][Math.floor(c / 3) % 3];
    if (r < 15) return fvCiel(r);
    if (r <= 17) return (c + r) % 2 ? '#d5cbbb' : '#c4b9a6';
    if (r === 21) return c % 4 < 2 ? '#f1c40f' : '#4a4f55';
    return (c + r) % 2 ? '#4a4f55' : '#3f444a';
  },
  // La colonia Roma : jacarandas, façade, porte
  colonia: (c, r, o) => {
    if (r < 4) return o.nuit && hash(c, r) % 7 === 0 ? '#f5d76e' : fvCiel(r, o.nuit);
    for (const x0 of [5, 34]) { const d = Math.hypot(c - x0, r - 7); if (d < 3.8) return hash(c, r, 4) % 3 ? '#9b59b6' : '#c39bd3'; if (c === x0 && r >= 10 && r <= 17) return '#6b4226'; }
    if (r <= 17) {
      if (c >= 18 && c <= 21 && r >= 10) return c === 20 && r === 14 ? '#f1c40f' : '#7a4a2a';
      if ((c % 6 === 2 || c % 6 === 3) && r % 5 === 2) return o.nuit ? '#f7c948' : '#8cc4ec';
      return r === 4 ? '#a9532f' : '#e39a7a';
    }
    if (r <= 19) return (c + r) % 2 ? '#d5cbbb' : '#c4b9a6';
    return (c + r) % 2 ? '#4a4f55' : '#3f444a';
  },
  // Le bureau, avec une grande fenêtre sur la ville
  oficina: (c, r) => {
    if (c >= 4 && c <= 35 && r >= 2 && r <= 11) {
      if (c === 4 || c === 35 || r === 2 || r === 11 || c % 8 === 3) return '#d5d8dc';
      const haut = 6 + (hash(Math.floor(c / 2), 3) % 5);
      return r >= haut ? ['#8e9aa6', '#7f8c99'][Math.floor(c / 2) % 2] : fvCiel(r);
    }
    if (r <= 13) return '#eceff1';
    if (r <= 15 && c >= 8 && c <= 31) return r === 14 ? '#8b5a2b' : '#6b4226';
    return (c + r) % 2 ? '#5d7184' : '#52667a';
  },
  // Un parc de Mexico au coucher du soleil, avec du papel picado
  parque: (c, r) => {
    if (r >= 2 && r <= 4 && (r - 2) <= 2 - Math.abs((c % 5) - 2) * 0) {
      const drapeau = Math.floor(c / 3) % 5, dans = r === 2 ? true : (c % 3 !== 2);
      if (dans && !(r === 4 && c % 3 === 1)) return ['#d6338a', '#f1c40f', '#1f4f8f', '#3e8e41', '#e67e22'][drapeau];
    }
    if (r < 14) return fvCiel(r, false, true);
    for (const x0 of [6, 33]) { const d = Math.hypot(c - x0, r - 11); if (d < 3.5) return hash(c, r, 2) % 3 ? '#2a6630' : '#3e8e41'; }
    if (r >= 17 && r <= 19 && c >= 12 && c <= 27) return '#d9c19a';
    return (c + r) % 2 ? '#6aa84f' : '#5e9945';
  },
};
const _fvCache = {};
function fondVideo(decor, o = {}) {
  const k = decor + (o.nuit ? '-nuit' : '');
  if (_fvCache[k]) return _fvCache[k];
  let s = '<rect width="960" height="600" fill="#d9ccb4"/>';
  for (let r = 0; r < 25; r++) for (let c = 0; c < 40; c++) s += carreau(c * 24, r * 24, 24, nuance(FV_DECORS[decor](c, r, o), c, r, 0.05));
  return (_fvCache[k] = s);
}

/* ---------- La mise en scène : un plan par phrase ----------
   d : décor, n : nuit, p : personnages (de gauche à droite), q : qui parle, o : objet qui apparaît, t : tremblement */
const FEUILLETON_VIDEO = {
  f1: [
    { d: 'plaza', p: ['lucia'], o: 'movil' }, { d: 'plaza', p: ['lucia'], o: 'avion' }, { d: 'plaza', p: ['lucia'] }, { d: 'plaza', p: ['lucia'], o: 'maleta' },
    { d: 'cocina', n: 1, p: ['mama', 'lucia'] }, { d: 'cocina', n: 1, p: ['mama', 'lucia'], q: 'mama' }, { d: 'cocina', n: 1, p: ['lucia'], o: 'luna' }, { d: 'cocina', p: ['lucia'], q: 'lucia', o: 'sobre' },
  ],
  f2: [
    { d: 'route', p: ['lucia'], o: 'taxi' }, { d: 'route', p: ['taxista', 'lucia'], q: 'lucia' }, { d: 'route', p: ['taxista', 'lucia'], q: 'taxista' }, { d: 'route', p: ['taxista', 'lucia'], q: 'taxista' },
    { d: 'route', p: ['taxista', 'lucia'], q: 'lucia' }, { d: 'route', p: ['taxista', 'lucia'], q: 'taxista' }, { d: 'route', p: ['taxista', 'lucia'], q: 'taxista', o: 'taxi' }, { d: 'colonia', p: ['lucia'], o: 'maleta' },
  ],
  f3: [
    { d: 'colonia', p: ['lucia'] }, { d: 'colonia', p: ['carmen'] }, { d: 'colonia', p: ['carmen', 'lucia'], o: 'tamales' }, { d: 'colonia', p: ['carmen', 'lucia'], q: 'carmen' },
    { d: 'colonia', p: ['lucia'], o: 'tamales' }, { d: 'colonia', p: ['carmen', 'lucia'], q: 'carmen' }, { d: 'cocina', p: ['lucia'], o: 'tortilla' }, { d: 'colonia', p: ['carmen', 'lucia'], q: 'carmen', o: 'tortilla' },
    { d: 'colonia', p: ['carmen', 'lucia'], o: 'corazon' },
  ],
  f4: [
    { d: 'oficina', p: ['andres', 'lucia'], o: 'alarma' }, { d: 'colonia', p: ['andres'] }, { d: 'colonia', p: ['andres', 'lucia'] }, { d: 'colonia', p: ['andres', 'lucia'], t: 1 },
    { d: 'colonia', p: ['andres', 'lucia'] }, { d: 'colonia', p: ['andres', 'lucia'], q: 'andres' }, { d: 'colonia', p: ['andres', 'lucia'], q: 'andres', o: 'movil' }, { d: 'colonia', n: 1, p: ['lucia'], o: 'movil' },
  ],
  f5: [
    { d: 'parque', p: ['lucia'] }, { d: 'parque', p: ['lucia'], q: 'lucia' }, { d: 'parque', p: ['carmen', 'lucia', 'andres'], o: 'corazon' }, { d: 'parque', p: ['lucia'], o: 'avion' },
    { d: 'plaza', p: [] }, { d: 'parque', p: ['lucia'] }, { d: 'parque', p: ['lucia'], q: 'lucia', o: 'movil' },
  ],
};

// La pluie : des gouttes en mosaïque qui tombent (animées en CSS)
const pluie = () => `<g class="fv-pluie">${Array.from({ length: 70 }, (_, k) => `<rect x="${(k * 137) % 960}" y="${(k * 71) % 560 - 40}" width="4" height="18" rx="2" fill="#cfe7f7" opacity=".7"/>`).join('')}</g><rect width="960" height="600" fill="#232a38" opacity=".5"/>`;

/* ---------- Le lecteur ---------- */
routes.video = function (id) {
  const ep = FEUILLETON_SAISONS.flatMap((s) => s.episodes).find((e) => e.id === id), plans = FEUILLETON_VIDEO[id];
  if (!ep || !plans) { location.hash = '#/lire'; return; }
  const saison = saisonDe(ep), n = saison.episodes.indexOf(ep), tous = FEUILLETON_SAISONS.flatMap((s) => s.episodes), suiv = tous[tous.indexOf(ep) + 1];
  const app = $('#app');
  app.className = 'page etroite';
  let i = 0, lecture = true, lent = false, trad = saison.difficile ? false : !S.reglages.tradCachee, tour = 0; // mode difficile : sous-titres français cachés au départ
  app.innerHTML = `<div class="fil"><a href="#/lire/feuilleton/${id}">← Épisode ${n + 1} (texte)</a> · 📺 Saison ${saison.num} : ${esc(saison.titre)}${saison.difficile ? ' · difficile' : ''}</div>
    <h1>${esc(ep.titre)}</h1>
    <div class="fv-ecran" id="fvEcran"><svg id="fvSvg" viewBox="0 0 960 600" role="img" aria-label="Scène du feuilleton"></svg>
      <div class="fv-soustitre" id="fvSt"></div></div>
    <div class="progression"><i id="fvProg"></i></div>
    <div class="rangee centre fv-commandes">
      <button class="btn leger petit" id="fvPrec" aria-label="Plan précédent">⏮</button>
      <button class="btn" id="fvLire">⏸ Pause</button>
      <button class="btn leger petit" id="fvSuiv" aria-label="Plan suivant">⏭</button>
      <button class="puce" id="fvLent">🐢 Lent</button>
      <button class="puce${trad ? ' actif' : ''}" id="fvTrad">Traduction</button>
    </div>
    <div id="fvFin"></div>`;
  const svg = $('#fvSvg'), st = $('#fvSt');

  function plan(k) {
    const p = plans[k], ph = ep.phrases[k];
    const places = p.p.length === 1 ? [384] : p.p.length === 2 ? [230, 540] : [120, 384, 650];
    const persos = p.p.map((qui, j) => {
      const sp = spritePersonnage(FV_PERSOS[qui]), parle = p.q === qui;
      return `<g transform="translate(${places[j]} 232)"><g class="fv-perso${parle ? ' parle' : ''}" style="animation-delay:${j * 0.3}s">${dessinObjet(sp)}</g>${parle ? `<g class="fv-bulle"><rect x="150" y="-46" width="66" height="44" rx="14" fill="#fffcf6" stroke="#2d2117" stroke-width="3"/><path d="M160 -4 l-8 18 l22 -16z" fill="#fffcf6" stroke="#2d2117" stroke-width="3" stroke-linejoin="round"/><text x="183" y="-15" text-anchor="middle" font-size="26">💬</text></g>` : ''}</g>`;
    }).join('');
    const obj = p.o ? (() => { const d = FV_OBJETS[p.o], w = Math.max(...d.map((l) => l.length)) * 16, h = d.length * 16; return `<g transform="translate(${p.p.length === 3 ? 850 - w / 2 : 655 - w / 2} ${140 - h / 2})"><g class="fv-objet">${dessinObjet({ id: p.o, d })}</g></g>`; })() : '';
    svg.innerHTML = `<g class="${p.t ? 'fv-tremble' : ''}"><g>${fondVideo(p.d, { nuit: p.n })}</g>${persos}${obj}${p.pl ? pluie() : ''}</g>`;
    svg.classList.remove('fv-entree'); svg.getBoundingClientRect(); svg.classList.add('fv-entree'); // relance le fondu
    st.innerHTML = `${p.q ? `<b class="fv-qui">${esc(FV_PERSOS[p.q].nom)}</b> ` : ''}<span class="es">${esc(ph.es)}</span>${trad ? `<span class="fr">${esc(ph.fr)}</span>` : ''}`;
    $('#fvProg').style.width = ((k + 1) / plans.length) * 100 + '%';
  }
  async function jouerPlan() {
    const moi = ++tour;
    plan(i);
    if (!lecture) return;
    await jouer(ep.phrases[i].es, { lent, silencieux: true });
    if (!SONS[NFC(ep.phrases[i].es)]) await new Promise((r) => setTimeout(r, 600 + ep.phrases[i].es.length * 60));
    await new Promise((r) => setTimeout(r, 900));
    if (moi !== tour || !lecture || !svg.isConnected) return;
    if (i < plans.length - 1) { i++; jouerPlan(); } else fin();
  }
  function fin() {
    lecture = false; $('#fvLire').textContent = '▶ Revoir';
    if ($('#fvFin').innerHTML) return;
    $('#fvFin').innerHTML = `<div class="carte ocre espace"><h2>As-tu compris ?</h2>${htmlQuiz(ep.q)}</div>
      <div class="rangee espace">${suiv ? `<a class="btn" href="#/video/${suiv.id}">📺 ${saisonDe(suiv) === saison ? `Épisode ${n + 2}` : `Saison ${saisonDe(suiv).num}`} →</a>` : ''}<a class="btn leger" href="#/lire/feuilleton/${id}">Lire le texte</a></div>`;
    brancherQuiz(ep.q, (bonnes, total) => {
      const premiere = !S.lus[ep.id], xp = premiere ? 15 + bonnes * 5 : bonnes * 2;
      S.lus[ep.id] = Math.max(S.lus[ep.id] || 0, Math.round((bonnes / total) * 100)) || 1; save(); gagner(xp);
      return `${bonnes} / ${total} · <b>+${xp} XP</b>`;
    });
  }
  const arreter = () => { tour++; if (audioEnCours) audioEnCours.pause(); };
  $('#fvLire').onclick = (e) => {
    if (lecture) { lecture = false; arreter(); e.currentTarget.textContent = '▶ Lecture'; return; }
    lecture = true; e.currentTarget.textContent = '⏸ Pause';
    if (i >= plans.length - 1 && $('#fvFin').innerHTML) i = 0;
    jouerPlan();
  };
  $('#fvPrec').onclick = () => { arreter(); i = Math.max(0, i - 1); jouerPlan(); };
  $('#fvSuiv').onclick = () => { arreter(); if (i < plans.length - 1) { i++; jouerPlan(); } else { plan(i); fin(); } };
  $('#fvLent').onclick = (e) => { lent = !lent; e.currentTarget.classList.toggle('actif', lent); };
  $('#fvTrad').onclick = (e) => { trad = !trad; e.currentTarget.classList.toggle('actif', trad); plan(i); };
  // Toucher l'image : réentendre la phrase
  svg.onclick = () => jouer(ep.phrases[i].es, { lent });
  jouerPlan();
};
