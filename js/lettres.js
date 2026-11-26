'use strict';
/* ============ Les correspondants (#/lettres) ============
   Chaque correspondant écrit une lettre ; tu réponds en choisissant tes phrases.
   La lettre suivante arrive le lendemain de ta réponse et commence par réagir à ta réponse à la 1re question.
   État : S.lettres[id] = { rep: { num: { d: date, choix: [clé question 1, clé question 2] } } } */
const etatLettres = (c) => { S.lettres = S.lettres || {}; S.lettres[c.id] = S.lettres[c.id] || { rep: {} }; return S.lettres[c.id]; };
// Une lettre est arrivée si c'est la première, ou si on a répondu à la précédente avant aujourd'hui
function lettreArrivee(c, num) {
  if (num === 1) return true;
  const r = etatLettres(c).rep[num - 1];
  return !!(r && r.d < auj());
}
const lettreAttente = (c) => c.lettres.find((l) => lettreArrivee(c, l.num) && !etatLettres(c).rep[l.num]);
function statutCorrespondant(c) {
  const st = etatLettres(c), a = lettreAttente(c);
  if (a) return { em: '💌', txt: a.num === 1 ? 'Première lettre à lire' : 'Nouvelle lettre !', nouvelle: true };
  const n = Object.keys(st.rep).length;
  if (n >= c.lettres.length) return { em: '✅', txt: 'Correspondance terminée' };
  return { em: '📭', txt: 'Sa réponse arrive demain' };
}
const nouvellesLettres = () => CORRESPONDANTS.filter((c) => lettreAttente(c)).length;

const phraseLettre = (p) => `<p class="lt-phrase"><span class="es">${esc(p.es)}</span> ${boutonSon(p.es)}<span class="fr">${esc(p.fr)}</span></p>`;

routes.lettres = function (id) {
  const c = CORRESPONDANTS.find((x) => x.id === id);
  if (!c) {
    $('#app').innerHTML = `<h1>✉️ Mes correspondants</h1><p class="sous">Des Espagnols et des Latino-Américains t’écrivent. Lis chaque lettre, puis réponds en choisissant tes phrases : la lettre suivante tient compte de ta réponse, et elle arrive le lendemain.</p>
      <div class="grille deux">${CORRESPONDANTS.map((x) => { const s = statutCorrespondant(x); return `<a class="tuile" href="#/lettres/${x.id}" style="border-top:5px solid ${x.couleur}"><span class="em">${x.em}</span><div><h3>${x.pays} ${esc(x.nom)}</h3><p>${esc(x.desc)}</p><p style="font-weight:800;color:${s.nouvelle ? 'var(--terre)' : 'var(--gris)'}">${s.em} ${esc(s.txt)}</p></div></a>`; }).join('')}</div>`;
    return;
  }
  const st = etatLettres(c);
  const app = $('#app');
  app.className = 'page etroite';
  const blocs = [];
  for (const l of c.lettres) {
    if (!lettreArrivee(c, l.num)) break;
    const prec = st.rep[l.num - 1], ouv = prec && l.ouverture[prec.choix[0]];
    blocs.push(`<article class="lettre" style="--c:${c.couleur}"><header><span>${c.em} <b>${esc(c.nom)}</b> · ${esc(l.titre)}</span><small>Lettre ${l.num}</small></header>
      ${ouv ? phraseLettre(ouv) : ''}${l.phrases.map(phraseLettre).join('')}
      <div class="lt-questions">${l.questions.map((q) => `<p class="lt-q">❓ <span class="es">${esc(q.es)}</span> ${boutonSon(q.es)}<span class="fr">${esc(q.fr)}</span></p>`).join('')}</div></article>`);
    const r = st.rep[l.num];
    if (r) {
      const opts = l.questions.map((q, k) => q.options.find((o) => o.cle === r.choix[k])).filter(Boolean);
      blocs.push(`<article class="lettre moi"><header><span>✍️ <b>Ta réponse</b></span><small>${dateFr(r.d)}</small></header>${phraseLettre(c.salut)}${opts.map(phraseLettre).join('')}${phraseLettre(c.fin)}</article>`);
    } else {
      blocs.push(`<div class="carte ocre" id="repondre"><h2>Ta réponse</h2><p class="sous">Choisis une phrase pour chaque question. Tu peux écouter chaque réponse avant de choisir.</p>
        ${l.questions.map((q, k) => `<p><b>${esc(q.fr)}</b></p><div class="choix" data-q="${k}">${q.options.map((o) => `<button type="button" data-cle="${o.cle}"><span class="es" style="font-family:var(--texte)">${esc(o.es)}</span> <small class="trad-choix">${esc(o.fr)}</small></button>`).join('')}</div>`).join('')}
        <div id="apercu"></div></div>`);
    }
  }
  const s = statutCorrespondant(c);
  app.innerHTML = `<div class="fil"><a href="#/lettres">← Mes correspondants</a></div><h1>${c.em} ${esc(c.nom)} ${c.pays}</h1><p class="sous">${esc(c.desc)}</p>
    <div class="rangee" style="margin-bottom:10px"><button class="puce${S.reglages.tradCachee ? '' : ' actif'}" id="ltTrad">Traduction</button></div>
    <div id="fil-lettres" class="${S.reglages.tradCachee ? 'cache-trad' : ''}">${blocs.join('')}</div>
    ${s.nouvelle ? '' : `<p class="vide">${s.em} ${esc(s.txt)}</p>`}`;
  $('#ltTrad').onclick = (e) => { const on = $('#fil-lettres').classList.toggle('cache-trad'); e.currentTarget.classList.toggle('actif', !on); S.reglages.tradCachee = on; save(); };
  const zone = $('#repondre');
  if (!zone) return;
  const l = lettreAttente(c), choix = [];
  zone.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cle]');
    if (b && !e.target.closest('.son')) {
      const k = +b.closest('[data-q]').dataset.q;
      choix[k] = b.dataset.cle;
      $$('button', b.parentNode).forEach((x) => x.classList.toggle('bon', x === b));
      jouer(l.questions[k].options.find((o) => o.cle === b.dataset.cle).es, { silencieux: true });
      if (choix.filter(Boolean).length === l.questions.length) {
        const opts = l.questions.map((q, i) => q.options.find((o) => o.cle === choix[i]));
        $('#apercu').innerHTML = `<article class="lettre moi espace"><header><span>✍️ <b>Ta lettre</b></span></header>${phraseLettre(c.salut)}${opts.map(phraseLettre).join('')}${phraseLettre(c.fin)}</article>
          <button class="btn espace" id="envoyer">📮 Envoyer à ${esc(c.nom)}</button>`;
        $('#envoyer').onclick = () => {
          st.rep[l.num] = { d: auj(), choix: choix.slice() }; save(); gagner(20);
          toast(l.num < c.lettres.length ? `📮 Envoyé ! ${c.nom} te répondra demain. +20 XP` : `📮 Envoyé ! +20 XP`);
          routeur();
        };
      }
    }
  });
};
