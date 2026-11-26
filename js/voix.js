'use strict';
/* ============ Ma voix (#/voix) : s'enregistrer et comparer avec la voix du site ============
   Les enregistrements restent dans ce navigateur (IndexedDB « vamos-voix »), rien n'est envoyé.
   En option, la reconnaissance vocale du navigateur dit ce qu'elle a compris (elle passe par internet chez Chrome). */
const MV_BASE = 'vamos-voix', MV_TABLE = 'sons', MV_MAX = 8000;
function mvBase(mode, faire) {
  return new Promise((ok, ko) => {
    if (!window.indexedDB) return ko(new Error('pas d’IndexedDB'));
    const r = indexedDB.open(MV_BASE, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(MV_TABLE);
    r.onerror = () => ko(r.error);
    r.onsuccess = () => {
      const db = r.result, tx = db.transaction(MV_TABLE, mode), req = faire(tx.objectStore(MV_TABLE));
      tx.oncomplete = () => { db.close(); ok(req && req.result); };
      tx.onerror = () => { db.close(); ko(tx.error); };
    };
  });
}
const mvLire = (k) => mvBase('readonly', (t) => t.get(k));
const mvEcrire = (k, v) => mvBase('readwrite', (t) => t.put(v, k));
const mvEffacer = (k) => mvBase('readwrite', (t) => t.delete(k));
const mvTout = () => mvBase('readonly', (t) => t.getAllKeys());
const Reconnaissance = window.SpeechRecognition || window.webkitSpeechRecognition;

function textesVoix() {
  return [...PHRASES.map((p) => ({ es: p.es, fr: p.fr, src: 'Phrase' })), ...EXPRESSIONS.map((e) => ({ es: e.x, fr: e.xf, src: 'Expression' })), ...VOCAB.filter((w) => w.x).map((w) => ({ es: w.x, fr: w.xf, src: 'Exemple' }))];
}

routes.voix = function () {
  const tous = textesVoix();
  let texte = hasard(PHRASES), enreg = null, flux = null, minuteur = null, blobUrl = null;
  const app = $('#app');
  app.className = 'page etroite';
  app.innerHTML = `<h1>🎙️ Ma voix</h1><p class="sous">Écoute la phrase, enregistre-toi, puis compare. Tes enregistrements restent sur cet appareil.</p>
    <div class="carte accent mv-carte"><p class="consigne" id="mvSrc"></p><h2 class="es" id="mvEs" style="font-size:1.5rem"></h2><p id="mvFr" class="sous"></p>
      <div class="rangee centre mv-boutons">
        <button class="btn bleu" id="mvModele">🔊 Le modèle</button>
        <button class="btn" id="mvRec">🎙️ M’enregistrer</button>
        <button class="btn leger" id="mvMoi" disabled>▶ Ma voix</button>
        <button class="btn leger" id="mvComparer" disabled>🔁 Comparer</button>
      </div>
      <div class="mv-jauge" id="mvJauge" hidden><i></i></div>
      <div id="mvRes"></div>
      <div class="rangee centre espace"><button class="puce" id="mvAutre">🎲 Une autre phrase</button><button class="puce" id="mvLent">🐢 Modèle lent</button></div>
      ${Reconnaissance ? `<label class="mv-option"><input type="checkbox" id="mvReco"${S.reglages.reconnaissance ? ' checked' : ''}> Faire vérifier ma prononciation par le navigateur <small>(la reconnaissance vocale de Chrome passe par internet)</small></label>` : '<p class="note">Ton navigateur ne propose pas la reconnaissance vocale : tu peux quand même t’enregistrer et comparer à l’oreille.</p>'}
    </div>
    <div class="carte espace"><h2>Choisir une phrase</h2><input class="champ" id="mvCherche" placeholder="🔍 Chercher une phrase…" type="search"><ul class="liste-mots" id="mvListe"></ul></div>
    <div class="carte espace"><h2>Mes enregistrements</h2><ul class="liste-mots" id="mvMiens"></ul></div>`;
  let lent = false;
  const afficher = async () => {
    $('#mvSrc').textContent = texte.src || 'Phrase';
    $('#mvEs').textContent = texte.es; $('#mvFr').textContent = texte.fr;
    $('#mvRes').innerHTML = '';
    let deja = null;
    try { deja = await mvLire(texte.es); } catch (e) { /* pas d'IndexedDB */ }
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    blobUrl = deja ? URL.createObjectURL(deja.blob) : null;
    $('#mvMoi').disabled = $('#mvComparer').disabled = !blobUrl;
  };
  const lireMoi = () => new Promise((ok) => { if (!blobUrl) return ok(); const a = new Audio(blobUrl); a.onended = ok; a.onerror = ok; a.play().catch(ok); });
  $('#mvModele').onclick = () => jouer(texte.es, { lent, silencieux: true });
  $('#mvLent').onclick = (e) => { lent = !lent; e.currentTarget.classList.toggle('actif', lent); };
  $('#mvMoi').onclick = lireMoi;
  $('#mvComparer').onclick = async () => { await jouer(texte.es, { lent, silencieux: true }); await new Promise((r) => setTimeout(r, 500)); await lireMoi(); };
  $('#mvAutre').onclick = () => { texte = hasard(tous); afficher(); };
  if ($('#mvReco')) $('#mvReco').onchange = (e) => { S.reglages.reconnaissance = e.target.checked; save(); };

  // Enregistrer (8 secondes au plus), et en option faire reconnaître la phrase
  const arreter = () => { if (enreg && enreg.state === 'recording') enreg.stop(); };
  $('#mvRec').onclick = async () => {
    if (enreg && enreg.state === 'recording') { arreter(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Ton navigateur ne permet pas d’enregistrer.'); return; }
    try { flux = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('🎙️ Autorise le micro dans ton navigateur pour t’enregistrer.'); return; }
    const morceaux = [];
    enreg = new MediaRecorder(flux);
    enreg.ondataavailable = (e) => { if (e.data.size) morceaux.push(e.data); };
    let reco = null, compris = null;
    if (Reconnaissance && S.reglages.reconnaissance) {
      reco = new Reconnaissance(); reco.lang = 'es-ES'; reco.interimResults = false; reco.maxAlternatives = 1;
      reco.onresult = (e) => { compris = e.results[0][0].transcript; };
      reco.onerror = () => {};
      try { reco.start(); } catch (e) { reco = null; }
    }
    enreg.onstop = async () => {
      clearTimeout(minuteur); flux.getTracks().forEach((t) => t.stop());
      $('#mvRec').textContent = '🎙️ M’enregistrer'; $('#mvRec').classList.remove('rec'); $('#mvJauge').hidden = true;
      if (reco) { try { reco.stop(); } catch (e) { /* déjà arrêtée */ } await new Promise((r) => setTimeout(r, 900)); }
      const blob = new Blob(morceaux, { type: enreg.mimeType || 'audio/webm' });
      try { await mvEcrire(texte.es, { blob, d: auj() }); } catch (e) { /* on garde au moins pour cette page */ }
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(blob);
      $('#mvMoi').disabled = $('#mvComparer').disabled = false;
      gagner(3);
      let msg = '✔ Enregistré ! Écoute « Comparer » : le modèle, puis ta voix.';
      if (reco) {
        if (compris) {
          const v = comparer(compris, texte.es);
          msg = `<b>Le navigateur a compris :</b> « ${esc(compris)} »<div class="diff espace">${diffMots(compris, texte.es)}</div>${v === 'bon' ? '🌟 ¡Perfecto!' : v === 'presque' ? '≈ Presque parfait' : 'Les mots soulignés en rouge n’ont pas été reconnus : réécoute le modèle et réessaie.'}`;
        } else msg = 'Le navigateur n’a rien reconnu. Parle un peu plus fort, ou plus près du micro.';
      }
      $('#mvRes').innerHTML = `<div class="retour bon">${msg}</div>`;
      miens();
    };
    enreg.start();
    $('#mvRec').textContent = '⏹ Arrêter'; $('#mvRec').classList.add('rec');
    const j = $('#mvJauge'); j.hidden = false; j.firstElementChild.style.animation = 'none'; j.getBoundingClientRect(); j.firstElementChild.style.animation = `mvJauge ${MV_MAX}ms linear forwards`;
    minuteur = setTimeout(arreter, MV_MAX);
    window.addEventListener('hashchange', arreter, { once: true }); // on quitte la page : le micro s'arrête
  };

  // Choisir une phrase
  const lister = () => {
    const q = sansAcc($('#mvCherche').value.trim());
    const l = (q ? tous.filter((t) => sansAcc(t.es).includes(q) || sansAcc(t.fr).includes(q)) : tous.slice(0, 12)).slice(0, 30);
    $('#mvListe').innerHTML = l.map((t, i) => `<li><div><span class="es">${esc(t.es)}</span><div class="fr">${esc(t.fr)}</div></div><button class="btn petit leger" data-choisir="${tous.indexOf(t)}">Choisir</button></li>`).join('');
  };
  async function miens() {
    let cles = [];
    try { cles = await mvTout(); } catch (e) { /* rien */ }
    $('#mvMiens').innerHTML = cles.length ? cles.map((k) => `<li><button class="son" data-ecoute-moi="${esc(k)}" title="Écouter ma voix">▶</button><div><span class="es">${esc(k)}</span></div><button class="btn petit leger" data-reprendre="${esc(k)}">Reprendre</button><button class="etoile" data-effacer="${esc(k)}" title="Effacer">🗑️</button></li>`).join('') : '<p class="sous">Pas encore d’enregistrement.</p>';
  }
  $('#mvCherche').addEventListener('input', lister);
  app.onclick = async (e) => {
    const ch = e.target.closest('[data-choisir]'), em = e.target.closest('[data-ecoute-moi]'), re = e.target.closest('[data-reprendre]'), ef = e.target.closest('[data-effacer]');
    if (ch) { texte = tous[+ch.dataset.choisir]; afficher(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    if (em) { const v = await mvLire(em.dataset.ecouteMoi); if (v) { const u = URL.createObjectURL(v.blob), a = new Audio(u); a.onended = () => URL.revokeObjectURL(u); a.play(); } }
    if (re) { texte = tous.find((t) => t.es === re.dataset.reprendre) || { es: re.dataset.reprendre, fr: '', src: 'Enregistrement' }; afficher(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    if (ef && confirm('Effacer cet enregistrement ?')) { await mvEffacer(ef.dataset.effacer); if (ef.dataset.effacer === texte.es) afficher(); miens(); }
  };
  afficher(); lister(); miens();
};
