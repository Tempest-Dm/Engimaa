import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { avaliarEstratos } from '../tools/h1.inferencia.mjs';

function contar(aceitos, erros) {
  return Array.from({ length: 65 }, (_, i) => ({ candidato: Math.floor(i / 5), nivel: i % 5 + 1, aceitos, erros }));
}
function diagnostico(strata) {
  const run = spawnSync('python3', ['AUDIT/scripts/07_verificar_agregacao.py'], {
    encoding: 'utf8', input: JSON.stringify({ n: 200, estratos: strata }), timeout: 60000,
  });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

test('agregação Decimal independente coincide com implementação em dados fictícios', () => {
  const strata = contar(200, 0);
  strata[0].aceitos = 100;
  strata[0].erros = 1;
  const js = avaliarEstratos(strata, 200);
  const result = diagnostico(strata);
  assert.equal(result.diagnostico.length, 2);
  for (const d of result.diagnostico) {
    assert.ok(Math.abs(Number(d.lower) - js.limiteCobertura) < 2e-12);
    assert.ok(Math.abs(Number(d.upper) - js.limiteErroConjunto) < 2e-12);
    assert.ok(Math.abs(Number(d.ratio) - js.limiteRisco) < 2e-12);
  }
  assert.match(result.aviso, /não são aritmética intervalar/);
});

test('cobertura zero mantém razão indefinida e não publica campos extras', () => {
  const s = contar(0, 0); s[0].privateSeed = 'MARCADOR_PRIVADO';
  const result = diagnostico(s);
  assert.equal(result.diagnostico[0].ratio, null);
  assert.ok(!JSON.stringify(result).includes('MARCADOR_PRIVADO'));
});
