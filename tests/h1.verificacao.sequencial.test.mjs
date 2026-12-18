import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

function input(accepted, errors) {
  return { n: 200, estratos: Array.from({ length: 65 }, (_, i) => ({ candidato: Math.floor(i / 5),
    nivel: i % 5 + 1, aceitos: accepted, erros: i < errors ? 1 : 0 })) };
}
function run(data) {
  const r = spawnSync('python3', ['AUDIT/scripts/09_verificacao_sequencial.py'],
    { input: JSON.stringify(data), encoding: 'utf8', timeout: 30000 });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}

test('sequência real com dados fictícios respeita sinais de ambos os lados', () => {
  const below = run(input(200, 52)), above = run(input(200, 53));
  assert.equal(below.status, 'NAO_POSITIVO_COM_COBERTURA_POSITIVA');
  assert.equal(above.status, 'POSITIVO');
  for (const result of [below, above]) {
    assert.deepEqual(result.tentativas.map(x => x.bits), [8,16,32,64].slice(0, result.tentativas.length));
  }
});

test('orçamento cumulativo e falhas são testados sem esperar quinze minutos', () => {
  const code = `import runpy,json,subprocess\nfrom types import SimpleNamespace\nm=runpy.run_path('AUDIT/scripts/09_verificacao_sequencial.py')\nd={'n':200,'estratos':[{'candidato':i//5,'nivel':i%5+1,'aceitos':200,'erros':0,'seed':'PRIVATE_SENTINEL'} for i in range(65)]}\nseen=[]\ndef runner(*a,**kw):\n x=json.loads(kw['input']);assert 'PRIVATE_SENTINEL' not in kw['input'];b=x['bits'];seen.append(b)\n return SimpleNamespace(returncode=0,stdout=json.dumps({'sinal':'INCONCLUSIVO','bits':b,'d_min_numerador':'-1','d_max_numerador':'1','denominador':str(65*(1<<b))}))\nr=m['verificar'](d,_run=runner,_clock=lambda:0);assert seen==[8,16,32,64];assert r['motivo']=='PRECISAO_ESGOTADA'\ntimes=iter([0,0,901]);r=m['verificar'](d,_run=runner,_clock=lambda:next(times));assert r['motivo']=='TEMPO_ESGOTADO' and not r['tentativas']\ndef timeout(*a,**kw): raise subprocess.TimeoutExpired('test',1)\nr=m['verificar'](d,_run=timeout,_clock=lambda:0);assert r['motivo']=='TEMPO_ESGOTADO'\ndef bad(*a,**kw): return SimpleNamespace(returncode=3,stdout='')\nr=m['verificar'](d,_run=bad,_clock=lambda:0);assert r['status']=='FALHA_EXECUCAO'\nprint('ok')`;
  const p = spawnSync('python3', ['-c', code], { encoding: 'utf8', timeout: 30000 });
  assert.equal(p.status, 0, p.stderr);
  assert.equal(p.stdout.trim(), 'ok');
});

test('entrada inválida não é confundida com resultado inferencial', () => {
  const d = input(200, 0); d.estratos[0].nivel = 0;
  const p = spawnSync('python3', ['AUDIT/scripts/09_verificacao_sequencial.py'],
    { input: JSON.stringify(d), encoding: 'utf8' });
  assert.notEqual(p.status, 0);
  assert.equal(JSON.parse(p.stdout).status, 'ENTRADA_INVALIDA');
});
