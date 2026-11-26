'use strict';
/* Mi patio : les objets et les décors de la boutique, dessinés carreau par carreau (mosaïque).
   Chaque dessin est une grille de lettres ; chaque lettre est une couleur de PATIO_COULEURS, « . » est vide.
   es = nom espagnol (avec son), fr = traduction, prix en pesetas, gratuit = offert au départ. */
const PATIO_COULEURS = {
  r: '#c0392b', R: '#8e2a1f', o: '#e67e22', O: '#b85c12', y: '#f1c40f', a: '#f5b041', g: '#3e8e41', G: '#2a6630', l: '#8bc34a',
  b: '#1f4f8f', B: '#5dade2', w: '#fdfaf2', k: '#2d2117', t: '#c1502e', T: '#8e3b1f', n: '#8b5a2b', N: '#5c3a1a',
  s: '#e8cfa0', p: '#d6338a', P: '#f08cc0', m: '#a7b1b5', M: '#5f6b70', c: '#f6e7c1', u: '#8e44ad', e: '#2e86c1',
};

const PATIO_OBJETS = [
  { id: 'maceta', es: 'la maceta de geranios', fr: 'le pot de géraniums', prix: 0, gratuit: true, x: 200, y: 456,
    d: ['..r..r..', '.rRrrRr.', 'rrRgrRrr', '.grggrg.', '..gGGg..', '.tttttt.', '.tTTTTt.', '..tttt..'] },
  { id: 'silla', es: 'la silla', fr: 'la chaise', prix: 0, gratuit: true, x: 660, y: 468,
    d: ['N.....', 'N.....', 'N.....', 'N.....', 'Nsssss', 'Nssssn','N....n', 'N....n', 'N....n'] },
  { id: 'farol', es: 'el farol', fr: 'la lanterne', prix: 15, x: 96, y: 300,
    d: ['..k..', '.kkk.', 'kyayk', 'kayak', 'kyayk', '.kkk.', '..k..', '..k..', '..k..', '..k..', '..k..', '..k..', '.kkk.'] },
  { id: 'jarra', es: 'la jarra', fr: 'la carafe', prix: 10, x: 480, y: 420,
    d: ['.ww...', 'wbbww.', 'wbwbww', 'wbbbw.', 'wbwbw.', '.www..'] },
  { id: 'botijo', es: 'el botijo', fr: 'la cruche en terre (botijo)', prix: 12, x: 820, y: 480,
    d: ['..t.T.', '.ttt...', 'ttTttt', 'tttttt', 'tTtttt', '.tttt.'] },
  { id: 'abanico', es: 'el abanico', fr: 'l’éventail', prix: 12, x: 560, y: 260,
    d: ['r.r.r.r.r', 'rRrRrRrRr', '.rRrRrRr.', '..rRrRr..', '...rRr...', '....n....'] },
  { id: 'azulejo', es: 'el azulejo', fr: 'le carreau de faïence', prix: 15, x: 300, y: 240,
    d: ['bybbyb', 'ywbbwy', 'bbyybb', 'bbyybb', 'ywbbwy', 'bybbyb'] },
  { id: 'mesa', es: 'la mesa', fr: 'la table', prix: 20, x: 440, y: 470,
    d: ['wbwbwbwbwb', 'bwbwbwbwbw', 'wbwbwbwbwb', '.n......n.', '.n......n.', '.n......n.', '.n......n.'] },
  { id: 'ventana', es: 'la ventana con reja', fr: 'la fenêtre à grille', prix: 25, x: 360, y: 180,
    d: ['bbbbbbbb', 'bkBkBkBb', 'bBkBkBkb', 'bkBkBkBb', 'bBkBkBkb', 'bkBkBkBb', 'bbbbbbbb', 'rgrPrgrg', 'tttttttt'] },
  { id: 'jaula', es: 'la jaula del canario', fr: 'la cage du canari', prix: 25, x: 160, y: 200,
    d: ['...M...', '..MMM..', '.M.M.M.', 'M.M.M.M', 'M.MyM.M', 'M.yyM.M', 'M..M..M', 'MMMMMMM'] },
  { id: 'farolillos', es: 'los farolillos', fr: 'les lampions de la feria', prix: 25, x: 380, y: 96,
    d: ['kk...........kk', '..kk.......kk..', '....kkkkkkk....', '..r....y....g..', '.rRr..yay..gGg.', '.rrr..yyy..ggg.', '..r....y....g..'] },
  { id: 'buganvilla', es: 'la buganvilla', fr: 'le bougainvillier', prix: 30, x: 24, y: 168,
    d: ['.pp.pP..', 'pPpgpppP', 'ppgpPgpp', '.gpppgp.', 'pPgpPpg.', '.pgpgppp', '..gpPg..', '..pgp...', '...g....', '...g....', '...G....', '...G....', '...G....', '..GGG...'] },
  { id: 'gato', es: 'el gato', fr: 'le chat', prix: 35, x: 580, y: 468,
    d: ['k.....k.', 'kk...kk.', 'kkkkkkk.', 'kykkyk..', 'kkkwkk..', '.kkkkk..', '.kkkkkk.', '.kkkkkkk', '.kk.kk.k'] },
  { id: 'perro', es: 'el perro', fr: 'le chien', prix: 35, x: 720, y: 480,
    d: ['NN.......', 'nNnk.....', 'nnnnk....', '.nnnnnnnN', '.nnnnnnn.', '.n.n..n.n', '.n.n..n.n'] },
  { id: 'limonero', es: 'el limonero', fr: 'le citronnier', prix: 40, x: 850, y: 372,
    d: ['...gggg...', '.ggyggGgg.', 'gGggggyggg', 'ggyGgggGgg', '.gggggyGg.', '..ggGggg..', '....nn....', '....nn....', '..tttttt..', '..tTTTTt..', '...tttt...'] },
  { id: 'naranjo', es: 'el naranjo', fr: 'l’oranger', prix: 40, x: 40, y: 372,
    d: ['...gggg...', '.ggoggGgg.', 'gGggggoggg', 'ggoGgggGgg', '.gggggoGg.', '..ggGggg..', '....nn....', '....nn....', '..bbbbbb..', '..bwbwbb..', '...bbbb...'] },
  { id: 'guitarra', es: 'la guitarra', fr: 'la guitare', prix: 45, x: 760, y: 360,
    d: ['..NN..', '..nN..', '..n...', '..n...', '..n...', '..n...', '.aaaa.', 'aaaaaa', 'aaNNaa', 'aaaaaa', '.aaaa.', 'aaaaaa', 'aaaaaa', '.aaaa.'] },
  { id: 'puerta', es: 'la puerta', fr: 'la porte', prix: 40, x: 588, y: 216,
    d: ['..NNNN..', '.NnnnnN.', 'NnnnNnnN', 'NnnnNnnN', 'NnnnNnnN', 'NnnnNnnN', 'NnnnNnnN', 'NnnnNnyN', 'NnnnNnnN', 'NnnnNnnN', 'NnnnNnnN', 'NnnnNnnN', 'NnnnNnnN', 'NNNNNNNN'] },
  { id: 'mecedora', es: 'la mecedora', fr: 'le fauteuil à bascule', prix: 45, x: 280, y: 444,
    d: ['n......', 'n......', 'nr.....', 'nr.....', 'nrrrrrn', 'n.....n', 'n.....n', '.nnnnn.'] },
  { id: 'bici', es: 'la bicicleta', fr: 'le vélo', prix: 50, x: 120, y: 470,
    d: ['.........kk.', '..kkkkkkk.k.', '..k....k.k..', '.kMk..k..kMk', 'kM.Mkkk.kM.M', 'kM.Mk...kM.M', '.kMk.....kMk'] },
  { id: 'fuente', es: 'la fuente', fr: 'la fontaine', prix: 60, x: 420, y: 396,
    d: ['......B......', '.....BwB.....', '......B......', '.....mmm.....', '...B.mMm.B...', '..B..mMm..B..', '.mmmmmmmmmmm.', 'mBBBBBBBBBBBm', 'mBeBBBBBBeBBm', 'mmmmmmmmmmmmm', '.mMMMMMMMMMm.', '.mmmmmmmmmmm.'] },
];

