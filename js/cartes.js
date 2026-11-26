'use strict';
/* ============ Cartes à réviser (répétition espacée) et séance du jour ============
   Chaque carte connue a un état dans S.cartes[id] = { b: boîte 1-7, d: date du prochain passage, vu, ok, ko }.
   « Je savais » fait monter d'une boîte (le délai double à peu près), « Je ne savais pas » renvoie en boîte 1. */
const INTERVALLES = [0, 1, 2, 4, 8, 16, 35, 75];
const NOMS_BOITES = ['', 'demain', '2 j', '4 j', '8 j', '16 j', '35 j', 'acquis'];

let _cartes = null;
function toutesCartes() {
  if (_cartes) return _cartes;
  const mots = VOCAB.map((w) => ({ ...w, sorte: 'mot' }));
  const phrases = PHRASES.map((p) => ({ ...p, sorte: 'phrase' }));
  // Ordre d'apprentissage : les mots thème par thème, avec une phrase tous les trois mots
  _cartes = [];
  let ip = 0;
  mots.forEach((m, n) => { _cartes.push(m); if (n % 3 === 2 && ip < phrases.length) _cartes.push(phrases[ip++]); });
  while (ip < phrases.length) _cartes.push(phrases[ip++]);
  // Les expressions du jour, à la fin (on les ajoute surtout depuis la page « L'expression du jour »)
  EXPRESSIONS.forEach((e) => _cartes.push({ ...e, fr: e.sens, n: 'Mot à mot : ' + e.mot, th: 'exprjour', sorte: 'expr' }));
  return _cartes;
}
const carteParId = (id) => toutesCartes().find((c) => c.id === id);
const cartesDues = () => toutesCartes().filter((c) => S.cartes[c.id] && S.cartes[c.id].d <= auj()).sort((a, b) => S.cartes[a.id].d.localeCompare(S.cartes[b.id].d));
const nouvellesCartes = (n, filtre = () => true) => toutesCartes().filter((c) => !S.cartes[c.id] && filtre(c)).slice(0, n);
const THEME_EXPR = { id: 'exprjour', nom: 'Expressions du jour', em: '💬' };
const nomTheme = (th) => (THEMES.find((t) => t.id === th) || THEMES_PHRASES.find((t) => t.id === th) || (th === 'exprjour' && THEME_EXPR) || { nom: th }).nom;

function noter(id, note) {
  const st = S.cartes[id] || { b: 0, vu: 0, ok: 0, ko: 0 };
  st.vu++;
  if (note === 0) { st.b = 1; st.ko++; st.d = plusJours(1); }
  else if (note === 1) { st.b = Math.max(1, st.b); st.d = plusJours(Math.max(1, Math.round(INTERVALLES[st.b] / 2))); }
  else { st.b = Math.min(7, st.b + 1); st.ok++; st.d = plusJours(INTERVALLES[st.b]); }
  S.cartes[id] = st; save();
}
function decouvrir(id, dejaSu) {
  S.cartes[id] = dejaSu ? { b: 4, vu: 1, ok: 1, ko: 0, d: plusJours(8) } : { b: 1, vu: 1, ok: 0, ko: 0, d: plusJours(1) };
  save();
}
function basculeEtoile(id) {
  const i = S.etoiles.indexOf(id);
  if (i >= 0) S.etoiles.splice(i, 1); else S.etoiles.push(id);
  save();
  return i < 0;
}

// Le dos d'une carte : tout ce qu'on sait du mot ou de la phrase
function versoCarte(c) {
  return `<div class="es grand">${esc(c.es)}</div><div class="rangee centre" style="margin:8px 0">${boutonSon(c.es)}${boutonSon(c.es, { lent: true })}</div>
    <div style="font-size:1.15rem">${esc(c.fr)}</div>
    ${c.am ? `<div class="am">🌎 En Amérique latine : <b>${esc(c.am)}</b> ${boutonSon(c.am, { am: true })}</div>` : ''}
    ${c.x ? `<div class="note" style="text-align:left">${esc(c.x)} ${boutonSon(c.x)}<br>${esc(c.xf)}</div>` : ''}
    ${c.n ? `<div class="note" style="text-align:left">${esc(c.n)}</div>` : ''}`;
}

