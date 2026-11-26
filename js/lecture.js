'use strict';
/* ============ Lire et écouter ============ */

const saisonDe = (ep) => FEUILLETON_SAISONS.find((s) => s.episodes.includes(ep)) || FEUILLETON;
function texteParId(sorte, id) {
  if (sorte === 'histoire') return HISTOIRES.find((h) => h.id === id);
  if (sorte === 'feuilleton') return FEUILLETON_SAISONS.flatMap((s) => s.episodes).find((e) => e.id === id);
  if (sorte === 'journal') return JOURNAL.find((a) => a.id === id);
  return null;
}

routes.lire = function (sorte, id) {
  if (sorte && id) return lecteur(sorte, id);
  const tuile = (sorte, t, sous) => `<a class="tuile${S.lus[t.id] ? '' : ' bleu'}" href="#/lire/${sorte}/${t.id}"><span class="em">${t.em || '📺'}</span><div><h3>${esc(t.titre)}</h3><p>${esc(sous)}</p></div>${S.lus[t.id] ? '<span class="fait">✓</span>' : ''}</a>`;
  $('#app').innerHTML = `<h1>Lire</h1><p class="sous">Touche un mot pour sa traduction, une phrase pour l’écouter. Tu peux cacher la traduction, ou même le texte pour t’entraîner à l’oreille.</p>
    ${FEUILLETON_SAISONS.map((s) => `<h2 class="groupe-titre">📺 Feuilleton, saison ${s.num} : ${esc(s.titre)}${s.difficile ? ' <span class="irr">difficile</span>' : ''}</h2><p>${esc(s.intro)} <a class="btn petit bleu" href="#/video/${s.episodes[0].id}">📺 Regarder en vidéo</a></p>
    <div class="grille">${s.episodes.map((e, n) => tuile('feuilleton', { ...e, em: s.num === 1 ? ['🛫', '🚕', '🫔', '🌋', '🌵'][n] : ['🧳', '🌶️', '⛈️', '🌊', '🐚', '💼', '💃', '🏥', '🌃', '🥂'][(s.num - 2) * 5 + n] }, `Épisode ${n + 1}`)).join('')}</div>`).join('')}
    <div class="grille deux espace">
      <a class="tuile terre" href="#/vie"><span class="em">🗣️</span><div><h3>Histoires de la vie</h3><p>15 dialogues du quotidien, ville par ville : choisis la bonne réplique.</p></div></a>
      <a class="tuile bleu" href="#/lettres"><span class="em">✉️</span><div><h3>Mes correspondants</h3><p>Pilar, Diego et Valentina t’écrivent. Réponds-leur : ils te répondent le lendemain.</p></div>${nouvellesLettres() ? '<span class="fait">💌</span>' : ''}</a>
      <a class="tuile terre" href="#/presse"><span class="em">🗞️</span><div><h3>L’article du jour</h3><p>Un vrai titre de la presse hispanophone, expliqué en espagnol simple. Aujourd’hui : ${esc(presseDuJour().uneFr)}</p></div>${(S.presse || []).includes(presseDuJour().id) ? '<span class="fait">✓</span>' : ''}</a>
      ${ROMANS.map((r) => `<a class="tuile terre" href="#/roman/${r.id}"><span class="em">${r.em}</span><div><h3>Roman : ${esc(r.titre)}</h3><p>${esc(r.accroche)}</p></div></a>`).join('')}
    </div>
    <h2 class="groupe-titre">📚 Histoires</h2><div class="grille">${HISTOIRES.map((h) => tuile('histoire', h, h.intro)).join('')}</div>
    <h2 class="groupe-titre">🗞️ El Periódico de Vamos</h2><p class="sous">Des articles inventés, écrits comme dans la presse.</p><div class="grille">${JOURNAL.map((a) => tuile('journal', a, a.rubrique)).join('')}</div>`;
};

