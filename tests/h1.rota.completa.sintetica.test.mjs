// Apenas lógica de controle: substitui o contexto inteiro por um dublê sintético.
// Não gera observações H1, não valida o identificador nem comprova custódia/isolamento.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const roteiro = String.raw`
import assert from 'node:assert/strict';
import { mock } from 'node:test';
const contextoURL = new URL('./tools/h1.contexto.pareado.mjs', import.meta.url);
const classes = ['C0', 'C1', 'C2', 'C3'];
let porPosicao;
mock.module(contextoURL, { namedExports: {
  criarContextoPareado() {
    const gerados = new Map(), consumidos = new Set();
    return {
      total: porPosicao.size,
      gerar(pos) {
        if (!porPosicao.has(pos) || gerados.has(pos)) throw Error('posição repetida');
        const payload = Object.freeze({ pos }); gerados.set(pos, payload); return payload;
      },
      diagnosticar(pos, payload) {
        assert.equal(gerados.get(pos), payload);
        const { repeticao, mechanism } = porPosicao.get(pos);
        const status = ['IDENTIFIED', 'AMBIGUOUS', 'NO_COMPATIBLE_MODEL'][repeticao % 3];
        // Algumas classificações são propositalmente erradas.
        const previsto = repeticao % 6 === 0 ? classes[(classes.indexOf(mechanism) + 1) % 4] : mechanism;
        return { catalogo: { canonical: { status, mechanism: status === 'IDENTIFIED' ? previsto : null },
          discordant: repeticao % 2 === 0 },
          gerador: { discordant: repeticao % 5 === 0 }, conjunto: { discordant: repeticao % 7 === 0 } };
      },
      consumir(pos, payload) {
        assert.equal(gerados.get(pos), payload);
        if (consumidos.has(pos)) throw Error('duplicado');
        consumidos.add(pos);
      },
      verificarCompleto() { if (consumidos.size !== porPosicao.size) throw Error('incompleto'); }
    };
  }
} });
const chamadas = [];
mock.module(new URL('./tools/h1.relatorio.mjs', import.meta.url), { namedExports: {
  relatarEstratos(estratos, n) { chamadas.push({ estratos, n }); return { sintetico: true }; }
} });
const { criarRotaReservada, relatarResultadoReservado } = await import('./tools/h1.rota.reservada.mjs');
assert.throws(() => relatarResultadoReservado([]), /rota reservada concluída/);
for (const [partition, n] of [['calibracao', 200], ['teste', 500]]) {
  const executions = [];
  for (let candidate = 0; candidate < 13; candidate++) for (let level = 1; level <= 5; level++) {
    const mechanism = candidate === 0 ? 'C0' : classes[1 + Math.floor((candidate - 1) / 4)];
    const intensity = candidate === 0 ? 0 : [0.25, 0.5, 0.75, 1][(candidate - 1) % 4];
    for (let repeticao = 0; repeticao < n; repeticao++) executions.push({
      phase: 'A', partition, position: executions.length, mechanism, intensity, level, repeticao });
  }
  porPosicao = new Map(executions.map(e => [e.position, e]));
  const route = criarRotaReservada({ ancora: { plano: 'a'.repeat(64), selecao: 'b'.repeat(64) },
    parametros: { phase: 'A', partition, manifestoBytes: Buffer.from(JSON.stringify({ executions })) } });
  route.executar(0);
  assert.throws(() => route.executar(0), /repetida/);
  assert.throws(() => route.finalizar(), /incompleto/);
  for (let i = 1; i < executions.length; i++) route.executar(i);
  const resultado = route.finalizar();
  assert.ok(Object.isFrozen(resultado) && resultado.every(Object.isFrozen));
  assert.throws(() => { resultado[0].aceitos = 0; }, TypeError);
  assert.throws(() => { resultado[0] = {}; }, TypeError);
  assert.throws(() => relatarResultadoReservado(structuredClone(resultado)), /rota reservada concluída/);
  assert.deepEqual(relatarResultadoReservado(resultado), { sintetico: true });
  assert.equal(chamadas.at(-1).estratos, resultado);
  assert.equal(chamadas.at(-1).n, n);
  assert.equal(resultado.length, 65);
  for (const s of resultado) {
    assert.equal(s.aceitos + s.ambiguos + s.semModelo, n);
    assert.equal(s.aceitos, Math.ceil(n / 3));
    assert.equal(s.erros, Math.ceil(n / 6));
    assert.equal(s.discordantes, Math.ceil(n / 2));
    assert.equal(s.discordantesGerador, Math.ceil(n / 5));
    assert.equal(s.discordantesConjunto, Math.ceil(n / 7));
  }
  assert.equal(resultado.reduce((t, s) => t + s.aceitos + s.ambiguos + s.semModelo, 0), 65 * n);
  assert.throws(() => route.finalizar(), /finalizada/);
  assert.throws(() => route.executar(0), /finalizada/);
}
`;

test('rota completa com contexto dublê: discordâncias não alteram denominadores de 200 e 500', () => {
  const p = spawnSync(process.execPath, ['--experimental-test-module-mocks', '--input-type=module', '-e', roteiro],
    { cwd: new URL('..', import.meta.url), encoding: 'utf8', timeout: 30000 });
  assert.equal(p.status, 0, `${p.error ?? ''}\n${p.stderr}\n${p.stdout}`);
});
