// Efeitos curtos feitos na hora pelo navegador e as trilhas de fanfarra, em laço.
let ctx, mudo = false, volEfeitos = 1;
const audio = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return ctx; };
// v: de 0 (sem som) a 10; 5 é o normal. A curva acompanha o ouvido.
const curva = (v) => (v / 5) ** 1.32;

function nota(f, t, d, tipo = 'triangle', v = .16) {
  const o = ctx.createOscillator(), g = ctx.createGain(), i = ctx.currentTime + t;
  o.type = tipo; o.frequency.value = f;
  g.gain.setValueAtTime(v * volEfeitos, i); g.gain.exponentialRampToValueAtTime(.0001, i + d);
  o.connect(g).connect(ctx.destination); o.start(i); o.stop(i + d);
}
const SONS = {
  pega: () => nota(420, 0, .06), encaixa: () => { nota(300, 0, .07); nota(620, .04, .1); }, volta: () => nota(210, 0, .12),
  papel: () => { nota(180, 0, .05); nota(260, .05, .05); },
  errado: () => { nota(190, 0, .2, 'square', .07); nota(140, .16, .3, 'square', .07); },
  certo: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .11, .3)),
};
export function tocar(nome) {
  if (mudo || !volEfeitos) return;
  try { audio(); SONS[nome](); } catch { /* sem áudio */ }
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
export const liberar = () => { podeTocar = true; };
export const trilhaAtual = () => (tocando ? tocando.n + 1 : 0);
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
