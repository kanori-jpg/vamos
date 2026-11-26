'use strict';
/* ============ Culture et voyage (#/culture) ============
   Le voyage par étapes (#/voyage), la carte (#/carte), les recettes (#/recettes), le quiz (#/monde),
   le calendrier des fêtes (#/fetes) et les cartes postales en mosaïque (#/postales).
   Utilise le moteur de mosaïque du patio et les décors du feuilleton en vidéo. */

/* ---------- Deux décors de plus : la plage et la montagne ---------- */
FV_DECORS.playa = (c, r, o) => {
  // les maisons coloniales à droite
  if (c >= 25 && r >= 6 && r <= 15) {
    const bloc = Math.floor((c - 25) / 5), haut = 6 + (bloc % 2) * 2;
    if (r >= haut) {
      if (r === haut) return '#a9532f';
      if ((c - 25) % 5 === 2 && (r - haut) % 3 === 2) return o.nuit ? '#f7c948' : '#1f4f8f';
      return ['#f1c40f', '#e67e22', '#5dade2', '#d6338a', '#3e8e41', '#f6f0e1'][bloc % 6];
    }
  }
  // le palmier
  if (c === 7 && r >= 9 && r <= 18) return '#8b5a2b';
  if (r >= 6 && r <= 9 && Math.abs(c - 7) <= 4 - Math.abs(r - 7.5) * 1.2) return '#3e8e41';
  if (r < 10) return o.nuit ? (hash(c, r, 8) % 9 === 0 ? '#f5d76e' : '#1b2550') : fvCiel(r);
  if (r <= 15) return hash(c, r, 6) % 7 === 0 ? '#fdfaf2' : melangeCouleurs('#2e86c1', '#1f4f8f', (r - 10) / 6);
  return (c + r) % 2 ? '#f3d9a4' : '#e8c88a';
};
FV_DECORS.montana = (c, r, o) => {
  // quatre sommets aux pentes régulières
  const sommet = (x) => Math.min(...[[6, 5], [17, 3], [28, 6], [38, 4]].map(([cx, haut]) => haut + Math.abs(x - cx) * 0.85));
  const h = sommet(c);
  if (r >= h && r < 16) return r < h + 2 ? '#fdfaf2' : (c + r) % 2 ? '#7f8c99' : '#6c7a89';
  if (r < 16) return o.nuit ? (hash(c, r, 9) % 9 === 0 ? '#f5d76e' : '#1b2550') : fvCiel(r);
  return ['#3e8e41', '#5e9945', '#6aa84f'][Math.floor((r - 16) / 3) % 3];
};
FV_OBJETS.llama = ['.c.c....', '.ccc....', '.ckc....', '.ccc....', '..cc....', '..cccccc', '..cccccc', '..c.c.c.', '..c.c.c.'];
FV_OBJETS.pinguino = ['..kkk..', '.kkkkk.', '.kwkwk.', '.kwowk.', 'kkwwwkk', '.kwwwk.', '.kwwwk.', '..o.o..'];

