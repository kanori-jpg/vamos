'use strict';
/* Textes à lire et écouter, écrits pour ¡Vamos! (fiction, aucun texte copié).
   Chaque phrase a un son. g = petit lexique des mots difficiles (forme exacte du texte → sens).
   q = questions de compréhension : ok = index de la bonne réponse. */

const HISTOIRES = [
  {
    id: 'h-tren', em: '🚆', titre: 'El tren de las siete', theme: 'Voyage',
    intro: 'Un matin, rien ne se passe comme prévu.',
    phrases: [
      { es: 'Aquel lunes, Marta se despertó tarde porque no había oído el despertador.', fr: 'Ce lundi-là, Marta s’est réveillée tard parce qu’elle n’avait pas entendu le réveil.' },
      { es: 'Se vistió a toda prisa, cogió el bolso y salió corriendo de casa.', fr: 'Elle s’est habillée à toute vitesse, a pris son sac et est sortie de chez elle en courant.' },
      { es: 'Llovía a cántaros y no había ningún taxi libre.', fr: 'Il pleuvait à verse et il n’y avait aucun taxi libre.' },
      { es: 'Cuando por fin llegó a la estación, el tren de las siete ya se había ido.', fr: 'Quand elle est enfin arrivée à la gare, le train de sept heures était déjà parti.' },
      { es: 'Marta se sentó en un banco del andén, empapada y de muy mal humor.', fr: 'Marta s’est assise sur un banc du quai, trempée et de très mauvaise humeur.' },
      { es: 'A su lado, un señor mayor leía el periódico tranquilamente.', fr: 'À côté d’elle, un vieux monsieur lisait tranquillement le journal.' },
      { es: '—¿Usted también ha perdido el tren? —le preguntó Marta.', fr: '« Vous aussi, vous avez raté le train ? » lui a demandé Marta.' },
      { es: '—No, yo no tengo prisa —contestó él—. Vengo aquí todas las mañanas a ver pasar los trenes.', fr: '« Non, moi, je ne suis pas pressé, a-t-il répondu. Je viens ici tous les matins regarder passer les trains. »' },
      { es: 'Durante cuarenta años fue maquinista en esta misma línea.', fr: 'Pendant quarante ans, il a été conducteur de train sur cette même ligne.' },
      { es: 'Le contó tantas historias que Marta se olvidó de la hora.', fr: 'Il lui a raconté tant d’histoires que Marta en a oublié l’heure.' },
      { es: 'Cuando llegó el tren siguiente, casi le dio pena subir.', fr: 'Quand le train suivant est arrivé, elle a presque regretté de monter.' },
      { es: 'Desde entonces, a veces pierde el tren a propósito.', fr: 'Depuis, il lui arrive de rater le train exprès.' },
    ],
    g: { 'despertó': 's’est réveillée', 'a toda prisa': 'à toute vitesse', 'empapada': 'trempée', 'andén': 'quai', 'maquinista': 'conducteur de train', 'a propósito': 'exprès', 'le dio pena': 'ça lui a fait de la peine', 'contestó': 'a répondu', 'banco': 'banc' },
    q: [
      { q: 'Pourquoi Marta est-elle en retard ?', choix: ['Elle n’a pas entendu son réveil.', 'Son train a été annulé.', 'Elle a perdu son sac.'], ok: 0 },
      { q: 'Que faisait le vieux monsieur à la gare ?', choix: ['Il attendait sa fille.', 'Il regardait passer les trains.', 'Il vendait des journaux.'], ok: 1 },
      { q: 'Que fait parfois Marta depuis ce jour ?', choix: ['Elle prend un taxi.', 'Elle se lève plus tôt.', 'Elle rate le train exprès.'], ok: 2 },
    ],
  },
  {
    id: 'h-receta', em: '🍲', titre: 'La receta de la abuela', theme: 'Famille',
    intro: 'Un cahier de recettes, et un secret de famille.',
    phrases: [
      { es: 'Cuando mi abuela murió, me dejó un cuaderno viejo lleno de recetas.', fr: 'Quand ma grand-mère est morte, elle m’a laissé un vieux cahier plein de recettes.' },
      { es: 'Ella siempre decía que la cocina era la mejor manera de decir «te quiero».', fr: 'Elle disait toujours que la cuisine était la meilleure façon de dire « je t’aime ».' },
      { es: 'Los domingos, toda la familia comía en su casa y ella preparaba un cocido enorme.', fr: 'Le dimanche, toute la famille déjeunait chez elle et elle préparait un énorme pot-au-feu.' },
      { es: 'Nadie sabía por qué su cocido estaba tan rico.', fr: 'Personne ne savait pourquoi son pot-au-feu était si délicieux.' },
      { es: 'El año pasado intenté hacerlo yo, siguiendo el cuaderno paso a paso.', fr: 'L’année dernière, j’ai essayé de le faire moi-même, en suivant le cahier pas à pas.' },
      { es: 'Me quedó bien, pero no sabía igual que el suyo.', fr: 'Il était réussi, mais il n’avait pas le même goût que le sien.' },
      { es: 'Entonces mi tía me llamó y me dijo que mirara la última página.', fr: 'Alors ma tante m’a appelée et m’a dit de regarder la dernière page.' },
      { es: 'Allí, con letra muy pequeña, había una frase: «Cocínalo sin prisa y con alguien a tu lado».', fr: 'Là, d’une écriture minuscule, il y avait une phrase : « Cuisine-le sans te presser et avec quelqu’un à tes côtés ».' },
      { es: 'El domingo siguiente invité a mis primos y lo preparamos juntos.', fr: 'Le dimanche suivant, j’ai invité mes cousins et nous l’avons préparé ensemble.' },
      { es: 'Tardamos cuatro horas, nos reímos muchísimo y, por fin, el cocido supo como antes.', fr: 'Nous avons mis quatre heures, nous avons énormément ri et, enfin, le pot-au-feu a eu le goût d’avant.' },
    ],
    g: { 'cuaderno': 'cahier', 'cocido': 'pot-au-feu espagnol', 'paso a paso': 'pas à pas', 'me quedó bien': 'je l’ai réussi', 'sabía igual': 'avait le même goût', 'letra': 'écriture', 'sin prisa': 'sans se presser', 'tardamos': 'nous avons mis (du temps)', 'supo': 'a eu le goût', 'mirara': 'que je regarde' },
    q: [
      { q: 'Que préparait la grand-mère le dimanche ?', choix: ['Une paella.', 'Un cocido.', 'Des gâteaux.'], ok: 1 },
      { q: 'Que disait la dernière page du cahier ?', choix: ['Ajouter plus de sel.', 'Cuisiner sans se presser et à plusieurs.', 'Utiliser une vieille casserole.'], ok: 1 },
      { q: '« Me dijo que mirara » : pourquoi « mirara » ?', choix: ['C’est un futur.', 'C’est un subjonctif imparfait après un ordre au passé.', 'C’est un imparfait de l’indicatif.'], ok: 1 },
    ],
  },
  {
    id: 'h-entrevista', em: '💼', titre: 'La entrevista', theme: 'Travail',
    intro: 'Un entretien d’embauche qui prend un tour inattendu.',
    phrases: [
      { es: 'Daniel llevaba seis meses buscando trabajo cuando por fin lo llamaron para una entrevista.', fr: 'Daniel cherchait du travail depuis six mois quand on l’a enfin appelé pour un entretien.' },
      { es: 'Se preparó durante días: repasó su currículum y ensayó las respuestas delante del espejo.', fr: 'Il s’est préparé pendant des jours : il a relu son CV et a répété ses réponses devant le miroir.' },
      { es: 'El día de la entrevista, la directora le hizo una pregunta que no esperaba.', fr: 'Le jour de l’entretien, la directrice lui a posé une question à laquelle il ne s’attendait pas.' },
      { es: '—Si pudiera trabajar en cualquier cosa, ¿qué haría?', fr: '« Si vous pouviez travailler dans n’importe quoi, que feriez-vous ? »' },
      { es: 'Daniel dudó un momento y luego decidió ser sincero.', fr: 'Daniel a hésité un instant, puis il a décidé d’être sincère.' },
      { es: '—Abriría una pequeña librería con cafetería en mi barrio.', fr: '« J’ouvrirais une petite librairie-café dans mon quartier. »' },
      { es: 'La directora sonrió y le dijo que era la respuesta más honesta que había oído en todo el día.', fr: 'La directrice a souri et lui a dit que c’était la réponse la plus honnête qu’elle avait entendue de toute la journée.' },
      { es: 'Una semana después, le ofrecieron el puesto.', fr: 'Une semaine plus tard, on lui a proposé le poste.' },
      { es: 'Hoy Daniel trabaja en la empresa, pero los sábados ahorra para su librería.', fr: 'Aujourd’hui, Daniel travaille dans l’entreprise, mais le samedi, il économise pour sa librairie.' },
      { es: 'Dice que, cuando la abra, la directora será su primera clienta.', fr: 'Il dit que, quand il l’ouvrira, la directrice sera sa première cliente.' },
    ],
    g: { 'llevaba seis meses buscando': 'cherchait depuis six mois', 'repasó': 'a révisé', 'ensayó': 'a répété', 'espejo': 'miroir', 'dudó': 'a hésité', 'librería': 'librairie', 'ofrecieron': 'ont proposé', 'puesto': 'poste', 'ahorra': 'économise', 'cuando la abra': 'quand il l’ouvrira' },
    q: [
      { q: 'Depuis combien de temps Daniel cherchait-il du travail ?', choix: ['Six semaines.', 'Six mois.', 'Un an.'], ok: 1 },
      { q: 'Quel est le rêve de Daniel ?', choix: ['Devenir directeur.', 'Ouvrir une librairie-café.', 'Voyager en Amérique.'], ok: 1 },
      { q: '« Cuando la abra » : quel temps est « abra » ?', choix: ['Subjonctif présent.', 'Futur.', 'Passé simple.'], ok: 0 },
    ],
  },
  {
    id: 'h-vecina', em: '🪴', titre: 'La vecina del quinto', theme: 'Quartier',
    intro: 'Une voisine mystérieuse et des plantes sur le palier.',
    phrases: [
      { es: 'Cuando me mudé a este edificio, nadie conocía a la vecina del quinto.', fr: 'Quand j’ai emménagé dans cet immeuble, personne ne connaissait la voisine du cinquième.' },
      { es: 'Solo sabíamos que tenía el rellano lleno de plantas y que nunca usaba el ascensor.', fr: 'Nous savions seulement que son palier était plein de plantes et qu’elle ne prenait jamais l’ascenseur.' },
      { es: 'Un verano, durante la ola de calor, vi que las plantas se estaban secando.', fr: 'Un été, pendant la vague de chaleur, j’ai vu que les plantes étaient en train de sécher.' },
      { es: 'Llamé a su puerta varias veces, pero nadie abrió.', fr: 'J’ai frappé à sa porte plusieurs fois, mais personne n’a ouvert.' },
      { es: 'Así que empecé a regarlas todas las noches, sin decírselo a nadie.', fr: 'Alors j’ai commencé à les arroser tous les soirs, sans le dire à personne.' },
      { es: 'En septiembre encontré una nota pegada en mi puerta.', fr: 'En septembre, j’ai trouvé un mot collé sur ma porte.' },
      { es: '«Gracias por cuidar de mis plantas. Estuve dos meses en el hospital. Pase a tomar un café cuando quiera».', fr: '« Merci d’avoir pris soin de mes plantes. J’ai passé deux mois à l’hôpital. Passez prendre un café quand vous voulez. »' },
      { es: 'Ahora tomamos café juntas cada jueves.', fr: 'Maintenant, nous prenons un café ensemble tous les jeudis.' },
      { es: 'Ella me enseña a cuidar las plantas y yo le enseño a usar el móvil.', fr: 'Elle m’apprend à m’occuper des plantes et moi, je lui apprends à se servir de son portable.' },
    ],
    g: { 'edificio': 'immeuble', 'rellano': 'palier', 'secando': 'en train de sécher', 'regarlas': 'les arroser', 'nota': 'mot, petit message', 'pegada': 'collée', 'cuidar de': 'prendre soin de', 'pase': 'passez (impératif, usted)', 'cuando quiera': 'quand vous voudrez', 'enseña': 'apprend (à quelqu’un)' },
    q: [
      { q: 'Pourquoi la narratrice arrose-t-elle les plantes ?', choix: ['La voisine le lui a demandé.', 'Elles séchaient pendant la canicule.', 'Elle veut les garder.'], ok: 1 },
      { q: 'Où était la voisine ?', choix: ['En vacances.', 'À l’hôpital.', 'Chez sa fille.'], ok: 1 },
      { q: '« Cuando quiera » est suivi du subjonctif car…', choix: ['le moment est dans le futur et indéterminé.', 'c’est une négation.', 'c’est une habitude.'], ok: 0 },
    ],
  },
  {
    id: 'h-cuba', em: '🎺', titre: 'Una noche en La Habana', theme: 'Voyage',
    intro: 'Un voyage, une panne de courant et de la musique.',
    phrases: [
      { es: 'Hace dos años viajé sola a Cuba para celebrar mis treinta años.', fr: 'Il y a deux ans, j’ai voyagé seule à Cuba pour fêter mes trente ans.' },
      { es: 'La segunda noche, mientras cenaba en un restaurante pequeño, se fue la luz en todo el barrio.', fr: 'Le deuxième soir, pendant que je dînais dans un petit restaurant, il y a eu une coupure de courant dans tout le quartier.' },
      { es: 'Pensé que la noche se había acabado, pero nadie parecía preocupado.', fr: 'J’ai pensé que la soirée était finie, mais personne ne semblait inquiet.' },
      { es: 'El dueño sacó unas velas y un camarero empezó a tocar la guitarra.', fr: 'Le patron a sorti des bougies et un serveur s’est mis à jouer de la guitare.' },
      { es: 'Poco a poco, la gente de la calle se fue acercando.', fr: 'Peu à peu, les gens de la rue se sont approchés.' },
      { es: 'Una señora me agarró de la mano y me enseñó a bailar son.', fr: 'Une dame m’a prise par la main et m’a appris à danser le son.' },
      { es: 'Bailamos y cantamos hasta que volvió la luz, ya de madrugada.', fr: 'Nous avons dansé et chanté jusqu’au retour du courant, au petit matin.' },
      { es: 'Si alguien me hubiera dicho que mi mejor recuerdo sería un apagón, no lo habría creído.', fr: 'Si quelqu’un m’avait dit que mon meilleur souvenir serait une panne de courant, je ne l’aurais pas cru.' },
    ],
    g: { 'se fue la luz': 'il y a eu une coupure de courant', 'dueño': 'patron, propriétaire', 'velas': 'bougies', 'camarero': 'serveur', 'se fue acercando': 's’est approchée peu à peu', 'agarró': 'a attrapé', 'son': 'le son (musique cubaine)', 'de madrugada': 'au petit matin', 'apagón': 'panne de courant', 'hubiera dicho': 'avait dit' },
    q: [
      { q: 'Pourquoi la narratrice est-elle allée à Cuba ?', choix: ['Pour son travail.', 'Pour fêter ses trente ans.', 'Pour voir une amie.'], ok: 1 },
      { q: 'Que s’est-il passé pendant le dîner ?', choix: ['Un orage.', 'Une panne de courant.', 'Un concert prévu.'], ok: 1 },
      { q: '« Si alguien me hubiera dicho… no lo habría creído » exprime…', choix: ['une condition possible.', 'une hypothèse sur le passé qui ne s’est pas réalisée.', 'un ordre.'], ok: 1 },
    ],
  },
  {
    id: 'h-examen', em: '📚', titre: 'Ojalá apruebe', theme: 'Études',
    intro: 'La veille d’un examen, et des conseils de grand frère.',
    phrases: [
      { es: 'Mañana tengo el examen de conducir y estoy muy nerviosa.', fr: 'Demain, j’ai l’examen du permis de conduire et je suis très nerveuse.' },
      { es: 'Ya lo suspendí una vez porque me olvidé de mirar por el retrovisor.', fr: 'Je l’ai déjà raté une fois parce que j’ai oublié de regarder dans le rétroviseur.' },
      { es: 'Mi hermano dice que no me preocupe, que es normal que esté nerviosa.', fr: 'Mon frère dit de ne pas m’inquiéter, qu’il est normal que je sois nerveuse.' },
      { es: 'Me ha aconsejado que duerma bien y que no tome demasiado café.', fr: 'Il m’a conseillé de bien dormir et de ne pas boire trop de café.' },
      { es: 'También me ha dicho que, cuando esté en el coche, respire hondo y vaya despacio.', fr: 'Il m’a aussi dit que, quand je serai dans la voiture, je respire profondément et j’aille doucement.' },
      { es: 'Él aprobó a la tercera, así que sabe de lo que habla.', fr: 'Il l’a eu au troisième essai, donc il sait de quoi il parle.' },
      { es: 'Si apruebo, iremos a la playa el fin de semana en mi coche.', fr: 'Si je l’ai, nous irons à la plage le week-end avec ma voiture.' },
      { es: 'Ojalá todo salga bien.', fr: 'Pourvu que tout se passe bien.' },
    ],
    g: { 'suspendí': 'j’ai raté', 'retrovisor': 'rétroviseur', 'no me preocupe': 'que je ne m’inquiète pas', 'ha aconsejado': 'a conseillé', 'respire hondo': 'que je respire profondément', 'despacio': 'doucement, lentement', 'a la tercera': 'au troisième essai', 'salga bien': 'se passe bien' },
    q: [
      { q: 'Pourquoi a-t-elle raté l’examen la première fois ?', choix: ['Elle allait trop vite.', 'Elle a oublié le rétroviseur.', 'Elle était malade.'], ok: 1 },
      { q: 'Que conseille son frère ?', choix: ['Boire beaucoup de café.', 'Bien dormir et aller doucement.', 'Reporter l’examen.'], ok: 1 },
      { q: 'Pourquoi « Si apruebo » et pas « Si aprobaré » ?', choix: ['Après « si », jamais de futur.', 'C’est une habitude.', 'C’est un passé.'], ok: 0 },
    ],
  },
];

