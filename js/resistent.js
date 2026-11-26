'use strict';
/* ============ Les mots qui résistent et tes points faibles (#/resistent) ============
   Chaque réponse des séries est notée (noterResultat, appelé par serieQuestions et les révisions) :
   - S.rates[carteId] = { n, d } : une erreur fait +1, une réussite −1. Un mot « résiste » à partir de 2 erreurs ;
   - S.gramRates[leçon] : erreurs récentes dans les exercices d'une leçon ;
   - S.conjRates['verbe|temps'] : erreurs récentes sur une forme de verbe. */
const SEUIL_RESISTE = 2;

function noterResultat(e, ok) {
  if (ok === null || ok === undefined || !e || e.type === 'decouverte') return;
  const id = e.carteId || (e.carte && e.carte.id);
  const compteur = (table, k) => {
    S[table] = S[table] || {};
    const t = S[table];
    if (!ok) t[k] = { n: Math.min(((t[k] && t[k].n) || 0) + 1, 9), d: auj() };
    else if (t[k]) { t[k].n--; if (t[k].n <= 0) delete t[k]; }
  };
  if (id && !e.entrainement) {
    const avant = (S.rates || {})[id] && S.rates[id].n >= SEUIL_RESISTE;
    compteur('rates', id);
    if (avant && !((S.rates || {})[id] && S.rates[id].n >= SEUIL_RESISTE)) { S.vaincus = (S.vaincus || 0) + 1; toast('💪 Un mot qui résistait est vaincu !'); }
  }
  if (e.lecon) compteur('gramRates', e.lecon);
  if (e.conj) compteur('conjRates', e.conj);
  save();
}

const motsResistants = () => Object.entries(S.rates || {}).filter(([id, r]) => r.n >= SEUIL_RESISTE && carteParId(id)).sort((a, b) => b[1].n - a[1].n).map(([id, r]) => ({ c: carteParId(id), n: r.n }));
const leconsFaibles = () => Object.entries(S.gramRates || {}).filter(([id]) => LECONS.some((l) => l.id === id)).sort((a, b) => b[1].n - a[1].n).map(([id, r]) => ({ l: LECONS.find((x) => x.id === id), n: r.n }));
const formesFaibles = () => Object.entries(S.conjRates || {}).filter(([k]) => VERBE[k.split('|')[0]]).sort((a, b) => b[1].n - a[1].n).map(([k, r]) => { const [inf, t] = k.split('|'); return { inf, t: TEMPS.find((x) => x.id === t), n: r.n }; });

// Une phrase du site qui emploie le mot (sans l'article), pour le voir en contexte
let _corpus = null;
function exempleDe(c) {
  if (c.x) return { es: c.x, fr: c.xf };
  if (c.sorte !== 'mot') return null;
  if (!_corpus) _corpus = [...PHRASES, ...HISTOIRES.flatMap((t) => t.phrases), ...FEUILLETON_SAISONS.flatMap((s) => s.episodes).flatMap((t) => t.phrases), ...JOURNAL.flatMap((t) => t.phrases), ...ROMANS.flatMap((r) => r.chapitres.flatMap((ch) => ch.phrases))];
  const cle = sansAcc(c.es.replace(/^(el|la|los|las) /, '').split(' ')[0]);
  if (cle.length < 3) return null;
  const re = new RegExp('(^|[^\\p{L}])' + cle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\p{L}]{0,3}($|[^\\p{L}])', 'u');
  return _corpus.find((p) => re.test(sansAcc(p.es))) || null;
}

