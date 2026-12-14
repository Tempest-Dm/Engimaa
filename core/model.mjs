// Simplified E/I model, without refractoriness.
// Written from SPEC.md v1.1; no DOM dependencies.

export const NOMINAL = Object.freeze({
  tauE: 10,
  tauI: 20,
  wEE: 10,
  wEI: 10,
  wIE: 10,
  wII: 2,
  thetaE: 2.5,
  thetaI: 3,
  P0: 1.5,
  A: 0.35,
  T: 100,
  b: 0,
});

export const PROTOCOL = Object.freeze({
  duration: 400,
  onset: 200,
  step: 0.2,
});

export function makeParameters(overrides = {}) {
  if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
    throw new TypeError('Parameters must be an object.');
  }

  for (const key of Object.keys(overrides)) {
    if (!Object.hasOwn(NOMINAL, key)) {
      throw new RangeError('Unknown parameter: ' + key);
    }
  }

  const result = { ...NOMINAL, ...overrides };

  for (const [key, value] of Object.entries(result)) {
    if (!Number.isFinite(value)) {
      throw new RangeError('Non-finite parameter: ' + key);
    }
  }

  for (const key of ['tauE', 'tauI', 'T']) {
    if (result[key] <= 0) {
      throw new RangeError('Parameter must be positive: ' + key);
    }
  }

  for (const key of ['wEE', 'wEI', 'wIE', 'wII']) {
    if (result[key] < 0) {
      throw new RangeError('Weight must be non-negative: ' + key);
    }
  }

  return Object.freeze(result);
}

export function sigmoid(z) {
  return 1 / (1 + Math.exp(-z));
}

export function stimulus(t, p = NOMINAL) {
  return p.P0 + p.A * Math.sin(2 * Math.PI * t / p.T);
}

// The input u is a dimensionless external command.
// During a step, the control policy keeps u constant.
export function derivative(state, t, p = NOMINAL, u = 0) {
  const [E, I] = state;
  const inputE = p.wEE * E - p.wEI * I
    + stimulus(t, p) + (p.b - p.thetaE) + u;
  const inputI = p.wIE * E - p.wII * I - p.thetaI;

  return [
    (-E + sigmoid(inputE)) / p.tauE,
    (-I + sigmoid(inputI)) / p.tauI,
  ];
}

function addScaled(state, slope, scale) {
  return state.map((value, i) => value + scale * slope[i]);
}

function validateStep(state, t, h, u) {
  if (!Array.isArray(state) || state.length !== 2
      || !state.every(Number.isFinite)) {
    throw new TypeError('State must contain finite E and I.');
  }

  if (!Number.isFinite(t) || !Number.isFinite(h) || h <= 0
      || !Number.isFinite(u)) {
    throw new RangeError('Invalid time, step or command.');
  }
}

export function midpointStep(state, t, h, p = NOMINAL, u = 0) {
  validateStep(state, t, h, u);
  const k1 = derivative(state, t, p, u);
  const middle = addScaled(state, k1, h / 2);
  const k2 = derivative(middle, t + h / 2, p, u);

  return addScaled(state, k2, h);
}

export function rk4Step(state, t, h, p = NOMINAL, u = 0) {
  validateStep(state, t, h, u);
  const k1 = derivative(state, t, p, u);
  const k2 = derivative(addScaled(state, k1, h / 2), t + h / 2, p, u);
  const k3 = derivative(addScaled(state, k2, h / 2), t + h / 2, p, u);
  const k4 = derivative(addScaled(state, k3, h), t + h, p, u);

  return state.map((value, i) => value
    + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6);
}

export function alteredParameters(p, mechanism, intensity) {
  if (!Number.isFinite(intensity) || intensity < 0) {
    throw new RangeError('Intensity must be finite and not negative.');
  }

  switch (mechanism) {
    case 'reference':
      if (intensity !== 0) {
        throw new RangeError('The reference requires zero intensity.');
      }
      return makeParameters(p);
    case 'drive':
      return makeParameters({ ...p, b: p.b + intensity });
    case 'inhibition':
      return makeParameters({ ...p, wEI: NOMINAL.wEI * (1 - 0.45 * intensity) });
    default:
      throw new RangeError('Mechanism not defined at this stage.');
  }
}

function alignedSteps(time, h) {
  const count = Math.round(time / h);
  if (!Number.isSafeInteger(count)
      || Math.abs(count * h - time) > 1e-9) {
    throw new RangeError('Step must align duration and start of change.');
  }
  return count;
}

// Nominal warm-up separate from the protocol: 3000 UT, midpoint, h = 0.2.
// The origin (0,0) defines A; (0.1,0.1) allows you to check B separately.
export function warmUp(initial = [0, 0]) {
  if (!Array.isArray(initial) || initial.length !== 2
      || !initial.every(v => Number.isFinite(v) && v >= 0 && v <= 1)) {
    throw new RangeError('Invalid initial warm-up state.');
  }

  const h = PROTOCOL.step;
  const total = alignedSteps(3000, h);
  let state = [...initial];

  for (let n = 0; n < total; n += 1) {
    state = midpointStep(state, n * h, h, NOMINAL, 0);
  }

  return state;
}

// Official reference: initial = warmUp(), reference phase A from SPEC section 4.
// For robustness, provide warmUp([0.1, 0.1]), reference phase B, separately.
// The caller provides the warmed state; simulate does not repeat the warm-up.
// Deterministic simulation, without noise or control policy.
// The change starts from t =200, exactly, because the step starting from t =200already uses the changed parameters.
export function simulate({
  initial,
  parameters = {},
  mechanism = 'reference',
  intensity = 0,
  method = 'midpoint',
  h = PROTOCOL.step,
} = {}) {
  if (!Array.isArray(initial) || initial.length !== 2
      || !initial.every(v => Number.isFinite(v) && v >= 0 && v <= 1)) {
    throw new RangeError('Informe E(0) e I(0) no intervalo [0, 1].');
  }

  if (!Number.isFinite(h) || h <= 0) {
    throw new RangeError('Invalid step.');
  }

  const step = method === 'midpoint' ? midpointStep
    : method === 'rk4' ? rk4Step : null;

  if (!step) {
    throw new RangeError('Integrador desconhecido.');
  }

  const total = alignedSteps(PROTOCOL.duration, h);
  const onset = alignedSteps(PROTOCOL.onset, h);
  const baseline = makeParameters(parameters);
  const changed = alteredParameters(baseline, mechanism, intensity);
  const series = [];
  let state = [...initial];

  for (let n = 0; n <= total; n += 1) {
    const t = n * h;
    series.push({ t, E: state[0], I: state[1] });

    if (n === total) {
      break;
    }

    state = step(state, t, h, n < onset ? baseline : changed);

    if (!state.every(Number.isFinite)) {
      throw new Error('Integration produced non-finite state.');
    }
  }

  return series;
}
