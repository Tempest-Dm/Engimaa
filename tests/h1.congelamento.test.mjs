import test from 'node:test';
import assert from 'node:assert/strict';
import { serializarCongelamento } from '../tools/h1.congelamento.mjs';

// Dados de brinquedo para validar o formato; não são execuções do experimento.
function exemplo() {
  const pares = [];
  for (let i = 0; i <= 50; i++) for (const margin of [0, 0.0025, 0.005, 0.01, 0.02]) {
    pares.push({ fit: i / 100, margin, cobertura: 0, risco: null });
  }
  Object.assign(pares[4], { cobertura: 0.4, risco: 0.02 });
  return { commit: 'a'.repeat(40), criterio: 'pontuação e desempate de 13.6.2',
    sementes: { protocolo: 'exemplo fictício', algoritmo: 'fictício', hashManifesto: 'b'.repeat(64) },
    pares, escolhido: { fit: 0, margin: 0.02 } };
}

test('serializa artefato sintético completo sem escrever arquivo ou executar busca', () => {
  const a = exemplo();
  const decoded = JSON.parse(serializarCongelamento(a));
  assert.equal(decoded.versao, 1);
  assert.deepEqual(decoded.pares, a.pares);
  assert.deepEqual(decoded.escolhido, a.escolhido);
});

test('rejeita grade incompleta, duplicada e risco indefinido codificado como zero', () => {
  const a = exemplo(); a.pares.pop();
  assert.throws(() => serializarCongelamento(a), /255/);
  const b = exemplo(); b.pares[0] = b.pares[1];
  assert.throws(() => serializarCongelamento(b), /duplicado/);
  const c = exemplo(); c.pares[0].risco = 0;
  assert.throws(() => serializarCongelamento(c), /risco/);
});

test('rejeita seleção inválida e desempate contrário ao critério', () => {
  const a = exemplo(); a.escolhido = { fit: 0, margin: 0 };
  assert.throws(() => serializarCongelamento(a), /elegível/);
  const b = exemplo();
  Object.assign(b.pares[9], { cobertura: 0.5, risco: 0.02 });
  assert.throws(() => serializarCongelamento(b), /critério/);
  const c = exemplo();
  Object.assign(c.pares[3], { cobertura: 0.4, risco: 0.02 });
  c.escolhido = { fit: 0, margin: 0.01 };
  assert.throws(() => serializarCongelamento(c), /desempate/);
});

test('sem par elegível registra ausência de escolha, sem inventar risco ou limiar', () => {
  const a = exemplo();
  for (const p of a.pares) { p.cobertura = 0; p.risco = null; }
  a.escolhido = null;
  const resultado = JSON.parse(serializarCongelamento(a));
  assert.equal(resultado.status, 'SEM_PAR_ELEGIVEL');
  assert.equal(resultado.escolhido, null);
  assert.ok(resultado.pares.every(p => p.risco === null));
  a.escolhido = { fit: 0, margin: 0.02 };
  assert.throws(() => serializarCongelamento(a), /deve ser null/);
  const b = exemplo(); b.escolhido = null;
  assert.throws(() => serializarCongelamento(b), /ausente/);
});

test('artefato público rejeita campos de semente privada e hash inválido', () => {
  const a = exemplo(); a.sementes.semente = '123';
  assert.throws(() => serializarCongelamento(a), /manifesto privado/);
  const b = exemplo(); b.sementes.hashManifesto = 'não é hash';
  assert.throws(() => serializarCongelamento(b), /manifesto privado/);
});

test('campos extras dos pares e da escolha não são publicados', () => {
  const a = exemplo(); a.pares[4].privateSeed = 'privada'; a.escolhido.rotulo = 'privado';
  const texto = serializarCongelamento(a);
  assert.equal(texto.includes('privad'), false);
});

test('limiares textuais, não finitos ou de tipo diferente são rejeitados', () => {
  const a = exemplo(); a.pares[4].fit = '0';
  assert.throws(() => serializarCongelamento(a), /numérico/);
  const b = exemplo(); b.escolhido.margin = '0.02';
  assert.throws(() => serializarCongelamento(b), /numérico/);
  const c = exemplo(); c.pares[4].margin = NaN;
  assert.throws(() => serializarCongelamento(c), /numérico/);
});
