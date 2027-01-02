import { ITENS, LUGARES, LENCOS, TAREFAS, LARGURA, ALTURA } from './gabarito.js';
import { LICOES } from './tutorial.js';
import { posicoes, lugarPerto, vazio, retirar, colocar, inspecionar, pontuar, meta, lerTarefas, juntar, reabrir } from './motor.js';
import { tocar, ajustar, liberar, TRILHAS } from './som.js';
import * as Nuvem from './nuvem.js';

const $ = (s) => document.querySelector(s), corpo = document.body;
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };

// ---------- progresso guardado no aparelho
const CHAVE = 'zerarud-v1';
let salvo = { estrelas: {}, pontos: {}, tutorial: false, partida: null, mod: 0, mudo: false, musica: 5, efeitos: 5, trilha: 0, lado: 'e', nuvem: 0 };
try { salvo = { ...salvo, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch { /* primeira vez */ }
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(salvo)); } catch { /* sem espaço */ } };
const avancou = (ms) => { salvo.mod = Date.now(); guardar(); Nuvem.agendar(ms); }; // mudou o progresso, não só um ajuste
const liberada = (i) => TAREFAS[i].n === 1 || salvo.partida?.id === TAREFAS[i].id || !!salvo.estrelas[TAREFAS[i].id] || !!salvo.estrelas[TAREFAS[i - 1].id];

// ---------- movimento: tudo entra e sai deslizando, com um pan amortecido
const AMORTECE = 'cubic-bezier(.16,1,.3,1)', calmo = matchMedia('(prefers-reduced-motion:reduce)');
function entrar(alvo, de, atraso = 0, ms = 800, some = true) {
  const e = typeof alvo === 'string' ? $(alvo) : alvo; e.classList.remove('saindo');
  e.getAnimations().forEach((a) => a.id === 'pan' && a.cancel());
  if (!calmo.matches) e.animate([{ translate: de, ...(some && { opacity: 0 }) }, { translate: '0 0', ...(some && { opacity: 1 }) }], { id: 'pan', duration: ms, delay: atraso, easing: AMORTECE, fill: 'backwards' });
}
function sair(alvo, para, ms = 600) { // já está "hidden" para o jogo; só continua na tela até terminar de deslizar
  const e = $(alvo); if (calmo.matches) return;
  e.getAnimations().forEach((a) => a.id === 'pan' && a.cancel()); e.classList.add('saindo');
  const a = e.animate([{ translate: '0 0', opacity: 1 }, { translate: para, opacity: para === '0 0' ? 0 : 1 }], { id: 'pan', duration: ms, easing: AMORTECE });
  a.onfinish = () => e.classList.remove('saindo');
}

// ---------- trama do tecido: corpo da camisa e cada peça costurada por cima, com o fio em outro sentido
{
  const X = 1500, manga = (x) => `M${x - 156.1 + X} 1180V236.4a137.7 137.7 0 0 1 137.7-137.7h36.8a137.7 137.7 0 0 1 137.7 137.7V1180z`;
  const caixa = (x, y0, y1, m) => `M${x - m + X} ${y0}h${2 * m}V${y1}h${-2 * m}z`;
  const bolso = (x) => `M${x - 178.4 + X} 304.4h356.8v339.2l-39.8 39.8h-277.2l-39.8-39.8z`;
  const pecas = [[manga(284.4), 11], [manga(1735.6), -11]];
  for (const x of [647.2, 1372.8]) pecas.push([`${bolso(x)}${caixa(x, 304.4, 435.8, 178.4)}${caixa(x, 435.8, 676, 51)}`, 0, 'evenodd'], [caixa(x, 435.8, 676, 51), 4], [caixa(x, 304.4, 435.8, 178.4), 90]);
  pecas.push([`M0 0H5020V1180H0z${manga(284.4)}${manga(1735.6)}${bolso(647.2)}${bolso(1372.8)}`, 0, 'evenodd']);
  for (const [p, fio, regra = 'nonzero'] of pecas) { const i = document.createElement('i'); i.style.clipPath = `path(${regra},"${p}")`; i.style.setProperty('--fio', fio + 'deg'); $('#sarja').append(i); }
}

// ---------- palco
let escala = 1, compacto = false, ox = 0;
const palco = $('#palco'), itensEl = $('#itens'), lugaresEl = $('#lugares');
function medir() {
  const w = innerWidth, h = innerHeight;
  escala = Math.min(w / LARGURA, h / ALTURA); compacto = escala < .45;
  ox = (w - LARGURA * escala) / 2;
  palco.style.transform = `translate(${ox}px,0) scale(${escala})`;
  palco.classList.toggle('compacto', compacto);
  palco.style.setProperty('--escala', escala); // a trama do tecido fica do mesmo tamanho em qualquer tela
  document.documentElement.style.setProperty('--col', `${Math.max(56, Math.min(116, ox + 128 * escala - 12))}px`);
  if (jogo) desenhar();
}
const noPalco = (e) => ({ x: (e.clientX - ox) / escala, y: e.clientY / escala });

// ---------- estado da partida
let jogo = null, textos = {}, marcado = null, arrasto = null;
const pecas = {}, areas = {}, lencoEl = {};
for (const it of Object.values(ITENS)) {
  const b = pecas[it.id] = el('button', { className: 'item', ariaLabel: it.nome }, el('img', { src: it.img, alt: '', draggable: false }));
  b.style.width = it.w + 'px'; b.style.height = it.h + 'px'; b.dataset.id = it.id; itensEl.append(b);
  b.addEventListener('click', (e) => { if (!e.detail) marcar(marcado === it.id ? null : it.id); }); // teclado
}
for (const [id, L] of Object.entries(LUGARES)) {
  const b = areas[id] = el('button', { className: 'lugar', ariaLabel: `Colocar: ${L.nome}`, tabIndex: -1 });
  Object.assign(b.style, { left: L.x - L.w / 2 - 6 + 'px', top: L.y - L.h / 2 - 6 + 'px', width: L.w + 12 + 'px', height: L.h + 12 + 'px' });
  b.addEventListener('click', (e) => { if (!e.detail && marcado) por(marcado, id); });
  lugaresEl.append(b);
}
for (const id of ['lider', 'desbravador']) {
  lencoEl[id] = el('div', { className: 'lenco' }, el('img', { src: LENCOS[id].img, alt: LENCOS[id].nome, draggable: false }));
  $('#lencos').append(lencoEl[id]);
}
const naBandeja = (id) => !Object.values(jogo.postos).some((l) => l.includes(id));
const visivel = (id) => !jogo.tarefa.bandeja || jogo.tarefa.bandeja.includes(id);
function casa(id) { const it = ITENS[id]; return compacto ? { x: it.c[0], y: it.c[1], k: it.c[2] } : { x: it.b[0], y: it.b[1], k: 1 }; }
const mover = (id, x, y, k) => { pecas[id].style.transform = `translate(${x}px,${y}px) scale(${k})`; jogo.onde[id] = { x, y, k }; };

