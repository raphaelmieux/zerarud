// Sons curtos feitos na hora pelo navegador, sem arquivos.
let ctx, mudo = false;
export const mudar = (m) => { mudo = m; };
function nota(f, t, d, tipo = 'triangle', v = .16) {
  const o = ctx.createOscillator(), g = ctx.createGain(), i = ctx.currentTime + t;
  o.type = tipo; o.frequency.value = f;
  g.gain.setValueAtTime(v, i); g.gain.exponentialRampToValueAtTime(.001, i + d);
  o.connect(g).connect(ctx.destination); o.start(i); o.stop(i + d);
}
const SONS = {
  pega: () => nota(420, 0, .06), encaixa: () => { nota(300, 0, .07); nota(620, .04, .1); }, volta: () => nota(210, 0, .12),
  errado: () => { nota(190, 0, .2, 'square', .07); nota(140, .16, .3, 'square', .07); },
  certo: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .11, .3)),
};
export function tocar(nome) {
  if (mudo) return;
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); SONS[nome](); } catch { /* sem áudio */ }
}