// Découpe une phrase en mots cliquables (la ponctuation reste en dehors)
function motsCliquables(es) {
  return es.split(/(\s+)/).map((morceau) => {
    if (/^\s+$/.test(morceau)) return morceau;
    const m = morceau.match(/^([¿¡«"—(]*)(.*?)([.,;:!?»")]*)$/u);
    if (!m || !m[2]) return esc(morceau);
    return `${esc(m[1])}<span class="mot" data-mot="${esc(m[2])}">${esc(m[2])}</span>${esc(m[3])}`;
  }).join('');
}
const motNet = (m) => NFC(m).toLowerCase().replace(/^[—-]+/, '');

// Cherche le sens d'un mot : d'abord le lexique du texte, puis le vocabulaire du site
function chercherMot(mot, g, phrase) {
  const m = motNet(mot);
  const cles = Object.keys(g || {});
  // une expression du lexique présente dans la phrase et contenant ce mot
  const expr = cles.filter((k) => k.toLowerCase().split(/\s+/).includes(m) && phrase.toLowerCase().includes(k.toLowerCase())).sort((a, b) => b.length - a.length)[0];
  if (expr) return { es: expr, fr: g[expr] };
  const v = VOCAB.find((w) => [w.es, w.es.replace(/^(el|la|los|las) /, '')].map((x) => x.toLowerCase()).includes(m));
  if (v) return { es: v.es, fr: v.fr, id: v.id };
  const verbe = VERBES.find((x) => x.inf === m) || VERBES.find((x) => TEMPS.some((t) => conjuguer(x, t.id).some((f) => f.split(' ').pop() === m || f === m)));
  if (verbe) return { es: verbe.inf, fr: verbe.fr + ' (verbe)', verbe: true };
  return null;
}

function lecteur(sorte, id) {
  const t = texteParId(sorte, id);
  if (!t) { location.hash = '#/lire'; return; }
  const app = $('#app');
  app.className = 'page etroite';
  let episode = '';
  if (sorte === 'feuilleton') {
    const s = saisonDe(t), n = s.episodes.indexOf(t);
    episode = `Saison ${s.num}, épisode ${n + 1} · ${s.titre}${s.difficile ? ' · mode difficile : traduction cachée au départ' : ''}`;
  }
  app.innerHTML = `<div class="fil"><a href="#/lire">← Lire</a></div>
    <h1>${t.em ? t.em + ' ' : ''}${esc(t.titre)}</h1><p class="sous">${episode}${esc(t.intro || t.rubrique || '')}</p>
    ${htmlTexte(t.phrases)}
    ${t.q && t.q.length ? `<div class="carte ocre espace"><h2>As-tu compris ?</h2>${htmlQuiz(t.q)}</div>` : ''}
    <div class="rangee espace" id="suiteLecture"></div>`;
  brancherTexte(t.phrases, t.g);
  if (sorte === 'feuilleton' && saisonDe(t).difficile) { $('#texte').classList.add('cache-trad'); $('#trad').classList.remove('actif'); }
  brancherQuiz(t.q, (bonnes, total) => {
    const premiere = !S.lus[t.id], xp = premiere ? 15 + bonnes * 5 : bonnes * 2;
    S.lus[t.id] = Math.max(S.lus[t.id] || 0, Math.round((bonnes / total) * 100)) || 1; save();
    gagner(xp);
    return `${bonnes} / ${total} · <b>+${xp} XP</b>`;
  });
  // Texte suivant
  let suivant = null;
  if (sorte === 'feuilleton') { const tous = FEUILLETON_SAISONS.flatMap((s) => s.episodes), n = tous.indexOf(t); if (tous[n + 1]) suivant = ['feuilleton', tous[n + 1]]; }
  if (sorte === 'histoire') { const n = HISTOIRES.indexOf(t); if (HISTOIRES[n + 1]) suivant = ['histoire', HISTOIRES[n + 1]]; }
  if (sorte === 'journal') { const n = JOURNAL.indexOf(t); if (JOURNAL[n + 1]) suivant = ['journal', JOURNAL[n + 1]]; }
  if (sorte === 'feuilleton' && typeof FEUILLETON_VIDEO !== 'undefined' && FEUILLETON_VIDEO[t.id]) {
    $('.outils-lecture').insertAdjacentHTML('afterbegin', `<a class="btn petit bleu" href="#/video/${t.id}">📺 Version vidéo</a>`);
  }
  $('#suiteLecture').innerHTML = (suivant ? `<a class="btn" href="#/lire/${suivant[0]}/${suivant[1].id}">Suivant : ${esc(suivant[1].titre)} →</a>` : '') + `<a class="btn leger" href="#/ecouter/dictee-texte/${sorte}/${t.id}">✍️ Dictée sur ce texte</a>`;
}

