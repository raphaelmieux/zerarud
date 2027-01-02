// Rode com: node --test tests/*.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ITENS, LUGARES, TAREFAS, conferir, montar } from '../js/gabarito.js';
import { LICOES } from '../js/tutorial.js';
import { posicoes, lugarPerto, vazio, colocar, inspecionar, pontuar, lerTarefas } from '../js/motor.js';

const textos = lerTarefas(readFileSync(new URL('../conteudo/tarefas.txt', import.meta.url), 'utf8'));
const resolver = (t) => { const p = vazio(); for (const [l, ids] of Object.entries(t.certo)) ids.forEach((id) => assert.ok(colocar(p, id, l))); return p; };
const perto = (a, b, m) => assert.ok(Math.abs(a - b) <= 1.6, `${m}: ${a} e ${b}`);

test('29 tarefas, 24 desafios e 106 correções, em ordem, todos com texto e artes', () => {
  assert.equal(TAREFAS.filter((t) => t.grupo === 'Tarefa').length, 29); assert.equal(TAREFAS.filter((t) => t.grupo === 'Desafio').length, 24); assert.equal(TAREFAS.filter((t) => t.grupo === 'Correção').length, 106);
  TAREFAS.forEach((t, i) => { if (i && t.grupo === TAREFAS[i - 1].grupo) assert.ok(t.erros ? t.erros >= TAREFAS[i - 1].erros : t.itens >= TAREFAS[i - 1].itens); assert.ok(textos[t.id]?.titulo && textos[t.id]?.texto, t.id); });
  assert.deepEqual(Object.keys(textos).sort(), TAREFAS.map((t) => t.id).sort());
  for (const it of Object.values(ITENS)) assert.ok(existsSync(new URL('../' + it.img, import.meta.url)), it.img);
});
test('as fichas respeitam as regras, e o texto diz a mesma idade, batismo e tempo', () => {
  for (const { id, ficha: f } of TAREFAS) {
    const x = textos[id].texto; assert.deepEqual(conferir(f), [], id);
    assert.match(x, new RegExp(`de ${f.idade} anos`), id);
    assert.equal(!/[Nn]ão (é )?batizad/.test(x), f.batizado, id); assert.match(x, /batizad/i, id);
    assert.equal(/É [oa] \p{L}+ da unidade\./u.test(x), !!f.unidade, id);
    if (f.anos) assert.match(x, new RegExp(`há ${f.anos} anos?`), id);
  }
});
test('regras do uniforme', () => {
  const base = { branca: false, idade: 15, batizado: true, regulares: [1, 2, 3, 4, 5, 6], avancadas: [], nivel: 0, anos: 0, exc: null }, certo = (m) => montar('x', { ...base, ...m }).certo;
  const seis = [1, 2, 3, 4, 5, 6], branco = { branca: true, idade: 30, anos: 3 };
  assert.deepEqual(certo({ avancadas: [1, 2, 4] }).eBase, ['divC2']); assert.deepEqual(certo({ avancadas: [2, 3] }).eBase, []);
  assert.deepEqual(certo({ ...branco, nivel: 1, avancadas: [1, 2, 3, 5] }).eBase, ['divB3']); assert.deepEqual(certo({ ...branco, nivel: 1 }).eBase, []);
  assert.deepEqual(certo({ ...branco, nivel: 1, avancadas: seis }).eBase, ['divL']); assert.deepEqual(certo({ ...branco, avancadas: seis }).eBase, ['divB6']);
  assert.deepEqual(certo({ ...branco, anos: 1 }).dBase, []); assert.deepEqual(certo({ ...branco, anos: 2 }).dBase, ['tempo']); assert.deepEqual(certo({ ...branco, batizado: false }).dCargo, ['cargo']);
  assert.deepEqual(certo({ unidade: true }).unidade, ['cargoC']); assert.deepEqual(certo({}).unidade, []); assert.deepEqual(certo(branco).unidade, []);
  for (const m of [{ ...branco, unidade: true }, { regulares: [1], avancadas: [2] }, { ...branco, nivel: 1, regulares: [1] }, { ...branco, nivel: 1, batizado: false }, { ...branco, nivel: 2 }, { anos: 2 }, { branca: true, idade: 17, anos: 2 }, { exc: 'caqui', avancadas: [1, 3] }, { ...branco, exc: 'branca' }]) assert.ok(conferir({ ...base, ...m }).length, JSON.stringify(m));
});
test('a solução passa e cada item encaixa solto no próprio lugar', () => {
  for (const t of [...TAREFAS, ...LICOES.map((l) => l.tarefa)]) {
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
  const certo = { ...vazio(), ...TAREFAS.at(-1).certo, barTopo: ['exc'] };
  assert.deepEqual(reabrir(certo), certo);
  assert.deepEqual(reabrir({ nome: ['d1', 'xx', '__proto__'], outro: ['d1'], classes: 'pin1' }), vazio());
  assert.deepEqual(reabrir(null), vazio());
});

test('toda correção chega errada, com cada erro contando, e abre igual ao que foi definido', async () => {
  const { reabrir } = await import('../js/motor.js');
  for (const t of TAREFAS.filter((t) => t.erros)) {
    const p = reabrir(t.inicio.postos), r = inspecionar(t, p, t.inicio.lenco);
    assert.deepEqual(p, t.inicio.postos, t.id); assert.ok(!r.ok, t.id);
    assert.ok(r.erros.length + r.faltam.length + !!r.erroLenco >= t.erros, t.id);
    for (const [l, ids] of Object.entries(p)) { if (!LUGARES[l].lista) assert.ok(ids.length <= 1, t.id + l); assert.ok(ids.length <= (LUGARES[l].lista || 1), t.id + l); }
  }
});

test('os passos do tutorial levam cada uniforme até a aprovação', () => {
  for (const { tarefa: t, passos } of LICOES) {
    const p = structuredClone(t.inicio.postos); let lenco = t.inicio.lenco;
    assert.deepEqual(conferir(t.ficha), []); assert.ok(!inspecionar(t, p, lenco).ok);
    passos.forEach((s, i) => {
      if (s.tirar) for (const l in p) p[l] = p[l].filter((x) => x !== s.tirar);
      for (const [id, l] of s.pecas || []) { assert.ok(t.certo[l].includes(id), id); assert.ok(colocar(p, id, l)); }
      if (s.lenco) lenco = t.lenco; if (s.ordem) p[s.ordem] = [...t.certo[s.ordem]];
      if (s.inspecao) assert.equal(inspecionar(t, p, lenco).ok, i === passos.length - 1);
      assert.ok(s.texto.length <= 200, `${s.titulo}: ${s.texto.length}`);
    });
  }
});
