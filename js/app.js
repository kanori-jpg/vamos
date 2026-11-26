'use strict';
/* ============ ¡Vamos! — le cœur du site ============
   Progression (localStorage, jamais remise à zéro), sons, navigation, séries de questions, accueil. */

/* ---------- Progression ---------- */
const CLE = 'vamos';
const DEFAUT = () => ({
  v: 1, xp: 0, jours: {}, objectif: 100, cartes: {}, etoiles: [], seance: '', lecons: {}, lus: {},
  jeux: {}, motcache: {}, sonsAvis: {}, reglages: { vitesse: 1, vosotros: true, voixAm: false, theme: 'fusion', moment: 'auto' },
  creee: new Date().toISOString(),
});
let S = DEFAUT();
function charger() {
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return;
    const lu = JSON.parse(brut);
    // On garde tout ce qui est enregistré et on ajoute seulement les champs nouveaux
    S = { ...DEFAUT(), ...lu, reglages: { ...DEFAUT().reglages, ...(lu.reglages || {}) } };
  } catch (e) { console.warn('Progression illisible, rien n’est effacé', e); }
  // Les sons refaits par Claude depuis la dernière visite : on retire leur 🚩
  S.sonsRefaitVu = S.sonsRefaitVu || {};
  Object.entries(window.SONS_REFAITS || {}).forEach(([k, n]) => {
    if (S.sonsRefaitVu[k] === n) return;
    delete S.sonsAvis[k]; S.sonsRefaitVu[k] = n;
  });
}
function save() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { toast('⚠️ Impossible d’enregistrer la progression sur cet appareil'); }
}

/* ---------- Dates ---------- */
const dateLocale = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const auj = () => dateLocale(new Date());
function plusJours(n, depuis) { const d = depuis ? new Date(depuis + 'T12:00:00') : new Date(); d.setDate(d.getDate() + n); return dateLocale(d); }
function serie() {
  let n = 0, j = auj();
  if (!S.jours[j]) j = plusJours(-1);
  while (S.jours[j] > 0) { n++; j = plusJours(-1, j); }
  return n;
}
const xpDuJour = () => S.jours[auj()] || 0;

function gagner(xp) {
  if (!xp) return;
  S.xp += xp; S.jours[auj()] = (S.jours[auj()] || 0) + xp; save(); compteurs();
  if (typeof verifierBadges === 'function') verifierBadges();
}