// Les décors : couleur des murs, sol, ciel
const PATIO_MURS = [
  { id: 'cal', es: 'la cal blanca', fr: 'la chaux blanche', prix: 0, gratuit: true, c: '#f6f0e1' },
  { id: 'albero', es: 'el amarillo albero', fr: 'le jaune d’Andalousie', prix: 30, c: '#e7b54a' },
  { id: 'anil', es: 'el azul añil', fr: 'le bleu indigo', prix: 30, c: '#4467b0' },
  { id: 'rosa', es: 'el rosa', fr: 'le rose', prix: 30, c: '#e7a3a0' },
];
const PATIO_SOLS = [
  { id: 'barro', es: 'el suelo de barro', fr: 'le sol en terre cuite', prix: 0, gratuit: true, c: ['#c1663f', '#a9532f'] },
  { id: 'ajedrez', es: 'el suelo de ajedrez', fr: 'le sol en damier', prix: 40, c: ['#f6f0e1', '#2d2117'] },
  { id: 'verde', es: 'el suelo de azulejos verdes', fr: 'le sol en carreaux verts', prix: 40, c: ['#3e8e41', '#9ccc65'] },
];
const PATIO_CIELS = [
  { id: 'dia', es: 'el día', fr: 'le jour', prix: 0, gratuit: true },
  { id: 'atardecer', es: 'el atardecer', fr: 'le coucher du soleil', prix: 25 },
  { id: 'noche', es: 'la noche estrellada', fr: 'la nuit étoilée', prix: 40 },
];

