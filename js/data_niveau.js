'use strict';
/* Test de niveau, écrit pour ¡Vamos! : 24 questions de plus en plus difficiles (A2, B1, B2), inspirées des niveaux européens (CECR).
   type : vocabulaire, grammaire, écoute (la phrase es est seulement entendue), lecture. ok = index de la bonne réponse. */
const NIVEAU_QS = [
  // A2
  { niv: 'A2', type: 'Vocabulaire', q: 'Que veut dire « el billete » ?', choix: ['le billet', 'la valise', 'le quai', 'le retard'], ok: 0 },
  { niv: 'A2', type: 'Grammaire', q: 'Complète : « Ayer ___ al cine con mis amigos. »', choix: ['fui', 'voy', 'iba a', 'he ido'], ok: 0 },
  { niv: 'A2', type: 'Grammaire', q: 'Complète : « Madrid ___ en el centro de España. »', choix: ['está', 'es', 'hay', 'tiene'], ok: 0 },
  { niv: 'A2', type: 'Écoute', es: '¿Me pone un café con leche, por favor?', q: 'Qu’as-tu entendu ?', choix: ['Une commande au café', 'Une question sur le chemin', 'Une réservation d’hôtel', 'Un rendez-vous chez le médecin'], ok: 0 },
  { niv: 'A2', type: 'Grammaire', q: 'Complète : « Cuando era niña, ___ en un pueblo. »', choix: ['vivía', 'viví', 'vivo', 'viviré'], ok: 0 },
  { niv: 'A2', type: 'Vocabulaire', q: 'Le contraire de « largo » (long) :', choix: ['corto', 'ancho', 'alto', 'lleno'], ok: 0 },
  { niv: 'A2', type: 'Lecture', es: 'Marta trabaja de lunes a viernes. Los sábados va al mercado y los domingos descansa en casa.', q: 'Que fait Marta le samedi ?', choix: ['Elle va au marché', 'Elle travaille', 'Elle se repose', 'Elle va au cinéma'], ok: 0 },
  { niv: 'A2', type: 'Écoute', es: 'El tren a Sevilla sale del andén número cuatro.', q: 'D’où part le train ?', choix: ['Du quai 4', 'Du quai 14', 'Du quai 2', 'De la gare routière'], ok: 0 },
  // B1
  { niv: 'B1', type: 'Grammaire', q: 'Complète : « Quiero que tú ___ conmigo. »', choix: ['vengas', 'vienes', 'venir', 'vendrás'], ok: 0 },
  { niv: 'B1', type: 'Grammaire', q: 'Complète : « Estaba leyendo cuando ___ el teléfono. »', choix: ['sonó', 'sonaba', 'ha sonado', 'suena'], ok: 0 },
  { niv: 'B1', type: 'Grammaire', q: 'Complète : « Cuando ___ a casa, llámame. »', choix: ['llegues', 'llegarás', 'llegas', 'llegaste'], ok: 0 },
  { niv: 'B1', type: 'Vocabulaire', q: '« Echar de menos a alguien » veut dire :', choix: ['regretter son absence', 'le mettre dehors', 'le trouver petit', 'l’oublier'], ok: 0 },
  { niv: 'B1', type: 'Grammaire', q: 'Complète : « Gracias ___ tu ayuda. »', choix: ['por', 'para', 'de', 'a'], ok: 0 },
  { niv: 'B1', type: 'Écoute', es: 'No creo que lleguemos a tiempo, hay un atasco enorme.', q: 'Que dit la personne ?', choix: ['Qu’ils seront sans doute en retard', 'Qu’ils sont en avance', 'Qu’ils ont raté l’avion', 'Qu’il n’y a personne sur la route'], ok: 0 },
  { niv: 'B1', type: 'Lecture', es: 'Aunque llovía, decidimos salir. Al final, fue el mejor paseo del verano.', q: 'Qu’ont-ils fait ?', choix: ['Ils sont sortis malgré la pluie', 'Ils sont restés à la maison', 'Ils ont attendu le soleil', 'Ils sont partis en voiture'], ok: 0 },
  { niv: 'B1', type: 'Grammaire', q: 'Complète : « Todavía no ___ el libro que me prestaste. »', choix: ['he terminado', 'terminaba', 'terminaré', 'termine'], ok: 0 },
  // B2
  { niv: 'B2', type: 'Grammaire', q: 'Complète : « Si ___ más tiempo, aprendería japonés. »', choix: ['tuviera', 'tendría', 'tengo', 'tenga'], ok: 0 },
  { niv: 'B2', type: 'Grammaire', q: 'Complète : « Si me lo hubieras dicho, te ___ ayudado. »', choix: ['habría', 'hubiera', 'había', 'haya'], ok: 0 },
  { niv: 'B2', type: 'Grammaire', q: 'Complète : « Me pidió que la ___ al aeropuerto. »', choix: ['llevara', 'llevo', 'lleve', 'llevaría'], ok: 0 },
  { niv: 'B2', type: 'Vocabulaire', q: '« Meter la pata » veut dire :', choix: ['faire une gaffe', 'marcher vite', 'se blesser', 'mettre la table'], ok: 0 },
  { niv: 'B2', type: 'Écoute', es: 'Habla como si lo supiera todo, pero en realidad no tiene ni idea.', q: 'Que pense-t-on de cette personne ?', choix: ['Elle prétend tout savoir sans rien savoir', 'Elle est très savante', 'Elle parle trop bas', 'Elle ne parle jamais'], ok: 0 },
  { niv: 'B2', type: 'Lecture', es: 'A pesar de las críticas, el ayuntamiento mantuvo el proyecto, ya que lo consideraba imprescindible para el barrio.', q: 'Pourquoi la mairie a-t-elle gardé le projet ?', choix: ['Elle le jugeait indispensable', 'Les critiques étaient positives', 'Le projet était gratuit', 'Le quartier l’avait demandé'], ok: 0 },
  { niv: 'B2', type: 'Grammaire', q: 'Laquelle de ces phrases est correcte ?', choix: ['Busco a alguien que hable ruso.', 'Busco a alguien que hablara ruso mañana.', 'Busco alguien que hablo ruso.', 'Busco a alguien quien hable ruso.'], ok: 0 },
  { niv: 'B2', type: 'Vocabulaire', q: '« Sin embargo » se rapproche le plus de :', choix: ['no obstante', 'por lo tanto', 'además', 'o sea'], ok: 0 },
];
