import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { verificarArvoreGit } from '../tools/h1.integridade.codigo.mjs';

function git(dir, args) {
  const p = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
  assert.equal(p.status, 0, p.stderr);
  return p.stdout.trim();
}

test('inspeciona commit e sujeira em repositório fictício, sem modificar o projeto', () => {
  const dir = mkdtempSync(join(tmpdir(), 'h1-git-test-'));
  try {
    git(dir, ['init', '-q']);
    git(dir, ['config', 'user.name', 'Teste']);
    git(dir, ['config', 'user.email', 'teste@example.invalid']);
    writeFileSync(join(dir, 'x.txt'), 'original\n');
    git(dir, ['add', 'x.txt']);
    git(dir, ['commit', '-q', '-m', 'fixture']);
    const commit = git(dir, ['rev-parse', 'HEAD']);
    assert.equal(verificarArvoreGit({ directory: dir, commit }), true);
    assert.throws(() => verificarArvoreGit({ directory: dir, commit: '0'.repeat(40) }), /divergente/);
    writeFileSync(join(dir, 'novo.txt'), 'untracked');
    assert.throws(() => verificarArvoreGit({ directory: dir, commit }), /limpa/);
    rmSync(join(dir, 'novo.txt'));
    writeFileSync(join(dir, 'x.txt'), 'modificado\n');
    assert.throws(() => verificarArvoreGit({ directory: dir, commit }), /limpa/);
    git(dir, ['add', 'x.txt']);
    assert.throws(() => verificarArvoreGit({ directory: dir, commit }), /limpa/);
    mkdirSync(join(dir, 'sub'));
    assert.throws(() => verificarArvoreGit({ directory: join(dir, 'sub'), commit }), /Raiz/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
