// O que existe no jogo: itens, lugares do uniforme e as tarefas.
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

// ---------- quem está em cada tarefa
// O jogador só vê o texto; a resposta sai da ficha, pelas regras do uniforme (montar) depois de conferida (conferir).
// Ficha: branca, idade, batizado, regulares e avancadas (1 = Amigo ... 6 = Guia), nivel (1 Líder, 2 Máster, 3 Máster Avançado),
// anos (seguidos de camisa branca) e exc: 'caqui' (duas classes completas em anos seguidos) ou 'branca' (5 anos bem avaliados).
const ate = (n) => Array.from({ length: n }, (_, i) => i + 1);
export const sequencia = (avancadas) => { let n = 0; while (avancadas.includes(n + 1)) n++; return n; };

export function conferir(f) {
  const e = [], falta = (l, n) => ate(n).some((c) => !l.includes(c));
  if (f.avancadas.some((c) => !f.regulares.includes(c))) e.push('avançada sem a regular da mesma classe');
  if (f.nivel && falta(f.regulares, 6)) e.push('Líder sem todas as regulares');
  if (f.nivel && !f.batizado) e.push('Líder sem batismo');
  if (f.nivel > 1 && falta(f.avancadas, 6)) e.push('Máster sem todas as avançadas');
  if (!f.branca && (f.nivel || f.anos || f.idade < 10 || f.idade > 15)) e.push('camisa caqui é de 10 a 15 anos, sem liderança nem tempo de serviço');
  if (!f.branca && f.regulares.some((c) => c + 9 > f.idade)) e.push('classe acima da idade');
  if (f.branca && f.idade - f.anos < 16) e.push('camisa branca é a partir dos 16 anos');
  if (f.exc === 'caqui' && !f.avancadas.some((c) => f.avancadas.includes(c + 1))) e.push('excelência na caqui pede duas classes completas seguidas');
  if (f.exc === 'branca' && !(f.branca && f.anos >= 5)) e.push('excelência na branca pede 5 anos seguidos');
  return e;
}

export function montar(id, f) {
  const { branca, nivel, avancadas } = f, seq = sequencia(avancadas);
  const certo = {
    dTopo: ['clube'], dMeio: ['d1'], eTopo: ['campo'], batismo: f.batizado ? ['batismo'] : [],
    nome: [branca ? 'nomeB' : 'nomeC'],
    eMeio: [nivel === 3 ? 'globoLMA' : nivel === 2 ? 'globoLM' : branca ? 'globoB' : 'globoC'],
    classes: f.regulares.map((c) => 'pin' + c), barretas: avancadas.map((c) => 'bar' + c),
    barTopo: f.exc ? ['exc'] : [], lideres: ['pinL', 'pinLM', 'pinLMA'].slice(0, nivel),
    dCargo: branca ? ['cargo'] : [], dBase: branca && f.anos >= 2 ? ['tempo'] : [],
    eBase: nivel && seq === 6 ? ['divL'] : seq ? [(branca ? 'divB' : 'divC') + seq] : [],
  };
  return { id, ficha: f, branca, certo, itens: Object.values(certo).flat().length, lenco: branca ? (nivel ? 'lider' : 'desbravador') : null };
}
const caqui = (idade, regulares, avancadas = [], exc = null, batizado = true) => ({ branca: false, idade, batizado, regulares, avancadas, nivel: 0, anos: 0, exc });
const branca = (idade, anos, regulares, avancadas = [], exc = null, nivel = 0, batizado = true) => ({ branca: true, idade, batizado, regulares, avancadas, nivel, anos, exc });
const ordenar = (fichas) => Object.entries(fichas).map(([id, f]) => montar(id, f)).sort((a, b) => a.itens - b.itens || a.branca - b.branca);