function desenhar() {
  for (const id in ITENS) {
    pecas[id].hidden = !visivel(id);
    if (arrasto?.id !== id && naBandeja(id)) { const c = casa(id); mover(id, c.x, c.y, c.k); }
  }
  for (const [l, ids] of Object.entries(jogo.postos)) posicoes(l, ids).forEach((p, i) => {
    const it = ITENS[ids[i]]; if (arrasto?.id !== it.id) mover(it.id, p.x - it.w / 2, p.y - it.h / 2, 1);
  });
  for (const id in pecas) { pecas[id].classList.toggle('marcado', marcado === id); pecas[id].classList.toggle('errado', jogo.errados.has(id)); }
  const branca = jogo.tarefa.branca;
  for (const id in lencoEl) {
    const L = LENCOS[id], fora = branca ? jogo.lenco && jogo.lenco !== id : id !== 'desbravador';
    lencoEl[id].classList.toggle('fora', !!fora);
    lencoEl[id].style.transform = `translate(${branca && !jogo.lenco ? L.solto : L.x}px,${L.y}px)`;
  }
}
function mostrarLugares(id, alvo) {
  for (const l in areas) {
    const vale = !!id && LUGARES[l].aceita.includes(ITENS[id].tipo);
    areas[l].classList.toggle('vale', vale); areas[l].classList.toggle('alvo', l === alvo); areas[l].tabIndex = vale ? 0 : -1;
  }
}
let avisoT;
function avisar(t, ms = 2200) { clearTimeout(avisoT); if (t && !$('#aviso').textContent) entrar('#aviso', '0 -40px', 0, 500); $('#aviso').textContent = t; if (ms) avisoT = setTimeout(() => { $('#aviso').textContent = ''; }, ms); }

function marcar(id) {
  marcado = id; mostrarLugares(id); desenhar();
  if (id) { comecar(); tocar('pega'); avisar(ITENS[id].nome); }
}
function por(id, lugar, x, y) {
  marcado = null; const antes = jogo.tutorial && structuredClone(jogo.postos);
  const ok = lugar && colocar(jogo.postos, id, lugar, x, y);
  if (!ok) retirar(jogo.postos, id);
  jogo.errados.delete(id); tocar(ok ? 'encaixa' : 'volta');
  mostrarLugares(null); desenhar(); conferirPasso(id, antes); guardarPartida();
}

// ---------- pegar e arrastar
function pegar(p, toque) {
  const folga = toque && !marcado ? 24 / escala : 0; let melhor = null, d0 = Infinity;
  const ids = Object.keys(ITENS).filter(visivel);
  for (const id of ids) {
    const o = jogo.onde[id], it = ITENS[id], cx = o.x + it.w * o.k / 2, cy = o.y + it.h * o.k / 2;
    const dx = Math.max(0, Math.abs(p.x - cx) - it.w * o.k / 2), dy = Math.max(0, Math.abs(p.y - cy) - it.h * o.k / 2), d = Math.hypot(dx, dy);
    if (d <= folga && d <= d0) { d0 = d; melhor = id; } // empate: o que está na frente
  }
  return melhor;
}
palco.addEventListener('pointerdown', (e) => {
  if (!jogo || jogo.fim || arrasto || e.button) return;
  const p = noPalco(e), toque = e.pointerType !== 'mouse', id = pegar(p, toque);
  e.preventDefault();
  if (marcado && !(id && naBandeja(id))) { const l = lugarPerto(marcado, p.x, p.y); if (l) return por(marcado, l, p.x, p.y); }
  if (!id) {
    if (marcado) return marcar(null);
    if (jogo.tarefa.lenco && p.y < 700 && p.x > 830 && p.x < 1190) escolherLenco(p.x);
    return;
  }
  const o = jogo.onde[id], it = ITENS[id];
  arrasto = { id, px: e.clientX, py: e.clientY, ponteiro: e.pointerId, moveu: false, toque, dx: (p.x - o.x) / (it.w * o.k), dy: (p.y - o.y) / (it.h * o.k) };
  try { palco.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ }
});
palco.addEventListener('pointermove', (e) => {
  if (!arrasto || e.pointerId !== arrasto.ponteiro) return;
  if (!arrasto.moveu) {
    if (Math.hypot(e.clientX - arrasto.px, e.clientY - arrasto.py) < 6) return;
    arrasto.moveu = true; marcado = null; comecar(); pecas[arrasto.id].classList.add('solto'); jogo.errados.delete(arrasto.id); desenhar(); tocar('pega'); avisar(ITENS[arrasto.id].nome, 0);
  }
  const p = noPalco(e), it = ITENS[arrasto.id];
  // No toque, a peça fica acima do dedo para continuar visível.
  arrasto.c = arrasto.toque ? { x: p.x, y: p.y - it.h / 2 - 26 / escala } : { x: p.x + (.5 - arrasto.dx) * it.w, y: p.y + (.5 - arrasto.dy) * it.h };
  mover(arrasto.id, arrasto.c.x - it.w / 2, arrasto.c.y - it.h / 2, 1);
  mostrarLugares(arrasto.id, arrasto.c.y > 720 ? null : lugarPerto(arrasto.id, arrasto.c.x, arrasto.c.y));
});
function largar(e) {
  if (!arrasto || e.pointerId !== arrasto.ponteiro) return;
  const a = arrasto; arrasto = null; pecas[a.id].classList.remove('solto');
  if (!a.moveu) return e.type === 'pointerup' ? marcar(marcado === a.id ? null : a.id) : undefined;
  avisar('', 1);
  if (e.type !== 'pointerup') { mostrarLugares(null); return desenhar(); }
  por(a.id, a.c.y > 720 ? null : lugarPerto(a.id, a.c.x, a.c.y), a.c.x, a.c.y);
}
palco.addEventListener('pointerup', largar); palco.addEventListener('pointercancel', largar);
function escolherLenco(x) {
  jogo.lenco = jogo.lenco ? null : x < 1003 ? 'lider' : 'desbravador';
  tocar(jogo.lenco ? 'encaixa' : 'volta'); avisar(jogo.lenco ? LENCOS[jogo.lenco].nome : 'Toque no lenço certo'); comecar(); desenhar(); conferirPasso(); guardarPartida();
}

