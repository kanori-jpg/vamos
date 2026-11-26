'use strict';
/* ============ Mi patio (#/patio) : décorer un patio andalou en mosaïque, avec la boutique ============
   Tout est fait de carreaux : le décor (24 px) et les objets (12 px). Les objets se placent en les faisant glisser
   et s'alignent sur la grille. On les achète en pesetas (₧) : 1 ₧ pour 10 XP, plus quelques bonus.
   État : S.patio = { muro, suelo, cielo, objets: { id: { x, y, e, m } }, ordre: [ids] }, S.achats = [ids], S.pesetasDepensees */
const PT_W = 960, PT_H = 600, PT_T = 24, PT_O = 16;
const PT_TOUT = [...PATIO_OBJETS.map((o) => ({ ...o, sorte: 'objet' })), ...PATIO_MURS.map((o) => ({ ...o, sorte: 'muro' })), ...PATIO_SOLS.map((o) => ({ ...o, sorte: 'suelo' })), ...PATIO_CIELS.map((o) => ({ ...o, sorte: 'cielo' })),
  ...PERSO_PELOS.map((o) => ({ ...o, sorte: 'perso', part: 'pelo', gratuit: !o.prix })), ...PERSO_TEINTES.map((o) => ({ ...o, sorte: 'perso', part: 'teinte', gratuit: !o.prix })),
  ...PERSO_ROPAS.map((o) => ({ ...o, sorte: 'perso', part: 'ropa', gratuit: !o.prix })), ...PERSO_ACCES.map((o) => ({ ...o, sorte: 'perso', part: o.slot }))];
const ptItem = (id) => PT_TOUT.find((x) => x.id === id);
const ptObjet = (id) => (id === 'moi' ? persoObjet() : PATIO_OBJETS.find((x) => x.id === id));

/* ---------- Le personnage ---------- */
let ptEssaiPerso = null; // une pièce essayée dans la boutique, pas encore achetée
const PERSO_DEFAUT = { piel: 'piel2', pelo: 'melena', teinte: 'castano', ropa: 'vaqueros', color: 'rojo', tete: '', yeux: '', main: '' };
function etatPerso() {
  const p = S.perso && typeof S.perso === 'object' ? S.perso : {};
  const ok = (liste, v) => liste.some((x) => x.id === v) && possede(v);
  const acc = (slot) => (PERSO_ACCES.some((a) => a.id === p[slot] && a.slot === slot) && possede(p[slot]) ? p[slot] : '');
  S.perso = {
    piel: PERSO_PIELES.some((x) => x.id === p.piel) ? p.piel : PERSO_DEFAUT.piel,
    pelo: ok(PERSO_PELOS, p.pelo) ? p.pelo : PERSO_DEFAUT.pelo, teinte: ok(PERSO_TEINTES, p.teinte) ? p.teinte : PERSO_DEFAUT.teinte,
    ropa: ok(PERSO_ROPAS, p.ropa) ? p.ropa : PERSO_DEFAUT.ropa, color: PERSO_COLORES.some((x) => x.id === p.color) ? p.color : PERSO_DEFAUT.color,
    tete: acc('tete'), yeux: acc('yeux'), main: acc('main'),
  };
}
// Les calques posés les uns sur les autres : corps, tenue, cheveux, accessoires
function persoObjet(essai = ptEssaiPerso) {
  const p = { ...(S.perso || PERSO_DEFAUT) };
  if (essai) p[essai.part] = essai.id;
  const grille = PERSO_CORPS.map((l) => [...l]);
  const poser = (d) => (d || []).forEach((ligne, j) => [...ligne].forEach((ch, i) => { if (ch !== '.' && grille[j]) grille[j][i] = ch; }));
  poser((PERSO_ROPAS.find((x) => x.id === p.ropa) || PERSO_ROPAS[0]).d);
  poser((PERSO_PELOS.find((x) => x.id === p.pelo) || PERSO_PELOS[0]).d);
  ['tete', 'yeux', 'main'].forEach((slot) => { const a = PERSO_ACCES.find((x) => x.id === p[slot]); if (a) poser(a.d); });
  const col = PERSO_COLORES.find((x) => x.id === p.color) || PERSO_COLORES[0];
  const pal = { ...PATIO_COULEURS, S: (PERSO_PIELES.find((x) => x.id === p.piel) || PERSO_PIELES[0]).c, H: (PERSO_TEINTES.find((x) => x.id === p.teinte) || PERSO_TEINTES[0]).c, C: col.C, c: col.c, F: col.F, Z: '#5c3a1a', k: '#2d2117', r: '#c0392b' };
  return { id: 'moi', es: PERSO_SALUDO.es, fr: 'c’est moi !', x: 380, y: 400, d: grille.map((l) => l.join('')), pal };
}
// Position de départ : les objets « du sol » (y ≥ 360 dans les données) sont posés sur le sol, les autres au mur
function posDefaut(o) {
  const { w, h } = tailleObjet(o);
  const y = o.y >= 360 ? 584 - h : o.y;
  return { x: Math.round(Math.min(PT_W - w, o.x) / PT_O) * PT_O, y: Math.round(y / PT_O) * PT_O, e: 1, m: false };
}