// Feuilleton : Lucía, de Séville, part travailler à Mexico
const FEUILLETON = {
  titre: 'De Sevilla a Ciudad de México',
  intro: 'Lucía, une Sévillane de 28 ans, accepte un poste à Mexico. Elle découvre une ville… et un autre espagnol.',
  episodes: [
    {
      id: 'f1', titre: 'La decisión',
      phrases: [
        { es: 'Lucía estaba tomando un café en la plaza cuando recibió el correo.', fr: 'Lucía prenait un café sur la place quand elle a reçu l’e-mail.' },
        { es: 'Su empresa le proponía un puesto de dos años en Ciudad de México.', fr: 'Son entreprise lui proposait un poste de deux ans à Mexico.' },
        { es: 'Al principio pensó que era una broma.', fr: 'Au début, elle a pensé que c’était une blague.' },
        { es: 'Nunca había salido de España, salvo un fin de semana en Lisboa.', fr: 'Elle n’était jamais sortie d’Espagne, à part un week-end à Lisbonne.' },
        { es: 'Esa noche se lo contó a su madre durante la cena.', fr: 'Ce soir-là, elle l’a raconté à sa mère pendant le dîner.' },
        { es: '—Si yo tuviera tu edad, no lo pensaría dos veces —le dijo su madre.', fr: '« Si j’avais ton âge, je n’hésiterais pas une seconde », lui a dit sa mère.' },
        { es: 'Lucía no durmió en toda la noche.', fr: 'Lucía n’a pas dormi de la nuit.' },
        { es: 'A la mañana siguiente, contestó al correo con una sola palabra: «Acepto».', fr: 'Le lendemain matin, elle a répondu à l’e-mail par un seul mot : « J’accepte ».' },
      ],
      g: { 'correo': 'e-mail, courrier', 'puesto': 'poste', 'broma': 'blague', 'salvo': 'sauf', 'no lo pensaría dos veces': 'je n’hésiterais pas', 'contestó': 'a répondu' },
      q: [
        { q: 'Combien de temps dure le poste ?', choix: ['Six mois.', 'Un an.', 'Deux ans.'], ok: 2 },
        { q: 'Que pense la mère de Lucía ?', choix: ['Qu’elle doit accepter.', 'Qu’elle doit refuser.', 'Qu’elle doit attendre.'], ok: 0 },
      ],
    },
    {
      id: 'f2', titre: 'Un idioma, dos mundos',
      phrases: [
        { es: 'El primer día, Lucía cogió un taxi en el aeropuerto.', fr: 'Le premier jour, Lucía a pris un taxi à l’aéroport.' },
        { es: '—Perdone, ¿me puede dejar en el piso? —le preguntó al taxista.', fr: '« Pardon, vous pouvez me déposer à l’appartement ? » a-t-elle demandé au chauffeur.' },
        { es: 'El taxista la miró por el retrovisor, muy confundido.', fr: 'Le chauffeur l’a regardée dans le rétroviseur, très perplexe.' },
        { es: '—¿En el piso? ¿En el suelo, señorita?', fr: '« Par terre ? Sur le sol, mademoiselle ? »' },
        { es: 'Lucía se rio y le explicó que en España «piso» significa apartamento.', fr: 'Lucía a ri et lui a expliqué qu’en Espagne « piso » veut dire appartement.' },
        { es: '—Ah, el departamento —dijo él—. Aquí decimos así.', fr: '« Ah, el departamento, a-t-il dit. Ici, on dit comme ça. »' },
        { es: 'Durante el viaje, el taxista le enseñó una lista de palabras: carro, celular, jugo, camión.', fr: 'Pendant le trajet, le chauffeur lui a appris une liste de mots : carro, celular, jugo, camión.' },
        { es: 'Cuando llegaron, Lucía ya tenía la sensación de haber tomado su primera clase.', fr: 'Quand ils sont arrivés, Lucía avait déjà l’impression d’avoir suivi son premier cours.' },
      ],
      g: { 'cogió': 'a pris (en Espagne)', 'taxista': 'chauffeur de taxi', 'retrovisor': 'rétroviseur', 'confundido': 'perplexe', 'suelo': 'sol', 'departamento': 'appartement (Amérique latine)', 'camión': 'bus (au Mexique)', 'celular': 'portable', 'jugo': 'jus' },
      q: [
        { q: 'Pourquoi le chauffeur est-il perplexe ?', choix: ['Lucía parle trop vite.', 'Au Mexique, « piso » veut surtout dire « sol ».', 'Il ne connaît pas l’adresse.'], ok: 1 },
        { q: 'Comment dit-on « bus » au Mexique ?', choix: ['El camión.', 'La guagua.', 'El colectivo.'], ok: 0 },
      ],
    },
    {
      id: 'f3', titre: 'Los vecinos',
      phrases: [
        { es: 'El edificio de Lucía estaba en la colonia Roma, un barrio lleno de árboles y de cafeterías.', fr: 'L’immeuble de Lucía était dans la colonia Roma, un quartier plein d’arbres et de cafés.' },
        { es: 'Su vecina, doña Carmen, vivía allí desde hacía cuarenta años.', fr: 'Sa voisine, doña Carmen, vivait là depuis quarante ans.' },
        { es: 'El segundo día, llamó a su puerta con un plato de tamales.', fr: 'Le deuxième jour, elle a frappé à sa porte avec une assiette de tamales.' },
        { es: '—Para que no extrañe tanto su casa, mija —le dijo.', fr: '« Pour que votre maison ne vous manque pas trop, ma fille », lui a-t-elle dit.' },
        { es: 'Lucía no sabía qué eran los tamales, pero le parecieron deliciosos.', fr: 'Lucía ne savait pas ce qu’étaient les tamales, mais elle les a trouvés délicieux.' },
        { es: 'Doña Carmen le explicó que se hacían con masa de maíz y se cocinaban en hojas.', fr: 'Doña Carmen lui a expliqué qu’on les faisait avec une pâte de maïs et qu’on les cuisait dans des feuilles.' },
        { es: 'Esa tarde, Lucía le preparó una tortilla de patatas.', fr: 'Cet après-midi-là, Lucía lui a préparé une tortilla de pommes de terre.' },
        { es: '—¿Tortilla? Pero si esto no es una tortilla —dijo doña Carmen, riéndose.', fr: '« Une tortilla ? Mais ce n’est pas une tortilla ! » a dit doña Carmen en riant.' },
        { es: 'Y así descubrieron que una misma palabra podía tener dos sabores distintos.', fr: 'C’est ainsi qu’elles ont découvert qu’un même mot pouvait avoir deux saveurs différentes.' },
      ],
      g: { 'colonia': 'quartier (au Mexique)', 'desde hacía': 'depuis', 'tamales': 'tamales (pâte de maïs cuite en feuille)', 'extrañe': 'regrettiez, que vous manque', 'mija': 'ma fille (affectueux)', 'masa de maíz': 'pâte de maïs', 'hojas': 'feuilles', 'tortilla': 'omelette (Espagne) / galette de maïs (Mexique)', 'sabores': 'saveurs' },
      q: [
        { q: 'Qu’apporte doña Carmen à Lucía ?', choix: ['Des tortillas.', 'Des tamales.', 'Un café.'], ok: 1 },
        { q: 'Pourquoi doña Carmen rit-elle ?', choix: ['La tortilla est ratée.', 'Au Mexique, une tortilla est une galette de maïs.', 'Elle n’aime pas les œufs.'], ok: 1 },
      ],
    },
    {
      id: 'f4', titre: 'El temblor',
      phrases: [
        { es: 'Un martes, mientras Lucía estaba en una reunión, sonó una alarma en todos los móviles.', fr: 'Un mardi, alors que Lucía était en réunion, une alarme a sonné sur tous les portables.' },
        { es: 'Sus compañeros se levantaron enseguida y salieron a la calle con calma.', fr: 'Ses collègues se sont levés immédiatement et sont sortis dans la rue calmement.' },
        { es: 'Lucía no entendía nada, así que los siguió.', fr: 'Lucía ne comprenait rien, alors elle les a suivis.' },
        { es: 'Unos segundos después, el suelo empezó a moverse.', fr: 'Quelques secondes plus tard, le sol a commencé à bouger.' },
        { es: 'Fue un temblor corto, y no pasó nada grave.', fr: 'Ce fut un séisme court, et il ne s’est rien passé de grave.' },
        { es: 'Su compañero Andrés le explicó que en la ciudad hacían simulacros varias veces al año.', fr: 'Son collègue Andrés lui a expliqué qu’en ville on faisait des exercices plusieurs fois par an.' },
        { es: '—Es importante que sepas qué hacer —le dijo—. Te enseño la aplicación de alertas.', fr: '« Il est important que tu saches quoi faire, lui a-t-il dit. Je te montre l’application d’alertes. »' },
        { es: 'Esa noche, Lucía llamó a su madre y le contó todo sin asustarla demasiado.', fr: 'Ce soir-là, Lucía a appelé sa mère et lui a tout raconté sans trop lui faire peur.' },
      ],
      g: { 'temblor': 'tremblement de terre (léger)', 'enseguida': 'tout de suite', 'con calma': 'calmement', 'los siguió': 'les a suivis', 'suelo': 'sol', 'grave': 'grave', 'simulacros': 'exercices de sécurité', 'sepas': 'que tu saches', 'asustarla': 'lui faire peur' },
      q: [
        { q: 'Que font les collègues quand l’alarme sonne ?', choix: ['Ils se cachent sous les tables.', 'Ils sortent dans la rue calmement.', 'Ils appellent leur famille.'], ok: 1 },
        { q: '« Es importante que sepas » : « sepas » vient de…', choix: ['ser', 'saber', 'salir'], ok: 1 },
      ],
    },
    {
      id: 'f5', titre: 'Un año después',
      phrases: [
        { es: 'Ha pasado un año desde que Lucía llegó a México.', fr: 'Un an s’est écoulé depuis que Lucía est arrivée au Mexique.' },
        { es: 'Ahora dice «ahorita» y «qué padre», y ya no se pierde en el metro.', fr: 'Maintenant, elle dit « ahorita » et « qué padre », et elle ne se perd plus dans le métro.' },
        { es: 'Cada domingo come con doña Carmen y Andrés, que se han hecho sus mejores amigos.', fr: 'Chaque dimanche, elle déjeune avec doña Carmen et Andrés, qui sont devenus ses meilleurs amis.' },
        { es: 'Su madre viene a visitarla el mes que viene, y Lucía ya ha preparado un recorrido por la ciudad.', fr: 'Sa mère vient lui rendre visite le mois prochain, et Lucía a déjà préparé un itinéraire dans la ville.' },
        { es: 'A veces echa de menos Sevilla, el olor a azahar y la luz de las tardes.', fr: 'Parfois, Séville lui manque, l’odeur de la fleur d’oranger et la lumière des fins d’après-midi.' },
        { es: 'Pero cuando termine su contrato, no sabe si querrá volver.', fr: 'Mais quand son contrat se terminera, elle ne sait pas si elle voudra rentrer.' },
        { es: '—Quizás me quede un poco más —le escribe a su madre—. Ya veremos.', fr: '« Peut-être que je resterai un peu plus, écrit-elle à sa mère. On verra. »' },
      ],
      g: { 'ahorita': 'tout de suite / dans un moment (Mexique)', 'qué padre': 'trop bien (Mexique)', 'se pierde': 'se perd', 'se han hecho': 'sont devenus', 'recorrido': 'itinéraire', 'azahar': 'fleur d’oranger', 'cuando termine': 'quand il se terminera', 'me quede': 'je reste', 'ya veremos': 'on verra' },
      q: [
        { q: 'Que veut dire « qué padre » au Mexique ?', choix: ['Quel père !', 'Trop bien !', 'Quel dommage !'], ok: 1 },
        { q: 'Que va faire Lucía à la fin de son contrat ?', choix: ['Rentrer à Séville tout de suite.', 'Elle ne sait pas encore.', 'Partir en Argentine.'], ok: 1 },
      ],
    },
  ],
};