/* ---------- Un texte interactif, réutilisé par les histoires, le roman et l'article du jour ---------- */
function htmlTexte(phrases) {
  return `<div class="outils-lecture rangee">
      <button class="btn petit" id="toutEcouter">▶ Tout écouter</button>
      <button class="puce" id="lent">🐢 Lent</button>
      <button class="puce actif" id="trad">Traduction</button>
      <button class="puce" id="cacher">🎧 Cacher le texte</button>
    </div>
    <div class="carte texte cache-trad" id="texte">${phrases.map((p, n) => `<div class="phrase" data-i="${n}"><span class="es">${motsCliquables(p.es)}</span> ${boutonSon(p.es)}<span class="fr">${esc(p.fr)}</span></div>`).join('')}</div>`;
}
function brancherTexte(phrases, g = {}) {
  const texte = $('#texte');
  // Les traductions sont visibles par défaut ; on mémorise le choix
  if (S.reglages.tradCachee) $('#trad').classList.remove('actif'); else texte.classList.remove('cache-trad');
  // On souligne les mots expliqués dans le lexique (l'expression doit être dans la phrase)
  const lesMots = new Set(Object.keys(g).flatMap((k) => k.toLowerCase().split(/\s+/)));
  $$('.mot', texte).forEach((s) => {
    if (!lesMots.has(motNet(s.dataset.mot))) return;
    const ph = phrases[+s.closest('.phrase').dataset.i].es, info = chercherMot(s.dataset.mot, g, ph);
    if (info && g[info.es] && (motNet(s.dataset.mot).length > 2 || info.es.split(' ').length === 1)) s.classList.add('glose');
  });
  let lent = false, lecture = null;
  $('#lent').onclick = (e) => { lent = !lent; e.currentTarget.classList.toggle('actif', lent); };
  $('#trad').onclick = (e) => { const on = texte.classList.toggle('cache-trad'); e.currentTarget.classList.toggle('actif', !on); S.reglages.tradCachee = on; save(); };
  $('#cacher').onclick = (e) => { e.currentTarget.classList.toggle('actif', texte.classList.toggle('cache-texte')); };
  const surligner = (n) => $$('.phrase', texte).forEach((p) => p.classList.toggle('joue', +p.dataset.i === n));
  $('#toutEcouter').onclick = async (e) => {
    const b = e.currentTarget;
    if (lecture) { lecture.stop = true; lecture = null; b.textContent = '▶ Tout écouter'; if (audioEnCours) audioEnCours.pause(); surligner(-1); return; }
    const moi = lecture = { stop: false };
    b.textContent = '⏸ Arrêter';
    for (let n = 0; n < phrases.length && !moi.stop && texte.isConnected; n++) {
      surligner(n);
      $$('.phrase', texte)[n].scrollIntoView({ block: 'center', behavior: 'smooth' });
      await jouer(phrases[n].es, { lent, silencieux: true });
      if (!SONS[NFC(phrases[n].es)]) await new Promise((r) => setTimeout(r, 400 + phrases[n].es.length * 70));
      await new Promise((r) => setTimeout(r, 350));
    }
    if (lecture === moi) { lecture = null; b.textContent = '▶ Tout écouter'; surligner(-1); }
  };
  // Mot touché : petite bulle de traduction ; phrase touchée : on l'écoute
  texte.addEventListener('click', (e) => {
    const m = e.target.closest('.mot');
    if (m) { montrerLexique(m, chercherMot(m.dataset.mot, g, phrases[+m.closest('.phrase').dataset.i].es), m.dataset.mot); return; }
    const p = e.target.closest('.phrase');
    if (p && !e.target.closest('.son')) { surligner(+p.dataset.i); jouer(phrases[+p.dataset.i].es, { lent }); }
  });
}
// Questions de compréhension : les réponses sont mélangées, data-k garde l'index d'origine
function htmlQuiz(qs) {
  return `<div id="questions">${qs.map((q, n) => `<div class="question" style="margin-bottom:16px" data-q="${n}"><p><b>${esc(q.q)}</b></p><div class="choix">${melange(q.choix.map((c, k) => ({ c, k }))).map(({ c, k }) => `<button type="button" data-k="${k}">${esc(c)}</button>`).join('')}</div></div>`).join('')}</div><div id="finLecture"></div>`;
}
function brancherQuiz(qs, fin) {
  const zone = $('#questions');
  if (!zone || !qs) return;
  let repondues = 0, bonnes = 0;
  zone.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b || b.disabled) return;
    const bloc = b.closest('[data-q]'), q = qs[+bloc.dataset.q], ok = +b.dataset.k === q.ok;
    $$('button', bloc).forEach((x) => { x.disabled = true; if (+x.dataset.k === q.ok) x.classList.add('bon'); });
    if (!ok) b.classList.add('faux');
    repondues++; if (ok) bonnes++;
    if (repondues === qs.length) $('#finLecture').innerHTML = `<div class="retour ${bonnes === qs.length ? 'bon' : 'presque'}">${fin(bonnes, qs.length)}</div>`;
  });
}