/* ---------- Le personnage (« yo ») : des calques de 12 × 22 carreaux, posés les uns sur les autres ----------
   Lettres : S peau, k yeux, r bouche, H cheveux, C couleur principale de la tenue, c couleur secondaire,
   F bas (pantalon, jupe), Z chaussures ; les autres lettres sont des couleurs fixes de PATIO_COULEURS. */
const PERSO_CORPS = [
  '............', '............', '....SSSS....', '...SSSSSS...', '...SkSSkS...', '...SSSSSS...', '....SrrS....', '.....SS.....',
  '...SSSSSS...', '..SSSSSSSS..', '..SSSSSSSS..', '..SSSSSSSS..', '..SSSSSSSS..', '..S.SSSS.S..', '...SSSSSS...',
  '...SS..SS...', '...SS..SS...', '...SS..SS...', '...SS..SS...', '...SS..SS...', '...SS..SS...', '..ZZZ..ZZZ..',
];
const PERSO_SALUDO = { es: '¡Hola, soy yo!' };
const PERSO_PIELES = [
  { id: 'piel1', es: 'la piel clara', fr: 'la peau claire', c: '#f5d6bd' },
  { id: 'piel2', es: 'la piel morena', fr: 'la peau mate', c: '#d9a77c' },
  { id: 'piel3', es: 'la piel tostada', fr: 'la peau hâlée', c: '#b07850' },
  { id: 'piel4', es: 'la piel oscura', fr: 'la peau foncée', c: '#7a4b2e' },
];
const PERSO_PELOS = [
  { id: 'melena', es: 'la melena', fr: 'les cheveux mi-longs', prix: 0,
    d: ['............', '...HHHHHH...', '..HHHHHHHH..', '..HH....HH..', '..H......H..', '..H......H..', '..HH....HH..', '..HH....HH..', '..H......H..'] },
  { id: 'corto', es: 'el pelo corto', fr: 'les cheveux courts', prix: 0,
    d: ['............', '....HHHH....', '...HHHHHH...', '...H....H...'] },
  { id: 'coleta', es: 'la coleta', fr: 'la queue-de-cheval', prix: 0,
    d: ['............', '....HHHH....', '...HHHHHHH..', '...H....HHH.', '.........HH.', '..........H.', '..........H.', '..........H.'] },
  { id: 'mono', es: 'el moño', fr: 'le chignon', prix: 20,
    d: ['.....HH.....', '....HHHH....', '...HHHHHH...', '...H....H...'] },
  { id: 'rizos', es: 'los rizos', fr: 'les boucles', prix: 25,
    d: ['...H.HH.H...', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HH......HH.', '.H........H.', '.HH......HH.', '.H........H.', '.HH......HH.', '.H........H.', '.HH......HH.'] },
  { id: 'trenzas', es: 'las trenzas', fr: 'les tresses', prix: 25,
    d: ['............', '...HHHHHH...', '..HHHHHHHH..', '..H......H..', '..H......H..', '..H......H..', '..H......H..', '..H......H..', '..H......H..', '..H......H..', '..r......r..'] },
];
const PERSO_TEINTES = [
  { id: 'negro', es: 'el pelo negro', fr: 'les cheveux noirs', c: '#2b1d16', prix: 0 },
  { id: 'castano', es: 'el pelo castaño', fr: 'les cheveux châtains', c: '#6b4226', prix: 0 },
  { id: 'rubio', es: 'el pelo rubio', fr: 'les cheveux blonds', c: '#e0b84f', prix: 0 },
  { id: 'pelirrojo', es: 'el pelo pelirrojo', fr: 'les cheveux roux', c: '#b5491f', prix: 0 },
  { id: 'canoso', es: 'el pelo canoso', fr: 'les cheveux gris', c: '#bfbfbf', prix: 15 },
  { id: 'pelorosa', es: 'el pelo rosa', fr: 'les cheveux roses', c: '#e26aa8', prix: 20 },
];
const PERSO_ROPAS = [
  { id: 'vaqueros', es: 'la camiseta y los vaqueros', fr: 'le tee-shirt et le jean', prix: 0,
    d: ['', '', '', '', '', '', '', '', '...CCCCCC...', '..CCCCCCCC..', '..CCCCCCCC..', '...CCCCCC...', '...CCCCCC...', '....CCCC....', '...FFFFFF...', '...FF..FF...', '...FF..FF...', '...FF..FF...', '...FF..FF...', '...FF..FF...', '...FF..FF...'] },
  { id: 'falda', es: 'la blusa y la falda', fr: 'le chemisier et la jupe', prix: 0,
    d: ['', '', '', '', '', '', '', '', '...CCCCCC...', '..CCcCCcCC..', '..CCCCCCCC..', '...CCCCCC...', '...CCCCCC...', '...FFFFFF...', '..FFFFFFFF..', '..FFFFFFFF..', '.FFFFFFFFFF.', '.FFFFFFFFFF.'] },
  { id: 'poncho', es: 'el poncho', fr: 'le poncho', prix: 45,
    d: ['', '', '', '', '', '', '', '', '..CCCCCCCC..', '.CCccccccCC.', 'CCCCCCCCCCCC', 'ccCCccCCccCC', 'CCCCCCCCCCCC', '.CccccccccC.', '...FFFFFF...', '...FF..FF...', '...FF..FF...', '...FF..FF...', '...FF..FF...', '...FF..FF...', '...FF..FF...'] },
  { id: 'flamenca', es: 'el traje de flamenca', fr: 'la robe de flamenca', prix: 60,
    d: ['', '', '', '', '', '', '', '', '...CCCCCC...', '..CcCCCCcC..', '..CCCCcCCC..', '...CcCCCC...', '...CCCcCC...', '....CCCC....', '...CcCCcC...', '..CCCCCCCC..', '..CcCCcCCc..', '.CCCCCCCCCC.', '.cCcCcCcCcC.', 'CCcCCcCCcCCC', 'cccccccccccc'] },
];
const PERSO_COLORES = [
  { id: 'rojo', es: 'rojo', fr: 'rouge', C: '#c0392b', c: '#fdfaf2', F: '#2e4a7d' },
  { id: 'azul', es: 'azul', fr: 'bleu', C: '#1f4f8f', c: '#f1c40f', F: '#3b3b3b' },
  { id: 'verde', es: 'verde', fr: 'vert', C: '#3e8e41', c: '#fdfaf2', F: '#6b4226' },
  { id: 'amarillo', es: 'amarillo', fr: 'jaune', C: '#e8b923', c: '#c0392b', F: '#2e4a7d' },
  { id: 'morado', es: 'morado', fr: 'violet', C: '#7d3c98', c: '#f5b7b1', F: '#2b1d16' },
  { id: 'negro', es: 'negro', fr: 'noir', C: '#2b2b2b', c: '#c0392b', F: '#2b2b2b' },
];
const PERSO_ACCES = [
  { id: 'flor', es: 'la flor en el pelo', fr: 'la fleur dans les cheveux', prix: 15, slot: 'tete', d: ['........rr..', '.......rrrr.', '........rr..'] },
  { id: 'peineta', es: 'la peineta', fr: 'le peigne de mantille', prix: 25, slot: 'tete', d: ['...k.kk.k...', '...kkkkkk...'] },
  { id: 'sombrero', es: 'el sombrero de paja', fr: 'le chapeau de paille', prix: 30, slot: 'tete', d: ['....aaaa....', '...aaaaaa...', '.aaaaaaaaaa.'] },
  { id: 'gafas', es: 'las gafas de sol', fr: 'les lunettes de soleil', prix: 20, slot: 'yeux', d: ['', '', '', '', '...kkkkkk...'] },
  { id: 'abanico_mano', es: 'el abanico en la mano', fr: 'l’éventail à la main', prix: 15, slot: 'main', d: ['', '', '', '', '', '', '', '', '', '', '', '..........r.', '.........rRr', '.........rrr', '..........n.'] },
  { id: 'ramo', es: 'el ramo de flores', fr: 'le bouquet de fleurs', prix: 20, slot: 'main', d: ['', '', '', '', '', '', '', '', '', '', '', '.ryp........', '.pyr........', '..g.........', '..g.........'] },
];
