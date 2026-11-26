'use strict';
/* ============ Les romans (#/roman) ============
   Un long texte, chapitre par chapitre. Un quiz de 3 questions (2 bonnes) ouvre le chapitre suivant.
   Un carnet d'enquête garde ce qu'on a appris ; avant le dernier chapitre, on désigne le coupable.
   État : S.romans[id] = { quiz: { n: meilleur score }, choix: suspect désigné, marque: dernier chapitre ouvert } */
const ROMAN_SEUIL = 2;
const romanParId = (id) => ROMANS.find((r) => r.id === id);
function etatRoman(r) {
  S.romans = S.romans || {};
  const st = S.romans[r.id] = S.romans[r.id] || {};
  st.quiz = st.quiz || {};
  return st;
}
const dernierChap = (r) => r.chapitres[r.chapitres.length - 1].num;
const chapitreReussi = (r, n) => (etatRoman(r).quiz[n] || 0) >= ROMAN_SEUIL;
const attendCoupable = (r, n) => !!(r.coupable && n === dernierChap(r) && !etatRoman(r).choix);
const chapitreOuvert = (r, n) => n === 1 || (chapitreReussi(r, n - 1) && !attendCoupable(r, n));

routes.roman = function (id, n, mode) {
  const r = romanParId(id);
  if (!r) return bibliotheque();
  if (n === 'carnet') return carnet(r);
  if (n === 'coupable') return coupable(r);
  const ch = n && r.chapitres.find((c) => c.num === +n);
  if (!ch) return accueilRoman(r);
  if (!chapitreOuvert(r, ch.num)) {
    if (chapitreReussi(r, ch.num - 1) && attendCoupable(r, ch.num)) { location.hash = `#/roman/${r.id}/coupable`; return; }
    toast('Ce chapitre s’ouvrira quand tu auras réussi le quiz du précédent.'); location.hash = '#/roman/' + r.id; return;
  }
  chapitre(r, ch);
};

function bibliotheque() {
  if (ROMANS.length === 1) { location.hash = '#/roman/' + ROMANS[0].id; return; }
  $('#app').innerHTML = `<div class="fil"><a href="#/lire">← Lire</a></div><h1>Romans</h1>
    <div class="grille">${ROMANS.map((r) => `<a class="tuile terre" href="#/roman/${r.id}"><span class="em">${r.em}</span><div><h3>${esc(r.titre)}</h3><p>${esc(r.accroche)}</p></div></a>`).join('')}</div>`;
}

function prochainChapitre(r) {
  const st = etatRoman(r);
  const m = st.marque && r.chapitres.find((c) => c.num === st.marque);
  if (m && chapitreOuvert(r, m.num) && !chapitreReussi(r, m.num)) return m;
  return r.chapitres.find((c) => !chapitreReussi(r, c.num));
}

