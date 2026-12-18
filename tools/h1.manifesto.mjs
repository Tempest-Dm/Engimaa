// Manifesto PRIVADO em memória. Não gera observações, chave ou arquivos.
// Não enviar esta estrutura ao identificador; ela contém a associação execução–estrato.
import { createHmac } from 'node:crypto';
import { derivarIdentidade, PROTOCOLO } from './h1.sementes.mjs';

const PHASES = ['A', 'B'];
const PARTITIONS = [['desenvolvimento', 100], ['calibracao', 200], ['teste', 500]];
const CANDIDATES = [['C0', 0], ...['C1', 'C2', 'C3'].flatMap(c => [0.25, 0.5, 0.75, 1].map(k => [c, k]))];

// Sorteios são injetáveis para testes; produção usa somente a fonte HMAC abaixo.
export function embaralharLista(list, next32) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const range = i + 1;
    const limit = Math.floor(0x100000000 / range) * range;
    let word;
    do {
      word = next32();
      if (!Number.isInteger(word) || word < 0 || word > 0xffffffff) throw new RangeError('Sorteio uint32 inválido.');
    } while (word >= limit);
    const j = word % range;
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function shuffledStrata(key, phase, partition, count) {
  const list = CANDIDATES.flatMap(([mechanism, intensity]) =>
    [1, 2, 3, 4, 5].flatMap(level => Array.from({ length: count }, () => ({ mechanism, intensity, level }))));
  let counter = 0;
  let bytes = Buffer.alloc(0);
  let offset = 0;
  function uint32() {
    if (offset >= bytes.length) {
      const message = JSON.stringify([PROTOCOLO, 'alocacao', phase, partition, counter++]);
      bytes = createHmac('sha256', key).update(message, 'utf8').digest();
      offset = 0;
    }
    const value = bytes.readUInt32BE(offset);
    offset += 4;
    return value;
  }
  return embaralharLista(list, uint32);
}

// A função de derivação injetável serve a testes; o construtor usa a implementação real.
export function reservarIdentidade(key, request, seeds, streams, derive = derivarIdentidade) {
  for (let attempt = 0; attempt <= 10000; attempt++) {
    const identity = derive(key, { ...request, attempt });
    if (!seeds.has(identity.seed.toString()) && !streams.has(identity.stream.toString())) {
      seeds.add(identity.seed.toString());
      streams.add(identity.stream.toString());
      return { ...identity, attempt };
    }
  }
  throw new Error('Não foi possível resolver colisão de identidade.');
}

export function criarManifestoPrivado(key) {
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new RangeError('Chave deve ter 32 bytes.');
  const seeds = new Set();
  const streams = new Set();
  const executions = [];
  // Ordem fixa também determina a resolução de colisões, antes de gerar observações.
  for (const phase of PHASES) for (const [partition, count] of PARTITIONS) {
    // B é apenas avaliação separada com limiares congelados de A, não uma nova busca.
    if (phase === 'B' && partition !== 'teste') continue;
    const strata = shuffledStrata(key, phase, partition, count);
    for (let position = 0; position < strata.length; position++) {
      const identity = reservarIdentidade(key, { phase, partition, position }, seeds, streams);
      const { attempt } = identity;
      const { mechanism, intensity, level } = strata[position];
      executions.push({ phase, partition, position, attempt,
        seed: identity.seed.toString(16).padStart(16, '0'),
        stream: identity.stream.toString(16).padStart(16, '0'), mechanism, intensity, level });
    }
  }
  return { protocol: PROTOCOLO, executions };
}
