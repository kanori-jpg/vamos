'use strict';
/* Histoires de la vie de tous les jours, écrites pour ¡Vamos! : de petits dialogues, regroupés par ville.
   lignes : { es, fr, r: { es, fr } } = la réplique du personnage et TA bonne réponse ; la dernière ligne n'a pas de réponse.
   Les fausses réponses proposées sont les autres répliques de la même histoire. Tu parles au féminin. */
const VILLES_VIE = [
  { id: 'madrid', es: 'Madrid', em: '🐻', pays: '🇪🇸', note: 'À Madrid, on dit « vosotros » et « os » quand on parle à plusieurs personnes.' },
  { id: 'sevilla', es: 'Sevilla', em: '💃', pays: '🇪🇸', note: 'En Andalousie, on entend souvent « guapa » ou « mujer » à la fin des phrases : c’est affectueux.' },
  { id: 'mexico', es: 'Ciudad de México', em: '🌮', pays: '🇲🇽', note: 'Au Mexique, on vouvoie volontiers (usted), et le bus s’appelle « el camión ».' },
  { id: 'bogota', es: 'Bogotá', em: '☕', pays: '🇨🇴', note: 'En Colombie, « un tinto » est un petit café noir, et « ¿qué le provoca? » veut dire « qu’est-ce qui vous ferait envie ? ».' },
  { id: 'buenosaires', es: 'Buenos Aires', em: '🎻', pays: '🇦🇷', note: 'En Argentine, on dit « vos » au lieu de « tú » : vos sos, vos tenés, ¿venís?' },
];

