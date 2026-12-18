import test from 'node:test';
import assert from 'node:assert/strict';
import { compararCatalogos, compararGeradorECatalogo } from '../core/h1.estabilidade.mjs';

// Dados fictícios; o teste não executa o experimento H1.
function caso() {
  const candidates = [];
  for (const [mechanism, values] of Object.entries({ C0: [0], C1: [1, 2, 3, 4], C2: [5, 6, 7, 8], C3: [9, 10, 11, 12] })) {
    for (const v of values) candidates.push({ mechanism, trajectory: Array(1000).fill(v) });
  }
  return { observations: Array(1000).fill(1),
    samplingTimes: Array.from({ length: 1000 }, (_, i) => 200 + 0.2 * i),
    calibration: { tauFit: 1, tauMargin: 0.1 },
    canonical: { referenceScale: 1, candidates },
    refined: { referenceScale: 999, candidates: structuredClone(candidates) } };
}

test('mantém escala canônica fixa e informa distâncias e resíduos', () => {
  const x = caso();
  const result = compararCatalogos(x);
  assert.equal(result.discordant, false);
  assert.equal(result.canonical.bestResidual, result.refined.bestResidual);
  assert.equal(result.canonical.fitDistance, -1);
  assert.equal(result.canonical.marginDistance, 0.9);
  assert.deepEqual(result.deltaResiduals, { C0: 0, C1: 0, C2: 0, C3: 0 });
  assert.equal(x.refined.referenceScale, 999);
});

test('detecta mudança de estado e mudança de classe identificada', () => {
  const x = caso();
  x.refined.candidates[0].trajectory.fill(1);
  assert.equal(compararCatalogos(x).discordant, true);
  const y = caso();
  y.refined.candidates[0].trajectory.fill(1);
  y.refined.candidates[1].trajectory.fill(0);
  const result = compararCatalogos(y);
  assert.equal(result.canonical.mechanism, 'C1');
  assert.equal(result.refined.mechanism, 'C0');
  assert.equal(result.discordant, true);
});

test('rejeita catálogos que não preservam ordem de classe', () => {
  const x = caso(); x.refined.candidates.reverse();
  assert.throws(() => compararCatalogos(x), /mesmas classes/);
});

test('diagnósticos de gerador, catálogo e conjunto são separados', () => {
  const x = caso();
  x.refined.candidates[0].trajectory.fill(1);
  const result = compararGeradorECatalogo({ ...x, refinedObservations: Array(1000).fill(0) });
  assert.equal(result.catalogo.discordant, true);
  assert.equal(result.gerador.discordant, true);
  assert.ok(typeof result.conjunto.discordant === 'boolean');
  assert.equal(result.catalogo.canonical.mechanism, 'C1');
  assert.equal(result.gerador.refined.mechanism, 'C0');
});