/* ---------- Les cartes postales ---------- */
const objetDessin = (cle) => FV_OBJETS[cle] || (PATIO_OBJETS.find((o) => o.id === cle) || {}).d || [];
const POSTALES = [
  ...VOYAGE.map((v) => ({ id: 'v-' + v.id, es: `Recuerdos de ${v.lieu}`, decor: v.decor, nuit: v.nuit, objets: [{ madrid: 'cafe', sevilla: 'abanico', mexico: 'tamales', habana: 'guitarra', cartagena: 'buganvilla', cuzco: 'llama', buenosaires: 'guitarra', ushuaia: 'pinguino' }[v.id]], lien: '#/voyage/' + v.id, ok: () => etapeAtteinte(VOYAGE.indexOf(v)), quoi: `Étape « ${v.lieu} » du voyage` })),
  { id: 'h-tren', es: 'El tren de las siete', decor: 'route', objets: ['maleta'], lien: '#/lire/histoire/h-tren', ok: () => !!S.lus['h-tren'], quoi: 'Histoire lue' },
  { id: 'h-receta', es: 'La receta de la abuela', decor: 'cocina', objets: ['cafe'], lien: '#/lire/histoire/h-receta', ok: () => !!S.lus['h-receta'], quoi: 'Histoire lue' },
  { id: 'h-entrevista', es: 'La entrevista', decor: 'oficina', objets: ['sobre'], lien: '#/lire/histoire/h-entrevista', ok: () => !!S.lus['h-entrevista'], quoi: 'Histoire lue' },
  { id: 'h-vecina', es: 'La vecina del quinto', decor: 'colonia', objets: ['maceta'], lien: '#/lire/histoire/h-vecina', ok: () => !!S.lus['h-vecina'], quoi: 'Histoire lue' },
  { id: 'h-cuba', es: 'Una noche en La Habana', decor: 'playa', nuit: true, objets: ['guitarra'], lien: '#/lire/histoire/h-cuba', ok: () => !!S.lus['h-cuba'], quoi: 'Histoire lue' },
  { id: 'h-examen', es: 'Ojalá apruebe', decor: 'route', objets: ['taxi'], lien: '#/lire/histoire/h-examen', ok: () => !!S.lus['h-examen'], quoi: 'Histoire lue' },
  { id: 'feuilleton', es: 'De Sevilla a Ciudad de México', decor: 'parque', objets: ['corazon'], lien: '#/video/f1', ok: () => !!S.lus.f5, quoi: 'Feuilleton terminé' },
  { id: 'saison2', es: 'Un viaje a Oaxaca', decor: 'playa', objets: ['corazon'], lien: '#/video/s2e1', ok: () => !!S.lus.s2e5, quoi: 'Saison 2 terminée' },
  { id: 'saison3', es: 'Entre dos orillas', decor: 'parque', objets: ['copas'], lien: '#/video/s3e1', ok: () => !!S.lus.s3e5, quoi: 'Saison 3 terminée' },
  { id: 'roman2', es: 'El manuscrito de Valparaíso', decor: 'playa', objets: ['sobre'], lien: '#/roman/valparaiso', ok: () => ROMANS[1] && ROMANS[1].chapitres.every((c) => chapitreReussi(ROMANS[1], c.num)), quoi: 'Roman avancé terminé' },
  { id: 'roman3', es: 'La voz de Lía', decor: 'oficina', objets: ['movil'], lien: '#/roman/lia', ok: () => { const r = ROMANS.find((x) => x.id === 'lia'); return !!r && r.chapitres.every((c) => chapitreReussi(r, c.num)); }, quoi: 'Roman « La voz de Lía » terminé' },
  { id: 'roman', es: 'La guitarra de 1890', decor: 'plaza', nuit: true, objets: ['guitarra'], lien: '#/roman/guitarra', ok: () => ROMANS[0].chapitres.every((c) => chapitreReussi(ROMANS[0], c.num)), quoi: 'Roman terminé' },
];
// Une carte postale : le décor en mosaïque, un objet, un timbre et la légende
function dessinPostale(p, opt = {}) {
  const objs = p.objets.map((cle, k) => {
    const d = objetDessin(cle), w = Math.max(...d.map((l) => l.length)) * 24, h = d.length * 24;
    return `<g transform="translate(${560 - w / 2 + k * 60} ${430 - h})">${dessinObjet({ id: cle, d }, 24)}</g>`;
  }).join('');
  const timbre = `<g transform="translate(820 24)"><rect width="112" height="132" fill="#fffcf6" stroke="#c1502e" stroke-width="6" stroke-dasharray="10 6"/><text x="56" y="80" font-size="58" text-anchor="middle">${opt.em || '✉️'}</text></g>`;
  return `<svg viewBox="0 0 960 600" class="postale-svg" role="img" aria-label="${esc(p.es)}">${fondVideo(p.decor, { nuit: p.nuit })}${objs}${timbre}
    <rect x="0" y="508" width="960" height="92" fill="rgba(255,252,246,.92)"/><text x="40" y="566" font-family="Fraunces, Georgia, serif" font-size="44" font-weight="700" fill="#963a1d">${esc(p.es)}</text></svg>`;
}

