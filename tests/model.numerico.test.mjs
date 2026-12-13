// T1d-2 · Testes numéricos de esquema.
// Complementa model.test.mjs (contrato) com verificações de convergência,
// periodicidade e efeito de mecanismos. Sem dependências; node:test apenas.
//
// Fundamento: AUDIT-01 §A-3 e AUDIT-01-adendo §1. A comparação entre séries de
// passos diferentes é feita SEMPRE por coordenada temporal, nunca por índice.
// O erro de 1682x registrado no adendo veio exatamente de comparar índice com
// índice; o teste 1.3 abaixo falharia se alguém reintroduzisse esse método.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NOMINAL, PROTOCOL, simulate, warmUp, rk4Step, midpointStep,
} from '../core/model.mjs';

const OFFICIAL_INITIAL = Object.freeze([
  0.4385618150806919, 0.32347193171140726,
]);
const JANELA = Object.freeze({ inicio: 200, fim: 400 });

// Erro máximo entre duas trajetórias amostradas nos mesmos instantes.
function erroEntre(a, b) {
  assert.equal(a.length, b.length, 'séries de tamanhos diferentes');
  let erro = 0;
  for (let i = 0; i < a.length; i += 1) {
    assert.ok(Math.abs(a[i].t - b[i].t) <= 1e-9,
      `instantes diferentes em i=${i}: ${a[i].t} vs ${b[i].t}`);
    erro = Math.max(erro, Math.abs(a[i].E - b[i].E), Math.abs(a[i].I - b[i].I));
  }
  return erro;
}

// Amostra de uma série em um instante arbitrário, exigindo coincidência de grade.
function amostraEm(serie, t) {
  const dt = serie[1].t - serie[0].t;
  const i = Math.round((t - serie[0].t) / dt);
  const p = serie[i];
  assert.ok(p, `sem amostra em t=${t}`);
  assert.ok(Math.abs(p.t - t) <= 1e-9, `grade não contém t=${t} (achou ${p.t})`);
  return p;
}

function restrita(serie, { inicio = JANELA.inicio, fim = JANELA.fim } = {}) {
  return serie.filter((p) => p.t >= inicio - 1e-9 && p.t < fim - 1e-9);
}

// Erro entre uma série de passo h e outra de passo h/2, avaliado nos
// instantes da série grossa.
function erroContraMetade(serieGrossa, serieFina) {
  let erro = 0;
  for (const p of serieGrossa) {
    if (p.t < JANELA.inicio - 1e-9 || p.t > JANELA.fim + 1e-9) continue;
    const q = amostraEm(serieFina, p.t);
    erro = Math.max(erro, Math.abs(p.E - q.E), Math.abs(p.I - q.I));
  }
  return erro;
}

test('1.1: ponto médio tem ordem de convergência 2', (t) => {
  const nominal = (h) => simulate({ initial: OFFICIAL_INITIAL, h });
  const e1 = erroContraMetade(nominal(0.2), nominal(0.1));
  const e2 = erroContraMetade(nominal(0.1), nominal(0.05));
  const e3 = erroContraMetade(nominal(0.05), nominal(0.025));
  const r1 = e1 / e2;
  const r2 = e2 / e3;
  t.diagnostic(`razões: ${r1.toFixed(3)}, ${r2.toFixed(3)}`);
  assert.ok(r1 >= 3.5 && r1 <= 4.5, `razão 1 fora da faixa de ordem 2: ${r1}`);
  assert.ok(r2 >= 3.5 && r2 <= 4.5, `razão 2 fora da faixa de ordem 2: ${r2}`);
});

test('1.2: RK4 tem ordem de convergência 4', (t) => {
  const rk = (h) => simulate({ initial: OFFICIAL_INITIAL, method: 'rk4', h });
  const e1 = erroContraMetade(rk(0.08), rk(0.04));
  const e2 = erroContraMetade(rk(0.04), rk(0.02));
  const r = e1 / e2;
  t.diagnostic(`razão: ${r.toFixed(3)} (e1=${e1.toExponential(3)})`);
  assert.ok(r >= 14 && r <= 18, `razão fora da faixa de ordem 4: ${r}`);
  // O RK4 também deve concordar com a fixture já coberta em model.test.mjs.
  assert.ok(e1 < 1e-8, `erro absoluto do RK4 alto: ${e1}`);
});

