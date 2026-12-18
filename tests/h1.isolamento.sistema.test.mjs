import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, chmodSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

// Teste de demonstração com dados fictícios: não configura isolamento do futuro pipeline.
test('processo sob outro usuário não lê arquivo privado fictício', t => {
  if (process.platform !== 'linux') return t.skip('Teste de permissão requer Linux e sudo sem senha.');
  const probe = spawnSync('sudo', ['-n', '-u', 'nobody', '--', '/usr/bin/id', '-u'], { encoding: 'utf8' });
  if (probe.status !== 0 || probe.stdout.trim() !== '65534') return t.skip('Usuário nobody ou sudo sem senha indisponível.');
  const base = mkdtempSync(join(tmpdir(), 'h1-isolamento-'));
  try {
    chmodSync(base, 0o755);
    const privateDir = join(base, 'private');
    mkdirSync(privateDir, { mode: 0o700 });
    const secret = join(privateDir, 'dummy.txt');
    writeFileSync(secret, 'MARCADOR_PRIVADO_FICTICIO', { mode: 0o600 });
    const publicModule = join(base, 'identificador.mjs');
    copyFileSync(resolve('core/h1.identificador.mjs'), publicModule);
    chmodSync(publicModule, 0o644);
    const candidates = [];
    for (const [mechanism, values] of Object.entries({ C0: [0], C1: [1,2,3,4], C2: [5,6,7,8], C3: [9,10,11,12] })) {
      for (const v of values) candidates.push({ mechanism, trajectory: Array(1000).fill(v) });
    }
    const publicInput = { observations: Array(1000).fill(1),
      samplingTimes: Array.from({ length: 1000 }, (_, i) => 200 + i * 0.2),
      publicCatalog: { referenceScale: 1, candidates }, calibration: { tauFit: 1, tauMargin: 0.1 } };
    const script = `import { readFileSync } from 'node:fs';
      import { identify } from ${JSON.stringify(pathToFileURL(publicModule).href)};
      let denied = false; try { readFileSync(${JSON.stringify(secret)}, 'utf8'); } catch(e) { denied = e.code === 'EACCES'; }
      let text = ''; for await (const c of process.stdin) text += c;
      process.stdout.write(JSON.stringify({ denied, prediction: identify(JSON.parse(text)), hasSecretEnv: Boolean(process.env.MARCADOR_PRIVADO_EXCLUSIVO) }));`;
    const child = spawnSync('sudo', ['-n', '-u', 'nobody', '--', process.execPath, '--input-type=module', '-e', script],
      { input: JSON.stringify(publicInput), encoding: 'utf8', maxBuffer: 1048576, env: { PATH: '/usr/bin:/bin' } });
    assert.equal(child.status, 0, child.stderr);
    const out = JSON.parse(child.stdout);
    assert.equal(out.denied, true);
    assert.equal(out.hasSecretEnv, false);
    assert.equal(out.prediction.status, 'IDENTIFIED');
    assert.equal(out.prediction.mechanism, 'C1');
    assert.ok(!child.stdout.includes('MARCADOR_PRIVADO_FICTICIO'));
    assert.ok(!child.stderr.includes('MARCADOR_PRIVADO_FICTICIO'));
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
