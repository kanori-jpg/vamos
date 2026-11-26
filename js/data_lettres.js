'use strict';
/* Correspondants, écrits pour ¡Vamos! : chacun envoie une lettre ; tu réponds en choisissant tes phrases,
   et la lettre suivante arrive le lendemain, en tenant compte de ta réponse à la 1re question (ouverture[clé]).
   Tu écris au féminin. */
const CORRESPONDANTS = [
  {
    id: 'pilar', nom: 'Pilar', em: '👵🏽', desc: 'maîtresse d’école retraitée, à Cadix', pays: '🇪🇸', couleur: '#c1502e',
    salut: { es: 'Querida Pilar:', fr: 'Chère Pilar,' }, fin: { es: 'Un abrazo muy fuerte.', fr: 'Je t’embrasse très fort.' },
    lettres: [
      { num: 1, titre: 'Desde Cádiz', ouverture: {},
        phrases: [
          { es: '¡Hola! Me llamo Pilar y vivo en Cádiz, junto al mar.', fr: 'Bonjour ! Je m’appelle Pilar et je vis à Cadix, au bord de la mer.' },
          { es: 'Fui maestra durante treinta y cinco años, y ahora estoy jubilada.', fr: 'J’ai été institutrice pendant trente-cinq ans, et maintenant je suis à la retraite.' },
          { es: 'Me han dicho que estás aprendiendo español. ¡Qué ilusión!', fr: 'On m’a dit que tu apprenais l’espagnol. Quelle joie !' },
          { es: 'Todas las mañanas paseo por la playa con mi perra, Lola.', fr: 'Tous les matins, je me promène sur la plage avec ma chienne, Lola.' },
          { es: 'Cuéntame un poco de ti.', fr: 'Parle-moi un peu de toi.' },
        ],
        questions: [
          { es: '¿A qué te dedicas?', fr: 'Que fais-tu dans la vie ?', options: [
            { cle: 'oficina', es: 'Trabajo en una oficina, pero sueño con viajar.', fr: 'Je travaille dans un bureau, mais je rêve de voyager.' },
            { cle: 'estudios', es: 'Estoy estudiando y aprendo idiomas.', fr: 'Je fais des études et j’apprends des langues.' },
            { cle: 'casa', es: 'Trabajo desde casa, con mi ordenador.', fr: 'Je travaille de chez moi, avec mon ordinateur.' }] },
          { es: '¿Tienes animales?', fr: 'Tu as des animaux ?', options: [
            { cle: 'gato', es: 'Sí, tengo un gato muy perezoso.', fr: 'Oui, j’ai un chat très paresseux.' },
            { cle: 'perros', es: 'No, pero me encantan los perros.', fr: 'Non, mais j’adore les chiens.' },
            { cle: 'piso', es: 'No, vivo en un piso pequeño.', fr: 'Non, je vis dans un petit appartement.' }] },
        ] },
      { num: 2, titre: 'El Carnaval',
        ouverture: {
          oficina: { es: '¿Trabajas en una oficina? Entonces necesitas unas vacaciones en Cádiz.', fr: 'Tu travailles dans un bureau ? Alors il te faut des vacances à Cadix.' },
          estudios: { es: '¡Qué bien que estudies! Nunca es tarde para aprender.', fr: 'C’est bien que tu étudies ! Il n’est jamais trop tard pour apprendre.' },
          casa: { es: 'Trabajar desde casa es cómodo, pero no te olvides de salir a pasear.', fr: 'Travailler de chez soi, c’est pratique, mais n’oublie pas de sortir te promener.' } },
        phrases: [
          { es: 'En febrero celebramos el Carnaval, la fiesta más famosa de Cádiz.', fr: 'En février, nous fêtons le Carnaval, la fête la plus célèbre de Cadix.' },
          { es: 'Durante una semana, la gente se disfraza y canta por las calles.', fr: 'Pendant une semaine, les gens se déguisent et chantent dans les rues.' },
          { es: 'Los grupos escriben canciones muy graciosas sobre la actualidad.', fr: 'Les groupes écrivent des chansons très drôles sur l’actualité.' },
          { es: 'El año pasado me disfracé de pirata con mis vecinas.', fr: 'L’année dernière, je me suis déguisée en pirate avec mes voisines.' },
        ],
        questions: [
          { es: '¿Te gusta disfrazarte?', fr: 'Tu aimes te déguiser ?', options: [
            { cle: 'si', es: 'Sí, me encanta disfrazarme.', fr: 'Oui, j’adore me déguiser.' },
            { cle: 'mirar', es: 'No mucho, prefiero mirar.', fr: 'Pas trop, je préfère regarder.' },
            { cle: 'nunca', es: 'Nunca lo he hecho.', fr: 'Je ne l’ai jamais fait.' }] },
          { es: '¿Qué fiesta te gusta de tu país?', fr: 'Quelle fête de ton pays aimes-tu ?', options: [
            { cle: 'julio', es: 'Me gusta mucho el catorce de julio.', fr: 'J’aime beaucoup le 14 Juillet.' },
            { cle: 'navidad', es: 'Prefiero la Navidad con mi familia.', fr: 'Je préfère Noël en famille.' },
            { cle: 'musica', es: 'Me gusta la Fiesta de la Música.', fr: 'J’aime la Fête de la musique.' }] },
        ] },
      { num: 3, titre: 'El pescaíto frito',
        ouverture: {
          si: { es: '¡Una amiga a la que le gusta disfrazarse! Tienes que venir al Carnaval.', fr: 'Une amie qui aime se déguiser ! Tu dois venir au Carnaval.' },
          mirar: { es: 'Mirar también es divertido: aquí el público canta tanto como los grupos.', fr: 'Regarder, c’est amusant aussi : ici, le public chante autant que les groupes.' },
          nunca: { es: '¿Nunca? Pues el año que viene te presto mi disfraz de pirata.', fr: 'Jamais ? Eh bien l’année prochaine, je te prête mon déguisement de pirate.' } },
        phrases: [
          { es: 'Hoy quiero contarte cómo preparo el pescaíto frito.', fr: 'Aujourd’hui, je veux te raconter comment je prépare la friture de poisson.' },
          { es: 'Compro el pescado por la mañana en el mercado de abastos.', fr: 'J’achète le poisson le matin au marché couvert.' },
          { es: 'Lo paso por harina y lo frío en aceite de oliva muy caliente.', fr: 'Je le passe dans la farine et je le fais frire dans de l’huile d’olive très chaude.' },
          { es: 'Se come enseguida, con un poco de limón y una cerveza fresquita.', fr: 'Ça se mange tout de suite, avec un peu de citron et une petite bière bien fraîche.' },
          { es: 'Si algún día vienes a Cádiz, te lo preparo yo.', fr: 'Si un jour tu viens à Cadix, c’est moi qui te le prépare.' },
        ],
        questions: [
          { es: '¿Sabes cocinar algún plato español?', fr: 'Tu sais cuisiner un plat espagnol ?', options: [
            { cle: 'tortilla', es: 'Sé hacer tortilla de patatas.', fr: 'Je sais faire la tortilla de pommes de terre.' },
            { cle: 'aprender', es: 'Todavía no, pero quiero aprender.', fr: 'Pas encore, mais je veux apprendre.' },
            { cle: 'gazpacho', es: 'Solo sé hacer gazpacho.', fr: 'Je ne sais faire que le gaspacho.' }] },
          { es: '¿Vendrás a visitarme algún día?', fr: 'Tu viendras me rendre visite un jour ?', options: [
            { cle: 'verano', es: 'Sí, me encantaría ir el verano que viene.', fr: 'Oui, j’adorerais venir l’été prochain.' },
            { cle: 'ojala', es: 'Ojalá pueda ir pronto.', fr: 'Pourvu que je puisse venir bientôt.' },
            { cle: 'vacaciones', es: 'Si tengo vacaciones, iré seguro.', fr: 'Si j’ai des vacances, je viendrai, c’est sûr.' }] },
        ] },
    ],
  },
  {
    id: 'diego', nom: 'Diego', em: '👨🏻‍🎓', desc: 'étudiant en architecture, à Mexico', pays: '🇲🇽', couleur: '#3e8e41',
    salut: { es: '¡Hola, Diego!', fr: 'Salut Diego !' }, fin: { es: 'Saludos y un abrazo.', fr: 'Salutations et bises.' },
    lettres: [
      { num: 1, titre: 'Saludos desde México', ouverture: {},
        phrases: [
          { es: '¡Qué onda! Soy Diego y estudio arquitectura en la Ciudad de México.', fr: 'Salut ! Je suis Diego et j’étudie l’architecture à Mexico.' },
          { es: 'Vivo con mi familia en Coyoacán, el barrio de Frida Kahlo.', fr: 'Je vis avec ma famille à Coyoacán, le quartier de Frida Kahlo.' },
          { es: 'Mi profesora me dio tu dirección para practicar idiomas.', fr: 'Ma professeure m’a donné ton adresse pour pratiquer les langues.' },
          { es: 'Yo hablo un poco de francés, pero me da vergüenza escribirlo.', fr: 'Je parle un peu français, mais j’ai honte de l’écrire.' },
          { es: '¿Me cuentas cómo es tu ciudad?', fr: 'Tu me racontes comment est ta ville ?' },
        ],
        questions: [
          { es: '¿Cómo es tu ciudad?', fr: 'Comment est ta ville ?', options: [
            { cle: 'grande', es: 'Es una ciudad grande y muy animada.', fr: 'C’est une grande ville très animée.' },
            { cle: 'pueblo', es: 'Es un pueblo pequeño y tranquilo.', fr: 'C’est un petit village tranquille.' },
            { cle: 'historia', es: 'Es una ciudad con mucha historia.', fr: 'C’est une ville chargée d’histoire.' }] },
          { es: '¿Has estado en México?', fr: 'Tu es déjà allée au Mexique ?', options: [
            { cle: 'sueno', es: 'No, pero es mi sueño.', fr: 'Non, mais c’est mon rêve.' },
            { cle: 'si', es: 'Sí, fui hace unos años.', fr: 'Oui, j’y suis allée il y a quelques années.' },
            { cle: 'pronto', es: 'Todavía no, ¡pero pronto!', fr: 'Pas encore, mais bientôt !' }] },
        ] },
      { num: 2, titre: 'El Día de Muertos',
        ouverture: {
          grande: { es: 'Una ciudad grande, como la mía. ¿Ustedes también tienen mucho tráfico?', fr: 'Une grande ville, comme la mienne. Vous aussi, vous avez beaucoup de circulation ?' },
          pueblo: { es: 'Un pueblo tranquilo… ¡qué envidia! Aquí hay ruido todo el día.', fr: 'Un village tranquille… je t’envie ! Ici, il y a du bruit toute la journée.' },
          historia: { es: 'Me encantan las ciudades con historia. Algún día quiero conocerla.', fr: 'J’adore les villes chargées d’histoire. Un jour, je veux la découvrir.' } },
        phrases: [
          { es: 'Esta semana celebramos el Día de Muertos.', fr: 'Cette semaine, nous fêtons le Jour des morts.' },
          { es: 'Ponemos un altar en casa con fotos de nuestros familiares que ya murieron.', fr: 'Nous installons un autel à la maison avec des photos de nos proches décédés.' },
          { es: 'Lo decoramos con flores de cempasúchil, velas y pan de muerto.', fr: 'Nous le décorons avec des fleurs de cempasúchil, des bougies et du pain des morts.' },
          { es: 'No es una fiesta triste: recordamos con alegría a quienes amamos.', fr: 'Ce n’est pas une fête triste : nous nous souvenons avec joie de ceux que nous aimons.' },
        ],
        questions: [
          { es: '¿Cómo recuerdan a sus muertos en tu país?', fr: 'Comment se souvient-on des morts dans ton pays ?', options: [
            { cle: 'flores', es: 'Vamos al cementerio con flores.', fr: 'Nous allons au cimetière avec des fleurs.' },
            { cle: 'triste', es: 'Es un día más bien triste.', fr: 'C’est plutôt un jour triste.' },
            { cle: 'familia', es: 'Compartimos recuerdos en familia.', fr: 'Nous partageons des souvenirs en famille.' }] },
          { es: '¿Te gustaría ver un altar de muertos?', fr: 'Tu aimerais voir un autel des morts ?', options: [
            { cle: 'precioso', es: 'Sí, me parece precioso.', fr: 'Oui, je trouve ça magnifique.' },
            { cle: 'pan', es: 'Me encantaría probar el pan de muerto.', fr: 'J’adorerais goûter le pain des morts.' },
            { cle: 'aprender', es: 'Sí, y aprender más sobre la tradición.', fr: 'Oui, et en apprendre plus sur la tradition.' }] },
        ] },
      { num: 3, titre: '¡Terminé mi proyecto!',
        ouverture: {
          flores: { es: 'Las flores también son muy importantes aquí. Qué bonito que tengamos eso en común.', fr: 'Les fleurs sont très importantes ici aussi. C’est beau que nous ayons ça en commun.' },
          triste: { es: 'Entiendo que sea triste. Para nosotros, es un poco las dos cosas.', fr: 'Je comprends que ce soit triste. Pour nous, c’est un peu les deux.' },
          familia: { es: 'Compartir recuerdos en familia: eso es exactamente lo que hacemos.', fr: 'Partager des souvenirs en famille : c’est exactement ce que nous faisons.' } },
        phrases: [
          { es: 'Te cuento una buena noticia: ¡terminé mi proyecto de fin de carrera!', fr: 'Je t’annonce une bonne nouvelle : j’ai terminé mon projet de fin d’études !' },
          { es: 'Diseñé una biblioteca pública para un barrio sin espacios culturales.', fr: 'J’ai conçu une bibliothèque publique pour un quartier sans lieux culturels.' },
          { es: 'Mis profesores dijeron que era el mejor proyecto del año.', fr: 'Mes professeurs ont dit que c’était le meilleur projet de l’année.' },
          { es: 'Si todo sale bien, el año que viene trabajaré en un estudio de arquitectura en Madrid.', fr: 'Si tout se passe bien, l’année prochaine je travaillerai dans un cabinet d’architecture à Madrid.' },
        ],
        questions: [
          { es: '¿Qué piensas de mi proyecto?', fr: 'Que penses-tu de mon projet ?', options: [
            { cle: 'genial', es: '¡Enhorabuena, es una idea genial!', fr: 'Félicitations, c’est une idée géniale !' },
            { cle: 'alegro', es: 'Me alegro mucho por ti.', fr: 'Je suis très contente pour toi.' },
            { cle: 'ojala', es: 'Ojalá construyan tu biblioteca.', fr: 'Pourvu qu’on construise ta bibliothèque.' }] },
          { es: '¿Nos vemos en Madrid?', fr: 'On se voit à Madrid ?', options: [
            { cle: 'claro', es: '¡Claro! Allí estaré.', fr: 'Bien sûr ! J’y serai.' },
            { cle: 'aviso', es: 'Si voy a España, te aviso.', fr: 'Si je vais en Espagne, je te préviens.' },
            { cle: 'veremos', es: 'Me encantaría, ya veremos.', fr: 'J’adorerais, on verra.' }] },
        ] },
    ],
  },
  {
    id: 'valentina', nom: 'Valentina', em: '💃🏻', desc: 'professeure de tango, à Buenos Aires', pays: '🇦🇷', couleur: '#1f4f8f',
    salut: { es: '¡Hola, Vale!', fr: 'Salut Vale !' }, fin: { es: 'Besos.', fr: 'Bises.' },
    lettres: [
      { num: 1, titre: 'Che, ¿cómo andás?', ouverture: {},
        phrases: [
          { es: '¡Hola! Soy Valentina, de Buenos Aires.', fr: 'Salut ! Je suis Valentina, de Buenos Aires.' },
          { es: 'Soy profesora de tango en una escuela de San Telmo.', fr: 'Je suis professeure de tango dans une école de San Telmo.' },
          { es: 'Me dijeron que estás aprendiendo español. ¡Qué bueno!', fr: 'On m’a dit que tu apprenais l’espagnol. Super !' },
          { es: 'Acá hablamos un poco distinto: decimos «vos» en vez de «tú».', fr: 'Ici, on parle un peu différemment : on dit « vos » au lieu de « tú ».' },
          { es: 'Contame, ¿bailás?', fr: 'Raconte-moi, tu danses ?' },
        ],
        questions: [
          { es: '¿Te gusta bailar?', fr: 'Tu aimes danser ?', options: [
            { cle: 'baile', es: 'Me encanta bailar.', fr: 'J’adore danser.' },
            { cle: 'mal', es: 'Bailo muy mal, pero me divierto.', fr: 'Je danse très mal, mais je m’amuse.' },
            { cle: 'musica', es: 'Prefiero escuchar música.', fr: 'Je préfère écouter de la musique.' }] },
          { es: '¿Tomaste mate alguna vez?', fr: 'Tu as déjà bu du maté ?', options: [
            { cle: 'viaje', es: 'Sí, una vez, en un viaje.', fr: 'Oui, une fois, en voyage.' },
            { cle: 'curiosidad', es: 'Nunca, pero tengo curiosidad.', fr: 'Jamais, mais je suis curieuse.' },
            { cle: 'cafe', es: 'Prefiero el café.', fr: 'Je préfère le café.' }] },
        ] },
      { num: 2, titre: 'La milonga',
        ouverture: {
          baile: { es: '¡Una bailarina! Entonces tenés que venir a una milonga.', fr: 'Une danseuse ! Alors tu dois venir à une milonga.' },
          mal: { es: 'Nadie baila bien al principio. Lo importante es divertirse.', fr: 'Personne ne danse bien au début. L’important, c’est de s’amuser.' },
          musica: { es: 'Escuchar también es un arte. El tango tiene letras hermosas.', fr: 'Écouter, c’est un art aussi. Le tango a de très belles paroles.' } },
        phrases: [
          { es: 'El sábado fui a una milonga, que es un baile de tango.', fr: 'Samedi, je suis allée à une milonga, c’est un bal de tango.' },
          { es: 'Bailamos hasta las tres de la mañana, como siempre.', fr: 'Nous avons dansé jusqu’à trois heures du matin, comme toujours.' },
          { es: 'Un señor de ochenta años me sacó a bailar y fue el mejor bailarín de la noche.', fr: 'Un monsieur de quatre-vingts ans m’a invitée à danser, et c’était le meilleur danseur de la soirée.' },
          { es: 'En Buenos Aires, el tango no tiene edad.', fr: 'À Buenos Aires, le tango n’a pas d’âge.' },
        ],
        questions: [
          { es: '¿Hasta qué hora salís normalmente?', fr: 'Jusqu’à quelle heure sors-tu d’habitude ?', options: [
            { cle: 'temprano', es: 'Vuelvo a casa antes de medianoche.', fr: 'Je rentre avant minuit.' },
            { cle: 'tarde', es: 'A veces salgo hasta muy tarde.', fr: 'Parfois, je sors très tard.' },
            { cle: 'casa', es: 'Prefiero quedarme en casa.', fr: 'Je préfère rester à la maison.' }] },
          { es: '¿Querés que te mande una canción de tango?', fr: 'Tu veux que je t’envoie une chanson de tango ?', options: [
            { cle: 'si', es: '¡Sí, por favor!', fr: 'Oui, s’il te plaît !' },
            { cle: 'escuchar', es: 'Me encantaría escucharla.', fr: 'J’adorerais l’écouter.' },
            { cle: 'letra', es: 'Sí, y su letra también.', fr: 'Oui, et les paroles aussi.' }] },
        ] },
      { num: 3, titre: 'Un tango para vos',
        ouverture: {
          temprano: { es: 'Antes de medianoche… ¡acá a esa hora recién empieza la noche!', fr: 'Avant minuit… ici, à cette heure-là, la soirée commence à peine !' },
          tarde: { es: '¡Ves! Ya sos medio porteña.', fr: 'Tu vois ! Tu es déjà un peu portègne.' },
          casa: { es: 'Quedarse en casa también está bien, sobre todo con un buen libro.', fr: 'Rester à la maison, c’est bien aussi, surtout avec un bon livre.' } },
        phrases: [
          { es: 'Como te prometí, te mando un tango muy famoso: se llama «Volver».', fr: 'Comme promis, je t’envoie un tango très célèbre : il s’appelle « Volver ».' },
          { es: 'Lo cantaba Carlos Gardel, el cantante de tango más conocido.', fr: 'C’est Carlos Gardel qui le chantait, le chanteur de tango le plus connu.' },
          { es: 'Habla de alguien que vuelve a su ciudad después de muchos años.', fr: 'Il parle de quelqu’un qui revient dans sa ville après de longues années.' },
          { es: 'Cada vez que lo escucho, pienso en los que viven lejos de su tierra.', fr: 'Chaque fois que je l’écoute, je pense à ceux qui vivent loin de leur pays.' },
        ],
        questions: [
          { es: '¿Pensás en alguien que vive lejos?', fr: 'Tu penses à quelqu’un qui vit loin ?', options: [
            { cle: 'amiga', es: 'Sí, en una amiga que vive en otro país.', fr: 'Oui, à une amie qui vit dans un autre pays.' },
            { cle: 'familia', es: 'Sí, en mi familia.', fr: 'Oui, à ma famille.' },
            { cle: 'cerca', es: 'No, todos están cerca de mí.', fr: 'Non, tout le monde est près de moi.' }] },
          { es: '¿Vas a venir a Buenos Aires algún día?', fr: 'Tu vas venir à Buenos Aires un jour ?', options: [
            { cle: 'clase', es: 'Sí, y me darás una clase de tango.', fr: 'Oui, et tu me donneras un cours de tango.' },
            { cle: 'sueno', es: 'Ojalá, es mi sueño.', fr: 'J’espère, c’est mon rêve.' },
            { cle: 'ahorre', es: 'Cuando ahorre un poco, iré.', fr: 'Quand j’aurai économisé un peu, j’irai.' }] },
        ] },
    ],
  },
];
