import test from 'node:test';
import assert from 'node:assert/strict';
import { identify } from '../core/h1.identificador.mjs';
import { resumirObservacao } from '../tools/h1.resumo.mjs';

function make(value) {
  const candidates = [];
  for (const [mechanism, values] of Object.entries({ C0: [0], C1: [1,2,3,4], C2: [5,6,7,8], C3: [9,10,11,12] })) {
    for (const v of values) candidates.push({ mechanism, trajectory: Array(1000).fill(v) });
  }
  return { observations: Array(1000).fill(value), samplingTimes: Array.from({ length: 1000 }, (_, i) => 200 + i * 0.2),
    publicCatalog: { referenceScale: 1, candidates } };
}

test('resumo reproduz decisões diretas nos dois lados dos limiares', () => {
  for (const value of [0.5, 1, 1.1, 100]) {
    const input = make(value);
    const summary = resumirObservacao(input);
    for (const tauFit of [0, 0.5, 1]) for (const tauMargin of [0, 0.01, 1]) {
      const direct = identify({ ...input, calibration: { tauFit, tauMargin } });
      const status = summary.melhor > tauFit ? 'NO_COMPATIBLE_MODEL' :
        summary.margem <= tauMargin ? 'AMBIGUOUS' : 'IDENTIFIED';
      assert.equal(status, direct.status);
      if (status === 'IDENTIFIED') assert.equal(summary.classe, direct.mechanism);
    }
  }
});