// Contrato de comparação temporal. Segue REVIEW-02 §B4: o teste não deve
// apenas demonstrar que um algoritmo errado erra, mas proteger uma função
// efetivamente utilizável pelo sistema de análise.
function comparaAlinhado(serieA, serieB, { tolerancia = 1e-9 } = {}) {
  if (!Array.isArray(serieA) || !Array.isArray(serieB)) throw new TypeError('séries inválidas');
  if (serieA.length === 0 || serieB.length === 0) throw new RangeError('série vazia');
  for (const s of [serieA, serieB]) {
    for (let i = 1; i < s.length; i += 1) {
      if (!(s[i].t > s[i - 1].t)) throw new RangeError('série não ordenada');
    }
  }
  const inicio = Math.max(serieA[0].t, serieB[0].t);
  const fim = Math.min(serieA.at(-1).t, serieB.at(-1).t);
  if (!(fim > inicio)) throw new RangeError('séries sem intervalo comum');
  const passoA = serieA[1].t - serieA[0].t;
  const passoB = serieB[1].t - serieB[0].t;
  const passo = Math.max(passoA, passoB);
  let maior = 0;
  let n = 0;
  for (let t = inicio; t <= fim + tolerancia; t += passo) {
    const encontra = (s) => {
      const i = Math.round((t - s[0].t) / (s[1].t - s[0].t));
      const p = s[i];
      return p && Math.abs(p.t - t) <= tolerancia ? p : null;
    };
    const a = encontra(serieA);
    const b = encontra(serieB);
    if (!a || !b) continue;
    maior = Math.max(maior, Math.abs(a.E - b.E), Math.abs(a.I - b.I));
    n += 1;
  }
  if (n === 0) throw new RangeError('nenhum instante comum dentro da tolerância');
  return { erro: maior, amostras: n };
}

test('1.3: o contrato de comparação alinhada rejeita grades incompatíveis', () => {
  const grossa = restrita(simulate({ initial: OFFICIAL_INITIAL, mechanism: 'drive', intensity: 0.25 }));
  const fina = restrita(simulate({
    initial: OFFICIAL_INITIAL, mechanism: 'drive', intensity: 0.25, method: 'rk4', h: 0.01,
  }));
  // grades compatíveis: o contrato alinha e o erro é pequeno
  const { erro, amostras } = comparaAlinhado(grossa, fina);
  assert.ok(amostras >= 1000, `esperava >= 1000 amostras comuns, obteve ${amostras}`);
  assert.ok(erro < 1e-3, `contrato deveria alinhar corretamente: ${erro}`);
  // entradas inválidas são rejeitadas, não silenciosamente aceitas
  assert.throws(() => comparaAlinhado([], fina), RangeError);
  assert.throws(() => comparaAlinhado(grossa, []), RangeError);
  const desordenada = [...grossa.slice(0, 10)];
  [desordenada[3], desordenada[4]] = [desordenada[4], desordenada[3]];
  assert.throws(() => comparaAlinhado(desordenada, fina), RangeError);
  // intervalos disjuntos
  const longe = fina.map((p) => ({ ...p, t: p.t + 10000 }));
  assert.throws(() => comparaAlinhado(grossa, longe), RangeError);
  // a comparação por índice, que motivou este teste, seria grosseira
  let porIndice = 0;
  for (let i = 0; i < grossa.length; i += 1) {
    porIndice = Math.max(porIndice, Math.abs(grossa[i].E - fina[i].E));
  }
  assert.ok(porIndice > 1e-2, 'comparação por índice deveria produzir erro grosseiro');
});