const HISTOIRES_VIE = [
  // 🐻 Madrid
  { id: 'v-bar', ville: 'madrid', em: '🍺', titre: 'En el bar', qui: 'El camarero', lignes: [
    { es: '¡Buenas! ¿Qué os pongo?', fr: 'Bonjour ! Qu’est-ce que je vous sers ?', r: { es: 'Dos cañas y una ración de croquetas, por favor.', fr: 'Deux demis et une portion de croquettes, s’il vous plaît.' } },
    { es: '¿Algo más? Hoy tenemos tortilla recién hecha.', fr: 'Autre chose ? Aujourd’hui, on a de la tortilla toute fraîche.', r: { es: 'Sí, un pincho de tortilla también.', fr: 'Oui, une part de tortilla aussi.' } },
    { es: 'Aquí tenéis. ¡Que aproveche!', fr: 'Voilà pour vous. Bon appétit !', r: { es: 'Gracias. ¿Nos cobras cuando puedas?', fr: 'Merci. Tu nous encaisses quand tu peux ?' } },
    { es: 'Son once euros con cincuenta.', fr: 'Ça fait onze euros cinquante.', r: { es: '¿Puedo pagar con tarjeta?', fr: 'Je peux payer par carte ?' } },
    { es: 'Claro, aquí tienes el datáfono. ¡Hasta luego!', fr: 'Bien sûr, voici le terminal de paiement. À plus tard !' },
  ], mots: [{ es: 'la caña', fr: 'le demi (de bière)' }, { es: 'la ración', fr: 'la portion' }, { es: 'el datáfono', fr: 'le terminal de paiement' }] },
  { id: 'v-metro', ville: 'madrid', em: '🚇', titre: 'En el metro', qui: 'Una señora', lignes: [
    { es: 'Perdona, ¿sabes si este metro va a Sol?', fr: 'Pardon, tu sais si ce métro va à Sol ?', r: { es: 'Sí, son tres paradas.', fr: 'Oui, c’est à trois arrêts.' } },
    { es: '¿Y tengo que hacer transbordo?', fr: 'Et je dois changer ?', r: { es: 'No, es directo.', fr: 'Non, c’est direct.' } },
    { es: '¡Qué bien! Es que no soy de Madrid.', fr: 'Très bien ! C’est que je ne suis pas de Madrid.', r: { es: 'Yo tampoco, soy francesa.', fr: 'Moi non plus, je suis française.' } },
    { es: '¿Francesa? Pues hablas muy bien español.', fr: 'Française ? Eh bien, tu parles très bien espagnol.', r: { es: 'Muchas gracias, estoy aprendiendo.', fr: 'Merci beaucoup, j’apprends.' } },
    { es: 'Bueno, yo me bajo aquí. ¡Suerte con el español!', fr: 'Bon, moi je descends ici. Bonne chance avec l’espagnol !' },
  ], mots: [{ es: 'la parada', fr: 'l’arrêt' }, { es: 'hacer transbordo', fr: 'faire une correspondance' }, { es: 'bajarse', fr: 'descendre (d’un véhicule)' }] },
  { id: 'v-mercado', ville: 'madrid', em: '🍅', titre: 'En el mercado', qui: 'El frutero', lignes: [
    { es: '¡Hola, guapa! ¿Qué te pongo?', fr: 'Bonjour, ma belle ! Qu’est-ce que je te mets ?', r: { es: 'Un kilo de tomates, por favor.', fr: 'Un kilo de tomates, s’il vous plaît.' } },
    { es: '¿Para ensalada o para salsa?', fr: 'Pour une salade ou pour une sauce ?', r: { es: 'Para hacer gazpacho.', fr: 'Pour faire un gaspacho.' } },
    { es: 'Entonces llévate estos, que están muy maduros.', fr: 'Alors prends ceux-là, ils sont bien mûrs.', r: { es: 'Perfecto. ¿Tiene también pepinos?', fr: 'Parfait. Vous avez aussi des concombres ?' } },
    { es: 'Sí, a un euro el kilo. ¿Cuántos quieres?', fr: 'Oui, à un euro le kilo. Combien tu en veux ?', r: { es: 'Dos, por favor. ¿Cuánto es todo?', fr: 'Deux, s’il vous plaît. Ça fait combien en tout ?' } },
    { es: 'Son cuatro euros. ¡Que te salga rico el gazpacho!', fr: 'Ça fait quatre euros. Que ton gaspacho soit délicieux !' },
  ], mots: [{ es: 'maduro', fr: 'mûr' }, { es: 'el pepino', fr: 'le concombre' }, { es: '¿cuánto es todo?', fr: 'ça fait combien en tout ?' }] },
  // 💃 Sevilla
  { id: 'v-camino', ville: 'sevilla', em: '🧭', titre: 'Preguntar el camino', qui: 'Un vecino', lignes: [
    { es: '¿Te has perdido?', fr: 'Tu t’es perdue ?', r: { es: 'Un poco. Busco la catedral.', fr: 'Un peu. Je cherche la cathédrale.' } },
    { es: 'Está muy cerca. Sigue todo recto por esta calle.', fr: 'C’est tout près. Continue tout droit dans cette rue.', r: { es: '¿Y después?', fr: 'Et après ?' } },
    { es: 'Al llegar a la plaza, gira a la izquierda.', fr: 'En arrivant sur la place, tourne à gauche.', r: { es: '¿Se puede ir andando?', fr: 'On peut y aller à pied ?' } },
    { es: 'Sí, mujer, son cinco minutos.', fr: 'Mais oui, c’est à cinq minutes.', r: { es: 'Muchas gracias por su ayuda.', fr: 'Merci beaucoup pour votre aide.' } },
    { es: 'De nada. ¡Y no te olvides de subir a la Giralda!', fr: 'De rien. Et n’oublie pas de monter à la Giralda !' },
  ], mots: [{ es: 'todo recto', fr: 'tout droit' }, { es: 'girar a la izquierda', fr: 'tourner à gauche' }, { es: 'ir andando', fr: 'aller à pied' }] },
  { id: 'v-peluqueria', ville: 'sevilla', em: '💇‍♀️', titre: 'En la peluquería', qui: 'La peluquera', lignes: [
    { es: 'Buenas tardes. ¿Qué te hacemos hoy?', fr: 'Bonjour. Qu’est-ce qu’on te fait aujourd’hui ?', r: { es: 'Quiero cortarme el pelo, solo las puntas.', fr: 'Je veux me faire couper les cheveux, juste les pointes.' } },
    { es: '¿Te lo lavo primero?', fr: 'Je te les lave d’abord ?', r: { es: 'Sí, por favor.', fr: 'Oui, s’il vous plaît.' } },
    { es: '¿Lo quieres más corto por delante?', fr: 'Tu les veux plus courts devant ?', r: { es: 'No, déjalo igual por delante.', fr: 'Non, laisse-les comme ça devant.' } },
    { es: 'Ya está. ¿Qué te parece?', fr: 'Voilà. Qu’est-ce que tu en penses ?', r: { es: '¡Me encanta! ¿Cuánto le debo?', fr: 'J’adore ! Je vous dois combien ?' } },
    { es: 'Son quince euros. ¡Estás guapísima!', fr: 'C’est quinze euros. Tu es superbe !' },
  ], mots: [{ es: 'las puntas', fr: 'les pointes' }, { es: 'por delante', fr: 'devant' }, { es: '¿cuánto le debo?', fr: 'je vous dois combien ?' }] },
  { id: 'v-quedar', ville: 'sevilla', em: '📞', titre: 'Quedar con una amiga', qui: 'Rocío, ton amie', lignes: [
    { es: '¿Diga?', fr: 'Allô ?', r: { es: 'Hola, Rocío, soy yo. ¿Te apetece quedar esta tarde?', fr: 'Salut Rocío, c’est moi. Ça te dit qu’on se voie cet après-midi ?' } },
    { es: '¡Claro! ¿A qué hora te viene bien?', fr: 'Bien sûr ! À quelle heure ça t’arrange ?', r: { es: 'A las siete, si te parece.', fr: 'À sept heures, si ça te va.' } },
    { es: 'Vale. ¿Dónde quedamos?', fr: 'D’accord. On se retrouve où ?', r: { es: 'En la plaza, delante de la fuente.', fr: 'Sur la place, devant la fontaine.' } },
    { es: '¿Y qué hacemos? ¿Vamos de tapas?', fr: 'Et on fait quoi ? On va manger des tapas ?', r: { es: '¡Buena idea! Conozco un bar muy bueno.', fr: 'Bonne idée ! Je connais un très bon bar.' } },
    { es: 'Perfecto. ¡Hasta luego, guapa!', fr: 'Parfait. À tout à l’heure, ma belle !' },
  ], mots: [{ es: '¿Diga?', fr: 'Allô ? (en Espagne)' }, { es: 'quedar', fr: 'se donner rendez-vous' }, { es: 'te viene bien', fr: 'ça t’arrange' }] },
  // 🌮 Ciudad de México
  { id: 'v-tacos', ville: 'mexico', em: '🌮', titre: 'En la taquería', qui: 'El taquero', lignes: [
    { es: '¿Qué le doy?', fr: 'Qu’est-ce que je vous donne ?', r: { es: 'Tres tacos al pastor, por favor.', fr: 'Trois tacos al pastor, s’il vous plaît.' } },
    { es: '¿Con todo?', fr: 'Avec tout ?', r: { es: 'Sí, con cebolla y cilantro.', fr: 'Oui, avec de l’oignon et de la coriandre.' } },
    { es: '¿Salsa verde o roja?', fr: 'Sauce verte ou rouge ?', r: { es: 'Verde, pero que no pique mucho.', fr: 'Verte, mais qu’elle ne pique pas trop.' } },
    { es: '¿Algo de tomar?', fr: 'Quelque chose à boire ?', r: { es: 'Un agua de horchata, por favor.', fr: 'Une horchata, s’il vous plaît.' } },
    { es: 'Aquí tiene. Son ochenta y cinco pesos. ¡Provecho!', fr: 'Voilà. Ça fait quatre-vingt-cinq pesos. Bon appétit !' },
  ], mots: [{ es: 'picar', fr: 'piquer (épicé)' }, { es: 'el cilantro', fr: 'la coriandre' }, { es: '¡Provecho!', fr: 'Bon appétit !' }] },
  { id: 'v-camion', ville: 'mexico', em: '🚌', titre: 'En el camión', qui: 'El chofer', lignes: [
    { es: 'Súbale, súbale.', fr: 'Montez, montez.', r: { es: 'Disculpe, ¿este camión va al centro?', fr: 'Excusez-moi, ce bus va au centre ?' } },
    { es: 'Sí, pasa por el Zócalo.', fr: 'Oui, il passe par le Zócalo.', r: { es: '¿Cuánto cuesta el pasaje?', fr: 'Combien coûte le ticket ?' } },
    { es: 'Son seis pesos.', fr: 'C’est six pesos.', r: { es: 'Aquí tiene. ¿Me avisa cuando lleguemos?', fr: 'Voilà. Vous me prévenez quand on arrive ?' } },
    { es: 'Ándale, yo le aviso.', fr: 'D’accord, je vous préviens.', r: { es: 'Muchas gracias, muy amable.', fr: 'Merci beaucoup, c’est très aimable.' } },
    { es: '¡Zócalo! Aquí se baja, señorita.', fr: 'Zócalo ! C’est ici que vous descendez, mademoiselle.' },
  ], mots: [{ es: 'el camión', fr: 'le bus (au Mexique)' }, { es: 'el pasaje', fr: 'le prix du trajet' }, { es: 'avisar', fr: 'prévenir' }] },
  { id: 'v-invitacion', ville: 'mexico', em: '🪅', titre: 'Una invitación', qui: 'Lupita, ta voisine', lignes: [
    { es: '¿Qué onda? ¿Qué vas a hacer el sábado?', fr: 'Salut ! Qu’est-ce que tu fais samedi ?', r: { es: 'Nada especial, ¿por qué?', fr: 'Rien de spécial, pourquoi ?' } },
    { es: 'Es el cumpleaños de mi hijo. ¿Quieres venir?', fr: 'C’est l’anniversaire de mon fils. Tu veux venir ?', r: { es: '¡Claro que sí! ¿A qué hora es?', fr: 'Bien sûr ! C’est à quelle heure ?' } },
    { es: 'A las cuatro. Va a haber piñata.', fr: 'À quatre heures. Il y aura une piñata.', r: { es: '¡Qué padre! ¿Llevo algo?', fr: 'Trop bien ! J’apporte quelque chose ?' } },
    { es: 'No hace falta, nomás ven.', fr: 'Pas la peine, viens, c’est tout.', r: { es: 'Bueno, entonces llevo un pastel.', fr: 'Bon, alors j’apporte un gâteau.' } },
    { es: '¡Ay, qué linda! Nos vemos el sábado.', fr: 'Oh, comme tu es gentille ! À samedi.' },
  ], mots: [{ es: 'el cumpleaños', fr: 'l’anniversaire' }, { es: 'nomás', fr: 'seulement, juste (Mexique)' }, { es: 'el pastel', fr: 'le gâteau' }] },
  // ☕ Bogotá
  { id: 'v-tinto', ville: 'bogota', em: '☕', titre: 'En el café', qui: 'La mesera', lignes: [
    { es: '¡Buenas! ¿Qué le provoca?', fr: 'Bonjour ! Qu’est-ce qui vous ferait envie ?', r: { es: 'Un tinto, por favor.', fr: 'Un petit café noir, s’il vous plaît.' } },
    { es: '¿Algo para comer? Las almojábanas están recién hechas.', fr: 'Quelque chose à manger ? Les almojábanas sont toutes fraîches.', r: { es: '¿Qué es una almojábana?', fr: 'Qu’est-ce que c’est, une almojábana ?' } },
    { es: 'Es un pancito de queso, muy típico de aquí.', fr: 'C’est un petit pain au fromage, très typique d’ici.', r: { es: 'Entonces quiero una, por favor.', fr: 'Alors j’en veux une, s’il vous plaît.' } },
    { es: '¿Le traigo la cuenta?', fr: 'Je vous apporte l’addition ?', r: { es: 'Sí, por favor. ¿Aceptan tarjeta?', fr: 'Oui, s’il vous plaît. Vous prenez la carte ?' } },
    { es: 'Claro que sí. ¡Que tenga un buen día!', fr: 'Bien sûr. Passez une bonne journée !' },
  ], mots: [{ es: 'el tinto', fr: 'le petit café noir (Colombie)' }, { es: '¿qué le provoca?', fr: 'qu’est-ce qui vous ferait envie ?' }, { es: 'la mesera', fr: 'la serveuse (Amérique latine)' }] },
  { id: 'v-clima', ville: 'bogota', em: '🌦️', titre: 'Hablar del clima', qui: 'Un taxista', lignes: [
    { es: '¿Primera vez en Bogotá?', fr: 'Première fois à Bogotá ?', r: { es: 'Sí, llegué ayer.', fr: 'Oui, je suis arrivée hier.' } },
    { es: '¿Y qué le parece?', fr: 'Et qu’en pensez-vous ?', r: { es: 'Me encanta, pero hace frío.', fr: 'J’adore, mais il fait froid.' } },
    { es: 'Aquí siempre está así, estamos a dos mil seiscientos metros.', fr: 'Ici, c’est toujours comme ça, on est à deux mille six cents mètres.', r: { es: '¡Qué alto! Por eso me canso tanto.', fr: 'C’est haut ! C’est pour ça que je me fatigue autant.' } },
    { es: 'Lleve siempre una chaqueta y un paraguas.', fr: 'Ayez toujours une veste et un parapluie.', r: { es: 'Gracias por el consejo.', fr: 'Merci pour le conseil.' } },
    { es: 'Con mucho gusto. Aquí la dejo, que le vaya bien.', fr: 'Avec plaisir. Je vous dépose ici, bonne continuation.' },
  ], mots: [{ es: 'el clima', fr: 'le climat, le temps' }, { es: 'cansarse', fr: 'se fatiguer' }, { es: 'con mucho gusto', fr: 'avec plaisir (très colombien)' }] },
  { id: 'v-tienda', ville: 'bogota', em: '🧥', titre: 'En la tienda de ropa', qui: 'La vendedora', lignes: [
    { es: '¿Le puedo ayudar en algo?', fr: 'Je peux vous aider ?', r: { es: 'Sí, busco una chaqueta para el frío.', fr: 'Oui, je cherche une veste pour le froid.' } },
    { es: '¿Qué talla usa?', fr: 'Quelle taille faites-vous ?', r: { es: 'La M, creo.', fr: 'Du M, je crois.' } },
    { es: 'Mire esta, está en promoción.', fr: 'Regardez celle-ci, elle est en promotion.', r: { es: '¿Me la puedo probar?', fr: 'Je peux l’essayer ?' } },
    { es: 'Claro, el probador está al fondo.', fr: 'Bien sûr, la cabine d’essayage est au fond.', r: { es: 'Me queda perfecta. Me la llevo.', fr: 'Elle me va parfaitement. Je la prends.' } },
    { es: 'Excelente. Pase por la caja, por favor.', fr: 'Parfait. Passez à la caisse, s’il vous plaît.' },
  ], mots: [{ es: 'la talla', fr: 'la taille (vêtement)' }, { es: 'probarse', fr: 'essayer (un vêtement)' }, { es: 'quedar bien', fr: 'aller bien (un vêtement)' }] },
  // 🎻 Buenos Aires
  { id: 'v-parrilla', ville: 'buenosaires', em: '🥩', titre: 'En la parrilla', qui: 'El mozo', lignes: [
    { es: '¡Buenas noches! ¿Ya saben qué van a pedir?', fr: 'Bonsoir ! Vous savez déjà ce que vous allez commander ?', r: { es: 'Sí, un bife de chorizo, por favor.', fr: 'Oui, un faux-filet, s’il vous plaît.' } },
    { es: '¿Cómo lo querés, jugoso o a punto?', fr: 'Tu le veux comment, saignant ou à point ?', r: { es: 'A punto, por favor.', fr: 'À point, s’il te plaît.' } },
    { es: '¿Y para tomar?', fr: 'Et pour boire ?', r: { es: 'Una copa de malbec.', fr: 'Un verre de malbec.' } },
    { es: '¿Querés postre? Tenemos flan con dulce de leche.', fr: 'Tu veux un dessert ? On a du flan à la confiture de lait.', r: { es: '¡Obvio! No me lo puedo perder.', fr: 'Évidemment ! Je ne peux pas rater ça.' } },
    { es: 'Excelente elección. ¡Ya te lo traigo!', fr: 'Excellent choix. Je te l’apporte tout de suite !' },
  ], mots: [{ es: 'el mozo', fr: 'le serveur (Argentine)' }, { es: 'el bife de chorizo', fr: 'le faux-filet' }, { es: 'el dulce de leche', fr: 'la confiture de lait' }] },
  { id: 'v-boca', ville: 'buenosaires', em: '🎨', titre: 'Un paseo por La Boca', qui: 'Un pintor callejero', lignes: [
    { es: '¡Hola! ¿De dónde sos?', fr: 'Salut ! Tu es d’où ?', r: { es: 'Soy de Francia, de Lyon.', fr: 'Je suis de France, de Lyon.' } },
    { es: '¡Qué lindo! ¿Y te gusta Buenos Aires?', fr: 'Que c’est beau ! Et Buenos Aires, ça te plaît ?', r: { es: 'Mucho, sobre todo los colores de este barrio.', fr: 'Beaucoup, surtout les couleurs de ce quartier.' } },
    { es: '¿Querés que te haga un retrato?', fr: 'Tu veux que je fasse ton portrait ?', r: { es: '¿Cuánto cuesta?', fr: 'Combien ça coûte ?' } },
    { es: 'Es un regalo, no te cobro nada.', fr: 'C’est un cadeau, je ne te fais rien payer.', r: { es: '¡Qué amable! Muchísimas gracias.', fr: 'Comme c’est gentil ! Merci infiniment.' } },
    { es: 'De nada. ¡Disfrutá de la ciudad!', fr: 'De rien. Profite de la ville !' },
  ], mots: [{ es: 'sos', fr: 'tu es (avec « vos »)' }, { es: 'el retrato', fr: 'le portrait' }, { es: 'disfrutar', fr: 'profiter' }] },
  { id: 'v-milonga', ville: 'buenosaires', em: '📱', titre: 'Un plan para esta noche', qui: 'Martín, ton ami', lignes: [
    { es: '¡Hola! ¿Cómo andás?', fr: 'Salut ! Comment ça va ?', r: { es: 'Bien, ¿y vos?', fr: 'Bien, et toi ?' } },
    { es: 'Todo bien. ¿Tenés planes para esta noche?', fr: 'Tout va bien. Tu as des projets pour ce soir ?', r: { es: 'No, ninguno. ¿Por qué?', fr: 'Non, aucun. Pourquoi ?' } },
    { es: 'Hay una milonga en San Telmo. ¿Venís?', fr: 'Il y a une milonga à San Telmo. Tu viens ?', r: { es: '¡Dale! ¿A qué hora?', fr: 'Ça marche ! À quelle heure ?' } },
    { es: 'A las once. ¿Te paso a buscar?', fr: 'À onze heures. Je passe te chercher ?', r: { es: 'Sí, gracias. Te espero en la puerta.', fr: 'Oui, merci. Je t’attends devant la porte.' } },
    { es: 'Genial, nos vemos a las once. ¡Chau!', fr: 'Génial, on se voit à onze heures. Salut !' },
  ], mots: [{ es: '¿Cómo andás?', fr: 'Comment ça va ? (Argentine)' }, { es: '¡Dale!', fr: 'D’accord ! Ça marche !' }, { es: 'pasar a buscar', fr: 'passer prendre quelqu’un' }] },
];