/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NFC = (s) => String(s).normalize('NFC');
function melange(t) { const a = t.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const hasard = (t) => t[Math.floor(Math.random() * t.length)];
const sansAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
// Pour comparer une réponse : minuscules, sans ponctuation ni espaces en trop (les accents comptent à part)
const nettoyer = (s) => NFC(s).toLowerCase().replace(/[¿¡?!.,;:«»"“”()—–-]/g, ' ').replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
function comparer(reponse, attendus) {
  const r = nettoyer(reponse);
  if (!r) return 'faux';
  const liste = [].concat(attendus).map(nettoyer);
  if (liste.includes(r)) return 'bon';
  // La ñ n'est pas un accent : « ano » n'est pas « año »
  const sa = (x) => sansAccents(x.replace(/ñ/g, '\u0001')).replace(/\u0001/g, 'ñ');
  if (liste.some((a) => sa(a) === sa(r))) return 'presque';
  return 'faux';
}
// Différence mot par mot entre la réponse et l'attendu (pour la dictée)
function diffMots(reponse, attendu) {
  const a = attendu.split(/\s+/), r = nettoyer(reponse).split(' ');
  return a.map((mot, i) => {
    const m = nettoyer(mot);
    if (r[i] === m) return esc(mot);
    if (r[i] && sansAccents(r[i]) === sansAccents(m)) return `<ins title="attention à l’accent">${esc(mot)}</ins>`;
    return `<del title="tu as écrit : ${esc(r[i] || '—')}">${esc(mot)}</del>`;
  }).join(' ');
}
// Remplace la première occurrence d'un morceau de phrase (mot entier) par un trou
function avecTrou(phrase, morceau, rempl) {
  const lettre = /\p{L}/u;
  let i = -1, de = 0;
  while ((i = phrase.indexOf(morceau, de)) >= 0) {
    const av = phrase[i - 1], ap = phrase[i + morceau.length];
    if (!(av && lettre.test(av)) && !(ap && lettre.test(ap))) break;
    de = i + 1;
  }
  if (i < 0) return esc(phrase);
  return esc(phrase.slice(0, i)) + rempl + esc(phrase.slice(i + morceau.length));
}

let minuteurToast;
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false;
  clearTimeout(minuteurToast); minuteurToast = setTimeout(() => { t.hidden = true; }, 3200);
}

/* ---------- Sons ---------- */
// audio/sons.js donne window.SONS = { "texte": "fichier.mp3" } ; sinon, la voix du navigateur prend le relais
const SONS = window.SONS || {};
const SONS_AM = window.SONS_AM || {};
let audioEnCours = null;
function voixNavigateur(texte, vitesse) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = 'es-ES'; u.rate = 0.95 * vitesse;
  const v = speechSynthesis.getVoices().find((x) => x.lang === 'es-ES') || speechSynthesis.getVoices().find((x) => x.lang.startsWith('es'));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function jouer(texte, opt = {}) {
  const k = NFC(texte).trim();
  const vitesse = (opt.lent ? 0.72 : 1) * (S.reglages.vitesse || 1);
  const fichier = (opt.am && SONS_AM[k]) || SONS[k];
  if (audioEnCours) { audioEnCours.pause(); audioEnCours = null; }
  if (!fichier) { voixNavigateur(k, vitesse); return Promise.resolve(); }
  return new Promise((ok) => {
    const a = new Audio('audio/' + fichier);
    a.playbackRate = vitesse; a.preservesPitch = true;
    a.onended = () => { audioEnCours = null; ok(); };
    a.onerror = () => { voixNavigateur(k, vitesse); ok(); };
    audioEnCours = a;
    a.play().then(() => { if (!opt.silencieux) bulleSon(k); }).catch(() => ok());
  });
}
const boutonSon = (es, opt = {}) => `<button class="son${opt.lent ? ' lent' : ''}" type="button" data-son="${esc(es)}"${opt.lent ? ' data-lent="1"' : ''}${opt.am ? ' data-am="1"' : ''} title="${opt.lent ? 'Écouter lentement' : 'Écouter'}" aria-label="Écouter">${opt.lent ? '🐢' : '🔊'}</button>`;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-son]');
  if (!b) return;
  e.stopPropagation();
  jouer(b.dataset.son, { lent: !!b.dataset.lent, am: !!b.dataset.am });
}, true);

// Après chaque son généré : une petite bulle pour le signaler s'il est mal prononcé
const SERVEUR_LOCAL = location.protocol.startsWith('http') && ['localhost', '127.0.0.1'].includes(location.hostname);
let minuteurBulle;
function bulleSon(texte) {
  let b = $('#bulleSon');
  if (!b) { b = document.createElement('div'); b.id = 'bulleSon'; b.className = 'bulle-son'; document.body.appendChild(b); }
  const deja = S.sonsAvis[texte] === 'faux';
  b.innerHTML = deja ? `🚩 Signalé <button type="button" data-annule>Annuler</button>` : `Mal prononcé ? <button type="button" data-signale>🚩 Signaler</button>`;
  b.hidden = false;
  b.onclick = (e) => {
    if (e.target.closest('[data-signale]')) { signalerSon(texte, true); b.hidden = true; }
    if (e.target.closest('[data-annule]')) { signalerSon(texte, false); b.hidden = true; }
  };
  clearTimeout(minuteurBulle); minuteurBulle = setTimeout(() => { b.hidden = true; }, 6000);
}
async function envoyerAvis(texte, avis) {
  if (!SERVEUR_LOCAL) return false;
  try {
    const r = await fetch('api/signalements', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ es: texte, avis, fichier: SONS[texte] || '' }) });
    return r.ok;
  } catch (e) { return false; }
}
function signalerSon(texte, faux) {
  if (faux) S.sonsAvis[texte] = 'faux'; else delete S.sonsAvis[texte];
  save();
  envoyerAvis(texte, faux ? 'faux' : 'aucun').then((ok) => {
    if (faux) toast(ok ? '🚩 Son signalé : dis à Claude « j’ai signalé des sons »' : '🚩 Son signalé (liste à copier dans Mes progrès › Sons)');
  });
}