// Le journal : de courts articles inventés, au ton de la presse
const JOURNAL = [
  {
    id: 'j-bicis', em: '🚲', titre: 'Valencia estrena cien kilómetros de carril bici', rubrique: 'Ciudad',
    phrases: [
      { es: 'El ayuntamiento de Valencia ha inaugurado esta semana cien kilómetros de nuevos carriles bici.', fr: 'La mairie de Valence a inauguré cette semaine cent kilomètres de nouvelles pistes cyclables.' },
      { es: 'Según el alcalde, el objetivo es que la mitad de los desplazamientos se hagan sin coche antes de 2030.', fr: 'Selon le maire, l’objectif est que la moitié des déplacements se fassent sans voiture avant 2030.' },
      { es: 'Algunos comerciantes temen que la reducción de aparcamientos afecte a sus ventas.', fr: 'Certains commerçants craignent que la réduction des places de stationnement nuise à leurs ventes.' },
      { es: 'Sin embargo, una encuesta reciente indica que el setenta por ciento de los vecinos apoya la medida.', fr: 'Cependant, un sondage récent indique que soixante-dix pour cent des habitants soutiennent la mesure.' },
      { es: 'Los primeros datos muestran que el uso de la bicicleta ha aumentado un veinte por ciento en un mes.', fr: 'Les premières données montrent que l’usage du vélo a augmenté de vingt pour cent en un mois.' },
    ],
    g: { 'estrena': 'inaugure', 'carril bici': 'piste cyclable', 'alcalde': 'maire', 'desplazamientos': 'déplacements', 'comerciantes': 'commerçants', 'temen': 'craignent', 'afecte': 'nuise, affecte', 'encuesta': 'sondage', 'apoya': 'soutient', 'medida': 'mesure' },
    q: [{ q: 'Que craignent certains commerçants ?', choix: ['La pollution.', 'Moins de places pour se garer.', 'Le prix des vélos.'], ok: 1 }],
  },
  {
    id: 'j-sequia', em: '💧', titre: 'La sequía obliga a limitar el riego en Andalucía', rubrique: 'Medio ambiente',
    phrases: [
      { es: 'Después de tres años casi sin lluvia, los embalses andaluces están al veinte por ciento de su capacidad.', fr: 'Après trois années presque sans pluie, les réservoirs andalous sont à vingt pour cent de leur capacité.' },
      { es: 'El gobierno regional ha anunciado nuevas restricciones para el riego de jardines y campos de golf.', fr: 'Le gouvernement régional a annoncé de nouvelles restrictions pour l’arrosage des jardins et des terrains de golf.' },
      { es: 'Los agricultores piden ayudas urgentes, ya que muchas cosechas se han perdido.', fr: 'Les agriculteurs demandent des aides urgentes, car beaucoup de récoltes ont été perdues.' },
      { es: 'Los expertos recuerdan que cada ciudadano puede ahorrar agua con gestos sencillos.', fr: 'Les experts rappellent que chaque citoyen peut économiser l’eau par des gestes simples.' },
      { es: 'Si no llueve este invierno, algunos pueblos podrían sufrir cortes de agua en verano.', fr: 'S’il ne pleut pas cet hiver, certains villages pourraient subir des coupures d’eau en été.' },
    ],
    g: { 'sequía': 'sécheresse', 'riego': 'arrosage, irrigation', 'embalses': 'réservoirs, barrages', 'agricultores': 'agriculteurs', 'cosechas': 'récoltes', 'ya que': 'puisque, car', 'gestos sencillos': 'gestes simples', 'cortes de agua': 'coupures d’eau' },
    q: [{ q: 'À quel niveau sont les réservoirs ?', choix: ['20 %.', '50 %.', '70 %.'], ok: 0 }],
  },
  {
    id: 'j-cafe', em: '☕', titre: 'Colombia celebra una cosecha de café récord', rubrique: 'Economía',
    phrases: [
      { es: 'Los productores colombianos han recogido este año la mayor cosecha de café de la última década.', fr: 'Les producteurs colombiens ont récolté cette année la plus grande récolte de café de la dernière décennie.' },
      { es: 'Las lluvias regulares y los nuevos métodos de cultivo explican en parte este éxito.', fr: 'Les pluies régulières et les nouvelles méthodes de culture expliquent en partie ce succès.' },
      { es: 'Muchas familias campesinas esperan que los precios se mantengan estables.', fr: 'Beaucoup de familles paysannes espèrent que les prix resteront stables.' },
      { es: 'Además, el turismo cafetero no deja de crecer en la región del Eje Cafetero.', fr: 'De plus, le tourisme du café ne cesse de croître dans la région de l’Axe du café.' },
      { es: 'Cada vez más viajeros quieren conocer las fincas y probar el café donde se cultiva.', fr: 'De plus en plus de voyageurs veulent découvrir les plantations et goûter le café là où il est cultivé.' },
    ],
    g: { 'productores': 'producteurs', 'recogido': 'récolté', 'década': 'décennie', 'éxito': 'succès', 'campesinas': 'paysannes', 'se mantengan': 'se maintiennent', 'no deja de crecer': 'ne cesse de croître', 'fincas': 'plantations, fermes', 'probar': 'goûter' },
    q: [{ q: '« Esperan que los precios se mantengan » : pourquoi le subjonctif ?', choix: ['Après « esperar que ».', 'Après « además ».', 'C’est un passé.'], ok: 0 }],
  },
  {
    id: 'j-siesta', em: '😴', titre: '¿Sigue viva la siesta?', rubrique: 'Sociedad',
    phrases: [
      { es: 'Aunque la siesta es famosa en todo el mundo, cada vez menos españoles la duermen a diario.', fr: 'Bien que la sieste soit célèbre dans le monde entier, de moins en moins d’Espagnols la font chaque jour.' },
      { es: 'Según un estudio reciente, solo uno de cada cinco adultos echa la siesta habitualmente.', fr: 'Selon une étude récente, seul un adulte sur cinq fait habituellement la sieste.' },
      { es: 'Los horarios de trabajo y las largas distancias hacen que sea difícil volver a casa a mediodía.', fr: 'Les horaires de travail et les longues distances font qu’il est difficile de rentrer chez soi à midi.' },
      { es: 'Sin embargo, los médicos recomiendan una siesta corta, de veinte minutos como máximo.', fr: 'Cependant, les médecins recommandent une sieste courte, de vingt minutes au maximum.' },
      { es: 'Dicen que mejora la memoria y el humor, siempre que no sea demasiado larga.', fr: 'Ils disent qu’elle améliore la mémoire et l’humeur, à condition qu’elle ne soit pas trop longue.' },
    ],
    g: { 'a diario': 'tous les jours', 'echa la siesta': 'fait la sieste', 'habitualmente': 'habituellement', 'hacen que sea difícil': 'font qu’il est difficile', 'a mediodía': 'à midi', 'como máximo': 'au maximum', 'siempre que': 'à condition que' },
    q: [{ q: 'Combien de temps doit durer une bonne sieste selon les médecins ?', choix: ['Vingt minutes au maximum.', 'Une heure.', 'Deux heures.'], ok: 0 }],
  },
  {
    id: 'j-lengua', em: '🌎', titre: 'El español, cada vez más hablado', rubrique: 'Cultura',
    phrases: [
      { es: 'Más de quinientos millones de personas tienen el español como lengua materna.', fr: 'Plus de cinq cents millions de personnes ont l’espagnol pour langue maternelle.' },
      { es: 'Es el segundo idioma del mundo por número de hablantes nativos, después del chino.', fr: 'C’est la deuxième langue du monde par le nombre de locuteurs natifs, après le chinois.' },
      { es: 'Estados Unidos ya es uno de los países con más hispanohablantes del planeta.', fr: 'Les États-Unis sont déjà l’un des pays qui comptent le plus d’hispanophones de la planète.' },
      { es: 'Aunque existen muchas diferencias de vocabulario y de acento, los hablantes se entienden sin problema.', fr: 'Bien qu’il existe beaucoup de différences de vocabulaire et d’accent, les locuteurs se comprennent sans problème.' },
      { es: 'Las academias de la lengua de veintitrés países trabajan juntas para mantener esa unidad.', fr: 'Les académies de la langue de vingt-trois pays travaillent ensemble pour maintenir cette unité.' },
    ],
    g: { 'lengua materna': 'langue maternelle', 'hablantes nativos': 'locuteurs natifs', 'hispanohablantes': 'hispanophones', 'se entienden': 'se comprennent', 'mantener': 'maintenir' },
    q: [{ q: 'Après quelle langue l’espagnol est-il le plus parlé par des natifs ?', choix: ['L’anglais.', 'Le chinois.', 'L’hindi.'], ok: 1 }],
  },
];
