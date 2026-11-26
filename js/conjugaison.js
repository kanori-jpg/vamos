'use strict';
/* ============ Moteur de conjugaison ============
   Les verbes réguliers sont calculés ; les irrégularités sont décrites verbe par verbe :
   d   : diphtongue ou changement de voyelle au présent (ie, ue, i)
   yo  : 1re personne du présent irrégulière (le subjonctif présent part alors de cette forme)
   sp  : radical du subjonctif présent, s'il ne vient pas du « yo »
   ind : radical fort du passé simple (tuv-, hic-, dij-…)
   fut : radical du futur et du conditionnel
   part: participe passé irrégulier
   tu  : impératif « tú » irrégulier
   et des tableaux complets pour les verbes très irréguliers. */

const PERSONNES = ['yo', 'tú', 'él / ella / usted', 'nosotros', 'vosotros', 'ellos / ellas / ustedes'];
const PERS_COURT = ['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'];

const TEMPS = [
  { id: 'pres', es: 'Presente', fr: 'Présent', mode: 'ind' },
  { id: 'indef', es: 'Pretérito indefinido', fr: 'Passé simple', mode: 'ind', passe: true },
  { id: 'imp', es: 'Pretérito imperfecto', fr: 'Imparfait', mode: 'ind', passe: true },
  { id: 'perf', es: 'Pretérito perfecto', fr: 'Passé composé', mode: 'ind', passe: true },
  { id: 'plus', es: 'Pluscuamperfecto', fr: 'Plus-que-parfait', mode: 'ind', passe: true },
  { id: 'fut', es: 'Futuro', fr: 'Futur', mode: 'ind' },
  { id: 'cond', es: 'Condicional', fr: 'Conditionnel', mode: 'ind' },
  { id: 'sp', es: 'Presente de subjuntivo', fr: 'Subjonctif présent', mode: 'sub', subj: true },
  { id: 'si', es: 'Imperfecto de subjuntivo', fr: 'Subjonctif imparfait', mode: 'sub', subj: true },
  { id: 'impe', es: 'Imperativo', fr: 'Impératif', mode: 'imp' },
];

const V = (inf, fr, o = {}) => ({ inf, fr, ...o });
const VERBES = [
  // -ar réguliers ou presque
  V('hablar', 'parler'), V('trabajar', 'travailler'), V('viajar', 'voyager'), V('estudiar', 'étudier'),
  V('llegar', 'arriver'), V('buscar', 'chercher'), V('empezar', 'commencer', { d: 'ie' }),
  V('pensar', 'penser', { d: 'ie' }), V('contar', 'raconter, compter', { d: 'ue' }),
  V('encontrar', 'trouver', { d: 'ue' }), V('jugar', 'jouer', { d: 'ue' }), V('andar', 'marcher', { ind: 'anduv' }),
  // -er
  V('comer', 'manger'), V('beber', 'boire'), V('aprender', 'apprendre'), V('romper', 'casser', { part: 'roto' }),
  V('volver', 'revenir', { d: 'ue', part: 'vuelto' }),
  V('poder', 'pouvoir', { d: 'ue', ind: 'pud', fut: 'podr' }),
  V('querer', 'vouloir, aimer', { d: 'ie', ind: 'quis', fut: 'querr' }),
  V('tener', 'avoir (posséder)', { d: 'ie', yo: 'tengo', ind: 'tuv', fut: 'tendr', tu: 'ten' }),
  V('hacer', 'faire', { yo: 'hago', ind: 'hic', fut: 'har', part: 'hecho', tu: 'haz' }),
  V('poner', 'mettre', { yo: 'pongo', ind: 'pus', fut: 'pondr', part: 'puesto', tu: 'pon' }),
  V('saber', 'savoir', { yo: 'sé', sp: 'sep', ind: 'sup', fut: 'sabr' }),
  V('conocer', 'connaître', { yo: 'conozco' }),
  V('leer', 'lire'), V('creer', 'croire'),
  V('traer', 'apporter', { yo: 'traigo', ind: 'traj' }), V('caer', 'tomber', { yo: 'caigo' }),
  // -ir
  V('vivir', 'vivre'), V('escribir', 'écrire', { part: 'escrito' }), V('abrir', 'ouvrir', { part: 'abierto' }),
  V('descubrir', 'découvrir', { part: 'descubierto' }),
  V('decir', 'dire', { d: 'i', yo: 'digo', ind: 'dij', fut: 'dir', part: 'dicho', tu: 'di' }),
  V('venir', 'venir', { d: 'ie', yo: 'vengo', ind: 'vin', fut: 'vendr', tu: 'ven' }),
  V('salir', 'sortir, partir', { yo: 'salgo', fut: 'saldr', tu: 'sal' }),
  V('pedir', 'demander, commander', { d: 'i' }), V('servir', 'servir', { d: 'i' }),
  V('seguir', 'suivre, continuer', { d: 'i' }), V('elegir', 'choisir', { d: 'i' }),
  V('dormir', 'dormir', { d: 'ue' }), V('morir', 'mourir', { d: 'ue', part: 'muerto' }),
  V('sentir', 'sentir, regretter', { d: 'ie' }), V('preferir', 'préférer', { d: 'ie' }),
  V('conducir', 'conduire', { yo: 'conduzco', ind: 'conduj' }),
  V('traducir', 'traduire', { yo: 'traduzco', ind: 'traduj' }),
  V('construir', 'construire'),
  V('oír', 'entendre', { yo: 'oigo', pres: ['oigo', 'oyes', 'oye', 'oímos', 'oís', 'oyen'], fut: 'oir' }),
  // Très irréguliers
  V('ser', 'être (identité)', {
    pres: ['soy', 'eres', 'es', 'somos', 'sois', 'son'], indef: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    imp: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'], sp: 'se', tu: 'sé', part: 'sido',
  }),
  V('ir', 'aller', {
    pres: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'], indef: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    imp: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'], sp: 'vay', tu: 've', nos: 'vamos', part: 'ido',
  }),
  V('estar', 'être (état, lieu)', {
    pres: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'], ind: 'estuv',
    spT: ['esté', 'estés', 'esté', 'estemos', 'estéis', 'estén'], tu: 'está',
  }),
  V('dar', 'donner', {
    pres: ['doy', 'das', 'da', 'damos', 'dais', 'dan'], indef: ['di', 'diste', 'dio', 'dimos', 'disteis', 'dieron'],
    spT: ['dé', 'des', 'dé', 'demos', 'deis', 'den'],
  }),
  V('ver', 'voir', {
    pres: ['veo', 'ves', 've', 'vemos', 'veis', 'ven'], indef: ['vi', 'viste', 'vio', 'vimos', 'visteis', 'vieron'],
    imp: ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían'], sp: 've', part: 'visto',
  }),
  V('haber', 'avoir (auxiliaire)', {
    pres: ['he', 'has', 'ha', 'hemos', 'habéis', 'han'], ind: 'hub', fut: 'habr', sp: 'hay',
  }),
];

