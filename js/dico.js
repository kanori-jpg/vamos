'use strict';
/* ============ Dictionnaire (#/dictionnaire) et expression du jour (#/expressions) ============ */

/* ---------- Le dictionnaire : tout l'espagnol du site, de A à Z ---------- */
const DICO_CATS = [['mot', '📗', 'Mots'], ['expr', '💬', 'Expressions'], ['phrase', '📝', 'Phrases'], ['verbe', '🔤', 'Verbes']];
const triEs = new Intl.Collator('es', { sensitivity: 'base' });
const triFr = new Intl.Collator('fr', { sensitivity: 'base' });
// Clé de tri : sans article, sans ¿¡ ni guillemets
const cleEs = (es) => es.toLowerCase().replace(/^[¿¡«"—\s]+/, '').replace(/^(el|la|los|las|un|una) /, '');
const cleFr = (fr) => fr.toLowerCase().replace(/^[«"\s]+/, '').replace(/^((le|la|les|un|une|des|du|de la)\s+|l[’'])/, '');
const sansAcc = (s) => sansAccents(s.replace(/ñ/g, '\u0001')).replace(/\u0001/g, 'ñ').toLowerCase();
let dicoEtat = { cat: 'mot', tri: 'es', q: '' };

let _dico = null;
function entreesDico() {
  if (_dico) return _dico;
  const L = [];
  VOCAB.forEach((w) => L.push({ es: w.es, fr: w.fr, am: w.am, n: w.n, x: w.x, xf: w.xf, id: w.id, cat: w.th === 'expressions' ? 'expr' : 'mot', src: nomTheme(w.th) }));
  EXPRESSIONS.forEach((e) => L.push({ es: e.es, fr: e.sens, n: 'Mot à mot : ' + e.mot, x: e.x, xf: e.xf, id: e.id, cat: 'expr', src: 'Expression du jour' }));
  PHRASES.forEach((p) => L.push({ es: p.es, fr: p.fr, am: p.am, n: p.n, id: p.id, cat: 'phrase', src: nomTheme(p.th) }));
  PATIO_OBJETS.forEach((o) => L.push({ es: o.es, fr: o.fr, cat: 'mot', src: 'Mi patio' }));
  VERBES.forEach((v) => L.push({ es: v.inf, fr: v.fr, cat: 'verbe', verbe: true, src: irregularites(v).length ? 'irrégulier' : 'régulier' }));
  // Les petits lexiques des textes : histoires, feuilleton, journal, roman, articles
  const textes = [
    ...HISTOIRES.map((t) => [t, 'Histoire : ' + t.titre]), ...FEUILLETON_SAISONS.flatMap((s) => s.episodes).map((t) => [t, 'Feuilleton : ' + t.titre]),
    ...JOURNAL.map((t) => [t, 'Journal : ' + t.titre]), ...ROMANS.flatMap((r) => r.chapitres.map((c) => [c, `Roman, ch. ${c.num}`])),
    ...PRESSE.map((a) => [a, 'Article du jour']),
  ];
  textes.forEach(([t, src]) => Object.entries(t.g || {}).forEach(([es, fr]) => L.push({ es, fr, cat: 'mot', src, lexique: true })));
  // Un mot présent plusieurs fois : on garde la première fiche (le vocabulaire passe avant les lexiques)
  const vus = new Set();
  _dico = L.filter((e) => { const k = e.cat + '|' + sansAcc(cleEs(e.es)); if (vus.has(k)) return false; vus.add(k); return true; });
  return _dico;
}

// « fui » → forme de ir / ser ; « he comido » → forme de comer
let _formes = null;
function formesConjuguees() {
  if (_formes) return _formes;
  _formes = new Map();
  VERBES.forEach((v) => TEMPS.forEach((t) => conjuguer(v, t.id).forEach((f, p) => {
    if (f === '—') return;
    const k = sansAcc(f);
    if (!_formes.has(k)) _formes.set(k, []);
    _formes.get(k).push({ inf: v.inf, t, p });
  })));
  return _formes;
}

routes.dictionnaire = function (cat) {
  if (cat && DICO_CATS.some(([c]) => c === cat)) dicoEtat.cat = cat;
  const app = $('#app');
  app.innerHTML = `<h1>📚 Diccionario</h1><p class="sous">Tout l’espagnol du site : le vocabulaire, les expressions, les phrases, les verbes et les mots expliqués dans les textes. Cherche en espagnol ou en français, avec ou sans accents.</p>
    <div class="carte dico-recherche"><input class="champ" id="dicoQ" type="search" placeholder="🔍 Chercher : casa, maison, fui…" value="${esc(dicoEtat.q)}" autocomplete="off" spellcheck="false">
      <div class="puces" id="dicoCats" style="margin-bottom:6px"></div>
      <div class="rangee" style="gap:6px"><span class="sous" style="margin:0">Trier :</span><button class="puce" data-tri="es">Espagnol A → Z</button><button class="puce" data-tri="fr">Français A → Z</button></div></div>
    <div class="lettres" id="dicoLettres"></div>
    <div id="dicoRes"></div>`;
  const dessiner = () => {
    const q = sansAcc(dicoEtat.q.trim());
    const toutes = entreesDico();
    const correspond = (e) => !q || sansAcc(e.es).includes(q) || sansAcc(e.fr).includes(q);
    // Rien dans l'onglet ouvert, mais des résultats ailleurs : on y va
    if (q && !toutes.some((e) => e.cat === dicoEtat.cat && correspond(e))) {
      const autre = DICO_CATS.find(([c]) => toutes.some((e) => e.cat === c && correspond(e)));
      if (autre) dicoEtat.cat = autre[0];
    }
    $('#dicoCats').innerHTML = DICO_CATS.map(([c, em, nom]) => `<button class="puce${dicoEtat.cat === c ? ' actif' : ''}" data-cat="${c}">${em} ${nom} <small>${toutes.filter((e) => e.cat === c && correspond(e)).length}</small></button>`).join('');
    $$('[data-tri]').forEach((b) => b.classList.toggle('actif', b.dataset.tri === dicoEtat.tri));
    let liste = toutes.filter((e) => e.cat === dicoEtat.cat && correspond(e));
    const parFr = dicoEtat.tri === 'fr';
    liste.sort((a, b) => parFr ? triFr.compare(cleFr(a.fr), cleFr(b.fr)) : triEs.compare(cleEs(a.es), cleEs(b.es)));
    // Une forme conjuguée tapée dans la recherche
    let forme = '';
    const fs = q && formesConjuguees().get(q);
    if (fs) {
      const parVerbe = {};
      fs.forEach((x) => { (parVerbe[x.inf] = parVerbe[x.inf] || []).push(`${x.t.fr} (${PERS_COURT[x.p]})`); });
      forme = `<div class="carte ocre"><b>« ${esc(dicoEtat.q.trim())} »</b> est une forme conjuguée de : ${Object.entries(parVerbe).map(([inf, l]) => `<a href="#/conjugaison/${encodeURIComponent(inf)}" class="es">${esc(inf)}</a> <small class="sous">(${esc(VERBE[inf].fr)} · ${esc([...new Set(l)].slice(0, 3).join(', '))}${l.length > 3 ? '…' : ''})</small>`).join(' ; ')}</div>`;
    }
    const initiale = (e) => { const c = (parFr ? cleFr(e.fr) : sansAcc(cleEs(e.es)))[0] || '#'; return /[a-zñ]/.test(c) ? (parFr ? sansAccents(c) : c).toUpperCase() : '#'; };
    const lettres = [...new Set(liste.map(initiale))];
    $('#dicoLettres').innerHTML = q ? '' : lettres.map((l) => `<a href="#" data-l="${l}">${l}</a>`).join('');
    let derniere = '';
    $('#dicoRes').innerHTML = forme + (liste.length ? `<ul class="liste-mots carte">${liste.map((e) => {
      const l = initiale(e), ancre = !q && l !== derniere ? ` id="lettre-${l}"` : ''; derniere = l;
      return `<li${ancre}>${boutonSon(e.es)}<div><span class="es">${esc(e.es)}</span>${e.am ? ` <span class="am">🌎 ${esc(e.am)}</span>` : ''}<div class="fr">${esc(e.fr)}</div>${e.n ? `<div class="note">${esc(e.n)}</div>` : ''}${e.x ? `<div class="note">${esc(e.x)} ${boutonSon(e.x)}<br>${esc(e.xf)}</div>` : ''}<small class="sous">${esc(e.src)}</small></div>${e.verbe ? `<a class="btn petit leger" href="#/conjugaison/${encodeURIComponent(e.es)}">Conjuguer</a>` : e.id ? `<button class="etoile${S.etoiles.includes(e.id) ? ' on' : ''}" data-et="${esc(e.id)}" title="Ajouter à mes étoiles">⭐</button>` : ''}</li>`;
    }).join('')}</ul>` : `<p class="vide">Rien trouvé${q ? ` pour « ${esc(dicoEtat.q)} »` : ''} dans cet onglet.${q ? ' Regarde les autres onglets : le nombre de résultats est indiqué à côté de chaque nom.' : ''}</p>`);
  };
  dessiner();
  let minuteur;
  $('#dicoQ').addEventListener('input', (e) => { dicoEtat.q = e.target.value; clearTimeout(minuteur); minuteur = setTimeout(dessiner, 150); });
  app.onclick = (e) => {
    const c = e.target.closest('[data-cat]'), t = e.target.closest('[data-tri]'), l = e.target.closest('[data-l]');
    if (c) { dicoEtat.cat = c.dataset.cat; dessiner(); }
    if (t) { dicoEtat.tri = t.dataset.tri; dessiner(); }
    if (l) { e.preventDefault(); const cible = document.getElementById('lettre-' + l.dataset.l); if (cible) window.scrollTo({ top: cible.getBoundingClientRect().top + window.scrollY - 140, behavior: 'smooth' }); }
  };
};

/* ---------- L'expression du jour ---------- */
// Une expression par jour, dans l'ordre de la liste (le 26 novembre 2026 montre la première)
function exprIndex(d = new Date()) {
  const jour = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(2026, 10, 26)) / 864e5);
  return ((jour % EXPRESSIONS.length) + EXPRESSIONS.length) % EXPRESSIONS.length;
}
const exprDuJour = () => EXPRESSIONS[exprIndex()];
const PAYS_EXPR = { ES: '🇪🇸 surtout en Espagne', MX: '🇲🇽 surtout au Mexique', AR: '🇦🇷 surtout en Argentine', CO: '🇨🇴 surtout en Colombie et au Venezuela', '': '🌍 partout' };

routes.expressions = function (mode) {
  S.exprVues = Array.isArray(S.exprVues) ? S.exprVues : [];
  // Les expressions déjà parues (depuis le premier jour), la plus récente d'abord
  const jour = Math.max(0, Math.round((new Date(auj() + 'T12:00') - new Date(2026, 10, 26, 12)) / 864e5));
  const parues = [...Array(Math.min(jour + 1, EXPRESSIONS.length))].map((_, k) => EXPRESSIONS[(exprIndex() - k + EXPRESSIONS.length * 2) % EXPRESSIONS.length]);
  if (mode === 'quiz') {
    const pool = parues.length >= 4 ? parues : EXPRESSIONS.slice(0, 8);
    return serieQuestions({
      titre: 'L’expression du jour', retour: '#/expressions',
      etapes: melange(pool).slice(0, 6).map((e) => ({ type: 'qcm', consigne: 'Que veut dire cette expression ?', enonce: `<span class="es">${esc(e.es)}</span>`, son: e.es, choix: [e.sens, ...melange(EXPRESSIONS.filter((x) => x !== e)).slice(0, 3).map((x) => x.sens)], ok: e.sens, apres: `Mot à mot : ${esc(e.mot)}` })),
    });
  }
  const e = exprDuJour();
  if (!S.exprVues.includes(e.id)) { S.exprVues.push(e.id); gagner(5); save(); }
  const dansCartes = (x) => !!S.cartes[x.id];
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<h1>💬 L’expression du jour</h1>
    <div class="carte accent expr-jour">
      <p class="consigne">${PAYS_EXPR[e.pays] || ''}</p>
      <h2 class="es" style="font-size:2rem;margin:.2em 0">${esc(e.es)} ${boutonSon(e.es)} ${boutonSon(e.es, { lent: true })}</h2>
      <p><span class="etiquette">Mot à mot</span> ${esc(e.mot)}</p>
      <p><span class="etiquette vrai">Vrai sens</span> <b>${esc(e.sens)}</b></p>
      <div class="note"><span class="es" style="font-family:var(--texte)">${esc(e.x)}</span> ${boutonSon(e.x)}<br>${esc(e.xf)}</div>
      <div class="rangee espace"><button class="btn" id="apprendreExpr"${dansCartes(e) ? ' disabled' : ''}>${dansCartes(e) ? '✓ Dans mes cartes' : '➕ L’ajouter à mes cartes'}</button><a class="btn leger" href="#/expressions/quiz">🎯 Devine le sens</a></div>
    </div>
    ${parues.length > 1 ? `<h2 class="groupe-titre">Les jours précédents</h2><ul class="liste-mots carte">${parues.slice(1).map((x) => `<li>${boutonSon(x.es)}<div><span class="es">${esc(x.es)}</span><div class="fr">${esc(x.sens)}</div><small class="sous">Mot à mot : ${esc(x.mot)}</small></div>${dansCartes(x) ? '<span class="niveau-carte">✓ carte</span>' : `<button class="btn petit leger" data-ajout="${esc(x.id)}">➕</button>`}</li>`).join('')}</ul>` : ''}
    <p class="sous espace">Une nouvelle expression chaque jour (${EXPRESSIONS.length} en tout). Elles sont toutes dans le <a href="#/dictionnaire/expr">dictionnaire</a>.</p>`;
  jouer(e.es, { silencieux: true });
  const ajouter = (id, b) => { decouvrir(id, false); toast('➕ Ajoutée à tes cartes : elle reviendra demain'); if (b) { b.outerHTML = '<span class="niveau-carte">✓ carte</span>'; } };
  $('#apprendreExpr').onclick = (ev) => { ajouter(e.id); ev.currentTarget.disabled = true; ev.currentTarget.textContent = '✓ Dans mes cartes'; };
  $('#app').onclick = (ev) => { const b = ev.target.closest('[data-ajout]'); if (b) ajouter(b.dataset.ajout, b); };
};
