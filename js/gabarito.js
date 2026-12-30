// O que existe no jogo: itens, lugares do uniforme e as 29 tarefas.
// Medidas em "unidades de tela" das artes originais (2020 x 1180), tiradas das telas de referência.
// Os textos das tarefas NÃO ficam aqui: estão em conteudo/tarefas.txt.

export const LARGURA = 2020, ALTURA = 1180;
const CLASSES = ['Amigo', 'Companheiro', 'Pesquisador', 'Pioneiro', 'Excursionista', 'Guia'];
const AVANCADAS = ['Amigo da Natureza', 'Companheiro de Excursionismo', 'Pesquisador de Campo e Bosque',
  'Pioneiro de Novas Fronteiras', 'Excursionista na Mata', 'Guia de Exploração'];

// As artes de img/pecas/ têm 8 unidades de sobra em cada lado, para a sombra (o CSS desconta).
// Cada item: arte, tamanho, tipo (decide em quais lugares ele encaixa) e posição na bandeja.
// "b" é a posição na bandeja do computador; "c" é [x, y, escala] na bandeja do celular, mais espalhada.
export const ITENS = {};
const item = (id, img, w, h, tipo, nome, b, c) => { ITENS[id] = { id, img: `img/pecas/${img}.webp`, w, h, tipo, nome, b, c }; };

item('d1', 'emblema-d1', 223.9, 232.2, 'manga', 'Emblema D1', [170.5, 750.5], [165, 746, .74]);
item('campo', 'emblema-campo', 254.3, 156.3, 'manga', 'Emblema do campo', [462.5, 750.5], [342, 746, .92]);
item('clube', 'tarja-clube', 222.6, 124.2, 'manga', 'Tarja do clube', [784.8, 750.5], [588, 750, .9]);
for (let i = 0; i < 6; i++) {
  item(`divB${i + 1}`, `divisa-branca-${i + 1}`, 94, [54, 67.6, 81.3, 95, 108.7, 122.3][i], 'manga', `Divisa branca de ${AVANCADAS[i]}`,
    [188 + 132 * i, (i ? 1061 : 1076) - [54, 67.6, 81.3, 95, 108.7, 122.3][i]], [165 + 108 * i, 1042 - [54, 67.6, 81.3, 95, 108.7, 122.3][i], 1]);
}
for (let i = 0; i < 6; i++) {
  item(`divC${i + 1}`, `divisa-caqui-${i + 1}`, 94, [54, 67.6, 81.3, 95, 108.7, 122.3][i], 'manga', `Divisa caqui de ${AVANCADAS[i]}`,
    [171 + 132 * i, 1100 - [54, 67.6, 81.3, 95, 108.7, 122.3][i]], [165 + 108 * i, 1172 - [54, 67.6, 81.3, 95, 108.7, 122.3][i], 1]);
}
item('divL', 'divisa-lider', 94, 180.8, 'manga', 'Divisa de Líder', [961.5, 919.3], [820, 985, 1]);
[750.5, 813, 863.3, 913.4, 963.5, 1013.5].forEach((y, i) =>
  item(`bar${i + 1}`, `barreta-${i + 1}`, 101.3, 36.3, 'barreta', `Barreta de ${AVANCADAS[i]}`, [1075.5, y], [945 + 135 * (i % 2), 750 + 62 * (i >> 1), 1.18]));
item('exc', 'barreta-excelencia', 101.3, 36.3, 'barreta', 'Barreta de excelência', [1075.5, 1063.6], [1012, 936, 1.18]);
[747, 799.6, 852.2, 904.8, 957.4, 1010].forEach((y, i) =>
  item(`pin${i + 1}`, `classe-${i + 1}`, 42.6, 42.6, 'pin', `Pin de ${CLASSES[i]}`, [1197, y], [945 + 96 * (i % 3), 1002 + 88 * (i > 2), 1.85]));