const VERBE = Object.fromEntries(VERBES.map((v) => [v.inf, v]));

function groupe(v) { const f = v.inf.slice(-2); return f === 'ír' ? 'ir' : f; }
function radical(v) { return v.inf.slice(0, -2); }

// Change la dernière voyelle e/o/u du radical : e→ie, o→ue, u→ue, e→i (ou la forme « faible » des -ir : e→i, o→u)
function diphtongue(rad, d, faible) {
  if (!d) return rad;
  let voy = d === 'ue' ? 'o' : 'e', pos = rad.lastIndexOf(voy);
  if (pos < 0 && d === 'ue') { voy = 'u'; pos = rad.lastIndexOf('u'); } // jugar
  if (pos < 0) return rad;
  const rempl = faible ? ({ o: 'u', e: 'i' }[voy] || voy) : (d === 'ue' ? 'ue' : d);
  return rad.slice(0, pos) + rempl + rad.slice(pos + 1);
}

// Orthographe : garder le son du radical devant e (verbes en -ar) ou devant o/a (verbes en -er/-ir)
function devantE(rad) { // -car, -gar, -zar
  if (rad.endsWith('c')) return rad.slice(0, -1) + 'qu';
  if (rad.endsWith('g')) return rad + 'u';
  if (rad.endsWith('z')) return rad.slice(0, -1) + 'c';
  return rad;
}
function devantOA(rad) { // -ger/-gir, -guir
  if (rad.endsWith('gu')) return rad.slice(0, -1);
  if (rad.endsWith('g')) return rad.slice(0, -1) + 'j';
  return rad;
}
const finVoyelle = (rad) => /[aeo]$/.test(rad);
const enUir = (v) => /uir$/.test(v.inf) && !/guir$/.test(v.inf);
const accentue = (s) => s.replace(/a$/, 'á').replace(/e$/, 'é');

function present(v) {
  if (v.pres) return v.pres.slice();
  const g = groupe(v), r = radical(v);
  const fins = { ar: ['o', 'as', 'a', 'amos', 'áis', 'an'], er: ['o', 'es', 'e', 'emos', 'éis', 'en'], ir: ['o', 'es', 'e', 'imos', 'ís', 'en'] }[g];
  return fins.map((f, p) => {
    const fort = p !== 3 && p !== 4;
    let rad = fort ? diphtongue(r, v.d) : r;
    if (enUir(v) && fort) rad += 'y';
    if (p === 0) {
      if (v.yo) return v.yo;
      if (g !== 'ar') rad = devantOA(rad);
    }
    return rad + f;
  });
}

