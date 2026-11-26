'use strict';
/* ============ Les badges (#/badges) ============
   Vérifiés après chaque page et chaque gain d'XP ; un badge gagné reste gagné (S.badges). */
const BADGES = [
  { id: 'debut', em: '🌱', es: 'Primeros pasos', desc: 'Gagner tes premiers XP', ok: () => S.xp > 0 },
  { id: 'serie3', em: '🔥', es: 'Sur la lancée', desc: '3 jours de suite', ok: () => (S.serieMax || 0) >= 3 },
  { id: 'serie7', em: '🏅', es: 'Una semana', desc: '7 jours de suite', ok: () => (S.serieMax || 0) >= 7 },
  { id: 'serie30', em: '🌞', es: 'Un mes entero', desc: '30 jours de suite', ok: () => (S.serieMax || 0) >= 30 },
  { id: 'xp500', em: '⭐', es: 'Quinientos', desc: 'Atteindre 500 XP', ok: () => S.xp >= 500 },
  { id: 'xp2000', em: '👑', es: 'Dos mil', desc: 'Atteindre 2 000 XP', ok: () => S.xp >= 2000 },
  { id: 'cartes50', em: '🃏', es: 'Coleccionista', desc: 'Apprendre 50 cartes', ok: () => Object.keys(S.cartes).length >= 50 },
  { id: 'cartes200', em: '🗂️', es: 'Gran coleccionista', desc: 'Apprendre 200 cartes', ok: () => Object.keys(S.cartes).length >= 200 },
  { id: 'acquis25', em: '🌳', es: 'Raíces', desc: '25 cartes bien ancrées', ok: () => Object.values(S.cartes).filter((c) => c.b >= 5).length >= 25 },
  { id: 'sansfaute', em: '💯', es: 'Sin errores', desc: 'Une série d’au moins 8 questions sans faute', ok: () => (S.sansFaute || 0) > 0 },
  { id: 'lecons5', em: '📐', es: 'Gramática', desc: 'Faire les exercices de 5 leçons', ok: () => Object.keys(S.lecons).length >= 5 },
  { id: 'lecons', em: '🎓', es: 'Profesora', desc: 'Faire les exercices de toutes les leçons', ok: () => LECONS.every((l) => S.lecons[l.id] !== undefined) },
  { id: 'subj', em: '🌙', es: 'Subjuntivo', desc: '100 % aux exercices d’une leçon sur le subjonctif', ok: () => LECONS.some((l) => l.groupe === 'Le subjonctif' && S.lecons[l.id] === 100) },
  { id: 'eclair', em: '⚡', es: 'Relámpago', desc: '20 bonnes réponses au défi 60 secondes', ok: () => (S.jeux.defi || 0) >= 20 },
  { id: 'detective', em: '🔎', es: 'Detective', desc: 'Trouver 5 mots cachés', ok: () => Object.values(S.motcache || {}).filter((v) => v !== 'x').length >= 5 },
  { id: 'vaincus', em: '💪', es: 'Testaruda', desc: 'Vaincre 5 mots qui résistaient', ok: () => (S.vaincus || 0) >= 5 },
  { id: 'vie5', em: '🗣️', es: 'Charlatana', desc: 'Finir 5 histoires de la vie', ok: () => Object.keys(S.vie || {}).length >= 5 },
  { id: 'vie', em: '🌍', es: 'Trotamundos', desc: 'Finir toutes les histoires de la vie', ok: () => HISTOIRES_VIE.every((h) => (S.vie || {})[h.id]) },
  { id: 'roles', em: '🎭', es: 'Actriz', desc: 'Découvrir toutes les fins d’un jeu de rôle', ok: () => ROLES.some((r) => finsDe(r).every((f) => ((S.roles || {})[r.id] || []).includes(f.id))) },
  { id: 'roman', em: '🎸', es: 'Detective de Granada', desc: 'Finir le roman', ok: () => ROMANS[0].chapitres.every((c) => chapitreReussi(ROMANS[0], c.num)) },
  { id: 'coupable', em: '🕵️', es: 'Olfato', desc: 'Trouver la coupable du roman', ok: () => (etatRoman(ROMANS[0]).choix === ROMANS[0].coupable) && chapitreReussi(ROMANS[0], dernierChap(ROMANS[0])) },
  { id: 'roman2', em: '📜', es: 'Traductora', desc: 'Finir le roman avancé', ok: () => ROMANS.length > 1 && ROMANS[1].chapitres.every((c) => chapitreReussi(ROMANS[1], c.num)) },
  { id: 'saisons', em: '🌊', es: 'Entre dos orillas', desc: 'Finir les trois saisons du feuilleton', ok: () => FEUILLETON_SAISONS.every((s) => s.episodes.every((e) => S.lus[e.id])) },
  { id: 'roman3', em: '🤖', es: 'Ciberdetective', desc: 'Démasquer le coupable de « La voz de Lía »', ok: () => { const r = ROMANS.find((x) => x.id === 'lia'); return !!r && etatRoman(r).choix === r.coupable && chapitreReussi(r, dernierChap(r)); } },
  { id: 'lettres', em: '✉️', es: 'Corresponsal', desc: 'Finir une correspondance', ok: () => CORRESPONDANTS.some((c) => Object.keys(((S.lettres || {})[c.id] || { rep: {} }).rep).length >= c.lettres.length) },
  { id: 'presse', em: '🗞️', es: 'Lectora', desc: 'Lire 10 articles du jour', ok: () => (S.presse || []).length >= 10 },
  { id: 'recettes', em: '🍳', es: 'Cocinera', desc: 'Remettre en ordre les 6 recettes', ok: () => RECETTES.every((r) => (S.recettes || {})[r.id]) },
  { id: 'voyage', em: '🐧', es: 'Fin del mundo', desc: 'Arriver à Ushuaïa', ok: () => etapesOuvertes() >= VOYAGE.length },
  { id: 'patio', em: '🪴', es: 'Patio florido', desc: 'Mettre 10 objets dans ton patio', ok: () => Object.keys((S.patio || {}).objets || {}).filter((k) => k !== 'moi').length >= 10 },
  { id: 'b1', em: '📜', es: 'Nivel B1', desc: 'Obtenir B1 au test de niveau', ok: () => (S.niveaux || []).some((n) => ['B1', 'B2'].includes(n.niveau)) },
  { id: 'b2', em: '🏆', es: 'Nivel B2', desc: 'Obtenir B2 au test de niveau', ok: () => (S.niveaux || []).some((n) => n.niveau === 'B2') },
];

