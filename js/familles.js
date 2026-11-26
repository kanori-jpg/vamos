'use strict';
/* ============ Familles de mots (#/familles) ============
   Un radical, plusieurs mots : on voit la partie commune en couleur, on écoute, puis on s'entraîne. */

// Met en couleur la partie commune du mot (sans tenir compte des accents)
function avecRacine(es, racs) {
  const s = sansAcc(es);
  for (const r of racs) {
    const i = s.indexOf(r);
    if (i >= 0) return esc(es.slice(0, i)) + `<b class="racine">${esc(es.slice(i, i + r.length))}</b>` + esc(es.slice(i + r.length));
  }
  return esc(es);
}
const etapeFamille = (f, x) => ({
  type: 'qcm', consigne: `Famille « ${f.sens} » : complète la phrase`, enonce: `<span class="es">${avecTrou(x.es, x.rep, '<span class="trou">…</span>')}</span>`,
  choix: [x.rep, ...x.ch], ok: x.rep, sonApres: x.es, apres: `<span class="es">${esc(x.es)}</span> ${boutonSon(x.es)}`,
});
// « Quel mot de la famille veut dire… ? »
function etapeSensFamille(f) {
  const vrais = f.mots.filter((m) => !m.fr.startsWith('(intrus'));
  const m = hasard(vrais);
  return { type: 'qcm', consigne: `Famille « ${f.sens} »`, enonce: `Quel mot veut dire <b>${esc(m.fr.replace(/ \(.*\)$/, ''))}</b> ?`, choix: [m.es, ...melange(vrais.filter((x) => x !== m)).slice(0, 3).map((x) => x.es)], ok: m.es, sonApres: m.es };
}
// « Lequel n'est pas de la famille ? »
function etapeIntrus(f) {
  const autres = FAMILLES.filter((x) => x !== f), g = hasard(autres), intrus = hasard(g.mots).es;
  const trois = melange(f.mots.filter((m) => !m.fr.startsWith('(intrus'))).slice(0, 3).map((m) => m.es);
  return { type: 'qcm', consigne: 'Trouve l’intrus', enonce: `Lequel de ces mots n’est <b>pas</b> de la famille de « ${esc(f.sens)} » ?`, choix: [intrus, ...trois], ok: intrus, apres: `« ${esc(intrus)} » est de la famille de « ${esc(g.sens)} ».` };
}

routes.familles = function (id, mode) {
  const f = FAMILLES.find((x) => x.id === id);
  if (f && mode === 'exos') {
    const etapes = [...f.ex.map((x) => etapeFamille(f, x)), etapeSensFamille(f), etapeIntrus(f)];
    return serieQuestions({ titre: 'Familles de mots', retour: '#/familles/' + f.id, etapes, fin: (res) => { S.familles = S.familles || {}; S.familles[f.id] = Math.max(S.familles[f.id] || 0, Math.round((res.bons / res.total) * 100)); save(); bilanSerie(res, '#/familles'); } });
  }
  if (id === 'melange') {
    const etapes = melange(FAMILLES).slice(0, 10).map((g, k) => (k % 3 === 0 ? etapeIntrus(g) : k % 3 === 1 ? etapeFamille(g, hasard(g.ex)) : etapeSensFamille(g)));
    return serieQuestions({ titre: 'Familles de mots', retour: '#/familles', etapes });
  }
  const app = $('#app');
  if (f) {
    app.className = 'page etroite';
    app.innerHTML = `<div class="fil"><a href="#/familles">← Familles de mots</a></div><h1>${f.em} ${esc(f.sens)}</h1>
      <p class="sous">La partie commune : <b class="racine">${f.rac.map(esc).join('</b> / <b class="racine">')}</b>. Quand tu la reconnais, tu peux deviner le sens d’un mot que tu n’as jamais vu.</p>
      <ul class="liste-mots carte">${f.mots.map((m) => `<li>${boutonSon(m.es)}<div><span class="es">${avecRacine(m.es, f.rac)}</span><div class="fr">${esc(m.fr)}</div></div></li>`).join('')}</ul>
      <div class="carte ocre espace"><h2>Dans une phrase</h2><ul class="exemples">${f.ex.map((x) => `<li>${boutonSon(x.es)}<div><span class="es">${esc(x.es).replace(esc(x.rep), `<b class="racine">${esc(x.rep)}</b>`)}</span></div></li>`).join('')}</ul>
        <div class="rangee espace"><a class="btn" href="#/familles/${f.id}/exos">S’entraîner</a></div></div>`;
    return;
  }
  app.innerHTML = `<h1>🌳 Familles de mots</h1><p class="sous">En espagnol comme en français, beaucoup de mots se construisent sur le même radical : <i>viajar</i>, <i>el viaje</i>, <i>el viajero</i>… Reconnaître la famille aide à deviner le sens des mots nouveaux.</p>
    <div class="rangee"><a class="btn" href="#/familles/melange">🎯 Quiz sur toutes les familles</a></div>
    <div class="grille espace">${FAMILLES.map((g) => `<a class="tuile" href="#/familles/${g.id}"><span class="em">${g.em}</span><div><h3>${esc(g.sens)}</h3><p><b class="racine">${esc(g.rac[0])}-</b> · ${g.mots.filter((m) => !m.fr.startsWith('(intrus')).length} mots</p>${S.familles && S.familles[g.id] !== undefined ? `<p style="color:var(--olive);font-weight:800">${S.familles[g.id]} %</p>` : ''}</div></a>`).join('')}</div>`;
};
