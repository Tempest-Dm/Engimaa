// Operador privado: não encaminhar o registro do manifesto ao identificador.
// O chamador deve verificar manifesto, fase, catálogos e vinculação ao plano antes do uso.
import { gerarObservacao } from '../core/h1.observacao.mjs';
import { indiceCandidato } from './h1.pareamento.mjs';

export function gerarParObservacoes({ registro, canonical, refined }) {
  if (!registro || typeof registro.seed !== 'string' || typeof registro.stream !== 'string' ||
      !/^[0-9a-f]{16}$/.test(registro.seed) || !/^[0-9a-f]{16}$/.test(registro.stream) ||
      !['A', 'B'].includes(registro.phase) || !['desenvolvimento', 'calibracao', 'teste'].includes(registro.partition) ||
      (registro.phase === 'B' && registro.partition !== 'teste') ||
      !Number.isSafeInteger(registro.position) || registro.position < 0 ||
      !Number.isInteger(registro.level) || registro.level < 1 || registro.level > 5) {
    throw new RangeError('Identidade privada inválida.');
  }
  const candidate = indiceCandidato(registro);
  if (!canonical || !refined || !Array.isArray(canonical.candidates) || !Array.isArray(refined.candidates) ||
      canonical.candidates.length !== 13 || refined.candidates.length !== 13 ||
      canonical.candidates[candidate]?.mechanism !== registro.mechanism ||
      refined.candidates[candidate]?.mechanism !== registro.mechanism) {
    throw new RangeError('Candidatos não correspondem ao registro.');
  }
  const common = { referenceScale: canonical.referenceScale, level: registro.level,
    seed: BigInt('0x' + registro.seed), stream: BigInt('0x' + registro.stream) };
  // Duas instâncias com a mesma identidade, consumo e escala reproduzem o mesmo Z.
  // Comparar versões é diagnóstico de uma realização, não duas réplicas independentes.
  return { observations: gerarObservacao({ ...common, trajectory: canonical.candidates[candidate].trajectory }),
    refinedObservations: gerarObservacao({ ...common, trajectory: refined.candidates[candidate].trajectory }) };
}