/* ---------- Le voyage ---------- */
// Étape 0 au départ ; chaque contrôle du parcours réussi ouvre l'étape suivante
const etapesOuvertes = () => Math.min(VOYAGE.length, 1 + Object.values(S.paliers || {}).filter((p) => p.reussi).length);
const etapeAtteinte = (k) => k < etapesOuvertes();
function majVoyage() {
  S.voyage = S.voyage || {};
  const nouvelles = [];
  VOYAGE.forEach((v, k) => { if (etapeAtteinte(k) && !S.voyage[v.id]) { S.voyage[v.id] = auj(); if (k > 0) nouvelles.push(v); } });
  if (nouvelles.length) { save(); nouvelles.forEach((v) => toast(`🧳 Nouvelle étape du voyage : ${v.lieu} !`)); }
}

routes.voyage = function (id) {
  majVoyage();
  const k = VOYAGE.findIndex((v) => v.id === id);
  const app = $('#app');
  if (k >= 0) {
    const v = VOYAGE[k];
    if (!etapeAtteinte(k)) { toast('Cette étape s’ouvrira avec le prochain contrôle réussi du parcours.'); location.hash = '#/voyage'; return; }
    const suiv = VOYAGE[k + 1];
    app.className = 'page etroite';
    app.innerHTML = `<div class="fil"><a href="#/voyage">← Mon voyage</a> · Étape ${k + 1} / ${VOYAGE.length}</div>
      <div class="postale">${dessinPostale(POSTALES.find((p) => p.id === 'v-' + v.id), { em: v.em })}</div>
      <h1 class="espace">${v.em} ${esc(v.lieu)} <small class="sous">· ${esc(v.pays)}</small></h1>
      <p>${esc(v.fait)}</p>
      <div class="carte ocre"><h2>Les mots de l’étape</h2><ul class="liste-mots">${v.mots.map((m) => `<li>${boutonSon(m.es)}<div><span class="es">${esc(m.es)}</span><div class="fr">${esc(m.fr)}</div></div></li>`).join('')}</ul>
        <p class="note espace"><span class="es">${esc(v.phrase.es)}</span> ${boutonSon(v.phrase.es)}<br>${esc(v.phrase.fr)}</p></div>
      <div class="rangee espace">${suiv ? (etapeAtteinte(k + 1) ? `<a class="btn" href="#/voyage/${suiv.id}">Étape suivante : ${esc(suiv.lieu)} →</a>` : `<a class="btn" href="#/parcours">🔒 ${esc(suiv.lieu)} : réussis le prochain contrôle du parcours</a>`) : '<span class="btn leger">🏁 Fin du voyage !</span>'}<a class="btn leger" href="#/carte">🗺️ La carte</a></div>`;
    jouer(v.phrase.es, { silencieux: true });
    return;
  }
  const n = etapesOuvertes();
  app.className = 'page';
  app.innerHTML = `<h1>🧳 Mon voyage</h1><p class="sous">De Madrid jusqu’au bout du monde, à Ushuaïa. Chaque contrôle réussi dans ton <a href="#/parcours">parcours</a> t’emmène à l’étape suivante. ${n} / ${VOYAGE.length} étapes.</p>
    <div class="progression"><i style="width:${(n / VOYAGE.length) * 100}%"></i></div>
    <div class="grille deux">${VOYAGE.map((v, i) => i < n
      ? `<a class="tuile postale-tuile" href="#/voyage/${v.id}"><div class="postale mini">${dessinPostale(POSTALES.find((p) => p.id === 'v-' + v.id), { em: v.em })}</div><div><h3>${i + 1}. ${v.em} ${esc(v.lieu)}</h3><p>${esc(v.pays)}</p></div></a>`
      : `<div class="tuile verrou"><span class="em">🔒</span><div><h3>${i + 1}. ${esc(v.lieu)}</h3><p>${esc(v.pays)} · réussis le contrôle du palier ${i} du parcours</p></div></div>`).join('')}</div>`;
};

