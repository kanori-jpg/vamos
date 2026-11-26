'use strict';
/* ============ Le bilan de la semaine (#/bilan) ============
   Chaque lundi, on photographie quelques compteurs (S.hebdo). La semaine suivante, la différence donne le bilan,
   gardé dans S.bilans[lundi]. Au premier passage de la semaine, l'accueil annonce le bilan de la semaine écoulée. */
const lundiDe = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dateLocale(x); };
const nomJour = (k) => new Date(k + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short' });
const dateCourte = (k) => new Date(k + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

function compteursHebdo() {
  const cartes = Object.values(S.cartes);
  return {
    cartes: cartes.length, acquises: cartes.filter((c) => c.b >= 5).length, lecons: Object.keys(S.lecons).length,
    textes: Object.keys(S.lus).length, articles: (S.presse || []).length,
    fins: Object.values(S.roles || {}).reduce((t, l) => t + l.length, 0),
    chapitres: ROMANS.reduce((t, r) => t + r.chapitres.filter((c) => chapitreReussi(r, c.num)).length, 0),
    paliers: Object.values(S.paliers || {}).filter((p) => p.reussi).length,
  };
}
const LIBELLES_HEBDO = [
  ['cartes', '🃏', 'nouvelles cartes'], ['acquises', '🌳', 'cartes bien ancrées'], ['lecons', '📐', 'leçons travaillées'],
  ['textes', '📖', 'textes lus'], ['articles', '🗞️', 'articles du jour'], ['fins', '🎭', 'fins de jeux de rôle'],
  ['chapitres', '🎸', 'chapitres du roman'], ['paliers', '📝', 'contrôles réussis'],
];
const joursSemaine = (lundi) => [...Array(7)].map((_, i) => { const k = plusJours(i, lundi); return { k, xp: S.jours[k] || 0 }; });

// À chaque ouverture : si une nouvelle semaine a commencé, on clôt la précédente
function majHebdo() {
  const lundi = lundiDe();
  S.bilans = S.bilans || {};
  if (S.hebdo && S.hebdo.lundi === lundi) return;
  if (S.hebdo && S.hebdo.lundi < lundi) {
    const avant = S.hebdo.base, apres = compteursHebdo(), diff = {};
    Object.keys(apres).forEach((k) => { diff[k] = Math.max(0, apres[k] - (avant[k] || 0)); });
    const jours = joursSemaine(S.hebdo.lundi);
    S.bilans[S.hebdo.lundi] = { ...diff, xp: jours.reduce((t, j) => t + j.xp, 0), joursActifs: jours.filter((j) => j.xp > 0).length };
    if (S.bilans[S.hebdo.lundi].xp > 0) S.bilanAVoir = S.hebdo.lundi;
  }
  S.hebdo = { lundi, base: compteursHebdo() };
  save();
}

function carteSemaine(lundi, b, titre) {
  const jours = joursSemaine(lundi), max = Math.max(S.objectif, ...jours.map((j) => j.xp));
  const lignes = LIBELLES_HEBDO.filter(([k]) => b[k] > 0);
  return `<div class="carte accent"><p class="consigne">${titre}</p><h2>Semaine du ${dateCourte(lundi)}</h2>
    <div class="stats"><div class="stat"><b>${b.xp}</b><span>XP</span></div><div class="stat"><b>${b.joursActifs} / 7</b><span>jours actifs</span></div></div>
    <div class="barres-semaine">${jours.map((j) => `<div><i style="height:${Math.max(3, (j.xp / max) * 100)}%" class="${j.xp >= S.objectif ? 'plein' : ''}" title="${j.xp} XP"></i><span>${nomJour(j.k)}</span></div>`).join('')}</div>
    ${lignes.length ? `<ul class="liste-mots">${lignes.map(([k, em, nom]) => `<li><span>${em}</span><div>${nom}</div><b>+${b[k]}</b></li>`).join('')}</ul>` : '<p class="sous">Rien de nouveau dans le compteur pour l’instant.</p>'}</div>`;
}

// Trois idées pour la semaine qui vient, tirées de la progression
function objectifsSemaine() {
  const idees = [];
  const dues = cartesDues().length;
  if (dues) idees.push(`🃏 Revoir tes ${dues} carte${dues > 1 ? 's' : ''} en attente.`);
  const etapes = etapesParcours(), i = etapes.findIndex((e) => !etatEtape(e).fait);
  if (i >= 0) idees.push(`🧭 Avancer dans ton parcours : « ${etapes[i].titre} ».`);
  const faible = LECONS.filter((l) => S.lecons[l.id] !== undefined && S.lecons[l.id] < 70).sort((a, b) => S.lecons[a.id] - S.lecons[b.id])[0];
  if (faible) idees.push(`📐 Refaire les exercices de « ${faible.titre} » (${S.lecons[faible.id]} %).`);
  const r = ROMANS[0], proch = r.chapitres.find((c) => !chapitreReussi(r, c.num));
  if (proch) idees.push(`🎸 Lire le chapitre ${proch.num} de « ${r.titre} ».`);
  const role = ROLES.find((x) => !((S.roles || {})[x.id] || []).length);
  if (role) idees.push(`🎭 Jouer la scène « ${role.titre} ».`);
  idees.push(`⭐ Atteindre ton objectif de ${S.objectif} XP au moins 5 jours.`);
  return idees.slice(0, 3);
}

routes.bilan = function () {
  majHebdo();
  const passees = Object.keys(S.bilans || {}).sort().reverse();
  const derniere = S.bilanAVoir || passees[0];
  if (S.bilanAVoir) { delete S.bilanAVoir; save(); }
  // La semaine en cours, comptée depuis lundi
  const base = S.hebdo.base, now = compteursHebdo(), encours = {};
  Object.keys(now).forEach((k) => { encours[k] = Math.max(0, now[k] - (base[k] || 0)); });
  const jours = joursSemaine(S.hebdo.lundi);
  encours.xp = jours.reduce((t, j) => t + j.xp, 0); encours.joursActifs = jours.filter((j) => j.xp > 0).length;
  const prec = derniere && S.bilans[derniere];
  let compare = '';
  if (prec) {
    const d = encours.xp - prec.xp;
    compare = `<p class="note">${d >= 0 ? `📈 Déjà ${d} XP de plus que la semaine dernière.` : `Encore ${-d} XP pour égaler la semaine dernière.`}</p>`;
  }
  $('#app').className = 'page etroite';
  $('#app').innerHTML = `<div class="fil"><a href="#/progres">← Mes progrès</a></div><h1>📊 Bilan de la semaine</h1>
    ${prec ? carteSemaine(derniere, prec, 'La semaine dernière') : '<div class="carte"><p>Ton premier bilan complet arrivera lundi prochain. En attendant, voici ta semaine en cours.</p></div>'}
    <div class="espace">${carteSemaine(S.hebdo.lundi, encours, 'Cette semaine, jusqu’ici')}</div>${compare}
    <div class="carte ocre espace"><h2>Idées pour cette semaine</h2><ul class="taches">${objectifsSemaine().map((t) => `<li><a><span class="coche">•</span><span>${esc(t)}</span></a></li>`).join('')}</ul></div>
    ${passees.length > 1 ? `<h2 class="groupe-titre">Les semaines passées</h2><ul class="liste-mots carte">${passees.map((k) => `<li><div>Semaine du ${dateCourte(k)}</div><span class="niveau-carte">${S.bilans[k].joursActifs} j</span><b>${S.bilans[k].xp} XP</b></li>`).join('')}</ul>` : ''}`;
};