routes.resistent = function (mode) {
  const mots = motsResistants(), lecons = leconsFaibles(), formes = formesFaibles();
  if (mode === 'mots') {
    if (!mots.length) { location.hash = '#/resistent'; return; }
    const etapes = [];
    mots.slice(0, 10).forEach(({ c }, k) => {
      etapes.push(questionSens(c, k % 2 === 1));
      etapes.push(c.sorte === 'mot' ? etapeEcriture(c) : etapeDictee(c));
    });
    return serieQuestions({ titre: 'Les mots qui résistent', retour: '#/resistent', etapes: melange(etapes), xpBon: 12 });
  }
  if (mode === 'grammaire') {
    const pool = lecons.slice(0, 4).flatMap(({ l }) => melange(l.exos).slice(0, 4));
    if (!pool.length) { location.hash = '#/resistent'; return; }
    return serieQuestions({ titre: 'Tes points faibles', retour: '#/resistent', etapes: melange(pool).slice(0, 10).map(etapeExo), xpBon: 12 });
  }
  if (mode === 'verbes') {
    if (!formes.length) { location.hash = '#/resistent'; return; }
    const etapes = [];
    formes.slice(0, 6).forEach((f) => { etapes.push(etapeConj({ verbes: [f.inf], temps: [f.t.id] }), etapeConj({ verbes: [f.inf], temps: [f.t.id] })); });
    return serieQuestions({ titre: 'Tes points faibles', retour: '#/resistent', etapes: melange(etapes).slice(0, 12), xpBon: 12 });
  }
  const app = $('#app');
  app.className = 'page etroite';
  app.innerHTML = `<h1>🧱 Ce qui résiste</h1><p class="sous">Le site retient tes erreurs dans tous les exercices : séance, cartes, jeux, grammaire, verbes, dictées. Ce qui revient souvent arrive ici. Chaque bonne réponse fait reculer un mot ; quand il ne résiste plus, il disparaît de la liste.</p>
    <h2 class="groupe-titre">Les mots qui résistent</h2>
    ${mots.length ? `<div class="carte accent"><div class="rangee" style="justify-content:space-between"><p style="margin:0"><b>${mots.length}</b> mot${mots.length > 1 ? 's' : ''} ou phrase${mots.length > 1 ? 's' : ''} raté${mots.length > 1 ? 's' : ''} au moins ${SEUIL_RESISTE} fois.</p><a class="btn" href="#/resistent/mots">💪 M’entraîner</a></div>
      <ul class="liste-mots espace">${mots.map(({ c, n }) => { const ex = exempleDe(c); return `<li>${boutonSon(c.es)}<div><span class="es">${esc(c.es)}</span><div class="fr">${esc(c.fr)}</div>${ex ? `<div class="note">${esc(ex.es)} ${boutonSon(ex.es)}<br>${esc(ex.fr)}</div>` : ''}${c.n ? `<div class="note">${esc(c.n)}</div>` : ''}</div><span class="niveau-carte" title="Erreurs récentes">✗ ${n}</span></li>`; }).join('')}</ul></div>`
      : '<p class="vide">Aucun mot ne te résiste pour l’instant. Bravo ! (Un mot arrive ici quand tu le rates deux fois.)</p>'}
    <h2 class="groupe-titre">Tes points faibles en grammaire</h2>
    ${lecons.length ? `<div class="carte ocre"><ul class="liste-mots">${lecons.map(({ l, n }) => `<li><span style="font-size:1.3rem">${l.em}</span><div><a href="#/grammaire/${l.id}">${esc(l.titre)}</a><div class="fr">${esc(l.resume)}</div></div><span class="niveau-carte">✗ ${n}</span></li>`).join('')}</ul>
      <div class="rangee espace"><a class="btn" href="#/resistent/grammaire">Retravailler ces leçons</a></div></div>`
      : '<p class="vide">Pas encore de point faible repéré en grammaire.</p>'}
    <h2 class="groupe-titre">Les formes de verbes à revoir</h2>
    ${formes.length ? `<div class="carte bleue"><ul class="liste-mots">${formes.map((f) => `<li><span class="es">${esc(f.inf)}</span><div>${esc(f.t.fr)} <small class="sous">· ${esc(f.t.es)}</small></div><a class="btn petit leger" href="#/conjugaison/${encodeURIComponent(f.inf)}">Tableau</a><span class="niveau-carte">✗ ${f.n}</span></li>`).join('')}</ul>
      <div class="rangee espace"><a class="btn" href="#/resistent/verbes">Retravailler ces formes</a></div></div>`
      : '<p class="vide">Pas encore de forme de verbe à revoir.</p>'}`;
};