function verifierBadges() {
  S.badges = Array.isArray(S.badges) ? S.badges : [];
  S.serieMax = Math.max(S.serieMax || 0, serie());
  const nouveaux = BADGES.filter((b) => { try { return !S.badges.includes(b.id) && b.ok(); } catch (e) { return false; } });
  if (!nouveaux.length) return;
  nouveaux.forEach((b) => S.badges.push(b.id));
  save();
  nouveaux.forEach((b, k) => setTimeout(() => toast(`${b.em} Badge débloqué : ${b.es}`), 900 + k * 2200));
}

routes.badges = function () {
  verifierBadges();
  const n = BADGES.filter((b) => S.badges.includes(b.id)).length;
  $('#app').innerHTML = `<div class="fil"><a href="#/progres">← Mes progrès</a></div><h1>🏅 Mes badges</h1><p class="sous">${n} / ${BADGES.length} badges. Chacun a un nom en espagnol.</p>
    <div class="badges">${BADGES.map((b) => { const a = S.badges.includes(b.id); return `<div class="badge${a ? ' gagne' : ''}"><span class="badge-em">${a ? b.em : '🔒'}</span><b class="es">${esc(b.es)}</b>${a ? ` ${boutonSon(b.es)}` : ''}<small>${esc(b.desc)}</small></div>`; }).join('')}</div>`;
};