/* ---------- La carte en mosaïque ---------- */
function dansPolygone(lat, lon, poly) {
  let dedans = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [yi, xi] = poly[i], [yj, xj] = poly[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}
function panneauCarte(cadre, polys, lieux, t) {
  const [lon0, lon1, lat0, lat1] = cadre, cols = Math.round((lon1 - lon0) * t.ppd / t.T), rows = Math.round((lat1 - lat0) * t.ppd / t.T);
  const W = cols * t.T, H = rows * t.T, X = (lon) => (lon - lon0) * t.ppd, Y = (lat) => (lat1 - lat) * t.ppd;
  let s = `<rect width="${W}" height="${H}" fill="#cfe0ec"/>`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const lat = lat1 - (r + 0.5) * t.T / t.ppd, lon = lon0 + (c + 0.5) * t.T / t.ppd;
    const terre = polys.find((p) => dansPolygone(lat, lon, p.pts));
    s += carreau(c * t.T, r * t.T, t.T, terre ? nuance(terre.c, c, r, 0.08) : nuance('#5dade2', c, r, 0.06));
  }
  // le trajet du voyage, puis les lieux
  const etapes = VOYAGE.filter((v, k) => etapeAtteinte(k) && v.lon >= lon0 && v.lon <= lon1 && v.lat >= lat0 && v.lat <= lat1);
  if (etapes.length > 1) s += `<polyline points="${etapes.map((v) => `${X(v.lon)},${Y(v.lat)}`).join(' ')}" fill="none" stroke="#c1502e" stroke-width="3" stroke-dasharray="8 6"/>`;
  s += lieux.filter((l) => l.lon >= lon0 && l.lon <= lon1 && l.lat >= lat0 && l.lat <= lat1).map((l) => {
    const vu = l.liens.some(([h, x]) => h === 'voyage' && etapeAtteinte(VOYAGE.findIndex((v) => v.id === x)));
    return `<g class="carte-lieu" data-lieu="${l.id}" tabindex="0" role="button" aria-label="${esc(l.es)}" transform="translate(${X(l.lon)} ${Y(l.lat)})">
      <rect x="-9" y="-9" width="18" height="18" rx="4" fill="${vu ? '#c1502e' : '#fffcf6'}" stroke="#2d2117" stroke-width="3"/>
      <text x="${l.lab === 'g' ? -14 : l.lab === 'h' ? 0 : 14}" y="${l.lab === 'h' ? -16 : 5}" text-anchor="${l.lab === 'g' ? 'end' : l.lab === 'h' ? 'middle' : 'start'}" font-size="${t.police}" font-weight="800" fill="#2d2117" stroke="#fffcf6" stroke-width="4" paint-order="stroke">${esc(l.es)}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="carte-svg">${s}</svg>`;
}
routes.carte = function () {
  majVoyage();
  const terreES = '#d9b36c', terreAM = '#8fbf5a';
  $('#app').innerHTML = `<h1>🗺️ La carte</h1><p class="sous">Les lieux du site : histoires, roman, jeux de rôle, correspondants et étapes du voyage. Touche un lieu pour voir ce qui s’y passe. Les lieux en terre cuite sont des étapes déjà atteintes.</p>
    <div class="carte-page">
      <div class="carte"><h2>España</h2>${panneauCarte([-9.6, 4.4, 35.6, 44.0], [{ pts: CONTOURS.espagne, c: terreES }, { pts: CONTOURS.portugal, c: '#c9c2a8' }, { pts: CONTOURS.baleares, c: terreES }], LIEUX, { ppd: 48, T: 12, police: 16 })}</div>
      <div class="carte"><h2>América Latina</h2>${panneauCarte([-118, -34, -56, 33], [{ pts: CONTOURS.ameriques, c: terreAM }, { pts: CONTOURS.cuba, c: terreAM }, { pts: CONTOURS.hispaniola, c: terreAM }], LIEUX, { ppd: 7.2, T: 12, police: 15 })}</div>
    </div>
    <div class="carte ocre espace" id="carteInfo"><p class="sous">Touche un lieu sur la carte.</p></div>`;
  $('#app').onclick = (e) => {
    const g = e.target.closest('[data-lieu]');
    if (!g) return;
    const l = LIEUX.find((x) => x.id === g.dataset.lieu);
    const liens = l.liens.map(([h, x]) => {
      if (h === 'voyage') { const k = VOYAGE.findIndex((v) => v.id === x); return etapeAtteinte(k) ? `<a class="btn petit" href="#/voyage/${x}">🧳 Mon voyage : étape ${k + 1}</a>` : `<span class="btn petit leger">🔒 Étape ${k + 1} du voyage</span>`; }
      return `<a class="btn petit leger" href="${h}">${esc(x)}</a>`;
    }).join(' ');
    $('#carteInfo').innerHTML = `<h2><span class="es">${esc(l.es)}</span> ${boutonSon(l.es)}</h2><div class="rangee">${liens}</div>`;
    jouer(l.es, { silencieux: true });
    $('#carteInfo').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
};

/* ---------- Les recettes ---------- */
routes.recettes = function (id) {
  const r = RECETTES.find((x) => x.id === id);
  const app = $('#app');
  if (!r) {
    S.recettes = S.recettes || {};
    app.innerHTML = `<h1>🍳 Recettes</h1><p class="sous">Six recettes d’Espagne et d’Amérique latine, à lire et écouter. Les étapes sont à l’impératif, comme dans les vraies recettes : <i>pela, corta, añade</i>…</p>
      <div class="grille">${RECETTES.map((x) => `<a class="tuile" href="#/recettes/${x.id}" style="border-top:5px solid ${x.couleur}"><span class="em">${x.em}</span><div><h3>${esc(x.es)}</h3><p>${esc(x.pays)} · ${esc(x.duree)}</p></div>${S.recettes[x.id] ? '<span class="fait">✓</span>' : ''}</a>`).join('')}</div>`;
    return;
  }
  app.className = 'page etroite';
  app.innerHTML = `<div class="fil"><a href="#/recettes">← Recettes</a></div><h1>${r.em} <span class="es">${esc(r.es)}</span> ${boutonSon(r.es)}</h1><p class="sous">${esc(r.pays)} · ${esc(r.duree)}</p>
    <p class="note"><span class="es">${esc(r.intro.es)}</span> ${boutonSon(r.intro.es)}<br>${esc(r.intro.fr)}</p>
    <div class="carte" style="border-top:6px solid ${r.couleur}"><h2>Los ingredientes</h2><ul class="liste-mots">${r.ingredients.map((i) => `<li>${boutonSon(i.es)}<div><span class="es">${esc(i.es)}</span><div class="fr">${esc(i.fr)}</div></div><span class="niveau-carte">${esc(i.q)}</span></li>`).join('')}</ul></div>
    <div class="carte espace"><h2>La preparación</h2><ol class="recette-etapes">${r.etapes.map((x) => `<li>${boutonSon(x.es)} <span class="es">${esc(x.es)}</span><span class="fr">${esc(x.fr)}</span></li>`).join('')}</ol></div>
    <div class="carte ocre espace"><h2>Remets les étapes dans l’ordre</h2><p class="sous">Touche les étapes de la première à la dernière.</p><div class="choix" id="ordreRecette"></div><div id="finRecette"></div></div>`;
  let attendu = 0;
  const z = $('#ordreRecette');
  z.innerHTML = melange(r.etapes.map((x, k) => ({ x, k }))).map(({ x, k }) => `<button type="button" data-k="${k}"><span class="es" style="font-family:var(--texte)">${esc(x.es)}</span></button>`).join('');
  z.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b || b.disabled) return;
    if (+b.dataset.k === attendu) {
      b.disabled = true; b.classList.add('bon'); b.insertAdjacentHTML('afterbegin', `<b>${attendu + 1}. </b>`); attendu++;
      jouer(r.etapes[+b.dataset.k].es, { silencieux: true });
      if (attendu === r.etapes.length) {
        S.recettes = S.recettes || {};
        const premiere = !S.recettes[r.id]; S.recettes[r.id] = true; save();
        if (premiere) gagner(15);
        $('#finRecette').innerHTML = `<div class="retour bon">¡Buen provecho! 🍽️${premiere ? ' <b>+15 XP</b>' : ''}</div>`;
      }
    } else { b.classList.add('faux'); setTimeout(() => b.classList.remove('faux'), 600); }
  });
};