/* ---------- Navigation ---------- */
const MENU = [
  { h: '#/', nom: 'Hoy', em: '☀️', vue: '' },
  { h: '#/parcours', nom: 'Parcours', em: '🧭', vue: 'parcours' },
  { h: '#/seance', nom: 'Séance', em: '🌅', vue: 'seance' },
  { h: '#/cartes', nom: 'Cartes', em: '🃏', vue: 'cartes' },
  { h: '#/grammaire', nom: 'Grammaire', em: '📐', vue: 'grammaire' },
  { h: '#/conjugaison', nom: 'Verbes', em: '🔤', vue: 'conjugaison' },
  { h: '#/jeux', nom: 'Jeux', em: '🎲', vue: 'jeux' },
  { h: '#/lire', nom: 'Lire', em: '📖', vue: 'lire' },
  { h: '#/ecouter', nom: 'Écouter', em: '🎧', vue: 'ecouter' },
  { h: '#/dictionnaire', nom: 'Dico', em: '📚', vue: 'dictionnaire' },
  { h: '#/culture', nom: 'Culture', em: '🌎', vue: 'culture' },
];
const BARRE = ['', 'cartes', 'grammaire', 'jeux', 'lire'];
const routes = { '': accueil, plus: pagePlus };
// Sur téléphone, la barre du bas n'a que 5 places : le reste est ici
function pagePlus() {
  const pages = [...MENU.filter((m) => !BARRE.includes(m.vue) || m.vue === 'seance'),
    { h: '#/vie', nom: 'Histoires de la vie', em: '🗣️' }, { h: '#/badges', nom: 'Mes badges', em: '🏅' },
    { h: '#/resistent', nom: 'Ce qui résiste', em: '🧱' }, { h: '#/lettres', nom: 'Mes correspondants', em: '✉️' }, { h: '#/nombres', nom: 'Les nombres en vrai', em: '🔢' },
    { h: '#/familles', nom: 'Familles de mots', em: '🌳' }, { h: '#/voix', nom: 'Ma voix', em: '🎙️' },
    { h: '#/patio', nom: 'Mi patio', em: '🪴' }, { h: '#/expressions', nom: 'L’expression du jour', em: '💬' }, { h: '#/presse', nom: 'L’article du jour', em: '🗞️' }, { h: '#/roman', nom: 'Les romans', em: '📚' }, { h: '#/roles', nom: 'Jeux de rôle', em: '🎭' },
    { h: '#/bilan', nom: 'Bilan de la semaine', em: '📊' }, { h: '#/niveau', nom: 'Test de niveau', em: '🎓' },
    { h: '#/progres', nom: 'Mes progrès', em: '📈' }, { h: '#/apparence', nom: 'Apparence', em: '🎨' }, { h: '#/credits', nom: 'Crédits', em: 'ℹ️' }];
  $('#app').innerHTML = `<h1>Plus</h1><div class="grille">${pages.map((m) => `<a class="tuile" href="${m.h}"><span class="em">${m.em}</span><div><h3>${esc(m.nom)}</h3></div></a>`).join('')}</div>`;
}
let vueActuelle = '';

