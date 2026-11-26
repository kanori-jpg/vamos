'use strict';
/* ============ Les nombres en vrai (#/nombres) ============
   Écouter un prix, une heure, un âge, une date, un numéro de téléphone ou un grand nombre, et le taper en chiffres. */
const CATS_NOMBRES = {
  prix: { em: '💰', nom: 'Les prix', aide: 'Tape le prix en chiffres (ex. : 3,50)', astuce: '« con » sépare les euros des centimes : « tres euros con cincuenta » = 3,50 €. Devant un nom masculin, « uno » devient « un » : veintiún euros.' },
  heure: { em: '🕐', nom: 'Les heures', aide: 'Tape l’heure (ex. : 7:15)', astuce: '« Es la una », mais « son las dos ». Après la demie, on compte à partir de l’heure suivante : « las ocho menos cuarto » = 7 h 45. Les annonces utilisent les 24 heures.' },
  age: { em: '🎂', nom: 'Les âges', aide: 'Tape l’âge en chiffres', astuce: 'On « a » ses années, comme en français : « tengo treinta años ». Attention : 21 ans = « veintiún años ».' },
  date: { em: '📅', nom: 'Les dates', aide: 'Tape la date (ex. : 14/7/1989)', astuce: 'Le jour, « de », le mois, « de », l’année : « el catorce de julio de mil novecientos ochenta y nueve ». Les mois n’ont pas de majuscule.' },
  tel: { em: '📞', nom: 'Les téléphones', aide: 'Tape les 9 chiffres', astuce: 'En Espagne, un portable a 9 chiffres et commence par 6 ou 7 : on lit souvent les trois premiers chiffres un par un, puis le reste par paires.' },
  grand: { em: '🏙️', nom: 'Les grands nombres', aide: 'Tape le nombre en chiffres', astuce: '« Mil » ne prend jamais de « un » ni de « s » : mil, dos mil, cien mil. « Cien » devient « ciento » devant un autre nombre : ciento veinte.' },
};

function verifierNombre(cat, saisie, rep) {
  const nums = (saisie.match(/\d+/g) || []).map(Number);
  if (cat === 'prix') { const x = parseFloat(saisie.replace(/\s|€|pesos?/gi, '').replace(',', '.')); return !isNaN(x) && Math.round(x * 100) === +rep; }
  if (cat === 'heure') { const [H, M] = rep.split(':').map(Number); return nums.length >= 1 && (nums[1] || 0) === M && nums[0] % 12 === H % 12; }
  if (cat === 'date') { const [J, Mo, A] = rep.split('/').map(Number); return nums[0] === J && nums[1] === Mo && nums[2] === A; }
  return saisie.replace(/\D/g, '') === String(rep);
}

RENDUS.nombre = function (e, zone, fini) {
  const c = CATS_NOMBRES[e.cat];
  zone.innerHTML = `<div class="question carte"><div class="consigne">${c.em} ${esc(c.nom)} · écoute et écris en chiffres</div>
    <div class="enonce">🎧 ${boutonSon(e.es)} ${boutonSon(e.es, { lent: true })}</div>
    <form autocomplete="off"><input class="champ" inputmode="text" placeholder="${esc(c.aide)}" spellcheck="false">
    <div class="rangee espace"><button class="btn" type="submit">Valider</button><button class="btn leger" type="button" data-passe>Je ne sais pas</button></div></form><div id="suite"></div></div>`;
  const champ = $('.champ', zone), form = $('form', zone);
  setTimeout(() => jouer(e.es, { silencieux: true }), 250);
  champ.focus();
  const juger = (passe) => {
    const ok = !passe && verifierNombre(e.cat, champ.value, e.rep);
    champ.disabled = true; $$('button', form).forEach((b) => { b.disabled = true; });
    champ.classList.add(ok ? 'bon' : 'faux');
    const s = $('#suite', zone);
    s.innerHTML = `<div class="retour ${ok ? 'bon' : 'faux'}">${ok ? '✔ ¡Exacto!' : '✘ C’était : <b>' + esc(e.aff) + '</b>'}<div><span class="es">${esc(e.es)}</span> ${boutonSon(e.es)}</div></div>`;
    boutonContinuer(s, () => fini(ok));
  };
  form.addEventListener('submit', (ev) => { ev.preventDefault(); if (champ.value.trim()) juger(false); });
  $('[data-passe]', form).addEventListener('click', () => juger(true));
};

routes.nombres = function (cat) {
  if (cat && (CATS_NOMBRES[cat] || cat === 'tout')) {
    const pool = NOMBRES_VRAIS.filter((x) => cat === 'tout' || x.cat === cat);
    return serieQuestions({
      titre: 'Les nombres en vrai', retour: '#/nombres', xpBon: 10, etapes: melange(pool).slice(0, 10).map((x) => ({ type: 'nombre', ...x })),
      fin: (res) => { S.nombres = S.nombres || {}; S.nombres[cat] = Math.max(S.nombres[cat] || 0, Math.round((res.bons / res.total) * 100)); save(); bilanSerie(res, '#/nombres'); },
    });
  }
  $('#app').innerHTML = `<h1>🔢 Les nombres en vrai</h1><p class="sous">Les nombres vont vite à l’oral. Écoute un prix, une heure ou un numéro de téléphone, et tape-le en chiffres. Le bouton 🐢 répète plus lentement.</p>
    <div class="rangee"><a class="btn" href="#/nombres/tout">🎲 Un peu de tout</a></div>
    <div class="grille espace">${Object.entries(CATS_NOMBRES).map(([id, c]) => `<a class="tuile" href="#/nombres/${id}"><span class="em">${c.em}</span><div><h3>${esc(c.nom)}</h3><p>${esc(c.astuce)}</p>${S.nombres && S.nombres[id] !== undefined ? `<p style="color:var(--olive);font-weight:800">Meilleur score : ${S.nombres[id]} %</p>` : ''}</div></a>`).join('')}</div>`;
};
