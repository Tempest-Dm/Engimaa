import test from 'node:test';
import assert from 'node:assert/strict';
import { limiteInferior, limiteSuperior, avaliarEstratos } from '../tools/h1.inferencia.mjs';

function strata(aceitos, erros) {
  return Array.from({ length: 65 }, (_, i) => ({ candidato: Math.floor(i / 5), nivel: i % 5 + 1, aceitos, erros }));
}

test('limites binomiais: casos fechados e simetria', () => {
  const alpha = 0.05;
  assert.equal(limiteInferior(0, 10, alpha), 0);
  assert.equal(limiteSuperior(10, 10, alpha), 1);
  assert.ok(Math.abs(limiteSuperior(0, 10, alpha) - (1 - alpha ** 0.1)) < 1e-12);
  assert.ok(Math.abs(limiteInferior(10, 10, alpha) - alpha ** 0.1) < 1e-12);
  assert.ok(Math.abs(limiteInferior(5, 10, alpha) - 0.222441101008129) < 1e-12);
  assert.ok(Math.abs(limiteSuperior(5, 10, alpha) - (1 - limiteInferior(5, 10, alpha))) < 1e-12);
});

test('todas as realizações formam denominador; risco indefinido com zero aceitos', () => {
  const x = avaliarEstratos(strata(0, 0), 200);
  assert.equal(x.cobertura, 0);
  assert.equal(x.risco, null);
  assert.equal(x.limiteRisco, null);
  assert.equal(x.status, 'META_NAO_DEMONSTRADA');
  assert.equal(x.detalhes.length, 65);
  assert.ok(x.detalhes.every(s => s.n === 200));
});

test('médias por estrato e rejeição de erros maiores que aceitos', () => {
  const counts = strata(200, 0);
  counts[0].aceitos = 100;
  const x = avaliarEstratos(counts, 200);
  assert.equal(x.cobertura, (64 * 200 + 100) / (65 * 200));
  assert.ok(Math.abs(x.limiteCobertura - x.detalhes.reduce((s, d) => s + d.limiteAceitacao / 65, 0)) < 1e-15);
  const bad = strata(10, 11);
  assert.throws(() => avaliarEstratos(bad, 200), /inválidas/);
  const duplicate = strata(0, 0); duplicate[1] = duplicate[0];
  assert.throws(() => avaliarEstratos(duplicate, 200), /duplicado/);
  assert.throws(() => avaliarEstratos(strata(0, 0), 100), /n=200/);
});

test('limites concordam com referência Decimal independente nos dois tamanhos', () => {
  // AUDIT/scripts/06_referencia_binomial.py; α = 0,05/130.
  const cases = [
    [200, 0, 0, 0.03855347682238024],
    [200, 1, 0.000001923444990593083, 0.05025730451803719],
    [200, 100, 0.3804807847180168, 0.6195192152819832],
    [200, 199, 0.9497426954819628, 0.9999980765550094],
    [500, 1, 0.0000007693784401945643, 0.02038384334648007],
    [500, 250, 0.4242631201986626, 0.5757368798013374],
    [500, 499, 0.9796161566535199, 0.9999992306215598],
  ];
  for (const [n, k, lo, hi] of cases) {
    assert.ok(Math.abs(limiteInferior(k, n) - lo) < 2e-12, `inferior ${n}/${k}`);
    assert.ok(Math.abs(limiteSuperior(k, n) - hi) < 2e-12, `superior ${n}/${k}`);
  }
});

test('não propaga campos privados dos estratos', () => {
  const sample = strata(0, 0);
  sample[0].privateSeed = 'REVIEW08_PRIVATE_SENTINEL';
  const output = avaliarEstratos(sample, 200);
  assert.equal(JSON.stringify(output).includes('REVIEW08_PRIVATE_SENTINEL'), false);
});

test('extremos n=500 são aproximações próximas às formas fechadas', () => {
  const alpha = 1 / 2600;
  assert.ok(Math.abs(limiteInferior(500, 500) - alpha ** (1/500)) < 1e-12);
  assert.ok(Math.abs(limiteSuperior(0, 500) - (1 - alpha ** (1/500))) < 1e-12);
});