function compteurs() {
  const z = $('#compteurs');
  if (z) z.innerHTML = `<a class="pastille" href="#/progres" title="Série de jours">🔥 ${serie()}</a><a class="pastille" href="#/progres" title="Points gagnés aujourd’hui / objectif">⭐ ${xpDuJour()}/${S.objectif}</a><a class="pastille" href="#/patio" title="Tes pesetas, pour décorer ton patio">₧ ${pesetas()}</a>`;
}
function menus() {
  const vue = vueActuelle;
  const actif = (m) => (m.vue === vue || (m.vue === 'lire' && vue === 'histoire')) ? ' class="actif"' : '';
  // La séance du jour est déjà en grand sur l'accueil : on la garde hors du menu du haut pour qu'il tienne sur une ligne
  $('#nav').innerHTML = MENU.filter((m) => m.vue !== 'seance' && m.vue !== 'conjugaison').map((m) => `<a href="${m.h}"${actif(m)}>${m.nom}</a>`).join('') + `<a href="#/plus"${vue === 'plus' ? ' class="actif"' : ''}>☰ Plus</a>`;
  const autres = !BARRE.includes(vue);
  $('#barre').innerHTML = MENU.filter((m) => BARRE.includes(m.vue)).map((m) => `<a href="${m.h}"${actif(m)}><span>${m.em}</span>${m.nom}</a>`).join('')
    + `<a href="#/plus"${autres && vue !== 'histoire' ? ' class="actif"' : ''}><span>☰</span>Plus</a>`;
}
function routeur() {
  const [vue = '', ...args] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  vueActuelle = vue;
  if (audioEnCours) { audioEnCours.pause(); audioEnCours = null; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  const app = $('#app');
  app.className = 'page'; app.onclick = null;
  (routes[vue] || accueil)(...args);
  menus(); compteurs();
  if (typeof verifierBadges === 'function') verifierBadges();
  window.scrollTo(0, 0);
}
function demarrer() {
  charger();
  majHebdo(); // clôt la semaine passée si un lundi est arrivé (bilan de la semaine)
  majVoyage(); // une nouvelle étape du voyage si un contrôle a été réussi
  if (typeof appliquerTheme === 'function') appliquerTheme();
  window.addEventListener('hashchange', routeur);
  routeur();
}

/* ---------- Séries de questions (séance, jeux, écoute) ----------
   Chaque étape a un type : carte, qcm, saisie, ordre. fin(resultats) est appelé à la fin. */
function serieQuestions({ titre, retour, etapes, fin, xpBon = 10 }) {
  const app = $('#app');
  app.className = 'page etroite';
  // Les présentations de mots nouveaux ne sont pas des questions : elles ne comptent pas dans le score
  let i = 0; const res = { bons: 0, total: etapes.filter((e) => e.type !== 'decouverte').length, xp: 0, rates: [] };
  function suivante() {
    if (i >= etapes.length) { fin ? fin(res) : bilanSerie(res, retour); return; }
    const e = etapes[i];
    app.innerHTML = `<div class="fil"><a href="${retour}">← ${esc(titre)}</a> · ${i + 1} / ${etapes.length}</div>
      <div class="progression"><i style="width:${(i / etapes.length) * 100}%"></i></div><div id="etape"></div>`;
    const zone = $('#etape');
    RENDUS[e.type](e, zone, (ok, xp) => {
      if (e.type !== 'decouverte') { if (ok) res.bons++; else res.rates.push(e); }
      if (typeof noterResultat === 'function') noterResultat(e, ok);
      const gain = xp ?? (ok ? xpBon : 0);
      res.xp += gain; gagner(gain);
      i++; suivante();
    });
  }
  suivante();
}
function bilanSerie(res, retour, extra = '') {
  if (res.total >= 8 && res.bons === res.total) { S.sansFaute = (S.sansFaute || 0) + 1; save(); }
  const app = $('#app');
  const taux = res.total ? Math.round((res.bons / res.total) * 100) : 0;
  const em = taux >= 90 ? '🌞' : taux >= 60 ? '🌤️' : '🌦️';
  const mot = taux >= 90 ? '¡Estupendo!' : taux >= 60 ? '¡Muy bien!' : '¡Ánimo!';
  app.innerHTML = `<div class="carte accent fete"><div class="gros">${em}</div><h1>${mot}</h1>
    <p>${res.bons} bonne${res.bons > 1 ? 's' : ''} réponse${res.bons > 1 ? 's' : ''} sur ${res.total} · <b>+${res.xp} XP</b></p>${extra}
    <div class="rangee centre espace"><a class="btn" href="${retour}">Continuer</a><a class="btn leger" href="#/">Accueil</a></div></div>`;
}

const accentsBoutons = () => `<div class="accents">${['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'].map((c) => `<button type="button" data-car="${c}">${c}</button>`).join('')}</div>`;
function brancherAccents(zone, champ) {
  zone.querySelectorAll('[data-car]').forEach((b) => b.addEventListener('click', () => {
    const d = champ.selectionStart ?? champ.value.length, f = champ.selectionEnd ?? d;
    champ.value = champ.value.slice(0, d) + b.dataset.car + champ.value.slice(f);
    champ.focus(); champ.setSelectionRange(d + 1, d + 1);
  }));
}
function boutonContinuer(zone, suite) {
  const b = document.createElement('button');
  b.className = 'btn espace'; b.type = 'button'; b.textContent = 'Continuer →';
  let fait = false;
  const go = () => {
    document.removeEventListener('keydown', clavier);
    if (fait || !b.isConnected) return; // déjà passé, ou on a changé de page entre-temps
    fait = true; suite();
  };
  const clavier = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); go(); } };
  b.onclick = go; zone.appendChild(b); b.focus();
  setTimeout(() => document.addEventListener('keydown', clavier), 50);
}