/* ---------- Pesetas ---------- */
function pesetas() { return Math.floor(S.xp / 10) + (S.pesetasBonus || 0) - (S.pesetasDepensees || 0); }
function bonusPesetas(n) { S.pesetasBonus = (S.pesetasBonus || 0) + n; save(); }
const possede = (id) => { if (id === 'moi') return true; const it = ptItem(id); return !!(it && (it.gratuit || (S.achats || []).includes(id))); };

function etatPatio() {
  S.achats = Array.isArray(S.achats) ? S.achats.filter(ptItem) : [];
  const p = S.patio && typeof S.patio === 'object' ? S.patio : {};
  const objets = {};
  Object.entries(p.objets || {}).forEach(([id, o]) => { if (ptObjet(id) && possede(id) && o) objets[id] = { x: +o.x || 0, y: +o.y || 0, e: [1, 1.5, 2].includes(o.e) ? o.e : 1, m: !!o.m }; });
  etatPerso();
  if (!p.init) PATIO_OBJETS.filter((o) => o.gratuit).forEach((o) => { objets[o.id] = posDefaut(o); });
  if (!p.initMoi) objets.moi = posDefaut(persoObjet(null));
  S.patio = {
    init: true, initMoi: true, objets,
    ordre: (Array.isArray(p.ordre) ? p.ordre : Object.keys(objets)).filter((id) => objets[id]).concat(Object.keys(objets).filter((id) => !(p.ordre || []).includes(id))).filter((v, i, a) => a.indexOf(v) === i),
    muro: possede(p.muro) && PATIO_MURS.some((m) => m.id === p.muro) ? p.muro : 'cal',
    suelo: possede(p.suelo) && PATIO_SOLS.some((m) => m.id === p.suelo) ? p.suelo : 'barro',
    cielo: possede(p.cielo) && PATIO_CIELS.some((m) => m.id === p.cielo) ? p.cielo : 'dia',
  };
}

/* ---------- Le dessin en mosaïque ---------- */
const hash = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) >>> 0; };
// Chaque carreau a une teinte un peu différente, comme une vraie mosaïque
function nuance(hex, x, y, force = 0.07) {
  const v = ((hash(x, y) % 1000) / 1000 - 0.5) * 2 * force;
  const n = parseInt(hex.slice(1), 16), f = (c) => Math.max(0, Math.min(255, Math.round(c + (v > 0 ? (255 - c) * v : c * v))));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
}
const melangeCouleurs = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, '0')).join(''); };
const carreau = (x, y, t, c) => `<rect x="${x + 1}" y="${y + 1}" width="${t - 2}" height="${t - 2}" rx="${t > 14 ? 3 : 2}" fill="${c}"/>`;