const relogio = (seg) => { const s = Math.floor(seg); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---------- relógio: só anda com a tarefa na tela
let ultimo = 0;
setInterval(() => {
  const agora = performance.now(), d = agora - ultimo; ultimo = agora;
  if (!jogo?.comecou || jogo.fim || jogo.tutorial || !$('#veu').hidden || document.hidden || d > 2000) return;
  jogo.tempo += d / 1000; $('#relogio').textContent = relogio(jogo.tempo);
}, 250);

// ---------- cartões
function cartao(conteudo, acoes, lado = '14% 0') {
  const troca = $('#veu').classList.contains('saindo'); // um cartão logo depois do outro: só o conteúdo desliza
  const nav = el('div', { className: 'acoes' });
  acoes.forEach(([t, f], i) => nav.append(el('button', { className: 'grande' + (i ? ' dois' : ''), textContent: t, onclick: () => { fechar(); f?.(); } })));
  $('#cartao').replaceChildren(el('div', {}, ...conteudo, nav)); $('#veu').hidden = false;
  if (troca) { entrar('#veu', '0 0', 0, 0, false); entrar($('#cartao').firstChild, lado); } else { entrar('#veu', '0 0', 0, 350); entrar('#cartao', '0 45vh'); }
  $('#cartao').scrollTop = 0; $('#cartao').focus({ preventScroll: true });
}
const fechar = () => { if ($('#veu').hidden) return; $('#veu').hidden = true; sair('#veu', '0 0', 350); };
const estrelas = (n) => { const d = el('div', { className: 'estrelas', role: 'img', ariaLabel: `${n} de 3 estrelas` }); for (let i = 0; i < 3; i++) d.append(el('i', { className: i < n ? 'tem' : '' })); return d; };
const texto = (t) => licaoDe(t) || textos[t.id] || { titulo: t.id, texto: 'Texto da tarefa não encontrado em conteudo/tarefas.txt.' };
const linha = (id, titulo, desc) => el('li', { className: id ? '' : 'so' }, id ? el('img', { src: ITENS[id]?.img || LENCOS[id].img, alt: '' }) : '', el('div', {}, el('b', { textContent: titulo }), desc));

// ---------- prancheta: a tarefa da vez, sempre à mão
const prancheta = $('#prancheta');
const GRUPOS = {
  Tarefa: { titulo: 'Tarefas', nota: 'O texto diz o que a pessoa recebeu.', proxima: 'Próxima tarefa', voce: 'Sua próxima é a', na: 'na' },
  Desafio: { titulo: 'Desafios', nota: 'O texto conta a história, e você decide pelas regras.', proxima: 'Próximo desafio', voce: 'Seu próximo é o', na: 'no' },
  'Correção': { titulo: 'Correções', nota: 'O uniforme já chega montado, mas com erros. Encontre e corrija todos.', proxima: 'Próxima correção', voce: 'Sua próxima é a', na: 'na' },
};
// Começou a mexer? Na correção, o uniforme já vem com peças, então compara com o jeito que chegou.
const mexeu = () => { const c = jogo.tarefa.inicio; return c ? jogo.lenco !== c.lenco || JSON.stringify(jogo.postos) !== JSON.stringify(c.postos) : !!(naRoupa(jogo.postos) || jogo.lenco); };
const naRoupa = (postos) => Object.values(postos).flat().length;
function abrirPrancheta(abrir) {
  if (abrir === !prancheta.inert) return;
  prancheta.inert = !abrir; $('#b-tarefa').setAttribute('aria-expanded', String(abrir)); tocar('papel');
  if (!abrir) conferirPasso();
  if (abrir) escreverPrancheta(); else if (prancheta.contains(document.activeElement)) $('#b-tarefa').focus({ preventScroll: true });
}
function escreverPrancheta() {
  const t = jogo.tarefa, x = texto(t), n = naRoupa(jogo.postos), m = mexeu();
  $('#p-meta').textContent = `${t.grupo} ${t.n} de ${t.de}, camisa ${t.branca ? 'branca' : 'caqui'}`;
  $('#p-titulo').textContent = x.titulo; $('#p-texto').textContent = x.texto;
  $('#p-conta').textContent = t.erros ? `Este uniforme chegou com ${t.erros} erros. Para tirar uma peça, arraste até a bandeja. Bônus de tempo até ${relogio(meta(t))}.` : `${n} de ${t.itens} itens no uniforme${t.lenco ? `. Lenço: ${jogo.lenco ? 'escolhido' : 'falta escolher'}` : ''}. Bônus de tempo até ${relogio(meta(t))}.`;
  if (jogo.tutorial) $('#p-conta').textContent = 'No tutorial, o relógio fica parado.';
  $('#b-comecar').textContent = jogo.comecou ? 'Recolher' : m || jogo.tempo ? 'Continuar' : 'Começar'; $('#b-refazer').hidden = !m || jogo.tutorial;
}
// A primeira peça (ou o botão) põe o relógio para andar e recolhe a prancheta.
function comecar() { if (!jogo) return; jogo.comecou = true; abrirPrancheta(false); }
function guardarPartida() {
  if (!jogo || jogo.tutorial || jogo.fim) return;
  if (!mexeu() && salvo.partida?.id !== jogo.tarefa.id && !jogo.falhas) return; // só abriu: não apaga a partida de outra tarefa
  salvo.partida = mexeu() || jogo.falhas ? { id: jogo.tarefa.id, postos: jogo.postos, lenco: jogo.lenco, tempo: Math.floor(jogo.tempo), falhas: jogo.falhas } : null; avancou();
  if (!prancheta.inert) escreverPrancheta();
}
function mudarLado(l) {
  salvo.lado = l === 'd' ? 'd' : 'e'; corpo.dataset.lado = salvo.lado;
  const b = $('#b-tarefa'); salvo.lado === 'd' ? $('#lado-d').insertBefore(b, $('#b-inspecao')) : $('#b-sair').after(b);
  situarGuia();
  document.querySelectorAll('#lados button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.lado === salvo.lado)));
}

// ---------- telas
let atual = null;
function tela(nome) {
  const antes = atual; atual = nome;
  for (const n of ['inicio', 'lista', 'ajustes']) $('#' + n).hidden = nome !== n;
  corpo.classList.toggle('em-jogo', nome === 'jogo'); palco.classList.toggle('jogando', nome === 'jogo');
  if (nome !== 'jogo') { jogo = null; marcado = null; $('#mao').hidden = true; guia.hidden = true; avisar('', 0); vestir(false); lencoEl.lider.classList.add('fora'); lencoEl.desbravador.classList.toggle('fora', nome === 'inicio'); }
  if (nome === 'lista') listar(); if (nome === 'inicio') receberJogador(); if (nome === 'ajustes') pintarAjustes();
  if (nome === 'jogo') return entrarEmJogo(antes);
  if (antes === nome) return;
  if (!antes) { entrar('#inicio h1', '0 -60vh', 100, 1100); entrar('.quadro', '0 60vh', 220, 1100); return entrar('.util', '0 40vh', 360, 1100); }
  // o início fica à esquerda, as outras telas à direita e a camisa embaixo
  entrar('#' + nome, antes === 'jogo' ? '0 -100%' : nome === 'inicio' ? '-100% 0' : '100% 0', 0, 800, false);
  if (antes !== 'jogo') sair('#' + antes, antes === 'inicio' ? '-100% 0' : '100% 0', 800);
  const partes = nome === 'lista' ? $('#grade').children : nome === 'ajustes' ? document.querySelectorAll('.blocos section') : [];
  [...partes].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).forEach((e, i) => entrar(e, '0 70px', 120 + i * 28));
}
function entrarEmJogo(antes) {
  if (antes !== 'jogo') { if (antes) sair('#' + antes, '0 -100%', 800); entrar('#lado-e', '-150% 0', 250); entrar('#lado-d', '150% 0', 250); }
  for (const p of ['#bandeja', '#feltro', '#pano', '#itens']) entrar(p, '0 520px', 60, 1100, false);
}
function vestir(branca) { corpo.classList.toggle('branco', branca); const f = `img/pecas/camisa-${branca ? 'branca' : 'caqui'}.webp`; if ($('#fundo').getAttribute('src') !== f) { $('#fundo').src = f; entrar('#fundo', '0 60px', 0, 900); } }
let ultima = null;
function listar() {
  let soma = 0;
  const secao = (h, p) => el('li', { className: 'secao' }, el('h3', { textContent: h }), el('p', { textContent: p }));
  $('#grade').replaceChildren(...TAREFAS.flatMap((t, i) => {
    const n = salvo.estrelas[t.id] || 0, x = texto(t), aberta = liberada(i); soma += n;
    const li = el('li', {}, el('button', { className: t.branca ? 'branca' : '', disabled: !aberta, onclick: () => jogar(t) },
      el('b', { textContent: `${t.n}. ${x.titulo}` }), el('small', { textContent: aberta ? `Camisa ${t.branca ? 'branca' : 'caqui'}, ${t.erros ? `${t.erros} erros` : `${t.itens} itens`}` : 'Conclua a anterior' }), aberta ? estrelas(n) : ''));
    const nivel = t.erros && t.erros !== TAREFAS[i - 1].erros ? [el('li', { className: 'secao nivel' }, el('h4', { textContent: `Com ${t.erros} erros` }))] : [];
    return t.n > 1 ? [...nivel, li] : [secao(GRUPOS[t.grupo].titulo, GRUPOS[t.grupo].nota), ...nivel, li];
  }));
  // volta à última tarefa aberta, sem precisar rolar a lista toda
  const i = TAREFAS.findIndex((t) => t.id === ultima); if (i >= 0) { const g = $('#grade'), b = g.querySelectorAll('button')[i].getBoundingClientRect(), r = g.getBoundingClientRect(); g.scrollTop += b.top - r.top - (r.height - b.height) / 2; }
  $('#total').textContent = `${soma} de ${TAREFAS.length * 3} estrelas`;
}
function jogar(tarefa, doZero) {
  arrasto = null; marcado = null; fechar(); ultima = tarefa.id;
  jogo = { tarefa, postos: vazio(), onde: {}, errados: new Set(), lenco: null, tempo: 0, falhas: 0, fim: false, tutorial: !!licaoDe(tarefa), comecou: false };
  if (tarefa.inicio) Object.assign(jogo, { postos: reabrir(tarefa.inicio.postos), lenco: tarefa.inicio.lenco });
  const p = salvo.partida;
  if (p?.id === tarefa.id && !doZero) Object.assign(jogo, { postos: reabrir(p.postos), lenco: tarefa.lenco && Object.hasOwn(LENCOS, p.lenco || '') ? p.lenco : null, tempo: Math.max(0, Number(p.tempo) || 0), falhas: Math.max(0, Number(p.falhas) || 0) });
  corpo.classList.toggle('no-tutorial', jogo.tutorial);
  vestir(tarefa.branca); tela('jogo'); mostrarLugares(null); avisar('', 0); $('#mao').hidden = true; $('#b-inspecao').classList.remove('chama');
  $('#relogio').textContent = relogio(jogo.tempo);
  // as peças já nascem no lugar e sobem junto com a bandeja
  palco.classList.add('parado'); desenhar(); void palco.offsetWidth; palco.classList.remove('parado');
  for (const id in lencoEl) if (!lencoEl[id].classList.contains('fora')) entrar(lencoEl[id], '0 -1380px', 380, 1200, false);
  { escreverPrancheta(); abrirPrancheta(true); entrar(prancheta, `${salvo.lado === 'd' ? 130 : -130}% 0`, 350, 900, false); }
}
const emAndamento = () => TAREFAS.find((t, i) => t.id === salvo.partida?.id && liberada(i));
const proxima = (grupo) => TAREFAS.find((t, i) => liberada(i) && !salvo.estrelas[t.id] && (!grupo || t.grupo === grupo)) || (grupo ? proxima() : null);

function inspecao() {
  if (!jogo || jogo.fim) return;
  marcado = null; mostrarLugares(null); comecar();
  const t = jogo.tarefa, r = inspecionar(t, jogo.postos, jogo.lenco);
  if (!r.ok) {
    jogo.falhas++; guardarPartida(); jogo.errados = new Set(r.erros.map((e) => e.id)); desenhar(); tocar('errado');
    const lis = [];
    if (r.erroLenco) lis.push(linha(jogo.lenco, 'Lenço', r.erroLenco));
    r.erros.forEach((e) => lis.push(linha(e.id, ITENS[e.id].nome, e.texto)));
    if (r.faltam.length && jogo.falhas > 1) r.faltam.forEach((f) => lis.push(linha(f.id, `Falta: ${ITENS[f.id].nome}`, `Região: ${f.regiao}`)));
    else if (r.faltam.length) {
      const reg = {}; r.faltam.forEach((f) => { reg[f.regiao] = (reg[f.regiao] || 0) + 1; });
      lis.push(linha(null, `Faltam itens: ${r.faltam.length}`, Object.entries(reg).map(([k, n]) => `${k} (${n})`).join(', ')));
    }
    return cartao([el('h2', { textContent: 'Ainda não passou na inspeção' }), el('ul', {}, ...lis)], [['Corrigir', () => { const s = jogo?.passo; if (s?.inspecao && jogo.licao.passos.at(-1) !== s) passo(jogo.licao.passos.indexOf(s) + 1); }]]);
  }
  jogo.fim = true; desenhar(); tocar('certo');
  if (jogo.tutorial) return fimLicao();
  const p = pontuar(t, jogo.falhas, jogo.tempo);
  salvo.estrelas[t.id] = Math.max(salvo.estrelas[t.id] || 0, p.estrelas); salvo.pontos[t.id] = Math.max(salvo.pontos[t.id] || 0, p.total); salvo.partida = null; avancou(300);
  const dl = el('dl'); const par = (a, b, c = '') => dl.append(el('dt', { textContent: a, className: c }), el('dd', { textContent: b, className: c }));
  par(t.erros ? `Uniforme corrigido (${t.erros} erros)` : `Uniforme completo (${t.itens} itens)`, p.base); par('Aprovado na primeira inspeção', p.primeira); par('Bônus de tempo', p.tempo); if (p.desconto) par('Inspeções com erro', -p.desconto); par('Total', p.total, 'soma');
  const seg = proxima(t.grupo), acabou = !seg;
  setTimeout(() => cartao([el('h2', { textContent: acabou ? 'Você zerou o RUD!' : 'Uniforme aprovado!' }), estrelas(p.estrelas), dl],
    [acabou ? ['Ver tarefas', () => tela('lista')] : [GRUPOS[seg.grupo].proxima, () => jogar(seg)], ['Jogar de novo', () => jogar(t)], ...(acabou ? [] : [['Tarefas', () => tela('lista')]])]), 700);
}

// ---------- tutorial: duas lições, com um painel que acompanha cada passo
const guia = $('#guia'), licaoDe = (t) => LICOES.find((l) => l.tarefa === t);
function tutorial() {
  cartao([el('h2', { textContent: 'Como jogar' }), p('Você recebe a descrição de uma pessoa e monta o uniforme de gala dela, peça por peça. Depois, passa pela inspeção.'),
    p('O tutorial tem duas partes. Na primeira, você monta uma camisa caqui inteira. Na segunda, arruma uma camisa branca.')],
  [['Começar', () => licao(0)], ['Ir para a camisa branca', () => licao(1)], ['Pular', pularTutorial]]);
}
function pularTutorial() { salvo.tutorial = true; avancou(); tela('inicio'); }
function licao(n) { jogar(LICOES[n].tarefa); jogo.licao = LICOES[n]; passo(0); }
const noLugar = ([id, l]) => jogo.postos[l].includes(id);
function feito(s) {
  if (s.pecas) return s.pecas.every(noLugar);
  if (s.tirar) return naBandeja(s.tirar);
  if (s.lenco) return jogo.lenco === jogo.tarefa.lenco;
  if (s.ordem) return JSON.stringify(jogo.postos[s.ordem]) === JSON.stringify(jogo.tarefa.certo[s.ordem]);
  return s.prancheta ? prancheta.inert : false; // leitura espera o botão; inspeção, a resposta
}
function passo(i, erro) {
  if (!jogo?.licao || jogo.fim) return;
  const { passos } = jogo.licao, s = passos[i], novo = jogo.passo !== s, ler = !(s.pecas || s.tirar || s.lenco || s.ordem || s.prancheta || s.inspecao);
  if (novo) Object.assign(jogo, { passo: s, ajuda: false });
  // quem já fez o que o passo pede ainda lê a explicação
  const pronto = novo && !s.prancheta && feito(s);
  guia.replaceChildren(el('div', {}, el('p', { className: 'meta', textContent: `Parte ${jogo.tarefa.n} de 2, passo ${i + 1} de ${passos.length}` }), el('h3', { textContent: s.titulo }),
    el('p', { className: erro ? 'nao' : '', textContent: erro || s.texto }), ler || pronto ? el('button', { className: 'grande', textContent: 'Continuar', onclick: () => passo(i + 1) }) : ''));
  guia.classList.toggle('erro', !!erro); guia.hidden = false; situarGuia(novo); mostrarMao(pronto ? {} : s);
  $('#b-inspecao').classList.toggle('chama', !!s.inspecao);
}
// O painel fica na metade da tela que o passo não usa.
function situarGuia(anima) {
  const s = jogo?.passo; if (!s || guia.hidden) return;
  const alvo = s.pecas ? LUGARES[s.pecas[0][1]].x : s.tirar ? 284 : s.ordem ? LUGARES[s.ordem].x : s.prancheta ? (salvo.lado === 'd' ? 1700 : 300) : 0;
  const direita = alvo < LARGURA / 2, de = s.lenco ? 1215 : 1035, a = 1915, antes = guia.dataset.lado;
  // sem cobrir os botões dos lados
  const coluna = Math.max($('#lado-d').getBoundingClientRect().width, $('#lado-e').getBoundingClientRect().width) + 12, fora = Math.min(ox + a * escala, innerWidth - coluna), w = Math.min(fora - ox - de * escala, 430);
  guia.dataset.lado = direita ? 'd' : 'e';
  Object.assign(guia.style, { left: `${direita ? ox + de * escala : innerWidth - ox - de * escala - w}px`, width: `${w}px`, maxHeight: `${690 * escala - 8}px` });
  // no celular, a prancheta aberta ocupa a camisa: o painel desce para cima da bandeja
  guia.classList.toggle('embaixo', !!s.prancheta && compacto);
  if (anima) antes !== guia.dataset.lado ? entrar(guia, `${direita ? 60 : -60}% 0`, 0, 800) : entrar(guia.firstChild, '24px 0', 0, 600);
}
function mostrarMao(s) {
  const mao = $('#mao'); mao.getAnimations().forEach((a) => a.cancel());
  const falta = s.pecas?.find((q) => !noLugar(q)), mostra = (falta && (!s.sozinho || jogo.ajuda)) || s.tirar || s.ordem || (s.lenco && jogo.ajuda);
  mao.hidden = !mostra; if (!mostra) return;
  const meio = (id) => { const o = jogo.onde[id]; return [o.x + ITENS[id].w * o.k / 2, o.y + ITENS[id].h * o.k / 2]; }, t = ([x, y]) => `translate(${x - 36}px,${y}px)`;
  let de, para;
  if (falta) { const [id, l] = falta, fila = [...jogo.postos[l].filter((o) => o !== id), id], q = posicoes(l, fila).at(-1); de = meio(id); para = [q.x, q.y]; }
  else if (s.tirar) { de = meio(s.tirar); para = [1000, 900]; }
  else if (s.ordem) { const f = jogo.postos[s.ordem], n = f.findIndex((id, i) => id !== jogo.tarefa.certo[s.ordem][i]), m = meio(f[n + 1]); de = meio(f[n]); para = [m[0] + 30, m[1]]; }
  else de = para = [jogo.tarefa.lenco === 'lider' ? 919 : 1087, 400];
  mao.animate([{ transform: t(de), opacity: 0 }, { transform: t(de), opacity: 1, offset: .15 }, { transform: t(para), opacity: 1, offset: .75 }, { transform: t(para), opacity: 0 }], { duration: 2400, iterations: Infinity, easing: 'ease-in-out' });
}
function conferirPasso(id, antes) {
  const s = jogo?.passo; if (!s || jogo.fim) return;
  const i = jogo.licao.passos.indexOf(s);
  if (feito(s)) return passo(i + 1);
  // peça errada: volta como estava, e o painel diz por quê
  const ruim = id && !naBandeja(id) && inspecionar(jogo.tarefa, jogo.postos, jogo.lenco).erros.find((e) => e.id === id && !e.ordem);
  if (ruim) { jogo.postos = antes; jogo.ajuda = true; tocar('errado'); desenhar(); return passo(i, `${ITENS[id].nome}: ${ruim.texto}`); }
  if (s.lenco && jogo.lenco) { jogo.ajuda = true; return passo(i, 'Este é o lenço de desbravador. Toque nele para soltar e escolha o de borda vermelha.'); }
  passo(i);
}
function fimLicao() {
  const { n } = jogo.tarefa; guia.hidden = true; $('#mao').hidden = true; $('#b-inspecao').classList.remove('chama'); jogo.passo = null; salvo.tutorial = true; avancou();
  setTimeout(() => (n === 1
    ? cartao([el('h2', { textContent: 'Camisa caqui aprovada!' }), p(`Você montou um uniforme inteiro, com ${jogo.tarefa.itens} itens. Agora conheça a camisa branca: ela tem lenço para escolher, tempo de serviço e liderança.`)],
      [['Ir para a camisa branca', () => licao(1)], ['Início', () => tela('inicio')]])
    : cartao([el('h2', { textContent: 'Tutorial concluído!' }), p('Nas partidas de verdade não há mão nem dica, e o relógio anda. Cada uniforme vale até três estrelas:'),
      el('ul', {}, linha(null, 'Completar', 'Passar na inspeção, sem limite de tentativas.'), linha(null, 'Acertar de primeira', 'Passar já na primeira inspeção.'), linha(null, 'Terminar no tempo', 'Passar antes de acabar o bônus, que aparece na prancheta.'))],
    [['Aprender as regras', () => regras(0, true)], ['Início', () => tela('inicio')]])), 700);
}

// ---------- regras do uniforme: parte final do tutorial, e sempre à mão na prancheta e no início
const p = (t) => el('p', { textContent: t });
const REGRAS = [
  ['Classes, barretas e divisa', () => [el('ul', {},
    linha('pin3', 'Pin de classe', 'Cada classe regular dá um pin. Pode faltar classe no meio: os pins ficam lado a lado, em ordem.'),
    linha('bar3', 'Barreta', 'Cada classe avançada dá uma barreta. Só tem a avançada quem tem a regular da mesma classe.'),
    linha('divC2', 'Divisa', 'Conta só as avançadas seguidas, a partir de Amigo da Natureza. Quem tem as de Amigo, Companheiro e Pioneiro usa a divisa de Companheiro. Sem a de Amigo, não usa divisa.'))]],
  ['Excelência na camisa caqui', () => [p('É preciso cumprir duas classes seguidas em dois anos seguidos. A classe só conta quando a regular e a avançada estão concluídas.'), el('ul', {},
    linha('exc', 'Recebe', 'Fez Amigo com a avançada em um ano e Companheiro com a avançada no ano seguinte.'),
    linha(null, 'Não recebe', 'Faltou uma das avançadas, pulou uma classe ou ficou um ano parado entre as duas.')), p('Quem recebeu não perde: continua com ela na camisa branca.')]],
  ['Excelência na camisa branca', () => [p('A igreja avalia o serviço depois de 5 anos seguidos, contados a partir dos 16 anos de idade.'), el('ul', {},
    linha('exc', 'Recebe', 'A avaliação foi positiva. Não importa quantas classes a pessoa concluiu.'),
    linha(null, 'Não recebe', 'A avaliação foi negativa ou houve pausa nos 5 anos. Só o tempo de serviço não garante a barreta.')), p('A barreta de excelência fica sozinha, acima das outras.')]],
  ['Cargo', () => [el('ul', {},
    linha('cargoC', 'Cargo na unidade', 'Só na camisa caqui, acima do nome, e só para quem foi designado para um cargo na unidade.'),
    linha('cargo', 'Cargo na camisa branca', 'A camisa branca é usada a partir dos 16 anos, sempre com cargo. Quem não é batizado também tem cargo, mas não pode ser conselheiro nem diretor.'))]],
  ['Tempo de serviço e batismo', () => [el('ul', {},
    linha('tempo', 'Tempo de serviço', 'A partir de 2 anos de camisa branca. A camisa caqui não usa esta estrela.'),
    linha('batismo', 'Batismo', 'Só para quem é batizado, nas duas camisas.'))]],
  ['Líderes', () => [el('ul', {},
    linha('lider', 'Líder', 'É batizado e tem as seis classes regulares. Usa o lenço e o pin de Líder.'),
    linha('pinLMA', 'Máster e Máster Avançado', 'O Máster tem também as seis avançadas. O Máster Avançado já passou por Máster. Cada nível soma um pin e muda o globo da manga.'),
    linha('divL', 'Divisa de Líder', 'Só para Líder com as seis avançadas. Os outros usam a divisa das avançadas seguidas.'))]],
];
function regras(i, estudo, volta) {
  const [titulo, corpo] = REGRAS[i], ultima = i === REGRAS.length - 1;
  cartao([el('p', { className: 'meta', textContent: `Regra ${i + 1} de ${REGRAS.length}` }), el('h2', { textContent: titulo }), ...corpo()],
    [ultima ? (estudo ? ['Testar a excelência', () => caso(0)] : ['Fechar']) : ['Próxima', () => regras(i + 1, estudo)],
      ...(i ? [['Anterior', () => regras(i - 1, estudo, true)]] : []), ...(estudo ? [['Pular', () => tela('inicio')]] : ultima ? [] : [['Fechar']])], volta ? '-14% 0' : undefined);
}
const CASOS = [
  ['Desbravador de 11 anos. Fez Amigo com a avançada aos 10 e Companheiro com a avançada aos 11.', true, 'São duas classes completas e seguidas, em dois anos seguidos.'],
  ['Desbravadora de 12 anos. Fez Amigo com a avançada aos 10, parou um ano e fez Companheiro com a avançada aos 12.', false, 'As classes são seguidas, mas os anos não.'],
  ['Usa a camisa branca há 6 anos seguidos. A avaliação da igreja foi negativa.', false, 'Passou dos 5 anos, mas sem avaliação positiva não recebe.'],
  ['Usa a camisa branca há 5 anos seguidos e não concluiu nenhuma classe. A avaliação da igreja foi positiva.', true, 'Na camisa branca, o que conta é o serviço bem avaliado, com ou sem classes.'],
];
function caso(i) {
  const [historia, recebe, porque] = CASOS[i], fim = i === CASOS.length - 1;
  const responder = (r) => () => {
    const ok = r === recebe; tocar(ok ? 'encaixa' : 'errado');
    cartao([el('h2', { textContent: ok ? 'Isso mesmo!' : 'Não é isso' }), p(historia), el('ul', {}, linha(recebe ? 'exc' : null, recebe ? 'Recebe a excelência' : 'Não recebe a excelência', porque))],
      [fim ? ['Jogar', () => { const t = proxima(); t ? jogar(t) : tela('lista'); }] : ['Próximo caso', () => caso(i + 1)], ...(fim ? [['Início', () => tela('inicio')]] : [])]);
  };
  cartao([el('p', { className: 'meta', textContent: `Caso ${i + 1} de ${CASOS.length}` }), el('h2', { textContent: 'Recebe a barreta de excelência?' }), el('p', { className: 'caso', textContent: historia })], [['Recebe', responder(true)], ['Não recebe', responder(false)]]);
}
document.querySelectorAll('.b-regras').forEach((b) => { b.onclick = () => regras(0); });

// ---------- tela cheia e som
const raiz = document.documentElement, podeCheia = !!(raiz.requestFullscreen || raiz.webkitRequestFullscreen);
const cheia = () => document.fullscreenElement || document.webkitFullscreenElement;
async function entrarCheia() {
  try { await (raiz.requestFullscreen ? raiz.requestFullscreen({ navigationUI: 'hide' }) : raiz.webkitRequestFullscreen()); } catch { return; }
  try { await screen.orientation.lock('landscape'); } catch { /* só alguns aparelhos deixam travar */ }
}
const instalado = matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches || navigator.standalone;
document.querySelectorAll('.b-cheia').forEach((b) => {
  b.hidden = !!instalado;
  b.onclick = () => {
    if (!podeCheia) return cartao([el('h2', { textContent: 'Tela cheia no iPhone' }), el('p', { textContent: 'No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. Abra o jogo pelo ícone novo e ele ocupa a tela toda.' })], [['Entendi']]);
    cheia() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : entrarCheia();
  };
});
// ---------- som e ajustes
function aplicarSom() {
  ajustar(salvo); corpo.classList.toggle('mudo', salvo.mudo);
  document.querySelectorAll('.b-som').forEach((b) => b.setAttribute('aria-pressed', String(!salvo.mudo)));
}
document.querySelectorAll('.b-som').forEach((b) => { b.onclick = () => { salvo.mudo = !salvo.mudo; guardar(); aplicarSom(); tocar('encaixa'); }; });
for (const v of ['musica', 'efeitos']) $('#v-' + v).oninput = (e) => {
  salvo[v] = Number(e.target.value); if (salvo[v]) salvo.mudo = false; $('#o-' + v).textContent = salvo[v] || 'sem som'; guardar(); aplicarSom(); if (v === 'efeitos') tocar('encaixa');
};
['Revezar', ...TRILHAS.map((t) => t.nome)].forEach((nome, i) => $('#trilhas').append(el('button', { textContent: nome, onclick: () => { salvo.trilha = i; guardar(); aplicarSom(); pintarAjustes(); } })));
document.querySelectorAll('#lados button').forEach((b) => { b.onclick = () => { mudarLado(b.dataset.lado); guardar(); }; });
function pintarAjustes() {
  for (const v of ['musica', 'efeitos']) { $('#v-' + v).value = salvo[v]; $('#o-' + v).textContent = salvo[v] || 'sem som'; }
  [...$('#trilhas').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === salvo.trilha)));
  pintarNuvem();
}
$('#b-apagar').onclick = () => cartao([el('h2', { textContent: 'Apagar o progresso?' }), el('p', { textContent: 'Estrelas, pontos e a tarefa em andamento deste aparelho serão apagados. Não dá para desfazer.' + (salvo.nuvem ? ' O salvamento no Google será desligado aqui, e a cópia que está lá continua.' : '') })],
  [['Manter'], ['Apagar', () => { if (salvo.nuvem) Nuvem.desligar(); Object.assign(salvo, { estrelas: {}, pontos: {}, tutorial: false, partida: null, mod: 0 }); guardar(); tela('inicio'); }]]);

