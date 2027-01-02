// Regras do jogo, sem tela: encaixe, inspeção e pontuação.
import { ITENS, LUGARES } from './gabarito.js';

const GAP_BARRETA = 101.35, PASSO_PIN = 47.4;

// Posição (centro) de cada item dentro de um lugar. Listas se reorganizam conforme a quantidade.
export function posicoes(lugar, ids) {
  const L = LUGARES[lugar];
  if (lugar === 'barretas') return ids.map((_, i) => {
    const fileira = Math.floor(i / 3), n = Math.min(3, ids.length - fileira * 3);
    return { x: (n === 2 || (n === 1 && !fileira) ? 1373 : 1375.7) + (i % 3 - (n - 1) / 2) * GAP_BARRETA, y: 274.4 - 36.4 * fileira };
  });
  if (lugar === 'classes') return ids.map((_, i) => ({ x: 1256 + PASSO_PIN * i, y: 396.3 }));
  if (lugar === 'lideres') return ids.map((_, i) => ({ x: (ids.length === 2 ? 1369.7 : 1373) + (i - (ids.length - 1) / 2) * 72, y: 341.8 }));
  return ids.map((id) => ({ x: L.x, y: L.base ? L.base - ITENS[id].h / 2 : L.y }));
}

const distancia = (L, x, y) => Math.hypot(Math.max(0, Math.abs(x - L.x) - L.w / 2), Math.max(0, Math.abs(y - L.y) - L.h / 2));

// Lugar mais próximo que aceita o tipo do item. Não diz se é o certo.
export function lugarPerto(id, x, y, alcance = 90) {
  let melhor = null, d0 = alcance;
  for (const [nome, L] of Object.entries(LUGARES)) {
    if (!L.aceita.includes(ITENS[id].tipo)) continue;
    const d = distancia(L, x, y) + Math.hypot(x - L.x, y - L.y) / 1000;
    if (d < d0) { d0 = d; melhor = nome; }
  }
  return melhor;
}

export const vazio = () => Object.fromEntries(Object.keys(LUGARES).map((l) => [l, []]));

export function retirar(postos, id) {
  for (const l in postos) postos[l] = postos[l].filter((i) => i !== id);
}

// Coloca o item; em lugar único, quem estava lá volta para a bandeja. Devolve false se a fileira está cheia.
export function colocar(postos, id, lugar, x, y) {
  const antes = Object.keys(postos).find((l) => postos[l].includes(id));
  const lista = postos[lugar].filter((i) => i !== id), limite = LUGARES[lugar].lista;
  if (!limite) { retirar(postos, id); postos[lugar] = [id]; return true; }
  if (lista.length >= limite && antes !== lugar) return false;
  let onde = lista.length;
  if (x !== undefined) {
    let d0 = Infinity;
    for (let i = 0; i <= lista.length; i++) {
      const teste = [...lista.slice(0, i), id, ...lista.slice(i)], p = posicoes(lugar, teste)[i], d = Math.hypot(p.x - x, (p.y - y) * 2);
      if (d < d0) { d0 = d; onde = i; }
    }
  }
  retirar(postos, id);
  postos[lugar] = [...lista.slice(0, onde), id, ...lista.slice(onde)];
  return true;
}

const REGRA = {
  dTopo: 'A tarja do clube fica no topo da manga direita.',
  dCargo: 'A tarja de cargo fica na manga direita, logo acima do D1.',
  dMeio: 'O emblema D1 fica no meio da manga direita.',
  dBase: 'A estrela de tempo de serviço fica abaixo do D1.',
  eTopo: 'O emblema do campo fica no topo da manga esquerda.',
  eMeio: 'O globo fica na manga esquerda, abaixo do emblema do campo.',
  eBase: 'A divisa fica na parte de baixo da manga esquerda.',
  nome: 'A tarja de nome fica acima do bolso direito.',
  unidade: 'A tarja de cargo na unidade fica acima do nome.',
  batismo: 'O pin de batismo fica na aba do bolso direito.',
  barTopo: 'A barreta de excelência fica sozinha, acima das outras.',
  barretas: 'As barretas de classe avançada ficam acima do bolso esquerdo.',
  lideres: 'Os pins de liderança ficam na fileira de cima do bolso esquerdo.',
  classes: 'Os pins de classe ficam na fileira de baixo do bolso esquerdo.',
};

function porqueSobra(id, tarefa) {
  if ((id === 'nomeB' || /^divB/.test(id) || id === 'globoB') && !tarefa.branca) return 'É da camisa branca, e esta é a caqui.';
  if ((id === 'nomeC' || /^divC/.test(id) || id === 'globoC') && tarefa.branca) return 'É da camisa caqui, e esta é a branca.';
  if (id === 'divL') return 'A divisa de Líder é do Líder investido que tem as seis avançadas.';
  if (/^div/.test(id)) return 'A divisa vai só até onde as avançadas seguem sem falha, a partir de Amigo da Natureza.';
  if (/^globo/.test(id)) return 'O globo acompanha o nível de liderança.';
  if (/^pinL/.test(id)) return 'O pin de liderança é só de quem já foi investido naquele nível.';
  if (id === 'exc') return tarefa.branca ? 'Na camisa branca, a excelência vem depois de 5 anos seguidos de serviço com avaliação positiva da igreja.' : 'Na camisa caqui, a excelência pede duas classes seguidas, com regular e avançada, em dois anos seguidos.';
  if (id === 'tempo') return tarefa.branca ? 'A estrela é para quem tem 2 anos ou mais de camisa branca.' : 'Na camisa caqui não se usa tempo de serviço.';
  if (id === 'cargo') return 'É da camisa branca. Na caqui, quem tem cargo na unidade usa a tarja com o emblema, acima do nome.';
  if (id === 'cargoC') return tarefa.branca ? 'É da camisa caqui. Na branca, a tarja de cargo fica na manga direita.' : 'Esta pessoa não foi designada para um cargo na unidade.';
  if (id === 'batismo') return 'Quem ainda não foi batizado não usa este pin.';
  if (/^bar/.test(id)) return 'Esta classe avançada não foi concluída.';
  if (/^pin/.test(id)) return 'Esta classe regular não foi concluída.';
  return 'A tarefa não pede este item.';
}

