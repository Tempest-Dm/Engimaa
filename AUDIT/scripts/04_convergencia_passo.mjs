// AUDIT-02 · Estudo de convergencia independente de alinhamento de indices.
// Compare each step with a step half smaller, at the SAME physical instant,
// and checks whether the error rate corresponds to the expected order (2for measurement point).
// This test would have detected the AUDIT-01error A-3.
// Uso: node AUDIT/scripts/04_convergencia_passo.mjs
import { simulate } from '../../core/model.mjs';

const A = [0.4385618150806919, 0.32347193171140726];
const JANELA = [200, 400];

function amostraEm(serie, t) {
  const dt = serie[1].t - serie[0].t;
  const i = Math.round((t - serie[0].t) / dt);
  const p = serie[i];
  if (!p || Math.abs(p.t - t) > 1e-6) throw new Error(`no sample at t=${t}`);
  return p;
}

// error between h and h/2evaluated at grid instants of h
function erroEntre(mech, k, h, hFina) {
  const grosso = simulate({ initial: A, mechanism: mech, intensity: k, h });
  const fino = simulate({ initial: A, mechanism: mech, intensity: k, h: hFina });
  let e = 0;
  for (const p of grosso) {
    if (p.t < JANELA[0] - 1e-9 || p.t > JANELA[1] + 1e-9) continue;
    const q = amostraEm(fino, p.t);
    e = Math.max(e, Math.abs(p.E - q.E), Math.abs(p.I - q.I));
  }
  return e;
}

console.log('=== Refinement study: error ratio should be ~4per halving (order2) ===');
console.log('mecanismo   k      e(h)        e(h/2)      e(h/4)      razao1   razao2');
for (const [mech, k] of [['reference', 0], ['drive', 0.5], ['inhibition', 0.5]]) {
  const e1 = erroEntre(mech, k, 0.2, 0.1);
  const e2 = erroEntre(mech, k, 0.1, 0.05);
  const e3 = erroEntre(mech, k, 0.05, 0.025);
  console.log(`${mech.padEnd(11)} ${String(k).padEnd(6)} ${e1.toExponential(3).padEnd(11)} ${e2.toExponential(3).padEnd(11)} ${e3.toExponential(3).padEnd(11)} ${(e1 / e2).toFixed(2).padEnd(8)} ${(e2 / e3).toFixed(2)}`);
}

console.log('\n=== Estimated absolute error of midpoint h=0,2(Richardson) ===');
for (const [mech, k] of [['reference', 0], ['drive', 0.25], ['drive', 0.5], ['inhibition', 0.25], ['inhibition', 0.5]]) {
  const e1 = erroEntre(mech, k, 0.2, 0.1);
  const extr = e1 / 3; // h error = |h - h/2| / (2^p -1) with p=2
  console.log(`${mech.padEnd(11)}k=${String(k).padEnd(5)}|PM(h)-PM(h/2)|=${e1.toExponential(3)}estimated error of PM(h)=${extr.toExponential(3)}`);
}

console.log('\n=== Why the error in A-3could not be discretization ===');
console.log('If the4,2e-1error in C1 k=0,25was a discretization error, h halving');
console.log('would reduce it by ~4. The ratio noted above shows that the real error is ~2,5e-4,');
console.log('e que a diferenca de 4,2e-1 vem de comparar instantes fisicos diferentes.');
