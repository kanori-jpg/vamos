'use strict';
/* ============ Jeux ============ */
const JEUX = [
  { id: 'roles', em: '🎭', nom: 'Jeux de rôle', sous: 'Tes réponses changent l’histoire', lien: '#/roles' },
  { id: 'quiz', em: '❓', nom: 'Quiz', sous: '10 questions sur les mots et les phrases' },
  { id: 'ecriture', em: '✏️', nom: 'Écriture', sous: 'Écris le mot espagnol, accents compris' },
  { id: 'memory', em: '🧠', nom: 'Memory', sous: 'Retrouve les paires espagnol / français' },
  { id: 'defi', em: '⏱️', nom: 'Défi 60 secondes', sous: 'Le plus de bonnes réponses en une minute' },
  { id: 'ordre', em: '🧩', nom: 'Phrases en désordre', sous: 'Remets les mots dans l’ordre' },
  { id: 'conj', em: '🔤', nom: 'Conjugaison express', sous: 'Passé et subjonctif, à taper' },
  { id: 'motcache', em: '🔎', nom: 'Le mot caché', sous: 'Un mot de 5 lettres par jour' },
  { id: 'fauxamis', em: '🎭', nom: 'Faux amis', sous: 'Les mots qui trompent les francophones' },
];

// Les cartes déjà vues d'abord (au moins 12), sinon tout
function poolCartes(sorte) {
  const tout = toutesCartes().filter((c) => !sorte || c.sorte === sorte);
  const vus = tout.filter((c) => S.cartes[c.id]);
  return vus.length >= 12 ? vus : tout;
}

routes.jeux = function (jeu, a, b) {
  if (jeu === 'quiz') return serieQuestions({ titre: 'Jeux', retour: '#/jeux', etapes: melange(poolCartes()).slice(0, 10).map((c, n) => questionSens(c, n % 2 === 1)) });
  if (jeu === 'fauxamis') return serieQuestions({ titre: 'Jeux', retour: '#/jeux', etapes: melange(VOCAB.filter((w) => w.th === 'fauxamis')).slice(0, 10).map((w) => ({ ...questionSens({ ...w, sorte: 'mot' }), apres: w.n ? esc(w.n) : '' })) });
  if (jeu === 'ecriture') return serieQuestions({ titre: 'Jeux', retour: '#/jeux', etapes: melange(poolCartes('mot')).slice(0, 10).map(etapeEcriture) });
  if (jeu === 'ordre') return serieQuestions({ titre: 'Jeux', retour: '#/jeux', etapes: melange(PHRASES.filter((p) => p.es.split(' ').length <= 10)).slice(0, 8).map((p) => ({ type: 'ordre', es: p.es, fr: p.fr })) });
  if (jeu === 'conj') {
    const temps = a ? a.split(',').filter((t) => TEMPS.some((x) => x.id === t)) : null;
    const verbes = b && VERBE[b] ? [b] : null;
    return serieQuestions({ titre: verbes ? b : 'Conjugaison', retour: verbes ? '#/conjugaison/' + encodeURIComponent(b) : '#/conjugaison', etapes: Array.from({ length: 12 }, () => etapeConj({ temps: temps && temps.length ? temps : null, verbes })) });
  }
  if (jeu === 'memory') return memory();
  if (jeu === 'defi') return defi();
  if (jeu === 'motcache') return motCache();
  $('#app').innerHTML = `<h1>Jeux</h1><p class="sous">Pour réviser en s’amusant. Les jeux piochent d’abord dans les cartes que tu as déjà vues.</p>
    <div class="grille">${JEUX.map((j) => `<a class="tuile${j.id === 'motcache' && S.motcache[auj()] ? '' : ''}" href="${j.lien || '#/jeux/' + j.id}"><span class="em">${j.em}</span><div><h3>${esc(j.nom)}</h3><p>${esc(j.sous)}</p>${S.jeux[j.id] ? `<p style="color:var(--olive);font-weight:800">Record : ${S.jeux[j.id]}</p>` : ''}</div>${j.id === 'motcache' && S.motcache[auj()] ? '<span class="fait">✓</span>' : ''}</a>`).join('')}</div>`;
};

