import test from 'node:test';
import assert from 'node:assert/strict';
import { compararSelecoes } from '../tools/h1.estabilidade.selecao.mjs';

// Testes de contrato inteiramente sintéticos, não são resultados de H1.
function gerar(melhor) {
  return Array.from({ length: 65 }, (_, i) => {
    const candidato = Math.floor(i / 5);
    const classe = candidato === 0 ? 'C0' : candidato <= 4 ? 'C1' : candidato <= 8 ? 'C2' : 'C3';
    return { candidato, nivel: i % 5 + 1,
      realizacoes: Array.from({ length: 100 }, () => ({ melhor, margem: 0.01, classe })) };
  });
}

test('relata mudança de seleção sem trocar o par canônico', () => {
  const result = compararSelecoes(gerar(0.1), gerar(0.2));
  assert.deepEqual(result.escolhidoCanonico, { fit: 0.1, margin: 0.005 });
  assert.deepEqual(result.escolhidoRefinadoDiagnostico, { fit: 0.2, margin: 0.005 });
  assert.equal(result.escolhaDivergente, true);
  assert.ok(result.diferencasElegibilidade > 0);
});

test('rejeita desalinhamento dos estratos', () => {
  const a = gerar(0.1), b = gerar(0.1);
  b.reverse();
  assert.throws(() => compararSelecoes(a, b), /pareados/);
});