// As 29 tarefas das telas originais, com as classes em sequência.
const BASICAS = ordenar({
  'caqui simples': caqui(10, []), 'caqui 10A': caqui(10, ate(1)), 'caqui 10AN': caqui(10, ate(1), ate(1)),
  'caqui 11C': caqui(11, ate(2), ate(1)), 'caqui 11CE': caqui(11, ate(2), ate(2), 'caqui'),
  'caqui 12Q': caqui(12, ate(3), ate(2), 'caqui'), 'caqui 12QCB': caqui(12, ate(3), ate(3), 'caqui'),
  'caqui 13P': caqui(13, ate(4), ate(3), 'caqui'), 'caqui 13PNF': caqui(13, ate(4), ate(4), 'caqui'),
  'caqui 14E': caqui(14, ate(5), ate(4), 'caqui'), 'caqui 14EM': caqui(14, ate(5), ate(5), 'caqui'),
  'caqui 15G': caqui(15, ate(6), ate(5), 'caqui'), 'caqui 15GE': caqui(15, ate(6), ate(6), 'caqui'),
  'branco simples': branca(18, 2, []), 'branco 10A': branca(18, 2, ate(1)), 'branco 10AN': branca(18, 2, ate(1), ate(1)),
  'branco 11C': branca(18, 2, ate(2), ate(1)), 'branco 11CE': branca(19, 2, ate(2), ate(2)),
  'branco 12Q': branca(19, 3, ate(3), ate(2)), 'branco 12QCB': branca(19, 3, ate(3), ate(3)),
  'branco 13P': branca(19, 3, ate(4), ate(3)), 'branco 13PNF': branca(20, 4, ate(4), ate(4)),
  'branco 14E': branca(20, 4, ate(5), ate(4)), 'branco 14EM': branca(20, 4, ate(5), ate(5)),
  'branco 15G': branca(21, 5, ate(6), ate(5), 'branca'), 'branco 15GE': branca(21, 5, ate(6), ate(6), 'branca'),
  'branco L': branca(22, 6, ate(6), ate(6), 'branca', 1), 'branco LM': branca(25, 9, ate(6), ate(6), 'branca', 2),
  'branco LMAV': branca(28, 12, ate(6), ate(6), 'branca', 3),
});
// Desafios: classes salteadas, sem batismo, com e sem excelência, cada tipo de liderança.
const DESAFIOS = ordenar({
  'caqui sem batismo': caqui(10, [], [], null, false),
  'caqui sem amigo da natureza': caqui(12, [1, 2], [2]),
  'caqui pulou companheiro': caqui(12, [1, 3], [1], null, false),
  'caqui avancada no meio': caqui(12, [1, 2, 3], [1, 3]),
  'caqui ano parado': caqui(12, [1, 2], [1, 2]),
  'caqui comecou aos 11': caqui(12, [2, 3], [2, 3], 'caqui'),
  'caqui seis regulares': caqui(15, ate(6)),
  'caqui alternado': caqui(15, [1, 3, 5], [1, 3, 5]),
  'caqui divisa parou': caqui(13, ate(4), [1, 2, 4], 'caqui'),
  'caqui comecou aos 14': caqui(15, [5, 6], [5, 6], 'caqui', false),
  'caqui quase tudo': caqui(14, ate(5), [2, 3, 4, 5], 'caqui'),
  'caqui falta uma': caqui(15, ate(6), [1, 2, 3, 5, 6], 'caqui'),
  'branco recem-chegado': branca(16, 0, [], [], null, 0, false),
  'branco trouxe a excelencia': branca(17, 1, ate(2), ate(2), 'caqui'),
  'branco amigo e guia': branca(19, 3, [1, 6]),
  'branco so servico': branca(21, 5, [], [], 'branca'),
  'branco avaliacao negativa': branca(22, 6, ate(4), ate(3)),
  'branco servico interrompido': branca(23, 3, [1, 2, 4], [1, 4]),
  'branco sem batismo': branca(17, 1, ate(6), ate(6), 'caqui', 0, false),
  'branco lider sem avancadas': branca(19, 3, ate(6), [], null, 1),
  'branco lider com falha': branca(20, 4, ate(6), [1, 2, 3, 5], null, 1),
  'branco lider reprovado': branca(22, 6, ate(6), ate(6), null, 1),
  'branco master novo': branca(20, 4, ate(6), ate(6), 'caqui', 2),
  'branco avancado negativo': branca(27, 11, ate(6), ate(6), null, 3),
});
// Correções: o uniforme já chega montado, com estes erros. Cada linha da lista é um erro:
// tirar (falta a peça), por (sobra a peça), trocar (certa por errada), mudar (lugar errado), inverter (duas peças) e lenco.
function estragar(t, erros) {
  const p = Object.fromEntries(Object.keys(LUGARES).map((l) => [l, [...(t.certo[l] || [])]])); let lenco = t.lenco;
  const onde = (id) => { const l = Object.keys(p).find((k) => p[k].includes(id)); return [l, p[l].indexOf(id)]; };
  for (const [tipo, x, y] of erros) {
    if (tipo === 'lenco') { lenco = x; continue; }
    if (tipo === 'por') { p[y].push(x); continue; }
    const [l, i] = onde(x);
    if (tipo === 'tirar') p[l].splice(i, 1);
    if (tipo === 'trocar') p[l][i] = y;
    if (tipo === 'mudar') { p[l].splice(i, 1); p[y].push(x); }
    if (tipo === 'inverter') { const [m, j] = onde(y); p[l][i] = y; p[m][j] = x; }
  }
  return { ...t, erros: erros.length, inicio: { postos: p, lenco } };
}
const CORRECOES = Object.entries({
  'corrigir camisa trocada': [caqui(10, [1], [1]), [['trocar', 'nomeC', 'nomeB'], ['trocar', 'globoC', 'globoB']]],
  'corrigir antes da hora': [caqui(11, [1, 2], [1]), [['por', 'exc', 'barTopo'], ['trocar', 'divC1', 'divC2']]],
  'corrigir primeira branca': [branca(16, 0, [], [], null, 0, false), [['por', 'batismo', 'batismo'], ['por', 'tempo', 'dBase']]],
  'corrigir divisa comprida': [caqui(12, [1, 2, 3], [1, 3]), [['trocar', 'divC1', 'divC3'], ['inverter', 'bar1', 'bar3'], ['tirar', 'pin2']]],
  'corrigir comecou aos 12': [caqui(13, [3, 4], [3, 4], 'caqui'), [['mudar', 'exc', 'barretas'], ['por', 'divC4', 'eBase'], ['por', 'pin1', 'classes']]],
  'corrigir mudou de camisa': [branca(17, 1, [1, 2], [1, 2], 'caqui'), [['tirar', 'exc'], ['tirar', 'cargo'], ['por', 'tempo', 'dBase']]],
  'corrigir mangas trocadas': [caqui(14, ate(5), ate(4), 'caqui'), [['inverter', 'clube', 'campo'], ['inverter', 'd1', 'globoC'], ['trocar', 'divC4', 'divC5'], ['por', 'cargo', 'dCargo']]],
  'corrigir nao recebeu': [branca(22, 6, ate(4), ate(3)), [['por', 'exc', 'barTopo'], ['trocar', 'nomeB', 'nomeC'], ['tirar', 'tempo'], ['inverter', 'pin1', 'pin4']]],
  'corrigir lider novo': [branca(19, 3, ate(6), [], null, 1), [['lenco', 'desbravador'], ['por', 'divL', 'eBase'], ['tirar', 'pinL'], ['inverter', 'tempo', 'globoB']]],
  'corrigir lider com falhas': [branca(20, 4, ate(6), [1, 2, 4, 5], null, 1), [['trocar', 'divB2', 'divB5'], ['por', 'bar3', 'barretas'], ['lenco', 'desbravador'], ['inverter', 'nomeB', 'cargo']]],
  'corrigir master': [branca(25, 9, ate(6), ate(6), 'branca', 2), [['trocar', 'globoLM', 'globoLMA'], ['por', 'pinLMA', 'lideres'], ['tirar', 'exc'], ['trocar', 'divL', 'divB6'], ['inverter', 'bar2', 'bar5']]],
  'corrigir master avancado': [branca(30, 12, ate(6), ate(6), null, 3), [['trocar', 'globoLMA', 'globoB'], ['tirar', 'pinLM'], ['por', 'exc', 'barTopo'], ['lenco', 'desbravador'], ['inverter', 'pin3', 'pin4'], ['tirar', 'batismo']]],
}).map(([id, [f, erros]]) => estragar(montar(id, f), erros)).sort((a, b) => a.erros - b.erros || a.itens - b.itens);

for (const [grupo, lista] of [['Tarefa', BASICAS], ['Desafio', DESAFIOS], ['Correção', CORRECOES]]) lista.forEach((t, i) => Object.assign(t, { grupo, n: i + 1, de: lista.length }));
export const TAREFAS = [...BASICAS, ...DESAFIOS, ...CORRECOES];

export const TUTORIAL = {
  id: 'tutorial', branca: false, lenco: null, itens: 3, bandeja: ['d1', 'batismo', 'nomeC', 'nomeB'],
  certo: { dMeio: ['d1'], nome: ['nomeC'], batismo: ['batismo'] },
};