const ARCHES = [6, 17, 28];
function dansArche(c, r) {
  return ARCHES.some((c0) => {
    if (c < c0 || c >= c0 + 6 || r < 6 || r > 14) return false;
    if (r >= 8) return true;
    const dx = c + 0.5 - (c0 + 3), dy = r + 0.5 - 8.5;
    return Math.hypot(dx, dy) <= 3.1;
  });
}
function couleurCiel(ciel, c, r) {
  if (ciel === 'noche') {
    if ((c === 36 || c === 37) && (r === 1 || r === 2)) return '#f6e7c1'; // la lune
    return hash(c, r, 7) % 9 === 0 ? (hash(c, r, 3) % 2 ? '#fdfaf2' : '#f5d76e') : nuance('#1b2550', c, r, 0.12);
  }
  if (ciel === 'atardecer') {
    if ((c === 30 || c === 31) && (r === 12 || r === 13)) return '#f8c471';
    return nuance(r < 4 ? melangeCouleurs('#7d5ba6', '#e58fa8', r / 4) : melangeCouleurs('#f39c5a', '#f6c27a', Math.min(1, (r - 4) / 10)), c, r);
  }
  if ((c >= 35 && c <= 37) && (r >= 0 && r <= 2) && !(c !== 36 && r !== 1)) return '#f7c948'; // le soleil
  return nuance(melangeCouleurs('#5aa6dd', '#cfe7f7', Math.min(1, r / 15)), c, r);
}
function fondPatio(etat) {
  const mur = PATIO_MURS.find((m) => m.id === etat.muro), sol = PATIO_SOLS.find((m) => m.id === etat.suelo);
  const zocalo = ['#1f4f8f', '#f1c40f', '#fdfaf2', '#1f4f8f', '#3e8e41', '#fdfaf2'];
  let s = `<rect width="${PT_W}" height="${PT_H}" fill="#d9ccb4"/>`;
  for (let r = 0; r < PT_H / PT_T; r++) {
    for (let c = 0; c < PT_W / PT_T; c++) {
      let col;
      if (r < 3 || (r <= 14 && dansArche(c, r))) col = couleurCiel(etat.cielo, c, r);
      else if (r === 3) col = nuance(c % 2 ? '#a9532f' : '#c1663f', c, r);
      // Un encadrement de briques autour des arcades
      else if (r <= 14 && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([dc, dr]) => dansArche(c + dc, r + dr))) col = nuance((c + r) % 2 ? '#b35a34' : '#c96b42', c, r, 0.05);
      else if (r <= 14) col = nuance(mur.c, c, r, 0.05);
      else if (r <= 17) col = nuance(zocalo[(c + (r - 15) * 2) % 6 === 0 ? 0 : ((c * 7 + r * 3) % 6)], c, r, 0.04);
      else col = nuance(sol.c[(c + r) % 2], c, r, 0.06);
      s += carreau(c * PT_T, r * PT_T, PT_T, col);
    }
  }
  return s;
}
function dessinObjet(o, t = PT_O) {
  let s = '';
  o.d.forEach((ligne, j) => [...ligne].forEach((ch, i) => { const col = (o.pal || PATIO_COULEURS)[ch]; if (col) s += carreau(i * t, j * t, t, nuance(col, i + 3, j + o.id.length, 0.06)); }));
  return s;
}
const tailleObjet = (o) => ({ w: Math.max(...o.d.map((l) => l.length)) * PT_O, h: o.d.length * PT_O });
function vignette(it) {
  if (it.sorte === 'perso') { const o = persoObjet(it); return `<svg viewBox="-6 -6 ${12 * PT_O + 12} ${22 * PT_O + 12}" class="pt-vignette haute" aria-hidden="true">${dessinObjet(o)}</svg>`; }
  if (it.sorte === 'objet') { const { w, h } = tailleObjet(it); return `<svg viewBox="-6 -6 ${w + 12} ${h + 12}" class="pt-vignette" aria-hidden="true">${dessinObjet(it)}</svg>`; }
  if (it.sorte === 'muro') return `<svg viewBox="0 0 72 72" class="pt-vignette" aria-hidden="true">${[0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => carreau(x * 24, y * 24, 24, nuance(it.c, x, y, 0.06)))).join('')}</svg>`;
  if (it.sorte === 'suelo') return `<svg viewBox="0 0 72 72" class="pt-vignette" aria-hidden="true">${[0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => carreau(x * 24, y * 24, 24, nuance(it.c[(x + y) % 2], x, y)))).join('')}</svg>`;
  return `<svg viewBox="0 0 72 72" class="pt-vignette" aria-hidden="true">${[0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => carreau(x * 24, y * 24, 24, couleurCiel(it.id, 35 + x, y + (it.id === 'atardecer' ? 11 : 0))))).join('')}</svg>`;
}

