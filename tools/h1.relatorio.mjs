// Integra aproximação JS ao diagnóstico racional aprovado. Sem autenticação dos dados,
// sem custódia, sem sandbox do identificador e sem autorização de execução experimental.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { avaliarEstratos } from './h1.inferencia.mjs';

const script = join(dirname(fileURLToPath(import.meta.url)), '..', 'AUDIT', 'scripts', '09_verificacao_sequencial.py');

export function relatarEstratos(strata, n, { run = spawnSync } = {}) {
  const { status: statusAproximado, ...estatistica } = avaliarEstratos(strata, n);
  // Somente contagens explícitas: nenhum metadado privado é entregue ao subprocesso.
  const estratos = strata.map(({ candidato, nivel, aceitos, erros }) => ({ candidato, nivel, aceitos, erros }));
  let rational;
  try {
    const process = run('python3', ['-I', script], { input: JSON.stringify({ n, estratos }),
      encoding: 'utf8', timeout: 920000, maxBuffer: 1024 * 1024, env: { PATH: '/usr/bin:/bin', LANG: 'C.UTF-8' } });
    if (process.status !== 0 || process.error) throw new Error('Verificação indisponível.');
    rational = JSON.parse(process.stdout);
  } catch {
    return { estatistica, statusAproximado, verificacao: { status: 'FALHA_EXECUCAO' }, conclusao: 'INCONCLUSIVA' };
  }
  const outcomes = { NAO_POSITIVO_COM_COBERTURA_POSITIVA: 'META_DEMONSTRADA', POSITIVO: 'META_NAO_DEMONSTRADA',
    COBERTURA_ZERO_EXATA: 'META_NAO_DEMONSTRADA', INCONCLUSIVO: 'INCONCLUSIVA', FALHA_EXECUCAO: 'INCONCLUSIVA' };
  if (!rational || !Object.hasOwn(outcomes, rational.status) || !Array.isArray(rational.tentativas)) {
    return { estatistica, statusAproximado, verificacao: { status: 'FALHA_EXECUCAO' }, conclusao: 'INCONCLUSIVA' };
  }
  const allowedBits = [8, 16, 32, 64];
  const attempts = rational.tentativas;
  const valid = attempts.length <= allowedBits.length && attempts.every((a, i) => a && a.bits === allowedBits[i] &&
    ['POSITIVO', 'NAO_POSITIVO_COM_COBERTURA_POSITIVA', 'COBERTURA_ZERO_EXATA', 'INCONCLUSIVO'].includes(a.sinal) &&
    ['d_min_numerador', 'd_max_numerador', 'denominador'].every(k => typeof a[k] === 'string' && /^-?\d+$/.test(a[k])) &&
    BigInt(a.denominador) === 65n * (1n << BigInt(a.bits)) && BigInt(a.d_min_numerador) <= BigInt(a.d_max_numerador) &&
    (a.sinal !== 'POSITIVO' || BigInt(a.d_min_numerador) > 0n) &&
    (a.sinal !== 'NAO_POSITIVO_COM_COBERTURA_POSITIVA' ||
      (BigInt(a.d_max_numerador) <= 0n && estratos.some(s => s.aceitos > 0))) &&
    (a.sinal !== 'COBERTURA_ZERO_EXATA' || estratos.every(s => s.aceitos === 0)) &&
    (i === attempts.length - 1 || a.sinal === 'INCONCLUSIVO'));
  const resolved = ['POSITIVO', 'NAO_POSITIVO_COM_COBERTURA_POSITIVA', 'COBERTURA_ZERO_EXATA'].includes(rational.status);
  if (!valid || (resolved && (!attempts.length || attempts.at(-1).sinal !== rational.status))) {
    return { estatistica, statusAproximado, verificacao: { status: 'FALHA_EXECUCAO' }, conclusao: 'INCONCLUSIVA' };
  }
  const verificacao = { status: rational.status,
    tentativas: attempts.map(({ sinal, d_min_numerador, d_max_numerador, denominador, bits }) =>
      ({ sinal, d_min_numerador, d_max_numerador, denominador, bits })) };
  if (['TEMPO_ESGOTADO', 'PRECISAO_ESGOTADA'].includes(rational.motivo)) verificacao.motivo = rational.motivo;
  return { estatistica, statusAproximado, verificacao, conclusao: outcomes[rational.status] };
}
