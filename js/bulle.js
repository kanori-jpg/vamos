'use strict';
/* ============ La bulle « Une question ? » ============
   Un bouton en bas à gauche. La question s'ouvre dans claude.ai (nouvel onglet), déjà remplie avec le contexte :
   la page où l'on est et le passage sélectionné. Rien n'est envoyé ailleurs : c'est ton compte Claude qui répond. */
(function () {
  const MAX = 1800; // longueur max de l'adresse
  let selection = '';
  const pageActuelle = () => { const t = $('#app h1'); return t ? t.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : ''; };
  const lireSelection = () => ((window.getSelection && String(window.getSelection())) || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const prompt = (question, avecContexte) => {
    let p = "J'apprends l'espagnol (niveau intermédiaire, je suis francophone). Réponds en français, simplement, avec un ou deux exemples en espagnol traduits. "
      + "Si cela change entre l'Espagne et l'Amérique latine, dis-le.";
    if (avecContexte) {
      const page = pageActuelle();
      if (page) p += `\nJe suis sur la page « ${page} » de mon site d'apprentissage.`;
      if (selection) p += `\nPassage concerné : « ${selection} »`;
    }
    return p + `\n\nMa question : ${question}`;
  };
  const exemples = ['Quand utiliser le passé simple ou l’imparfait ?', 'Pourquoi « cuando llegues » et pas « cuando llegarás » ?', 'Quelle différence entre « por » et « para » ?'];

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'question-btn'; btn.setAttribute('aria-label', 'Poser une question sur l’espagnol'); btn.textContent = '?';
  const panneau = document.createElement('div');
  panneau.className = 'question-panneau'; panneau.hidden = true;
  panneau.innerHTML = `<div class="rangee" style="justify-content:space-between"><b>Une question ?</b><button type="button" class="question-fermer" aria-label="Fermer">✕</button></div>
    <p class="sous" style="font-size:.88rem;margin:4px 0 8px">Grammaire, vocabulaire, prononciation… Ta question s’ouvre dans Claude, dans un nouvel onglet.</p>
    <div class="question-sel note" hidden></div>
    <textarea class="champ" rows="3" placeholder="Ex. : quand dit-on « ser » ou « estar » ?"></textarea>
    <div class="question-ex">${exemples.map((e) => `<button type="button" class="puce">${esc(e)}</button>`).join('')}</div>
    <label class="mv-option"><input type="checkbox" checked> Joindre la page où je suis</label>
    <button type="button" class="btn espace question-go">Demander à Claude →</button>`;
  const zone = panneau.querySelector('textarea'), sel = panneau.querySelector('.question-sel'), ctx = panneau.querySelector('input');
  const ouvrir = () => {
    panneau.hidden = false; btn.classList.add('ouvert');
    sel.hidden = !selection; sel.textContent = selection ? `Passage sélectionné : « ${selection} »` : '';
    zone.focus();
  };
  const fermer = () => { panneau.hidden = true; btn.classList.remove('ouvert'); };
  // On garde le texte sélectionné avant que le clic sur le bouton ne l'efface
  btn.addEventListener('pointerdown', () => { selection = lireSelection(); });
  btn.addEventListener('click', () => (panneau.hidden ? ouvrir() : fermer()));
  panneau.querySelector('.question-fermer').addEventListener('click', fermer);
  panneau.querySelectorAll('.question-ex button').forEach((b) => b.addEventListener('click', () => { zone.value = b.textContent; zone.focus(); }));
  panneau.querySelector('.question-go').addEventListener('click', () => {
    const q = zone.value.trim();
    if (!q) { zone.focus(); return; }
    let url = 'https://claude.ai/new?q=' + encodeURIComponent(prompt(q, ctx.checked));
    if (url.length > MAX) url = 'https://claude.ai/new?q=' + encodeURIComponent(prompt(q, false)).slice(0, MAX);
    window.open(url, '_blank', 'noopener');
    zone.value = ''; fermer();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panneau.hidden) fermer(); });
  document.body.append(btn, panneau);
})();