function etapeEcriture(c) {
  return {
    type: 'saisie', carteId: c.id, consigne: 'Écris en espagnol', enonce: `<span style="font-family:var(--titre)">${esc(c.fr)}</span>`,
    attendus: [c.es, c.es.replace(/^(el|la|los|las) /, ''), ...(c.am ? [c.am, c.am.replace(/^(el|la|los|las) /, '')] : [])],
    sonApres: c.es, apres: c.am ? `🌎 En Amérique latine : <b>${esc(c.am)}</b>` : '',
  };
}

function record(jeu, score) {
  if (score > (S.jeux[jeu] || 0)) { S.jeux[jeu] = score; save(); return true; }
  return false;
}

/* ---------- Memory ---------- */
function memory() {
  const paires = melange(poolCartes('mot').filter((c) => c.es.length < 22 && c.fr.length < 30)).slice(0, 6);
  const tas = melange(paires.flatMap((c) => [{ id: c.id, t: c.es, es: true }, { id: c.id, t: c.fr }]));
  let ouvertes = [], coups = 0, trouvees = 0, bloque = false;
  const debut = Date.now();
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/jeux">← Jeux</a></div><h1>🧠 Memory</h1><p class="sous">Retourne deux cartes : un mot espagnol et sa traduction. <span id="coups">0 coup</span></p>
    <div class="memory">${tas.map((c, n) => `<button type="button" data-n="${n}" aria-label="Carte cachée">${esc(c.t)}</button>`).join('')}</div><div id="fin"></div>`;
  const btns = $$('.memory button');
  $('.memory').addEventListener('click', (e) => {
    const b = e.target.closest('[data-n]');
    if (!b || bloque || b.classList.contains('vu') || b.classList.contains('trouve')) return;
    const c = tas[+b.dataset.n];
    b.classList.add('vu'); b.setAttribute('aria-label', c.t);
    if (c.es) jouer(c.t, { silencieux: true });
    ouvertes.push(b);
    if (ouvertes.length < 2) return;
    coups++; $('#coups').textContent = coups + ' coup' + (coups > 1 ? 's' : '');
    const [x, y] = ouvertes.map((o) => tas[+o.dataset.n]);
    if (x.id === y.id && x.es !== y.es) {
      ouvertes.forEach((o) => { o.classList.remove('vu'); o.classList.add('trouve'); });
      ouvertes = []; trouvees++;
      if (trouvees === paires.length) {
        const s = Math.round((Date.now() - debut) / 1000), xp = Math.max(10, 40 - Math.max(0, coups - 6) * 3);
        gagner(xp);
        $('#fin').innerHTML = `<div class="carte accent fete espace"><div class="gros">🎉</div><h2>¡Lo lograste!</h2><p>${coups} coups en ${s} secondes · <b>+${xp} XP</b></p><div class="rangee centre"><a class="btn" href="#/jeux/memory" onclick="setTimeout(routeur)">Rejouer</a><a class="btn leger" href="#/jeux">Autres jeux</a></div></div>`;
      }
    } else {
      bloque = true;
      setTimeout(() => { ouvertes.forEach((o) => { o.classList.remove('vu'); o.setAttribute('aria-label', 'Carte cachée'); }); ouvertes = []; bloque = false; }, 1100);
    }
  });
}

/* ---------- Défi 60 secondes ---------- */
function defi() {
  const pool = poolCartes('mot');
  clearInterval(window._defiMinuteur);
  let score = 0, fautes = 0, fin = Date.now() + 60000;
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/jeux">← Jeux</a></div><div class="rangee" style="justify-content:space-between"><h1 style="margin:0">⏱️ Défi 60 s</h1><span class="chrono" id="ch">60</span></div>
    <p class="sous">Score : <b id="sc">0</b> · Record : ${S.jeux.defi || 0}</p><div id="q"></div>`;
  const question = () => {
    const c = hasard(pool), q = questionSens(c);
    const choix = melange(q.choix);
    $('#q').innerHTML = `<div class="question carte"><div class="enonce"><span class="es">${esc(c.es)}</span></div><div class="choix">${choix.map((x, n) => `<button type="button" data-n="${n}">${esc(x)}</button>`).join('')}</div></div>`;
    $$('#q .choix button').forEach((b) => b.addEventListener('click', () => {
      const ok = choix[+b.dataset.n] === q.ok;
      if (ok) { score++; $('#sc').textContent = score; } else fautes++;
      b.classList.add(ok ? 'bon' : 'faux');
      setTimeout(question, ok ? 150 : 600);
    }));
  };
  const tic = () => {
    if (!$('#ch')) { clearInterval(window._defiMinuteur); return; }
    const reste = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
    $('#ch').textContent = reste;
    if (reste <= 0) {
      clearInterval(window._defiMinuteur);
      const nouveau = record('defi', score), xp = score * 2;
      gagner(xp);
      $('#q').innerHTML = `<div class="carte accent fete"><div class="gros">${nouveau ? '🏆' : '⏰'}</div><h2>${nouveau ? '¡Nuevo récord!' : '¡Tiempo!'}</h2><p>${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''}, ${fautes} erreur${fautes > 1 ? 's' : ''} · <b>+${xp} XP</b></p>
        <div class="rangee centre"><button class="btn" id="rejouer">Rejouer</button><a class="btn leger" href="#/jeux">Autres jeux</a></div></div>`;
      $('#rejouer').onclick = defi;
    }
  };
  question();
  window._defiMinuteur = setInterval(tic, 250);
}