function montrerLexique(cible, info, mot) {
  let l = $('#lexique');
  if (!l) {
    l = document.createElement('div'); l.id = 'lexique'; l.className = 'lexique'; document.body.appendChild(l);
    document.addEventListener('click', (e) => { if (!e.target.closest('#lexique') && !e.target.closest('.mot')) l.hidden = true; });
    // On ferme la bulle seulement si la page a vraiment défilé depuis son ouverture
    window.addEventListener('scroll', () => { if (Math.abs(window.scrollY - (+l.dataset.y || 0)) > 60) l.hidden = true; }, { passive: true });
  }
  l.dataset.y = window.scrollY;
  l.innerHTML = info
    ? `<b>${esc(info.es)}</b> ${boutonSon(info.es)}<br>${esc(info.fr)}${info.id ? ` <button class="etoile${S.etoiles.includes(info.id) ? ' on' : ''}" data-et="${esc(info.id)}" title="Ajouter à mes étoiles">⭐</button>` : ''}`
    : `<b>${esc(mot)}</b> ${boutonSon(mot)}<br><span style="opacity:.8">Pas dans le lexique : active la traduction pour voir le sens de la phrase.</span>`;
  l.hidden = false;
  const r = cible.getBoundingClientRect();
  const larg = Math.min(280, window.innerWidth - 24);
  l.style.left = Math.max(12, Math.min(window.innerWidth - larg - 12, r.left)) + 'px';
  l.style.top = (r.bottom + 8 + l.offsetHeight > window.innerHeight ? r.top - l.offsetHeight - 8 : r.bottom + 8) + 'px';
}

