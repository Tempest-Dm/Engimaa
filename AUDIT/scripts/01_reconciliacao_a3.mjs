// AUDIT-02 · Reconciliacao do achado A-3 (divergencia de 3 ordens de grandeza).
// Requer: core/model.mjs do repositorio (blob 67da11351003c530ab7251f887e88bd3d149fa1c).
// Uso: node AUDIT/scripts/01_reconciliacao_a3.mjs
import { simulate } from '../../core/model.mjs';

const A = [0.4385618150806919, 0.32347193171140726];
const SEMIABERTA = s => s.filter(p => p.t >= 200 - 1e-9 && p.t < 400 - 1e-9);

console.log('=== Diagnostico do alinhamento temporal ===');
const pm = simulate({ initial: A, mechanism: 'drive', intensity: 0.25 });
const rk = simulate({ initial: A, mechanism: 'drive', intensity: 0.25, method: 'rk4', h: 0.01 });
const wpm = SEMIABERTA(pm), wrk = SEMIABERTA(rk);
console.log(`PM h=0,2 : ${wpm.length} amostras, t[0]=${wpm[0].t}, t[500]=${wpm[500].t}`);
console.log(`RK4 h=0,01: ${wrk.length} amostras, t[0]=${wrk[0].t}, t[500]=${wrk[500].t}`);
console.log('=> o indice i do PM corresponde ao indice 20i do RK4, nao ao indice i.\n');

let errI = 0, errAlinhado = 0;
for (let i = 0; i < wpm.length; i += 1) {
  errI = Math.max(errI, Math.abs(wpm[i].E - wrk[i].E));
  errAlinhado = Math.max(errAlinhado, Math.abs(wpm[i].E - wrk[20 * i].E));
}
console.log(`(a) comparacao i<->i   [METODO USADO NO AUDIT-01]: max|dE| = ${errI.toExponential(6)}`);
console.log(`(b) comparacao i<->20i [CORRETO]                  : max|dE| = ${errAlinhado.toExponential(6)}`);
console.log(`inflacao do erro no metodo (a): ${(errI / errAlinhado).toFixed(0)}x\n`);

console.log('=== Recalculo completo, comparacao alinhada (janela semiaberta [200,400)) ===');
console.log('mecanismo   k      erro max E        erro max I        dentro de 0,005');
for (const mech of ['drive', 'inhibition']) {
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const p = SEMIABERTA(simulate({ initial: A, mechanism: mech, intensity: k }));
    const r = SEMIABERTA(simulate({ initial: A, mechanism: mech, intensity: k, method: 'rk4', h: 0.01 }));
    let eE = 0, eI = 0;
    for (let i = 0; i < p.length; i += 1) {
      const j = 20 * i;
      eE = Math.max(eE, Math.abs(p[i].E - r[j].E));
      eI = Math.max(eI, Math.abs(p[i].I - r[j].I));
    }
    const ok = Math.max(eE, eI) < 0.005 ? 'SIM' : 'NAO';
    console.log(`${mech.padEnd(11)} ${String(k).padEnd(6)} ${eE.toExponential(6).padEnd(17)} ${eI.toExponential(6).padEnd(17)} ${ok}`);
  }
}

console.log('\n=== Posicao do erro maximo (mostra que o erro e de longo prazo) ===');
for (const [mech, k] of [['drive', 0.25], ['drive', 1], ['inhibition', 0.25], ['inhibition', 1]]) {
  const p = SEMIABERTA(simulate({ initial: A, mechanism: mech, intensity: k }));
  const r = SEMIABERTA(simulate({ initial: A, mechanism: mech, intensity: k, method: 'rk4', h: 0.01 }));
  let mx = 0, at = 0;
  for (let i = 0; i < p.length; i += 1) {
    const d = Math.abs(p[i].E - r[20 * i].E);
    if (d > mx) { mx = d; at = p[i].t; }
  }
  console.log(`${mech.padEnd(11)} k=${String(k).padEnd(5)} erro=${mx.toExponential(3)} em t=${at.toFixed(1)} (${((at - 200) / 2).toFixed(0)}% da janela)`);
}

console.log('\n=== Efeito do mecanismo contra erro do integrador ===');
console.log('mecanismo   k      efeito max|E|     erro alinhado     razao erro/efeito');
for (const mech of ['drive', 'inhibition']) {
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const ref = SEMIABERTA(simulate({ initial: A }));
    const alt = SEMIABERTA(simulate({ initial: A, mechanism: mech, intensity: k }));
    const rka = SEMIABERTA(simulate({ initial: A, mechanism: mech, intensity: k, method: 'rk4', h: 0.01 }));
    let eff = 0, ie = 0;
    for (let i = 0; i < ref.length; i += 1) {
      eff = Math.max(eff, Math.abs(alt[i].E - ref[i].E));
      ie = Math.max(ie, Math.abs(alt[i].E - rka[20 * i].E));
    }
    console.log(`${mech.padEnd(11)} ${String(k).padEnd(6)} ${eff.toExponential(4).padEnd(17)} ${ie.toExponential(4).padEnd(18)} ${(ie / eff * 100).toFixed(3)}%`);
  }
}