// ---------- progresso no Google Drive
function pintarNuvem() {
  $('#i-nuvem').hidden = $('#s-nuvem').hidden = !Nuvem.existe(); $('#b-desligar').hidden = !salvo.nuvem;
  document.querySelectorAll('.situacao').forEach((e) => { e.textContent = Nuvem.situacao(); });
  document.querySelectorAll('.b-nuvem').forEach((b) => { b.hidden = !!salvo.nuvem && Nuvem.conectado(); b.textContent = salvo.nuvem ? 'Conectar de novo' : 'Salvar no Google Drive'; });
}
Nuvem.iniciar({
  ligado: () => salvo.nuvem, marcar: (t) => { salvo.nuvem = t; guardar(); }, mudou: () => pintarNuvem(),
  ler: () => { const { estrelas, pontos, tutorial, partida, mod } = salvo; return { v: 1, estrelas, pontos, tutorial, partida, mod }; },
  receber: (la) => {
    const r = juntar(salvo, la); if (jogo && !jogo.tutorial) r.partida = salvo.partida; // a partida aberta não muda no meio
    Object.assign(salvo, r); guardar(); if (!$('#inicio').hidden) receberJogador(); if (!$('#lista').hidden) listar();
  },
});
document.querySelectorAll('.b-nuvem').forEach((b) => { b.onclick = async () => {
  try { await Nuvem.ligar(); } catch (e) { cartao([el('h2', { textContent: 'Não deu para salvar no Google' }), el('p', { textContent: e.message })], [['Entendi']]); }
  pintarNuvem();
}; });
$('#b-desligar').onclick = () => Nuvem.desligar();

