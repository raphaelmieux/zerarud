// Efeitos em trompete e as trilhas de fanfarra, em laço.
let ctx, mudo = false, volEfeitos = 1;
const audio = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return ctx; };
// v: de 0 (sem som) a 10; 5 é o normal. A curva acompanha o ouvido.
const curva = (v) => (v / 5) ** 1.32;

// ---------- efeitos: os arquivos de audio/efeitos/, baixados logo e preparados no primeiro toque
const EFEITOS = ['pega', 'encaixa', 'volta', 'papel', 'errado', 'certo'], ALTURA_EFEITOS = { pega: .5 }; // os outros ficam em .8
const baixar = (n) => fetch(`audio/efeitos/${n}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
const arquivos = Object.fromEntries(EFEITOS.map((n) => [n, baixar(n)])), prontos = {}, preparo = {};
let saida;
function preparar(n) {
  return preparo[n] ||= (async () => {
    const a = await arquivos[n];
    if (a) prontos[n] = await ctx.decodeAudioData(a); else { arquivos[n] = baixar(n); preparo[n] = null; } // falhou: tenta de novo na próxima
  })().catch(() => {});
}
function soar(n) {
  if (!saida) { // segura os picos quando o volume está no máximo
    saida = ctx.createDynamicsCompressor(); Object.assign(saida.threshold, { value: -3 }); saida.ratio.value = 20; saida.attack.value = .001; saida.connect(ctx.destination);
  }
  const f = ctx.createBufferSource(), g = ctx.createGain();
  f.buffer = prontos[n]; g.gain.value = (ALTURA_EFEITOS[n] || .8) * volEfeitos; f.connect(g).connect(saida); f.start();
}
export function tocar(nome) {
  if (mudo || !volEfeitos) return;
  try {
    audio();
    if (prontos[nome]) return soar(nome);
    const pedido = performance.now(); // ainda preparando: só toca se não atrasar
    preparar(nome).then(() => { if (prontos[nome] && !mudo && performance.now() - pedido < 300) soar(nome); }).catch(() => {});
  } catch { /* sem áudio */ }
}

// ---------- trilhas
// inicio e laco, em segundos: a volta repete esse trecho; o arquivo traz o começo dele de novo no fim, para a emenda não aparecer.
export const TRILHAS = [
  { nome: 'Dia de desfile', inicio: 16.4, laco: 49.995 },
  { nome: 'Tropa em marcha', inicio: 16.2, laco: 49.6532 },
  { nome: 'Marcha de gala', inicio: 5.7, laco: 64.2754 },
];
const ALTURA = .2, TROCA = 3;
let tocando = null, carregando = false, quer = false, escolha = 0, volMusica = 1, relogio;
const sortear = (menos) => { const o = TRILHAS.map((_, i) => i).filter((i) => i !== menos); return o[Math.floor(Math.random() * o.length)]; };
let vez = sortear(-1);
function sair(t, dur) {
  t.volume.gain.cancelScheduledValues(ctx.currentTime); t.volume.gain.setTargetAtTime(0, ctx.currentTime, dur / 4); t.fonte.stop(ctx.currentTime + dur * 1.5);
}
async function entrar(n) {
  if (carregando) return;
  carregando = true;
  try {
    const t = TRILHAS[n], r = await fetch(`audio/trilha-${n + 1}.mp3`);
    if (!r.ok) throw 0;
    const b = await ctx.decodeAudioData(await r.arrayBuffer());
    if (!quer || (escolha && escolha - 1 !== n)) return;
    const fonte = ctx.createBufferSource(), volume = ctx.createGain();
    Object.assign(fonte, { buffer: b, loop: true, loopStart: t.inicio, loopEnd: t.inicio + t.laco });
    volume.gain.setValueAtTime(0, ctx.currentTime); volume.gain.setTargetAtTime(ALTURA * volMusica, ctx.currentTime, .4);
    fonte.connect(volume).connect(ctx.destination); fonte.start();
    if (tocando) sair(tocando, TROCA);
    tocando = { n, fonte, volume, fim: ctx.currentTime + t.inicio + t.laco * 2 - TROCA }; vez = n;
  } catch { // sem internet: fica na que já toca e tenta outra mais tarde
    if (tocando) tocando.fim = ctx.currentTime + 60; else vez = (n + 1) % TRILHAS.length;
  } finally {
    carregando = false;
    if (quer && escolha && escolha - 1 !== n && tocando?.n !== escolha - 1) entrar(escolha - 1);
  }
}
function musica() {
  try {
    if (!quer) { if (tocando) { sair(tocando, .4); tocando = null; } return; }
    audio();
    if (!tocando) entrar(escolha ? escolha - 1 : vez); else if (escolha && tocando.n !== escolha - 1) entrar(escolha - 1);
    relogio ||= setInterval(() => { if (!quer) return; if (!tocando) entrar(escolha ? escolha - 1 : vez); else if (!escolha && ctx.currentTime >= tocando.fim) entrar(sortear(tocando.n)); }, 2000);
  } catch { /* sem áudio */ }
}
let podeTocar = false; // o navegador só libera som depois do primeiro toque
export function ajustar({ mudo: m, efeitos, musica: v, trilha }) {
  mudo = m; volEfeitos = curva(efeitos); volMusica = curva(v); escolha = trilha; quer = podeTocar && !m && v > 0;
  if (tocando) { tocando.volume.gain.cancelScheduledValues(ctx.currentTime); tocando.volume.gain.setTargetAtTime(ALTURA * volMusica, ctx.currentTime, .05); }
  musica();
}
export const liberar = () => { podeTocar = true; try { audio(); EFEITOS.forEach(preparar); } catch { /* sem áudio */ } };
export const trilhaAtual = () => (tocando ? tocando.n + 1 : 0);
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