test('1.3b: grades de passos distintos exigem alinhamento por tempo; índice infla 1682×', (t) => {
  // Este teste documenta o erro cometido no AUDIT-01 e impede sua repetição.
  const grossa = restrita(simulate({ initial: OFFICIAL_INITIAL, mechanism: 'drive', intensity: 0.25 }));
  const fina = restrita(simulate({
    initial: OFFICIAL_INITIAL, mechanism: 'drive', intensity: 0.25, method: 'rk4', h: 0.01,
  }));
  assert.equal(grossa.length, 1000);
  assert.equal(fina.length, 20000);
  assert.ok(Math.abs(grossa[500].t - 300) <= 1e-9);
  assert.ok(Math.abs(fina[500].t - 205) <= 1e-9);
  let porIndice = 0;
  for (let i = 0; i < grossa.length; i += 1) {
    porIndice = Math.max(porIndice, Math.abs(grossa[i].E - fina[i].E));
  }
  let porTempo = 0;
  for (let i = 0; i < grossa.length; i += 1) {
    const q = amostraEm(fina, grossa[i].t);
    porTempo = Math.max(porTempo, Math.abs(grossa[i].E - q.E));
  }
  assert.ok(porIndice > 1e-2, 'comparação por índice deveria produzir erro grosseiro');
  assert.ok(porTempo < 1e-3, `comparação por tempo deveria ser precisa: ${porTempo}`);

  // DUAS razões distintas, que a auditoria já confundiu uma vez (REVIEW-04, item 1):
  //   inflação por desalinhamento = porIndice / porTempo        = 1682,11×
  //   razão sinal/erro            = efeito do mecanismo / erro  =  655,90×
  // A primeira mede o dano de comparar por posição no array. A segunda é a que
  // decide se a métrica presta: erro do integrador << efeito do mecanismo.
  const nominal = restrita(simulate({ initial: OFFICIAL_INITIAL }));
  let efeito = 0;
  for (let i = 0; i < grossa.length; i += 1) {
    efeito = Math.max(efeito, Math.abs(grossa[i].E - nominal[i].E));
  }
  const inflacao = porIndice / porTempo;
  const sinalErro = efeito / porTempo;
  t.diagnostic(`inflação=${inflacao.toFixed(2)}× sinal/erro=${sinalErro.toFixed(2)}×`);
  assert.ok(Math.abs(inflacao - 1682.11) < 1, `inflação por desalinhamento: ${inflacao}`);
  assert.ok(sinalErro > 600 && sinalErro < 700, `razão sinal/erro: ${sinalErro}`);
});

test('1.4: integradores concordam em todas as condições alteradas', (t) => {
  let pior = 0;
  for (const mech of ['drive', 'inhibition']) {
    for (const k of [0.25, 0.5, 0.75, 1]) {
      const pm = simulate({ initial: OFFICIAL_INITIAL, mechanism: mech, intensity: k });
      const rk = simulate({
        initial: OFFICIAL_INITIAL, mechanism: mech, intensity: k, method: 'rk4', h: 0.01,
      });
      const erro = erroContraMetade(pm, rk);
      pior = Math.max(pior, erro);
    }
  }
  t.diagnostic(`pior erro: ${pior.toExponential(3)} (limite 0,005)`);
  assert.ok(pior <= 0.005, `integradores divergem: ${pior}`);
});

test('2.1: a órbita nominal tem período 2T e não T', (t) => {
  // Integração direta: PROTOCOL.duration (400 UT) é insuficiente para isso.
  const h = 0.01;
  const limite = 4200;
  const passos = Math.round(limite / h);
  const snap = new Map();
  let estado = [...OFFICIAL_INITIAL];
  for (let n = 0; n < passos; n += 1) {
    estado = rk4Step(estado, n * h, h, NOMINAL, 0);
    const t = (n + 1) * h;
    if (Math.abs(t - Math.round(t)) < 1e-9) snap.set(Math.round(t), [...estado]);
  }
  // Compara o MESMO objeto em instantes diferentes: não usar erroEntre,
  // que exige coincidência de instantes por construção.
  const em = (tempo) => {
    assert.ok(snap.has(tempo), `faltou snapshot em t=${tempo}`);
    return snap.get(tempo);
  };
  const separacao = (t1, t2) => {
    const [E1, I1] = em(t1);
    const [E2, I2] = em(t2);
    return Math.max(Math.abs(E1 - E2), Math.abs(I1 - I2));
  };
  // Verificação em janela completa após o transiente, não em dois instantes.
  // D_T = max_{t in W} ||s(t+T) - s(t)||, W = [3800, 4000] (fase 0).
  let d100 = 0;
  let d200 = 0;
  for (let tempo = 3800; tempo <= 4000; tempo += 100) {
    d100 = Math.max(d100, separacao(tempo, tempo + 100));
    d200 = Math.max(d200, separacao(tempo, tempo + 200));
  }
  t.diagnostic(`max_W |s(t+T)-s(t)|=${d100.toExponential(3)} |s(t+2T)-s(t)|=${d200.toExponential(4)}`);
  assert.ok(d100 > 1e-1, `periodicidade T não deveria valer: ${d100}`);
  assert.ok(d200 < 1e-6, `periodicidade 2T deveria valer: ${d200}`);
  // comparação multiplicativa: evita divisão por zero quando d200 = 0
  assert.ok(d100 > 1e6 * d200, 'separação entre T e 2T insuficiente');
});

