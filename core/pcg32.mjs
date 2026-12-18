// PCG-XSH-RR 64/32, versão 1. Estado e fluxo são inteiros sem sinal de 64 bits.
// A inicialização segue pcg32_srandom_r: avanço, soma da semente, avanço.
// Uniformes usam (u32 + 0,5) / 2^32, no intervalo aberto (0,1).
// Box–Muller consome dois uniformes por par e entrega primeiro o cosseno.

const MASK64 = (1n << 64n) - 1n;
const MULTIPLIER = 6364136223846793005n;
const TWO32 = 4294967296;

function u64(value, name) {
  if (typeof value !== 'bigint' || value < 0n || value > MASK64) {
    throw new RangeError(`${name} deve ser um BigInt sem sinal de 64 bits.`);
  }
  return value;
}

export const PCG32_VERSION = 'pcg-xsh-rr-64-32-box-muller-v1';

export function createPcg32(seed, stream) {
  u64(seed, 'Semente');
  // O incremento ímpar contém 63 bits de identificador de fluxo, não 64.
  if (typeof stream !== 'bigint' || stream < 0n || stream >= (1n << 63n)) {
    throw new RangeError('Fluxo deve ser um BigInt sem sinal de 63 bits.');
  }
  let state = 0n;
  const increment = (stream << 1n) | 1n;
  let spare;

  function nextUint32() {
    const old = state;
    state = (old * MULTIPLIER + increment) & MASK64;
    const x = Number((((old >> 18n) ^ old) >> 27n) & 0xffffffffn);
    const rotation = Number(old >> 59n);
    return ((x >>> rotation) | (x << ((-rotation) & 31))) >>> 0;
  }
  nextUint32();
  state = (state + seed) & MASK64;
  nextUint32();

  function uniform() {
    return (nextUint32() + 0.5) / TWO32;
  }
  function normal() {
    if (spare !== undefined) {
      const value = spare;
      spare = undefined;
      return value;
    }
    const radius = Math.sqrt(-2 * Math.log(uniform()));
    const angle = 2 * Math.PI * uniform();
    spare = radius * Math.sin(angle);
    return radius * Math.cos(angle);
  }
  return Object.freeze({ nextUint32, uniform, normal });
}
