'use strict';
/* ============ Grammaire et conjugaison ============ */

function tableConj(inf, temps) {
  const v = VERBE[inf], t = TEMPS.find((x) => x.id === temps), formes = conjuguer(v, temps);
  const lignes = formes.map((f, p) => {
    if (temps === 'impe' && p === 0) return '';
    if (p === 4 && !S.reglages.vosotros) return '';
    return `<tr class="${p === 4 ? 'vos' : ''}"><td>${PERSONNES[p]}${p === 4 ? ' <small>(Esp.)</small>' : ''}</td><td>${esc(f)}</td></tr>`;
  }).join('');
  return `<table class="conj"><caption>${esc(inf)} · <span style="font-weight:500;color:var(--gris)">${esc(t.fr)}</span></caption>${lignes}</table>`;
}

/* ---------- Exercices ---------- */
LECONS.forEach((l) => l.exos.forEach((x) => { x.lecon = l.id; }));
function etapeExo(x) {
  const trou = '<span class="trou">…</span>';
  const phrase = avecTrou(x.es, x.rep, trou);
  if (x.choix) {
    return { type: 'qcm', consigne: 'Complète la phrase', enonce: `<span class="es">${phrase}</span>`, choix: [x.rep, ...x.choix], ok: x.rep, lecon: x.lecon, sonApres: x.es, apres: `<span class="es">${esc(x.es)}</span> ${boutonSon(x.es)}<br>${esc(x.expl || '')}` };
  }
  return { type: 'saisie', consigne: 'Complète la phrase', enonce: `<span class="es">${phrase}</span>${x.ind ? ` <small style="color:var(--gris)">(${esc(x.ind)})</small>` : ''}`, attendus: [x.rep], lecon: x.lecon, placeholder: 'Le mot qui manque', sonApres: x.es, apres: `<span class="es">${esc(x.es)}</span> ${boutonSon(x.es)}<br>${esc(x.expl || '')}` };
}
function exosPourSeance(n) {
  let lecons = LECONS.filter((l) => S.lecons[l.id] !== undefined);
  if (lecons.length < 2) lecons = lecons.concat(LECONS.filter((l) => S.lecons[l.id] === undefined).slice(0, 3));
  return melange(lecons.flatMap((l) => l.exos)).slice(0, n).map(etapeExo);
}

const TEMPS_PRATIQUE = ['indef', 'indef', 'imp', 'perf', 'plus', 'sp', 'sp', 'si', 'cond', 'fut', 'pres'];
function etapeConj(opt = {}) {
  const verbes = opt.verbes || VERBES.filter((v) => v.inf !== 'haber').map((v) => v.inf);
  const inf = hasard(verbes), v = VERBE[inf];
  const temps = hasard(opt.temps || TEMPS_PRATIQUE);
  let p;
  do { p = Math.floor(Math.random() * 6); } while ((temps === 'impe' && p === 0) || (p === 4 && (!S.reglages.vosotros || Math.random() < 0.6)));
  const forme = conjuguer(v, temps)[p], t = TEMPS.find((x) => x.id === temps);
  const attendus = [forme];
  // « él / ella / usted » : on accepte la forme seule ; pour l'impératif, idem
  return {
    type: 'saisie', conj: inf + '|' + temps, consigne: 'Conjugue', placeholder: 'La forme conjuguée',
    enonce: `<span class="es">${esc(inf)}</span> <small style="color:var(--gris)">(${esc(v.fr)})</small><br><b>${esc(t.fr)}</b> <small style="color:var(--gris)">· ${esc(t.es)}</small> · <b>${esc(PERSONNES[p])}</b>`,
    attendus, sonApres: forme,
    apres: `<div class="tableaux" style="grid-template-columns:minmax(0,320px)">${tableConj(inf, temps)}</div>`,
  };
}

/* ---------- Page Grammaire ---------- */
routes.grammaire = function (id, mode) {
  if (id) return mode === 'exos' ? exosLecon(id) : pageLecon(id);
  const groupes = [...new Set(LECONS.map((l) => l.groupe))];
  $('#app').innerHTML = `<h1>Grammaire</h1><p class="sous">Des leçons courtes, des exemples à écouter, puis des exercices. Le score de chaque leçon est gardé.</p>
    <div class="rangee"><a class="btn bleu" href="#/conjugaison">🔤 Les verbes : tableaux et conjugaison express</a></div>
    ${groupes.map((g) => `<h2 class="groupe-titre">${esc(g)}</h2><div class="grille">${LECONS.filter((l) => l.groupe === g).map((l) => {
      const sc = S.lecons[l.id];
      return `<a class="tuile terre" href="#/grammaire/${l.id}"><span class="em">${l.em}</span><div><h3>${esc(l.titre)}</h3><p>${esc(l.resume)}</p>${sc !== undefined ? `<p style="color:var(--olive);font-weight:800">Meilleur score : ${sc} %</p>` : ''}</div></a>`;
    }).join('')}</div>`).join('')}`;
};