/* ---------- Le mot caché (un mot de 5 lettres par jour) ---------- */
const MOTS5 = [
  ['playa', 'plage'], ['perro', 'chien'], ['gente', 'gens'], ['mundo', 'monde'], ['noche', 'nuit'], ['tarde', 'après-midi, soir'],
  ['libro', 'livre'], ['mujer', 'femme'], ['calle', 'rue'], ['verde', 'vert'], ['campo', 'campagne'], ['nieve', 'neige'],
  ['nubes', 'nuages'], ['fuego', 'feu'], ['plaza', 'place'], ['barco', 'bateau'], ['carne', 'viande'], ['leche', 'lait'],
  ['pollo', 'poulet'], ['queso', 'fromage'], ['fruta', 'fruit'], ['siglo', 'siècle'], ['viaje', 'voyage'], ['metro', 'métro'],
  ['museo', 'musée'], ['cielo', 'ciel'], ['monte', 'mont'], ['arena', 'sable'], ['costa', 'côte'], ['clase', 'cours, classe'],
  ['papel', 'papier'], ['letra', 'lettre (de l’alphabet)'], ['fecha', 'date'], ['padre', 'père'], ['madre', 'mère'], ['primo', 'cousin'],
  ['amigo', 'ami'], ['novio', 'petit ami, fiancé'], ['joven', 'jeune'], ['viejo', 'vieux'], ['nuevo', 'nouveau'], ['largo', 'long'],
  ['ancho', 'large'], ['corto', 'court'], ['feliz', 'heureux'], ['dulce', 'doux, sucré'], ['salud', 'santé'], ['baile', 'danse'],
  ['mirar', 'regarder'], ['saber', 'savoir'], ['poder', 'pouvoir'], ['decir', 'dire'], ['hacer', 'faire'], ['tener', 'avoir'],
  ['salir', 'sortir'], ['subir', 'monter'], ['bajar', 'descendre'], ['pagar', 'payer'], ['jugar', 'jouer'], ['nadar', 'nager'],
  ['cenar', 'dîner'], ['vivir', 'vivre'], ['abrir', 'ouvrir'], ['traje', 'costume'], ['falda', 'jupe'], ['silla', 'chaise'],
  ['cuero', 'cuir'], ['huevo', 'œuf'], ['arroz', 'riz'], ['torre', 'tour'], ['pueblo', null], ['broma', 'blague'], ['ruido', 'bruit'],
  ['miedo', 'peur'], ['sueño', 'sommeil, rêve'], ['niños', 'enfants'], ['mañana', null], ['piano', 'piano'], ['flaco', 'maigre'],
].filter(([m, fr]) => fr && [...m].length === 5);