/* ---------- Écouter ---------- */
// Les phrases pour la dictée : les phrases du site et les phrases courtes des textes (sans dialogue)
function poolDictee() {
  const textes = [...HISTOIRES, ...FEUILLETON_SAISONS.flatMap((s) => s.episodes), ...JOURNAL].flatMap((t) => t.phrases)
    .filter((p) => !/[—«»]/.test(p.es) && p.es.split(' ').length <= 12);
  return [...PHRASES, ...textes];
}
function etapeDictee(p) {
  p = p || hasard(poolDictee());
  return { type: 'saisie', carteId: p.id, consigne: 'Dictée : écoute et écris', enonce: '🎧 Écoute la phrase (autant de fois que tu veux)', son: p.es, auto: true, attendus: [p.es], diff: true, placeholder: 'Ce que tu entends', apres: `<span class="es">${esc(p.es)}</span><br>${esc(p.fr)}` };
}
function etapeComprendre(p) {
  const autres = melange(PHRASES.filter((x) => x.es !== p.es)).slice(0, 3);
  return { type: 'qcm', carteId: p.id, consigne: 'Écoute : que veut dire cette phrase ?', enonce: '🎧', son: p.es, auto: true, choix: [p.fr, ...autres.map((x) => x.fr)], ok: p.fr, apres: `<span class="es">${esc(p.es)}</span> ${boutonSon(p.es)}` };
}

routes.ecouter = function (mode, sorte, id) {
  if (mode === 'dictee') return serieQuestions({ titre: 'Écouter', retour: '#/ecouter', etapes: melange(poolDictee()).slice(0, 10).map(etapeDictee), xpBon: 12 });
  if (mode === 'dictee-texte') {
    const t = texteParId(sorte, id);
    if (t) return serieQuestions({ titre: t.titre, retour: `#/lire/${sorte}/${id}`, etapes: t.phrases.filter((p) => !/[—]/.test(p.es)).map(etapeDictee), xpBon: 12 });
  }
  if (mode === 'comprendre') return serieQuestions({ titre: 'Écouter', retour: '#/ecouter', etapes: melange(PHRASES).slice(0, 10).map(etapeComprendre) });
  if (mode === 'variantes') return serieQuestions({ titre: 'Écouter', retour: '#/ecouter', etapes: melange(VOCAB.filter((w) => w.am)).slice(0, 10).map((w) => ({ type: 'qcm', consigne: 'Écoute ce mot d’Amérique latine. Que veut-il dire ?', enonce: `🎧 <span class="es">${esc(w.am)}</span>`, son: w.am, auto: true, choix: [w.fr, ...melange(VOCAB.filter((x) => x.am && x.fr !== w.fr)).slice(0, 3).map((x) => x.fr)], ok: w.fr, apres: `🇪🇸 En Espagne : <b>${esc(w.es)}</b> ${boutonSon(w.es)}` })) });
  $('#app').innerHTML = `<h1>Écouter</h1><p class="sous">Pour habituer l’oreille. Le bouton 🐢 répète plus lentement ; dans les dictées, les accents oubliés comptent comme « presque ».</p>
    <div class="grille">
      <a class="tuile bleu" href="#/nombres"><span class="em">🔢</span><div><h3>Les nombres en vrai</h3><p>Prix, heures, âges, dates, téléphones : écoute et écris en chiffres.</p></div></a>
      <a class="tuile terre" href="#/voix"><span class="em">🎙️</span><div><h3>Ma voix</h3><p>Enregistre-toi et compare avec le modèle.</p></div></a>
      <a class="tuile olive" href="#/ecouter/dictee"><span class="em">✍️</span><div><h3>Dictée</h3><p>10 phrases à écouter et à écrire. On te montre les mots à corriger.</p></div></a>
      <a class="tuile bleu" href="#/ecouter/comprendre"><span class="em">👂</span><div><h3>Compréhension</h3><p>Écoute une phrase et choisis ce qu’elle veut dire.</p></div></a>
      <a class="tuile" href="#/ecouter/variantes"><span class="em">🌎</span><div><h3>Mots d’Amérique latine</h3><p>Reconnaître celular, carro, jugo… à l’oreille.</p></div></a>
      <a class="tuile terre" href="#/video/f1"><span class="em">📺</span><div><h3>Le feuilleton en vidéo</h3><p>Un petit dessin animé en mosaïque, avec le son et les sous-titres.</p></div></a>
    </div>`;
};
