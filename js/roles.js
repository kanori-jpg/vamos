'use strict';
/* ============ Jeux de rôle (#/roles) ============
   La conversation s'affiche comme une discussion : le personnage parle (avec le son), tu choisis ta réponse,
   et chaque réponse mène ailleurs. S.roles[id] = liste des fins découvertes. */
const finsDe = (r) => Object.entries(r.noeuds).filter(([, n]) => n.fin).map(([k, n]) => ({ id: k, ...n }));

routes.roles = function (id) {
  S.roles = S.roles || {};
  const r = ROLES.find((x) => x.id === id);
  if (r) return scene(r);
  $('#app').innerHTML = `<div class="fil"><a href="#/jeux">← Jeux</a></div><h1>🎭 Jeux de rôle</h1>
    <p class="sous">Tu joues ton propre rôle, en espagnol : tes réponses changent la suite de l’histoire. Chaque scène a plusieurs fins, à toi de toutes les découvrir.</p>
    <div class="grille">${ROLES.map((r) => {
      const fins = finsDe(r), vues = (S.roles[r.id] || []).length;
      return `<a class="tuile" href="#/roles/${r.id}" style="border-top:5px solid ${r.c1}"><span class="em" style="background:linear-gradient(135deg,${r.c1}33,${r.c2}44)">${r.em}</span><div><h3>${esc(r.titre)}</h3><p>📍 ${esc(r.lieu)} · ${esc(r.perso)}</p><p style="color:${vues ? 'var(--olive)' : 'var(--gris)'};font-weight:800">${vues} / ${fins.length} fin${fins.length > 1 ? 's' : ''} découverte${vues > 1 ? 's' : ''}</p></div></a>`;
    }).join('')}</div>`;
};

function scene(r) {
  const app = $('#app');
  app.className = 'page etroite';
  let voirTrad = !!S.reglages.tradRoles;
  app.innerHTML = `<div class="fil"><a href="#/roles">← Jeux de rôle</a></div>
    <div class="scene-entete" style="background:linear-gradient(135deg,${r.c1},${r.c2})">
      <div class="scene-perso">${r.persoEm}</div>
      <div><p class="consigne" style="color:#fff;opacity:.85">📍 ${esc(r.lieu)}</p><h1 style="color:#fff;margin:0">${esc(r.titre)}</h1><p style="margin:4px 0 0;opacity:.9">${esc(r.intro)}</p></div>
    </div>
    <div class="rangee" style="justify-content:space-between;margin:10px 0"><span class="sous">Tu parles avec ${esc(r.perso)}.</span><button class="puce${voirTrad ? ' actif' : ''}" id="tradRoles">Traduction de mes réponses</button></div>
    <div class="dialogue" id="dialogue"></div><div id="choixRole"></div>`;
  const dial = $('#dialogue'), zone = $('#choixRole');
  $('#tradRoles').onclick = (e) => { voirTrad = !voirTrad; S.reglages.tradRoles = voirTrad; save(); e.currentTarget.classList.toggle('actif', voirTrad); zone.classList.toggle('sans-trad', !voirTrad); };
  zone.classList.toggle('sans-trad', !voirTrad);
  const bulle = (cote, es, fr, note) => {
    const d = document.createElement('div');
    d.className = 'bulle-dial ' + cote;
    d.innerHTML = `${cote === 'lui' ? `<span class="qui">${r.persoEm}</span>` : ''}<div><span class="es">${esc(es)}</span> ${boutonSon(es)}<details><summary>traduction</summary>${esc(fr)}</details>${note ? `<div class="note">${esc(note)}</div>` : ''}</div>`;
    dial.appendChild(d);
    d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const aller = (cle) => {
    const n = r.noeuds[cle];
    if (n.fin) return finScene(r, cle, n, zone);
    bulle('lui', n.es, n.fr, n.n);
    jouer(n.es, { silencieux: true });
    zone.innerHTML = `<p class="consigne" style="margin-top:14px">Ta réponse :</p><div class="choix">${n.choix.map((c, i) => `<button type="button" data-c="${i}"><span class="es" style="font-family:var(--texte)">${esc(c.es)}</span><small class="trad-choix">${esc(c.fr)}</small></button>`).join('')}</div>`;
    $$('[data-c]', zone).forEach((b) => b.addEventListener('click', () => {
      const c = n.choix[+b.dataset.c];
      zone.innerHTML = '';
      bulle('moi', c.es, c.fr);
      jouer(c.es, { silencieux: true }).then(() => setTimeout(() => { if (dial.isConnected) aller(c.suite); }, 500));
    }));
  };
  aller(r.debut);
}

function finScene(r, cle, n, zone) {
  const vues = S.roles[r.id] = S.roles[r.id] || [];
  const nouvelle = !vues.includes(cle);
  if (nouvelle) { vues.push(cle); save(); gagner(10 * n.etoiles); bonusPesetas(2 * n.etoiles); }
  const fins = finsDe(r);
  zone.innerHTML = `<div class="carte accent fete espace"><div class="gros">${n.em}</div><h2>${esc(n.titre)}</h2>
    <p style="font-size:1.4rem;letter-spacing:4px">${'★'.repeat(n.etoiles)}<span style="opacity:.25">${'★'.repeat(3 - n.etoiles)}</span></p>
    <p>${esc(n.fr)}</p>${nouvelle ? `<p><b>Nouvelle fin découverte · +${10 * n.etoiles} XP · +${2 * n.etoiles} ₧</b></p>` : ''}
    <p class="sous">Fins découvertes : ${fins.map((f) => vues.includes(f.id) ? f.em : '❔').join(' ')} (${vues.length} / ${fins.length})</p>
    <div class="rangee centre"><button class="btn" type="button" onclick="routeur()">Rejouer la scène</button><a class="btn leger" href="#/roles">Autres scènes</a></div></div>`;
  zone.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
