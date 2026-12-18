import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

function strata(aceitos, errors) {
  return Array.from({ length: 65 }, (_, i) => ({ candidato: Math.floor(i / 5), nivel: i % 5 + 1,
    aceitos, erros: i < errors ? 1 : 0 }));
}
function check(estratos, bits, n = 200) {
  const p = spawnSync('python3', ['AUDIT/scripts/08_intervalos_racionais.py'], {
    input: JSON.stringify({ n, bits, estratos }), encoding: 'utf8', timeout: 60000,
  });
  assert.equal(p.status, 0, p.stderr);
  return JSON.parse(p.stdout);
}

test('intervalos exatos abrangem a raiz em caso de forma fechada', () => {
  const script = `import runpy\nm=runpy.run_path('AUDIT/scripts/08_intervalos_racionais.py')\nfor upper in (False,True):\n lo,hi=m['limites'](0 if upper else 1,1,16,upper)\n print(lo,hi)`;
  const p = spawnSync('python3', ['-c', script], { encoding: 'utf8' });
  assert.equal(p.status, 0, p.stderr);
  const [[lo, hi], [ulo, uhi]] = p.stdout.trim().split('\n').map(x => x.split(' ').map(BigInt));
  const den = 1n << 16n;
  assert.ok(lo * 2600n <= den && hi * 2600n >= den);
  assert.ok(ulo * 2600n <= 2599n * den && uhi * 2600n >= 2599n * den);
});

test('casos fictícios abaixo e acima da fronteira são resolvidos sem epsilon', () => {
  assert.equal(check(strata(200, 52), 16).sinal, 'NAO_POSITIVO_COM_COBERTURA_POSITIVA');
  assert.equal(check(strata(200, 53), 16).sinal, 'POSITIVO');
  assert.equal(check(strata(200, 53), 1).sinal, 'INCONCLUSIVO');
});

test('cobertura zero é declarada exatamente, sem razão artificial', () => {
  assert.equal(check(strata(0, 0), 8).sinal, 'COBERTURA_ZERO_EXATA');
});

test('comparador de cauda concorda com frações exatas independentes', () => {
  const script = `import runpy\nfrom fractions import Fraction\nfrom math import comb\nm=runpy.run_path('AUDIT/scripts/08_intervalos_racionais.py')\nfor n in (1,3,8,12):\n for k in range(n+1):\n  for a,b in ((1,7),(3,7),(6,7)):\n   for low in (False,True):\n    ix=range(k+1) if low else range(k,n+1)\n    p=sum((Fraction(comb(n,i)*a**i*(b-a)**(n-i),b**n) for i in ix),Fraction())\n    d=p-Fraction(1,2600)\n    assert m['comparar_cauda'](n,k,a,b,low)==((d>0)-(d<0))\nprint('ok')`;
  const p = spawnSync('python3', ['-c', script], { encoding: 'utf8', timeout: 30000 });
  assert.equal(p.status, 0, p.stderr);
  assert.equal(p.stdout.trim(), 'ok');
});

test('estratos permutados preservam as cotas e a execução rejeita duplicatas', () => {
  const values = strata(200, 52);
  assert.deepEqual(check(values, 16), check([...values].reverse(), 16));
  values[1] = values[0];
  const p = spawnSync('python3', ['AUDIT/scripts/08_intervalos_racionais.py'], {
    input: JSON.stringify({ n: 200, bits: 16, estratos: values }), encoding: 'utf8',
  });
  assert.notEqual(p.status, 0);
  assert.match(p.stderr, /duplicado/);
});

test('n=500 aceita contagens heterogêneas e refinar estreita o intervalo', () => {
  const sample = strata(500, 0);
  sample[0].aceitos = 250; sample[0].erros = 1;
  const a = check(sample, 8, 500), b = check(sample, 16, 500);
  const alo = BigInt(a.d_min_numerador), ahi = BigInt(a.d_max_numerador), aden = BigInt(a.denominador);
  const blo = BigInt(b.d_min_numerador), bhi = BigInt(b.d_max_numerador), bden = BigInt(b.denominador);
  assert.ok(blo * aden >= alo * bden);
  assert.ok(bhi * aden <= ahi * bden);
});
