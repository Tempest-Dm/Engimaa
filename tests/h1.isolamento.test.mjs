import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { identify } from '../core/h1.identificador.mjs';

function caso() {
  const candidates = [];
  for (const [mechanism, values] of Object.entries({ C0: [0], C1: [1, 2, 3, 4], C2: [5, 6, 7, 8], C3: [9, 10, 11, 12] })) {
    for (const value of values) candidates.push({ mechanism, trajectory: Array(1000).fill(value) });
  }
  return { public: { observations: Array(1000).fill(1),
    samplingTimes: Array.from({ length: 1000 }, (_, i) => 200 + 0.2 * i),
    publicCatalog: { referenceScale: 1, candidates }, calibration: { tauFit: 1, tauMargin: 0.1 } },
  private: { trueMechanism: 'C1', trueIntensity: 0.25, hiddenInhibitoryState: [0.1, 0.2],
    seed: '111', filename: 'a.json', id: 'a' } };
}

// A projeção local exemplifica a separação; não substitui um operador de observação real.
function publicMessage(record) { return JSON.parse(JSON.stringify(record.public)); }

test('NV-01, NV-02, NV-03 e NV-05: metadados privados não entram na mensagem', () => {
  const a = caso();
  const expected = identify(publicMessage(a));
  const b = structuredClone(a);
  Object.assign(b.private, { trueMechanism: 'C3', trueIntensity: 1, seed: '999', filename: 'b.json', id: 'b' });
  delete b.private.hiddenInhibitoryState;
  assert.deepEqual(publicMessage(a), publicMessage(b));
  assert.deepEqual(identify(publicMessage(b)), expected);
  // Trocar a semente aqui altera somente o metadado, não regenera a observação.
});

test('NV-04: processo separado recebe mensagem JSON apenas com dados públicos', () => {
  const record = caso();
  const message = JSON.stringify(publicMessage(record));
  for (const field of ['trueMechanism', 'trueIntensity', 'hiddenInhibitoryState', 'seed', 'filename']) {
    assert.equal(message.includes(`"${field}"`), false);
  }
  const script = `import { identify } from './core/h1.identificador.mjs';
    let s = ''; for await (const chunk of process.stdin) s += chunk;
    process.stdout.write(JSON.stringify(identify(JSON.parse(s))));`;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', script],
    { input: message, encoding: 'utf8', maxBuffer: 1024 * 1024 });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), identify(publicMessage(record)));
});

test('NV-06: permuta o catálogo e empata classes sem atribuir vencedor', () => {
  const a = caso().public;
  const first = identify(a);
  a.publicCatalog.candidates.reverse();
  assert.deepEqual(identify(a), first);
  a.observations.fill(0.5);
  const tie = identify(a);
  assert.equal(tie.status, 'AMBIGUOUS');
  assert.equal(tie.mechanism, null);
});

test('campos privados proibidos são recusados em vez de ignorados', () => {
  for (const key of ['trueMechanism', 'trueIntensity', 'trueParameters', 'hiddenInhibitoryState', 'groundTruth']) {
    assert.throws(() => identify({ ...caso().public, [key]: 'x' }), /não permitido/);
  }
});

test('previsões independem da ordem de execução após reassociação externa', () => {
  const observations = [0, 1, 2, 5, 9];
  const jobs = observations.map((value, i) => {
    const record = caso();
    record.public.observations.fill(value);
    record.private.id = `privado-${i}`;
    return record;
  });
  const avaliar = ordered => Object.fromEntries(ordered.map(record =>
    [record.private.id, identify(publicMessage(record))]));
  const normal = avaliar(jobs);
  const reverse = avaliar([...jobs].reverse());
  const permuted = avaliar([jobs[2], jobs[4], jobs[0], jobs[3], jobs[1]]);
  assert.deepEqual(reverse, normal);
  assert.deepEqual(permuted, normal);
});

test('marcadores privados não aparecem na mensagem nem na saída serializada', () => {
  const record = caso();
  record.private.trueMechanism = 'MARCADOR_PRIVADO_EXCLUSIVO';
  record.private.filename = '/privado/MARCADOR_PRIVADO_EXCLUSIVO';
  const message = JSON.stringify(publicMessage(record));
  const answer = JSON.stringify(identify(JSON.parse(message)));
  assert.equal(message.includes('MARCADOR_PRIVADO_EXCLUSIVO'), false);
  assert.equal(answer.includes('MARCADOR_PRIVADO_EXCLUSIVO'), false);
});
