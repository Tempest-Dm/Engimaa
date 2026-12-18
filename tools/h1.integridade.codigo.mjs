// Verificação local de Git; NÃO autentica repositório remoto, runtime, arquivos ignorados
// nem garante ausência de alterações após a checagem. Não autoriza o experimento.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { isAbsolute } from 'node:path';

function git(directory, args) {
  const p = spawnSync('/usr/bin/git', ['--no-optional-locks', '-c', 'core.fsmonitor=false',
    '-c', 'core.pager=cat', '-C', directory, ...args], { encoding: 'utf8',
    env: { PATH: '/usr/bin:/bin', LANG: 'C', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' } });
  if (p.error || p.status !== 0) throw new Error('Falha na verificação Git local.');
  return p.stdout;
}

export function verificarArvoreGit({ directory, commit }) {
  if (typeof directory !== 'string' || !isAbsolute(directory) ||
      typeof commit !== 'string' || !/^[0-9a-f]{40}$/.test(commit)) throw new RangeError('Diretório ou commit inválido.');
  const dir = realpathSync(directory);
  const top = realpathSync(git(dir, ['rev-parse', '--show-toplevel']).trim());
  if (dir !== top || git(dir, ['rev-parse', '--verify', 'HEAD']).trim() !== commit) {
    throw new Error('Raiz ou commit Git divergente.');
  }
  // Inclui alterações de índice, tracked e arquivos não rastreados não ignorados.
  if (git(dir, ['status', '--porcelain=v1', '--untracked-files=all', '-z']) !== '') {
    throw new Error('Árvore Git não está limpa.');
  }
  return true;
}