/* Carte à retourner : e.carte, e.sens ('es' = on voit l'espagnol, 'fr' = on doit le retrouver) */
RENDUS.carte = function (e, zone, fini) {
  const c = e.carte, sens = e.sens || (Math.random() < 0.6 ? 'es' : 'fr');
  const recto = sens === 'es'
    ? `<div class="consigne">Que veut dire…</div><div class="es grand">${esc(c.es)}</div><div class="rangee centre espace">${boutonSon(c.es)}</div><div class="indice">Clique ou appuie sur Espace pour retourner</div>`
    : `<div class="consigne">Comment dit-on en espagnol…</div><div class="grand" style="font-family:var(--titre)">${esc(c.fr)}</div><div class="indice">${c.sorte === 'phrase' ? 'Dis la phrase à voix haute, puis retourne' : 'Dis-le à voix haute, puis retourne'}</div>`;
  const st = S.cartes[c.id];
  zone.innerHTML = `<div class="flip" id="flip"><div class="flip-in"><div class="face recto">${recto}</div><div class="face verso">${versoCarte(c)}</div></div></div>
    <div class="notes3" id="notes" hidden>
      <button class="n0" data-note="0">Je ne savais pas<small>revoir demain</small></button>
      <button class="n1" data-note="1">J’ai hésité<small>bientôt</small></button>
      <button class="n2" data-note="2">Je savais<small>${st ? 'dans ' + INTERVALLES[Math.min(7, st.b + 1)] + ' j' : 'plus tard'}</small></button>
    </div>
    <p class="vide" style="padding:10px">${esc(nomTheme(c.th))}${e.entrainement ? ' · encore une fois, pour t’entraîner' : ''} · <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> pour répondre</p>`;
  if (sens === 'es') jouer(c.es, { silencieux: true });
  const flip = $('#flip', zone), notes = $('#notes', zone);
  // La carte s'agrandit si son contenu est long
  const ajuster = () => { const h = Math.max(...$$('.face', zone).map((f) => f.scrollHeight)); $('.flip-in', zone).style.minHeight = Math.max(270, h) + 'px'; };
  ajuster();
  const retourner = () => {
    if (flip.classList.contains('retournee')) return;
    flip.classList.add('retournee'); notes.hidden = false;
    if (sens === 'fr') jouer(c.es, { silencieux: true });
  };
  flip.addEventListener('click', retourner);
  let fait = false;
  const repondre = (note) => {
    if (fait) return; fait = true;
    document.removeEventListener('keydown', clavier);
    if (!e.entrainement) noter(c.id, note);
    fini(note > 0, e.entrainement ? 1 : [1, 3, 5][note], note);
  };
  notes.addEventListener('click', (ev) => { const b = ev.target.closest('[data-note]'); if (b) repondre(+b.dataset.note); });
  const clavier = (ev) => {
    if (!flip.isConnected) { document.removeEventListener('keydown', clavier); return; }
    if (ev.target.closest && ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); retourner(); }
    else if (flip.classList.contains('retournee') && ['1', '2', '3'].includes(ev.key)) repondre(+ev.key - 1);
  };
  document.addEventListener('keydown', clavier);
};

