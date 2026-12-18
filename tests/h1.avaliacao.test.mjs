import test from 'node:test';
import assert from 'node:assert/strict';
import { avaliarPredicoes } from '../tools/h1.avaliacao.mjs';

function dados() {
  return Array.from({ length: 65 }, (_, i) => {
    const candidato = Math.floor(i / 5);
    const classe = candidato === 0 ? 'C0' : candidato <= 4 ? 'C1' : candidato <= 8 ? 'C2' : 'C3';
    return { candidato, nivel: i % 5 + 1, predicoes: Array.from({ length: 200 }, () =>
      ({ status: 'IDENTIFIED', mechanism: classe, discordant: false })) };
  });
}

test('discordância é contada sem excluir caso nem mudar saída canônica', () => {
  const samples = dados();
  samples[0].predicoes[0] = { status: 'IDENTIFIED', mechanism: 'C1', discordant: true };
  samples[0].predicoes[1] = { status: 'AMBIGUOUS', mechanism: null, discordant: true };
  const result = avaliarPredicoes(samples, 200);
  assert.equal(result.totalDiscordantes, 2);
  assert.equal(result.detalhes[0].aceitos, 199);
  assert.equal(result.detalhes[0].erros, 1);
  assert.equal(result.detalhes[0].ambiguos, 1);
  assert.equal(result.detalhes[0].n, 200);
  assert.equal(result.cobertura, 12999 / 13000);
  assert.equal(result.risco, 1 / 12999);
  assert.equal(result.diagnosticoCatalogo, 'NAO_DEMONSTRADA');
});

test('exige diagnósticos presentes e os 65 estratos completos', () => {
  const missing = dados(); delete missing[0].predicoes[0].discordant;
  assert.throws(() => avaliarPredicoes(missing, 200), /numérico/);
  const wrong = dados(); wrong[0].predicoes[0] = { status: 'AMBIGUOUS', mechanism: 'C0', discordant: false };
  assert.throws(() => avaliarPredicoes(wrong, 200), /Predição inválida/);
  const dup = dados(); dup[1] = dup[0];
  assert.throws(() => avaliarPredicoes(dup, 200), /duplicado/);
});

test('avaliador não devolve metadados privados dos exemplos', () => {
  const samples = dados();
  samples[0].privateSeed = 'REVIEW08_PRIVATE_SENTINEL';
  samples[0].predicoes[0].privateSeed = 'REVIEW08_PRIVATE_SENTINEL';
  assert.equal(JSON.stringify(avaliarPredicoes(samples, 200)).includes('REVIEW08_PRIVATE_SENTINEL'), false);
});
