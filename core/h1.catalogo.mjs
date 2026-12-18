// Catálogo determinístico de H1-A. RK4 para a trajetória; amostragem pública a cada 0,2 UT.
// h=0,005 permite a verificação por refinamento; esta função não certifica precisão.
import { NOMINAL, alteredParameters, makeParameters, rk4Step, warmUp } from './model.mjs';

const GRID = Object.freeze([0.25, 0.5, 0.75, 1]);
const SPECS = Object.freeze([
  ['C0', 0], ...['C1', 'C2', 'C3'].flatMap(c => GRID.map(k => [c, k])),
]);

function parametersFor(mechanism, k) {
  if (mechanism === 'C0') return alteredParameters(NOMINAL, 'reference', 0);
  if (mechanism === 'C1') return alteredParameters(NOMINAL, 'drive', k);
  if (mechanism === 'C2') return alteredParameters(NOMINAL, 'inhibition', k);
  // C3 está definido em SPEC §5; não altera a API do modelo legado.
  return makeParameters({ ...NOMINAL, wEE: NOMINAL.wEE * (1 + 0.45 * k) });
}

function trajectory(initial, changed, h) {
  const total = Math.round(400 / h);
  const onset = Math.round(200 / h);
  const stride = Math.round(0.2 / h);
  let state = [...initial];
  const values = [];
  for (let i = 0; i <= total; i++) {
    if (i >= onset && i < total && (i - onset) % stride === 0) values.push(state[0]);
    if (i < total) state = rk4Step(state, i * h, h, i < onset ? NOMINAL : changed);
  }
  return values;
}

export function createCatalog({ phase = 'A', h = 0.01 } = {}) {
  if (phase !== 'A' && phase !== 'B') throw new RangeError('Fase deve ser A ou B.');
  if (h !== 0.01 && h !== 0.005) throw new RangeError('Passo deve ser 0,01 ou 0,005.');
  const initialA = warmUp();
  const initial = phase === 'A' ? initialA : warmUp([0.1, 0.1]);
  const candidates = SPECS.map(([mechanism, k]) => ({
    mechanism, trajectory: trajectory(initial, parametersFor(mechanism, k), h),
  }));
  // A normalização é sempre pela referência nominal A, inclusive no catálogo B.
  const nominalA = phase === 'A' ? candidates[0].trajectory : trajectory(initialA, NOMINAL, h);
  const referenceScale = Math.sqrt(nominalA.reduce((sum, x) => sum + x * x, 0) / nominalA.length);
  return { samplingTimes: Array.from({ length: 1000 }, (_, i) => 200 + i * 0.2),
    publicCatalog: { referenceScale, candidates } };
}