/* Nouveau mot : on le présente en entier */
RENDUS.decouverte = function (e, zone, fini) {
  const c = e.carte;
  zone.innerHTML = `<div class="carte accent question" style="text-align:center"><div class="consigne">✨ ${{ phrase: 'Nouvelle phrase', expr: 'Nouvelle expression' }[c.sorte] || 'Nouveau mot'} · ${esc(nomTheme(c.th))}</div>
    <div style="margin:14px 0">${versoCarte(c)}</div>
    <div class="rangee centre espace"><button class="btn" data-a="0">Je l’apprends</button><button class="btn leger" data-a="1">Je le savais déjà</button></div></div>`;
  jouer(c.es, { silencieux: true });
  zone.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-a]');
    if (!b) return;
    decouvrir(c.id, b.dataset.a === '1');
    fini(true, 2);
  });
};

// Une liste de cartes à réviser, en remettant une fois à la fin celles qu'on ne savait pas
function reviser(cartes, titre, retour) {
  if (!cartes.length) {
    $('#app').innerHTML = `<div class="carte vide"><div style="font-size:3rem">🌞</div><h2>Rien à revoir pour l’instant</h2><p>Reviens demain, ou apprends de nouvelles cartes.</p>
      <div class="rangee centre"><a class="btn" href="#/cartes/apprendre">Apprendre 10 cartes</a><a class="btn leger" href="#/cartes">Toutes les cartes</a></div></div>`;
    return;
  }
  const etapes = cartes.map((c) => ({ type: 'carte', carte: c }));
  const res = { bons: 0, total: 0, xp: 0 };
  const app = $('#app'); app.className = 'page etroite';
  let i = 0;
  const suivante = () => {
    if (i >= etapes.length) { bilanSerie(res, retour); return; }
    const e = etapes[i];
    app.innerHTML = `<div class="fil"><a href="${retour}">← ${esc(titre)}</a> · ${i + 1} / ${etapes.length}</div><div class="progression"><i style="width:${(i / etapes.length) * 100}%"></i></div><div id="etape"></div>`;
    RENDUS.carte(e, $('#etape'), (ok, xp, note) => {
      if (!e.entrainement) { res.total++; if (ok) res.bons++; if (typeof noterResultat === 'function') noterResultat(e, note === 2 ? true : note === 0 ? false : null); }
      res.xp += xp; gagner(xp);
      if (note === 0 && !e.entrainement) etapes.push({ ...e, entrainement: true });
      i++; suivante();
    });
  };
  suivante();
}

function apprendre(cartes, titre, retour) {
  if (!cartes.length) { toast('Tu as déjà vu toutes ces cartes 🎉'); location.hash = retour; return; }
  const etapes = [];
  cartes.forEach((c) => etapes.push({ type: 'decouverte', carte: c }));
  melange(cartes).forEach((c) => etapes.push(questionSens(c)));
  serieQuestions({ titre, retour, etapes, xpBon: 6 });
}

// QCM « que veut dire ce mot ? » avec des leurres du même genre
function questionSens(c, inverse) {
  const memes = toutesCartes().filter((x) => x.sorte === c.sorte && x.id !== c.id && x.fr !== c.fr);
  const proches = memes.filter((x) => x.th === c.th);
  const leurres = melange(proches.length >= 3 ? proches : memes).slice(0, 3);
  if (inverse) return { type: 'qcm', consigne: 'Comment dit-on en espagnol ?', enonce: `<span style="font-family:var(--titre)">${esc(c.fr)}</span>`, choix: [c.es, ...leurres.map((x) => x.es)], ok: c.es, sonApres: c.es, carteId: c.id };
  return { type: 'qcm', consigne: 'Que veut dire…', enonce: `<span class="es">${esc(c.es)}</span>`, son: c.es, auto: true, choix: [c.fr, ...leurres.map((x) => x.fr)], ok: c.fr, carteId: c.id };
}

