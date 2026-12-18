// Validação PRIVADA de identidades; não encaminhar manifesto ou registros ao identificador.
// O manifesto deve ter sido reconstruído e validado antes desta chamada.
const intensidades = [0.25, 0.5, 0.75, 1];

export function indiceCandidato({ mechanism, intensity }) {
  if (mechanism === 'C0' && intensity === 0) return 0;
  const c = ['C1', 'C2', 'C3'].indexOf(mechanism), k = intensidades.indexOf(intensity);
  if (c < 0 || k < 0) throw new RangeError('Identidade científica inválida no manifesto.');
  return 1 + 4 * c + k;
}

export function verificarPareamento({ manifesto, phase, partition, canonicas, refinadas }) {
  if (!manifesto || !Array.isArray(manifesto.executions) || !['A', 'B'].includes(phase) ||
      !['desenvolvimento', 'calibracao', 'teste'].includes(partition) ||
      !Array.isArray(canonicas) || !Array.isArray(refinadas)) throw new RangeError('Dados de pareamento inválidos.');
  const expected = manifesto.executions.filter(e => e.phase === phase && e.partition === partition);
  if (!expected.length || canonicas.length !== expected.length || refinadas.length !== expected.length) {
    throw new RangeError('Conjunto incompleto.');
  }
  const byPosition = new Map();
  for (const e of expected) {
    if (!Number.isSafeInteger(e.position) || e.position < 0 || byPosition.has(e.position)) throw new RangeError('Manifesto possui posições inválidas.');
    byPosition.set(e.position, e);
  }
  const seen = new Set();
  for (let i = 0; i < canonicas.length; i++) {
    const a = canonicas[i], b = refinadas[i];
    if (!a || !b || a.position !== b.position || seen.has(a.position)) throw new RangeError('Posições duplicadas ou não pareadas.');
    const e = byPosition.get(a.position);
    if (!e) throw new RangeError('Posição ausente no manifesto.');
    const candidato = indiceCandidato(e);
    for (const x of [a, b]) {
      if (x.phase !== phase || x.partition !== partition || x.seed !== e.seed || x.stream !== e.stream ||
          x.candidato !== candidato || x.nivel !== e.level) throw new RangeError('Identidade de realização divergente.');
    }
    seen.add(a.position);
  }
  return true; // Confere metadados, não prova que o vetor de ruído foi efetivamente consumido.
}
