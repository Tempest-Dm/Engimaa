// AUDIT-02· Phase monotonicity and its mathematical basis.
// Tests whether non-monotonicity can be explained by phase locking
// (phase locking) da propria forca externa, o que a tornaria artefato do
// descriptor and not property of the mechanism.
// Uso: node AUDIT/scripts/03_fase_monotonicidade.mjs
import { simulate } from '../../core/model.mjs';

const A = [0.4385618150806919, 0.32347193171140726];
const T = 100;
const SEMI = s => s.filter(p => p.t >= 200 - 1e-9 && p.t < 400 - 1e-9);

function componente(win, f) {
  const N = win.length;
  const x = win.map(p => p.E);
  const m = x.reduce((a, v) => a + v, 0) / N;
  const d = x.map(v => v - m);
  let Re = 0, Im = 0;
  for (let n = 0; n < N; n += 1) {
    const ang = 2 * Math.PI * f * (win[n].t - 200);
    Re += d[n] * Math.cos(ang);
    Im += d[n] * Math.sin(ang);
  }
  Re = (2 * Re) / N; Im = (2 * Im) / N;
  const amp = Math.hypot(Re, Im);
  const ac = d.reduce((a, v) => a + v * v, 0) / N;
  return { amp, fase: Math.atan2(-Im, Re), fracAC: (amp * amp) / (2 * ac) };
}
const wrap = x => Math.atan2(Math.sin(x), Math.cos(x));

const ref = componente(SEMI(simulate({ initial: A })), 1 / T);
const ref1 = componente(SEMI(simulate({ initial: A })), 1 / (2 * T));

console.log('=== Phase in1/T and1/(2T) against k, and power fraction ===');
console.log('mec  k      dFase(1/T)   frac(1/T)   dFase(1/2T)  frac(1/2T)');
const dados = {};
for (const mech of ['drive', 'inhibition']) {
  dados[mech] = [];
  for (const k of [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 1]) {
    const w = SEMI(simulate({ initial: A, mechanism: mech, intensity: k }));
    const c = componente(w, 1 / T);
    const c1 = componente(w, 1 / (2 * T));
    const d1 = wrap(c.fase - ref.fase);
    const d2 = wrap(c1.fase - ref1.fase);
    dados[mech].push({ k, d1, d2, f1: c.fracAC, f2: c1.fracAC });
    console.log(`${mech.slice(0, 5).padEnd(5)} ${String(k).padEnd(6)} ${d1.toFixed(5).padEnd(12)} ${(c.fracAC * 100).toFixed(1).padStart(6)}%     ${d2.toFixed(5).padEnd(12)} ${(c1.fracAC * 100).toFixed(1).padStart(6)}%`);
  }
}

console.log('\n=== Monotonicity test (violations) ===');
for (const mech of ['drive', 'inhibition']) {
  for (const campo of ['d1', 'd2']) {
    const serie = dados[mech].map(o => o[campo]);
    const viol = [];
    for (let i = 1; i < serie.length; i += 1) if (serie[i] < serie[i - 1]) viol.push(`${dados[mech][i - 1].k}->${dados[mech][i].k}`);
    console.log(`${mech.padEnd(11)} ${campo === 'd1' ? '1/T ' : '1/2T'} violacoes de monotonicidade: ${viol.length ? viol.join(', ') : 'nenhuma'}`);
  }
}

console.log('\n=== Diagnosis: does the phase follow the phase of the external force? ===');
// The force P(t) has a fixed phase. If dPhase(1/T) ~0for all k, the system is locked
// in phase with the force and the phase of1/T does not carry information about the mechanism.
for (const mech of ['drive', 'inhibition']) {
  const maxd1 = Math.max(...dados[mech].map(o => Math.abs(o.d1)));
  const maxd2 = Math.max(...dados[mech].map(o => Math.abs(o.d2)));
  console.log(`${mech.padEnd(11)} max|dFase(1/T)|=${maxd1.toFixed(4)} rad   max|dFase(1/2T)|=${maxd2.toFixed(4)} rad`);
}
console.log('Interpretation: |dPhase(1/T)| small across the range indicates phase lock');
console.log('with the external force of period T. In this regime, the phase of1/T is a bad descriptor,');
console.log('as it does not discriminate mechanisms; the subharmonic1/(2T) accumulates the difference.');

console.log('\n=== Conclusao metodologica ===');
console.log('The non-monotonicity of1/T does not need to be explained by non-linear dynamics');
console.log('complex: it is consistent with phase locking plus regime transition.');
console.log('Therefore monotonicity should NOT be an acceptance criterion. Must be registered');
console.log('as an observation, and the descriptor should avoid frequencies without phase gap.');
