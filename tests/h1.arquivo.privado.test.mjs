import test from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, lstatSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { gravarPrivadoNovo } from '../tools/h1.arquivo.privado.mjs';

test('arquivos fictícios são privados e não são sobrescritos', t => {
  if (process.platform !== 'linux') return t.skip('A implementação exige Linux.');
  const dir = mkdtempSync(join(tmpdir(), 'h1-private-test-'));
  try {
    const bytes = Buffer.from('segredo de teste, sem valor experimental');
    const digest = gravarPrivadoNovo(dir, 'manifesto.json', bytes);
    assert.equal(digest, createHash('sha256').update(bytes).digest('hex'));
    assert.deepEqual(readFileSync(join(dir, 'manifesto.json')), bytes);
    assert.equal(lstatSync(join(dir, 'manifesto.json')).mode & 0o077, 0);
    assert.throws(() => gravarPrivadoNovo(dir, 'manifesto.json', Buffer.from('outro')), /EEXIST/);
    assert.deepEqual(readFileSync(join(dir, 'manifesto.json')), bytes);
    symlinkSync(join(dir, 'manifesto.json'), join(dir, 'link'));
    assert.throws(() => gravarPrivadoNovo(dir, 'link', bytes));
    assert.throws(() => gravarPrivadoNovo(dir, '../fora', bytes), RangeError);
    assert.throws(() => gravarPrivadoNovo(resolve('.'), 'teste', bytes), /repositório/);
    chmodSync(dir, 0o755);
    assert.throws(() => gravarPrivadoNovo(dir, 'outro', bytes), /Diretório privado/);
  } finally {
    chmodSync(dir, 0o700);
    rmSync(dir, { recursive: true, force: true });
  }
});
