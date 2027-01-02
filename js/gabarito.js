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
item('clube', 'tarja-clube', 222.6, 124.2, 'manga', 'Tarja do clube', [784.8, 741], [588, 741, .9]);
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
item('cargoC', 'tarja-cargo-caqui', 222.6, 63.2, 'cargo', 'Tarja de cargo na unidade', [733, 869], [585, 853, .92]);
item('cargo', 'tarja-cargo', 222.6, 51.1, 'cargo', 'Tarja de cargo da camisa branca', [1393.2, 937.3], [1240, 914, 1]);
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
  unidade:{ x: 650, y: 202, w: 223, h: 63, aceita: ['nome', 'cargo', 'barreta'], nome: 'acima do nome', regiao: 'bolso direito' },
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
// unidade (cargo na unidade, só na caqui), anos (seguidos de camisa branca) e exc: 'caqui' (duas classes completas em anos seguidos) ou 'branca' (5 anos bem avaliados).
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
  if (f.branca && f.unidade) e.push('a tarja de cargo na unidade é da camisa caqui');
  if (f.exc === 'caqui' && !f.avancadas.some((c) => f.avancadas.includes(c + 1))) e.push('excelência na caqui pede duas classes completas seguidas');
  if (f.exc === 'branca' && !(f.branca && f.anos >= 5)) e.push('excelência na branca pede 5 anos seguidos');
  return e;
}

export function montar(id, f) {
  const { branca, nivel, avancadas } = f, seq = sequencia(avancadas);
  const certo = {
    dTopo: ['clube'], dMeio: ['d1'], eTopo: ['campo'], batismo: f.batizado ? ['batismo'] : [],
    nome: [branca ? 'nomeB' : 'nomeC'], unidade: f.unidade ? ['cargoC'] : [],
    eMeio: [nivel === 3 ? 'globoLMA' : nivel === 2 ? 'globoLM' : branca ? 'globoB' : 'globoC'],
    classes: f.regulares.map((c) => 'pin' + c), barretas: avancadas.map((c) => 'bar' + c),
    barTopo: f.exc ? ['exc'] : [], lideres: ['pinL', 'pinLM', 'pinLMA'].slice(0, nivel),
    dCargo: branca ? ['cargo'] : [], dBase: branca && f.anos >= 2 ? ['tempo'] : [],
    eBase: nivel && seq === 6 ? ['divL'] : seq ? [(branca ? 'divB' : 'divC') + seq] : [],
  };
  return { id, ficha: f, branca, certo, itens: Object.values(certo).flat().length, lenco: branca ? (nivel ? 'lider' : 'desbravador') : null };
}
const caqui = (idade, regulares, avancadas = [], exc = null, batizado = true) => ({ branca: false, idade, batizado, regulares, avancadas, nivel: 0, anos: 0, exc });
const comCargo = (f) => ({ ...f, unidade: true }); // designado para um cargo na unidade
const branca = (idade, anos, regulares, avancadas = [], exc = null, nivel = 0, batizado = true) => ({ branca: true, idade, batizado, regulares, avancadas, nivel, anos, exc });
const ordenar = (fichas) => Object.entries(fichas).map(([id, f]) => montar(id, f)).sort((a, b) => a.itens - b.itens || a.branca - b.branca);