item('pinL', 'pin-lider', 47, 47.4, 'pin', 'Pin de Líder', [1272.6, 771.3], [1250, 1050, 2.1]);
item('pinLM', 'pin-master', 58.8, 41.1, 'pin', 'Pin de Líder Máster', [1266.7, 827], [1370, 1056, 2.1]);
item('pinLMA', 'pin-master-avancado', 58.8, 41.1, 'pin', 'Pin de Líder Máster Avançado', [1266.7, 879.6], [1512, 1056, 2.1]);
item('batismo', 'pin-batismo', 72.3, 69, 'pin', 'Pin de batismo', [1260, 970.5], [1655, 1045, 1.45]);
item('nomeC', 'tarja-nome-caqui', 303.7, 54.5, 'nome', 'Tarja de nome caqui', [1352.6, 750.4], [1240, 750, 1]);
item('nomeB', 'tarja-nome-branca', 303.7, 54.5, 'nome', 'Tarja de nome branca', [1352.6, 844], [1240, 832, 1]);
item('cargo', 'tarja-cargo', 222.6, 51.1, 'cargo', 'Tarja de cargo', [1393.2, 937.3], [1240, 914, 1]);
item('tempo', 'tempo-servico', 88.3, 83.8, 'manga', 'Estrela de tempo de serviço', [1460, 1021.5], [1772, 1040, 1.1]);
item('globoC', 'globo-caqui', 173, 122.7, 'manga', 'Globo D4 caqui', [1676.6, 750.4], [1568, 748, .84]);
item('globoB', 'globo-branco', 173, 122.7, 'manga', 'Globo D4 branco', [1676.6, 825], [1720, 748, .84]);
item('globoLM', 'globo-master', 173, 122.6, 'manga', 'Globo de Líder Máster', [1676.6, 904], [1568, 872, .84]);
item('globoLMA', 'globo-master-avancado', 173, 122.6, 'manga', 'Globo de Líder Máster Avançado', [1676.6, 977.5], [1720, 872, .84]);

// Lugares do uniforme. "direita/esquerda" é sempre de quem veste, por isso aparece invertido na tela.
const TODOS_MANGA = ['manga', 'cargo'];
export const LUGARES = {
  dTopo:  { x: 284.5, y: 194.5, w: 224, h: 125, aceita: TODOS_MANGA, nome: 'topo da manga direita', regiao: 'manga direita' },
  dCargo: { x: 284.5, y: 307, w: 224, h: 52, aceita: ['manga', 'cargo', 'nome'], nome: 'manga direita, entre a tarja do clube e o D1', regiao: 'manga direita' },
  dMeio:  { x: 284.5, y: 469, w: 224, h: 232, aceita: TODOS_MANGA, nome: 'meio da manga direita', regiao: 'manga direita' },
  dBase:  { x: 284.5, y: 637, w: 88, h: 84, aceita: TODOS_MANGA, nome: 'base da manga direita', regiao: 'manga direita' },
  eTopo:  { x: 1735.5, y: 228.5, w: 254, h: 156, aceita: TODOS_MANGA, nome: 'topo da manga esquerda', regiao: 'manga esquerda' },
  eMeio:  { x: 1735.5, y: 387.5, w: 173, h: 122, aceita: ['manga', 'cargo', 'nome'], nome: 'meio da manga esquerda', regiao: 'manga esquerda' },
  eBase:  { x: 1735.5, y: 574.5, w: 94, h: 180, base: 664.8, aceita: TODOS_MANGA, nome: 'base da manga esquerda', regiao: 'manga esquerda' },
  nome:   { x: 650, y: 265.3, w: 304, h: 54, aceita: ['nome', 'cargo', 'barreta'], nome: 'acima do bolso direito', regiao: 'bolso direito' },
  batismo:{ x: 647.5, y: 358, w: 72, h: 69, aceita: ['pin'], nome: 'aba do bolso direito', regiao: 'bolso direito' },
  barTopo:{ x: 1375.7, y: 201.6, w: 101, h: 36, aceita: ['barreta'], nome: 'topo das barretas, acima do bolso esquerdo', regiao: 'barretas' },
  barretas:{ x: 1375.5, y: 256.2, w: 304, h: 73, lista: 6, aceita: ['barreta'], nome: 'acima do bolso esquerdo', regiao: 'barretas' },
  lideres:{ x: 1373.5, y: 341.8, w: 280, h: 46, lista: 3, aceita: ['pin'], nome: 'fileira de cima da aba do bolso esquerdo', regiao: 'bolso esquerdo' },
  classes:{ x: 1374.5, y: 396.3, w: 281, h: 43, lista: 6, aceita: ['pin'], nome: 'fileira de baixo da aba do bolso esquerdo', regiao: 'bolso esquerdo' },
};

