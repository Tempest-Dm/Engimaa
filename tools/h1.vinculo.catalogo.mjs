// Confere catálogos de produção contra sua construção canônica atual.
// Não comprova que o arquivo executado corresponde ao commit declarado ou a solução exata.
import { isDeepStrictEqual } from 'node:util';
import { createCatalog } from '../core/h1.catalogo.mjs';

export function verificarCatalogosCanonicos(catalogoBytes) {
  if (!Buffer.isBuffer(catalogoBytes)) throw new TypeError('Catálogos devem ser bytes JSON.');
  let received;
  try { received = JSON.parse(catalogoBytes.toString('utf8')); } catch { throw new RangeError('JSON de catálogos inválido.'); }
  const expected = { A: createCatalog({ phase: 'A', h: 0.01 }), B: createCatalog({ phase: 'B', h: 0.01 }) };
  if (!isDeepStrictEqual(received, expected)) throw new Error('Catálogos diferem da construção canônica A/B.');
  return true;
}