function accueilRoman(r) {
  const st = etatRoman(r), reussis = r.chapitres.filter((c) => chapitreReussi(r, c.num)).length, fini = reussis === r.chapitres.length;
  const proch = prochainChapitre(r);
  const lien = proch ? (chapitreOuvert(r, proch.num) ? `#/roman/${r.id}/${proch.num}` : `#/roman/${r.id}/coupable`) : `#/roman/${r.id}/1`;
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/lire">← Lire</a></div>
    <div class="hero" style="grid-template-columns:1fr"><div><p class="consigne">Roman · ${esc(r.lieu)}${r.niveau ? ' · niveau ' + esc(r.niveau) : ''}</p><h1>${r.em} ${esc(r.titre)}</h1><p>${esc(r.resume)}</p>
      <div class="progression" style="background:rgba(255,255,255,.6)"><i style="width:${(reussis / r.chapitres.length) * 100}%"></i></div><p class="sous">${reussis} / ${r.chapitres.length} chapitres</p>
      <div class="rangee"><a class="btn" href="${lien}">${fini ? '📖 Relire depuis le début' : reussis || st.marque ? '📖 Reprendre la lecture' : '📖 Commencer'}</a><a class="btn leger" href="#/roman/${r.id}/carnet">🗒️ Carnet d’enquête</a></div></div></div>
    <h2 class="groupe-titre">Chapitres</h2>
    <ul class="liste-mots carte">${r.chapitres.map((c) => {
      const ouvert = chapitreOuvert(r, c.num), ok = chapitreReussi(r, c.num);
      return `<li><span style="font-size:1.3rem">${ok ? '✅' : ouvert ? '📖' : '🔒'}</span><div>${ouvert ? `<a href="#/roman/${r.id}/${c.num}">` : ''}<b>Chapitre ${c.num}</b> · <span class="es">${esc(c.titre)}</span>${ouvert ? '</a>' : ''}</div>${ok ? `<span class="niveau-carte">quiz ${etatRoman(r).quiz[c.num]}/3</span>` : ''}</li>`;
    }).join('')}</ul>
    <p class="sous espace">Un quiz de 3 questions à la fin de chaque chapitre : 2 bonnes réponses ouvrent le suivant.${r.coupable ? ' Avant le dernier chapitre, tu désignes le coupable.' : ''}</p>`;
}

function chapitre(r, ch) {
  const st = etatRoman(r); st.marque = ch.num; save();
  const suiv = r.chapitres.find((c) => c.num === ch.num + 1);
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/roman/${r.id}">← ${esc(r.titre)}</a> · Chapitre ${ch.num} / ${r.chapitres.length}</div>
    <h1>${esc(ch.titre)}</h1>
    ${htmlTexte(ch.phrases)}
    <div class="carte ocre espace"><h2>Quiz du chapitre</h2><p class="sous">2 bonnes réponses sur 3 pour ouvrir la suite.</p>${htmlQuiz(ch.quiz)}</div>
    <div class="rangee espace" id="suiteRoman"></div>`;
  brancherTexte(ch.phrases, ch.g);
  if (r.niveau === 'avancé') { $('#texte').classList.add('cache-trad'); $('#trad').classList.remove('actif'); } // niveau avancé : traduction cachée au départ
  const suite = () => {
    const ok = chapitreReussi(r, ch.num);
    let h = '';
    if (ok && suiv) h = attendCoupable(r, suiv.num) ? `<a class="btn" href="#/roman/${r.id}/coupable">🕵️ Désigner le coupable</a>` : `<a class="btn" href="#/roman/${r.id}/${suiv.num}">Chapitre ${suiv.num} →</a>`;
    if (ok && !suiv) h = `<a class="btn" href="#/roman/${r.id}">🎉 Fin du roman</a>`;
    $('#suiteRoman').innerHTML = h + `<a class="btn leger" href="#/roman/${r.id}/carnet">🗒️ Carnet d’enquête</a>`;
  };
  suite();
  brancherQuiz(ch.quiz, (bonnes, total) => {
    const avant = st.quiz[ch.num] || 0, premiere = avant < ROMAN_SEUIL && bonnes >= ROMAN_SEUIL;
    st.quiz[ch.num] = Math.max(avant, bonnes); save();
    const xp = premiere ? 15 + bonnes * 5 : bonnes * 2;
    if (premiere && !suiv) { bonusPesetas(20); toast('🎉 Roman terminé : +20 ₧ pour ton patio'); }
    gagner(xp);
    suite();
    let msg = `${bonnes} / ${total} · <b>+${xp} XP</b>`;
    if (bonnes < ROMAN_SEUIL) msg += '<br>Relis le chapitre, puis retente le quiz pour ouvrir la suite. <button class="btn petit" type="button" onclick="routeur()">Refaire le quiz</button>';
    else if (ch.carnet) msg += `<br>🗒️ Ajouté au carnet : ${ch.carnet.map(esc).join(' ')}`;
    if (!suiv && r.coupable && bonnes >= ROMAN_SEUIL) msg += `<br>${st.choix === r.coupable ? '🕵️ Tu avais vu juste !' : '🕵️ Ce n’était pas le suspect que tu avais désigné… la prochaine fois !'}`;
    return msg;
  });
}

function carnet(r) {
  const st = etatRoman(r);
  const notes = r.chapitres.filter((c) => chapitreReussi(r, c.num) && c.carnet).flatMap((c) => c.carnet.map((t) => ({ n: c.num, t })));
  const choisi = r.suspects && r.suspects.find((s) => s.id === st.choix);
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/roman/${r.id}">← ${esc(r.titre)}</a></div><h1>🗒️ Carnet d’enquête</h1>
    ${r.suspects ? `<h2 class="groupe-titre">Les suspects</h2><div class="grille deux">${r.suspects.map((s) => `<div class="carte${choisi === s ? ' accent' : ''}"><h3>${s.em} ${esc(s.nom)}</h3><p class="sous">${esc(s.role)}</p><p>${esc(s.fr)}</p>${choisi === s ? '<b>🕵️ Ton choix</b>' : ''}</div>`).join('')}</div>` : ''}
    <h2 class="groupe-titre">Ce que tu as appris</h2>
    ${notes.length ? `<ul class="liste-mots carte">${notes.map((x) => `<li><span class="niveau-carte">ch. ${x.n}</span><div>${esc(x.t)}</div></li>`).join('')}</ul>` : '<p class="vide">Le carnet se remplit quand tu réussis le quiz d’un chapitre.</p>'}`;
}

function coupable(r) {
  const st = etatRoman(r), avant = dernierChap(r) - 1;
  if (!r.suspects || !chapitreReussi(r, avant)) { location.hash = '#/roman/' + r.id; return; }
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/roman/${r.id}">← ${esc(r.titre)}</a></div><h1>🕵️ ${esc(r.question || 'Qui est le coupable ?')}</h1>
    <p class="sous">Relis ton carnet si besoin, puis désigne le coupable. Le dernier chapitre te dira si tu avais raison.</p>
    <div class="grille deux">${r.suspects.map((s) => `<button class="tuile" data-s="${s.id}" style="text-align:left;cursor:pointer;border:${st.choix === s.id ? '2px solid var(--terre)' : '1px solid var(--ligne)'}"><span class="em">${s.em}</span><div><h3>${esc(s.nom)}</h3><p>${esc(s.role)}</p></div></button>`).join('')}</div>
    <div class="rangee espace"><a class="btn leger" href="#/roman/${r.id}/carnet">🗒️ Relire le carnet</a></div>`;
  $$('[data-s]').forEach((b) => b.addEventListener('click', () => {
    const s = r.suspects.find((x) => x.id === b.dataset.s);
    if (!confirm(`Tu désignes ${s.nom}, ${s.role} ?`)) return;
    st.choix = s.id; save();
    location.hash = `#/roman/${r.id}/${dernierChap(r)}`;
  }));
}