function pageLecon(id) {
  const l = LECONS.find((x) => x.id === id);
  if (!l) { location.hash = '#/grammaire'; return; }
  const i = LECONS.indexOf(l), suiv = LECONS[i + 1];
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/grammaire">← Grammaire</a> · ${esc(l.groupe)}</div><h1>${l.em} ${esc(l.titre)}</h1><p class="sous">${esc(l.resume)}</p>
    ${l.blocs.map((b) => `<section class="carte lecon-bloc"><h2>${esc(b.h)}</h2><p>${b.p}</p>
      ${b.conj ? `<div class="tableaux">${b.conj.verbes.map((v) => tableConj(v, b.conj.temps)).join('')}</div>` : ''}
      ${b.ex ? `<ul class="exemples">${b.ex.map((x) => `<li>${boutonSon(x.es)}<div><span class="es">${esc(x.es)}</span><span class="fr">${esc(x.fr)}</span></div></li>`).join('')}</ul>` : ''}</section>`).join('')}
    <div class="carte ocre espace" style="text-align:center"><h2>À toi de jouer</h2><p>${l.exos.length} exercices sur cette leçon.</p>
      <div class="rangee centre"><a class="btn" href="#/grammaire/${l.id}/exos">Faire les exercices</a>${suiv ? `<a class="btn leger" href="#/grammaire/${suiv.id}">Leçon suivante →</a>` : ''}</div></div>`;
}

function exosLecon(id) {
  const l = LECONS.find((x) => x.id === id);
  if (!l) { location.hash = '#/grammaire'; return; }
  serieQuestions({
    titre: l.titre, retour: '#/grammaire/' + id, etapes: l.exos.map(etapeExo),
    fin: (res) => {
      const pct = Math.round((res.bons / res.total) * 100);
      S.lecons[id] = Math.max(S.lecons[id] || 0, pct); save();
      const suiv = LECONS[LECONS.indexOf(l) + 1];
      bilanSerie(res, '#/grammaire/' + id, suiv ? `<p>Ensuite : <a href="#/grammaire/${suiv.id}">${esc(suiv.titre)}</a></p>` : '');
    },
  });
}

/* ---------- Page Verbes ---------- */
const sorteVerbe = (v) => (v.yo || v.ind || v.pres || v.indef || v.spT || v.fut || v.sp) ? 'irr' : v.d ? 'voy' : irregularites(v).length ? 'part' : 'reg';
const FAMILLES_VERBES = [
  { id: 'reg', nom: 'Réguliers' }, { id: 'part', nom: 'Petites particularités (orthographe, participe)' },
  { id: 'voy', nom: 'Changement de voyelle' }, { id: 'irr', nom: 'Irréguliers' },
];
routes.conjugaison = function (inf) {
  if (inf && VERBE[inf]) return pageVerbe(inf);
  const familles = FAMILLES_VERBES.map((fam) => ({ nom: fam.nom, vs: VERBES.filter((v) => sorteVerbe(v) === fam.id) }));
  $('#app').innerHTML = `<h1>Verbes</h1><p class="sous">${VERBES.length} verbes conjugués à tous les temps. Clique sur un verbe pour voir ses tableaux.</p>
    <div class="carte ocre"><h2>Conjugaison express</h2><p>Une série de 12 formes à taper. Choisis les temps :</p>
      <div class="puces" id="tempsChoix">${TEMPS.filter((t) => t.id !== 'impe').map((t) => `<button class="puce${['indef', 'imp', 'sp', 'si'].includes(t.id) ? ' actif' : ''}" data-t="${t.id}">${esc(t.fr)}</button>`).join('')}<button class="puce" data-t="impe">Impératif</button></div>
      <button class="btn" id="goConj">Commencer</button></div>
    ${familles.map((f) => `<h2 class="groupe-titre">${esc(f.nom)}</h2><div class="verbes">${f.vs.map((v) => `<a href="#/conjugaison/${encodeURIComponent(v.inf)}">${esc(v.inf)} <small>${esc(v.fr)}</small></a>`).join('')}</div>`).join('')}`;
  $('#tempsChoix').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) b.classList.toggle('actif'); });
  $('#goConj').onclick = () => {
    const t = $$('#tempsChoix .actif').map((b) => b.dataset.t);
    if (!t.length) { toast('Choisis au moins un temps'); return; }
    location.hash = '#/jeux/conj/' + t.join(',');
  };
};

function pageVerbe(inf) {
  const v = VERBE[inf];
  $('#app').innerHTML = `<div class="fil"><a href="#/conjugaison">← Verbes</a></div>
    <h1><span class="es">${esc(inf)}</span> ${boutonSon(inf)}</h1><p class="sous">${esc(v.fr)}</p>
    <div>${irregularites(v).map((t) => `<span class="irr">${esc(t)}</span>`).join('') || '<span class="irr" style="background:var(--olive-c);color:#3d5a1f">régulier</span>'}</div>
    <p class="note">Participe passé : <b>${esc(conjuguer(v, 'perf')[0].split(' ')[1])}</b>${S.reglages.vosotros ? ' · « vosotros » ne s’emploie qu’en Espagne ; en Amérique latine, on dit « ustedes ».' : ''}</p>
    ${['ind', 'sub', 'imp'].map((m) => `<h2 class="groupe-titre">${{ ind: 'Indicatif', sub: 'Subjonctif', imp: 'Impératif' }[m]}</h2>
      <div class="tableaux">${TEMPS.filter((t) => t.mode === m).map((t) => tableConj(inf, t.id)).join('')}</div>`).join('')}
    <div class="rangee espace"><a class="btn" href="#/jeux/conj/indef,imp,sp,si,perf/${encodeURIComponent(inf)}">M’entraîner sur ce verbe</a></div>`;
}
