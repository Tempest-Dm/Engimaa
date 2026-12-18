// Gravação PRIVADA explícita; não cria chave e não faz backup, criptografia ou publicação.
// Protege contra sobrescrita, não contra adversário local com acesso à conta ou ao host.
import { constants, openSync, writeFileSync, fsyncSync, closeSync, realpathSync, statSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const repo = realpathSync(join(dirname(fileURLToPath(import.meta.url)), '..'));

export function gravarPrivadoNovo(directory, name, bytes) {
  if (process.platform !== 'linux' || typeof process.getuid !== 'function') throw new Error('Custódia local requer Linux.');
  if (typeof directory !== 'string' || !isAbsolute(directory) || typeof name !== 'string' ||
      !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(name) || !Buffer.isBuffer(bytes) || !bytes.length) {
    throw new RangeError('Diretório absoluto, nome simples e bytes são obrigatórios.');
  }
  const dir = realpathSync(directory);
  const rel = relative(repo, dir);
  if (rel === '' || (!rel.startsWith('..' + sep) && rel !== '..' && !isAbsolute(rel))) {
    throw new Error('O diretório privado não pode estar no repositório público.');
  }
  const info = statSync(dir);
  if (!info.isDirectory() || info.uid !== process.getuid() || (info.mode & 0o077) !== 0) {
    throw new Error('Diretório privado deve pertencer ao usuário e não permitir acesso ao grupo ou outros.');
  }
  const path = join(dir, name);
  const fd = openSync(path, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW, 0o600);
  try {
    writeFileSync(fd, bytes);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  const saved = readFileSync(path);
  if (!saved.equals(bytes)) throw new Error('Verificação após gravação falhou.');
  return createHash('sha256').update(saved).digest('hex');
}
