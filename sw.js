// Guarda o jogo no aparelho para funcionar sem internet.
// Entrega a cópia guardada na hora e busca a versão nova para a próxima visita.
const CACHE = 'zerarud-v13';
const seis = (p) => [1, 2, 3, 4, 5, 6].map((i) => p + i);
const PECAS = ['feltro', 'sarja', 'camisa-caqui', 'camisa-branca', 'lenco-desbravador', 'lenco-lider', 'emblema-d1', 'emblema-campo', 'tarja-clube', 'tarja-cargo', 'tarja-cargo-caqui',
  'tarja-nome-caqui', 'tarja-nome-branca', 'tempo-servico', 'globo-caqui', 'globo-branco', 'globo-master', 'globo-master-avancado', 'pin-batismo', 'pin-lider', 'pin-master',
  'pin-master-avancado', 'divisa-lider', 'barreta-excelencia', ...seis('barreta-'), ...seis('classe-'), ...seis('divisa-caqui-'), ...seis('divisa-branca-')];
const ARQUIVOS = ['./', 'css/app.css', 'js/app.js', 'js/gabarito.js', 'js/tutorial.js', 'js/motor.js', 'js/som.js', 'js/nuvem.js', 'js/backup.js', 'js/config.js', 'conteudo/tarefas.txt', 'fonts/anton.woff2', 'fonts/barlow-500.woff2',
  'fonts/barlow-700.woff2', 'manifest.webmanifest', 'icons/icone-192.png', 'icons/favicon.png', 'img/logo.webp', 'img/bandeja.svg', ...PECAS.map((a) => `img/pecas/${a}.webp`),
  ...['pega', 'encaixa', 'volta', 'papel', 'errado', 'certo'].map((a) => `audio/efeitos/${a}.mp3`)];
// As trilhas (audio/) são grandes: entram na cópia quando tocam pela primeira vez.

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('zerarud-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const guardada = await c.match(e.request, { ignoreSearch: true });
    const rede = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (guardada) { e.waitUntil(rede.catch(() => {})); return guardada; }
    return rede;
  }));
});
