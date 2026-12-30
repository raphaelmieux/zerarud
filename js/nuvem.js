// Salvamento automático no Google Drive. O jogo diz como ler e como receber o progresso; aqui fica o quando.
import * as B from './backup.js';
const ESPERA = 8000;
let jogo = null, estado = '', espera = null, indo = null, sujo = false, tentou = false;

export const existe = B.configurado, conectado = B.conectado;
export function iniciar(ligacao) { jogo = ligacao; if (jogo.ligado()) B.carregar().catch(() => {}); }
const mostrar = (s) => { estado = s; jogo.mudou(); };
const hora = (t) => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
export function situacao() {
  const u = jogo.ligado();
  if (!u) return 'Para continuar em outro aparelho.';
  if (estado === 'indo') return 'Salvando no Google...';
  if (estado === 'rede') return 'O Google não respondeu. Está salvo neste aparelho e o jogo tenta de novo sozinho.';
  return B.conectado() ? `Salvo no Google: ${hora(u)}` : `Salvamento parado. Último: ${hora(u)}`;
}
// ms curto para o fim de uma tarefa; o normal junta várias mudanças em um envio só
export function agendar(ms = ESPERA) { sujo = true; if (jogo?.ligado() && B.conectado()) espera ||= setTimeout(sincronizar, ms); }
function sincronizar() {
  clearTimeout(espera); espera = null;
  if (!jogo.ligado() || !B.conectado()) return Promise.resolve();
  return indo ||= trocar().finally(() => { indo = null; if (sujo) agendar(estado === 'rede' ? 30000 : ESPERA); });
}
async function trocar() {
  mostrar('indo');
  try {
    const la = await B.baixar(); // junta antes de gravar, para um aparelho não apagar o avanço do outro
    if (la) { jogo.receber(la); sujo = true; } else if (B.vazio()) sujo = true;
    if (sujo) { sujo = false; await B.salvar(jogo.ler()); }
    jogo.marcar(Date.now()); mostrar('');
  } catch { sujo = true; mostrar(B.conectado() ? 'rede' : ''); }
}
export async function ligar() {
  await B.conectar(); tentou = false; jogo.marcar(jogo.ligado() || Date.now()); sujo = true;
  await sincronizar();
  if (estado === 'rede') throw new Error('O Google não respondeu. Está salvo neste aparelho e o jogo tenta de novo sozinho.');
}
export function desligar() { clearTimeout(espera); espera = null; B.desligar(); jogo.marcar(0); mostrar(''); }
// A permissão do Google vence em cerca de uma hora. Só dá para renovar durante um toque da pessoa.
export async function renovar() {
  if (!B.configurado() || !jogo.ligado() || tentou || B.conectado() || !navigator.onLine) return;
  tentou = true;
  try { await B.conectar(true); tentou = false; await sincronizar(); } catch { mostrar(''); }
}
document.addEventListener('visibilitychange', () => {
  if (!jogo?.ligado() || !B.conectado()) return;
  if (document.hidden) { if (sujo && !indo) { sujo = false; B.salvar(jogo.ler(), true).catch(() => { sujo = true; }); } } else sincronizar();
});
addEventListener('online', () => { if (jogo) sincronizar(); });