export function inspecionar(tarefa, postos, lenco) {
  const erros = [], faltam = [], lugarCerto = {};
  for (const [l, ids] of Object.entries(tarefa.certo)) ids.forEach((id) => { lugarCerto[id] = l; });
  const usados = new Set(Object.values(postos).flat());
  for (const [l, ids] of Object.entries(postos)) for (const id of ids) {
    if (!lugarCerto[id]) erros.push({ id, texto: porqueSobra(id, tarefa) });
    else if (lugarCerto[id] !== l) erros.push({ id, texto: REGRA[lugarCerto[id]] });
  }
  for (const l of ['barretas', 'classes', 'lideres']) {
    const certos = (tarefa.certo[l] || []).filter((id) => postos[l].includes(id)), atuais = postos[l].filter((id) => lugarCerto[id] === l);
    atuais.forEach((id, i) => { if (id !== certos[i]) erros.push({ id, texto: 'Fora de ordem: começa em Amigo, da esquerda para a direita.', ordem: true }); });
    if (l === 'lideres') erros.filter((e) => e.ordem && /^pinL/.test(e.id)).forEach((e) => { e.texto = 'Fora de ordem: Líder, Máster e Máster Avançado.'; });
  }
  for (const id in lugarCerto) if (!usados.has(id)) faltam.push({ id, regiao: LUGARES[lugarCerto[id]].regiao });
  const erroLenco = tarefa.lenco && lenco !== tarefa.lenco ? (lenco ? 'Este não é o lenço de quem está na tarefa.' : 'Escolha um dos dois lenços.') : null;
  return { ok: !erros.length && !faltam.length && !erroLenco, erros, faltam, erroLenco };
}

// Na correção contam os erros a achar, não os itens que já vieram no uniforme.
export const meta = (tarefa) => tarefa.erros ? 20 + 12 * tarefa.erros + tarefa.itens : 15 + 6 * tarefa.itens;
export function pontuar(tarefa, falhas, segundos) {
  const base = tarefa.erros ? tarefa.erros * 300 : tarefa.itens * 100, primeira = falhas ? 0 : 500, tempo = Math.max(0, meta(tarefa) - Math.floor(segundos)) * 10;
  const desconto = Math.min(base / 2, falhas * 100);
  return { base, primeira, tempo, desconto, total: base + primeira + tempo - desconto, estrelas: 1 + !falhas + (segundos <= meta(tarefa)) };
}

// Lê conteudo/tarefas.txt: blocos [nome da tela], com "título:" e "texto:" (o texto pode ter várias linhas).
export function lerTarefas(txt) {
  const r = {}; let t = null, campo = null;
  for (const linha of txt.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (/^\s*#/.test(linha)) continue;
    const bloco = linha.match(/^\s*\[(.+?)\]\s*$/), c = linha.match(/^\s*(t[ií]tulo|texto)\s*:\s*(.*)$/i);
    if (bloco) { t = r[bloco[1].trim().replace(/\s+/g, ' ')] = { titulo: '', texto: '' }; campo = null; }
    else if (t && c) { campo = /^t[ií]/i.test(c[1]) ? 'titulo' : 'texto'; t[campo] = c[2].trim(); }
    else if (t && campo && linha.trim()) t[campo] += ' ' + linha.trim();
  }
  return r;
}

// Junta o progresso de dois aparelhos: fica o melhor de cada tarefa e a partida mais recente.
export function juntar(a, b) {
  const maior = (x = {}, y = {}) => { const r = { ...x }; for (const k in y) if (Number.isFinite(y[k])) r[k] = Math.max(r[k] || 0, y[k]); return r; };
  const novo = (b.mod || 0) > (a.mod || 0) ? b : a;
  return { estrelas: maior(a.estrelas, b.estrelas), pontos: maior(a.pontos, b.pontos), tutorial: !!(a.tutorial || b.tutorial), partida: novo.partida || null, mod: Math.max(a.mod || 0, b.mod || 0) };
}
// Reabre uma partida guardada, aceitando só itens e lugares que existem.
export function reabrir(guardados) {
  const postos = vazio();
  for (const l in postos) for (const id of Array.isArray(guardados?.[l]) ? guardados[l] : []) if (Object.hasOwn(ITENS, id) && LUGARES[l].aceita.includes(ITENS[id].tipo)) colocar(postos, id, l);
  return postos;
}
