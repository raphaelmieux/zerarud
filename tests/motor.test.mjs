// Rode com: node --test tests/*.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ITENS, LUGARES, TAREFAS, TUTORIAL } from '../js/gabarito.js';
import { posicoes, lugarPerto, vazio, colocar, inspecionar, pontuar, lerTarefas } from '../js/motor.js';

const textos = lerTarefas(readFileSync(new URL('../conteudo/tarefas.txt', import.meta.url), 'utf8'));
const resolver = (t) => { const p = vazio(); for (const [l, ids] of Object.entries(t.certo)) ids.forEach((id) => assert.ok(colocar(p, id, l))); return p; };
const perto = (a, b, m) => assert.ok(Math.abs(a - b) <= 1.6, `${m}: ${a} e ${b}`);

test('são 29 tarefas, em ordem de itens, todas com texto e artes', () => {
  assert.equal(TAREFAS.length, 29);
  TAREFAS.forEach((t, i) => { if (i) assert.ok(t.itens >= TAREFAS[i - 1].itens); assert.ok(textos[t.id]?.titulo && textos[t.id]?.texto, t.id); });
  assert.equal(Object.keys(textos).length, 29);
  for (const it of Object.values(ITENS)) assert.ok(existsSync(new URL('../' + it.img, import.meta.url)), it.img);
});
test('a solução passa e cada item encaixa solto no próprio lugar', () => {
  for (const t of [...TAREFAS, TUTORIAL]) {
    const p = resolver(t); assert.ok(inspecionar(t, p, t.lenco).ok, t.id);
    for (const [l, ids] of Object.entries(t.certo)) posicoes(l, ids).forEach((c, i) => assert.equal(lugarPerto(ids[i], c.x, c.y), l, `${t.id} ${ids[i]}`));
  }
});
test('retirar qualquer item, ou errar o lenço, reprova', () => {
  for (const t of TAREFAS) {
    for (const id of Object.values(t.certo).flat()) { const p = resolver(t); for (const l in p) p[l] = p[l].filter((i) => i !== id); assert.ok(!inspecionar(t, p, t.lenco).ok); }
    if (t.lenco) { assert.ok(!inspecionar(t, resolver(t), null).ok); assert.ok(!inspecionar(t, resolver(t), t.lenco === 'lider' ? 'desbravador' : 'lider').ok); }
  }
});
test('posições iguais às medidas nas telas de referência', () => {
  const x0 = (l, ids) => posicoes(l, ids).map((c, i) => c.x - ITENS[ids[i]].w / 2);
  perto(x0('barretas', ['bar1'])[0], 1322, 'uma'); perto(x0('barretas', ['bar1', 'bar2'])[0], 1271, 'duas'); perto(x0('barretas', ['bar1', 'bar2', 'bar3'])[0], 1223.5, 'três');
  const q = posicoes('barretas', ['bar1', 'bar2', 'bar3', 'bar4', 'bar5']); perto(q[3].x - 50.6, 1271.5, '2a fileira'); perto(q[3].y - 18.2, 219.7, '2a fileira y');
  [[['pinL'], [1349]], [['pinL', 'pinLM'], [1310, 1376]], [['pinL', 'pinLM', 'pinLMA'], [1277, 1343, 1415]]].forEach(([ids, m]) => x0('lideres', ids).forEach((x, i) => perto(x, m[i], ids[i])));
  perto(posicoes('eBase', ['divL'])[0].y - 90.4, 484, 'divisa L'); perto(posicoes('eBase', ['divC1'])[0].y - 27, 610.5, 'divisa 1');
  assert.ok(LUGARES.eBase.base);
});
test('barreta fora de ordem e excelência fora do topo são erros', () => {
  const t = TAREFAS.find((t) => t.id === 'caqui 12Q'); let p = resolver(t); p.barretas = ['bar2', 'bar1'];
  assert.equal(inspecionar(t, p).erros.length, 2);
  p = resolver(t); p.barTopo = []; p.barretas.push('exc'); assert.equal(inspecionar(t, p).erros[0].id, 'exc');
});
test('a posição de soltar decide a ordem na fileira', () => {
  const p = vazio(); colocar(p, 'bar2', 'barretas', 1375, 274); colocar(p, 'bar1', 'barretas', 1290, 274); colocar(p, 'bar3', 'barretas', 1500, 274); colocar(p, 'bar4', 'barretas', 1375, 238);
  assert.deepEqual(p.barretas, ['bar1', 'bar2', 'bar3', 'bar4']);
});
test('pontuação', () => {
  const t = TAREFAS[0]; assert.equal(pontuar(t, 0, 10).estrelas, 3); assert.equal(pontuar(t, 1, 10).estrelas, 2); assert.equal(pontuar(t, 9, 9999).estrelas, 1);
  assert.ok(pontuar(t, 99, 9999).total > 0);
});

test('juntar guarda o melhor de cada aparelho e a partida mais recente', async () => {
  const { juntar } = await import('../js/motor.js');
  const a = { estrelas: { x: 3, y: 1 }, pontos: { x: 900 }, tutorial: false, partida: { id: 'velha' }, mod: 5 }, b = { estrelas: { y: 2, z: 1 }, pontos: { x: 700 }, tutorial: true, partida: null, mod: 9 };
  for (const r of [juntar(a, b), juntar(b, a)]) assert.deepEqual(r, { estrelas: { x: 3, y: 2, z: 1 }, pontos: { x: 900 }, tutorial: true, partida: null, mod: 9 });
});
test('reabrir devolve a partida igual e ignora dados estranhos', async () => {
  const { reabrir, vazio } = await import('../js/motor.js');
  const certo = { ...vazio(), ...TAREFAS.at(-1).certo };
  assert.deepEqual(reabrir(certo), certo);
  assert.deepEqual(reabrir({ nome: ['d1', 'xx', '__proto__'], outro: ['d1'], classes: 'pin1' }), vazio());
  assert.deepEqual(reabrir(null), vazio());
});