/* ---------- La page ---------- */
routes.patio = function (mode) {
  if (mode === 'quiz') return quizPatio();
  etatPatio(); save();
  let onglet = mode === 'tienda' ? 'tienda' : 'cosas', sel = null, essai = null;
  const app = $('#app');
  app.innerHTML = `<div class="rangee" style="justify-content:space-between"><h1 style="margin:0">🪴 Mi patio</h1><span class="pastille-pesetas" id="ptSolde"></span></div>
    <p class="sous">Fais glisser les objets où tu veux. Touche un objet pour entendre son nom en espagnol, le retourner, l’agrandir ou le ranger.</p>
    <div class="pt-page">
      <div>
        <div class="pt-essai" id="ptEssai" hidden></div>
        <div class="pt-cadre"><svg id="ptSvg" viewBox="0 0 ${PT_W} ${PT_H}" role="group" aria-label="Ton patio"></svg></div>
        <div class="pt-barre" id="ptBarre"></div>
      </div>
      <div class="carte pt-panneau">
        <div class="puces" id="ptOnglets">${[['yo', '👤 Yo'], ['cosas', '🧺 Mis cosas'], ['decor', '🎨 Decorado'], ['tienda', '🛍️ La tienda']].map(([id, n]) => `<button class="puce" data-onglet="${id}">${n}</button>`).join('')}</div>
        <div id="ptListe"></div>
        <p class="sous espace" style="font-size:.85rem">1 ₧ (peseta) pour 10 XP gagnés, plus des bonus : séance du jour, fin de jeu de rôle, roman terminé. <a href="#/patio/quiz">🎯 Les mots du patio</a></p>
      </div>
    </div>`;
  const svg = $('#ptSvg');
  const etatVu = () => (essai ? { ...S.patio, [essai.sorte]: essai.id } : S.patio);

  function dessiner() {
    const e = etatVu();
    svg.innerHTML = `<g id="ptFond">${fondPatio(e)}</g>` + S.patio.ordre.map((id) => {
      const o = ptObjet(id), p = S.patio.objets[id], { w } = tailleObjet(o);
      const tr = p.m ? `translate(${p.x + w * p.e} ${p.y}) scale(${-p.e} ${p.e})` : `translate(${p.x} ${p.y}) scale(${p.e})`;
      return `<g class="pt-o${sel === id ? ' sel' : ''}" data-o="${id}" transform="${tr}" tabindex="0" role="button" aria-label="${esc(o.es)}">${dessinObjet(o)}${sel === id ? `<rect x="-4" y="-4" width="${w + 8}" height="${tailleObjet(o).h + 8}" fill="none" stroke="#1f4f8f" stroke-width="${3 / p.e}" stroke-dasharray="8 6" rx="6"/>` : ''}</g>`;
    }).join('');
    $('#ptSolde').textContent = `₧ ${pesetas()} pesetas`;
    compteurs(); // la pastille ₧ de l'en-tête suit les achats
    barre(); liste();
  }
  function barre() {
    const b = $('#ptBarre');
    if (!sel) { b.innerHTML = '<span class="sous">Touche un objet pour le modifier.</span>'; return; }
    const o = ptObjet(sel), p = S.patio.objets[sel];
    b.innerHTML = `<span><span class="es">${esc(o.es)}</span> ${boutonSon(o.es)} <small class="sous">${esc(o.fr)}</small></span>
      <span class="rangee" style="gap:6px"><button class="btn petit leger" data-act="m">↔ Retourner</button><button class="btn petit leger" data-act="moins"${p.e <= 1 ? ' disabled' : ''}>－</button><button class="btn petit leger" data-act="plus"${p.e >= 2 ? ' disabled' : ''}>＋</button><button class="btn petit leger" data-act="devant">⬆ Devant</button><button class="btn petit leger" data-act="ranger">📦 Ranger</button></span>`;
  }
  function liste() {
    $$('#ptOnglets [data-onglet]').forEach((b) => b.classList.toggle('actif', b.dataset.onglet === onglet));
    const z = $('#ptListe');
    const fiche = (it, bouton) => `<div class="pt-fiche${essai && essai.id === it.id ? ' essai' : ''}">${vignette(it)}<div><span class="es">${esc(it.es)}</span> ${boutonSon(it.es)}<div class="fr">${esc(it.fr)}</div></div>${bouton}</div>`;
    if (onglet === 'yo') {
      const p = S.perso, essaiId = ptEssaiPerso && ptEssaiPerso.id;
      const pastilles = (liste, part, couleur) => `<div class="pt-pastilles">${liste.map((x) => {
        const a = possede(x.id) || !x.prix, porte = p[part] === x.id;
        return `<button class="pt-pastille${porte ? ' on' : ''}${essaiId === x.id ? ' essai' : ''}" style="background:${couleur(x)}" ${a ? `data-perso="${part}:${x.id}"` : `data-essai="${x.id}"`} title="${esc(x.es)} : ${esc(x.fr)}${a ? '' : ` (${x.prix} ₧)`}">${a ? '' : '🔒'}</button>`;
      }).join('')}</div>`;
      const pieces = (liste, part) => liste.map((x) => {
        const it = ptItem(x.id), a = possede(x.id), slot = x.slot || part, porte = p[slot] === x.id;
        const bouton = a ? (porte ? (x.slot ? `<button class="btn petit leger" data-perso="${slot}:">Enlever</button>` : '<span class="niveau-carte">✓</span>') : `<button class="btn petit leger" data-perso="${slot}:${x.id}">${x.slot ? 'Mettre' : 'Choisir'}</button>`)
          : `<span class="pt-prix">${x.prix} ₧</span><button class="btn petit leger" data-essai="${x.id}">Essayer</button>`;
        return fiche(it, bouton);
      }).join('');
      const place = !!S.patio.objets.moi;
      z.innerHTML = `<div class="rangee" style="justify-content:space-between"><span><span class="es">${esc(PERSO_SALUDO.es)}</span> ${boutonSon(PERSO_SALUDO.es)}</span>${place ? '<button class="btn petit leger" data-ranger="moi">📦 Ranger</button>' : '<button class="btn petit" data-poser="moi">Me mettre dans le patio</button>'}</div>
        <h3>La piel</h3>${pastilles(PERSO_PIELES, 'piel', (x) => x.c)}
        <h3>El pelo</h3>${pieces(PERSO_PELOS, 'pelo')}
        <h3>El color del pelo</h3>${pastilles(PERSO_TEINTES, 'teinte', (x) => x.c)}
        <h3>La ropa</h3>${pieces(PERSO_ROPAS, 'ropa')}
        <h3>El color de la ropa</h3>${pastilles(PERSO_COLORES, 'color', (x) => `linear-gradient(135deg, ${x.C} 60%, ${x.c} 60%)`)}
        <h3>Los accesorios</h3>${pieces(PERSO_ACCES, '')}`;
    } else if (onglet === 'cosas') {
      const miens = PATIO_OBJETS.filter((o) => possede(o.id));
      z.innerHTML = miens.map((o) => fiche({ ...o, sorte: 'objet' }, S.patio.objets[o.id] ? `<button class="btn petit leger" data-ranger="${o.id}">📦</button>` : `<button class="btn petit" data-poser="${o.id}">Poser</button>`)).join('')
        + `<p class="sous">${miens.length} / ${PATIO_OBJETS.length} objets. Les autres sont dans <a href="#" data-onglet="tienda">la boutique</a>.</p>`;
    } else if (onglet === 'decor') {
      z.innerHTML = [['muro', 'Los muros', PATIO_MURS], ['suelo', 'El suelo', PATIO_SOLS], ['cielo', 'El cielo', PATIO_CIELS]].map(([sorte, titre, l]) => `<h3>${titre}</h3>${l.filter((it) => possede(it.id)).map((it) => fiche({ ...it, sorte }, S.patio[sorte] === it.id ? '<span class="niveau-carte">✓</span>' : `<button class="btn petit leger" data-decor="${sorte}:${it.id}">Choisir</button>`)).join('')}`).join('');
    } else {
      const aVendre = PT_TOUT.filter((it) => !possede(it.id)).sort((a, b) => a.prix - b.prix);
      const solde = pesetas();
      z.innerHTML = aVendre.length ? aVendre.map((it) => fiche(it, `<span class="pt-prix">${it.prix} ₧</span>${it.sorte === 'objet' ? '' : `<button class="btn petit leger" data-essai="${it.id}">Essayer</button>`}<button class="btn petit" data-achat="${it.id}"${solde < it.prix ? ' disabled title="Pas assez de pesetas"' : ''}>Comprar</button>`)).join('') : '<p class="vide">Tu as tout acheté ! ¡Qué patio tan bonito!</p>';
    }
  }
  function acheter(id) {
    const it = ptItem(id);
    if (!it || possede(id) || pesetas() < it.prix) return;
    S.achats.push(id); S.pesetasDepensees = (S.pesetasDepensees || 0) + it.prix;
    if (it.sorte === 'objet') { S.patio.objets[id] = posDefaut(it); S.patio.ordre.push(id); sel = id; }
    else if (it.sorte === 'perso') { S.perso[it.part] = id; ptEssaiPerso = null; }
    else S.patio[it.sorte] = id;
    essai = null; $('#ptEssai').hidden = true;
    save(); jouer(it.es, { silencieux: true });
    toast(`🛍️ ¡Comprado! ${it.es} : ${it.fr}`);
    dessiner();
  }
  function montrerEssai() {
    const b = $('#ptEssai');
    if (!essai) { b.hidden = true; return; }
    b.hidden = false;
    b.innerHTML = `Essai : <b class="es">${esc(essai.es)}</b> (${essai.prix} ₧) <button class="btn petit" data-achat="${essai.id}"${pesetas() < essai.prix ? ' disabled' : ''}>Comprar</button> <button class="btn petit leger" data-fin-essai>Annuler</button>`;
  }

  // Les clics dans la page
  app.onclick = (ev) => {
    const t = ev.target.closest('[data-perso],[data-onglet],[data-poser],[data-ranger],[data-decor],[data-achat],[data-essai],[data-fin-essai],[data-act]');
    if (!t) return;
    if (t.dataset.onglet) { ev.preventDefault(); onglet = t.dataset.onglet; liste(); return; }
    if (t.dataset.poser) { const id = t.dataset.poser, o = ptObjet(id); S.patio.objets[id] = posDefaut(o); S.patio.ordre.push(id); sel = id; save(); jouer(o.es, { silencieux: true }); dessiner(); return; }
    if (t.dataset.ranger) { ranger(t.dataset.ranger); return; }
    if (t.dataset.decor) { const [sorte, id] = t.dataset.decor.split(':'); S.patio[sorte] = id; save(); jouer(ptItem(id).es, { silencieux: true }); dessiner(); return; }
    if (t.dataset.achat) { acheter(t.dataset.achat); return; }
    if (t.dataset.perso !== undefined) { const [part, id] = t.dataset.perso.split(':'); S.perso[part] = id; ptEssaiPerso = null; essai = null; montrerEssai(); save(); const it = ptItem(id) || [...PERSO_PIELES, ...PERSO_COLORES].find((x) => x.id === id); if (it) jouer(it.es, { silencieux: true }); dessiner(); return; }
    if (t.dataset.essai) { essai = ptItem(t.dataset.essai); ptEssaiPerso = essai.sorte === 'perso' ? essai : null; if (ptEssaiPerso && !S.patio.objets.moi) { S.patio.objets.moi = posDefaut(persoObjet(null)); S.patio.ordre.push('moi'); } jouer(essai.es, { silencieux: true }); montrerEssai(); dessiner(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if ('finEssai' in t.dataset) { essai = null; ptEssaiPerso = null; montrerEssai(); dessiner(); return; }
    if (t.dataset.act && sel) {
      const p = S.patio.objets[sel];
      if (t.dataset.act === 'm') p.m = !p.m;
      if (t.dataset.act === 'plus') p.e = p.e === 1 ? 1.5 : 2;
      if (t.dataset.act === 'moins') p.e = p.e === 2 ? 1.5 : 1;
      if (t.dataset.act === 'devant') S.patio.ordre = [...S.patio.ordre.filter((x) => x !== sel), sel];
      if (t.dataset.act === 'ranger') { ranger(sel); return; }
      save(); dessiner();
    }
  };
  function ranger(id) { delete S.patio.objets[id]; S.patio.ordre = S.patio.ordre.filter((x) => x !== id); if (sel === id) sel = null; save(); dessiner(); }

  // Glisser-déposer, aligné sur la grille des petits carreaux
  let drag = null;
  const point = (ev) => { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  svg.addEventListener('pointerdown', (ev) => {
    const g = ev.target.closest('[data-o]');
    if (!g) { if (sel) { sel = null; dessiner(); } return; }
    const id = g.dataset.o, p = S.patio.objets[id], pt = point(ev);
    drag = { id, dx: pt.x - p.x, dy: pt.y - p.y, bouge: false, g };
    svg.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  });
  svg.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const pt = point(ev), p = S.patio.objets[drag.id], o = ptObjet(drag.id), { w, h } = tailleObjet(o);
    const nx = Math.round((pt.x - drag.dx) / PT_O) * PT_O, ny = Math.round((pt.y - drag.dy) / PT_O) * PT_O;
    const x = Math.max(-w * p.e / 2, Math.min(PT_W - w * p.e / 2, nx)), y = Math.max(0, Math.min(PT_H - h * p.e / 2, ny));
    if (x !== p.x || y !== p.y) {
      drag.bouge = true; p.x = x; p.y = y;
      drag.g.setAttribute('transform', p.m ? `translate(${p.x + w * p.e} ${p.y}) scale(${-p.e} ${p.e})` : `translate(${p.x} ${p.y}) scale(${p.e})`);
    }
  });
  const lacher = () => {
    if (!drag) return;
    const id = drag.id;
    if (!drag.bouge) { sel = id; jouer(ptObjet(id).es, { silencieux: true }); }
    else { sel = id; S.patio.ordre = [...S.patio.ordre.filter((x) => x !== id), id]; }
    drag = null; save(); dessiner();
  };
  svg.addEventListener('pointerup', lacher);
  svg.addEventListener('pointercancel', lacher);
  if (mode === 'tienda') onglet = 'tienda';
  dessiner();
};

// Petit quiz sur les mots du patio
function quizPatio() {
  const tous = PT_TOUT.filter((it) => it.sorte === 'objet');
  serieQuestions({
    titre: 'Mi patio', retour: '#/patio', xpBon: 8,
    etapes: melange(tous).slice(0, 8).map((o, n) => n % 2
      ? { type: 'qcm', consigne: 'Comment dit-on en espagnol ?', enonce: `<span style="font-family:var(--titre)">${esc(o.fr)}</span><div style="max-width:120px;margin:8px 0">${vignette(o)}</div>`, choix: [o.es, ...melange(tous.filter((x) => x !== o)).slice(0, 3).map((x) => x.es)], ok: o.es, sonApres: o.es }
      : { type: 'qcm', consigne: 'Que veut dire…', enonce: `<span class="es">${esc(o.es)}</span>`, son: o.es, auto: true, choix: [o.fr, ...melange(tous.filter((x) => x !== o)).slice(0, 3).map((x) => x.fr)], ok: o.fr }),
  });
}