/* ---------- Le quiz du monde hispanique ---------- */
routes.monde = function () {
  serieQuestions({ titre: 'Culture', retour: '#/culture', xpBon: 8, etapes: melange(QUIZ_MONDE).slice(0, 10).map((q) => ({ type: 'qcm', consigne: 'Le monde hispanique', enonce: esc(q.q), choix: q.choix, ok: q.choix[q.ok] })) });
};

/* ---------- Le calendrier des fêtes ---------- */
function paques(a) { // algorithme de Meeus (calendrier grégorien)
  const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3);
  const i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451);
  const mois = Math.floor((i + m - 7 * n + 114) / 31), jour = ((i + m - 7 * n + 114) % 31) + 1;
  return new Date(a, mois - 1, jour);
}
function dateFete(f, a) {
  if (f.date) return new Date(a, f.date[0] - 1, f.date[1]);
  if (f.paques !== undefined) { const d = paques(a); d.setDate(d.getDate() + f.paques); return d; }
  const [m, j] = f.regle(a); return new Date(a, m - 1, j);
}
// La prochaine fois (ou la fois en cours) : { debut, fin, jours (0 = aujourd'hui), enCours }
function prochaineFete(f) {
  const t = new Date(auj() + 'T00:00');
  for (const a of [t.getFullYear() - 1, t.getFullYear(), t.getFullYear() + 1]) {
    const debut = dateFete(f, a), fin = new Date(debut); fin.setDate(fin.getDate() + f.duree - 1);
    if (fin >= t) return { debut, fin, jours: Math.round((debut - t) / 864e5), enCours: debut <= t };
  }
  return null;
}
const fetesDuJour = () => FETES.map((f) => ({ f, p: prochaineFete(f) })).filter((x) => x.p && x.p.enCours);
routes.fetes = function () {
  const liste = FETES.map((f) => ({ f, p: prochaineFete(f) })).sort((a, b) => a.p.debut - b.p.debut);
  const quand = (p) => p.enCours ? '🎉 En ce moment !' : p.jours === 1 ? 'Demain' : `Dans ${p.jours} jours`;
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/culture">← Culture</a></div><h1>🎉 Les fêtes</h1><p class="sous">Les grandes fêtes d’Espagne et d’Amérique latine, de la plus proche à la plus lointaine. Les dates mobiles (Pâques, le carnaval, la Feria, la Tomatina) sont calculées pour chaque année.</p>
    ${liste.map(({ f, p }) => `<details class="carte fete-carte${p.enCours ? ' accent' : ''}"${p.enCours ? ' open' : ''}><summary><span class="em-fete">${f.em}</span><span><b class="es">${esc(f.es)}</b><br><small class="sous">${esc(f.pays)} · ${p.debut.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}${f.duree > 1 ? ` au ${p.fin.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}` : ''}</small></span><span class="niveau-carte">${quand(p)}</span></summary>
      <p>${esc(f.texte)}</p><p class="note"><span class="es">${esc(f.voeu.es)}</span> ${boutonSon(f.voeu.es)}<br>${esc(f.voeu.fr)}</p>
      <ul class="liste-mots">${f.mots.map((m) => `<li>${boutonSon(m.es)}<div><span class="es">${esc(m.es)}</span><div class="fr">${esc(m.fr)}</div></div></li>`).join('')}</ul></details>`).join('')}`;
};

/* ---------- Mes cartes postales ---------- */
routes.postales = function () {
  majVoyage();
  const eues = POSTALES.filter((p) => p.ok());
  $('#app').innerHTML = `<div class="fil"><a href="#/culture">← Culture</a></div><h1>💌 Mes cartes postales</h1><p class="sous">Une carte postale en mosaïque pour chaque histoire lue, chaque étape du voyage, le feuilleton et le roman terminés. ${eues.length} / ${POSTALES.length} cartes.</p>
    <div class="grille deux">${POSTALES.map((p) => p.ok()
      ? `<a class="postale-tuile tuile" href="${p.lien}"><div class="postale mini">${dessinPostale(p, { em: (VOYAGE.find((v) => 'v-' + v.id === p.id) || {}).em })}</div><div><p>${esc(p.quoi)}</p></div></a>`
      : `<div class="tuile verrou"><span class="em">🔒</span><div><h3>${esc(p.es)}</h3><p>${esc(p.quoi)}</p></div></div>`).join('')}</div>`;
};

/* ---------- La page Culture ---------- */
routes.culture = function () {
  majVoyage();
  const fj = fetesDuJour(), n = etapesOuvertes(), eues = POSTALES.filter((p) => p.ok()).length;
  const proch = FETES.map((f) => ({ f, p: prochaineFete(f) })).sort((a, b) => a.p.debut - b.p.debut)[0];
  $('#app').innerHTML = `<h1>🌎 Culture et voyage</h1><p class="sous">L’Espagne et l’Amérique latine : voyager d’étape en étape, explorer la carte, cuisiner, fêter et collectionner des cartes postales.</p>
    ${fj.length ? `<a class="carte accent rangee bandeau" href="#/fetes">🎉 <span><b>Aujourd’hui : ${fj.map((x) => esc(x.f.es)).join(', ')}</b> · ${esc(fj[0].f.voeu.es)}</span></a>` : ''}
    <div class="grille">
      <a class="tuile terre" href="#/voyage"><span class="em">🧳</span><div><h3>Mon voyage</h3><p>${n} / ${VOYAGE.length} étapes, de Madrid à Ushuaïa.</p></div></a>
      <a class="tuile bleu" href="#/carte"><span class="em">🗺️</span><div><h3>La carte</h3><p>Les lieux du site, en Espagne et en Amérique latine.</p></div></a>
      <a class="tuile olive" href="#/recettes"><span class="em">🍳</span><div><h3>Recettes</h3><p>Tortilla, gazpacho, guacamole, arepas, ceviche, empanadas.</p></div></a>
      <a class="tuile" href="#/fetes"><span class="em">🎉</span><div><h3>Les fêtes</h3><p>Prochaine : ${esc(proch.f.es)}, ${proch.p.enCours ? 'en ce moment' : `dans ${proch.p.jours} jour${proch.p.jours > 1 ? 's' : ''}`}.</p></div></a>
      <a class="tuile terre" href="#/monde"><span class="em">❓</span><div><h3>Le quiz</h3><p>10 questions sur le monde hispanique.</p></div></a>
      <a class="tuile bleu" href="#/postales"><span class="em">💌</span><div><h3>Mes cartes postales</h3><p>${eues} / ${POSTALES.length} cartes en mosaïque.</p></div></a>
    </div>`;
};
