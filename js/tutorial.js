// As duas lições do tutorial. Cada passo diz o que fazer e por quê.
// pecas: [item, lugar] a colocar; sozinho: sem a mão, o jogador escolhe; tirar: peça que volta para a bandeja;
// lenco, ordem, prancheta e inspecao: o que precisa acontecer; sem nada disso, o passo é só leitura.
import { LICAO_CAQUI, LICAO_BRANCA } from './gabarito.js';

export const LICOES = [
  { tarefa: LICAO_CAQUI, titulo: 'Capitã da unidade',
    texto: 'Desbravadora de 11 anos, batizada. Fez Amigo aos 10 e Companheiro aos 11, cada uma com a avançada no mesmo ano. É a capitã da unidade.',
    passos: [
      { titulo: 'Leia a tarefa', texto: 'Toda partida começa na prancheta. Idade, batismo, classes e cargo: cada detalhe decide uma peça. Leia com calma e toque em Começar.', prancheta: true },
      { titulo: 'A camisa e a bandeja', texto: 'A camisa caqui é de quem tem de 10 a 15 anos. A bandeja traz peças de todos os uniformes, e sobram muitas de propósito: escolher faz parte do jogo.' },
      { titulo: 'Emblema D1', texto: 'Esta manga aparece à esquerda na tela, mas é a direita de quem veste. O D1 fica no meio dela. Arraste como a mão mostra.', pecas: [['d1', 'dMeio']] },
      { titulo: 'Tarja do clube', texto: 'O nome do clube vai no topo da mesma manga. Se preferir, toque na peça e depois no lugar, sem arrastar.', pecas: [['clube', 'dTopo']] },
      { titulo: 'Emblema do campo', texto: 'Vai no topo da outra manga. D1, tarja do clube e emblema do campo entram em todos os uniformes.', pecas: [['campo', 'eTopo']] },
      { titulo: 'Agora é com você: o globo', texto: 'Ele fica abaixo do emblema do campo. Há quatro na bandeja: um da caqui, um da branca, um de Máster e um de Máster Avançado. Qual combina com esta camisa?', pecas: [['globoC', 'eMeio']], sozinho: true },
      { titulo: 'Tarja de nome', texto: 'Fica logo acima do bolso direito. Há uma para cada camisa, e a cor do fundo mostra qual é qual. Escolha a certa.', pecas: [['nomeC', 'nome']], sozinho: true },
      { titulo: 'Cargo na unidade', texto: 'Ela é a capitã da unidade, então usa a tarja com o emblema, acima do nome. Só usa quem foi designado. A outra tarja de cargo é da camisa branca.', pecas: [['cargoC', 'unidade']] },
      { titulo: 'Pin de batismo', texto: 'A tarefa diz que ela é batizada. O pin vai na aba do bolso direito. Quem não é batizado fica sem ele.', pecas: [['batismo', 'batismo']] },
      { titulo: 'Pins de classe', texto: 'Cada classe regular dá um pin. Ela fez Amigo e Companheiro. Eles vão na fileira de baixo da aba do bolso esquerdo, em ordem, a partir de Amigo.', pecas: [['pin1', 'classes'], ['pin2', 'classes']] },
      { titulo: 'Barretas', texto: 'Cada classe avançada dá uma barreta, acima do bolso esquerdo. A cor é a mesma do pin da classe. Ela terminou as avançadas de Amigo e de Companheiro. Coloque as duas.', pecas: [['bar1', 'barretas'], ['bar2', 'barretas']], sozinho: true },
      { titulo: 'Divisa', texto: 'Conta as avançadas seguidas, a partir de Amigo da Natureza. Ela tem duas. Ache a divisa caqui de duas faixas e ponha na base da manga esquerda.', pecas: [['divC2', 'eBase']], sozinho: true },
      { titulo: 'Sobrou uma peça', texto: 'Esta estrela é de tempo de serviço e só vale na camisa branca. Para tirar uma peça do uniforme, arraste até a bandeja.', tirar: 'tempo' },
      { titulo: 'Chame a inspeção', texto: 'Parece pronto, mas será que está? Toque em Inspeção e leia o que ela responde.', inspecao: true },
      { titulo: 'Faltou a excelência', texto: 'Foram duas classes seguidas, com regular e avançada, em dois anos seguidos. Isso dá a barreta de excelência, que fica sozinha, acima das outras.', pecas: [['exc', 'barTopo']], sozinho: true },
      { titulo: 'Agora sim', texto: 'O uniforme está completo. Chame a inspeção de novo.', inspecao: true },
    ] },
  { tarefa: LICAO_BRANCA, titulo: 'Líder quase pronto',
    texto: 'Líder investido de 22 anos, batizado, que usa a camisa branca há 6 anos seguidos. Tem todas as classes regulares e avançadas. A igreja avaliou bem o serviço dele.',
    passos: [
      { titulo: 'Outra camisa', texto: 'Este uniforme já chega montado, com falhas. Leia a tarefa, compare com a camisa e toque em Começar.', prancheta: true },
      { titulo: 'Qual é o lenço?', texto: 'Na camisa branca há dois lenços. O de borda vermelha é só de Líder investido. Toque no lenço certo. Para trocar, toque nele de novo.', lenco: true },
      { titulo: 'Cargo na camisa branca', texto: 'A camisa branca é de quem tem 16 anos ou mais e sempre leva cargo. A tarja de borda amarela fica na manga direita, entre a tarja do clube e o D1.', pecas: [['cargo', 'dCargo']] },
      { titulo: 'Tempo de serviço', texto: 'Com 2 anos ou mais de camisa branca, a pessoa usa a estrela, abaixo do D1. Ele tem 6 anos. Coloque a estrela.', pecas: [['tempo', 'dBase']], sozinho: true },
      { titulo: 'Pin de liderança', texto: 'A fileira de cima do bolso esquerdo é dos pins de Líder, Máster e Máster Avançado. Ele ainda é só Líder. Qual pin ele usa?', pecas: [['pinL', 'lideres']], sozinho: true },
      { titulo: 'Divisa de Líder', texto: 'Líder com as seis avançadas usa a divisa da estrela. Se faltasse uma avançada, a divisa dele seria a das avançadas seguidas.', pecas: [['divL', 'eBase']], sozinho: true },
      { titulo: 'Fora de ordem', texto: 'A ordem das barretas começa em Amigo, da esquerda para a direita. Depois da terceira, sobe uma fileira. Duas estão trocadas: arraste uma para o lugar certo.', ordem: 'barretas' },
      { titulo: 'Descubra a última', texto: 'Ainda falta uma peça. Releia a tarefa no botão Tarefa. O que recebe quem serve há 5 anos ou mais, com avaliação positiva da igreja?', pecas: [['exc', 'barTopo']], sozinho: true },
      { titulo: 'Inspeção final', texto: 'Nas partidas, acertar na primeira inspeção vale uma estrela. Confira tudo e chame a inspeção.', inspecao: true },
    ] },
];
