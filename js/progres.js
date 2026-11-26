'use strict';
/* ============ Mes progrès, réglages, sauvegarde, crédits ============ */

routes.progres = function () {
  const tout = toutesCartes(), vus = tout.filter((c) => S.cartes[c.id]);
  const boites = [1, 2, 3, 4, 5, 6, 7].map((b) => vus.filter((c) => S.cartes[c.id].b === b).length);
  const max = Math.max(1, ...boites);
  // 5 dernières semaines, du lundi au dimanche
  const jours = [];
  const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 28);
  for (let n = 0; n < 35; n++) { jours.push(dateLocale(d)); d.setDate(d.getDate() + 1); }
  const niv = (x) => (!x ? '' : x < S.objectif / 2 ? 'n1' : x < S.objectif ? 'n2' : 'n3');
  const lecons = LECONS.filter((l) => S.lecons[l.id] !== undefined);
  const signales = Object.keys(S.sonsAvis).filter((k) => S.sonsAvis[k] === 'faux');
  const dernierNiv = (S.niveaux || []).slice(-1)[0];
  $('#app').innerHTML = `<h1>Mes progrès</h1>
    <div class="grille" style="margin-bottom:18px">
      <a class="tuile bleu" href="#/bilan"><span class="em">📊</span><div><h3>Bilan de la semaine</h3><p>Tes jours actifs, tes XP et des idées pour la suite.</p></div></a>
      <a class="tuile terre" href="#/niveau"><span class="em">🎓</span><div><h3>Test de niveau</h3><p>${dernierNiv ? `Dernier résultat : <b>${dernierNiv.niveau}</b>, le ${dateFr(dernierNiv.d)}` : '24 questions pour situer ton niveau, de A2 à B2.'}</p></div></a>
      <a class="tuile olive" href="#/parcours"><span class="em">🧭</span><div><h3>Mon parcours</h3><p>Le chemin tout tracé, palier par palier.</p></div></a>
      <a class="tuile" href="#/badges"><span class="em">🏅</span><div><h3>Mes badges</h3><p>${(S.badges || []).length} / ${BADGES.length} badges gagnés.</p></div></a>
      <a class="tuile" href="#/resistent"><span class="em">🧱</span><div><h3>Ce qui résiste</h3><p>${motsResistants().length} mot(s) qui résistent, ${leconsFaibles().length} leçon(s) à retravailler.</p></div></a>
    </div>
    <div class="stats">
      <div class="stat"><b>${S.xp}</b><span>XP en tout</span></div>
      <div class="stat"><b>🔥 ${serie()}</b><span>jour${serie() > 1 ? 's' : ''} de suite</span></div>
      <div class="stat"><b>${vus.length}</b><span>cartes vues sur ${tout.length}</span></div>
      <div class="stat"><b>${lecons.length}/${LECONS.length}</b><span>leçons travaillées</span></div>
      <div class="stat"><b>${Object.keys(S.lus).length}</b><span>textes lus</span></div>
    </div>
    <div class="grille deux">
      <div class="carte accent"><h2>Les 5 dernières semaines</h2><div class="calendrier">${jours.map((j) => `<i class="${niv(S.jours[j])}" title="${j} : ${S.jours[j] || 0} XP"${j === auj() ? ' style="outline:2px solid var(--azul)"' : ''}></i>`).join('')}</div>
        <p class="sous espace">Plus la case est foncée, plus tu as gagné d’XP ce jour-là.</p></div>
      <div class="carte bleue"><h2>Mes cartes</h2><div class="boites">${boites.map((n) => `<div style="height:${(n / max) * 100}%"><span>${n}</span></div>`).join('')}</div>
        <div class="boites-noms">${NOMS_BOITES.slice(1).map((n) => `<span>${n}</span>`).join('')}</div>
        <p class="sous espace">Chaque carte avance d’une boîte quand tu la sais. Au bout, elle est acquise.</p></div>
    </div>
    ${lecons.length ? `<div class="carte espace"><h2>Grammaire</h2><ul class="liste-mots">${lecons.map((l) => `<li><span>${l.em}</span><div><a href="#/grammaire/${l.id}">${esc(l.titre)}</a></div><b style="color:${S.lecons[l.id] >= 80 ? 'var(--olive)' : 'var(--ocre)'}">${S.lecons[l.id]} %</b></li>`).join('')}</ul></div>` : ''}
    <div class="carte ocre espace"><h2>Réglages</h2>
      <p><label>Objectif quotidien : <select id="objectif">${[50, 100, 150, 200, 300].map((n) => `<option${n === S.objectif ? ' selected' : ''}>${n}</option>`).join('')}</select> XP</label></p>
      <p><label><input type="checkbox" id="vosotros"${S.reglages.vosotros ? ' checked' : ''}> Montrer et demander « vosotros » (Espagne). Décoche si tu vises l’Amérique latine.</label></p>
      <p><label>Vitesse des voix : <select id="vitesse">${[[0.8, 'plus lente'], [0.9, 'un peu lente'], [1, 'normale'], [1.1, 'un peu rapide']].map(([v, n]) => `<option value="${v}"${v === S.reglages.vitesse ? ' selected' : ''}>${n}</option>`).join('')}</select></label></p>
      <p><a class="btn leger petit" href="#/apparence">🎨 Changer l’apparence du site</a></p>
    </div>
    <div class="carte espace"><h2>💾 Sauvegarde</h2>
      <p>Ta progression reste dans ce navigateur. Pour la garder en lieu sûr ou la passer sur un autre appareil, enregistre-la dans un fichier.</p>
      <div class="rangee"><button class="btn" id="exporter">💾 Sauvegarder dans un fichier</button><label class="btn leger" style="cursor:pointer">📂 Restaurer depuis un fichier<input type="file" id="importer" accept=".json,application/json" hidden></label></div>
    </div>
    <div class="carte espace"><h2>🔊 Sons signalés</h2>
      ${signales.length ? `<p>${signales.length} son${signales.length > 1 ? 's' : ''} signalé${signales.length > 1 ? 's' : ''} comme mal prononcé${signales.length > 1 ? 's' : ''} :</p><ul>${signales.map((k) => `<li>${esc(k)} ${boutonSon(k)}</li>`).join('')}</ul>
        <p class="note">${SERVEUR_LOCAL ? 'Ils sont déjà arrivés dans le dossier du site : dis simplement à Claude « j’ai signalé des sons ».' : 'Le site n’est pas ouvert avec « Lancer Vamos » : copie la liste et colle-la dans ta conversation avec Claude.'}</p>
        <button class="btn leger petit" id="copierSons">Copier la liste</button>`
        : '<p class="sous">Aucun. Après chaque son, une petite bulle « Mal prononcé ? » te permet d’en signaler un.</p>'}
    </div>
    <p class="sous espace"><a href="#/credits">Crédits et sources</a></p>`;
  $('#objectif').onchange = (e) => { S.objectif = +e.target.value; save(); compteurs(); };
  $('#vosotros').onchange = (e) => { S.reglages.vosotros = e.target.checked; save(); };
  $('#vitesse').onchange = (e) => { S.reglages.vitesse = +e.target.value; save(); };
  $('#exporter').onclick = exporter;
  $('#importer').onchange = importer;
  if ($('#copierSons')) $('#copierSons').onclick = () => { navigator.clipboard.writeText('Sons mal prononcés dans ¡Vamos! :\n' + signales.join('\n')).then(() => toast('Liste copiée')); };
};

