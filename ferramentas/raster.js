// Uso: node raster.js <escala> <margem> <saida> <arquivo.svg>...   (precisa do Playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [, , k, m, saida, ...arqs] = process.argv, b = await chromium.launch(), p = await b.newPage();
  for (const a of arqs) {
    const s = fs.readFileSync(a, 'utf8').replace(/<\?xml.*?\?>/, ''), [w, h] = s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).slice(2).map(Number);
    await p.setViewportSize({ width: Math.round((w + 2 * m) * k), height: Math.round((h + 2 * m) * k) });
    await p.setContent(`<style>body{margin:0;background:transparent}svg{position:absolute;left:${m * k}px;top:${m * k}px;width:${w * k}px;height:${h * k}px}svg *{shape-rendering:crispEdges}</style>${s}`);
    await p.screenshot({ path: path.join(saida, path.basename(a, '.svg') + '.png'), omitBackground: true });
  }
  await b.close();
})();
