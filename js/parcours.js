'use strict';
/* ============ Mon parcours (#/parcours) ============
   Un chemin dans l'ordre, pour ne plus avoir à choisir quoi faire : un thème de cartes, une leçon, un texte,
   et de temps en temps une scène de jeu de rôle ou un chapitre du roman. Tous les 8 pas, un contrôle.
   Rien de nouveau n'est enregistré pour les étapes : on lit la progression existante, donc tout ce qui est fait ailleurs compte.
   Seuls les contrôles ont leur score : S.paliers[n] = { best, reussi }. */
const PC_THEME_SEUIL = 0.8, PC_PALIER = 8, PC_Q_NB = 10, PC_Q_SEUIL = 7;

function etapesParcours() {
  const themes = [...THEMES, ...THEMES_PHRASES].map((t) => ({ type: 'theme', id: t.id, em: t.em, titre: t.nom, sous: 'Cartes', href: '#/cartes/theme/' + t.id }));
  const lecons = LECONS.map((l) => ({ type: 'lecon', id: l.id, em: l.em, titre: l.titre, sous: 'Grammaire', href: '#/grammaire/' + l.id }));
  const textes = [];
  const n = Math.max(FEUILLETON.episodes.length, HISTOIRES.length);
  for (let i = 0; i < n; i++) {
    if (FEUILLETON.episodes[i]) textes.push({ type: 'texte', id: FEUILLETON.episodes[i].id, em: '📺', titre: FEUILLETON.episodes[i].titre, sous: `Feuilleton, épisode ${i + 1}`, href: '#/lire/feuilleton/' + FEUILLETON.episodes[i].id });
    if (HISTOIRES[i]) textes.push({ type: 'texte', id: HISTOIRES[i].id, em: HISTOIRES[i].em, titre: HISTOIRES[i].titre, sous: 'Histoire', href: '#/lire/histoire/' + HISTOIRES[i].id });
  }
  FEUILLETON_SAISONS.slice(1).forEach((s) => s.episodes.forEach((e, k) => textes.push({ type: 'texte', id: e.id, em: '📺', titre: e.titre, sous: `Feuilleton, saison ${s.num}, épisode ${k + 1}`, href: '#/lire/feuilleton/' + e.id })));
  JOURNAL.forEach((a) => textes.push({ type: 'texte', id: a.id, em: a.em, titre: a.titre, sous: 'Journal', href: '#/lire/journal/' + a.id }));
  const roles = ROLES.map((r) => ({ type: 'role', id: r.id, em: r.em, titre: r.titre, sous: 'Jeu de rôle · ' + r.lieu, href: '#/roles/' + r.id }));
  const roman = ROMANS[0].chapitres.map((c) => ({ type: 'chapitre', id: c.num, roman: ROMANS[0], em: ROMANS[0].em, titre: c.titre, sous: `${ROMANS[0].titre}, chapitre ${c.num}`, href: `#/roman/${ROMANS[0].id}/${c.num}` }));
  const roman2 = ROMANS.slice(1).flatMap((r) => r.chapitres.map((c) => ({ type: 'chapitre', id: c.num, roman: r, em: r.em, titre: c.titre, sous: `${r.titre}, chapitre ${c.num}`, href: `#/roman/${r.id}/${c.num}` })));
  const etapes = [];
  const tours = Math.max(themes.length, lecons.length, textes.length, 16 + roman2.length);
  for (let i = 0; i < tours; i++) {
    if (themes[i]) etapes.push(themes[i]);
    if (lecons[i]) etapes.push(lecons[i]);
    if (textes[i]) etapes.push(textes[i]);
    if (i % 2 === 1 && roles[(i - 1) / 2]) etapes.push(roles[(i - 1) / 2]);
    if (i >= 4 && roman[i - 4]) etapes.push(roman[i - 4]);
    if (i >= 16 && roman2[i - 16]) etapes.push(roman2[i - 16]);
  }
  // Un contrôle à la fin de chaque palier
  const avec = [];
  for (let k = 0; k < etapes.length; k += PC_PALIER) {
    const num = k / PC_PALIER + 1, contenu = etapes.slice(k, k + PC_PALIER);
    avec.push(...contenu.map((e) => ({ ...e, palier: num })), { type: 'controle', id: num, palier: num, contenu, em: '📝', titre: `Contrôle du palier ${num}`, sous: `${PC_Q_NB} questions sur ce palier`, href: '#/parcours/controle/' + num });
  }
  return avec;
}

