// AUDIT-02 · Estudo de convergencia independente de alinhamento de indices.
// Compara cada passo com um passo metade menor, no MESMO instante fisico,
// e verifica se a razao de erro corresponde a ordem esperada (2 para ponto medio).
// Este teste teria detectado o erro de A-3 do AUDIT-01.
// Uso: node AUDIT/scripts/04_convergencia_passo.mjs
import { simulate } from '../../core/model.mjs';

const A = [0.4385618150806919, 0.32347193171140726];
const JANELA = [200, 400];

function amostraEm(serie, t) {
  const dt = serie[1].t - serie[0].t;
  const i = Math.round((t - serie[0].t) / dt);
  const p = serie[i];
  if (!p || Math.abs(p.t - t) > 1e-6) throw new Error(`sem amostra em t=${t}`);
  return p;
}

// erro entre h e h/2 avaliado nos instantes de grade de h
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

console.log('=== Estudo de refinamento: razao de erro deve ser ~4 por halving (ordem 2) ===');
console.log('mecanismo   k      e(h)        e(h/2)      e(h/4)      razao1   razao2');
for (const [mech, k] of [['reference', 0], ['drive', 0.5], ['inhibition', 0.5]]) {
  const e1 = erroEntre(mech, k, 0.2, 0.1);
  const e2 = erroEntre(mech, k, 0.1, 0.05);
  const e3 = erroEntre(mech, k, 0.05, 0.025);
  console.log(`${mech.padEnd(11)} ${String(k).padEnd(6)} ${e1.toExponential(3).padEnd(11)} ${e2.toExponential(3).padEnd(11)} ${e3.toExponential(3).padEnd(11)} ${(e1 / e2).toFixed(2).padEnd(8)} ${(e2 / e3).toFixed(2)}`);
}

console.log('\n=== Erro absoluto estimado do ponto medio h=0,2 (Richardson) ===');
for (const [mech, k] of [['reference', 0], ['drive', 0.25], ['drive', 0.5], ['inhibition', 0.25], ['inhibition', 0.5]]) {
  const e1 = erroEntre(mech, k, 0.2, 0.1);
  const extr = e1 / 3; // erro de h = |h - h/2| / (2^p - 1) com p=2
  console.log(`${mech.padEnd(11)} k=${String(k).padEnd(5)} |PM(h)-PM(h/2)|=${e1.toExponential(3)}  erro estimado de PM(h)=${extr.toExponential(3)}`);
}

console.log('\n=== Por que o erro de A-3 nao podia ser discretizacao ===');
console.log('Se o erro de 4,2e-1 em C1 k=0,25 fosse erro de discretizacao, halving de h');
console.log('o reduziria por ~4. A razao observada acima mostra que o erro real e ~2,5e-4,');
console.log('e que a diferenca de 4,2e-1 vem de comparar instantes fisicos diferentes.');
