import test from 'node:test';
import assert from 'node:assert/strict';
import { identify } from '../core/h1.identificador.mjs';

// Construção artificial de contrato, não catálogo do experimento nem limiar calibrado.
function setup() {
  const candidates = [];
  for (const [mechanism, values] of Object.entries({ C0: [0], C1: [1, 2, 3, 4], C2: [5, 6, 7, 8], C3: [9, 10, 11, 12] })) {
    for (const n of values) candidates.push({ mechanism, trajectory: Array(1000).fill(n) });
  }
  return { candidates, samplingTimes: Array.from({ length: 1000 }, (_, i) => 200 + i * 0.2) };
}

test('controle de identidade artificial: 13 resíduos verdadeiros zero e nenhuma rejeição', () => {
  const { candidates, samplingTimes } = setup();
  const publicCatalog = { referenceScale: 1, candidates };
  for (const trueCandidate of candidates) {
    for (const tauMargin of [0, 1, 100]) {
      const result = identify({ observations: [...trueCandidate.trajectory], samplingTimes,
        publicCatalog, calibration: { tauFit: 0, tauMargin } });
      assert.equal(result.residuals[trueCandidate.mechanism], 0);
      assert.notEqual(result.status, 'NO_COMPATIBLE_MODEL');
      if (result.margin > tauMargin) {
        assert.equal(result.status, 'IDENTIFIED');
        assert.equal(result.mechanism, trueCandidate.mechanism);
      } else {
        assert.equal(result.status, 'AMBIGUOUS');
        assert.equal(result.mechanism, null);
      }
    }
  }
});

test('empate exato entre classes distintas é abstenção no controle de identidade', () => {
  const { candidates, samplingTimes } = setup();
  candidates[1].trajectory = [...candidates[0].trajectory];
  const result = identify({ observations: [...candidates[0].trajectory], samplingTimes,
    publicCatalog: { referenceScale: 1, candidates }, calibration: { tauFit: 0, tauMargin: 0 } });
  assert.equal(result.bestResidual, 0);
  assert.equal(result.margin, 0);
  assert.equal(result.status, 'AMBIGUOUS');
});
