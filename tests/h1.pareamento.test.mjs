import test from 'node:test';
import assert from 'node:assert/strict';
import { verificarPareamento } from '../tools/h1.pareamento.mjs';

function fixture() {
  const executions = [0, 1].map(i => ({ phase: 'A', partition: 'teste', position: i,
    seed: `seed-${i}`, stream: `stream-${i}`, mechanism: 'C1', intensity: [0.25, 0.5][i], level: 2 }));
  const make = e => ({ phase: e.phase, partition: e.partition, position: e.position,
    seed: e.seed, stream: e.stream, candidato: e.position + 1, nivel: e.level });
  const canonicas = executions.map(make), refinadas = executions.map(make);
  return { manifesto: { executions }, phase: 'A', partition: 'teste', canonicas, refinadas };
}

test('aceita identidades pareadas com o manifesto sintético', () => {
  assert.equal(verificarPareamento(fixture()), true);
});

test('rejeita troca, duplicação, omissão, partição e fluxo trocados', () => {
  const swapped = fixture(); swapped.refinadas.reverse();
  assert.throws(() => verificarPareamento(swapped), /pareadas/);
  const duplicate = fixture(); duplicate.canonicas[1] = duplicate.canonicas[0]; duplicate.refinadas[1] = duplicate.refinadas[0];
  assert.throws(() => verificarPareamento(duplicate), /duplicadas/);
  const missing = fixture(); missing.refinadas.pop();
  assert.throws(() => verificarPareamento(missing), /incompleto/);
  const partition = fixture(); partition.refinadas[0].partition = 'calibracao';
  assert.throws(() => verificarPareamento(partition), /divergente/);
  const stream = fixture(); stream.refinadas[0].stream = 'outro';
  assert.throws(() => verificarPareamento(stream), /divergente/);
  const intensity = fixture(); intensity.refinadas[0].candidato = 2;
  assert.throws(() => verificarPareamento(intensity), /divergente/);
});