// As 29 tarefas das telas originais, com as classes em sequência.
const BASICAS = ordenar({
  'caqui simples': caqui(10, []), 'caqui 10A': caqui(10, ate(1)), 'caqui 10AN': caqui(10, ate(1), ate(1)),
  'caqui 11C': caqui(11, ate(2), ate(1)), 'caqui 11CE': comCargo(caqui(11, ate(2), ate(2), 'caqui')),
  'caqui 12Q': caqui(12, ate(3), ate(2), 'caqui'), 'caqui 12QCB': comCargo(caqui(12, ate(3), ate(3), 'caqui')),
  'caqui 13P': caqui(13, ate(4), ate(3), 'caqui'), 'caqui 13PNF': comCargo(caqui(13, ate(4), ate(4), 'caqui')),
  'caqui 14E': caqui(14, ate(5), ate(4), 'caqui'), 'caqui 14EM': comCargo(caqui(14, ate(5), ate(5), 'caqui')),
  'caqui 15G': comCargo(caqui(15, ate(6), ate(5), 'caqui')), 'caqui 15GE': caqui(15, ate(6), ate(6), 'caqui'),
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
  'caqui ano parado': comCargo(caqui(12, [1, 2], [1, 2])),
  'caqui comecou aos 11': caqui(12, [2, 3], [2, 3], 'caqui'),
  'caqui seis regulares': comCargo(caqui(15, ate(6))),
  'caqui alternado': comCargo(caqui(15, [1, 3, 5], [1, 3, 5])),
  'caqui divisa parou': caqui(13, ate(4), [1, 2, 4], 'caqui'),
  'caqui comecou aos 14': comCargo(caqui(15, [5, 6], [5, 6], 'caqui', false)),
  'caqui quase tudo': comCargo(caqui(14, ate(5), [2, 3, 4, 5], 'caqui')),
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
// Correções: o uniforme já chega montado, com estes erros, separados por vírgula:
// tirar (falta a peça), por (sobra a peça), trocar (certa por errada), mudar (lugar errado), inverter (duas peças)
// e lenco (o errado, ou nenhum). A peça que sobra numa fileira entra na ordem, para não chamar a atenção.
function estragar(t, lista) {
  const erros = lista.split(', ').map((e) => e.split(' '));
  const p = Object.fromEntries(Object.keys(LUGARES).map((l) => [l, [...(t.certo[l] || [])]])); let lenco = t.lenco;
  const onde = (id) => { const l = Object.keys(p).find((k) => p[k].includes(id)); return [l, p[l].indexOf(id)]; };
  for (const [tipo, x, y] of erros) {
    if (tipo === 'lenco') { lenco = x === 'nenhum' ? null : x; continue; }
    if (tipo === 'por') { const i = p[y].findIndex((o) => o > x); p[y].splice(i < 0 ? p[y].length : i, 0, x); continue; }
    const [l, i] = onde(x);
    if (tipo === 'tirar') p[l].splice(i, 1);
    if (tipo === 'trocar') p[l][i] = y;
    if (tipo === 'mudar') { p[l].splice(i, 1); p[y].push(x); }
    if (tipo === 'inverter') { const [m, j] = onde(y); p[l][i] = y; p[m][j] = x; }
  }
  return { ...t, erros: erros.length, inicio: { postos: p, lenco } };
}
const CORRECOES = Object.entries({
  'corrigir camisa trocada': [caqui(10, [1], [1]), 'trocar nomeC nomeB, trocar globoC globoB'],
  'corrigir antes da hora': [caqui(11, [1, 2], [1]), 'por exc barTopo, trocar divC1 divC2'],
  'corrigir primeira branca': [branca(16, 0, [], [], null, 0, false), 'por batismo batismo, por tempo dBase'],
  'corrigir divisa comprida': [caqui(12, [1, 2, 3], [1, 3]), 'trocar divC1 divC3, inverter bar1 bar3, tirar pin2'],
  'corrigir comecou aos 12': [caqui(13, [3, 4], [3, 4], 'caqui'), 'mudar exc barretas, por divC4 eBase, por pin1 classes'],
  'corrigir mudou de camisa': [branca(17, 1, [1, 2], [1, 2], 'caqui'), 'tirar exc, tirar cargo, por tempo dBase'],
  'corrigir mangas trocadas': [comCargo(caqui(14, ate(5), ate(4), 'caqui')), 'inverter clube campo, inverter d1 globoC, trocar divC4 divC5, mudar cargoC dCargo'],
  'corrigir nao recebeu': [branca(22, 6, ate(4), ate(3)), 'por exc barTopo, trocar nomeB nomeC, tirar tempo, inverter pin1 pin4'],
  'corrigir lider novo': [branca(19, 3, ate(6), [], null, 1), 'lenco desbravador, por divL eBase, tirar pinL, inverter tempo globoB'],
  'corrigir lider com falhas': [branca(20, 4, ate(6), [1, 2, 4, 5], null, 1), 'trocar divB2 divB5, por bar3 barretas, lenco desbravador, inverter nomeB cargo'],
  'corrigir master': [branca(25, 9, ate(6), ate(6), 'branca', 2), 'trocar globoLM globoLMA, por pinLMA lideres, tirar exc, trocar divL divB6, inverter bar2 bar5'],
  'corrigir master avancado': [branca(30, 12, ate(6), ate(6), null, 3), 'trocar globoLMA globoB, tirar pinLM, por exc barTopo, lenco desbravador, inverter pin3 pin4, tirar batismo'],
  'corrigir primeiro dia': [caqui(10, [], [], null, false), 'por batismo batismo, por pin1 classes'],
  'corrigir batismo no sabado': [caqui(11, [1]), 'tirar batismo, por bar1 barretas'],
  'corrigir uniforme do irmao': [caqui(10, [1]), 'por pin2 classes, por cargoC unidade'],
  'corrigir costurou de cabeca': [caqui(11, [1, 2], [1]), 'inverter clube campo, inverter d1 divC1'],
  'corrigir excelencia esquecida': [comCargo(caqui(11, [1, 2], [1, 2], 'caqui')), 'tirar exc, tirar cargoC'],
  'corrigir globo de outra camisa': [caqui(11, [2]), 'trocar globoC globoB, por divC2 eBase'],
  'corrigir ordem trocada': [caqui(12, [1, 2, 3], [1]), 'inverter pin1 pin3, trocar divC1 divC3'],
  'corrigir ajudante da secretaria': [caqui(13, [4], [], null, false), 'por cargoC unidade, inverter d1 clube'],
  'corrigir barreta misturada': [caqui(12, [2, 3], [2, 3], 'caqui'), 'mudar exc barretas, inverter pin2 pin3'],
  'corrigir dois anos parada': [caqui(13, [1, 4], [1, 4]), 'por exc barTopo, trocar divC1 divC4'],
  'corrigir fez 16 anos': [branca(16, 0, [1]), 'trocar nomeB nomeC, tirar cargo'],
  'corrigir lenco emprestado': [branca(18, 2, []), 'lenco lider, tirar tempo'],
  'corrigir cade o lenco': [branca(17, 1, [6]), 'lenco nenhum, por tempo dBase'],
  'corrigir uma classe so': [branca(17, 1, [3], [3], null, 0, false), 'por tempo dBase, por divB3 eBase'],
  'corrigir resto da caqui': [branca(18, 2, [1, 2]), 'trocar globoB globoC, inverter clube cargo'],
  'corrigir servico bem avaliado': [branca(24, 8, [], [], 'branca'), 'tirar exc, inverter tempo cargo'],
  'corrigir uma classe completa': [caqui(14, [5], [5]), 'tirar bar5, por divC5 eBase'],
  'corrigir pin no bolso errado': [caqui(13, [1, 2], [2]), 'por divC2 eBase, inverter batismo pin1'],
  'corrigir correria do desfile': [caqui(10, [1], [1]), 'inverter d1 campo, tirar divC1, trocar nomeC nomeB'],
  'corrigir conta errada': [caqui(14, [1, 2, 3, 4], [1, 2]), 'por exc barTopo, por bar3 barretas, trocar divC2 divC3'],
  'corrigir nada de amigo': [caqui(14, [2, 3, 4], [2, 4]), 'por pin1 classes, por divC4 eBase, trocar bar4 bar3'],
  'corrigir engrenou no fim': [comCargo(caqui(15, ate(6), [5, 6], 'caqui')), 'por divC6 eBase, tirar exc, inverter bar5 bar6'],
  'corrigir pin a mais': [caqui(13, ate(4), ate(4), 'caqui', false), 'por batismo batismo, inverter pin2 pin3, inverter clube d1'],
  'corrigir mudou de cidade': [caqui(12, [1], [1]), 'por pin2 classes, por bar2 barretas, trocar divC1 divC2'],
  'corrigir costura da avo': [caqui(11, [1, 2]), 'por divC1 eBase, inverter campo globoC, tirar pin1'],
  'corrigir fileira baguncada': [caqui(15, ate(6), [1]), 'inverter pin1 pin6, por cargoC unidade, trocar divC1 divC6'],
  'corrigir cade o nome': [caqui(11, [1, 2], [1, 2], 'caqui'), 'tirar nomeC, mudar exc nome, trocar globoC globoLM'],
  'corrigir chegou aos 12': [comCargo(caqui(15, [3, 4, 5, 6], [3, 4], 'caqui')), 'por divC4 eBase, por bar5 barretas, tirar pin6'],
  'corrigir o ano que faltou': [caqui(15, [1, 3, 4, 5, 6], [1, 3, 4], 'caqui'), 'por pin2 classes, trocar divC1 divC4, tirar bar3'],
  'corrigir completou as seis': [branca(16, 0, ate(6), ate(6), 'caqui'), 'trocar divB6 divL, lenco lider, por tempo dBase'],
  'corrigir cargo fora do lugar': [branca(17, 1, [1, 2, 3], [3]), 'por divB3 eBase, mudar cargo dBase, tirar bar3'],
  'corrigir um ano no meio': [branca(18, 2, [1, 2], [1, 2]), 'por exc barTopo, trocar divB2 divC2, inverter batismo pin2'],
  'corrigir tres anos ajudando': [branca(19, 3, [], [], null, 0, false), 'por batismo batismo, lenco lider, trocar globoB globoC'],
  'corrigir cinco anos completos': [branca(21, 5, [1], [], 'branca'), 'por divB1 eBase, tirar exc, inverter nomeB cargo'],
  'corrigir classe solta': [branca(20, 3, [2], [2]), 'por divB2 eBase, inverter tempo campo, por pin1 classes'],
  'corrigir a igreja disse nao': [branca(22, 6, [4, 5], [4]), 'por exc barTopo, por divB4 eBase, trocar pin4 pin3'],
  'corrigir comecou tarde': [branca(18, 1, [5, 6], [5, 6], 'caqui'), 'por divB6 eBase, mudar exc barretas, tirar cargo'],
  'corrigir parou e voltou': [comCargo(caqui(13, [1, 2, 3], [1, 2, 3], 'caqui')), 'tirar exc, trocar divC3 divC1, inverter cargoC nomeC'],
  'corrigir tarja trocada': [caqui(12, [3], [], null, false), 'por bar3 barretas, por batismo batismo, trocar nomeC cargo'],
  'corrigir divisa adiantada': [branca(19, 2, ate(4), ate(3), 'caqui'), 'trocar divB3 divB4, por bar4 barretas, inverter d1 tempo'],
  'corrigir classes salteadas': [caqui(14, [1, 2, 5], [1]), 'por pin3 classes, inverter pin2 pin5, trocar divC1 divC2'],
  'corrigir ainda nao investido': [branca(25, 9, ate(6), [], 'branca'), 'por divL eBase, lenco lider, tirar pin4'],
  'corrigir tudo emprestado': [caqui(10, [1], [], null, false), 'por batismo batismo, por bar1 barretas, trocar globoC globoLMA, inverter clube campo'],
  'corrigir so a segunda avancada': [caqui(11, [1, 2], [2]), 'por divC2 eBase, por bar1 barretas, trocar nomeC nomeB, inverter pin1 pin2'],
  'corrigir caiu na mudanca': [comCargo(caqui(12, ate(3), ate(3), 'caqui')), 'tirar divC3, tirar exc, tirar cargoC, inverter d1 campo'],
  'corrigir otimismo demais': [caqui(12, ate(3)), 'por exc barTopo, por divC3 eBase, inverter batismo pin1, tirar nomeC'],
  'corrigir avancadas do meio': [caqui(13, ate(4), [2, 3], 'caqui'), 'por divC3 eBase, mudar exc barretas, trocar pin4 pin5, inverter clube globoC'],
  'corrigir pioneiro pela metade': [comCargo(caqui(14, ate(5), [1, 2, 3, 5], 'caqui')), 'trocar divC3 divC5, por bar4 barretas, inverter pin4 pin5, trocar cargoC cargo'],
  'corrigir falta o batismo': [comCargo(caqui(15, ate(6), ate(6), 'caqui', false)), 'por batismo batismo, trocar divC6 divL, trocar cargoC cargo, tirar pin5'],
  'corrigir inicio e fim': [caqui(15, [1, 2, 6], [1, 6]), 'por exc barTopo, trocar divC1 divC6, por bar2 barretas, inverter d1 clube'],
  'corrigir um sim um nao': [caqui(13, [2, 4], [2, 4]), 'por divC4 eBase, por exc barTopo, por pin3 classes, tirar bar2'],
  'corrigir faltou uma avancada': [branca(16, 0, ate(6), ate(5), 'caqui'), 'trocar divB5 divB6, por bar6 barretas, por tempo dBase, tirar exc'],
  'corrigir promocao imaginaria': [branca(17, 1, []), 'mudar cargo eBase, por pinL lideres, lenco lider, inverter d1 campo'],
  'corrigir buraco na divisa': [branca(18, 2, [1, 2, 3], [1, 3]), 'trocar divB1 divB3, por bar2 barretas, tirar tempo, trocar nomeB nomeC'],
  'corrigir quase lider': [branca(19, 3, ate(6), ate(6), 'caqui'), 'lenco lider, trocar divB6 divL, por pinL lideres, inverter tempo globoB'],
  'corrigir gaveta misturada': [branca(20, 4, [1, 2, 3], [1, 2, 3], 'caqui', 0, false), 'por batismo batismo, inverter pin1 pin3, trocar divB3 divC3, tirar exc'],
  'corrigir cinco e cinco': [branca(21, 5, ate(5), [], 'branca'), 'por pin6 classes, por divB5 eBase, mudar exc barretas, inverter clube campo'],
  'corrigir contou com o sim': [branca(22, 5, [1, 2], [1]), 'por exc barTopo, por bar2 barretas, trocar divB1 divB2, lenco lider'],
  'corrigir lider de uma avancada': [branca(19, 3, ate(6), [1], null, 1), 'trocar divB1 divL, lenco desbravador, inverter pinL batismo, por exc barTopo'],
  'corrigir calma lider': [branca(20, 2, ate(6), ate(6), 'caqui', 1), 'trocar divL divB6, trocar globoB globoLM, por pinLM lideres, tirar tempo'],
  'corrigir avancadas soltas': [branca(24, 8, ate(6), [2, 3], null, 1), 'por divB3 eBase, por bar1 barretas, tirar pinL, lenco nenhum'],
  'corrigir ate a quarta': [branca(23, 7, ate(6), ate(4), 'branca', 1), 'trocar divB4 divL, por bar5 barretas, tirar exc, inverter pin5 pin6'],
  'corrigir de volta ao clube': [branca(26, 3, [3, 4], [3, 4], 'caqui'), 'por divB4 eBase, tirar tempo, inverter bar3 bar4, inverter nomeB cargo'],
  'corrigir chegou agora': [caqui(11, [2], [2], null, false), 'por divC2 eBase, por pin1 classes, por batismo batismo, trocar globoC globoB'],
  'corrigir dez anos sem classe': [branca(30, 10, []), 'por pin1 classes, por exc barTopo, por divB1 eBase, lenco lider'],
  'corrigir master de verdade': [branca(22, 4, ate(6), ate(6), 'caqui', 2), 'trocar globoLM globoB, tirar pinLM, lenco desbravador, inverter clube cargo'],
  'corrigir dois saltos': [comCargo(caqui(14, [3, 5], [3, 5])), 'por exc barTopo, por divC5 eBase, inverter pin3 pin5, trocar cargoC cargo'],
  'corrigir so a quarta avancada': [branca(18, 2, ate(4), [4]), 'por divB4 eBase, por bar3 barretas, inverter batismo pin4, inverter tempo cargo'],
  'corrigir arrumou no escuro': [caqui(11, [1, 2], [1, 2], 'caqui', false), 'por batismo batismo, trocar nomeC nomeB, trocar divC2 divB2, tirar exc, inverter pin1 pin2'],
  'corrigir pulou mas colocou': [caqui(12, [1, 3], [1, 3]), 'por pin2 classes, por bar2 barretas, trocar divC1 divC3, por exc barTopo, inverter clube d1'],
  'corrigir so a primeira': [caqui(13, ate(4), [1]), 'inverter pin1 pin4, inverter pin2 pin3, trocar divC1 divC4, por bar2 barretas, por cargoC unidade'],
  'corrigir vento no varal': [comCargo(caqui(14, ate(5), ate(5), 'caqui')), 'tirar pin1, tirar bar5, tirar exc, tirar cargoC, inverter campo globoC'],
  'corrigir metade das avancadas': [comCargo(caqui(15, ate(6), [1, 2, 3], 'caqui')), 'trocar divC3 divC6, por bar4 barretas, mudar exc barretas, inverter batismo pin1, mudar cargoC dCargo'],
  'corrigir de dois em dois': [caqui(15, [2, 4, 6], [2, 4, 6], null, false), 'por batismo batismo, por divC6 eBase, por pin1 classes, inverter bar2 bar6, por exc barTopo'],
  'corrigir so trocou a camisa': [branca(16, 0, [1, 2], [1, 2], 'caqui'), 'trocar nomeB nomeC, trocar globoB globoC, trocar divB2 divC2, tirar cargo, por cargoC unidade'],
  'corrigir terceira em falta': [branca(19, 3, ate(5), [1, 2, 4], 'caqui'), 'trocar divB2 divB4, por bar3 barretas, tirar bar1, lenco nenhum, inverter tempo d1'],
  'corrigir guia e mais nada': [branca(21, 5, [6], [6], 'branca'), 'por divB6 eBase, mudar exc barretas, por pin5 classes, inverter batismo pin6, lenco lider'],
  'corrigir por uma avancada': [branca(20, 4, ate(6), ate(5), null, 1), 'trocar divB5 divL, por bar6 barretas, lenco desbravador, tirar tempo, por exc barTopo'],
  'corrigir tudo fora do lugar': [branca(23, 7, ate(6), ate(6), 'branca', 1), 'inverter clube cargo, inverter d1 campo, inverter tempo globoB, inverter pin1 pinL, inverter exc bar1'],
  'corrigir master em cima da hora': [branca(24, 8, ate(6), ate(6), 'branca', 2), 'trocar globoLM globoB, trocar divL divB6, inverter pinL pinLM, tirar exc, inverter pin2 pin5'],
  'corrigir um nivel abaixo': [branca(29, 13, ate(6), ate(6), 'branca', 3), 'trocar globoLMA globoLM, tirar pinLMA, inverter bar1 bar6, lenco desbravador, tirar tempo'],
  'corrigir nada disso ainda': [branca(18, 2, [], [], null, 0, false), 'por batismo batismo, por pin1 classes, por exc barTopo, inverter tempo cargo, trocar globoB globoLM'],
  'corrigir onze anos de servico': [branca(27, 11, [1, 2, 3], [1, 2], 'branca'), 'trocar divB2 divB3, por bar3 barretas, tirar exc, lenco lider, inverter nomeB cargo'],
  'corrigir uniforme guardado': [branca(20, 1, ate(4), ate(4), 'caqui'), 'por tempo dBase, trocar divB4 divC4, tirar pin4, inverter exc bar4, por cargoC unidade'],
  'corrigir mala molhada': [comCargo(caqui(13, ate(4), ate(3), 'caqui')), 'trocar divC3 divC4, por bar4 barretas, inverter pin1 pin2, inverter clube campo, mudar cargoC dCargo, mudar exc barretas'],
  'corrigir seis anos seis erros': [comCargo(caqui(15, ate(6), ate(6), 'caqui')), 'inverter pin1 pin6, inverter bar2 bar5, trocar divC6 divC5, trocar globoC globoLM, tirar exc, inverter cargoC nomeC'],
  'corrigir aos 12 fora do clube': [comCargo(caqui(14, [1, 2, 4, 5], [1, 2, 4, 5], 'caqui')), 'por pin3 classes, por bar3 barretas, trocar divC2 divC5, inverter d1 globoC, tirar nomeC, mudar exc nome'],
  'corrigir montou com sobras': [branca(17, 1, [1, 2, 3], [2], null, 0, false), 'por batismo batismo, por divB2 eBase, por tempo dBase, trocar nomeB nomeC, trocar bar2 bar1, tirar cargo'],
  'corrigir sem investidura': [branca(22, 6, ate(6), ate(6)), 'lenco lider, por pinL lideres, trocar divB6 divL, por exc barTopo, inverter pin3 pin4, inverter tempo campo'],
  'corrigir lider na correria': [branca(19, 3, ate(6), [1, 2, 3, 6], 'caqui', 1), 'trocar divB3 divL, por bar4 barretas, lenco desbravador, inverter pinL pin6, inverter clube d1, tirar exc'],
  'corrigir nenhuma avancada': [branca(25, 8, ate(6), [], 'branca', 1), 'por divL eBase, por bar1 barretas, mudar exc barretas, lenco nenhum, tirar tempo, inverter pin2 pin5'],
  'corrigir master sem exagero': [branca(26, 10, ate(6), ate(6), null, 2), 'por exc barTopo, por pinLMA lideres, trocar globoLM globoLMA, trocar divL divB6, lenco desbravador, inverter bar3 bar6'],
  'corrigir quinze anos servindo': [branca(31, 15, ate(6), ate(6), 'branca', 3), 'inverter pinL pinLMA, trocar globoLMA globoB, trocar divL divB6, tirar exc, inverter cargo tempo, inverter pin4 pin5'],
  'corrigir a ultima inspecao': [branca(28, 12, ate(6), ate(6), 'branca', 3), 'lenco nenhum, inverter clube campo, inverter d1 globoLMA, inverter batismo pinL, inverter exc bar6, trocar nomeB nomeC'],
}).map(([id, [f, erros]]) => estragar(montar(id, f), erros)).sort((a, b) => a.erros - b.erros || a.itens - b.itens);

for (const [grupo, lista] of [['Tarefa', BASICAS], ['Desafio', DESAFIOS], ['Correção', CORRECOES]]) lista.forEach((t, i) => Object.assign(t, { grupo, n: i + 1, de: lista.length }));
export const TAREFAS = [...BASICAS, ...DESAFIOS, ...CORRECOES];

// Uniformes do tutorial; os textos e os passos ficam em js/tutorial.js.
const licao = (n, t, erros) => ({ ...estragar(t, erros), erros: 0, grupo: 'Tutorial', n, de: 2 });
const capita = montar('tutorial caqui', comCargo(caqui(11, [1, 2], [1, 2], 'caqui')));
export const LICAO_CAQUI = licao(1, capita, [...Object.values(capita.certo).flat().map((id) => `tirar ${id}`), 'por tempo dBase'].join(', '));
export const LICAO_BRANCA = licao(2, montar('tutorial branca', branca(22, 6, ate(6), ate(6), 'branca', 1)),
  'lenco nenhum, tirar cargo, tirar tempo, tirar pinL, tirar divL, inverter bar2 bar3, tirar exc');