function indefini(v) {
  if (v.indef) return v.indef.slice();
  if (v.ind) {
    const r = v.ind, j = r.endsWith('j');
    return ['e', 'iste', 'o', 'imos', 'isteis', j ? 'eron' : 'ieron'].map((f, p) => (p === 2 && r === 'hic' ? 'hizo' : r + f));
  }
  const g = groupe(v), r = radical(v);
  if (g === 'ar') return ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'].map((f, p) => (p === 0 ? devantE(r) : r) + f);
  const voy = finVoyelle(r) || enUir(v) || v.inf === 'oír';
  return ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'].map((f, p) => {
    let rad = r;
    if ((p === 2 || p === 5) && g === 'ir' && v.d) rad = diphtongue(r, v.d, true);
    if (voy) {
      if (p === 2) return rad + 'yó';
      if (p === 5) return rad + 'yeron';
      if (finVoyelle(r) && p !== 0) f = f.replace(/^i/, 'í');
    }
    return rad + f;
  });
}

function imparfait(v) {
  if (v.imp) return v.imp.slice();
  const r = radical(v);
  const fins = groupe(v) === 'ar' ? ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'] : ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'];
  return fins.map((f) => r + f);
}

function futurBase(v) { return v.fut || v.inf; }
function futur(v) { return ['é', 'ás', 'á', 'emos', 'éis', 'án'].map((f) => futurBase(v) + f); }
function conditionnel(v) { return ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'].map((f) => futurBase(v) + f); }

function participe(v) {
  if (v.part) return v.part;
  const r = radical(v);
  if (groupe(v) === 'ar') return r + 'ado';
  return r + (finVoyelle(r) ? 'ído' : 'ido');
}

function subjPresent(v) {
  if (v.spT) return v.spT.slice();
  const g = groupe(v);
  const fins = g === 'ar' ? ['e', 'es', 'e', 'emos', 'éis', 'en'] : ['a', 'as', 'a', 'amos', 'áis', 'an'];
  if (v.sp || v.yo) {
    const rad = v.sp || v.yo.replace(/o$/, '');
    return fins.map((f) => rad + f);
  }
  const r = radical(v);
  return fins.map((f, p) => {
    const fort = p !== 3 && p !== 4;
    let rad = fort ? diphtongue(r, v.d) : (g === 'ir' && v.d ? diphtongue(r, v.d, true) : r);
    if (v.d === 'i') rad = diphtongue(r, 'i');
    if (enUir(v)) rad += 'y';
    return (g === 'ar' ? devantE(rad) : devantOA(rad)) + f;
  });
}

function subjImparfait(v) {
  const base = indefini(v)[5].replace(/ron$/, '');
  return ['ra', 'ras', 'ra', 'ramos', 'rais', 'ran'].map((f, p) => (p === 3 ? accentue(base) : base) + f);
}

function imperatif(v) {
  const sp = subjPresent(v), pr = present(v);
  const vos = v.inf === 'ir' ? 'id' : v.inf.replace(/r$/, 'd');
  return ['—', v.tu || pr[2], sp[2], v.nos || sp[3], vos, sp[5]];
}

const AUX = { perf: ['he', 'has', 'ha', 'hemos', 'habéis', 'han'], plus: ['había', 'habías', 'había', 'habíamos', 'habíais', 'habían'] };

function conjuguer(inf, temps) {
  const v = typeof inf === 'string' ? VERBE[inf] : inf;
  if (!v) return null;
  switch (temps) {
    case 'pres': return present(v);
    case 'indef': return indefini(v);
    case 'imp': return imparfait(v);
    case 'perf': return AUX.perf.map((a) => a + ' ' + participe(v));
    case 'plus': return AUX.plus.map((a) => a + ' ' + participe(v));
    case 'fut': return futur(v);
    case 'cond': return conditionnel(v);
    case 'sp': return subjPresent(v);
    case 'si': return subjImparfait(v);
    case 'impe': return imperatif(v);
  }
  return null;
}

// Ce qui est irrégulier dans ce verbe, pour l'afficher
function irregularites(v) {
  const t = [];
  if (['ser', 'ir', 'estar', 'dar', 'ver', 'haber'].includes(v.inf)) t.push('très irrégulier');
  if (v.d) t.push(v.d === 'i' ? 'e → i' : (v.d === 'ie' ? 'e → ie' : (v.inf === 'jugar' ? 'u → ue' : 'o → ue')));
  if (v.yo) t.push('« yo » irrégulier : ' + v.yo);
  if (v.ind) t.push('passé simple fort : ' + v.ind + '-');
  if (v.fut) t.push('futur : ' + v.fut + '-');
  if (v.part) t.push('participe : ' + v.part);
  if (enUir(v)) t.push('i → y');
  if (!t.length && (finVoyelle(radical(v)) && groupe(v) !== 'ar')) t.push('y au passé simple');
  if (!t.length && /(car|gar|zar)$/.test(v.inf)) t.push('orthographe : ' + v.inf.slice(-3, -2) + ' devant e');
  return t;
}
