'use strict';
/* ============ Test de niveau (#/niveau) ============
   24 questions de plus en plus difficiles (A2, B1, B2). Le test ne touche pas aux cartes.
   S.niveaux = [{ d, niveau, A2: [bonnes, total], B1: [...], B2: [...] }] */
const NIVEAUX = ['A2', 'B1', 'B2'];
const NOMS_NIVEAUX = { 'A1': 'Débutante', A2: 'Élémentaire', B1: 'Intermédiaire', B2: 'Intermédiaire avancé' };
const SEUIL_NIVEAU = 0.625; // 5 bonnes réponses sur 8

function niveauAtteint(sc) {
  let n = 'A1';
  for (const k of NIVEAUX) { if (sc[k][0] / sc[k][1] >= SEUIL_NIVEAU) n = k; else break; }
  return n;
}

routes.niveau = function (etape) {
  S.niveaux = S.niveaux || [];
  if (etape === 'test') return testNiveau();
  const dernier = S.niveaux[S.niveaux.length - 1];
  const jours = dernier ? Math.round((new Date(auj()) - new Date(dernier.d)) / 864e5) : null;
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/progres">← Mes progrès</a></div><h1>🎓 Test de niveau</h1>
    <p class="sous">24 questions de plus en plus difficiles (vocabulaire, grammaire, écoute, lecture) pour situer ton niveau, de A2 à B2. Environ 8 minutes. Le test ne touche pas à tes cartes.</p>
    ${dernier ? `<div class="carte accent rangee"><span class="badge-niveau">${dernier.niveau}</span><div><b>Ton dernier résultat : ${NOMS_NIVEAUX[dernier.niveau]}</b><br><small class="sous">le ${dateFr(dernier.d)}${jours !== null && jours < 30 ? ` · pour voir de vrais progrès, repasse-le dans ${30 - jours} jour${30 - jours > 1 ? 's' : ''}` : ''}</small></div></div>` : ''}
    <div class="rangee espace"><a class="btn" href="#/niveau/test">${dernier ? 'Repasser le test' : 'Commencer le test'} →</a></div>
    ${S.niveaux.length > 1 ? `<h2 class="groupe-titre">Mes résultats</h2><ul class="liste-mots carte">${S.niveaux.slice().reverse().map((h) => `<li><span class="badge-niveau petit">${h.niveau}</span><div>${dateFr(h.d)}</div><small class="sous">${NIVEAUX.map((k) => `${k} ${h[k][0]}/${h[k][1]}`).join(' · ')}</small></li>`).join('')}</ul>` : ''}
    <p class="note espace">C’est une estimation à partir des questions de ¡Vamos!, inspirée des niveaux européens (CECR) : pas un examen officiel.</p>`;
};

function testNiveau() {
  const etapes = NIVEAU_QS.map((x) => ({
    type: 'qcm', niv: x.niv, consigne: `${x.type} · niveau ${x.niv}`,
    enonce: x.type === 'Écoute' ? `🎧 ${esc(x.q)}` : x.es ? `<span class="es">${esc(x.es)}</span><br><span style="font-size:1.05rem">${esc(x.q)}</span>` : esc(x.q),
    son: x.type === 'Écoute' ? x.es : (x.es || undefined), auto: x.type === 'Écoute',
    choix: x.choix, ok: x.choix[x.ok], apres: x.type === 'Écoute' ? `<span class="es">${esc(x.es)}</span>` : '',
  }));
  serieQuestions({
    titre: 'Test de niveau', retour: '#/niveau', etapes, xpBon: 2,
    fin: (res) => {
      const sc = {};
      NIVEAUX.forEach((k) => { const t = etapes.filter((e) => e.niv === k).length; sc[k] = [t - res.rates.filter((e) => e.niv === k).length, t]; });
      const niveau = niveauAtteint(sc);
      S.niveaux = S.niveaux || [];
      S.niveaux.push({ d: auj(), niveau, ...sc }); save();
      gagner(20); res.xp += 20;
      const conseil = {
        A1: 'Commence par le parcours et les cartes de vie quotidienne : les bases viendront vite.',
        A2: 'Travaille surtout le passé (passé simple et imparfait) et le subjonctif présent : ce sont les marches vers le B1.',
        B1: 'Le subjonctif imparfait, les phrases avec « si » et les romans t’aideront à passer au B2.',
        B2: 'Beau niveau ! Lis l’article du jour en version originale et vise les fins à 3 étoiles des jeux de rôle.',
      }[niveau];
      $('#app').innerHTML = `<div class="carte accent fete"><p class="consigne">Ton niveau estimé</p><div class="badge-niveau grand">${niveau}</div><h1>${NOMS_NIVEAUX[niveau]}</h1>
        <div class="stats" style="max-width:480px;margin:16px auto">${NIVEAUX.map((k) => `<div class="stat"><b>${sc[k][0]}/${sc[k][1]}</b><span>questions ${k}</span></div>`).join('')}</div>
        <p>${conseil}</p><p class="sous">+${res.xp} XP</p>
        <div class="rangee centre"><a class="btn" href="#/parcours">Voir mon parcours</a><a class="btn leger" href="#/niveau">Mes résultats</a></div></div>`;
    },
  });
}
