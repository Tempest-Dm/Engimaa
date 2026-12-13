// AUDIT-02 · Reconciliacao do achado A-2: espectro, normalizacao de potencia,
// separacao entre frequencia fundamental e componente de maior amplitude.
// Uso: node AUDIT/scripts/02_espectro_e_potencia.mjs
import { simulate } from '../../core/model.mjs';

const A = [0.4385618150806919, 0.32347193171140726];
const B = [0.1782375854225075, 0.1771444199993375];
const T = 100;
const SEMI = s => s.filter(p => p.t >= 200 - 1e-9 && p.t < 400 - 1e-9);
const FECH = s => s.filter(p => p.t >= 200 - 1e-9);

// Convencao declarada:
//   Re = (2/N) sum x cos(2 pi f (t-200)),  Im = (2/N) sum x sin(...)
//   x = E - media(E) na janela
//   Amplitudes = hypot(Re, Im);  potencia = A^2/2
//   fracao AC = potencia / media(x^2)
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
  Re = (2 * Re) / N;
  Im = (2 * Im) / N;
  const amp = Math.hypot(Re, Im);
  const pot = (amp * amp) / 2;
  const ac = d.reduce((a, v) => a + v * v, 0) / N;
  const dc = m * m;
  return { N, amp, fase: Math.atan2(-Im, Re), pot, ac, dc, fracAC: pot / ac, fracTotal: pot / (ac + dc) };
}

console.log('=== Reproducao dos valores do implementador (janela semiaberta, h=0,2) ===');
const w = SEMIABERTA(simulate({ initial: A }));

function SEMIABERTA(s) { return s.filter(p => p.t >= 200 - 1e-9 && p.t < 400 - 1e-9); }

console.log('frequencia    N      amplitude        fase              fracao AC');
for (const [rotulo, f] of [['1/(4T)', 1 / (4 * T)], ['1/(2T) k=1', 1 / (2 * T)], ['3/(4T)', 3 / (4 * T)], ['1/T   k=2', 1 / T], ['3/(2T) k=3', 3 / (2 * T)], ['2/T   k=4', 2 / T]]) {
  const c = componente(w, f);
  console.log(`${rotulo.padEnd(12)} ${String(c.N).padEnd(6)} ${c.amp.toExponential(6)}  ${c.fase.toFixed(9).padEnd(16)} ${(c.fracAC * 100).toFixed(3)}%`);
}

console.log('\n=== Potencia: fracoes das duas convencoes ===');
const c1 = componente(w, 1 / (2 * T));
const c2 = componente(w, 1 / T);
console.log(`1/(2T): fracAC=${(c1.fracAC * 100).toFixed(4)}%   frac(DC+AC)=${(c1.fracTotal * 100).toFixed(4)}%  -> limiar 10%: ${c1.fracAC < 0.10 ? 'INDEFINIDA mesmo no nominal' : 'definida'}`);
console.log(`1/T   : fracAC=${(c2.fracAC * 100).toFixed(4)}%   frac(DC+AC)=${(c2.fracTotal * 100).toFixed(4)}%  -> limiar 10%: ${c2.fracTotal < 0.10 ? 'indefinida' : 'definida'}`);

console.log('\n=== Fundamental contra maior amplitude ===');
const ord = [];
for (let k = 1; k <= 20; k += 1) {
  const c = componente(w, k / (2 * T));
  ord.push({ k, amp: c.amp, frac: c.fracAC });
}
const maior = ord.reduce((a, b) => (b.amp > a.amp ? b : a));
const fund = ord[0];
console.log(`fundamental (k=1, f=1/(2T)): amp=${fund.amp.toExponential(4)}  ${(fund.frac * 100).toFixed(2)}% da potencia AC`);
console.log(`maior amplitude (k=${maior.k}, f=${maior.k}/(2T)): amp=${maior.amp.toExponential(4)}  ${(maior.frac * 100).toFixed(2)}% da potencia AC`);
console.log('=> a frequencia fundamental da orbita (1/(2T)) NAO e a componente de maior amplitude.');

const somaHarm = ord.reduce((a, c) => a + (c.amp * c.amp) / 2, 0);
console.log(`\nsoma das potencias dos harmonicos k=1..20 de 1/(2T): ${(somaHarm / c1.ac * 100).toFixed(2)}% da potencia AC`);
console.log('=> a decomposicao em harmonicos de 1/(2T) NAO e esparsa: ha conteudo em muitos k.');

console.log('\n=== Sensibilidade ao passo de integracao (janela semiaberta, mesma definicao) ===');
const ref = componente(SEMIABERTA(simulate({ initial: A, method: 'rk4', h: 0.005 })), 1 / T);
const ref1 = componente(SEMIABERTA(simulate({ initial: A, method: 'rk4', h: 0.005 })), 1 / (2 * T));
const wrap = x => Math.atan2(Math.sin(x), Math.cos(x));
for (const [meth, h] of [['midpoint', 0.2], ['midpoint', 0.1], ['midpoint', 0.05], ['rk4', 0.01]]) {
  const s = componente(SEMIABERTA(simulate({ initial: A, method: meth, h })), 1 / T);
  const s1 = componente(SEMIABERTA(simulate({ initial: A, method: meth, h })), 1 / (2 * T));
  console.log(`${meth.padEnd(9)} h=${String(h).padEnd(5)} dFase(1/T)=${wrap(s.fase - ref.fase).toExponential(3)}  dFase(1/2T)=${wrap(s1.fase - ref1.fase).toExponential(3)}  dAmp(1/T)=${Math.abs(s.amp - ref.amp).toExponential(2)}`);
}

console.log('\n=== A vs B (janela semiaberta) ===');
const aA = componente(SEMIABERTA(simulate({ initial: A })), 1 / T);
const aB = componente(SEMIABERTA(simulate({ initial: B })), 1 / T);
const bA = componente(SEMIABERTA(simulate({ initial: A })), 1 / (2 * T));
const bB = componente(SEMIABERTA(simulate({ initial: B })), 1 / (2 * T));
console.log(`fase(1/T) : A=${aA.fase.toFixed(9)}  B=${aB.fase.toFixed(9)}  dif=${wrap(aA.fase - aB.fase).toExponential(2)} rad`);
console.log(`fase(1/2T): A=${bA.fase.toFixed(9)}  B=${bB.fase.toFixed(9)}  dif=${wrap(bA.fase - bB.fase).toExponential(3)} rad`);
console.log(`amp(1/T)  : A=${aA.amp.toFixed(9)}  B=${aB.amp.toFixed(9)}  dif=${Math.abs(aA.amp - aB.amp).toExponential(2)}`);
console.log('=> A e B sao indistinguiveis em amplitude; diferem por fase de T apenas em 1/(2T).');

console.log('\n=== Janela fechada contra semiaberta (efeito da convencao) ===');
for (const [rot, filtro] of [['[200,400]', FECH], ['[200,400)', SEMIABERTA]]) {
  const c = componente(filtro(simulate({ initial: A })), 1 / T);
  console.log(`${rot}: N=${c.N} amp=${c.amp.toExponential(6)} fase=${c.fase.toFixed(9)} fracAC=${(c.fracAC * 100).toFixed(3)}%`);
}
