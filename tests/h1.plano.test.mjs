import test from 'node:test';
import assert from 'node:assert/strict';
import { construirPlano, compromissoChave, verificarPlano } from '../tools/h1.plano.mjs';
import { serializarManifestoPrivado } from '../tools/h1.manifesto.verificacao.mjs';
import { verificarPreObservacao, sha256 } from '../tools/h1.compromissos.mjs';

test('compromisso sintético vincula manifesto, catálogo, commit e grade sem publicar chave', () => {
  const key = Buffer.alloc(32, 0x42); // fictícia, em memória
  const manifestoBytes = serializarManifestoPrivado(key);
  const candidates = [];
  for (const [mechanism, values] of Object.entries({ C0: [0.5], C1: [1,2,3,4], C2: [5,6,7,8], C3: [9,10,11,12] })) {
    for (const value of values) candidates.push({ mechanism, trajectory: Array(1000).fill(value) });
  }
  const catalog = { samplingTimes: Array.from({ length: 1000 }, (_, i) => 200 + i * 0.2),
    publicCatalog: { referenceScale: 0.5, candidates } };
  const catalogoBytes = Buffer.from(JSON.stringify({ A: catalog, B: catalog }));
  const codigoCommit = 'a'.repeat(40);
  const registroBytes = construirPlano({ key, manifestoBytes, catalogoBytes, codigoCommit,
    referenceScale: 0.5, environment: 'ambiente fictício' });
  const plan = JSON.parse(registroBytes.toString('utf8'));
  assert.equal(plan.grade.fit.length * plan.grade.margem.length, 255);
  assert.equal(plan.reservas.B.teste, 32500);
  assert.equal(plan.compromissoChave, compromissoChave(key));
  assert.equal(plan.manifestoHash, sha256(manifestoBytes));
  assert.ok(!registroBytes.toString('utf8').includes(key.toString('hex')));
  const checked = verificarPreObservacao({ registroBytes, registroHash: sha256(registroBytes), manifestoBytes, catalogoBytes, codigoCommit });
  assert.equal(checked.manifestoHash, plan.manifestoHash);
  assert.throws(() => construirPlano({ key, manifestoBytes, catalogoBytes: Buffer.from('{}'), codigoCommit,
    referenceScale: 0.5, environment: 'ambiente fictício' }), /catálogos A e B/);
  const reordered = structuredClone(catalog);
  for (let i = 1; i <= 4; i++) [reordered.publicCatalog.candidates[i], reordered.publicCatalog.candidates[i+4]] =
    [reordered.publicCatalog.candidates[i+4], reordered.publicCatalog.candidates[i]];
  assert.throws(() => construirPlano({ key, manifestoBytes,
    catalogoBytes: Buffer.from(JSON.stringify({ A: reordered, B: reordered })), codigoCommit,
    referenceScale: 0.5, environment: 'ambiente fictício' }), /Ordem de classes/);
  const request = { registroBytes, registroHash: sha256(registroBytes), key, manifestoBytes, catalogoBytes, codigoCommit };
  assert.equal(verificarPlano(request).manifestoHash, plan.manifestoHash);
  plan.grade.margem[0] = 0.003;
  const changed = Buffer.from(JSON.stringify(plan) + '\n');
  assert.throws(() => verificarPlano({ ...request, registroBytes: changed, registroHash: sha256(changed) }), /divergente/);
});

test('não aceita manifesto incompatível ou chave inválida', () => {
  assert.throws(() => construirPlano({ key: Buffer.alloc(32), manifestoBytes: Buffer.from('falso'),
    catalogoBytes: Buffer.from('c'), codigoCommit: 'a'.repeat(40), referenceScale: 1, environment: 'teste' }), /inválido/);
  assert.throws(() => compromissoChave(Buffer.alloc(31)), RangeError);
});