const RENDUS = {
  // QCM : enonce (HTML), choix (textes), ok (texte juste), son (texte espagnol joué), apres (HTML après réponse)
  qcm(e, zone, fini) {
    const choix = melange(e.choix);
    zone.innerHTML = `<div class="question carte"><div class="consigne">${esc(e.consigne || 'Choisis la bonne réponse')}</div>
      <div class="enonce">${e.enonce}${e.son ? ' ' + boutonSon(e.son) : ''}</div>
      <div class="choix">${choix.map((c, n) => `<button type="button" data-n="${n}">${esc(c)}</button>`).join('')}</div><div id="suite"></div></div>`;
    if (e.son && e.auto) jouer(e.son, { silencieux: true });
    const btns = $$('.choix button', zone);
    btns.forEach((b) => b.addEventListener('click', () => {
      const pris = choix[+b.dataset.n], ok = pris === e.ok;
      btns.forEach((x) => { x.disabled = true; if (choix[+x.dataset.n] === e.ok) x.classList.add('bon'); });
      if (!ok) b.classList.add('faux');
      const s = $('#suite', zone);
      s.innerHTML = `<div class="retour ${ok ? 'bon' : 'faux'}">${ok ? '✔ ¡Correcto!' : '✘ La bonne réponse : <b>' + esc(e.ok) + '</b>'}${e.apres ? '<div>' + e.apres + '</div>' : ''}</div>`;
      if (e.sonApres) jouer(e.sonApres, { silencieux: true });
      boutonContinuer(s, () => fini(ok));
    }));
  },
  // Réponse tapée : attendus (une ou plusieurs réponses justes)
  saisie(e, zone, fini) {
    zone.innerHTML = `<div class="question carte"><div class="consigne">${esc(e.consigne || 'Écris la réponse')}</div>
      <div class="enonce">${e.enonce}${e.son ? ' ' + boutonSon(e.son) + ' ' + boutonSon(e.son, { lent: true }) : ''}</div>
      <form autocomplete="off"><input class="champ" lang="es" spellcheck="false" autocapitalize="off" placeholder="${esc(e.placeholder || 'Ta réponse en espagnol')}">
      ${accentsBoutons()}<div class="rangee"><button class="btn" type="submit">Valider</button><button class="btn leger" type="button" data-passe>Je ne sais pas</button></div></form><div id="suite"></div></div>`;
    const champ = $('.champ', zone), form = $('form', zone);
    brancherAccents(zone, champ);
    if (e.son && e.auto) setTimeout(() => jouer(e.son, { silencieux: true }), 250);
    champ.focus();
    const juger = (passe) => {
      const verdict = passe ? 'faux' : comparer(champ.value, e.attendus);
      champ.disabled = true; $$('button', form).forEach((b) => { b.disabled = true; });
      champ.classList.add(verdict === 'faux' ? 'faux' : 'bon');
      const juste = e.attendus[0];
      let msg = verdict === 'bon' ? '✔ ¡Perfecto!' : verdict === 'presque' ? `≈ Presque ! Attention aux accents : <b>${esc(juste)}</b>` : `✘ La bonne réponse : <b>${esc(juste)}</b>`;
      if (verdict === 'faux' && e.diff && champ.value.trim()) msg += `<div class="diff espace">${diffMots(champ.value, juste)}</div>`;
      const s = $('#suite', zone);
      s.innerHTML = `<div class="retour ${verdict}">${msg}${e.apres ? '<div>' + e.apres + '</div>' : ''}</div>`;
      if (e.sonApres) jouer(e.sonApres, { silencieux: true });
      boutonContinuer(s, () => fini(verdict !== 'faux'));
    };
    form.addEventListener('submit', (ev) => { ev.preventDefault(); if (champ.value.trim()) juger(false); });
    $('[data-passe]', form).addEventListener('click', () => juger(true));
  },
  // Remettre les mots d'une phrase dans l'ordre
  ordre(e, zone, fini) {
    const mots = e.es.split(/\s+/);
    let pioche = melange(mots.map((m, n) => ({ m, n })));
    if (pioche.every((p, n) => p.n === n) && mots.length > 1) pioche = pioche.reverse();
    const pris = [];
    zone.innerHTML = `<div class="question carte"><div class="consigne">Remets les mots dans l’ordre</div>
      <div class="enonce">${esc(e.fr)}</div><div class="ordre-zone" id="oz"></div><div class="ordre-pioche" id="op"></div>
      <div class="rangee espace"><button class="btn" type="button" id="ov" disabled>Valider</button><button class="btn leger" type="button" id="oe">Effacer</button></div><div id="suite"></div></div>`;
    const dessiner = () => {
      $('#oz', zone).innerHTML = pris.map((p, n) => `<button type="button" data-z="${n}">${esc(p.m)}</button>`).join('');
      $('#op', zone).innerHTML = pioche.map((p, n) => `<button type="button" data-p="${n}">${esc(p.m)}</button>`).join('');
      $('#ov', zone).disabled = pioche.length > 0;
    };
    zone.addEventListener('click', (ev) => {
      const p = ev.target.closest('[data-p]'), z = ev.target.closest('[data-z]');
      if (p && !p.disabled) { pris.push(pioche.splice(+p.dataset.p, 1)[0]); dessiner(); }
      if (z && !z.disabled) { pioche.push(pris.splice(+z.dataset.z, 1)[0]); dessiner(); }
    });
    $('#oe', zone).onclick = () => { pioche = pioche.concat(pris.splice(0)); dessiner(); };
    $('#ov', zone).onclick = () => {
      const ok = nettoyer(pris.map((p) => p.m).join(' ')) === nettoyer(e.es);
      $$('button', zone).forEach((b) => { b.disabled = true; });
      const s = $('#suite', zone);
      s.innerHTML = `<div class="retour ${ok ? 'bon' : 'faux'}">${ok ? '✔ ¡Eso es!' : '✘ La phrase : <b>' + esc(e.es) + '</b>'} ${boutonSon(e.es)}</div>`;
      jouer(e.es, { silencieux: true });
      boutonContinuer(s, () => fini(ok));
    };
    dessiner();
  },
};

