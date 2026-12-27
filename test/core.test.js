const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../app-core.js');

const itemIds = core.CATEGORIES.flatMap(category => category.items.map(item => item.id));

test('categorias e identificadores são únicos e checklist tem itens', () => {
  assert.ok(core.CATEGORIES.length >= 4);
  assert.ok(itemIds.length >= 15);
  assert.equal(new Set(itemIds).size, itemIds.length);
  assert.equal(new Set(core.CATEGORIES.map(category => category.id)).size, core.CATEGORIES.length);
});

test('normalização aceita apenas estados conhecidos e notas textuais limitadas', () => {
  const cleaned = core.normalizeRecord({ status: 'completed', note: 'Exemplo fictício' });
  assert.deepEqual(cleaned, { status: 'completed', note: 'Exemplo fictício' });
  assert.deepEqual(core.normalizeRecord({ status: 'unsafe', note: 17 }), { status: 'pending', note: '' });
  assert.equal(core.normalizeRecord({ note: 'x'.repeat(2100) }).note.length, 2000);
  assert.deepEqual(core.normalizeRecord(null), { status: 'pending', note: '' });
});

test('normalização de estado descarta chaves desconhecidas e preserva os itens do roteiro', () => {
  const state = core.normalizeState({ [itemIds[0]]: { status: 'in_progress', note: 'teste' }, fake: { status: 'completed' } });
  assert.deepEqual(Object.keys(state).sort(), [...itemIds].sort());
  assert.equal(state[itemIds[0]].status, 'in_progress');
  assert.equal(Object.hasOwn(state, 'fake'), false);
});

test('resumo e progresso contam estados e excluem não aplicáveis do denominador', () => {
  const state = core.normalizeState({});
  state[itemIds[0]].status = 'completed';
  state[itemIds[1]].status = 'in_progress';
  state[itemIds[2]].status = 'not_applicable';
  const summary = core.summarize(state);
  assert.equal(summary.total, itemIds.length);
  assert.equal(summary.completed, 1);
  assert.equal(summary.inProgress, 1);
  assert.equal(summary.notApplicable, 1);
  assert.equal(summary.pending, itemIds.length - 3);
  assert.equal(summary.applicable, itemIds.length - 1);
  assert.equal(summary.evaluated, 2);
  assert.equal(summary.percent, Math.round(100 / (itemIds.length - 1)));
});

test('progresso com todos os itens não aplicáveis tem denominador seguro', () => {
  const allNA = Object.fromEntries(itemIds.map(id => [id, { status: 'not_applicable' }]));
  const summary = core.summarize(core.normalizeState(allNA));
  assert.equal(summary.applicable, 0);
  assert.equal(summary.percent, 0);
  assert.equal(summary.notApplicable, itemIds.length);
});

test('interface documenta limites e não contém transporte de rede ou comandos de sistema', () => {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.match(html, /lang="pt-BR"/);
  assert.match(html, /Sem conexão com SAP/);
  assert.match(html, /assistência de inteligência artificial/);
  assert.match(readme, /Não se conecta ao SAP/);
  assert.match(readme, /Não inclua nomes, dados de clientes/);
  assert.match(app, /localStorage/);
  assert.doesNotMatch(app, /\b(fetch|XMLHttpRequest|WebSocket|EventSource)\b/);
  assert.doesNotMatch(app, /\b(child_process|execSync|spawnSync)\b/);
});
