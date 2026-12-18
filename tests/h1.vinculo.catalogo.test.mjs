import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../core/h1.catalogo.mjs';
import { verificarCatalogosCanonicos } from '../tools/h1.vinculo.catalogo.mjs';

test('reconstrução detecta troca de intensidade dentro da mesma classe', () => {
  const catalogs = { A: createCatalog({ phase: 'A' }), B: createCatalog({ phase: 'B' }) };
  assert.equal(verificarCatalogosCanonicos(Buffer.from(JSON.stringify(catalogs))), true);
  const a = catalogs.A.publicCatalog.candidates;
  [a[1], a[2]] = [a[2], a[1]];
  assert.throws(() => verificarCatalogosCanonicos(Buffer.from(JSON.stringify(catalogs))), /diferem/);
});

test('validação rejeita JSON inválido sem produzir observações', () => {
  assert.throws(() => verificarCatalogosCanonicos(Buffer.from('not-json')), /inválido/);
});

test('reconstrução valida passo refinado e detecta troca dentro da mesma classe', () => {
  const catalogs = { A: createCatalog({ phase: 'A', h: 0.005 }), B: createCatalog({ phase: 'B', h: 0.005 }) };
  const bytes = Buffer.from(JSON.stringify(catalogs));
  assert.equal(verificarCatalogosCanonicos(bytes, 0.005), true);
  assert.throws(() => verificarCatalogosCanonicos(bytes, 0.01), /diferem/);
  const refined = catalogs.B.publicCatalog.candidates;
  [refined[1], refined[2]] = [refined[2], refined[1]];
  assert.throws(() => verificarCatalogosCanonicos(Buffer.from(JSON.stringify(catalogs)), 0.005), /diferem/);
  assert.throws(() => verificarCatalogosCanonicos(bytes, 0.2), /Passo/);
});