// Lenços: "solto" é a posição na tela inicial branca, quando o jogador ainda vai escolher.
export const LENCOS = {
  desbravador: { img: 'img/pecas/lenco-desbravador.webp', x: 649.8, solto: 726.6, y: -32.2, nome: 'Lenço de desbravador' },
  lider: { img: 'img/pecas/lenco-lider.webp', x: 644.4, solto: 553, y: -31.5, nome: 'Lenço de Líder' },
};

// [tela, camisa, classes regulares, classes avançadas, barreta de excelência, nível de liderança]
const TELAS = [
  ['simples', 0, 0, 0, 0, 0], ['10A', 0, 1, 0, 0, 0], ['10AN', 0, 1, 1, 0, 0], ['11C', 0, 2, 1, 0, 0], ['11CE', 0, 2, 2, 1, 0],
  ['12Q', 0, 3, 2, 1, 0], ['12QCB', 0, 3, 3, 1, 0], ['13P', 0, 4, 3, 1, 0], ['13PNF', 0, 4, 4, 1, 0], ['14E', 0, 5, 4, 1, 0],
  ['14EM', 0, 5, 5, 1, 0], ['15G', 0, 6, 5, 1, 0], ['15GE', 0, 6, 6, 1, 0],
  ['simples', 1, 0, 0, 0, 0], ['10A', 1, 1, 0, 0, 0], ['10AN', 1, 1, 1, 0, 0], ['11C', 1, 2, 1, 0, 0], ['11CE', 1, 2, 2, 0, 0],
  ['12Q', 1, 3, 2, 0, 0], ['12QCB', 1, 3, 3, 0, 0], ['13P', 1, 4, 3, 0, 0], ['13PNF', 1, 4, 4, 0, 0], ['14E', 1, 5, 4, 0, 0],
  ['14EM', 1, 5, 5, 0, 0], // é o arquivo "TELA branco 15G.png"
  ['15G', 1, 6, 5, 1, 0],  // é o arquivo "TELA branco 15G_1.png"
  ['15GE', 1, 6, 6, 1, 0], ['L', 1, 6, 6, 1, 1], ['LM', 1, 6, 6, 1, 2], ['LMAV', 1, 6, 6, 1, 3],
];

const ate = (n, p) => Array.from({ length: n }, (_, i) => p + (i + 1));
export function montar(tela, branca, regulares, avancadas, exc, lider) {
  const certo = {
    dTopo: ['clube'], dMeio: ['d1'], eTopo: ['campo'], batismo: ['batismo'],
    nome: [branca ? 'nomeB' : 'nomeC'],
    eMeio: [lider === 3 ? 'globoLMA' : lider === 2 ? 'globoLM' : branca ? 'globoB' : 'globoC'],
    classes: ate(regulares, 'pin'), barretas: ate(avancadas, 'bar'),
    barTopo: exc ? ['exc'] : [], lideres: ['pinL', 'pinLM', 'pinLMA'].slice(0, lider),
  };
  if (branca) { certo.dCargo = ['cargo']; certo.dBase = ['tempo']; }
  if (lider) certo.eBase = ['divL']; else if (avancadas) certo.eBase = [(branca ? 'divB' : 'divC') + avancadas];
  const itens = Object.values(certo).flat().length;
  return { id: `${branca ? 'branco' : 'caqui'} ${tela}`, branca: !!branca, certo, itens, lenco: branca ? (lider ? 'lider' : 'desbravador') : null };
}
// A dificuldade é o número de itens; no empate, a caqui vem antes.
export const TAREFAS = TELAS.map((t) => montar(...t)).sort((a, b) => a.itens - b.itens || a.branca - b.branca);

export const TUTORIAL = {
  id: 'tutorial', branca: false, lenco: null, itens: 3, bandeja: ['d1', 'batismo', 'nomeC', 'nomeB'],
  certo: { dMeio: ['d1'], nome: ['nomeC'], batismo: ['batismo'] },
};