/* ---------- Page Cartes ---------- */
routes.cartes = function (mode, arg) {
  if (mode === 'revoir') return reviser(cartesDues().slice(0, 40), 'Cartes', '#/cartes');
  if (mode === 'apprendre') return apprendre(nouvellesCartes(10), 'Cartes', '#/cartes');
  if (mode === 'etoiles') return reviser(melange(S.etoiles.map(carteParId).filter(Boolean)).slice(0, 30), 'Mes étoiles', '#/cartes');
  if (mode === 'theme' && arg) return pageTheme(arg);
  if (mode === 'reviser-theme' && arg) {
    const cs = toutesCartes().filter((c) => c.th === arg);
    const vus = cs.filter((c) => S.cartes[c.id]);
    return vus.length ? reviser(melange(vus).slice(0, 25), nomTheme(arg), '#/cartes/theme/' + arg) : apprendre(nouvellesCartes(10, (c) => c.th === arg), nomTheme(arg), '#/cartes/theme/' + arg);
  }
  if (mode === 'apprendre-theme' && arg) return apprendre(nouvellesCartes(10, (c) => c.th === arg), nomTheme(arg), '#/cartes/theme/' + arg);

  const tout = toutesCartes(), vus = tout.filter((c) => S.cartes[c.id]), acquis = vus.filter((c) => S.cartes[c.id].b >= 5);
  const dues = cartesDues().length;
  const tuile = (t, sorte) => {
    const cs = tout.filter((c) => c.th === t.id && c.sorte === sorte), v = cs.filter((c) => S.cartes[c.id]).length;
    return `<a class="tuile${sorte === 'phrase' ? ' bleu' : ''}" href="#/cartes/theme/${t.id}"><span class="em">${t.em}</span><div><h3>${esc(t.nom)}</h3><p>${v} / ${cs.length} vu${v > 1 ? 's' : ''}</p>
      <div class="progression" style="margin:6px 0 0"><i style="width:${cs.length ? (v / cs.length) * 100 : 0}%"></i></div></div></a>`;
  };
  $('#app').innerHTML = `<h1>Mes cartes</h1><p class="sous">${tout.length} cartes : ${VOCAB.length} mots, ${PHRASES.length} phrases et ${EXPRESSIONS.length} expressions. Les cartes reviennent juste avant que tu les oublies.</p>
    <div class="stats"><div class="stat"><b>${dues}</b><span>à revoir aujourd’hui</span></div><div class="stat"><b>${vus.length}</b><span>déjà vues</span></div><div class="stat"><b>${acquis.length}</b><span>bien ancrées</span></div><div class="stat"><b>${S.etoiles.length}</b><span>⭐ mes étoiles</span></div></div>
    <div class="rangee"><a class="btn" href="#/cartes/revoir">${dues ? `Réviser (${dues})` : 'Rien à revoir'}</a><a class="btn bleu" href="#/cartes/apprendre">Apprendre 10 nouvelles</a>${S.etoiles.length ? '<a class="btn leger" href="#/cartes/etoiles">⭐ Revoir mes étoiles</a>' : ''}</div>
    <div class="grille espace"><a class="tuile olive" href="#/familles"><span class="em">🌳</span><div><h3>Familles de mots</h3><p>viajar, el viaje, el viajero… Reconnaître le radical pour deviner le sens.</p></div></a><a class="tuile" href="#/resistent"><span class="em">🧱</span><div><h3>Ce qui résiste</h3><p>Les mots que tu rates souvent.</p></div></a></div>
    <h2 class="groupe-titre">Mots</h2><div class="grille">${THEMES.map((t) => tuile(t, 'mot')).join('')}</div>
    <h2 class="groupe-titre">Phrases</h2><div class="grille">${THEMES_PHRASES.map((t) => tuile(t, 'phrase')).join('')}</div>
    <h2 class="groupe-titre">Expressions</h2><div class="grille">${tuile(THEME_EXPR, 'expr')}</div>`;
};

