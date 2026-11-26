'use strict';
/* ============ Histoires de la vie (#/vie) : des dialogues où tu choisis la bonne réplique ============
   S.vie[id] = { erreurs, d } quand l'histoire est finie. */
routes.vie = function (id) {
  S.vie = S.vie || {};
  const h = HISTOIRES_VIE.find((x) => x.id === id);
  if (!h) {
    const faites = HISTOIRES_VIE.filter((x) => S.vie[x.id]).length;
    $('#app').innerHTML = `<h1>🗣️ Histoires de la vie</h1><p class="sous">De petites scènes du quotidien, ville par ville. Quelqu’un te parle : choisis la bonne réponse pour que la conversation continue. ${faites} / ${HISTOIRES_VIE.length} histoires.</p>
      ${VILLES_VIE.map((v) => { const hs = HISTOIRES_VIE.filter((x) => x.ville === v.id), n = hs.filter((x) => S.vie[x.id]).length; return `<h2 class="groupe-titre">${v.em} ${esc(v.es)} ${v.pays} <small class="sous">${n} / ${hs.length}</small></h2><p class="note">${esc(v.note)}</p>
        <div class="grille">${hs.map((x) => `<a class="tuile${S.vie[x.id] ? '' : ' bleu'}" href="#/vie/${x.id}"><span class="em">${x.em}</span><div><h3 class="es">${esc(x.titre)}</h3><p>avec ${esc(x.qui.toLowerCase())}</p></div>${S.vie[x.id] ? '<span class="fait">✓</span>' : ''}</a>`).join('')}</div>`; }).join('')}`;
    return;
  }
  const v = VILLES_VIE.find((x) => x.id === h.ville);
  const app = $('#app');
  app.className = 'page etroite';
  let voirTrad = !!S.reglages.tradRoles, erreurs = 0, i = 0;
  app.innerHTML = `<div class="fil"><a href="#/vie">← Histoires de la vie</a> · ${v.em} ${esc(v.es)}</div>
    <h1>${h.em} <span class="es">${esc(h.titre)}</span></h1>
    <div class="rangee" style="justify-content:space-between;margin:6px 0 10px"><span class="sous">${esc(h.qui)} te parle. Choisis ta réponse.</span><button class="puce${voirTrad ? ' actif' : ''}" id="vieTrad">Traduction des réponses</button></div>
    <div class="dialogue" id="vieDial"></div><div id="vieChoix"></div>`;
  const dial = $('#vieDial'), zone = $('#vieChoix');
  zone.classList.toggle('sans-trad', !voirTrad);
  $('#vieTrad').onclick = (e) => { voirTrad = !voirTrad; S.reglages.tradRoles = voirTrad; save(); e.currentTarget.classList.toggle('actif', voirTrad); zone.classList.toggle('sans-trad', !voirTrad); };
  const bulle = (cote, l) => {
    const d = document.createElement('div');
    d.className = 'bulle-dial ' + cote;
    d.innerHTML = `${cote === 'lui' ? `<span class="qui">${h.em}</span>` : ''}<div><span class="es">${esc(l.es)}</span> ${boutonSon(l.es)}<details><summary>traduction</summary>${esc(l.fr)}</details></div>`;
    dial.appendChild(d); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const ligne = () => {
    const l = h.lignes[i];
    bulle('lui', l);
    jouer(l.es, { silencieux: true });
    if (!l.r) return fin();
    // la bonne réponse et deux autres répliques de la même histoire
    const autres = melange(h.lignes.filter((x) => x.r && x !== l).map((x) => x.r)).slice(0, 2);
    const choix = melange([l.r, ...autres]);
    zone.innerHTML = `<p class="consigne" style="margin-top:14px">Ta réponse :</p><div class="choix">${choix.map((c, k) => `<button type="button" data-k="${k}"><span class="es" style="font-family:var(--texte)">${esc(c.es)}</span><small class="trad-choix">${esc(c.fr)}</small></button>`).join('')}</div>`;
    $$('[data-k]', zone).forEach((b) => b.addEventListener('click', () => {
      const c = choix[+b.dataset.k];
      if (c !== l.r) { erreurs++; b.classList.add('faux'); b.disabled = true; toast('Hmm… ce n’est pas la réponse qui va ici. Relis la question !'); return; }
      zone.innerHTML = '';
      bulle('moi', c);
      jouer(c.es, { silencieux: true }).then(() => setTimeout(() => { if (dial.isConnected) { i++; ligne(); } }, 500));
    }));
  };
  const fin = () => {
    const premiere = !S.vie[h.id], xp = premiere ? Math.max(5, 20 - erreurs * 3) : 5;
    S.vie[h.id] = { erreurs: Math.min(erreurs, (S.vie[h.id] || { erreurs: 99 }).erreurs), d: auj() }; save(); gagner(xp);
    const memeVille = HISTOIRES_VIE.filter((x) => x.ville === h.ville), suiv = memeVille.find((x) => !S.vie[x.id]) || HISTOIRES_VIE.find((x) => !S.vie[x.id]);
    zone.innerHTML = `<div class="carte accent fete espace"><div class="gros">${erreurs ? '🙂' : '🌟'}</div><h2>${erreurs ? '¡Muy bien!' : '¡Perfecto!'}</h2><p>${erreurs ? `${erreurs} erreur${erreurs > 1 ? 's' : ''} en route` : 'Aucune erreur'} · <b>+${xp} XP</b></p>
      <h3>Les mots à retenir</h3><ul class="liste-mots" style="text-align:left">${h.mots.map((m) => `<li>${boutonSon(m.es)}<div><span class="es">${esc(m.es)}</span><div class="fr">${esc(m.fr)}</div></div></li>`).join('')}</ul>
      <div class="rangee centre espace">${suiv ? `<a class="btn" href="#/vie/${suiv.id}">Histoire suivante : ${esc(suiv.titre)} →</a>` : ''}<button class="btn leger" type="button" onclick="routeur()">Rejouer</button></div></div>`;
  };
  ligne();
};
