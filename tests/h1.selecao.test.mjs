import test from 'node:test';
import assert from 'node:assert/strict';
import { selecionarDesenvolvimento } from '../tools/h1.selecao.mjs';

// Dados sintéticos unitários, não representam desenvolvimento experimental de H1.
function estratos({ melhor = 0.1, margem = 0.01, wrong = false } = {}) {
  const result = [];
  for (let candidato = 0; candidato < 13; candidato++) for (let nivel = 1; nivel <= 5; nivel++) {
    const verdade = candidato === 0 ? 'C0' : candidato <= 4 ? 'C1' : candidato <= 8 ? 'C2' : 'C3';
    result.push({ candidato, nivel, realizacoes: Array.from({ length: 100 }, () => ({ melhor, margem,
      classe: wrong ? (verdade === 'C0' ? 'C1' : 'C0') : verdade })) });
  }
  return result;
}

test('grade tem 255 pares e desempata pela maior margem e menor ajuste', () => {
  const result = selecionarDesenvolvimento(estratos());
  assert.equal(result.pares.length, 255);
  assert.deepEqual(result.escolhido, { fit: 0.1, margin: 0.005 });
  const chosen = result.pares.find(p => p.fit === 0.1 && p.margin === 0.005);
  assert.equal(chosen.aceitos, 6500);
  assert.equal(chosen.erros, 0);
  const equality = result.pares.find(p => p.fit === 0.1 && p.margin === 0.01);
  assert.equal(equality.aceitos, 0);
  assert.equal(equality.risco, null);
});

test('nenhum aceite ou risco acima de 5% não gera escolha', () => {
  assert.equal(selecionarDesenvolvimento(estratos({ melhor: 1 })).escolhido, null);
  assert.equal(selecionarDesenvolvimento(estratos({ wrong: true })).escolhido, null);
});

test('recusa R0, duplicatas e tamanhos incorretos', () => {
  const a = estratos(); a[0].nivel = 0;
  assert.throws(() => selecionarDesenvolvimento(a), /inválido/);
  const b = estratos(); b[1] = b[0];
  assert.throws(() => selecionarDesenvolvimento(b), /duplicado/);
  const c = estratos(); c[0].realizacoes.pop();
  assert.throws(() => selecionarDesenvolvimento(c), /inválido/);
});

test('contagens sintéticas da seleção são preservadas no artefato estrutural', async () => {
  const { serializarCongelamento } = await import('../tools/h1.congelamento.mjs');
  const result = selecionarDesenvolvimento(estratos());
  const payload = { ...result, commit: 'a'.repeat(40), criterio: 'exemplo de teste',
    sementes: { protocolo: 'fictício', algoritmo: 'fictício', hashManifesto: 'b'.repeat(64) } };
  const parsed = JSON.parse(serializarCongelamento(payload));
  assert.deepEqual(parsed.escolhido, result.escolhido);
  assert.deepEqual(parsed.pares, result.pares);
  payload.pares[0].total = 1;
  assert.throws(() => serializarCongelamento(payload), /Contagens/);
});
