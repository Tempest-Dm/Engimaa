// Identificação por resíduo, SPEC §13.4–13.5. Não executa calibração nem simulação.
// A calibração recebida deve ser congelada externamente antes da avaliação final.
const CLASSES = new Set(['C0', 'C1', 'C2', 'C3']);

function keysExactly(object, allowed, name) {
  if (!object || typeof object !== 'object' || Array.isArray(object)) {
    throw new TypeError(`${name} deve ser um objeto.`);
  }
  for (const key of Object.keys(object)) {
    if (!allowed.includes(key)) throw new RangeError(`Campo não permitido em ${name}: ${key}`);
  }
  for (const key of allowed) {
    if (!Object.hasOwn(object, key)) throw new RangeError(`Campo ausente em ${name}: ${key}`);
  }
}

function finiteVector(vector, length, name) {
  if (!Array.isArray(vector) || vector.length !== length ||
      Array.from({ length }, (_, i) => Object.hasOwn(vector, i) && Number.isFinite(vector[i])).includes(false)) {
    throw new RangeError(`${name} deve conter ${length} números finitos.`);
  }
}

export function identify(input) {
  keysExactly(input, ['observations', 'samplingTimes', 'publicCatalog', 'calibration'], 'entrada');
  const { observations, samplingTimes, publicCatalog, calibration } = input;
  finiteVector(observations, 1000, 'observations');
  finiteVector(samplingTimes, 1000, 'samplingTimes');
  // A grade é verificada por tempo, não por índice presumido da trajetória completa.
  for (let i = 0; i < 1000; i++) {
    if (samplingTimes[i] < 200 || samplingTimes[i] >= 400 ||
        (i > 0 && samplingTimes[i] <= samplingTimes[i - 1]) ||
        Math.abs(samplingTimes[i] - (200 + i * 0.2)) > 1e-9) {
      throw new RangeError('samplingTimes deve ser a grade [200,400) com passo 0,2.');
    }
  }
  keysExactly(publicCatalog, ['referenceScale', 'candidates'], 'catálogo público');
  keysExactly(calibration, ['tauFit', 'tauMargin'], 'calibração');
  const { referenceScale, candidates } = publicCatalog;
  const { tauFit, tauMargin } = calibration;
  if (!Number.isFinite(referenceScale) || referenceScale <= 0 ||
      !Number.isFinite(tauFit) || tauFit < 0 ||
      !Number.isFinite(tauMargin) || tauMargin < 0) {
    throw new RangeError('Escala e limiares inválidos.');
  }
  if (!Array.isArray(candidates) || candidates.length !== 13) {
    throw new RangeError('O catálogo deve conter 13 candidatos.');
  }
  const minima = new Map();
  const counts = new Map();
  for (const candidate of candidates) {
    keysExactly(candidate, ['mechanism', 'trajectory'], 'candidato');
    const { mechanism, trajectory } = candidate;
    if (!CLASSES.has(mechanism)) throw new RangeError('Classe de candidato desconhecida.');
    finiteVector(trajectory, 1000, 'trajectory');
    let sum = 0;
    for (let i = 0; i < 1000; i++) sum += (observations[i] - trajectory[i]) ** 2;
    const residual = Math.sqrt(sum / 1000) / referenceScale;
    if (!Number.isFinite(residual)) throw new RangeError('Resíduo não finito.');
    counts.set(mechanism, (counts.get(mechanism) || 0) + 1);
    minima.set(mechanism, Math.min(minima.get(mechanism) ?? Infinity, residual));
  }
  if (counts.get('C0') !== 1 || ['C1', 'C2', 'C3'].some(c => counts.get(c) !== 4)) {
    throw new RangeError('O catálogo deve conter 1 candidato C0 e 4 de cada C1–C3.');
  }
  const ranked = [...minima.entries()].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
  const [winner, best] = ranked[0];
  const second = ranked[1][1];
  const status = best > tauFit ? 'NO_COMPATIBLE_MODEL' :
    second - best <= tauMargin ? 'AMBIGUOUS' : 'IDENTIFIED';
  return { status, mechanism: status === 'IDENTIFIED' ? winner : null,
    residuals: Object.fromEntries(ranked), bestResidual: best, margin: second - best };
}
