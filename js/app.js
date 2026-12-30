import { ITENS, LUGARES, LENCOS, TAREFAS, TUTORIAL, LARGURA, ALTURA } from './gabarito.js';
import { posicoes, lugarPerto, vazio, retirar, colocar, inspecionar, pontuar, meta, lerTarefas } from './motor.js';
import { tocar, mudar } from './som.js';

const $ = (s) => document.querySelector(s), corpo = document.body;
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };

// ---------- progresso guardado no aparelho
const CHAVE = 'zerarud-v1';
let salvo = { estrelas: {}, pontos: {}, tutorial: false, mudo: false };
try { salvo = { ...salvo, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch { /* primeira vez */ }
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(salvo)); } catch { /* sem espaço */ } };
const liberada = (i) => i === 0 || !!salvo.estrelas[TAREFAS[i - 1].id];

// ---------- palco
let escala = 1, compacto = false, ox = 0;
const palco = $('#palco'), itensEl = $('#itens'), lugaresEl = $('#lugares');
function medir() {
  const w = innerWidth, h = innerHeight;
  escala = Math.min(w / LARGURA, h / ALTURA); compacto = escala < .45;
  ox = (w - LARGURA * escala) / 2;
  palco.style.transform = `translate(${ox}px,0) scale(${escala})`;
  palco.classList.toggle('compacto', compacto);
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
function avisar(t, ms = 2200) { clearTimeout(avisoT); $('#aviso').textContent = t; if (ms) avisoT = setTimeout(() => { $('#aviso').textContent = jogo?.passo ? jogo.passo.texto : ''; }, ms); }

function marcar(id) {
  marcado = id; mostrarLugares(id); desenhar();
  if (id) { tocar('pega'); avisar(ITENS[id].nome); }
}
function por(id, lugar, x, y) {
  marcado = null;
  const ok = lugar && colocar(jogo.postos, id, lugar, x, y);
  if (!ok) retirar(jogo.postos, id);
  jogo.errados.delete(id); tocar(ok ? 'encaixa' : 'volta');
  mostrarLugares(null); desenhar(); conferirPasso();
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
    arrasto.moveu = true; marcado = null; pecas[arrasto.id].classList.add('solto'); jogo.errados.delete(arrasto.id); desenhar(); tocar('pega'); avisar(ITENS[arrasto.id].nome, 0);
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
  tocar(jogo.lenco ? 'encaixa' : 'volta'); avisar(jogo.lenco ? LENCOS[jogo.lenco].nome : 'Toque no lenço certo'); desenhar();
}

// ---------- relógio: só anda com a tarefa na tela
let ultimo = 0;
setInterval(() => {
  const agora = performance.now(), d = agora - ultimo; ultimo = agora;
  if (!jogo || jogo.fim || jogo.tutorial || !$('#veu').hidden || document.hidden || d > 2000) return;
  jogo.tempo += d / 1000; const s = Math.floor(jogo.tempo);
  $('#relogio').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}, 250);

// ---------- cartões
function cartao(conteudo, acoes) {
  const nav = el('div', { className: 'acoes' });
  acoes.forEach(([t, f], i) => nav.append(el('button', { className: 'grande' + (i ? ' dois' : ''), textContent: t, onclick: () => { fechar(); f?.(); } })));
  $('#cartao').replaceChildren(el('div', {}, ...conteudo, nav)); $('#veu').hidden = false; $('#cartao').scrollTop = 0; $('#cartao').focus({ preventScroll: true });
}
const fechar = () => { $('#veu').hidden = true; };
const estrelas = (n) => { const d = el('div', { className: 'estrelas', role: 'img', ariaLabel: `${n} de 3 estrelas` }); for (let i = 0; i < 3; i++) d.append(el('i', { className: i < n ? 'tem' : '' })); return d; };
const texto = (t) => textos[t.id] || { titulo: t.id, texto: 'Texto da tarefa não encontrado em conteudo/tarefas.txt.' };
const linha = (id, titulo, desc) => el('li', { className: id ? '' : 'so' }, id ? el('img', { src: ITENS[id]?.img || LENCOS[id].img, alt: '' }) : '', el('div', {}, el('b', { textContent: titulo }), desc));

function mostrarTarefa(inicio) {
  const t = jogo.tarefa, x = texto(t), n = TAREFAS.indexOf(t) + 1;
  cartao([el('p', { className: 'meta', textContent: `Tarefa ${n} de ${TAREFAS.length}. Camisa ${t.branca ? 'branca' : 'caqui'}` }), el('h2', { textContent: x.titulo }), el('p', { textContent: x.texto }),
    el('p', { className: 'meta', textContent: `${t.itens} itens para colocar${t.lenco ? ', mais a escolha do lenço' : ''}. Bônus de tempo até ${Math.floor(meta(t) / 60)}:${String(meta(t) % 60).padStart(2, '0')}.` })],
  [[inicio ? 'Começar' : 'Continuar']]);
}

// ---------- telas
function tela(nome) {
  $('#inicio').hidden = nome !== 'inicio'; $('#lista').hidden = nome !== 'lista';
  corpo.classList.toggle('em-jogo', nome === 'jogo'); palco.classList.toggle('jogando', nome === 'jogo');
  if (nome !== 'jogo') { jogo = null; marcado = null; $('#mao').hidden = true; avisar('', 0); vestir(false); lencoEl.lider.classList.add('fora'); lencoEl.desbravador.classList.toggle('fora', nome === 'inicio'); }
  if (nome === 'lista') listar();
}
function vestir(branca) { corpo.classList.toggle('branco', branca); $('#fundo').src = `img/fundo-${branca ? 'branco' : 'caqui'}.svg`; }
function listar() {
  let soma = 0;
  $('#grade').replaceChildren(...TAREFAS.map((t, i) => {
    const n = salvo.estrelas[t.id] || 0, x = texto(t), aberta = liberada(i); soma += n;
    return el('li', {}, el('button', { className: t.branca ? 'branca' : '', disabled: !aberta, onclick: () => jogar(t) },
      el('b', { textContent: `${i + 1}. ${x.titulo}` }), el('small', { textContent: aberta ? `Camisa ${t.branca ? 'branca' : 'caqui'}, ${t.itens} itens` : 'Conclua a anterior' }), aberta ? estrelas(n) : ''));
  }));
  $('#total').textContent = `${soma} de ${TAREFAS.length * 3} estrelas`;
}
function jogar(tarefa) {
  arrasto = null; marcado = null; fechar();
  jogo = { tarefa, postos: vazio(), onde: {}, errados: new Set(), lenco: null, tempo: 0, falhas: 0, fim: false, tutorial: tarefa === TUTORIAL };
  vestir(tarefa.branca); tela('jogo'); mostrarLugares(null); avisar('', 0); $('#mao').hidden = true; $('#b-inspecao').classList.remove('chama');
  $('#relogio').textContent = '0:00'; $('#relogio').hidden = $('#b-tarefa').hidden = jogo.tutorial;
  $('#faixa').textContent = jogo.tutorial ? '' : texto(tarefa).texto;
  desenhar();
  if (!jogo.tutorial) mostrarTarefa(true);
}
function proxima() { const i = TAREFAS.findIndex((t, i) => liberada(i) && !salvo.estrelas[t.id]); return i < 0 ? null : TAREFAS[i]; }

function inspecao() {
  if (!jogo || jogo.fim) return;
  marcado = null; mostrarLugares(null);
  const t = jogo.tarefa, r = inspecionar(t, jogo.postos, jogo.lenco);
  if (jogo.tutorial) {
    if (r.ok) return fimTutorial();
    jogo.errados = new Set(r.erros.map((e) => e.id)); desenhar(); tocar('errado');
    return avisar('Ainda não. Siga a mão e tente de novo.');
  }
  if (!r.ok) {
    jogo.falhas++; jogo.errados = new Set(r.erros.map((e) => e.id)); desenhar(); tocar('errado');
    const lis = [];
    if (r.erroLenco) lis.push(linha(jogo.lenco, 'Lenço', r.erroLenco));
    r.erros.forEach((e) => lis.push(linha(e.id, ITENS[e.id].nome, e.texto)));
    if (r.faltam.length && jogo.falhas > 1) r.faltam.forEach((f) => lis.push(linha(f.id, `Falta: ${ITENS[f.id].nome}`, `Região: ${f.regiao}`)));
    else if (r.faltam.length) {
      const reg = {}; r.faltam.forEach((f) => { reg[f.regiao] = (reg[f.regiao] || 0) + 1; });
      lis.push(linha(null, `Faltam itens: ${r.faltam.length}`, Object.entries(reg).map(([k, n]) => `${k} (${n})`).join(', ')));
    }
    return cartao([el('h2', { textContent: 'Ainda não passou na inspeção' }), el('ul', {}, ...lis)], [['Corrigir']]);
  }
  jogo.fim = true; desenhar(); tocar('certo');
  const p = pontuar(t, jogo.falhas, jogo.tempo);
  salvo.estrelas[t.id] = Math.max(salvo.estrelas[t.id] || 0, p.estrelas); salvo.pontos[t.id] = Math.max(salvo.pontos[t.id] || 0, p.total); guardar();
  const dl = el('dl'); const par = (a, b, c = '') => dl.append(el('dt', { textContent: a, className: c }), el('dd', { textContent: b, className: c }));
  par(`Uniforme completo (${t.itens} itens)`, p.base); par('Aprovado na primeira inspeção', p.primeira); par('Bônus de tempo', p.tempo); if (p.desconto) par('Inspeções com erro', -p.desconto); par('Total', p.total, 'soma');
  const seg = proxima(), acabou = !seg;
  setTimeout(() => cartao([el('h2', { textContent: acabou ? 'Você zerou o RUD!' : 'Uniforme aprovado!' }), estrelas(p.estrelas), dl],
    [acabou ? ['Ver tarefas', () => tela('lista')] : ['Próxima tarefa', () => jogar(TAREFAS[TAREFAS.indexOf(t) + 1] || seg)], ['Jogar de novo', () => jogar(t)], ...(acabou ? [] : [['Tarefas', () => tela('lista')]])]), 700);
}

// ---------- tutorial
const PASSOS = [
  { id: 'nomeC', l: 'nome', texto: 'Arraste a tarja de nome caqui para cima do bolso.' },
  { id: 'batismo', l: 'batismo', texto: 'Agora o pin de batismo, na aba do bolso.' },
  { id: 'd1', l: 'dMeio', texto: 'O D1 vai na manga direita de quem veste. Na tela, ela aparece à esquerda.' },
  { fim: true, texto: 'A tarja branca sobrou porque a camisa é caqui. Toque em Inspeção.' },
];
function tutorial() {
  jogar(TUTORIAL);
  cartao([el('h2', { textContent: 'Como jogar' }), el('p', { textContent: 'Você recebe uma tarefa e monta o uniforme de quem está nela. Os itens ficam na bandeja. Alguns não servem para a tarefa e devem ficar lá.' })], [['Vamos lá', () => passo(0)], ['Pular', pularTutorial]]);
}
function pularTutorial() { salvo.tutorial = true; guardar(); tela('inicio'); }
function passo(i) {
  if (!jogo?.tutorial) return;
  jogo.passo = PASSOS[i]; avisar(jogo.passo.texto, 0); const mao = $('#mao'); mao.getAnimations().forEach((a) => a.cancel());
  mao.hidden = !!jogo.passo.fim; $('#b-inspecao').classList.toggle('chama', !!jogo.passo.fim);
  if (jogo.passo.fim) return;
  const it = ITENS[jogo.passo.id], c = casa(it.id), L = LUGARES[jogo.passo.l], t = (x, y) => `translate(${x - 36}px,${y}px)`;
  const de = t(c.x + it.w * c.k / 2, c.y + it.h * c.k / 2), para = t(L.x, L.y);
  mao.animate([{ transform: de, opacity: 0 }, { transform: de, opacity: 1, offset: .15 }, { transform: para, opacity: 1, offset: .75 }, { transform: para, opacity: 0 }], { duration: 2400, iterations: Infinity, easing: 'ease-in-out' });
}
function conferirPasso() {
  if (!jogo?.passo) return;
  const i = PASSOS.findIndex((p) => p.fim || !jogo.postos[p.l].includes(p.id)); passo(i);
}
function fimTutorial() {
  jogo.fim = true; jogo.passo = null; avisar('', 0); $('#b-inspecao').classList.remove('chama'); tocar('certo'); salvo.tutorial = true; guardar();
  cartao([el('h2', { textContent: 'Aprovado!' }), el('p', { textContent: 'Nas tarefas de verdade, a bandeja vem cheia. Leia o texto, escolha só o que ele pede e chame a inspeção.' }),
    el('p', { textContent: 'Na camisa branca há dois lenços: toque no certo. Para trocar, toque nele de novo.' }), el('p', { textContent: 'Você ganha uma estrela por completar, uma por acertar na primeira inspeção e uma por terminar no tempo do bônus.' })],
  [['Jogar', () => { const t = proxima(); t ? jogar(t) : tela('lista'); }], ['Início', () => tela('inicio')]]);
}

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
function aplicarSom() { mudar(salvo.mudo); corpo.classList.toggle('mudo', salvo.mudo); document.querySelectorAll('.b-som').forEach((b) => b.setAttribute('aria-pressed', String(!salvo.mudo))); }
document.querySelectorAll('.b-som').forEach((b) => { b.onclick = () => { salvo.mudo = !salvo.mudo; guardar(); aplicarSom(); tocar('encaixa'); }; });

$('#b-jogar').onclick = () => {
  if (podeCheia && !instalado && !cheia() && matchMedia('(pointer:coarse)').matches) entrarCheia();
  if (!salvo.tutorial) return tutorial();
  const t = proxima(); t ? jogar(t) : tela('lista');
};
$('#b-tutorial').onclick = tutorial; $('#b-tarefas').onclick = () => tela('lista'); $('#b-voltar').onclick = () => tela('inicio');
$('#b-tarefa').onclick = () => mostrarTarefa(false); $('#b-inspecao').onclick = inspecao;
$('#b-sair').onclick = () => {
  const destino = () => tela(jogo.tutorial ? 'inicio' : 'lista');
  if (jogo.fim || !Object.values(jogo.postos).flat().length) return destino();
  cartao([el('h2', { textContent: 'Sair da tarefa?' }), el('p', { textContent: 'O que você já colocou no uniforme será perdido.' })], [['Continuar'], ['Sair', destino]]);
};
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('resize', () => { medir(); if (jogo?.passo) passo(PASSOS.indexOf(jogo.passo)); });

aplicarSom(); medir(); tela('inicio');
try { const r = await fetch('conteudo/tarefas.txt'); if (r.ok) textos = lerTarefas(await r.text()); } catch { /* sem rede e sem cópia */ }
if (!$('#lista').hidden) listar();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