// Où en est une étape : { fait, txt, pct }
function etatEtape(e) {
  if (e.type === 'theme') {
    const cs = toutesCartes().filter((c) => c.th === e.id);
    // Une carte compte dès qu'elle est apprise ; les révisions suivent ensuite leur rythme dans « Mes cartes »
    const su = cs.filter((c) => S.cartes[c.id]).length, but = Math.ceil(cs.length * PC_THEME_SEUIL);
    return { fait: su >= but, txt: `${Math.min(su, but)} / ${but} cartes apprises`, pct: Math.min(1, su / but) };
  }
  if (e.type === 'lecon') { const s = S.lecons[e.id]; return { fait: s !== undefined, txt: s !== undefined ? `exercices : ${s} %` : 'leçon et exercices', pct: s !== undefined ? 1 : 0 }; }
  if (e.type === 'texte') { const f = !!S.lus[e.id]; return { fait: f, txt: f ? 'lu ✓' : 'lire et répondre aux questions', pct: f ? 1 : 0 }; }
  if (e.type === 'role') { const v = ((S.roles || {})[e.id] || []).length; return { fait: v > 0, txt: v ? `${v} fin${v > 1 ? 's' : ''} découverte${v > 1 ? 's' : ''}` : 'jouer la scène jusqu’au bout', pct: v ? 1 : 0 }; }
  if (e.type === 'chapitre') { const f = chapitreReussi(e.roman, e.id); return { fait: f, txt: f ? 'quiz réussi' : 'lire et réussir le quiz', pct: f ? 1 : 0 }; }
  if (e.type === 'controle') {
    const c = (S.paliers || {})[e.id];
    return { fait: !!(c && c.reussi), txt: c ? `meilleur score ${c.best}/${PC_Q_NB}` : `il faut ${PC_Q_SEUIL}/${PC_Q_NB}`, pct: c ? Math.min(1, c.best / PC_Q_SEUIL) : 0 };
  }
  return { fait: false, txt: '', pct: 0 };
}

routes.parcours = function (mode, n) {
  if (mode === 'controle') return controle(+n);
  const etapes = etapesParcours();
  const etats = etapes.map(etatEtape);
  const iCour = etats.findIndex((x) => !x.fait);
  const faits = etats.filter((x) => x.fait).length;
  const cour = etapes[iCour];
  const paliers = [...new Set(etapes.map((e) => e.palier))];
  const lien = (e, i) => (i <= iCour || etats[i].fait || iCour < 0);
  $('#app').innerHTML = `<h1>🧭 Mon parcours</h1><p class="sous">Un chemin tout tracé : cartes, grammaire, lecture, jeux de rôle et roman, dans un ordre qui monte doucement. Tout ce que tu fais ailleurs dans le site compte aussi.</p>
    <div class="progression"><i style="width:${(faits / etapes.length) * 100}%"></i></div><p class="sous">${faits} / ${etapes.length} étapes</p>
    ${cour ? `<div class="carte accent rangee" style="gap:16px"><span class="tuile-em">${cour.em}</span><div style="flex:1;min-width:200px"><p class="consigne">Prochaine étape · palier ${cour.palier}</p><h2 style="margin:2px 0">${esc(cour.titre)}</h2><p class="sous" style="margin:0">${esc(cour.sous)} · ${esc(etats[iCour].txt)}</p></div><a class="btn" href="${cour.href}">C’est parti →</a></div>`
      : '<div class="carte accent fete"><div class="gros">🏆</div><h2>Parcours terminé !</h2><p>Tu as fait tout le chemin. ¡Enhorabuena!</p></div>'}
    ${paliers.map((p) => {
      const es = etapes.map((e, i) => ({ e, i })).filter((x) => x.e.palier === p);
      return `<h2 class="groupe-titre">Palier ${p}</h2><ul class="liste-mots carte parcours">${es.map(({ e, i }) => {
        const st = etats[i], ouvert = lien(e, i);
        return `<li class="${i === iCour ? 'courante' : ''}${!ouvert ? ' verrou' : ''}"><span class="pc-rond ${st.fait ? 'fait' : ''}">${st.fait ? '✓' : ouvert ? e.em : '🔒'}</span><div>${ouvert ? `<a href="${e.href}">${esc(e.titre)}</a>` : esc(e.titre)}<div class="fr">${esc(e.sous)} · ${esc(st.txt)}</div></div>${!st.fait && st.pct > 0 ? `<span class="niveau-carte">${Math.round(st.pct * 100)} %</span>` : ''}</li>`;
      }).join('')}</ul>`;
    }).join('')}`;
};

