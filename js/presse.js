'use strict';
/* ============ L’article du jour (#/presse) ============
   Un vrai titre de presse en espagnol, chaque jour à tour de rôle (le 26 novembre 2026 montre le premier),
   avec un résumé en espagnol simple, une question et le lien vers l’article original. S.presse = articles lus. */
function presseIndex(d = new Date()) {
  const jour = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(2026, 10, 26)) / 864e5);
  return ((jour % PRESSE.length) + PRESSE.length) % PRESSE.length;
}
const presseDuJour = () => PRESSE[presseIndex()];
const DRAPEAUX = { ES: '🇪🇸 Espagne', MX: '🇲🇽 Mexique', AR: '🇦🇷 Argentine', CO: '🇨🇴 Colombie' };
const dateFr = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); };

routes.presse = function (id) {
  S.presse = Array.isArray(S.presse) ? S.presse : [];
  const duJour = presseDuJour();
  const a = (id && PRESSE.find((x) => x.id === id)) || duJour, estDuJour = a === duJour;
  const passes = [1, 2, 3, 4, 5, 6].map((k) => PRESSE[(presseIndex() - k + PRESSE.length * 2) % PRESSE.length]);
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/lire">← Lire</a> · 🗞️ ${estDuJour ? 'L’article du jour' : 'Un article précédent'}</div>
    <div class="carte accent">
      <p class="consigne">${esc(a.cat)} · ${DRAPEAUX[a.pays] || ''} · ${esc(a.src)}, ${dateFr(a.date)}</p>
      <p class="sous" style="margin:6px 0 2px">Le vrai titre, tel qu’il est paru :</p>
      <h2 class="es" style="font-size:1.35rem">${esc(a.es)} ${boutonSon(a.es)}</h2>
      <button class="btn leger petit" id="voirTitre">Voir la traduction du titre</button><p id="titreFr" hidden>${esc(a.uneFr)}</p>
    </div>
    <h2 class="groupe-titre">En espagnol simple</h2>
    <p class="sous">Un court résumé du titre, écrit pour apprendre. Touche un mot pour le comprendre.</p>
    ${htmlTexte(a.phrases)}
    <div class="carte ocre espace"><h2>As-tu compris ?</h2>${htmlQuiz([{ q: a.q, choix: a.choix, ok: a.ok }])}</div>
    <p class="rangee centre espace"><a class="btn bleu" href="${esc(a.lien)}" target="_blank" rel="noopener">Lire l’article original (${esc(a.src)}) ↗</a></p>
    <p class="sous" style="text-align:center">L’article complet est en espagnol courant : un beau défi !</p>
    <h2 class="groupe-titre">${estDuJour ? 'Les jours précédents' : 'Autres articles'}</h2>
    <div class="grille">${(estDuJour ? passes : [duJour, ...passes.filter((p) => p !== a)].slice(0, 6)).map((p) => `<a class="tuile${S.presse.includes(p.id) ? '' : ' bleu'}" href="#/presse/${p.id}"><span class="em">${p === duJour ? '🗞️' : '📄'}</span><div><p>${p === duJour ? 'Aujourd’hui' : esc(p.cat)} · ${(DRAPEAUX[p.pays] || '').split(' ')[0]}</p><h3 style="font-size:.98rem">${esc(p.uneFr.length > 80 ? p.uneFr.slice(0, 78) + '…' : p.uneFr)}</h3></div>${S.presse.includes(p.id) ? '<span class="fait">✓</span>' : ''}</a>`).join('')}</div>
    <p class="sous espace">Vrais titres parus entre le 21 et le 26 novembre 2026 en Espagne, au Mexique et en Argentine. Les phrases en espagnol simple reformulent seulement le titre. ${S.presse.length} / ${PRESSE.length} articles lus.</p>`;
  $('#voirTitre').onclick = (e) => { $('#titreFr').hidden = false; e.currentTarget.remove(); };
  brancherTexte(a.phrases, a.g);
  brancherQuiz([{ q: a.q, choix: a.choix, ok: a.ok }], (bonnes) => {
    const premiere = !S.presse.includes(a.id), xp = premiere ? 15 + bonnes * 10 : 0;
    if (premiere) { S.presse.push(a.id); save(); gagner(xp); }
    return bonnes ? `✔ ¡Correcto!${xp ? ` <b>+${xp} XP</b>` : ''}` : `✘ Relis le résumé…${xp ? ` <b>+${xp} XP</b> pour la lecture` : ''}`;
  });
};