function pageTheme(th) {
  const cs = toutesCartes().filter((c) => c.th === th);
  const t = THEMES.find((x) => x.id === th) || THEMES_PHRASES.find((x) => x.id === th) || (th === 'exprjour' && THEME_EXPR);
  if (!t) { location.hash = '#/cartes'; return; }
  const niv = (c) => { const st = S.cartes[c.id]; return st ? `<span class="niveau-carte" title="Prochain passage : ${st.d}">${st.b >= 7 ? '✓ acquis' : 'boîte ' + st.b}</span>` : ''; };
  $('#app').innerHTML = `<div class="fil"><a href="#/cartes">← Mes cartes</a></div><h1>${t.em} ${esc(t.nom)}</h1>
    <div class="rangee"><a class="btn" href="#/cartes/apprendre-theme/${th}">Apprendre les nouvelles</a><a class="btn leger" href="#/cartes/reviser-theme/${th}">Réviser ce thème</a></div>
    <div class="carte espace"><ul class="liste-mots">${cs.map((c) => `<li>${boutonSon(c.es)}<div><span class="es">${esc(c.es)}</span>${c.am ? ` <span class="am">🌎 ${esc(c.am)}</span>` : ''}<div class="fr">${esc(c.fr)}</div>${c.n ? `<div class="note">${esc(c.n)}</div>` : ''}</div>${niv(c)}<button class="etoile${S.etoiles.includes(c.id) ? ' on' : ''}" data-et="${esc(c.id)}" title="Ajouter à mes étoiles">⭐</button></li>`).join('')}</ul></div>`;
}
// Les étoiles, partout dans le site (un seul écouteur pour toutes les pages)
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-et]');
  if (b) b.classList.toggle('on', basculeEtoile(b.dataset.et));
});

/* ---------- Séance du jour ---------- */
routes.seance = function (etat) {
  const j = auj();
  if (etat !== 'go') {
    const dues = cartesDues().length;
    $('#app').innerHTML = `<div class="page etroite" style="padding:0"><h1>🌅 Séance du jour</h1>
      <p class="sous">Environ 10 minutes, dans cet ordre :</p>
      <div class="carte accent"><ul class="taches">
        <li><a><span class="coche">🃏</span><span><b>Révisions</b><small>${Math.min(15, dues)} carte${dues > 1 ? 's' : ''} qui t’attendent</small></span></a></li>
        <li><a><span class="coche">✨</span><span><b>5 nouvelles cartes</b><small>présentées puis vérifiées</small></span></a></li>
        <li><a><span class="coche">📐</span><span><b>3 questions de grammaire</b><small>passé, subjonctif, ser/estar, por/para…</small></span></a></li>
        <li><a><span class="coche">🔤</span><span><b>2 verbes à conjuguer</b><small>surtout aux temps du passé et au subjonctif</small></span></a></li>
        <li><a><span class="coche">🎧</span><span><b>1 dictée</b><small>écoute et écris</small></span></a></li>
      </ul></div>
      ${S.seance === j ? '<p class="note">Tu as déjà fait ta séance aujourd’hui. Tu peux en refaire une, pour le plaisir !</p>' : ''}
      <div class="rangee espace"><a class="btn" href="#/seance/go">C’est parti</a></div></div>`;
    return;
  }
  const etapes = [];
  cartesDues().slice(0, 15).forEach((c) => etapes.push({ type: 'carte', carte: c }));
  const neuves = nouvellesCartes(5);
  neuves.forEach((c) => etapes.push({ type: 'decouverte', carte: c }));
  melange(neuves).forEach((c, n) => etapes.push(questionSens(c, n % 2 === 1)));
  exosPourSeance(3).forEach((x) => etapes.push(x));
  etapes.push(etapeConj(), etapeConj());
  etapes.push(etapeDictee());
  serieQuestions({
    titre: 'Séance du jour', retour: '#/', etapes,
    fin: (res) => {
      const premiere = S.seance !== j;
      S.seance = j; save();
      if (premiere) { gagner(20); res.xp += 20; bonusPesetas(5); }
      bilanSerie(res, '#/', premiere ? '<p>🌅 Séance du jour terminée : <b>+20 XP</b> et <b>+5 ₧</b> de bonus pour ton patio.</p>' : '');
    },
  });
};