// ---------- início: quem volta continua de onde parou
function receberJogador() {
  const p = emAndamento(), t = p || proxima(), soma = Object.values(salvo.estrelas).reduce((a, b) => a + b, 0), feitas = TAREFAS.filter((x) => salvo.estrelas[x.id]).length, novo = !feitas && !p;
  const nome = t && `${t.grupo.toLowerCase()} ${t.n}: ${texto(t).titulo}`, g = t && GRUPOS[t.grupo];
  $('#i-ola').textContent = novo ? 'Monte o uniforme de gala. Cada item no seu lugar.' : !t ? 'Você zerou o RUD! Volte às tarefas para buscar as estrelas que faltam.'
    : p ? `Você parou ${g.na} ${nome}.${t.erros ? '' : ` ${naRoupa(reabrir(salvo.partida.postos))} de ${t.itens} itens no uniforme.`}` : `${g.voce} ${nome}.`;
  $('#b-jogar').textContent = novo ? 'Jogar' : t ? 'Continuar' : 'Ver tarefas';
  $('#i-marca').hidden = novo; $('#i-marca i').style.setProperty('--p', `${feitas / TAREFAS.length * 100}%`); $('#i-marca span').textContent = `${feitas} de ${TAREFAS.length} uniformes, ${soma} estrelas`;
  pintarNuvem();
}

