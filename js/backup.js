// Backup opcional no Google Drive, numa pasta escondida que só este app enxerga.
// O pedido é só de "drive.appdata": não dá acesso a nome, e-mail, foto nem aos outros arquivos.
import { GOOGLE_CLIENT_ID } from './config.js';

const ESCOPO = 'https://www.googleapis.com/auth/drive.appdata';
const API = 'https://www.googleapis.com/drive/v3/files';
const ENVIO = 'https://www.googleapis.com/upload/drive/v3/files';
const NOME = 'zerarud.json';
const PASSE = 'zerarud-passe'; // a permissão dura cerca de uma hora e vale só nesta aba
let token = null, vence = 0, arquivo = null, visto = null; // visto: a versão do arquivo que este aparelho já conhece
try { const p = JSON.parse(sessionStorage.getItem(PASSE)); if (p?.vence > Date.now()) ({ token, vence } = p); } catch { /* pede de novo */ }
const lembrar = () => { try { if (token) sessionStorage.setItem(PASSE, JSON.stringify({ token, vence })); else sessionStorage.removeItem(PASSE); } catch { /* só na memória */ } };

export const configurado = () => GOOGLE_CLIENT_ID !== '';
export const vazio = () => !arquivo; // a conta ainda não tem cópia
export const conectado = () => !!token && Date.now() < vence;

export function desligar() { token = arquivo = visto = null; lembrar(); }
export const carregar = () => new Promise((ok, falha) => {
  if (window.google?.accounts?.oauth2) return ok();
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.onload = ok;
  s.onerror = () => { s.remove(); falha(new Error('Sem internet para falar com o Google.')); };
  document.head.append(s);
});

// quieto: para quem já deu a permissão; a janela do Google abre e se fecha sozinha
export async function conectar(quieto = false) {
  if (conectado()) return;
  await carregar();
  await new Promise((ok, falha) => {
    const recusa = (texto) => falha(Object.assign(new Error(texto), { recusou: true }));
    window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: ESCOPO,
      callback: (r) => {
        if (r.error || !r.access_token) return recusa('A permissão não foi dada.');
        token = r.access_token;
        vence = Date.now() + (Number(r.expires_in) - 60) * 1000;
        arquivo = visto = null; // pode ser outra conta
        lembrar();
        ok();
      },
      error_callback: (e) => (e?.type === 'popup_failed_to_open' ? falha(new Error('O navegador não deixou abrir a janela do Google.')) : recusa('A janela do Google foi fechada.')),
    }).requestAccessToken(quieto ? { prompt: '' } : {});
  });
}

async function pedir(url, opcoes = {}) {
  const r = await fetch(url, { ...opcoes, headers: { ...opcoes.headers, Authorization: `Bearer ${token}` } });
  if (r.status === 401) { token = null; lembrar(); }
  if (r.status === 404) arquivo = null;
  if (!r.ok) throw new Error('O Google não respondeu como esperado. Tente de novo mais tarde.');
  return r;
}

// devolve o que está guardado, ou null se não há nada de novo desde a última vez
export async function baixar() {
  const r = await (await pedir(`${API}?spaces=appDataFolder&orderBy=modifiedTime%20desc&fields=files(id,name,version)`)).json();
  const f = r.files?.find((x) => x.name === NOME);
  arquivo = f?.id || null;
  if (!f || (f.version && f.version === visto)) return null;
  const dados = await (await pedir(`${API}/${encodeURIComponent(f.id)}?alt=media`)).json();
  visto = f.version;
  return dados && dados.v === 1 ? dados : null;
}

// saindo: a página está fechando; o navegador termina envios pequenos mesmo assim
export async function salvar(estado, saindo = false) {
  const body = JSON.stringify(estado);
  if (!arquivo) {
    if (saindo) throw new Error('Sem arquivo ainda.');
    arquivo = (await (await pedir(`${API}?fields=id`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: NOME, parents: ['appDataFolder'] }),
    })).json()).id;
  }
  const r = await pedir(`${ENVIO}/${encodeURIComponent(arquivo)}?uploadType=media&fields=version`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body, keepalive: saindo && new Blob([body]).size < 60000,
  });
  visto = (await r.json()).version;
}