function exporter() {
  const blob = new Blob([JSON.stringify({ site: 'vamos', date: new Date().toISOString(), progression: S }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `vamos-progression-${auj()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('💾 Fichier enregistré dans tes téléchargements');
}
function importer(e) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), p = d.progression || d;
      if (!p || typeof p !== 'object' || !('xp' in p) || !('cartes' in p)) throw new Error('format');
      if (!confirm(`Remplacer la progression de ce navigateur (${S.xp} XP) par celle du fichier (${p.xp} XP) ?`)) return;
      // Une copie de l'ancienne progression reste dans le navigateur, au cas où
      try { localStorage.setItem(CLE + '-avant-restauration', JSON.stringify(S)); } catch (x) { /* rien */ }
      S = { ...DEFAUT(), ...p, reglages: { ...DEFAUT().reglages, ...(p.reglages || {}) } };
      save(); toast('📂 Progression restaurée'); routeur();
    } catch (x) { toast('Ce fichier n’est pas une sauvegarde de ¡Vamos!'); }
  };
  r.readAsText(f);
}

routes.credits = function () {
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/progres">← Mes progrès</a></div><h1>Crédits et sources</h1>
    <div class="carte"><h2>Contenus</h2><p>Le vocabulaire, les phrases, les leçons, les histoires, le feuilleton et les articles ont été écrits par Claude pour ce site, sans copier de cours ni de livre. Les articles du journal sont inventés.</p>
      <p><b>Non relu par un hispanophone.</b> Si une phrase te paraît bizarre, signale-la à Claude.</p></div>
    <div class="carte"><h2>Voix</h2><p>Les sons sont des voix de synthèse Microsoft (Edge), enregistrées une fois pour toutes dans le dossier <code>audio/</code> : Espagne pour l’espagnol de base, Mexique pour les mots d’Amérique latine. Si un son manque, c’est la voix espagnole de ton navigateur qui lit le texte.</p></div>
    <div class="carte"><h2>Polices</h2><p>Fraunces et Nunito (Google Fonts, licence libre SIL OFL).</p></div>`;
};