$('#b-jogar').onclick = () => {
  if (podeCheia && !instalado && !cheia() && matchMedia('(pointer:coarse)').matches) entrarCheia();
  const p = emAndamento(); if (!salvo.tutorial && !p) return tutorial();
  const t = p || proxima(); t ? jogar(t) : tela('lista');
};
$('#b-tutorial').onclick = tutorial; $('#b-tarefas').onclick = () => tela('lista'); document.querySelectorAll('.b-inicio').forEach((b) => { b.onclick = () => tela('inicio'); });
$('#b-tarefa').onclick = () => abrirPrancheta(prancheta.inert); $('#b-inspecao').onclick = inspecao; $('#b-comecar').onclick = comecar;
$('#b-refazer').onclick = () => { const t = jogo.tarefa; salvo.partida = null; avancou(); jogar(t, true); };
$('#b-lado').onclick = () => { mudarLado(salvo.lado === 'e' ? 'd' : 'e'); guardar(); };
document.querySelectorAll('.b-ajustes').forEach((b) => { b.onclick = () => tela('ajustes'); });
$('#b-sair').onclick = () => { guardarPartida(); tela('inicio'); };
addEventListener('pointerup', () => { liberar(); aplicarSom(); }, { once: true }); addEventListener('keydown', () => { liberar(); aplicarSom(); }, { once: true });
addEventListener('click', (e) => { if (e.target.closest?.('#b-jogar,#b-tarefas,#cartao .grande') && !e.target.closest('.b-nuvem')) Nuvem.renovar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) guardarPartida(); });
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('resize', () => { medir(); situarGuia(); if (jogo?.passo) mostrarMao(jogo.passo); });

mudarLado(salvo.lado); aplicarSom(); medir(); tela('inicio');
try { const r = await fetch('conteudo/tarefas.txt'); if (r.ok) textos = lerTarefas(await r.text()); } catch { /* sem rede e sem cópia */ }
if (!$('#lista').hidden) listar();
if (!$('#inicio').hidden) receberJogador();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