function motDuJourCache() {
  const j = auj(), n = [...j].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 11);
  return MOTS5[n % MOTS5.length];
}
function motCache() {
  const j = auj(), [mot, fr] = motDuJourCache();
  const etat = S.motcacheEssais && S.motcacheEssais.j === j ? S.motcacheEssais : { j, essais: [] };
  let saisie = '';
  const fini = () => etat.essais.includes(mot) || etat.essais.length >= 6;
  const couleurs = (essai) => {
    const res = Array(5).fill('non'), reste = [...mot];
    [...essai].forEach((l, i) => { if (l === mot[i]) { res[i] = 'bien'; reste[i] = null; } });
    [...essai].forEach((l, i) => { if (res[i] !== 'bien') { const k = reste.indexOf(l); if (k >= 0) { res[i] = 'mal'; reste[k] = null; } } });
    return res;
  };
  const dessiner = () => {
    const etatLettres = {};
    etat.essais.forEach((e) => couleurs(e).forEach((c, i) => {
      const l = e[i], prec = etatLettres[l];
      if (c === 'bien' || (c === 'mal' && prec !== 'bien') || !prec) etatLettres[l] = c;
    }));
    const lignes = Array.from({ length: 6 }, (_, n) => {
      const e = etat.essais[n], txt = e || (n === etat.essais.length ? saisie : '');
      const cs = e ? couleurs(e) : [];
      return `<div class="ligne">${Array.from({ length: 5 }, (_, i) => `<div class="case ${cs[i] || ''}">${esc(txt[i] || '')}</div>`).join('')}</div>`;
    }).join('');
    const rangs = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];
    const gagne = etat.essais.includes(mot);
    $('#app').innerHTML = `<div class="fil"><a href="#/jeux">← Jeux</a></div><h1>🔎 Le mot caché</h1>
      <p class="sous">Trouve le mot espagnol de 5 lettres en 6 essais (sans accents). Vert : bonne place. Ocre : la lettre est ailleurs.</p>
      <div class="motcache">${lignes}</div>
      ${fini() ? `<div class="carte ${gagne ? 'accent' : 'bleue'} fete"><div class="gros">${gagne ? '🌞' : '🌧️'}</div><h2>${gagne ? '¡Bravo!' : 'Ce sera pour demain'}</h2>
        <p>Le mot était <span class="es">${esc(mot)}</span> ${boutonSon(mot)} : ${esc(fr)}.</p><p class="sous">Un nouveau mot t’attend demain.</p></div>`
        : `<div class="clavier">${rangs.map((r, n) => `<div>${n === 2 ? '<button class="large" data-k="entree">Valider</button>' : ''}${[...r].map((l) => `<button data-k="${l}" class="${etatLettres[l] || ''}">${l}</button>`).join('')}${n === 2 ? '<button class="large" data-k="efface">⌫</button>' : ''}</div>`).join('')}</div>`}`;
  };
  const touche = (k) => {
    if (fini()) return;
    if (k === 'efface') saisie = saisie.slice(0, -1);
    else if (k === 'entree') {
      if ([...saisie].length < 5) { toast('Il faut 5 lettres'); return; }
      etat.essais.push(saisie); saisie = '';
      S.motcacheEssais = etat;
      if (fini()) {
        const gagne = etat.essais.includes(mot);
        if (!S.motcache[j]) { S.motcache[j] = gagne ? etat.essais.length : 'x'; if (gagne) gagner(30 - (etat.essais.length - 1) * 3); }
        jouer(mot, { silencieux: true });
      }
      save();
    } else if ([...saisie].length < 5) saisie += k;
    dessiner();
  };
  dessiner();
  $('#app').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) touche(b.dataset.k); };
  const clavier = (e) => {
    if (vueActuelle !== 'jeux' || !$('.motcache')) { document.removeEventListener('keydown', clavier); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') touche('entree');
    else if (e.key === 'Backspace') touche('efface');
    else if (/^[a-zñ]$/i.test(e.key)) touche(e.key.toLowerCase());
  };
  document.removeEventListener('keydown', window._clavierMot || (() => {}));
  window._clavierMot = clavier;
  document.addEventListener('keydown', clavier);
}