// Une question sur une étape du palier
function questionsEtape(e) {
  if (e.type === 'theme') { const cs = toutesCartes().filter((c) => c.th === e.id); const vus = cs.filter((c) => S.cartes[c.id]); return melange(vus.length >= 3 ? vus : cs).slice(0, 3).map((c, k) => questionSens(c, k % 2 === 1)); }
  if (e.type === 'lecon') return melange(LECONS.find((l) => l.id === e.id).exos).slice(0, 3).map(etapeExo);
  if (e.type === 'texte') {
    const t = texteParId(e.href.includes('feuilleton') ? 'feuilleton' : e.href.includes('journal') ? 'journal' : 'histoire', e.id);
    return [...(t.q || []).map((q) => ({ type: 'qcm', consigne: `Compréhension · ${t.titre}`, enonce: esc(q.q), choix: q.choix, ok: q.choix[q.ok] })), etapeDictee(hasard(t.phrases.filter((p) => !/[—«»]/.test(p.es)).concat(t.phrases).slice(0, 6)))];
  }
  if (e.type === 'role') {
    const r = ROLES.find((x) => x.id === e.id), lignes = Object.values(r.noeuds).filter((x) => !x.fin);
    return melange(lignes).slice(0, 2).map((l) => ({ type: 'qcm', consigne: `${r.titre} · que veut dire cette réplique ?`, enonce: `<span class="es">${esc(l.es)}</span>`, son: l.es, choix: [l.fr, ...melange(lignes.filter((x) => x !== l)).slice(0, 3).map((x) => x.fr)], ok: l.fr }));
  }
  if (e.type === 'chapitre') { const ch = e.roman.chapitres.find((c) => c.num === e.id); return ch.quiz.map((q) => ({ type: 'qcm', consigne: `Roman · chapitre ${ch.num}`, enonce: esc(q.q), choix: q.choix, ok: q.choix[q.ok] })); }
  return [];
}

function controle(num) {
  const c = etapesParcours().find((e) => e.type === 'controle' && e.id === num);
  if (!c) { location.hash = '#/parcours'; return; }
  const pool = melange(c.contenu.flatMap(questionsEtape));
  const etapes = pool.slice(0, PC_Q_NB);
  serieQuestions({
    titre: c.titre, retour: '#/parcours', etapes,
    fin: (res) => {
      S.paliers = S.paliers || {};
      const avant = S.paliers[num] || { best: 0, reussi: false };
      const reussi = res.bons >= PC_Q_SEUIL;
      const premier = reussi && !avant.reussi;
      S.paliers[num] = { best: Math.max(avant.best, res.bons), reussi: avant.reussi || reussi }; save();
      if (premier) { gagner(30); res.xp += 30; }
      bilanSerie(res, '#/parcours', reussi ? `<p>📝 Palier ${num} validé${premier ? ' · <b>+30 XP</b> de bonus' : ''} !</p>` : `<p>Il faut ${PC_Q_SEUIL} bonnes réponses sur ${PC_Q_NB}. Révise les étapes du palier et réessaie.</p>`);
    },
  });
}
