import test from 'node:test';
import assert from 'node:assert/strict';
import { relatarEstratos } from '../tools/h1.relatorio.mjs';

function input(a, e) {
  return Array.from({ length: 65 }, (_, i) => ({ candidato: Math.floor(i / 5), nivel: i % 5 + 1,
    aceitos: a, erros: i < e ? 1 : 0 }));
}

test('relatório usa verificação racional em contagens fictícias', () => {
  const yes = relatarEstratos(input(200, 52), 200);
  const no = relatarEstratos(input(200, 53), 200);
  assert.equal(yes.conclusao, 'META_DEMONSTRADA');
  assert.equal(no.conclusao, 'META_NAO_DEMONSTRADA');
  assert.ok(yes.verificacao.tentativas.length > 0);
});

test('inconclusão ou falha bloqueiam conclusão automática mesmo se JS sugere aprovação', () => {
  const counts = input(200, 0);
  const inconclusive = () => ({ status: 0, stdout: JSON.stringify({ status: 'INCONCLUSIVO',
    motivo: 'TEMPO_ESGOTADO', tentativas: [] }) });
  const x = relatarEstratos(counts, 200, { run: inconclusive });
  assert.equal(x.statusAproximado, 'META_DEMONSTRADA');
  assert.equal(x.conclusao, 'INCONCLUSIVA');
  assert.equal(relatarEstratos(counts, 200, { run: () => ({ status: 1 }) }).conclusao, 'INCONCLUSIVA');
});

test('campos privados não são enviados nem devolvidos mesmo por resposta malformada', () => {
  const counts = input(200, 0); counts[0].privateSeed = 'PRIVATE_SENTINEL';
  const run = (_, __, options) => {
    assert.ok(!options.input.includes('PRIVATE_SENTINEL'));
    return { status: 0, stdout: JSON.stringify({ status: 'POSITIVO', tentativas: [], private: 'PRIVATE_SENTINEL' }) };
  };
  const result = relatarEstratos(counts, 200, { run });
  assert.equal(result.conclusao, 'INCONCLUSIVA');
  assert.ok(!JSON.stringify(result).includes('PRIVATE_SENTINEL'));
});
