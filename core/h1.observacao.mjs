// Operador de observação sintética; entradas privadas nunca são devolvidas.
import { createPcg32 } from './pcg32.mjs';

export const NIVEIS_RUIDO = Object.freeze([0, 0.01, 0.025, 0.05, 0.10, 0.20]);

export function gerarObservacao({ trajectory, referenceScale, level, seed, stream }) {
  if (!Array.isArray(trajectory) || trajectory.length !== 1000 ||
      Array.from({ length: 1000 }, (_, i) => Object.hasOwn(trajectory, i) && Number.isFinite(trajectory[i])).includes(false)) {
    throw new RangeError('Trajetória deve conter 1000 valores finitos.');
  }
  if (!Number.isFinite(referenceScale) || referenceScale <= 0 ||
      !Number.isInteger(level) || level < 0 || level >= NIVEIS_RUIDO.length) {
    throw new RangeError('Escala ou nível de ruído inválido.');
  }
  // R0 não consome pseudoaleatórios e não necessita de semente.
  if (level === 0) return [...trajectory];
  const rng = createPcg32(seed, stream);
  const sigma = NIVEIS_RUIDO[level] * referenceScale;
  const observations = trajectory.map(x => x + sigma * rng.normal());
  if (!observations.every(Number.isFinite)) throw new RangeError('Observação não finita.');
  return observations;
}