/* ---------- Accueil ---------- */
function motDuJour() {
  const j = auj(), n = [...j].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return VOCAB[n % VOCAB.length];
}
function accueil() {
  const app = $('#app');
  const j = auj(), xp = xpDuJour(), pct = Math.min(100, Math.round((xp / S.objectif) * 100));
  const dues = typeof cartesDues === 'function' ? cartesDues().length : 0;
  const m = motDuJour();
  const heure = new Date().getHours();
  const salut = heure < 13 ? '¡Buenos días!' : heure < 20 ? '¡Buenas tardes!' : '¡Buenas noches!';
  const taches = [
    { ok: S.seance === j, em: '🌅', nom: 'Séance du jour', sous: 'révisions, nouveaux mots, questions, dictée', h: '#/seance' },
    { ok: dues === 0, em: '🃏', nom: dues ? `${dues} carte${dues > 1 ? 's' : ''} à revoir` : 'Cartes à jour', sous: 'la mémoire se travaille un peu chaque jour', h: '#/cartes/revoir' },
    { ok: (S.presse || []).includes(presseDuJour().id), em: '🗞️', nom: 'L’article du jour', sous: presseDuJour().uneFr.length > 60 ? presseDuJour().uneFr.slice(0, 58) + '…' : presseDuJour().uneFr, h: '#/presse' },
    { ok: (S.exprVues || []).includes(exprDuJour().id), em: '💬', nom: 'L’expression du jour', sous: exprDuJour().es, h: '#/expressions' },
    { ok: !!S.motcache[j], em: '🔎', nom: 'Le mot caché', sous: 'trouve le mot de 5 lettres du jour', h: '#/jeux/motcache' },
    ...fetesDuJour().map((x) => ({ ok: false, em: x.f.em, nom: `Aujourd’hui : ${x.f.es}`, sous: x.f.voeu.es, h: '#/fetes' })),
    ...(nouvellesLettres() ? [{ ok: false, em: '💌', nom: nouvellesLettres() > 1 ? `${nouvellesLettres()} lettres t’attendent` : 'Une lettre t’attend', sous: 'tes correspondants t’ont écrit', h: '#/lettres' }] : []),
    ...(motsResistants().length >= 3 ? [{ ok: false, em: '🧱', nom: `${motsResistants().length} mots qui résistent`, sous: 'un petit entraînement ciblé', h: '#/resistent' }] : []),
    { ok: xp >= S.objectif, em: '⭐', nom: `Objectif : ${S.objectif} XP`, sous: `${xp} XP aujourd’hui`, h: '#/progres' },
  ];
  const lecon = LECONS.find((l) => !S.lecons[l.id]) || hasard(LECONS);
  const hist = HISTOIRES.find((h) => !S.lus[h.id]) || hasard(HISTOIRES);
  app.innerHTML = `${S.bilanAVoir ? `<a class="carte bleue rangee bandeau" href="#/bilan">📊 <span><b>Ton bilan de la semaine est prêt.</b> ${S.bilans[S.bilanAVoir].xp} XP en ${S.bilans[S.bilanAVoir].joursActifs} jour${S.bilans[S.bilanAVoir].joursActifs > 1 ? 's' : ''}. Viens voir →</span></a>` : ''}
    ${typeof sceneAccueil === 'function' ? sceneAccueil() : ''}
    <section class="hero widget">
      <div><h1>${salut}</h1><p class="sous">${serie() > 1 ? `🔥 ${serie()} jours de suite. ¡Sigue así!` : 'Un peu d’espagnol chaque jour, au soleil.'}</p>
        <a class="btn espace" href="${S.seance !== j ? '#/seance' : dues ? '#/cartes/revoir' : '#/jeux'}">${S.seance !== j ? 'Commencer ma séance du jour' : dues ? `Réviser mes cartes (${dues})` : 'Jouer un peu'}</a></div>
      <div class="anneau" style="background:conic-gradient(var(--terre) ${pct * 3.6}deg, rgba(255,255,255,.7) 0)"><div style="background:var(--blanc);width:92px;height:92px;border-radius:50%;display:grid;place-items:center"><div><b>${xp}</b><small>sur ${S.objectif} XP</small></div></div></div>
    </section>
    <div class="grille deux">
      <div class="carte accent recordatorio"><h2>Aujourd’hui <span class="mot-es">· hoy</span></h2><ul class="taches">${taches.map((t) => `<li class="${t.ok ? 'ok' : ''}"><a href="${t.h}"><span class="coche">${t.ok ? '✓' : t.em}</span><span><b>${esc(t.nom)}</b><small>${esc(t.sous)}</small></span></a></li>`).join('')}</ul></div>
      <div class="carte bleue mot-jour widget"><span class="scotch" aria-hidden="true"></span><div class="consigne">La palabra del día</div>
        <p class="es" style="margin:.4em 0">${esc(m.es)} ${boutonSon(m.es)}</p><p>${esc(m.fr)}</p>
        ${m.am ? `<span class="am">🌎 ${esc(m.am)}</span>` : ''}
        ${m.x ? `<p class="note" style="text-align:left">${esc(m.x)} ${boutonSon(m.x)}<br>${esc(m.xf)}</p>` : ''}
        ${m.n ? `<p class="note" style="text-align:left">${esc(m.n)}</p>` : ''}</div>
    </div>
    <h2 class="groupe-titre">Pour continuer</h2>
    <div class="grille boutiques">
      ${(() => { const es = etapesParcours(), k = es.findIndex((e) => !etatEtape(e).fait); return k < 0 ? '' : `<a class="tuile olive" href="#/parcours"><span class="em">🧭</span><div><h3>Mon parcours</h3><p>Prochaine étape : ${esc(es[k].titre)}</p></div></a>`; })()}
      ${(() => { const h = HISTOIRES_VIE.find((x) => !(S.vie || {})[x.id]); return h ? `<a class="tuile terre" href="#/vie/${h.id}"><span class="em">🗣️</span><div><h3>Histoire de la vie</h3><p>${esc(h.titre)} : choisis les bonnes répliques.</p></div></a>` : ''; })()}
      <a class="tuile bleu" href="#/culture"><span class="em">🌎</span><div><h3>Culture et voyage</h3><p>Ton voyage en est à l’étape ${etapesOuvertes()} / ${VOYAGE.length} : ${esc(VOYAGE[etapesOuvertes() - 1].lieu)}.</p></div></a>
      <a class="tuile olive" href="#/patio"><span class="em">🪴</span><div><h3>Mi patio</h3><p>Tu as ₧ ${pesetas()} pesetas pour décorer ton patio andalou.</p></div></a>
      ${(() => { const r = ROMANS.find((x) => !x.chapitres.every((c) => chapitreReussi(x, c.num))) || ROMANS[0]; return `<a class="tuile terre" href="#/roman/${r.id}"><span class="em">${r.em}</span><div><h3>${esc(r.titre)}</h3><p>${esc(r.accroche)}</p></div></a>`; })()}
      <a class="tuile bleu" href="#/roles"><span class="em">🎭</span><div><h3>Jeux de rôle</h3><p>Tes réponses changent l’histoire.</p></div></a>
      <a class="tuile terre" href="#/grammaire/${lecon.id}"><span class="em">${lecon.em}</span><div><h3>${esc(lecon.titre)}</h3><p>${esc(lecon.resume)}</p></div></a>
      <a class="tuile bleu" href="#/lire/histoire/${hist.id}"><span class="em">${hist.em}</span><div><h3>${esc(hist.titre)}</h3><p>${esc(hist.intro)}</p></div></a>
      <a class="tuile olive" href="#/ecouter/dictee"><span class="em">✍️</span><div><h3>Dictée express</h3><p>10 phrases à écouter et à écrire.</p></div></a>
      <a class="tuile" href="#/jeux/conj"><span class="em">🔤</span><div><h3>Conjugaison express</h3><p>Passé et subjonctif, en tapant les formes.</p></div></a>
    </div>`;
}
