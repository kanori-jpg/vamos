'use strict';
/* La mise en scène vidéo des saisons 2 et 3 du feuilleton (chargé après feuilleton_video.js et culture.js). */
Object.assign(FV_PERSOS, {
  mama2: { nom: 'su madre', piel: 'piel2', pelo: 'mono', teinte: 'canoso', ropa: 'falda', color: 'morado', tete: 'sombrero' },
  ramon: { nom: 'Ramón', piel: 'piel3', pelo: 'corto', teinte: 'canoso', ropa: 'vaqueros', color: 'azul' },
  vendedora: { nom: 'la vendedora', piel: 'piel4', pelo: 'trenzas', teinte: 'negro', ropa: 'falda', color: 'amarillo', tete: 'flor' },
  abuela: { nom: 'la abuela', piel: 'piel4', pelo: 'mono', teinte: 'canoso', ropa: 'poncho', color: 'rojo' },
  hombre: { nom: 'el señor', piel: 'piel3', pelo: 'corto', teinte: 'negro', ropa: 'vaqueros', color: 'verde', tete: 'sombrero' },
  directora: { nom: 'la directora', piel: 'piel1', pelo: 'coleta', teinte: 'rubio', ropa: 'vaqueros', color: 'negro' },
  rocio: { nom: 'Rocío', piel: 'piel2', pelo: 'melena', teinte: 'negro', ropa: 'flamenca', color: 'rojo', tete: 'flor' },
});
Object.assign(FV_OBJETS, {
  chapulines: ['.g.l.g..', 'glglgl..', '.gglgg..', 'mmmmmmm.', '.mmmmm..'],
  mole: ['..NNNN..', '.NnnnnN.', 'NNNNNNNN', '.tttttt.', '..tttt..'],
  foto: ['kkkkkkk', 'kBBBByk', 'kBBsBBk', 'kBrrrBk', 'kssssk.', 'kkkkkkk'],
  copas: ['.w...w.', 'wrw.wrw', 'wrw.wrw', '.w...w.', '.w...w.', 'www.www'],
  farolillos: (PATIO_OBJETS.find((o) => o.id === 'farolillos') || {}).d,
  abanico: (PATIO_OBJETS.find((o) => o.id === 'abanico') || {}).d,
});
// Le marché d'Oaxaca : des étals sous des bâches de toutes les couleurs
FV_DECORS.mercado = (c, r) => {
  if (r < 3) return fvCiel(r);
  if (r <= 5) return ['#d6338a', '#f1c40f', '#3e8e41', '#e67e22', '#1f4f8f'][Math.floor(c / 8) % 5] + (r === 5 && c % 2 ? '' : '');
  if (r <= 10) return c % 8 === 0 ? '#8b5a2b' : '#f3e2c4';
  if (r <= 13) { if (c % 8 === 0) return '#8b5a2b'; return hash(c, r, 2) % 3 ? ['#e67e22', '#c0392b', '#3e8e41', '#f1c40f'][hash(c, r) % 4] : '#8b5a2b'; }
  return (c + r) % 2 ? '#b9a98f' : '#a3937a';
};
Object.assign(FEUILLETON_VIDEO, {
  s2e1: [{ d: 'route', p: ['mama2', 'lucia'], o: 'avion' }, { d: 'route', p: ['mama2', 'lucia'], q: 'mama2' }, { d: 'route', p: ['mama2', 'lucia'], o: 'taxi' }, { d: 'colonia', p: ['carmen', 'mama2'], o: 'mole' },
    { d: 'colonia', p: ['carmen', 'mama2', 'lucia'] }, { d: 'cocina', n: 1, p: ['mama2', 'lucia'], o: 'sobre' }, { d: 'cocina', n: 1, p: ['mama2', 'lucia'], q: 'mama2' }, { d: 'cocina', n: 1, p: ['lucia'] }],
  s2e2: [{ d: 'mercado', p: ['mama2', 'lucia'] }, { d: 'mercado', p: ['vendedora', 'mama2'], o: 'mole' }, { d: 'mercado', p: ['vendedora', 'mama2'], o: 'chapulines' }, { d: 'mercado', p: ['vendedora', 'mama2', 'lucia'] },
    { d: 'mercado', p: ['mama2', 'lucia'], q: 'mama2' }, { d: 'mercado', p: ['lucia'] }, { d: 'mercado', p: ['vendedora', 'mama2'] }, { d: 'cocina', n: 1, p: ['lucia'], o: 'luna' }],
  s2e3: [{ d: 'montana', p: ['mama2', 'lucia'] }, { d: 'montana', p: ['mama2', 'lucia'], pl: 1 }, { d: 'montana', p: ['lucia'], pl: 1 }, { d: 'montana', p: ['mama2', 'lucia'], pl: 1, o: 'movil' },
    { d: 'montana', p: ['hombre', 'lucia'], pl: 1, q: 'hombre' }, { d: 'cocina', n: 1, p: ['abuela', 'mama2'], o: 'cafe' }, { d: 'cocina', n: 1, p: ['abuela', 'mama2'], q: 'abuela' }, { d: 'cocina', n: 1, p: ['mama2', 'lucia'] }],
  s2e4: [{ d: 'playa', p: ['mama2', 'lucia'] }, { d: 'playa', p: ['mama2'] }, { d: 'playa', p: ['ramon'] }, { d: 'playa', n: 1, p: ['mama2', 'ramon'], o: 'corazon' },
    { d: 'playa', p: ['mama2'], o: 'sobre' }, { d: 'playa', p: ['mama2', 'lucia'] }, { d: 'playa', p: ['mama2', 'lucia'], q: 'mama2' }, { d: 'playa', p: ['mama2', 'lucia'], q: 'lucia' }],
  s2e5: [{ d: 'playa', p: ['mama2', 'lucia'] }, { d: 'playa', p: ['ramon'] }, { d: 'playa', p: ['ramon', 'mama2'] }, { d: 'playa', p: ['ramon', 'mama2'], q: 'ramon' },
    { d: 'playa', p: ['ramon', 'mama2', 'lucia'] }, { d: 'playa', p: ['ramon'], o: 'foto' }, { d: 'playa', p: ['ramon', 'mama2'], o: 'sobre' }, { d: 'route', p: ['lucia'], o: 'avion' }],
  s3e1: [{ d: 'oficina', p: ['directora', 'lucia'] }, { d: 'oficina', p: ['directora', 'lucia'], q: 'directora' }, { d: 'oficina', p: ['lucia'], o: 'sobre' }, { d: 'oficina', p: ['lucia'] },
    { d: 'colonia', n: 1, p: ['andres', 'lucia'], q: 'lucia' }, { d: 'colonia', n: 1, p: ['andres', 'lucia'], q: 'andres' }, { d: 'colonia', n: 1, p: ['lucia'], o: 'luna' }, { d: 'colonia', p: ['lucia'], o: 'avion' }],
  s3e2: [{ d: 'plaza', n: 1, p: ['lucia'], o: 'farolillos' }, { d: 'plaza', n: 1, p: ['rocio', 'lucia'] }, { d: 'plaza', n: 1, p: ['rocio', 'lucia'], o: 'abanico' }, { d: 'plaza', n: 1, p: ['rocio', 'lucia'], q: 'rocio' },
    { d: 'plaza', p: ['lucia'] }, { d: 'plaza', p: ['lucia'] }, { d: 'plaza', p: ['mama', 'lucia'], q: 'mama' }, { d: 'plaza', n: 1, p: ['lucia'], o: 'movil' }],
  s3e3: [{ d: 'plaza', n: 1, p: ['lucia'], o: 'movil' }, { d: 'oficina', p: ['carmen'] }, { d: 'route', p: ['lucia'], o: 'avion' }, { d: 'oficina', p: ['carmen', 'lucia'] },
    { d: 'oficina', p: ['carmen', 'lucia'], q: 'carmen' }, { d: 'oficina', p: ['carmen', 'lucia'], o: 'sobre' }, { d: 'oficina', p: ['carmen', 'lucia'], q: 'carmen' }, { d: 'oficina', p: ['carmen', 'lucia'], q: 'carmen', o: 'corazon' }],
  s3e4: [{ d: 'colonia', n: 1, p: ['andres', 'lucia'], o: 'farolillos' }, { d: 'colonia', n: 1, p: ['andres', 'lucia'], o: 'tortilla' }, { d: 'colonia', n: 1, p: ['andres', 'lucia'], q: 'lucia' }, { d: 'colonia', n: 1, p: ['andres', 'lucia'], q: 'andres' },
    { d: 'colonia', n: 1, p: ['andres', 'lucia'], q: 'andres', o: 'corazon' }, { d: 'colonia', n: 1, p: ['andres', 'lucia'], q: 'andres' }, { d: 'colonia', n: 1, p: ['lucia'], o: 'luna' }, { d: 'colonia', n: 1, p: ['andres', 'lucia'], q: 'lucia' }],
  s3e5: [{ d: 'oficina', p: ['directora', 'lucia'], q: 'lucia' }, { d: 'oficina', p: ['directora', 'lucia'], o: 'sobre' }, { d: 'parque', p: ['carmen', 'lucia', 'andres'], o: 'mole' }, { d: 'parque', p: ['carmen'], o: 'abanico' },
    { d: 'parque', p: ['mama2', 'ramon'], o: 'corazon' }, { d: 'parque', p: ['carmen', 'andres', 'lucia'], q: 'andres', o: 'copas' }, { d: 'parque', p: ['lucia'], o: 'sobre' }, { d: 'parque', p: ['lucia'] }, { d: 'parque', p: ['mama2', 'lucia', 'andres'], o: 'corazon' }],
});