// Coeficiente complexo de Fourier de E na janela semiaberta.
function coeficiente(serie, f) {
  const w = serie.filter((p) => p.t >= 200 - 1e-9 && p.t < 400 - 1e-9);
  const N = w.length;
  const m = w.reduce((acc, p) => acc + p.E, 0) / N;
  let re = 0;
  let im = 0;
  for (const p of w) {
    const ang = 2 * Math.PI * f * (p.t - 200);
    re += (p.E - m) * Math.cos(ang);
    im -= (p.E - m) * Math.sin(ang);
  }
  return { re: (2 * re) / N, im: (2 * im) / N };
}

test('2.3: simetria temporal da órbita 2T: harmônicos pares preservados, ímpares invertidos', (t) => {
  // Se B(t) = A(t+T), então Z_k^B = exp(i2πf_k T) Z_k^A com f_k = k/(2T),
  // logo Z_k^B = (-1)^k Z_k^A. Este teste substitui a formulação anterior
  // (só fase), evitando descontinuidade angular e amplitudes próximas de zero.
  const T = NOMINAL.T;
  const A = [...OFFICIAL_INITIAL];
  const B = warmUp([0.1, 0.1]);
  const serieA = simulate({ initial: A });
  const serieB = simulate({ initial: B });
  for (let k = 1; k <= 4; k += 1) {
    const f = k / (2 * T);
    const zA = coeficiente(serieA, f);
    const zB = coeficiente(serieB, f);
    const sinal = k % 2 === 0 ? 1 : -1;
    const ampA = Math.hypot(zA.re, zA.im);
    const erro = Math.max(Math.abs(zB.re - sinal * zA.re), Math.abs(zB.im - sinal * zA.im));
    const relativo = erro / ampA;
    t.diagnostic(`k=${k}: |Z_A|=${ampA.toExponential(3)} rel=${relativo.toExponential(2)}`);
    assert.ok(relativo < 1e-6,
      `k=${k}: Z_B deveria ser ${sinal > 0 ? '+' : '-'}Z_A; desvio relativo ${relativo}`);
  }
});

test('2.2: B é A deslocado de T, não um regime independente', (t) => {
  const A = [...OFFICIAL_INITIAL];
  const B = warmUp([0.1, 0.1]);
  const serieA = simulate({ initial: A });
  const serieB = simulate({ initial: B });
  assert.ok(Math.abs(serieA[1].t - serieA[0].t - PROTOCOL.step) <= 1e-12);
  const deslocamento = Math.round(PROTOCOL.step > 0 ? 100 / PROTOCOL.step : 0);
  let mesmoInstante = 0;
  let deslocado = 0;
  for (let n = 0; n + deslocamento < serieA.length; n += 1) {
    mesmoInstante = Math.max(mesmoInstante,
      Math.abs(serieB[n].E - serieA[n].E), Math.abs(serieB[n].I - serieA[n].I));
    deslocado = Math.max(deslocado,
      Math.abs(serieB[n].E - serieA[n + deslocamento].E),
      Math.abs(serieB[n].I - serieA[n + deslocamento].I));
  }
  t.diagnostic(`|B-A|=${mesmoInstante.toExponential(3)} |B(t)-A(t+T)|=${deslocado.toExponential(3)}`);
  assert.ok(mesmoInstante > 1e-1, 'B e A deveriam ser distintas no mesmo instante');
  assert.ok(deslocado < 1e-5, `B deveria ser A deslocado de T: ${deslocado}`);
});
